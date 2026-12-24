import {
  auth,
  collection,
  db,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  stripUndefinedFields,
} from './firebase';

export const OFFICIAL_EABAY_SUPPORT_EMAIL = 'eabayesa@gmail.com';
export const OFFICIAL_EABAY_SUPPORT_WHATSAPP = '+27732154120';
export const OFFICIAL_EABAY_SUPPORT_DIGITS = '27732154120';

export type SupportedSellerMethodId =
  | 'bank_transfer'
  | 'shop_to_shop'
  | 'kazang'
  | 'flash'
  | 'cash';

export type SellerMerchantType = 'RESTAURANT' | 'SHOP' | 'LUCKY';

export type DetailedPaymentStatus =
  | 'AWAITING_PAYMENT'
  | 'PAYMENT_REFERENCE_SUBMITTED'
  | 'AWAITING_SELLER_VERIFICATION'
  | 'PAYMENT_CONFIRMED'
  | 'PAYMENT_REJECTED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED';

export const PAYMENT_STATUS_META: Record<
  DetailedPaymentStatus,
  { label: string; badgeClass: string }
> = {
  AWAITING_PAYMENT: {
    label: 'Awaiting Payment',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  PAYMENT_REFERENCE_SUBMITTED: {
    label: 'Payment Reference Submitted',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  AWAITING_SELLER_VERIFICATION: {
    label: 'Awaiting Seller Verification',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  PAYMENT_CONFIRMED: {
    label: 'Payment Confirmed',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  PAYMENT_REJECTED: {
    label: 'Payment Rejected',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  PROCESSING: {
    label: 'Order Processing',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  COMPLETED: {
    label: 'Completed',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  CANCELLED: {
    label: 'Cancelled',
    badgeClass: 'bg-slate-200 text-slate-700 border-slate-300',
  },
};

export function formatPaymentStatusLabel(rawStatus?: string | null): {
  label: string;
  badgeClass: string;
} {
  switch ((rawStatus || '').toUpperCase()) {
    case 'PAYMENT_CONFIRMED':
    case 'PAYMENT_VERIFIED':
    case 'VERIFIED':
    case 'PAID':
      return PAYMENT_STATUS_META.PAYMENT_CONFIRMED;
    case 'PAYMENT_REFERENCE_SUBMITTED':
      return PAYMENT_STATUS_META.PAYMENT_REFERENCE_SUBMITTED;
    case 'AWAITING_SELLER_VERIFICATION':
    case 'PAYMENT_SUBMITTED':
      return PAYMENT_STATUS_META.AWAITING_SELLER_VERIFICATION;
    case 'PAYMENT_REJECTED':
    case 'FAILED':
      return PAYMENT_STATUS_META.PAYMENT_REJECTED;
    case 'PROCESSING':
    case 'ACCEPTED':
    case 'PREPARING':
    case 'READY':
      return PAYMENT_STATUS_META.PROCESSING;
    case 'COMPLETED':
    case 'DELIVERED':
      return PAYMENT_STATUS_META.COMPLETED;
    case 'CANCELLED':
      return PAYMENT_STATUS_META.CANCELLED;
    default:
      return PAYMENT_STATUS_META.AWAITING_PAYMENT;
  }
}

export interface BankTransferConfig {
  enabled: boolean;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  branchCode: string;
  instructions: string;
}

export interface WalletVoucherConfig {
  enabled: boolean;
  referenceNumber: string;
  recipientName: string;
  instructions: string;
}

export interface CashConfig {
  enabled: boolean;
  allowCollection: boolean;
  allowDelivery: boolean;
  instructions: string;
}

export interface MerchantPaymentConfig {
  merchantId: string;
  merchantType: SellerMerchantType;
  ownerId: string;
  merchantName: string;
  currency: string;
  whatsapp: string;
  bankTransfer: BankTransferConfig;
  shop2shop: WalletVoucherConfig;
  kazang: WalletVoucherConfig;
  flash: WalletVoucherConfig;
  cash: CashConfig;
  updatedAt: number;
}

export function normalizeDigits(phone?: string | null): string {
  return String(phone || '').replace(/[^0-9]/g, '');
}

/**
 * Returns true if the supplied number matches EABAY's official customer-support WhatsApp.
 * Used to guarantee customer-support numbers are never substituted as seller contact info.
 */
export function isOfficialSupportNumber(phone?: string | null): boolean {
  const digits = normalizeDigits(phone);
  return digits === OFFICIAL_EABAY_SUPPORT_DIGITS;
}

/**
 * Returns a clean seller WhatsApp phone number, or empty string if missing or equal to support fallback.
 */
export function sanitizeSellerWhatsapp(phone?: string | null): string {
  const trimmed = String(phone || '').trim();
  if (!trimmed) return '';
  if (isOfficialSupportNumber(trimmed)) return '';
  const digits = normalizeDigits(trimmed);
  if (digits.length < 7 || digits.length > 16) return '';
  return trimmed;
}

export function createEmptyMerchantPaymentConfig(params: {
  merchantId: string;
  merchantType: SellerMerchantType;
  ownerId: string;
  merchantName: string;
  currency?: string;
  whatsapp?: string;
}): MerchantPaymentConfig {
  return {
    merchantId: params.merchantId,
    merchantType: params.merchantType,
    ownerId: params.ownerId,
    merchantName: params.merchantName,
    currency: params.currency || 'ZAR',
    whatsapp: sanitizeSellerWhatsapp(params.whatsapp),
    bankTransfer: {
      enabled: false,
      bankName: '',
      accountHolder: '',
      accountNumber: '',
      branchCode: '',
      instructions: '',
    },
    shop2shop: {
      enabled: false,
      referenceNumber: '',
      recipientName: '',
      instructions: '',
    },
    kazang: {
      enabled: false,
      referenceNumber: '',
      recipientName: '',
      instructions: '',
    },
    flash: {
      enabled: false,
      referenceNumber: '',
      recipientName: '',
      instructions: '',
    },
    cash: {
      enabled: false,
      allowCollection: true,
      allowDelivery: true,
      instructions: '',
    },
    updatedAt: Date.now(),
  };
}

/**
 * Hydrates a MerchantPaymentConfig from either the new structured schema
 * OR legacy restaurant/shop `paymentSettings` (`bankTransferDetails` / `acceptedMethods`).
 */
export function normalizeMerchantPaymentConfig(
  raw: any,
  meta: {
    merchantId: string;
    merchantType: SellerMerchantType;
    ownerId: string;
    merchantName: string;
    currency?: string;
    whatsapp?: string;
  }
): MerchantPaymentConfig {
  const base = createEmptyMerchantPaymentConfig(meta);
  if (!raw || typeof raw !== 'object') return base;

  const btLegacy = raw.bankTransferDetails;
  const accepted: any[] = Array.isArray(raw.acceptedMethods) ? raw.acceptedMethods : [];
  const findAccepted = (ids: string[]) =>
    accepted.find((m) => ids.includes(String(m?.providerId || m?.id || '').toLowerCase()));

  const legacyBank = findAccepted(['bank_transfer', 'fnb', 'eft']);
  const legacyS2S = findAccepted(['shop_to_shop', 'shop2shop']);
  const legacyKazang = findAccepted(['kazang']);
  const legacyFlash = findAccepted(['flash', '1voucher']);
  const legacyCash = findAccepted(['cash', 'cash_on_delivery']);

  const bt = raw.bankTransfer || {};
  const bankAcc = String(
    bt.accountNumber ?? btLegacy?.accountNumber ?? raw.accountNumber ?? legacyBank?.accountNumber ?? ''
  ).trim();
  const bankName = String(
    bt.bankName ?? btLegacy?.bankName ?? raw.bankName ?? legacyBank?.bankName ?? ''
  ).trim();
  const bankHolder = String(
    bt.accountHolder ?? btLegacy?.accountName ?? raw.accountHolder ?? legacyBank?.accountHolder ?? ''
  ).trim();
  const bankBranch = String(
    bt.branchCode ?? btLegacy?.branch ?? raw.branchCode ?? legacyBank?.branchCode ?? ''
  ).trim();
  const bankEnabled =
    typeof bt.enabled === 'boolean'
      ? bt.enabled
      : Boolean(
          raw.acceptBankTransfer === true ||
            (legacyBank?.isActive && bankAcc) ||
            (btLegacy?.accountNumber && !raw.bankTransfer)
        );

  const s2s = raw.shop2shop || {};
  const s2sRef = String(
    s2s.referenceNumber ?? legacyS2S?.merchantId ?? legacyS2S?.accountNumber ?? ''
  ).trim();
  const s2sName = String(s2s.recipientName ?? legacyS2S?.accountHolder ?? '').trim();
  const s2sEnabled =
    typeof s2s.enabled === 'boolean' ? s2s.enabled : Boolean(legacyS2S?.isActive && s2sRef);

  const kz = raw.kazang || {};
  const kzRef = String(
    kz.referenceNumber ?? legacyKazang?.merchantId ?? legacyKazang?.accountNumber ?? ''
  ).trim();
  const kzName = String(kz.recipientName ?? legacyKazang?.accountHolder ?? '').trim();
  const kzEnabled =
    typeof kz.enabled === 'boolean' ? kz.enabled : Boolean(legacyKazang?.isActive && kzRef);

  const fl = raw.flash || {};
  const flRef = String(
    fl.referenceNumber ?? legacyFlash?.merchantId ?? legacyFlash?.accountNumber ?? ''
  ).trim();
  const flName = String(fl.recipientName ?? legacyFlash?.accountHolder ?? '').trim();
  const flEnabled =
    typeof fl.enabled === 'boolean' ? fl.enabled : Boolean(legacyFlash?.isActive && flRef);

  const cs = raw.cash || {};
  const csEnabled =
    typeof cs.enabled === 'boolean'
      ? cs.enabled
      : Boolean(raw.acceptCashOnDelivery === true || legacyCash?.isActive);

  return {
    merchantId: meta.merchantId,
    merchantType: meta.merchantType,
    ownerId: String(raw.ownerId || meta.ownerId || ''),
    merchantName: String(raw.merchantName || meta.merchantName || ''),
    currency: String(raw.currency || meta.currency || 'ZAR'),
    whatsapp: sanitizeSellerWhatsapp(raw.whatsapp || meta.whatsapp),
    bankTransfer: {
      enabled: bankEnabled,
      bankName,
      accountHolder: bankHolder,
      accountNumber: bankAcc,
      branchCode: bankBranch,
      instructions: String(bt.instructions ?? legacyBank?.instructions ?? '').trim(),
    },
    shop2shop: {
      enabled: s2sEnabled,
      referenceNumber: s2sRef,
      recipientName: s2sName,
      instructions: String(s2s.instructions ?? legacyS2S?.instructions ?? '').trim(),
    },
    kazang: {
      enabled: kzEnabled,
      referenceNumber: kzRef,
      recipientName: kzName,
      instructions: String(kz.instructions ?? legacyKazang?.instructions ?? '').trim(),
    },
    flash: {
      enabled: flEnabled,
      referenceNumber: flRef,
      recipientName: flName,
      instructions: String(fl.instructions ?? legacyFlash?.instructions ?? '').trim(),
    },
    cash: {
      enabled: csEnabled,
      allowCollection: typeof cs.allowCollection === 'boolean' ? cs.allowCollection : true,
      allowDelivery: typeof cs.allowDelivery === 'boolean' ? cs.allowDelivery : true,
      instructions: String(cs.instructions ?? legacyCash?.instructions ?? '').trim(),
    },
    updatedAt: Number(raw.updatedAt || Date.now()),
  };
}

export interface EnabledPaymentMethodEntry {
  id: SupportedSellerMethodId;
  label: string;
  shortLabel: string;
  requiresProof: boolean;
  primaryLabel?: string;
  primaryValue?: string;
  secondaryLabel?: string;
  secondaryValue?: string;
  tertiaryLabel?: string;
  tertiaryValue?: string;
  branchCode?: string;
  instructions?: string;
  allowCollection?: boolean;
  allowDelivery?: boolean;
}

/**
 * Returns ONLY payment methods explicitly enabled by this seller AND actually configured
 * with non-empty account/reference details (cash requires no account number).
 * Never returns fake or empty account details.
 */
export function getEnabledPaymentMethodEntries(
  config?: MerchantPaymentConfig | null
): EnabledPaymentMethodEntry[] {
  if (!config) return [];
  const entries: EnabledPaymentMethodEntry[] = [];

  if (config.bankTransfer.enabled && config.bankTransfer.accountNumber.trim()) {
    entries.push({
      id: 'bank_transfer',
      label: 'Bank Transfer / EFT',
      shortLabel: 'Bank Transfer',
      requiresProof: true,
      primaryLabel: 'Account Number',
      primaryValue: config.bankTransfer.accountNumber.trim(),
      secondaryLabel: 'Bank Name',
      secondaryValue: config.bankTransfer.bankName.trim() || undefined,
      tertiaryLabel: 'Account Holder',
      tertiaryValue: config.bankTransfer.accountHolder.trim() || undefined,
      branchCode: config.bankTransfer.branchCode.trim() || undefined,
      instructions: config.bankTransfer.instructions.trim() || undefined,
    });
  }

  if (config.shop2shop.enabled && config.shop2shop.referenceNumber.trim()) {
    entries.push({
      id: 'shop_to_shop',
      label: 'Shop2Shop Transfer',
      shortLabel: 'Shop2Shop',
      requiresProof: true,
      primaryLabel: 'Shop2Shop Number / Reference',
      primaryValue: config.shop2shop.referenceNumber.trim(),
      tertiaryLabel: 'Recipient / Account Holder',
      tertiaryValue: config.shop2shop.recipientName.trim() || undefined,
      instructions: config.shop2shop.instructions.trim() || undefined,
    });
  }

  if (config.kazang.enabled && config.kazang.referenceNumber.trim()) {
    entries.push({
      id: 'kazang',
      label: 'Kazang Payment',
      shortLabel: 'Kazang',
      requiresProof: true,
      primaryLabel: 'Kazang Number / Reference',
      primaryValue: config.kazang.referenceNumber.trim(),
      tertiaryLabel: 'Recipient Name',
      tertiaryValue: config.kazang.recipientName.trim() || undefined,
      instructions: config.kazang.instructions.trim() || undefined,
    });
  }

  if (config.flash.enabled && config.flash.referenceNumber.trim()) {
    entries.push({
      id: 'flash',
      label: 'Flash / Voucher',
      shortLabel: 'Flash / Voucher',
      requiresProof: true,
      primaryLabel: 'Flash Reference / Voucher Info',
      primaryValue: config.flash.referenceNumber.trim(),
      tertiaryLabel: 'Recipient Info',
      tertiaryValue: config.flash.recipientName.trim() || undefined,
      instructions: config.flash.instructions.trim() || undefined,
    });
  }

  if (config.cash.enabled && (config.cash.allowCollection || config.cash.allowDelivery)) {
    const modes: string[] = [];
    if (config.cash.allowCollection) modes.push('Cash on Collection');
    if (config.cash.allowDelivery) modes.push('Cash on Delivery');
    entries.push({
      id: 'cash',
      label: modes.join(' / '),
      shortLabel: 'Cash',
      requiresProof: false,
      allowCollection: config.cash.allowCollection,
      allowDelivery: config.cash.allowDelivery,
      instructions: config.cash.instructions.trim() || undefined,
    });
  }

  return entries;
}

/**
 * Converts a structured MerchantPaymentConfig to non-sensitive summary flags
 * safe to mirror onto public restaurant/shop catalog docs (no bank numbers leaked publicly).
 */
export function buildPublicPaymentSummary(config: MerchantPaymentConfig) {
  const enabledEntries = getEnabledPaymentMethodEntries(config);
  return {
    currency: config.currency,
    whatsapp: sanitizeSellerWhatsapp(config.whatsapp),
    acceptCashOnDelivery: config.cash.enabled,
    acceptBankTransfer: config.bankTransfer.enabled && Boolean(config.bankTransfer.accountNumber.trim()),
    acceptedMethods: enabledEntries.map((entry) => ({
      id: entry.id,
      providerId: entry.id,
      name: entry.label,
      type: entry.id === 'cash' ? 'cash' : entry.id,
      isActive: true,
      requiresProof: entry.requiresProof,
    })),
    configuredMethodIds: enabledEntries.map((e) => e.id),
    updatedAt: Date.now(),
  };
}

// Short cache keyed by merchantId so checkout fetches fresh details without spamming reads
const configCache = new Map<string, { data: MerchantPaymentConfig | null; ts: number }>();
const CONFIG_TTL_MS = 20_000;

export function invalidateMerchantPaymentCache(merchantId?: string) {
  if (!merchantId) {
    configCache.clear();
    return;
  }
  configCache.delete(merchantId);
}

export interface MerchantPaymentValidationResult {
  status: 'ACTIVE' | 'INCOMPLETE' | 'UNCONFIGURED';
  enabledMethods: string[];
  errors: string[];
}

/**
 * Pure validation helper used by Seller Payment Settings, Admin Payment Management,
 * and automated regression tests.
 */
export function validateMerchantPaymentConfig(
  config: MerchantPaymentConfig | null | undefined
): MerchantPaymentValidationResult {
  if (!config) {
    return {
      status: 'UNCONFIGURED',
      enabledMethods: [],
      errors: ['No payment configuration saved yet.'],
    };
  }

  const errors: string[] = [];
  const enabledMethods: string[] = [];

  if (config.whatsapp?.trim() && isOfficialSupportNumber(config.whatsapp)) {
    errors.push('Seller WhatsApp matches EABAY customer support (+27732154120).');
  }

  if (config.bankTransfer.enabled) {
    enabledMethods.push('Bank Transfer');
    if (!config.bankTransfer.bankName.trim()) errors.push('Bank Transfer: missing bank name.');
    if (!config.bankTransfer.accountHolder.trim()) errors.push('Bank Transfer: missing account holder.');
    if (!config.bankTransfer.accountNumber.trim()) errors.push('Bank Transfer: missing account number.');
  }

  if (config.shop2shop.enabled) {
    enabledMethods.push('Shop2Shop');
    if (!config.shop2shop.referenceNumber.trim()) {
      errors.push('Shop2Shop: missing payment number or reference.');
    }
  }

  if (config.kazang.enabled) {
    enabledMethods.push('Kazang');
    if (!config.kazang.referenceNumber.trim()) {
      errors.push('Kazang: missing payment number or reference.');
    }
  }

  if (config.flash.enabled) {
    enabledMethods.push('Flash Voucher');
    if (!config.flash.referenceNumber.trim()) {
      errors.push('Flash Voucher: missing reference or voucher instructions.');
    }
  }

  if (config.cash.enabled) {
    enabledMethods.push('Cash');
    if (!config.cash.allowCollection && !config.cash.allowDelivery) {
      errors.push('Cash: enable Collection, Delivery, or disable Cash.');
    }
  }

  if (enabledMethods.length === 0) {
    return {
      status: 'UNCONFIGURED',
      enabledMethods: [],
      errors: errors.length > 0 ? errors : ['No payment method enabled.'],
    };
  }

  return {
    status: errors.length > 0 ? 'INCOMPLETE' : 'ACTIVE',
    enabledMethods,
    errors,
  };
}

/**
 * Fetches a seller's payment config AND distinguishes between "not configured yet"
 * and a transient/permission Firestore error so saved settings never silently appear wiped.
 */
export async function fetchMerchantPaymentConfigDetailed(
  merchantId: string,
  force = false
): Promise<{ config: MerchantPaymentConfig | null; error: string | null }> {
  if (!merchantId) return { config: null, error: null };
  if (!force) {
    const hit = configCache.get(merchantId);
    if (hit && Date.now() - hit.ts < CONFIG_TTL_MS) {
      return { config: hit.data, error: null };
    }
  }
  try {
    const snap = await getDoc(doc(db, 'merchantPaymentMethods', merchantId));
    if (!snap.exists()) {
      configCache.set(merchantId, { data: null, ts: Date.now() });
      return { config: null, error: null };
    }
    const d = snap.data() as any;
    const normalized = normalizeMerchantPaymentConfig(d, {
      merchantId: snap.id,
      merchantType: d.merchantType || 'SHOP',
      ownerId: d.ownerId || '',
      merchantName: d.merchantName || '',
      currency: d.currency || 'ZAR',
      whatsapp: d.whatsapp || '',
    });
    configCache.set(merchantId, { data: normalized, ts: Date.now() });
    return { config: normalized, error: null };
  } catch (err: any) {
    return {
      config: null,
      error: err?.message || 'Unable to load saved payment settings from the database.',
    };
  }
}

/**
 * Fetches a seller's authoritative payment config from Firestore `merchantPaymentMethods/{merchantId}`.
 * Returns null if not yet configured.
 */
export async function fetchMerchantPaymentConfig(
  merchantId: string,
  force = false
): Promise<MerchantPaymentConfig | null> {
  const { config } = await fetchMerchantPaymentConfigDetailed(merchantId, force);
  return config;
}

/**
 * Admin-only listing of all saved seller payment configurations.
 * Firestore security rules restrict `list` on `merchantPaymentMethods` to verified admins or owners.
 */
export async function listAllMerchantPaymentConfigs(): Promise<MerchantPaymentConfig[]> {
  const q = query(collection(db, 'merchantPaymentMethods'), limit(250));
  const snap = await getDocs(q);
  const results: MerchantPaymentConfig[] = [];
  snap.forEach((docSnap) => {
    const d = docSnap.data() as any;
    results.push(
      normalizeMerchantPaymentConfig(d, {
        merchantId: docSnap.id,
        merchantType: d.merchantType || 'SHOP',
        ownerId: d.ownerId || '',
        merchantName: d.merchantName || '',
        currency: d.currency || 'ZAR',
        whatsapp: d.whatsapp || '',
      })
    );
  });
  return results.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

/**
 * Saves a seller's payment configuration strictly bound to the signed-in owner UID.
 * Throws if user is not signed in or if a save fails (never silently swallows errors).
 */
export async function saveMerchantPaymentConfig(
  config: MerchantPaymentConfig
): Promise<MerchantPaymentConfig> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in to your seller account before saving payment settings.');
  }
  if (!config.merchantId) {
    throw new Error('Missing store/merchant identifier.');
  }

  const cleanWhatsapp = sanitizeSellerWhatsapp(config.whatsapp);
  const payload: MerchantPaymentConfig = {
    merchantId: config.merchantId,
    merchantType: config.merchantType,
    ownerId: uid,
    merchantName: config.merchantName.trim().slice(0, 150),
    currency: config.currency.trim().slice(0, 8) || 'ZAR',
    whatsapp: cleanWhatsapp,
    bankTransfer: {
      enabled: Boolean(config.bankTransfer.enabled),
      bankName: config.bankTransfer.bankName.trim().slice(0, 120),
      accountHolder: config.bankTransfer.accountHolder.trim().slice(0, 120),
      accountNumber: config.bankTransfer.accountNumber.trim().slice(0, 80),
      branchCode: config.bankTransfer.branchCode.trim().slice(0, 40),
      instructions: config.bankTransfer.instructions.trim().slice(0, 500),
    },
    shop2shop: {
      enabled: Boolean(config.shop2shop.enabled),
      referenceNumber: config.shop2shop.referenceNumber.trim().slice(0, 100),
      recipientName: config.shop2shop.recipientName.trim().slice(0, 120),
      instructions: config.shop2shop.instructions.trim().slice(0, 500),
    },
    kazang: {
      enabled: Boolean(config.kazang.enabled),
      referenceNumber: config.kazang.referenceNumber.trim().slice(0, 100),
      recipientName: config.kazang.recipientName.trim().slice(0, 120),
      instructions: config.kazang.instructions.trim().slice(0, 500),
    },
    flash: {
      enabled: Boolean(config.flash.enabled),
      referenceNumber: config.flash.referenceNumber.trim().slice(0, 100),
      recipientName: config.flash.recipientName.trim().slice(0, 120),
      instructions: config.flash.instructions.trim().slice(0, 500),
    },
    cash: {
      enabled: Boolean(config.cash.enabled),
      allowCollection: Boolean(config.cash.allowCollection),
      allowDelivery: Boolean(config.cash.allowDelivery),
      instructions: config.cash.instructions.trim().slice(0, 500),
    },
    updatedAt: Date.now(),
  };

  await setDoc(
    doc(db, 'merchantPaymentMethods', payload.merchantId),
    stripUndefinedFields(payload),
    { merge: true }
  );

  // Sync non-sensitive enabled method summary onto public catalog doc for restaurants/shops
  const publicSummary = buildPublicPaymentSummary(payload);
  if (payload.merchantType === 'RESTAURANT') {
    await setDoc(
      doc(db, 'restaurants', payload.merchantId),
      stripUndefinedFields({
        whatsapp: cleanWhatsapp,
        orderWhatsapp: cleanWhatsapp,
        customerSupportWhatsapp: cleanWhatsapp,
        paymentSettings: publicSummary,
      }),
      { merge: true }
    ).catch(() => {});
  } else if (payload.merchantType === 'SHOP') {
    await setDoc(
      doc(db, 'shops', payload.merchantId),
      stripUndefinedFields({
        whatsapp: cleanWhatsapp,
        paymentSettings: publicSummary,
      }),
      { merge: true }
    ).catch(() => {});
  }

  configCache.set(payload.merchantId, { data: payload, ts: Date.now() });
  return payload;
}

export function getLuckyMerchantId(ownerUid: string): string {
  return `lucky_${ownerUid}`;
}

export interface OrderPaymentWhatsappParams {
  merchantName: string;
  customerName: string;
  orderNumber: string;
  itemSummary: string;
  paymentMethodLabel: string;
  paymentReference?: string;
  orderAmount: string;
}

/**
 * Formats a clear WhatsApp payment notification message for the seller.
 * Sending this message never marks an order as paid — the seller must verify receipt.
 */
export function buildOrderPaymentWhatsappMessage(params: OrderPaymentWhatsappParams): string {
  const lines = [
    `Hello ${params.merchantName}, I have sent payment details for my EABAY order.`,
    `Customer: ${params.customerName || 'Customer'}`,
    `Order #: ${params.orderNumber}`,
    `Item(s): ${params.itemSummary}`,
    `Payment Method: ${params.paymentMethodLabel}`,
    `Payment Reference: ${params.paymentReference?.trim() || 'Will send slip here'}`,
    `Amount: ${params.orderAmount}`,
    `Please verify receipt and confirm my order. Thank you!`,
  ];
  return lines.join('\n');
}

export async function writeMarketplaceNotification(params: {
  recipientUid: string;
  role?: string;
  type: string;
  title: string;
  message: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
}): Promise<void> {
  if (!params.recipientUid || !auth.currentUser?.uid) return;
  const id = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(
    doc(db, 'notifications', id),
    stripUndefinedFields({
      id,
      userId: params.recipientUid,
      senderUid: auth.currentUser.uid,
      role: params.role || 'customer',
      type: params.type,
      title: params.title.slice(0, 140),
      message: params.message.slice(0, 600),
      relatedEntityType: params.relatedEntityType || 'ORDER',
      relatedEntityId: params.relatedEntityId || '',
      priority: params.priority || 'NORMAL',
      isRead: false,
      createdAt: Date.now(),
    })
  ).catch(() => {});
}

