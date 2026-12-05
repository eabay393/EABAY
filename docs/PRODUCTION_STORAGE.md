# EABAY Production Payment & Order Storage Requirements

## 1. Overview of Persistence Modes

EABAY’s payment engine (`server/paymentStore.ts`) supports two persistent storage backends through `createPersistentPaymentStore()`:

1. **Shared Multi-Instance Firestore Backend (`FirestoreSharedPaymentStore`) — Recommended for Production / Cloud Run**
   - Uses Cloud Firestore REST `:commit` atomic batches with `SET_CREATE_ONLY` (`currentDocument: { exists: false }`) preconditions on `payment_order_locks/{orderId}` and `payment_webhooks/{webhookId}`.
   - Provides cross-instance transactional locking, single-fulfillment guarantees, and durable order/transaction/webhook storage across stateless container restarts and horizontal autoscaling.

2. **Local SQLite WAL Backend (`SqlitePaymentStore`) — Single-Instance / Local Development Only**
   - Stores orders, payment transactions, order locks, webhook keys, verified ledger entries, and Firestore sync outbox jobs in `data/eabay.sqlite` (or `EABAY_DB_PATH`) using SQLite WAL mode with `BEGIN IMMEDIATE` transactions.

---

## 2. Critical Production Limitations of SQLite

Do **NOT** run SQLite in multi-instance or ephemeral container deployments without guarantees:

- **Ephemeral Container Disks (e.g., Cloud Run default filesystem):** Container restarts or new revisions wipe `data/eabay.sqlite`. If wiped mid-flight, un-synced payment transactions, webhook idempotency keys, and `firestore_sync_jobs` are lost.
- **Horizontal Scaling / Multiple Instances:** If Instance A initializes a payment (`POST /api/payments/initialize`) and a payment gateway webhook (`POST /api/payments/webhook/:provider`) routes to Instance B, Instance B will not find the transaction record or local order lock in its separate SQLite file (split-brain state).
- **Network / Object Filesystems (NFS, SMB, GCS FUSE):** SQLite WAL mode relies on POSIX `fcntl` byte-range locking and shared-memory (`-shm`) semantics. Running SQLite on FUSE or network mounts causes database corruption or lost transactions.

### When SQLite Is Acceptable
SQLite may only be used in production if **all** of the following hold:
1. Exactly **1** server instance is running (no horizontal autoscaling or blue/green overlap).
2. `EABAY_DB_PATH` points to a dedicated, persistent POSIX block disk/volume (e.g., GCE Persistent Disk / attached SSD).
3. You set `EABAY_SQLITE_DURABLE=true` so startup checks verify operator intent.

---

## 3. Enabling the Shared Persistent Database (`FirestoreSharedPaymentStore`)

To run EABAY across multiple instances or stateless containers (Cloud Run, Kubernetes, App Engine):

1. Provide a Firebase / GCP Service Account with Cloud Datastore/Firestore read & write permissions:
   - `FIREBASE_SERVICE_ACCOUNT_JSON` (inline JSON string in Secret Manager / environment) **or**
   - `GOOGLE_APPLICATION_CREDENTIALS` (path to mounted Service Account JSON file)
2. Ensure `EABAY_PAYMENT_STORE=firestore` (or leave unset in `NODE_ENV=production` / Cloud Run (`K_SERVICE`), where `createPersistentPaymentStore()` automatically selects `FirestoreSharedPaymentStore` when Service Account credentials are present).
3. Optionally set `REQUIRE_DURABLE_PAYMENT_STORE=true` to refuse server startup if neither shared Firestore nor `EABAY_SQLITE_DURABLE=true` is configured.

> Note: If you migrate to Cloud SQL (PostgreSQL) in the future, implement the `PersistentPaymentStore` interface (`server/paymentStore.ts`) against `pg` using `UNIQUE` constraints on `payment_order_locks(order_id)` and `payment_webhooks(webhook_key)` inside `BEGIN` transactions.

---

## 4. Firestore Sync Outbox, Retries & Reconciliation (SQLite Mode)

When `SqlitePaymentStore` commits a verified payment (`commitVerifiedPaymentAtomic`):

1. It claims `payment_order_locks(order_id)`, records any `payment_webhooks(webhook_key)`, updates `payment_transactions`, updates `server_orders`, inserts into `verified_ledger`, and enqueues a durable row in `firestore_sync_jobs` inside **one atomic `BEGIN IMMEDIATE` transaction**.
2. It immediately attempts `executeSyncJobRow(jobId)` against Firestore using Service Account credentials (never silently ignoring errors).
3. **If Firestore is unreachable or credentials are missing:**
   - The job is marked `RETRY_SCHEDULED` with exponential backoff (15s base, capped at 1 hour, max 10 attempts before `FAILED_PERMANENT`).
   - Background reconciliation runs every 30 seconds (`server.ts`) and attempts due jobs automatically.
4. **Idempotent Conflict Handling (`ALREADY_EXISTS`):**
   - If a retry hits a `SET_CREATE_ONLY` precondition conflict on `payment_order_locks/{orderId}`, the reconciler fetches the existing remote lock document:
     - If `remote.transactionId === local.transactionId`, the lock already belongs to this exact payment, so the reconciler safely completes only idempotent `UPSERT`/`PATCH` writes (`payments`, `orders`/`card_orders`, `ledgerEntries`) and marks `SYNCED`.
     - If `remote.transactionId !== local.transactionId`, the job transitions to `CONFLICT_DUPLICATE_PREVENTED` and refuses to overwrite or double-fulfill.

### Admin Monitoring & Manual Reconciliation Endpoints
Both endpoints require a verified Firebase Admin ID token (`requireAdmin`):
- `GET /api/admin/payments/sync-status`: Returns active storage backend info, `warnings`, job counts (`pendingSync`, `retryScheduled`, `synced`, `failedPermanent`, `conflicts`), `hasPendingOrFailed`, `oldestPendingAt`, and recent sync job records.
- `POST /api/admin/payments/reconcile`: Triggers immediate reconciliation (`{ forceAll?: boolean, orderId?: string }`) for operators after fixing Service Account credentials or network outages.

---

## 5. Production Pricing Safety

- In `NODE_ENV=production`, `server/pricing.ts` unconditionally disables all sample catalogs (`DEMO_RESTAURANTS`, `DEMO_SHOPS`, `DEMO_MENU_ITEMS`, `DEMO_PRODUCTS`) and demo promotions/coupons (`TRUSTED_SERVER_PROMOTIONS`, `TRUSTED_SERVER_COUPONS`), and **rejects any attempt to enable demo catalog pricing** (`ALLOW_DEMO_CATALOG_FALLBACK`, `allowDemoFallback`, `useDemoCatalog`, or `pricingSource` containing `demo`/`sample`) with HTTP `403` (`DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION`).
- If trusted database records in Firestore cannot be loaded (`503`, `403`, network error), checkout halts with HTTP `503` (`TRUSTED_PRICING_UNAVAILABLE`) instead of charging sample prices.
