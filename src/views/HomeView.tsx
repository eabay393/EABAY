import React, { useEffect, useMemo, useState } from 'react';
import { Search, ChevronRight, UtensilsCrossed, ShoppingCart, ShoppingBag, Bed, Briefcase, Truck, Settings, Printer, Package, Grid2X2, Heart, ShieldCheck, Globe2, CircleDollarSign, Languages, MapPin, Clock, Megaphone, Sparkles, ArrowUpRight, ArrowRight, Users, Crown, Scale, Wallet, Building2, Gift, Boxes, Plane, Zap, Train, Radio, Compass, Atom, Sun, Binary, Tv, Award, Store, MessageSquare, HelpCircle, Star } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { EabayLogo } from '../components/common/EabayLogo';
import { useTranslation } from '../lib/i18n';
import { DEMO_RESTAURANTS } from '../data';
import { adService } from '../lib/advertising/adService';
import { Footer } from '../components/layout/Footer';
import { BannerController } from '../components/home/BannerController';
import { RestaurantCardSkeleton } from '../components/common/MarketplaceSkeleton';
import { OfflineBanner } from '../components/common/OfflineBanner';
import { CommunityQASubsection } from '../components/reviews/CommunityQASubsection';
import { AppDownloadSection } from '../components/home/AppDownloadSection';
import { useSearchAnalytics } from '../hooks';

