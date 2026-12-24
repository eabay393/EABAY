import React, { useEffect, useMemo, useState } from 'react';
import {
  Users, Search, RefreshCw, ShieldAlert, CheckCircle2, Ban, Mail, Phone, Building2, AlertCircle, BadgeCheck, XCircle, Clock, RotateCcw
} from 'lucide-react';
import { collection, doc, getDocs, limit, query, setDoc } from '../../lib/firebase';
import { db } from '../../lib/firebase';
import { getAuthHeaders } from '../../lib/authHeaders';
import {
  gatherAuthoritativeVerificationDocuments,
  statusToPrivateVerificationStatus,
} from '../../lib/adminVerificationService';
import { useAppStore } from '../../store/useAppStore';
import { isRecordVerified, normalizeVerificationStatus } from '../../lib/verificationStatus';

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  name?: string;
  phone?: string;
  role: string;
  roles?: string[];
  status?: string;
  isVerified?: boolean;
  verificationStatus?: string;
  approvedAt?: number;
  reviewedBy?: string;
  driverVerified?: boolean;
  driverVerificationStatus?: string;
  businessId?: string;
  businessName?: string;
  businessType?: string;
  restaurantId?: string;
  shopId?: string;
  hotelId?: string;
  country?: string;
  createdAt?: number;
}

interface AdminUsersPanelProps {
  title?: string;
  subtitle?: string;
  roleFilter?: string[];
  emptyMessage?: string;
}

