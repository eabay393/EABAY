import { doc, getDoc, setDoc } from './firebase';
import { db } from './firebase';
import { getAuthHeaders } from './authHeaders';
import {
  countValidVerificationDocuments,
  mergeVerificationDocuments,
  type VerificationDocRef,
} from './verificationStatus';

export type VerificationActionType =
  | 'APPROVE'
  | 'REJECT'
  | 'REQUEST_DOCS'
  | 'SUSPEND'
  | 'RESTORE'
  | 'MARK_UNDER_REVIEW'
  | 'MARK_PENDING';

export interface AdminVerificationActionInput {
  businessId: string;
  businessType: string;
  businessName: string;
  ownerId?: string;
  email?: string;
  logoUrl?: string;
  coverUrl?: string;
  documents?: VerificationDocRef[];
  action: VerificationActionType;
  reason?: string;
  adminUid?: string;
  adminLabel?: string;
}

export interface AdminVerificationActionResult {
  ok: boolean;
  status: string;
  isVerified: boolean;
  ownerId?: string;
  reviewedAt?: number;
  documentCount?: number;
  backendSaved: boolean;
  firestoreSaved: boolean;
  ownerProfileSaved: boolean;
  notificationSent: boolean;
  error?: string;
  warning?: string;
}

function formatFirestoreError(err: any): string {
  const code = err?.code ? `[${err.code}] ` : '';
  return `${code}${err?.message || 'Permission denied or write failed'}`;
}

export function actionToStatus(action: VerificationActionType): string {
  switch (action) {
    case 'APPROVE':
    case 'RESTORE':
      return 'APPROVED';
    case 'REJECT':
      return 'REJECTED';
    case 'REQUEST_DOCS':
      return 'VERIFICATION_REQUIRED';
    case 'SUSPEND':
      return 'SUSPENDED';
    case 'MARK_PENDING':
      return 'PENDING_VERIFICATION';
    case 'MARK_UNDER_REVIEW':
    default:
      return 'UNDER_REVIEW';
  }
}

export function statusToPrivateVerificationStatus(status: string): string {
  const upper = String(status || '').trim().toUpperCase();
  if (upper === 'APPROVED' || upper === 'VERIFIED') return 'verified';
  if (upper === 'REJECTED') return 'rejected';
  if (upper === 'SUSPENDED') return 'suspended';
  if (upper === 'PENDING_VERIFICATION' || upper === 'PENDING' || upper === 'PENDING_SUBMISSION') {
    return 'pending';
  }
  return 'under_review';
}

