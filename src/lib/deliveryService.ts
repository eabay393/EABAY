import {
  auth,
  db,
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  runTransaction,
  stripUndefinedFields,
} from './firebase';
import {
  canDriverReceiveRequest,
  isValidDeliveryTransition,
  mapDeliveryStatusToOrderStatus,
  type DeliveryRequestSource,
  type DeliveryRequestStatus,
  type DriverServiceMode,
  type DriverVehicleType,
  type DriverVerificationStatus,
} from './deliveryStatus';
import { writeMarketplaceNotification } from './merchantPaymentService';

export interface DriverPublicProfile {
  uid: string;
  fullName: string;
  profilePhotoUrl?: string;
  whatsapp: string;
  email: string;
  streetAddress: string;
  city: string;
  country: string;
  vehicleType: DriverVehicleType;
  vehicleRegistration: string;
  serviceMode: DriverServiceMode;
  verificationStatus: DriverVerificationStatus;
  isVerified: boolean;
  isOnline: boolean;
  completedDeliveries: number;
  totalEarnings: number;
  currency: string;
  hasIdDocument: boolean;
  hasLicenseDocument: boolean;
  hasVehicleDocument?: boolean;
  idTypeLabel?: string;
  rejectionReason?: string;
  verificationNotes?: string;
  requestedDocumentsNote?: string;
  submittedAt: number;
  updatedAt: number;
  reviewedAt?: number;
  reviewedBy?: string;
  reviewedByName?: string;
  approvedAt?: number;
}

export interface DriverPrivateKyc {
  ownerId: string;
  idType: string;
  idNumber: string;
  idDocumentUrl?: string;
  idDocumentFileId?: string;
  idDocumentName?: string;
  drivingLicenseUrl?: string;
  drivingLicenseFileId?: string;
  drivingLicenseName?: string;
  vehicleDocumentUrl?: string;
  vehicleDocumentFileId?: string;
  vehicleDocumentName?: string;
  verificationStatus: string;
  updatedAt: number;
  rejectionReason?: string;
  verificationNotes?: string;
  requestedDocumentsNote?: string;
}

export interface DeliveryTimelineEntry {
  status: DeliveryRequestStatus;
  label: string;
  note?: string;
  actorUid: string;
  actorName: string;
  timestamp: number;
}

export interface DeliveryRequest {
  id: string;
  requestNumber: string;
  source: DeliveryRequestSource;
  requesterUid: string;
  requesterName: string;
  requesterWhatsapp?: string;
  customerId?: string;
  customerName?: string;
  customerWhatsapp?: string;
  merchantId?: string;
  merchantOwnerId?: string;
  merchantName?: string;
  orderId?: string;
  orderNumber?: string;
  pickupAddress: string;
  dropoffAddress: string;
  recipientName: string;
  recipientWhatsapp: string;
  itemDescription: string;
  estimatedFee: number;
  currency: string;
  status: DeliveryRequestStatus;
  preferredDriverId?: string;
  declinedByUids?: string[];
  driverId?: string;
  driverName?: string;
  driverWhatsapp?: string;
  driverPhotoUrl?: string;
  driverVehicleType?: DriverVehicleType;
  driverVehicleReg?: string;
  deliveryProofUrl?: string;
  timeline: DeliveryTimelineEntry[];
  createdAt: number;
  updatedAt: number;
  acceptedAt?: number;
  collectedAt?: number;
  deliveredAt?: number;
}

export interface DriverRegistrationInput {
  fullName: string;
  profilePhotoUrl?: string;
  whatsapp: string;
  email: string;
  streetAddress: string;
  city: string;
  country: string;
  vehicleType: DriverVehicleType;
  vehicleRegistration: string;
  serviceMode: DriverServiceMode;
  idType: string;
  idNumber: string;
  idDocumentUrl?: string;
  idDocumentFileId?: string;
  idDocumentName?: string;
  drivingLicenseUrl?: string;
  drivingLicenseFileId?: string;
  drivingLicenseName?: string;
  vehicleDocumentUrl?: string;
  vehicleDocumentFileId?: string;
  vehicleDocumentName?: string;
  currency?: string;
}

