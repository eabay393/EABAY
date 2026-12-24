import type { UserProfile, UserRole, Restaurant, Shop, Hotel } from '../types';
import { isRecordVerified } from './verificationStatus';

export type SupportedProfileRole =
  | 'customer'
  | 'restaurant'
  | 'seller'
  | 'hotel'
  | 'rider'
  | 'service'
  | 'employer'
  | 'printing'
  | 'admin';

export interface ProfileSummary {
  role: SupportedProfileRole;
  label: string;
  shortLabel: string;
  description: string;
  businessId?: string;
  businessName?: string;
  status?: string;
  isVerified?: boolean;
  dashboardTab: string;
  isActive: boolean;
}

export interface DriverProfileLite {
  id?: string;
  uid?: string;
  fullName?: string;
  verificationStatus?: string;
  isVerified?: boolean;
}

export const ROLE_META: Record<
  SupportedProfileRole,
  { label: string; shortLabel: string; description: string; dashboardTab: string }
> = {
  customer: {
    label: 'Customer Account',
    shortLabel: 'Customer',
    description: 'Browse, order food, shop, book hotels, and request deliveries.',
    dashboardTab: 'home',
  },
  restaurant: {
    label: 'Restaurant Owner',
    shortLabel: 'Restaurant',
    description: 'Manage your restaurant profile, menu, orders, and payouts.',
    dashboardTab: 'restaurant_dashboard',
  },
  seller: {
    label: 'Shop Owner',
    shortLabel: 'Shop',
    description: 'Manage your shop catalog, orders, stock, and payment methods.',
    dashboardTab: 'seller_dashboard',
  },
  hotel: {
    label: 'Hotel Owner',
    shortLabel: 'Hotel',
    description: 'Manage your hotel listings, rooms, and guest bookings.',
    dashboardTab: 'hotel_dashboard',
  },
  rider: {
    label: 'Delivery Driver',
    shortLabel: 'Driver',
    description: 'Accept delivery jobs, navigate pickups, and track earnings.',
    dashboardTab: 'rider_dashboard',
  },
  service: {
    label: 'Service Provider',
    shortLabel: 'Services',
    description: 'Manage professional service listings and customer bookings.',
    dashboardTab: 'service_dashboard',
  },
  employer: {
    label: 'Employer Portal',
    shortLabel: 'Employer',
    description: 'Post job openings and review applicant submissions.',
    dashboardTab: 'employer_dashboard',
  },
  printing: {
    label: 'Printing Studio',
    shortLabel: 'Printing',
    description: 'Manage print & branding orders and customer artwork.',
    dashboardTab: 'printing_dashboard',
  },
  admin: {
    label: 'Platform Admin',
    shortLabel: 'Admin',
    description: 'Verify businesses, oversee payments, and manage EABAY.',
    dashboardTab: 'admin_dashboard',
  },
};

export function normalizeProfileRole(raw?: string | null): SupportedProfileRole {
  const value = String(raw || '').trim().toLowerCase();
  if (value === 'restaurant' || value === 'restaurant_owner' || value === 'food') return 'restaurant';
  if (value === 'seller' || value === 'shop' || value === 'shop_owner' || value === 'merchant' || value === 'grocery') return 'seller';
  if (value === 'hotel' || value === 'hotel_owner' || value === 'lodge') return 'hotel';
  if (value === 'rider' || value === 'driver' || value === 'courier' || value === 'delivery') return 'rider';
  if (value === 'service' || value === 'service_provider') return 'service';
  if (value === 'employer' || value === 'recruiter') return 'employer';
  if (value === 'printing' || value === 'print') return 'printing';
  if (value === 'admin' || value === 'super_admin' || value === 'superadmin') return 'admin';
  return 'customer';
}

/**
 * Determines the exact business role from registration category / explicit businessType.
 * Crucially, food/restaurant categories NEVER fall back to 'seller' (shop).
 */
