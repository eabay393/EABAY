import React, { useState } from 'react';
import { 
  ShoppingBag, Search, Filter, ShieldCheck, CheckCircle2, 
  XCircle, AlertTriangle, Clock, Eye, FileText, MapPin, 
  Phone, Mail, Globe, Check, Power, ExternalLink, Download, Loader2
} from 'lucide-react';
import { Shop, SellerStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { executeAdminVerificationAction, type VerificationActionType } from '../../lib/adminVerificationService';
import { doc, getDoc } from '../../lib/firebase';
import { db } from '../../lib/firebase';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import {
  countValidVerificationDocuments,
  mergeVerificationDocuments,
  type VerificationDocRef,
} from '../../lib/verificationStatus';
import {
  ProtectedDocumentPreviewModal,
  type ProtectedDocumentPreviewItem,
} from '../common/ProtectedDocumentPreviewModal';

export const AdminSellers: React.FC = () => {
  const { shops, updateShopStatus, updateShop, addAuditLog, user, currentLocation } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [inspectingShop, setInspectingShop] = useState<Shop | null>(null);
  const [inspectingPrivateDocs, setInspectingPrivateDocs] = useState<VerificationDocRef[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<ProtectedDocumentPreviewItem | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [savingAction, setSavingAction] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openShopInspector = async (shop: Shop) => {
    setInspectingShop(shop);
    setFeedback(null);
    setDocError(null);
    setInspectingPrivateDocs([]);
    if (!shop.ownerId || !/^[a-zA-Z0-9_\-:.]+$/.test(shop.ownerId)) return;
    setLoadingDocs(true);
    try {
      const privSnap = await getDoc(doc(db, 'users', shop.ownerId, 'private', 'business'));
      if (privSnap.exists()) {
        const data = privSnap.data() as Record<string, any>;
        if (Array.isArray(data.verificationDocuments)) {
          setInspectingPrivateDocs(data.verificationDocuments);
        }
      }
    } catch (err: any) {
      const code = err?.code ? `[${err.code}] ` : '';
      setDocError(`${code}${err?.message || 'Could not load private verification documents.'}`);
    } finally {
      setLoadingDocs(false);
    }
  };

  const mergedInspectDocs: VerificationDocRef[] = inspectingShop
    ? mergeVerificationDocuments<VerificationDocRef>(inspectingShop.verificationDocuments, inspectingPrivateDocs)
    : [];
  const mergedInspectDocCount = countValidVerificationDocuments(mergedInspectDocs);

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safeShops = shops || [];

  const filteredShops = safeShops.filter(shop => {
    if (!shop) return false;
    const matchesStatus = selectedStatus === 'ALL' || shop.status === selectedStatus;
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch = (shop.name || '').toLowerCase().includes(q) ||
                          (shop.ownerName || '').toLowerCase().includes(q) ||
                          (shop.email || '').toLowerCase().includes(q) ||
                          (shop.city || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (shop: Shop, newStatus: SellerStatus) => {
    const actionMap: Record<string, VerificationActionType> = {
      APPROVED: 'APPROVE',
      UNDER_REVIEW: 'MARK_UNDER_REVIEW',
      VERIFICATION_REQUIRED: 'REQUEST_DOCS',
      REJECTED: 'REJECT',
      SUSPENDED: 'SUSPEND',
    };
    const action = actionMap[newStatus] || 'MARK_UNDER_REVIEW';
    if ((action === 'REJECT' || action === 'REQUEST_DOCS') && !adminNote.trim()) {
      setFeedback({ type: 'error', text: `Please enter a reason or note in the box below before selecting ${newStatus.replace(/_/g, ' ')}.` });
      return;
    }

    if (action === 'APPROVE' && mergedInspectDocCount === 0) {
      setFeedback({
        type: 'error',
        text: `Cannot approve ${shop.name}: 0 verification documents uploaded. Request documents first.`,
      });
      return;
    }

    setSavingAction(true);
    setFeedback(null);
    try {
      const res = await executeAdminVerificationAction({
        businessId: shop.id,
        businessType: 'SELLER',
        businessName: shop.name,
        ownerId: shop.ownerId,
        email: shop.email,
        documents: mergedInspectDocs,
        action,
        reason: adminNote.trim(),
        adminUid: user?.uid,
      });

      if (!res.ok) {
        setFeedback({ type: 'error', text: res.error || 'Could not update seller status.' });
        return;
      }

      updateShopStatus(shop.id, newStatus, {
        skipRemoteWrite: res.firestoreSaved,
        reviewedAt: res.reviewedAt,
      });
      addAuditLog({
        action: `VERIFICATION_${action}`,
        entityId: shop.id,
        entityType: 'SHOP',
        performedBy: user?.uid || 'ADMIN',
        performedByName: user?.email || user?.displayName || 'EABAY Compliance Admin',
        details: `Seller "${shop.name}" status changed to ${newStatus}.${adminNote ? ` Note: ${adminNote}` : ''}`,
      });

      setInspectingShop({
        ...shop,
        status: newStatus,
        isOpen: newStatus === 'APPROVED' ? shop.isOpen : false,
        reviewedAt: res.reviewedAt,
      } as any);
      setAdminNote('');
      setFeedback({
        type: 'success',
        text: `${shop.name} updated to ${newStatus.replace(/_/g, ' ')}.${res.notificationSent ? ' Seller notified.' : ''}${res.warning ? ` (${res.warning})` : ''}`,
      });
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleStoreOpen = (shop: Shop) => {
    if (shop.status !== 'APPROVED') {
      setFeedback({ type: 'error', text: 'Approve this seller before opening their storefront.' });
      return;
    }
    const newOpenState = !shop.isOpen;
    updateShop(shop.id, { isOpen: newOpenState });
    addAuditLog({
      action: 'UPDATE',
      entityId: shop.id,
      entityType: 'SHOP',
      performedBy: user?.uid || 'ADMIN',
      performedByName: user?.email || user?.displayName || 'EABAY Admin',
      details: `Store "${shop.name}" status toggled to ${newOpenState ? 'OPEN' : 'PAUSED'}.`
    });

    if (inspectingShop && inspectingShop.id === shop.id) {
      setInspectingShop({ ...inspectingShop, isOpen: newOpenState });
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 font-display">Merchant & Seller Management</h2>
          <p className="text-xs text-slate-500">
            Review merchant registrations, inspect trade licenses, and enforce marketplace compliance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 bg-slate-100 rounded-xl text-xs font-black text-slate-800">
            {shops.length} Total Stores
          </span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search stores by name, owner, city, or email..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={e => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none w-full md:w-auto"
        >
          <option value="ALL">All Application Statuses</option>
          <option value="APPLICATION_RECEIVED">Application Received</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="VERIFICATION_REQUIRED">Verification Required</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {/* Stores Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Store & Logo</th>
                <th className="py-3.5 px-4">Owner</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Compliance Documents</th>
                <th className="py-3.5 px-4">Merchant Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredShops.map(shop => {
                const docsCount = shop.verificationDocuments?.length || 0;
                return (
                  <tr key={shop.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Store & Logo */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={shop.logoUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=100&auto=format&fit=crop'}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0"
                        />
                        <div className="max-w-[200px]">
                          <h4 className="font-bold text-slate-900 truncate">{shop.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">ID: {shop.id}</span>
                        </div>
                      </div>
                    </td>

                    {/* Owner */}
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 block">{shop.ownerName}</span>
                      <span className="text-[10px] text-slate-400">{shop.email}</span>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-slate-700 font-semibold">
                      {shop.category}
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4 text-slate-600">
                      <span className="block font-medium">{shop.city}, {shop.country}</span>
                      <span className="text-[10px] text-slate-400">{shop.town || shop.district}</span>
                    </td>

                    {/* Docs */}
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                        <FileText className="w-3 h-3 text-slate-400" />
                        {docsCount} File{docsCount !== 1 ? 's' : ''}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${
                        shop.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                        shop.status === 'REJECTED' || shop.status === 'SUSPENDED' ? 'bg-red-100 text-red-800' :
                        shop.status === 'UNDER_REVIEW' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {shop.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => void openShopInspector(shop)}
                        className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                      >
                        Inspect & Review
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECTION MODAL */}
      {inspectingShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div 
            className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src={inspectingShop.logoUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=100&auto=format&fit=crop'}
                  alt=""
                  className="w-10 h-10 rounded-xl object-cover"
                />
                <div>
                  <h3 className="text-base font-black text-slate-900 font-display leading-tight">
                    {inspectingShop.name}
                  </h3>
                  <span className="text-xs text-slate-400">
                    Owner: {inspectingShop.ownerName} • {inspectingShop.email}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setInspectingShop(null)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              
              {/* Status Decision Bar */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Application Decision
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Current: <strong className="text-slate-900">{inspectingShop.status}</strong>
                  </span>
                </div>

                {feedback && (
                  <div className={`p-3 rounded-xl text-xs font-bold border ${
                    feedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}>
                    {feedback.text}
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-1">
                    Admin Note / Rejection Reason (required for Reject or Request Docs)
                  </label>
                  <textarea
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Explain the decision or list missing documents..."
                    rows={2}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={savingAction || loadingDocs || mergedInspectDocCount === 0}
                    onClick={() => handleStatusChange(inspectingShop, 'APPROVED')}
                    title={
                      mergedInspectDocCount === 0
                        ? 'Cannot approve seller: 0 verification documents uploaded'
                        : 'Approve Seller'
                    }
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve Seller
                  </button>

                  <button
                    disabled={savingAction}
                    onClick={() => handleStatusChange(inspectingShop, 'UNDER_REVIEW')}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Clock className="w-3.5 h-3.5" /> Mark Under Review
                  </button>

                  <button
                    disabled={savingAction}
                    onClick={() => handleStatusChange(inspectingShop, 'VERIFICATION_REQUIRED')}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Request More Docs
                  </button>

                  <button
                    disabled={savingAction}
                    onClick={() => handleStatusChange(inspectingShop, 'REJECTED')}
                    className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject Application
                  </button>

                  <button
                    disabled={savingAction}
                    onClick={() => handleStatusChange(inspectingShop, 'SUSPENDED')}
                    className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    Suspend Store
                  </button>
                </div>
              </div>

              {/* Compliance Documents Inspection */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Verification Documents Submitted ({mergedInspectDocCount})
                </h4>

                {loadingDocs && (
                  <p className="text-xs text-blue-700 font-bold flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading private verification documents...
                  </p>
                )}

                {docError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                    {docError}
                  </div>
                )}

                {!loadingDocs && mergedInspectDocCount === 0 ? (
                  <p className="text-xs text-rose-700 font-semibold italic">
                    No valid legal documents submitted yet. Approval is blocked until at least 1 document is uploaded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {mergedInspectDocs.map((d) => (
                      <div key={d.id || d.fileId || d.url || d.name} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-slate-900 block">{d.type || 'DOCUMENT'}</span>
                            <span className="text-[11px] font-mono text-slate-500 block truncate max-w-[260px]">{d.name}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {(d.url || d.fileId) && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewDoc({
                                    label: d.type || 'Verification Document',
                                    name: d.name || 'Document',
                                    url: d.url,
                                    fileId: d.fileId,
                                  })
                                }
                                className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" /> Preview
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await cloudStorageService.openOrDownloadProtectedFile(
                                    d.url || d.fileId!,
                                    d.name || 'document',
                                    false,
                                    d.fileId
                                  );
                                  if (!res.success) setDocError(res.error || 'Could not open document.');
                                }}
                                className="px-2 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" /> Open
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await cloudStorageService.openOrDownloadProtectedFile(
                                    d.url || d.fileId!,
                                    d.name || 'document',
                                    true,
                                    d.fileId
                                  );
                                  if (!res.success) setDocError(res.error || 'Could not download document.');
                                }}
                                className="px-2 py-1 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3" /> Download
                              </button>
                            </>
                          )}
                          <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-700">
                            {d.status || 'PENDING'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Store Information Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Contact Details</span>
                  <p><strong>Phone:</strong> {inspectingShop.phone || 'N/A'}</p>
                  <p><strong>WhatsApp:</strong> {inspectingShop.whatsapp || 'N/A'}</p>
                  <p><strong>Email:</strong> {inspectingShop.email}</p>
                  <p><strong>Website:</strong> {inspectingShop.website || 'N/A'}</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Physical Address</span>
                  <p><strong>Address:</strong> {inspectingShop.address}</p>
                  <p><strong>Town/City:</strong> {inspectingShop.town}, {inspectingShop.city}</p>
                  <p><strong>Region/Country:</strong> {inspectingShop.region}, {inspectingShop.country}</p>
                  <p><strong>Hours:</strong> {inspectingShop.openingHours || 'N/A'}</p>
                </div>
              </div>

              {/* Description */}
              <div className="p-3.5 bg-slate-50 rounded-xl text-xs space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Business Description</span>
                <p className="text-slate-700 leading-relaxed">{inspectingShop.description}</p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-between items-center shrink-0">
              <button
                onClick={() => handleToggleStoreOpen(inspectingShop)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  inspectingShop.isOpen
                    ? 'bg-red-50 text-red-700 hover:bg-red-100'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {inspectingShop.isOpen ? 'Pause Store' : 'Open Store'}
              </button>

              <button
                onClick={() => setInspectingShop(null)}
                className="px-5 py-2 bg-[#0F172A] text-white rounded-xl text-xs font-black"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      <ProtectedDocumentPreviewModal documentItem={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