export async function gatherAuthoritativeVerificationDocuments(params: {
  ownerId?: string;
  businessId?: string;
  collectionName?: 'restaurants' | 'shops' | 'hotels';
  includeServer?: boolean;
  existingDocs?: VerificationDocRef[];
}): Promise<{ documents: VerificationDocRef[]; count: number; readErrors: string[] }> {
  const lists: Array<VerificationDocRef[]> = [];
  const readErrors: string[] = [];

  if (Array.isArray(params.existingDocs) && params.existingDocs.length > 0) {
    lists.push(params.existingDocs);
  }

  const isValidId = (id?: string) =>
    Boolean(id && id.length <= 128 && /^[a-zA-Z0-9_\-:.]+$/.test(id) && !id.startsWith('demo-'));

  if (isValidId(params.ownerId)) {
    const uid = params.ownerId!.trim();
    const privateDocNames: Array<'business' | 'driver' | 'verification'> = ['business', 'driver', 'verification'];
    const snaps = await Promise.all(
      privateDocNames.map((name) =>
        getDoc(doc(db, 'users', uid, 'private', name)).catch((err) => {
          readErrors.push(`private/${name}: ${formatFirestoreError(err)}`);
          return null;
        })
      )
    );
    for (const snap of snaps) {
      if (!snap || !snap.exists()) continue;
      const d = snap.data() as Record<string, any>;
      if (Array.isArray(d.verificationDocuments)) {
        lists.push(d.verificationDocuments);
      }
      // Driver KYC slots stored individually in users/{uid}/private/driver
      if (d.idDocumentUrl || d.idDocumentFileId) {
        lists.push([
          {
            id: d.idDocumentFileId || `driver-id-${uid}`,
            fileId: d.idDocumentFileId,
            url: d.idDocumentUrl,
            type: 'NATIONAL_ID',
            name: d.idDocumentName || 'ID Document',
          },
        ]);
      }
      if (d.drivingLicenseUrl || d.drivingLicenseFileId) {
        lists.push([
          {
            id: d.drivingLicenseFileId || `driver-lic-${uid}`,
            fileId: d.drivingLicenseFileId,
            url: d.drivingLicenseUrl,
            type: 'DRIVING_LICENSE',
            name: d.drivingLicenseName || 'Driving Licence',
          },
        ]);
      }
      if (d.vehicleDocumentUrl || d.vehicleDocumentFileId) {
        lists.push([
          {
            id: d.vehicleDocumentFileId || `driver-veh-${uid}`,
            fileId: d.vehicleDocumentFileId,
            url: d.vehicleDocumentUrl,
            type: 'VEHICLE_DOCUMENT',
            name: d.vehicleDocumentName || 'Vehicle Document',
          },
        ]);
      }
    }
  }

  if (params.collectionName && isValidId(params.businessId)) {
    const bizSnap = await getDoc(doc(db, params.collectionName, params.businessId!.trim())).catch((err) => {
      readErrors.push(`${params.collectionName}/${params.businessId}: ${formatFirestoreError(err)}`);
      return null;
    });
    if (bizSnap?.exists()) {
      const b = bizSnap.data() as Record<string, any>;
      if (Array.isArray(b.verificationDocuments)) {
        lists.push(b.verificationDocuments);
      }
    }
  }

  if (params.includeServer !== false && isValidId(params.businessId)) {
    const srv = await fetchVerificationStatusFromServer(params.businessId!.trim());
    if (srv && Array.isArray(srv.documents)) {
      lists.push(srv.documents);
    }
  }

  const merged = mergeVerificationDocuments(...lists);
  return {
    documents: merged,
    count: countValidVerificationDocuments(merged),
    readErrors,
  };
}