function generateRequestNumber(): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `DLV-${rand}-${Date.now().toString().slice(-4)}`;
}

/**
 * Registers or updates a driver application under the user's EXISTING Firebase UID.
 * Never auto-approves the driver; always leaves approval to an admin.
 */
export async function saveDriverRegistration(
  input: DriverRegistrationInput
): Promise<{ success: boolean; profile?: DriverPublicProfile; error?: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return { success: false, error: 'You must be signed in to register as a driver.' };
  }

  const uid = currentUser.uid;
  const now = Date.now();

  if (!input.fullName.trim()) return { success: false, error: 'Full name is required.' };
  if (!input.whatsapp.trim()) return { success: false, error: 'WhatsApp number is required.' };
  if (!input.streetAddress.trim() || !input.city.trim() || !input.country.trim()) {
    return { success: false, error: 'Street address, city, and country are required.' };
  }
  if (!input.vehicleRegistration.trim() && input.vehicleType !== 'BICYCLE') {
    return { success: false, error: 'Vehicle registration number is required.' };
  }
  if (!input.idNumber.trim()) return { success: false, error: 'ID or passport number is required.' };
  if (!input.idDocumentUrl) return { success: false, error: 'Supporting ID document upload is required.' };
  if (!input.drivingLicenseUrl && input.vehicleType !== 'BICYCLE') {
    return { success: false, error: 'Driving licence upload is required for motorized vehicles.' };
  }

  try {
    const publicRef = doc(db, 'driverProfiles', uid);
    const privateRef = doc(db, 'users', uid, 'private', 'driver');
    const existingSnap = await getDoc(publicRef);
    const existing = existingSnap.exists() ? (existingSnap.data() as DriverPublicProfile) : null;

    // Never allow self-approval; preserve APPROVED only if already approved by admin,
    // otherwise move back to PENDING_VERIFICATION when documents are resubmitted.
    const nextStatus: DriverVerificationStatus =
      existing?.verificationStatus === 'APPROVED' && existing?.isVerified === true
        ? 'APPROVED'
        : 'PENDING_VERIFICATION';
    const nextVerified = nextStatus === 'APPROVED';

    const profilePayload: DriverPublicProfile = {
      uid,
      fullName: input.fullName.trim(),
      profilePhotoUrl: input.profilePhotoUrl || existing?.profilePhotoUrl || '',
      whatsapp: input.whatsapp.trim(),
      email: (currentUser.email || input.email || '').trim(),
      streetAddress: input.streetAddress.trim(),
      city: input.city.trim(),
      country: input.country.trim(),
      vehicleType: input.vehicleType,
      vehicleRegistration: input.vehicleRegistration.trim().toUpperCase(),
      serviceMode: input.serviceMode,
      verificationStatus: nextStatus,
      isVerified: nextVerified,
      isOnline: nextVerified ? Boolean(existing?.isOnline) : false,
      completedDeliveries: existing?.completedDeliveries || 0,
      totalEarnings: existing?.totalEarnings || 0,
      currency: input.currency || existing?.currency || 'R',
      hasIdDocument: Boolean(input.idDocumentUrl),
      hasLicenseDocument: Boolean(input.drivingLicenseUrl),
      hasVehicleDocument: Boolean(input.vehicleDocumentUrl),
      idTypeLabel: input.idType,
      submittedAt: existing?.submittedAt || now,
      updatedAt: now,
    };

    const privatePayload: DriverPrivateKyc = {
      ownerId: uid,
      idType: input.idType,
      idNumber: input.idNumber.trim(),
      idDocumentUrl: input.idDocumentUrl,
      idDocumentFileId: input.idDocumentFileId,
      idDocumentName: input.idDocumentName,
      drivingLicenseUrl: input.drivingLicenseUrl,
      drivingLicenseFileId: input.drivingLicenseFileId,
      drivingLicenseName: input.drivingLicenseName,
      vehicleDocumentUrl: input.vehicleDocumentUrl,
      vehicleDocumentFileId: input.vehicleDocumentFileId,
      vehicleDocumentName: input.vehicleDocumentName,
      verificationStatus: nextStatus.toLowerCase(),
      updatedAt: now,
    };

    await setDoc(publicRef, stripUndefinedFields(profilePayload), { merge: true });
    await setDoc(privateRef, stripUndefinedFields(privatePayload), { merge: true });

    // Attach 'rider' role to the user's EXISTING identity while preserving customer and other roles
    try {
      const userSnap = await getDoc(doc(db, 'users', uid));
      const existingRoles = userSnap.exists() && Array.isArray(userSnap.data()?.roles)
        ? (userSnap.data()?.roles as string[]).filter((r) => r !== 'admin')
        : ['customer'];
      const mergedRoles = Array.from(new Set(['customer', ...existingRoles, 'rider']));
      await setDoc(
        doc(db, 'users', uid),
        stripUndefinedFields({
          roles: mergedRoles,
          activeRole: 'rider',
          updatedAt: now,
        }),
        { merge: true }
      );
    } catch {
      // Non-fatal; driver profile is already saved
    }

    // Confirm submission to user inside their own account notifications
    if (!nextVerified) {
      void writeMarketplaceNotification({
        recipientUid: uid,
        role: 'rider',
        type: 'DRIVER_APPLICATION_SUBMITTED',
        title: 'Driver Application Submitted',
        message: 'Your EABAY Delivery application was received. An administrator will verify your documents before activation.',
        relatedEntityType: 'DRIVER_PROFILE',
        relatedEntityId: uid,
        priority: 'NORMAL',
      });
    }

    return { success: true, profile: profilePayload };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save driver registration.' };
  }
}

