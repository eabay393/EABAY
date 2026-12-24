/**
 * Pure verification status helpers (no Firebase imports so Node unit tests can run cleanly).
 *
 * Core security/display invariant:
 *   A verified badge/icon is shown ONLY when the authoritative record explicitly
 *   reflects APPROVED or VERIFIED status AND is not flagged as pending, under review,
 *   documents required, rejected, or suspended.
 */

export type CanonicalVerificationStatus =
  | 'APPROVED'
  | 'PENDING_VERIFICATION'
  | 'UNDER_REVIEW'
  | 'DOCUMENTS_REQUIRED'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'UNVERIFIED';

const NON_VERIFIED_STATUSES = new Set([
  'PENDING',
  'PENDING_SUBMISSION',
  'PENDING_VERIFICATION',
  'APPLICATION_RECEIVED',
  'UNDER_REVIEW',
  'VERIFICATION_REQUIRED',
  'DOCUMENTS_REQUIRED',
  'REJECTED',
  'SUSPENDED',
  'DRAFT',
  'INACTIVE',
  'UNVERIFIED',
]);

const VERIFIED_STATUSES = new Set(['APPROVED', 'VERIFIED']);

export function normalizeVerificationStatus(
  rawStatus?: string | null,
  isVerifiedFlag?: boolean
): CanonicalVerificationStatus {
  const upper = String(rawStatus || '').trim().toUpperCase();

  if (upper === 'APPROVED' || upper === 'VERIFIED') {
    return 'APPROVED';
  }
  if (upper === 'REJECTED') return 'REJECTED';
  if (upper === 'SUSPENDED') return 'SUSPENDED';
  if (upper === 'DOCUMENTS_REQUIRED' || upper === 'VERIFICATION_REQUIRED') {
    return 'DOCUMENTS_REQUIRED';
  }
  if (upper === 'UNDER_REVIEW') return 'UNDER_REVIEW';
  if (
    upper === 'PENDING' ||
    upper === 'PENDING_SUBMISSION' ||
    upper === 'PENDING_VERIFICATION' ||
    upper === 'APPLICATION_RECEIVED'
  ) {
    return 'PENDING_VERIFICATION';
  }

  // Only fall back to boolean flag when there is no contradictory status string
  if (isVerifiedFlag === true && !NON_VERIFIED_STATUSES.has(upper)) {
    return 'APPROVED';
  }
  return 'UNVERIFIED';
}

/**
 * Strict check used before displaying ANY verified checkmark or TrustBadge.
 * Returns false for PENDING, UNDER_REVIEW, DOCUMENTS_REQUIRED, REJECTED, SUSPENDED, or empty.
 */
export function isRecordVerified(
  rawStatus?: string | null,
  isVerifiedFlag?: boolean
): boolean {
  const upper = String(rawStatus || '').trim().toUpperCase();
  if (upper && NON_VERIFIED_STATUSES.has(upper)) {
    return false;
  }
  if (VERIFIED_STATUSES.has(upper)) {
    return isVerifiedFlag !== false;
  }
  return isVerifiedFlag === true && upper === '';
}

export interface ProfileVerificationSubject {
  isVerified?: boolean;
  verificationStatus?: string;
  status?: string;
  driverVerified?: boolean;
  driverVerificationStatus?: string;
}

/**
 * Resolves independent verification state for a specific profile role under one Firebase UID.
 */
export function resolveProfileVerificationState(params: {
  role: 'customer' | 'restaurant' | 'seller' | 'hotel' | 'rider' | string;
  user?: ProfileVerificationSubject | null;
  entityStatus?: string | null;
  entityIsVerified?: boolean;
}): { isVerified: boolean; status: CanonicalVerificationStatus } {
  const role = String(params.role || 'customer').toLowerCase();

  if (role === 'rider' || role === 'driver') {
    const raw = params.entityStatus ?? params.user?.driverVerificationStatus;
    const flag =
      params.entityIsVerified !== undefined
        ? params.entityIsVerified
        : params.user?.driverVerified;
    const verified = isRecordVerified(raw, flag);
    return {
      isVerified: verified,
      status: normalizeVerificationStatus(raw, verified),
    };
  }

  if (role === 'restaurant' || role === 'seller' || role === 'hotel') {
    const raw = params.entityStatus;
    const verified = isRecordVerified(raw, params.entityIsVerified);
    return {
      isVerified: verified,
      status: normalizeVerificationStatus(raw, verified),
    };
  }

  // Customer / general account verification — strictly driven by users/{uid}
  const raw = params.user?.verificationStatus || params.user?.status;
  const verified = isRecordVerified(raw, params.user?.isVerified);
  return {
    isVerified: verified,
    status: normalizeVerificationStatus(raw, verified),
  };
}

