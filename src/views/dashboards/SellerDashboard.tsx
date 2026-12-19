import React, { useState } from 'react';
import { 
  Menu, X, Store, LogOut, ArrowLeft, Plus, ShieldAlert,
  Bell, Eye, ChevronRight
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { Product } from '../../types';
import { confirmUserAction } from '../../lib/uiFeedback';

import { SellerSidebar, SellerSectionId } from '../../components/seller/SellerSidebar';
import { SellerOverview } from '../../components/seller/SellerOverview';
import { SellerProducts } from '../../components/seller/SellerProducts';
import { SellerOrders } from '../../components/seller/SellerOrders';
import { SellerPaymentVerification } from '../../components/seller/SellerPaymentVerification';
import { SellerInventory } from '../../components/seller/SellerInventory';
import { SellerReturns } from '../../components/seller/SellerReturns';
import { SellerReviews } from '../../components/seller/SellerReviews';
import { SellerSettlements } from '../../components/seller/SellerSettlements';
import { SellerStoreSettings } from '../../components/seller/SellerStoreSettings';
import { SellerVerification } from '../../components/seller/SellerVerification';
import { SellerRegistrationModal } from '../../components/marketplace/SellerRegistrationModal';
import { ProductDetailModal } from '../../components/marketplace/ProductDetailModal';
import { BusinessSupportHub } from '../../components/support/BusinessSupportHub';
import { MerchantAdvertisingPanel } from '../../components/merchant/MerchantAdvertisingPanel';

export const SellerDashboard: React.FC = () => {
  const { 
    user, 
    shops, 
    products, 
    orders, 
    productCategories, 
    productReviews, 
    productReturns, 
    sellerSettlements,
    currentLocation,
    updateShop,
    setActiveTab
  } = useAppStore();

  const [activeSection, setActiveSection] = useState<SellerSectionId>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Strict Data Isolation: Find current seller's shop without leaking another tenant's store
  const safeShops = shops || [];
  const currentShop = safeShops.find(s =>
    s.ownerId === user?.uid ||
    (user?.email && s?.email && s.email.toLowerCase() === user.email.toLowerCase())
  );

  // Scoped datasets for this specific seller
  const sellerProducts = (products || []).filter(p => p.shopId === currentShop?.id);
  const sellerOrders = (orders || []).filter(o => o.items?.some(i => i.shopId === currentShop?.id));
  const sellerReviews = (productReviews || []).filter(r => r.shopId === currentShop?.id);
  const sellerReturns = (productReturns || []).filter(r => r.shopId === currentShop?.id);
  const sellerSettlementsList = (sellerSettlements || []).filter(s => s.shopId === currentShop?.id);

  // Badge counters
  const pendingOrdersCount = sellerOrders.filter(o => o.status === 'NEW' || o.status === 'PROCESSING').length;
  const lowStockCount = sellerProducts.filter(p => p.stockQuantity <= (p.lowStockThreshold || 5)).length;
  const pendingReturnsCount = sellerReturns.filter(r => r.status === 'UNDER_REVIEW').length;
  const unverifiedPaymentsCount = sellerOrders.filter(o => o.paymentStatus === 'PENDING' || o.paymentStatus === 'PAYMENT_SUBMITTED').length;

  const handleToggleStoreOpen = () => {
    if (!currentShop) return;
    updateShop(currentShop.id, { isOpen: !currentShop.isOpen });
  };

  const handleLogout = async () => {
    const confirmed = await confirmUserAction({
      title: 'Sign Out of Seller Portal',
      message: 'Are you sure you want to sign out of your seller portal?',
      confirmLabel: 'Sign Out',
      destructive: true,
    });
    if (confirmed) {
      await signOut(auth);
      setActiveTab('home');
    }
  };

  // If user is a registered seller but has no shop registered yet:
  if (!currentShop) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center border border-slate-200 shadow-sm space-y-4">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-3xl flex items-center justify-center mx-auto">
            <Store className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900 font-display">No Shop Found</h2>
          <p className="text-xs text-slate-500">
            You don't have an active merchant store registered under your account yet. Complete your seller registration to begin.
          </p>
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="w-full py-3 bg-[#0F172A] hover:bg-emerald-600 text-white rounded-2xl text-xs font-black transition-colors"
          >
            Register Store Now
          </button>
        </div>

        {isRegisterModalOpen && (
          <SellerRegistrationModal
            onClose={() => setIsRegisterModalOpen(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-slate-50">
      
      {/* Desktop Persistent Sidebar */}
      <div className="hidden lg:block h-full">
        <SellerSidebar
          currentShop={currentShop}
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          pendingOrdersCount={pendingOrdersCount}
          lowStockCount={lowStockCount}
          pendingReturnsCount={pendingReturnsCount}
          unverifiedPaymentsCount={unverifiedPaymentsCount}
          onToggleStoreOpen={handleToggleStoreOpen}
          onLogout={handleLogout}
        />
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm lg:hidden flex"
          onClick={() => setIsMobileSidebarOpen(false)}
        >
          <div 
            className="w-72 h-full bg-[#0F172A] animate-in slide-in-from-left duration-200"
            onClick={e => e.stopPropagation()}
          >
            <SellerSidebar
              currentShop={currentShop}
              activeSection={activeSection}
              onSelectSection={sec => {
                setActiveSection(sec);
                setIsMobileSidebarOpen(false);
              }}
              pendingOrdersCount={pendingOrdersCount}
              lowStockCount={lowStockCount}
              pendingReturnsCount={pendingReturnsCount}
              unverifiedPaymentsCount={unverifiedPaymentsCount}
              onToggleStoreOpen={handleToggleStoreOpen}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Navbar */}
        <header className="h-16 px-4 sm:px-6 bg-white border-b border-slate-200/80 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-slate-900 capitalize font-display">
                  {activeSection.replace(/_/g, ' ')}
                </h1>
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-400">
                  / {currentShop.name}
                </span>
              </div>
            </div>
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setActiveTab('shop')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Buyer View</span>
            </button>

            <div className="h-6 w-[1px] bg-slate-200 mx-1 hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white flex items-center justify-center text-xs font-black">
                {currentShop.name.charAt(0)}
              </div>
              <span className="text-xs font-bold text-slate-800 hidden md:inline truncate max-w-[120px]">
                {currentShop.name}
              </span>
            </div>
          </div>
        </header>

        {/* Dynamic Section Scrollable Stage */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            
            {activeSection === 'overview' && (
              <SellerOverview
                currentShop={currentShop}
                products={sellerProducts}
                orders={sellerOrders}
                reviews={sellerReviews}
                returns={sellerReturns}
                currencySymbol={currencySymbol}
                onNavigate={setActiveSection}
                onSelectProduct={prod => setSelectedProductForModal(prod)}
              />
            )}

            {activeSection === 'products' && (
              <SellerProducts
                shopId={currentShop.id}
                shopName={currentShop.name}
                products={sellerProducts}
                categories={productCategories}
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'orders' && (
              <SellerOrders
                shopId={currentShop.id}
                shopName={currentShop.name}
                orders={sellerOrders}
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'payments' && (
              <SellerPaymentVerification
                shopId={currentShop.id}
                shopName={currentShop.name}
                orders={sellerOrders}
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'inventory' && (
              <SellerInventory
                shopId={currentShop.id}
                products={sellerProducts}
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'returns' && (
              <SellerReturns
                shopId={currentShop.id}
                shopName={currentShop.name}
                returns={sellerReturns}
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'reviews' && (
              <SellerReviews
                shopId={currentShop.id}
                shopName={currentShop.name}
                reviews={sellerReviews}
              />
            )}

            {activeSection === 'settlements' && (
              <SellerSettlements
                shop={currentShop}
                settlements={sellerSettlementsList}
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'advertising' && (
              <MerchantAdvertisingPanel
                merchantId={currentShop.id}
                merchantName={currentShop.name}
                merchantType="SELLER"
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'settings' && (
              <SellerStoreSettings
                shop={currentShop}
                currencySymbol={currencySymbol}
              />
            )}

            {activeSection === 'verification' && (
              <SellerVerification
                shop={currentShop}
              />
            )}

            {activeSection === 'support' && (
              <BusinessSupportHub
                businessType="SELLER"
                businessName={currentShop.name}
              />
            )}

          </div>
        </main>

      </div>

      {/* Product Detail Modal */}
      {selectedProductForModal && (
        <ProductDetailModal
          product={selectedProductForModal}
          shop={currentShop}
          onClose={() => setSelectedProductForModal(null)}
        />
      )}

      {/* Registration Modal if needed */}
      {isRegisterModalOpen && (
        <SellerRegistrationModal
          onClose={() => setIsRegisterModalOpen(false)}
        />
      )}

    </div>
  );
};