export async function fetchDriverProfile(uid: string): Promise<DriverPublicProfile | null> {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'driverProfiles', uid));
    return snap.exists() ? (snap.data() as DriverPublicProfile) : null;
  } catch {
    return null;
  }
}

export async function fetchDriverPrivateKyc(uid: string): Promise<DriverPrivateKyc | null> {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'driver'));
    return snap.exists() ? (snap.data() as DriverPrivateKyc) : null;
  } catch {
    return null;
  }
}

export async function fetchDriverPrivateKycStrict(
  uid: string
): Promise<{ kyc: DriverPrivateKyc | null; error?: string }> {
  if (!uid) return { kyc: null };
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'driver'));
    return { kyc: snap.exists() ? (snap.data() as DriverPrivateKyc) : null };
  } catch (err: any) {
    const code = err?.code ? `[${err.code}] ` : '';
    return { kyc: null, error: `${code}${err?.message || 'Unable to load private driver KYC record.'}` };
  }
}

export async function listDriverProfiles(): Promise<DriverPublicProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'driverProfiles'));
    return snap.docs
      .map((d) => ({ uid: d.id, ...(d.data() as any) }) as DriverPublicProfile)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

export async function listDriverProfilesStrict(): Promise<{
  drivers: DriverPublicProfile[];
  error?: string;
}> {
  try {
    const snap = await getDocs(collection(db, 'driverProfiles'));
    return {
      drivers: snap.docs
        .map((d) => ({ uid: d.id, ...(d.data() as any) }) as DriverPublicProfile)
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)),
    };
  } catch (err: any) {
    const code = err?.code ? `[${err.code}] ` : '';
    return { drivers: [], error: `${code}${err?.message || 'Unable to load driver profiles from Firestore.'}` };
  }
}

export async function listApprovedAvailableDrivers(
  source: DeliveryRequestSource
): Promise<DriverPublicProfile[]> {
  try {
    const q = query(
      collection(db, 'driverProfiles'),
      where('verificationStatus', '==', 'APPROVED')
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ uid: d.id, ...(d.data() as any) }) as DriverPublicProfile)
      .filter((d) => canDriverReceiveRequest(d, source))
      .sort((a, b) => (b.completedDeliveries || 0) - (a.completedDeliveries || 0));
  } catch {
    return [];
  }
}

