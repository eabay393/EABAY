import React, { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Clock, ShieldCheck, XCircle } from 'lucide-react';
import { Restaurant } from '../../types';
import { BusinessSupportHub } from '../support/BusinessSupportHub';
import { VerificationCenter } from '../security/VerificationCenter';
import { TrustBadge } from '../common/TrustBadge';
import { fetchVerificationStatusFromServer } from '../../lib/adminVerificationService';
import { formatDateTimeLabel, getVerificationStatusMeta } from '../../lib/adminVerificationStatus';
import { doc, getDoc } from '../../lib/firebase';
import { db } from '../../lib/firebase';
import { useAppStore } from '../../store/useAppStore';

interface Props {
  restaurant: Restaurant;
  mode: 'verification' | 'notifications' | 'support' | 'settings';
  onUpdateRestaurant?: (updates: Partial<Restaurant>) => void;
}

export const RestaurantComplianceSupport: React.FC<Props> = ({
  restaurant,
  mode,
  onUpdateRestaurant,
}) => {
  const { user, setUser } = useAppStore();

  // Settings state
  const [autoAcceptOrders, setAutoAcceptOrders] = useState(false);
  const [busyMode, setBusyMode] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);

  // Real verification state (never hardcoded to verified)
  const [liveStatus, setLiveStatus] = useState<string>(restaurant.status || 'PENDING_VERIFICATION');
  const [rejectionReason, setRejectionReason] = useState<string | undefined>(
    (restaurant as any).rejectionReason || undefined
  );
  const [requestedNote, setRequestedNote] = useState<string | undefined>(
    (restaurant as any).requestedDocumentsNote || (restaurant as any).verificationNotes || undefined
  );
  const [approvedAt, setApprovedAt] = useState<number | undefined>((restaurant as any).approvedAt || undefined);
  const [refreshing, setRefreshing] = useState(false);

  const loadLiveVerification = async () => {
    setRefreshing(true);
    try {
      const [restSnap, privSnap, serverData] = await Promise.all([
        getDoc(doc(db, 'restaurants', restaurant.id)).catch(() => null),
        user?.uid ? getDoc(doc(db, 'users', user.uid, 'private', 'business')).catch(() => null) : Promise.resolve(null),
        fetchVerificationStatusFromServer(restaurant.id),
      ]);

      let nextStatus = restaurant.status || 'PENDING_VERIFICATION';
      let nextReason: string | undefined = (restaurant as any).rejectionReason;
      let nextNote: string | undefined = (restaurant as any).requestedDocumentsNote || (restaurant as any).verificationNotes;
      let nextApprovedAt: number | undefined = (restaurant as any).approvedAt;

      if (restSnap?.exists()) {
        const d = restSnap.data() as Record<string, any>;
        if (d.status) nextStatus = String(d.status);
        if (d.rejectionReason) nextReason = String(d.rejectionReason);
        if (d.requestedDocumentsNote) nextNote = String(d.requestedDocumentsNote);
        if (d.verificationNotes && !nextNote) nextNote = String(d.verificationNotes);
        if (d.approvedAt) nextApprovedAt = Number(d.approvedAt);
      }

      if (privSnap?.exists()) {
        const p = privSnap.data() as Record<string, any>;
        if (p.rejectionReason && !nextReason) nextReason = String(p.rejectionReason);
        if (p.requestedDocumentsNote && !nextNote) nextNote = String(p.requestedDocumentsNote);
        if (p.approvedAt && !nextApprovedAt) nextApprovedAt = Number(p.approvedAt);
      }

      if (serverData?.status) {
        nextStatus = serverData.status;
      }
      if (serverData?.rejectionReason) {
        nextReason = serverData.rejectionReason;
      }
      if (serverData?.notes && nextStatus === 'VERIFICATION_REQUIRED') {
        nextNote = serverData.notes;
      }
      if (serverData?.approvedAt) {
        nextApprovedAt = serverData.approvedAt;
      }

      setLiveStatus(nextStatus);
      setRejectionReason(nextReason);
      setRequestedNote(nextNote);
      setApprovedAt(nextApprovedAt);

      if (onUpdateRestaurant && nextStatus !== restaurant.status) {
        onUpdateRestaurant({ status: nextStatus as any });
      }
      if (user && nextStatus !== user.status) {
        setUser({ ...user, status: nextStatus as any });
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (mode === 'verification') {
      loadLiveVerification();
    }
  }, [mode, restaurant.id]);

  const statusMeta = getVerificationStatusMeta(liveStatus);
  const displayNote =
    statusMeta.canonical === 'REJECTED' || statusMeta.canonical === 'SUSPENDED'
      ? rejectionReason
      : statusMeta.canonical === 'VERIFICATION_REQUIRED'
        ? requestedNote || rejectionReason
        : undefined;

  return (
    <div className="space-y-6">
      {/* Dynamic Header */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl font-black text-slate-900 leading-tight">
              {mode === 'verification' && 'Business Verification Status & Documents'}
              {mode === 'notifications' && 'Notification Preferences'}
              {mode === 'support' && 'Partner Support & Help Center'}
              {mode === 'settings' && 'Store Automation & Kitchen Settings'}
            </h2>
            {mode === 'verification' && (
              <TrustBadge status={liveStatus} type="RESTAURANT" showUnverified={true} size="sm" />
            )}
          </div>
          <p className="text-xs font-bold text-slate-500 mt-1">
            {mode === 'verification' &&
              'Real-time administrator verification status, requested documents, and secure Cloudflare R2 uploads.'}
            {mode === 'notifications' && 'Configure alerts for new orders, customer chats, and payment receipts'}
            {mode === 'support' && 'Get dedicated assistance from the EABAY merchant operations desk'}
            {mode === 'settings' && 'Automatic order dispatching, busy mode delays, and general system toggles'}
          </p>
        </div>

        {mode === 'verification' && (
          <button
            type="button"
            onClick={loadLiveVerification}
            disabled={refreshing}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
        )}
      </div>

      {mode === 'verification' && (
        <div className="space-y-5">
          {/* Authentic Status Summary Card */}
          <div
            className={`rounded-3xl p-5 border flex items-start gap-3.5 ${
              statusMeta.canonical === 'APPROVED'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : statusMeta.canonical === 'VERIFICATION_REQUIRED'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : statusMeta.canonical === 'REJECTED' || statusMeta.canonical === 'SUSPENDED'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-blue-50 border-blue-200 text-blue-900'
            }`}
          >
            {statusMeta.canonical === 'APPROVED' ? (
              <ShieldCheck className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
            ) : statusMeta.canonical === 'VERIFICATION_REQUIRED' ? (
              <AlertTriangle className="w-7 h-7 text-amber-600 shrink-0 mt-0.5" />
            ) : statusMeta.canonical === 'REJECTED' || statusMeta.canonical === 'SUSPENDED' ? (
              <XCircle className="w-7 h-7 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <Clock className="w-7 h-7 text-blue-600 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-sm">{statusMeta.label}</h3>
                {statusMeta.canonical === 'APPROVED' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-600 text-white rounded-full text-[10px] font-black uppercase">
                    <CheckCircle2 className="w-3 h-3" /> Verified Badge Active
                  </span>
                )}
              </div>
              <p className="text-xs font-medium leading-relaxed opacity-90">
                {statusMeta.canonical === 'APPROVED'
                  ? `Your restaurant has been approved by an EABAY administrator${approvedAt ? ` on ${formatDateTimeLabel(approvedAt)}` : ''}. Your verified badge is visible on your profile and you can open your store to accept orders.`
                  : statusMeta.canonical === 'VERIFICATION_REQUIRED'
                    ? displayNote ||
                      'An administrator requested additional information or clearer documents. Please upload the requested files below to continue your review.'
                    : statusMeta.canonical === 'REJECTED'
                      ? displayNote ||
                        'Your application was not approved. Please review the reason, update your details or documents below, and resubmit for administrator review.'
                      : statusMeta.canonical === 'SUSPENDED'
                        ? displayNote || 'This restaurant is currently suspended pending compliance review.'
                        : 'Your application is awaiting administrator review. Uploading documents does not automatically verify your business — an authorized EABAY administrator will verify your submission manually.'}
              </p>
            </div>
          </div>

          <VerificationCenter
            businessId={restaurant.id}
            businessName={restaurant.name}
            businessType="RESTAURANT"
            currentStatus={statusMeta.canonical === 'DRAFT' || statusMeta.canonical === 'PENDING_SUBMISSION' || statusMeta.canonical === 'PENDING_VERIFICATION' ? 'APPLICATION_RECEIVED' : statusMeta.canonical}
            rejectionReason={displayNote}
            approvedAt={approvedAt}
            onStatusUpdate={(newStatus) => {
              setLiveStatus(newStatus);
              if (onUpdateRestaurant) {
                onUpdateRestaurant({ status: newStatus as any });
              }
              if (user) {
                setUser({ ...user, status: newStatus as any });
              }
            }}
          />
        </div>
      )}

      {mode === 'notifications' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-slate-900">Alert Channels</h3>
          <div className="space-y-3 divide-y divide-slate-100">
            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Loud Audio Kitchen Chime</span>
                <span className="text-[11px] text-slate-500">Play continuous alert sound until incoming order is acknowledged</span>
              </div>
              <input
                type="checkbox"
                checked={soundAlerts}
                onChange={(e) => setSoundAlerts(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">SMS Notifications</span>
                <span className="text-[11px] text-slate-500">Send text message to official phone when new order arrives</span>
              </div>
              <input
                type="checkbox"
                checked={smsAlerts}
                onChange={(e) => setSmsAlerts(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Daily Email Sales Digest</span>
                <span className="text-[11px] text-slate-500">Receive morning summary of orders and revenue</span>
              </div>
              <input
                type="checkbox"
                checked={emailDigest}
                onChange={(e) => setEmailDigest(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>
          </div>
        </div>
      )}

      {mode === 'support' && (
        <BusinessSupportHub
          businessType="RESTAURANT"
          businessName={restaurant.name}
        />
      )}

      {mode === 'settings' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-slate-900">Kitchen Operations Automation</h3>
          <div className="space-y-3 divide-y divide-slate-100">
            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Auto-Accept Orders</span>
                <span className="text-[11px] text-slate-500">Automatically move incoming orders to Accepted status without manual click</span>
              </div>
              <input
                type="checkbox"
                checked={autoAcceptOrders}
                onChange={(e) => setAutoAcceptOrders(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Rush / Busy Kitchen Mode (+15 min)</span>
                <span className="text-[11px] text-slate-500">Automatically adds 15 minutes to all customer delivery and pickup estimates</span>
              </div>
              <input
                type="checkbox"
                checked={busyMode}
                onChange={(e) => setBusyMode(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
