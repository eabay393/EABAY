import React, { useState, useMemo } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  BedDouble,
  Star,
  SlidersHorizontal,
  Heart,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Tag,
  ArrowRight,
  TrendingUp,
  Award,
  Clock,
  Compass,
  Building,
  DollarSign,
  X
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { Hotel, Room } from '../types';
import { HotelDetailModal } from '../components/hotel/HotelDetailModal';
import { HotelCustomerBookingsModal } from '../components/hotel/HotelCustomerBookingsModal';
import { checkRoomAvailability, calculateNights } from '../utils/hotelAvailability';

interface HotelsViewProps {
  onOpenOwnerDashboard?: () => void;
}

export const HotelsView: React.FC<HotelsViewProps> = ({ onOpenOwnerDashboard }) => {
  const {
    hotels,
    rooms,
    hotelBookings,
    hotelFavorites,
    toggleHotelFavorite,
    hotelPromotions,
    currentLocation,
    user,
    language
  } = useAppStore();
  const { t } = useTranslation(language);

  // Search parameters
  const defaultDatePlus = (days: number) => new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState(() => defaultDatePlus(7));
  const [checkOut, setCheckOut] = useState(() => defaultDatePlus(10));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomsCount, setRoomsCount] = useState(1);

  // Filters
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [selectedAmenity, setSelectedAmenity] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'RECOMMENDED' | 'PRICE_LOW' | 'PRICE_HIGH' | 'RATING' | 'POPULAR'>('RECOMMENDED');
  const [onlyFreeCancellation, setOnlyFreeCancellation] = useState(false);

  // Modals
  const [selectedHotelForModal, setSelectedHotelForModal] = useState<Hotel | null>(null);
  const [isMyBookingsOpen, setIsMyBookingsOpen] = useState(false);
  const [showMobileFilterModal, setShowMobileFilterModal] = useState(false);

  // Active & Approved hotels ONLY
  const activeHotels = useMemo(() => {
    return hotels.filter(h => h.status === 'APPROVED');
  }, [hotels]);

  // Destination autocomplete suggestions
  const destinationSuggestions = useMemo(() => {
    const set = new Set<string>();
    activeHotels.forEach(h => {
      set.add(h.location.city);
      set.add(h.location.country);
      if (h.location.region) set.add(h.location.region);
    });
    return Array.from(set);
  }, [activeHotels]);

  // Main filter & search pipeline
  const filteredHotels = useMemo(() => {
    return activeHotels.filter((h) => {
      // 1. Destination / text search
      if (destination.trim()) {
        const q = destination.toLowerCase().trim();
        const matchesLocation =
          h.name.toLowerCase().includes(q) ||
          h.location.city.toLowerCase().includes(q) ||
          h.location.country.toLowerCase().includes(q) ||
          (h.location.region && h.location.region.toLowerCase().includes(q)) ||
          (h.location.district && h.location.district.toLowerCase().includes(q)) ||
          (h.location.town && h.location.town.toLowerCase().includes(q));

        if (!matchesLocation) return false;
      }

      // 2. Hotel type filter
      if (selectedType !== 'ALL' && h.hotelType !== selectedType) {
        return false;
      }

      // 3. Star rating
      if (minRating > 0 && h.starRating < minRating) {
        return false;
      }

      // 4. Price ceiling
      if (h.startingPrice > maxPrice) {
        return false;
      }

      // 5. Amenity filter
      if (selectedAmenity !== 'ALL') {
        const hotelAmenities = h.amenities || [];
        if (!hotelAmenities.includes(selectedAmenity)) {
          return false;
        }
      }

      // 6. Free cancellation
      if (onlyFreeCancellation) {
        const policy = h.settings?.defaultCancellationPolicy || '';
        if (!policy.toLowerCase().includes('free')) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'PRICE_LOW') return a.startingPrice - b.startingPrice;
      if (sortBy === 'PRICE_HIGH') return b.startingPrice - a.startingPrice;
      if (sortBy === 'RATING') return b.rating - a.rating;
      if (sortBy === 'POPULAR') return b.reviewCount - a.reviewCount;
      return b.rating - a.rating; // Default recommended
    });
  }, [activeHotels, destination, selectedType, minRating, maxPrice, selectedAmenity, onlyFreeCancellation, sortBy]);

  // Categorized display rows
  const popularHotels = useMemo(() => {
    return [...activeHotels].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
  }, [activeHotels]);

  const dealsHotels = useMemo(() => {
    // Hotels with active promotions
    const promoHotelIds = hotelPromotions.filter(p => p.isActive).map(p => p.hotelId);
    return activeHotels.filter(h => promoHotelIds.includes(h.id));
  }, [activeHotels, hotelPromotions]);

  const nights = calculateNights(checkIn, checkOut);

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      {/* Top Banner / Hero Search Container */}
      <div className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-sm">
        <div className="max-w-7xl mx-auto relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  EABAY Accommodations
                </span>
                {currentLocation && (
                  <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-blue-400" /> Near {currentLocation.city || 'You'}
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white">
                {t('hotels.heroTitle')}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                {t('hotels.heroSubtitle')}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMyBookingsOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 backdrop-blur-sm transition-all"
              >
                <Calendar className="w-4 h-4 text-blue-400" /> {t('hotels.myBookings')}
              </button>

              {user?.role === 'hotel' && onOpenOwnerDashboard && (
                <button
                  onClick={onOpenOwnerDashboard}
                  className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all"
                >
                  <Building className="w-4 h-4" /> Hotel Partner Hub
                </button>
              )}
            </div>
          </div>

          {/* Interactive Search Bar Widget */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-2xl text-slate-900 border border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Destination Input */}
            <div className="lg:col-span-2 relative">
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                {t('hotels.destination')}
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t('hotels.destinationPlaceholder')}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Check-In */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                Check-in
              </label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Check-Out */}
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                Check-out
              </label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Guests & Submit Button */}
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                  Guests
                </label>
                <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <select
                    value={adults}
                    onChange={(e) => setAdults(parseInt(e.target.value) || 1)}
                    className="bg-transparent text-xs font-bold outline-none w-full"
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map(n => (
                      <option key={n} value={n}>{n} Guests</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition-all shrink-0"
              >
                Search
              </button>
            </div>
          </div>

          {/* Quick Destination Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-slate-400 font-bold shrink-0">Popular:</span>
            {destinationSuggestions.slice(0, 6).map((dest) => (
              <button
                key={dest}
                onClick={() => setDestination(dest)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all shrink-0 ${
                  destination.toLowerCase() === dest.toLowerCase()
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                {dest}
              </button>
            ))}
            {destination && (
              <button
                onClick={() => setDestination('')}
                className="text-red-300 hover:text-red-200 text-xs font-bold shrink-0 ml-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Catalog Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        {/* Filter Bar & Sort Controls */}
        <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4 mb-8">
          {/* Hotel Type Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {['ALL', 'Hotel', 'Resort', 'Boutique Hotel', 'Apartment', 'Villa', 'Lodge'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedType === type
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {type === 'ALL' ? 'All Stays' : type}
              </button>
            ))}
          </div>

          {/* Secondary Controls */}
          <div className="flex items-center gap-3">
            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50 text-slate-700 outline-none"
            >
              <option value="RECOMMENDED">Recommended</option>
              <option value="PRICE_LOW">Price: Low to High</option>
              <option value="PRICE_HIGH">Price: High to Low</option>
              <option value="RATING">Highest Rating</option>
              <option value="POPULAR">Most Popular</option>
            </select>

            {/* Mobile / Full Filter Toggle */}
            <button
              onClick={() => setShowMobileFilterModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-700"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>
          </div>
        </div>

        {/* SPECIAL DEALS CAROUSEL (If any deals configured) */}
        {dealsHotels.length > 0 && !destination && (
          <div className="mb-10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1 rounded-lg bg-purple-100 text-purple-700">
                    <Tag className="w-4 h-4" />
                  </span>
                  <h3 className="font-black text-slate-900 text-lg">Exclusive Deals & Offers</h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Special promotional rates for limited stays</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {dealsHotels.slice(0, 3).map((hotel) => (
                <div
                  key={hotel.id}
                  onClick={() => setSelectedHotelForModal(hotel)}
                  className="group bg-white rounded-3xl border border-purple-200 shadow-sm overflow-hidden hover:shadow-lg transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={hotel.coverUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=600&auto=format&fit=crop'}
                      alt={hotel.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-purple-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full shadow-md">
                      Special Offer Active
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-black text-slate-900 text-base">{hotel.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{hotel.location.city}, {hotel.location.country}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-400">From</span>
                        <span className="text-lg font-black text-slate-900 ml-1">${hotel.startingPrice}</span>
                        <span className="text-[10px] text-slate-400"> / night</span>
                      </div>
                      <span className="text-xs font-bold text-purple-700 group-hover:underline">
                        View Deal →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HOTEL SEARCH RESULTS GRID */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900 text-lg">
              {destination ? `Hotels in "${destination}"` : 'All Accommodations'} ({filteredHotels.length})
            </h3>
          </div>

          {filteredHotels.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3 max-w-lg mx-auto">
              <Compass className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="font-black text-slate-800 text-base">NO HOTELS AVAILABLE IN THIS DESTINATION YET</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No hotels matched your selected destination and filters. Try exploring other destinations or resetting filters.
              </p>
              <button
                onClick={() => {
                  setDestination('');
                  setSelectedType('ALL');
                  setMinRating(0);
                  setMaxPrice(1000);
                  setSelectedAmenity('ALL');
                }}
                className="px-5 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl shadow-sm hover:bg-slate-800"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredHotels.map((hotel) => {
                const isFavorited = hotelFavorites.includes(hotel.id);
                const hotelAllRooms = rooms.filter(r => r.hotelId === hotel.id && r.isAvailable !== false);
                const hasRooms = hotelAllRooms.length > 0;

                return (
                  <div
                    key={hotel.id}
                    onClick={() => setSelectedHotelForModal(hotel)}
                    className="group bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer flex flex-col"
                  >
                    {/* Cover Photo */}
                    <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                      <img
                        src={hotel.coverUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800&auto=format&fit=crop'}
                        alt={hotel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                      {/* Property Type Badge */}
                      <div className="absolute top-3 left-3">
                        <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-slate-900/80 text-white backdrop-blur-sm">
                          {hotel.hotelType || 'Hotel'}
                        </span>
                      </div>

                      {/* Favorite Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleHotelFavorite(hotel.id);
                        }}
                        className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md backdrop-blur-sm transition-all"
                        title="Favorite"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            isFavorited ? 'fill-red-500 text-red-500' : 'text-slate-600'
                          }`}
                        />
                      </button>

                      {/* Rating Banner */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                        <div className="flex items-center gap-1 bg-white/95 px-2.5 py-0.5 rounded-lg text-xs font-black text-slate-900 shadow-sm">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{hotel.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-[11px] text-white font-bold drop-shadow-sm">
                          ({hotel.reviewCount} reviews)
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-black text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors">
                            {hotel.name}
                          </h4>
                          <span className="text-xs font-bold text-amber-500 shrink-0">
                            {hotel.starRating}★
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{hotel.location.city}, {hotel.location.country}</span>
                        </div>

                        {/* Amenity Badges */}
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {(hotel.amenities || []).slice(0, 3).map((am, i) => (
                            <span key={i} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                              {am}
                            </span>
                          ))}
                          {(hotel.amenities || []).length > 3 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-400">
                              +{(hotel.amenities || []).length - 3}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Pricing & Booking CTA */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block">From</span>
                          <span className="text-lg font-black text-slate-900">${hotel.startingPrice}</span>
                          <span className="text-[10px] text-slate-400 font-bold"> / night</span>
                        </div>

                        <span className="px-4 py-2 bg-blue-50 text-blue-700 font-bold text-xs rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                          View Rooms →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Hotel Detail Modal */}
      {selectedHotelForModal && (
        <HotelDetailModal
          hotel={selectedHotelForModal}
          rooms={rooms}
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          initialGuests={{ adults, children }}
          onClose={() => setSelectedHotelForModal(null)}
        />
      )}

      {/* Customer Reservations Modal */}
      {isMyBookingsOpen && (
        <HotelCustomerBookingsModal
          onClose={() => setIsMyBookingsOpen(false)}
        />
      )}

      {/* Advanced Filters Modal */}
      {showMobileFilterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-black text-slate-900 text-base">Filter Accommodations</h4>
              <button
                onClick={() => setShowMobileFilterModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Max Price per Night: ${maxPrice}
              </label>
              <input
                type="range"
                min="50"
                max="1200"
                step="25"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Minimum Star Rating</label>
              <div className="flex items-center gap-2">
                {[0, 3, 4, 4.5, 5].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setMinRating(st)}
                    className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${
                      minRating === st
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {st === 0 ? 'Any' : `${st}+ ★`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Popular Amenities</label>
              <select
                value={selectedAmenity}
                onChange={(e) => setSelectedAmenity(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white outline-none"
              >
                <option value="ALL">All Amenities</option>
                <option value="Free Wi-Fi">Free Wi-Fi</option>
                <option value="Swimming Pool">Swimming Pool</option>
                <option value="Spa & Wellness">Spa & Wellness</option>
                <option value="Fitness Center">Fitness Center</option>
                <option value="Airport Shuttle">Airport Shuttle</option>
                <option value="Restaurant">Restaurant</option>
                <option value="Free Parking">Free Parking</option>
              </select>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <input
                type="checkbox"
                id="freeCancelFilter"
                checked={onlyFreeCancellation}
                onChange={(e) => setOnlyFreeCancellation(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600"
              />
              <label htmlFor="freeCancelFilter" className="font-bold text-slate-800">
                Properties with Free Cancellation
              </label>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setMinRating(0);
                  setMaxPrice(1000);
                  setSelectedAmenity('ALL');
                  setOnlyFreeCancellation(false);
                }}
                className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilterModal(false)}
                className="px-5 py-2 bg-blue-600 text-white font-bold rounded-xl"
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