export async function updateDriverOnlineStatus(
  uid: string,
  isOnline: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateDoc(doc(db, 'driverProfiles', uid), {
      isOnline,
      updatedAt: Date.now(),
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Could not update online status.' };
  }
}

export async function reviewDriverApplication(params: {
  driverUid: string;
  status: DriverVerificationStatus;
  reason?: string;
  adminName?: string;
}): Promise<{ success: boolean; error?: string }> {
  const adminUser = auth.currentUser;
  if (!adminUser) return { success: false, error: 'Admin sign-in required.' };

  const now = Date.now();
  const isApproved = params.status === 'APPROVED';

  try {
    // Block driver approval if 0 private verification documents exist.
    if (isApproved) {
      const kycCheck = await fetchDriverPrivateKycStrict(params.driverUid);
      if (kycCheck.error) {
        return {
          success: false,
          error: `Could not verify driver documents before approval: ${kycCheck.error}`,
        };
      }
      const k = kycCheck.kyc;
      const docCount = [
        k?.idDocumentUrl || k?.idDocumentFileId,
        k?.drivingLicenseUrl || k?.drivingLicenseFileId,
        k?.vehicleDocumentUrl || k?.vehicleDocumentFileId,
      ].filter((v) => Boolean(v && String(v).trim())).length;
      if (docCount === 0) {
        return {
          success: false,
          error: 'Cannot approve driver: 0 verification documents uploaded. Request documents first.',
        };
      }
    }

    const publicPatch: Record<string, any> = {
      verificationStatus: params.status,
      isVerified: isApproved,
      reviewedAt: now,
      reviewedBy: adminUser.uid,
      reviewedByName: (params.adminName || adminUser.email || 'Admin').slice(0, 160),
      updatedAt: now,
    };

    const cleanNote = (params.reason || '').trim().slice(0, 500);
    if (isApproved) {
      publicPatch.approvedAt = now;
      publicPatch.rejectionReason = '';
      publicPatch.requestedDocumentsNote = '';
      publicPatch.verificationNotes = cleanNote || 'Approved by administrator.';
    } else if (params.status === 'DOCUMENTS_REQUIRED') {
      publicPatch.isOnline = false;
      publicPatch.requestedDocumentsNote = cleanNote || 'Please upload clearer verification documents.';
    } else if (params.status === 'REJECTED' || params.status === 'SUSPENDED') {
      publicPatch.isOnline = false;
      publicPatch.rejectionReason = cleanNote || `Account marked ${params.status}.`;
    } else if (params.status === 'UNDER_REVIEW') {
      publicPatch.verificationNotes = cleanNote || 'Under review by EABAY administration.';
    }

    await updateDoc(doc(db, 'driverProfiles', params.driverUid), stripUndefinedFields(publicPatch));

    await setDoc(
      doc(db, 'users', params.driverUid, 'private', 'driver'),
      stripUndefinedFields({
        verificationStatus: params.status.toLowerCase(),
        isVerified: isApproved,
        reviewedAt: now,
        reviewedBy: adminUser.uid,
        reviewedByName: (params.adminName || adminUser.email || 'Admin').slice(0, 160),
        ...(isApproved ? { approvedAt: now, rejectionReason: '', requestedDocumentsNote: '' } : {}),
        ...(params.status === 'DOCUMENTS_REQUIRED' ? { requestedDocumentsNote: cleanNote } : {}),
        ...(params.status === 'REJECTED' || params.status === 'SUSPENDED' ? { rejectionReason: cleanNote } : {}),
        updatedAt: now,
      }),
      { merge: true }
    );

    // Sync driver verification status onto users/{driverUid} so main app & ProfileSwitcher update live
    const userSnap = await getDoc(doc(db, 'users', params.driverUid));
    const existingRoles = userSnap.exists() && Array.isArray(userSnap.data()?.roles)
      ? (userSnap.data()?.roles as string[])
      : ['customer'];
    const mergedRoles = Array.from(new Set(['customer', ...existingRoles, 'rider']));
    await setDoc(
      doc(db, 'users', params.driverUid),
      stripUndefinedFields({
        roles: mergedRoles,
        driverVerified: isApproved,
        driverVerificationStatus: params.status,
        ...(isApproved ? { approvedAt: now } : {}),
        reviewedAt: now,
        reviewedBy: adminUser.uid,
        reviewedByName: (params.adminName || adminUser.email || 'Admin').slice(0, 160),
        updatedAt: now,
      }),
      { merge: true }
    );

    const statusLabel = params.status.replace(/_/g, ' ');
    void writeMarketplaceNotification({
      recipientUid: params.driverUid,
      role: 'rider',
      type: 'DRIVER_VERIFICATION_UPDATE',
      title: `Driver Verification: ${statusLabel}`,
      message: isApproved
        ? 'Congratulations! Your EABAY Delivery driver account is approved. You can now go online and accept deliveries.'
        : params.reason?.trim() || `Your driver verification status was updated to ${statusLabel}.`,
      relatedEntityType: 'DRIVER_PROFILE',
      relatedEntityId: params.driverUid,
      priority: 'HIGH',
    });

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update driver verification status.' };
  }
}

export interface CreateDeliveryRequestInput {
  source: DeliveryRequestSource;
  requesterName: string;
  requesterWhatsapp?: string;
  customerId?: string;
  customerName?: string;
  customerWhatsapp?: string;
  merchantId?: string;
  merchantOwnerId?: string;
  merchantName?: string;
  orderId?: string;
  orderNumber?: string;
  pickupAddress: string;
  dropoffAddress: string;
  recipientName: string;
  recipientWhatsapp: string;
  itemDescription: string;
  estimatedFee: number;
  currency: string;
  preferredDriverId?: string;
}

export async function createDeliveryRequest(
  input: CreateDeliveryRequestInput
): Promise<{ success: boolean; request?: DeliveryRequest; error?: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return { success: false, error: 'Please sign in to request a delivery.' };
  }

  if (!input.pickupAddress.trim() || !input.dropoffAddress.trim()) {
    return { success: false, error: 'Pickup and dropoff addresses are required.' };
  }
  if (!input.recipientName.trim() || !input.recipientWhatsapp.trim()) {
    return { success: false, error: 'Recipient name and WhatsApp number are required.' };
  }

  const now = Date.now();
  const id = `dlv_${now}_${Math.random().toString(36).slice(2, 7)}`;
  const requestNumber = generateRequestNumber();

  const request: DeliveryRequest = {
    id,
    requestNumber,
    source: input.source,
    requesterUid: currentUser.uid,
    requesterName: input.requesterName.trim() || currentUser.displayName || 'Requester',
    requesterWhatsapp: input.requesterWhatsapp?.trim(),
    customerId: input.customerId || (input.source === 'CUSTOMER' ? currentUser.uid : undefined),
    customerName: input.customerName || input.recipientName.trim(),
    customerWhatsapp: input.customerWhatsapp || input.recipientWhatsapp.trim(),
    merchantId: input.merchantId,
    merchantOwnerId: input.merchantOwnerId,
    merchantName: input.merchantName,
    orderId: input.orderId,
    orderNumber: input.orderNumber,
    pickupAddress: input.pickupAddress.trim(),
    dropoffAddress: input.dropoffAddress.trim(),
    recipientName: input.recipientName.trim(),
    recipientWhatsapp: input.recipientWhatsapp.trim(),
    itemDescription: input.itemDescription.trim() || 'Parcel Delivery',
    estimatedFee: Number(input.estimatedFee) || 0,
    currency: input.currency || 'R',
    status: 'WAITING_FOR_DRIVER',
    preferredDriverId: input.preferredDriverId || undefined,
    timeline: [
      {
        status: 'REQUEST_SUBMITTED',
        label: 'Delivery Request Submitted',
        actorUid: currentUser.uid,
        actorName: input.requesterName.trim() || 'Requester',
        timestamp: now,
      },
      {
        status: 'WAITING_FOR_DRIVER',
        label: 'Waiting for Available Driver',
        note: input.preferredDriverId ? 'Requested preferred verified driver.' : 'Open to eligible approved drivers.',
        actorUid: currentUser.uid,
        actorName: input.requesterName.trim() || 'Requester',
        timestamp: now + 1,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, 'deliveryRequests', id), stripUndefinedFields(request));

    // Link delivery request ID back to order if requested by restaurant/shop
    if (input.orderId) {
      await updateDoc(doc(db, 'orders', input.orderId), {
        deliveryRequestId: id,
        deliveryMode: 'EABAY_PARTNER',
        updatedAt: now,
      }).catch(() => {});
    }

    // Notify chosen driver or up to 10 matching online approved drivers
    if (input.preferredDriverId) {
      void writeMarketplaceNotification({
        recipientUid: input.preferredDriverId,
        role: 'rider',
        type: 'DELIVERY_REQUEST_NEW',
        title: `New Delivery Request #${requestNumber}`,
        message: `${input.pickupAddress} → ${input.dropoffAddress} (${input.currency}${request.estimatedFee.toFixed(2)}).`,
        relatedEntityType: 'DELIVERY_REQUEST',
        relatedEntityId: id,
        priority: 'HIGH',
      });
    } else {
      const eligible = await listApprovedAvailableDrivers(input.source);
      eligible.slice(0, 10).forEach((driver) => {
        void writeMarketplaceNotification({
          recipientUid: driver.uid,
          role: 'rider',
          type: 'DELIVERY_REQUEST_NEW',
          title: `New ${input.source === 'CUSTOMER' ? 'Customer' : 'Partner'} Delivery #${requestNumber}`,
          message: `${input.pickupAddress} → ${input.dropoffAddress} (${input.currency}${request.estimatedFee.toFixed(2)}).`,
          relatedEntityType: 'DELIVERY_REQUEST',
          relatedEntityId: id,
          priority: 'HIGH',
        });
      });
    }

    return { success: true, request };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Could not submit delivery request.' };
  }
}

