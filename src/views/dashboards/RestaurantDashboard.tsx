import React, { useState } from 'react';
import { Menu, Eye, Store, Power, LogOut, CheckCircle2, ChevronRight, Bell, Smartphone, Monitor, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import { RestaurantDetailsView } from '../RestaurantDetailsView';
import { RestaurantSectionId, RestaurantSidebar } from '../../components/restaurant/RestaurantSidebar';
import { RestaurantOverview } from '../../components/restaurant/RestaurantOverview';
import { RestaurantOrders } from '../../components/restaurant/RestaurantOrders';
import { RestaurantFoodItems } from '../../components/restaurant/RestaurantFoodItems';
import { RestaurantCategories } from '../../components/restaurant/RestaurantCategories';
import { RestaurantInventory } from '../../components/restaurant/RestaurantInventory';
import { RestaurantPaymentVerification } from '../../components/restaurant/RestaurantPaymentVerification';
import { RestaurantReviews } from '../../components/restaurant/RestaurantReviews';
import { RestaurantPromotions } from '../../components/restaurant/RestaurantPromotions';
import { RestaurantProfileManager } from '../../components/restaurant/RestaurantProfileManager';
import { RestaurantOperationsSettings } from '../../components/restaurant/RestaurantOperationsSettings';
import { RestaurantEarningsSettlements } from '../../components/restaurant/RestaurantEarningsSettlements';
import { RestaurantComplianceSupport } from '../../components/restaurant/RestaurantComplianceSupport';
import { PaymentSettings } from '../../components/restaurant/PaymentSettings';
import { TrustBadge } from '../../components/common/TrustBadge';
import { MenuItem, MenuCategory, Promotion, RestaurantReview, Order } from '../../types';

export const RestaurantDashboard: React.FC = () => {
  const {
    user,
    setActiveTab,
    restaurants,
    updateRestaurant,
    orders,
    updateOrderStatus,
    updateOrderPaymentStatus,
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    menuCategories,
    addMenuCategory,
    updateMenuCategory,
    deleteMenuCategory,
    reviews,
    replyToReview,
    promotions,
    addPromotion,
    updatePromotion,
    deletePromotion,
    setSelectedRestaurantId,
    catalogSyncing
  } = useAppStore();

  const [activeSection, setActiveSection] = useState<RestaurantSectionId>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Isolate current restaurant strictly to this authenticated owner (never cross-match a shop ID)
  const safeRestaurants = restaurants || [];
  const currentRestaurant = safeRestaurants.find(
    (r) =>
      (user?.uid && r.ownerId === user.uid) ||
      (user?.restaurantId && r.id === user.restaurantId) ||
      (user?.businessId && !user?.shopId && r.id === user.businessId && !user.businessId.startsWith('shop_')) ||
      (user?.email && r.email && r.email.toLowerCase() === user.email.toLowerCase() && !r.ownerId)
  );
  const approvalStatus = currentRestaurant?.status || user?.status || 'APPLICATION_RECEIVED';
  const isApproved = approvalStatus === 'APPROVED';

  // Isolated data scoped ONLY to this restaurant
  const myOrders = (orders || []).filter(o => o.restaurantId === currentRestaurant?.id);
  const myMenuItems = (menuItems || []).filter(m => m.restaurantId === currentRestaurant?.id);
  const myCategories = (menuCategories || []).filter(c => c.restaurantId === currentRestaurant?.id);
  const myReviews = (reviews || []).filter(r => r.restaurantId === currentRestaurant?.id);
  const myPromotions = (promotions || []).filter(p => p.restaurantId === currentRestaurant?.id);

  // Badge counts
  const pendingOrdersCount = myOrders.filter(o => o.status === 'NEW').length;
  const pendingPaymentsCount = myOrders.filter(o => o.paymentStatus === 'PAYMENT_SUBMITTED').length;

  const handleLogout = async () => {
    await firebaseSignOutCompletely();
    setActiveTab('home');
  };

  const handleToggleStoreOpen = () => {
    if (!currentRestaurant) return;
    if (!isApproved) {
      setActiveSection('verification');
      return;
    }
    updateRestaurant(currentRestaurant.id, {
      isOpen: !currentRestaurant.isOpen
    });
  };

  const [previewStorefrontOpen, setPreviewStorefrontOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');

  const handlePreviewCustomerView = (restaurantId: string) => {
    setSelectedRestaurantId(restaurantId);
    setPreviewStorefrontOpen(true);
  };

  if (!currentRestaurant) {
    if (catalogSyncing) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 max-w-md w-full text-center shadow-sm space-y-3">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="text-base font-black text-slate-900">Loading your restaurant dashboard...</h2>
            <p className="text-xs text-slate-500">Syncing your saved profile and menu from the database.</p>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 max-w-md w-full text-center shadow-lg">
          <Store className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h2 className="text-xl font-black text-slate-900">No Restaurant Found</h2>
          <p className="text-xs text-slate-500 mt-2">
            Please register or finish setting up your restaurant profile.
          </p>
          <button
            onClick={() => setActiveTab('business_setup')}
            className="mt-6 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black cursor-pointer"
          >
            Set Up Restaurant Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Application Bar */}
      <header className="bg-[#0F172A] text-white sticky top-0 z-40 border-b border-slate-800/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                <img
                  src={currentRestaurant.logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=100'}
                  alt={currentRestaurant.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-black text-sm text-white truncate">{currentRestaurant.name}</h1>
                  <TrustBadge
                    status={approvalStatus}
                    isVerified={(currentRestaurant as any).isVerified}
                    type="RESTAURANT"
                    size="xs"
                    showUnverified={true}
                    className="hidden sm:inline-flex"
                  />
                </div>
                <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                  <span>{currentRestaurant.location?.city || 'East Africa'}</span>
                  <span>•</span>
                  <span>{user?.displayName || currentRestaurant.ownerName || 'Kitchen Manager'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Store Status Toggle */}
            <button
              onClick={handleToggleStoreOpen}
              disabled={!isApproved}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                !isApproved
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 cursor-not-allowed'
                  : currentRestaurant.isOpen
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'
              }`}
              title={!isApproved ? 'Store awaits administrator approval before going live' : 'Toggle Kitchen Online/Offline'}
            >
              <span className={`w-2 h-2 rounded-full ${!isApproved ? 'bg-amber-400' : currentRestaurant.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
              <span className="hidden sm:inline">
                {!isApproved ? 'Pending Approval' : currentRestaurant.isOpen ? 'Open & Accepting Orders' : 'Store Paused / Offline'}
              </span>
              <span className="sm:hidden">{!isApproved ? 'Pending' : currentRestaurant.isOpen ? 'Open' : 'Paused'}</span>
            </button>

            {/* Customer Live Preview */}
            <button
              onClick={() => handlePreviewCustomerView(currentRestaurant.id)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors border border-slate-700"
              title="View your storefront exactly as customers see it"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline">Customer Storefront</span>
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
              title="Sign Out of Restaurant Management"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Navigation Sidebar (29 sections) */}
        <RestaurantSidebar
          currentSection={activeSection}
          onSelectSection={(sec) => {
            if (sec === 'logout') {
              handleLogout();
            } else {
              setActiveSection(sec);
            }
          }}
          restaurant={currentRestaurant}
          orders={myOrders}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onLogout={handleLogout}
        />

        {/* Dynamic Workspace Container */}
        <main className="flex-1 min-w-0 p-4 lg:p-8 overflow-y-auto space-y-6">
          {!isApproved && (
            <div className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              approvalStatus === 'REJECTED' || approvalStatus === 'SUSPENDED'
                ? 'bg-red-50 border-red-200 text-red-900'
                : approvalStatus === 'VERIFICATION_REQUIRED'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-blue-50 border-blue-200 text-blue-900'
            }`}>
              <div>
                <p className="text-xs font-black uppercase tracking-wider">
                  Account Status: {String(approvalStatus).replace(/_/g, ' ')}
                </p>
                <p className="text-xs font-medium mt-1 opacity-90">
                  {approvalStatus === 'REJECTED'
                    ? `Your application was rejected. ${(currentRestaurant as any).rejectionReason ? `Reason: ${(currentRestaurant as any).rejectionReason}` : 'Please update your verification documents and resubmit.'}`
                    : approvalStatus === 'SUSPENDED'
                      ? `Your restaurant is currently suspended. ${(currentRestaurant as any).rejectionReason ? `Reason: ${(currentRestaurant as any).rejectionReason}` : 'Please contact EABAY support.'}`
                      : approvalStatus === 'VERIFICATION_REQUIRED'
                        ? `Additional documents requested: ${(currentRestaurant as any).requestedDocumentsNote || (currentRestaurant as any).verificationNotes || 'Please upload clear verification documents.'}`
                        : 'Your restaurant is registered and awaiting administrator approval. You can prepare your profile and menu now; public ordering unlocks once approved.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('verification')}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black whitespace-nowrap cursor-pointer"
              >
                {approvalStatus === 'REJECTED' || approvalStatus === 'VERIFICATION_REQUIRED' ? 'Upload Docs & Resubmit' : 'View Verification Status'}
              </button>
            </div>
          )}
          {activeSection === 'overview' && (
            <RestaurantOverview
              restaurant={currentRestaurant}
              orders={myOrders}
              menuItems={myMenuItems}
              reviews={myReviews}
              onNavigate={setActiveSection}
              onToggleOpen={handleToggleStoreOpen}
              onUpdateOrderStatus={(id, status) => updateOrderStatus(id, status)}
            />
          )}

          {activeSection === 'orders' && (
            <RestaurantOrders
              restaurant={currentRestaurant}
              orders={myOrders}
              onUpdateOrderStatus={(id, status) => updateOrderStatus(id, status)}
              onUpdatePaymentStatus={(id, pStatus) => updateOrderPaymentStatus(id, pStatus)}
            />
          )}

          {(activeSection === 'menu' || activeSection === 'food_items') && (
            <RestaurantFoodItems
              restaurant={currentRestaurant}
              menuItems={myMenuItems}
              categories={myCategories}
              onAddMenuItem={(item) => addMenuItem(item)}
              onUpdateMenuItem={(item) => updateMenuItem(item.id, item)}
              onDeleteMenuItem={(id) => deleteMenuItem(id)}
            />
          )}

          {activeSection === 'categories' && (
            <RestaurantCategories
              restaurant={currentRestaurant}
              categories={myCategories}
              menuItems={myMenuItems}
              onAddCategory={(cat) => addMenuCategory(cat)}
              onUpdateCategory={(cat) => updateMenuCategory(cat.id, cat)}
              onDeleteCategory={(id) => deleteMenuCategory(id)}
            />
          )}

          {activeSection === 'inventory' && (
            <RestaurantInventory
              restaurant={currentRestaurant}
              menuItems={myMenuItems}
              onUpdateMenuItem={(item) => updateMenuItem(item.id, item)}
            />
          )}

          {activeSection === 'customers' && (
            <RestaurantEarningsSettlements
              restaurant={currentRestaurant}
              orders={myOrders}
              mode="customers"
            />
          )}

          {activeSection === 'payments' && (
            <PaymentSettings />
          )}

          {activeSection === 'payment_verification' && (
            <RestaurantPaymentVerification
              orders={myOrders}
              onUpdatePaymentStatus={(id, pStatus) => updateOrderPaymentStatus(id, pStatus)}
              onUpdateOrderStatus={(id, status) => updateOrderStatus(id, status)}
            />
          )}

          {activeSection === 'earnings' && (
            <RestaurantEarningsSettlements
              restaurant={currentRestaurant}
              orders={myOrders}
              mode="earnings"
            />
          )}

          {activeSection === 'settlements' && (
            <RestaurantEarningsSettlements
              restaurant={currentRestaurant}
              orders={myOrders}
              mode="settlements"
            />
          )}

          {activeSection === 'reviews' && (
            <RestaurantReviews
              restaurant={currentRestaurant}
              reviews={myReviews}
              onReplyToReview={(reviewId, reply) => replyToReview(reviewId, reply)}
            />
          )}

          {activeSection === 'promotions' && (
            <RestaurantPromotions
              restaurant={currentRestaurant}
              promotions={myPromotions}
              onAddPromotion={(promo) => addPromotion(promo as any)}
              onUpdatePromotion={(promo) => updatePromotion(promo.id, promo)}
              onDeletePromotion={(id) => deletePromotion(id)}
            />
          )}

          {activeSection === 'analytics' && (
            <RestaurantEarningsSettlements
              restaurant={currentRestaurant}
              orders={myOrders}
              mode="analytics"
            />
          )}

          {(activeSection === 'restaurant_profile' || 
            activeSection === 'whatsapp' || 
            activeSection === 'phone' || 
            activeSection === 'email' || 
            activeSection === 'website' || 
            activeSection === 'social_links') && (
            <RestaurantProfileManager
              restaurant={currentRestaurant}
              onUpdateRestaurant={(updates) => updateRestaurant(currentRestaurant.id, updates)}
              onPreviewCustomerView={handlePreviewCustomerView}
              onReturnToDashboard={() => setActiveSection('overview')}
            />
          )}

          {activeSection === 'opening_hours' && (
            <RestaurantOperationsSettings
              restaurant={currentRestaurant}
              onUpdateRestaurant={(updates) => updateRestaurant(currentRestaurant.id, updates)}
              initialMode="opening_hours"
            />
          )}

          {activeSection === 'delivery_settings' && (
            <RestaurantOperationsSettings
              restaurant={currentRestaurant}
              onUpdateRestaurant={(updates) => updateRestaurant(currentRestaurant.id, updates)}
              initialMode="delivery"
            />
          )}

          {activeSection === 'takeaway_settings' && (
            <RestaurantOperationsSettings
              restaurant={currentRestaurant}
              onUpdateRestaurant={(updates) => updateRestaurant(currentRestaurant.id, updates)}
              initialMode="takeaway"
            />
          )}

          {activeSection === 'eat_in_settings' && (
            <RestaurantOperationsSettings
              restaurant={currentRestaurant}
              onUpdateRestaurant={(updates) => updateRestaurant(currentRestaurant.id, updates)}
              initialMode="eat_in"
            />
          )}

          {activeSection === 'verification' && (
            <RestaurantComplianceSupport
              restaurant={currentRestaurant}
              mode="verification"
            />
          )}

          {activeSection === 'notifications' && (
            <RestaurantComplianceSupport
              restaurant={currentRestaurant}
              mode="notifications"
            />
          )}

          {activeSection === 'support' && (
            <RestaurantComplianceSupport
              restaurant={currentRestaurant}
              mode="support"
            />
          )}

          {activeSection === 'settings' && (
            <RestaurantComplianceSupport
              restaurant={currentRestaurant}
              mode="settings"
              onUpdateRestaurant={(updates) => updateRestaurant(currentRestaurant.id, updates)}
            />
          )}
        </main>
      </div>

      {/* Interactive Customer Storefront Live Preview Modal */}
      {previewStorefrontOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center animate-in fade-in duration-300">
          {/* Top Control Bar */}
          <div className="w-full bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <div>
                <h3 className="text-xs font-black text-white leading-none">Customer Live Storefront Simulation</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Testing live menus, dishes, pricing, and ordering as seen by customers</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-slate-800 p-1 rounded-xl flex items-center gap-1 border border-slate-700">
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1.5 transition-colors ${
                    previewDevice === 'mobile' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Mobile
                </button>
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1.5 transition-colors ${
                    previewDevice === 'desktop' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" /> Desktop
                </button>
              </div>

              <button
                onClick={() => setPreviewStorefrontOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                title="Return to Dashboard"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Preview Viewport Container */}
          <div className="flex-1 w-full overflow-y-auto p-4 flex justify-center items-start">
            <div
              className={`bg-slate-50 transition-all shadow-2xl overflow-hidden ${
                previewDevice === 'mobile'
                  ? 'w-full max-w-[420px] rounded-[40px] border-[8px] border-slate-800 my-4 min-h-[780px]'
                  : 'w-full max-w-5xl rounded-2xl border border-slate-200 my-4 min-h-[800px]'
              }`}
            >
              <RestaurantDetailsView />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
