import crypto from 'node:crypto';
import type { PersistentPaymentStore } from './paymentStore';
import {
  assertNoProductionDemoFallbackAttempt,
  createDefaultCatalogLookup,
  DemoCatalogForbiddenError,
  resolveAndPriceStoredOrder,
  TrustedPricingUnavailableError,
  type TrustedCatalogLookup,
} from './pricing';
import { commitFirestoreAtomicWrites, isFirestoreAdminConfigured } from './firestoreServer';

export type PaymentChannelKind = 'ONLINE_GATEWAY' | 'OFFLINE_CASH' | 'MANUAL_PROOF';

export type PaymentTxStatus =
  | 'PENDING'
  | 'PENDING_CASH_COLLECTION'
  | 'PENDING_MANUAL_VERIFICATION'
  | 'SUCCESSFUL'
  | 'VERIFICATION_FAILED'
  | 'FAILED';

export interface ServerPaymentTransaction {
  transactionId: string;
  reference: string;
  providerTxId?: string;
  orderId: string;
  businessId?: string;
  customerId: string;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  gateway: string;
  kind: PaymentChannelKind;
  amount: number;
  currency: string;
  status: PaymentTxStatus;
  fulfilled: boolean;
  verifiedVia?: 'PROVIDER_API' | 'WEBHOOK';
  providerStatus?: string;
  receiptNumber?: string;
  failureReason?: string;
  createdAt: number;
  settledAt?: number;
}

export interface GatewayConfigDescriptor {
  id: string;
  name: string;
  kind: PaymentChannelKind;
  type: string;
  country: string;
  countryCode: string;
  currency: string;
  speed?: string;
  supportedMethods: string[];
  integrationSupported: boolean;
  configured: boolean;
  configurationStatus: 'CONFIGURED' | 'NOT_CONFIGURED';
  statusDisplay: string;
  enabled: boolean;
  isIntegrated: boolean;
  missingEnvVars: string[];
}

export type PublicGatewayConfigDescriptor = Omit<GatewayConfigDescriptor, 'missingEnvVars'>;

export const OFFLINE_CASH_IDS = new Set(['cash', 'cash_on_delivery']);
export const MANUAL_PROOF_IDS = new Set([
  'bank_transfer',
  'manual_bank_transfer',
  'fnb',
  'kazang',
  'flash',
  'shop_to_shop',
  '1voucher',
  'telebirr',
  'cbe_birr',
  'mpesa',
  'mtn_momo',
  'wave',
  'orange_money',
]);

// Only payment providers with verified, implemented server API / webhook adapters
export const SUPPORTED_ONLINE_GATEWAY_IDS = new Set([
  'paystack',
  'chapa',
  'flutterwave',
  'payfast',
  'card_online',
]);

export function normalizeGatewayId(raw: string): string {
  const g = String(raw || '').trim().toLowerCase();
  if (g === 'futterave') return 'flutterwave';
  if (g === 'payfast_sa') return 'payfast';
  if (g === 'telebirr_et') return 'telebirr';
  if (g === 'kazang_sa') return 'kazang';
  if (g === 'fnb_instant') return 'fnb';
  return g;
}

export function getGatewayKind(gatewayId: string): PaymentChannelKind {
  const g = normalizeGatewayId(gatewayId);
  if (OFFLINE_CASH_IDS.has(g)) return 'OFFLINE_CASH';
  if (MANUAL_PROOF_IDS.has(g)) return 'MANUAL_PROOF';
  return 'ONLINE_GATEWAY';
}

export function isGatewayIntegrationSupported(gatewayId: string): boolean {
  const g = normalizeGatewayId(gatewayId);
  if (OFFLINE_CASH_IDS.has(g) || MANUAL_PROOF_IDS.has(g)) return true;
  return SUPPORTED_ONLINE_GATEWAY_IDS.has(g);
}

export function getMissingGatewayEnvVars(gatewayId: string): string[] {
  const g = normalizeGatewayId(gatewayId);
  if (!isGatewayIntegrationSupported(g)) {
    return [];
  }
  switch (g) {
    case 'paystack':
      return process.env.PAYSTACK_SECRET_KEY ? [] : ['PAYSTACK_SECRET_KEY'];
    case 'chapa':
      return process.env.CHAPA_SECRET_KEY ? [] : ['CHAPA_SECRET_KEY'];
    case 'flutterwave':
      return process.env.FLUTTERWAVE_SECRET_KEY ? [] : ['FLUTTERWAVE_SECRET_KEY'];
    case 'payfast': {
      const missing: string[] = [];
      if (!process.env.PAYFAST_MERCHANT_ID) missing.push('PAYFAST_MERCHANT_ID');
      if (!process.env.PAYFAST_MERCHANT_KEY) missing.push('PAYFAST_MERCHANT_KEY');
      return missing;
    }
    case 'card_online': {
      const hasProcessor = Boolean(
        process.env.PAYSTACK_SECRET_KEY ||
          process.env.FLUTTERWAVE_SECRET_KEY ||
          process.env.CHAPA_SECRET_KEY ||
          (process.env.PAYFAST_MERCHANT_ID && process.env.PAYFAST_MERCHANT_KEY)
      );
      return hasProcessor
        ? []
        : ['PAYSTACK_SECRET_KEY or FLUTTERWAVE_SECRET_KEY or CHAPA_SECRET_KEY or PAYFAST_MERCHANT_ID/KEY'];
    }
    default:
      return [];
  }
}

export function isOnlineGatewayConfigured(gatewayId: string): boolean {
  if (getGatewayKind(gatewayId) !== 'ONLINE_GATEWAY') return false;
  if (!isGatewayIntegrationSupported(gatewayId)) return false;
  return getMissingGatewayEnvVars(gatewayId).length === 0;
}