export const AdminUsersPanel: React.FC<AdminUsersPanelProps> = ({
  title = 'Registered Users',
  subtitle = 'Live user directory synced from Firebase Firestore',
  roleFilter,
  emptyMessage = 'No matching user accounts found in Firestore yet.',
}) => {
  const { user: activeAdmin, adminRole, addAuditLog } = useAppStore();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const snap = await getDocs(query(collection(db, 'users'), limit(100)));
      const list: AdminUserRecord[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, any>;
        return {
          uid: d.id,
          email: String(data.email || ''),
          displayName: String(data.displayName || data.name || data.email?.split('@')[0] || 'User'),
          name: data.name ? String(data.name) : undefined,
          phone: data.phone ? String(data.phone) : undefined,
          role: String(data.role || 'customer').toLowerCase(),
          roles: Array.isArray(data.roles) ? data.roles.map((r: unknown) => String(r).toLowerCase()) : undefined,
          status: data.status ? String(data.status) : 'ACTIVE',
          isVerified: data.isVerified === true,
          verificationStatus: data.verificationStatus ? String(data.verificationStatus) : undefined,
          approvedAt:
            typeof data.approvedAt?.toMillis === 'function'
              ? data.approvedAt.toMillis()
              : Number(data.approvedAt) || undefined,
          reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
          driverVerified: data.driverVerified === true,
          driverVerificationStatus: data.driverVerificationStatus ? String(data.driverVerificationStatus) : undefined,
          businessId: data.businessId ? String(data.businessId) : undefined,
          businessName: data.businessName ? String(data.businessName) : undefined,
          businessType: data.businessType ? String(data.businessType) : undefined,
          restaurantId: data.restaurantId ? String(data.restaurantId) : undefined,
          shopId: data.shopId ? String(data.shopId) : undefined,
          hotelId: data.hotelId ? String(data.hotelId) : undefined,
          country: data.country ? String(data.country) : undefined,
          createdAt:
            typeof data.createdAt?.toMillis === 'function'
              ? data.createdAt.toMillis()
              : Number(data.createdAt) || undefined,
        };
      });
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      setUsers(list);
    } catch (err: any) {
      setError(err?.message || 'Unable to load users from Firestore. Ensure your admin account is signed in and verified.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter && roleFilter.length > 0) {
        const userRoleSet = new Set([u.role, ...(u.roles || [])]);
        if (!roleFilter.some((rf) => userRoleSet.has(rf))) return false;
      }
      if (selectedRole !== 'ALL' && u.role !== selectedRole && !(u.roles || []).includes(selectedRole)) {
        return false;
      }
      const normalizedStatus = (u.verificationStatus || u.status || 'ACTIVE').toUpperCase();
      if (selectedStatus !== 'ALL' && normalizedStatus !== selectedStatus) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          u.displayName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.businessName || '').toLowerCase().includes(q) ||
          u.uid.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, roleFilter, selectedRole, selectedStatus, searchTerm]);

  const handleToggleSuspend = async (target: AdminUserRecord) => {
    const isCurrentlySuspended = (target.status || '').toUpperCase() === 'SUSPENDED';
    const nextStatus = isCurrentlySuspended ? 'ACTIVE' : 'SUSPENDED';
    setBusyUid(target.uid);
    setError('');
    setFeedback('');
    try {
      await setDoc(
        doc(db, 'users', target.uid),
        { status: nextStatus, updatedAt: Date.now() },
        { merge: true }
      );
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, status: nextStatus } : u))
      );

      addAuditLog({
        action: isCurrentlySuspended ? 'ADMIN_USER_RESTORED' : 'ADMIN_USER_SUSPENDED',
        entityId: target.uid,
        entityType: 'USER',
        performedBy: activeAdmin?.uid || 'ADMIN',
        performedByName: `${activeAdmin?.email || 'Admin'} (${adminRole})`,
        role: adminRole,
        details: `Account ${target.email || target.uid} status changed to ${nextStatus}.`,
        result: 'SUCCESS',
      });

      const headers = await getAuthHeaders();
      await fetch('/api/audit-logs/log', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: isCurrentlySuspended ? 'ADMIN_USER_RESTORED' : 'ADMIN_USER_SUSPENDED',
          entityId: target.uid,
          entityType: 'USER',
          details: `Account ${target.email || target.uid} status updated to ${nextStatus}.`,
          result: 'SUCCESS',
        }),
      }).catch(() => {});

      setFeedback(`${target.displayName} is now ${nextStatus}.`);
    } catch (err: any) {
      setError(err?.message || 'Could not update user status in Firestore.');
    } finally {
      setBusyUid(null);
    }
  };

  const handleVerifyUser = async (
    target: AdminUserRecord,
    decision: 'PENDING_VERIFICATION' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'
  ) => {
    setBusyUid(target.uid);
    setError('');
    setFeedback('');
    const now = Date.now();
    const isApproved = decision === 'APPROVED';
    const adminUid = activeAdmin?.uid || 'ADMIN';
    const adminLabel = `${activeAdmin?.email || 'Admin'} (${adminRole})`;

    try {
      // Determine linked businesses upfront so we can verify documents across all authoritative sources.
      const syncTargets: Array<{ col: 'restaurants' | 'shops' | 'hotels'; id: string; bType: string }> = [];
      if (target.restaurantId) syncTargets.push({ col: 'restaurants', id: target.restaurantId, bType: 'RESTAURANT' });
      if (target.shopId) syncTargets.push({ col: 'shops', id: target.shopId, bType: 'SELLER' });
      if (target.hotelId) syncTargets.push({ col: 'hotels', id: target.hotelId, bType: 'HOTEL' });
      if (syncTargets.length === 0 && target.businessId) {
        const bType = String(target.businessType || target.role || '').toUpperCase();
        const col: 'restaurants' | 'shops' | 'hotels' =
          bType.includes('SHOP') || bType.includes('SELLER') || bType.includes('GROCERY')
            ? 'shops'
            : bType.includes('HOTEL')
              ? 'hotels'
              : 'restaurants';
        syncTargets.push({
          col,
          id: target.businessId,
          bType: col === 'shops' ? 'SELLER' : col === 'hotels' ? 'HOTEL' : 'RESTAURANT',
        });
      }

      // Enforce 0-document approval block before writing anything to Firestore or SQLite.
      let verifiedFileIds: string[] = [];
      if (isApproved) {
        const docCheck = await gatherAuthoritativeVerificationDocuments({
          ownerId: target.uid,
          businessId: syncTargets[0]?.id,
          collectionName: syncTargets[0]?.col,
          includeServer: Boolean(syncTargets[0]?.id),
        });
        verifiedFileIds = docCheck.documents
          .map((d) => (typeof d.fileId === 'string' ? d.fileId.trim() : ''))
          .filter((fid) => Boolean(fid && /^f_[a-z0-9_]+$/i.test(fid)));

        if (docCheck.count === 0) {
          const readHint =
            docCheck.readErrors.length > 0 ? ` (${docCheck.readErrors.join('; ')})` : '';
          setError(
            `Cannot approve ${target.displayName}: 0 verification documents uploaded. Ask the user to upload at least 1 document first.${readHint}`
          );
          return;
        }
      }

      const rejectionText = decision === 'REJECTED' ? 'Rejected by administrator.'.slice(0, 500) : '';
      const patch: Record<string, any> = {
        status: decision,
        verificationStatus: decision,
        isVerified: isApproved,
        reviewedAt: now,
        reviewedBy: adminUid,
        reviewedByName: adminLabel.slice(0, 160),
        ...(isApproved ? { approvedAt: now, rejectionReason: '' } : { rejectionReason: rejectionText }),
        updatedAt: now,
      };
      await setDoc(doc(db, 'users', target.uid), patch, { merge: true });

      // Keep linked business document(s) and private/business record synchronized with users/{uid}
      const linkedBizPatch: Record<string, any> = {
        status: decision,
        verificationStatus: decision,
        isVerified: isApproved,
        isPublished: isApproved,
        reviewedAt: now,
        reviewedBy: adminUid,
        reviewedByName: adminLabel.slice(0, 160),
        ...(isApproved ? { approvedAt: now, rejectionReason: '' } : { isOpen: false, rejectionReason: rejectionText }),
        updatedAt: now,
      };
      const syncErrors: string[] = [];
      await Promise.all(
        syncTargets.map(({ col, id }) =>
          setDoc(doc(db, col, id), linkedBizPatch, { merge: true }).catch((err: any) => {
            const code = err?.code ? `[${err.code}] ` : '';
            syncErrors.push(`${col}/${id}: ${code}${err?.message || 'write failed'}`);
          })
        )
      );
      if (syncTargets.length > 0) {
        await setDoc(
          doc(db, 'users', target.uid, 'private', 'business'),
          {
            verificationStatus: statusToPrivateVerificationStatus(decision),
            isVerified: isApproved,
            publishingEnabled: isApproved,
            rejectionReason: decision === 'REJECTED' ? rejectionText : null,
            reviewedAt: now,
            reviewedBy: adminUid,
            reviewedByName: adminLabel.slice(0, 160),
            ...(isApproved ? { approvedAt: now } : {}),
            updatedAt: now,
          },
          { merge: true }
        ).catch((err: any) => {
          const code = err?.code ? `[${err.code}] ` : '';
          syncErrors.push(`private/business: ${code}${err?.message || 'write failed'}`);
        });

        // Also sync linked business record to backend SQLite queue so AdminVerificationHub / BusinessApprovalView never revert!
        const actionType =
          decision === 'APPROVED'
            ? 'APPROVE'
            : decision === 'REJECTED'
              ? 'REJECT'
              : decision === 'UNDER_REVIEW'
                ? 'MARK_UNDER_REVIEW'
                : 'MARK_PENDING';
        const headers = await getAuthHeaders();
        await Promise.all(
          syncTargets.map(async ({ id, bType }) => {
            try {
              const res = await fetch('/api/admin/verification/action', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                  businessId: id,
                  businessType: bType,
                  businessName: target.businessName || target.displayName,
                  ownerId: target.uid,
                  email: target.email || '',
                  action: actionType,
                  reason: rejectionText,
                  ...(verifiedFileIds.length > 0 ? { verifiedFileIds } : {}),
                }),
              });
              if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                syncErrors.push(`server queue (${res.status}): ${data?.error || 'rejected'}`);
              }
            } catch (err: any) {
              syncErrors.push(`server queue: ${err?.message || 'network error'}`);
            }
          })
        );
      }

      if (syncErrors.length > 0) {
        setError(
          `Saved to users/${target.uid}, but linked verification sync failed: ${syncErrors.join(' | ')}`
        );
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.uid === target.uid
            ? {
                ...u,
                status: decision,
                verificationStatus: decision,
                isVerified: isApproved,
                approvedAt: isApproved ? now : u.approvedAt,
                reviewedBy: adminUid,
              }
            : u
        )
      );

      addAuditLog({
        action: isApproved
          ? 'ADMIN_USER_VERIFIED'
          : decision === 'REJECTED'
            ? 'ADMIN_USER_REJECTED'
            : decision === 'UNDER_REVIEW'
              ? 'ADMIN_USER_UNDER_REVIEW'
              : 'ADMIN_USER_PENDING_RESUBMISSION',
        entityId: target.uid,
        entityType: 'USER',
        performedBy: adminUid,
        performedByName: adminLabel,
        role: adminRole,
        details: `Profile ${target.email || target.uid} marked ${decision} (isVerified=${isApproved}).`,
        result: syncErrors.length > 0 ? 'PARTIAL' : 'SUCCESS',
      });

      setFeedback(`${target.displayName} marked ${decision.replace(/_/g, ' ')}.`);
    } catch (err: any) {
      const code = err?.code ? `[${err.code}] ` : '';
      setError(`${code}${err?.message || 'Could not save verification decision in Firestore.'}`);
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-[#0F172A] text-white rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 font-display">{title}</h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-2 bg-slate-100 rounded-xl text-xs font-black text-slate-800">
            {filteredUsers.length} Account{filteredUsers.length !== 1 ? 's' : ''}
          </span>
          <button
            type="button"
            onClick={loadUsers}
            disabled={loading}
            className="px-3.5 py-2 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs font-bold text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, business name, or UID..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {!roleFilter && (
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
          >
            <option value="ALL">All Roles</option>
            <option value="customer">Customer</option>
            <option value="restaurant">Restaurant</option>
            <option value="seller">Seller / Shop</option>
            <option value="rider">Rider</option>
            <option value="hotel">Hotel</option>
            <option value="service">Service Provider</option>
            <option value="employer">Employer</option>
            <option value="printing">Printing Partner</option>
          </select>
        )}

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="APPROVED">Approved</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPLICATION_RECEIVED">Application Received</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-400 text-xs font-bold">
            Loading user directory from Firestore...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-bold text-slate-700">{emptyMessage}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Business</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => {
                  const rawStatus = u.verificationStatus || u.status || 'ACTIVE';
                  const statusUpper = rawStatus.toUpperCase();
                  const isSuspended = (u.status || '').toUpperCase() === 'SUSPENDED';
                  const isVerified = isRecordVerified(u.verificationStatus || u.status, u.isVerified);
                  const canonical = normalizeVerificationStatus(u.verificationStatus || u.status, u.isVerified);
                  return (
                    <tr key={u.uid} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-xs shrink-0">
                            {u.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 flex items-center gap-1">
                              <span>{u.displayName}</span>
                              {isVerified && (
                                <BadgeCheck className="w-4 h-4 text-emerald-500 shrink-0" aria-label="Verified user" />
                              )}
                            </p>
                            <p className="text-[10px] font-mono text-slate-400">{u.uid.slice(0, 14)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {(u.roles && u.roles.length > 0 ? u.roles : [u.role]).map((r) => (
                            <span key={r} className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded-lg text-[10px] font-black uppercase">
                              {r.replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 space-y-0.5">
                        {u.email && (
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{u.email}</span>
                          </div>
                        )}
                        {u.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{u.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {u.businessName ? (
                          <div className="flex items-center gap-1.5 text-slate-800 font-semibold">
                            <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{u.businessName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                        {u.driverVerificationStatus && (
                          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-black ${
                            u.driverVerified && u.driverVerificationStatus === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            Driver: {u.driverVerificationStatus.replace(/_/g, ' ')}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                          isVerified
                            ? 'bg-emerald-100 text-emerald-800'
                            : canonical === 'REJECTED' || canonical === 'SUSPENDED' || isSuspended
                              ? 'bg-red-100 text-red-800'
                              : canonical === 'UNVERIFIED' && statusUpper === 'ACTIVE'
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-amber-100 text-amber-800'
                        }`}>
                          {isVerified ? 'VERIFIED' : statusUpper.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                          {!isVerified && canonical !== 'UNDER_REVIEW' && canonical !== 'REJECTED' && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleVerifyUser(u, 'UNDER_REVIEW')}
                              className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <Clock className="w-3.5 h-3.5" /> Review
                            </button>
                          )}
                          {!isVerified && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleVerifyUser(u, 'APPROVED')}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                            </button>
                          )}
                          {!isVerified && canonical !== 'REJECTED' && u.uid !== activeAdmin?.uid && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleVerifyUser(u, 'REJECTED')}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          )}
                          {canonical === 'REJECTED' && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleVerifyUser(u, 'PENDING_VERIFICATION')}
                              className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Resubmit
                            </button>
                          )}
                          {isVerified && u.uid !== activeAdmin?.uid && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleVerifyUser(u, 'REJECTED')}
                              className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Revoke
                            </button>
                          )}
                          {u.uid !== activeAdmin?.uid ? (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => handleToggleSuspend(u)}
                              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                                isSuspended
                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                                  : 'bg-red-50 hover:bg-red-100 text-red-700'
                              }`}
                            >
                              {isSuspended ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                              {isSuspended ? 'Reactivate' : 'Suspend'}
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-400">Admin</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
