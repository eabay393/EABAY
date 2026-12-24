import React, { useCallback, useEffect, useState } from 'react';
import {
  MapPin, Package, LogOut, TrendingUp, Navigation, Camera, ShieldCheck,
  Upload, Trash2, CheckCircle2, FileText, Truck, MessageSquare, RefreshCw,
  Clock, AlertCircle, User
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth } from '../../lib/firebase';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import { BusinessSupportHub } from '../../components/support/BusinessSupportHub';
import { cloudStorageService, type StorageFileListItem } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../../components/common/StorageUploadStatus';
import { ProtectedFilePreview } from '../../components/common/ProtectedFilePreview';
import { DriverRegistrationForm } from '../../components/delivery/DriverRegistrationForm';
import { TrustBadge } from '../../components/common/TrustBadge';
import { ProfileSwitcher } from '../../components/account/ProfileSwitcher';
import {
  acceptDeliveryRequest,
  advanceDeliveryRequestStatus,
  fetchDriverPrivateKyc,
  fetchDriverProfile,
  listAvailableDeliveryRequestsForDriver,
  listDeliveryRequestsForDriver,
  rejectDeliveryRequest,
  updateDriverOnlineStatus,
  type DeliveryRequest,
  type DriverPrivateKyc,
  type DriverPublicProfile,
} from '../../lib/deliveryService';
import {
  DELIVERY_STATUS_META,
  DRIVER_STEP_BUTTON_META,
  DRIVER_VERIFICATION_STATUS_META,
  getServiceModeLabel,
  getVehicleLabel,
} from '../../lib/deliveryStatus';
import { buildSafeWhatsAppUrl } from '../../lib/businessUrls';

type DriverTab = 'AVAILABLE' | 'ACTIVE' | 'HISTORY' | 'PROFILE' | 'DOCUMENTS' | 'SUPPORT';

