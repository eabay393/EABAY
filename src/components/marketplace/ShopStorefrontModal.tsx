import React, { useState, useMemo } from 'react';
import { 
  X, Star, MapPin, Phone, MessageCircle, Globe, Clock, 
  Truck, ShoppingBag, ShieldCheck, CheckCircle2, Search, Filter, Share2,
  Tag, Percent, Heart
} from 'lucide-react';
import { Shop, Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { ProductCard } from './ProductCard';
import { ReviewsSection } from '../reviews/ReviewsSection';
import { promotionService } from '../../lib/promotions/promotionService';
import { favoritesService } from '../../lib/favorites/favoritesService';

interface ShopStorefrontModalProps {
  shop: Shop;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const ShopStorefrontModal: React.FC<ShopStorefrontModalProps> = ({
  shop,
  onClose,
  onSelectProduct
}) => {
  const { products, currentLocation, user, setAuthModalOpen } = useAppStore();
  const [activeTab, setActiveTab] = useState<'PRODUCTS' | 'PROMOTIONS' | 'REVIEWS'>('PRODUCTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Check Favorite
  const isFavorite = useMemo(() => {
    if (!user) return false;
    return favoritesService.isFavorite(user.uid, 'SHOP', shop.id);
  }, [user, shop.id]);

  // Promotions for this shop
  const shopPromotions = useMemo(() => {
    return promotionService.getPromotionsForBusiness(shop.id);
  }, [shop.id]);

  const handleToggleFavorite = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    favoritesService.toggleFavorite(user.uid, {
      targetType: 'SHOP',
      targetId: shop.id,
      targetName: shop.name,
      targetSubtitle: shop.category,
      targetImage: shop.logoUrl || shop.coverUrl,
      targetRating: shop.rating,
      location: `${shop.address}, ${shop.city}`
    });
  };

  // Products belonging strictly to this shop
  const shopProducts = products.filter(p => p.shopId === shop.id && p.status !== 'ARCHIVED');

  // Categories present in this shop's inventory
  const uniqueCategories = ['All', ...Array.from(new Set(shopProducts.map(p => p.category)))];

  const filteredProducts = shopProducts.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-5xl max-h-[94vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
        onClick={e => e.stopPropagation()}
      >
        {/* Sticky Header with Close */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-white z-20 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-black uppercase text-slate-800 tracking-wider">
              {shop.status === 'APPROVED' ? 'Verified Official Store' : 'Seller Storefront'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Storefront */}
        <div className="flex-1 overflow-y-auto">
          {/* Cover & Brand Hero */}
          <div className="relative h-44 sm:h-56 bg-slate-800">
            <img
              src={shop.coverUrl || 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=1200&auto=format&fit=crop'}
              alt={shop.name}
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
          </div>

          {/* Shop Header Bar (Overlap Hero) */}
          <div className="px-6 -mt-14 sm:-mt-16 relative z-10 pb-6 border-b border-slate-100">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-1 shadow-lg border-2 border-white overflow-hidden shrink-0">
                  <img
                    src={shop.logoUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=200&auto=format&fit=crop'}
                    alt={shop.name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                </div>
                <div className="pb-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-display">
                      {shop.name}
                    </h1>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium flex items-center gap-2">
                    <span>{shop.category}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-bold text-slate-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {shop.rating ? shop.rating.toFixed(1) : '4.9'} ({shop.reviewCount || 0} reviews)
                    </span>
                  </p>
                </div>
              </div>

              {/* Action Buttons: Favorite, Phone, WhatsApp, Website */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleToggleFavorite}
                  className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    isFavorite 
                      ? 'bg-red-50 text-red-600 border-red-200' 
                      : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                  }`}
                  title={isFavorite ? 'Saved to Favorites' : 'Add to Favorites'}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
                  <span className="hidden sm:inline">{isFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>

                {shop.phone && (
                  <a
                    href={`tel:${shop.phone}`}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                )}
                {shop.whatsapp && (
                  <a
                    href={`https://wa.me/${shop.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                )}
                {shop.website && (
                  <a
                    href={shop.website}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" /> Web
                  </a>
                )}
              </div>
            </div>

            {/* Description & Location */}
            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
              <div className="md:col-span-2">
                <p className="leading-relaxed">{shop.description}</p>
              </div>

              <div className="space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{shop.address}, {shop.city}</span>
                </div>
                {shop.openingHours && (
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{shop.openingHours}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 pt-1">
                  {shop.hasDelivery && (
                    <span className="px-2 py-0.5 bg-emerald-100/70 text-emerald-800 rounded font-bold text-[10px]">
                      Delivery ({currencySymbol}{shop.deliveryFee?.toFixed(2) || '0.00'})
                    </span>
                  )}
                  {shop.hasPickup && (
                    <span className="px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-bold text-[10px]">
                      Self-Pickup Available
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Main Tabs Navigation */}
            <div className="flex border-b border-slate-200 gap-6 mt-6">
              <button
                onClick={() => setActiveTab('PRODUCTS')}
                className={`pb-3 text-sm font-black transition-all border-b-2 ${
                  activeTab === 'PRODUCTS'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                Products ({shopProducts.length})
              </button>
              <button
                onClick={() => setActiveTab('PROMOTIONS')}
                className={`pb-3 text-sm font-black transition-all border-b-2 flex items-center gap-1.5 ${
                  activeTab === 'PROMOTIONS'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Offers & Deals ({shopPromotions.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('REVIEWS')}
                className={`pb-3 text-sm font-black transition-all border-b-2 flex items-center gap-1.5 ${
                  activeTab === 'REVIEWS'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>Reviews & Ratings</span>
              </button>
            </div>
          </div>

          {/* Store Catalog Section */}
          <div className="p-6">
            {activeTab === 'PRODUCTS' && (
              <>
                {/* Search & Filter Bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder={`Search ${shop.name}...`}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  {/* Category Pills */}
                  <div className="flex overflow-x-auto hide-scrollbar gap-1.5 w-full sm:w-auto">
                    {uniqueCategories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                          selectedCategory === cat
                            ? 'bg-[#0F172A] text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Products Grid */}
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
                    <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <h3 className="font-black text-sm text-slate-800">No products found</h3>
                    <p className="text-xs text-slate-400 mt-1">Try searching for something else or change categories.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    {filteredProducts.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onSelect={onSelectProduct}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'PROMOTIONS' && (
              <div className="space-y-4">
                {shopPromotions.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
                    <Percent className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <h3 className="font-black text-sm text-slate-800">No active promotions</h3>
                    <p className="text-xs text-slate-400 mt-1">This store currently has no active discount deals.</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {shopPromotions.map(promo => (
                      <div key={promo.id} className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 bg-emerald-600 text-white rounded-full text-xs font-black">
                            {promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}% OFF` : `${currencySymbol}${promo.discountValue} OFF`}
                          </span>
                          <span className="text-[11px] font-bold text-emerald-800">
                            Min spend: {currencySymbol}{promo.minimumOrder}
                          </span>
                        </div>
                        <h4 className="font-black text-slate-900 text-base">{promo.title}</h4>
                        <p className="text-xs text-slate-600">{promo.description}</p>
                        <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Applies automatically at checkout</span>
                          <span>Active until {new Date(promo.endDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'REVIEWS' && (
              <div className="space-y-4">
                <ReviewsSection
                  targetType="SHOP"
                  targetId={shop.id}
                  targetName={shop.name}
                  parentBusinessId={shop.id}
                />
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
