import React, { useState } from 'react';
import { 
  ShieldCheck, FileText, Upload, CheckCircle2, Clock, 
  AlertTriangle, XCircle, Building2, HelpCircle, Mail, Eye, Download
} from 'lucide-react';
import { Shop, VerificationDocument } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { submitBusinessVerificationToServer } from '../../lib/adminVerificationService';
import { doc, getDoc, setDoc } from '../../lib/firebase';
import { db } from '../../lib/firebase';
import { mergeVerificationDocuments, type VerificationDocRef } from '../../lib/verificationStatus';

interface SellerVerificationProps {
  shop: Shop;
}

export const SellerVerification: React.FC<SellerVerificationProps> = ({ shop }) => {
  const { addAuditLog, user } = useAppStore();

  const [newDocType, setNewDocType] = useState('Commercial Trade License');
  const [newDocName, setNewDocName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmittingFile, setIsSubmittingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [privateDocs, setPrivateDocs] = useState<VerificationDocRef[]>([]);

  React.useEffect(() => {
    const ownerUid = user?.uid || shop.ownerId;
    if (!ownerUid || !/^[a-zA-Z0-9_\-:.]+$/.test(ownerUid)) return;
    let active = true;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'users', ownerUid, 'private', 'business'));
        if (!active || !snap.exists()) return;
        const data = snap.data() as Record<string, any>;
        if (Array.isArray(data.verificationDocuments)) {
          setPrivateDocs(data.verificationDocuments);
        }
      } catch (err: any) {
        if (!active) return;
        const code = err?.code ? `[${err.code}] ` : '';
        setUploadError(`Could not load private verification documents: ${code}${err?.message || 'Permission denied.'}`);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.uid, shop.ownerId]);

  const displayedDocs = mergeVerificationDocuments(
    privateDocs,
    Array.isArray(shop.verificationDocuments) ? shop.verificationDocuments : []
  );

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError('Please select a PDF or image document to upload.');
      return;
    }

    const ownerUid = user?.uid;
    if (!ownerUid) {
      setUploadError('Please sign in before uploading verification documents.');
      return;
    }

    setIsSubmittingFile(true);
    setUploadError(null);
    setUploadSuccess(null);
    const res = await cloudStorageService.uploadFile(
      selectedFile,
      selectedFile.name,
      'verification-documents',
      shop.id
    );

    if (!res.success || (!res.url && !res.fileId)) {
      setIsSubmittingFile(false);
      setUploadError(res.error || 'Document upload failed.');
      return;
    }

    const now = Date.now();
    const newDoc: VerificationDocument & { fileId?: string } = {
      id: res.fileId || `doc-${now}`,
      fileId: res.fileId,
      type: newDocType,
      name: newDocName.trim() || selectedFile.name,
      url: res.url || '',
      status: 'PENDING',
      uploadedAt: now,
    };

    const nextDocsPayload = mergeVerificationDocuments(displayedDocs, [newDoc]).map((d) => ({
      id: d.fileId || d.id || `doc-${now}`,
      fileId: d.fileId,
      type: d.type || newDocType,
      name: d.name || selectedFile.name,
      url: d.url,
      status: (d.status as any) || 'PENDING',
      uploadedAt: d.uploadedAt || now,
    }));

    const saveErrors: string[] = [];
    // Save strictly to owner/admin-only private Firestore record (never expose private URLs in public shops doc).
    try {
      await setDoc(
        doc(db, 'users', ownerUid, 'private', 'business'),
        {
          businessId: shop.id,
          businessType: 'SELLER',
          businessName: shop.name,
          verificationDocuments: nextDocsPayload,
          updatedAt: now,
        },
        { merge: true }
      );
      setPrivateDocs(nextDocsPayload);
    } catch (err: any) {
      const code = err?.code ? `[${err.code}] ` : '';
      saveErrors.push(`private/business: ${code}${err?.message || 'Write failed.'}`);
    }

    const serverRes = await submitBusinessVerificationToServer({
      businessId: shop.id,
      businessType: 'SELLER',
      businessName: shop.name,
      ownerName: shop.ownerName || user?.displayName || shop.name,
      email: shop.email || user?.email || '',
      phone: shop.phone || user?.phone || '',
      documents: nextDocsPayload.map((d) => ({
        id: d.id,
        type: d.type,
        name: d.name,
        url: d.url,
        fileId: d.fileId,
        uploadedAt: d.uploadedAt,
      })),
    });

    if (!serverRes.ok) {
      saveErrors.push(`Admin verification queue: ${serverRes.error || 'Server rejected submission.'}`);
    }

    setIsSubmittingFile(false);

    if (saveErrors.length > 0) {
      setUploadError(
        `File uploaded to private storage, but saving its reference failed: ${saveErrors.join(' | ')}`
      );
      return;
    }

    addAuditLog({
      action: 'CREATE',
      entityId: newDoc.id,
      entityType: 'SHOP',
      performedBy: ownerUid,
      performedByName: shop.name,
      details: `New private compliance document uploaded: ${newDocType} (${newDoc.name}) [${res.fileId || res.url}]`
    });

    setNewDocName('');
    setSelectedFile(null);
    setUploadSuccess('Document uploaded privately and linked to your seller verification profile.');
    setIsUploading(false);
  };

  const getStatusBadge = (status: Shop['status']) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> APPROVED & VERIFIED
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-black flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> UNDER REVIEW
          </span>
        );
      case 'VERIFICATION_REQUIRED':
        return (
          <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-black flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> ADDITIONAL DOCUMENTS REQUIRED
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-black flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" /> APPLICATION REJECTED
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-black flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> STORE SUSPENDED
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-black flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> APPLICATION RECEIVED
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 font-display">Compliance & Verification</h2>
        <p className="text-xs text-slate-500">
          Official compliance review status and uploaded legal documentation.
        </p>
      </div>

      {/* Status Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Merchant Account Status</span>
            <div className="mt-1">
              {getStatusBadge(shop.status)}
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registered Merchant ID</span>
            <span className="font-mono text-xs font-black text-slate-900">{shop.id}</span>
          </div>
        </div>

        <div className="text-xs text-slate-600 leading-relaxed">
          {shop.status === 'APPROVED' ? (
            <p className="text-emerald-700 font-medium">
              Your store is completely verified and authorized to sell on EABAY. All listed products are publicly accessible to buyers worldwide.
            </p>
          ) : (
            <p className="text-slate-600">
              EABAY mandates strict merchant verification to prevent counterfeit products and safeguard buyers. Your documents are being inspected by our compliance team. You can continue managing your products and settings in draft mode.
            </p>
          )}
        </div>
      </div>

      {/* Verification Documents List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 font-display">Submitted Documents</h3>
          <button
            onClick={() => setIsUploading(true)}
            className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" /> Upload Document
          </button>
        </div>

        {uploadError && !isUploading && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {uploadError}
          </div>
        )}
        {uploadSuccess && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            {uploadSuccess}
          </div>
        )}

        {displayedDocs.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-medium">No documents uploaded yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {displayedDocs.map(d => (
              <div key={d.fileId || d.id || d.url || d.name} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{d.type}</h4>
                    <span className="text-[11px] text-slate-400 font-mono block truncate max-w-[200px] sm:max-w-md">
                      {d.name}{d.uploadedAt ? ` • Uploaded ${new Date(d.uploadedAt).toLocaleDateString()}` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {(d.url || d.fileId) && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          setUploadError(null);
                          const openRes = await cloudStorageService.openOrDownloadProtectedFile(
                            d.url || d.fileId!,
                            d.name || 'document',
                            false,
                            d.fileId
                          );
                          if (!openRes.success) setUploadError(openRes.error || 'Could not open document.');
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" /> View
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setUploadError(null);
                          const dlRes = await cloudStorageService.openOrDownloadProtectedFile(
                            d.url || d.fileId!,
                            d.name || 'document',
                            true,
                            d.fileId
                          );
                          if (!dlRes.success) setUploadError(dlRes.error || 'Could not download document.');
                        }}
                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" /> Download
                      </button>
                    </>
                  )}
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                    d.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' :
                    d.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {d.status || 'PENDING'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* UPLOAD MODAL */}
      {isUploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-slate-900 font-display">Upload Legal Document</h4>

            <form onSubmit={handleAddDocument} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Document Type</label>
                <select
                  value={newDocType}
                  onChange={e => setNewDocType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                >
                  <option value="Commercial Trade License">Commercial Trade License</option>
                  <option value="Government Issued Identity Document">Government Issued Identity Document</option>
                  <option value="Tax Identification Certificate">Tax Identification Certificate</option>
                  <option value="Bank Account Statement">Bank Account Statement</option>
                  <option value="Proof of Physical Address">Proof of Physical Address</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Document File</label>
                <div className="p-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <label className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline">
                    <span>Click to select file</span>
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setSelectedFile(file);
                          setNewDocName(file.name);
                          setUploadError(null);
                        }
                      }}
                    />
                  </label>
                  {newDocName && (
                    <p className="text-[11px] font-mono text-slate-700 font-bold mt-2 truncate">
                      Selected: {newDocName}
                    </p>
                  )}
                </div>
              </div>

              {uploadError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                  {uploadError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsUploading(false);
                    setSelectedFile(null);
                    setNewDocName('');
                    setUploadError(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedFile || isSubmittingFile}
                  className="px-5 py-2 bg-[#0F172A] hover:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-sm disabled:opacity-50"
                >
                  {isSubmittingFile ? 'Uploading...' : 'Submit Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Support Info */}
      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-slate-400" />
          <span>Need help with business verification?</span>
        </div>
        <a
          href="mailto:merchants@eabay.com"
          className="font-bold text-emerald-700 hover:underline flex items-center gap-1"
        >
          <Mail className="w-3.5 h-3.5" /> merchants@eabay.com
        </a>
      </div>

    </div>
  );
};