export async function listDeliveryRequestsForCustomer(uid: string): Promise<DeliveryRequest[]> {
  if (!uid) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'deliveryRequests'), where('requesterUid', '==', uid))
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }) as DeliveryRequest)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch {
    return [];
  }
}

export async function listDeliveryRequestsForMerchant(merchantOwnerId: string): Promise<DeliveryRequest[]> {
  if (!merchantOwnerId) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'deliveryRequests'), where('merchantOwnerId', '==', merchantOwnerId))
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }) as DeliveryRequest)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch {
    return [];
  }
}

export async function fetchDeliveryRequestByOrderId(orderId: string): Promise<DeliveryRequest | null> {
  if (!orderId) return null;
  try {
    const snap = await getDocs(
      query(collection(db, 'deliveryRequests'), where('orderId', '==', orderId))
    );
    if (snap.empty) return null;
    const items = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }) as DeliveryRequest)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return items[0] || null;
  } catch {
    return null;
  }
}

export async function listAvailableDeliveryRequestsForDriver(
  driver: DriverPublicProfile
): Promise<DeliveryRequest[]> {
  if (!canDriverReceiveRequest(driver, 'BUSINESS') && !canDriverReceiveRequest(driver, 'CUSTOMER')) {
    return [];
  }
  try {
    const snap = await getDocs(
      query(collection(db, 'deliveryRequests'), where('status', '==', 'WAITING_FOR_DRIVER'))
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }) as DeliveryRequest)
      .filter((req) => canDriverReceiveRequest(driver, req.source))
      .filter((req) => !(req.declinedByUids || []).includes(driver.uid))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch {
    return [];
  }
}

