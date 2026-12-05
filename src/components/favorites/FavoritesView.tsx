import React, { useState, useMemo } from 'react';
import { 
  Heart, 
  Trash2, 
  Star, 
  MapPin, 
  Utensils, 
  ShoppingBag, 
  Store, 
  Hotel, 
  Wrench, 
  Printer, 
  Briefcase, 
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { FavoriteItem, FavoriteTargetType } from '../../types';
import { favoritesService } from '../../lib/favorites/favoritesService';
import { useAppStore } from '../../store/useAppStore';

const CATEGORY_TABS: { id: FavoriteTargetType | 'ALL'; label: string; icon: React.ElementType }[] = [
  { id: 'ALL', label: 'All Items', icon: Sparkles },
  { id: 'RESTAURANT', label: 'Restaurants', icon: Utensils },
  { id: 'PRODUCT', label: 'Products', icon: ShoppingBag },
  { id: 'SHOP', label: 'Shops', icon: Store },
  { id: 'HOTEL', label: 'Hotels', icon: Hotel },
  { id: 'SERVICE', label: 'Services', icon: Wrench },
  { id: 'PRINTING', label: 'Printing', icon: Printer },
  { id: 'JOB', label: 'Jobs', icon: Briefcase }
];

export const FavoritesView: React.FC = () => {
  const { 
    user, 
    setActiveTab, 
    setSelectedRestaurantId, 
    setSelectedShopId, 
    setSelectedProductId, 
    setSelectedHotelId 
  } = useAppStore();

  const [activeCategory, setActiveCategory] = useState<FavoriteTargetType | 'ALL'>('ALL');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const favoritesList = useMemo(() => {
    if (!user) return [];
    return favoritesService.getFavoritesForUser(user.uid, activeCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, activeCategory, refreshTrigger]);

  const handleRemove = (favId: string) => {
    if (!user) return;
    favoritesService.removeFavorite(user.uid, favId);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleOpenItem = (item: FavoriteItem) => {
    switch (item.targetType) {
      case 'RESTAURANT':
        setSelectedRestaurantId(item.targetId);
        setActiveTab('restaurant_details');
        break;
      case 'SHOP':
      case 'GROCERY':
        setSelectedShopId(item.targetId);
        setActiveTab('shop');
        break;
      case 'PRODUCT':
        setSelectedProductId(item.targetId);
        setActiveTab('shop');
        break;
      case 'HOTEL':
        setSelectedHotelId(item.targetId);
        setActiveTab('hotels');
        break;
      case 'SERVICE':
        setActiveTab('services');
        break;
      case 'PRINTING':
        setActiveTab('printing');
        break;
      case 'JOB':
        setActiveTab('jobs');
        break;
      default:
        setActiveTab('home');
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center border border-slate-100 shadow-sm">
        <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="text-lg font-black text-slate-900 mb-1">Sign in to view your Favorites</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Save your top restaurants, artisan items, hotel suites, and services for fast one-click access.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORY_TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black shrink-0 transition-all ${
                isActive 
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Favorites List Grid */}
      {favoritesList.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm space-y-3">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-400 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <h4 className="text-lg font-black text-slate-900">No Favorites in this Category</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any restaurant, product, shop, or hotel across EABAY to save it here!
          </p>
          <button
            onClick={() => setActiveTab('food')}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors inline-block"
          >
            Explore EABAY
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {favoritesList.map(item => (
            <div 
              key={item.id}
              className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md hover:border-emerald-200 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-40 bg-slate-100 overflow-hidden">
                  <img 
                    src={item.targetImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop&q=80'} 
                    alt={item.targetName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  
                  {/* Category Badge */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur text-white text-[10px] font-black uppercase tracking-wider">
                    {item.targetType}
                  </span>

                  {/* Remove Favorite Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(item.id);
                    }}
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-red-500 hover:bg-white hover:text-red-700 shadow-sm transition-all"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h5 className="font-black text-slate-900 text-base leading-tight group-hover:text-emerald-600 transition-colors">
                      {item.targetName}
                    </h5>
                    {item.targetRating && (
                      <span className="flex items-center gap-1 text-xs font-black text-slate-800 bg-slate-50 px-2 py-0.5 rounded-lg shrink-0 border border-slate-100">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {item.targetRating.toFixed(1)}
                      </span>
                    )}
                  </div>

                  {item.targetSubtitle && (
                    <p className="text-xs text-slate-500 font-medium line-clamp-1">
                      {item.targetSubtitle}
                    </p>
                  )}

                  {item.location && (
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </p>
                  )}

                  {item.targetPrice && (
                    <p className="text-sm font-black text-emerald-600 pt-1">
                      {item.currency || '$'}{item.targetPrice.toFixed(2)}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-4 pb-4 pt-1">
                <button
                  onClick={() => handleOpenItem(item)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold text-xs border border-slate-200 hover:border-emerald-200 transition-all"
                >
                  <span>Open Item</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
