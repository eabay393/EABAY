import {
  DEMO_RESTAURANTS,
  DEMO_MENU_ITEMS,
  DEMO_SHOPS,
  DEMO_PRODUCTS,
} from '../src/data';
import { SUPPORTED_COUNTRIES, getCountryByCode } from '../src/data/countries';
import type { MenuItem, Product, Restaurant, Shop } from '../src/types';
import {
  fetchFirestoreCollectionStrict,
  fetchFirestoreDocumentStrict,
} from './firestoreServer';
import type { PersistedOrderRecord, PersistentPaymentStore } from './paymentStore';

export class TrustedPricingUnavailableError extends Error {
  public readonly httpStatus = 503;
  public readonly errorCode = 'TRUSTED_PRICING_UNAVAILABLE';

  constructor(message: string) {
    super(message);
    this.name = 'TrustedPricingUnavailableError';
  }
}

export class DemoCatalogForbiddenError extends Error {
  public readonly httpStatus = 403;
  public readonly errorCode = 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION';

  constructor(message: string) {
    super(message);
    this.name = 'DemoCatalogForbiddenError';
  }
}

function isTruthyFlag(val: unknown): boolean {
  if (val === true || val === 1) return true;
  if (typeof val === 'string') {
    return ['true', '1', 'yes', 'on'].includes(val.trim().toLowerCase());
  }
  return false;
}

export function detectProductionDemoFallbackAttempt(options?: {
  allowDemoFallback?: boolean;
  payload?: Record<string, any>;
}): string | null {
  if (process.env.NODE_ENV !== 'production') {
    return null;
  }
  if (options?.allowDemoFallback === true) {
    return 'Demo catalog pricing override (allowDemoFallback=true) is forbidden in production.';
  }
  if (isTruthyFlag(process.env.ALLOW_DEMO_CATALOG_FALLBACK)) {
    return 'ALLOW_DEMO_CATALOG_FALLBACK cannot be enabled in production.';
  }
  const payload = options?.payload;
  if (payload && typeof payload === 'object') {
    if (
      isTruthyFlag(payload.allowDemoFallback) ||
      isTruthyFlag(payload.allowDemoCatalogFallback) ||
      isTruthyFlag(payload.useDemoCatalog) ||
      isTruthyFlag(payload.demoCatalog) ||
      isTruthyFlag(payload.useDemoPricing) ||
      isTruthyFlag(payload.useSampleCatalog)
    ) {
      return 'Enabling demo or sample catalog pricing on checkout is forbidden in production.';
    }
    if (
      typeof payload.pricingSource === 'string' &&
      /(?:^|[^a-z])(demo|sample)(?:[^a-z]|$)/i.test(payload.pricingSource)
    ) {
      return 'Demo or sample pricingSource is forbidden in production.';
    }
  }
  return null;
}

export function assertNoProductionDemoFallbackAttempt(options?: {
  allowDemoFallback?: boolean;
  payload?: Record<string, any>;
}): void {
  const reason = detectProductionDemoFallbackAttempt(options);
  if (reason) {
    throw new DemoCatalogForbiddenError(reason);
  }
}

export function isDemoFallbackAllowed(options?: { allowDemoFallback?: boolean }): boolean {
  if (process.env.NODE_ENV === 'production') {
    return false;
  }
  if (typeof options?.allowDemoFallback === 'boolean') {
    return options.allowDemoFallback;
  }
  const explicit = (process.env.ALLOW_DEMO_CATALOG_FALLBACK || '').trim().toLowerCase();
  if (explicit === 'false' || explicit === '0') return false;
  if (explicit === 'true' || explicit === '1') return true;
  return true;
}

export interface TrustedCatalogLookup {
  getRestaurant(id: string): Promise<Restaurant | null>;
  getShop(id: string): Promise<Shop | null>;
  getMenuItem(id: string): Promise<MenuItem | null>;
  getProduct(id: string): Promise<Product | null>;
  getOrderDoc(collection: 'orders' | 'card_orders', orderId: string): Promise<Record<string, any> | null>;
  getCouponDoc(code: string): Promise<ServerCouponRule | null>;
  getActivePromotions?(): Promise<ServerPromotionRule[]>;
}

export interface ServerPromotionRule {
  id: string;
  businessType: 'RESTAURANT' | 'SHOP' | 'GROCERY' | 'PLATFORM';
  businessId?: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_DELIVERY';
  discountValue: number;
  minimumOrder: number;
  maximumDiscount?: number;
  isActive: boolean;
  canStackWithCoupons?: boolean;
  countryCodes?: string[];
}

export interface ServerCouponRule {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_DELIVERY';
  discountValue: number;
  minimumOrder: number;
  maximumDiscount?: number;
  eligibleBusinessType?: 'ALL' | 'RESTAURANT' | 'SHOP' | 'GROCERY';
  eligibleBusinessId?: string;
  active: boolean;
  canStack?: boolean;
}

