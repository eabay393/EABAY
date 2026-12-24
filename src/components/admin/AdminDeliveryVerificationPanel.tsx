import React, { useEffect, useState } from 'react';
import {
  CheckCircle2, Eye, FileText, RefreshCw, ShieldCheck, Truck, XCircle, AlertTriangle, Ban, RotateCcw
} from 'lucide-react';
import {
  fetchDriverPrivateKycStrict,
  listDriverProfilesStrict,
  reviewDriverApplication,
  type DriverPrivateKyc,
  type DriverPublicProfile,
} from '../../lib/deliveryService';
import {
  DRIVER_VERIFICATION_STATUS_META,
  getServiceModeLabel,
  getVehicleLabel,
  type DriverVerificationStatus,
} from '../../lib/deliveryStatus';
import {
  ProtectedDocumentPreviewModal,
  type ProtectedDocumentPreviewItem,
} from '../common/ProtectedDocumentPreviewModal';
import { buildSafeWhatsAppUrl } from '../../lib/businessUrls';

const STATUS_FILTERS: Array<'ALL' | DriverVerificationStatus> = [
  'ALL',
  'PENDING_VERIFICATION',
  'UNDER_REVIEW',
  'DOCUMENTS_REQUIRED',
  'APPROVED',
  'REJECTED',
  'SUSPENDED',
];

