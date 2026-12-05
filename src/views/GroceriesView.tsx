import React, { useState, useMemo } from 'react';
import { 
  ShoppingBag, Search, MapPin, User, ChevronRight, Star, Truck, 
  Clock, ShieldCheck, Heart, Sparkles, Tag, Flame, ArrowRight, 
  X, Filter, CheckCircle2, Apple, Beef, Milk, Wheat, Coffee, 
  Fish, Drumstick, Egg, Cookie, Utensils, RefreshCw
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Product, Shop, GroceryCategory } from '../types';
import { GroceryProductCard } from '../components/groceries/GroceryProductCard';
import { GroceryProductDetailModal } from '../components/groceries/GroceryProductDetailModal';
import { GroceryStorefrontModal } from '../components/groceries/GroceryStorefrontModal';

export const GroceriesView: React.FC = () => {
  const { 
    currentLocation, 
    setLocationModalOpen, 
    user, 
    setAuthModalOpen, 
    setActiveTab, 
    cart, 
    products, 
    shops, 
    groceryCategories,
    favorites,
    toggleFavorite,
    countryConfigs
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [onlyDeals, setOnlyDeals] = useState<boolean>(false);

  // Selected product & shop for modal views
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);

  const activeCountryConfig = countryConfigs.find(c => c.code === currentLocation?.countryCode) || countryConfigs[0];
  const currencySymbol = activeCountryConfig?.currencySymbol || '$';

  // Cart summary
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Filter grocery stores
  const groceryStores = useMemo(() => {
    return shops.filter(s => {
      const isGroc = s.isGroceryStore || s.storeType === 'GROCERY' || s.category?.toLowerCase().includes('grocer');
      const isLive = s.status === 'APPROVED';
      if (!isGroc || !isLive) return false;

      if (currentLocation?.countryCode && s.countryCode && s.countryCode !== currentLocation.countryCode) {
        return false;
      }
      return true;
    });
  }, [shops, currentLocation]);

  // All grocery products
  const groceryProducts = useMemo(() => {
    return products.filter(p => {
      const isGroc = p.isGrocery || p.groceryCategory || 
                     ['Vegetables', 'Fruit', 'Meat', 'Chicken', 'Fish', 'Dairy', 'Eggs', 'Bread & Bakery', 'Rice & Grains', 'Pantry', 'Cleaning', 'Ethiopian Groceries'].includes(p.category);
      const isPublished = p.status === 'PUBLISHED' || p.status === 'OUT_OF_STOCK';
      if (!isGroc || !isPublished) return false;

      if (currentLocation?.countryCode) {
        const productShop = shops.find(s => s.id === p.shopId);
        const shopCountry = productShop?.countryCode;
        if (shopCountry && shopCountry !== currentLocation.countryCode) {
          return false;
        }
        if (p.currency && activeCountryConfig?.currencyCode && p.currency !== activeCountryConfig.currencyCode) {
          return false;
        }
      }
      return true;
    });
  }, [products, shops, currentLocation, activeCountryConfig]);

  // Filtered products based on search, category and deals
  const filteredProducts = useMemo(() => {
    return groceryProducts.filter(p => {
      const matchesSearch = !searchQuery.trim() || 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.groceryCategory && p.groceryCategory.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.shopName.toLowerCase().includes(searchQuery.toLowerCase());

      const itemCat = p.groceryCategory || p.category;
      const matchesCategory = selectedCategory === 'All' || itemCat.toLowerCase() === selectedCategory.toLowerCase();

      const hasDeal = !!(p.salePrice && p.salePrice > 0 && p.salePrice < p.price);
      const matchesDeals = !onlyDeals || hasDeal;

      return matchesSearch && matchesCategory && matchesDeals;
    });
  }, [groceryProducts, searchQuery, selectedCategory, onlyDeals]);

  // Specific highlighted groups
  const dealProducts = useMemo(() => {
    return groceryProducts.filter(p => p.salePrice && p.salePrice > 0 && p.salePrice < p.price);
  }, [groceryProducts]);

  const freshProducts = useMemo(() => {
    return groceryProducts.filter(p => ['Vegetables', 'Fruit', 'Meat', 'Chicken', 'Fish', 'Dairy', 'Eggs'].includes(p.groceryCategory || p.category));
  }, [groceryProducts]);

  const popularProducts = useMemo(() => {
    return [...groceryProducts].sort((a, b) => (b.rating || 0) * (b.reviewCount || 0) - (a.rating || 0) * (a.reviewCount || 0)).slice(0, 8);
  }, [groceryProducts]);

  const recommendedProducts = useMemo(() => {
    return [...groceryProducts].sort(() => 0.5 - Math.random()).slice(0, 6);
  }, [groceryProducts]);

  // Category Icon Resolver
  const getCategoryIcon = (catName: string) => {
    const lower = catName.toLowerCase();
    if (lower.includes('veg')) return Apple;
    if (lower.includes('fruit')) return Apple;
    if (lower.includes('meat') || lower.includes('beef')) return Beef;
    if (lower.includes('chick')) return Drumstick;
    if (lower.includes('fish') || lower.includes('sea')) return Fish;
    if (lower.includes('dairy') || lower.includes('milk')) return Milk;
    if (lower.includes('egg')) return Egg;
    if (lower.includes('bread') || lower.includes('bak')) return Cookie;
    if (lower.includes('grain') || lower.includes('rice') || lower.includes('pasta') || lower.includes('teff')) return Wheat;
    if (lower.includes('coffee') || lower.includes('tea') || lower.includes('drink')) return Coffee;
    return Utensils;
  };

  const handleOpenStore = (shopId: string) => {
    const foundShop = shops.find(s => s.id === shopId);
    if (foundShop) {
      setSelectedShop(foundShop);
    }
  };

  return (
    <div className="pb-28 lg:pb-12 bg-slate-50 min-h-screen animate-in fade-in duration-300">
      
      {/* Sticky Top Header */}
      <header className="bg-white sticky top-0 z-30 border-b border-slate-200/80 shadow-xs px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col gap-3">
          
          {/* Top Row: Brand Logo, Location Pill, Account & Cart */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* EABAY Logo with Groceries Subtitle */}
              <div 
                onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setOnlyDeals(false); }}
                className="cursor-pointer flex items-center gap-2 group"
              >
                <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:bg-emerald-700 transition-colors">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xl font-black text-slate-900 tracking-tight leading-none block">
                    EABAY
                  </span>
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none block mt-0.5">
                    Groceries
                  </span>
                </div>
              </div>

              {/* Location Pill */}
              <button
                id="groceries-location-pill"
                onClick={() => setLocationModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-xs font-bold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate max-w-[160px]">
                  {currentLocation ? (currentLocation.suburb || currentLocation.city) : 'Choose Delivery Location'}
                </span>
                <ChevronRight className="w-3 h-3 text-slate-400" />
              </button>
            </div>

            {/* Right Controls: Account & Cart */}
            <div className="flex items-center gap-2">
              {/* Mobile Location Pill */}
              <button
                onClick={() => setLocationModalOpen(true)}
                className="sm:hidden flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-full text-[11px] font-bold"
              >
                <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                <span className="truncate max-w-[100px]">
                  {currentLocation ? (currentLocation.suburb || currentLocation.city) : 'Location'}
                </span>
              </button>

              {/* Cart Pill */}
              <button
                id="groceries-cart-pill"
                onClick={() => setActiveTab('cart')}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-full text-xs font-black transition-all shadow-xs relative"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">Cart</span>
                {totalCartCount > 0 && (
                  <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[10px] font-black shadow-xs">
                    {totalCartCount}
                  </span>
                )}
              </button>

              {/* Account Button */}
              <button
                id="groceries-account-btn"
                onClick={() => {
                  if (user) {
                    setActiveTab('account');
                  } else {
                    setAuthModalOpen(true);
                  }
                }}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                title={user ? user.displayName : 'Sign In'}
              >
                <User className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Bar with Instant Results */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="groceries-search-input"
              type="text"
              placeholder="Search farm fresh vegetables, fruits, meats, dairy, teff, pantry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 sm:py-3 bg-slate-100 rounded-2xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Tag Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            <button
              onClick={() => { setSelectedCategory('All'); setOnlyDeals(false); }}
              className={`px-3 py-1 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedCategory === 'All' && !onlyDeals
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Items
            </button>
            <button
              onClick={() => setOnlyDeals(!onlyDeals)}
              className={`px-3 py-1 rounded-xl font-bold whitespace-nowrap flex items-center gap-1 transition-all ${
                onlyDeals
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
              }`}
            >
              <Tag className="w-3 h-3" />
              <span>Deals Only ({dealProducts.length})</span>
            </button>
            {['Vegetables', 'Fruit', 'Meat', 'Dairy', 'Eggs', 'Rice & Grains', 'Pantry'].map(cat => (
              <button
                key={cat}
                onClick={() => { setSelectedCategory(cat); setOnlyDeals(false); }}
                className={`px-3 py-1 rounded-xl font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat && !onlyDeals
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        
        {/* Promotional Banner */}
        {selectedCategory === 'All' && !searchQuery && !onlyDeals && (
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-lg p-6 sm:p-8">
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <div className="relative z-10 max-w-lg space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/30 border border-emerald-400/30 text-emerald-300 font-black text-xs rounded-xl backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                FARM DIRECT • SAME-DAY DELIVERY
              </span>
              <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight leading-tight">
                From Thought to Creation.
              </h1>
              <p className="text-sm text-emerald-100 font-normal leading-relaxed">
                Shop crisp vegetables, ripe seasonal fruits, grade-A meats, whole teff grains, and local essentials delivered cold-chain to your door.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => setSelectedCategory('Vegetables')}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5"
                >
                  Explore Fresh Produce
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setOnlyDeals(true)}
                  className="px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs rounded-xl transition-all backdrop-blur-md"
                >
                  Weekly Super Deals
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 1. GROCERY CATEGORIES CAROUSEL / GRID */}
        <section aria-label="Grocery Categories">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 font-display">
                Grocery Categories
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Tap to filter farm-fresh produce and local store selections
              </p>
            </div>
            {selectedCategory !== 'All' && (
              <button
                onClick={() => setSelectedCategory('All')}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Show All
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 sm:gap-3">
            {groceryCategories.map(cat => {
              const IconComp = getCategoryIcon(cat.name);
              const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <button
                  key={cat.id}
                  id={`groc-cat-${cat.id}`}
                  onClick={() => {
                    setSelectedCategory(isSelected ? 'All' : cat.name);
                    setOnlyDeals(false);
                  }}
                  className={`flex flex-col items-center text-center p-3 rounded-2xl transition-all border ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md scale-102'
                      : 'bg-white text-slate-700 border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/50 shadow-xs'
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-1.5 transition-colors ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-black leading-tight line-clamp-1">
                    {cat.name}
                  </span>
                  <span className={`text-[10px] mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {groceryProducts.filter(p => p.groceryCategory === cat.name || p.category === cat.name).length || 6}+ items
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. NEARBY GROCERY STORES */}
        {selectedCategory === 'All' && !searchQuery && !onlyDeals && (
          <section aria-label="Nearby Grocery Stores">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 font-display">
                  Nearby Grocery Stores
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Verified neighborhood markets and specialty grocery partners
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {groceryStores.map(store => {
                const isFav = favorites.includes(store.id);
                return (
                  <div
                    key={store.id}
                    id={`grocery-store-${store.id}`}
                    onClick={() => setSelectedShop(store)}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all duration-300 flex flex-col group cursor-pointer"
                  >
                    {/* Store Cover Banner */}
                    <div className="h-36 relative bg-slate-100 overflow-hidden">
                      <img
                        src={store.coverUrl || 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=800&auto=format&fit=crop'}
                        alt={store.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(store.id);
                        }}
                        className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-md rounded-full text-slate-400 hover:text-red-500 transition-colors shadow-sm"
                        title="Favorite Store"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                      </button>

                      {/* Store Logo badge */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-2.5">
                        <div className="w-11 h-11 rounded-xl bg-white p-0.5 shadow-md overflow-hidden shrink-0 border border-white">
                          <img
                            src={store.logoUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=200&auto=format&fit=crop'}
                            alt=""
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                        <div className="text-white">
                          <h3 className="font-black text-sm drop-shadow-sm leading-tight line-clamp-1">
                            {store.name}
                          </h3>
                          <span className="text-[11px] text-emerald-300 font-medium drop-shadow-xs flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Verified Market
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Store Information */}
                    <div className="p-4 flex flex-col flex-grow justify-between gap-3">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <div className="flex items-center gap-1 font-black text-slate-900">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{store.rating.toFixed(1)}</span>
                          <span className="text-slate-400 font-normal">({store.reviewCount})</span>
                        </div>
                        <span className="flex items-center gap-1 text-slate-500 font-medium">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {store.pickupEstimatedPrepTime || 25} min
                        </span>
                        <span className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">
                          <Truck className="w-3 h-3" />
                          {currencySymbol}{store.deliveryFee.toFixed(2)}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-400">
                          Min order: <strong className="text-slate-700">{currencySymbol}{(store.minOrder || 0).toFixed(2)}</strong>
                        </span>
                        <span className="font-black text-emerald-700 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                          Browse Store
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. DEALS & SPECIAL OFFERS SECTION */}
        {dealProducts.length > 0 && selectedCategory === 'All' && !searchQuery && (
          <section aria-label="Grocery Deals">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 font-display">
                    Special Grocery Deals
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Limited-time price reductions on pantry and household staples
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOnlyDeals(true)}
                className="text-xs font-black text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                View All Deals
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {dealProducts.slice(0, 4).map(product => (
                <GroceryProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                  onShopClick={handleOpenStore}
                />
              ))}
            </div>
          </section>
        )}

        {/* 4. FRESH HARVEST & LOCAL PRODUCE */}
        {selectedCategory === 'All' && !searchQuery && !onlyDeals && (
          <section aria-label="Fresh Harvest">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 font-display">
                  Fresh Harvest & Daily Produce
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Farm-picked tomatoes, crisp greens, avocados, dairy and meats
                </p>
              </div>
              <button
                onClick={() => setSelectedCategory('Vegetables')}
                className="text-xs font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
              >
                See All Fresh
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {freshProducts.slice(0, 4).map(product => (
                <GroceryProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                  onShopClick={handleOpenStore}
                />
              ))}
            </div>
          </section>
        )}

        {/* 5. FILTERED PRODUCTS / SEARCH RESULTS / ALL PRODUCTS */}
        <section aria-label="Grocery Products Listing">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 font-display">
                {searchQuery
                  ? `Search results for "${searchQuery}"`
                  : onlyDeals
                  ? 'All Discounted Deals'
                  : selectedCategory !== 'All'
                  ? `${selectedCategory} Products`
                  : 'Popular Grocery Products'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Showing {filteredProducts.length} items with live stock verification
              </p>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xs max-w-lg mx-auto">
              <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900 font-display mb-2">
                NO SERVICES AVAILABLE IN THIS AREA YET
              </h3>
              <p className="text-sm font-medium text-slate-500 mb-6">
                No grocery stores or fresh products found serving {currentLocation?.city || 'this area'}, {currentLocation?.country || currentLocation?.countryCode}. Please change your delivery location or reset filters.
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
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setOnlyDeals(false);
                  }}
                  className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black shadow-xs hover:bg-slate-800 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {filteredProducts.map(product => (
                <GroceryProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                  onShopClick={handleOpenStore}
                />
              ))}
            </div>
          )}
        </section>

        {/* 6. RECOMMENDED PRODUCTS */}
        {selectedCategory === 'All' && !searchQuery && !onlyDeals && (
          <section aria-label="Recommended For You" className="pt-4 border-t border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 font-display">
                  Recommended For Your Basket
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Frequently bundled ingredients and pantry staples
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {recommendedProducts.map(product => (
                <GroceryProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                  onShopClick={handleOpenStore}
                />
              ))}
            </div>
          </section>
        )}

      </main>

      {/* MODAL: Grocery Product Details */}
      {selectedProduct && (
        <GroceryProductDetailModal
          product={selectedProduct}
          shop={shops.find(s => s.id === selectedProduct.shopId)}
          onClose={() => setSelectedProduct(null)}
          onShopClick={(shopId) => {
            setSelectedProduct(null);
            handleOpenStore(shopId);
          }}
        />
      )}

      {/* MODAL: Grocery Storefront View */}
      {selectedShop && (
        <GroceryStorefrontModal
          shop={selectedShop}
          onClose={() => setSelectedShop(null)}
          onSelectProduct={(prod) => {
            setSelectedProduct(prod);
          }}
        />
      )}

    </div>
  );
};