export function inferBusinessRoleFromCategory(
  category?: string | null,
  explicitType?: string | null
): SupportedProfileRole {
  const combined = `${explicitType || ''} ${category || ''}`.toLowerCase();

  if (/(restaurant|food|dining|cafe|coffee|kitchen|bakery|takeaway|fast\s*food|grill|pizza|burger|catering|eatery|bistro)/.test(combined)) {
    return 'restaurant';
  }
  if (/(hotel|lodge|resort|hospitality|guesthouse|guest\s*house|bnb|motel|villa|stay)/.test(combined)) {
    return 'hotel';
  }
  if (/(driver|rider|courier|delivery\s*partner|dispatch|transport)/.test(combined)) {
    return 'rider';
  }
  if (/(printing|print\s*shop|signage|branding\s*studio)/.test(combined)) {
    return 'printing';
  }
  if (/(employer|recruit|hiring|hr\s*agency|jobs)/.test(combined)) {
    return 'employer';
  }
  if (/(service|salon|barber|cleaning|repair|plumbing|electric|consult|agency)/.test(combined)) {
    return 'service';
  }
  return 'seller';
}

export function getBusinessCollectionForRole(
  role: SupportedProfileRole
): 'restaurants' | 'shops' | 'hotels' | 'driverProfiles' | null {
  if (role === 'restaurant') return 'restaurants';
  if (role === 'seller') return 'shops';
  if (role === 'hotel') return 'hotels';
  if (role === 'rider') return 'driverProfiles';
  return null;
}

export function getBusinessIdPrefixForRole(role: SupportedProfileRole): string {
  if (role === 'restaurant') return 'rest';
  if (role === 'seller') return 'shop';
  if (role === 'hotel') return 'hotel';
  if (role === 'rider') return 'drv';
  return 'biz';
}

export function buildIndependentBusinessId(
  role: SupportedProfileRole,
  uid: string,
  existingId?: string | null
): string {
  if (existingId && existingId.trim().length > 0) {
    return existingId.trim();
  }
  return `${getBusinessIdPrefixForRole(role)}_${uid}`;
}

export function getDashboardTabForRole(role?: UserRole | string | null): string {
  const norm = normalizeProfileRole(role);
  return ROLE_META[norm].dashboardTab;
}

export function isBusinessRole(role?: UserRole | string | null): boolean {
  const norm = normalizeProfileRole(role);
  return norm !== 'customer' && norm !== 'admin';
}

export function mergeRolesArray(
  existing: Array<string | undefined | null> | undefined,
  ...additions: Array<string | undefined | null>
): SupportedProfileRole[] {
  const set = new Set<SupportedProfileRole>(['customer']);
  for (const r of existing || []) {
    if (r) set.add(normalizeProfileRole(r));
  }
  for (const r of additions) {
    if (r) set.add(normalizeProfileRole(r));
  }
  return Array.from(set);
}

/**
 * Computes all independent active profiles owned by a SINGLE Firebase UID.
 * Customer access is always preserved without forcing business registration.
 * Restaurants and shops remain strictly isolated by their own collection records.
 */
