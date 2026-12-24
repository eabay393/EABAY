import React, { useMemo, useState } from 'react';
import {
  X,
  Star,
  MapPin,
  Phone,
  MessageCircle,
  Globe,
  Clock,
  ShoppingBag,
  CheckCircle2,
  Search,
  Tag,
  Percent,
  Heart,
  Mail,
  ExternalLink,
  Image as ImageIcon,
  Store,
} from 'lucide-react';
import { Shop, Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { ProductCard } from './ProductCard';
import { ReviewsSection } from '../reviews/ReviewsSection';
import { BusinessSocialLinks } from '../common/BusinessSocialLinks';
import { promotionService } from '../../lib/promotions/promotionService';
import { favoritesService } from '../../lib/favorites/favoritesService';
import {
  buildSafeWhatsAppUrl,
  formatDisplayHostname,
  getSafeExternalHref,
  isSafeImageUrl,
} from '../../lib/businessUrls';

interface ShopStorefrontModalProps {
  shop: Shop;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

type ShopTab = 'PRODUCTS' | 'ABOUT' | 'CONTACT' | 'PROMOTIONS' | 'REVIEWS';

export const ShopStorefrontModal: React.FC<ShopStorefrontModalProps> = ({
  shop,
  onClose,
  onSelectProduct,
}) => {
  const { products, currentLocation, user, setAuthModalOpen } = useAppStore();
  const [activeTab, setActiveTab] = useState<ShopTab>('PRODUCTS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [coverBroken, setCoverBroken] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const currencySymbol =
    currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const isFavorite = useMemo(() => {
    if (!user) return false;
    return favoritesService.isFavorite(user.uid, 'SHOP', shop.id);
  }, [user, shop.id]);

  const shopPromotions = useMemo(() => {
    return promotionService.getPromotionsForBusiness(shop.id);
  }, [shop.id]);

  const safeWebsite = getSafeExternalHref(shop.website);
  const websiteLabel = formatDisplayHostname(shop.website);
  const waHref = buildSafeWhatsAppUrl(
    shop.whatsapp || shop.phone,
    `Hello ${shop.name}, I am browsing your store on EABAY.`
  );
  const gallery = (shop.galleryImages || []).filter((u) => isSafeImageUrl(u));
  const fullAddress = [shop.address, shop.district, shop.city, shop.region, shop.country]
    .filter(Boolean)
    .join(', ');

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
      location: `${shop.address}, ${shop.city}`,
    });
  };

  const shopProducts = products.filter((p) => p.shopId === shop.id && p.status !== 'ARCHIVED');
  const uniqueCategories = ['All', ...Array.from(new Set(shopProducts.map((p) => p.category)))];

  const filteredProducts = shopProducts.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/65 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-5xl max-h-[94vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Storefront Bar */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between bg-white z-20 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-black uppercase text-slate-800 tracking-wider">
              {shop.status === 'APPROVED' ? 'Verified Official Store' : 'Merchant Storefront'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Storefront */}
        <div className="flex-1 overflow-y-auto">
          {/* Commercial Cover Hero */}
          <div className="relative h-48 sm:h-64 bg-slate-900 overflow-hidden">
            {isSafeImageUrl(shop.coverUrl) && !coverBroken ? (
              <img
                src={shop.coverUrl}
                alt={`${shop.name} banner`}
                onError={() => setCoverBroken(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex items-center justify-center">
                <Store className="w-16 h-16 text-emerald-400/20" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent" />
          </div>

          {/* Shop Header Overlap */}
          <div className="px-5 sm:px-6 -mt-14 sm:-mt-16 relative z-10 pb-0 border-b border-slate-200 bg-white/0">
            <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-md border border-slate-100">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-1 shadow-lg border-2 border-slate-100 overflow-hidden shrink-0">
                    {isSafeImageUrl(shop.logoUrl) && !logoBroken ? (
                      <img
                        src={shop.logoUrl}
                        alt={shop.name}
                        onError={() => setLogoBroken(true)}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <div className="w-full h-full rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center text-2xl font-black">
                        {shop.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-display truncate">
                        {shop.name}
                      </h1>
                      {shop.status === 'APPROVED' && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-semibold flex flex-wrap items-center gap-2 mt-1">
                      <span>{shop.category}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-bold text-slate-800">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {(shop.rating ?? 5.0).toFixed(1)} ({shop.reviewCount || 0} reviews)
                      </span>
                    </p>
                    {fullAddress && (
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{fullAddress}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isFavorite
                        ? 'bg-rose-50 text-rose-600 border-rose-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span className="hidden sm:inline">{isFavorite ? 'Saved' : 'Save'}</span>
                  </button>
                  {shop.phone && (
                    <a
                      href={`tel:${shop.phone}`}
                      className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                  )}
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                    </a>
                  )}
                  {safeWebsite && (
                    <a
                      href={safeWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Website</span>
                      <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  )}
                </div>
              </div>

              {shop.description && (
                <p className="text-xs text-slate-600 leading-relaxed mt-3 pt-3 border-t border-slate-100">
                  {shop.description}
                </p>
              )}
            </div>

            {/* Storefront Navigation Tabs */}
            <div className="flex overflow-x-auto gap-6 mt-4 px-2">
              {(
                [
                  { id: 'PRODUCTS', label: `Products (${shopProducts.length})` },
                  { id: 'ABOUT', label: `About & Gallery${gallery.length ? ` (${gallery.length})` : ''}` },
                  { id: 'CONTACT', label: 'Contact & Hours' },
                  { id: 'PROMOTIONS', label: `Offers (${shopPromotions.length})`, icon: Tag },
                  { id: 'REVIEWS', label: 'Reviews', icon: Star },
                ] as Array<{ id: ShopTab; label: string; icon?: React.FC<{ className?: string }> }>
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`pb-3 text-xs sm:text-sm font-black whitespace-nowrap transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
                    activeTab === id
                      ? 'border-[#0F172A] text-[#0F172A]'
                      : 'border-transparent text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Stage */}
          <div className="p-5 sm:p-6">
            {activeTab === 'PRODUCTS' && (
              <>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={`Search ${shop.name}...`}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div className="flex overflow-x-auto gap-1.5 w-full sm:w-auto">
                    {uniqueCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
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

                {filteredProducts.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
                    <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <h3 className="font-black text-sm text-slate-800">No products found</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Try another search or check back when new products are published.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    {filteredProducts.map((product) => (
                      <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'ABOUT' && (
              <div className="space-y-6">
                <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-5 space-y-2">
                  <h3 className="text-base font-black text-slate-900">About {shop.name}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {shop.description || `${shop.name} offers curated ${shop.category} products.`}
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-emerald-600" />
                    Store Gallery
                  </h4>
                  {gallery.length === 0 ? (
                    <div className="py-10 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                      No store photographs uploaded yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {gallery.map((url, idx) => (
                        <button
                          key={`${url}-${idx}`}
                          type="button"
                          onClick={() => setLightboxImage(url)}
                          className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer group"
                        >
                          <img
                            src={url}
                            alt={`${shop.name} photo ${idx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'CONTACT' && (
              <div className="grid md:grid-cols-2 gap-5">
                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h3 className="text-sm font-black text-slate-900">Direct Contact</h3>
                  {shop.phone && (
                    <a href={`tel:${shop.phone}`} className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100">
                      <Phone className="w-4 h-4 text-emerald-600" /> {shop.phone}
                    </a>
                  )}
                  {waHref && (
                    <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 hover:bg-emerald-100">
                      <MessageCircle className="w-4 h-4 text-emerald-600" /> WhatsApp: {shop.whatsapp || shop.phone}
                    </a>
                  )}
                  {shop.email && (
                    <a href={`mailto:${shop.email}`} className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100">
                      <Mail className="w-4 h-4 text-emerald-600" /> {shop.email}
                    </a>
                  )}
                  {safeWebsite && (
                    <a href={safeWebsite} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2.5 p-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100">
                      <span className="flex items-center gap-2.5 truncate">
                        <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="truncate">{websiteLabel || safeWebsite}</span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  )}
                  <BusinessSocialLinks socialLinks={shop.socialLinks} className="pt-1" />
                </div>

                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3 text-xs text-slate-700">
                  <h3 className="text-sm font-black text-slate-900">Location & Hours</h3>
                  <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{fullAddress || 'Address available upon inquiry'}</span>
                  </div>
                  {shop.openingHours && (
                    <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{shop.openingHours}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {shop.hasDelivery && (
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg font-bold">
                        Delivery ({currencySymbol}{(shop.deliveryFee || 0).toFixed(2)})
                      </span>
                    )}
                    {shop.hasPickup && (
                      <span className="px-2.5 py-1 bg-slate-200 text-slate-800 rounded-lg font-bold">
                        Self-Pickup Available
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'PROMOTIONS' && (
              <div className="space-y-4">
                {shopPromotions.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
                    <Percent className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <h3 className="font-black text-sm text-slate-800">No active promotions</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      This store currently has no active discount deals.
                    </p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {shopPromotions.map((promo) => (
                      <div
                        key={promo.id}
                        className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-200 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 bg-emerald-600 text-white rounded-full text-xs font-black">
                            {promo.discountType === 'PERCENTAGE'
                              ? `${promo.discountValue}% OFF`
                              : `${currencySymbol}${promo.discountValue} OFF`}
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
              <ReviewsSection
                targetType="SHOP"
                targetId={shop.id}
                targetName={shop.name}
                parentBusinessId={shop.id}
              />
            )}
          </div>
        </div>
      </div>

      {lightboxImage && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setLightboxImage(null);
          }}
          className="fixed inset-0 z-[60] bg-slate-950/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxImage(null);
            }}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Store photo preview"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