export async function executeAdminVerificationAction(
  input: AdminVerificationActionInput
): Promise<AdminVerificationActionResult> {
  const newStatus = actionToStatus(input.action);
  // Firestore rules enforce rejectionReason.size() <= 500
  const cleanReason = (input.reason || '').trim().slice(0, 500);
  const isApproved = newStatus === 'APPROVED';
  const now = Date.now();

  if ((input.action === 'REJECT' || input.action === 'REQUEST_DOCS') && !cleanReason) {
    return {
      ok: false,
      status: newStatus,
      isVerified: false,
      backendSaved: false,
      firestoreSaved: false,
      ownerProfileSaved: false,
      notificationSent: false,
      error: `Please enter a reason before selecting ${input.action.replace(/_/g, ' ')}.`,
    };
  }

  const normalizedType = String(input.businessType || 'RESTAURANT').toUpperCase();
  const isValidFirestoreId = (id?: string) =>
    Boolean(id && id.length <= 128 && /^[a-zA-Z0-9_\-:.]+$/.test(id) && !id.startsWith('demo-'));

  const collectionName =
    normalizedType === 'SELLER' || normalizedType === 'SHOP' || normalizedType === 'GROCERY'
      ? 'shops'
      : normalizedType === 'HOTEL'
        ? 'hotels'
        : 'restaurants';

  let resolvedOwnerId = isValidFirestoreId(input.ownerId) ? input.ownerId!.trim() : '';
  let firestoreSaved = false;
  let ownerProfileSaved = false;
  let notificationSent = false;
  let backendSaved = false;
  const warnings: string[] = [];
  const criticalErrors: string[] = [];

  // Resolve ownerId directly from the authoritative business document if missing.
  if (isValidFirestoreId(input.businessId) && !resolvedOwnerId) {
    try {
      const existingBizSnap = await getDoc(doc(db, collectionName, input.businessId));
      if (existingBizSnap.exists()) {
        const data = existingBizSnap.data() as Record<string, any>;
        if (typeof data.ownerId === 'string' && isValidFirestoreId(data.ownerId)) {
          resolvedOwnerId = data.ownerId;
        }
      }
    } catch (err: any) {
      warnings.push(`Could not read ${collectionName}/${input.businessId}: ${formatFirestoreError(err)}`);
    }
  }

  // Strictly block APPROVE / RESTORE when 0 valid verification documents exist.
  let verifiedFileIds: string[] = [];
  let documentCount = 0;
  if (isApproved) {
    const docCheck = await gatherAuthoritativeVerificationDocuments({
      ownerId: resolvedOwnerId || undefined,
      businessId: input.businessId,
      collectionName,
      includeServer: true,
      existingDocs: input.documents,
    });
    documentCount = docCheck.count;
    verifiedFileIds = docCheck.documents
      .map((d) => (typeof d.fileId === 'string' ? d.fileId.trim() : ''))
      .filter((fid) => Boolean(fid && /^f_[a-z0-9_]+$/i.test(fid)));

    if (docCheck.count === 0) {
      const extraHint =
        docCheck.readErrors.length > 0
          ? ` (Note: ${docCheck.readErrors.join('; ')})`
          : '';
      return {
        ok: false,
        status: 'UNDER_REVIEW',
        isVerified: false,
        ownerId: resolvedOwnerId || undefined,
        documentCount: 0,
        backendSaved: false,
        firestoreSaved: false,
        ownerProfileSaved: false,
        notificationSent: false,
        error: `Cannot approve ${input.businessName}: 0 verification documents uploaded. Ask the owner to upload at least 1 document before approving.${extraHint}`,
      };
    }
  }

  // 1. Update Firestore business document (enforced by isAdmin() in firestore.rules)
  if (isValidFirestoreId(input.businessId)) {
    const bizRef = doc(db, collectionName, input.businessId);
    const bizPatch: Record<string, any> = {
      status: newStatus,
      verificationStatus: newStatus,
      isVerified: isApproved,
      isPublished: isApproved,
      updatedAt: now,
      reviewedAt: now,
      ...(input.adminUid ? { reviewedBy: input.adminUid } : {}),
      ...(input.adminLabel ? { reviewedByName: input.adminLabel.slice(0, 160) } : {}),
    };
    if (isApproved) {
      bizPatch.approvedAt = now;
      bizPatch.rejectionReason = '';
      bizPatch.requestedDocumentsNote = '';
      bizPatch.verificationNotes = cleanReason || 'Approved by EABAY administrator.';
    } else if (input.action === 'REJECT' || input.action === 'SUSPEND') {
      bizPatch.isOpen = false;
      bizPatch.rejectionReason = cleanReason || 'Application did not meet verification requirements.';
      bizPatch.verificationNotes = bizPatch.rejectionReason;
    } else if (input.action === 'REQUEST_DOCS') {
      bizPatch.isOpen = false;
      bizPatch.verificationNotes = cleanReason;
      bizPatch.requestedDocumentsNote = cleanReason;
    } else {
      bizPatch.isOpen = false;
      bizPatch.rejectionReason = '';
      bizPatch.verificationNotes =
        cleanReason ||
        (input.action === 'MARK_PENDING'
          ? 'Reopened for verification resubmission by administrator.'
          : 'Application marked under review by administrator.');
    }

    try {
      await setDoc(bizRef, bizPatch, { merge: true });
      firestoreSaved = true;
    } catch (err: any) {
      criticalErrors.push(
        `Could not update ${collectionName}/${input.businessId} in Firestore: ${formatFirestoreError(err)}`
      );
    }
  }

  // 2. Sync owner user profile & private business record when ownerId is known
  if (isValidFirestoreId(resolvedOwnerId)) {
    try {
      const ownerPatch: Record<string, any> = {
        status: newStatus,
        verificationStatus: newStatus,
        isVerified: isApproved,
        reviewedAt: now,
        ...(input.adminUid ? { reviewedBy: input.adminUid } : {}),
        ...(input.adminLabel ? { reviewedByName: input.adminLabel.slice(0, 160) } : {}),
        ...(isApproved
          ? { isOpen: true, approvedAt: now, rejectionReason: '' }
          : { isOpen: false }),
        ...(input.action === 'REJECT' || input.action === 'SUSPEND'
          ? { rejectionReason: cleanReason || 'Application did not meet verification requirements.' }
          : { rejectionReason: '' }),
        updatedAt: now,
      };
      await setDoc(doc(db, 'users', resolvedOwnerId), ownerPatch, { merge: true });
      ownerProfileSaved = true;

      try {
        await setDoc(
          doc(db, 'users', resolvedOwnerId, 'private', 'business'),
          {
            verificationStatus: statusToPrivateVerificationStatus(newStatus),
            isVerified: isApproved,
            publishingEnabled: isApproved,
            rejectionReason:
              input.action === 'REJECT' || input.action === 'SUSPEND' ? cleanReason || null : null,
            requestedDocumentsNote: input.action === 'REQUEST_DOCS' ? cleanReason || null : null,
            reviewedAt: now,
            ...(isApproved ? { approvedAt: now } : {}),
            ...(input.adminUid ? { reviewedBy: input.adminUid } : {}),
            ...(input.adminLabel ? { reviewedByName: input.adminLabel.slice(0, 160) } : {}),
            updatedAt: now,
          },
          { merge: true }
        );
      } catch (err: any) {
        criticalErrors.push(
          `Could not update users/${resolvedOwnerId}/private/business: ${formatFirestoreError(err)}`
        );
      }
    } catch (err: any) {
      criticalErrors.push(
        `Could not sync user profile users/${resolvedOwnerId} in Firestore: ${formatFirestoreError(err)}`
      );
    }

    // 3. Create real Firestore notification for the owner (only after primary write didn't fail)
    if (criticalErrors.length === 0) {
      const titleMap: Record<VerificationActionType, string> = {
        APPROVE: `Business Approved: ${input.businessName}`,
        RESTORE: `Business Restored: ${input.businessName}`,
        REJECT: `Application Rejected: ${input.businessName}`,
        REQUEST_DOCS: `Documents Requested: ${input.businessName}`,
        SUSPEND: `Account Suspended: ${input.businessName}`,
        MARK_UNDER_REVIEW: `Under Review: ${input.businessName}`,
        MARK_PENDING: `Resubmission Enabled: ${input.businessName}`,
      };
      const msgMap: Record<VerificationActionType, string> = {
        APPROVE: `${input.businessName} has been verified and approved by EABAY. Your storefront can now go live and accept customer orders.`,
        RESTORE: `${input.businessName} has been restored to approved status.`,
        REJECT: `Your application for ${input.businessName} was rejected. Reason: ${cleanReason}`,
        REQUEST_DOCS: `Additional verification documents are requested for ${input.businessName}. Note: ${cleanReason}`,
        SUSPEND: `${input.businessName} has been suspended. Reason: ${cleanReason || 'Compliance review.'}`,
        MARK_UNDER_REVIEW: `${input.businessName} is now under review by our verification team.`,
        MARK_PENDING: `${input.businessName} has been moved back to pending verification so you can resubmit updated documents.`,
      };
      const notifId = `notif-${now}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        await setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          userId: resolvedOwnerId,
          role: normalizedType === 'SELLER' ? 'seller' : normalizedType.toLowerCase(),
          type: isApproved ? 'BUSINESS_APPROVED' : input.action === 'REJECT' ? 'BUSINESS_REJECTED' : 'SYSTEM',
          title: titleMap[input.action],
          message: msgMap[input.action],
          relatedEntityType: 'BUSINESS',
          relatedEntityId: input.businessId,
          priority: input.action === 'REJECT' || input.action === 'SUSPEND' ? 'HIGH' : 'NORMAL',
          read: false,
          createdAt: now,
          updatedAt: now,
        });
        notificationSent = true;
      } catch (err: any) {
        warnings.push(`Owner notification warning: ${formatFirestoreError(err)}`);
      }
    }
  } else {
    warnings.push('Owner UID was missing — linked business updated without owner user profile sync.');
  }

  // 4. Persist action, audit log & notification backup to server SQLite (only if Firestore didn't fail critically)
  if (criticalErrors.length === 0) {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/verification/action', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          businessId: input.businessId,
          businessType: normalizedType,
          businessName: input.businessName,
          ownerId: resolvedOwnerId || '',
          email: input.email || '',
          logoUrl: input.logoUrl || '',
          coverUrl: input.coverUrl || '',
          action: input.action,
          reason: cleanReason,
          ...(verifiedFileIds.length > 0 ? { verifiedFileIds } : {}),
        }),
      });
      if (res.ok) {
        backendSaved = true;
        if (!notificationSent && resolvedOwnerId) {
          notificationSent = true;
        }
      } else {
        const data = await res.json().catch(() => ({}));
        warnings.push(`Backend queue sync error (${res.status}): ${data?.error || 'Request rejected'}`);
      }
    } catch (err: any) {
      warnings.push(`Backend persistence warning: ${err?.message || 'Network error'}`);
    }
  }

  const hasCriticalFirestoreFailure = criticalErrors.length > 0;
  const ok = !hasCriticalFirestoreFailure && (firestoreSaved || ownerProfileSaved || backendSaved);
  return {
    ok,
    status: newStatus,
    isVerified: isApproved,
    ownerId: resolvedOwnerId || undefined,
    reviewedAt: ok ? now : undefined,
    documentCount,
    backendSaved,
    firestoreSaved,
    ownerProfileSaved,
    notificationSent,
    error: ok
      ? undefined
      : [...criticalErrors, ...warnings].join(' | ') || 'Could not save verification decision.',
    warning: ok && warnings.length > 0 ? warnings.join(' | ') : undefined,
  };
}

export async function submitBusinessVerificationToServer(payload: {
  businessId: string;
  businessType: string;
  businessName: string;
  ownerName?: string;
  email?: string;
  phone?: string;
  country?: string;
  countryCode?: string;
  region?: string;
  city?: string;
  address?: string;
  registrationNumber?: string;
  businessRegistrationNumber?: string;
  idCountryOfIssue?: string;
  idType?: string;
  idNumber?: string;
  taxNumber?: string;
  supportingNotes?: string;
  logoUrl?: string;
  coverUrl?: string;
  documents?: Array<{
    id: string;
    type: string;
    name: string;
    url?: string;
    fileId?: string;
    uploadedAt?: number;
  }>;
}): Promise<{ ok: boolean; status?: string; error?: string }> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch('/api/verification/submit', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data?.error || `Could not submit verification (${res.status})` };
    }
    return { ok: true, status: data.status || 'UNDER_REVIEW' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network error submitting verification' };
  }
}

export async function fetchVerificationStatusFromServer(businessId: string): Promise<{
  status?: string;
  rejectionReason?: string;
  notes?: string;
  reviewedAt?: number;
  reviewedBy?: string;
  reviewedByName?: string;
  approvedAt?: number;
  logoUrl?: string;
  coverUrl?: string;
  documents?: any[];
} | null> {
  if (!businessId) return null;
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/verification/status/${encodeURIComponent(businessId)}`, { headers });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
