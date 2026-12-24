import React, { useEffect, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { LogOut, ArrowLeft, CheckCircle2, RefreshCw } from 'lucide-react';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import { VerificationCenter } from '../../components/security/VerificationCenter';
import { fetchVerificationStatusFromServer } from '../../lib/adminVerificationService';
import { doc, getDoc } from '../../lib/firebase';
import { db } from '../../lib/firebase';
import { isRecordVerified, shouldPreferRemoteVerification } from '../../lib/verificationStatus';

export const BusinessApprovalView: React.FC = () => {
  const { user, setUser, setActiveTab } = useAppStore();
  const [liveStatus, setLiveStatus] = useState<string>(user?.status || 'APPLICATION_RECEIVED');
  const [rejectionReason, setRejectionReason] = useState<string | undefined>(undefined);
  const [requestedNote, setRequestedNote] = useState<string | undefined>(undefined);
  const [approvedAt, setApprovedAt] = useState<number | undefined>(undefined);
  const [refreshing, setRefreshing] = useState(false);

  const businessId = user?.businessId || user?.uid || '';
  const roleType = (
    user?.role === 'restaurant' || user?.role === 'restaurant_owner'
      ? 'RESTAURANT'
      : user?.role === 'hotel' || user?.role === 'hotel_manager'
        ? 'HOTEL'
        : user?.role === 'rider'
          ? 'RIDER'
          : user?.role === 'printing' || user?.role === 'printer'
            ? 'PRINTING'
            : user?.role === 'service' || user?.role === 'service_provider'
              ? 'SERVICE'
              : 'SELLER'
  ) as any;

  const [statusError, setStatusError] = useState<string | null>(null);

  const loadLatestStatus = async () => {
    if (!user?.uid) return;
    setRefreshing(true);
    setStatusError(null);
    try {
      const bizCol = roleType === 'RESTAURANT' ? 'restaurants' : roleType === 'HOTEL' ? 'hotels' : 'shops';
      const readErrors: string[] = [];
      const [userSnap, bizSnap, publicBizSnap, serverStatus] = await Promise.all([
        getDoc(doc(db, 'users', user.uid)).catch((err: any) => {
          readErrors.push(`users/${user.uid}: ${err?.code ? `[${err.code}] ` : ''}${err?.message || 'read failed'}`);
          return null;
        }),
        getDoc(doc(db, 'users', user.uid, 'private', 'business')).catch((err: any) => {
          readErrors.push(`private/business: ${err?.code ? `[${err.code}] ` : ''}${err?.message || 'read failed'}`);
          return null;
        }),
        businessId
          ? getDoc(doc(db, bizCol, businessId)).catch((err: any) => {
              readErrors.push(`${bizCol}/${businessId}: ${err?.code ? `[${err.code}] ` : ''}${err?.message || 'read failed'}`);
              return null;
            })
          : Promise.resolve(null),
        businessId ? fetchVerificationStatusFromServer(businessId) : Promise.resolve(null),
      ]);

      let best: { status: string; reviewedAt?: number; approvedAt?: number; updatedAt?: number } = {
        status: user.status || 'APPLICATION_RECEIVED',
        reviewedAt: (user as any).reviewedAt,
        approvedAt: (user as any).approvedAt,
        updatedAt: (user as any).updatedAt,
      };
      let nextReason: string | undefined;
      let nextNote: string | undefined;
      let nextApprovedAt: number | undefined;
      let nextIsVerified: boolean | undefined;

      if (userSnap?.exists()) {
        const uData = userSnap.data() as any;
        const cand = {
          status: uData.verificationStatus || uData.status,
          reviewedAt: Number(uData.reviewedAt) || undefined,
          approvedAt: Number(uData.approvedAt) || undefined,
          updatedAt: Number(uData.updatedAt) || undefined,
        };
        if (cand.status && shouldPreferRemoteVerification(best, cand)) {
          best = cand;
          nextIsVerified = isRecordVerified(cand.status, uData.isVerified);
        }
        if (uData.rejectionReason) nextReason = String(uData.rejectionReason);
        if (uData.approvedAt) nextApprovedAt = Number(uData.approvedAt);
      }

      if (publicBizSnap?.exists()) {
        const pb = publicBizSnap.data() as any;
        const cand = {
          status: pb.verificationStatus || pb.status,
          reviewedAt: Number(pb.reviewedAt) || undefined,
          approvedAt: Number(pb.approvedAt) || undefined,
          updatedAt: Number(pb.updatedAt) || undefined,
        };
        if (cand.status && shouldPreferRemoteVerification(best, cand)) {
          best = cand;
          nextIsVerified = isRecordVerified(cand.status, pb.isVerified);
        }
        if (pb.rejectionReason) nextReason = String(pb.rejectionReason);
        if (pb.requestedDocumentsNote) nextNote = String(pb.requestedDocumentsNote);
        if (pb.approvedAt) nextApprovedAt = Number(pb.approvedAt);
      }

      if (bizSnap?.exists()) {
        const bData = bizSnap.data() as any;
        const privMapped =
          bData.verificationStatus === 'verified'
            ? 'APPROVED'
            : bData.verificationStatus === 'rejected'
              ? 'REJECTED'
              : bData.verificationStatus === 'suspended'
                ? 'SUSPENDED'
                : undefined;
        if (privMapped) {
          const cand = {
            status: privMapped,
            reviewedAt: Number(bData.reviewedAt) || undefined,
            approvedAt: Number(bData.approvedAt) || undefined,
            updatedAt: Number(bData.updatedAt) || undefined,
          };
          if (shouldPreferRemoteVerification(best, cand)) {
            best = cand;
            nextIsVerified = isRecordVerified(privMapped, bData.isVerified);
          }
        }
        if (bData.rejectionReason && !nextReason) nextReason = String(bData.rejectionReason);
        if (bData.requestedDocumentsNote && !nextNote) nextNote = String(bData.requestedDocumentsNote);
        if (bData.approvedAt && !nextApprovedAt) nextApprovedAt = Number(bData.approvedAt);
      }

      if (serverStatus?.status) {
        const cand = {
          status: serverStatus.status,
          reviewedAt: Number(serverStatus.reviewedAt) || undefined,
          approvedAt: Number(serverStatus.approvedAt) || undefined,
        };
        if (shouldPreferRemoteVerification(best, cand)) {
          best = cand;
          nextIsVerified = isRecordVerified(cand.status, cand.status === 'APPROVED');
        }
      }
      if (serverStatus?.rejectionReason && !nextReason) {
        nextReason = serverStatus.rejectionReason;
      }
      if (serverStatus?.notes && best.status === 'VERIFICATION_REQUIRED' && !nextNote) {
        nextNote = serverStatus.notes;
      }
      if (serverStatus?.approvedAt && !nextApprovedAt) {
        nextApprovedAt = serverStatus.approvedAt;
      }

      const nextStatus = best.status;
      const resolvedVerified =
        nextIsVerified !== undefined ? nextIsVerified : isRecordVerified(nextStatus);

      setLiveStatus(nextStatus);
      setRejectionReason(nextReason);
      setRequestedNote(nextNote);
      setApprovedAt(nextApprovedAt);

      if (readErrors.length > 0) {
        setStatusError(readErrors.join(' | '));
      }

      if (
        nextStatus !== user.status ||
        (user as any).verificationStatus !== nextStatus ||
        Boolean((user as any).isVerified) !== resolvedVerified ||
        (nextApprovedAt && (user as any).approvedAt !== nextApprovedAt) ||
        (best.reviewedAt && (user as any).reviewedAt !== best.reviewedAt)
      ) {
        setUser({
          ...user,
          status: nextStatus as any,
          verificationStatus: nextStatus,
          isVerified: resolvedVerified,
          ...(nextApprovedAt ? { approvedAt: nextApprovedAt } : {}),
          ...(best.reviewedAt ? { reviewedAt: best.reviewedAt } : {}),
          ...(nextReason !== undefined ? { rejectionReason: nextReason } : {}),
        } as any);
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadLatestStatus();
  }, [user?.uid, businessId]);

  const handleLogout = async () => {
    await firebaseSignOutCompletely();
    setActiveTab('home');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center font-bold text-lg font-display">
              {user?.businessName ? user.businessName.charAt(0).toUpperCase() : 'E'}
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 font-display">
                {user?.businessName || user?.displayName || 'Business Partner Portal'}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {user?.role} Account
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs font-bold text-emerald-600">
                  ID: {businessId.slice(0, 14) || 'BIZ-PARTNER'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={loadLatestStatus}
              disabled={refreshing}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh Status
            </button>
            {liveStatus === 'APPROVED' && (
              <button
                onClick={() => setActiveTab('business_dashboard')}
                className="flex items-center gap-2 px-4 py-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Open Dashboard
              </button>
            )}
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Marketplace
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        {statusError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
            Could not refresh part of your verification status: {statusError}
          </div>
        )}

        {/* Verification Center */}
        <VerificationCenter
          businessId={businessId}
          businessName={user?.businessName || user?.displayName || 'Registered Merchant'}
          businessType={roleType}
          currentStatus={liveStatus as any}
          rejectionReason={rejectionReason || requestedNote}
          approvedAt={approvedAt}
          onStatusUpdate={(newStatus) => {
            setLiveStatus(newStatus);
            if (user) {
              const verified = isRecordVerified(newStatus);
              setUser({
                ...user,
                status: newStatus as any,
                verificationStatus: newStatus,
                isVerified: verified,
              } as any);
            }
          }}
        />
      </div>
    </div>
  );
};
