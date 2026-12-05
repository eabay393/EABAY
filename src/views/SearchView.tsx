import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, MapPin, Store, UtensilsCrossed, Wrench, ArrowRight, Filter, 
  ChefHat, ShoppingBag, Bed, Briefcase, Printer, Star, Clock, 
  Sparkles, CheckCircle2, ChevronRight, X, SlidersHorizontal, Flame, Compass, Megaphone, ArrowUpRight,
  TrendingUp, BarChart2, RotateCcw
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { adService } from '../lib/advertising/adService';
import { SearchGridSkeleton } from '../components/common/MarketplaceSkeleton';
import { useSearchAnalytics } from '../hooks';

type SearchVertical = 'all' | 'food' | 'shops' | 'groceries' | 'hotels' | 'jobs' | 'services' | 'printing';

interface UnifiedSearchResult {
  id: string;
  title: string;
  subtitle: string;
  category: SearchVertical;
  badge: string;
  rating?: number;
  price?: number;
  deliveryTime?: string;
  deliveryFee?: number;
  imageUrl?: string;
  tags?: string[];
  isOpen?: boolean;
  targetAction: () => void;
}

export const SearchView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeVertical, setActiveVertical] = useState<SearchVertical>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyOpenNow, setOnlyOpenNow] = useState(false);
  const [onlyFreeDelivery, setOnlyFreeDelivery] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'delivery'>('relevance');
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const { 
    frequentSearches, 
    trendingSearches, 
    recordSearch, 
    recordSearchClick, 
    getSuggestionsForPrefix,
    removeSearchTerm, 
    clearAnalytics 
  } = useSearchAnalytics();

  useEffect(() => {
    setIsSearching(true);
    const timer = setTimeout(() => {
      setIsSearching(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, activeVertical, sortBy, minRating, onlyOpenNow, onlyFreeDelivery]);


  const { 
    currentLocation, 
    setActiveTab, 
    restaurants = [], 
    menuItems = [],
    shops = [],
    products = [],
    hotels = [],
    jobs = [],
    setSelectedRestaurantId,
    setSelectedHotelId,
    language 
  } = useAppStore();

  const { t } = useTranslation(language);
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const searchAds = useMemo(() => adService.getActiveCampaigns('SEARCH_TOP'), []);
  const sponsoredAd = searchAds[0];

  useEffect(() => {
    if (sponsoredAd) {
      adService.recordImpression(sponsoredAd.id);
    }
  }, [sponsoredAd]);

  const handleSponsoredClick = (ad: typeof sponsoredAd) => {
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

  // Build unified search index from live platform data
  const searchIndex: UnifiedSearchResult[] = useMemo(() => {
    const list: UnifiedSearchResult[] = [];

    // 1. Restaurants
    restaurants.forEach(r => {
      list.push({
        id: `rest-${r.id}`,
        title: r.name,
        subtitle: r.cuisine ? r.cuisine.join(' • ') : 'Restaurant & Dining',
        category: 'food',
        badge: 'Restaurant',
        rating: r.rating || 4.7,
        deliveryTime: `${r.deliveryTimeMin || 25}-${r.deliveryTimeMax || 40} min`,
        deliveryFee: r.deliveryFee,
        imageUrl: r.coverUrl || r.logoUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=400',
        tags: [...(r.cuisine || []), r.location?.city || '', 'food', 'dining'],
        isOpen: r.isOpen,
        targetAction: () => {
          setSelectedRestaurantId(r.id);
          setActiveTab('food');
        }
      });
    });

    // 2. Food Menu Items
    menuItems.forEach(m => {
      list.push({
        id: `menu-${m.id}`,
        title: m.name,
        subtitle: m.category || 'Dish',
        category: 'food',
        badge: 'Dish',
        price: m.price,
        imageUrl: m.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400',
        tags: [m.name, m.category || '', 'food', 'dish'],
        targetAction: () => {
          setSelectedRestaurantId(m.restaurantId);
          setActiveTab('food');
        }
      });
    });

    // 3. Marketplace Shops
    shops.forEach(s => {
      list.push({
        id: `shop-${s.id}`,
        title: s.name,
        subtitle: s.description || 'Retail & Goods',
        category: 'shops',
        badge: 'Store',
        rating: s.rating || 4.8,
        imageUrl: s.coverUrl || s.logoUrl || 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&q=80&w=400',
        tags: [s.name, s.category || '', 'shop', 'retail'],
        targetAction: () => {
          setActiveTab('shop');
        }
      });
    });

    // 4. Products
    products.forEach(p => {
      list.push({
        id: `prod-${p.id}`,
        title: p.name,
        subtitle: p.description || 'Marketplace Item',
        category: p.category?.toLowerCase().includes('groc') ? 'groceries' : 'shops',
        badge: 'Product',
        price: p.salePrice || p.price,
        imageUrl: p.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400',
        tags: [p.name, p.category || '', p.brand || '', 'marketplace'],
        targetAction: () => {
          setActiveTab('shop');
        }
      });
    });

    // 5. Stays & Hotels
    hotels.forEach(h => {
      const hotelCity = h.location?.city || (h as any).city || 'Central City';
      const hotelImage = h.coverUrl || h.photos?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400';
      list.push({
        id: `hotel-${h.id}`,
        title: h.name,
        subtitle: `${hotelCity}, ${h.starRating || 4}★ Accommodations`,
        category: 'hotels',
        badge: 'Hotel Stay',
        rating: h.rating || 4.9,
        imageUrl: hotelImage,
        tags: [h.name, hotelCity, 'hotel', 'stay', 'rooms'],
        targetAction: () => {
          setSelectedHotelId?.(h.id);
          setActiveTab('hotels');
        }
      });
    });

    // 6. Job Openings
    jobs.forEach(j => {
      list.push({
        id: `job-${j.id}`,
        title: j.title,
        subtitle: `${j.companyName || 'Verified Employer'} • ${j.location || 'Remote'}`,
        category: 'jobs',
        badge: 'Job Opening',
        imageUrl: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&q=80&w=400',
        tags: [j.title, j.companyName || '', j.category || '', 'careers'],
        targetAction: () => {
          setActiveTab('jobs');
        }
      });
    });

    // 7. Core Services
    const demoServices = [
      { id: 'srv-1', title: 'Certified Master Electrician', subtitle: 'Wiring, solar installations & emergency backup', cat: 'services' as const },
      { id: 'srv-2', title: 'Professional Plumbing & Leak Repair', subtitle: 'Rapid drain clearing, geysers & piping', cat: 'services' as const },
      { id: 'srv-3', title: 'Commercial & High-Volume Print Center', subtitle: 'Flyers, business cards, binding & banners', cat: 'printing' as const }
    ];

    demoServices.forEach(s => {
      list.push({
        id: s.id,
        title: s.title,
        subtitle: s.subtitle,
        category: s.cat,
        badge: s.cat === 'printing' ? 'Print Hub' : 'Service Provider',
        rating: 4.8,
        imageUrl: s.cat === 'printing' 
          ? 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=400'
          : 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400',
        tags: [s.title, s.subtitle, s.cat],
        targetAction: () => {
          setActiveTab(s.cat === 'printing' ? 'printing' : 'services');
        }
      });
    });

    return list;
  }, [restaurants, menuItems, shops, products, hotels, jobs, setActiveTab, setSelectedRestaurantId, setSelectedHotelId]);

  // Filter & Search Logic
  const filteredResults = useMemo(() => {
    let results = searchIndex;

    // Filter by vertical
    if (activeVertical !== 'all') {
      results = results.filter(r => r.category === activeVertical);
    }

    // Filter by text query
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      results = results.filter(r => {
        const titleMatch = r.title.toLowerCase().includes(q);
        const subMatch = r.subtitle.toLowerCase().includes(q);
        const tagMatch = r.tags?.some(tag => tag.toLowerCase().includes(q));
        return titleMatch || subMatch || tagMatch;
      });
    }

    // Filter by rating
    if (minRating > 0) {
      results = results.filter(r => (r.rating || 0) >= minRating);
    }

    // Filter by open now
    if (onlyOpenNow) {
      results = results.filter(r => r.isOpen !== false);
    }

    // Filter by free delivery
    if (onlyFreeDelivery) {
      results = results.filter(r => r.deliveryFee === 0);
    }

    // Sorting
    return results.sort((a, b) => {
      if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === 'delivery') {
        return (a.deliveryFee || 0) - (b.deliveryFee || 0);
      }
      return 0; // relevance preserves natural catalog indexing
    });
  }, [searchIndex, activeVertical, query, minRating, onlyOpenNow, onlyFreeDelivery, sortBy]);

  // Debounced recording of active search query to track frequency
  useEffect(() => {
    if (query.trim().length >= 2) {
      const timer = setTimeout(() => {
        recordSearch(query.trim(), { 
          vertical: activeVertical, 
          resultCount: filteredResults.length 
        });
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [query, activeVertical, filteredResults.length, recordSearch]);

  const handleSelectTerm = (term: string) => {
    setQuery(term);
    recordSearch(term, { vertical: activeVertical });
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && query.trim()) {
      recordSearch(query.trim(), { 
        vertical: activeVertical, 
        resultCount: filteredResults.length 
      });
    }
  };

  const handleItemClick = (item: UnifiedSearchResult) => {
    recordSearchClick(query || item.title, item.id, item.title);
    item.targetAction();
  };

  const activeSuggestions = useMemo(() => {
    if (query.trim().length < 2) return [];
    return getSuggestionsForPrefix(query, 4);
  }, [query, getSuggestionsForPrefix]);

  const verticals: { id: SearchVertical; label: string; icon: React.ElementType }[] = [
    { id: 'all', label: 'All Verticals', icon: Compass },
    { id: 'food', label: 'Food & Dining', icon: UtensilsCrossed },
    { id: 'shops', label: 'Marketplace', icon: ShoppingBag },
    { id: 'groceries', label: 'Groceries', icon: Store },
    { id: 'hotels', label: 'Stays & Hotels', icon: Bed },
    { id: 'jobs', label: 'Jobs & Careers', icon: Briefcase },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'printing', label: 'Print Hub', icon: Printer }
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Search Header Banner */}
      <div className="bg-[#0F172A] text-white pt-8 pb-12 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-emerald-400 font-black text-xs uppercase tracking-wider">Universal Discovery</span>
              <h1 className="text-2xl sm:text-3xl font-black font-display mt-0.5">Explore Everything on EABAY</h1>
            </div>
            {currentLocation && (
              <span className="text-xs bg-white/10 px-3 py-1.5 rounded-full font-bold text-slate-300 flex items-center gap-1.5 border border-white/10">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                {currentLocation.city}, {currentLocation.countryCode}
              </span>
            )}
          </div>

          {/* Search Input Bar */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-slate-400" />
            </div>
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search dishes, grocery stores, hotels, tech, jobs, printing..."
              className="w-full pl-12 pr-24 py-4 bg-white rounded-2xl shadow-xl text-base font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-emerald-500/30 placeholder:text-slate-400"
            />
            {query && (
              <button 
                onClick={() => setQuery('')}
                className="absolute inset-y-0 right-14 flex items-center px-2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <button 
              onClick={() => setShowFiltersModal(true)}
              className="absolute inset-y-0 right-2 my-auto h-10 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>

          {/* Live Auto-Discovery Suggestions based on marketplace search analytics */}
          {activeSuggestions.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
              <span className="text-slate-400 font-bold flex items-center gap-1 text-[11px]">
                <TrendingUp className="w-3 h-3 text-emerald-400" /> Suggested:
              </span>
              {activeSuggestions.map((sug) => (
                <button
                  key={sug}
                  onClick={() => handleSelectTerm(sug)}
                  className="px-2.5 py-1 bg-white/10 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 rounded-lg text-xs font-bold transition-all border border-white/10 flex items-center gap-1 cursor-pointer"
                >
                  <span>{sug}</span>
                </button>
              ))}
            </div>
          )}

          {/* Vertical Category Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none pt-2">
            {verticals.map((v) => {
              const Icon = v.icon;
              const isActive = activeVertical === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setActiveVertical(v.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap flex items-center gap-2 shrink-0 ${
                    isActive 
                      ? 'bg-emerald-500 text-slate-950 shadow-md scale-102 font-black' 
                      : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 relative z-10 space-y-6">
        
        {/* Results Bar / Active Filter Badges */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-black text-slate-900">{filteredResults.length}</span>
            <span className="text-slate-500 font-medium">results found</span>
            {query && (
              <span className="px-2 py-0.5 bg-slate-100 font-bold rounded-lg text-slate-700">
                "{query}"
              </span>
            )}
            {minRating > 0 && (
              <span className="px-2 py-0.5 bg-amber-50 text-amber-800 font-bold rounded-lg border border-amber-200 flex items-center gap-1">
                ★ {minRating}+
              </span>
            )}
            {onlyOpenNow && (
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 font-bold rounded-lg border border-emerald-200">
                Open Now
              </span>
            )}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-bold">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="relevance">Top Relevance</option>
              <option value="rating">Highest Rated</option>
              <option value="delivery">Lowest Delivery Fee</option>
            </select>
          </div>
        </div>

        {/* Quick Discovery Pills from Top Frequent Searches (When no query is typed) */}
        {!query && (
          <div className="bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-2xs flex items-center gap-2 overflow-x-auto scrollbar-none text-xs">
            <span className="font-black text-slate-500 flex items-center gap-1 shrink-0 text-[11px] uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5 text-amber-500" /> Frequent:
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {frequentSearches.slice(0, 6).map((item) => (
                <button
                  key={item.term}
                  onClick={() => handleSelectTerm(item.term)}
                  className="px-2.5 py-1 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold text-xs border border-slate-200/60 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>{item.term}</span>
                  <span className="text-[10px] text-slate-400 font-semibold">{item.count}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results / Skeleton Loading State */}
        {isSearching ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Updating marketplace catalog...</span>
            </div>
            <SearchGridSkeleton count={6} />
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-100 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-black text-slate-900">No Matching Results Found</h3>
            <p className="text-slate-500 text-xs max-w-sm mx-auto">
              We couldn't find items matching "{query}". Try checking one of the most frequent searches in our marketplace:
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {frequentSearches.slice(0, 5).map((item) => (
                <button
                  key={item.term}
                  onClick={() => handleSelectTerm(item.term)}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold text-xs border border-slate-200/80 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  <span>{item.term}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({item.count})</span>
                </button>
              ))}
            </div>
            <div className="pt-2">
              <button
                onClick={() => { setQuery(''); setActiveVertical('all'); setMinRating(0); setOnlyOpenNow(false); }}
                className="px-6 py-2.5 bg-[#0F172A] text-white rounded-xl text-xs font-black shadow-md hover:bg-slate-800 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Top Sponsored Ad (P29) */}
            {sponsoredAd && (
              <div 
                onClick={() => handleSponsoredClick(sponsoredAd)}
                className="mb-4 bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/50 rounded-3xl border border-amber-300/80 p-4 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-800 flex items-center justify-center shrink-0 border border-amber-400/30">
                    <Sparkles className="w-6 h-6 text-amber-800" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">
                        Sponsored Ad
                      </span>
                      <span className="text-xs font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                        {sponsoredAd.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {sponsoredAd.merchantName} • {sponsoredAd.tagline}
                    </p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 self-start sm:self-center transition-all group-hover:scale-105 shadow-xs">
                  Visit Store <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              </div>
            )}

            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredResults.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4 hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group flex gap-4"
              >
                {/* Image */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 bg-slate-100 relative">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-[10px] font-black uppercase text-white tracking-wider">
                    {item.badge}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <h4 className="font-black text-slate-900 text-sm truncate group-hover:text-emerald-600 transition-colors">
                        {item.title}
                      </h4>
                      {item.rating && (
                        <span className="flex items-center gap-0.5 text-xs font-black text-amber-500 shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {item.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-50 mt-2">
                    <div className="flex items-center gap-2">
                      {item.price !== undefined && (
                        <span className="font-black text-slate-900 text-sm">
                          {currencySymbol}{item.price.toFixed(2)}
                        </span>
                      )}
                      {item.deliveryTime && (
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {item.deliveryTime}
                        </span>
                      )}
                    </div>
                    <span className="w-7 h-7 rounded-xl bg-slate-50 group-hover:bg-emerald-500 group-hover:text-white flex items-center justify-center text-slate-400 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
            </div>
          </div>
        )}

        {/* Marketplace Search Analytics & Product Discovery Hub */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <BarChart2 className="w-3.5 h-3.5" />
                </span>
                <h4 className="text-sm font-black text-slate-900 font-display">
                  Marketplace Search Analytics & Product Discovery
                </h4>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Real-time frequency tracking of what customers are looking for across EABAY
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={clearAnalytics}
                className="text-xs font-bold text-slate-400 hover:text-rose-500 flex items-center gap-1.5 transition-colors cursor-pointer px-2.5 py-1 rounded-lg hover:bg-rose-50"
                title="Reset analytics back to default discovery baseline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Analytics</span>
              </button>
            </div>
          </div>

          {/* Section 1: Top Frequent Searches */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-500" /> Most Frequent Search Queries
              </span>
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                Live Frequency Ranking
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {frequentSearches.slice(0, 9).map((item, idx) => (
                <div
                  key={item.term}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200/70 hover:border-emerald-300 transition-all group"
                >
                  <button
                    onClick={() => handleSelectTerm(item.term)}
                    className="flex items-center gap-2 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black shrink-0 ${
                      idx === 0 
                        ? 'bg-amber-400 text-slate-950 font-black' 
                        : idx === 1 
                        ? 'bg-slate-300 text-slate-800' 
                        : idx === 2 
                        ? 'bg-amber-700/30 text-amber-900' 
                        : 'bg-slate-200/80 text-slate-600'
                    }`}>
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-black text-slate-800 group-hover:text-emerald-700 truncate">
                      {item.term}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0 ml-2">
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 shadow-2xs">
                      {item.count} searches
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeSearchTerm(item.term);
                      }}
                      className="text-slate-300 hover:text-slate-600 p-0.5 rounded transition-colors"
                      title={`Remove "${item.term}"`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Trending Searches Bar */}
          {trendingSearches.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> Trending Product Discoveries
              </span>
              <div className="flex flex-wrap gap-2">
                {trendingSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => handleSelectTerm(term)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-500 hover:text-white text-slate-700 font-bold text-xs border border-slate-200/80 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs hover:shadow-xs group"
                  >
                    <span className="text-amber-500 group-hover:text-amber-200">⚡</span>
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Filter Modal */}
      {showFiltersModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-emerald-600" /> Filter Results
              </h3>
              <button 
                onClick={() => setShowFiltersModal(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Minimum Rating */}
            <div>
              <label className="text-xs font-black uppercase text-slate-400 block mb-2">Customer Rating</label>
              <div className="grid grid-cols-4 gap-2">
                {[0, 3.5, 4.0, 4.5].map((stars) => (
                  <button
                    key={stars}
                    onClick={() => setMinRating(stars)}
                    className={`py-2 rounded-xl text-xs font-black transition-all ${
                      minRating === stars
                        ? 'bg-[#0F172A] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {stars === 0 ? 'Any' : `${stars}+ ★`}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Toggles */}
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
                <span className="font-bold text-xs text-slate-800">Only Open Businesses</span>
                <input
                  type="checkbox"
                  checked={onlyOpenNow}
                  onChange={(e) => setOnlyOpenNow(e.target.checked)}
                  className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
                <span className="font-bold text-xs text-slate-800">Free Delivery Available</span>
                <input
                  type="checkbox"
                  checked={onlyFreeDelivery}
                  onChange={(e) => setOnlyFreeDelivery(e.target.checked)}
                  className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => { setMinRating(0); setOnlyOpenNow(false); setOnlyFreeDelivery(false); }}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                Reset
              </button>
              <button
                onClick={() => setShowFiltersModal(false)}
                className="flex-1 py-3 bg-[#0F172A] hover:bg-slate-800 text-white font-black text-xs rounded-xl shadow-md"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
