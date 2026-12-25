import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { LocationPickerModal } from './components/LocationPickerModal';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './views/HomeView';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { BrandLoadingScreen } from './components/common/BrandLoadingScreen';
import { useAppStore } from './store/useAppStore';
import { useTranslation } from './lib/i18n';
import {
  auth,
  db,
  doc,
  getRedirectResult,
  onAuthStateChanged,
  onSnapshot,
  type User as FirebaseUser,
} from './lib/firebase';
import { upsertFirebaseUserProfile } from './lib/authHelpers';
import { fetchFirebaseUserProfile, fetchOwnBusinessProfile } from './lib/firebaseAuth';
import { fetchDriverProfile } from './lib/deliveryService';
import { verifyServerAdminAccess } from './lib/authHeaders';
import { APIProvider } from '@vis.gl/react-google-maps';
import { getGoogleMapsApiKey, fetchGoogleMapsApiKey } from './lib/maps/googleMapsConfig';
import { PWAInstallModal } from './components/common/PWAInstallModal';
import { AppFeedbackHost } from './components/common/AppFeedbackHost';
import { CheckoutCallbackView, readCheckoutCallbackParams } from './components/payments/CheckoutCallbackView';
import { ProfileSwitcher } from './components/account/ProfileSwitcher';
import { getDashboardTabForRole, inferBusinessRoleFromCategory, normalizeProfileRole } from './lib/accountRoles';
import { isRecordVerified } from './lib/verificationStatus';
import type { UserProfile } from './types';

// Lazy-loaded customer views (keeps initial homepage bundle small & fast)
const SearchView = lazy(() => import('./views/SearchView').then((m) => ({ default: m.SearchView })));
const FoodView = lazy(() => import('./views/FoodView').then((m) => ({ default: m.FoodView })));
const RestaurantDetailsView = lazy(() => import('./views/RestaurantDetailsView').then((m) => ({ default: m.RestaurantDetailsView })));
const CartView = lazy(() => import('./views/CartView').then((m) => ({ default: m.CartView })));
const CheckoutView = lazyWithRetry(() => import('./views/CheckoutView').then((m) => ({ default: m.CheckoutView })));
const OrderFlowView = lazyWithRetry(() => import('./views/OrderFlowView').then((m) => ({ default: m.OrderFlowView })));
const OrdersView = lazy(() => import('./views/OrdersView').then((m) => ({ default: m.OrdersView })));
const ShopView = lazy(() => import('./views/ShopView').then((m) => ({ default: m.ShopView })));
const CourierView = lazy(() => import('./views/CourierView').then((m) => ({ default: m.CourierView })));
const JobsView = lazy(() => import('./views/JobsView').then((m) => ({ default: m.JobsView })));
const HotelsView = lazy(() => import('./views/HotelsView').then((m) => ({ default: m.HotelsView })));
const ServicesView = lazy(() => import('./views/ServicesView').then((m) => ({ default: m.ServicesView })));
const EDigitalHubView = lazy(() => import('./views/EDigitalHubView').then((m) => ({ default: m.EDigitalHubView })));
const EabayLuckyView = lazy(() => import('./views/EabayLuckyView').then((m) => ({ default: m.EabayLuckyView })));
const EabaySchoolView = lazy(() => import('./views/EabaySchoolView').then((m) => ({ default: m.EabaySchoolView })));
const EabayNewsView = lazy(() => import('./views/EabayNewsView').then((m) => ({ default: m.EabayNewsView })));
const NearbyServicesView = lazy(() => import('./views/NearbyServicesView').then((m) => ({ default: m.NearbyServicesView })));
const GroceriesView = lazy(() => import('./views/GroceriesView').then((m) => ({ default: m.GroceriesView })));
const PrintingView = lazy(() => import('./views/PrintingView').then((m) => ({ default: m.PrintingView })));
const AccountView = lazyWithRetry(() => import('./views/AccountView').then((m) => ({ default: m.AccountView })));
const AboutEabayProject = lazy(() => import('./components/about/AboutEabayProject').then((m) => ({ default: m.AboutEabayProject })));
const EulaView = lazy(() => import('./components/legal/EulaView').then((m) => ({ default: m.EulaView })));
const WorkspaceHub = lazy(() => import('./components/workspace/WorkspaceHub').then((m) => ({ default: m.WorkspaceHub })));
const NotificationCenter = lazy(() => import('./components/notifications/NotificationCenter').then((m) => ({ default: m.NotificationCenter })));
const SupportCenter = lazy(() => import('./components/support/SupportCenter').then((m) => ({ default: m.SupportCenter })));
const WalletView = lazy(() => import('./views/WalletView').then((m) => ({ default: m.WalletView })));
const ChatModal = lazy(() => import('./components/chat/ChatModal').then((m) => ({ default: m.ChatModal })));
const PromotionsView = lazy(() => import('./views/PromotionsView').then((m) => ({ default: m.PromotionsView })));
const GroupOrderView = lazy(() => import('./views/GroupOrderView').then((m) => ({ default: m.GroupOrderView })));
const SubscriptionsPassView = lazy(() => import('./views/SubscriptionsPassView').then((m) => ({ default: m.SubscriptionsPassView })));
const ComplianceAndDisputesView = lazy(() => import('./views/ComplianceAndDisputesView').then((m) => ({ default: m.ComplianceAndDisputesView })));
const SocialCommerceHubView = lazy(() => import('./views/SocialCommerceHubView').then((m) => ({ default: m.SocialCommerceHubView })));
const FintechEnterpriseView = lazy(() => import('./views/FintechEnterpriseView').then((m) => ({ default: m.FintechEnterpriseView })));
const SuperAppEcosystemView = lazy(() => import('./views/SuperAppEcosystemView').then((m) => ({ default: m.SuperAppEcosystemView })));
const PrivacyStoryCenter = lazy(() => import('./components/account/PrivacyStoryCenter').then((m) => ({ default: m.PrivacyStoryCenter })));
const GeminiAssistantModal = lazy(() => import('./components/ai/GeminiAssistantModal').then((m) => ({ default: m.GeminiAssistantModal })));
const PaymentGiveawayModal = lazy(() => import('./components/giveaway/PaymentGiveawayModal').then((m) => ({ default: m.PaymentGiveawayModal })));