export function getVerificationBadgeLabel(status: CanonicalVerificationStatus): string {
  switch (status) {
    case 'APPROVED':
      return 'Verified';
    case 'PENDING_VERIFICATION':
      return 'Pending Verification';
    case 'UNDER_REVIEW':
      return 'Under Review';
    case 'DOCUMENTS_REQUIRED':
      return 'Documents Required';
    case 'REJECTED':
      return 'Rejected';
    case 'SUSPENDED':
      return 'Suspended';
    default:
      return 'Unverified';
  }
}

export interface VerificationDocRef {
  id?: string;
  fileId?: string;
  url?: string;
  type?: string;
  name?: string;
  status?: string;
  uploadedAt?: number;
  [key: string]: any;
}

/**
 * Counts only genuine verification documents that carry a real stored reference (`url` or `fileId`).
 * Placeholder or empty records never count toward approval requirements.
 */
export function hasValidDocumentReference(docRef?: VerificationDocRef | null): boolean {
  if (!docRef || typeof docRef !== 'object') return false;
  const url = typeof docRef.url === 'string' ? docRef.url.trim() : '';
  const fileId = typeof docRef.fileId === 'string' ? docRef.fileId.trim() : '';
  return Boolean(url || fileId);
}

export function countValidVerificationDocuments(
  docs?: Array<VerificationDocRef | null | undefined> | null
): number {
  if (!Array.isArray(docs)) return 0;
  const seen = new Set<string>();
  for (const d of docs) {
    if (!hasValidDocumentReference(d)) continue;
    const key =
      (typeof d?.fileId === 'string' && d.fileId.trim()) ||
      (typeof d?.url === 'string' && d.url.trim()) ||
      (typeof d?.id === 'string' && d.id.trim()) ||
      `${d?.type || ''}-${d?.name || ''}`;
    if (key) seen.add(key);
  }
  return seen.size;
}

export function mergeVerificationDocuments<T extends VerificationDocRef>(
  ...lists: Array<Array<T | null | undefined> | null | undefined>
): T[] {
  const byKey = new Map<string, T>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const raw of list) {
      if (!raw || typeof raw !== 'object') continue;
      if (!hasValidDocumentReference(raw)) continue;
      const key =
        (typeof raw.fileId === 'string' && raw.fileId.trim()) ||
        (typeof raw.id === 'string' && raw.id.trim()) ||
        (typeof raw.url === 'string' && raw.url.trim()) ||
        `${raw.type || 'DOC'}-${raw.name || 'file'}`;
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, raw);
      } else {
        byKey.set(key, {
          ...existing,
          ...raw,
          fileId: raw.fileId || existing.fileId,
          url: raw.url || existing.url,
          name: raw.name || existing.name,
          uploadedAt: Math.max(Number(existing.uploadedAt) || 0, Number(raw.uploadedAt) || 0) || undefined,
        });
      }
    }
  }
  return Array.from(byKey.values());
}

/**
 * Returns true when `remote` should win over `local` for verification status fields.
 * Prevents stale SQLite or cached snapshots from reverting a newer admin decision.
 */
export function shouldPreferRemoteVerification(
  local?: { reviewedAt?: number; approvedAt?: number; updatedAt?: number; status?: string } | null,
  remote?: { reviewedAt?: number; approvedAt?: number; updatedAt?: number; status?: string } | null
): boolean {
  if (!remote || !remote.status) return false;
  if (!local || !local.status) return true;
  const localTs = Math.max(Number(local.reviewedAt) || 0, Number(local.approvedAt) || 0);
  const remoteTs = Math.max(Number(remote.reviewedAt) || 0, Number(remote.approvedAt) || 0);
  if (localTs > 0 || remoteTs > 0) {
    return remoteTs >= localTs;
  }
  const localUpd = Number(local.updatedAt) || 0;
  const remoteUpd = Number(remote.updatedAt) || 0;
  if (localUpd > 0 || remoteUpd > 0) {
    return remoteUpd >= localUpd;
  }
  return true;
}

