import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createPersistentPaymentStore } from '../server/paymentStore';
import {
  initializeProviderPayment,
  verifyProviderPayment,
  processVerifiedWebhookEvent,
} from '../server/payments';
import type { TrustedCatalogLookup } from '../server/pricing';

function createTempDbPath(): { dir: string; dbPath: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eabay-security-test-'));
  return { dir, dbPath: path.join(dir, 'eabay.sqlite') };
}

function createTestCatalog(storedOrders: Record<string, any>): TrustedCatalogLookup {
  const restaurants: Record<string, any> = {
    'rest-1': {
      id: 'rest-1',
      name: 'Abyssinia Kitchen',
      countryCode: 'ZA',
      deliveryFee: 20,
      paymentSettings: { currency: 'ZAR' },
    },
    'rest-other': {
      id: 'rest-other',
      name: 'Other Restaurant',
      countryCode: 'ZA',
      deliveryFee: 25,
      paymentSettings: { currency: 'ZAR' },
    },
  };

  const menuItems: Record<string, any> = {
    'menu-doro': {
      id: 'menu-doro',
      restaurantId: 'rest-1',
      name: 'Doro Wat Platter',
      price: 120,
      optionGroups: [
        {
          id: 'spice',
          name: 'Spice Level',
          required: false,
          multiSelect: false,
          options: [{ id: 'extra-ayib', name: 'Extra Ayib Cheese', price: 15 }],
        },
      ],
      addons: [{ id: 'injera-extra', name: 'Extra Injera', price: 10 }],
    },
    'menu-foreign': {
      id: 'menu-foreign',
      restaurantId: 'rest-other',
      name: 'Foreign Item',
      price: 500,
    },
  };

  return {
    async getRestaurant(id: string) {
      return restaurants[id] || null;
    },
    async getShop() {
      return null;
    },
    async getMenuItem(id: string) {
      return menuItems[id] || null;
    },
    async getProduct() {
      return null;
    },
    async getOrderDoc(collection: 'orders' | 'card_orders', orderId: string) {
      return storedOrders[`${collection}:${orderId}`] || null;
    },
    async getCouponDoc() {
      return null;
    },
  };
}

