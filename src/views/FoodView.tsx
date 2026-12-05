import React, { useState, useEffect } from 'react';
import { ArrowLeft, Search, Filter, MapPin, Star, Clock, Bike, Heart, AlertCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { Restaurant } from '../types';
import { DEMO_RESTAURANTS } from '../data';

export const FoodView: React.FC = () => {
  const { 
    setActiveTab, 
    currentLocation, 
    setSelectedRestaurantId, 
    restaurants: storeRestaurants, 
    language,
    setLocationModalOpen,
    countryConfigs 
  } = useAppStore();
  const { t } = useTranslation(language);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const activeCountryConfig = countryConfigs.find(c => c.code === currentLocation?.countryCode) || countryConfigs[0];
  const currencySymbol = activeCountryConfig?.currencySymbol || '$';

  useEffect(() => {
    setLoading(true);
    // Combine store restaurants (approved or active) with demo fallback
    const allRestaurants = [
      ...storeRestaurants.filter(r => r.status === 'APPROVED' || !r.status),
      ...DEMO_RESTAURANTS.filter(demo => !storeRestaurants.some(sr => sr.id === demo.id))
    ];

    setTimeout(() => {
      if (currentLocation) {
        const filtered = allRestaurants.filter(r => {
          const rCountry = r.location?.countryCode || r.countryCode;
          if (rCountry && currentLocation.countryCode && rCountry !== currentLocation.countryCode) {
            return false;
          }
          if (currentLocation.city && (r.location?.city || r.city)) {
            const rCity = (r.location?.city || r.city || '').toLowerCase();
            const cCity = currentLocation.city.toLowerCase();
            return rCity.includes(cCity) || cCity.includes(rCity);
          }
          return true;
        });
        
        setRestaurants(filtered);
      } else {
        setRestaurants(allRestaurants);
      }
      setLoading(false);
    }, 300);
  }, [currentLocation, storeRestaurants]);

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="pb-24 bg-slate-50 min-h-screen animate-in fade-in duration-500">
      
      {/* Header Area */}
      <div className="bg-white sticky top-0 z-30 border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setActiveTab('home')}
                className="p-2 -ml-2 text-slate-900 hover:bg-slate-100 rounded-full transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex-1">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-display leading-tight">{t('food.title')}</h2>
                <p className="text-xs font-bold text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                  {currentLocation ? `${currentLocation.suburb || currentLocation.city}` : t('location.chooseLocation')}
                </p>
              </div>
              <button className="p-2 bg-slate-100 text-slate-900 rounded-full" title={t('common.filter')}>
                <Filter className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400" />
              </div>
              <input 
                type="text" 
                placeholder={t('header.searchPlaceholder')} 
                className="w-full pl-10 pr-4 py-3 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-emerald-500/50 outline-none text-sm font-medium transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {!currentLocation ? (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 text-center">
            <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-black text-amber-900 mb-2">{t('location.chooseLocation')}</h3>
            <p className="text-sm font-medium text-amber-700">{t('location.searchLocation')}</p>
          </div>
        ) : loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm animate-pulse">
                <div className="h-48 bg-slate-200 rounded-2xl mb-4"></div>
                <div className="flex gap-3 mb-2">
                  <div className="w-12 h-12 rounded-xl bg-slate-200"></div>
                  <div className="flex-1">
                    <div className="h-5 bg-slate-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="flex overflow-x-auto hide-scrollbar gap-2 mb-6 pb-2">
              {[t('common.all'), t('food.african'), t('food.ethiopian'), t('food.fastFood'), t('food.pizza'), t('food.coffee')].map((cat, i) => (
                <button key={i} className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold transition-colors ${i === 0 ? 'bg-[#0F172A] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                  {cat}
                </button>
              ))}
            </div>

            {restaurants.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto mt-6">
                <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 font-display mb-2">
                  NO SERVICES AVAILABLE IN THIS AREA YET
                </h3>
                <p className="text-sm font-medium text-slate-500 mb-6">
                  We could not find any restaurants currently serving {currentLocation?.city || 'this area'}, {currentLocation?.country || currentLocation?.countryCode}. Please change your location to explore other service areas.
                </p>
                <button
                  onClick={() => setLocationModalOpen(true)}
                  className="px-6 py-3 bg-emerald-600 text-white font-black text-sm rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  Change Location
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {restaurants.map(restaurant => (
                  <div 
                    key={restaurant.id} 
                    onClick={() => setSelectedRestaurantId(restaurant.id)}
                    className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-10px_rgba(0,0,0,0.1)] transition-all group cursor-pointer"
                  >
                    {/* Cover Image */}
                    <div className="relative h-48 bg-slate-100 overflow-hidden">
                      <img src={restaurant.coverUrl} alt={restaurant.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      
                      {/* Favorite Button */}
                      <button 
                        onClick={(e) => toggleFavorite(e, restaurant.id)}
                        className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full text-slate-400 hover:text-red-500 transition-colors shadow-sm z-10"
                      >
                        <Heart className={`w-4 h-4 ${favorites[restaurant.id] ? 'fill-red-500 text-red-500' : ''}`} />
                      </button>

                      {/* Delivery Time Badge */}
                      <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur px-3 py-1.5 rounded-xl text-xs font-black text-slate-900 shadow-sm flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        {restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} min
                      </div>

                      {!restaurant.isOpen && (
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center z-0">
                          <span className="bg-white px-4 py-2 rounded-xl font-black text-sm text-slate-900 shadow-lg">{t('food.closed').toUpperCase()}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="p-4 relative">
                      {/* Logo Overlay */}
                      {restaurant.logoUrl && (
                        <div className="absolute -top-8 left-4 w-16 h-16 rounded-2xl border-4 border-white shadow-sm overflow-hidden bg-white z-10">
                          <img src={restaurant.logoUrl} alt="" className="w-full h-full object-cover" />
                        </div>
                      )}
                      
                      <div className={`${restaurant.logoUrl ? 'mt-8' : ''}`}>
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-black text-lg text-slate-900 leading-tight">{restaurant.name}</h3>
                          <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span className="text-xs font-black text-amber-700">{restaurant.rating?.toFixed(1) || 'NEW'}</span>
                          </div>
                        </div>
                        
                        <p className="text-xs font-bold text-slate-500 truncate mb-4">
                          {restaurant.cuisine.join(' • ')}
                        </p>
                      </div>
                      
                      {/* Footer Details */}
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-slate-600">
                          <Bike className="w-4 h-4 text-slate-400" />
                          <span>{restaurant.deliveryFee === 0 ? 'Free Delivery' : `${currencySymbol}${restaurant.deliveryFee.toFixed(2)}`}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-bold text-slate-400">
                          <span>Min. {currencySymbol}{restaurant.minOrder || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
