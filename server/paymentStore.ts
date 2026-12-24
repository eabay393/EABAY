import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { PaymentChannelKind, PaymentTxStatus, ServerPaymentTransaction } from './payments';
import {
  commitFirestoreAtomicWrites,
  fetchFirestoreCollectionStrict,
  fetchFirestoreDocumentStrict,
  isFirestoreAdminConfigured,
  type FirestoreAtomicWriteOp,
  type FirestoreStrictDocResult,
} from './firestoreServer';

export interface PersistedOrderRecord {
  orderId: string;
  orderCollection: 'orders' | 'card_orders';
  customerId: string;
  businessId?: string;
  businessType?: string;
  items: any[];
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  discount: number;
  totalAmount: number;
  currency: string;
  orderStatus: string;
  paymentStatus: string;
  pricingSource: string;
  rawOrder: Record<string, any>;
  createdAt: number;
  updatedAt: number;
  fulfilledAt?: number;
}

export interface VerifiedLedgerRecord {
  paymentId: string;
  orderId: string;
  businessId?: string;
  customerId: string;
  gateway: string;
  amount: number;
  currency: string;
  verifiedVia: 'PROVIDER_API' | 'WEBHOOK';
  settledAt: number;
}

export type FirestoreSyncStatus =
  | 'PENDING_SYNC'
  | 'RETRY_SCHEDULED'
  | 'SYNCED'
  | 'FAILED_PERMANENT'
  | 'CONFLICT_DUPLICATE_PREVENTED';

export interface FirestoreSyncJobSummary {
  jobId: string;
  orderId: string;
  transactionId: string;
  orderCollection: 'orders' | 'card_orders';
  syncStatus: FirestoreSyncStatus;
  attempts: number;
  maxAttempts: number;
  lastError?: string;
  nextRetryAt: number;
  createdAt: number;
  updatedAt: number;
  syncedAt?: number;
}

export interface ReconciliationBatchReport {
  attempted: number;
  synced: number;
  retryScheduled: number;
  failedPermanent: number;
  conflicts: number;
  results: Array<{
    jobId: string;
    orderId: string;
    transactionId: string;
    status: FirestoreSyncStatus;
    error?: string;
  }>;
}

export interface PaymentStorageInfo {
  backend: 'sqlite' | 'firestore';
  isSharedAcrossInstances: boolean;
  isDurableInProduction: boolean;
  firestoreAdminConfigured: boolean;
  dbPath?: string;
  warnings: string[];
}

export interface SyncMonitoringStatus {
  storage: PaymentStorageInfo;
  counts: {
    pendingSync: number;
    retryScheduled: number;
    synced: number;
    failedPermanent: number;
    conflicts: number;
    total: number;
  };
  hasPendingOrFailed: boolean;
  oldestPendingAt?: number;
  jobs: FirestoreSyncJobSummary[];
}

export interface CommitVerifiedPaymentParams {
  tx: ServerPaymentTransaction;
  verifiedVia: 'PROVIDER_API' | 'WEBHOOK';
  providerStatus: string;
  webhookKey?: string;
  providerTxId?: string;
}

export type CommitVerifiedPaymentResult =
  | {
      ok: true;
      alreadyVerified: boolean;
      duplicatePrevented: boolean;
      syncStatus: FirestoreSyncStatus;
      syncError?: string;
      tx: ServerPaymentTransaction;
    }
  | {
      ok: false;
      reason: 'ORDER_ALREADY_FULFILLED' | 'TRANSACTION_NOT_FOUND' | 'DB_ERROR';
      error: string;
    };

export interface PersistentPaymentStore {
  upsertOrder(order: PersistedOrderRecord): Promise<void>;
  getOrder(orderId: string): Promise<PersistedOrderRecord | undefined>;
  listOrdersByCustomer(customerId: string): Promise<PersistedOrderRecord[]>;
  isOrderFulfilled(orderId: string): Promise<boolean>;
  saveTransaction(tx: ServerPaymentTransaction): Promise<void>;
  getTransactionById(transactionId: string): Promise<ServerPaymentTransaction | undefined>;
  getTransactionByReference(reference: string): Promise<ServerPaymentTransaction | undefined>;
  getTransactionByIdOrReference(
    transactionId?: string,
    reference?: string
  ): Promise<ServerPaymentTransaction | undefined>;
  markTransactionFailed(transactionId: string, reason: string): Promise<void>;
  hasProcessedWebhook(webhookKey: string): Promise<boolean>;
  commitVerifiedPaymentAtomic(params: CommitVerifiedPaymentParams): Promise<CommitVerifiedPaymentResult>;
  getVerifiedLedger(businessId?: string): Promise<VerifiedLedgerRecord[]>;
  reconcilePendingFirestoreSyncs(options?: {
    forceAll?: boolean;
    orderId?: string;
  }): Promise<ReconciliationBatchReport>;
  getSyncMonitoringStatus(): Promise<SyncMonitoringStatus>;
  getStorageInfo(): PaymentStorageInfo;
  close(): void;
}

export interface SqliteStoreOptions {
  dbPath?: string;
  maxSyncAttempts?: number;
  firestoreCommitFn?: (
    ops: FirestoreAtomicWriteOp[]
  ) => Promise<{ committed: boolean; conflict?: boolean; reason?: string }>;
  firestoreFetchDocFn?: (
    collection: string,
    docId: string
  ) => Promise<FirestoreStrictDocResult>;
  firestoreSyncEnabledOverride?: boolean;
}

export function resolveDefaultSqlitePath(): string {
  const configured = String(process.env.SQLITE_DB_PATH || process.env.EABAY_DB_PATH || '').trim();
  if (configured) {
    return configured;
  }
  const dataDir = String(process.env.LOCAL_DATA_DIR || process.env.DATA_DIR || '').trim();
  if (dataDir) {
    return path.join(dataDir, 'eabay.sqlite');
  }
  return path.join(process.cwd(), '.local-data', 'eabay.sqlite');
}

function sanitizeDocId(raw: string): string {
  const cleaned = String(raw || '').replace(/[^a-zA-Z0-9_:-]/g, '_');
  if (cleaned.length <= 128) return cleaned || `id_${crypto.randomBytes(6).toString('hex')}`;
  const digest = crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16);
  return `${cleaned.slice(0, 110)}_${digest}`;
}

