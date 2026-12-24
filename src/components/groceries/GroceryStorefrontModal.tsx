import React, { useMemo, useState } from 'react';
import {
  X,
  Star,
  MapPin,
  Clock,
  Truck,
  CheckCircle2,
  Search,
  Phone,
  MessageSquare,
  ShoppingBag,
  ArrowRight,
  Heart,
  Globe,
  ExternalLink,
  Mail,
  Store,
} from 'lucide-react';
import { Shop, Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { GroceryProductCard } from './GroceryProductCard';
import { BusinessSocialLinks } from '../common/BusinessSocialLinks';
import {
  buildSafeWhatsAppUrl,
  formatDisplayHostname,
  getSafeExternalHref,
  isSafeImageUrl,
} from '../../lib/businessUrls';

interface GroceryStorefrontModalProps {
  shop: Shop;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

type GroceryTab = 'AISLES' | 'ABOUT' | 'CONTACT';

export const GroceryStorefrontModal: React.FC<GroceryStorefrontModalProps> = ({
  shop,
  onClose,
  onSelectProduct,
}) => {
  const { products, currentLocation, cart, setActiveTab, favorites, toggleFavorite } =
    useAppStore();

  const [storeTab, setStoreTab] = useState<GroceryTab>('AISLES');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [coverBroken, setCoverBroken] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);

  const currencySymbol =
    currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';
  const isFavorite = favorites.includes(shop.id);

  const safeWebsite = getSafeExternalHref(shop.website);
  const websiteLabel = formatDisplayHostname(shop.website);
  const waHref = buildSafeWhatsAppUrl(
    shop.whatsapp || shop.phone,
    `Hello ${shop.name}, I am browsing your store on EABAY Groceries.`
  );
  const gallery = (shop.galleryImages || []).filter((u) => isSafeImageUrl(u));
  const fullAddress = [shop.address, shop.city, shop.country].filter(Boolean).join(', ');

  const shopProducts = useMemo(() => {
    return products.filter((p) => p.shopId === shop.id && p.status !== 'ARCHIVED');
  }, [products, shop.id]);

  const shopCategories = useMemo(() => {
    const cats = new Set<string>();
    shopProducts.forEach((p) => {
      if (p.groceryCategory) cats.add(p.groceryCategory);
      else if (p.category) cats.add(p.category);
    });
    return ['All', ...Array.from(cats)];
  }, [shopProducts]);

  const filteredProducts = useMemo(() => {
    return shopProducts.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const itemCat = p.groceryCategory || p.category;
      const matchesCategory = selectedCategory === 'All' || itemCat === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [shopProducts, searchQuery, selectedCategory]);

  const shopCartItems = cart.filter((item) => item.shopId === shop.id);
  const shopCartTotal = shopCartItems.reduce((sum, item) => sum + item.itemTotal, 0);
  const shopCartCount = shopCartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-4xl h-full sm:h-[92vh] sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col my-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Banner */}
        <div className="relative h-44 sm:h-56 bg-slate-900 shrink-0 overflow-hidden">
          {isSafeImageUrl(shop.coverUrl) && !coverBroken ? (
            <img
              src={shop.coverUrl}
              alt={shop.name}
              onError={() => setCoverBroken(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-800 flex items-center justify-center">
              <Store className="w-16 h-16 text-emerald-400/20" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-black/20" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <span className="px-3 py-1 bg-emerald-600/95 backdrop-blur-md text-white font-black text-xs rounded-xl shadow-sm">
              {shop.storeType || 'GROCERY'} MARKET
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavorite(shop.id)}
                className="p-2.5 bg-white/90 backdrop-blur-md text-slate-700 hover:text-rose-500 rounded-full transition-all shadow-md cursor-pointer"
                title="Favorite Store"
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2.5 bg-white/90 backdrop-blur-md text-slate-700 hover:text-slate-900 rounded-full transition-all shadow-md cursor-pointer"
                title="Close Storefront"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-1 shadow-xl overflow-hidden shrink-0 border-2 border-white">
                {isSafeImageUrl(shop.logoUrl) && !logoBroken ? (
                  <img
                    src={shop.logoUrl}
                    alt={shop.name}
                    onError={() => setLogoBroken(true)}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <div className="w-full h-full rounded-xl bg-emerald-900 text-emerald-200 flex items-center justify-center text-2xl font-black">
                    {shop.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-2xl font-black font-display text-white leading-tight truncate drop-shadow-md">
                    {shop.name}
                  </h1>
                  {shop.status === 'APPROVED' && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{fullAddress}</span>
                </p>
              </div>
            </div>

            <div className="bg-white/95 text-slate-900 px-3 py-1.5 rounded-2xl font-black text-xs flex items-center gap-1 shadow-md shrink-0">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{(shop.rating ?? 5.0).toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({shop.reviewCount || 0})</span>
            </div>
          </div>
        </div>

        {/* Store Metrics & Direct Links */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <div className="flex flex-wrap items-center gap-3 text-slate-600 font-medium">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-600" />
              Delivery: <strong className="text-slate-900">{currencySymbol}{(shop.deliveryFee || 0).toFixed(2)}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              Est: <strong className="text-slate-900">{shop.pickupEstimatedPrepTime || 25} min</strong>
            </span>
            {shop.openingHours && (
              <span className="hidden sm:inline text-slate-500">{shop.openingHours}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#25D366] text-white rounded-xl font-bold flex items-center gap-1.5 hover:bg-[#20be5b] transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            )}
            {shop.phone && (
              <a
                href={`tel:${shop.phone}`}
                className="px-3 py-1.5 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-1.5 hover:bg-slate-800 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                Call
              </a>
            )}
            {safeWebsite && (
              <a
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-800 rounded-xl font-bold flex items-center gap-1 hover:bg-slate-100 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Web</span>
              </a>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 bg-white border-b border-slate-100 flex items-center gap-6 shrink-0">
          {(
            [
              { id: 'AISLES', label: `Aisles & Products (${shopProducts.length})` },
              { id: 'ABOUT', label: 'About & Gallery' },
              { id: 'CONTACT', label: 'Contact & Hours' },
            ] as Array<{ id: GroceryTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStoreTab(t.id)}
              className={`py-3 text-xs font-black border-b-2 transition-colors cursor-pointer ${
                storeTab === t.id
                  ? 'border-emerald-600 text-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {storeTab === 'AISLES' && (
          <>
            <div className="p-4 border-b border-slate-100 bg-white space-y-3 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={`Search aisles in ${shop.name}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {shopCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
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

            <div className="flex-grow overflow-y-auto p-4 sm:p-6 bg-slate-50">
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8">
                  <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-base font-black text-slate-900 mb-1">No products found</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                    Try searching for something else or switch aisles.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                    }}
                    className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {filteredProducts.map((product) => (
                    <GroceryProductCard
                      key={product.id}
                      product={product}
                      onSelect={onSelectProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {storeTab === 'ABOUT' && (
          <div className="flex-grow overflow-y-auto p-5 bg-slate-50 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <h3 className="text-base font-black text-slate-900">About {shop.name}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {shop.description || `${shop.name} provides fresh groceries and everyday essentials.`}
              </p>
            </div>
            {gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {gallery.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-slate-200"
                  >
                    <img src={url} alt={`${shop.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {storeTab === 'CONTACT' && (
          <div className="flex-grow overflow-y-auto p-5 bg-slate-50">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
              <h3 className="text-base font-black text-slate-900">Contact & Store Hours</h3>
              <p className="text-slate-600 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                {fullAddress || 'Address available upon inquiry'}
              </p>
              {shop.openingHours && (
                <p className="text-slate-600 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                  {shop.openingHours}
                </p>
              )}
              {shop.phone && (
                <a href={`tel:${shop.phone}`} className="flex items-center gap-2 font-bold text-slate-800 hover:underline">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  {shop.phone}
                </a>
              )}
              {shop.email && (
                <a href={`mailto:${shop.email}`} className="flex items-center gap-2 font-bold text-slate-800 hover:underline">
                  <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                  {shop.email}
                </a>
              )}
              {safeWebsite && (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:underline"
                >
                  <Globe className="w-4 h-4" />
                  <span>{websiteLabel || safeWebsite}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              <BusinessSocialLinks socialLinks={shop.socialLinks} className="pt-2" />
            </div>
          </div>
        )}

        {/* Sticky Cart Bar */}
        {shopCartCount > 0 && (
          <div className="p-3 sm:p-4 bg-white border-t border-slate-200 sticky bottom-0 z-30 flex items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-black">
                {shopCartCount}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">Cart Total</p>
                <p className="text-lg font-black text-slate-900">
                  {currencySymbol}{shopCartTotal.toFixed(2)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                setActiveTab('cart');
              }}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <span>View Cart & Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
