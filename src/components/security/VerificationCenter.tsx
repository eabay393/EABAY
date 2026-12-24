import React, { useEffect, useState } from 'react';
import {
  ShieldCheck, ShieldAlert, FileText, Upload, CheckCircle2, Clock,
  AlertTriangle, XCircle, Lock, RefreshCw, Eye, Download, Trash2
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';
import { TrustBadge } from '../common/TrustBadge';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { submitBusinessVerificationToServer } from '../../lib/adminVerificationService';
import { doc, getDoc, setDoc } from '../../lib/firebase';
import { db } from '../../lib/firebase';
import {
  INTERNATIONAL_COUNTRIES,
  OWNER_ID_TYPE_OPTIONS,
  OwnerIdOptionValue,
  validateInternationalIdNumber,
} from '../../lib/businessIdOptions';

import {
  ProtectedDocumentPreviewModal,
  type ProtectedDocumentPreviewItem,
} from '../common/ProtectedDocumentPreviewModal';
import { formatDateTimeLabel } from '../../lib/adminVerificationStatus';

export interface VerificationCenterProps {
  businessId: string;
  businessName: string;
  businessType: 'RESTAURANT' | 'SELLER' | 'HOTEL' | 'SERVICE' | 'EMPLOYER' | 'PRINTING' | 'RIDER';
  currentStatus: 'APPLICATION_RECEIVED' | 'UNDER_REVIEW' | 'VERIFICATION_REQUIRED' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  rejectionReason?: string;
  approvedAt?: number;
  onStatusUpdate?: (newStatus: string) => void;
}

interface ComplianceDocItem {
  key: string;
  title: string;
  description: string;
  required: boolean;
  status: 'MISSING' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  submittedName?: string;
  submittedDate?: string;
  submittedUrl?: string;
  submittedFileId?: string;
}

export const VerificationCenter: React.FC<VerificationCenterProps> = ({
  businessId,
  businessName,
  businessType,
  currentStatus,
  rejectionReason,
  approvedAt,
  onStatusUpdate
}) => {
  const { language, addAuditLog, user } = useAppStore();
  const { t } = useTranslation(language);

  const getInitialDocs = (): ComplianceDocItem[] => {
    const isRider = businessType === 'RIDER';
    const isFood = businessType === 'RESTAURANT';

    const baseDocs: ComplianceDocItem[] = [
      {
        key: 'trade_license',
        title: isRider ? 'National Driver License' : 'Commercial Trade License',
        description: isRider
          ? 'Valid unexpired motorcycle or light vehicle license'
          : 'Optional commercial trade license if issued in your jurisdiction',
        required: isRider,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING',
      },
      {
        key: 'business_registration',
        title: 'Business Registration Certificate',
        description: 'Optional company incorporation or business registration certificate',
        required: false,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING',
      },
      {
        key: 'owner_id',
        title: 'Owner Government ID / Passport / Residence Permit',
        description: 'Optional file scan matching your identification number below',
        required: false,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING',
      },
      {
        key: 'tax_number',
        title: 'Tax Identification Number (TIN) Certificate',
        description: 'Optional tax authority registration or VAT certificate',
        required: false,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING',
      },
      {
        key: 'supporting_doc',
        title: 'Supporting Business Document',
        description: 'Optional utility bill, lease agreement, or bank confirmation letter',
        required: false,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING',
      },
    ];

    if (isFood) {
      baseDocs.splice(2, 0, {
        key: 'health_hygiene',
        title: 'Health & Food Safety Certificate',
        description: 'Optional food premises inspection & hygiene clearance (may be requested by admin)',
        required: false,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING',
      });
    }

    if (isRider) {
      baseDocs.push({
        key: 'vehicle_insurance',
        title: 'Vehicle Roadworthiness & Insurance',
        description: 'Delivery insurance and registered vehicle license disk',
        required: false,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING',
      });
    }

    return baseDocs;
  };

  const [documents, setDocuments] = useState<ComplianceDocItem[]>(getInitialDocs());
  const [selectedDocKey, setSelectedDocKey] = useState<string>('owner_id');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [savingIdentity, setSavingIdentity] = useState<boolean>(false);
  const [identityFeedback, setIdentityFeedback] = useState<string | null>(null);
  const [localStatus, setLocalStatus] = useState(currentStatus);
  const [previewDoc, setPreviewDoc] = useState<ProtectedDocumentPreviewItem | null>(null);

  // Private owner identification & optional tax/registration metadata
  const [idCountryOfIssue, setIdCountryOfIssue] = useState<string>(user?.country || 'Ethiopia');
  const [idType, setIdType] = useState<OwnerIdOptionValue>('NATIONAL_ID');
  const [idNumber, setIdNumber] = useState<string>('');
  const [taxNumber, setTaxNumber] = useState<string>('');
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState<string>('');

  useEffect(() => {
    setLocalStatus(currentStatus);
  }, [currentStatus]);

  // Load existing private business identification metadata and previously uploaded docs
  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid, 'private', 'business'));
        if (!active || !snap.exists()) return;
        const data = snap.data() as any;
        if (data.idCountryOfIssue) setIdCountryOfIssue(String(data.idCountryOfIssue));
        if (data.idType) setIdType(String(data.idType) as OwnerIdOptionValue);
        if (data.idNumber) setIdNumber(String(data.idNumber));
        if (data.taxNumber) setTaxNumber(String(data.taxNumber));
        if (data.businessRegistrationNumber) setBusinessRegistrationNumber(String(data.businessRegistrationNumber));

        if (Array.isArray(data.verificationDocuments) && data.verificationDocuments.length > 0) {
          const uploadedDocs = data.verificationDocuments as Array<any>;
          setDocuments(prev =>
            prev.map(item => {
              const match = uploadedDocs.find(u => {
                const tUpper = String(u.type || '').toUpperCase();
                if (item.key === 'trade_license' && (tUpper.includes('TRADE') || tUpper.includes('LICENSE'))) return true;
                if (item.key === 'business_registration' && tUpper.includes('REGISTRATION')) return true;
                if (item.key === 'owner_id' && (tUpper.includes('ID') || tUpper.includes('IDENTITY') || tUpper.includes('PASSPORT'))) return true;
                if (item.key === 'tax_number' && tUpper.includes('TAX')) return true;
                if (item.key === 'supporting_doc' && tUpper.includes('SUPPORT')) return true;
                if (item.key === 'health_hygiene' && tUpper.includes('HEALTH')) return true;
                if (item.key === 'vehicle_insurance' && tUpper.includes('VEHICLE')) return true;
                return tUpper === item.key.toUpperCase();
              });
              if (!match) return item;
              return {
                ...item,
                status: match.status || 'PENDING',
                submittedName: match.name,
                submittedUrl: match.url,
                submittedFileId: match.fileId || match.id,
                submittedDate: match.uploadedAt ? new Date(match.uploadedAt).toLocaleDateString() : undefined,
              };
            })
          );
        }
      } catch (err: any) {
        if (!active) return;
        const code = err?.code ? `[${err.code}] ` : '';
        if (err?.code !== 'not-found') {
          setUploadError(`Could not load existing verification records: ${code}${err?.message || 'Permission denied.'}`);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const handleSavePrivateIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setIdentityFeedback(null);
    setUploadError(null);
    const err = validateInternationalIdNumber(idNumber);
    if (err) {
      setUploadError(err);
      return;
    }
    if (!user?.uid) {
      setUploadError('Please sign in to save your identification details.');
      return;
    }
    setSavingIdentity(true);
    try {
      const now = Date.now();
      const docsPayload = documents
        .filter(d => Boolean(d.submittedUrl || d.submittedFileId))
        .map(d => ({
          id: d.submittedFileId || `doc-${d.key}-${now}`,
          type: d.key.toUpperCase(),
          name: d.submittedName || d.title,
          url: d.submittedUrl,
          fileId: d.submittedFileId,
          status: 'PENDING' as const,
          uploadedAt: now,
        }));

      await setDoc(
        doc(db, 'users', user.uid, 'private', 'business'),
        {
          businessId,
          businessType,
          businessName,
          idCountryOfIssue,
          idType,
          idNumber: idNumber.trim(),
          taxNumber: taxNumber.trim() || null,
          businessRegistrationNumber: businessRegistrationNumber.trim() || null,
          verificationDocuments: docsPayload,
          updatedAt: now,
        },
        { merge: true }
      );

      const serverSync = await submitBusinessVerificationToServer({
        businessId,
        businessType,
        businessName,
        ownerName: user.displayName || businessName,
        email: user.email || '',
        phone: user.phone || '',
        idCountryOfIssue,
        idType,
        idNumber: idNumber.trim(),
        taxNumber: taxNumber.trim() || undefined,
        businessRegistrationNumber: businessRegistrationNumber.trim() || undefined,
        documents: docsPayload,
      });

      if (!serverSync.ok) {
        setUploadError(
          `Saved to your private Firestore profile, but admin queue sync failed: ${serverSync.error || 'Server rejected request.'}`
        );
        return;
      }

      setIdentityFeedback('Private identification details saved securely.');
    } catch (saveErr: any) {
      const code = saveErr?.code ? `[${saveErr.code}] ` : '';
      setUploadError(`${code}${saveErr?.message || 'Could not save identification details.'}`);
    } finally {
      setSavingIdentity(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadSuccess(null);
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
    const maxSizeBytes = 15 * 1024 * 1024; // 15MB

    if (!allowedTypes.includes(file.type)) {
      setUploadError('Invalid file type. Only JPEG, PNG, WEBP, GIF, and PDF documents are permitted.');
      return;
    }

    if (file.size > maxSizeBytes) {
      setUploadError('File is too large. Maximum permitted file size is 15 MB.');
      return;
    }

    setUploadFile(file);
  };

  const handleRemoveDocument = async (docKey: string) => {
    const target = documents.find(d => d.key === docKey);
    if (!target) return;
    if (target.submittedFileId || target.submittedUrl) {
      await cloudStorageService.deleteFile(target.submittedFileId || target.submittedUrl!).catch(() => {});
    }
    const updatedDocs = documents.map(d =>
      d.key === docKey
        ? { ...d, status: 'MISSING' as const, submittedName: undefined, submittedDate: undefined, submittedUrl: undefined, submittedFileId: undefined }
        : d
    );
    setDocuments(updatedDocs);
    if (user?.uid) {
      const docsPayload = updatedDocs
        .filter(d => Boolean(d.submittedUrl || d.submittedFileId))
        .map(d => ({
          id: d.submittedFileId || `doc-${d.key}-${Date.now()}`,
          type: d.key.toUpperCase(),
          name: d.submittedName || d.title,
          url: d.submittedUrl,
          fileId: d.submittedFileId,
          status: 'PENDING' as const,
          uploadedAt: Date.now(),
        }));
      try {
        await setDoc(
          doc(db, 'users', user.uid, 'private', 'business'),
          { verificationDocuments: docsPayload, updatedAt: Date.now() },
          { merge: true }
        );
      } catch (err: any) {
        const code = err?.code ? `[${err.code}] ` : '';
        setUploadError(`Could not update private document list: ${code}${err?.message || 'Write failed.'}`);
        return;
      }
    }
    setUploadSuccess('Document removed.');
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError('Please choose a file to upload.');
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);
    setUploadError(null);
    setUploadSuccess(null);

    const existingSlot = documents.find(d => d.key === selectedDocKey);
    const res = await cloudStorageService.replaceFile(
      existingSlot?.submittedFileId || existingSlot?.submittedUrl || undefined,
      uploadFile,
      uploadFile.name,
      'verification-documents',
      {
        entityId: businessId,
        entityType: `compliance_${selectedDocKey}`,
        onProgress: setUploadProgress,
      }
    );

    if (!res.success || !res.url) {
      setIsSubmitting(false);
      setUploadError(res.error || 'Document upload failed. Please make sure you are signed in and try again.');
      return;
    }

    const now = Date.now();
    const updatedDocs = documents.map(docItem => {
      if (docItem.key === selectedDocKey) {
        return {
          ...docItem,
          status: 'PENDING' as const,
          submittedName: uploadFile.name,
          submittedDate: new Date(now).toLocaleDateString(),
          submittedUrl: res.url,
          submittedFileId: res.fileId
        };
      }
      return docItem;
    });
    setDocuments(updatedDocs);

    const docsPayload = updatedDocs
      .filter(d => Boolean(d.submittedUrl || d.submittedFileId))
      .map(d => ({
        id: d.submittedFileId || `doc-${d.key}-${now}`,
        type: d.key.toUpperCase(),
        name: d.submittedName || d.title,
        url: d.submittedUrl,
        fileId: d.submittedFileId,
        status: 'PENDING' as const,
        uploadedAt: now,
      }));

    // Persist uploaded verification docs & resubmit status to private Firestore + server SQLite (never auto-approve)
    const nextStatus = ['REJECTED', 'VERIFICATION_REQUIRED', 'APPLICATION_RECEIVED'].includes(localStatus)
      ? 'UNDER_REVIEW'
      : localStatus;
    const persistErrors: string[] = [];

    if (user?.uid) {
      try {
        await setDoc(
          doc(db, 'users', user.uid, 'private', 'business'),
          {
            businessId,
            businessType,
            businessName,
            idCountryOfIssue,
            idType,
            ...(idNumber.trim() ? { idNumber: idNumber.trim() } : {}),
            ...(taxNumber.trim() ? { taxNumber: taxNumber.trim() } : {}),
            ...(businessRegistrationNumber.trim() ? { businessRegistrationNumber: businessRegistrationNumber.trim() } : {}),
            verificationDocuments: docsPayload,
            verificationStatus: nextStatus === 'APPROVED' ? 'verified' : 'under_review',
            updatedAt: now,
          },
          { merge: true }
        );
      } catch (err: any) {
        const code = err?.code ? `[${err.code}] ` : '';
        persistErrors.push(`private/business: ${code}${err?.message || 'Write failed.'}`);
      }
    } else {
      persistErrors.push('You must be signed in to save verification documents to your profile.');
    }

    const serverSync = await submitBusinessVerificationToServer({
      businessId,
      businessType,
      businessName,
      ownerName: user?.displayName || businessName,
      email: user?.email || '',
      phone: user?.phone || '',
      idCountryOfIssue,
      idType,
      idNumber: idNumber.trim() || undefined,
      taxNumber: taxNumber.trim() || undefined,
      businessRegistrationNumber: businessRegistrationNumber.trim() || undefined,
      documents: docsPayload,
    });

    if (!serverSync.ok) {
      persistErrors.push(`Admin verification queue: ${serverSync.error || 'Server rejected submission.'}`);
    }

    // Update status only on public business doc — NEVER expose ID numbers or private document URLs publicly.
    // Never overwrite APPROVED or REJECTED accounts from client side without admin action.
    const canTransitionClientStatus =
      nextStatus !== localStatus && localStatus !== 'APPROVED' && localStatus !== 'REJECTED';

    if (canTransitionClientStatus && businessId && /^[a-zA-Z0-9_\-:.]+$/.test(businessId)) {
      const targetCol = businessType === 'SELLER' ? 'shops' : businessType === 'HOTEL' ? 'hotels' : 'restaurants';
      try {
        await setDoc(
          doc(db, targetCol, businessId),
          {
            status: nextStatus,
            verificationStatus: nextStatus,
            isOpen: false,
            isPublished: false,
            updatedAt: now,
          },
          { merge: true }
        );
      } catch (err: any) {
        const code = err?.code ? `[${err.code}] ` : '';
        persistErrors.push(`${targetCol}/${businessId}: ${code}${err?.message || 'Write failed.'}`);
      }
    }

    if (canTransitionClientStatus) {
      setLocalStatus(nextStatus);
      if (user?.uid) {
        try {
          await setDoc(
            doc(db, 'users', user.uid),
            {
              status: nextStatus,
              verificationStatus: nextStatus,
              updatedAt: now,
            },
            { merge: true }
          );
        } catch (err: any) {
          const code = err?.code ? `[${err.code}] ` : '';
          persistErrors.push(`users/${user.uid}: ${code}${err?.message || 'Write failed.'}`);
        }
      }
      if (onStatusUpdate) {
        onStatusUpdate(nextStatus);
      }
    }

    addAuditLog({
      action: 'VERIFICATION_SUBMISSION',
      entityId: businessId,
      entityType: businessType,
      performedBy: user?.uid || 'MERCHANT',
      performedByName: businessName,
      details: `Submitted private compliance document: ${uploadFile.name} (${selectedDocKey})`,
      role: user?.role || 'MERCHANT',
      result: persistErrors.length === 0 ? 'SUCCESS' : 'FAILED',
      metadata: {
        businessId,
        businessType,
        docKey: selectedDocKey,
        fileName: uploadFile.name,
        fileSize: res.sizeBytes,
        fileId: res.fileId,
        storageMode: res.provider || 'CLOUDFLARE_R2',
        bucket: res.bucket
      }
    });

    setUploadFile(null);
    setUploadProgress(100);
    if (persistErrors.length > 0) {
      setUploadError(
        `File uploaded to private storage, but saving its record failed: ${persistErrors.join(' | ')}`
      );
      setUploadSuccess(null);
    } else {
      setUploadSuccess('Document uploaded privately to Cloudflare R2 and sent to administrators for review.');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h2 className="text-2xl font-black text-slate-900 font-display">
                {t('security.complianceCenter', { fallback: 'Verification & Compliance Center' })}
              </h2>
              <TrustBadge status={localStatus} type={businessType} showUnverified={true} size="md" />
            </div>
            <p className="text-sm font-medium text-slate-500">
              International owner identification, optional business documents, and secure administrator review.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-4 py-3 rounded-2xl shrink-0">
            <Lock className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-left">
              <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Private Storage</span>
              <span className="text-xs font-bold text-slate-800">Owner & Admin Only Access</span>
            </div>
          </div>
        </div>

        {/* Status Callout */}
        <div className="mt-6">
          {localStatus === 'APPROVED' && (
            <div className="p-4 sm:p-6 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-black text-emerald-900 font-display mb-1">
                  Approved & Trust Badge Active
                </h4>
                <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                  Your business application has been verified and approved by an EABAY administrator
                  {approvedAt ? ` on ${formatDateTimeLabel(approvedAt)}` : ''}.
                </p>
              </div>
            </div>
          )}

          {localStatus === 'APPLICATION_RECEIVED' && (
            <div className="p-4 sm:p-6 bg-slate-50 border border-slate-200 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 bg-slate-800 text-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-black text-slate-900 font-display mb-1">
                  Pending Review — Application Received
                </h4>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  Your application is queued for review. Uploading trade license, tax certificate, or ID file scans is optional unless requested by an administrator.
                </p>
              </div>
            </div>
          )}

          {localStatus === 'UNDER_REVIEW' && (
            <div className="p-4 sm:p-6 bg-blue-50 border border-blue-200 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-black text-blue-900 font-display mb-1">
                  Pending Review — Compliance Review Underway
                </h4>
                <p className="text-xs text-blue-800 font-medium leading-relaxed">
                  Your submitted details have been assigned to an EABAY administrator. Manual review typically concludes in 1–2 business days.
                </p>
              </div>
            </div>
          )}

          {localStatus === 'VERIFICATION_REQUIRED' && (
            <div className="p-4 sm:p-6 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 bg-amber-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-black text-amber-900 font-display mb-1">
                  Additional Information Required
                </h4>
                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                  {rejectionReason || 'An administrator requested additional information or supporting documents before approving your account. Please upload the requested files below to resubmit.'}
                </p>
              </div>
            </div>
          )}

          {localStatus === 'REJECTED' && (
            <div className="p-4 sm:p-6 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 bg-red-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-black text-red-900 font-display mb-1">
                  Application Rejected
                </h4>
                <p className="text-xs text-red-800 font-medium leading-relaxed mb-2">
                  {rejectionReason || 'Please review your identification details or upload updated documents below to resubmit for review.'}
                </p>
              </div>
            </div>
          )}

          {localStatus === 'SUSPENDED' && (
            <div className="p-4 sm:p-6 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-4">
              <div className="w-10 h-10 bg-red-600 text-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-black text-red-900 font-display mb-1">
                  Business Operations Temporarily Suspended
                </h4>
                <p className="text-xs text-red-800 font-medium leading-relaxed">
                  {rejectionReason || 'This account is suspended pending compliance review. Please contact EABAY Support.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Private Owner Identification & Optional Tax/Registration Details */}
      <form onSubmit={handleSavePrivateIdentity} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-black text-slate-900 font-display">
              Owner Identification & Tax Details (Private)
            </h3>
          </div>
          <span className="text-[10px] font-black uppercase text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
            Never shown publicly
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Country of Issue *</label>
            <select
              value={idCountryOfIssue}
              onChange={e => setIdCountryOfIssue(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
            >
              {INTERNATIONAL_COUNTRIES.map(c => (
                <option key={c.code} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Identification Type *</label>
            <select
              value={idType}
              onChange={e => setIdType(e.target.value as OwnerIdOptionValue)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
            >
              {OWNER_ID_TYPE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Identification Number *</label>
            <input
              type="text"
              value={idNumber}
              onChange={e => setIdNumber(e.target.value)}
              placeholder="International format accepted"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Business Registration Number <span className="text-[9px] font-black uppercase text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
            </label>
            <input
              type="text"
              value={businessRegistrationNumber}
              onChange={e => setBusinessRegistrationNumber(e.target.value)}
              placeholder="Leave blank if not available"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Tax Identification Number (TIN) <span className="text-[9px] font-black uppercase text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
            </label>
            <input
              type="text"
              value={taxNumber}
              onChange={e => setTaxNumber(e.target.value)}
              placeholder="Leave blank if not applicable"
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          {identityFeedback ? (
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {identityFeedback}
            </span>
          ) : (
            <span className="text-[11px] text-slate-400">Stored strictly in your private owner record for admin verification.</span>
          )}
          <button
            type="submit"
            disabled={savingIdentity}
            className="px-4 py-2 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black cursor-pointer disabled:opacity-60"
          >
            {savingIdentity ? 'Saving...' : 'Save Private Details'}
          </button>
        </div>
      </form>

      {/* Verification Documents Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-lg font-black text-slate-900 font-display">Supporting Documents</h3>
            <span className="text-xs font-bold text-slate-500">
              {documents.filter(d => Boolean(d.submittedUrl)).length} uploaded
            </span>
          </div>

          <div className="space-y-3">
            {documents.map((docItem) => {
              const isSelected = selectedDocKey === docItem.key;
              return (
                <div
                  key={docItem.key}
                  onClick={() => setSelectedDocKey(docItem.key)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-700 shadow-2xs">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900">{docItem.title}</h4>
                          <span
                            className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                              docItem.required ? 'text-rose-600 bg-rose-50' : 'text-slate-600 bg-slate-200'
                            }`}
                          >
                            {docItem.required ? 'REQUIRED' : 'OPTIONAL'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 leading-normal">{docItem.description}</p>
                        {docItem.submittedName && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <p className="text-[11px] font-bold text-slate-700 truncate max-w-[220px]">
                              {docItem.submittedName}
                            </p>
                            {docItem.submittedUrl && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPreviewDoc({
                                      label: docItem.title,
                                      name: docItem.submittedName || docItem.title,
                                      url: docItem.submittedUrl,
                                      fileId: docItem.submittedFileId,
                                    });
                                  }}
                                  className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Eye className="w-3 h-3" /> View
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    cloudStorageService.openOrDownloadProtectedFile(
                                      docItem.submittedUrl!,
                                      docItem.submittedName,
                                      true,
                                      docItem.submittedFileId
                                    );
                                  }}
                                  className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Download className="w-3 h-3" /> Download
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveDocument(docItem.key);
                                  }}
                                  className="px-2 py-0.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" /> Remove
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {docItem.status === 'VERIFIED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> VERIFIED
                        </span>
                      )}
                      {docItem.status === 'PENDING' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-800 text-[10px] font-black rounded-lg">
                          <Clock className="w-3.5 h-3.5 text-blue-600" /> PENDING
                        </span>
                      )}
                      {docItem.status === 'MISSING' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-black rounded-lg">
                          {localStatus === 'VERIFICATION_REQUIRED' ? 'REQUESTED' : 'NOT UPLOADED'}
                        </span>
                      )}
                      {docItem.status === 'REJECTED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-800 text-[10px] font-black rounded-lg">
                          <XCircle className="w-3.5 h-3.5 text-red-600" /> REJECTED
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Upload Panel */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 font-display mb-1">
              Secure Document Upload
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Target: <span className="font-bold text-slate-800">{documents.find(d => d.key === selectedDocKey)?.title}</span>
            </p>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <label className="block">
                <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center transition-colors cursor-pointer bg-slate-50 hover:bg-emerald-50/20">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <span className="block text-xs font-bold text-slate-700 mb-1">
                    {uploadFile ? uploadFile.name : 'Choose PDF or image file'}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    PDF, JPEG, PNG, WEBP, GIF (Max 15MB)
                  </span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                  />
                </div>
              </label>

              <StorageUploadStatus
                uploading={isSubmitting}
                progress={uploadProgress}
                label="Uploading private document to Cloudflare R2..."
                error={uploadError}
                successMessage={uploadSuccess}
              />

              <button
                type="submit"
                disabled={!uploadFile || isSubmitting}
                className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  uploadFile && !isSubmitting
                    ? 'bg-[#0F172A] hover:bg-[#1E293B] text-white shadow-md'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Uploading... {uploadProgress}%</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>
                      {documents.find(d => d.key === selectedDocKey)?.submittedUrl
                        ? 'Replace Uploaded Document'
                        : 'Upload Document for Review'}
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Authenticated Private Access</span>
            <span>Manual Admin Review</span>
          </div>
        </div>
      </div>

      <ProtectedDocumentPreviewModal documentItem={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