test('rejects unowned, nonexistent, and cross-merchant item orders before payment initialization', async () => {
  const { dir, dbPath } = createTempDbPath();
  const prevPaystack = process.env.PAYSTACK_SECRET_KEY;
  process.env.PAYSTACK_SECRET_KEY = 'sk_test_mock_key_for_unit_test';

  const store = createPersistentPaymentStore(dbPath);
  const catalog = createTestCatalog({
    'orders:ord-victim': {
      id: 'ord-victim',
      customerId: 'uid-victim',
      restaurantId: 'rest-1',
      orderType: 'DELIVERY',
      items: [{ menuItem: { id: 'menu-doro', price: 0.01 }, quantity: 1 }],
      totalAmount: 0.01,
      status: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
    },
    'orders:ord-mixed': {
      id: 'ord-mixed',
      customerId: 'uid-customer',
      restaurantId: 'rest-1',
      orderType: 'DELIVERY',
      items: [{ menuItem: { id: 'menu-foreign', price: 1 }, quantity: 1 }],
      totalAmount: 1,
      status: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
    },
  });

  try {
    // Attacker tries to initialize payment on victim's order
    const forbidden = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-victim', requesterUid: 'uid-attacker' },
      store,
      { catalog }
    );
    assert.equal(forbidden.httpStatus, 403);
    assert.equal(forbidden.body.errorCode, 'FORBIDDEN_ORDER_ACCESS');

    // Nonexistent order cannot be initialized even if browser sends an orderId
    const missing = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-does-not-exist', requesterUid: 'uid-customer' },
      store,
      { catalog }
    );
    assert.equal(missing.httpStatus, 404);
    assert.equal(missing.body.errorCode, 'ORDER_NOT_FOUND');

    // Order trying to mix item from a different merchant is rejected
    const mixed = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-mixed', requesterUid: 'uid-customer' },
      store,
      { catalog }
    );
    assert.equal(mixed.httpStatus, 400);
    assert.equal(mixed.body.errorCode, 'ITEM_MERCHANT_MISMATCH');
  } finally {
    store.close();
    if (prevPaystack === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = prevPaystack;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('computes totals strictly server-side, rejects provider underpayment, processes webhooks idempotently, and survives restart', async () => {
  const { dir, dbPath } = createTempDbPath();
  const prevSecret = process.env.PAYSTACK_SECRET_KEY;
  const prevWebhookSecret = process.env.PAYSTACK_WEBHOOK_SECRET;
  process.env.PAYSTACK_SECRET_KEY = 'sk_test_server_secret_123';
  process.env.PAYSTACK_WEBHOOK_SECRET = 'whsec_test_server_secret_123';

  // Customer stored order contains browser-tampered subtotal=0.01, discount=999, deliveryFee=0, totalAmount=0.01, currency='USD'
  // Trusted catalog says: 2 * (120 + 15 option + 10 addon) = 290 subtotal, trusted free-delivery promotion applies (deliveryFee=0), platformFee=1.50 -> 291.50 ZAR
  const storedOrders = {
    'orders:ord-tampered': {
      id: 'ord-tampered',
      customerId: 'uid-buyer',
      customerEmail: 'buyer@example.com',
      restaurantId: 'rest-1',
      orderType: 'DELIVERY',
      orderCategory: 'FOOD',
      items: [
        {
          itemType: 'MENU_ITEM',
          quantity: 2,
          menuItem: { id: 'menu-doro', price: 0.01 },
          selectedOptions: { 'Spice Level': 'Extra Ayib Cheese' },
          selectedAddons: [{ id: 'injera-extra', price: 0 }],
        },
      ],
      subtotal: 0.01,
      deliveryFee: 0,
      platformFee: 0,
      discount: 999,
      totalAmount: 0.01,
      currency: 'USD',
      deliveryAddress: { countryCode: 'ZA', city: 'Johannesburg' },
      status: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
      createdAt: 1700000000,
    },
  };

  const catalog = createTestCatalog(storedOrders);
  let paystackSentPayload: Record<string, any> | null = null;

  const initFetchStub: typeof fetch = async (_url, init) => {
    paystackSentPayload = JSON.parse(String(init?.body || '{}'));
    return new Response(
      JSON.stringify({
        status: true,
        data: { authorization_url: 'https://checkout.paystack.com/test-session-123' },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  let reference = '';
  let transactionId = '';

  const storeA = createPersistentPaymentStore(dbPath);
  try {
    const initRes = await initializeProviderPayment(
      {
        gateway: 'paystack',
        orderId: 'ord-tampered',
        requesterUid: 'uid-buyer',
        customerEmail: 'buyer@example.com',
      },
      storeA,
      { fetchImpl: initFetchStub, catalog }
    );

    assert.equal(initRes.httpStatus, 200);
    assert.equal(initRes.body.amount, 291.5);
    assert.equal(initRes.body.currency, 'ZAR');
    assert.equal(initRes.body.pricingBreakdown.subtotal, 290);
    assert.equal(initRes.body.pricingBreakdown.deliveryFee, 0);
    assert.equal(initRes.body.pricingBreakdown.platformFee, 1.5);
    assert.equal(initRes.body.pricingBreakdown.totalAmount, 291.5);

    // Assert Paystack API received exact server-calculated kobo/cents amount (29150 ZAR), NOT 1 cent USD
    assert.ok(paystackSentPayload);
    assert.equal(paystackSentPayload!.amount, 29150);
    assert.equal(paystackSentPayload!.currency, 'ZAR');

    reference = initRes.body.reference;
    transactionId = initRes.body.transactionId;

    // Provider verify returning tampered/underpaid amount (1.00 ZAR) must fail
    const underpaidVerifyFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: true,
          data: {
            status: 'success',
            amount: 100,
            currency: 'ZAR',
            reference,
            metadata: { orderId: 'ord-tampered' },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );

    const verifyFail = await verifyProviderPayment(
      { transactionId, reference, requesterUid: 'uid-buyer', isAdmin: false },
      storeA,
      underpaidVerifyFetch
    );
    assert.equal(verifyFail.httpStatus, 400);
    assert.equal(verifyFail.body.errorCode, 'PAYMENT_DETAILS_MISMATCH');
    assert.equal(await storeA.isOrderFulfilled('ord-tampered'), false);
    assert.equal((await storeA.getVerifiedLedger()).length, 0);

    // Prepare real Paystack webhook payload
    const webhookObj = {
      event: 'charge.success',
      data: {
        id: 99887766,
        status: 'success',
        reference,
        amount: 29150,
        currency: 'ZAR',
        metadata: { orderId: 'ord-tampered' },
      },
    };
    const rawBody = Buffer.from(JSON.stringify(webhookObj), 'utf8');
    const validSig = crypto
      .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET!)
      .update(rawBody)
      .digest('hex');

    // Forged signature webhook must fail with 401
    const badSigRes = await processVerifiedWebhookEvent(
      'paystack',
      { 'x-paystack-signature': 'deadbeef' },
      rawBody,
      webhookObj,
      storeA
    );
    assert.equal(badSigRes.httpStatus, 401);
    assert.equal(await storeA.isOrderFulfilled('ord-tampered'), false);

    // Valid webhook #1 fulfills order atomically once
    const webhookOk = await processVerifiedWebhookEvent(
      'paystack',
      { 'x-paystack-signature': validSig },
      rawBody,
      webhookObj,
      storeA
    );
    assert.equal(webhookOk.httpStatus, 200);
    assert.equal(webhookOk.body.verified, true);
    assert.equal(webhookOk.body.duplicatePrevented, false);
    assert.equal(await storeA.isOrderFulfilled('ord-tampered'), true);
    assert.equal((await storeA.getVerifiedLedger('rest-1')).length, 1);

    // Duplicate webhook #2 before restart is idempotently ignored without double fulfillment
    const webhookDup1 = await processVerifiedWebhookEvent(
      'paystack',
      { 'x-paystack-signature': validSig },
      rawBody,
      webhookObj,
      storeA
    );
    assert.equal(webhookDup1.httpStatus, 200);
    assert.equal(webhookDup1.body.alreadyVerified, true);
    assert.equal(webhookDup1.body.duplicatePrevented, true);
    assert.equal((await storeA.getVerifiedLedger('rest-1')).length, 1);
  } finally {
    storeA.close();
  }

  // Simulate full server process restart opening a fresh PersistentPaymentStore instance on the same SQLite file
  const storeB = createPersistentPaymentStore(dbPath);
  try {
    assert.equal(await storeB.isOrderFulfilled('ord-tampered'), true);
    assert.equal((await storeB.getOrder('ord-tampered'))?.paymentStatus, 'PAID');
    assert.equal((await storeB.getTransactionById(transactionId))?.fulfilled, true);
    assert.equal((await storeB.getVerifiedLedger('rest-1')).length, 1);
    assert.equal((await storeB.getVerifiedLedger('rest-1'))[0].amount, 291.5);

    // Re-initializing an already fulfilled order after restart must return 409 conflict
    const reinitAfterRestart = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-tampered', requesterUid: 'uid-buyer' },
      storeB,
      { catalog }
    );
    assert.equal(reinitAfterRestart.httpStatus, 409);
    assert.equal(reinitAfterRestart.body.errorCode, 'ORDER_ALREADY_FULFILLED');
    assert.equal(reinitAfterRestart.body.duplicatePrevented, true);

    // Replaying the same webhook after restart must STILL prevent duplicate fulfillment
    const webhookObj = {
      event: 'charge.success',
      data: {
        id: 99887766,
        status: 'success',
        reference,
        amount: 29150,
        currency: 'ZAR',
        metadata: { orderId: 'ord-tampered' },
      },
    };
    const rawBody = Buffer.from(JSON.stringify(webhookObj), 'utf8');
    const validSig = crypto
      .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET!)
      .update(rawBody)
      .digest('hex');

    const webhookDupAfterRestart = await processVerifiedWebhookEvent(
      'paystack',
      { 'x-paystack-signature': validSig },
      rawBody,
      webhookObj,
      storeB
    );
    assert.equal(webhookDupAfterRestart.httpStatus, 200);
    assert.equal(webhookDupAfterRestart.body.alreadyVerified, true);
    assert.equal(webhookDupAfterRestart.body.duplicatePrevented, true);
    assert.equal((await storeB.getVerifiedLedger('rest-1')).length, 1);
  } finally {
    storeB.close();
    if (prevSecret === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = prevSecret;
    if (prevWebhookSecret === undefined) delete process.env.PAYSTACK_WEBHOOK_SECRET;
    else process.env.PAYSTACK_WEBHOOK_SECRET = prevWebhookSecret;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('disables demo catalog, promotion, and coupon fallbacks in production and halts checkout when trusted pricing fails', async () => {
  const { createDefaultCatalogLookup, isDemoFallbackAllowed, resolveAndPriceStoredOrder } = await import(
    '../server/pricing'
  );

  const prevNodeEnv = process.env.NODE_ENV;
  const prevFallbackFlag = process.env.ALLOW_DEMO_CATALOG_FALLBACK;
  const prevPaystack = process.env.PAYSTACK_SECRET_KEY;
  process.env.NODE_ENV = 'production';
  delete process.env.ALLOW_DEMO_CATALOG_FALLBACK;
  process.env.PAYSTACK_SECRET_KEY = 'sk_test_prod_mode_check';

  const { dir, dbPath } = createTempDbPath();
  const store = createPersistentPaymentStore(dbPath);

  try {
    assert.equal(isDemoFallbackAllowed(), false);

    // 1. Sample catalog/coupon IDs return 404 from Firestore -> MUST NOT fall back to DEMO_RESTAURANTS or TRUSTED_SERVER_COUPONS
    const notFoundFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ error: { code: 404, message: 'Not found' } }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });

    const strictCatalog = createDefaultCatalogLookup(undefined, { fetchImpl: notFoundFetch });
    assert.equal(await strictCatalog.getRestaurant('rest-001'), null);
    assert.equal(await strictCatalog.getShop('shop-001'), null);
    assert.equal(await strictCatalog.getMenuItem('item-001'), null);
    assert.equal(await strictCatalog.getProduct('prod-001'), null);
    assert.equal(await strictCatalog.getCouponDoc('EABAY10'), null);

    // 2. If Firestore throws 503/permission error, checkout MUST halt with 503 TRUSTED_PRICING_UNAVAILABLE
    const outageFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ error: { code: 503, message: 'Service unavailable' } }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });

    const outageCatalog = createDefaultCatalogLookup(undefined, { fetchImpl: outageFetch });
    await store.upsertOrder({
      orderId: 'ord-prod-outage',
      orderCollection: 'orders',
      customerId: 'uid-prod-buyer',
      businessId: 'rest-001',
      businessType: 'RESTAURANT',
      items: [{ menuItem: { id: 'item-001' }, quantity: 1 }],
      subtotal: 100,
      deliveryFee: 10,
      platformFee: 1.5,
      discount: 0,
      totalAmount: 111.5,
      currency: 'ZAR',
      orderStatus: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
      pricingSource: 'PENDING_RECHECK',
      rawOrder: {
        id: 'ord-prod-outage',
        customerId: 'uid-prod-buyer',
        restaurantId: 'rest-001',
        items: [{ menuItem: { id: 'item-001' }, quantity: 1 }],
        status: 'NEW',
        paymentStatus: 'PAYMENT_REQUIRED',
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const blockedRes = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-prod-outage', requesterUid: 'uid-prod-buyer' },
      store,
      { catalog: outageCatalog }
    );
    assert.equal(blockedRes.httpStatus, 503);
    assert.equal(blockedRes.body.errorCode, 'TRUSTED_PRICING_UNAVAILABLE');

    // Also test direct resolution when stored order is missing locally and Firestore denies read
    const directBlocked = await resolveAndPriceStoredOrder({
      orderId: 'ord-remote-only',
      requesterUid: 'uid-prod-buyer',
      store,
      catalog: outageCatalog,
    });
    assert.equal(directBlocked.ok, false);
    assert.equal((directBlocked as any).httpStatus, 503);
    assert.equal((directBlocked as any).errorCode, 'TRUSTED_PRICING_UNAVAILABLE');

    // 3. Even when DB returns real merchant/item, demo coupons (EABAY10) & demo promos MUST NOT apply in production
    const realDbFetch: typeof fetch = async (url) => {
      const u = String(url);
      if (u.includes('/restaurants/rest-001')) {
        return new Response(
          JSON.stringify({
            fields: {
              id: { stringValue: 'rest-001' },
              name: { stringValue: 'Production Kitchen' },
              countryCode: { stringValue: 'ZA' },
              deliveryFee: { integerValue: '25' },
              paymentSettings: { mapValue: { fields: { currency: { stringValue: 'ZAR' } } } },
            },
          }),
          { status: 200 }
        );
      }
      if (u.includes('/menuItems/item-real-1')) {
        return new Response(
          JSON.stringify({
            fields: {
              id: { stringValue: 'item-real-1' },
              restaurantId: { stringValue: 'rest-001' },
              name: { stringValue: 'Real Item' },
              price: { integerValue: '100' },
            },
          }),
          { status: 200 }
        );
      }
      if (u.includes('/promotions')) {
        return new Response(JSON.stringify({ documents: [] }), { status: 200 });
      }
      return new Response(JSON.stringify({ error: { code: 404 } }), { status: 404 });
    };

    const prodDbCatalog = createDefaultCatalogLookup(undefined, { fetchImpl: realDbFetch });
    await store.upsertOrder({
      orderId: 'ord-prod-nondemo',
      orderCollection: 'orders',
      customerId: 'uid-prod-buyer',
      businessId: 'rest-001',
      businessType: 'RESTAURANT',
      items: [{ menuItem: { id: 'item-real-1' }, quantity: 1 }],
      subtotal: 100,
      deliveryFee: 25,
      platformFee: 1.5,
      discount: 0,
      totalAmount: 126.5,
      currency: 'ZAR',
      orderStatus: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
      pricingSource: 'PENDING_RECHECK',
      rawOrder: {
        id: 'ord-prod-nondemo',
        customerId: 'uid-prod-buyer',
        restaurantId: 'rest-001',
        couponCode: 'EABAY10',
        items: [{ menuItem: { id: 'item-real-1' }, quantity: 1 }],
        status: 'NEW',
        paymentStatus: 'PAYMENT_REQUIRED',
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const pricedStrict = await resolveAndPriceStoredOrder({
      orderId: 'ord-prod-nondemo',
      requesterUid: 'uid-prod-buyer',
      store,
      catalog: prodDbCatalog,
    });
    assert.equal(pricedStrict.ok, true);
    const strictOrder = (pricedStrict as any).order;
    assert.equal(strictOrder.subtotal, 100);
    assert.equal(strictOrder.deliveryFee, 25); // Demo free-delivery promo NOT applied
    assert.equal(strictOrder.discount, 0); // Demo coupon EABAY10 NOT applied
    assert.equal(strictOrder.totalAmount, 126.5);
  } finally {
    store.close();
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevFallbackFlag === undefined) delete process.env.ALLOW_DEMO_CATALOG_FALLBACK;
    else process.env.ALLOW_DEMO_CATALOG_FALLBACK = prevFallbackFlag;
    if (prevPaystack === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = prevPaystack;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('tracks failed Firestore settlement updates in durable retry outbox, reconciles cleanly, and handles conflicts idempotently without double fulfillment', async () => {
  const { dir, dbPath } = createTempDbPath();
  const prevSecret = process.env.PAYSTACK_SECRET_KEY;
  process.env.PAYSTACK_SECRET_KEY = 'sk_test_sync_retry_123';

  let commitMode: 'FAIL_503' | 'SUCCEED' | 'CONFLICT_SAME_TX' | 'CONFLICT_DIFF_TX' = 'FAIL_503';
  const committedOpsHistory: any[] = [];

  const store = createPersistentPaymentStore({
    dbPath,
    maxSyncAttempts: 5,
    firestoreSyncEnabledOverride: true,
    firestoreCommitFn: async (ops) => {
      committedOpsHistory.push(ops.map((o) => `${o.type}:${o.collection}/${o.docId}`));
      if (commitMode === 'FAIL_503') {
        return { committed: false, reason: 'HTTP 503: Simulated Firestore outage' };
      }
      if (commitMode === 'CONFLICT_SAME_TX' || commitMode === 'CONFLICT_DIFF_TX') {
        const hasCreateOnly = ops.some((o) => o.type === 'SET_CREATE_ONLY');
        if (hasCreateOnly) {
          return { committed: false, conflict: true, reason: 'ALREADY_EXISTS' };
        }
        return { committed: true };
      }
      return { committed: true };
    },
    firestoreFetchDocFn: async (_col, docId) => {
      if (commitMode === 'CONFLICT_SAME_TX') {
        const tx = await store.getTransactionByIdOrReference(undefined, undefined);
        const ord = await store.getOrder(docId);
        // Lookup actual tx id stored in lock by verifying order's first payment
        const ledger = await store.getVerifiedLedger();
        const entry = ledger.find((e) => e.orderId === docId);
        return {
          ok: true,
          exists: true,
          data: { orderId: docId, transactionId: entry?.paymentId || tx?.transactionId || ord?.orderId },
        };
      }
      if (commitMode === 'CONFLICT_DIFF_TX') {
        return {
          ok: true,
          exists: true,
          data: { orderId: docId, transactionId: 'tx_different_winner_999' },
        };
      }
      return { ok: true, exists: false, data: null };
    },
  });

  const storedOrders: Record<string, any> = {
    'orders:ord-sync-1': {
      id: 'ord-sync-1',
      customerId: 'uid-sync-buyer',
      restaurantId: 'rest-1',
      orderType: 'DELIVERY',
      items: [{ menuItem: { id: 'menu-doro' }, quantity: 1 }],
      status: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
    },
    'orders:ord-sync-same-conflict': {
      id: 'ord-sync-same-conflict',
      customerId: 'uid-sync-buyer',
      restaurantId: 'rest-1',
      orderType: 'DELIVERY',
      items: [{ menuItem: { id: 'menu-doro' }, quantity: 1 }],
      status: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
    },
    'orders:ord-sync-diff-conflict': {
      id: 'ord-sync-diff-conflict',
      customerId: 'uid-sync-buyer',
      restaurantId: 'rest-1',
      orderType: 'DELIVERY',
      items: [{ menuItem: { id: 'menu-doro' }, quantity: 1 }],
      status: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
    },
  };
  const catalog = createTestCatalog(storedOrders);

  const okInitFetch: typeof fetch = async () =>
    new Response(
      JSON.stringify({ status: true, data: { authorization_url: 'https://checkout.paystack.com/ok' } }),
      { status: 200 }
    );

  const okVerifyFetch = (amount: number, currency: string, reference: string, orderId: string): typeof fetch =>
    async () =>
      new Response(
        JSON.stringify({
          status: true,
          data: { status: 'success', amount: Math.round(amount * 100), currency, reference, metadata: { orderId } },
        }),
        { status: 200 }
      );

  try {
    // Scenario 1: Payment succeeds locally while Firestore is down -> enters RETRY_SCHEDULED instead of silent drop
    const init1 = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-sync-1', requesterUid: 'uid-sync-buyer' },
      store,
      { fetchImpl: okInitFetch, catalog }
    );
    assert.equal(init1.httpStatus, 200);

    const verify1 = await verifyProviderPayment(
      {
        transactionId: init1.body.transactionId,
        reference: init1.body.reference,
        requesterUid: 'uid-sync-buyer',
        isAdmin: false,
      },
      store,
      okVerifyFetch(init1.body.amount, init1.body.currency, init1.body.reference, 'ord-sync-1')
    );
    assert.equal(verify1.httpStatus, 200);
    assert.equal(verify1.body.syncStatus, 'RETRY_SCHEDULED');
    assert.ok(String(verify1.body.syncError).includes('503'));

    const monitorDuringOutage = await store.getSyncMonitoringStatus();
    assert.equal(monitorDuringOutage.counts.retryScheduled, 1);
    assert.equal(monitorDuringOutage.hasPendingOrFailed, true);
    assert.equal((await store.getVerifiedLedger()).length, 1);

    // Recover Firestore and reconcile -> job becomes SYNCED and ledger remains length 1
    commitMode = 'SUCCEED';
    const rec1 = await store.reconcilePendingFirestoreSyncs({ forceAll: true });
    assert.equal(rec1.attempted, 1);
    assert.equal(rec1.synced, 1);
    const monitorAfterRecovery = await store.getSyncMonitoringStatus();
    assert.equal(monitorAfterRecovery.counts.retryScheduled, 0);
    assert.equal(monitorAfterRecovery.counts.synced, 1);
    assert.equal(monitorAfterRecovery.hasPendingOrFailed, false);
    assert.equal((await store.getVerifiedLedger()).length, 1);

    // Scenario 2: Conflict on payment_order_locks where remote lock belongs to THIS SAME transactionId
    commitMode = 'CONFLICT_SAME_TX';
    const init2 = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-sync-same-conflict', requesterUid: 'uid-sync-buyer' },
      store,
      { fetchImpl: okInitFetch, catalog }
    );
    const verify2 = await verifyProviderPayment(
      {
        transactionId: init2.body.transactionId,
        reference: init2.body.reference,
        requesterUid: 'uid-sync-buyer',
        isAdmin: false,
      },
      store,
      okVerifyFetch(
        init2.body.amount,
        init2.body.currency,
        init2.body.reference,
        'ord-sync-same-conflict'
      )
    );
    assert.equal(verify2.httpStatus, 200);
    assert.equal(verify2.body.syncStatus, 'SYNCED');

    // Scenario 3: Conflict where remote lock belongs to a DIFFERENT transactionId -> CONFLICT_DUPLICATE_PREVENTED
    commitMode = 'CONFLICT_DIFF_TX';
    const init3 = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-sync-diff-conflict', requesterUid: 'uid-sync-buyer' },
      store,
      { fetchImpl: okInitFetch, catalog }
    );
    const verify3 = await verifyProviderPayment(
      {
        transactionId: init3.body.transactionId,
        reference: init3.body.reference,
        requesterUid: 'uid-sync-buyer',
        isAdmin: false,
      },
      store,
      okVerifyFetch(
        init3.body.amount,
        init3.body.currency,
        init3.body.reference,
        'ord-sync-diff-conflict'
      )
    );
    assert.equal(verify3.httpStatus, 200);
    assert.equal(verify3.body.syncStatus, 'CONFLICT_DUPLICATE_PREVENTED');

    const monitorFinal = await store.getSyncMonitoringStatus();
    assert.equal(monitorFinal.counts.synced, 2);
    assert.equal(monitorFinal.counts.conflicts, 1);
    assert.equal((await store.getVerifiedLedger()).length, 3);

    // Verify missing Service Account guard when requesting shared firestore store
    const prevEmulator = process.env.FIRESTORE_EMULATOR_HOST;
    const prevSa = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    delete process.env.FIRESTORE_EMULATOR_HOST;
    delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    try {
      assert.throws(() => createPersistentPaymentStore({ backend: 'firestore' }), /FIREBASE_SERVICE_ACCOUNT_JSON/);
    } finally {
      if (prevEmulator !== undefined) process.env.FIRESTORE_EMULATOR_HOST = prevEmulator;
      if (prevSa !== undefined) process.env.FIREBASE_SERVICE_ACCOUNT_JSON = prevSa;
    }
  } finally {
    store.close();
    if (prevSecret === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = prevSecret;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects every attempt to enable demo catalog pricing during production checkout', async () => {
  const {
    DemoCatalogForbiddenError,
    buildAndPriceMarketplaceOrder,
    createDefaultCatalogLookup,
    isDemoFallbackAllowed,
    resolveAndPriceStoredOrder,
  } = await import('../server/pricing');

  const prevNodeEnv = process.env.NODE_ENV;
  const prevFallbackFlag = process.env.ALLOW_DEMO_CATALOG_FALLBACK;
  const prevPaystack = process.env.PAYSTACK_SECRET_KEY;
  process.env.NODE_ENV = 'production';
  process.env.PAYSTACK_SECRET_KEY = 'sk_test_reject_demo_prod';

  const { dir, dbPath } = createTempDbPath();
  const store = createPersistentPaymentStore(dbPath);
  const catalog = createTestCatalog({});

  try {
    // 1. Even with ALLOW_DEMO_CATALOG_FALLBACK=true or explicit allowDemoFallback=true, production stays false
    process.env.ALLOW_DEMO_CATALOG_FALLBACK = 'true';
    assert.equal(isDemoFallbackAllowed({ allowDemoFallback: true }), false);

    // 2. Setting ALLOW_DEMO_CATALOG_FALLBACK=true in production throws/rejects lookup & checkout
    assert.throws(
      () => createDefaultCatalogLookup(),
      (err: unknown) =>
        err instanceof DemoCatalogForbiddenError &&
        err.httpStatus === 403 &&
        err.errorCode === 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION'
    );

    const envInitRes = await initializeProviderPayment(
      { gateway: 'paystack', orderId: 'ord-any', requesterUid: 'uid-buyer' },
      store,
      { catalog }
    );
    assert.equal(envInitRes.httpStatus, 403);
    assert.equal(envInitRes.body.errorCode, 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION');

    // Clear env override and test option/payload attempts directly
    delete process.env.ALLOW_DEMO_CATALOG_FALLBACK;

    assert.throws(
      () => createDefaultCatalogLookup(undefined, { allowDemoFallback: true }),
      (err: unknown) => err instanceof DemoCatalogForbiddenError && err.httpStatus === 403
    );

    await assert.rejects(
      () =>
        buildAndPriceMarketplaceOrder({
          orderId: 'ord-demo-body-1',
          customerId: 'uid-buyer',
          orderStatus: 'NEW',
          paymentStatus: 'PAYMENT_REQUIRED',
          rawOrder: {
            restaurantId: 'rest-1',
            items: [{ menuItem: { id: 'menu-doro' }, quantity: 1 }],
            useDemoCatalog: true,
          },
          catalog,
        }),
      (err: unknown) =>
        err instanceof DemoCatalogForbiddenError &&
        err.httpStatus === 403 &&
        err.errorCode === 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION'
    );

    await store.upsertOrder({
      orderId: 'ord-demo-flag',
      orderCollection: 'orders',
      customerId: 'uid-buyer',
      businessId: 'rest-1',
      businessType: 'RESTAURANT',
      items: [{ menuItem: { id: 'menu-doro' }, quantity: 1 }],
      subtotal: 120,
      deliveryFee: 20,
      platformFee: 1.5,
      discount: 0,
      totalAmount: 141.5,
      currency: 'ZAR',
      orderStatus: 'NEW',
      paymentStatus: 'PAYMENT_REQUIRED',
      pricingSource: 'DEMO_CATALOG',
      rawOrder: {
        id: 'ord-demo-flag',
        customerId: 'uid-buyer',
        restaurantId: 'rest-1',
        pricingSource: 'DEMO_CATALOG',
        items: [{ menuItem: { id: 'menu-doro' }, quantity: 1 }],
        status: 'NEW',
        paymentStatus: 'PAYMENT_REQUIRED',
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const storedDemoRes = await resolveAndPriceStoredOrder({
      orderId: 'ord-demo-flag',
      requesterUid: 'uid-buyer',
      store,
      catalog,
    });
    assert.equal(storedDemoRes.ok, false);
    assert.equal((storedDemoRes as any).httpStatus, 403);
    assert.equal((storedDemoRes as any).errorCode, 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION');

    const payloadAttemptRes = await initializeProviderPayment(
      {
        gateway: 'paystack',
        orderId: 'ord-demo-flag',
        requesterUid: 'uid-buyer',
      },
      store,
      {
        catalog,
        allowDemoFallback: true,
        rawPayload: { allowDemoFallback: true, useDemoCatalog: true },
      }
    );
    assert.equal(payloadAttemptRes.httpStatus, 403);
    assert.equal(payloadAttemptRes.body.errorCode, 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION');
  } finally {
    store.close();
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevFallbackFlag === undefined) delete process.env.ALLOW_DEMO_CATALOG_FALLBACK;
    else process.env.ALLOW_DEMO_CATALOG_FALLBACK = prevFallbackFlag;
    if (prevPaystack === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = prevPaystack;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Chapa gateway fails closed without credentials, initializes ETB with safe return_url + webhook, reconciles verify, and validates HMAC webhooks', async () => {
  const { dir, dbPath } = createTempDbPath();
  const prevChapaSecret = process.env.CHAPA_SECRET_KEY;
  const prevChapaWebhookSecret = process.env.CHAPA_WEBHOOK_SECRET;
  const prevAppUrl = process.env.APP_URL;

  delete process.env.CHAPA_SECRET_KEY;
  delete process.env.CHAPA_WEBHOOK_SECRET;
  process.env.APP_URL = 'https://eabay.example.com';

  const store = createPersistentPaymentStore(dbPath);

  const etCatalog: TrustedCatalogLookup = {
    async getRestaurant(id: string) {
      if (id !== 'rest-et-1') return null;
      return {
        id: 'rest-et-1',
        name: 'Addis Injera House',
        countryCode: 'ET',
        deliveryFee: 50,
        paymentSettings: { currency: 'ETB' },
      } as any;
    },
    async getShop() {
      return null;
    },
    async getMenuItem(id: string) {
      if (id !== 'menu-tibs') return null;
      return {
        id: 'menu-tibs',
        restaurantId: 'rest-et-1',
        name: 'Special Shekla Tibs',
        price: 450,
      } as any;
    },
    async getProduct() {
      return null;
    },
    async getOrderDoc(_col, orderId) {
      if (orderId === 'ord-et-1') {
        return {
          id: 'ord-et-1',
          customerId: 'uid-et-buyer',
          customerEmail: 'abebe@example.com',
          restaurantId: 'rest-et-1',
          orderType: 'DELIVERY',
          orderCategory: 'FOOD',
          items: [{ itemType: 'MENU_ITEM', quantity: 1, menuItem: { id: 'menu-tibs', price: 1 } }],
          deliveryAddress: { countryCode: 'ET', city: 'Addis Ababa' },
          status: 'NEW',
          paymentStatus: 'PAYMENT_REQUIRED',
          createdAt: 1700000100,
        };
      }
      if (orderId === 'ord-et-2') {
        return {
          id: 'ord-et-2',
          customerId: 'uid-et-buyer',
          customerEmail: 'abebe@example.com',
          restaurantId: 'rest-et-1',
          orderType: 'DELIVERY',
          orderCategory: 'FOOD',
          items: [{ itemType: 'MENU_ITEM', quantity: 2, menuItem: { id: 'menu-tibs', price: 1 } }],
          deliveryAddress: { countryCode: 'ET', city: 'Addis Ababa' },
          status: 'NEW',
          paymentStatus: 'PAYMENT_REQUIRED',
          createdAt: 1700000200,
        };
      }
      return null;
    },
    async getCouponDoc() {
      return null;
    },
  };

  try {
    // 1. Fails closed with 503 when CHAPA_SECRET_KEY is missing
    const unconfiguredRes = await initializeProviderPayment(
      { gateway: 'chapa', orderId: 'ord-et-1', requesterUid: 'uid-et-buyer' },
      store,
      { catalog: etCatalog }
    );
    assert.equal(unconfiguredRes.httpStatus, 503);
    assert.equal(unconfiguredRes.body.errorCode, 'PAYMENT_PROVIDER_NOT_CONFIGURED');

    // 2. Configure Chapa credentials (including accidental surrounding quotes to verify sanitizer)
    process.env.CHAPA_SECRET_KEY = ' "CHASECK_TEST-chapa-unit-secret-123" ';
    process.env.CHAPA_WEBHOOK_SECRET = 'chapa_whsec_unit_456';

    // 2a. Verify object validation error from Chapa is formatted cleanly
    const objErrorFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({ status: 'failed', message: { email: ['The email field is invalid.'] } }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    const errRes = await initializeProviderPayment(
      { gateway: 'chapa', orderId: 'ord-et-1', requesterUid: 'uid-et-buyer' },
      store,
      { fetchImpl: objErrorFetch, catalog: etCatalog }
    );
    assert.equal(errRes.httpStatus, 502);
    assert.equal(errRes.body.errorCode, 'PROVIDER_INITIALIZE_FAILED');
    assert.ok(String(errRes.body.error).includes('The email field is invalid.'));

    // 2b. Verify Chapa initialization rejects untrusted off-origin callbackUrl and builds proper return_url + webhook callback_url
    let capturedChapaPayload: Record<string, any> | null = null;
    let capturedAuthHeader = '';
    const chapaInitFetch: typeof fetch = async (_url, init) => {
      capturedChapaPayload = JSON.parse(String(init?.body || '{}'));
      capturedAuthHeader = String((init?.headers as Record<string, string>)?.Authorization || '');
      return new Response(
        JSON.stringify({
          status: 'success',
          data: { checkout_url: 'https://checkout.chapa.co/checkout/payment/test-123' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const initOk = await initializeProviderPayment(
      {
        gateway: 'chapa',
        orderId: 'ord-et-1',
        requesterUid: 'uid-et-buyer',
        customerName: 'Abebe Bikila',
        customerEmail: 'abebe@example.com',
        customerPhone: '+251911223344',
        callbackUrl: 'https://evil-phishing.example.net/steal',
      },
      store,
      { fetchImpl: chapaInitFetch, catalog: etCatalog }
    );

    assert.equal(initOk.httpStatus, 200);
    assert.equal(initOk.body.gateway, 'chapa');
    assert.equal(initOk.body.currency, 'ETB');
    assert.equal(initOk.body.amount, 451.5); // 450 + 0 free delivery promo + 1.50 platformFee
    assert.equal(initOk.body.authorizationUrl, 'https://checkout.chapa.co/checkout/payment/test-123');
    assert.equal(capturedAuthHeader, 'Bearer CHASECK_TEST-chapa-unit-secret-123');
    assert.ok(capturedChapaPayload);
    assert.equal(capturedChapaPayload!.amount, '451.50');
    assert.equal(capturedChapaPayload!.currency, 'ETB');
    assert.equal(capturedChapaPayload!.first_name, 'Abebe');
    assert.equal(capturedChapaPayload!.last_name, 'Bikila');
    assert.equal(capturedChapaPayload!.callback_url, 'https://eabay.example.com/api/payments/webhook/chapa');
    assert.ok(String(capturedChapaPayload!.return_url).startsWith('https://eabay.example.com/checkout/callback?'));
    assert.ok(!String(capturedChapaPayload!.return_url).includes('evil-phishing'));
    assert.ok(String(capturedChapaPayload!.return_url).includes(`tx_ref=${encodeURIComponent(initOk.body.reference)}`));

    // 3. Chapa verify rejects wrong currency (USD instead of ETB) and settles when currency & amount match
    const wrongCurrencyVerify: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          data: { status: 'success', amount: 451.5, currency: 'USD', tx_ref: initOk.body.reference },
        }),
        { status: 200 }
      );
    const verifyMismatch = await verifyProviderPayment(
      { reference: initOk.body.reference, requesterUid: 'uid-et-buyer', isAdmin: false },
      store,
      wrongCurrencyVerify
    );
    assert.equal(verifyMismatch.httpStatus, 400);
    assert.equal(verifyMismatch.body.errorCode, 'PAYMENT_DETAILS_MISMATCH');
    assert.equal(await store.isOrderFulfilled('ord-et-1'), false);

    const validVerify: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          data: { status: 'success', amount: 451.5, currency: 'ETB', tx_ref: initOk.body.reference },
        }),
        { status: 200 }
      );
    const verifyOk = await verifyProviderPayment(
      { reference: initOk.body.reference, requesterUid: 'uid-et-buyer', isAdmin: false },
      store,
      validVerify
    );
    assert.equal(verifyOk.httpStatus, 200);
    assert.equal(verifyOk.body.verified, true);
    assert.equal(await store.isOrderFulfilled('ord-et-1'), true);

    // 4. Chapa webhook rejects forged signature and settles ord-et-2 via Chapa Verify API cross-check
    const init2 = await initializeProviderPayment(
      {
        gateway: 'chapa',
        orderId: 'ord-et-2',
        requesterUid: 'uid-et-buyer',
        customerName: 'Abebe Bikila',
      },
      store,
      { fetchImpl: chapaInitFetch, catalog: etCatalog }
    );
    assert.equal(init2.httpStatus, 200);
    assert.equal(init2.body.amount, 901.5); // 2 * 450 + 1.50

    const chapaWebhookBody = {
      tx_ref: init2.body.reference,
      status: 'success',
      amount: 901.5,
      currency: 'ETB',
      reference: 'AP99887766',
    };
    const rawWebhookBuf = Buffer.from(JSON.stringify(chapaWebhookBody), 'utf8');

    const badWebhook = await processVerifiedWebhookEvent(
      'chapa',
      { 'x-chapa-signature': 'invalid-hmac' },
      rawWebhookBuf,
      chapaWebhookBody,
      store
    );
    assert.equal(badWebhook.httpStatus, 401);
    assert.equal(await store.isOrderFulfilled('ord-et-2'), false);

    // Test secret-self HMAC style (HMAC-SHA256(secret, secret)) with live Chapa verify API cross-check
    const secretSelfSig = crypto
      .createHmac('sha256', 'chapa_whsec_unit_456')
      .update('chapa_whsec_unit_456')
      .digest('hex');

    const webhookApiVerifyFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          status: 'success',
          data: {
            status: 'success',
            amount: 901.5,
            currency: 'ETB',
            tx_ref: init2.body.reference,
            reference: 'AP99887766',
          },
        }),
        { status: 200 }
      );

    const goodWebhook = await processVerifiedWebhookEvent(
      'chapa',
      { 'x-chapa-signature': secretSelfSig },
      rawWebhookBuf,
      chapaWebhookBody,
      store,
      webhookApiVerifyFetch
    );
    assert.equal(goodWebhook.httpStatus, 200);
    assert.equal(goodWebhook.body.verified, true);
    assert.equal(goodWebhook.body.duplicatePrevented, false);
    assert.equal(await store.isOrderFulfilled('ord-et-2'), true);
  } finally {
    store.close();
    if (prevChapaSecret === undefined) delete process.env.CHAPA_SECRET_KEY;
    else process.env.CHAPA_SECRET_KEY = prevChapaSecret;
    if (prevChapaWebhookSecret === undefined) delete process.env.CHAPA_WEBHOOK_SECRET;
    else process.env.CHAPA_WEBHOOK_SECRET = prevChapaWebhookSecret;
    if (prevAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = prevAppUrl;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Chapa v2 keys (CHAPA_TEST_PRIV_) route to api.chapa.global/v2 with minor units, short merchant_reference, verify, and webhook', async () => {
  const { dir, dbPath } = createTempDbPath();
  const prevChapaSecret = process.env.CHAPA_SECRET_KEY;
  const prevChapaWebhookSecret = process.env.CHAPA_WEBHOOK_SECRET;
  const prevAppUrl = process.env.APP_URL;

  process.env.CHAPA_SECRET_KEY = 'CHAPA_TEST_PRIV_unit_mock_key_001';
  process.env.CHAPA_WEBHOOK_SECRET = 'chapa_v2_whsec_unit_789';
  process.env.APP_URL = 'https://eabay.example.com';

  const store = createPersistentPaymentStore(dbPath);
  const etCatalog: TrustedCatalogLookup = {
    async getRestaurant(id: string) {
      if (id !== 'rest-et-v2') return null;
      return {
        id: 'rest-et-v2',
        name: 'Bole Cafe',
        countryCode: 'ET',
        deliveryFee: 0,
        paymentSettings: { currency: 'ETB' },
      } as any;
    },
    async getShop() {
      return null;
    },
    async getMenuItem(id: string) {
      if (id !== 'menu-buna') return null;
      return { id: 'menu-buna', restaurantId: 'rest-et-v2', name: 'Jebena Buna', price: 450 } as any;
    },
    async getProduct() {
      return null;
    },
    async getOrderDoc(_col, orderId) {
      if (orderId === 'ord-et-v2-1' || orderId === 'ord-et-v2-2') {
        return {
          id: orderId,
          customerId: 'uid-et-v2',
          customerEmail: 'selam@example.com',
          restaurantId: 'rest-et-v2',
          orderType: 'PICKUP',
          orderCategory: 'FOOD',
          items: [{ itemType: 'MENU_ITEM', quantity: 1, menuItem: { id: 'menu-buna', price: 1 } }],
          status: 'NEW',
          paymentStatus: 'PAYMENT_REQUIRED',
          createdAt: 1700000300,
        };
      }
      return null;
    },
    async getCouponDoc() {
      return null;
    },
  };

  try {
    let initUrl = '';
    let initHeaders: Record<string, any> = {};
    let initPayload: Record<string, any> = {};

    const v2InitFetch: typeof fetch = async (url, init) => {
      initUrl = String(url);
      initHeaders = (init?.headers as Record<string, any>) || {};
      initPayload = JSON.parse(String(init?.body || '{}'));
      return new Response(
        JSON.stringify({
          status: 'success',
          message: 'Payment initiated successfully',
          data: {
            checkout_url: 'https://checkout.chapa.global/CH0Vn2VASWCi',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const init1 = await initializeProviderPayment(
      {
        gateway: 'chapa',
        orderId: 'ord-et-v2-1',
        requesterUid: 'uid-et-v2',
        customerName: 'Selam Tadesse',
        customerPhone: '+251911000000',
      },
      store,
      { fetchImpl: v2InitFetch, catalog: etCatalog }
    );

    assert.equal(init1.httpStatus, 200);
    assert.equal(initUrl, 'https://api.chapa.global/v2/payments/hosted');
    assert.equal(initHeaders.Authorization, 'Bearer CHAPA_TEST_PRIV_unit_mock_key_001');
    assert.ok(initHeaders['Idempotency-Key']);
    assert.equal(initPayload.amount, 45150); // 451.50 ETB in santim/cents
    assert.equal(initPayload.currency, 'ETB');
    assert.ok(String(initPayload.merchant_reference).length <= 20);
    assert.equal(initPayload.customer.first_name, 'Selam');
    assert.equal(initPayload.customer.last_name, 'Tadesse');
    assert.equal(init1.body.authorizationUrl, 'https://checkout.chapa.global/CH0Vn2VASWCi');

    // Verify endpoint hits v2 using extracted chapa_reference CH0Vn2VASWCi and parses minor-unit amount
    let verifyUrl = '';
    const v2VerifyFetch: typeof fetch = async (url) => {
      verifyUrl = String(url);
      return new Response(
        JSON.stringify({
          status: 'success',
          data: {
            chapa_reference: 'CH0Vn2VASWCi',
            merchant_reference: init1.body.reference,
            amount: 45150,
            currency: 'ETB',
            status: 'SUCCESS',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const byChapaRef = await store.getTransactionByReference('CH0Vn2VASWCi');
    assert.ok(byChapaRef);
    assert.equal(byChapaRef!.orderId, 'ord-et-v2-1');

    const verify1 = await verifyProviderPayment(
      { reference: init1.body.reference, requesterUid: 'uid-et-v2', isAdmin: false },
      store,
      v2VerifyFetch
    );
    assert.equal(verify1.httpStatus, 200);
    assert.equal(verifyUrl, 'https://api.chapa.global/v2/payments/CH0Vn2VASWCi/verify');
    assert.equal(verify1.body.verified, true);
    assert.equal(verify1.body.order?.id, 'ord-et-v2-1');
    assert.equal(verify1.body.order?.paymentStatus, 'PAID');
    assert.equal(await store.isOrderFulfilled('ord-et-v2-1'), true);
    assert.equal((await store.getOrder('ord-et-v2-1'))?.paymentStatus, 'PAID');

    // Chapa v2 webhook event settles second order
    const init2 = await initializeProviderPayment(
      {
        gateway: 'chapa',
        orderId: 'ord-et-v2-2',
        requesterUid: 'uid-et-v2',
        customerName: 'Selam Tadesse',
      },
      store,
      { fetchImpl: v2InitFetch, catalog: etCatalog }
    );
    assert.equal(init2.httpStatus, 200);

    const v2WebhookBody = {
      webhook_type: 'payment',
      event: 'payment.success',
      status: 'success',
      currency: 'ETB',
      amount: '45150',
      merchant_reference: init2.body.reference,
      chapa_reference: 'CH0Vn2VASWCi',
    };
    const rawBuf = Buffer.from(JSON.stringify(v2WebhookBody), 'utf8');
    const sig = crypto
      .createHmac('sha256', 'chapa_v2_whsec_unit_789')
      .update(rawBuf)
      .digest('hex');

    const webhookRes = await processVerifiedWebhookEvent(
      'chapa',
      { 'chapa-signature': sig },
      rawBuf,
      v2WebhookBody,
      store
    );
    assert.equal(webhookRes.httpStatus, 200);
    assert.equal(webhookRes.body.verified, true);
    assert.equal(await store.isOrderFulfilled('ord-et-v2-2'), true);
    assert.equal((await store.getOrder('ord-et-v2-2'))?.paymentStatus, 'PAID');

    const customerOrders = await store.listOrdersByCustomer('uid-et-v2');
    assert.equal(customerOrders.length, 2);
    assert.ok(customerOrders.every((o) => o.paymentStatus === 'PAID'));
  } finally {
    store.close();
    if (prevChapaSecret === undefined) delete process.env.CHAPA_SECRET_KEY;
    else process.env.CHAPA_SECRET_KEY = prevChapaSecret;
    if (prevChapaWebhookSecret === undefined) delete process.env.CHAPA_WEBHOOK_SECRET;
    else process.env.CHAPA_WEBHOOK_SECRET = prevChapaWebhookSecret;
    if (prevAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = prevAppUrl;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Flutterwave v3 gateway tags redirect_url, verifies via transaction_id, validates verif-hash webhooks, and settles orders', async () => {
  const { dir, dbPath } = createTempDbPath();
  const prevFlwSecret = process.env.FLUTTERWAVE_SECRET_KEY;
  const prevFlwHash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  const prevAppUrl = process.env.APP_URL;

  process.env.FLUTTERWAVE_SECRET_KEY = ' "FLWSECK_TEST-mock-secret-001" ';
  process.env.FLUTTERWAVE_WEBHOOK_HASH = 'flw_whsec_test_hash_999';
  process.env.APP_URL = 'https://eabay.example.com';

  const store = createPersistentPaymentStore(dbPath);
  const flwCatalog: TrustedCatalogLookup = {
    async getRestaurant(id: string) {
      if (id !== 'rest-flw-1') return null;
      return {
        id: 'rest-flw-1',
        name: 'Addis Continental',
        countryCode: 'ET',
        deliveryFee: 0,
        paymentSettings: { currency: 'ETB' },
      } as any;
    },
    async getShop() {
      return null;
    },
    async getMenuItem(id: string) {
      if (id !== 'menu-flw-1') return null;
      return { id: 'menu-flw-1', restaurantId: 'rest-flw-1', name: 'Tibs Combo', price: 300 } as any;
    },
    async getProduct() {
      return null;
    },
    async getOrderDoc(_col, orderId) {
      if (orderId === 'ord-flw-1' || orderId === 'ord-flw-2') {
        return {
          id: orderId,
          customerId: 'uid-flw-buyer',
          customerEmail: 'customer@example.com',
          restaurantId: 'rest-flw-1',
          orderType: 'PICKUP',
          orderCategory: 'FOOD',
          items: [{ itemType: 'MENU_ITEM', quantity: 1, menuItem: { id: 'menu-flw-1', price: 1 } }],
          status: 'PENDING_PAYMENT',
          paymentStatus: 'PAYMENT_REQUIRED',
          createdAt: 1700000500,
        };
      }
      return null;
    },
    async getCouponDoc() {
      return null;
    },
  };

  try {
    let flwInitPayload: Record<string, any> | null = null;
    let flwAuthHeader = '';
    const flwInitFetch: typeof fetch = async (_url, init) => {
      flwAuthHeader = String((init?.headers as Record<string, string>)?.Authorization || '');
      flwInitPayload = JSON.parse(String(init?.body || '{}'));
      return new Response(
        JSON.stringify({
          status: 'success',
          message: 'Hosted Link',
          data: { link: 'https://checkout-v2.dev-flutterwave.com/v3/hosted/pay/mock123' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const init1 = await initializeProviderPayment(
      {
        gateway: 'flutterwave',
        orderId: 'ord-flw-1',
        requesterUid: 'uid-flw-buyer',
        customerName: 'Zekeriyas Tameriat',
      },
      store,
      { fetchImpl: flwInitFetch, catalog: flwCatalog }
    );
    assert.equal(init1.httpStatus, 200);
    assert.equal(flwAuthHeader, 'Bearer FLWSECK_TEST-mock-secret-001');
    assert.ok(String(flwInitPayload!.redirect_url).includes('gateway=flutterwave'));
    assert.equal(init1.body.authorizationUrl, 'https://checkout-v2.dev-flutterwave.com/v3/hosted/pay/mock123');

    let verifyEndpoint = '';
    const flwVerifyFetch: typeof fetch = async (url, init) => {
      verifyEndpoint = String(url);
      assert.equal(
        String((init?.headers as Record<string, string>)?.Authorization || ''),
        'Bearer FLWSECK_TEST-mock-secret-001'
      );
      return new Response(
        JSON.stringify({
          status: 'success',
          data: {
            id: 88776655,
            status: 'successful',
            amount: 301.5,
            currency: 'ETB',
            tx_ref: init1.body.reference,
            meta: { orderId: 'ord-flw-1' },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const verify1 = await verifyProviderPayment(
      {
        reference: init1.body.reference,
        providerTransactionId: '88776655',
        requesterUid: 'uid-flw-buyer',
        isAdmin: false,
      },
      store,
      flwVerifyFetch
    );
    assert.equal(verify1.httpStatus, 200);
    assert.equal(verifyEndpoint, 'https://api.flutterwave.com/v3/transactions/88776655/verify');
    assert.equal(verify1.body.verified, true);
    assert.equal(verify1.body.order?.paymentStatus, 'PAID');
    assert.equal(verify1.body.order?.status, 'CONFIRMED');
    assert.equal(await store.isOrderFulfilled('ord-flw-1'), true);

    const init2 = await initializeProviderPayment(
      {
        gateway: 'flutterwave',
        orderId: 'ord-flw-2',
        requesterUid: 'uid-flw-buyer',
      },
      store,
      { fetchImpl: flwInitFetch, catalog: flwCatalog }
    );
    assert.equal(init2.httpStatus, 200);

    const flwWebhookBody = {
      event: 'charge.completed',
      data: {
        id: 99112233,
        tx_ref: init2.body.reference,
        amount: 301.5,
        currency: 'ETB',
        status: 'successful',
      },
      meta_data: { orderId: 'ord-flw-2' },
    };
    const rawFlwBuf = Buffer.from(JSON.stringify(flwWebhookBody), 'utf8');

    const badFlwWh = await processVerifiedWebhookEvent(
      'flutterwave',
      { 'verif-hash': 'wrong-hash' },
      rawFlwBuf,
      flwWebhookBody,
      store
    );
    assert.equal(badFlwWh.httpStatus, 401);

    const goodFlwWh = await processVerifiedWebhookEvent(
      'flutterwave',
      { 'verif-hash': 'flw_whsec_test_hash_999' },
      rawFlwBuf,
      flwWebhookBody,
      store
    );
    assert.equal(goodFlwWh.httpStatus, 200);
    assert.equal(goodFlwWh.body.verified, true);
    assert.equal(await store.isOrderFulfilled('ord-flw-2'), true);
    assert.equal((await store.getOrder('ord-flw-2'))?.paymentStatus, 'PAID');
    assert.equal((await store.getOrder('ord-flw-2'))?.orderStatus, 'CONFIRMED');
  } finally {
    store.close();
    if (prevFlwSecret === undefined) delete process.env.FLUTTERWAVE_SECRET_KEY;
    else process.env.FLUTTERWAVE_SECRET_KEY = prevFlwSecret;
    if (prevFlwHash === undefined) delete process.env.FLUTTERWAVE_WEBHOOK_HASH;
    else process.env.FLUTTERWAVE_WEBHOOK_HASH = prevFlwHash;
    if (prevAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = prevAppUrl;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});