export function deriveActiveProfiles(params: {
  user: UserProfile | null;
  restaurants: Restaurant[];
  shops: Shop[];
  hotels: Hotel[];
  driverProfile?: DriverProfileLite | null;
  isAdminVerified?: boolean;
}): ProfileSummary[] {
  const { user, restaurants, shops, hotels, driverProfile, isAdminVerified } = params;
  if (!user?.uid) return [];

  const uid = user.uid;
  const emailLower = (user.email || '').trim().toLowerCase();
  const activeRole = normalizeProfileRole(user.activeRole || user.role);

  const ownedRestaurant = (restaurants || []).find(
    (r) =>
      r &&
      (r.ownerId === uid ||
        (user.restaurantId && r.id === user.restaurantId) ||
        (emailLower && typeof r.email === 'string' && r.email.toLowerCase() === emailLower && !r.ownerId))
  );
  const ownedShop = (shops || []).find(
    (s) =>
      s &&
      (s.ownerId === uid ||
        (user.shopId && s.id === user.shopId) ||
        (emailLower && typeof s.email === 'string' && s.email.toLowerCase() === emailLower && !s.ownerId))
  );
  const ownedHotel = (hotels || []).find(
    (h) =>
      h &&
      (h.ownerId === uid ||
        (user.hotelId && h.id === user.hotelId))
  );

  const declaredRoles = new Set<SupportedProfileRole>(
    (Array.isArray(user.roles) ? user.roles : [])
      .filter((r): r is string => Boolean(r))
      .map((r) => normalizeProfileRole(r))
  );
  // Respect legacy single-role users without forcing cross-role assignment
  if (user.role) {
    const legacy = normalizeProfileRole(user.role);
    // Avoid assigning a phantom 'seller' profile if the user only owns a restaurant
    if (legacy === 'seller' && !ownedShop && ownedRestaurant && !declaredRoles.has('seller')) {
      declaredRoles.add('restaurant');
    } else if (legacy !== 'admin' || isAdminVerified) {
      declaredRoles.add(legacy);
    }
  }

  const customerVerified = isRecordVerified(
    user.verificationStatus || user.status,
    user.isVerified
  );

  const profiles: ProfileSummary[] = [
    {
      role: 'customer',
      ...ROLE_META.customer,
      status: customerVerified ? 'APPROVED' : user.verificationStatus || undefined,
      isVerified: customerVerified,
      isActive: activeRole === 'customer',
    },
  ];

  if (ownedRestaurant || declaredRoles.has('restaurant')) {
    const restVerified = isRecordVerified(
      ownedRestaurant?.status,
      (ownedRestaurant as any)?.isVerified
    );
    profiles.push({
      role: 'restaurant',
      ...ROLE_META.restaurant,
      businessId: ownedRestaurant?.id || user.restaurantId,
      businessName: ownedRestaurant?.name || (activeRole === 'restaurant' ? user.businessName : undefined),
      status: ownedRestaurant?.status,
      isVerified: restVerified,
      isActive: activeRole === 'restaurant',
    });
  }

  if (ownedShop || declaredRoles.has('seller')) {
    const shopVerified = isRecordVerified(
      ownedShop?.status,
      (ownedShop as any)?.isVerified
    );
    profiles.push({
      role: 'seller',
      ...ROLE_META.seller,
      businessId: ownedShop?.id || user.shopId,
      businessName: ownedShop?.name || (activeRole === 'seller' ? user.businessName : undefined),
      status: ownedShop?.status,
      isVerified: shopVerified,
      isActive: activeRole === 'seller',
    });
  }

  if (ownedHotel || declaredRoles.has('hotel')) {
    const hotelVerified = isRecordVerified(
      (ownedHotel as any)?.status,
      (ownedHotel as any)?.isVerified
    );
    profiles.push({
      role: 'hotel',
      ...ROLE_META.hotel,
      businessId: ownedHotel?.id || user.hotelId,
      businessName: ownedHotel?.name,
      status: (ownedHotel as any)?.status,
      isVerified: hotelVerified,
      isActive: activeRole === 'hotel',
    });
  }

  if (driverProfile || declaredRoles.has('rider')) {
    const rawDriverStatus = driverProfile?.verificationStatus || user.driverVerificationStatus;
    const driverVerified = isRecordVerified(
      rawDriverStatus,
      driverProfile ? driverProfile.isVerified : user.driverVerified
    );
    profiles.push({
      role: 'rider',
      ...ROLE_META.rider,
      businessId: driverProfile?.id || driverProfile?.uid || `drv_${uid}`,
      businessName: driverProfile?.fullName || user.displayName,
      status: rawDriverStatus,
      isVerified: driverVerified,
      isActive: activeRole === 'rider',
    });
  }

  for (const extra of ['service', 'employer', 'printing'] as const) {
    if (declaredRoles.has(extra)) {
      profiles.push({
        role: extra,
        ...ROLE_META[extra],
        isActive: activeRole === extra,
      });
    }
  }

  if (isAdminVerified) {
    profiles.push({
      role: 'admin',
      ...ROLE_META.admin,
      isActive: activeRole === 'admin',
    });
  }

  return profiles;
}

/**
 * Returns the primary dashboard tab a user should land on immediately after registration or login
 * based strictly on their activeRole (or inferred role for business signup).
 */
export function resolvePostRegistrationTab(params: {
  accountType?: string;
  role?: string;
  businessCategory?: string;
}): { role: SupportedProfileRole; tab: string } {
  if (params.accountType === 'customer' && !params.businessCategory) {
    return { role: 'customer', tab: 'home' };
  }
  const resolvedRole =
    params.businessCategory && params.businessCategory.trim().length > 0
      ? inferBusinessRoleFromCategory(params.businessCategory, params.role)
      : normalizeProfileRole(params.role);

  return {
    role: resolvedRole,
    tab: getDashboardTabForRole(resolvedRole),
  };
}