export const AdminDeliveryVerificationPanel: React.FC = () => {
  const [drivers, setDrivers] = useState<DriverPublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | DriverVerificationStatus>('ALL');
  const [selectedDriver, setSelectedDriver] = useState<DriverPublicProfile | null>(null);
  const [selectedKyc, setSelectedKyc] = useState<DriverPrivateKyc | null>(null);
  const [loadingKyc, setLoadingKyc] = useState(false);
  const [kycError, setKycError] = useState<string | null>(null);
  const [actionNote, setActionNote] = useState('');
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewDoc, setPreviewDoc] = useState<ProtectedDocumentPreviewItem | null>(null);

  const loadDrivers = async () => {
    setLoading(true);
    const { drivers: list, error } = await listDriverProfilesStrict();
    setDrivers(list);
    if (error) {
      setFeedback({ type: 'error', text: `Could not load drivers: ${error}` });
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadDrivers();
  }, []);

  const handleInspect = async (driver: DriverPublicProfile) => {
    setSelectedDriver(driver);
    setActionNote(driver.rejectionReason || driver.requestedDocumentsNote || '');
    setLoadingKyc(true);
    setKycError(null);
    setSelectedKyc(null);
    const { kyc, error } = await fetchDriverPrivateKycStrict(driver.uid);
    if (error) {
      setKycError(error);
    }
    setSelectedKyc(kyc);
    setLoadingKyc(false);
  };

  const selectedKycDocCount = selectedKyc
    ? [
        selectedKyc.idDocumentUrl || selectedKyc.idDocumentFileId,
        selectedKyc.drivingLicenseUrl || selectedKyc.drivingLicenseFileId,
        selectedKyc.vehicleDocumentUrl || selectedKyc.vehicleDocumentFileId,
      ].filter((v) => Boolean(v && String(v).trim())).length
    : 0;

  const handleDecision = async (driver: DriverPublicProfile, status: DriverVerificationStatus) => {
    if ((status === 'REJECTED' || status === 'DOCUMENTS_REQUIRED' || status === 'SUSPENDED') && !actionNote.trim()) {
      setFeedback({ type: 'error', text: `Please enter a reason/note before marking ${status.replace(/_/g, ' ')}.` });
      return;
    }

    setBusyUid(driver.uid);
    setFeedback(null);
    const res = await reviewDriverApplication({
      driverUid: driver.uid,
      status,
      reason: actionNote.trim() || undefined,
    });
    setBusyUid(null);

    if (!res.success) {
      setFeedback({ type: 'error', text: res.error || 'Could not update driver verification.' });
      return;
    }

    setFeedback({
      type: 'success',
      text: `${driver.fullName} updated to ${status.replace(/_/g, ' ')}. Driver notified.`,
    });
    await loadDrivers();
    setSelectedDriver((prev) =>
      prev && prev.uid === driver.uid
        ? { ...prev, verificationStatus: status, isVerified: status === 'APPROVED', isOnline: status === 'APPROVED' ? prev.isOnline : false }
        : prev
    );
  };

  const filtered = drivers.filter((d) => filter === 'ALL' || d.verificationStatus === filter);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-emerald-600" />
            Delivery Driver Verification &amp; Fleet
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Review driver ID documents and driving licences stored privately before approving active delivery partners.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadDrivers()}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Applications
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => {
          const count = st === 'ALL' ? drivers.length : drivers.filter((d) => d.verificationStatus === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-colors ${
                filter === st ? 'bg-[#0F172A] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st.replace(/_/g, ' ')} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="bg-white rounded-3xl p-10 text-center text-xs font-bold text-slate-400 border border-slate-100">
              Loading driver applications...
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-slate-200">
              <Truck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-black text-slate-700">No driver applications in this view.</p>
            </div>
          ) : (
            filtered.map((driver) => {
              const meta = DRIVER_VERIFICATION_STATUS_META[driver.verificationStatus] || DRIVER_VERIFICATION_STATUS_META.PENDING_VERIFICATION;
              const isSelected = selectedDriver?.uid === driver.uid;
              return (
                <div
                  key={driver.uid}
                  className={`bg-white rounded-2xl border p-4 shadow-sm flex flex-wrap items-center justify-between gap-4 transition-all ${
                    isSelected ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                      {driver.profilePhotoUrl ? (
                        <img src={driver.profilePhotoUrl} alt={driver.fullName} className="w-full h-full object-cover" />
                      ) : (
                        <Truck className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-black text-sm text-slate-900 truncate">{driver.fullName}</h4>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                        {getVehicleLabel(driver.vehicleType)} {driver.vehicleRegistration ? `• ${driver.vehicleRegistration}` : ''} • {driver.city}, {driver.country}
                      </p>
                      <p className="text-[11px] font-bold text-slate-700 mt-0.5">
                        {getServiceModeLabel(driver.serviceMode)} • {driver.completedDeliveries || 0} completed
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleInspect(driver)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect &amp; Review
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Review Drawer / Panel */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm h-fit space-y-4">
          {!selectedDriver ? (
            <div className="text-center py-10 text-xs text-slate-400 font-bold">
              <ShieldCheck className="w-10 h-10 mx-auto mb-2 opacity-40" />
              Select a driver application to review private documents and take action.
            </div>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-black text-base text-slate-900">{selectedDriver.fullName}</h3>
                <p className="text-xs text-slate-500">{selectedDriver.email}</p>
                {selectedDriver.whatsapp && (
                  <a
                    href={buildSafeWhatsAppUrl(selectedDriver.whatsapp, `Hello ${selectedDriver.fullName}, regarding your EABAY Delivery driver application.`) || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1.5 text-xs font-black text-emerald-700 hover:underline"
                  >
                    WhatsApp: {selectedDriver.whatsapp}
                  </a>
                )}
              </div>

              <div className="text-xs space-y-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-bold">Service Mode</span>
                  <span className="font-black text-slate-900 text-right">{getServiceModeLabel(selectedDriver.serviceMode)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-bold">Vehicle</span>
                  <span className="font-black text-slate-900">{getVehicleLabel(selectedDriver.vehicleType)}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-bold">Reg #</span>
                  <span className="font-mono font-black text-slate-900">{selectedDriver.vehicleRegistration || 'N/A'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 font-bold">Address</span>
                  <span className="font-bold text-slate-800 text-right">{selectedDriver.streetAddress}, {selectedDriver.city}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">Private Verification Records</h4>
                {loadingKyc ? (
                  <p className="text-xs text-slate-400 font-bold">Loading private documents...</p>
                ) : kycError ? (
                  <p className="text-xs text-rose-700 font-bold bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                    Failed to read private KYC documents: {kycError}
                  </p>
                ) : !selectedKyc || selectedKycDocCount === 0 ? (
                  <p className="text-xs text-rose-600 font-bold">
                    {!selectedKyc
                      ? 'No private KYC record found. Approval is blocked until documents are uploaded.'
                      : '0 verification documents uploaded. Approval is blocked until at least 1 document is uploaded.'}
                  </p>
                ) : (
                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between">
                      <span className="text-slate-500 font-bold">{selectedKyc.idType}</span>
                      <span className="font-mono font-black text-slate-900">{selectedKyc.idNumber}</span>
                    </div>

                    {selectedKyc.idDocumentUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            name: selectedKyc.idDocumentName || 'Driver ID Document',
                            label: `${selectedDriver.fullName} — ${selectedKyc.idType}`,
                            url: selectedKyc.idDocumentUrl,
                            fileId: selectedKyc.idDocumentFileId,
                          })
                        }
                        className="w-full p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-black flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2"><FileText className="w-4 h-4" /> Preview ID Document</span>
                        <Eye className="w-4 h-4" />
                      </button>
                    )}

                    {selectedKyc.drivingLicenseUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            name: selectedKyc.drivingLicenseName || 'Driving Licence',
                            label: `${selectedDriver.fullName} — Driving Licence`,
                            url: selectedKyc.drivingLicenseUrl,
                            fileId: selectedKyc.drivingLicenseFileId,
                          })
                        }
                        className="w-full p-3 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 font-black flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2"><FileText className="w-4 h-4" /> Preview Driving Licence</span>
                        <Eye className="w-4 h-4" />
                      </button>
                    )}

                    {selectedKyc.vehicleDocumentUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            name: selectedKyc.vehicleDocumentName || 'Vehicle Document',
                            label: `${selectedDriver.fullName} — Vehicle Document`,
                            url: selectedKyc.vehicleDocumentUrl,
                            fileId: selectedKyc.vehicleDocumentFileId,
                          })
                        }
                        className="w-full p-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 font-black flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2"><FileText className="w-4 h-4" /> Preview Vehicle Document</span>
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Admin Review Note / Reason
                </label>
                <textarea
                  rows={2}
                  value={actionNote}
                  onChange={(e) => setActionNote(e.target.value)}
                  placeholder="Required for Reject, Suspend, or Request Docs..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busyUid === selectedDriver.uid || loadingKyc || Boolean(kycError) || selectedKycDocCount === 0}
                  onClick={() => void handleDecision(selectedDriver, 'APPROVED')}
                  title={
                    selectedKycDocCount === 0
                      ? 'Cannot approve driver: 0 verification documents uploaded'
                      : 'Approve Driver'
                  }
                  className="px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve Driver
                </button>
                <button
                  type="button"
                  disabled={busyUid === selectedDriver.uid}
                  onClick={() => void handleDecision(selectedDriver, 'UNDER_REVIEW')}
                  className="px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Eye className="w-3.5 h-3.5" /> Under Review
                </button>
                <button
                  type="button"
                  disabled={busyUid === selectedDriver.uid}
                  onClick={() => void handleDecision(selectedDriver, 'DOCUMENTS_REQUIRED')}
                  className="px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Request Docs
                </button>
                <button
                  type="button"
                  disabled={busyUid === selectedDriver.uid}
                  onClick={() => void handleDecision(selectedDriver, 'REJECTED')}
                  className="px-3 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="w-3.5 h-3.5" /> Reject
                </button>
                {selectedDriver.verificationStatus === 'APPROVED' && (
                  <button
                    type="button"
                    disabled={busyUid === selectedDriver.uid}
                    onClick={() => void handleDecision(selectedDriver, 'SUSPENDED')}
                    className="col-span-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Ban className="w-3.5 h-3.5" /> Suspend Driver
                  </button>
                )}
                {selectedDriver.verificationStatus === 'SUSPENDED' && (
                  <button
                    type="button"
                    disabled={busyUid === selectedDriver.uid || loadingKyc || Boolean(kycError) || selectedKycDocCount === 0}
                    onClick={() => void handleDecision(selectedDriver, 'APPROVED')}
                    title={
                      selectedKycDocCount === 0
                        ? 'Cannot restore driver: 0 verification documents uploaded'
                        : 'Restore Driver'
                    }
                    className="col-span-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restore Driver
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <ProtectedDocumentPreviewModal documentItem={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