function buildSettlementFirestoreOps(
  payload: {
    tx: ServerPaymentTransaction;
    collection: 'orders' | 'card_orders';
    verifiedVia: 'PROVIDER_API' | 'WEBHOOK';
    receiptNumber: string;
    settledAt: number;
    webhookKey?: string;
  },
  options: { includeCreateOnlyLocks: boolean }
): FirestoreAtomicWriteOp[] {
  const { tx, collection, verifiedVia, receiptNumber, settledAt, webhookKey } = payload;
  const ops: FirestoreAtomicWriteOp[] = [];

  if (options.includeCreateOnlyLocks) {
    ops.push({
      type: 'SET_CREATE_ONLY',
      collection: 'payment_order_locks',
      docId: tx.orderId,
      data: {
        orderId: tx.orderId,
        transactionId: tx.transactionId,
        verifiedVia,
        settledAt,
      },
    });
    if (webhookKey) {
      ops.push({
        type: 'SET_CREATE_ONLY',
        collection: 'payment_webhooks',
        docId: sanitizeDocId(webhookKey),
        data: {
          webhookKey,
          gateway: tx.gateway,
          reference: tx.reference,
          orderId: tx.orderId,
          transactionId: tx.transactionId,
          receivedAt: settledAt,
        },
      });
    }
  }

  ops.push(
    {
      type: 'UPSERT',
      collection: 'payments',
      docId: tx.transactionId,
      data: {
        paymentId: tx.transactionId,
        reference: tx.reference,
        orderId: tx.orderId,
        customerId: tx.customerId,
        businessId: tx.businessId || '',
        gateway: tx.gateway,
        amount: tx.amount,
        currency: tx.currency,
        status: 'PAYMENT_VERIFIED',
        verifiedVia,
        receiptNumber,
        settledAt,
        createdAt: tx.createdAt,
      },
    },
    {
      type: 'PATCH',
      collection,
      docId: tx.orderId,
      data: {
        paymentStatus: 'PAID',
        paymentReference: tx.reference,
        verifiedAt: settledAt,
      },
      updateMaskFields: ['paymentStatus', 'paymentReference', 'verifiedAt'],
    },
    {
      type: 'UPSERT',
      collection: 'ledgerEntries',
      docId: tx.transactionId,
      data: {
        paymentId: tx.transactionId,
        orderId: tx.orderId,
        businessId: tx.businessId || '',
        customerId: tx.customerId,
        gateway: tx.gateway,
        amount: tx.amount,
        currency: tx.currency,
        verifiedVia,
        settledAt,
      },
    }
  );

  return ops;
}

function evaluateSqliteProductionWarnings(dbPath: string): {
  isDurableInProduction: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];
  const inCloudRun = Boolean(process.env.K_SERVICE);
  const inProd = process.env.NODE_ENV === 'production';
  const explicitDurable = process.env.EABAY_SQLITE_DURABLE === 'true';

  if (dbPath === ':memory:') {
    warnings.push(
      'SQLite is running in :memory: mode; all orders, transactions, and webhook locks will be lost on restart.'
    );
    return { isDurableInProduction: false, warnings };
  }

  if (inCloudRun && !explicitDurable) {
    warnings.push(
      'Cloud Run local container disk for SQLite is ephemeral and not shared across instances. Configure EABAY_PAYMENT_STORE=firestore with FIREBASE_SERVICE_ACCOUNT_JSON/GOOGLE_APPLICATION_CREDENTIALS (or Cloud SQL/PostgreSQL), or mount a persistent volume to a single pinned instance with EABAY_SQLITE_DURABLE=true.'
    );
  } else if (inProd && !explicitDurable) {
    warnings.push(
      'Production SQLite requires a durable single-instance local POSIX block volume (never multi-instance or NFS/FUSE) with EABAY_SQLITE_DURABLE=true, or a shared database such as Firestore/Cloud SQL.'
    );
  }

  if (!isFirestoreAdminConfigured()) {
    warnings.push(
      'FIREBASE_SERVICE_ACCOUNT_JSON / GOOGLE_APPLICATION_CREDENTIALS not configured; Firestore settlement mirrors will remain PENDING_SYNC / RETRY_SCHEDULED in SQLite until credentials are provided.'
    );
  }

  return {
    isDurableInProduction: !(inCloudRun || inProd) || explicitDurable,
    warnings,
  };
}

export class SqlitePaymentStore implements PersistentPaymentStore {
  private db: DatabaseSync;
  public readonly dbPath: string;
  private readonly maxSyncAttempts: number;
  private readonly firestoreCommitFn: (
    ops: FirestoreAtomicWriteOp[]
  ) => Promise<{ committed: boolean; conflict?: boolean; reason?: string }>;
  private readonly firestoreFetchDocFn: (
    collection: string,
    docId: string
  ) => Promise<FirestoreStrictDocResult>;
  private readonly firestoreSyncEnabledOverride?: boolean;

