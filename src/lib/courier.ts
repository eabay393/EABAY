import { 
  PackageOrder, 
  PackageStatus, 
  PackageTrackingEvent, 
  DeliveryProof 
} from '../types';

/**
 * Valid state transitions map for Package Delivery.
 * Enforces strict workflow rules across the shipment lifecycle.
 */
export const VALID_PACKAGE_STATUS_TRANSITIONS: Record<PackageStatus, PackageStatus[]> = {
  CREATED: ['PICKUP_SCHEDULED', 'RIDER_ASSIGNED', 'CANCELLED'],
  PICKUP_SCHEDULED: ['RIDER_ASSIGNED', 'PICKED_UP', 'CANCELLED', 'FAILED'],
  RIDER_ASSIGNED: ['PICKED_UP', 'IN_TRANSIT', 'PICKUP_SCHEDULED', 'CANCELLED', 'FAILED'],
  PICKED_UP: ['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'FAILED'],
  IN_TRANSIT: ['OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED'],
  DELIVERED: [], // Terminal state
  CANCELLED: [], // Terminal state
  FAILED: ['PICKUP_SCHEDULED', 'RIDER_ASSIGNED', 'CANCELLED'] // Can be re-scheduled, re-assigned or cancelled
};

/**
 * Terminal states where no further standard forward transitions are allowed.
 */
export const TERMINAL_PACKAGE_STATUSES: PackageStatus[] = ['DELIVERED', 'CANCELLED'];

/**
 * Sequential progression order for tracking percentage & progress bars.
 */
export const PACKAGE_PROGRESSION_STEPS: PackageStatus[] = [
  'CREATED',
  'PICKUP_SCHEDULED',
  'RIDER_ASSIGNED',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED'
];

export interface StatusDisplayInfo {
  status: PackageStatus;
  label: string;
  shortDescription: string;
  progressPercent: number;
  badgeClass: string;
  textClass: string;
  bgClass: string;
  isTerminal: boolean;
}

export interface TransitionContext {
  actorRole?: 'CUSTOMER' | 'RIDER' | 'ADMIN' | 'SYSTEM' | string;
  actorId?: string;
  actorName?: string;
  proof?: DeliveryProof;
  reason?: string;
  location?: string;
  riderId?: string;
  riderName?: string;
  riderPhone?: string;
  vehicleType?: string;
}

export interface TransitionValidationResult {
  valid: boolean;
  error?: string;
  allowedNextStatuses?: PackageStatus[];
}

export interface TransitionResult {
  success: boolean;
  package: PackageOrder;
  event: PackageTrackingEvent;
  error?: string;
}

export interface DeliveryPricingParams {
  distanceKm?: number;
  weightKg?: number;
  packageSize?: 'SMALL' | 'MEDIUM' | 'LARGE' | 'BULK' | string;
  deliveryType?: 'STANDARD' | 'EXPRESS' | 'SAME_DAY' | 'SCHEDULED' | string;
  countryCode?: string;
  currency?: string;
  declaredValue?: number;
  hasSpecialHandling?: boolean;
}

export interface DeliveryPricingResult {
  baseFee: number;
  weightSurcharge: number;
  distanceSurcharge: number;
  speedSurcharge: number;
  handlingFee: number;
  total: number;
  currency: string;
  estimatedTime: string;
}

/**
 * Courier Service utility providing state machine validations,
 * status transitions, tracking history, pricing calculations,
 * and delivery verification.
 */
class CourierService {
  /**
   * Check if a transition from current status to target status is logically allowed.
   */
  canTransition(currentStatus: PackageStatus, nextStatus: PackageStatus): boolean {
    if (currentStatus === nextStatus) return true;
    const allowed = VALID_PACKAGE_STATUS_TRANSITIONS[currentStatus];
    return allowed ? allowed.includes(nextStatus) : false;
  }

  /**
   * Return the list of valid next statuses for a given status.
   */
  getValidNextStatuses(currentStatus: PackageStatus): PackageStatus[] {
    return VALID_PACKAGE_STATUS_TRANSITIONS[currentStatus] || [];
  }

  /**
   * Check whether a status is terminal (cannot transition further).
   */
  isTerminal(status: PackageStatus): boolean {
    return TERMINAL_PACKAGE_STATUSES.includes(status);
  }

  /**
   * Validate a transition attempt with detailed error messages and business constraints.
   */
  validateTransition(
    currentStatus: PackageStatus,
    nextStatus: PackageStatus,
    context?: TransitionContext
  ): TransitionValidationResult {
    const allowedNext = this.getValidNextStatuses(currentStatus);

    // If identical status, idempotent pass
    if (currentStatus === nextStatus) {
      return { valid: true, allowedNextStatuses: allowedNext };
    }

    // Terminal state check
    if (this.isTerminal(currentStatus)) {
      return {
        valid: false,
        error: `Shipment is already ${currentStatus}. No further status updates are permitted on closed shipments.`,
        allowedNextStatuses: []
      };
    }

    // Check transition validity in state graph
    if (!allowedNext.includes(nextStatus)) {
      return {
        valid: false,
        error: `Invalid transition from "${currentStatus}" to "${nextStatus}". Allowed subsequent statuses are: ${allowedNext.length > 0 ? allowedNext.join(', ') : 'None'}.`,
        allowedNextStatuses: allowedNext
      };
    }

    // Business rule: Role-based permissions
    if (context?.actorRole === 'CUSTOMER') {
      // Customers may only cancel shipments before the rider has picked up the package
      if (nextStatus === 'CANCELLED') {
        const canCustomerCancel = ['CREATED', 'PICKUP_SCHEDULED', 'RIDER_ASSIGNED'].includes(currentStatus);
        if (!canCustomerCancel) {
          return {
            valid: false,
            error: `Package has already been collected (${currentStatus}). Customers cannot cancel an active delivery once in transit. Please contact support.`,
            allowedNextStatuses: allowedNext
          };
        }
      } else {
        return {
          valid: false,
          error: `Customers are only authorized to cancel their uncollected shipments. Dispatch actions require rider or administrator authorization.`,
          allowedNextStatuses: allowedNext
        };
      }
    }

    // Business rule: Completing delivery requires proof of delivery if configured
    if (nextStatus === 'DELIVERED') {
      if (context?.proof) {
        const proofValidation = this.validateProof(context.proof);
        if (!proofValidation.valid) {
          return {
            valid: false,
            error: proofValidation.error || 'Invalid proof of delivery.',
            allowedNextStatuses: allowedNext
          };
        }
      }
    }

    // Business rule: Rider assignment requires a rider identifier
    if (nextStatus === 'RIDER_ASSIGNED' && !context?.riderId) {
      return {
        valid: false,
        error: 'Cannot transition to RIDER_ASSIGNED without assigning a specific rider.',
        allowedNextStatuses: allowedNext
      };
    }

    return {
      valid: true,
      allowedNextStatuses: allowedNext
    };
  }

  /**
   * Execute a state transition on a package.
   * Returns an immutable updated package and tracking event, or throws/returns error.
   */
  transitionStatus(
    pkg: PackageOrder,
    nextStatus: PackageStatus,
    context?: TransitionContext
  ): TransitionResult {
    const validation = this.validateTransition(pkg.status, nextStatus, context);
    if (!validation.valid) {
      return {
        success: false,
        package: pkg,
        event: this.createTrackingEvent(pkg.id, pkg.status, {
          title: 'Status Transition Failed',
          description: validation.error || 'Invalid status transition attempt.',
          actorRole: (context?.actorRole as any) || 'SYSTEM'
        }),
        error: validation.error
      };
    }

    const now = Date.now();
    const statusInfo = this.getStatusInfo(nextStatus);

    // Build tracking event
    const event: PackageTrackingEvent = this.createTrackingEvent(pkg.id, nextStatus, {
      title: statusInfo.label,
      description: context?.reason || statusInfo.shortDescription,
      location: context?.location || (nextStatus === 'DELIVERED' ? pkg.destinationAddress.city : pkg.pickupAddress.city),
      actorId: context?.actorId,
      actorName: context?.actorName,
      actorRole: (context?.actorRole as any) || 'SYSTEM',
      timestamp: now
    });

    // Update timestamp fields according to status
    const updatedPkg: PackageOrder = {
      ...pkg,
      status: nextStatus,
      updatedAt: now,
      ...(nextStatus === 'RIDER_ASSIGNED' ? {
        riderId: context?.riderId || pkg.riderId,
        riderName: context?.riderName || pkg.riderName,
        riderPhone: context?.riderPhone || pkg.riderPhone,
        vehicleType: context?.vehicleType || pkg.vehicleType,
        assignedAt: now
      } : {}),
      ...(nextStatus === 'PICKED_UP' ? { pickedUpAt: now } : {}),
      ...(nextStatus === 'DELIVERED' ? {
        deliveredAt: now,
        proof: context?.proof || pkg.proof
      } : {}),
      ...(nextStatus === 'CANCELLED' ? {
        cancelledAt: now,
        cancellationReason: context?.reason || 'Cancelled by user or administrator'
      } : {}),
      ...(nextStatus === 'FAILED' ? {
        failedAt: now,
        failureReason: context?.reason || 'Delivery attempt failed'
      } : {}),
      trackingEvents: [...(pkg.trackingEvents || []), event]
    };

    return {
      success: true,
      package: updatedPkg,
      event
    };
  }

  /**
   * Helper to validate Proof of Delivery.
   */
  validateProof(proof: DeliveryProof): { valid: boolean; error?: string } {
    if (!proof || !proof.method) {
      return { valid: false, error: 'Proof of delivery method is required.' };
    }

    switch (proof.method) {
      case 'PIN':
      case 'OTP':
        if (!proof.code || proof.code.trim().length < 4) {
          return { valid: false, error: 'A valid 4+ digit confirmation PIN or OTP is required.' };
        }
        break;
      case 'PHOTO':
        if (!proof.photoUrl || !proof.photoUrl.trim()) {
          return { valid: false, error: 'A photo confirming handover or safe-drop is required.' };
        }
        break;
      case 'SIGNATURE':
        if (!proof.signatureUrl || !proof.signatureUrl.trim()) {
          return { valid: false, error: 'Recipient signature is required.' };
        }
        break;
      case 'CUSTOMER_CONFIRMATION':
        if (!proof.recipientName || !proof.recipientName.trim()) {
          return { valid: false, error: 'Name of the recipient confirming receipt is required.' };
        }
        break;
      default:
        break;
    }

    return { valid: true };
  }

  /**
   * Generate an official unique tracking number following the standard format:
   * EABAY-XXXXXXXX (e.g. EABAY-7K9W2M4P)
   */
  generateTrackingNumber(prefix: string = 'EABAY'): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Unambiguous alphanumeric
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${prefix}-${result}`;
  }

  /**
   * Get UI metadata, color styling, and readable copy for a package status.
   */
  getStatusInfo(status: PackageStatus): StatusDisplayInfo {
    switch (status) {
      case 'CREATED':
        return {
          status,
          label: 'Order Placed',
          shortDescription: 'Shipment request submitted and awaiting pickup scheduling.',
          progressPercent: 10,
          badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
          textClass: 'text-slate-600',
          bgClass: 'bg-slate-500',
          isTerminal: false
        };
      case 'PICKUP_SCHEDULED':
        return {
          status,
          label: 'Pickup Scheduled',
          shortDescription: 'Pickup window has been set. Preparing courier dispatch.',
          progressPercent: 25,
          badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
          textClass: 'text-sky-600',
          bgClass: 'bg-sky-500',
          isTerminal: false
        };
      case 'RIDER_ASSIGNED':
        return {
          status,
          label: 'Courier Assigned',
          shortDescription: 'Courier accepted the assignment and is heading to the pickup point.',
          progressPercent: 40,
          badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
          textClass: 'text-indigo-600',
          bgClass: 'bg-indigo-500',
          isTerminal: false
        };
      case 'PICKED_UP':
        return {
          status,
          label: 'Package Picked Up',
          shortDescription: 'Courier collected the parcel from the sender.',
          progressPercent: 60,
          badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
          textClass: 'text-blue-600',
          bgClass: 'bg-blue-500',
          isTerminal: false
        };
      case 'IN_TRANSIT':
        return {
          status,
          label: 'In Transit',
          shortDescription: 'Package is moving along the delivery route.',
          progressPercent: 75,
          badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
          textClass: 'text-purple-600',
          bgClass: 'bg-purple-500',
          isTerminal: false
        };
      case 'OUT_FOR_DELIVERY':
        return {
          status,
          label: 'Out for Delivery',
          shortDescription: 'Courier is in the recipient neighborhood for final drop-off.',
          progressPercent: 90,
          badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
          textClass: 'text-amber-600',
          bgClass: 'bg-amber-500',
          isTerminal: false
        };
      case 'DELIVERED':
        return {
          status,
          label: 'Delivered',
          shortDescription: 'Package safely delivered with verified proof of receipt.',
          progressPercent: 100,
          badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          textClass: 'text-emerald-600',
          bgClass: 'bg-emerald-500',
          isTerminal: true
        };
      case 'CANCELLED':
        return {
          status,
          label: 'Cancelled',
          shortDescription: 'Shipment request was cancelled.',
          progressPercent: 0,
          badgeClass: 'bg-red-100 text-red-800 border-red-200',
          textClass: 'text-red-600',
          bgClass: 'bg-red-500',
          isTerminal: true
        };
      case 'FAILED':
        return {
          status,
          label: 'Delivery Issue',
          shortDescription: 'Delivery attempt encountered an issue or recipient was unavailable.',
          progressPercent: 0,
          badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
          textClass: 'text-rose-600',
          bgClass: 'bg-rose-500',
          isTerminal: false
        };
      default:
        return {
          status,
          label: String(status),
          shortDescription: 'Status update.',
          progressPercent: 0,
          badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
          textClass: 'text-slate-600',
          bgClass: 'bg-slate-500',
          isTerminal: false
        };
    }
  }

  /**
   * Create a standardized tracking timeline event.
   */
  createTrackingEvent(
    packageId: string,
    status: PackageStatus,
    details?: Partial<PackageTrackingEvent>
  ): PackageTrackingEvent {
    const info = this.getStatusInfo(status);
    return {
      id: `EVT-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      packageId,
      status,
      title: details?.title || info.label,
      description: details?.description || info.shortDescription,
      location: details?.location,
      timestamp: details?.timestamp || Date.now(),
      actorId: details?.actorId,
      actorName: details?.actorName,
      actorRole: details?.actorRole || 'SYSTEM'
    };
  }

  /**
   * Secure, authoritative delivery pricing calculation engine.
   * Never trusts unverified client-calculated prices.
   */
  calculatePrice(params: DeliveryPricingParams): DeliveryPricingResult {
    const currency = params.currency || (params.countryCode === 'ZA' ? 'R' : params.countryCode === 'GB' ? '£' : '$');
    
    // Base fee according to package size
    let baseFee = 5.0;
    if (params.packageSize === 'MEDIUM') baseFee = 8.0;
    if (params.packageSize === 'LARGE') baseFee = 15.0;
    if (params.packageSize === 'BULK') baseFee = 25.0;

    // Weight calculation (anything above 2kg adds weight tier charge)
    const weight = params.weightKg || 1;
    const weightSurcharge = weight > 2 ? Math.round((weight - 2) * 1.5 * 100) / 100 : 0;

    // Distance surcharge (est. base included is 5km)
    const distance = params.distanceKm || 5;
    const distanceSurcharge = distance > 5 ? Math.round((distance - 5) * 0.85 * 100) / 100 : 0;

    // Delivery speed multiplier
    let speedSurcharge = 0;
    let estimatedTime = 'Within 4 hours';
    if (params.deliveryType === 'EXPRESS') {
      speedSurcharge = 5.0;
      estimatedTime = 'Under 60 minutes';
    } else if (params.deliveryType === 'SAME_DAY') {
      speedSurcharge = 3.0;
      estimatedTime = 'By 6:00 PM today';
    } else if (params.deliveryType === 'SCHEDULED') {
      speedSurcharge = 2.0;
      estimatedTime = 'At chosen scheduled slot';
    }

    // Special handling fee
    const handlingFee = params.hasSpecialHandling ? 4.0 : 0;

    const total = Math.round((baseFee + weightSurcharge + distanceSurcharge + speedSurcharge + handlingFee) * 100) / 100;

    return {
      baseFee,
      weightSurcharge,
      distanceSurcharge,
      speedSurcharge,
      handlingFee,
      total,
      currency,
      estimatedTime
    };
  }

  /**
   * Customer package isolation: filters packages strictly owned by customerId.
   */
  filterCustomerPackages(packages: PackageOrder[], customerId: string): PackageOrder[] {
    if (!customerId) return [];
    return packages.filter(p => p.customerId === customerId);
  }

  /**
   * Rider job isolation: filters unassigned jobs available for pickup.
   */
  getAvailableJobsForRiders(packages: PackageOrder[]): PackageOrder[] {
    return packages.filter(p => p.status === 'CREATED' || p.status === 'PICKUP_SCHEDULED');
  }

  /**
   * Rider job isolation: filters active deliveries assigned to specific rider.
   */
  getActiveDeliveriesForRider(packages: PackageOrder[], riderId: string): PackageOrder[] {
    if (!riderId) return [];
    const activeStatuses: PackageStatus[] = ['RIDER_ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'];
    return packages.filter(p => p.riderId === riderId && activeStatuses.includes(p.status));
  }

  /**
   * Rider job isolation: filters completed delivery history for specific rider.
   */
  getDeliveryHistoryForRider(packages: PackageOrder[], riderId: string): PackageOrder[] {
    if (!riderId) return [];
    return packages.filter(p => p.riderId === riderId && p.status === 'DELIVERED');
  }
}

export const courierService = new CourierService();

/**
 * Direct validator utility for package status transitions.
 * Ensures all status updates strictly comply with the state machine.
 */
export const validatePackageTransition = (
  currentStatus: PackageStatus,
  nextStatus: PackageStatus,
  context?: TransitionContext
): TransitionValidationResult => {
  return courierService.validateTransition(currentStatus, nextStatus, context);
};

export const canTransitionPackageStatus = (
  currentStatus: PackageStatus,
  nextStatus: PackageStatus
): boolean => {
  return courierService.canTransition(currentStatus, nextStatus);
};

