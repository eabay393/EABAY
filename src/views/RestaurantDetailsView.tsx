import React, { useState, useMemo } from 'react';
import { ArrowLeft, Heart, Star, Clock, MapPin, Phone, MessageCircle, MessageSquare, Info, Plus, Percent, Sparkles, Globe, ExternalLink } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS, DEMO_MENU_ITEMS } from '../data';
import { FoodItemModal } from './FoodItemModal';
import { ReviewsSection } from '../components/reviews/ReviewsSection';
import { favoritesService } from '../lib/favorites/favoritesService';
import { promotionService } from '../lib/promotions/promotionService';

export const RestaurantDetailsView: React.FC = () => {
  const { 
    selectedRestaurantId, 
    setSelectedRestaurantId, 
    currentLocation, 
    user,
    setAuthModalOpen,
    restaurants: storeRestaurants, 
    menuItems: storeMenuItems 
  } = useAppStore();
  const [selectedFoodId, setSelectedFoodId] = useState<string | null>(null);
  
  const restaurant = storeRestaurants.find(r => r.id === selectedRestaurantId) || DEMO_RESTAURANTS.find(r => r.id === selectedRestaurantId);
  const allMenuItems = [...storeMenuItems, ...DEMO_MENU_ITEMS.filter(demo => !storeMenuItems.some(sm => sm.id === demo.id))];
  const menuItems = allMenuItems.filter(m => m.restaurantId === selectedRestaurantId);
  
  const categories = Array.from(new Set(menuItems.map(m => m.category)));
  const menuByCategory = categories.map(cat => ({
    category: cat,
    items: menuItems.filter(m => m.category === cat)
  }));

  const isFavorite = useMemo(() => {
    if (!user || !restaurant) return false;
    return favoritesService.isFavorite(user.uid, 'RESTAURANT', restaurant.id);
  }, [user, restaurant]);

  // Restaurant Promotions
  const restaurantPromotions = useMemo(() => {
    if (!restaurant) return [];
    return promotionService.getPromotionsForBusiness(restaurant.id).filter(p => p.isActive);
  }, [restaurant]);

  if (!restaurant) return <div>Restaurant not found</div>;

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const handleToggleFavorite = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    favoritesService.toggleFavorite(user.uid, {
      targetType: 'RESTAURANT',
      targetId: restaurant.id,
      targetName: restaurant.name,
      targetSubtitle: Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(' • ') : (restaurant.cuisine || 'African & Local Cuisine'),
      targetImage: restaurant.coverUrl,
      targetRating: restaurant.rating,
      location: restaurant.location?.city || 'Local'
    });
  };

  return (
    <div className="pb-24 bg-slate-50 min-h-screen animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="relative h-64 bg-slate-900">
        <img src={restaurant.coverUrl} alt={restaurant.name} className="w-full h-full object-cover opacity-60" />
        
        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-center z-10">
          <button 
            onClick={() => setSelectedRestaurantId(null)}
            className="p-2 bg-white/20 backdrop-blur rounded-full text-white hover:bg-white/30 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={handleToggleFavorite}
            className="p-2 bg-white/20 backdrop-blur rounded-full text-white hover:bg-white/30 transition-colors"
          >
            <Heart className={`w-6 h-6 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-12 relative z-20">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
          <div className="flex gap-4 items-start mb-4">
            <div className="w-20 h-20 rounded-2xl border-4 border-white shadow-sm overflow-hidden bg-white shrink-0">
              <img src={restaurant.logoUrl} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 pt-2">
              <h1 className="text-2xl font-black text-slate-900 leading-tight mb-1">{restaurant.name}</h1>
              <p className="text-sm font-bold text-slate-500">
                {Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(' • ') : (restaurant.cuisine || 'African & Local Cuisine')}
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-slate-100 mb-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-1 mb-1">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span className="font-black text-slate-900">{restaurant.rating}</span>
              </div>
              <span className="text-xs font-bold text-slate-500">{restaurant.reviewCount}+ Ratings</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1 mb-1 text-slate-900">
                <Clock className="w-4 h-4" />
                <span className="font-black">{restaurant.deliveryTimeMin}-{restaurant.deliveryTimeMax} min</span>
              </div>
              <span className="text-xs font-bold text-slate-500">Delivery Time</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1 mb-1 text-slate-900">
                <MapPin className="w-4 h-4" />
                <span className="font-black">2.4 km</span>
              </div>
              <span className="text-xs font-bold text-slate-500">Distance</span>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1 mb-1 text-slate-900">
                <Info className="w-4 h-4" />
                <span className="font-black">{currencySymbol}{restaurant.deliveryFee}</span>
              </div>
              <span className="text-xs font-bold text-slate-500">Delivery Fee</span>
            </div>
          </div>

          {/* Active Promotions on Restaurant Page */}
          {restaurantPromotions.length > 0 && (
            <div className="mb-4 space-y-2">
              {restaurantPromotions.map(promo => (
                <div key={promo.id} className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Percent className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-black text-emerald-900">{promo.title}</span>
                      <p className="text-[11px] text-emerald-700">{promo.description}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white font-black shrink-0">
                    {promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}% OFF` : `${currencySymbol}${promo.discountValue} OFF`}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Configured Contact & WhatsApp Ordering */}
          <div className="space-y-3">
            <a
              href={`https://wa.me/${(restaurant.orderWhatsapp || restaurant.whatsapp || '27732154120').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${restaurant.name}, I would like to order food via WhatsApp from EABAY.`)}`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#25D366] hover:bg-[#1ebd5a] text-white rounded-2xl font-black text-xs shadow-lg shadow-[#25D366]/20 transition-all uppercase tracking-wider cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              ORDER VIA WHATSAPP DIRECT
            </a>

            {restaurant.businessCardUrl && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" /> Verified Merchant Business Card Available
                </span>
                <a 
                  href={restaurant.businessCardUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="px-3 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 transition-colors"
                >
                  View Card
                </a>
              </div>
            )}

            {(restaurant.phone || restaurant.whatsapp || restaurant.website) && (
              <div className="flex flex-wrap gap-2">
                {restaurant.phone && (
                  <a
                    href={`tel:${restaurant.phone}`}
                    className="flex-1 min-w-[120px] flex items-center justify-center gap-2 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-colors shadow-xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                )}

                {restaurant.whatsapp && restaurant.whatsapp !== restaurant.orderWhatsapp && (
                  <a
                    href={`https://wa.me/${restaurant.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${restaurant.name}, I have an inquiry via EABAY.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 min-w-[120px] flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-xs hover:bg-emerald-700 transition-colors shadow-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                )}

                {restaurant.website && (
                  <a
                    href={restaurant.website.startsWith('http') ? restaurant.website : `https://${restaurant.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 min-w-[120px] flex items-center justify-center gap-2 py-2.5 bg-slate-100 text-slate-800 rounded-xl font-bold text-xs hover:bg-slate-200 transition-colors border border-slate-200"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Website
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8 mb-10">
          {menuByCategory.map((group) => (
            <div key={group.category}>
              <h2 className="text-xl font-black text-slate-900 mb-4">{group.category}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {group.items.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => setSelectedFoodId(item.id)}
                    className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex gap-4 cursor-pointer hover:border-emerald-200 hover:shadow-md transition-all group"
                  >
                    <div className="flex-1">
                      <h3 className="font-black text-slate-900 mb-1">{item.name}</h3>
                      <p className="text-sm font-medium text-slate-500 line-clamp-2 mb-3">{item.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-black text-slate-900">{currencySymbol}{item.price.toFixed(2)}</span>
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-900 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                          <Plus className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                    {item.imageUrl && (
                      <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 bg-slate-100">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Customer Reviews Section */}
        <ReviewsSection
          targetType="RESTAURANT"
          targetId={restaurant.id}
          targetName={restaurant.name}
          parentBusinessId={restaurant.id}
        />
      </div>
      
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
