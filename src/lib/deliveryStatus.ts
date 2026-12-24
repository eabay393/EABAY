export type DriverServiceMode = 'PARTNER_ONLY' | 'ALL_CUSTOMERS';

export type DriverVerificationStatus =
  | 'PENDING_VERIFICATION'
  | 'UNDER_REVIEW'
  | 'DOCUMENTS_REQUIRED'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type DriverVehicleType = 'MOTORCYCLE' | 'CAR' | 'VAN' | 'BICYCLE' | 'OTHER';

export type DeliveryRequestSource = 'CUSTOMER' | 'RESTAURANT' | 'SHOP' | 'BUSINESS';

export type DeliveryRequestStatus =
  | 'REQUEST_SUBMITTED'
  | 'WAITING_FOR_DRIVER'
  | 'DRIVER_ACCEPTED'
  | 'DRIVER_ARRIVING_PICKUP'
  | 'ITEM_COLLECTED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export const DELIVERY_PROGRESS_ORDER: DeliveryRequestStatus[] = [
  'REQUEST_SUBMITTED',
  'WAITING_FOR_DRIVER',
  'DRIVER_ACCEPTED',
  'DRIVER_ARRIVING_PICKUP',
  'ITEM_COLLECTED',
  'IN_TRANSIT',
  'DELIVERED',
];

export const DELIVERY_STATUS_META: Record<
  DeliveryRequestStatus,
  { label: string; shortLabel: string; badgeClass: string; progressPct: number }
> = {
  REQUEST_SUBMITTED: {
    label: 'Request Submitted',
    shortLabel: 'Submitted',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    progressPct: 10,
  },
  WAITING_FOR_DRIVER: {
    label: 'Waiting for Driver',
    shortLabel: 'Finding Driver',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    progressPct: 22,
  },
  DRIVER_ACCEPTED: {
    label: 'Driver Accepted',
    shortLabel: 'Accepted',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    progressPct: 38,
  },
  DRIVER_ARRIVING_PICKUP: {
    label: 'Driver Arriving at Pickup',
    shortLabel: 'At Pickup',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    progressPct: 54,
  },
  ITEM_COLLECTED: {
    label: 'Item Collected',
    shortLabel: 'Collected',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    progressPct: 70,
  },
  IN_TRANSIT: {
    label: 'In Transit',
    shortLabel: 'In Transit',
    badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    progressPct: 86,
  },
  DELIVERED: {
    label: 'Delivered',
    shortLabel: 'Delivered',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    progressPct: 100,
  },
  CANCELLED: {
    label: 'Cancelled',
    shortLabel: 'Cancelled',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    progressPct: 0,
  },
};

export const DRIVER_VERIFICATION_STATUS_META: Record<
  DriverVerificationStatus,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING_VERIFICATION: {
    label: 'Pending Verification',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'Your application has been submitted and is waiting for administrator review.',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'An EABAY administrator is currently reviewing your ID and driving documents.',
  },
  DOCUMENTS_REQUIRED: {
    label: 'Documents Required',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
    description: 'Additional or clearer verification documents are required before approval.',
  },
  APPROVED: {
    label: 'Approved & Active',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: 'Verified EABAY Delivery Partner. You can go online and accept deliveries.',
  },
  REJECTED: {
    label: 'Rejected',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    description: 'Your application was not approved. Please review the administrator note and update your details.',
  },
  SUSPENDED: {
    label: 'Suspended',
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
    description: 'Your driver account is temporarily suspended from accepting delivery requests.',
  },
};

