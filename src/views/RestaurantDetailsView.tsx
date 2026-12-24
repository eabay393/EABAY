import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Star,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  Globe,
  Mail,
  Plus,
  Percent,
  CheckCircle2,
  Utensils,
  Truck,
  ShoppingBag,
  Image as ImageIcon,
  ExternalLink,
  X,
  CreditCard,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS, DEMO_MENU_ITEMS } from '../data';
import { FoodItemModal } from './FoodItemModal';
import { ReviewsSection } from '../components/reviews/ReviewsSection';
import { BusinessSocialLinks } from '../components/common/BusinessSocialLinks';
import { favoritesService } from '../lib/favorites/favoritesService';
import { promotionService } from '../lib/promotions/promotionService';
import {
  buildSafeWhatsAppUrl,
  formatDisplayHostname,
  getSafeExternalHref,
  isSafeImageUrl,
} from '../lib/businessUrls';

type RestaurantTab = 'MENU' | 'ABOUT' | 'CONTACT' | 'REVIEWS';

export const RestaurantDetailsView: React.FC = () => {
  const {
    selectedRestaurantId,
    setSelectedRestaurantId,
    currentLocation,
    user,
    setAuthModalOpen,
    restaurants: storeRestaurants,
    menuItems: storeMenuItems,
  } = useAppStore();

  const [selectedFoodId, setSelectedFoodId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<RestaurantTab>('MENU');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [coverBroken, setCoverBroken] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);

  const restaurant =
    storeRestaurants.find((r) => r.id === selectedRestaurantId) ||
    DEMO_RESTAURANTS.find((r) => r.id === selectedRestaurantId);

  const allMenuItems = [
    ...storeMenuItems,
    ...DEMO_MENU_ITEMS.filter((demo) => !storeMenuItems.some((sm) => sm.id === demo.id)),
  ];
  const menuItems = allMenuItems.filter((m) => m.restaurantId === selectedRestaurantId);

  const categories = Array.from(new Set(menuItems.map((m) => m.category)));
  const menuByCategory = categories.map((cat) => ({
    category: cat,
    items: menuItems.filter((m) => m.category === cat),
  }));

  const isFavorite = useMemo(() => {
    if (!user || !restaurant) return false;
    return favoritesService.isFavorite(user.uid, 'RESTAURANT', restaurant.id);
  }, [user, restaurant]);

  const restaurantPromotions = useMemo(() => {
    if (!restaurant) return [];
    return promotionService.getPromotionsForBusiness(restaurant.id).filter((p) => p.isActive);
  }, [restaurant]);

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <Utensils className="w-12 h-12 text-slate-300 mb-3" />
        <h2 className="text-lg font-black text-slate-900">Restaurant Not Found</h2>
        <button
          onClick={() => setSelectedRestaurantId(null)}
          className="mt-4 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Back to Browse
        </button>
      </div>
    );
  }

  const currencySymbol =
    currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safeWebsite = getSafeExternalHref(restaurant.website);
  const websiteLabel = formatDisplayHostname(restaurant.website);
  const orderWaHref = buildSafeWhatsAppUrl(
    restaurant.orderWhatsapp || restaurant.whatsapp || restaurant.phone,
    `Hello ${restaurant.name}, I would like to place an order via EABAY.`
  );
  const supportWaHref =
    restaurant.customerSupportWhatsapp && restaurant.customerSupportWhatsapp !== restaurant.orderWhatsapp
      ? buildSafeWhatsAppUrl(
          restaurant.customerSupportWhatsapp,
          `Hello ${restaurant.name}, I have a question via EABAY.`
        )
      : null;

  const cuisineList = Array.isArray(restaurant.cuisine)
    ? restaurant.cuisine
    : restaurant.cuisine
    ? [String(restaurant.cuisine)]
    : ['Restaurant'];

  const gallery = (restaurant.galleryImages || []).filter((u) => isSafeImageUrl(u));
  const fullAddress = [
    restaurant.location?.address,
    restaurant.location?.district,
    restaurant.location?.city || restaurant.city,
    restaurant.location?.country || restaurant.country,
  ]
    .filter(Boolean)
    .join(', ');

  const handleToggleFavorite = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    favoritesService.toggleFavorite(user.uid, {
      targetType: 'RESTAURANT',
      targetId: restaurant.id,
      targetName: restaurant.name,
      targetSubtitle: cuisineList.join(' • '),
      targetImage: restaurant.coverUrl || restaurant.logoUrl || '',
      targetRating: restaurant.rating,
      location: restaurant.location?.city || restaurant.city || 'Local',
    });
  };

  return (
    <div className="pb-24 bg-slate-50 min-h-screen animate-in fade-in duration-300">
      {/* Commercial Hero Cover Banner */}
      <div className="relative h-64 sm:h-80 bg-slate-900 overflow-hidden">
        {isSafeImageUrl(restaurant.coverUrl) && !coverBroken ? (
          <img
            src={restaurant.coverUrl}
            alt={`${restaurant.name} cover`}
            onError={() => setCoverBroken(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-800 flex items-center justify-center">
            <Utensils className="w-16 h-16 text-emerald-400/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-black/25" />

        {/* Top Bar Controls */}
        <div className="absolute top-0 left-0 right-0 max-w-5xl mx-auto p-4 sm:p-5 flex justify-between items-center z-10">
          <button
            type="button"
            onClick={() => setSelectedRestaurantId(null)}
            className="px-3 py-2 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 rounded-full text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={handleToggleFavorite}
            className="p-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 rounded-full text-white transition-colors cursor-pointer"
            title={isFavorite ? 'Saved to Favorites' : 'Save Restaurant'}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>

        {/* Hero Identity Overlay */}
        <div className="absolute bottom-0 left-0 right-0 max-w-5xl mx-auto px-4 sm:px-6 pb-6 sm:pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-white p-1 shadow-2xl border-2 border-white overflow-hidden shrink-0">
              {isSafeImageUrl(restaurant.logoUrl) && !logoBroken ? (
                <img
                  src={restaurant.logoUrl}
                  alt={restaurant.name}
                  onError={() => setLogoBroken(true)}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <div className="w-full h-full rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center text-2xl sm:text-3xl font-black">
                  {restaurant.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="text-white pb-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight drop-shadow">
                  {restaurant.name}
                </h1>
                {restaurant.status === 'APPROVED' && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] font-black uppercase inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-200 mt-1">
                {cuisineList.join(' • ')}
              </p>
              {fullAddress && (
                <p className="text-xs text-slate-300 mt-1 flex items-center gap-1 truncate">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{fullAddress}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-white/95 text-slate-900 px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-1.5 text-xs font-black">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{(restaurant.rating ?? 5.0).toFixed(1)}</span>
              <span className="text-slate-400 font-semibold">({restaurant.reviewCount || 0})</span>
            </div>
            {restaurant.openingHours && (
              <div className="bg-slate-950/70 backdrop-blur-md border border-white/15 text-white px-3 py-2 rounded-2xl text-xs font-bold hidden md:flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>{restaurant.openingHours}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Shell */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-5 space-y-6">
        {/* Commercial Action & Navigation Bar */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
            {/* Key Service Indicators */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" />
                {restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-600" />
                Delivery {currencySymbol}{(restaurant.deliveryFee || 0).toFixed(2)}
              </span>
              {restaurant.hasTakeaway && (
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
                  Takeaway
                </span>
              )}
              {restaurant.hasEatIn && (
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Utensils className="w-3.5 h-3.5 text-slate-500" />
                  Dine-in
                </span>
              )}
            </div>

            {/* Direct Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {orderWaHref && (
                <a
                  href={orderWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#25D366] hover:bg-[#1ebd5a] text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Order on WhatsApp
                </a>
              )}
              {restaurant.phone && (
                <a
                  href={`tel:${restaurant.phone}`}
                  className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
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
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border border-slate-200 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Website</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              )}
            </div>
          </div>

          {/* Storefront Navigation Tabs */}
          <div className="px-4 sm:px-6 flex items-center gap-6 overflow-x-auto">
            {(
              [
                { id: 'MENU', label: `Menu (${menuItems.length})` },
                { id: 'ABOUT', label: `About & Gallery${gallery.length ? ` (${gallery.length})` : ''}` },
                { id: 'CONTACT', label: 'Contact & Hours' },
                { id: 'REVIEWS', label: 'Reviews' },
              ] as Array<{ id: RestaurantTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3.5 text-xs sm:text-sm font-black whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-emerald-600 text-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Promotions Strip */}
        {activeTab === 'MENU' && restaurantPromotions.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3">
            {restaurantPromotions.map((promo) => (
              <div
                key={promo.id}
                className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Percent className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-black text-emerald-950 block truncate">{promo.title}</span>
                    <p className="text-[11px] text-emerald-800 truncate">{promo.description}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white font-black shrink-0">
                  {promo.discountType === 'PERCENTAGE'
                    ? `${promo.discountValue}% OFF`
                    : `${currencySymbol}${promo.discountValue} OFF`}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* TAB 1: MENU */}
        {activeTab === 'MENU' && (
          <div className="space-y-8">
            {menuByCategory.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
                <Utensils className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-base font-black text-slate-900">Menu Coming Soon</h3>
                <p className="text-xs text-slate-500 mt-1">
                  This restaurant has not published dishes yet. Contact them directly via WhatsApp or phone for today's specials.
                </p>
              </div>
            ) : (
              menuByCategory.map((group) => (
                <div key={group.category}>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 font-display">
                    {group.category}
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setSelectedFoodId(item.id)}
                        className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex gap-4 cursor-pointer hover:border-emerald-300 hover:shadow-md transition-all group"
                      >
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <h3 className="font-black text-slate-900 mb-1 truncate">{item.name}</h3>
                            <p className="text-xs font-medium text-slate-500 line-clamp-2 mb-3">
                              {item.description}
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-black text-slate-900">
                              {currencySymbol}{item.price.toFixed(2)}
                            </span>
                            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                              <Plus className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                        {isSafeImageUrl(item.imageUrl) && (
                          <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 bg-slate-100">
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: ABOUT & GALLERY */}
        {activeTab === 'ABOUT' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-3">
              <h2 className="text-lg font-black text-slate-900 font-display">About {restaurant.name}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {restaurant.description || `${restaurant.name} serves ${cuisineList.join(', ')} freshly prepared for delivery, takeaway, and dining.`}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {cuisineList.map((c) => (
                  <span
                    key={c}
                    className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Business Photographs Gallery */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-600" />
                Photographs & Dining Space
              </h3>
              {gallery.length === 0 ? (
                <div className="py-10 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  No gallery photos uploaded yet.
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
                        alt={`${restaurant.name} photo ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isSafeImageUrl(restaurant.businessCardUrl) && (
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <h4 className="text-sm font-black text-slate-900">Official Business Card</h4>
                    <p className="text-xs text-slate-500">Tap to view or save the restaurant's contact card.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxImage(restaurant.businessCardUrl!)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  View Business Card
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CONTACT & HOURS */}
        {activeTab === 'CONTACT' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-black text-slate-900 font-display">Contact Channels</h2>
              <div className="space-y-3 text-xs">
                {restaurant.phone && (
                  <a href={`tel:${restaurant.phone}`} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold">
                    <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{restaurant.phone}</span>
                  </a>
                )}
                {orderWaHref && (
                  <a href={orderWaHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold">
                    <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>WhatsApp Orders: {restaurant.orderWhatsapp || restaurant.whatsapp || restaurant.phone}</span>
                  </a>
                )}
                {supportWaHref && (
                  <a href={supportWaHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold">
                    <MessageCircle className="w-4 h-4 text-slate-500 shrink-0" />
                    <span>Customer Support: {restaurant.customerSupportWhatsapp}</span>
                  </a>
                )}
                {restaurant.email && (
                  <a href={`mailto:${restaurant.email}`} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold">
                    <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{restaurant.email}</span>
                  </a>
                )}
                {safeWebsite && (
                  <a href={safeWebsite} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold">
                    <span className="flex items-center gap-3 truncate">
                      <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{websiteLabel || safeWebsite}</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                )}
              </div>

              <div className="pt-2">
                <BusinessSocialLinks socialLinks={restaurant.socialLinks} />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-black text-slate-900 font-display">Location & Hours</h2>
              <div className="space-y-3 text-xs text-slate-700">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-slate-900 block">Address</span>
                    <span>{fullAddress || 'Address available upon order confirmation'}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-slate-900 block">Opening Hours</span>
                    <span>{restaurant.openingHours || 'Contact restaurant for today’s hours'}</span>
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="font-black text-slate-900 block">Service Options</span>
                  <div className="flex flex-wrap gap-2">
                    {restaurant.hasDelivery !== false && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold">
                        Delivery ({currencySymbol}{(restaurant.deliveryFee || 0).toFixed(2)})
                      </span>
                    )}
                    {restaurant.hasTakeaway && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 font-bold">Takeaway</span>
                    )}
                    {restaurant.hasEatIn && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 font-bold">Dine-in</span>
                    )}
                  </div>
                  {restaurant.minOrder > 0 && (
                    <p className="text-[11px] text-slate-500 pt-1">
                      Minimum order: {currencySymbol}{restaurant.minOrder.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: REVIEWS */}
        {activeTab === 'REVIEWS' && (
          <ReviewsSection
            targetType="RESTAURANT"
            targetId={restaurant.id}
            targetName={restaurant.name}
            parentBusinessId={restaurant.id}
          />
        )}
      </div>

      {/* Photo Lightbox */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Full preview"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}

      {selectedFoodId && (
        <FoodItemModal
          itemId={selectedFoodId}
          onClose={() => setSelectedFoodId(null)}
          currencySymbol={currencySymbol}
        />
      )}
    </div>
  );
};
