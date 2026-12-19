import React, { useState } from 'react';
import { 
  ShieldCheck, ShieldAlert, FileText, Upload, CheckCircle2, Clock, 
  AlertTriangle, XCircle, Building2, HelpCircle, Lock, RefreshCw, Eye, ExternalLink, Download, Trash2
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';
import { TrustBadge } from '../common/TrustBadge';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';

export interface VerificationCenterProps {
  businessId: string;
  businessName: string;
  businessType: 'RESTAURANT' | 'SELLER' | 'HOTEL' | 'SERVICE' | 'EMPLOYER' | 'PRINTING' | 'RIDER';
  currentStatus: 'APPLICATION_RECEIVED' | 'UNDER_REVIEW' | 'VERIFICATION_REQUIRED' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  rejectionReason?: string;
  onStatusUpdate?: (newStatus: string) => void;
}

interface RequiredDocItem {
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
  onStatusUpdate
}) => {
  const { language, addAuditLog, user } = useAppStore();
  const { t } = useTranslation(language);

  // Initial required documents according to businessType
  const getInitialDocs = (): RequiredDocItem[] => {
    const isRider = businessType === 'RIDER';
    const isFood = businessType === 'RESTAURANT';

    const baseDocs: RequiredDocItem[] = [
      {
        key: 'trade_license',
        title: isRider ? 'National Driver License' : 'Commercial Registration / Business License',
        description: isRider ? 'Valid unexpired motorcycle or light vehicle license' : 'Official registration certificate issued by department of trade/commerce',
        required: true,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : currentStatus === 'UNDER_REVIEW' ? 'PENDING' : 'MISSING',
        submittedName: currentStatus === 'APPROVED' ? 'business_license_certified.pdf' : undefined,
        submittedDate: currentStatus === 'APPROVED' ? 'Verified on Registration' : undefined
      },
      {
        key: 'owner_id',
        title: isRider ? 'National ID or Passport' : 'Owner / Managing Director Government ID',
        description: 'Clear photo ID or biometric passport copy',
        required: true,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : currentStatus === 'UNDER_REVIEW' ? 'PENDING' : 'MISSING',
        submittedName: currentStatus === 'APPROVED' ? 'owner_national_id.jpg' : undefined,
        submittedDate: currentStatus === 'APPROVED' ? 'Verified on Registration' : undefined
      },
      {
        key: 'address_proof',
        title: 'Proof of Physical Address / Operating Premises',
        description: 'Lease agreement, municipal rate invoice, or utility bill from the last 3 months',
        required: true,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : currentStatus === 'UNDER_REVIEW' ? 'PENDING' : 'MISSING',
        submittedName: currentStatus === 'APPROVED' ? 'operating_lease_proof.pdf' : undefined,
        submittedDate: currentStatus === 'APPROVED' ? 'Verified on Registration' : undefined
      },
      {
        key: 'tax_number',
        title: isRider ? 'Tax Registration / Bank Confirmation Letter' : 'Tax Identification Number (TIN) / VAT Certificate',
        description: 'Official tax authority clearance or registered VAT certificate',
        required: false,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : 'MISSING'
      }
    ];

    if (isFood) {
      baseDocs.splice(1, 0, {
        key: 'health_hygiene',
        title: 'Health & Food Safety Certificate',
        description: 'Certified food premises inspection & hygiene clearance',
        required: true,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : currentStatus === 'UNDER_REVIEW' ? 'PENDING' : 'MISSING'
      });
    }

    if (isRider) {
      baseDocs.push({
        key: 'vehicle_insurance',
        title: 'Vehicle Roadworthiness & Comprehensive Insurance',
        description: 'Commercial delivery insurance and registered vehicle license disk',
        required: true,
        status: currentStatus === 'APPROVED' ? 'VERIFIED' : currentStatus === 'UNDER_REVIEW' ? 'PENDING' : 'MISSING'
      });
    }

    return baseDocs;
  };

  const [documents, setDocuments] = useState<RequiredDocItem[]>(getInitialDocs());
  const [selectedDocKey, setSelectedDocKey] = useState<string>('trade_license');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [localStatus, setLocalStatus] = useState(currentStatus);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setUploadSuccess(null);
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    const maxSizeBytes = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      setUploadError('Invalid file type. Only JPEG, PNG, WEBP, and PDF documents are permitted.');
      return;
    }

    if (file.size > maxSizeBytes) {
      setUploadError('File is too large. Maximum permitted file size is 10 MB.');
      return;
    }

    setUploadFile(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError('Please choose a file to upload.');
      return;
    }

    setIsSubmitting(true);
    setUploadError(null);
    setUploadSuccess(null);

    const res = await cloudStorageService.uploadFile(
      uploadFile,
      uploadFile.name,
      'verification-documents',
      businessId
    );

    if (!res.success || !res.url) {
      setIsSubmitting(false);
      setUploadError(res.error || 'Document upload failed. Please make sure you are signed in and try again.');
      return;
    }

    setDocuments(prev => prev.map(doc => {
      if (doc.key === selectedDocKey) {
        return {
          ...doc,
          status: 'PENDING',
          submittedName: uploadFile.name,
          submittedDate: new Date().toLocaleDateString(),
          submittedUrl: res.url,
          submittedFileId: res.fileId
        };
      }
      return doc;
    }));

    // If status was REJECTED or APPLICATION_RECEIVED, update to UNDER_REVIEW
    if (['REJECTED', 'VERIFICATION_REQUIRED', 'APPLICATION_RECEIVED'].includes(localStatus)) {
      setLocalStatus('UNDER_REVIEW');
      if (onStatusUpdate) {
        onStatusUpdate('UNDER_REVIEW');
      }
    }

    addAuditLog({
      action: 'VERIFICATION_SUBMISSION',
      entityId: businessId,
      entityType: businessType,
      performedBy: user?.uid || 'MERCHANT',
      performedByName: businessName,
      details: `Submitted compliance document: ${uploadFile.name} (${selectedDocKey}) [${res.storageReference || res.url}]`,
      role: user?.role || 'MERCHANT',
      result: 'SUCCESS',
      metadata: {
        businessId,
        businessType,
        docKey: selectedDocKey,
        fileName: uploadFile.name,
        fileSize: res.sizeBytes,
        fileId: res.fileId,
        storageMode: 'supabase',
        bucket: res.bucket
      }
    });

    setUploadFile(null);
    setUploadSuccess('Document uploaded securely to Supabase Storage and queued for compliance review.');
    setIsSubmitting(false);
  };

  const isFullyApproved = localStatus === 'APPROVED';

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
              EABAY identity verification, trade license validation, and anti-fraud certification.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-4 py-3 rounded-2xl shrink-0">
            <Lock className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-left">
              <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Security Standard</span>
              <span className="text-xs font-bold text-slate-800">256-Bit Encrypted Vault</span>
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
                  Business Formally Verified & Trust Badges Active
                </h4>
                <p className="text-xs text-emerald-800 font-medium leading-relaxed">
                  Your business credentials have undergone rigorous compliance checking and are verified. Your public store, listings, and customer orders now prominently display the official <strong>VERIFIED</strong> badge.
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
                  Compliance Review Underway
                </h4>
                <p className="text-xs text-blue-800 font-medium leading-relaxed">
                  Your submitted documentation has been assigned to an EABAY compliance officer. Manual identity validation typically concludes in 1-2 business days. Trust badges will be displayed as soon as your file is approved.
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
                  Additional Verification Documents Required
                </h4>
                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                  To safeguard customers and partners across Africa, EABAY requires complete business and identity documentation before transactions can be settled.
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
                  Application Needs Attention / Rejected
                </h4>
                <p className="text-xs text-red-800 font-medium leading-relaxed mb-2">
                  {rejectionReason || 'The uploaded documents did not meet government registration standards or were illegible. Please submit high-resolution official copies.'}
                </p>
                <span className="text-[11px] font-bold text-red-700 uppercase tracking-wide bg-red-100/80 px-2.5 py-1 rounded-lg">
                  Action: Upload replacement document below
                </span>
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
                  This merchant account has been locked due to an outstanding compliance inquiry. Please contact EABAY Trust & Security Desk to resolve this issue.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Verification Documents Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Document List */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-lg font-black text-slate-900 font-display">Compliance Checklist</h3>
            <span className="text-xs font-bold text-slate-500">
              {documents.filter(d => d.status === 'VERIFIED').length} of {documents.length} Verified
            </span>
          </div>

          <div className="space-y-3">
            {documents.map((doc) => {
              const isSelected = selectedDocKey === doc.key;
              return (
                <div
                  key={doc.key}
                  onClick={() => setSelectedDocKey(doc.key)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected 
                      ? 'border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/20' 
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-700 shadow-2xs">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{doc.title}</h4>
                          {doc.required && (
                            <span className="text-[10px] font-black text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">REQUIRED</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 leading-normal">{doc.description}</p>
                        {doc.submittedName && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <p className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                              <span className="text-slate-400">File:</span> {doc.submittedName}
                              {doc.submittedDate && <span className="text-slate-400">({doc.submittedDate})</span>}
                            </p>
                            {doc.submittedUrl && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    cloudStorageService.openOrDownloadProtectedFile(doc.submittedUrl!, doc.submittedName, false);
                                  }}
                                  className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[10px] font-bold inline-flex items-center gap-1"
                                >
                                  <Eye className="w-3 h-3" /> View
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    cloudStorageService.openOrDownloadProtectedFile(doc.submittedUrl!, doc.submittedName, true);
                                  }}
                                  className="px-2 py-0.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded text-[10px] font-bold inline-flex items-center gap-1"
                                >
                                  <Download className="w-3 h-3" /> Download
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {doc.status === 'VERIFIED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-black rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> VERIFIED
                        </span>
                      )}
                      {doc.status === 'PENDING' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-800 text-[11px] font-black rounded-lg">
                          <Clock className="w-3.5 h-3.5 text-blue-600" /> IN REVIEW
                        </span>
                      )}
                      {doc.status === 'MISSING' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-800 text-[11px] font-black rounded-lg">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> REQUIRED
                        </span>
                      )}
                      {doc.status === 'REJECTED' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-100 text-red-800 text-[11px] font-black rounded-lg">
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
            <p className="text-xs text-slate-500 mb-6">
              Target: <span className="font-bold text-slate-800">{documents.find(d => d.key === selectedDocKey)?.title}</span>
            </p>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <label className="block">
                <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center transition-colors cursor-pointer bg-slate-50 hover:bg-emerald-50/20">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <span className="block text-xs font-bold text-slate-700 mb-1">
                    {uploadFile ? uploadFile.name : 'Choose certified document file'}
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    PDF, JPEG, PNG, WEBP (Max 10MB)
                  </span>
                  <input 
                    type="file" 
                    onChange={handleFileChange}
                    accept=".pdf,image/jpeg,image/png,image/webp"
                    className="hidden" 
                  />
                </div>
              </label>

              {uploadError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {uploadSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!uploadFile || isSubmitting}
                className={`w-full py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  uploadFile && !isSubmitting
                    ? 'bg-[#0F172A] hover:bg-[#1E293B] text-white shadow-md'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Encrypting & Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload Document for Review</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Audit-Secured Workflow</span>
            <span>Manual Compliance Required</span>
          </div>
        </div>
      </div>
    </div>
  );
};
