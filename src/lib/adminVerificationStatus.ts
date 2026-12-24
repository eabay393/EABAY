export type CanonicalVerificationStatus =
  | 'DRAFT'
  | 'PENDING_SUBMISSION'
  | 'PENDING_VERIFICATION'
  | 'UNDER_REVIEW'
  | 'VERIFICATION_REQUIRED'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type VerificationActionCode =
  | 'APPROVE'
  | 'REJECT'
  | 'REQUEST_DOCS'
  | 'SUSPEND'
  | 'RESTORE'
  | 'MARK_UNDER_REVIEW'
  | 'MARK_PENDING';

export interface VerificationStatusMeta {
  canonical: CanonicalVerificationStatus;
  label: string;
  shortLabel: string;
  tone: 'slate' | 'blue' | 'amber' | 'emerald' | 'rose' | 'red';
  isVerified: boolean;
  requiresOwnerAction: boolean;
}

export const VERIFICATION_STATUS_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PENDING_SUBMISSION', label: 'Pending Submission' },
  { value: 'PENDING_VERIFICATION', label: 'Pending Verification' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'VERIFICATION_REQUIRED', label: 'Additional Information Required' },
  { value: 'APPROVED', label: 'Approved / Verified' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

export function normalizeVerificationStatus(raw?: string | null): CanonicalVerificationStatus {
  const s = String(raw || '').trim().toUpperCase();
  if (s === 'APPROVED' || s === 'VERIFIED') return 'APPROVED';
  if (s === 'REJECTED') return 'REJECTED';
  if (s === 'SUSPENDED') return 'SUSPENDED';
  if (s === 'VERIFICATION_REQUIRED' || s === 'DOCUMENTS_REQUIRED' || s === 'ADDITIONAL_INFO_REQUIRED') {
    return 'VERIFICATION_REQUIRED';
  }
  if (s === 'UNDER_REVIEW') return 'UNDER_REVIEW';
  if (s === 'DRAFT') return 'DRAFT';
  if (s === 'PENDING_SUBMISSION') return 'PENDING_SUBMISSION';
  return 'PENDING_VERIFICATION';
}

export function getVerificationStatusMeta(raw?: string | null): VerificationStatusMeta {
  const canonical = normalizeVerificationStatus(raw);
  switch (canonical) {
    case 'APPROVED':
      return {
        canonical,
        label: 'Approved / Verified',
        shortLabel: 'Verified',
        tone: 'emerald',
        isVerified: true,
        requiresOwnerAction: false,
      };
    case 'UNDER_REVIEW':
      return {
        canonical,
        label: 'Under Review',
        shortLabel: 'Under Review',
        tone: 'blue',
        isVerified: false,
        requiresOwnerAction: false,
      };
    case 'VERIFICATION_REQUIRED':
      return {
        canonical,
        label: 'Additional Information Required',
        shortLabel: 'Info Required',
        tone: 'amber',
        isVerified: false,
        requiresOwnerAction: true,
      };
    case 'REJECTED':
      return {
        canonical,
        label: 'Rejected',
        shortLabel: 'Rejected',
        tone: 'rose',
        isVerified: false,
        requiresOwnerAction: true,
      };
    case 'SUSPENDED':
      return {
        canonical,
        label: 'Suspended',
        shortLabel: 'Suspended',
        tone: 'red',
        isVerified: false,
        requiresOwnerAction: false,
      };
    case 'DRAFT':
      return {
        canonical,
        label: 'Draft',
        shortLabel: 'Draft',
        tone: 'slate',
        isVerified: false,
        requiresOwnerAction: true,
      };
    case 'PENDING_SUBMISSION':
      return {
        canonical,
        label: 'Pending Submission',
        shortLabel: 'Pending Submission',
        tone: 'slate',
        isVerified: false,
        requiresOwnerAction: true,
      };
    case 'PENDING_VERIFICATION':
    default:
      return {
        canonical: 'PENDING_VERIFICATION',
        label: 'Pending Verification',
        shortLabel: 'Pending Verification',
        tone: 'slate',
        isVerified: false,
        requiresOwnerAction: false,
      };
  }
}

export function actionRequiresReason(action: VerificationActionCode): boolean {
  return action === 'REJECT' || action === 'REQUEST_DOCS';
}

export function validateVerificationActionInput(
  action: VerificationActionCode,
  reason?: string
): { valid: boolean; error?: string } {
  const clean = String(reason || '').trim();
  if (actionRequiresReason(action) && !clean) {
    return {
      valid: false,
      error:
        action === 'REJECT'
          ? 'A rejection reason is required so the business owner knows what to fix.'
          : 'Please specify which additional information or documents are required.',
    };
  }
  return { valid: true };
}

export function actionToVerificationStatus(action: VerificationActionCode): CanonicalVerificationStatus {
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

export function matchesVerificationStatusFilter(recordStatus: string, filterValue: string): boolean {
  if (!filterValue || filterValue === 'ALL') return true;
  return normalizeVerificationStatus(recordStatus) === normalizeVerificationStatus(filterValue);
}

export function isBusinessDocumentPdf(name?: string, mimeType?: string): boolean {
  if (mimeType && mimeType.toLowerCase().includes('pdf')) return true;
  return /\.pdf(?:$|\?)/i.test(String(name || ''));
}

export function isBusinessDocumentImage(name?: string, mimeType?: string): boolean {
  if (mimeType && mimeType.toLowerCase().startsWith('image/')) return true;
  return /\.(?:jpe?g|png|webp|gif)(?:$|\?)/i.test(String(name || ''));
}

export function formatDocCategoryLabel(rawType?: string): string {
  const t = String(rawType || '').trim().toUpperCase();
  if (!t) return 'Supporting Document';
  if (t.includes('NATIONAL_ID') || t.includes('OWNER_ID') || t.includes('PASSPORT') || t.includes('IDENTITY') || t === 'ID') {
    return 'Identification Document';
  }
  if (t.includes('TRADE') || t.includes('LICENSE') || t.includes('REGISTRATION') || t === 'BUSINESSREG') {
    return 'Commercial Registration / License';
  }
  if (t.includes('TAX') || t.includes('TIN') || t.includes('VAT')) {
    return 'Tax Certificate (TIN / VAT)';
  }
  if (t.includes('HEALTH') || t.includes('HYGIENE') || t.includes('FOOD')) {
    return 'Health & Food Safety Certificate';
  }
  if (t.includes('LOGO')) return 'Business Logo';
  if (t.includes('BANNER') || t.includes('COVER')) return 'Business Cover Banner';
  if (t.includes('ADDRESS')) return 'Proof of Address';
  if (t.includes('VEHICLE') || t.includes('INSURANCE')) return 'Vehicle & Insurance Document';
  return t.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatDateTimeLabel(ts?: number | null): string {
  if (!ts || !Number.isFinite(ts) || ts <= 0) return '—';
  try {
    return new Date(ts).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}
