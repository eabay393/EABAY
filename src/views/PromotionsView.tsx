import React, { useState, useMemo } from 'react';
import { 
  Tag, 
  Percent, 
  MapPin, 
  Calendar, 
  Sparkles, 
  Copy, 
  Check, 
  Utensils, 
  ShoppingBag, 
  Store, 
  Hotel, 
  Wrench, 
  Printer, 
  ArrowRight,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { promotionService } from '../lib/promotions/promotionService';
import { EabayPromotion, PromotionBusinessType, Coupon } from '../types';

const CATEGORY_FILTERS: { id: PromotionBusinessType | 'ALL'; label: string; icon: React.ElementType }[] = [
  { id: 'ALL', label: 'All Offers', icon: Sparkles },
  { id: 'RESTAURANT', label: 'Restaurants', icon: Utensils },
  { id: 'SHOP', label: 'Shops', icon: Store },
  { id: 'GROCERY', label: 'Groceries', icon: ShoppingBag },
  { id: 'HOTEL', label: 'Hotels', icon: Hotel },
  { id: 'SERVICE', label: 'Services', icon: Wrench },
  { id: 'PRINTING', label: 'Printing', icon: Printer }
];

export const PromotionsView: React.FC = () => {
  const { 
    currentLocation, 
    setActiveTab, 
    setSelectedRestaurantId, 
    setSelectedShopId, 
    setSelectedHotelId 
  } = useAppStore();

  const [selectedCategory, setSelectedCategory] = useState<PromotionBusinessType | 'ALL'>('ALL');
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);

  const activeCountry = currentLocation?.countryCode || 'ZA';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Get location-aware active promotions
  const promotions = useMemo(() => {
    return promotionService.getPromotionsForLocation(activeCountry, selectedCategory);
  }, [activeCountry, selectedCategory]);

  // Platform Coupons
  const coupons = useMemo(() => {
    return promotionService.getAllCoupons().filter(c => c.active);
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(code);
    setTimeout(() => setCopiedCoupon(null), 2000);
  };

  const handleClaimOffer = (promo: EabayPromotion) => {
    if (promo.businessId) {
      if (promo.businessType === 'RESTAURANT') {
        setSelectedRestaurantId(promo.businessId);
        setActiveTab('restaurant_details');
      } else if (promo.businessType === 'SHOP' || promo.businessType === 'GROCERY') {
        setSelectedShopId(promo.businessId);
        setActiveTab('shop');
      } else if (promo.businessType === 'HOTEL') {
        setSelectedHotelId(promo.businessId);
        setActiveTab('hotels');
      } else if (promo.businessType === 'SERVICE') {
        setActiveTab('services');
      } else if (promo.businessType === 'PRINTING') {
        setActiveTab('printing');
      }
    } else {
      // Platform-wide
      setActiveTab('food');
    }
  };

  return (
    <div className="pb-32 bg-slate-50 min-h-screen">
      
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white px-4 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-black">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Verified Genuine Discounts</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            EABAY Offers & Promotions
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl font-normal leading-relaxed">
            Discover verified culinary discounts, artisanal boutique flash sales, free delivery vouchers, and hotel deals across your city.
          </p>

          {/* Location Badge */}
          <div className="flex items-center gap-2 pt-2 text-xs font-bold text-slate-400">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Showing deals for: <strong className="text-white">{currentLocation?.city || 'Your City'}, {currentLocation?.country || currentLocation?.countryCode || 'Global'}</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-6 space-y-8">
        
        {/* Featured Coupons Carousel */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-600" />
                <span>Featured Platform Coupons</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Apply these codes at checkout to unlock instant discounts
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {coupons.map(coupon => (
              <div 
                key={coupon.id}
                className="p-4 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 flex flex-col justify-between space-y-3 relative group"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black px-2 py-0.5 rounded-md bg-emerald-600 text-white uppercase tracking-wider">
                      {coupon.discountType === 'PERCENTAGE' 
                        ? `${coupon.discountValue}% OFF` 
                        : coupon.discountType === 'FREE_DELIVERY' 
                          ? 'FREE DELIVERY' 
                          : `${currencySymbol}${coupon.discountValue} OFF`}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-800">
                      Min {currencySymbol}{coupon.minimumOrder.toFixed(0)}
                    </span>
                  </div>

                  <h4 className="font-black text-slate-900 text-sm mt-2">{coupon.description}</h4>
                  
                  {coupon.maximumDiscount && (
                    <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                      Max savings {currencySymbol}{coupon.maximumDiscount}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-emerald-100/60 flex items-center justify-between">
                  <div className="font-mono text-xs font-black text-emerald-950 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                    {coupon.code}
                  </div>
                  <button
                    onClick={() => handleCopyCode(coupon.code)}
                    className="flex items-center gap-1 text-xs font-black text-emerald-700 hover:text-emerald-900 transition-colors"
                  >
                    {copiedCoupon === coupon.code ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORY_FILTERS.map(tab => {
            const Icon = tab.icon;
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black shrink-0 transition-all ${
                  isActive 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Promotions Grid */}
        {promotions.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm space-y-3">
            <Percent className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-lg font-black text-slate-900">No Active Offers in this Category</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Check back soon! Stores and restaurants in {currentLocation?.city || 'your area'} update their offers weekly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {promotions.map(promo => {
              const daysLeft = Math.max(0, Math.ceil((new Date(promo.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
              return (
                <div 
                  key={promo.id}
                  className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-lg hover:border-emerald-200 transition-all group"
                >
                  <div>
                    {/* Banner Image */}
                    <div className="relative h-44 bg-slate-900 overflow-hidden">
                      {promo.bannerUrl ? (
                        <img 
                          src={promo.bannerUrl} 
                          alt={promo.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-emerald-800 to-slate-900">
                          <Sparkles className="w-12 h-12 text-white/30" />
                        </div>
                      )}

                      {/* Discount Badge */}
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-emerald-600 text-white font-black text-xs shadow-md flex items-center gap-1">
                        {promo.discountType === 'PERCENTAGE' && <span>{promo.discountValue}% OFF</span>}
                        {promo.discountType === 'FIXED' && <span>{currencySymbol}{promo.discountValue} OFF</span>}
                        {promo.discountType === 'FREE_DELIVERY' && <span>FREE DELIVERY</span>}
                      </div>

                      {/* Days Left Pill */}
                      <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur text-white text-[10px] font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        <span>{daysLeft} days left</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
                        <span>{promo.businessName || 'Platform Promotion'}</span>
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {promo.businessType}
                        </span>
                      </div>

                      <h3 className="font-black text-slate-900 text-lg leading-snug group-hover:text-emerald-600 transition-colors">
                        {promo.title}
                      </h3>

                      <p className="text-xs text-slate-600 font-normal leading-relaxed">
                        {promo.description}
                      </p>

                      {/* Terms pill */}
                      <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100">
                          Min spend: {currencySymbol}{promo.minimumOrder.toFixed(2)}
                        </span>
                        {promo.maximumDiscount && (
                          <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100">
                            Max discount: {currencySymbol}{promo.maximumDiscount.toFixed(2)}
                          </span>
                        )}
                        {promo.canStackWithCoupons && (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                            Stackable with coupons
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action CTA */}
                  <div className="p-5 pt-0">
                    <button
                      onClick={() => handleClaimOffer(promo)}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-900 hover:bg-emerald-600 text-white font-black text-xs transition-colors shadow-sm"
                    >
                      <span>Order Now & Claim</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