export function getPaymentProviderCatalog(): GatewayConfigDescriptor[] {
  const buildOnline = (
    id: string,
    name: string,
    type: string,
    country: string,
    countryCode: string,
    currency: string,
    supportedMethods: string[],
    speed: string
  ): GatewayConfigDescriptor => {
    const integrationSupported = isGatewayIntegrationSupported(id);
    const missing = integrationSupported ? getMissingGatewayEnvVars(id) : [];
    const configured = integrationSupported && missing.length === 0;
    return {
      id,
      name,
      kind: 'ONLINE_GATEWAY',
      type,
      country,
      countryCode,
      currency,
      speed,
      supportedMethods,
      integrationSupported,
      configured,
      configurationStatus: configured ? 'CONFIGURED' : 'NOT_CONFIGURED',
      statusDisplay: !integrationSupported
        ? 'INTEGRATION NOT SUPPORTED'
        : configured
        ? 'CONFIGURED'
        : 'PAYMENT PROVIDER NOT CONFIGURED',
      enabled: configured,
      isIntegrated: configured,
      missingEnvVars: missing,
    };
  };

  return [
    {
      id: 'cash_on_delivery',
      name: 'Cash on Delivery',
      kind: 'OFFLINE_CASH',
      type: 'CASH',
      country: 'Global',
      countryCode: 'ALL',
      currency: 'MULTI',
      speed: 'Pay on Delivery',
      supportedMethods: ['CASH'],
      integrationSupported: true,
      configured: true,
      configurationStatus: 'CONFIGURED',
      statusDisplay: 'OFFLINE CASH COLLECTION',
      enabled: true,
      isIntegrated: true,
      missingEnvVars: [],
    },
    {
      id: 'manual_bank_transfer',
      name: 'Manual Bank Transfer / Deposit Proof',
      kind: 'MANUAL_PROOF',
      type: 'BANK_TRANSFER',
      country: 'Global',
      countryCode: 'ALL',
      currency: 'MULTI',
      speed: 'Manual Merchant Verification',
      supportedMethods: ['BANK_TRANSFER', 'MANUAL'],
      integrationSupported: true,
      configured: true,
      configurationStatus: 'CONFIGURED',
      statusDisplay: 'MANUAL PROOF REQUIRED',
      enabled: true,
      isIntegrated: true,
      missingEnvVars: [],
    },
    buildOnline('paystack', 'Paystack Multi-Pay', 'CARD_EFT_QR', 'ZA, NG, GH, KE', 'NG', 'NGN/ZAR/GHS', ['CARD', 'EFT', 'QR'], 'Instant'),
    buildOnline('chapa', 'Chapa Ethiopia (ቴሌብር / CBE Birr / Awash / Card)', 'MOBILE_MONEY_CARD', 'Ethiopia', 'ET', 'ETB', ['MOBILE_MONEY', 'CARD'], 'Instant'),
    buildOnline('flutterwave', 'Flutterwave', 'PAN_AFRICA_CARD_MOMO', 'Africa', 'AFRICA_ALL', 'MULTI', ['CARD', 'MOBILE_MONEY'], 'Instant'),
    buildOnline('payfast', 'PayFast Online Gateway', 'CARD_INSTANT_EFT', 'South Africa', 'ZA', 'ZAR', ['CARD', 'INSTANT_EFT'], 'Instant'),
    buildOnline('card_online', 'Online Card Gateway (Auto-Routed)', 'CARD', 'Global', 'ALL', 'MULTI', ['CARD'], 'Instant'),
    buildOnline('dlocal', 'DLocal Cross-Border', 'GLOBAL_LOCAL', 'Emerging Markets', 'GLOBAL', 'MULTI', ['CARD', 'LOCAL'], 'Unsupported'),
    buildOnline('paynow', 'Pay Now Multi-Channel', 'INSTANT_EFT_QR', 'ZW, ZA', 'ZW', 'ZWG/USD', ['INSTANT_EFT', 'QR'], 'Unsupported'),
    buildOnline('fastpay', 'FastPay Instant', 'EFT_WALLET', 'ZA, ET', 'ZA', 'ZAR', ['WALLET', 'EFT'], 'Unsupported'),
    buildOnline('google_pay', 'Google Pay', 'DIGITAL_WALLET', 'Global', 'GLOBAL', 'MULTI', ['WALLET'], 'Unsupported'),
    buildOnline('ozow', 'Ozow Instant EFT', 'INSTANT_EFT', 'South Africa', 'ZA', 'ZAR', ['INSTANT_EFT'], 'Unsupported'),
  ];
}

export function getPublicPaymentProviderCatalog(): PublicGatewayConfigDescriptor[] {
  return getPaymentProviderCatalog().map(({ missingEnvVars: _omit, ...publicFields }) => publicFields);
}

function amountsMatch(expected: number, received: number): boolean {
  return Number.isFinite(received) && Math.abs(expected - received) <= 0.01;
}

function currenciesMatch(expected: string, received: string): boolean {
  return expected.trim().toUpperCase() === String(received || '').trim().toUpperCase();
}

async function persistPendingPaymentToFirestoreIfConfigured(
  tx: ServerPaymentTransaction
): Promise<{ synced: boolean; error?: string }> {
  if (!isFirestoreAdminConfigured()) {
    return { synced: false, error: 'Firestore Service Account not configured; stored in local payment store.' };
  }
  try {
    const res = await commitFirestoreAtomicWrites([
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
          kind: tx.kind,
          amount: tx.amount,
          currency: tx.currency,
          status: tx.status === 'PENDING' ? 'PAYMENT_REQUIRED' : tx.status,
          createdAt: tx.createdAt,
        },
      },
    ]);
    if (!res.committed) {
      console.warn(
        `[PAYMENT_PENDING_FIRESTORE_SYNC_WARN] tx=${tx.transactionId} order=${tx.orderId}: ${res.reason || 'Commit rejected'}`
      );
      return { synced: false, error: res.reason };
    }
    return { synced: true };
  } catch (err: any) {
    const msg = err?.message || 'Unexpected error syncing pending payment to Firestore.';
    console.warn(`[PAYMENT_PENDING_FIRESTORE_SYNC_ERROR] tx=${tx.transactionId} order=${tx.orderId}: ${msg}`);
    return { synced: false, error: msg };
  }
}