const TRUSTED_SERVER_PROMOTIONS: ServerPromotionRule[] = [
  {
    id: 'promo-001',
    businessType: 'RESTAURANT',
    businessId: 'rest-001',
    discountType: 'PERCENTAGE',
    discountValue: 20,
    minimumOrder: 15.0,
    maximumDiscount: 10.0,
    isActive: true,
    canStackWithCoupons: false,
    countryCodes: ['ET', 'ZA', 'GB', 'US'],
  },
  {
    id: 'promo-002',
    businessType: 'PLATFORM',
    discountType: 'FREE_DELIVERY',
    discountValue: 0,
    minimumOrder: 10.0,
    isActive: true,
    canStackWithCoupons: true,
    countryCodes: ['ET', 'ZA', 'GB', 'US', 'KE', 'NG'],
  },
  {
    id: 'promo-003',
    businessType: 'SHOP',
    businessId: 'shop-001',
    discountType: 'FIXED',
    discountValue: 10.0,
    minimumOrder: 30.0,
    isActive: true,
    canStackWithCoupons: false,
  },
  {
    id: 'promo-004',
    businessType: 'GROCERY',
    businessId: 'shop-003',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    minimumOrder: 12.0,
    maximumDiscount: 8.0,
    isActive: true,
    canStackWithCoupons: false,
  },
];

