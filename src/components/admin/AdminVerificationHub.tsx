import React, { useEffect, useMemo, useState } from 'react';
import {
  Shield, CheckCircle2, XCircle, AlertTriangle, Clock, Search,
  FileText, RefreshCw, ShieldAlert, Check, ExternalLink, Download,
  Eye, MapPin, Phone, Mail, Calendar, User, Building2, Image as ImageIcon, Loader2
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { BusinessVerificationRecord } from '../../types';
import { getAuthHeaders } from '../../lib/authHeaders';
import { executeAdminVerificationAction, type VerificationActionType } from '../../lib/adminVerificationService';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { formatOwnerIdTypeLabel } from '../../lib/businessIdOptions';
import { isSafeImageUrl } from '../../lib/businessUrls';
import { doc, getDoc } from '../../lib/firebase';
import { auth, db, firestoreDatabaseId } from '../../lib/firebase';
import {
  VERIFICATION_STATUS_FILTER_OPTIONS,
  actionRequiresReason,
  formatDateTimeLabel,
  formatDocCategoryLabel,
  getVerificationStatusMeta,
  matchesVerificationStatusFilter,
  validateVerificationActionInput,
} from '../../lib/adminVerificationStatus';
import {
  ProtectedDocumentPreviewModal,
  type ProtectedDocumentPreviewItem,
} from '../common/ProtectedDocumentPreviewModal';
import {
  countValidVerificationDocuments,
  mergeVerificationDocuments,
  shouldPreferRemoteVerification,
  type VerificationDocRef,
} from '../../lib/verificationStatus';

const STATUS_BADGE_STYLES: Record<string, string> = {
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  rose: 'bg-rose-100 text-rose-800 border-rose-200',
  red: 'bg-red-100 text-red-800 border-red-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const AdminVerificationHub: React.FC = () => {
  const {
    restaurants = [],
    shops = [],
    hotels = [],
    updateRestaurantStatus,
    updateShopStatus,
    updateHotel,
    addAuditLog,
    user,
    adminRole,
    isAdminVerified,
  } = useAppStore();

  const [serverRecords, setServerRecords] = useState<BusinessVerificationRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [executing, setExecuting] = useState(false);
  const [inspectorLoading, setInspectorLoading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<ProtectedDocumentPreviewItem | null>(null);
  const [docError, setDocError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [privateDocsByOwner, setPrivateDocsByOwner] = useState<Record<string, VerificationDocRef[]>>({});
  const [privateReadError, setPrivateReadError] = useState<string | null>(null);
  const [privateRetryTick, setPrivateRetryTick] = useState(0);

  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    businessId: string;
    businessName: string;
    businessType: string;
    ownerId?: string;
    email?: string;
    logoUrl?: string;
    coverUrl?: string;
    documents?: VerificationDocRef[];
    action: VerificationActionType | null;
  }>({
    isOpen: false,
    businessId: '',
    businessName: '',
    businessType: '',
    action: null,
  });
  const [reasonText, setReasonText] = useState('');
  const [documentDetailsModal, setDocumentDetailsModal] = useState<BusinessVerificationRecord | null>(null);

  const loadServerQueue = async () => {
    setLoading(true);
    setServerError(null);
    setPrivateReadError(null);
    setPrivateRetryTick((t) => t + 1);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/verifications?limit=250', { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(
          data?.error ||
            `Could not load server verification queue (HTTP ${res.status}). Confirm this account is authorized as an administrator.`
        );
        return;
      }
      if (Array.isArray(data.items)) {
        setServerRecords(
          data.items.map((item: any) => ({
            id: `ver-${item.businessId}`,
            businessId: item.businessId,
            businessType: item.businessType || 'RESTAURANT',
            businessName: item.businessName || item.businessId,
            ownerId: item.ownerId || '',
            ownerName: item.ownerName || 'Partner',
            phone: item.phone || '',
            email: item.email || '',
            address: item.address || '',
            country: item.country || '',
            countryCode: item.countryCode || '',
            region: item.region || '',
            city: item.city || '',
            registrationNumber: item.registrationNumber || 'OPTIONAL / NOT PROVIDED',
            logoUrl: item.logoUrl || undefined,
            coverUrl: item.coverUrl || undefined,
            identity: item.identity || undefined,
            status: item.status || 'PENDING_VERIFICATION',
            rejectionReason: item.rejectionReason,
            notes: item.notes,
            submittedAt: item.submittedAt || Date.now(),
            reviewedAt: item.reviewedAt || undefined,
            reviewedBy: item.reviewedBy || undefined,
            reviewedByName: item.reviewedByName || undefined,
            approvedAt: item.approvedAt || undefined,
            documents: Array.isArray(item.documents) ? item.documents : [],
          }))
        );
      }
    } catch (err: any) {
      setServerError(err?.message || 'Network error while connecting to verification server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServerQueue();
  }, []);

  // Unified real verification queue (backend SQLite + Firestore/store businesses + hydrated private docs)
  const verificationQueue: BusinessVerificationRecord[] = useMemo(() => {
    const byId = new Map<string, BusinessVerificationRecord>();

    for (const rec of serverRecords) {
      byId.set(rec.businessId, {
        ...rec,
        documents: mergeVerificationDocuments(
          rec.documents,
          rec.ownerId ? privateDocsByOwner[rec.ownerId] : undefined
        ) as any,
      });
    }

    const resolveDecision = (
      existing: BusinessVerificationRecord | undefined,
      localRec: { status?: string; reviewedAt?: number; approvedAt?: number; updatedAt?: number; rejectionReason?: string },
      fallbackStatus: string
    ) => {
      const localNorm = {
        status: localRec.status || fallbackStatus,
        reviewedAt: localRec.reviewedAt,
        approvedAt: localRec.approvedAt,
        updatedAt: localRec.updatedAt,
      };
      const preferExisting = shouldPreferRemoteVerification(localNorm, existing);
      return {
        status: (preferExisting && existing?.status ? existing.status : localNorm.status) as any,
        rejectionReason: preferExisting ? existing?.rejectionReason : localRec.rejectionReason || existing?.rejectionReason,
      };
    };

    for (const r of restaurants || []) {
      if (!r?.id || r.id.startsWith('demo-')) continue;
      const existing = byId.get(r.id);
      const realDocs = Array.isArray((r as any).verificationDocuments) ? (r as any).verificationDocuments : [];
      const ownerId = r.ownerId || existing?.ownerId || '';
      const decision = resolveDecision(
        existing,
        {
          status: r.status,
          reviewedAt: (r as any).reviewedAt,
          approvedAt: (r as any).approvedAt,
          updatedAt: (r as any).updatedAt,
          rejectionReason: (r as any).rejectionReason,
        },
        r.isOpen ? 'APPROVED' : 'PENDING_VERIFICATION'
      );
      byId.set(r.id, {
        id: `ver-${r.id}`,
        businessId: r.id,
        businessType: 'RESTAURANT',
        businessName: r.name || existing?.businessName || 'Unnamed Restaurant',
        ownerId,
        ownerName: (r as any).ownerName || existing?.ownerName || 'Restaurant Owner',
        phone: r.phone || existing?.phone || '',
        email: r.email || existing?.email || '',
        address: r.location?.address || existing?.address || '',
        country: r.country || r.location?.country || existing?.country || '',
        countryCode: r.countryCode || existing?.countryCode || '',
        region: (r as any).region || r.location?.region || existing?.region || '',
        city: r.city || r.location?.city || existing?.city || '',
        registrationNumber: existing?.registrationNumber || 'OPTIONAL / NOT PROVIDED',
        logoUrl: r.logoUrl || existing?.logoUrl || undefined,
        coverUrl: r.coverUrl || existing?.coverUrl || undefined,
        identity: existing?.identity,
        status: decision.status,
        rejectionReason: decision.rejectionReason,
        notes: (r as any).requestedDocumentsNote || (r as any).verificationNotes || existing?.notes,
        submittedAt: (r as any).createdAt || existing?.submittedAt || Date.now(),
        reviewedAt: Math.max((r as any).reviewedAt || 0, existing?.reviewedAt || 0) || undefined,
        reviewedBy: (r as any).reviewedBy || existing?.reviewedBy,
        reviewedByName: (r as any).reviewedByName || existing?.reviewedByName,
        approvedAt: (r as any).approvedAt || existing?.approvedAt,
        documents: mergeVerificationDocuments(
          existing?.documents,
          realDocs,
          ownerId ? privateDocsByOwner[ownerId] : undefined
        ) as any,
      });
    }

    for (const s of shops || []) {
      if (!s?.id || s.id.startsWith('demo-')) continue;
      const existing = byId.get(s.id);
      const realDocs = Array.isArray(s.verificationDocuments) ? s.verificationDocuments : [];
      const ownerId = s.ownerId || existing?.ownerId || '';
      const decision = resolveDecision(
        existing,
        {
          status: s.status,
          reviewedAt: (s as any).reviewedAt,
          approvedAt: (s as any).approvedAt,
          updatedAt: (s as any).updatedAt,
          rejectionReason: (s as any).rejectionReason,
        },
        s.isOpen ? 'APPROVED' : 'PENDING_VERIFICATION'
      );
      byId.set(s.id, {
        id: `ver-${s.id}`,
        businessId: s.id,
        businessType: 'SELLER',
        businessName: s.name || existing?.businessName || 'Unnamed Shop',
        ownerId,
        ownerName: s.ownerName || existing?.ownerName || 'Shop Owner',
        phone: s.phone || existing?.phone || '',
        email: s.email || existing?.email || '',
        address: s.address || existing?.address || '',
        country: s.country || existing?.country || '',
        countryCode: s.countryCode || existing?.countryCode || '',
        region: s.region || existing?.region || '',
        city: s.city || existing?.city || '',
        registrationNumber: existing?.registrationNumber || 'OPTIONAL / NOT PROVIDED',
        logoUrl: s.logoUrl || existing?.logoUrl || undefined,
        coverUrl: s.coverUrl || existing?.coverUrl || undefined,
        identity: existing?.identity,
        status: decision.status,
        rejectionReason: decision.rejectionReason,
        notes: (s as any).requestedDocumentsNote || (s as any).verificationNotes || existing?.notes,
        submittedAt: s.createdAt || existing?.submittedAt || Date.now(),
        reviewedAt: Math.max((s as any).reviewedAt || 0, existing?.reviewedAt || 0) || undefined,
        reviewedBy: (s as any).reviewedBy || existing?.reviewedBy,
        reviewedByName: (s as any).reviewedByName || existing?.reviewedByName,
        approvedAt: (s as any).approvedAt || existing?.approvedAt,
        documents: mergeVerificationDocuments<VerificationDocRef>(
          existing?.documents,
          realDocs,
          ownerId ? privateDocsByOwner[ownerId] : undefined
        ) as any,
      });
    }

    for (const h of hotels || []) {
      if (!h?.id || h.id.startsWith('demo-')) continue;
      const existing = byId.get(h.id);
      const ownerId = (h as any).ownerId || existing?.ownerId || '';
      const decision = resolveDecision(
        existing,
        {
          status: h.status,
          reviewedAt: (h as any).reviewedAt,
          approvedAt: (h as any).approvedAt,
          updatedAt: (h as any).updatedAt,
          rejectionReason: (h as any).rejectionReason,
        },
        'PENDING_VERIFICATION'
      );
      byId.set(h.id, {
        id: `ver-${h.id}`,
        businessId: h.id,
        businessType: 'HOTEL',
        businessName: h.name || existing?.businessName || 'Unnamed Hotel',
        ownerId,
        ownerName: existing?.ownerName || 'Hotel Partner',
        phone: (h as any).phone || existing?.phone || '',
        email: (h as any).email || existing?.email || '',
        address: h.location?.address || existing?.address || '',
        country: h.location?.country || existing?.country || '',
        countryCode: h.location?.countryCode || existing?.countryCode || '',
        region: '',
        city: h.location?.city || existing?.city || '',
        registrationNumber: existing?.registrationNumber || 'OPTIONAL / NOT PROVIDED',
        logoUrl: (h as any).logoUrl || existing?.logoUrl || undefined,
        coverUrl: h.coverUrl || existing?.coverUrl || undefined,
        identity: existing?.identity,
        status: decision.status,
        rejectionReason: decision.rejectionReason,
        notes: (h as any).verificationNotes || existing?.notes,
        submittedAt: (h as any).createdAt || existing?.submittedAt || Date.now(),
        reviewedAt: Math.max((h as any).reviewedAt || 0, existing?.reviewedAt || 0) || undefined,
        reviewedBy: (h as any).reviewedBy || existing?.reviewedBy,
        reviewedByName: (h as any).reviewedByName || existing?.reviewedByName,
        approvedAt: (h as any).approvedAt || existing?.approvedAt,
        documents: mergeVerificationDocuments(
          existing?.documents,
          ownerId ? privateDocsByOwner[ownerId] : undefined
        ) as any,
      });
    }

    return Array.from(byId.values()).sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0));
  }, [restaurants, shops, hotels, serverRecords, privateDocsByOwner]);

  // Hydrate private doc counts for visible queue rows so the Docs column shows real counts before clicking Review.
  const ownerIdsKey = useMemo(() => {
    const ids = new Set<string>();
    for (const item of verificationQueue) {
      if (
        item.ownerId &&
        item.ownerId.length <= 128 &&
        /^[a-zA-Z0-9_\-:.]+$/.test(item.ownerId) &&
        !item.ownerId.startsWith('demo-')
      ) {
        ids.add(item.ownerId);
      }
    }
    return Array.from(ids).sort().join(',');
  }, [verificationQueue]);

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!ownerIdsKey || !currentUser || !isAdminVerified) return;
    let active = true;
    setPrivateReadError(null);
    const ownerIds = ownerIdsKey.split(',').slice(0, 60);
    const formatPrivateReadError = (path: string, err: any): string => {
      const code = err?.code ? `[${err.code}] ` : '';
      const email = currentUser.email || 'unknown';
      const verifiedLabel = currentUser.emailVerified ? 'verified' : 'unverified';
      return `${code}${err?.message || 'Permission denied'} (path: ${path}; db: ${firestoreDatabaseId}; signed in as: ${email} [${verifiedLabel}])`;
    };
    (async () => {
      const nextMap: Record<string, VerificationDocRef[]> = {};
      let firstError: string | null = null;
      await Promise.all(
        ownerIds.map(async (uid) => {
          if (privateDocsByOwner[uid] !== undefined) return;
          const bizPath = `users/${uid}/private/business`;
          const drvPath = `users/${uid}/private/driver`;
          const [bizResult, drvResult] = await Promise.allSettled([
            getDoc(doc(db, 'users', uid, 'private', 'business')),
            getDoc(doc(db, 'users', uid, 'private', 'driver')),
          ]);
          const docs: VerificationDocRef[] = [];
          let rowFailed = false;
          if (bizResult.status === 'fulfilled') {
            if (bizResult.value.exists()) {
              const bd = bizResult.value.data() as Record<string, any>;
              if (Array.isArray(bd.verificationDocuments)) docs.push(...bd.verificationDocuments);
            }
          } else {
            rowFailed = true;
            if (!firstError) firstError = formatPrivateReadError(bizPath, bizResult.reason);
          }
          if (drvResult.status === 'fulfilled') {
            if (drvResult.value.exists()) {
              const dd = drvResult.value.data() as Record<string, any>;
              if (dd.idDocumentUrl || dd.idDocumentFileId) {
                docs.push({
                  id: dd.idDocumentFileId || `driver-id-${uid}`,
                  fileId: dd.idDocumentFileId,
                  url: dd.idDocumentUrl,
                  type: 'NATIONAL_ID',
                  name: dd.idDocumentName || 'ID Document',
                  status: 'PENDING',
                });
              }
              if (dd.drivingLicenseUrl || dd.drivingLicenseFileId) {
                docs.push({
                  id: dd.drivingLicenseFileId || `driver-lic-${uid}`,
                  fileId: dd.drivingLicenseFileId,
                  url: dd.drivingLicenseUrl,
                  type: 'DRIVING_LICENSE',
                  name: dd.drivingLicenseName || 'Driving Licence',
                  status: 'PENDING',
                });
              }
              if (dd.vehicleDocumentUrl || dd.vehicleDocumentFileId) {
                docs.push({
                  id: dd.vehicleDocumentFileId || `driver-veh-${uid}`,
                  fileId: dd.vehicleDocumentFileId,
                  url: dd.vehicleDocumentUrl,
                  type: 'VEHICLE_DOCUMENT',
                  name: dd.vehicleDocumentName || 'Vehicle Document',
                  status: 'PENDING',
                });
              }
            }
          } else {
            rowFailed = true;
            if (!firstError) firstError = formatPrivateReadError(drvPath, drvResult.reason);
          }
          if (!rowFailed || docs.length > 0) {
            nextMap[uid] = mergeVerificationDocuments(docs);
          }
        })
      );
      if (!active) return;
      if (Object.keys(nextMap).length > 0) {
        setPrivateDocsByOwner((prev) => ({ ...prev, ...nextMap }));
      }
      if (firstError) setPrivateReadError(firstError);
    })();
    return () => {
      active = false;
    };
  }, [ownerIdsKey, isAdminVerified, user?.uid, privateRetryTick]);

  // Hydrate private owner identification, R2 document references, logo, and banner directly from Firestore (admin-only rule)
  const openInspectorModal = async (item: BusinessVerificationRecord) => {
    setDocError(null);
    setDocumentDetailsModal(item);
    if (!item.ownerId || !/^[a-zA-Z0-9_\-:.]+$/.test(item.ownerId)) return;

    setInspectorLoading(true);
    try {
      const [privSnap, driverSnap] = await Promise.all([
        getDoc(doc(db, 'users', item.ownerId, 'private', 'business')),
        item.businessType === 'RIDER'
          ? getDoc(doc(db, 'users', item.ownerId, 'private', 'driver'))
          : Promise.resolve(null),
      ]);
      const p = privSnap.exists() ? (privSnap.data() as Record<string, any>) : {};
      const privDocs: VerificationDocRef[] = Array.isArray(p.verificationDocuments) ? [...p.verificationDocuments] : [];
      if (driverSnap?.exists()) {
        const dd = driverSnap.data() as Record<string, any>;
        if (dd.idDocumentUrl || dd.idDocumentFileId) {
          privDocs.push({
            id: dd.idDocumentFileId || `driver-id-${item.ownerId}`,
            fileId: dd.idDocumentFileId,
            url: dd.idDocumentUrl,
            type: dd.idType || 'NATIONAL_ID',
            name: dd.idDocumentName || 'ID Document',
            status: 'PENDING',
          });
        }
        if (dd.drivingLicenseUrl || dd.drivingLicenseFileId) {
          privDocs.push({
            id: dd.drivingLicenseFileId || `driver-lic-${item.ownerId}`,
            fileId: dd.drivingLicenseFileId,
            url: dd.drivingLicenseUrl,
            type: 'DRIVING_LICENSE',
            name: dd.drivingLicenseName || 'Driving Licence',
            status: 'PENDING',
          });
        }
        if (dd.vehicleDocumentUrl || dd.vehicleDocumentFileId) {
          privDocs.push({
            id: dd.vehicleDocumentFileId || `driver-veh-${item.ownerId}`,
            fileId: dd.vehicleDocumentFileId,
            url: dd.vehicleDocumentUrl,
            type: 'VEHICLE_DOCUMENT',
            name: dd.vehicleDocumentName || 'Vehicle Document',
            status: 'PENDING',
          });
        }
      }
      if (!privSnap.exists() && !driverSnap?.exists()) return;

      const mergedForOwner = mergeVerificationDocuments(item.documents, privDocs);
      setPrivateDocsByOwner((prev) => ({ ...prev, [item.ownerId]: mergedForOwner }));

      setDocumentDetailsModal((prev) => {
        if (!prev || prev.businessId !== item.businessId) return prev;
        return {
          ...prev,
          ownerName: prev.ownerName || p.ownerFullName || 'Business Owner',
          logoUrl: prev.logoUrl || p.logoUrl || undefined,
          coverUrl: prev.coverUrl || p.coverUrl || undefined,
          phone: prev.phone || p.phone || '',
          email: prev.email || p.email || '',
          address: prev.address || p.address || '',
          country: prev.country || p.country || '',
          city: prev.city || p.location || p.city || '',
          registrationNumber:
            prev.registrationNumber && prev.registrationNumber !== 'OPTIONAL / NOT PROVIDED'
              ? prev.registrationNumber
              : p.businessRegistrationNumber || 'OPTIONAL / NOT PROVIDED',
          identity: {
            ...(prev.identity || {}),
            idCountryOfIssue: prev.identity?.idCountryOfIssue || p.idCountryOfIssue,
            idType: prev.identity?.idType || p.idType,
            idNumber: prev.identity?.idNumber || p.idNumber,
            taxNumber: prev.identity?.taxNumber || p.taxNumber || undefined,
            businessRegistrationNumber:
              prev.identity?.businessRegistrationNumber || p.businessRegistrationNumber || undefined,
            supportingNotes: prev.identity?.supportingNotes || p.supportingNotes || undefined,
          },
          notes: prev.notes || p.requestedDocumentsNote || undefined,
          rejectionReason: prev.rejectionReason || p.rejectionReason || undefined,
          reviewedAt: prev.reviewedAt || p.reviewedAt || undefined,
          reviewedBy: prev.reviewedBy || p.reviewedBy || undefined,
          reviewedByName: prev.reviewedByName || p.reviewedByName || undefined,
          approvedAt: prev.approvedAt || p.approvedAt || undefined,
          submittedAt: prev.submittedAt || p.submittedAt || Date.now(),
          documents: mergeVerificationDocuments(prev.documents, privDocs) as any,
        };
      });
    } catch (err: any) {
      const code = err?.code ? `[${err.code}] ` : '';
      const currentEmail = auth.currentUser?.email || 'unknown';
      const verifiedLabel = auth.currentUser?.emailVerified ? 'verified' : 'unverified';
      const targetPath =
        item.businessType === 'RIDER'
          ? `users/${item.ownerId}/private/{business,driver}`
          : `users/${item.ownerId}/private/business`;
      setDocError(
        err?.code === 'permission-denied'
          ? `[permission-denied] Private owner verification records require verified administrator access (path: ${targetPath}; db: ${firestoreDatabaseId}; signed in as: ${currentEmail} [${verifiedLabel}]).`
          : `${code}${err?.message || 'Could not load private owner verification records.'} (path: ${targetPath})`
      );
    } finally {
      setInspectorLoading(false);
    }
  };

  const filteredQueue = useMemo(() => {
    return verificationQueue.filter((item) => {
      const matchesType = selectedType === 'ALL' || item.businessType === selectedType;
      const matchesStatus = matchesVerificationStatusFilter(item.status, selectedStatus);
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        item.businessName.toLowerCase().includes(q) ||
        (item.ownerName || '').toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        (item.country || '').toLowerCase().includes(q) ||
        (item.city || '').toLowerCase().includes(q) ||
        (item.registrationNumber || '').toLowerCase().includes(q) ||
        (item.identity?.idNumber || '').toLowerCase().includes(q);
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [verificationQueue, selectedType, selectedStatus, searchTerm]);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let infoRequired = 0;
    let rejected = 0;
    for (const item of verificationQueue) {
      const canonical = getVerificationStatusMeta(item.status).canonical;
      if (canonical === 'APPROVED') approved += 1;
      else if (canonical === 'VERIFICATION_REQUIRED') infoRequired += 1;
      else if (canonical === 'REJECTED') rejected += 1;
      else if (['PENDING_VERIFICATION', 'UNDER_REVIEW', 'PENDING_SUBMISSION'].includes(canonical)) pending += 1;
    }
    return { pending, approved, infoRequired, rejected, total: verificationQueue.length };
  }, [verificationQueue]);

  const openActionDialog = (item: BusinessVerificationRecord, action: VerificationActionType) => {
    const validCount = countValidVerificationDocuments(item.documents);
    if ((action === 'APPROVE' || action === 'RESTORE') && validCount === 0) {
      const msg = `Cannot approve ${item.businessName}: 0 verification documents uploaded. Click Review to check private storage or Request Additional Info.`;
      setFeedback({ type: 'error', text: msg });
      setDocError(msg);
      return;
    }
    setActionError(null);
    setActionModal({
      isOpen: true,
      businessId: item.businessId,
      businessName: item.businessName,
      businessType: item.businessType,
      ownerId: item.ownerId,
      email: item.email,
      logoUrl: item.logoUrl,
      coverUrl: item.coverUrl,
      documents: item.documents,
      action,
    });
    setReasonText('');
  };

  const handleExecuteAction = async () => {
    if (!actionModal.action || !actionModal.businessId) return;
    const validation = validateVerificationActionInput(actionModal.action, reasonText);
    if (!validation.valid) {
      const msg = validation.error || 'Please enter a valid reason.';
      setActionError(msg);
      setFeedback({ type: 'error', text: msg });
      return;
    }

    const adminLabel = `${user?.email || user?.displayName || 'Admin'} (${adminRole})`;
    setExecuting(true);
    setActionError(null);
    setFeedback(null);

    try {
      const res = await executeAdminVerificationAction({
        businessId: actionModal.businessId,
        businessType: actionModal.businessType,
        businessName: actionModal.businessName,
        ownerId: actionModal.ownerId,
        email: actionModal.email,
        logoUrl: actionModal.logoUrl,
        coverUrl: actionModal.coverUrl,
        documents: actionModal.documents,
        action: actionModal.action,
        reason: reasonText,
        adminUid: user?.uid,
        adminLabel,
      });

      if (!res.ok) {
        const msg = res.error || 'Could not save verification decision.';
        setActionError(msg);
        setFeedback({ type: 'error', text: msg });
        return;
      }

      const stampedReviewedAt = res.reviewedAt || Date.now();
      if (actionModal.businessType === 'RESTAURANT') {
        updateRestaurantStatus(actionModal.businessId, res.status as any, {
          skipRemoteWrite: res.firestoreSaved,
          reviewedAt: stampedReviewedAt,
        });
      } else if (actionModal.businessType === 'SELLER' || actionModal.businessType === 'SHOP') {
        updateShopStatus(actionModal.businessId, res.status as any, {
          skipRemoteWrite: res.firestoreSaved,
          reviewedAt: stampedReviewedAt,
        });
      } else if (actionModal.businessType === 'HOTEL') {
        updateHotel(
          actionModal.businessId,
          {
            status: res.status as any,
            isVerified: res.isVerified,
            isPublished: res.isVerified,
            reviewedAt: stampedReviewedAt,
            ...(res.status === 'APPROVED' ? { approvedAt: stampedReviewedAt } : {}),
          } as any,
          { skipRemoteWrite: res.firestoreSaved }
        );
      }

      addAuditLog({
        action: `VERIFICATION_${actionModal.action}`,
        entityId: actionModal.businessId,
        entityType: actionModal.businessType,
        performedBy: user?.uid || 'ADMIN',
        performedByName: adminLabel,
        role: adminRole,
        details: `Compliance action '${actionModal.action}' applied to ${actionModal.businessName}. Status: ${res.status}.${reasonText.trim() ? ` Reason: ${reasonText.trim()}` : ''}`,
        result: 'SUCCESS',
      });

      const statusLabel = getVerificationStatusMeta(res.status).label;
      if (documentDetailsModal && documentDetailsModal.businessId === actionModal.businessId) {
        setDocumentDetailsModal({
          ...documentDetailsModal,
          status: res.status as any,
          reviewedAt: stampedReviewedAt,
          reviewedBy: user?.uid,
          reviewedByName: adminLabel,
          ...(res.status === 'APPROVED' ? { approvedAt: stampedReviewedAt, rejectionReason: '' } : {}),
          ...(actionModal.action === 'REJECT' || actionModal.action === 'SUSPEND'
            ? { rejectionReason: reasonText.trim() }
            : {}),
          ...(actionModal.action === 'REQUEST_DOCS' ? { notes: reasonText.trim() } : {}),
        });
      }

      await loadServerQueue();

      setFeedback({
        type: 'success',
        text: `${actionModal.businessName} updated to ${statusLabel}.${res.notificationSent ? ' Business owner notified.' : ''}${res.warning ? ` (${res.warning})` : ''}`,
      });
      setActionModal({ isOpen: false, businessId: '', businessName: '', businessType: '', action: null });
      setActionError(null);
      setReasonText('');
    } finally {
      setExecuting(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    const meta = getVerificationStatusMeta(status);
    const Icon =
      meta.tone === 'emerald'
        ? CheckCircle2
        : meta.tone === 'amber'
          ? AlertTriangle
          : meta.tone === 'rose'
            ? XCircle
            : meta.tone === 'red'
              ? ShieldAlert
              : Clock;
    return (
      <span
        className={`px-2.5 py-1 border rounded-full text-[10px] font-black inline-flex items-center gap-1 whitespace-nowrap ${STATUS_BADGE_STYLES[meta.tone]}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{meta.label}</span>
      </span>
    );
  };

  const handleOpenOrDownload = async (
    docItem: { url?: string; fileId?: string; name: string },
    download: boolean
  ) => {
    setDocError(null);
    const target = docItem.url || docItem.fileId;
    if (!target) {
      setDocError('No file reference is stored for this document.');
      return;
    }
    const res = await cloudStorageService.openOrDownloadProtectedFile(
      target,
      docItem.name,
      download,
      docItem.fileId
    );
    if (!res.success) {
      setDocError(res.error || 'Could not access protected document.');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#0F172A] rounded-xl flex items-center justify-center text-white shadow-md">
                <Shield className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-black text-slate-900 font-display uppercase tracking-tight">
                Business Verification Management
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium">
              Review restaurant and shop applications, inspect private Cloudflare R2 documents securely, and approve, reject, or request additional information with full audit logging.
            </p>
          </div>

          <button
            type="button"
            onClick={loadServerQueue}
            disabled={loading}
            className="px-4 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60 self-start md:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Queue
          </button>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <span className="block text-[10px] font-black uppercase tracking-wider text-slate-500">Total Applications</span>
            <span className="text-xl font-black text-slate-900">{counts.total}</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200/80">
            <span className="block text-[10px] font-black uppercase tracking-wider text-blue-700">Pending / In Review</span>
            <span className="text-xl font-black text-blue-900">{counts.pending}</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80">
            <span className="block text-[10px] font-black uppercase tracking-wider text-amber-700">Info Required</span>
            <span className="text-xl font-black text-amber-900">{counts.infoRequired}</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80">
            <span className="block text-[10px] font-black uppercase tracking-wider text-emerald-700">Approved / Verified</span>
            <span className="text-xl font-black text-emerald-900">{counts.approved}</span>
          </div>
        </div>
      </div>

      {privateReadError && (
        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 text-xs font-bold flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
          <span>Could not read private verification documents from Firestore: {privateReadError}</span>
        </div>
      )}

      {serverError && (
        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 text-xs font-bold flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <div>
            <p>Backend verification queue notice: {serverError}</p>
            <p className="font-medium text-amber-800 mt-0.5">
              Firestore business records remain displayed below. Private document downloads require verified server admin access.
            </p>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search business, owner, email, phone, city, ID #..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
          >
            <option value="ALL">All Business Types</option>
            <option value="RESTAURANT">Restaurants</option>
            <option value="SELLER">Sellers & Shops</option>
            <option value="HOTEL">Hotels</option>
            <option value="RIDER">Riders</option>
            <option value="SERVICE">Service Providers</option>
            <option value="PRINTING">Printing</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
          >
            {VERIFICATION_STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {filteredQueue.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Shield className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-bold text-slate-700">No business applications match your filter.</p>
            <p className="text-xs text-slate-400 mt-1">
              Submitted restaurant, shop, and partner registrations appear here for manual administrator verification.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Business & Owner</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-4">Docs</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                {filteredQueue.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center font-black text-slate-700 shrink-0">
                          {isSafeImageUrl(item.logoUrl) ? (
                            <img src={item.logoUrl} alt={item.businessName} className="w-full h-full object-cover" />
                          ) : (
                            item.businessName.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => openInspectorModal(item)}
                            className="block font-black text-sm text-slate-900 hover:text-emerald-700 text-left cursor-pointer truncate max-w-[220px]"
                          >
                            {item.businessName}
                          </button>
                          <span className="block text-[11px] text-slate-500 font-medium truncate max-w-[220px]">
                            {item.ownerName}
                            {item.email ? ` • ${item.email}` : ''}
                          </span>
                          {item.phone && (
                            <span className="block text-[10px] text-slate-400 font-medium">{item.phone}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-block px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg text-[10px] font-black uppercase">
                        {item.businessType}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="block text-slate-800 font-bold">{item.city || '—'}</span>
                      <span className="block text-[10px] text-slate-400 uppercase">{item.country || ''}</span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap text-[11px] text-slate-600">
                      {formatDateTimeLabel(item.submittedAt)}
                    </td>
                    <td className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => openInspectorModal(item)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{countValidVerificationDocuments(item.documents)}</span>
                      </button>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        {renderStatusBadge(item.status)}
                        {item.rejectionReason && (item.status === 'REJECTED' || item.status === 'SUSPENDED') && (
                          <p className="text-[10px] text-rose-600 mt-1 max-w-[180px] truncate" title={item.rejectionReason}>
                            {item.rejectionReason}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openInspectorModal(item)}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                          title="Inspect Details & Documents"
                        >
                          <Eye className="w-3.5 h-3.5" /> Review
                        </button>
                        {item.status !== 'APPROVED' && (
                          <button
                            type="button"
                            disabled={countValidVerificationDocuments(item.documents) === 0}
                            onClick={() => openActionDialog(item, 'APPROVE')}
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title={
                              countValidVerificationDocuments(item.documents) === 0
                                ? 'Cannot approve: 0 verification documents uploaded'
                                : 'Approve Business'
                            }
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openActionDialog(item, 'REQUEST_DOCS')}
                          className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg cursor-pointer"
                          title="Request Additional Information"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                        {item.status !== 'REJECTED' && (
                          <button
                            type="button"
                            onClick={() => openActionDialog(item, 'REJECT')}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg cursor-pointer"
                            title="Reject Application"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        {item.status === 'REJECTED' && (
                          <button
                            type="button"
                            onClick={() => openActionDialog(item, 'MARK_PENDING')}
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg cursor-pointer"
                            title="Reopen as Pending (Allow Resubmission)"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                        {item.status === 'APPROVED' && (
                          <button
                            type="button"
                            onClick={() => openActionDialog(item, 'SUSPEND')}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg cursor-pointer"
                            title="Suspend Business"
                          >
                            <ShieldAlert className="w-4 h-4" />
                          </button>
                        )}
                        {item.status === 'SUSPENDED' && (
                          <button
                            type="button"
                            disabled={countValidVerificationDocuments(item.documents) === 0}
                            onClick={() => openActionDialog(item, 'RESTORE')}
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title={
                              countValidVerificationDocuments(item.documents) === 0
                                ? 'Cannot restore/approve: 0 verification documents uploaded'
                                : 'Restore Business'
                            }
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full Application Review & Cloudflare R2 Document Inspector Modal */}
      {documentDetailsModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            {/* Business Cover Banner Header */}
            <div className="relative h-36 sm:h-44 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 overflow-hidden rounded-t-3xl">
              {isSafeImageUrl(documentDetailsModal.coverUrl) && (
                <img
                  src={documentDetailsModal.coverUrl}
                  alt={`${documentDetailsModal.businessName} banner`}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />
              <button
                type="button"
                onClick={() => setDocumentDetailsModal(null)}
                className="absolute top-4 right-4 px-3 py-1.5 bg-black/50 hover:bg-black/70 text-white rounded-xl text-xs font-black cursor-pointer"
              >
                ✕ Close
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-1 shadow-xl overflow-hidden shrink-0">
                  {isSafeImageUrl(documentDetailsModal.logoUrl) ? (
                    <img
                      src={documentDetailsModal.logoUrl}
                      alt={documentDetailsModal.businessName}
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center text-2xl font-black">
                      {documentDetailsModal.businessName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="min-w-0 text-white pb-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg sm:text-xl font-black font-display truncate">
                      {documentDetailsModal.businessName}
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-white/20 text-[10px] font-black uppercase">
                      {documentDetailsModal.businessType}
                    </span>
                  </div>
                  <div className="mt-1.5">{renderStatusBadge(documentDetailsModal.status)}</div>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {inspectorLoading && (
                <div className="flex items-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-xl px-3.5 py-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading private verification record...
                </div>
              )}

              {docError && (
                <div className="flex items-start gap-2 text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{docError}</span>
                </div>
              )}

              {/* Business & Owner Contact Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Business & Owner Details</p>
                  <p className="flex items-center gap-2 text-slate-800 font-bold">
                    <User className="w-3.5 h-3.5 text-slate-400" /> {documentDetailsModal.ownerName || '—'}
                  </p>
                  <p className="flex items-center gap-2 text-slate-700">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {documentDetailsModal.email || '—'}
                  </p>
                  <p className="flex items-center gap-2 text-slate-700">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {documentDetailsModal.phone || '—'}
                  </p>
                  <p className="flex items-start gap-2 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <span>
                      {[documentDetailsModal.address, documentDetailsModal.city, documentDetailsModal.region, documentDetailsModal.country]
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </span>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Review Timeline & Audit</p>
                  <p className="flex items-center gap-2 text-slate-700">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span><strong>Submitted:</strong> {formatDateTimeLabel(documentDetailsModal.submittedAt)}</span>
                  </p>
                  <p className="flex items-center gap-2 text-slate-700">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span><strong>Business ID:</strong> <code className="text-[10px]">{documentDetailsModal.businessId}</code></span>
                  </p>
                  {documentDetailsModal.reviewedAt && (
                    <p className="text-[11px] text-slate-700">
                      <strong>Last Reviewed:</strong> {formatDateTimeLabel(documentDetailsModal.reviewedAt)}
                      {documentDetailsModal.reviewedByName ? ` by ${documentDetailsModal.reviewedByName}` : ''}
                    </p>
                  )}
                  {documentDetailsModal.approvedAt && (
                    <p className="text-[11px] text-emerald-700 font-bold">
                      <strong>Approved On:</strong> {formatDateTimeLabel(documentDetailsModal.approvedAt)}
                    </p>
                  )}
                  {documentDetailsModal.rejectionReason && (
                    <p className="text-[11px] text-rose-700 font-semibold">
                      <strong>Rejection Reason:</strong> {documentDetailsModal.rejectionReason}
                    </p>
                  )}
                  {documentDetailsModal.notes && (
                    <p className="text-[11px] text-slate-600">
                      <strong>Admin Note:</strong> {documentDetailsModal.notes}
                    </p>
                  )}
                </div>
              </div>

              {/* Branding Assets Preview (Logo & Banner) */}
              {(isSafeImageUrl(documentDetailsModal.logoUrl) || isSafeImageUrl(documentDetailsModal.coverUrl)) && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Branding Assets</p>
                  <div className="flex flex-wrap gap-3">
                    {isSafeImageUrl(documentDetailsModal.logoUrl) && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            label: 'Business Logo',
                            name: `${documentDetailsModal.businessName} Logo`,
                            url: documentDetailsModal.logoUrl,
                            isPublicImage: true,
                          })
                        }
                        className="px-3 py-2 bg-white border border-slate-200 hover:border-emerald-400 rounded-xl text-xs font-bold text-slate-800 inline-flex items-center gap-2 cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4 text-emerald-600" /> Preview Business Logo
                      </button>
                    )}
                    {isSafeImageUrl(documentDetailsModal.coverUrl) && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewDoc({
                            label: 'Business Cover Banner',
                            name: `${documentDetailsModal.businessName} Banner`,
                            url: documentDetailsModal.coverUrl,
                            isPublicImage: true,
                          })
                        }
                        className="px-3 py-2 bg-white border border-slate-200 hover:border-emerald-400 rounded-xl text-xs font-bold text-slate-800 inline-flex items-center gap-2 cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4 text-blue-600" /> Preview Business Banner
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Private Identification & Tax Metadata */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Owner Identification & Registration (Admin Only)
                  </span>
                  <span className="px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded text-[9px] font-black uppercase">
                    Private
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block">Identification Type</span>
                    <span className="font-bold text-slate-900">
                      {documentDetailsModal.identity?.idType
                        ? formatOwnerIdTypeLabel(documentDetailsModal.identity.idType)
                        : 'Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Country of Issue</span>
                    <span className="font-bold text-slate-900">
                      {documentDetailsModal.identity?.idCountryOfIssue || 'Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Identification Number</span>
                    <span className="font-mono font-bold text-slate-900 break-all">
                      {documentDetailsModal.identity?.idNumber || 'Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Commercial Reg #</span>
                    <span className="font-bold text-slate-900">
                      {documentDetailsModal.identity?.businessRegistrationNumber ||
                        documentDetailsModal.registrationNumber ||
                        'Optional / Not provided'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Tax Certificate / TIN</span>
                    <span className="font-mono font-bold text-slate-900 break-all">
                      {documentDetailsModal.identity?.taxNumber || 'Optional / Not provided'}
                    </span>
                  </div>
                </div>
                {documentDetailsModal.identity?.supportingNotes && (
                  <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-200/80">
                    <strong>Applicant Notes:</strong> {documentDetailsModal.identity.supportingNotes}
                  </p>
                )}
              </div>

              {/* Uploaded Cloudflare R2 Documents */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Uploaded Verification Documents ({documentDetailsModal.documents?.length || 0})
                  </h4>
                  <span className="text-[10px] font-bold text-emerald-700">Authenticated Cloudflare R2 Access</span>
                </div>

                {countValidVerificationDocuments(documentDetailsModal.documents) === 0 ? (
                  <p className="text-xs text-rose-700 font-semibold py-6 text-center bg-rose-50 rounded-2xl border border-dashed border-rose-200 px-4">
                    No valid document files attached yet. Approval is blocked until at least 1 document is uploaded. Click <strong>Request Additional Info</strong> to ask the owner to upload documents.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {documentDetailsModal.documents.map((d: any) => (
                      <div
                        key={d.id || d.fileId || d.name}
                        className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4 text-slate-700" />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-xs font-black text-slate-900 truncate">
                              {formatDocCategoryLabel(d.type)}
                            </span>
                            <span className="block text-[11px] text-slate-500 truncate">{d.name}</span>
                            {d.uploadedAt && (
                              <span className="block text-[10px] text-slate-400">
                                Uploaded {formatDateTimeLabel(d.uploadedAt)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {(d.url || d.fileId) && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewDoc({
                                    label: formatDocCategoryLabel(d.type),
                                    name: d.name,
                                    url: d.url,
                                    fileId: d.fileId,
                                    mimeType: d.mimeType,
                                  })
                                }
                                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" /> Preview
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenOrDownload(d, false)}
                                className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" /> Open
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenOrDownload(d, true)}
                                className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3" /> Download
                              </button>
                            </>
                          )}
                          <span
                            className={`px-2 py-1 rounded text-[10px] font-black uppercase ${
                              d.status === 'VERIFIED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : d.status === 'REJECTED'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {d.status || 'PENDING'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Administrator Decision Actions */}
              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {documentDetailsModal.status !== 'APPROVED' && (
                    <button
                      type="button"
                      disabled={countValidVerificationDocuments(documentDetailsModal.documents) === 0}
                      onClick={() => openActionDialog(documentDetailsModal, 'APPROVE')}
                      title={
                        countValidVerificationDocuments(documentDetailsModal.documents) === 0
                          ? 'Cannot approve: 0 verification documents uploaded'
                          : 'Approve Business'
                      }
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Approve Business
                    </button>
                  )}
                  {documentDetailsModal.status !== 'UNDER_REVIEW' && documentDetailsModal.status !== 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => openActionDialog(documentDetailsModal, 'MARK_UNDER_REVIEW')}
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Clock className="w-4 h-4" /> Mark Under Review
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openActionDialog(documentDetailsModal, 'REQUEST_DOCS')}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4" /> Request Additional Info
                  </button>
                  {documentDetailsModal.status !== 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => openActionDialog(documentDetailsModal, 'REJECT')}
                      className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" /> Reject Application
                    </button>
                  )}
                  {documentDetailsModal.status === 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => openActionDialog(documentDetailsModal, 'MARK_PENDING')}
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" /> Allow Resubmission (Pending)
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDocumentDetailsModal(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Confirmation Modal */}
      {actionModal.isOpen && actionModal.action && (
        <div className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-black text-slate-900 font-display">
              {actionModal.action === 'APPROVE'
                ? 'Approve Business'
                : actionModal.action === 'REJECT'
                  ? 'Reject Application'
                  : actionModal.action === 'REQUEST_DOCS'
                    ? 'Request Additional Information'
                    : actionModal.action === 'MARK_PENDING'
                      ? 'Reopen as Pending (Allow Resubmission)'
                      : actionModal.action === 'MARK_UNDER_REVIEW'
                        ? 'Mark Under Review'
                        : `Confirm ${actionModal.action.replace(/_/g, ' ')}`}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Apply this verification decision to <strong>{actionModal.businessName}</strong>? This updates the database verification status, records your admin audit entry, and notifies the business owner.
            </p>

            <div>
              <label className="block text-[11px] font-black uppercase text-slate-500 mb-1">
                {actionRequiresReason(actionModal.action)
                  ? 'Reason / Requested Documents (Required — sent to owner)'
                  : 'Admin Note (Optional)'}
              </label>
              <textarea
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                placeholder={
                  actionModal.action === 'REQUEST_DOCS'
                    ? 'e.g., Please upload a clearer photo of your National ID or Food Hygiene Certificate...'
                    : actionModal.action === 'REJECT'
                      ? 'Explain clearly why the application could not be approved...'
                      : 'Optional note recorded in audit log...'
                }
                rows={3}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{actionError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={executing}
                onClick={() => {
                  setActionModal({ isOpen: false, businessId: '', businessName: '', businessType: '', action: null });
                  setActionError(null);
                  setReasonText('');
                }}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-black rounded-xl uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={executing}
                onClick={handleExecuteAction}
                className={`px-5 py-2 text-white text-xs font-black rounded-xl uppercase cursor-pointer disabled:opacity-60 ${
                  actionModal.action === 'APPROVE' || actionModal.action === 'RESTORE'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : actionModal.action === 'SUSPEND' || actionModal.action === 'REJECT'
                      ? 'bg-red-600 hover:bg-red-700'
                      : actionModal.action === 'REQUEST_DOCS'
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-[#0F172A] hover:bg-slate-800'
                }`}
              >
                {executing ? 'Saving...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Secure In-App PDF & Image Preview Modal */}
      <ProtectedDocumentPreviewModal documentItem={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