export const DRIVER_ALLOWED_TRANSITIONS: Record<DeliveryRequestStatus, DeliveryRequestStatus[]> = {
  REQUEST_SUBMITTED: ['WAITING_FOR_DRIVER', 'CANCELLED'],
  WAITING_FOR_DRIVER: ['DRIVER_ACCEPTED', 'CANCELLED'],
  DRIVER_ACCEPTED: ['DRIVER_ARRIVING_PICKUP', 'ITEM_COLLECTED', 'CANCELLED'],
  DRIVER_ARRIVING_PICKUP: ['ITEM_COLLECTED', 'CANCELLED'],
  ITEM_COLLECTED: ['IN_TRANSIT'],
  IN_TRANSIT: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const DRIVER_STEP_BUTTON_META: Partial<
  Record<DeliveryRequestStatus, { next: DeliveryRequestStatus; label: string; buttonClass: string }>
> = {
  DRIVER_ACCEPTED: {
    next: 'DRIVER_ARRIVING_PICKUP',
    label: 'Arriving at Pickup',
    buttonClass: 'bg-indigo-600 hover:bg-indigo-700 text-white',
  },
  DRIVER_ARRIVING_PICKUP: {
    next: 'ITEM_COLLECTED',
    label: 'Item Collected',
    buttonClass: 'bg-purple-600 hover:bg-purple-700 text-white',
  },
  ITEM_COLLECTED: {
    next: 'IN_TRANSIT',
    label: 'Start Delivery (In Transit)',
    buttonClass: 'bg-cyan-600 hover:bg-cyan-700 text-white',
  },
  IN_TRANSIT: {
    next: 'DELIVERED',
    label: 'Mark Delivered',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
};

export function isValidDeliveryTransition(from: DeliveryRequestStatus, to: DeliveryRequestStatus): boolean {
  return (DRIVER_ALLOWED_TRANSITIONS[from] || []).includes(to);
}

export function getNextDeliveryStatus(current: DeliveryRequestStatus): DeliveryRequestStatus | null {
  return DRIVER_STEP_BUTTON_META[current]?.next || null;
}

export interface DriverEligibilityFields {
  isVerified?: boolean;
  verificationStatus?: DriverVerificationStatus;
  isOnline?: boolean;
  serviceMode?: DriverServiceMode;
}

/**
 * Pure gating rule used by dashboards, dispatch selectors, and unit tests.
 * - Unapproved / rejected / suspended drivers can NEVER receive requests.
 * - Offline drivers do not appear as available for new requests.
 * - PARTNER_ONLY drivers accept BUSINESS / RESTAURANT / SHOP deliveries only.
 * - ALL_CUSTOMERS drivers accept CUSTOMER and business deliveries.
 */
export function canDriverReceiveRequest(
  driver: DriverEligibilityFields | null | undefined,
  requestSource: DeliveryRequestSource
): boolean {
  if (!driver) return false;
  if (driver.isVerified !== true || driver.verificationStatus !== 'APPROVED') return false;
  if (driver.isOnline !== true) return false;

  const isBusinessSource =
    requestSource === 'RESTAURANT' || requestSource === 'SHOP' || requestSource === 'BUSINESS';

  if (driver.serviceMode === 'PARTNER_ONLY') {
    return isBusinessSource;
  }
  return driver.serviceMode === 'ALL_CUSTOMERS';
}

export function mapDeliveryStatusToOrderStatus(
  deliveryStatus: DeliveryRequestStatus
): 'RIDER_ASSIGNED' | 'PICKED_UP' | 'ON_THE_WAY' | 'DELIVERED' | null {
  switch (deliveryStatus) {
    case 'DRIVER_ACCEPTED':
    case 'DRIVER_ARRIVING_PICKUP':
      return 'RIDER_ASSIGNED';
    case 'ITEM_COLLECTED':
      return 'PICKED_UP';
    case 'IN_TRANSIT':
      return 'ON_THE_WAY';
    case 'DELIVERED':
      return 'DELIVERED';
    default:
      return null;
  }
}

export function getVehicleLabel(type?: DriverVehicleType | string): string {
  switch (type) {
    case 'MOTORCYCLE':
      return 'Motorcycle / Scooter';
    case 'CAR':
      return 'Car / Sedan';
    case 'VAN':
      return 'Van / Panel Truck';
    case 'BICYCLE':
      return 'Bicycle / E-Bike';
    default:
      return 'Delivery Vehicle';
  }
}

export function getServiceModeLabel(mode?: DriverServiceMode | string): string {
  if (mode === 'PARTNER_ONLY') return 'EABAY Partner Only (Businesses)';
  if (mode === 'ALL_CUSTOMERS') return 'All Customers & Businesses';
  return 'Not Selected';
}