// Resilient lazy loader: retries on transient module fetch errors (e.g. during server restart)
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 2,
  delayMs = 350
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        const msg = String((err as any)?.message || err || '');
        const isTransient =
          msg.includes('Failed to fetch dynamically imported module') ||
          msg.includes('Importing a module script failed') ||
          msg.includes('ChunkLoadError');
        if (!isTransient || attempt === retries) {
          throw err;
        }
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
    throw lastError;
  });
}

// Lazy-loaded partner & admin dashboards
const RestaurantDashboard = lazyWithRetry(() => import('./views/dashboards/RestaurantDashboard').then((m) => ({ default: m.RestaurantDashboard })));
const SellerDashboard = lazyWithRetry(() => import('./views/dashboards/SellerDashboard').then((m) => ({ default: m.SellerDashboard })));
const RiderDashboard = lazyWithRetry(() => import('./views/dashboards/RiderDashboard').then((m) => ({ default: m.RiderDashboard })));
const HotelDashboard = lazyWithRetry(() => import('./views/dashboards/HotelDashboard').then((m) => ({ default: m.HotelDashboard })));
const ServiceDashboard = lazyWithRetry(() => import('./views/dashboards/ServiceDashboard').then((m) => ({ default: m.ServiceDashboard })));
const EmployerDashboard = lazyWithRetry(() => import('./views/dashboards/EmployerDashboard').then((m) => ({ default: m.EmployerDashboard })));
const PrintingDashboard = lazyWithRetry(() => import('./views/dashboards/PrintingDashboard').then((m) => ({ default: m.PrintingDashboard })));
const BusinessSetupView = lazyWithRetry(() => import('./views/dashboards/BusinessSetupView').then((m) => ({ default: m.BusinessSetupView })));
const AdminDashboard = lazyWithRetry(() => import('./views/dashboards/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));

function normalizePartnerRole(role?: string | null): string {
  switch (role) {
    case 'restaurant_owner':
      return 'restaurant';
    case 'hotel_manager':
      return 'hotel';
    case 'service_provider':
      return 'service';
    case 'printer':
      return 'printing';
    default:
      return role || 'customer';
  }
}

const MapsWrapper: React.FC<{ apiKey: string; children: React.ReactNode }> = ({ apiKey, children }) => {
  if (!apiKey) return <>{children}</>;
  return <APIProvider apiKey={apiKey}>{children}</APIProvider>;
};

export default function App() {
  const {
    activeTab,
    setActiveTab,
    selectedRestaurantId,
    setUser,
    isLocationModalOpen,
    setLocationModalOpen,
    currentLocation,
    user,
    language,
    setLanguage,
    isNotificationsModalOpen,
    setNotificationsModalOpen,
    isChatModalOpen,
    setChatModalOpen,
    activeChatConversationId,
    isAiModalOpen,
    setAiModalOpen,
    isGiveawayModalOpen,
    setGiveawayModalOpen,
    isAdminVerified,
    setAdminVerification,
    syncCatalogFromFirestore,
    addShop,
    updateShop,
    addRestaurant,
    updateRestaurant,
    updateHotel,
  } = useAppStore();

  const { direction } = useTranslation(language);
  const [callbackParams, setCallbackParams] = React.useState(() => readCheckoutCallbackParams());
  const [mapsApiKey, setMapsApiKey] = React.useState<string>(() => getGoogleMapsApiKey());
  const [quotaExceeded, setQuotaExceeded] = React.useState<boolean>(false);
  const lastCatalogSyncUidRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const handleQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    if (!mapsApiKey) {
      fetchGoogleMapsApiKey().then((key) => {
        if (key) setMapsApiKey(key);
      });
    }
  }, [mapsApiKey]);

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    if (language === 'am') {
      document.body.classList.add('font-amharic');
      document.documentElement.classList.add('font-amharic');
    } else {
      document.body.classList.remove('font-amharic');
      document.documentElement.classList.remove('font-amharic');
    }
  }, [direction, language]);

  useEffect(() => {
    let active = true;
    let authSequence = 0;
    let unsubUserDoc: (() => void) | null = null;
    let unsubDriverDoc: (() => void) | null = null;
    let unsubBusinessDoc: (() => void) | null = null;

    const clearLiveSubs = () => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }
      if (unsubDriverDoc) {
        unsubDriverDoc();
        unsubDriverDoc = null;
      }
      if (unsubBusinessDoc) {
        unsubBusinessDoc();
        unsubBusinessDoc = null;
      }
    };

    // Complete any pending Google redirect sign-in on standalone mobile browsers
    void getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user && active) {
          await upsertFirebaseUserProfile(result.user).catch(() => {});
        }
      })
      .catch(() => {
        // Ignore redirect resolution errors inside embedded iframes
      });

    const hydrateSession = async (fbUser: FirebaseUser | null) => {
      const currentSeq = ++authSequence;
      clearLiveSubs();
      setAdminVerification(false, 'VIEWER', null);

      if (!fbUser?.uid) {
        if (active && currentSeq === authSequence) {
          setUser(null);
          setAdminVerification(false, 'VIEWER', null);
        }
        return;
      }

      const [profile, business, driverProfile] = await Promise.all([
        fetchFirebaseUserProfile(fbUser.uid),
        fetchOwnBusinessProfile(fbUser.uid),
        fetchDriverProfile(fbUser.uid),
      ]);

      if (!active || currentSeq !== authSequence) return;

      const resolvedUser: UserProfile =
        profile ||
        (await upsertFirebaseUserProfile(fbUser).catch((): UserProfile => ({
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          role: 'customer',
          createdAt: Date.now(),
        })));

      if (!active || currentSeq !== authSequence) return;

      const inferredRoleFromBusiness = business
        ? inferBusinessRoleFromCategory(business.category, business.businessType)
        : undefined;
      const effectiveRole =
        resolvedUser.activeRole && resolvedUser.activeRole !== 'customer'
          ? resolvedUser.activeRole
          : resolvedUser.role && resolvedUser.role !== 'customer'
            ? resolvedUser.role
            : inferredRoleFromBusiness || resolvedUser.role || 'customer';
      const normalizedEffRole = normalizeProfileRole(effectiveRole);
      const bizId = business ? business.businessId || business.id : undefined;

      const roleSpecificIdPatch =
        bizId && normalizedEffRole === 'restaurant'
          ? { restaurantId: resolvedUser.restaurantId || bizId }
          : bizId && normalizedEffRole === 'seller'
            ? { shopId: resolvedUser.shopId || bizId }
            : bizId && normalizedEffRole === 'hotel'
              ? { hotelId: resolvedUser.hotelId || bizId }
              : {};

      const mergedRoles = Array.from(
        new Set([
          'customer',
          ...(resolvedUser.roles || []),
          ...(resolvedUser.role ? [resolvedUser.role] : []),
          ...(inferredRoleFromBusiness ? [inferredRoleFromBusiness] : []),
          ...(driverProfile ? ['rider'] : []),
        ])
      );

      const mappedBizStatus = business
        ? business.verificationStatus === 'verified'
          ? 'APPROVED'
          : business.verificationStatus === 'rejected'
            ? 'REJECTED'
            : business.verificationStatus === 'suspended'
              ? 'SUSPENDED'
              : business.verificationStatus === 'pending'
                ? 'PENDING_VERIFICATION'
                : 'UNDER_REVIEW'
        : undefined;
      const initialCanonicalStatus = resolvedUser.verificationStatus || resolvedUser.status || mappedBizStatus;
      const initialIsVerified = isRecordVerified(initialCanonicalStatus, resolvedUser.isVerified);

      setUser({
        ...resolvedUser,
        role: effectiveRole,
        activeRole: resolvedUser.activeRole || effectiveRole,
        roles: mergedRoles,
        isVerified: initialIsVerified,
        verificationStatus: resolvedUser.verificationStatus || mappedBizStatus,
        ...roleSpecificIdPatch,
        ...(driverProfile
          ? {
              driverVerified: Boolean(driverProfile.isVerified && driverProfile.verificationStatus === 'APPROVED'),
              driverVerificationStatus: driverProfile.verificationStatus,
            }
          : {}),
        ...(business
          ? {
              businessId: bizId,
              businessName: business.businessName,
              businessType: business.businessType || business.category,
              status: resolvedUser.status || mappedBizStatus,
            }
          : {}),
      });

      // Live Firestore listeners so admin approval/rejection updates verified badges immediately
      // without triggering unnecessary re-renders when fields are unchanged.
      unsubUserDoc = onSnapshot(
        doc(db, 'users', fbUser.uid),
        (snap) => {
          if (!active || currentSeq !== authSequence || !snap.exists()) return;
          const d = snap.data() as Record<string, any>;
          const prev = useAppStore.getState().user;
          if (!prev || prev.uid !== fbUser.uid) return;
          const nextStatus = d.status !== undefined ? String(d.status) : prev.status;
          const nextVerificationStatus = d.verificationStatus ? String(d.verificationStatus) : prev.verificationStatus;
          const nextIsVerified = isRecordVerified(nextVerificationStatus || nextStatus, d.isVerified);
          const nextApprovedAt = typeof d.approvedAt === 'number' ? d.approvedAt : prev.approvedAt;
          const nextReviewedAt = typeof d.reviewedAt === 'number' ? d.reviewedAt : prev.reviewedAt;
          const nextReviewedBy = d.reviewedBy ? String(d.reviewedBy) : prev.reviewedBy;
          const nextReviewedByName = d.reviewedByName ? String(d.reviewedByName) : prev.reviewedByName;
          const nextRejectionReason = d.rejectionReason !== undefined ? String(d.rejectionReason || '') : prev.rejectionReason;
          const nextDriverVerified = d.driverVerified !== undefined ? d.driverVerified === true : prev.driverVerified;
          const nextDriverVerificationStatus = d.driverVerificationStatus
            ? String(d.driverVerificationStatus)
            : prev.driverVerificationStatus;
          const nextRoles = Array.isArray(d.roles)
            ? Array.from(new Set([...(prev.roles || []), ...d.roles.map((r: unknown) => String(r))]))
            : prev.roles;
          const rolesChanged =
            (nextRoles?.length || 0) !== (prev.roles?.length || 0) ||
            (nextRoles || []).some((r, idx) => r !== (prev.roles || [])[idx]);

          if (
            nextStatus === prev.status &&
            nextIsVerified === Boolean(prev.isVerified) &&
            nextVerificationStatus === prev.verificationStatus &&
            nextApprovedAt === prev.approvedAt &&
            nextReviewedAt === prev.reviewedAt &&
            nextReviewedBy === prev.reviewedBy &&
            nextReviewedByName === prev.reviewedByName &&
            nextRejectionReason === prev.rejectionReason &&
            nextDriverVerified === prev.driverVerified &&
            nextDriverVerificationStatus === prev.driverVerificationStatus &&
            !rolesChanged
          ) {
            return;
          }

          setUser({
            ...prev,
            status: nextStatus,
            isVerified: nextIsVerified,
            verificationStatus: nextVerificationStatus,
            approvedAt: nextApprovedAt,
            reviewedAt: nextReviewedAt,
            reviewedBy: nextReviewedBy,
            reviewedByName: nextReviewedByName,
            rejectionReason: nextRejectionReason,
            driverVerified: nextDriverVerified,
            driverVerificationStatus: nextDriverVerificationStatus,
            roles: nextRoles,
          });
        },
        (err) => {
          console.warn(`Live verification listener error for users/${fbUser.uid}:`, err);
        }
      );

      unsubDriverDoc = onSnapshot(
        doc(db, 'driverProfiles', fbUser.uid),
        (snap) => {
          if (!active || currentSeq !== authSequence || !snap.exists()) return;
          const d = snap.data() as Record<string, any>;
          const prev = useAppStore.getState().user;
          if (!prev || prev.uid !== fbUser.uid) return;
          const nextDriverStatus = d.verificationStatus ? String(d.verificationStatus) : undefined;
          const nextDriverVerified = Boolean(d.isVerified === true && nextDriverStatus === 'APPROVED');
          const nextRoles = Array.from(new Set([...(prev.roles || []), 'rider']));
          const rolesChanged = (nextRoles.length || 0) !== (prev.roles?.length || 0);
          if (
            nextDriverStatus === prev.driverVerificationStatus &&
            nextDriverVerified === Boolean(prev.driverVerified) &&
            !rolesChanged
          ) {
            return;
          }
          setUser({
            ...prev,
            roles: nextRoles,
            driverVerified: nextDriverVerified,
            driverVerificationStatus: nextDriverStatus,
          });
        },
        (err) => {
          console.warn(`Live verification listener error for driverProfiles/${fbUser.uid}:`, err);
        }
      );

      if (profile?.preferredLanguage) {
        setLanguage(profile.preferredLanguage);
      }

      if (business && bizId) {
        const isRestaurantBiz =
          business.businessType?.toUpperCase() === 'RESTAURANT' ||
          inferredRoleFromBusiness === 'restaurant' ||
          bizId.startsWith('rest_') ||
          bizId.startsWith('rest-');
        const isHotelBiz =
          business.businessType?.toUpperCase() === 'HOTEL' ||
          inferredRoleFromBusiness === 'hotel' ||
          bizId.startsWith('hotel_') ||
          bizId.startsWith('hotel-');
        const mappedStatus = mappedBizStatus || 'UNDER_REVIEW';
        const isBizVerified = isRecordVerified(mappedStatus, business.isVerified);

        if (isRestaurantBiz) {
          const existingRest = useAppStore.getState().restaurants.find((r) => r.id === bizId);
          if (!existingRest) {
            addRestaurant(
              {
                id: bizId,
                ownerId: fbUser.uid,
                ownerName: resolvedUser.displayName || business.businessName,
                name: business.businessName,
                logoUrl: business.logoUrl || '',
                coverUrl: business.coverUrl || '',
                galleryImages: business.galleryImages || [],
                email: business.email || resolvedUser.email || '',
                phone: business.phone || profile?.phone || fbUser.phoneNumber || '',
                whatsapp: business.whatsapp || business.phone || '',
                website: business.website || '',
                socialLinks: business.socialLinks || {},
                openingHours: business.openingHours || '',
                description: business.description || '',
                cuisine: business.category ? [business.category] : ['Restaurant'],
                country: business.country || '',
                countryCode: business.countryCode || 'ZA',
                region: business.region || business.location || '',
                city: business.location || '',
                location: {
                  country: business.country || '',
                  countryCode: business.countryCode || 'ZA',
                  region: business.region || business.location || '',
                  city: business.location || '',
                  address: business.address || business.location || '',
                },
                status: mappedStatus,
                isVerified: isBizVerified,
                rating: 5.0,
                reviewCount: 0,
                isOpen: isBizVerified,
                isPublished: Boolean(business.publishingEnabled || isBizVerified),
                deliveryFee: 0,
                minOrder: 0,
                deliveryRadius: 15,
                deliveryTimeMin: 20,
                deliveryTimeMax: 45,
                hasDelivery: true,
                hasTakeaway: true,
                hasEatIn: false,
                createdAt: business.createdAt || Date.now(),
              } as any,
              { skipRemoteWrite: true }
            );
          } else if (
            (existingRest.status !== mappedStatus ||
              Boolean((existingRest as any).isVerified) !== isBizVerified) &&
            (Number((business as any).reviewedAt) || Number((business as any).updatedAt) || 0) >=
              (Number((existingRest as any).reviewedAt) || Number((existingRest as any).updatedAt) || 0)
          ) {
            updateRestaurant(
              bizId,
              {
                status: mappedStatus,
                isVerified: isBizVerified,
                isPublished: Boolean(business.publishingEnabled || isBizVerified),
                ...((business as any).reviewedAt ? { reviewedAt: (business as any).reviewedAt } : {}),
              } as any,
              { skipRemoteWrite: true }
            );
          }
        } else if (
          business.businessType?.toUpperCase() === 'SELLER' ||
          inferredRoleFromBusiness === 'seller'
        ) {
          const existingShop = useAppStore.getState().shops.find((s) => s.id === bizId);
          if (!existingShop) {
            addShop(
              {
                id: bizId,
                ownerId: fbUser.uid,
                ownerName: resolvedUser.displayName || business.businessName,
                name: business.businessName,
                logoUrl: business.logoUrl || '',
                coverUrl: business.coverUrl || '',
                galleryImages: business.galleryImages || [],
                email: business.email || resolvedUser.email || '',
                phone: business.phone || profile?.phone || fbUser.phoneNumber || '',
                whatsapp: business.whatsapp || business.phone || '',
                website: business.website || '',
                socialLinks: business.socialLinks || {},
                openingHours: business.openingHours || '',
                country: business.country || '',
                countryCode: business.countryCode || 'ZA',
                region: business.region || business.location || '',
                city: business.location || '',
                address: business.address || business.location || '',
                description: business.description || '',
                category: business.category || 'Other',
                status: mappedStatus,
                isVerified: isBizVerified,
                rating: 5.0,
                reviewCount: 0,
                isOpen: isBizVerified,
                isPublished: Boolean(business.publishingEnabled || isBizVerified),
                hasDelivery: true,
                hasPickup: true,
                deliveryFee: 0,
                deliveryRadius: 15,
                minOrder: 0,
                createdAt: business.createdAt || Date.now(),
              } as any,
              { skipRemoteWrite: true }
            );
          } else if (
            (existingShop.status !== mappedStatus ||
              Boolean((existingShop as any).isVerified) !== isBizVerified) &&
            (Number((business as any).reviewedAt) || Number((business as any).updatedAt) || 0) >=
              (Number((existingShop as any).reviewedAt) || Number((existingShop as any).updatedAt) || 0)
          ) {
            updateShop(
              bizId,
              {
                status: mappedStatus,
                isVerified: isBizVerified,
                isPublished: Boolean(business.publishingEnabled || isBizVerified),
                ...((business as any).reviewedAt ? { reviewedAt: (business as any).reviewedAt } : {}),
              } as any,
              { skipRemoteWrite: true }
            );
          }
        }

        // Subscribe live to the owner's business doc so admin approval/rejection updates
        // dashboards & ProfileSwitcher immediately without requiring manual refresh.
        const bizCollection = isRestaurantBiz ? 'restaurants' : isHotelBiz ? 'hotels' : 'shops';
        unsubBusinessDoc = onSnapshot(
          doc(db, bizCollection, bizId),
          (snap) => {
            if (!active || currentSeq !== authSequence || !snap.exists()) return;
            const d = snap.data() as Record<string, any>;
            const nextStatus = String(d.verificationStatus || d.status || mappedStatus);
            const nextVerified = isRecordVerified(nextStatus, d.isVerified);
            const patch: Record<string, any> = {
              status: nextStatus,
              isVerified: nextVerified,
              isPublished: d.isPublished !== undefined ? Boolean(d.isPublished) : nextVerified,
              ...(d.rejectionReason !== undefined ? { rejectionReason: String(d.rejectionReason || '') } : {}),
              ...(typeof d.approvedAt === 'number' ? { approvedAt: d.approvedAt } : {}),
              ...(typeof d.reviewedAt === 'number' ? { reviewedAt: d.reviewedAt } : {}),
            };
            if (isRestaurantBiz) {
              const cur = useAppStore.getState().restaurants.find((r) => r.id === bizId);
              if (cur && (cur.status !== nextStatus || Boolean((cur as any).isVerified) !== nextVerified)) {
                updateRestaurant(bizId, patch as any, { skipRemoteWrite: true });
              }
            } else if (isHotelBiz) {
              const cur = useAppStore.getState().hotels.find((h) => h.id === bizId);
              if (cur && (cur.status !== nextStatus || Boolean((cur as any).isVerified) !== nextVerified)) {
                updateHotel(bizId, patch as any, { skipRemoteWrite: true });
              }
            } else {
              const cur = useAppStore.getState().shops.find((s) => s.id === bizId);
              if (cur && (cur.status !== nextStatus || Boolean((cur as any).isVerified) !== nextVerified)) {
                updateShop(bizId, patch as any, { skipRemoteWrite: true });
              }
            }
          },
          (err) => {
            console.warn(`Live verification listener error for ${bizCollection}/${bizId}:`, err);
          }
        );
      }

      // Run server-side admin verification asynchronously so login stays fast for all users
      // while keeping admin routes strictly locked until verified === true.
      void verifyServerAdminAccess(fbUser)
        .then((adminCheck) => {
          if (!active || currentSeq !== authSequence) return;
          setAdminVerification(
            Boolean(adminCheck.authorized),
            adminCheck.role || 'VIEWER',
            adminCheck.permissions || null
          );
        })
        .catch(() => {
          if (!active || currentSeq !== authSequence) return;
          setAdminVerification(false, 'VIEWER', null);
        });
    };

    // Single authentication source of truth: Firebase Authentication
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      void hydrateSession(fbUser);
      const nextUidKey = fbUser?.uid || '__anon__';
      if (lastCatalogSyncUidRef.current !== nextUidKey) {
        lastCatalogSyncUidRef.current = nextUidKey;
        void syncCatalogFromFirestore();
      }
    });

    return () => {
      active = false;
      authSequence += 1;
      clearLiveSubs();
      unsubscribe();
    };
  }, [setUser, setAdminVerification, setLanguage, syncCatalogFromFirestore, addShop, addRestaurant]);

  // Sync active tab with URL query (?tab=...) so refresh and Back/Forward work reliably
  const tabHydratedRef = React.useRef(false);
  useEffect(() => {
    if (!tabHydratedRef.current) {
      tabHydratedRef.current = true;
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab');
      if (urlTab && urlTab !== activeTab) {
        setActiveTab(urlTab);
      }
      return;
    }
    try {
      const url = new URL(window.location.href);
      if (activeTab === 'home') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', activeTab);
      }
      if (url.toString() !== window.location.href) {
        window.history.pushState({ tab: activeTab }, '', url.toString());
      }
    } catch {
      // Ignore history API restrictions in embedded frames
    }
  }, [activeTab, setActiveTab]);

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get('tab') || 'home';
      setActiveTab(urlTab);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setActiveTab]);

  useEffect(() => {
    if (!currentLocation) {
      setLocationModalOpen(true);
    }
  }, [currentLocation, setLocationModalOpen]);

  const quotaBanner = quotaExceeded ? (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-between gap-2">
      <span className="flex-1">
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-semibold text-amber-950 hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
      <button onClick={() => setQuotaExceeded(false)} className="text-amber-800 hover:text-amber-950 font-bold p-1 cursor-pointer">
        ✕
      </button>
    </div>
  ) : null;

  const isAdminUser = Boolean(user && isAdminVerified);
  if (isAdminUser && activeTab === 'admin') {
    return (
      <MapsWrapper apiKey={mapsApiKey}>
        <div className="min-h-dvh flex flex-col bg-slate-50 font-sans text-slate-900 selection:bg-emerald-500/20">
          {quotaBanner}
          <div className="bg-[#0F172A] text-white px-4 py-2.5 flex items-center justify-between text-xs font-bold border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>EABAY Super-Admin Operations Console</span>
            </div>
            <button
              onClick={() => setActiveTab('home')}
              className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-emerald-300 font-bold transition-colors cursor-pointer"
            >
              ← View Customer Marketplace
            </button>
          </div>
          <ErrorBoundary fallbackTitle="Unable to load Admin Console" onReset={() => setActiveTab('home')}>
            <Suspense fallback={<BrandLoadingScreen message="Loading Admin Console..." compact />}>
              <AdminDashboard />
            </Suspense>
          </ErrorBoundary>
          <AuthModal />
          <AppFeedbackHost />
        </div>
      </MapsWrapper>
    );
  }

  const normalizedRole = normalizePartnerRole(user?.activeRole || user?.role);
  const directDashboardRoleMap: Record<string, typeof normalizedRole> = {
    restaurant_dashboard: 'restaurant',
    seller_dashboard: 'seller',
    rider_dashboard: 'rider',
    hotel_dashboard: 'hotel',
    service_dashboard: 'service',
    employer_dashboard: 'employer',
    printing_dashboard: 'printing',
  };
  const explicitDashboardRole = directDashboardRoleMap[activeTab];
  const portalRole = explicitDashboardRole || normalizedRole;
  const isBusinessUser = Boolean(
    user &&
      ((normalizedRole !== 'customer' && normalizedRole !== 'admin') ||
        (user.roles || []).some((r) => !['customer', 'admin'].includes(normalizePartnerRole(r))))
  );
  const showBusinessDashboard = Boolean(
    user &&
      ((activeTab === 'business_dashboard' && portalRole !== 'customer' && portalRole !== 'admin') ||
        explicitDashboardRole)
  );

  if (showBusinessDashboard) {
    return (
      <MapsWrapper apiKey={mapsApiKey}>
        <div className="min-h-dvh flex flex-col bg-slate-50 font-sans text-slate-900 selection:bg-emerald-500/20">
          {quotaBanner}
          <div className="bg-[#0F172A] text-white px-4 py-2 flex items-center justify-between gap-3 text-xs font-bold border-b border-slate-800 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Active Profile: {portalRole.toUpperCase()}</span>
            </div>
            <div className="flex items-center gap-2">
              <ProfileSwitcher variant="compact" />
              <button
                onClick={() => setActiveTab('home')}
                className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-emerald-300 font-bold transition-colors cursor-pointer"
              >
                ← Marketplace
              </button>
            </div>
          </div>
          <ErrorBoundary fallbackTitle="Unable to load Business Portal" onReset={() => setActiveTab('home')}>
            <Suspense fallback={<BrandLoadingScreen message="Loading Business Portal..." compact />}>
              {portalRole === 'restaurant' && <RestaurantDashboard />}
              {portalRole === 'seller' && <SellerDashboard />}
              {portalRole === 'rider' && <RiderDashboard />}
              {portalRole === 'hotel' && <HotelDashboard />}
              {portalRole === 'service' && <ServiceDashboard />}
              {portalRole === 'employer' && <EmployerDashboard />}
              {portalRole === 'printing' && <PrintingDashboard />}
            </Suspense>
          </ErrorBoundary>
          <AuthModal />
          <AppFeedbackHost />
          {isNotificationsModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
              <div className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl">
                <Suspense fallback={<BrandLoadingScreen message="Loading notifications..." compact />}>
                  <NotificationCenter isModal onClose={() => setNotificationsModalOpen(false)} />
                </Suspense>
              </div>
            </div>
          )}
        </div>
      </MapsWrapper>
    );
  }

  return (
    <MapsWrapper apiKey={mapsApiKey}>
      <div className="min-h-dvh bg-slate-50 font-sans selection:bg-emerald-500/20 text-slate-900 w-full max-w-full overflow-x-clip">
        {quotaBanner}
        {isBusinessUser && (
          <div className="bg-emerald-800 text-white px-4 py-1.5 flex items-center justify-between gap-2 text-xs font-bold flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping"></span>
              <span>Active Profile: {normalizedRole.toUpperCase()}</span>
            </div>
            <div className="flex items-center gap-2">
              <ProfileSwitcher variant="compact" />
              <button
                onClick={() => {
                  const tab = getDashboardTabForRole(
                    normalizedRole === 'customer'
                      ? (user?.roles || []).find((r) => !['customer', 'admin'].includes(normalizePartnerRole(r))) || 'customer'
                      : normalizedRole
                  );
                  setActiveTab(tab === 'home' ? 'account' : tab);
                }}
                className="px-2.5 py-0.5 bg-white text-emerald-900 hover:bg-emerald-100 rounded-md font-black transition-all cursor-pointer text-[11px]"
              >
                Open Dashboard →
              </button>
            </div>
          </div>
        )}
        {isAdminUser && (
          <div className="bg-slate-900 text-white px-4 py-1.5 flex items-center justify-between text-xs font-bold">
            <span>Platform Administrator Access Enabled</span>
            <button
              onClick={() => setActiveTab('admin')}
              className="px-2.5 py-0.5 bg-amber-400 text-slate-950 hover:bg-amber-300 rounded-md font-black transition-all cursor-pointer text-[11px]"
            >
              Open Admin Console →
            </button>
          </div>
        )}
        <Header />

        <main className="min-h-[calc(100dvh-130px)] pb-24 lg:pb-0 w-full max-w-full overflow-x-clip">
          <ErrorBoundary
            key={activeTab}
            fallbackTitle="Unable to load this section"
            onReset={() => setActiveTab('home')}
          >
            <Suspense fallback={<BrandLoadingScreen message="Loading view..." compact />}>
              {callbackParams ? (
                <CheckoutCallbackView params={callbackParams} onDismiss={() => setCallbackParams(null)} />
              ) : (
                <>
                  {activeTab === 'home' && <HomeView />}
                  {activeTab === 'search' && <SearchView />}

                  {/* Food Flow */}
                  {activeTab === 'food' && !selectedRestaurantId && <FoodView />}
                  {activeTab === 'food' && selectedRestaurantId && <RestaurantDetailsView />}

                  {activeTab === 'groceries' && <GroceriesView />}
                  {activeTab === 'shop' && <ShopView />}
                  {activeTab === 'jobs' && <JobsView />}
                  {activeTab === 'hotels' && <HotelsView />}
                  {activeTab === 'courier' && <CourierView />}
                  {activeTab === 'package' && <CourierView />}
                  {activeTab === 'services' && <ServicesView />}
                  {activeTab === 'e_digital' && <EDigitalHubView />}
                  {activeTab === 'eabay_lucky' && <EabayLuckyView />}
                  {activeTab === 'eabay_school' && <EabaySchoolView />}
                  {activeTab === 'eabay_news' && <EabayNewsView />}
                  {activeTab === 'nearby_services' && <NearbyServicesView />}
                  {activeTab === 'printing' && <PrintingView />}

                  {/* Checkout Flow */}
                  {activeTab === 'cart' && <CartView />}
                  {activeTab === 'checkout' && <CheckoutView />}
                  {activeTab === 'order_flow' && <OrderFlowView />}

                  {activeTab === 'orders' && <OrdersView />}

                  {activeTab === 'account' && <AccountView />}
                  {activeTab === 'notifications' && (
                    <div className="max-w-3xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      <NotificationCenter />
                    </div>
                  )}

                  {(activeTab === 'support' || activeTab === 'help') && (
                    <div className="max-w-4xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      <SupportCenter initialTab={activeTab === 'support' ? 'contact' : 'help'} />
                    </div>
                  )}

                  {activeTab === 'wallet' && <WalletView />}
                  {activeTab === 'promotions' && <PromotionsView />}
                  {(activeTab === 'group_order' || activeTab === 'fleet') && <GroupOrderView />}
                  {(activeTab === 'pass' || activeTab === 'subscriptions') && <SubscriptionsPassView />}
                  {(activeTab === 'compliance' || activeTab === 'disputes' || activeTab === 'customs') && (
                    <ComplianceAndDisputesView />
                  )}
                  {(activeTab === 'social_commerce' ||
                    activeTab === 'gift_cards' ||
                    activeTab === 'auto_subs' ||
                    activeTab === 'eco' ||
                    activeTab === 'group_deals' ||
                    activeTab === 'live_stream') && <SocialCommerceHubView />}
                  {(activeTab === 'enterprise_wallet' ||
                    activeTab === 'lending' ||
                    activeTab === 'crypto_pay' ||
                    activeTab === 'payroll' ||
                    activeTab === 'wealth_vaults') && <FintechEnterpriseView />}
                  {(activeTab === 'ecosystem' ||
                    activeTab === 'b2b_wholesale' ||
                    activeTab === 'smart_lockers' ||
                    activeTab === 'surge_dispatch' ||
                    activeTab === 'gamified_loyalty' ||
                    activeTab === 'voice_commerce') && <SuperAppEcosystemView />}
                  {(activeTab === 'privacy' || activeTab === 'privacy_policy') && (
                    <div className="max-w-4xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      <PrivacyStoryCenter />
                    </div>
                  )}
                  {activeTab === 'eula' && (
                    <div className="max-w-4xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      <EulaView onBack={() => setActiveTab('home')} />
                    </div>
                  )}
                  {(activeTab === 'about' || activeTab === 'founder') && (
                    <div className="max-w-4xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      <AboutEabayProject />
                    </div>
                  )}
                  {activeTab === 'workspace' && (
                    <div className="max-w-5xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      <WorkspaceHub onBack={() => setActiveTab('home')} />
                    </div>
                  )}
                  {activeTab === 'business_dashboard' && (
                    <div className="max-w-5xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      {normalizedRole === 'restaurant' && <RestaurantDashboard />}
                      {normalizedRole === 'seller' && <SellerDashboard />}
                      {normalizedRole === 'rider' && <RiderDashboard />}
                      {normalizedRole === 'hotel' && <HotelDashboard />}
                      {normalizedRole === 'service' && <ServiceDashboard />}
                      {normalizedRole === 'employer' && <EmployerDashboard />}
                      {normalizedRole === 'printing' && <PrintingDashboard />}
                      {(!user || normalizedRole === 'customer') && <BusinessSetupView />}
                    </div>
                  )}
                  {activeTab === 'business_setup' && <BusinessSetupView />}
                  {activeTab === 'admin' && (
                    <div className="max-w-6xl mx-auto p-4 sm:p-6 pt-6 sm:pt-8">
                      {isAdminUser ? (
                        <AdminDashboard />
                      ) : (
                        <div className="bg-white rounded-3xl p-8 border border-rose-200 shadow-sm text-center max-w-lg mx-auto space-y-4">
                          <h2 className="text-xl font-black text-slate-900">Administrator Access Denied</h2>
                          <p className="text-sm text-slate-600">
                            This console requires a server-verified EABAY administrator session. Unverified or standard accounts cannot access platform operations.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveTab('home')}
                            className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black cursor-pointer"
                          >
                            Return to Marketplace
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </Suspense>
          </ErrorBoundary>
        </main>

        <BottomNav />
        {isLocationModalOpen && <LocationPickerModal />}
        <AuthModal />

        {isChatModalOpen && (
          <Suspense fallback={null}>
            <ChatModal
              isOpen={isChatModalOpen}
              onClose={() => setChatModalOpen(false)}
              initialConversationId={activeChatConversationId}
            />
          </Suspense>
        )}

        {isNotificationsModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
            <div className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl">
              <Suspense fallback={<BrandLoadingScreen message="Loading notifications..." compact />}>
                <NotificationCenter isModal onClose={() => setNotificationsModalOpen(false)} />
              </Suspense>
            </div>
          </div>
        )}

        {isAiModalOpen && (
          <Suspense fallback={null}>
            <GeminiAssistantModal isOpen={isAiModalOpen} onClose={() => setAiModalOpen(false)} />
          </Suspense>
        )}

        {isGiveawayModalOpen && (
          <Suspense fallback={null}>
            <PaymentGiveawayModal isOpen={isGiveawayModalOpen} onClose={() => setGiveawayModalOpen(false)} />
          </Suspense>
        )}

        <PWAInstallModal />
        <AppFeedbackHost />
      </div>
    </MapsWrapper>
  );
}
