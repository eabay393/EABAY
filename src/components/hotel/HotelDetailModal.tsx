import React, { useState } from 'react';
import {
  X,
  Star,
  MapPin,
  Phone,
  Mail,
  Globe,
  Share2,
  Heart,
  ShieldCheck,
  Clock,
  BedDouble,
  Users,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Hotel, Room } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { checkRoomAvailability, calculateNights } from '../../utils/hotelAvailability';
import { HotelBookingModal } from './HotelBookingModal';

interface HotelDetailModalProps {
  hotel: Hotel;
  rooms: Room[];
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: { adults: number; children: number };
  onClose: () => void;
}

export const HotelDetailModal: React.FC<HotelDetailModalProps> = ({
  hotel,
  rooms,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  onClose
}) => {
  const {
    hotelBookings,
    hotelFavorites,
    toggleHotelFavorite,
    hotelReviews
  } = useAppStore();

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<Room | null>(null);

  // Real-time interactive dates & guests selection state
  const defaultDatePlus = (days: number) => new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
  const [checkIn, setCheckIn] = useState<string>(() => initialCheckIn || defaultDatePlus(7));
  const [checkOut, setCheckOut] = useState<string>(() => initialCheckOut || defaultDatePlus(10));
  const [adults, setAdults] = useState<number>(initialGuests?.adults || 2);
  const [children, setChildren] = useState<number>(initialGuests?.children || 0);
  const [onlyFittingRooms, setOnlyFittingRooms] = useState<boolean>(false);

  const isFavorited = hotelFavorites.includes(hotel.id);
  const hotelRooms = rooms.filter(r => r.hotelId === hotel.id && r.isAvailable !== false);
  const reviews = hotelReviews.filter(r => r.hotelId === hotel.id);

  // Gallery photos
  const photos = hotel.photos && hotel.photos.length > 0
    ? hotel.photos
    : [hotel.coverUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop'];

  const totalGuests = Math.max(1, adults + children);
  const nights = calculateNights(checkIn, checkOut);

  // Filter rooms based on real-time parameters
  const availableRoomsList = hotelRooms.filter((r) => {
    if (onlyFittingRooms && (r.capacity || 2) < totalGuests) {
      return false;
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-4xl max-h-[94vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Top Floating Controls */}
        <div className="relative">
          {/* Main Photo Viewer */}
          <div className="relative h-64 sm:h-80 md:h-96 w-full bg-slate-900 overflow-hidden">
            <img
              src={photos[activePhotoIdx]}
              alt={hotel.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none" />

            {/* Top Buttons */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
              <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-slate-900/80 text-white backdrop-blur-sm border border-white/20">
                {hotel.hotelType || 'Luxury Property'}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleHotelFavorite(hotel.id)}
                  className="p-2.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 backdrop-blur-sm transition-all"
                  title="Save to Favorites"
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                </button>
                <button
                  onClick={onClose}
                  className="p-2.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 backdrop-blur-sm transition-all"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Photo Navigation */}
            {photos.length > 1 && (
              <>
                <button
                  onClick={() => setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/70 backdrop-blur-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setActivePhotoIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/70 backdrop-blur-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-4 flex gap-1.5 z-10">
                  {photos.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        activePhotoIdx === idx ? 'w-6 bg-white' : 'w-2 bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Bottom Title Overlay */}
            <div className="absolute bottom-4 left-4 right-4 z-10 text-white">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex items-center gap-1 text-amber-400 text-xs font-black bg-black/40 px-2.5 py-0.5 rounded-lg backdrop-blur-sm">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{hotel.rating.toFixed(1)}</span>
                  <span className="text-white/80 font-normal">({hotel.reviewCount} reviews)</span>
                </div>
                <span className="text-xs font-bold text-white/80 bg-black/40 px-2 py-0.5 rounded-lg backdrop-blur-sm">
                  {hotel.starRating} Stars
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black font-display tracking-tight text-white drop-shadow-md">
                {hotel.name}
              </h2>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-8">
          {/* Location & Contact Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-900 text-xs sm:text-sm block">
                  {hotel.location.address}, {hotel.location.city}
                </span>
                <span className="text-xs text-slate-500">
                  {hotel.location.region}, {hotel.location.country}
                </span>
              </div>
            </div>

            {/* Direct Contact Links */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              {hotel.contactDetails?.phone && (
                <a
                  href={`tel:${hotel.contactDetails.phone}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-xl border border-slate-200 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-blue-600" /> Call Front Desk
                </a>
              )}
              {hotel.contactDetails?.email && (
                <a
                  href={`mailto:${hotel.contactDetails.email}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-xl border border-slate-200 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-blue-600" /> Email
                </a>
              )}
              {hotel.contactDetails?.website && (
                <a
                  href={hotel.contactDetails.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-xl border border-slate-200 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-600" /> Website
                </a>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-black text-slate-900 text-base mb-2">About the Property</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {hotel.description || 'Experience world-class hospitality and unforgettable luxury.'}
            </p>
          </div>

          {/* Amenities Grid */}
          <div>
            <h3 className="font-black text-slate-900 text-base mb-3">Property Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {(hotel.amenities || []).map((amenity, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate">{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Operating Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
            <div>
              <span className="font-black text-slate-900 block mb-1">Check-in & Check-out Policies</span>
              <div className="space-y-1 text-slate-600">
                <div>Check-in: <strong>From {hotel.operatingInfo?.checkInTime || '14:00'}</strong></div>
                <div>Check-out: <strong>Until {hotel.operatingInfo?.checkOutTime || '11:00'}</strong></div>
                <div>Quiet hours: <strong>{hotel.operatingInfo?.quietHours || '23:00 - 07:00'}</strong></div>
              </div>
            </div>

            <div>
              <span className="font-black text-slate-900 block mb-1">House Rules</span>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                {(hotel.operatingInfo?.houseRules || ['Non-smoking rooms', 'Valid ID required at check-in']).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Dates & Guest Selection Bar */}
          <div className="bg-slate-50 border border-slate-200 p-4 sm:p-5 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Select Dates & Guests
                </h3>
                <p className="text-xs text-slate-500">
                  Update your stay requirements below to filter room availability and prices in real-time.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                <span>{nights} {nights === 1 ? 'night' : 'nights'}</span>
                <span>•</span>
                <span>{totalGuests} {totalGuests === 1 ? 'guest' : 'guests'}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Check-in</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => {
                    const newCheckIn = e.target.value;
                    setCheckIn(newCheckIn);
                    if (newCheckIn >= checkOut) {
                      const d = new Date(newCheckIn + 'T00:00:00');
                      d.setDate(d.getDate() + 1);
                      setCheckOut(d.toISOString().split('T')[0]);
                    }
                  }}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Check-out</label>
                <input
                  type="date"
                  min={checkIn}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Adults (18+)</label>
                <div className="flex items-center justify-between px-3 py-1.5 bg-white border border-slate-200 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setAdults(Math.max(1, adults - 1))}
                    disabled={adults <= 1}
                    className="w-6 h-6 rounded-lg bg-slate-100 disabled:opacity-40 font-black text-slate-700 hover:bg-slate-200 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="font-black text-slate-800">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults(Math.min(10, adults + 1))}
                    disabled={adults >= 10}
                    className="w-6 h-6 rounded-lg bg-slate-100 disabled:opacity-40 font-black text-slate-700 hover:bg-slate-200 flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Children (0-17)</label>
                <div className="flex items-center justify-between px-3 py-1.5 bg-white border border-slate-200 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setChildren(Math.max(0, children - 1))}
                    disabled={children <= 0}
                    className="w-6 h-6 rounded-lg bg-slate-100 disabled:opacity-40 font-black text-slate-700 hover:bg-slate-200 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="font-black text-slate-800">{children}</span>
                  <button
                    type="button"
                    onClick={() => setChildren(Math.min(6, children + 1))}
                    disabled={children >= 6}
                    className="w-6 h-6 rounded-lg bg-slate-100 disabled:opacity-40 font-black text-slate-700 hover:bg-slate-200 flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="onlyFittingRooms"
                checked={onlyFittingRooms}
                onChange={(e) => setOnlyFittingRooms(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="onlyFittingRooms" className="text-xs font-bold text-slate-700 cursor-pointer">
                Only show rooms that accommodate at least {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'}
              </label>
            </div>
          </div>

          {/* Available Rooms Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-lg">Available Rooms & Suites</h3>
                <p className="text-xs text-slate-500">
                  Showing real-time room availability for {checkIn} to {checkOut} ({nights} {nights === 1 ? 'night' : 'nights'}, {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'})
                </p>
              </div>
              <span className="text-xs font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100">
                {availableRoomsList.length} {availableRoomsList.length === 1 ? 'Option' : 'Options'}
              </span>
            </div>

            <div className="space-y-4">
              {availableRoomsList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="font-bold text-slate-600">No rooms match your search criteria</p>
                  <p className="mt-1">Try adjusting your stay dates or reducing guest count filter to see other options.</p>
                </div>
              ) : (
                availableRoomsList.map((r) => {
                  const avail = checkRoomAvailability(r, hotel, checkIn, checkOut, hotelBookings);
                  const fitsCapacity = (r.capacity || 2) >= totalGuests;
                  const canBook = avail.available && fitsCapacity;
                  const totalPrice = (r.price * Math.max(1, nights)).toFixed(2);
                  const roomPhoto = r.photos?.[0] || 'https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=600&auto=format&fit=crop';

                  return (
                    <div
                      key={r.id}
                      className={`bg-white rounded-2xl border overflow-hidden flex flex-col sm:flex-row transition-shadow ${
                        canBook ? 'border-slate-200 hover:shadow-md' : 'border-slate-200 opacity-80 bg-slate-50/50'
                      }`}
                    >
                      <div className="sm:w-56 h-44 sm:h-auto bg-slate-100 shrink-0 relative">
                        <img
                          src={roomPhoto}
                          alt={r.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-900/80 text-white">
                            {r.roomType}
                          </span>
                          {!fitsCapacity && (
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-amber-500 text-white">
                              Capacity: {r.capacity} max
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-black text-slate-900 text-base">{r.name}</h4>
                              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                                {r.description}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-base font-black text-slate-900 block">${r.price}</span>
                              <span className="text-[10px] text-slate-400 font-bold">/ night</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-medium mt-2">
                            <span className={`flex items-center gap-1 font-bold ${fitsCapacity ? 'text-slate-700' : 'text-amber-700'}`}>
                              <Users className="w-3.5 h-3.5 text-slate-400" /> Max {r.capacity} Guests
                              {!fitsCapacity && ` (${totalGuests} selected)`}
                            </span>
                            <span className="flex items-center gap-1">
                              <BedDouble className="w-3.5 h-3.5 text-slate-400" /> {r.numberOfBeds || 1} {r.bedType}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 mt-2.5">
                            {(r.amenities || []).slice(0, 4).map((am, i) => (
                              <span key={i} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                                {am}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            {!fitsCapacity ? (
                              <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Requires max {r.capacity} guests (you selected {totalGuests})
                              </span>
                            ) : avail.available ? (
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {avail.remainingRooms <= 2
                                  ? `Only ${avail.remainingRooms} room left!`
                                  : 'Available for selected dates'}
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                {avail.reason || 'Sold Out'}
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              Estimated Total: ${totalPrice} for {nights} {nights === 1 ? 'night' : 'nights'}
                            </span>
                          </div>

                          <button
                            onClick={() => setSelectedRoomForBooking(r)}
                            disabled={!canBook}
                            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-sm transition-all"
                          >
                            {!fitsCapacity ? 'Capacity Exceeded' : 'Reserve Room'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Customer Reviews */}
          <div className="space-y-4">
            <h3 className="font-black text-slate-900 text-lg">Guest Reviews ({reviews.length})</h3>
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-xs text-slate-400">No reviews yet for this hotel.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900">{rev.userName}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                          Verified Guest
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-600 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span>{rev.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">"{rev.comment}"</p>
                    {rev.reply && (
                      <div className="p-3 bg-white rounded-xl border border-slate-200 mt-2 text-[11px] text-slate-700">
                        <span className="font-bold text-blue-600 block mb-0.5">Hotel Response:</span>
                        {rev.reply.comment}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Checkout Flow Modal */}
      {selectedRoomForBooking && (
        <HotelBookingModal
          hotel={hotel}
          room={selectedRoomForBooking}
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          initialGuests={{ adults, children }}
          onClose={() => setSelectedRoomForBooking(null)}
          onBookingComplete={() => {
            // Keep open until guest finishes voucher
          }}
        />
      )}
    </div>
  );
};