export async function rejectDeliveryRequest(
  requestId: string,
  driverUid: string
): Promise<{ success: boolean; error?: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== driverUid) {
    return { success: false, error: 'Driver authentication mismatch.' };
  }
  const reqRef = doc(db, 'deliveryRequests', requestId);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(reqRef);
      if (!snap.exists()) throw new Error('Delivery request not found.');
      const existing = snap.data() as DeliveryRequest;
      if (existing.status !== 'WAITING_FOR_DRIVER') return;
      const declined = Array.from(new Set([...(existing.declinedByUids || []), driverUid]));
      tx.update(reqRef, {
        declinedByUids: declined,
        updatedAt: Date.now(),
      });
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Could not reject delivery request.' };
  }
}

export async function listDeliveryRequestsForDriver(driverUid: string): Promise<DeliveryRequest[]> {
  if (!driverUid) return [];
  try {
    const snap = await getDocs(
      query(collection(db, 'deliveryRequests'), where('driverId', '==', driverUid))
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as any) }) as DeliveryRequest)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

export async function acceptDeliveryRequest(
  requestId: string,
  driver: DriverPublicProfile
): Promise<{ success: boolean; error?: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== driver.uid) {
    return { success: false, error: 'Driver authentication mismatch.' };
  }
  if (!driver.isVerified || driver.verificationStatus !== 'APPROVED') {
    return { success: false, error: 'Your driver account must be approved by an administrator first.' };
  }

  const now = Date.now();
  const reqRef = doc(db, 'deliveryRequests', requestId);

  try {
    let acceptedData: DeliveryRequest | null = null;

    await runTransaction(db, async (tx) => {
      const snap = await tx.get(reqRef);
      if (!snap.exists()) {
        throw new Error('Delivery request not found.');
      }
      const existing = snap.data() as DeliveryRequest;
      if (existing.status !== 'WAITING_FOR_DRIVER') {
        throw new Error('Another driver has already accepted this delivery request.');
      }
      if (!canDriverReceiveRequest(driver, existing.source)) {
        throw new Error('Your driver service arrangement does not match this request type.');
      }

      const timeline: DeliveryTimelineEntry[] = [
        ...(existing.timeline || []),
        {
          status: 'DRIVER_ACCEPTED',
          label: 'Driver Accepted Request',
          note: `${driver.fullName} (${driver.vehicleType}) accepted your delivery.`,
          actorUid: driver.uid,
          actorName: driver.fullName,
          timestamp: now,
        },
      ];

      tx.update(
        reqRef,
        stripUndefinedFields({
          status: 'DRIVER_ACCEPTED',
          driverId: driver.uid,
          driverName: driver.fullName,
          driverWhatsapp: driver.whatsapp,
          driverPhotoUrl: driver.profilePhotoUrl || '',
          driverVehicleType: driver.vehicleType,
          driverVehicleReg: driver.vehicleRegistration,
          acceptedAt: now,
          updatedAt: now,
          timeline,
        })
      );

      acceptedData = existing;
    });

    if (acceptedData) {
      const d = acceptedData as DeliveryRequest;
      // Sync linked order
      if (d.orderId) {
        await updateDoc(doc(db, 'orders', d.orderId), {
          status: 'RIDER_ASSIGNED',
          deliveryDriverName: driver.fullName,
          deliveryDriverWhatsapp: driver.whatsapp,
          deliveryDriverVehicle: `${driver.vehicleType} ${driver.vehicleRegistration}`,
          updatedAt: now,
        }).catch(() => {});
      }

      // Notify requester
      void writeMarketplaceNotification({
        recipientUid: d.requesterUid,
        role: d.source === 'CUSTOMER' ? 'customer' : d.source === 'SHOP' ? 'seller' : 'restaurant',
        type: 'DELIVERY_DRIVER_ACCEPTED',
        title: `Driver Accepted #${d.requestNumber}`,
        message: `${driver.fullName} accepted your delivery request and is preparing to head to pickup.`,
        relatedEntityType: 'DELIVERY_REQUEST',
        relatedEntityId: requestId,
        priority: 'HIGH',
      });

      // Also notify customer if merchant initiated the dispatch
      if (d.customerId && d.customerId !== d.requesterUid) {
        void writeMarketplaceNotification({
          recipientUid: d.customerId,
          role: 'customer',
          type: 'DELIVERY_DRIVER_ACCEPTED',
          title: `Driver Assigned to Your Order`,
          message: `${driver.fullName} is assigned to deliver your order from ${d.merchantName || 'the store'}.`,
          relatedEntityType: 'ORDER',
          relatedEntityId: d.orderId || requestId,
          priority: 'NORMAL',
        });
      }
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Could not accept delivery request.' };
  }
}