export const HomeView: React.FC = () => {
  const { frequentSearches } = useSearchAnalytics();
  const { 
    setActiveTab, 
    setSelectedRestaurantId, 
    currentLocation, 
    language, 
    setLocationModalOpen,
    isOffline,
    isCachedOnlyMode,
    setAiModalOpen
  } = useAppStore();
  const { t } = useTranslation(language);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [currentLocation?.countryCode]);

  const desktopCategories = [
    { id: 'food', icon: UtensilsCrossed, label: t('nav.food').toUpperCase(), color: 'bg-red-500' },
    { id: 'shop', icon: ShoppingCart, label: t('nav.shop').toUpperCase(), color: 'bg-emerald-500' },
    { id: 'groceries', icon: ShoppingBag, label: t('nav.groceries').toUpperCase(), color: 'bg-blue-500' },
    { id: 'e_digital', icon: Award, label: 'E-DIGITAL', color: 'bg-purple-600' },
    { id: 'hotels', icon: Bed, label: t('nav.hotels').toUpperCase(), color: 'bg-purple-500' },
    { id: 'jobs', icon: Briefcase, label: t('nav.jobs').toUpperCase(), color: 'bg-orange-500' },
    { id: 'services', icon: Settings, label: t('nav.services').toUpperCase(), color: 'bg-indigo-600' },
    { id: 'package', icon: Package, label: (t('home.sendPackage') || 'COURIER').toUpperCase(), color: 'bg-blue-600' },
    { id: 'printing', icon: Printer, label: (t('home.printingServices') || 'PRINTING').toUpperCase(), color: 'bg-rose-500' },
    { id: 'promotions', icon: Gift, label: 'DEALS & DISCOUNTS', color: 'bg-amber-500' },
    { id: 'whatsapp_order', icon: Megaphone, label: 'WHATSAPP ORDER', color: 'bg-green-600' },
  ];

  const mobileCategories = [
    { id: 'food', name: t('nav.restaurants') || 'Food & Dining', icon: '🍽️' },
    { id: 'groceries', name: t('nav.groceries') || 'Groceries', icon: '🛒' },
    { id: 'shop', name: t('nav.shop') || 'Marketplace', icon: '🛍️' },
    { id: 'e_digital', name: 'E-Digital', icon: '✨' },
    { id: 'package', name: t('home.sendPackage') || 'Courier', icon: '📦' },
    { id: 'hotels', name: t('nav.hotels') || 'Hotels', icon: '🏨' },
    { id: 'services', name: t('nav.services') || 'Services', icon: '🔧' },
    { id: 'jobs', name: t('nav.jobs') || 'Jobs', icon: '💼' },
    { id: 'printing', name: t('home.printingServices') || 'Printing', icon: '🖨️' },
    { id: 'whatsapp_order', name: 'WhatsApp Order', icon: '💬' },
  ];

  // We can just use DEMO_RESTAURANTS instead of popularPlaces
  const popularPlaces = DEMO_RESTAURANTS;

  const homeAds = useMemo(() => adService.getActiveCampaigns('HOME_BANNER'), []);
  const featuredAd = homeAds[0];

  useEffect(() => {
    if (featuredAd) {
      adService.recordImpression(featuredAd.id);
    }
  }, [featuredAd]);

  const handleAdClick = (ad: typeof featuredAd) => {
    if (!ad) return;
    adService.recordClick(ad.id);
    if (ad.merchantType === 'RESTAURANT') {
      setSelectedRestaurantId(ad.merchantId);
      setActiveTab('food');
    } else if (ad.merchantType === 'SELLER') {
      setActiveTab('shop');
    } else {
      setActiveTab('food');
    }
  };

  return (
    <div className="pb-24 lg:pb-0 bg-slate-50 min-h-screen">
      
      {/* Real-time Connectivity Loss Warning & Go Offline / Cached-Only Mode Banner */}
      <OfflineBanner />

      {/* --- MOBILE HOME LAYOUT --- */}
      <div className="lg:hidden">
        {/* Top Area (Search & Location - Clean Flow Without Overlapping Sticky) */}
        <div className="bg-white px-4 pt-3.5 pb-2.5 border-b border-slate-100 shadow-2xs relative z-10">
          <div className="relative mb-2.5">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input 
              type="text" 
              placeholder={t('header.searchPlaceholder')}
              className="w-full bg-slate-100 rounded-xl py-2.5 pl-9 pr-4 text-sm font-medium outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500 transition-shadow"
              onClick={() => setActiveTab('search')}
              readOnly
            />
          </div>

          {/* Quick Trending Product Discovery Pills */}
          {frequentSearches.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-2 pt-0.5 -mx-1 px-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 shrink-0">🔥 Popular:</span>
              {frequentSearches.slice(0, 4).map((item) => (
                <button
                  key={item.term}
                  onClick={() => setActiveTab('search')}
                  className="text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 px-2.5 py-0.5 rounded-full shrink-0 border border-slate-200/70 transition-colors"
                >
                  {item.term}
                </button>
              ))}
            </div>
          )}
          
          <button 
            onClick={() => setLocationModalOpen(true)}
            className="flex items-center gap-1.5 py-0.5 text-left active:opacity-75 transition-opacity"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="text-xs font-bold text-slate-700 truncate">
              {currentLocation ? `${t('food.delivery')}: ${currentLocation.city}, ${currentLocation.countryCode}` : t('location.deliveryUnavailable')}
            </span>
          </button>
        </div>

        {/* Food Categories (Horizontal Scroll with Clean Native Sizing) */}
        <div className="bg-white py-3.5 px-4 border-b border-slate-100">
          <div 
            className="flex overflow-x-auto scrollbar-hide gap-3 pb-1 -mx-4 px-4 snap-x"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {mobileCategories.map((cat) => (
              <button 
                key={cat.id} 
                onClick={() => {
                  if (cat.id === 'whatsapp_order') {
                    window.open('https://wa.me/27732154120?text=' + encodeURIComponent('Hello EABAY, I would like to place an order via WhatsApp.'), '_blank');
                    return;
                  }
                  setActiveTab(cat.id);
                }}
                className="flex flex-col items-center gap-1.5 snap-start shrink-0 focus:outline-none group"
              >
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-3xl border border-slate-100 shadow-2xs group-hover:border-emerald-300 group-active:scale-95 transition-all">
                  {cat.icon}
                </div>
                <span className="text-[11px] font-bold text-slate-700 max-w-[68px] text-center truncate">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* BannerController: Country-Specific Hero Banner & Signature Bundles (Mobile) */}
        <div className="pt-2">
          <BannerController />
        </div>

        {/* Sponsored Featured Campaign (P29) */}
        {featuredAd && (
          <div className="px-4 pt-4">
            <div 
              onClick={() => handleAdClick(featuredAd)}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white p-5 border border-slate-700/60 shadow-lg cursor-pointer group active:scale-[0.99] transition-transform"
            >
              {featuredAd.bannerUrl && (
                <div className="absolute inset-0 opacity-25 mix-blend-overlay">
                  <img src={featuredAd.bannerUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              )}
              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-xs">
                    <Sparkles className="w-3 h-3" /> Sponsored
                  </span>
                  <span className="text-[11px] font-bold text-slate-300">
                    {featuredAd.merchantName}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-black text-white font-display mb-1">{featuredAd.title}</h3>
                  <p className="text-xs text-slate-300 font-medium line-clamp-2">{featuredAd.tagline}</p>
                </div>
                <div className="mt-4 flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-xs font-black text-amber-400 flex items-center gap-1 group-hover:underline">
                    View Featured Store <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Featured Merchant</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Restaurants Lists */}
        <div className="px-4 py-6 space-y-8">
          
          {/* Nearby / Popular */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">{t('home.popularRestaurants') || 'Popular Restaurants'}</h2>
              <button className="text-emerald-600 text-sm font-bold flex items-center">
                {t('home.viewAll') || 'See all'} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-4">
              {isLoading ? (
                <>
                  <RestaurantCardSkeleton />
                  <RestaurantCardSkeleton />
                  <RestaurantCardSkeleton />
                </>
              ) : (
                popularPlaces.map(place => (
                <div key={place.id} className="bg-white rounded-[24px] overflow-hidden border border-slate-100 shadow-sm flex flex-col relative">
                  {/* Cover Image */}
                  <div className="h-40 relative bg-slate-100">
                    <img src={place.coverUrl} alt={place.name} className="w-full h-full object-cover" loading="lazy" />
                    {!place.isOpen && (
                      <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                        <span className="bg-white px-3 py-1 rounded-full text-xs font-black text-slate-500 uppercase tracking-wider shadow-sm">Closed</span>
                      </div>
                    )}
                    <button className="absolute top-3 right-3 p-2 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white transition-colors">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Info */}
                  <div className="p-4 relative">
                    {/* Logo overlapping cover */}
                    <div className="absolute -top-6 left-4 w-12 h-12 rounded-xl bg-white p-0.5 shadow-md">
                      <img src={place.logoUrl} alt="" className="w-full h-full object-cover rounded-lg" />
                    </div>
                    
                    <div className="mt-4 flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-black text-lg text-slate-900 leading-tight">{place.name}</h3>
                        <p className="text-sm font-medium text-slate-500 mb-2">{place.cuisine[0]}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                        <span className="text-xs font-black text-[#F59E0B]">★ {place.rating}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-600 mb-4">
                      <div className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-slate-400" /> {place.deliveryTimeMin}-{place.deliveryTimeMax} min</div>
                      <div className="flex items-center gap-1"><Truck className="w-3.5 h-3.5 text-slate-400" /> ${place.deliveryFee.toFixed(2)}</div>
                      <div className="flex items-center gap-1">Min. ${place.minOrder}</div>
                    </div>
                    
                    <button 
                      onClick={() => {
                        setSelectedRestaurantId(place.id);
                        setActiveTab('food');
                      }}
                      disabled={!place.isOpen}
                      className={`w-full py-3 rounded-xl font-black text-sm transition-colors ${
                        place.isOpen 
                          ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {place.isOpen ? (t('home.viewRestaurant') || 'View Restaurant') : (t('home.currentlyClosed') || 'Currently Closed')}
                    </button>
                  </div>
                </div>
              ))) }
            </div>
          </section>

          {/* 24/7 EABAY Help & Assistant (Downside of Homepage) */}
          <div className="my-5 p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white border border-slate-700/80 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Need Support?</h4>
                <p className="text-[10px] text-slate-300">24/7 EABAY Virtual Assistant</p>
              </div>
            </div>
            <button
              onClick={() => setAiModalOpen(true)}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
            >
              <span>Ask Help</span>
            </button>
          </div>

          {/* App Download (Only renders on website, automatically hides in installed app) */}
          <AppDownloadSection />
        </div>
      </div>

      {/* --- DESKTOP HERO SECTION: BANNERCONTROLLER COUNTRY HERO --- */}
      <div className="hidden lg:block">
        <BannerController hideBundles={true} />
      </div>

      <div className="hidden lg:block max-w-7xl mx-auto px-4 relative z-10">
        
        {/* 1. Categories Grid (Desktop) - Clean & Immediate Access */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-100 my-6 overflow-hidden">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-emerald-600">Ecosystem Navigator</span>
              <h3 className="text-lg font-black text-slate-900 font-display">Super App Service Categories</h3>
            </div>
            <span className="text-xs font-bold text-slate-400">All-in-One Instant Access</span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-8 xl:grid-cols-10 2xl:grid-cols-11 gap-3 sm:gap-4 justify-items-center">
            {desktopCategories.map((cat) => (
              <button 
                key={cat.id}
                onClick={() => {
                  if (cat.id === 'whatsapp_order') {
                    window.open('https://wa.me/27732154120?text=' + encodeURIComponent('Hello EABAY, I would like to place an order via WhatsApp.'), '_blank');
                    return;
                  }
                  setActiveTab(cat.id);
                }}
                className="flex flex-col items-center group w-full py-1 cursor-pointer"
              >
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-2 transition-transform group-hover:-translate-y-1 ${cat.color} shadow-md text-white shrink-0`}>
                  <cat.icon className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2} />
                </div>
                <span className="text-[10px] sm:text-[11px] font-black text-slate-800 text-center leading-tight line-clamp-2">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Run down to Centered Search Console with Middle Search Button */}
        <div className="my-8 max-w-3xl mx-auto">
          <div className="bg-gradient-to-b from-white to-slate-50/80 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-200/50 border border-slate-200/80 flex flex-col items-center text-center space-y-4">
            <div className="space-y-1">
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 text-xs font-black uppercase tracking-wider border border-amber-500/20">
                Direct Super Search
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-display">
                What are you looking for today?
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-lg">
                Search food dishes, authentic injera feasts, braai platters, groceries, shops, hotels, jobs & courier services
              </p>
            </div>

            {/* Centered Search Bar with Searching Button in the Middle */}
            <div className="w-full bg-white rounded-2xl sm:rounded-full p-2 border-2 border-slate-200 hover:border-amber-400 focus-within:border-amber-500 transition-all shadow-sm flex flex-col sm:flex-row items-center gap-2">
              <div className="flex items-center gap-3 w-full sm:flex-1 pl-4 pr-2 py-1.5">
                <Search className="w-5 h-5 text-amber-500 shrink-0" />
                <input 
                  type="text" 
                  placeholder={t('header.desktopSearch')}
                  className="w-full bg-transparent border-none focus:ring-0 outline-none text-slate-900 font-bold placeholder:text-slate-400 text-sm sm:text-base min-w-0"
                  onClick={() => setActiveTab('search')}
                  readOnly
                />
              </div>
              
              {/* Searching Button in the Middle Action */}
              <button 
                onClick={() => setActiveTab('search')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl sm:rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/25 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
                <span>Search</span>
              </button>
            </div>

            {/* Trending Searches Centered Below */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
              <span className="text-slate-400 font-bold text-[11px] mr-1">Trending:</span>
              {['🔥 Shisanyama & Braai', '🍲 Addis Injera', '🥩 Karoo Biltong', '☕ Ethiopian Buna', '📦 Express Courier', '💼 Verified Jobs'].map(tag => (
                <button
                  key={tag}
                  onClick={() => setActiveTab('search')}
                  className="px-3 py-1 rounded-full bg-white hover:bg-amber-100 hover:text-amber-950 text-slate-700 border border-slate-200 text-[11px] font-bold transition-all cursor-pointer active:scale-95 shadow-2xs"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Regional Featured Bundles (Cleanly positioned with zero overlap) */}
        <div className="mb-10">
          <BannerController bundlesOnly={true} />
        </div>

      </div>

      {/* Desktop Sponsored Ad Banner (P29) */}
      {featuredAd && (
        <div className="hidden lg:block max-w-7xl mx-auto px-4 mb-10 -mt-4">
          <div 
            onClick={() => handleAdClick(featuredAd)}
            className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white p-7 border border-slate-700/60 shadow-xl cursor-pointer group hover:border-emerald-500/50 transition-all flex items-center justify-between gap-8"
          >
            {featuredAd.bannerUrl && (
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-30 mix-blend-luminosity">
                <img src={featuredAd.bannerUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
            )}
            <div className="relative z-10 max-w-2xl">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" /> {t('home.sponsoredMerchant') || 'Sponsored Merchant'}
                </span>
                <span className="text-xs font-bold text-slate-300">• {featuredAd.merchantName}</span>
              </div>
              <h3 className="text-2xl font-black text-white font-display mb-1">{featuredAd.title}</h3>
              <p className="text-sm text-slate-300 font-medium">{featuredAd.tagline}</p>
            </div>
            <div className="relative z-10 shrink-0">
              <button className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-500/30 transition-all group-hover:scale-105">
                {t('home.exploreStorefront') || 'Explore Storefront'} <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- DESKTOP POPULAR NEAR YOU (Preserved perfectly) --- */}
      <div className="hidden lg:block max-w-7xl mx-auto px-4 mb-24 mt-2">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-black text-[#0F172A] font-display tracking-tight">{t('home.popularNearYou') || 'Popular Near You'}</h2>
          <button className="text-blue-600 font-bold text-sm hover:underline flex items-center">
            {t('home.viewAll') || 'See all'} <ChevronRight className="w-4 h-4 ml-0.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-5">
          {isLoading ? (
            <>
              <RestaurantCardSkeleton />
              <RestaurantCardSkeleton />
              <RestaurantCardSkeleton />
              <RestaurantCardSkeleton />
              <RestaurantCardSkeleton />
              <RestaurantCardSkeleton />
            </>
          ) : (
            popularPlaces.map((place, idx) => (
              <div key={idx} 
                   onClick={() => {
                     setSelectedRestaurantId(place.id);
                     setActiveTab('food');
                   }}
                   className="bg-white rounded-[24px] overflow-hidden border border-slate-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] transition-all group cursor-pointer flex flex-col">
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img src={place.coverUrl} alt={place.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-black uppercase text-emerald-400 border border-white/10">
                    ⚡ 30m Boda
                  </div>
                  <button className="absolute top-3 right-3 p-2 bg-black/30 hover:bg-black/50 backdrop-blur-md rounded-full text-white transition-colors">
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <h3 className="font-black text-[16px] text-[#0F172A] mb-1 leading-snug group-hover:text-emerald-600 transition-colors">{place.name}</h3>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="text-[12px] font-black text-amber-500">★ {place.rating}</span>
                      <span className="text-[12px] font-bold text-slate-400">({place.reviewCount})</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[12px] font-semibold text-slate-500">{place.cuisine[0]}</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500">{place.deliveryTimeMin}-{place.deliveryTimeMax} min</span>
                    <span className="text-xs font-black text-emerald-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                      {t('home.orderNow') || 'Order Now'} →
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- VERIFIED CUSTOMER FEEDBACK & COMMUNITY Q&A (With Question & Screenshot attachment) --- */}
      <div className="max-w-7xl mx-auto px-4 mb-16">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                  Verified Platform Feedback
                </span>
                <span className="text-xs text-slate-400">• South Africa & Ethiopia</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-display">
                What Customers Say About EABAY
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Real customer feedback, order experiences, and community questions
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-50 px-3.5 py-2 rounded-2xl border border-slate-100">
              <span className="text-amber-500 font-black text-sm">★ 4.9</span>
              <span>• Over 12,400 Verified Orders</span>
            </div>
          </div>

          {/* 3 Real Customer Feedback Highlight Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs text-slate-900">Sipho K. (Johannesburg)</span>
                <span className="text-[11px] text-amber-500 font-black">★★★★★</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                "The Shisanyama feast arrived sizzling hot within 32 minutes to Sandton. The packaging was immaculate and payment via South African EFT was seamless!"
              </p>
              <span className="text-[10px] text-emerald-600 font-bold block pt-1">
                ✓ Verified Order • Sandton Hub
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs text-slate-900">Bethlehem T. (Addis Ababa)</span>
                <span className="text-[11px] text-amber-500 font-black">★★★★★</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                "Finding authentic fresh roasted Yirgacheffe buna and kitfo bundles in one app is amazing. Delivered promptly right to Bole with live rider tracking."
              </p>
              <span className="text-[10px] text-emerald-600 font-bold block pt-1">
                ✓ Verified Order • Addis Bole Hub
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs text-slate-900">Lerato M. (Cape Town)</span>
                <span className="text-[11px] text-amber-500 font-black">★★★★★</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                "Super convenient WhatsApp ordering option when on the move. Fast customer support and true pan-African merchant variety."
              </p>
              <span className="text-[10px] text-emerald-600 font-bold block pt-1">
                ✓ Verified Order • Cape Town Logistics
              </span>
            </div>
          </div>

          {/* Interactive Community Q&A with Screenshot Tool */}
          <div className="pt-6">
            <CommunityQASubsection 
              targetId="home_community" 
              targetName="EABAY Services & Delivery" 
            />
          </div>

          {/* 24/7 EABAY Help & Assistant (Downside of Homepage) */}
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-700/80 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Need Help or Have a Question?</h4>
                <p className="text-xs text-slate-400">24/7 EABAY Customer Support & Virtual Assistant is here to assist your orders and deliveries.</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <button
                onClick={() => setAiModalOpen(true)}
                className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <span>Virtual Assistant</span>
              </button>
              <a
                href="https://wa.me/27732154120?text=Hello%20EABAY%20Support"
                target="_blank"
                rel="noreferrer"
                className="flex-1 sm:flex-none px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>WhatsApp Help</span>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* App Download (Only renders on website, automatically hides in installed app) */}
      <div className="hidden lg:block">
        <AppDownloadSection />
      </div>

      {/* --- CLEAN AUTHENTIC FOOTER --- */}
      <Footer />

    </div>
  );
};