/**
 * Initializes a payment strictly from the authenticated customer's stored order
 * and trusted server-side catalog/pricing computation.
 * Never trusts browser-supplied amount, discount, deliveryFee, currency, customerId, or businessId.
 */
export async function initializeProviderPayment(
  params: {
    gateway: string;
    orderId: string;
    requesterUid: string;
    orderCollectionHint?: 'orders' | 'card_orders';
    couponCode?: string;
    bearerToken?: string;
    customerEmail?: string;
    customerName?: string;
    customerPhone?: string;
    callbackUrl?: string;
  },
  store: PersistentPaymentStore,
  options: {
    fetchImpl?: typeof fetch;
    catalog?: TrustedCatalogLookup;
    allowDemoFallback?: boolean;
    rawPayload?: Record<string, any>;
  } = {}
): Promise<{ httpStatus: number; body: Record<string, any> }> {
  const fetchImpl = options.fetchImpl || fetch;
  const gateway = normalizeGatewayId(params.gateway);
  const kind = getGatewayKind(gateway);

  if (!gateway || !params.orderId) {
    return {
      httpStatus: 400,
      body: {
        success: false,
        errorCode: 'INVALID_PAYMENT_REQUEST',
        error: 'Valid gateway and orderId are required.',
      },
    };
  }

  let pricedResult: Awaited<ReturnType<typeof resolveAndPriceStoredOrder>>;
  try {
    assertNoProductionDemoFallbackAttempt({
      allowDemoFallback: options.allowDemoFallback,
      payload: options.rawPayload,
    });

    // Load stored order, verify customer ownership & payable status, compute totals strictly server-side
    pricedResult = await resolveAndPriceStoredOrder({
      orderId: params.orderId,
      requesterUid: params.requesterUid,
      orderCollectionHint: params.orderCollectionHint,
      couponCodeOverride: params.couponCode,
      bearerToken: params.bearerToken,
      store,
      catalog:
        options.catalog ||
        createDefaultCatalogLookup(params.bearerToken, { allowDemoFallback: options.allowDemoFallback }),
      allowDemoFallback: options.allowDemoFallback,
    });
  } catch (err: any) {
    if (err instanceof DemoCatalogForbiddenError || err?.errorCode === 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION') {
      return {
        httpStatus: 403,
        body: {
          success: false,
          errorCode: 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION',
          error:
            err?.message ||
            'Demo catalog pricing cannot be enabled in production checkout.',
        },
      };
    }
    if (err instanceof TrustedPricingUnavailableError || err?.errorCode === 'TRUSTED_PRICING_UNAVAILABLE') {
      return {
        httpStatus: 503,
        body: {
          success: false,
          errorCode: 'TRUSTED_PRICING_UNAVAILABLE',
          error:
            err?.message ||
            'Trusted catalog pricing could not be loaded from the database. Checkout has been halted safely.',
        },
      };
    }
    throw err;
  }

  if (!pricedResult.ok) {
    const failed = pricedResult as {
      ok: false;
      httpStatus: number;
      errorCode: string;
      error: string;
    };
    return {
      httpStatus: failed.httpStatus,
      body: {
        success: false,
        duplicatePrevented: failed.errorCode === 'ORDER_ALREADY_FULFILLED',
        errorCode: failed.errorCode,
        error: failed.error,
      },
    };
  }

  const order = pricedResult.order;
  const amount = order.totalAmount;
  const currency = order.currency;
  const businessId = order.businessId;
  const customerId = order.customerId;
  const customerEmail = params.customerEmail || pricedResult.customerEmail;
  const customerName = params.customerName || pricedResult.customerName;
  const customerPhone = params.customerPhone || pricedResult.customerPhone;

  if (!Number.isFinite(amount) || amount <= 0 || !/^[A-Z]{3}$/.test(currency)) {
    return {
      httpStatus: 400,
      body: {
        success: false,
        errorCode: 'INVALID_SERVER_ORDER_TOTAL',
        error: 'Calculated order total or currency is invalid for payment initialization.',
      },
    };
  }

  if (kind === 'OFFLINE_CASH') {
    const transactionId = `cod_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const record: ServerPaymentTransaction = {
      transactionId,
      reference: `${order.orderId}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      orderId: order.orderId,
      businessId,
      customerId,
      customerEmail,
      customerName,
      customerPhone,
      gateway,
      kind: 'OFFLINE_CASH',
      amount,
      currency,
      status: 'PENDING_CASH_COLLECTION',
      fulfilled: false,
      createdAt: Date.now(),
    };
    await store.saveTransaction(record);
    await persistPendingPaymentToFirestoreIfConfigured(record);
    return {
      httpStatus: 200,
      body: {
        success: true,
        kind: 'OFFLINE_CASH',
        onlineVerified: false,
        transactionId,
        reference: record.reference,
        orderId: order.orderId,
        gateway,
        amount,
        currency,
        pricingBreakdown: {
          subtotal: order.subtotal,
          deliveryFee: order.deliveryFee,
          platformFee: order.platformFee,
          discount: order.discount,
          totalAmount: order.totalAmount,
          source: order.pricingSource,
        },
        status: 'PENDING_CASH_COLLECTION',
        instructions: 'Cash on Delivery selected. Payment will be collected upon delivery.',
      },
    };
  }

  if (kind === 'MANUAL_PROOF') {
    const transactionId = `manual_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const record: ServerPaymentTransaction = {
      transactionId,
      reference: `${order.orderId}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      orderId: order.orderId,
      businessId,
      customerId,
      customerEmail,
      customerName,
      customerPhone,
      gateway,
      kind: 'MANUAL_PROOF',
      amount,
      currency,
      status: 'PENDING_MANUAL_VERIFICATION',
      fulfilled: false,
      createdAt: Date.now(),
    };
    await store.saveTransaction(record);
    await persistPendingPaymentToFirestoreIfConfigured(record);
    return {
      httpStatus: 200,
      body: {
        success: true,
        kind: 'MANUAL_PROOF',
        onlineVerified: false,
        transactionId,
        reference: record.reference,
        orderId: order.orderId,
        gateway,
        amount,
        currency,
        pricingBreakdown: {
          subtotal: order.subtotal,
          deliveryFee: order.deliveryFee,
          platformFee: order.platformFee,
          discount: order.discount,
          totalAmount: order.totalAmount,
          source: order.pricingSource,
        },
        status: 'PENDING_MANUAL_VERIFICATION',
        instructions:
          'Manual transfer or voucher selected. Order remains unverified until merchant/finance proof check completes.',
      },
    };
  }

  // Strictly reject unsupported or unconfigured online gateways — never simulate success
  if (!isGatewayIntegrationSupported(gateway)) {
    return {
      httpStatus: 503,
      body: {
        success: false,
        configured: false,
        integrationSupported: false,
        configurationStatus: 'NOT_CONFIGURED',
        statusDisplay: 'INTEGRATION NOT SUPPORTED',
        errorCode: 'PROVIDER_INTEGRATION_UNSUPPORTED',
        gateway,
        error: `Online payment provider '${gateway}' is not supported yet on EABAY. Please select Cash on Delivery, Manual Bank Transfer, or a configured supported gateway.`,
      },
    };
  }

  const missingEnvVars = getMissingGatewayEnvVars(gateway);
  if (missingEnvVars.length > 0) {
    return {
      httpStatus: 503,
      body: {
        success: false,
        configured: false,
        integrationSupported: true,
        configurationStatus: 'NOT_CONFIGURED',
        statusDisplay: 'PAYMENT PROVIDER NOT CONFIGURED',
        errorCode: 'PAYMENT_PROVIDER_NOT_CONFIGURED',
        gateway,
        error: `Online payment provider '${gateway}' is not configured on the server yet. Please choose Cash on Delivery, Manual Bank Transfer, or another configured method.`,
      },
    };
  }

  const transactionId = `txn_${gateway}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const reference = `EABAY-${gateway.toUpperCase()}-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const callbackUrl = params.callbackUrl || `${process.env.APP_URL || 'http://localhost:3000'}/checkout/callback`;

  let redirectUrl = '';
  let resolvedGateway = gateway;
  if (gateway === 'card_online') {
    if (process.env.PAYSTACK_SECRET_KEY) resolvedGateway = 'paystack';
    else if (process.env.FLUTTERWAVE_SECRET_KEY) resolvedGateway = 'flutterwave';
    else if (process.env.CHAPA_SECRET_KEY) resolvedGateway = 'chapa';
    else if (process.env.PAYFAST_MERCHANT_ID && process.env.PAYFAST_MERCHANT_KEY) resolvedGateway = 'payfast';
  }

  try {
    if (resolvedGateway === 'paystack') {
      const response = await fetchImpl('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: customerEmail || 'customer@eabay.app',
          amount: Math.round(amount * 100),
          currency,
          reference,
          callback_url: callbackUrl,
          metadata: { orderId: order.orderId, customerId, transactionId },
        }),
      });
      const json = (await response.json()) as any;
      if (!response.ok || !json?.status || !json?.data?.authorization_url) {
        return {
          httpStatus: 502,
          body: {
            success: false,
            errorCode: 'PROVIDER_INITIALIZE_FAILED',
            error: json?.message || 'Paystack rejected payment initialization.',
          },
        };
      }
      redirectUrl = json.data.authorization_url;
    } else if (resolvedGateway === 'chapa') {
      const response = await fetchImpl('https://api.chapa.co/v1/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount.toFixed(2),
          currency,
          email: customerEmail || 'customer@eabay.app',
          first_name: customerName || 'EABAY Customer',
          phone_number: customerPhone,
          tx_ref: reference,
          callback_url: callbackUrl,
          customization: { title: 'EABAY Order', description: `Order ${order.orderId}` },
        }),
      });
      const json = (await response.json()) as any;
      if (!response.ok || json?.status !== 'success' || !json?.data?.checkout_url) {
        return {
          httpStatus: 502,
          body: {
            success: false,
            errorCode: 'PROVIDER_INITIALIZE_FAILED',
            error: json?.message || 'Chapa rejected payment initialization.',
          },
        };
      }
      redirectUrl = json.data.checkout_url;
    } else if (resolvedGateway === 'flutterwave') {
      const response = await fetchImpl('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tx_ref: reference,
          amount,
          currency,
          redirect_url: callbackUrl,
          customer: {
            email: customerEmail || 'customer@eabay.app',
            name: customerName || 'EABAY Customer',
            phonenumber: customerPhone,
          },
          meta: { orderId: order.orderId, customerId, transactionId },
        }),
      });
      const json = (await response.json()) as any;
      if (!response.ok || json?.status !== 'success' || !json?.data?.link) {
        return {
          httpStatus: 502,
          body: {
            success: false,
            errorCode: 'PROVIDER_INITIALIZE_FAILED',
            error: json?.message || 'Flutterwave rejected payment initialization.',
          },
        };
      }
      redirectUrl = json.data.link;
    } else if (resolvedGateway === 'payfast') {
      const pfBase =
        process.env.PAYFAST_SANDBOX === 'true'
          ? 'https://sandbox.payfast.co.za/eng/process'
          : 'https://www.payfast.co.za/eng/process';
      const pfParams: Record<string, string> = {
        merchant_id: process.env.PAYFAST_MERCHANT_ID || '',
        merchant_key: process.env.PAYFAST_MERCHANT_KEY || '',
        return_url: callbackUrl,
        cancel_url: callbackUrl,
        notify_url: `${process.env.APP_URL || 'http://localhost:3000'}/api/payments/webhook/payfast`,
        m_payment_id: reference,
        amount: amount.toFixed(2),
        item_name: `EABAY Order ${order.orderId}`,
      };
      const queryParts = Object.entries(pfParams)
        .filter(([, v]) => v !== '')
        .map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%20/g, '+')}`);
      let sigSource = queryParts.join('&');
      if (process.env.PAYFAST_PASSPHRASE) {
        sigSource += `&passphrase=${encodeURIComponent(process.env.PAYFAST_PASSPHRASE).replace(/%20/g, '+')}`;
      }
      const signature = crypto.createHash('md5').update(sigSource).digest('hex');
      redirectUrl = `${pfBase}?${queryParts.join('&')}&signature=${signature}`;
    } else {
      return {
        httpStatus: 503,
        body: {
          success: false,
          configured: false,
          configurationStatus: 'NOT_CONFIGURED',
          errorCode: 'PROVIDER_ADAPTER_UNAVAILABLE',
          error: `Server-side gateway adapter for '${resolvedGateway}' is not enabled for live processing.`,
        },
      };
    }
  } catch (err: any) {
    return {
      httpStatus: 502,
      body: {
        success: false,
        errorCode: 'PROVIDER_NETWORK_ERROR',
        error: err?.message || 'Unable to reach payment provider API.',
      },
    };
  }

  const txRecord: ServerPaymentTransaction = {
    transactionId,
    reference,
    orderId: order.orderId,
    businessId,
    customerId,
    customerEmail,
    customerName,
    customerPhone,
    gateway: resolvedGateway,
    kind: 'ONLINE_GATEWAY',
    amount,
    currency,
    status: 'PENDING',
    fulfilled: false,
    createdAt: Date.now(),
  };

  await store.saveTransaction(txRecord);
  await persistPendingPaymentToFirestoreIfConfigured(txRecord);

  return {
    httpStatus: 200,
    body: {
      success: true,
      configured: true,
      kind: 'ONLINE_GATEWAY',
      transactionId,
      reference,
      orderId: order.orderId,
      gateway: resolvedGateway,
      amount,
      currency,
      pricingBreakdown: {
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        platformFee: order.platformFee,
        discount: order.discount,
        totalAmount: order.totalAmount,
        source: order.pricingSource,
      },
      status: 'PENDING',
      redirectUrl,
      authorizationUrl: redirectUrl,
    },
  };
}

/**
 * Verifies an online payment directly with the official provider API.
 * Compares provider confirmation against BOTH the stored payment transaction AND the server-computed order.
 * Commits fulfillment atomically in persistent storage so restarts or double calls never fulfill twice.
 */
export async function verifyProviderPayment(
  params: {
    transactionId?: string;
    reference?: string;
    providerTransactionId?: string;
    requesterUid: string;
    isAdmin: boolean;
  },
  store: PersistentPaymentStore,
  fetchImpl: typeof fetch = fetch
): Promise<{ httpStatus: number; body: Record<string, any> }> {
  const tx = await store.getTransactionByIdOrReference(params.transactionId, params.reference);

  if (!tx) {
    return {
      httpStatus: 404,
      body: {
        success: false,
        verified: false,
        errorCode: 'TRANSACTION_NOT_FOUND',
        error: 'No server-initialized payment transaction found for this ID or reference.',
      },
    };
  }

  if (!params.isAdmin && tx.customerId !== params.requesterUid) {
    return {
      httpStatus: 403,
      body: {
        success: false,
        verified: false,
        errorCode: 'FORBIDDEN_TRANSACTION_ACCESS',
        error: 'Permission denied: You cannot verify another customer’s payment.',
      },
    };
  }

  if (tx.kind === 'OFFLINE_CASH' || tx.kind === 'MANUAL_PROOF') {
    return {
      httpStatus: 400,
      body: {
        success: false,
        verified: false,
        errorCode: 'MANUAL_VERIFICATION_REQUIRED',
        status: tx.status,
        error: `${
          tx.kind === 'OFFLINE_CASH' ? 'Cash on Delivery' : 'Manual bank/voucher transfer'
        } cannot be verified via the online gateway verifier.`,
      },
    };
  }

  if (tx.fulfilled && tx.status === 'SUCCESSFUL') {
    return {
      httpStatus: 200,
      body: {
        success: true,
        verified: true,
        alreadyVerified: true,
        duplicatePrevented: true,
        transactionId: tx.transactionId,
        reference: tx.reference,
        orderId: tx.orderId,
        gateway: tx.gateway,
        status: 'SUCCESSFUL',
        amount: tx.amount,
        currency: tx.currency,
        receiptNumber: tx.receiptNumber,
        timestamp: tx.settledAt,
      },
    };
  }

  if (await store.isOrderFulfilled(tx.orderId)) {
    return {
      httpStatus: 409,
      body: {
        success: false,
        verified: false,
        duplicatePrevented: true,
        errorCode: 'ORDER_ALREADY_FULFILLED',
        error: `Order ${tx.orderId} already has a verified payment settled.`,
      },
    };
  }

  const storedOrder = await store.getOrder(tx.orderId);
  if (!storedOrder) {
    return {
      httpStatus: 404,
      body: {
        success: false,
        verified: false,
        errorCode: 'ORDER_NOT_FOUND',
        error: `Stored server order '${tx.orderId}' could not be located for reconciliation.`,
      },
    };
  }

  const missingEnv = getMissingGatewayEnvVars(tx.gateway);
  if (missingEnv.length > 0) {
    return {
      httpStatus: 503,
      body: {
        success: false,
        verified: false,
        configured: false,
        errorCode: 'PAYMENT_PROVIDER_NOT_CONFIGURED',
        error: `Cannot verify '${tx.gateway}' payment: missing server credentials (${missingEnv.join(', ')}).`,
      },
    };
  }

  let providerStatus = '';
  let paidAmount = NaN;
  let paidCurrency = '';
  let paidReference = '';
  let paidOrderId: string | undefined;

  try {
    if (tx.gateway === 'paystack') {
      const response = await fetchImpl(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(tx.reference)}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
        }
      );
      const json = (await response.json()) as any;
      if (!response.ok || !json?.status || !json?.data) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            verified: false,
            errorCode: 'PROVIDER_VERIFICATION_REJECTED',
            error: json?.message || 'Paystack could not verify this transaction.',
          },
        };
      }
      providerStatus = String(json.data.status || '').toLowerCase();
      paidAmount = Number(json.data.amount) / 100;
      paidCurrency = String(json.data.currency || '');
      paidReference = String(json.data.reference || '');
      paidOrderId = json.data.metadata?.orderId;

      if (providerStatus !== 'success') {
        await store.markTransactionFailed(tx.transactionId, `Paystack status was '${providerStatus}'`);
        return {
          httpStatus: 400,
          body: {
            success: false,
            verified: false,
            errorCode: 'PAYMENT_NOT_SETTLED',
            providerStatus,
            error: `Paystack transaction is not settled (status: ${providerStatus}).`,
          },
        };
      }
    } else if (tx.gateway === 'chapa') {
      const response = await fetchImpl(
        `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(tx.reference)}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}` },
        }
      );
      const json = (await response.json()) as any;
      if (!response.ok || json?.status !== 'success' || !json?.data) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            verified: false,
            errorCode: 'PROVIDER_VERIFICATION_REJECTED',
            error: json?.message || 'Chapa could not verify this transaction.',
          },
        };
      }
      providerStatus = String(json.data.status || '').toLowerCase();
      paidAmount = Number(json.data.amount);
      paidCurrency = String(json.data.currency || '');
      paidReference = String(json.data.tx_ref || '');

      if (providerStatus !== 'success') {
        await store.markTransactionFailed(tx.transactionId, `Chapa status was '${providerStatus}'`);
        return {
          httpStatus: 400,
          body: {
            success: false,
            verified: false,
            errorCode: 'PAYMENT_NOT_SETTLED',
            providerStatus,
            error: `Chapa transaction is not settled (status: ${providerStatus}).`,
          },
        };
      }
    } else if (tx.gateway === 'flutterwave') {
      const providerId = params.providerTransactionId || tx.providerTxId;
      const verifyUrl = providerId
        ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(providerId)}/verify`
        : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(tx.reference)}`;
      const response = await fetchImpl(verifyUrl, {
        method: 'GET',
        headers: { Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}` },
      });
      const json = (await response.json()) as any;
      if (!response.ok || json?.status !== 'success' || !json?.data) {
        return {
          httpStatus: 400,
          body: {
            success: false,
            verified: false,
            errorCode: 'PROVIDER_VERIFICATION_REJECTED',
            error: json?.message || 'Flutterwave could not verify this transaction.',
          },
        };
      }
      providerStatus = String(json.data.status || '').toLowerCase();
      paidAmount = Number(json.data.amount);
      paidCurrency = String(json.data.currency || '');
      paidReference = String(json.data.tx_ref || '');
      paidOrderId = json.data.meta?.orderId;

      if (providerStatus !== 'successful') {
        await store.markTransactionFailed(tx.transactionId, `Flutterwave status was '${providerStatus}'`);
        return {
          httpStatus: 400,
          body: {
            success: false,
            verified: false,
            errorCode: 'PAYMENT_NOT_SETTLED',
            providerStatus,
            error: `Flutterwave transaction is not settled (status: ${providerStatus}).`,
          },
        };
      }
    } else {
      return {
        httpStatus: 503,
        body: {
          success: false,
          verified: false,
          errorCode: 'PROVIDER_VERIFY_UNAVAILABLE',
          error: `Gateway '${tx.gateway}' relies on authenticated provider webhooks for verification.`,
        },
      };
    }
  } catch (err: any) {
    return {
      httpStatus: 502,
      body: {
        success: false,
        verified: false,
        errorCode: 'PROVIDER_NETWORK_ERROR',
        error: err?.message || 'Failed to contact payment provider verification API.',
      },
    };
  }

  // Strict reconciliation against BOTH stored transaction AND stored server order
  if (
    paidReference !== tx.reference ||
    (paidOrderId && paidOrderId !== tx.orderId) ||
    !amountsMatch(tx.amount, paidAmount) ||
    !amountsMatch(storedOrder.totalAmount, paidAmount) ||
    !currenciesMatch(tx.currency, paidCurrency) ||
    !currenciesMatch(storedOrder.currency, paidCurrency)
  ) {
    const reason = `Mismatch detected: expected order (${tx.orderId}, ${storedOrder.totalAmount} ${storedOrder.currency}), tx (${tx.reference}, ${tx.amount} ${tx.currency}), got (${paidReference}, ${paidAmount} ${paidCurrency}, order ${paidOrderId || 'n/a'})`;
    await store.markTransactionFailed(tx.transactionId, reason);
    return {
      httpStatus: 400,
      body: {
        success: false,
        verified: false,
        errorCode: 'PAYMENT_DETAILS_MISMATCH',
        error: 'Provider payment amount, currency, reference, or order ID did not match expected stored order record.',
      },
    };
  }

  const commitResult = await store.commitVerifiedPaymentAtomic({
    tx,
    verifiedVia: 'PROVIDER_API',
    providerStatus,
    providerTxId: params.providerTransactionId,
  });

  if (!commitResult.ok) {
    const failedCommit = commitResult as {
      ok: false;
      reason: 'ORDER_ALREADY_FULFILLED' | 'TRANSACTION_NOT_FOUND' | 'DB_ERROR';
      error: string;
    };
    return {
      httpStatus: failedCommit.reason === 'ORDER_ALREADY_FULFILLED' ? 409 : 500,
      body: {
        success: false,
        verified: false,
        duplicatePrevented: failedCommit.reason === 'ORDER_ALREADY_FULFILLED',
        errorCode: failedCommit.reason,
        error: failedCommit.error,
      },
    };
  }

  const settled = commitResult.tx;
  return {
    httpStatus: 200,
    body: {
      success: true,
      verified: true,
      alreadyVerified: commitResult.alreadyVerified,
      duplicatePrevented: commitResult.duplicatePrevented,
      syncStatus: commitResult.syncStatus,
      ...(commitResult.syncError ? { syncError: commitResult.syncError } : {}),
      transactionId: settled.transactionId,
      reference: settled.reference,
      orderId: settled.orderId,
      gateway: settled.gateway,
      status: 'SUCCESSFUL',
      amount: settled.amount,
      currency: settled.currency,
      receiptNumber: settled.receiptNumber,
      timestamp: settled.settledAt,
    },
  };
}