const TRUSTED_SERVER_COUPONS: ServerCouponRule[] = [
  { id: 'coup-001', code: 'EABAY10', discountType: 'PERCENTAGE', discountValue: 10, minimumOrder: 10.0, maximumDiscount: 15.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-002', code: 'WELCOME20', discountType: 'PERCENTAGE', discountValue: 20, minimumOrder: 15.0, maximumDiscount: 20.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-003', code: 'FREESHIP', discountType: 'FREE_DELIVERY', discountValue: 0, minimumOrder: 12.0, eligibleBusinessType: 'ALL', active: true, canStack: true },
  { id: 'coup-004', code: 'ADDIS15', discountType: 'PERCENTAGE', discountValue: 15, minimumOrder: 15.0, maximumDiscount: 12.0, eligibleBusinessType: 'RESTAURANT', eligibleBusinessId: 'rest-001', active: true, canStack: false },
  { id: 'coup-005', code: 'EABAY5', discountType: 'PERCENTAGE', discountValue: 5, minimumOrder: 5.0, maximumDiscount: 10.0, eligibleBusinessType: 'ALL', active: true, canStack: true },
  { id: 'coup-006', code: 'EABAY15', discountType: 'PERCENTAGE', discountValue: 15, minimumOrder: 10.0, maximumDiscount: 20.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-007', code: 'EABAY25', discountType: 'PERCENTAGE', discountValue: 25, minimumOrder: 15.0, maximumDiscount: 35.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-008', code: 'EABAY30', discountType: 'PERCENTAGE', discountValue: 30, minimumOrder: 20.0, maximumDiscount: 40.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-009', code: 'EABAY50', discountType: 'PERCENTAGE', discountValue: 50, minimumOrder: 25.0, maximumDiscount: 50.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-010', code: 'AFRICA15', discountType: 'PERCENTAGE', discountValue: 15, minimumOrder: 10.0, maximumDiscount: 25.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-011', code: 'HABESHA20', discountType: 'PERCENTAGE', discountValue: 20, minimumOrder: 12.0, maximumDiscount: 25.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
  { id: 'coup-012', code: 'FLAT10', discountType: 'FIXED', discountValue: 10.0, minimumOrder: 20.0, eligibleBusinessType: 'ALL', active: true, canStack: false },
];

export function createDefaultCatalogLookup(
  bearerToken?: string,
  options: { allowDemoFallback?: boolean; fetchImpl?: typeof fetch } = {}
): TrustedCatalogLookup {
  assertNoProductionDemoFallbackAttempt({ allowDemoFallback: options.allowDemoFallback });
  const allowDemo = isDemoFallbackAllowed(options);
  const readDoc = (col: string, id: string) =>
    fetchFirestoreDocumentStrict(col, id, { bearerToken, fetchImpl: options.fetchImpl });

  return {
    async getRestaurant(id: string) {
      const res = await readDoc('restaurants', id);
      if (!res.ok) {
        if (!allowDemo) {
          const errRes = res as { error: string };
          throw new TrustedPricingUnavailableError(
            `Trusted restaurant pricing could not be loaded (${errRes.error}). Checkout halted until database pricing is available.`
          );
        }
        return DEMO_RESTAURANTS.find((r) => r.id === id) || null;
      }
      if (res.exists && res.data) return res.data as unknown as Restaurant;
      return allowDemo ? DEMO_RESTAURANTS.find((r) => r.id === id) || null : null;
    },
    async getShop(id: string) {
      const res = await readDoc('shops', id);
      if (!res.ok) {
        if (!allowDemo) {
          const errRes = res as { error: string };
          throw new TrustedPricingUnavailableError(
            `Trusted shop pricing could not be loaded (${errRes.error}). Checkout halted until database pricing is available.`
          );
        }
        return DEMO_SHOPS.find((s) => s.id === id) || null;
      }
      if (res.exists && res.data) return res.data as unknown as Shop;
      return allowDemo ? DEMO_SHOPS.find((s) => s.id === id) || null : null;
    },
    async getMenuItem(id: string) {
      const res = await readDoc('menuItems', id);
      if (!res.ok) {
        if (!allowDemo) {
          const errRes = res as { error: string };
          throw new TrustedPricingUnavailableError(
            `Trusted menu item pricing could not be loaded (${errRes.error}). Checkout halted until database pricing is available.`
          );
        }
        return DEMO_MENU_ITEMS.find((m) => m.id === id) || null;
      }
      if (res.exists && res.data) return res.data as unknown as MenuItem;
      return allowDemo ? DEMO_MENU_ITEMS.find((m) => m.id === id) || null : null;
    },
    async getProduct(id: string) {
      const res = await readDoc('products', id);
      if (!res.ok) {
        if (!allowDemo) {
          const errRes = res as { error: string };
          throw new TrustedPricingUnavailableError(
            `Trusted product pricing could not be loaded (${errRes.error}). Checkout halted until database pricing is available.`
          );
        }
        return DEMO_PRODUCTS.find((p) => p.id === id) || null;
      }
      if (res.exists && res.data) return res.data as unknown as Product;
      return allowDemo ? DEMO_PRODUCTS.find((p) => p.id === id) || null : null;
    },
    async getOrderDoc(collection: 'orders' | 'card_orders', orderId: string) {
      const res = await readDoc(collection, orderId);
      if (!res.ok) {
        if (!allowDemo) {
          const errRes = res as { error: string };
          throw new TrustedPricingUnavailableError(
            `Trusted order record could not be loaded (${errRes.error}). Checkout halted until database access is available.`
          );
        }
        return null;
      }
      return res.exists ? res.data : null;
    },
    async getCouponDoc(code: string) {
      const clean = code.trim().toUpperCase();
      if (!clean) return null;
      const res = await readDoc('coupons', clean);
      if (!res.ok) {
        if (!allowDemo) {
          const errRes = res as { error: string };
          throw new TrustedPricingUnavailableError(
            `Trusted coupon pricing could not be verified (${errRes.error}). Checkout halted until database pricing is available.`
          );
        }
        return TRUSTED_SERVER_COUPONS.find((c) => c.code === clean && c.active) || null;
      }
      if (res.exists && res.data && typeof res.data.discountValue === 'number') {
        const fromDb = res.data;
        return {
          id: String(fromDb.id || clean),
          code: String(fromDb.code || clean).toUpperCase(),
          discountType: (fromDb.discountType || 'PERCENTAGE') as ServerCouponRule['discountType'],
          discountValue: Number(fromDb.discountValue),
          minimumOrder: Number(fromDb.minimumOrder || 0),
          maximumDiscount: fromDb.maximumDiscount !== undefined ? Number(fromDb.maximumDiscount) : undefined,
          eligibleBusinessType: fromDb.eligibleBusinessType || 'ALL',
          eligibleBusinessId: fromDb.eligibleBusinessId,
          active: fromDb.active !== false,
          canStack: Boolean(fromDb.canStack),
        };
      }
      return allowDemo ? TRUSTED_SERVER_COUPONS.find((c) => c.code === clean && c.active) || null : null;
    },
    async getActivePromotions() {
      const res = await fetchFirestoreCollectionStrict('promotions', {
        bearerToken,
        fetchImpl: options.fetchImpl,
        pageSize: 100,
      });
      if (!res.ok) {
        if (!allowDemo) {
          const errRes = res as { error: string };
          throw new TrustedPricingUnavailableError(
            `Trusted promotions could not be loaded (${errRes.error}). Checkout halted until database pricing is available.`
          );
        }
        return TRUSTED_SERVER_PROMOTIONS;
      }
      const mapped: ServerPromotionRule[] = (res as { ok: true; docs: Array<Record<string, any>> }).docs
        .filter((d) => d && typeof d.discountType === 'string' && d.isActive !== false)
        .map((d) => ({
          id: String(d.id || ''),
          businessType: (d.businessType || 'PLATFORM') as ServerPromotionRule['businessType'],
          businessId: d.businessId ? String(d.businessId) : undefined,
          discountType: d.discountType as ServerPromotionRule['discountType'],
          discountValue: Number(d.discountValue || 0),
          minimumOrder: Number(d.minimumOrder || 0),
          maximumDiscount: d.maximumDiscount !== undefined ? Number(d.maximumDiscount) : undefined,
          isActive: d.isActive !== false,
          canStackWithCoupons: Boolean(d.canStackWithCoupons),
          countryCodes: Array.isArray(d.countryCodes) ? d.countryCodes.map(String) : undefined,
        }));
      if (mapped.length === 0 && allowDemo) {
        return TRUSTED_SERVER_PROMOTIONS;
      }
      return mapped;
    },
  };
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function resolveTrustedUnitPrice(item: MenuItem | Product): number {
  const rawPrice = Number(item.price);
  const rawSale = item.salePrice !== undefined ? Number(item.salePrice) : NaN;
  if (Number.isFinite(rawSale) && rawSale > 0 && rawSale < rawPrice) {
    return rawSale;
  }
  return rawPrice;
}

export function computeTrustedItemExtras(
  rawItem: Record<string, any>,
  catalogItem: MenuItem | Product,
  isProduct: boolean
): number {
  let extras = 0;

  // Resolve option prices strictly from catalog item's optionGroups / options
  const selectedOptionsMap: Record<string, string> = {};
  if (Array.isArray(rawItem.options)) {
    for (const opt of rawItem.options) {
      if (opt?.groupName && opt?.optionName) {
        selectedOptionsMap[String(opt.groupName)] = String(opt.optionName);
      }
    }
  }
  if (rawItem.selectedOptions && typeof rawItem.selectedOptions === 'object') {
    for (const [k, v] of Object.entries(rawItem.selectedOptions)) {
      if (typeof v === 'string' && v) {
        selectedOptionsMap[k] = v;
      }
    }
  }

  if (isProduct) {
    const product = catalogItem as Product;
    for (const group of product.options || []) {
      const chosen = selectedOptionsMap[group.name];
      if (chosen) {
        const matchedVal = group.values?.find((v) => v.name === chosen);
        if (matchedVal && typeof matchedVal.priceDelta === 'number' && matchedVal.priceDelta >= 0) {
          extras += matchedVal.priceDelta;
        }
      }
    }
  } else {
    const menuItem = catalogItem as MenuItem;
    for (const group of menuItem.optionGroups || []) {
      const chosen = selectedOptionsMap[group.name];
      if (chosen) {
        const matchedOpt = group.options?.find((o) => o.name === chosen);
        if (matchedOpt && typeof matchedOpt.price === 'number' && matchedOpt.price >= 0) {
          extras += matchedOpt.price;
        }
      }
    }
  }

  // Resolve addon prices strictly from catalog item's addons
  if (Array.isArray(rawItem.selectedAddons) && Array.isArray(catalogItem.addons)) {
    for (const chosenAddon of rawItem.selectedAddons) {
      const matchedAddon = catalogItem.addons.find(
        (a) => (chosenAddon?.id && a.id === chosenAddon.id) || (chosenAddon?.name && a.name === chosenAddon.name)
      );
      if (matchedAddon && typeof matchedAddon.price === 'number' && matchedAddon.price >= 0) {
        extras += matchedAddon.price;
      }
    }
  }

  return roundMoney(extras);
}

export function resolveAuthoritativeCurrency(
  merchant: Restaurant | Shop,
  deliveryAddress?: Record<string, any>
): string {
  const merchantCurrency = merchant.paymentSettings?.currency?.trim().toUpperCase();
  if (merchantCurrency && /^[A-Z]{3}$/.test(merchantCurrency)) {
    return merchantCurrency;
  }
  const countryCode = (
    merchant.countryCode ||
    ('location' in merchant ? (merchant as any).location?.countryCode : undefined) ||
    deliveryAddress?.countryCode ||
    'ZA'
  )
    .trim()
    .toUpperCase();
  const country = getCountryByCode(countryCode) || SUPPORTED_COUNTRIES[0];
  return country?.currencyCode || 'ZAR';
}

export function calculateServerDeliveryFee(params: {
  orderType?: string;
  merchant: Restaurant | Shop;
  deliveryAddress?: Record<string, any> | null;
  subtotal: number;
}): number {
  const orderType = String(params.orderType || 'DELIVERY').toUpperCase();
  if (orderType === 'PICKUP' || orderType === 'TAKEAWAY' || orderType === 'EAT_IN') {
    return 0;
  }

  const countryCode = (
    params.deliveryAddress?.countryCode ||
    params.merchant.countryCode ||
    ('location' in params.merchant ? (params.merchant as any).location?.countryCode : undefined) ||
    'ZA'
  )
    .trim()
    .toUpperCase();
  const country = getCountryByCode(countryCode);
  const settings = country?.deliverySettings;

  if (settings?.freeDeliveryThreshold && params.subtotal >= settings.freeDeliveryThreshold) {
    return 0;
  }

  if (typeof params.merchant.deliveryFee === 'number' && params.merchant.deliveryFee >= 0) {
    return roundMoney(params.merchant.deliveryFee);
  }

  if (!settings) {
    return 2.5;
  }

  let fee = settings.baseDeliveryFee;
  const bLoc = (params.merchant as any).location;
  const cLoc = params.deliveryAddress;
  const bLat = bLoc?.latitude ?? bLoc?.coordinates?.lat;
  const bLng = bLoc?.longitude ?? bLoc?.coordinates?.lng;
  const cLat = cLoc?.latitude ?? cLoc?.coordinates?.lat;
  const cLng = cLoc?.longitude ?? cLoc?.coordinates?.lng;

  if (typeof bLat === 'number' && typeof bLng === 'number' && typeof cLat === 'number' && typeof cLng === 'number') {
    const dist = haversineKm(bLat, bLng, cLat, cLng);
    fee += dist * settings.perKmRate;
  }

  if (fee < settings.minDeliveryFee) {
    fee = settings.minDeliveryFee;
  }

  return roundMoney(fee);
}

export async function calculateServerDiscounts(params: {
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  businessType: 'RESTAURANT' | 'SHOP' | 'GROCERY';
  businessId: string;
  countryCode: string;
  couponCode?: string;
  catalog: TrustedCatalogLookup;
  allowDemoFallback?: boolean;
}): Promise<{
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  discount: number;
  totalAmount: number;
  appliedCouponCode?: string;
  appliedPromotionId?: string;
}> {
  const subtotal = roundMoney(Math.max(0, params.subtotal));
  let deliveryFee = roundMoney(Math.max(0, params.deliveryFee));
  const platformFee = roundMoney(Math.max(0, params.platformFee));

  assertNoProductionDemoFallbackAttempt({ allowDemoFallback: params.allowDemoFallback });

  const promotionPool = params.catalog.getActivePromotions
    ? await params.catalog.getActivePromotions()
    : isDemoFallbackAllowed({ allowDemoFallback: params.allowDemoFallback })
    ? TRUSTED_SERVER_PROMOTIONS
    : [];

  // Best trusted active promotion
  const matchingPromos = promotionPool.filter((p) => {
    if (!p.isActive) return false;
    if (p.businessId && p.businessId !== params.businessId) return false;
    if (!p.businessId && p.businessType !== 'PLATFORM' && p.businessType !== params.businessType) return false;
    if (subtotal < p.minimumOrder) return false;
    if (p.countryCodes && p.countryCodes.length > 0 && !p.countryCodes.includes(params.countryCode)) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    const valA = a.discountType === 'PERCENTAGE' ? (subtotal * a.discountValue) / 100 : a.discountValue;
    const valB = b.discountType === 'PERCENTAGE' ? (subtotal * b.discountValue) / 100 : b.discountValue;
    return valB - valA;
  });

  const bestPromo = matchingPromos[0];
  let promotionDiscount = 0;
  let freeDelivery = false;

  if (bestPromo) {
    if (bestPromo.discountType === 'PERCENTAGE') {
      promotionDiscount = (subtotal * bestPromo.discountValue) / 100;
      if (bestPromo.maximumDiscount && promotionDiscount > bestPromo.maximumDiscount) {
        promotionDiscount = bestPromo.maximumDiscount;
      }
    } else if (bestPromo.discountType === 'FIXED') {
      promotionDiscount = Math.min(bestPromo.discountValue, subtotal);
    } else if (bestPromo.discountType === 'FREE_DELIVERY') {
      deliveryFee = 0;
      freeDelivery = true;
    }
  }

  let couponDiscount = 0;
  let appliedCouponCode: string | undefined;

  if (params.couponCode && params.couponCode.trim()) {
    const coupon = await params.catalog.getCouponDoc(params.couponCode);
    if (
      coupon &&
      coupon.active &&
      subtotal >= coupon.minimumOrder &&
      (!coupon.eligibleBusinessType ||
        coupon.eligibleBusinessType === 'ALL' ||
        coupon.eligibleBusinessType === params.businessType) &&
      (!coupon.eligibleBusinessId ||
        coupon.eligibleBusinessId === 'ALL' ||
        coupon.eligibleBusinessId === params.businessId)
    ) {
      let potentialDiscount = 0;
      if (coupon.discountType === 'PERCENTAGE') {
        potentialDiscount = (subtotal * coupon.discountValue) / 100;
        if (coupon.maximumDiscount && potentialDiscount > coupon.maximumDiscount) {
          potentialDiscount = coupon.maximumDiscount;
        }
      } else if (coupon.discountType === 'FIXED') {
        potentialDiscount = Math.min(coupon.discountValue, subtotal);
      } else if (coupon.discountType === 'FREE_DELIVERY') {
        potentialDiscount = 0;
      }

      const canStack = Boolean(bestPromo?.canStackWithCoupons || coupon.canStack);
      if (promotionDiscount > 0 && !canStack) {
        if (potentialDiscount > promotionDiscount) {
          promotionDiscount = 0;
          couponDiscount = potentialDiscount;
          appliedCouponCode = coupon.code;
        }
      } else {
        couponDiscount = potentialDiscount;
        appliedCouponCode = coupon.code;
        if (coupon.discountType === 'FREE_DELIVERY') {
          deliveryFee = 0;
          freeDelivery = true;
        }
      }
    }
  }

  promotionDiscount = roundMoney(promotionDiscount);
  couponDiscount = roundMoney(couponDiscount);
  const totalDiscount = roundMoney(Math.min(subtotal, promotionDiscount + couponDiscount));
  const totalAmount = roundMoney(Math.max(0, subtotal - totalDiscount + deliveryFee + platformFee));

  return {
    subtotal,
    deliveryFee,
    platformFee,
    discount: totalDiscount,
    totalAmount,
    appliedCouponCode,
    appliedPromotionId:
      promotionDiscount > 0 || (bestPromo?.discountType === 'FREE_DELIVERY' && freeDelivery)
        ? bestPromo?.id
        : undefined,
  };
}

const CARD_PRINT_PRICE_USD: Record<number, number> = {
  25: 28,
  50: 48,
  100: 79,
  250: 155,
  500: 275,
};
const USD_TO_ZAR_RATE = 18.25;
const USD_TO_ETB_RATE = 128.5;

export function calculateServerCardOrderTotals(rawOrder: Record<string, any>): {
  ok: true;
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  discount: number;
  totalAmount: number;
  currency: 'USD' | 'ZAR' | 'ETB';
} | {
  ok: false;
  errorCode: string;
  error: string;
} {
  const cardType = rawOrder.cardType === 'DIGITAL_FREE' ? 'DIGITAL_FREE' : rawOrder.cardType === 'PHYSICAL_PRINT' ? 'PHYSICAL_PRINT' : null;
  if (!cardType) {
    return { ok: false, errorCode: 'INVALID_CARD_ORDER', error: 'Invalid cardType on stored card order.' };
  }

  const rawCurrency = String(rawOrder.currency || 'ZAR').trim().toUpperCase();
  const currency: 'USD' | 'ZAR' | 'ETB' =
    rawCurrency === 'USD' ? 'USD' : rawCurrency === 'ETB' ? 'ETB' : 'ZAR';
  const needLogo = Boolean(rawOrder.needLogoAssistance);

  let baseUSD = 0;
  let finishUSD = 0;
  let logoUSD = 0;
  let shippingUSD = 0;

  if (cardType === 'DIGITAL_FREE') {
    logoUSD = needLogo ? 9 : 0;
  } else {
    const qty = Number(rawOrder.printQuantity);
    if (!Number.isInteger(qty) || !(qty in CARD_PRINT_PRICE_USD)) {
      return {
        ok: false,
        errorCode: 'INVALID_CARD_QUANTITY',
        error: 'Physical print orders must use a supported print quantity (25, 50, 100, 250, or 500).',
      };
    }
    baseUSD = CARD_PRINT_PRICE_USD[qty];
    if (rawOrder.paperFinish === 'GOLD_FOIL') finishUSD = 12;
    else if (rawOrder.paperFinish === 'SILK_MATTE') finishUSD = 6;
    logoUSD = needLogo ? 15 : 0;
    shippingUSD = baseUSD > 100 ? 0 : 6;
  }

  if (currency === 'USD') {
    const subtotal = roundMoney(baseUSD + finishUSD + logoUSD);
    const totalAmount = roundMoney(subtotal + shippingUSD);
    return {
      ok: true,
      subtotal,
      deliveryFee: shippingUSD,
      platformFee: 0,
      discount: 0,
      totalAmount,
      currency,
    };
  }

  const fxRate = currency === 'ETB' ? USD_TO_ETB_RATE : USD_TO_ZAR_RATE;
  const baseLocal = Math.round(baseUSD * fxRate);
  const finishLocal = Math.round(finishUSD * fxRate);
  const logoLocal = Math.round(logoUSD * fxRate);
  const shippingLocal = shippingUSD > 0 ? Math.round(shippingUSD * fxRate) : 0;
  const subtotalLocal = baseLocal + finishLocal + logoLocal;
  const totalLocal = subtotalLocal + shippingLocal;

  return {
    ok: true,
    subtotal: subtotalLocal,
    deliveryFee: shippingLocal,
    platformFee: 0,
    discount: 0,
    totalAmount: totalLocal,
    currency,
  };
}

export type ServerOrderResolutionResult =
  | {
      ok: true;
      order: PersistedOrderRecord;
      customerEmail?: string;
      customerName?: string;
      customerPhone?: string;
    }
  | {
      ok: false;
      httpStatus: number;
      errorCode: string;
      error: string;
    };

/**
 * Loads an existing order from trusted storage (Firestore / SQLite),
 * verifies caller ownership & payable status, and recomputes the authoritative
 * payable total strictly from database/catalog pricing rules.
 * Never trusts browser-supplied amount, discount, deliveryFee, currency, customerId, or businessId.
 */
export async function buildAndPriceMarketplaceOrder(params: {
  orderId: string;
  customerId: string;
  rawOrder: Record<string, any>;
  orderStatus: string;
  paymentStatus: string;
  couponCodeOverride?: string;
  catalog: TrustedCatalogLookup;
  allowDemoFallback?: boolean;
}): Promise<ServerOrderResolutionResult> {
  const { rawOrder, catalog } = params;
  assertNoProductionDemoFallbackAttempt({
    allowDemoFallback: params.allowDemoFallback,
    payload: rawOrder,
  });
  const now = Date.now();
  const items = Array.isArray(rawOrder.items) ? rawOrder.items : [];
  if (items.length === 0) {
    return {
      ok: false,
      httpStatus: 400,
      errorCode: 'EMPTY_ORDER_ITEMS',
      error: 'Order contains no purchasable items.',
    };
  }

  const shopId =
    typeof rawOrder.shopId === 'string' && rawOrder.shopId.trim() ? rawOrder.shopId.trim() : undefined;
  const restaurantId =
    typeof rawOrder.restaurantId === 'string' && rawOrder.restaurantId.trim()
      ? rawOrder.restaurantId.trim()
      : undefined;

  if (!shopId && !restaurantId) {
    return {
      ok: false,
      httpStatus: 400,
      errorCode: 'MISSING_ORDER_MERCHANT',
      error: 'Stored order is missing a verified merchant identifier.',
    };
  }

  const merchant: Restaurant | Shop | null = shopId
    ? await catalog.getShop(shopId)
    : await catalog.getRestaurant(restaurantId!);

  if (!merchant) {
    return {
      ok: false,
      httpStatus: 404,
      errorCode: 'MERCHANT_NOT_FOUND',
      error: `Merchant '${shopId || restaurantId}' could not be found in trusted database records.`,
    };
  }

  const businessId = merchant.id;
  let computedSubtotal = 0;

  for (const rawItem of items) {
    const qty = Number(rawItem?.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 200) {
      return {
        ok: false,
        httpStatus: 400,
        errorCode: 'INVALID_ITEM_QUANTITY',
        error: 'Each order item must have a whole quantity between 1 and 200.',
      };
    }

    const isProduct = Boolean(shopId || rawItem?.itemType === 'PRODUCT' || rawItem?.product?.id);
    const catalogItemId = String(
      rawItem?.menuItem?.id || rawItem?.product?.id || rawItem?.itemId || rawItem?.id || ''
    ).trim();

    if (!catalogItemId) {
      return {
        ok: false,
        httpStatus: 400,
        errorCode: 'INVALID_ORDER_ITEM',
        error: 'Order item is missing a valid catalog item identifier.',
      };
    }

    const catalogItem = isProduct
      ? await catalog.getProduct(catalogItemId)
      : await catalog.getMenuItem(catalogItemId);

    if (!catalogItem) {
      return {
        ok: false,
        httpStatus: 400,
        errorCode: 'UNKNOWN_CATALOG_ITEM',
        error: `Catalog item '${catalogItemId}' does not exist in trusted database pricing records.`,
      };
    }

    // Prevent mixing/swapping items across merchants
    const itemMerchantId = isProduct
      ? (catalogItem as Product).shopId
      : (catalogItem as MenuItem).restaurantId;
    if (itemMerchantId && itemMerchantId !== businessId) {
      return {
        ok: false,
        httpStatus: 400,
        errorCode: 'ITEM_MERCHANT_MISMATCH',
        error: `Item '${catalogItemId}' does not belong to merchant '${businessId}'.`,
      };
    }

    const basePrice = resolveTrustedUnitPrice(catalogItem);
    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      return {
        ok: false,
        httpStatus: 400,
        errorCode: 'INVALID_CATALOG_PRICE',
        error: `Item '${catalogItemId}' has an invalid catalog price.`,
      };
    }

    const extras = computeTrustedItemExtras(rawItem, catalogItem, isProduct);
    computedSubtotal += (basePrice + extras) * qty;
  }

  computedSubtotal = roundMoney(computedSubtotal);

  const authoritativeCurrency = resolveAuthoritativeCurrency(merchant, rawOrder.deliveryAddress);
  const deliveryFee = calculateServerDeliveryFee({
    orderType: rawOrder.orderType,
    merchant,
    deliveryAddress: rawOrder.deliveryAddress,
    subtotal: computedSubtotal,
  });

  const isGrocery = Boolean(
    rawOrder.orderCategory === 'GROCERY' ||
      (shopId && ((merchant as Shop).isGroceryStore || (merchant as Shop).storeType === 'GROCERY'))
  );
  const businessType: 'RESTAURANT' | 'SHOP' | 'GROCERY' = isGrocery
    ? 'GROCERY'
    : shopId
    ? 'SHOP'
    : 'RESTAURANT';

  const countryCode = (
    merchant.countryCode ||
    ('location' in merchant ? (merchant as any).location?.countryCode : undefined) ||
    rawOrder.deliveryAddress?.countryCode ||
    'ZA'
  )
    .trim()
    .toUpperCase();

  const couponCode =
    typeof params.couponCodeOverride === 'string' && params.couponCodeOverride.trim()
      ? params.couponCodeOverride.trim()
      : typeof rawOrder.couponCode === 'string'
      ? rawOrder.couponCode.trim()
      : undefined;

  const priced = await calculateServerDiscounts({
    subtotal: computedSubtotal,
    deliveryFee,
    platformFee: 1.5,
    businessType,
    businessId,
    countryCode,
    couponCode,
    catalog,
    allowDemoFallback: params.allowDemoFallback,
  });

  if (priced.totalAmount <= 0) {
    return {
      ok: false,
      httpStatus: 400,
      errorCode: 'ZERO_PAYABLE_TOTAL',
      error: 'Calculated order payable total must be greater than zero.',
    };
  }

  const persisted: PersistedOrderRecord = {
    orderId: params.orderId,
    orderCollection: 'orders',
    customerId: params.customerId,
    businessId,
    businessType,
    items,
    subtotal: priced.subtotal,
    deliveryFee: priced.deliveryFee,
    platformFee: priced.platformFee,
    discount: priced.discount,
    totalAmount: priced.totalAmount,
    currency: authoritativeCurrency,
    orderStatus: params.orderStatus,
    paymentStatus: params.paymentStatus,
    pricingSource: 'SERVER_CATALOG_RECOMPUTED',
    rawOrder: {
      ...rawOrder,
      id: params.orderId,
      customerId: params.customerId,
      restaurantId,
      shopId,
      orderType: rawOrder.orderType || 'DELIVERY',
      orderCategory: rawOrder.orderCategory || (isGrocery ? 'GROCERY' : shopId ? 'SHOP' : 'FOOD'),
      subtotal: priced.subtotal,
      deliveryFee: priced.deliveryFee,
      platformFee: priced.platformFee,
      discount: priced.discount,
      totalAmount: priced.totalAmount,
      currency: authoritativeCurrency,
      couponCode: priced.appliedCouponCode,
      appliedCouponCode: priced.appliedCouponCode,
      appliedPromotionId: priced.appliedPromotionId,
      status: params.orderStatus,
      paymentStatus: params.paymentStatus,
    },
    createdAt: Number(rawOrder.createdAt) || now,
    updatedAt: now,
  };

  return {
    ok: true,
    order: persisted,
    customerEmail: rawOrder.customerEmail,
    customerName: rawOrder.customerName,
    customerPhone: rawOrder.customerPhone,
  };
}

/**
 * Loads an existing order from trusted storage (Firestore / SQLite),
 * verifies caller ownership & payable status, and recomputes the authoritative
 * payable total strictly from database/catalog pricing rules.
 * Never trusts browser-supplied amount, discount, deliveryFee, currency, customerId, or businessId.
 */
export async function resolveAndPriceStoredOrder(params: {
  orderId: string;
  requesterUid: string;
  orderCollectionHint?: 'orders' | 'card_orders';
  couponCodeOverride?: string;
  bearerToken?: string;
  store: PersistentPaymentStore;
  catalog?: TrustedCatalogLookup;
  allowDemoFallback?: boolean;
}): Promise<ServerOrderResolutionResult> {
  const orderId = String(params.orderId || '').trim();
  if (!orderId) {
    return {
      ok: false,
      httpStatus: 400,
      errorCode: 'INVALID_ORDER_ID',
      error: 'A valid orderId is required.',
    };
  }

  try {
    assertNoProductionDemoFallbackAttempt({ allowDemoFallback: params.allowDemoFallback });

    if (await params.store.isOrderFulfilled(orderId)) {
      return {
        ok: false,
        httpStatus: 409,
        errorCode: 'ORDER_ALREADY_FULFILLED',
        error: `Order '${orderId}' has already been paid and fulfilled.`,
      };
    }

    const allowDemo = isDemoFallbackAllowed({ allowDemoFallback: params.allowDemoFallback });
    const catalog =
      params.catalog || createDefaultCatalogLookup(params.bearerToken, { allowDemoFallback: allowDemo });

    // Load stored order from Firestore first (authoritative DB), then persistent store cache
    let storedDoc: Record<string, any> | null = null;
    let collection: 'orders' | 'card_orders' =
      params.orderCollectionHint === 'card_orders' ? 'card_orders' : 'orders';

    const localOrder = await params.store.getOrder(orderId);
    if (localOrder) {
      collection = localOrder.orderCollection;
    }

    try {
      const remotePrimary = await catalog.getOrderDoc(collection, orderId);
      if (remotePrimary) {
        storedDoc = remotePrimary;
      } else if (!params.orderCollectionHint) {
        const altCollection = collection === 'orders' ? 'card_orders' : 'orders';
        const remoteAlt = await catalog.getOrderDoc(altCollection, orderId);
        if (remoteAlt) {
          storedDoc = remoteAlt;
          collection = altCollection;
        }
      }
    } catch (err) {
      if (!localOrder) {
        throw err;
      }
    }

    if (!storedDoc && localOrder) {
      storedDoc = localOrder.rawOrder;
    }

    if (!storedDoc) {
      return {
        ok: false,
        httpStatus: 404,
        errorCode: 'ORDER_NOT_FOUND',
        error: `Order '${orderId}' was not found in the database. Create/save the order before initiating payment.`,
      };
    }

    assertNoProductionDemoFallbackAttempt({
      allowDemoFallback: params.allowDemoFallback,
      payload: storedDoc,
    });

    const ownerUid = String(
      collection === 'card_orders'
        ? storedDoc.userId || storedDoc.customerId || ''
        : storedDoc.customerId || ''
    ).trim();

    if (!ownerUid || ownerUid !== params.requesterUid) {
      return {
        ok: false,
        httpStatus: 403,
        errorCode: 'FORBIDDEN_ORDER_ACCESS',
        error: 'Permission denied: Authenticated user does not own this order.',
      };
    }

    const currentOrderStatus = String(storedDoc.status || 'NEW').toUpperCase();
    const currentPaymentStatus = String(storedDoc.paymentStatus || 'PENDING').toUpperCase();

    if (currentOrderStatus === 'CANCELLED') {
      return {
        ok: false,
        httpStatus: 409,
        errorCode: 'ORDER_CANCELLED',
        error: 'Cancelled orders cannot be paid.',
      };
    }

    if (['PAID', 'VERIFIED', 'PAYMENT_VERIFIED', 'REFUNDED', 'FREE_PROMO'].includes(currentPaymentStatus)) {
      return {
        ok: false,
        httpStatus: 409,
        errorCode: 'ORDER_ALREADY_FULFILLED',
        error: `Order '${orderId}' already has settled payment status (${currentPaymentStatus}).`,
      };
    }

    const now = Date.now();

    if (collection === 'card_orders') {
      const cardPricing = calculateServerCardOrderTotals(storedDoc);
      if (!cardPricing.ok) {
        const failed = cardPricing as { ok: false; errorCode: string; error: string };
        return {
          ok: false,
          httpStatus: 400,
          errorCode: failed.errorCode,
          error: failed.error,
        };
      }
      if (cardPricing.totalAmount <= 0) {
        return {
          ok: false,
          httpStatus: 400,
          errorCode: 'ZERO_PAYABLE_TOTAL',
          error: 'Free digital card orders do not require a gateway payment.',
        };
      }

      const persisted: PersistedOrderRecord = {
        orderId,
        orderCollection: 'card_orders',
        customerId: ownerUid,
        businessId: 'EABAY_PRINTING',
        businessType: 'PRINTING',
        items: [
          {
            cardType: storedDoc.cardType,
            printQuantity: storedDoc.printQuantity || 0,
            paperFinish: storedDoc.paperFinish || 'N/A',
            needLogoAssistance: Boolean(storedDoc.needLogoAssistance),
          },
        ],
        subtotal: cardPricing.subtotal,
        deliveryFee: cardPricing.deliveryFee,
        platformFee: cardPricing.platformFee,
        discount: cardPricing.discount,
        totalAmount: cardPricing.totalAmount,
        currency: cardPricing.currency,
        orderStatus: currentOrderStatus,
        paymentStatus: currentPaymentStatus,
        pricingSource: 'SERVER_CARD_RATE_TABLE',
        rawOrder: { ...storedDoc, ...cardPricing },
        createdAt: Number(storedDoc.createdAt) || now,
        updatedAt: now,
      };

      await params.store.upsertOrder(persisted);
      return {
        ok: true,
        order: persisted,
        customerEmail: storedDoc.customerEmail,
        customerName: storedDoc.customerName,
        customerPhone: storedDoc.customerPhone || storedDoc.customerWhatsapp,
      };
    }

    const pricedOrder = await buildAndPriceMarketplaceOrder({
      orderId,
      customerId: ownerUid,
      rawOrder: storedDoc,
      orderStatus: currentOrderStatus,
      paymentStatus: currentPaymentStatus,
      couponCodeOverride: params.couponCodeOverride,
      catalog,
      allowDemoFallback: allowDemo,
    });

    if (!pricedOrder.ok) {
      return pricedOrder;
    }

    const okResult = pricedOrder as {
      ok: true;
      order: PersistedOrderRecord;
      customerEmail?: string;
      customerName?: string;
      customerPhone?: string;
    };
    await params.store.upsertOrder(okResult.order);
    return okResult;
  } catch (err: any) {
    if (err instanceof DemoCatalogForbiddenError || err?.errorCode === 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION') {
      return {
        ok: false,
        httpStatus: 403,
        errorCode: 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION',
        error:
          err?.message ||
          'Demo catalog pricing is strictly forbidden in production checkout.',
      };
    }
    if (err instanceof TrustedPricingUnavailableError || err?.errorCode === 'TRUSTED_PRICING_UNAVAILABLE') {
      return {
        ok: false,
        httpStatus: 503,
        errorCode: 'TRUSTED_PRICING_UNAVAILABLE',
        error:
          err?.message ||
          'Trusted catalog pricing could not be loaded from the database. Checkout has been halted safely.',
      };
    }
    throw err;
  }
}