export const RiderDashboard: React.FC = () => {
  const { user, setActiveTab, currentLocation } = useAppStore();
  const uid = auth.currentUser?.uid || user?.uid || '';

  const [activeTab, setLocalTab] = useState<DriverTab>('AVAILABLE');
  const [driverProfile, setDriverProfile] = useState<DriverPublicProfile | null>(null);
  const [driverKyc, setDriverKyc] = useState<DriverPrivateKyc | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [availableJobs, setAvailableJobs] = useState<DeliveryRequest[]>([]);
  const [myJobs, setMyJobs] = useState<DeliveryRequest[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [busyJobId, setBusyJobId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [deliveryProofs, setDeliveryProofs] = useState<Record<string, string>>({});
  const [proofUploadTarget, setProofUploadTarget] = useState<string | null>(null);
  const [proofUploadProgress, setProofUploadProgress] = useState(0);
  const [proofUploadError, setProofUploadError] = useState<string | null>(null);

  const [driverDocs, setDriverDocs] = useState<StorageFileListItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);
  const [docUploadProgress, setDocUploadProgress] = useState(0);
  const [docUploadError, setDocUploadError] = useState<string | null>(null);
  const [docUploadSuccess, setDocUploadSuccess] = useState<string | null>(null);

  const defaultCurrency =
    currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const refreshProfileAndJobs = useCallback(async () => {
    if (!uid) {
      setLoadingProfile(false);
      return;
    }
    setLoadingProfile(true);
    const [profile, kyc] = await Promise.all([
      fetchDriverProfile(uid),
      fetchDriverPrivateKyc(uid),
    ]);
    setDriverProfile(profile);
    setDriverKyc(kyc);
    setLoadingProfile(false);

    if (!profile) {
      setLocalTab('PROFILE');
      return;
    }

    setLoadingJobs(true);
    const [assigned, available] = await Promise.all([
      listDeliveryRequestsForDriver(uid),
      profile.isVerified && profile.verificationStatus === 'APPROVED' && profile.isOnline
        ? listAvailableDeliveryRequestsForDriver(profile)
        : Promise.resolve([]),
    ]);
    setMyJobs(assigned);
    setAvailableJobs(available);
    setLoadingJobs(false);
  }, [uid]);

  useEffect(() => {
    void refreshProfileAndJobs();
  }, [refreshProfileAndJobs]);

  const loadDriverDocuments = async () => {
    if (!auth.currentUser) return;
    setLoadingDocs(true);
    const res = await cloudStorageService.listUserFiles({ bucket: 'verification-documents' });
    setLoadingDocs(false);
    if (!res.error) setDriverDocs(res.files || []);
  };

  useEffect(() => {
    if (activeTab === 'DOCUMENTS') {
      void loadDriverDocuments();
    }
  }, [activeTab]);

  const handleToggleOnline = async () => {
    if (!driverProfile || !driverProfile.isVerified || driverProfile.verificationStatus !== 'APPROVED') {
      setFeedback({ type: 'error', text: 'Your driver account must be approved by an administrator before going online.' });
      return;
    }
    const nextOnline = !driverProfile.isOnline;
    const res = await updateDriverOnlineStatus(driverProfile.uid, nextOnline);
    if (!res.success) {
      setFeedback({ type: 'error', text: res.error || 'Could not update availability status.' });
      return;
    }
    const updated = { ...driverProfile, isOnline: nextOnline };
    setDriverProfile(updated);
    if (nextOnline) {
      const avail = await listAvailableDeliveryRequestsForDriver(updated);
      setAvailableJobs(avail);
    } else {
      setAvailableJobs([]);
    }
  };

  const handleAcceptJob = async (req: DeliveryRequest) => {
    if (!driverProfile) return;
    setBusyJobId(req.id);
    setFeedback(null);
    const res = await acceptDeliveryRequest(req.id, driverProfile);
    setBusyJobId(null);
    if (!res.success) {
      setFeedback({ type: 'error', text: res.error || 'Could not accept delivery request.' });
      return;
    }
    setFeedback({ type: 'success', text: `Accepted delivery #${req.requestNumber}!` });
    setLocalTab('ACTIVE');
    await refreshProfileAndJobs();
  };

  const handleRejectJob = async (req: DeliveryRequest) => {
    if (!driverProfile) return;
    setBusyJobId(req.id);
    setFeedback(null);
    const res = await rejectDeliveryRequest(req.id, driverProfile.uid);
    setBusyJobId(null);
    if (!res.success) {
      setFeedback({ type: 'error', text: res.error || 'Could not decline delivery request.' });
      return;
    }
    setAvailableJobs((prev) => prev.filter((item) => item.id !== req.id));
    setFeedback({ type: 'success', text: `Declined delivery #${req.requestNumber}. It remains open for other drivers.` });
  };

  const handleAdvanceStatus = async (req: DeliveryRequest) => {
    const step = DRIVER_STEP_BUTTON_META[req.status];
    if (!step || !driverProfile) return;
    setBusyJobId(req.id);
    setFeedback(null);
    const res = await advanceDeliveryRequestStatus({
      requestId: req.id,
      nextStatus: step.next,
      actorUid: driverProfile.uid,
      actorName: driverProfile.fullName,
      deliveryProofUrl: deliveryProofs[req.id] || undefined,
    });
    setBusyJobId(null);
    if (!res.success) {
      setFeedback({ type: 'error', text: res.error || 'Could not update delivery status.' });
      return;
    }
    setFeedback({
      type: 'success',
      text: `Delivery #${req.requestNumber} updated to ${DELIVERY_STATUS_META[step.next].label}.`,
    });
    await refreshProfileAndJobs();
  };

  const handleUploadDeliveryProof = async (requestId: string, file: File) => {
    setProofUploadTarget(requestId);
    setProofUploadProgress(0);
    setProofUploadError(null);
    const res = await cloudStorageService.replaceFile(
      deliveryProofs[requestId],
      file,
      file.name,
      'application-media',
      { entityId: requestId, entityType: 'delivery_request_proof', onProgress: setProofUploadProgress }
    );
    setProofUploadTarget(null);
    if (!res.success || !res.url) {
      setProofUploadError(res.error || 'Failed to upload delivery proof photo.');
      return;
    }
    setDeliveryProofs((prev) => ({ ...prev, [requestId]: res.url }));
  };

  const handleUploadDriverDoc = async (docTypeLabel: string, file: File) => {
    setUploadingDocType(docTypeLabel);
    setDocUploadProgress(0);
    setDocUploadError(null);
    setDocUploadSuccess(null);
    const existing = driverDocs.find((d) => d.entityType === docTypeLabel);
    const res = await cloudStorageService.replaceFile(
      existing?.url,
      file,
      file.name,
      'verification-documents',
      { entityId: uid || 'rider', entityType: docTypeLabel, onProgress: setDocUploadProgress }
    );
    setUploadingDocType(null);
    if (!res.success) {
      setDocUploadError(res.error || 'Unable to upload driver verification document.');
      return;
    }
    setDocUploadSuccess(`${docTypeLabel.replace(/_/g, ' ')} saved to private verification storage.`);
    await loadDriverDocuments();
  };

  const handleDeleteDriverDoc = async (fileId: string) => {
    const res = await cloudStorageService.deleteFile(fileId);
    if (res.success) setDriverDocs((prev) => prev.filter((f) => f.fileId !== fileId));
    else setDocUploadError(res.error || 'Failed to delete document.');
  };

  const handleLogout = async () => {
    await firebaseSignOutCompletely();
    setActiveTab('home');
  };

  const isApproved = Boolean(driverProfile?.isVerified && driverProfile.verificationStatus === 'APPROVED');
  const activeJobs = myJobs.filter((j) => j.status !== 'DELIVERED' && j.status !== 'CANCELLED');
  const completedJobs = myJobs.filter((j) => j.status === 'DELIVERED');
  const totalEarnings = completedJobs.reduce((sum, j) => sum + (Number(j.estimatedFee) || 0), 0);
  const verificationMeta = driverProfile
    ? DRIVER_VERIFICATION_STATUS_META[driverProfile.verificationStatus]
    : null;

  const DRIVER_KYC_SLOTS = [
    { key: 'driver_license', title: "Driver's License (Front & Back PDF/Photo)" },
    { key: 'driver_national_id', title: 'Government ID / Passport' },
    { key: 'vehicle_registration', title: 'Vehicle Registration & Insurance' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 lg:pb-8">
      {/* Header */}
      <div className="bg-[#0F172A] pt-10 pb-24 px-6 text-white relative">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              {driverProfile?.profilePhotoUrl ? (
                <img src={driverProfile.profilePhotoUrl} alt={driverProfile.fullName} className="w-full h-full object-cover" />
              ) : (
                <Truck className="w-6 h-6 text-emerald-400" />
              )}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black font-display flex items-center gap-2">
                <span>{driverProfile?.fullName || user?.displayName || 'EABAY Delivery Driver'}</span>
                <TrustBadge
                  type="RIDER"
                  status={driverProfile?.verificationStatus}
                  isVerified={driverProfile?.isVerified}
                  iconOnly
                  size="md"
                />
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                {verificationMeta ? (
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black ${verificationMeta.badgeClass}`}>
                    {verificationMeta.label}
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black">
                    Registration Incomplete
                  </span>
                )}
                {driverProfile && (
                  <span className="text-xs font-bold text-slate-300">
                    {getServiceModeLabel(driverProfile.serviceMode)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <ProfileSwitcher variant="compact" />
            {isApproved && (
              <button
                type="button"
                onClick={() => void handleToggleOnline()}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  driverProfile?.isOnline
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-slate-700 text-white hover:bg-slate-600'
                }`}
              >
                {driverProfile?.isOnline ? '● Online' : '○ Offline'}
              </button>
            )}
            <button
              type="button"
              onClick={() => void refreshProfileAndJobs()}
              className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loadingJobs || loadingProfile ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-16 relative z-20 space-y-5">
        {/* Approval Notice */}
        {!loadingProfile && !isApproved && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950">
              <p className="font-black">
                {driverProfile ? verificationMeta?.label : 'Complete Driver Registration'}
              </p>
              <p className="mt-0.5 font-medium">
                {driverProfile
                  ? verificationMeta?.description
                  : 'Submit your driver profile, vehicle information, ID document, and driving licence. Drivers are only activated after administrator verification.'}
              </p>
            </div>
          </div>
        )}

        {feedback && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Real Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
              <Package className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-bold text-slate-500">Completed Deliveries</p>
            <h3 className="text-2xl font-black text-slate-900">{completedJobs.length}</h3>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-bold text-slate-500">Recorded Earnings</p>
            <h3 className="text-2xl font-black text-slate-900">
              {driverProfile?.currency || defaultCurrency}
              {totalEarnings.toFixed(2)}
            </h3>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
              <Truck className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-bold text-slate-500">Active Jobs</p>
            <h3 className="text-2xl font-black text-slate-900">{activeJobs.length}</h3>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-2">
              <User className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-bold text-slate-500">Vehicle</p>
            <h3 className="text-sm font-black text-slate-900 truncate">
              {driverProfile ? getVehicleLabel(driverProfile.vehicleType) : 'Not set'}
            </h3>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex border-b border-slate-100 overflow-x-auto">
            {([
              { id: 'AVAILABLE', label: `Requests (${availableJobs.length})` },
              { id: 'ACTIVE', label: `Active (${activeJobs.length})` },
              { id: 'HISTORY', label: `History (${completedJobs.length})` },
              { id: 'PROFILE', label: 'Driver Profile & Registration' },
              { id: 'DOCUMENTS', label: 'KYC Documents' },
              { id: 'SUPPORT', label: 'Support' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLocalTab(tab.id)}
                className={`flex-1 min-w-[125px] py-3.5 px-3 font-black text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id ? 'bg-[#0F172A] text-white' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 bg-slate-50">
            {activeTab === 'AVAILABLE' && (
              <div className="space-y-4">
                {!isApproved ? (
                  <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200 px-4">
                    <ShieldCheck className="w-10 h-10 text-amber-500 mx-auto mb-2" />
                    <p className="font-black text-slate-800 text-sm">Approval Required Before Viewing Jobs</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Complete your registration and wait for an administrator to verify your ID and licence.
                    </p>
                  </div>
                ) : !driverProfile?.isOnline ? (
                  <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200 px-4">
                    <p className="font-black text-slate-700 text-sm">You are currently offline.</p>
                    <button
                      type="button"
                      onClick={() => void handleToggleOnline()}
                      className="mt-3 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
                    >
                      Go Online to Receive Requests
                    </button>
                  </div>
                ) : availableJobs.length === 0 ? (
                  <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold text-sm">
                      No waiting delivery requests matching your mode ({getServiceModeLabel(driverProfile.serviceMode)}).
                    </p>
                  </div>
                ) : (
                  availableJobs.map((req) => (
                    <div key={req.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap justify-between items-start gap-4">
                      <div className="space-y-1.5 flex-1 min-w-[220px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 uppercase">
                            {req.source}
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-500">#{req.requestNumber}</span>
                        </div>
                        <h4 className="font-black text-slate-900 text-sm">{req.itemDescription}</h4>
                        <p className="text-xs text-slate-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span><strong>Pickup:</strong> {req.pickupAddress}</span>
                        </p>
                        <p className="text-xs text-slate-600 flex items-center gap-1.5">
                          <Navigation className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span><strong>Dropoff:</strong> {req.dropoffAddress} ({req.recipientName})</span>
                        </p>
                      </div>
                      <div className="text-right space-y-2 shrink-0">
                        <p className="text-lg font-black text-emerald-600">
                          {req.currency}{Number(req.estimatedFee || 0).toFixed(2)}
                        </p>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyJobId === req.id}
                            onClick={() => void handleRejectJob(req)}
                            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 text-rose-700 font-black text-xs cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={busyJobId === req.id}
                            onClick={() => void handleAcceptJob(req)}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs cursor-pointer"
                          >
                            {busyJobId === req.id ? 'Accepting...' : 'Accept'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'ACTIVE' && (
              <div className="space-y-4">
                {activeJobs.length === 0 ? (
                  <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold text-sm">No active deliveries right now.</p>
                  </div>
                ) : (
                  activeJobs.map((req) => {
                    const stepMeta = DRIVER_STEP_BUTTON_META[req.status];
                    const statusMeta = DELIVERY_STATUS_META[req.status];
                    const waUrl = buildSafeWhatsAppUrl(
                      req.recipientWhatsapp || req.customerWhatsapp,
                      `Hello ${req.recipientName}, this is ${driverProfile?.fullName || 'your EABAY driver'} regarding delivery #${req.requestNumber} (${statusMeta.label}).`
                    );
                    const proofUrl = deliveryProofs[req.id] || req.deliveryProofUrl;
                    return (
                      <div key={req.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase ${statusMeta.badgeClass}`}>
                                {statusMeta.label}
                              </span>
                              <span className="font-mono text-xs text-slate-500 font-bold">#{req.requestNumber}</span>
                            </div>
                            <h4 className="font-black text-slate-900 text-base">{req.itemDescription}</h4>
                          </div>
                          <span className="font-black text-emerald-600 text-lg">
                            {req.currency}{Number(req.estimatedFee || 0).toFixed(2)}
                          </span>
                        </div>

                        <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 space-y-2.5 text-xs">
                          <div className="flex items-start gap-2.5">
                            <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-slate-400 uppercase text-[10px]">Pickup</p>
                              <p className="font-bold text-slate-800">{req.merchantName ? `${req.merchantName} — ` : ''}{req.pickupAddress}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2.5">
                            <Navigation className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-slate-400 uppercase text-[10px]">Dropoff</p>
                              <p className="font-bold text-slate-800">{req.recipientName} • {req.dropoffAddress}</p>
                            </div>
                          </div>
                        </div>

                        {req.status === 'IN_TRANSIT' && (
                          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                <Camera className="w-4 h-4 text-emerald-600" />
                                Proof of Delivery Photo (Optional)
                              </span>
                              <label className="cursor-pointer px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <Upload className="w-3.5 h-3.5" />
                                <span>{proofUrl ? 'Replace' : 'Upload Photo'}</span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    e.target.value = '';
                                    if (f) void handleUploadDeliveryProof(req.id, f);
                                  }}
                                />
                              </label>
                            </div>
                            {proofUploadTarget === req.id && (
                              <StorageUploadStatus
                                uploading
                                progress={proofUploadProgress}
                                label="Uploading proof photo..."
                                error={proofUploadError}
                              />
                            )}
                            {proofUrl && (
                              <img src={proofUrl} alt="Delivery proof" className="w-16 h-16 rounded-lg object-cover border border-slate-200" />
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white text-xs font-black flex items-center gap-1.5"
                            >
                              <MessageSquare className="w-4 h-4" />
                              WhatsApp Customer
                            </a>
                          )}
                          {stepMeta && (
                            <button
                              type="button"
                              disabled={busyJobId === req.id}
                              onClick={() => void handleAdvanceStatus(req)}
                              className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black cursor-pointer disabled:opacity-50 ${stepMeta.buttonClass}`}
                            >
                              {busyJobId === req.id ? 'Updating...' : stepMeta.label}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'HISTORY' && (
              <div className="space-y-3">
                {completedJobs.length === 0 ? (
                  <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold text-sm">No completed deliveries yet.</p>
                  </div>
                ) : (
                  completedJobs.map((req) => (
                    <div key={req.id} className="bg-white rounded-2xl border border-slate-100 p-4 flex justify-between items-center shadow-sm">
                      <div>
                        <h4 className="font-black text-slate-900 text-sm">#{req.requestNumber} — {req.itemDescription}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{req.pickupAddress} → {req.dropoffAddress}</p>
                        <p className="text-[11px] font-bold text-emerald-600 mt-1">
                          Delivered {req.deliveredAt ? new Date(req.deliveredAt).toLocaleString() : ''}
                        </p>
                      </div>
                      <span className="font-black text-slate-900 text-base">
                        {req.currency}{Number(req.estimatedFee || 0).toFixed(2)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'PROFILE' && (
              <DriverRegistrationForm
                existingProfile={driverProfile}
                existingKyc={driverKyc}
                defaultName={user?.displayName || ''}
                defaultEmail={user?.email || auth.currentUser?.email || ''}
                defaultWhatsapp={user?.phone || ''}
                defaultCurrency={defaultCurrency}
                onSaved={(saved) => {
                  setDriverProfile(saved);
                  void refreshProfileAndJobs();
                }}
              />
            )}

            {activeTab === 'DOCUMENTS' && (
              <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-emerald-600" />
                      Private Driver Verification Documents
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Stored securely in private storage with expiring signed links.
                    </p>
                  </div>
                  {loadingDocs && <span className="text-xs font-bold text-slate-400">Syncing...</span>}
                </div>

                <StorageUploadStatus
                  uploading={Boolean(uploadingDocType)}
                  progress={docUploadProgress}
                  label="Uploading private verification document..."
                  error={docUploadError}
                  successMessage={docUploadSuccess}
                />

                <div className="space-y-3">
                  {DRIVER_KYC_SLOTS.map((slot) => {
                    const stored = driverDocs.find((d) => d.entityType === slot.key);
                    const isBusy = uploadingDocType === slot.key;
                    return (
                      <div key={slot.key} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                            <div>
                              <p className="text-xs font-black text-slate-900">{slot.title}</p>
                              <p className="text-[11px] text-slate-500">
                                {stored ? `${stored.filename} • ${(stored.sizeBytes / 1024).toFixed(1)} KB` : 'Not uploaded yet'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="cursor-pointer px-3.5 py-2 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{isBusy ? 'Uploading...' : stored ? 'Replace' : 'Upload'}</span>
                              <input
                                type="file"
                                accept=".pdf,image/jpeg,image/png,image/webp"
                                disabled={isBusy}
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  if (f) void handleUploadDriverDoc(slot.key, f);
                                }}
                              />
                            </label>
                            {stored && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteDriverDoc(stored.fileId)}
                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl"
                                title="Delete document"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        {stored && (
                          <ProtectedFilePreview
                            fileUrl={stored.url}
                            filename={stored.filename}
                            label={slot.title}
                            compact
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'SUPPORT' && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <BusinessSupportHub
                  businessType="RIDER"
                  businessName={driverProfile?.fullName || user?.displayName || 'Courier Partner'}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