  constructor(dbPathOrOptions: string | SqliteStoreOptions = resolveDefaultSqlitePath()) {
    const opts: SqliteStoreOptions =
      typeof dbPathOrOptions === 'string' ? { dbPath: dbPathOrOptions } : dbPathOrOptions;

    this.dbPath = opts.dbPath || resolveDefaultSqlitePath();
    this.maxSyncAttempts = opts.maxSyncAttempts ?? 10;
    this.firestoreCommitFn = opts.firestoreCommitFn || ((ops) => commitFirestoreAtomicWrites(ops));
    this.firestoreFetchDocFn =
      opts.firestoreFetchDocFn || ((col, id) => fetchFirestoreDocumentStrict(col, id));
    this.firestoreSyncEnabledOverride = opts.firestoreSyncEnabledOverride;

    if (this.dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA busy_timeout = 5000;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
  }

  private initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS server_orders (
        order_id TEXT PRIMARY KEY,
        order_collection TEXT NOT NULL,
        customer_id TEXT NOT NULL,
        business_id TEXT,
        business_type TEXT,
        items_json TEXT NOT NULL,
        subtotal REAL NOT NULL,
        delivery_fee REAL NOT NULL,
        platform_fee REAL NOT NULL,
        discount REAL NOT NULL,
        total_amount REAL NOT NULL,
        currency TEXT NOT NULL,
        order_status TEXT NOT NULL,
        payment_status TEXT NOT NULL,
        pricing_source TEXT NOT NULL,
        raw_json TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        fulfilled_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_server_orders_customer ON server_orders(customer_id);

      CREATE TABLE IF NOT EXISTS payment_transactions (
        transaction_id TEXT PRIMARY KEY,
        reference TEXT NOT NULL UNIQUE,
        provider_tx_id TEXT,
        order_id TEXT NOT NULL,
        business_id TEXT,
        customer_id TEXT NOT NULL,
        customer_email TEXT,
        customer_name TEXT,
        customer_phone TEXT,
        gateway TEXT NOT NULL,
        kind TEXT NOT NULL,
        amount REAL NOT NULL,
        currency TEXT NOT NULL,
        status TEXT NOT NULL,
        fulfilled INTEGER NOT NULL DEFAULT 0,
        verified_via TEXT,
        provider_status TEXT,
        receipt_number TEXT,
        failure_reason TEXT,
        created_at INTEGER NOT NULL,
        settled_at INTEGER,
        firestore_sync_status TEXT NOT NULL DEFAULT 'PENDING_SYNC',
        firestore_synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_payment_tx_order ON payment_transactions(order_id);

      CREATE TABLE IF NOT EXISTS payment_order_locks (
        order_id TEXT PRIMARY KEY,
        transaction_id TEXT NOT NULL,
        verified_via TEXT NOT NULL,
        settled_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS payment_webhooks (
        webhook_key TEXT PRIMARY KEY,
        gateway TEXT NOT NULL,
        reference TEXT NOT NULL,
        order_id TEXT NOT NULL,
        received_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS verified_ledger (
        payment_id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL UNIQUE,
        business_id TEXT,
        customer_id TEXT NOT NULL,
        gateway TEXT NOT NULL,
        amount REAL NOT NULL,
        currency TEXT NOT NULL,
        verified_via TEXT NOT NULL,
        settled_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_ledger_business ON verified_ledger(business_id);

      CREATE TABLE IF NOT EXISTS firestore_sync_jobs (
        job_id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL UNIQUE,
        transaction_id TEXT NOT NULL,
        order_collection TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        sync_status TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        max_attempts INTEGER NOT NULL DEFAULT 10,
        last_error TEXT,
        next_retry_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        synced_at INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_sync_jobs_status ON firestore_sync_jobs(sync_status, next_retry_at);
    `);

    // Forward-compatible column migration for pre-existing local SQLite databases
    const cols = this.db
      .prepare('PRAGMA table_info(payment_transactions)')
      .all() as Array<{ name: string }>;
    const colNames = new Set(cols.map((c) => c.name));
    if (!colNames.has('firestore_sync_status')) {
      this.db.exec(
        "ALTER TABLE payment_transactions ADD COLUMN firestore_sync_status TEXT NOT NULL DEFAULT 'PENDING_SYNC';"
      );
    }
    if (!colNames.has('firestore_synced_at')) {
      this.db.exec('ALTER TABLE payment_transactions ADD COLUMN firestore_synced_at INTEGER;');
    }
  }

  private rowToOrder(row: Record<string, any> | undefined): PersistedOrderRecord | undefined {
    if (!row) return undefined;
    return {
      orderId: String(row.order_id),
      orderCollection: row.order_collection === 'card_orders' ? 'card_orders' : 'orders',
      customerId: String(row.customer_id),
      businessId: row.business_id ? String(row.business_id) : undefined,
      businessType: row.business_type ? String(row.business_type) : undefined,
      items: JSON.parse(String(row.items_json || '[]')),
      subtotal: Number(row.subtotal),
      deliveryFee: Number(row.delivery_fee),
      platformFee: Number(row.platform_fee),
      discount: Number(row.discount),
      totalAmount: Number(row.total_amount),
      currency: String(row.currency),
      orderStatus: String(row.order_status),
      paymentStatus: String(row.payment_status),
      pricingSource: String(row.pricing_source),
      rawOrder: JSON.parse(String(row.raw_json || '{}')),
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      fulfilledAt:
        row.fulfilled_at !== null && row.fulfilled_at !== undefined
          ? Number(row.fulfilled_at)
          : undefined,
    };
  }

  private rowToTx(row: Record<string, any> | undefined): ServerPaymentTransaction | undefined {
    if (!row) return undefined;
    return {
      transactionId: String(row.transaction_id),
      reference: String(row.reference),
      providerTxId: row.provider_tx_id ? String(row.provider_tx_id) : undefined,
      orderId: String(row.order_id),
      businessId: row.business_id ? String(row.business_id) : undefined,
      customerId: String(row.customer_id),
      customerEmail: row.customer_email ? String(row.customer_email) : undefined,
      customerName: row.customer_name ? String(row.customer_name) : undefined,
      customerPhone: row.customer_phone ? String(row.customer_phone) : undefined,
      gateway: String(row.gateway),
      kind: String(row.kind) as PaymentChannelKind,
      amount: Number(row.amount),
      currency: String(row.currency),
      status: String(row.status) as PaymentTxStatus,
      fulfilled: Number(row.fulfilled) === 1,
      verifiedVia: row.verified_via
        ? (String(row.verified_via) as 'PROVIDER_API' | 'WEBHOOK')
        : undefined,
      providerStatus: row.provider_status ? String(row.provider_status) : undefined,
      receiptNumber: row.receipt_number ? String(row.receipt_number) : undefined,
      failureReason: row.failure_reason ? String(row.failure_reason) : undefined,
      createdAt: Number(row.created_at),
      settledAt:
        row.settled_at !== null && row.settled_at !== undefined ? Number(row.settled_at) : undefined,
    };
  }

  private rowToSyncJob(row: Record<string, any>): FirestoreSyncJobSummary {
    return {
      jobId: String(row.job_id),
      orderId: String(row.order_id),
      transactionId: String(row.transaction_id),
      orderCollection: row.order_collection === 'card_orders' ? 'card_orders' : 'orders',
      syncStatus: String(row.sync_status) as FirestoreSyncStatus,
      attempts: Number(row.attempts),
      maxAttempts: Number(row.max_attempts),
      lastError: row.last_error ? String(row.last_error) : undefined,
      nextRetryAt: Number(row.next_retry_at),
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      syncedAt:
        row.synced_at !== null && row.synced_at !== undefined ? Number(row.synced_at) : undefined,
    };
  }

  private canAttemptFirestoreSync(): boolean {
    if (typeof this.firestoreSyncEnabledOverride === 'boolean') {
      return this.firestoreSyncEnabledOverride;
    }
    return isFirestoreAdminConfigured();
  }

  async upsertOrder(order: PersistedOrderRecord): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO server_orders (
        order_id, order_collection, customer_id, business_id, business_type,
        items_json, subtotal, delivery_fee, platform_fee, discount, total_amount,
        currency, order_status, payment_status, pricing_source, raw_json,
        created_at, updated_at, fulfilled_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(order_id) DO UPDATE SET
        business_id = excluded.business_id,
        business_type = excluded.business_type,
        items_json = excluded.items_json,
        subtotal = excluded.subtotal,
        delivery_fee = excluded.delivery_fee,
        platform_fee = excluded.platform_fee,
        discount = excluded.discount,
        total_amount = excluded.total_amount,
        currency = excluded.currency,
        order_status = excluded.order_status,
        payment_status = CASE
          WHEN server_orders.payment_status IN ('PAID', 'PAYMENT_VERIFIED', 'REFUNDED')
            THEN server_orders.payment_status
          ELSE excluded.payment_status
        END,
        pricing_source = excluded.pricing_source,
        raw_json = excluded.raw_json,
        updated_at = excluded.updated_at
    `);
    stmt.run(
      order.orderId,
      order.orderCollection,
      order.customerId,
      order.businessId ?? null,
      order.businessType ?? null,
      JSON.stringify(order.items || []),
      order.subtotal,
      order.deliveryFee,
      order.platformFee,
      order.discount,
      order.totalAmount,
      order.currency,
      order.orderStatus,
      order.paymentStatus,
      order.pricingSource,
      JSON.stringify(order.rawOrder || {}),
      order.createdAt,
      order.updatedAt,
      order.fulfilledAt ?? null
    );
  }

  async getOrder(orderId: string): Promise<PersistedOrderRecord | undefined> {
    const row = this.db.prepare('SELECT * FROM server_orders WHERE order_id = ?').get(orderId) as
      | Record<string, any>
      | undefined;
    return this.rowToOrder(row);
  }

  async listOrdersByCustomer(customerId: string): Promise<PersistedOrderRecord[]> {
    const rows = this.db
      .prepare('SELECT * FROM server_orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 100')
      .all(customerId) as Array<Record<string, any>>;
    return rows.map((row) => this.rowToOrder(row)!).filter(Boolean);
  }

  async isOrderFulfilled(orderId: string): Promise<boolean> {
    const lock = this.db
      .prepare('SELECT order_id FROM payment_order_locks WHERE order_id = ?')
      .get(orderId);
    if (lock) return true;
    const order = this.db
      .prepare('SELECT payment_status FROM server_orders WHERE order_id = ?')
      .get(orderId) as { payment_status?: string } | undefined;
    return Boolean(
      order?.payment_status &&
        ['PAID', 'VERIFIED', 'PAYMENT_VERIFIED'].includes(String(order.payment_status))
    );
  }

  async saveTransaction(tx: ServerPaymentTransaction): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO payment_transactions (
        transaction_id, reference, provider_tx_id, order_id, business_id,
        customer_id, customer_email, customer_name, customer_phone,
        gateway, kind, amount, currency, status, fulfilled,
        verified_via, provider_status, receipt_number, failure_reason,
        created_at, settled_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(transaction_id) DO UPDATE SET
        provider_tx_id = COALESCE(excluded.provider_tx_id, payment_transactions.provider_tx_id),
        status = excluded.status,
        fulfilled = excluded.fulfilled,
        verified_via = COALESCE(excluded.verified_via, payment_transactions.verified_via),
        provider_status = COALESCE(excluded.provider_status, payment_transactions.provider_status),
        receipt_number = COALESCE(excluded.receipt_number, payment_transactions.receipt_number),
        failure_reason = COALESCE(excluded.failure_reason, payment_transactions.failure_reason),
        settled_at = COALESCE(excluded.settled_at, payment_transactions.settled_at)
    `);
    stmt.run(
      tx.transactionId,
      tx.reference,
      tx.providerTxId ?? null,
      tx.orderId,
      tx.businessId ?? null,
      tx.customerId,
      tx.customerEmail ?? null,
      tx.customerName ?? null,
      tx.customerPhone ?? null,
      tx.gateway,
      tx.kind,
      tx.amount,
      tx.currency,
      tx.status,
      tx.fulfilled ? 1 : 0,
      tx.verifiedVia ?? null,
      tx.providerStatus ?? null,
      tx.receiptNumber ?? null,
      tx.failureReason ?? null,
      tx.createdAt,
      tx.settledAt ?? null
    );
  }

  async getTransactionById(transactionId: string): Promise<ServerPaymentTransaction | undefined> {
    const row = this.db
      .prepare('SELECT * FROM payment_transactions WHERE transaction_id = ?')
      .get(transactionId) as Record<string, any> | undefined;
    return this.rowToTx(row);
  }

  async getTransactionByReference(reference: string): Promise<ServerPaymentTransaction | undefined> {
    const row = this.db
      .prepare('SELECT * FROM payment_transactions WHERE reference = ? OR provider_tx_id = ?')
      .get(reference, reference) as Record<string, any> | undefined;
    return this.rowToTx(row);
  }

  async getTransactionByIdOrReference(
    transactionId?: string,
    reference?: string
  ): Promise<ServerPaymentTransaction | undefined> {
    if (transactionId) {
      const byId = await this.getTransactionById(transactionId);
      if (byId) return byId;
    }
    if (reference) {
      const byRef = await this.getTransactionByReference(reference);
      if (byRef) return byRef;
    }
    return undefined;
  }

  async markTransactionFailed(transactionId: string, reason: string): Promise<void> {
    this.db
      .prepare(
        `UPDATE payment_transactions
         SET status = 'VERIFICATION_FAILED', failure_reason = ?
         WHERE transaction_id = ? AND fulfilled = 0`
      )
      .run(reason, transactionId);
  }

  async hasProcessedWebhook(webhookKey: string): Promise<boolean> {
    const row = this.db
      .prepare('SELECT webhook_key FROM payment_webhooks WHERE webhook_key = ?')
      .get(webhookKey);
    return Boolean(row);
  }

  private getJobSyncStatus(orderId: string): { status: FirestoreSyncStatus; error?: string } {
    const row = this.db
      .prepare('SELECT sync_status, last_error FROM firestore_sync_jobs WHERE order_id = ?')
      .get(orderId) as { sync_status?: string; last_error?: string } | undefined;
    if (!row) return { status: 'PENDING_SYNC' };
    return {
      status: String(row.sync_status) as FirestoreSyncStatus,
      error: row.last_error ? String(row.last_error) : undefined,
    };
  }

  async commitVerifiedPaymentAtomic(
    params: CommitVerifiedPaymentParams
  ): Promise<CommitVerifiedPaymentResult> {
    const settledAt = Date.now();
    const receiptNumber = `REC-${settledAt.toString().slice(-8)}`;
    let updatedTx: ServerPaymentTransaction | undefined;
    let collection: 'orders' | 'card_orders' = 'orders';
    let jobId = `sync_${params.tx.orderId}`;

    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const freshRow = this.db
        .prepare('SELECT * FROM payment_transactions WHERE transaction_id = ?')
        .get(params.tx.transactionId) as Record<string, any> | undefined;
      const freshTx = this.rowToTx(freshRow);
      if (!freshTx) {
        this.db.exec('ROLLBACK;');
        return {
          ok: false,
          reason: 'TRANSACTION_NOT_FOUND',
          error: 'Payment transaction record no longer exists.',
        };
      }

      if (freshTx.fulfilled && freshTx.status === 'SUCCESSFUL') {
        if (params.webhookKey && !(await this.hasProcessedWebhook(params.webhookKey))) {
          this.db
            .prepare(
              `INSERT OR IGNORE INTO payment_webhooks (webhook_key, gateway, reference, order_id, received_at)
               VALUES (?, ?, ?, ?, ?)`
            )
            .run(params.webhookKey, freshTx.gateway, freshTx.reference, freshTx.orderId, settledAt);
        }
        this.db.exec('COMMIT;');
        const currentSync = this.getJobSyncStatus(freshTx.orderId);
        return {
          ok: true,
          alreadyVerified: true,
          duplicatePrevented: true,
          syncStatus: currentSync.status,
          syncError: currentSync.error,
          tx: freshTx,
        };
      }

      if (params.webhookKey) {
        const existingWebhook = this.db
          .prepare('SELECT webhook_key FROM payment_webhooks WHERE webhook_key = ?')
          .get(params.webhookKey);
        if (existingWebhook) {
          this.db.exec('COMMIT;');
          const currentSync = this.getJobSyncStatus(freshTx.orderId);
          return {
            ok: true,
            alreadyVerified: true,
            duplicatePrevented: true,
            syncStatus: currentSync.status,
            syncError: currentSync.error,
            tx: freshTx,
          };
        }
      }

      const existingLock = this.db
        .prepare('SELECT transaction_id FROM payment_order_locks WHERE order_id = ?')
        .get(freshTx.orderId) as { transaction_id?: string } | undefined;

      if (existingLock) {
        if (existingLock.transaction_id === freshTx.transactionId) {
          this.db.exec('COMMIT;');
          const currentSync = this.getJobSyncStatus(freshTx.orderId);
          return {
            ok: true,
            alreadyVerified: true,
            duplicatePrevented: true,
            syncStatus: currentSync.status,
            syncError: currentSync.error,
            tx: freshTx,
          };
        }
        this.db.exec('ROLLBACK;');
        return {
          ok: false,
          reason: 'ORDER_ALREADY_FULFILLED',
          error: `Order ${freshTx.orderId} has already been paid and fulfilled.`,
        };
      }

      // Claim single-fulfillment lock + webhook idempotency key atomically
      this.db
        .prepare(
          `INSERT INTO payment_order_locks (order_id, transaction_id, verified_via, settled_at)
           VALUES (?, ?, ?, ?)`
        )
        .run(freshTx.orderId, freshTx.transactionId, params.verifiedVia, settledAt);

      if (params.webhookKey) {
        this.db
          .prepare(
            `INSERT INTO payment_webhooks (webhook_key, gateway, reference, order_id, received_at)
             VALUES (?, ?, ?, ?, ?)`
          )
          .run(params.webhookKey, freshTx.gateway, freshTx.reference, freshTx.orderId, settledAt);
      }

      this.db
        .prepare(
          `UPDATE payment_transactions
           SET status = 'SUCCESSFUL',
               fulfilled = 1,
               verified_via = ?,
               provider_status = ?,
               provider_tx_id = COALESCE(?, provider_tx_id),
               receipt_number = ?,
               settled_at = ?,
               firestore_sync_status = 'PENDING_SYNC'
           WHERE transaction_id = ?`
        )
        .run(
          params.verifiedVia,
          params.providerStatus,
          params.providerTxId ?? null,
          receiptNumber,
          settledAt,
          freshTx.transactionId
        );

      const storedOrder = await this.getOrder(freshTx.orderId);
      if (storedOrder) {
        collection = storedOrder.orderCollection;
        this.db
          .prepare(
            `UPDATE server_orders
             SET payment_status = 'PAID',
                 order_status = CASE
                   WHEN order_status IN ('PENDING_PAYMENT', 'AWAITING_PAYMENT') THEN 'CONFIRMED'
                   ELSE order_status
                 END,
                 fulfilled_at = ?,
                 updated_at = ?
             WHERE order_id = ?`
          )
          .run(settledAt, settledAt, freshTx.orderId);
      }

      this.db
        .prepare(
          `INSERT INTO verified_ledger (
            payment_id, order_id, business_id, customer_id, gateway,
            amount, currency, verified_via, settled_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          freshTx.transactionId,
          freshTx.orderId,
          freshTx.businessId ?? null,
          freshTx.customerId,
          freshTx.gateway,
          freshTx.amount,
          freshTx.currency,
          params.verifiedVia,
          settledAt
        );

      updatedTx = {
        ...freshTx,
        status: 'SUCCESSFUL',
        fulfilled: true,
        verifiedVia: params.verifiedVia,
        providerStatus: params.providerStatus,
        providerTxId: params.providerTxId || freshTx.providerTxId,
        receiptNumber,
        settledAt,
      };

      // Enqueue durable Firestore sync job inside the same SQLite transaction so crashes never lose pending syncs
      const jobPayload = {
        tx: updatedTx,
        collection,
        verifiedVia: params.verifiedVia,
        receiptNumber,
        settledAt,
        webhookKey: params.webhookKey,
      };
      jobId = `sync_${freshTx.orderId}`;
      this.db
        .prepare(
          `INSERT OR IGNORE INTO firestore_sync_jobs (
            job_id, order_id, transaction_id, order_collection, payload_json,
            sync_status, attempts, max_attempts, next_retry_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, 'PENDING_SYNC', 0, ?, ?, ?, ?)`
        )
        .run(
          jobId,
          freshTx.orderId,
          freshTx.transactionId,
          collection,
          JSON.stringify(jobPayload),
          this.maxSyncAttempts,
          settledAt,
          settledAt,
          settledAt
        );

      this.db.exec('COMMIT;');
    } catch (err: any) {
      try {
        this.db.exec('ROLLBACK;');
      } catch {
        // ignore
      }
      return {
        ok: false,
        reason: 'DB_ERROR',
        error: err?.message || 'Atomic payment persistence error.',
      };
    }

    // Immediately attempt idempotent Firestore sync (never swallows errors; persists PENDING/RETRY status on failure)
    const syncOutcome = await this.executeSyncJobRow(jobId);

    return {
      ok: true,
      alreadyVerified: false,
      duplicatePrevented: false,
      syncStatus: syncOutcome.status,
      syncError: syncOutcome.error,
      tx: updatedTx!,
    };
  }

  private async executeSyncJobRow(jobId: string): Promise<{
    orderId: string;
    transactionId: string;
    status: FirestoreSyncStatus;
    error?: string;
  }> {
    const row = this.db
      .prepare('SELECT * FROM firestore_sync_jobs WHERE job_id = ?')
      .get(jobId) as Record<string, any> | undefined;

    if (!row) {
      return {
        orderId: '',
        transactionId: '',
        status: 'FAILED_PERMANENT',
        error: 'Sync job record not found.',
      };
    }

    const orderId = String(row.order_id);
    const transactionId = String(row.transaction_id);
    const currentStatus = String(row.sync_status) as FirestoreSyncStatus;

    if (currentStatus === 'SYNCED' || currentStatus === 'CONFLICT_DUPLICATE_PREVENTED') {
      return {
        orderId,
        transactionId,
        status: currentStatus,
        error: row.last_error ? String(row.last_error) : undefined,
      };
    }

    const now = Date.now();
    const attempts = Number(row.attempts) + 1;
    const maxAttempts = Number(row.max_attempts) || this.maxSyncAttempts;
    const payload = JSON.parse(String(row.payload_json));

    if (!this.canAttemptFirestoreSync()) {
      const errorMsg =
        'Firestore Service Account credentials (FIREBASE_SERVICE_ACCOUNT_JSON / GOOGLE_APPLICATION_CREDENTIALS) not configured; settlement held in persistent retry queue.';
      const backoffMs = Math.min(3_600_000, 15_000 * Math.pow(2, Math.max(0, attempts - 1)));
      const nextStatus: FirestoreSyncStatus =
        attempts >= maxAttempts ? 'FAILED_PERMANENT' : 'RETRY_SCHEDULED';
      this.persistJobOutcome(jobId, transactionId, nextStatus, attempts, errorMsg, now + backoffMs, undefined);
      console.warn(
        `[PAYMENT_SYNC] order=${orderId} tx=${transactionId} status=${nextStatus} attempts=${attempts}: ${errorMsg}`
      );
      return { orderId, transactionId, status: nextStatus, error: errorMsg };
    }

    const fullOps = buildSettlementFirestoreOps(payload, { includeCreateOnlyLocks: true });
    let commitRes = await this.firestoreCommitFn(fullOps);

    if (commitRes.committed) {
      this.persistJobOutcome(jobId, transactionId, 'SYNCED', attempts, undefined, now, now);
      return { orderId, transactionId, status: 'SYNCED' };
    }

    // Idempotent conflict recovery: check whether Firestore lock belongs to THIS exact transactionId
    if (commitRes.conflict) {
      const existingLock = await this.firestoreFetchDocFn('payment_order_locks', orderId);
      if (existingLock.ok && existingLock.exists && existingLock.data) {
        const remoteTxId = String(existingLock.data.transactionId || '');
        if (remoteTxId === transactionId) {
          // Safe idempotent retry: the same transaction already holds the Firestore lock; sync idempotent UPSERT/PATCH docs only
          const idempotentOps = buildSettlementFirestoreOps(payload, { includeCreateOnlyLocks: false });
          commitRes = await this.firestoreCommitFn(idempotentOps);
          if (commitRes.committed) {
            this.persistJobOutcome(jobId, transactionId, 'SYNCED', attempts, undefined, now, now);
            return { orderId, transactionId, status: 'SYNCED' };
          }
        } else {
          const conflictMsg = `Duplicate prevention triggered: Firestore payment_order_locks/${orderId} already claimed by different transaction '${remoteTxId}'.`;
          this.persistJobOutcome(
            jobId,
            transactionId,
            'CONFLICT_DUPLICATE_PREVENTED',
            attempts,
            conflictMsg,
            now,
            undefined
          );
          console.error(`[PAYMENT_SYNC_CONFLICT] order=${orderId} tx=${transactionId}: ${conflictMsg}`);
          return {
            orderId,
            transactionId,
            status: 'CONFLICT_DUPLICATE_PREVENTED',
            error: conflictMsg,
          };
        }
      }
    }

    const errMsg = commitRes.reason || 'Unknown Firestore settlement commit failure.';
    const backoffMs = Math.min(3_600_000, 15_000 * Math.pow(2, Math.max(0, attempts - 1)));
    const nextStatus: FirestoreSyncStatus =
      attempts >= maxAttempts ? 'FAILED_PERMANENT' : 'RETRY_SCHEDULED';
    this.persistJobOutcome(jobId, transactionId, nextStatus, attempts, errMsg, now + backoffMs, undefined);

    if (nextStatus === 'FAILED_PERMANENT') {
      console.error(
        `[PAYMENT_SYNC_PERMANENT_FAILURE] order=${orderId} tx=${transactionId} attempts=${attempts}: ${errMsg}`
      );
    } else {
      console.warn(
        `[PAYMENT_SYNC_RETRY_SCHEDULED] order=${orderId} tx=${transactionId} attempts=${attempts} nextRetryInMs=${backoffMs}: ${errMsg}`
      );
    }

    return { orderId, transactionId, status: nextStatus, error: errMsg };
  }

  private persistJobOutcome(
    jobId: string,
    transactionId: string,
    status: FirestoreSyncStatus,
    attempts: number,
    lastError: string | undefined,
    nextRetryAt: number,
    syncedAt: number | undefined
  ) {
    const now = Date.now();
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      this.db
        .prepare(
          `UPDATE firestore_sync_jobs
           SET sync_status = ?,
               attempts = ?,
               last_error = ?,
               next_retry_at = ?,
               updated_at = ?,
               synced_at = COALESCE(?, synced_at)
           WHERE job_id = ?`
        )
        .run(status, attempts, lastError ?? null, nextRetryAt, now, syncedAt ?? null, jobId);

      this.db
        .prepare(
          `UPDATE payment_transactions
           SET firestore_sync_status = ?,
               firestore_synced_at = COALESCE(?, firestore_synced_at)
           WHERE transaction_id = ?`
        )
        .run(status, syncedAt ?? null, transactionId);

      this.db.exec('COMMIT;');
    } catch (err) {
      try {
        this.db.exec('ROLLBACK;');
      } catch {
        // ignore
      }
      throw err;
    }
  }

  async reconcilePendingFirestoreSyncs(
    options: { forceAll?: boolean; orderId?: string } = {}
  ): Promise<ReconciliationBatchReport> {
    const now = Date.now();
    let rows: Array<Record<string, any>>;

    if (options.orderId) {
      rows = this.db
        .prepare(
          `SELECT * FROM firestore_sync_jobs
           WHERE order_id = ? AND sync_status != 'SYNCED' AND sync_status != 'CONFLICT_DUPLICATE_PREVENTED'`
        )
        .all(options.orderId) as Array<Record<string, any>>;
    } else if (options.forceAll) {
      rows = this.db
        .prepare(
          `SELECT * FROM firestore_sync_jobs
           WHERE sync_status IN ('PENDING_SYNC', 'RETRY_SCHEDULED', 'FAILED_PERMANENT')
           ORDER BY created_at ASC`
        )
        .all() as Array<Record<string, any>>;
    } else {
      rows = this.db
        .prepare(
          `SELECT * FROM firestore_sync_jobs
           WHERE sync_status IN ('PENDING_SYNC', 'RETRY_SCHEDULED') AND next_retry_at <= ?
           ORDER BY next_retry_at ASC`
        )
        .all(now) as Array<Record<string, any>>;
    }

    const report: ReconciliationBatchReport = {
      attempted: 0,
      synced: 0,
      retryScheduled: 0,
      failedPermanent: 0,
      conflicts: 0,
      results: [],
    };

    for (const row of rows) {
      report.attempted += 1;
      const jobId = String(row.job_id);
      const outcome = await this.executeSyncJobRow(jobId);
      report.results.push({ jobId, ...outcome });
      if (outcome.status === 'SYNCED') report.synced += 1;
      else if (outcome.status === 'RETRY_SCHEDULED') report.retryScheduled += 1;
      else if (outcome.status === 'FAILED_PERMANENT') report.failedPermanent += 1;
      else if (outcome.status === 'CONFLICT_DUPLICATE_PREVENTED') report.conflicts += 1;
    }

    return report;
  }

  async getSyncMonitoringStatus(): Promise<SyncMonitoringStatus> {
    const rows = this.db
      .prepare('SELECT * FROM firestore_sync_jobs ORDER BY updated_at DESC LIMIT 200')
      .all() as Array<Record<string, any>>;
    const jobs = rows.map((r) => this.rowToSyncJob(r));

    const counts = {
      pendingSync: 0,
      retryScheduled: 0,
      synced: 0,
      failedPermanent: 0,
      conflicts: 0,
      total: jobs.length,
    };

    let oldestPendingAt: number | undefined;
    for (const j of jobs) {
      if (j.syncStatus === 'PENDING_SYNC') counts.pendingSync += 1;
      else if (j.syncStatus === 'RETRY_SCHEDULED') counts.retryScheduled += 1;
      else if (j.syncStatus === 'SYNCED') counts.synced += 1;
      else if (j.syncStatus === 'FAILED_PERMANENT') counts.failedPermanent += 1;
      else if (j.syncStatus === 'CONFLICT_DUPLICATE_PREVENTED') counts.conflicts += 1;

      if (j.syncStatus !== 'SYNCED') {
        if (oldestPendingAt === undefined || j.createdAt < oldestPendingAt) {
          oldestPendingAt = j.createdAt;
        }
      }
    }

    return {
      storage: this.getStorageInfo(),
      counts,
      hasPendingOrFailed:
        counts.pendingSync + counts.retryScheduled + counts.failedPermanent + counts.conflicts > 0,
      oldestPendingAt,
      jobs,
    };
  }

  getStorageInfo(): PaymentStorageInfo {
    const { isDurableInProduction, warnings } = evaluateSqliteProductionWarnings(this.dbPath);
    return {
      backend: 'sqlite',
      isSharedAcrossInstances: false,
      isDurableInProduction,
      firestoreAdminConfigured: this.canAttemptFirestoreSync(),
      dbPath: this.dbPath,
      warnings,
    };
  }

  async getVerifiedLedger(businessId?: string): Promise<VerifiedLedgerRecord[]> {
    const rows = businessId
      ? (this.db
          .prepare('SELECT * FROM verified_ledger WHERE business_id = ? ORDER BY settled_at DESC')
          .all(businessId) as Array<Record<string, any>>)
      : (this.db
          .prepare('SELECT * FROM verified_ledger ORDER BY settled_at DESC')
          .all() as Array<Record<string, any>>);

    return rows.map((row) => ({
      paymentId: String(row.payment_id),
      orderId: String(row.order_id),
      businessId: row.business_id ? String(row.business_id) : undefined,
      customerId: String(row.customer_id),
      gateway: String(row.gateway),
      amount: Number(row.amount),
      currency: String(row.currency),
      verifiedVia: String(row.verified_via) as 'PROVIDER_API' | 'WEBHOOK',
      settledAt: Number(row.settled_at),
    }));
  }

  close(): void {
    this.db.close();
  }
}

/**
 * Multi-instance shared persistent store backed directly by Cloud Firestore atomic `:commit`
 * transactions using Service Account credentials (`SET_CREATE_ONLY` preconditions on locks/webhooks).
 */
export class FirestoreSharedPaymentStore implements PersistentPaymentStore {
  async upsertOrder(order: PersistedOrderRecord): Promise<void> {
    const res = await commitFirestoreAtomicWrites([
      {
        type: 'UPSERT',
        collection: 'server_orders',
        docId: order.orderId,
        data: {
          orderId: order.orderId,
          orderCollection: order.orderCollection,
          customerId: order.customerId,
          businessId: order.businessId || '',
          businessType: order.businessType || '',
          items: order.items || [],
          subtotal: order.subtotal,
          deliveryFee: order.deliveryFee,
          platformFee: order.platformFee,
          discount: order.discount,
          totalAmount: order.totalAmount,
          currency: order.currency,
          orderStatus: order.orderStatus,
          paymentStatus: order.paymentStatus,
          pricingSource: order.pricingSource,
          rawOrder: order.rawOrder || {},
          createdAt: order.createdAt,
          updatedAt: order.updatedAt,
          fulfilledAt: order.fulfilledAt ?? null,
        },
      },
    ]);
    if (!res.committed) {
      throw new Error(`FirestoreSharedPaymentStore.upsertOrder failed: ${res.reason}`);
    }
  }

  async getOrder(orderId: string): Promise<PersistedOrderRecord | undefined> {
    const res = await fetchFirestoreDocumentStrict('server_orders', orderId);
    if (!res.ok) {
      throw new Error(`FirestoreSharedPaymentStore.getOrder failed: ${(res as { error: string }).error}`);
    }
    if (!res.exists || !res.data) return undefined;
    const d = res.data;
    return {
      orderId: String(d.orderId || orderId),
      orderCollection: d.orderCollection === 'card_orders' ? 'card_orders' : 'orders',
      customerId: String(d.customerId || ''),
      businessId: d.businessId ? String(d.businessId) : undefined,
      businessType: d.businessType ? String(d.businessType) : undefined,
      items: Array.isArray(d.items) ? d.items : [],
      subtotal: Number(d.subtotal),
      deliveryFee: Number(d.deliveryFee),
      platformFee: Number(d.platformFee),
      discount: Number(d.discount),
      totalAmount: Number(d.totalAmount),
      currency: String(d.currency),
      orderStatus: String(d.orderStatus || 'NEW'),
      paymentStatus: String(d.paymentStatus || 'PAYMENT_REQUIRED'),
      pricingSource: String(d.pricingSource || 'SERVER_CATALOG_RECOMPUTED'),
      rawOrder: (d.rawOrder as Record<string, any>) || d,
      createdAt: Number(d.createdAt),
      updatedAt: Number(d.updatedAt),
      fulfilledAt: d.fulfilledAt ? Number(d.fulfilledAt) : undefined,
    };
  }

  async listOrdersByCustomer(customerId: string): Promise<PersistedOrderRecord[]> {
    const colRes = await fetchFirestoreCollectionStrict('server_orders', { pageSize: 200 });
    if (!colRes.ok) {
      throw new Error(`FirestoreSharedPaymentStore.listOrdersByCustomer failed: ${(colRes as { error: string }).error}`);
    }
    const docs = (colRes as { ok: true; docs: Array<Record<string, any>> }).docs;
    return docs
      .filter((d) => String(d.customerId || '') === customerId)
      .map((d) => ({
        orderId: String(d.orderId || d.id),
        orderCollection: (d.orderCollection === 'card_orders' ? 'card_orders' : 'orders') as 'orders' | 'card_orders',
        customerId: String(d.customerId || ''),
        businessId: d.businessId ? String(d.businessId) : undefined,
        businessType: d.businessType ? String(d.businessType) : undefined,
        items: Array.isArray(d.items) ? d.items : [],
        subtotal: Number(d.subtotal || 0),
        deliveryFee: Number(d.deliveryFee || 0),
        platformFee: Number(d.platformFee || 0),
        discount: Number(d.discount || 0),
        totalAmount: Number(d.totalAmount || 0),
        currency: String(d.currency || 'ETB'),
        orderStatus: String(d.orderStatus || 'NEW'),
        paymentStatus: String(d.paymentStatus || 'PAYMENT_REQUIRED'),
        pricingSource: String(d.pricingSource || 'SERVER_CATALOG_RECOMPUTED'),
        rawOrder: (d.rawOrder as Record<string, any>) || d,
        createdAt: Number(d.createdAt || 0),
        updatedAt: Number(d.updatedAt || 0),
        fulfilledAt: d.fulfilledAt ? Number(d.fulfilledAt) : undefined,
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  async isOrderFulfilled(orderId: string): Promise<boolean> {
    const lockRes = await fetchFirestoreDocumentStrict('payment_order_locks', orderId);
    if (!lockRes.ok) {
      throw new Error(`FirestoreSharedPaymentStore.isOrderFulfilled failed: ${(lockRes as { error: string }).error}`);
    }
    if (lockRes.exists) return true;
    const ord = await this.getOrder(orderId);
    return Boolean(
      ord?.paymentStatus && ['PAID', 'VERIFIED', 'PAYMENT_VERIFIED'].includes(ord.paymentStatus)
    );
  }

  async saveTransaction(tx: ServerPaymentTransaction): Promise<void> {
    const writes: FirestoreAtomicWriteOp[] = [
      {
        type: 'UPSERT',
        collection: 'payment_transactions',
        docId: tx.transactionId,
        data: { ...tx },
      },
      {
        type: 'UPSERT',
        collection: 'payment_transaction_refs',
        docId: sanitizeDocId(tx.reference),
        data: { reference: tx.reference, transactionId: tx.transactionId },
      },
    ];
    if (tx.providerTxId) {
      writes.push({
        type: 'UPSERT',
        collection: 'payment_transaction_refs',
        docId: sanitizeDocId(tx.providerTxId),
        data: { reference: tx.providerTxId, transactionId: tx.transactionId },
      });
    }
    const res = await commitFirestoreAtomicWrites(writes);
    if (!res.committed) {
      throw new Error(`FirestoreSharedPaymentStore.saveTransaction failed: ${res.reason}`);
    }
  }

  async getTransactionById(transactionId: string): Promise<ServerPaymentTransaction | undefined> {
    const res = await fetchFirestoreDocumentStrict('payment_transactions', transactionId);
    if (!res.ok) {
      throw new Error(`FirestoreSharedPaymentStore.getTransactionById failed: ${(res as { error: string }).error}`);
    }
    if (!res.exists || !res.data) return undefined;
    return res.data as unknown as ServerPaymentTransaction;
  }

  async getTransactionByReference(reference: string): Promise<ServerPaymentTransaction | undefined> {
    const refRes = await fetchFirestoreDocumentStrict(
      'payment_transaction_refs',
      sanitizeDocId(reference)
    );
    if (!refRes.ok) {
      throw new Error(`FirestoreSharedPaymentStore.getTransactionByReference failed: ${(refRes as { error: string }).error}`);
    }
    if (!refRes.exists || !refRes.data?.transactionId) return undefined;
    return this.getTransactionById(String(refRes.data.transactionId));
  }

  async getTransactionByIdOrReference(
    transactionId?: string,
    reference?: string
  ): Promise<ServerPaymentTransaction | undefined> {
    if (transactionId) {
      const byId = await this.getTransactionById(transactionId);
      if (byId) return byId;
    }
    if (reference) {
      const byRef = await this.getTransactionByReference(reference);
      if (byRef) return byRef;
    }
    return undefined;
  }

  async markTransactionFailed(transactionId: string, reason: string): Promise<void> {
    await commitFirestoreAtomicWrites([
      {
        type: 'PATCH',
        collection: 'payment_transactions',
        docId: transactionId,
        data: { status: 'VERIFICATION_FAILED', failureReason: reason },
        updateMaskFields: ['status', 'failureReason'],
      },
    ]);
  }

  async hasProcessedWebhook(webhookKey: string): Promise<boolean> {
    const res = await fetchFirestoreDocumentStrict('payment_webhooks', sanitizeDocId(webhookKey));
    if (!res.ok) {
      throw new Error(`FirestoreSharedPaymentStore.hasProcessedWebhook failed: ${(res as { error: string }).error}`);
    }
    return res.exists;
  }

  async commitVerifiedPaymentAtomic(
    params: CommitVerifiedPaymentParams
  ): Promise<CommitVerifiedPaymentResult> {
    const freshTx = await this.getTransactionById(params.tx.transactionId);
    if (!freshTx) {
      return {
        ok: false,
        reason: 'TRANSACTION_NOT_FOUND',
        error: 'Payment transaction record no longer exists.',
      };
    }

    if (freshTx.fulfilled && freshTx.status === 'SUCCESSFUL') {
      return {
        ok: true,
        alreadyVerified: true,
        duplicatePrevented: true,
        syncStatus: 'SYNCED',
        tx: freshTx,
      };
    }

    const storedOrder = await this.getOrder(freshTx.orderId);
    const collection: 'orders' | 'card_orders' = storedOrder?.orderCollection || 'orders';
    const settledAt = Date.now();
    const receiptNumber = `REC-${settledAt.toString().slice(-8)}`;
    const updatedTx: ServerPaymentTransaction = {
      ...freshTx,
      status: 'SUCCESSFUL',
      fulfilled: true,
      verifiedVia: params.verifiedVia,
      providerStatus: params.providerStatus,
      providerTxId: params.providerTxId || freshTx.providerTxId,
      receiptNumber,
      settledAt,
    };

    const ops: FirestoreAtomicWriteOp[] = [
      ...buildSettlementFirestoreOps(
        {
          tx: updatedTx,
          collection,
          verifiedVia: params.verifiedVia,
          receiptNumber,
          settledAt,
          webhookKey: params.webhookKey,
        },
        { includeCreateOnlyLocks: true }
      ),
      {
        type: 'PATCH',
        collection: 'payment_transactions',
        docId: updatedTx.transactionId,
        data: {
          status: 'SUCCESSFUL',
          fulfilled: true,
          verifiedVia: params.verifiedVia,
          providerStatus: params.providerStatus,
          providerTxId: updatedTx.providerTxId || '',
          receiptNumber,
          settledAt,
        },
        updateMaskFields: [
          'status',
          'fulfilled',
          'verifiedVia',
          'providerStatus',
          'providerTxId',
          'receiptNumber',
          'settledAt',
        ],
      },
      {
        type: 'PATCH',
        collection: 'server_orders',
        docId: updatedTx.orderId,
        data: { paymentStatus: 'PAID', fulfilledAt: settledAt, updatedAt: settledAt },
        updateMaskFields: ['paymentStatus', 'fulfilledAt', 'updatedAt'],
      },
    ];

    const commitRes = await commitFirestoreAtomicWrites(ops);
    if (commitRes.committed) {
      return {
        ok: true,
        alreadyVerified: false,
        duplicatePrevented: false,
        syncStatus: 'SYNCED',
        tx: updatedTx,
      };
    }

    if (commitRes.conflict) {
      const existingLock = await fetchFirestoreDocumentStrict('payment_order_locks', freshTx.orderId);
      if (existingLock.ok && existingLock.exists && existingLock.data?.transactionId === freshTx.transactionId) {
        return {
          ok: true,
          alreadyVerified: true,
          duplicatePrevented: true,
          syncStatus: 'SYNCED',
          tx: updatedTx,
        };
      }
      return {
        ok: false,
        reason: 'ORDER_ALREADY_FULFILLED',
        error: `Order ${freshTx.orderId} has already been paid and fulfilled.`,
      };
    }

    return {
      ok: false,
      reason: 'DB_ERROR',
      error: commitRes.reason || 'Shared Firestore atomic payment commit failed.',
    };
  }

  async getVerifiedLedger(businessId?: string): Promise<VerifiedLedgerRecord[]> {
    const colRes = await fetchFirestoreCollectionStrict('ledgerEntries', { pageSize: 200 });
    if (!colRes.ok) {
      throw new Error(`FirestoreSharedPaymentStore.getVerifiedLedger failed: ${(colRes as { error: string }).error}`);
    }
    const docs = (colRes as { ok: true; docs: Array<Record<string, any>> }).docs;
    const entries = docs.map((d) => ({
      paymentId: String(d.paymentId || d.id),
      orderId: String(d.orderId || ''),
      businessId: d.businessId ? String(d.businessId) : undefined,
      customerId: String(d.customerId || ''),
      gateway: String(d.gateway || ''),
      amount: Number(d.amount || 0),
      currency: String(d.currency || ''),
      verifiedVia: (String(d.verifiedVia || 'PROVIDER_API') as 'PROVIDER_API' | 'WEBHOOK'),
      settledAt: Number(d.settledAt || 0),
    }));
    const filtered = businessId ? entries.filter((e) => e.businessId === businessId) : entries;
    return filtered.sort((a, b) => b.settledAt - a.settledAt);
  }

  async reconcilePendingFirestoreSyncs(): Promise<ReconciliationBatchReport> {
    return {
      attempted: 0,
      synced: 0,
      retryScheduled: 0,
      failedPermanent: 0,
      conflicts: 0,
      results: [],
    };
  }

  async getSyncMonitoringStatus(): Promise<SyncMonitoringStatus> {
    return {
      storage: this.getStorageInfo(),
      counts: {
        pendingSync: 0,
        retryScheduled: 0,
        synced: 0,
        failedPermanent: 0,
        conflicts: 0,
        total: 0,
      },
      hasPendingOrFailed: false,
      jobs: [],
    };
  }

  getStorageInfo(): PaymentStorageInfo {
    return {
      backend: 'firestore',
      isSharedAcrossInstances: true,
      isDurableInProduction: true,
      firestoreAdminConfigured: isFirestoreAdminConfigured(),
      warnings: [],
    };
  }

  close(): void {
    // Stateless HTTPS REST client; no local handles to close
  }
}

export function createPersistentPaymentStore(
  dbPathOrOptions?: string | SqliteStoreOptions | { backend?: 'sqlite' | 'firestore'; dbPath?: string }
): PersistentPaymentStore {
  if (typeof dbPathOrOptions === 'string') {
    return new SqlitePaymentStore(dbPathOrOptions);
  }
  if (dbPathOrOptions && 'backend' in dbPathOrOptions && dbPathOrOptions.backend === 'firestore') {
    if (!isFirestoreAdminConfigured() && !process.env.FIRESTORE_EMULATOR_HOST) {
      throw new Error(
        'EABAY_PAYMENT_STORE=firestore requires FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS.'
      );
    }
    return new FirestoreSharedPaymentStore();
  }
  if (dbPathOrOptions && ('firestoreCommitFn' in dbPathOrOptions || 'dbPath' in dbPathOrOptions)) {
    return new SqlitePaymentStore(dbPathOrOptions as SqliteStoreOptions);
  }

  const requested = (process.env.EABAY_PAYMENT_STORE || '').trim().toLowerCase();
  const isProdOrCloudRun = process.env.NODE_ENV === 'production' || Boolean(process.env.K_SERVICE);

  if (requested === 'firestore') {
    if (!isFirestoreAdminConfigured() && !process.env.FIRESTORE_EMULATOR_HOST) {
      throw new Error(
        'EABAY_PAYMENT_STORE=firestore requires FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS.'
      );
    }
    return new FirestoreSharedPaymentStore();
  }

  if (requested !== 'sqlite' && isProdOrCloudRun && isFirestoreAdminConfigured()) {
    return new FirestoreSharedPaymentStore();
  }

  return new SqlitePaymentStore();
}