function timingSafeHexOrUtf8Equal(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(actual, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyWebhookRequestSignature(
  provider: string,
  headers: Record<string, string | string[] | undefined>,
  rawBody: Buffer,
  parsedBody: Record<string, any>
): { ok: boolean; httpStatus?: number; error?: string } {
  const gateway = normalizeGatewayId(provider);

  if (gateway === 'paystack') {
    const secret = process.env.PAYSTACK_WEBHOOK_SECRET || process.env.PAYSTACK_SECRET_KEY;
    if (!secret) return { ok: false, httpStatus: 503, error: 'Paystack webhook secret is not configured.' };
    const sig = String(headers['x-paystack-signature'] || '');
    if (!sig) return { ok: false, httpStatus: 401, error: 'Missing x-paystack-signature header.' };
    const computed = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
    return timingSafeHexOrUtf8Equal(computed, sig)
      ? { ok: true }
      : { ok: false, httpStatus: 401, error: 'Invalid Paystack webhook signature.' };
  }

  if (gateway === 'chapa') {
    const secret = process.env.CHAPA_WEBHOOK_SECRET || process.env.CHAPA_SECRET_KEY;
    if (!secret) return { ok: false, httpStatus: 503, error: 'Chapa webhook secret is not configured.' };
    const sig = String(headers['x-chapa-signature'] || headers['chapa-signature'] || '');
    if (!sig) return { ok: false, httpStatus: 401, error: 'Missing Chapa webhook signature header.' };
    const computed = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    return timingSafeHexOrUtf8Equal(computed, sig)
      ? { ok: true }
      : { ok: false, httpStatus: 401, error: 'Invalid Chapa webhook signature.' };
  }

  if (gateway === 'flutterwave') {
    const expectedHash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
    if (!expectedHash) return { ok: false, httpStatus: 503, error: 'Flutterwave webhook hash is not configured.' };
    const sig = String(headers['verif-hash'] || '');
    if (!sig) return { ok: false, httpStatus: 401, error: 'Missing verif-hash header.' };
    return timingSafeHexOrUtf8Equal(expectedHash, sig)
      ? { ok: true }
      : { ok: false, httpStatus: 401, error: 'Invalid Flutterwave webhook signature.' };
  }

  if (gateway === 'payfast') {
    const merchantId = process.env.PAYFAST_MERCHANT_ID;
    if (!merchantId) return { ok: false, httpStatus: 503, error: 'PayFast merchant credentials are not configured.' };
    const incomingSig = String(parsedBody?.signature || '');
    if (!incomingSig) return { ok: false, httpStatus: 401, error: 'Missing PayFast ITN signature.' };
    const pairs = Object.entries(parsedBody)
      .filter(([k, v]) => k !== 'signature' && v !== undefined && v !== null && String(v) !== '')
      .map(([k, v]) => `${k}=${encodeURIComponent(String(v)).replace(/%20/g, '+')}`);
    let str = pairs.join('&');
    if (process.env.PAYFAST_PASSPHRASE) {
      str += `&passphrase=${encodeURIComponent(process.env.PAYFAST_PASSPHRASE).replace(/%20/g, '+')}`;
    }
    const computed = crypto.createHash('md5').update(str).digest('hex');
    return timingSafeHexOrUtf8Equal(computed, incomingSig)
      ? { ok: true }
      : { ok: false, httpStatus: 401, error: 'Invalid PayFast ITN signature.' };
  }

  return { ok: false, httpStatus: 400, error: `Unsupported payment webhook provider '${gateway}'.` };
}

export async function processVerifiedWebhookEvent(
  provider: string,
  headers: Record<string, string | string[] | undefined>,
  rawBody: Buffer,
  parsedBody: Record<string, any>,
  store: PersistentPaymentStore
): Promise<{ httpStatus: number; body: Record<string, any> }> {
  const gateway = normalizeGatewayId(provider);
  const sigCheck = verifyWebhookRequestSignature(gateway, headers, rawBody, parsedBody);
  if (!sigCheck.ok) {
    return {
      httpStatus: sigCheck.httpStatus || 401,
      body: { received: false, verified: false, error: sigCheck.error },
    };
  }

  let reference = '';
  let status = '';
  let amount = NaN;
  let currency = '';
  let orderId: string | undefined;
  let providerEventId = '';

  if (gateway === 'paystack') {
    if (parsedBody.event && parsedBody.event !== 'charge.success') {
      return { httpStatus: 200, body: { received: true, ignored: true, event: parsedBody.event } };
    }
    const d = parsedBody.data || {};
    reference = String(d.reference || '');
    status = String(d.status || '').toLowerCase();
    amount = Number(d.amount) / 100;
    currency = String(d.currency || '');
    orderId = d.metadata?.orderId;
    providerEventId = String(d.id || parsedBody.event || reference);
    if (status !== 'success') {
      return { httpStatus: 400, body: { received: true, verified: false, error: 'Payment not successful.' } };
    }
  } else if (gateway === 'chapa') {
    reference = String(parsedBody.tx_ref || parsedBody.trx_ref || parsedBody.data?.tx_ref || '');
    status = String(parsedBody.status || parsedBody.data?.status || '').toLowerCase();
    amount = Number(parsedBody.amount ?? parsedBody.data?.amount);
    currency = String(parsedBody.currency || parsedBody.data?.currency || '');
    providerEventId = String(parsedBody.reference || parsedBody.data?.reference || reference);
    if (status !== 'success') {
      return { httpStatus: 400, body: { received: true, verified: false, error: 'Payment not successful.' } };
    }
  } else if (gateway === 'flutterwave') {
    const d = parsedBody.data || parsedBody;
    reference = String(d.tx_ref || '');
    status = String(d.status || '').toLowerCase();
    amount = Number(d.amount);
    currency = String(d.currency || '');
    orderId = d.meta?.orderId;
    providerEventId = String(d.id || reference);
    if (status !== 'successful') {
      return { httpStatus: 400, body: { received: true, verified: false, error: 'Payment not successful.' } };
    }
  } else if (gateway === 'payfast') {
    reference = String(parsedBody.m_payment_id || '');
    status = String(parsedBody.payment_status || '').toUpperCase();
    amount = Number(parsedBody.amount_gross);
    currency = 'ZAR';
    providerEventId = String(parsedBody.pf_payment_id || reference);
    if (status !== 'COMPLETE') {
      return { httpStatus: 400, body: { received: true, verified: false, error: 'PayFast payment not complete.' } };
    }
  }

  const tx = await store.getTransactionByReference(reference);
  if (!tx) {
    return {
      httpStatus: 404,
      body: { received: true, verified: false, errorCode: 'TRANSACTION_NOT_FOUND', error: 'Unknown transaction reference.' },
    };
  }

  const bodyDigest = crypto.createHash('sha256').update(rawBody).digest('hex').slice(0, 16);
  const webhookKey = `${gateway}:${providerEventId || reference}:${status}:${bodyDigest}`;

  if ((await store.hasProcessedWebhook(webhookKey)) || (tx.fulfilled && tx.status === 'SUCCESSFUL')) {
    return {
      httpStatus: 200,
      body: {
        received: true,
        verified: true,
        alreadyVerified: true,
        duplicatePrevented: true,
        transactionId: tx.transactionId,
        orderId: tx.orderId,
      },
    };
  }

  const storedOrder = await store.getOrder(tx.orderId);
  if (!storedOrder) {
    return {
      httpStatus: 404,
      body: {
        received: true,
        verified: false,
        errorCode: 'ORDER_NOT_FOUND',
        error: `Stored server order '${tx.orderId}' was not found.`,
      },
    };
  }

  if (
    tx.gateway !== gateway ||
    (orderId && orderId !== tx.orderId) ||
    !amountsMatch(tx.amount, amount) ||
    !amountsMatch(storedOrder.totalAmount, amount) ||
    !currenciesMatch(tx.currency, currency) ||
    !currenciesMatch(storedOrder.currency, currency)
  ) {
    await store.markTransactionFailed(
      tx.transactionId,
      `Webhook mismatch: expected (${tx.orderId}, ${storedOrder.totalAmount} ${storedOrder.currency}), got (${orderId || 'n/a'}, ${amount} ${currency})`
    );
    return {
      httpStatus: 400,
      body: {
        received: true,
        verified: false,
        errorCode: 'WEBHOOK_DETAILS_MISMATCH',
        error: 'Webhook payment amount, currency, gateway, or order ID did not match expected stored order record.',
      },
    };
  }

  const commitResult = await store.commitVerifiedPaymentAtomic({
    tx,
    verifiedVia: 'WEBHOOK',
    providerStatus: status,
    webhookKey,
    providerTxId: providerEventId,
  });

  if (!commitResult.ok) {
    const failedCommit = commitResult as {
      ok: false;
      reason: 'ORDER_ALREADY_FULFILLED' | 'TRANSACTION_NOT_FOUND' | 'DB_ERROR';
      error: string;
    };
    return {
      httpStatus: failedCommit.reason === 'ORDER_ALREADY_FULFILLED' ? 409 : 500,
      body: {
        received: true,
        verified: false,
        duplicatePrevented: failedCommit.reason === 'ORDER_ALREADY_FULFILLED',
        errorCode: failedCommit.reason,
        error: failedCommit.error,
      },
    };
  }

  const settled = commitResult.tx;
  return {
    httpStatus: 200,
    body: {
      received: true,
      verified: true,
      alreadyVerified: commitResult.alreadyVerified,
      duplicatePrevented: commitResult.duplicatePrevented,
      syncStatus: commitResult.syncStatus,
      ...(commitResult.syncError ? { syncError: commitResult.syncError } : {}),
      transactionId: settled.transactionId,
      orderId: settled.orderId,
      status: 'SUCCESSFUL',
      receiptNumber: settled.receiptNumber,
    },
  };
}