export async function advanceDeliveryRequestStatus(params: {
  requestId: string;
  nextStatus: DeliveryRequestStatus;
  actorUid: string;
  actorName: string;
  note?: string;
  deliveryProofUrl?: string;
}): Promise<{ success: boolean; error?: string }> {
  const now = Date.now();
  const reqRef = doc(db, 'deliveryRequests', params.requestId);

  try {
    let updatedReq: DeliveryRequest | null = null;

    await runTransaction(db, async (tx) => {
      const snap = await tx.get(reqRef);
      if (!snap.exists()) throw new Error('Delivery request not found.');
      const existing = snap.data() as DeliveryRequest;

      if (!isValidDeliveryTransition(existing.status, params.nextStatus)) {
        throw new Error(`Cannot change status from ${existing.status} to ${params.nextStatus}.`);
      }

      const timeline: DeliveryTimelineEntry[] = [
        ...(existing.timeline || []),
        {
          status: params.nextStatus,
          label: params.nextStatus.replace(/_/g, ' '),
          note: params.note,
          actorUid: params.actorUid,
          actorName: params.actorName,
          timestamp: now,
        },
      ];

      const patch: Record<string, any> = {
        status: params.nextStatus,
        timeline,
        updatedAt: now,
      };
      if (params.nextStatus === 'ITEM_COLLECTED') patch.collectedAt = now;
      if (params.nextStatus === 'DELIVERED') patch.deliveredAt = now;
      if (params.deliveryProofUrl) patch.deliveryProofUrl = params.deliveryProofUrl;

      tx.update(reqRef, stripUndefinedFields(patch));

      // Increment driver completed deliveries and earnings atomically on DELIVERED
      if (params.nextStatus === 'DELIVERED' && existing.driverId) {
        const driverRef = doc(db, 'driverProfiles', existing.driverId);
        const driverSnap = await tx.get(driverRef);
        if (driverSnap.exists()) {
          const dData = driverSnap.data() as DriverPublicProfile;
          tx.update(driverRef, {
            completedDeliveries: (dData.completedDeliveries || 0) + 1,
            totalEarnings: (dData.totalEarnings || 0) + (Number(existing.estimatedFee) || 0),
            updatedAt: now,
          });
        }
      }

      updatedReq = existing;
    });

    if (updatedReq) {
      const r = updatedReq as DeliveryRequest;
      const mappedOrderStatus = mapDeliveryStatusToOrderStatus(params.nextStatus);
      if (r.orderId && mappedOrderStatus) {
        await updateDoc(doc(db, 'orders', r.orderId), {
          status: mappedOrderStatus,
          ...(params.deliveryProofUrl ? { deliveryProofUrl: params.deliveryProofUrl } : {}),
          updatedAt: now,
        }).catch(() => {});
      }

      const statusText = params.nextStatus.replace(/_/g, ' ');
      const notifyType =
        params.nextStatus === 'ITEM_COLLECTED'
          ? 'DELIVERY_ITEM_COLLECTED'
          : params.nextStatus === 'DELIVERED'
            ? 'DELIVERY_COMPLETED'
            : 'DELIVERY_STATUS_UPDATE';

      void writeMarketplaceNotification({
        recipientUid: r.requesterUid,
        role: r.source === 'CUSTOMER' ? 'customer' : r.source === 'SHOP' ? 'seller' : 'restaurant',
        type: notifyType,
        title: `Delivery #${r.requestNumber}: ${statusText}`,
        message: `${params.actorName} updated your delivery status to ${statusText}.`,
        relatedEntityType: 'DELIVERY_REQUEST',
        relatedEntityId: params.requestId,
        priority: params.nextStatus === 'DELIVERED' ? 'HIGH' : 'NORMAL',
      });

      if (r.customerId && r.customerId !== r.requesterUid) {
        void writeMarketplaceNotification({
          recipientUid: r.customerId,
          role: 'customer',
          type: notifyType,
          title: `Order Delivery: ${statusText}`,
          message: `Your delivery from ${r.merchantName || 'the store'} is now ${statusText}.`,
          relatedEntityType: 'ORDER',
          relatedEntityId: r.orderId || params.requestId,
          priority: params.nextStatus === 'DELIVERED' ? 'HIGH' : 'NORMAL',
        });
      }
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update delivery status.' };
  }
}

export async function cancelDeliveryRequest(
  requestId: string,
  reason = 'Cancelled by requester'
): Promise<{ success: boolean; error?: string }> {
  const currentUser = auth.currentUser;
  if (!currentUser) return { success: false, error: 'Sign-in required.' };
  return advanceDeliveryRequestStatus({
    requestId,
    nextStatus: 'CANCELLED',
    actorUid: currentUser.uid,
    actorName: currentUser.displayName || currentUser.email || 'User',
    note: reason,
  });
}
