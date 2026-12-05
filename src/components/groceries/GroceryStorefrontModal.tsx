import React, { useState, useMemo } from 'react';
import { 
  X, Star, MapPin, Clock, Truck, ShieldCheck, Search, Phone, 
  MessageSquare, ShoppingBag, ArrowRight, Heart 
} from 'lucide-react';
import { Shop, Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { GroceryProductCard } from './GroceryProductCard';

interface GroceryStorefrontModalProps {
  shop: Shop;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const GroceryStorefrontModal: React.FC<GroceryStorefrontModalProps> = ({
  shop,
  onClose,
  onSelectProduct
}) => {
  const { products, currentLocation, cart, setActiveTab, favorites, toggleFavorite } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';
  const isFavorite = favorites.includes(shop.id);

  // Filter products for this shop
  const shopProducts = useMemo(() => {
    return products.filter(p => p.shopId === shop.id && p.status !== 'ARCHIVED');
  }, [products, shop.id]);

  // Extract categories for this shop
  const shopCategories = useMemo(() => {
    const cats = new Set<string>();
    shopProducts.forEach(p => {
      if (p.groceryCategory) cats.add(p.groceryCategory);
      else if (p.category) cats.add(p.category);
    });
    return ['All', ...Array.from(cats)];
  }, [shopProducts]);

  // Filtered products based on search & category
  const filteredProducts = useMemo(() => {
    return shopProducts.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const itemCat = p.groceryCategory || p.category;
      const matchesCategory = selectedCategory === 'All' || itemCat === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [shopProducts, searchQuery, selectedCategory]);

  // Items from this shop currently in cart
  const shopCartItems = cart.filter(item => item.shopId === shop.id);
  const shopCartTotal = shopCartItems.reduce((sum, item) => sum + item.itemTotal, 0);
  const shopCartCount = shopCartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleWhatsApp = () => {
    const phone = shop.phone ? shop.phone.replace(/[^0-9]/g, '') : '27110000000';
    const msg = encodeURIComponent(`Hello ${shop.name}, I am browsing your store on EABAY Groceries and have a question regarding an order.`);
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  const handleCall = () => {
    if (shop.phone) {
      window.location.href = `tel:${shop.phone}`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-4xl h-full sm:h-[92vh] sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col my-auto relative animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Cover Banner */}
        <div className="relative h-44 sm:h-56 bg-slate-800 shrink-0">
          <img
            src={shop.coverUrl || 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=1200&auto=format&fit=crop'}
            alt={shop.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-black/20" />

          {/* Top floating controls */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            <span className="px-3 py-1 bg-emerald-600/90 backdrop-blur-md text-white font-black text-xs rounded-xl shadow-sm">
              {shop.storeType || 'GROCERY'} STORE
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleFavorite(shop.id)}
                className="p-2.5 bg-white/90 backdrop-blur-md text-slate-700 hover:text-red-500 rounded-full transition-all shadow-md"
                title="Favorite Store"
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="p-2.5 bg-white/90 backdrop-blur-md text-slate-700 hover:text-slate-900 rounded-full transition-all shadow-md"
                title="Close Storefront"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Store identity badge on banner */}
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3 text-white">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-1 shadow-xl overflow-hidden shrink-0 border-2 border-white">
                <img
                  src={shop.logoUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=300&auto=format&fit=crop'}
                  alt={shop.name}
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-2xl font-black font-display text-white leading-tight drop-shadow-md">
                    {shop.name}
                  </h1>
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 drop-shadow" />
                </div>
                <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-1 mt-0.5 drop-shadow">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  {shop.address ? `${shop.address}, ` : ''}{shop.city}
                </p>
              </div>
            </div>

            {/* Rating pill */}
            <div className="bg-white/90 backdrop-blur-md text-slate-900 px-3 py-1.5 rounded-2xl font-black text-xs flex items-center gap-1 shadow-md shrink-0">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{shop.rating.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({shop.reviewCount})</span>
            </div>
          </div>
        </div>

        {/* Store Metrics & Contact Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-600 font-medium">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-600" />
              Delivery: <strong className="text-slate-900">{currencySymbol}{shop.deliveryFee.toFixed(2)}</strong>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-600" />
              Estimated: <strong className="text-slate-900">{shop.pickupEstimatedPrepTime || 25} min</strong>
            </span>
            <span>•</span>
            <span>
              Min order: <strong className="text-slate-900">{currencySymbol}{(shop.minOrder || 0).toFixed(2)}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleWhatsApp}
              className="px-3 py-1.5 bg-[#25D366] text-white rounded-xl font-bold flex items-center gap-1.5 hover:bg-[#20be5b] transition-colors shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              WhatsApp
            </button>
            <button
              onClick={handleCall}
              className="px-3 py-1.5 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-1.5 hover:bg-slate-800 transition-colors shadow-xs"
            >
              <Phone className="w-3.5 h-3.5" />
              Call
            </button>
          </div>
        </div>

        {/* Store Product Search & Categories */}
        <div className="p-4 border-b border-slate-100 bg-white space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search in ${shop.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {shopCategories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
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

        {/* Store Products Grid */}
        <div className="flex-grow overflow-y-auto p-4 sm:p-6 bg-slate-50">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/80 p-8">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-black text-slate-900 mb-1">No products found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                We couldn't find items matching "{searchQuery}". Try searching for something else or switch category.
              </p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {filteredProducts.map(product => (
                <GroceryProductCard
                  key={product.id}
                  product={product}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sticky Cart Bar for Store if items added */}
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
              onClick={() => {
                onClose();
                setActiveTab('cart');
              }}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all"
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
