import React, { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { LocationPickerModal } from './components/LocationPickerModal';
import { AuthModal } from './components/AuthModal';

// Customer Views
import { HomeView } from './views/HomeView';
import { SearchView } from './views/SearchView';
import { FoodView } from './views/FoodView';
import { RestaurantDetailsView } from './views/RestaurantDetailsView';
import { CartView } from './views/CartView';
import { CheckoutView } from './views/CheckoutView';
import { OrderFlowView } from './views/OrderFlowView';
import { OrdersView } from './views/OrdersView';
import { ShopView } from './views/ShopView';
import { CourierView } from './views/CourierView';
import { JobsView } from './views/JobsView';
import { HotelsView } from './views/HotelsView';
import { ServicesView } from './views/ServicesView';
import { GroceriesView } from './views/GroceriesView';
import { PrintingView } from './views/PrintingView';
import { DigitalCardsView } from './views/DigitalCardsView';
import { AccountView } from './views/AccountView';
import { AboutEabayProject } from './components/about/AboutEabayProject';
import { EulaView } from './components/legal/EulaView';
import { WorkspaceHub } from './components/workspace/WorkspaceHub';
import { NotificationCenter } from './components/notifications/NotificationCenter';
import { SupportCenter } from './components/support/SupportCenter';
import { WalletView } from './views/WalletView';
import { ChatModal } from './components/chat/ChatModal';
import { PromotionsView } from './views/PromotionsView';
import { GroupOrderView } from './views/GroupOrderView';
import { SubscriptionsPassView } from './views/SubscriptionsPassView';
import { ComplianceAndDisputesView } from './views/ComplianceAndDisputesView';
import { SocialCommerceHubView } from './views/SocialCommerceHubView';
import { FintechEnterpriseView } from './views/FintechEnterpriseView';
import { SuperAppEcosystemView } from './views/SuperAppEcosystemView';

// Dashboards
import { RestaurantDashboard } from './views/dashboards/RestaurantDashboard';
import { SellerDashboard } from './views/dashboards/SellerDashboard';
import { RiderDashboard } from './views/dashboards/RiderDashboard';
import { HotelDashboard } from './views/dashboards/HotelDashboard';
import { ServiceDashboard } from './views/dashboards/ServiceDashboard';
import { EmployerDashboard } from './views/dashboards/EmployerDashboard';
import { PrintingDashboard } from './views/dashboards/PrintingDashboard';
import { BusinessApprovalView } from './views/dashboards/BusinessApprovalView';
import { BusinessSetupView } from './views/dashboards/BusinessSetupView';
import { AdminDashboard } from './views/dashboards/AdminDashboard';

import { useAppStore } from './store/useAppStore';
import { useTranslation } from './lib/i18n';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { verifyServerAdminAccess } from './lib/authHeaders';
import { syncSupabaseAuthClaim, upsertFirebaseUserProfile } from './lib/authHelpers';

import { PrivacyStoryCenter } from './components/account/PrivacyStoryCenter';
import { APIProvider } from '@vis.gl/react-google-maps';
import { getGoogleMapsApiKey, fetchGoogleMapsApiKey } from './lib/maps/googleMapsConfig';
import { GeminiAssistantModal } from './components/ai/GeminiAssistantModal';
import { PaymentGiveawayModal } from './components/giveaway/PaymentGiveawayModal';
import { PWAInstallModal } from './components/common/PWAInstallModal';
import { AppFeedbackHost } from './components/common/AppFeedbackHost';
import { CheckoutCallbackView, readCheckoutCallbackParams } from './components/payments/CheckoutCallbackView';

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

const PlaceholderView: React.FC<{title: string}> = ({ title }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center animate-in fade-in duration-500">
    <div className="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center mb-6 shadow-inner border border-slate-200">
      <span className="text-3xl font-black text-[#0F172A] font-display">{title.charAt(0)}</span>
    </div>
    <h2 className="text-2xl font-black text-slate-900 mb-2 font-display tracking-tight">{title}</h2>
    <p className="text-sm font-medium text-slate-500 max-w-sm">
      This global EABAY module is connected to the scalable architecture and ready for implementation.
    </p>
  </div>
);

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
    setAdminVerification
  } = useAppStore();

  const { direction, isRtl } = useTranslation(language);
  const [callbackParams, setCallbackParams] = React.useState(() => readCheckoutCallbackParams());

  // Google Maps Platform Integration & Quota Handling
  const [mapsApiKey, setMapsApiKey] = React.useState<string>(() => getGoogleMapsApiKey());
  const [quotaExceeded, setQuotaExceeded] = React.useState<boolean>(false);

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
    let authSequence = 0;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentSeq = ++authSequence;
      // Immediately clear previous admin state before verifying the active session on the server
      setAdminVerification(false, 'VIEWER', null);

      if (firebaseUser) {
        const adminVerificationPromise = verifyServerAdminAccess(firebaseUser);
        void syncSupabaseAuthClaim(firebaseUser);
        try {
          const profile = await upsertFirebaseUserProfile(firebaseUser);
          if (currentSeq !== authSequence) return;
          setUser(profile);
          if (profile.preferredLanguage) {
            setLanguage(profile.preferredLanguage);
          }
        } catch (error) {
          if (currentSeq !== authSequence) return;
          console.error('Could not sync Firestore user profile:', error);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || 'Customer',
            role: 'customer',
            photoURL: firebaseUser.photoURL || undefined,
            createdAt: Date.now(),
          });
        }

        const adminCheck = await adminVerificationPromise;
        if (currentSeq !== authSequence) return;
        setAdminVerification(
          Boolean(adminCheck.authorized),
          adminCheck.role || 'VIEWER',
          adminCheck.permissions || null
        );
      } else {
        setUser(null);
        setAdminVerification(false, 'VIEWER', null);
      }
    });
    
    return () => {
      authSequence += 1;
      unsubscribe();
    };
  }, [setUser, setAdminVerification, setLanguage]);

  useEffect(() => {
    if (!currentLocation) {
      setLocationModalOpen(true);
    }
  }, [currentLocation, setLocationModalOpen]);

  // Determine what layout to show based on server-verified admin status and active tab
  const isAdminUser = Boolean(user && isAdminVerified);
  if (isAdminUser && activeTab === 'admin') {
    return (
      <APIProvider apiKey={mapsApiKey || ''}>
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-500/20">
          {quotaExceeded && (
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
          )}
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
          <AdminDashboard />
          <AuthModal />
          <AppFeedbackHost />
        </div>
      </APIProvider>
    );
  }

  const normalizedRole = normalizePartnerRole(user?.role);
  const isBusinessUser = Boolean(user && normalizedRole !== 'customer' && normalizedRole !== 'admin');
  const showBusinessDashboard = isBusinessUser && activeTab === 'business_dashboard';

  if (showBusinessDashboard) {
    return (
      <APIProvider apiKey={mapsApiKey || ''}>
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-500/20">
          {quotaExceeded && (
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
          )}
          <div className="bg-[#0F172A] text-white px-4 py-2.5 flex items-center justify-between text-xs font-bold border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Business Portal Active: {user.role.toUpperCase()}</span>
            </div>
            <button 
              onClick={() => setActiveTab('home')}
              className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-emerald-300 font-bold transition-colors cursor-pointer"
            >
              ← Switch to Customer Marketplace
            </button>
          </div>
          {normalizedRole === 'restaurant' && <RestaurantDashboard />}
          {normalizedRole === 'seller' && <SellerDashboard />}
          {normalizedRole === 'rider' && <RiderDashboard />}
          {normalizedRole === 'hotel' && <HotelDashboard />}
          {normalizedRole === 'service' && <ServiceDashboard />}
          {normalizedRole === 'employer' && <EmployerDashboard />}
          {normalizedRole === 'printing' && <PrintingDashboard />}
          <AuthModal />
          <AppFeedbackHost />
          {isNotificationsModalOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
              <div className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl">
                <NotificationCenter isModal onClose={() => setNotificationsModalOpen(false)} />
              </div>
            </div>
          )}
        </div>
      </APIProvider>
    );
  }

  return (
    <APIProvider apiKey={mapsApiKey || ''}>
      <div className="min-h-screen bg-slate-50 font-sans selection:bg-emerald-500/20 text-slate-900 w-full max-w-[100vw] overflow-x-hidden">
        {quotaExceeded && (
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
        )}
        {isBusinessUser && (
          <div className="bg-emerald-800 text-white px-4 py-1.5 flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping"></span>
            <span>Partner Account: {normalizedRole.toUpperCase()}</span>
          </div>
          <button
            onClick={() => setActiveTab('business_dashboard')}
            className="px-2.5 py-0.5 bg-white text-emerald-900 hover:bg-emerald-100 rounded-md font-black transition-all cursor-pointer text-[11px]"
          >
            Open Business Portal →
          </button>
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
      
      <main className="min-h-[calc(100vh-130px)] pb-24 lg:pb-0 w-full max-w-full overflow-x-hidden">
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
        {activeTab === 'printing' && <PrintingView />}
        {(activeTab === 'e_digital' || activeTab === 'edigital' || activeTab === 'digital_cards' || activeTab === 'cards') && <DigitalCardsView />}
        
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
        {(activeTab === 'compliance' || activeTab === 'disputes' || activeTab === 'customs') && <ComplianceAndDisputesView />}
        {(activeTab === 'social_commerce' || activeTab === 'gift_cards' || activeTab === 'auto_subs' || activeTab === 'eco' || activeTab === 'group_deals' || activeTab === 'live_stream') && <SocialCommerceHubView />}
        {(activeTab === 'enterprise_wallet' || activeTab === 'lending' || activeTab === 'crypto_pay' || activeTab === 'cards' || activeTab === 'payroll' || activeTab === 'wealth_vaults') && <FintechEnterpriseView />}
        {(activeTab === 'ecosystem' || activeTab === 'b2b_wholesale' || activeTab === 'smart_lockers' || activeTab === 'surge_dispatch' || activeTab === 'gamified_loyalty' || activeTab === 'voice_commerce') && <SuperAppEcosystemView />}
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
      </main>

      <BottomNav />
      {isLocationModalOpen && <LocationPickerModal />}
      <AuthModal />

      {isChatModalOpen && (
        <ChatModal 
          isOpen={isChatModalOpen} 
          onClose={() => setChatModalOpen(false)} 
          initialConversationId={activeChatConversationId}
        />
      )}

      {isNotificationsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl">
            <NotificationCenter isModal onClose={() => setNotificationsModalOpen(false)} />
          </div>
        </div>
      )}

      {/* Gemini AI Smart Assistant Modal */}
      <GeminiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setAiModalOpen(false)}
      />

      {/* Community Payment Giveaway Modal */}
      <PaymentGiveawayModal
        isOpen={isGiveawayModalOpen}
        onClose={() => setGiveawayModalOpen(false)}
      />

      {/* PWA Download / Installation Modal */}
      <PWAInstallModal />
      <AppFeedbackHost />
    </div>
    </APIProvider>
  );
}
