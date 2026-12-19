# EABAY Firestore Security Specification & Adversarial Audit

## 1. Core Data Invariants
1. **Strict Ownership Source of Truth (`resource.data`)**:
   - Updates and deletes on existing documents (`products`, `menuItems`, `menuCategories`, `restaurants`, `shops`, `user_fcm_tokens`, `favorites`, `reviews`, `restaurantReviews`, `productReviews`, `teacher_reviews`, `edigital_news`, `notifications`, `orders`, `packages`) MUST authorize solely against the **existing** `resource.data` (and its trusted parent business resolved via `resource.data.shopId` / `resource.data.restaurantId`), NEVER against `request.resource.data`.
2. **Immutable Ownership & Parent References**:
   - Clients cannot mutate `ownerId`, `sellerId`, `shopId`, `restaurantId`, `userId`, `customerId`, `studentId`, `authorId`, `recipientId`, or `createdAt` during an `update`.
   - On `create` for sub-entities (`products`, `menuItems`, `menuCategories`), the referenced parent business (`shopId` / `restaurantId`) MUST exist and be owned by `request.auth.uid`, preventing cross-merchant item injection even if an attacker supplies their own `ownerId` or `sellerId`.
3. **Protected Financial & Admin State**:
   - Non-admin clients cannot escalate `users/{uid}` to admin roles (`role`, `isAdmin`, `adminRole`, `verifiedAdmin`) and cannot write `/admins/{uid}`, `/payment_order_locks/{orderId}`, `/payment_webhooks/{eventId}`, `/ledgerEntries`, `/settlements`, `/sellerSettlements`, or `/payments`.
   - Non-admin clients cannot alter order financial breakdown (`items`, `subtotal`, `deliveryFee`, `platformFee`, `discount`, `totalAmount`, `currency`, `price`) on existing `orders` or `packages`, and cannot set `paymentStatus` to settled/verified/refunded states (`PAID`, `VERIFIED`, `PAYMENT_VERIFIED`, `REFUNDED`).
   - Suspended or rejected businesses cannot reinstate themselves to `APPROVED` without `isVerifiedAdmin()`.
4. **PII Isolation & Private Data Containment**:
   - All personal records (`/users/{userId}`, `/users/{userId}/private/{docId}`, `/notificationPreferences/{userId}`, `/notifications/{id}`, `/orders/{id}`, `/packages/{id}`, `/user_fcm_tokens/{id}`, `/favorites/{id}`, `/card_orders/{id}`, `/storage_files/{id}`) are strictly restricted on reads and writes to the authenticated owner (`request.auth.uid`), assigned counterparty (e.g. `riderId` or merchant owner on orders), or verified admin. Non-owners receive `PERMISSION_DENIED`.
5. **Batch Atomicity & Resource Size Guarding**:
   - Atomic `writeBatch` creation of parent business documents (`restaurants`, `shops`) and starter child items (`menuItems`, `products`) is validated via `existsAfter`/`getAfter`, while string/list payload fields enforce strict `.size()` limits to prevent Denial-of-Wallet storage abuse.

## 2. Adversarial "Dirty Dozen" Ownership & Tampering Payloads
1. **Product Takeover via `ownerId` Spoof**: Attacker updates `products/prod-victim-1` submitting `{ ownerId: attackerUid, price: 0.01 }` -> **DENIED** (`resource.data` belongs to victim's shop; `ownerId`/`shopId` immutable).
2. **Product Takeover via `shopId` Rebinding**: Attacker updates `products/prod-victim-1` submitting `{ shopId: attackerShopId, price: 1 }` -> **DENIED** (`resource.data.shopId` belongs to victim; `shopId` immutable).
3. **Product Cross-Store Injection on Create**: Attacker creates `products/prod-fake-1` with `{ shopId: victimShopId, sellerId: attackerUid, ownerId: attackerUid }` -> **DENIED** (must satisfy `isShopOwner(request.resource.data.shopId)`).
4. **Menu Item Takeover via `restaurantId` Rebinding**: Attacker updates `menuItems/item-victim-1` submitting `{ restaurantId: attackerRestId, price: 0.01 }` -> **DENIED** (`resource.data.restaurantId` is checked and immutable).
5. **Menu Category Takeover via `ownerId` Spoof**: Attacker updates `menuCategories/cat-victim-1` submitting `{ ownerId: attackerUid, name: "Hacked" }` -> **DENIED**.
6. **FCM Token Overwrite Across Users**: Attacker updates `user_fcm_tokens/victim_token` submitting `{ userId: attackerUid, token: "attacker_tok" }` -> **DENIED** (`resource.data.userId != attackerUid`).
7. **Favorite Overwrite Across Users**: Attacker updates `favorites/victim_fav` submitting `{ userId: attackerUid }` -> **DENIED**.
8. **Order Total / Currency Tampering**: Customer or rider updates `orders/ord-1` submitting `{ totalAmount: 0.01, currency: "USD" }` -> **DENIED** (`totalAmount`, `subtotal`, `deliveryFee`, `platformFee`, `discount`, `currency`, `items` immutable to non-admins).
9. **Client-Side Paid Forgery**: Customer updates `orders/ord-1` submitting `{ paymentStatus: "PAID" }` -> **DENIED** (settled payment statuses restricted to `isVerifiedAdmin()` / Admin SDK).
10. **Client Payment Record Creation**: Signed-in user attempts `create` on `payments/pay-fake` with `{ status: "PAYMENT_VERIFIED", amount: 500 }` -> **DENIED** (`/payments` writes restricted to trusted server/admin).
11. **Admin Privilege Escalation**: Signed-in user updates `users/{uid}` setting `{ role: "admin", isAdmin: true }` or writes `/admins/{uid}` -> **DENIED**.
12. **Teacher Review / News Author Hijack**: Attacker updates `edigital_news/post-1` or `teacher_reviews/rev-1` belonging to another author/student -> **DENIED** (`resource.data.authorId` / `studentId` enforced and immutable).
