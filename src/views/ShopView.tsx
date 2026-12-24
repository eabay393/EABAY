import React, { useState, useMemo } from 'react';
import { 
  Search, Filter, ShoppingBag, ArrowLeft, Star, Heart, MapPin, 
  Truck, Store, ShieldCheck, ChevronRight, SlidersHorizontal, 
  X, Check, PlusCircle, CheckCircle2, Sparkles
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { Product, Shop } from '../types';
import { ProductCard } from '../components/marketplace/ProductCard';
import { ProductDetailModal } from '../components/marketplace/ProductDetailModal';
import { ShopStorefrontModal } from '../components/marketplace/ShopStorefrontModal';
import { SellerRegistrationModal } from '../components/marketplace/SellerRegistrationModal';

export const ShopView: React.FC = () => {
  const { 
    products, 
    shops, 
    productCategories, 
    setActiveTab, 
    currentLocation, 
    user,
    language,
    countryConfigs,
    setLocationModalOpen
  } = useAppStore();
  const { t } = useTranslation(language);

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Filter criteria
  const [inStockOnly, setInStockOnly] = useState(false);
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'FEATURED' | 'PRICE_LOW' | 'PRICE_HIGH' | 'RATING'>('FEATURED');

  const activeCountryConfig = countryConfigs.find(c => c.code === currentLocation?.countryCode) || countryConfigs[0];
  const currencySymbol = activeCountryConfig?.currencySymbol || '$';

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = products.filter(p => p.status !== 'ARCHIVED');

    // Filter by customer location country/shop location
    if (currentLocation?.countryCode) {
      list = list.filter(p => {
        const productShop = shops.find(s => s.id === p.shopId);
        const shopCountry = productShop?.countryCode;
        if (shopCountry && shopCountry !== currentLocation.countryCode) {
          return false;
        }
        if (p.currency && activeCountryConfig?.currencyCode && p.currency !== activeCountryConfig.currencyCode) {
          return false;
        }
        return true;
      });
    }

    // Category filter
    if (activeCategory !== 'All') {
      list = list.filter(p => p.category === activeCategory);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.shopName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    // In Stock Only
    if (inStockOnly) {
      list = list.filter(p => p.stockQuantity > 0 && p.status !== 'OUT_OF_STOCK');
    }

    // Delivery Only
    if (deliveryOnly) {
      list = list.filter(p => p.deliveryAvailable);
    }

    // Sorting
    if (sortBy === 'PRICE_LOW') {
      list.sort((a, b) => {
        const priceA = a.salePrice || a.price;
        const priceB = b.salePrice || b.price;
        return priceA - priceB;
      });
    } else if (sortBy === 'PRICE_HIGH') {
      list.sort((a, b) => {
        const priceA = a.salePrice || a.price;
        const priceB = b.salePrice || b.price;
        return priceB - priceA;
      });
    } else if (sortBy === 'RATING') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else {
      // FEATURED: featured products first, then newest
      list.sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
    }

    return list;
  }, [products, shops, activeCategory, searchQuery, inStockOnly, deliveryOnly, sortBy, currentLocation?.countryCode, activeCountryConfig?.currencyCode]);

  const handleOpenShopById = (shopId: string) => {
    const shop = shops.find(s => s.id === shopId);
    if (shop) {
      setSelectedShop(shop);
    }
  };

  const handleOpenProduct = (product: Product) => {
    setSelectedProduct(product);
  };

  // Approved active shops for the seller showcase
  const activeShops = shops.filter(s => s.status === 'APPROVED');

  return (
    <div className="pb-28 bg-slate-50 min-h-screen animate-in fade-in duration-300">
      
      {/* Sticky Top Header */}
      <div className="bg-white sticky top-0 z-30 border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col gap-3">
            
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setActiveTab('home')}
                  className="p-2 -ml-2 text-slate-800 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h1 className="text-xl font-black text-slate-900 font-display leading-tight flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-emerald-600" />
                    <span>{t('market.title')}</span>
                  </h1>
                  <span className="text-[11px] font-bold text-slate-400 block -mt-0.5">
                    {t('market.subtitle')}
                  </span>
                </div>
              </div>

              {/* Seller Registration CTA & Filter Toggle */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('market.becomeSeller')}</span>
                </button>

                <button 
                  onClick={() => setIsFilterModalOpen(true)}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    (inStockOnly || deliveryOnly || sortBy !== 'FEATURED')
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200'
                  }`}
                  title="Filter & Sort"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('market.searchPlaceholder')} 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-transparent focus:border-emerald-500 rounded-xl focus:bg-white outline-none text-xs sm:text-sm font-medium transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-6">
        
        {/* Category Pills Scroller */}
        <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-1">
          <button 
            onClick={() => setActiveCategory('All')}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-black transition-all ${
              activeCategory === 'All' 
                ? 'bg-[#0F172A] text-white shadow-sm' 
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Products
          </button>

          {productCategories.map(cat => (
            <button 
              key={cat.id} 
              onClick={() => setActiveCategory(cat.name)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-black transition-all ${
                activeCategory === cat.name 
                  ? 'bg-[#0F172A] text-white shadow-sm' 
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Verified Sellers Row / Directory */}
        {activeShops.length > 0 && activeCategory === 'All' && !searchQuery && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Featured Official Stores
                </h3>
              </div>
            </div>

            <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-1">
              {activeShops.map(s => (
                <div
                  key={s.id}
                  onClick={() => setSelectedShop(s)}
                  className="bg-white p-3 rounded-2xl border border-slate-200/80 hover:border-slate-300 shadow-xs hover:shadow-sm transition-all cursor-pointer flex items-center gap-3 shrink-0 min-w-[220px]"
                >
                  <img
                    src={s.logoUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=100&auto=format&fit=crop'}
                    alt={s.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=100&auto=format&fit=crop';
                    }}
                    className="w-11 h-11 rounded-xl object-cover border border-slate-100 shrink-0"
                  />
                  <div className="overflow-hidden">
                    <h4 className="font-black text-xs text-slate-900 truncate leading-snug flex items-center gap-1">
                      {s.name}
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    </h4>
                    <span className="text-[10px] text-slate-500 block truncate">{s.category}</span>
                    <span className="text-[10px] font-bold text-amber-600 flex items-center gap-0.5 mt-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {s.rating ? s.rating.toFixed(1) : '4.9'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Products Results Header */}
        <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
          <span>Showing {filteredProducts.length} items</span>
          {activeCategory !== 'All' && (
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold">
              Category: {activeCategory}
            </span>
          )}
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm max-w-lg mx-auto">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 font-display mb-2">
              NO SERVICES AVAILABLE IN THIS AREA YET
            </h3>
            <p className="text-sm font-medium text-slate-500 mb-6">
              No marketplace items or shops found serving {currentLocation?.city || 'this area'}, {currentLocation?.country || currentLocation?.countryCode}. Please change your delivery location or reset filters.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setLocationModalOpen(true)}
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-black hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Change Location
              </button>
              <button
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                  setInStockOnly(false);
                  setDeliveryOnly(false);
                }}
                className="px-6 py-2.5 bg-[#0F172A] text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={handleOpenProduct}
                onShopClick={handleOpenShopById}
              />
            ))}
          </div>
        )}

        {/* "Sell with EABAY" Banner */}
        <div className="bg-gradient-to-r from-[#0F172A] to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-sm">
          <div className="max-w-xl space-y-3 relative z-10">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Merchant Network
            </span>
            <h3 className="text-xl sm:text-2xl font-black font-display leading-tight">
              Grow your store globally with EABAY Marketplace
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
              Reach thousands of customers locally and across the diaspora. Enjoy automated escrow payments, delivery fleet coordination, and dedicated merchant analytics.
            </p>
            <div className="pt-2">
              <button
                onClick={() => setIsRegisterModalOpen(true)}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-[#0F172A] rounded-2xl font-black text-xs shadow-md transition-all active:scale-95"
              >
                Register Your Shop
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* FILTER & SORT MODAL */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div 
            className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-5 border border-slate-100"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-900 font-display">Filter & Sort</h3>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sort options */}
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                Sort By
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'FEATURED', label: 'Featured' },
                  { id: 'PRICE_LOW', label: 'Price: Low to High' },
                  { id: 'PRICE_HIGH', label: 'Price: High to Low' },
                  { id: 'RATING', label: 'Customer Rating' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setSortBy(opt.id as any)}
                    className={`p-2.5 rounded-xl text-xs font-bold transition-all text-left border ${
                      sortBy === opt.id
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability toggles */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold text-slate-800">In Stock Only</span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={e => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold text-slate-800">Delivery Available</span>
                <input
                  type="checkbox"
                  checked={deliveryOnly}
                  onChange={e => setDeliveryOnly(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
              </label>
            </div>

            {/* Apply & Reset */}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
              <button
                onClick={() => {
                  setInStockOnly(false);
                  setDeliveryOnly(false);
                  setSortBy('FEATURED');
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                Reset
              </button>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="flex-1 py-2.5 bg-[#0F172A] text-white rounded-xl text-xs font-black hover:bg-slate-800"
              >
                Apply
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          shop={shops.find(s => s.id === selectedProduct.shopId)}
          onClose={() => setSelectedProduct(null)}
          onOpenShop={handleOpenShopById}
        />
      )}

      {/* Shop Storefront Modal */}
      {selectedShop && (
        <ShopStorefrontModal
          shop={selectedShop}
          onClose={() => setSelectedShop(null)}
          onSelectProduct={prod => {
            setSelectedShop(null);
            setSelectedProduct(prod);
          }}
        />
      )}

      {/* Seller Registration Modal */}
      {isRegisterModalOpen && (
        <SellerRegistrationModal
          onClose={() => setIsRegisterModalOpen(false)}
          onSuccess={shopId => {
            handleOpenShopById(shopId);
          }}
        />
      )}

    </div>
  );
};
