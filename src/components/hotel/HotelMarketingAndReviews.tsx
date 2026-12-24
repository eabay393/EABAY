import React, { useState } from 'react';
import {
  Star,
  Tag,
  TrendingUp,
  Plus,
  Trash2,
  CheckCircle,
  MessageSquare,
  Calendar,
  Sparkles,
  BarChart3,
  Percent,
  X
} from 'lucide-react';
import {
  HotelReview,
  HotelPromotion,
  HotelBooking,
  Room
} from '../../types';

interface HotelMarketingAndReviewsProps {
  view: 'reviews' | 'promotions' | 'analytics';
  hotelId: string;
  reviews: HotelReview[];
  promotions: HotelPromotion[];
  bookings: HotelBooking[];
  rooms: Room[];
  onReplyReview: (reviewId: string, reply: string) => void;
  onAddPromotion: (promo: HotelPromotion) => void;
  onUpdatePromotion: (id: string, promo: Partial<HotelPromotion>) => void;
  onDeletePromotion: (id: string) => void;
}

export const HotelMarketingAndReviews: React.FC<HotelMarketingAndReviewsProps> = ({
  view,
  hotelId,
  reviews,
  promotions,
  bookings,
  rooms,
  onReplyReview,
  onAddPromotion,
  onUpdatePromotion,
  onDeletePromotion
}) => {
  // Review reply state
  const [replyReviewId, setReplyReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Promotion modal state
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoDiscount, setPromoDiscount] = useState('15');
  const [promoStartDate, setPromoStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [promoEndDate, setPromoEndDate] = useState(() => new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]);
  const [promoMinNights, setPromoMinNights] = useState('2');

  const hotelReviews = reviews.filter(r => r.hotelId === hotelId);
  const hotelPromos = promotions.filter(p => p.hotelId === hotelId);

  // Analytics Metrics
  const activeBookings = bookings.filter(b => b.status !== 'CANCELLED');
  const totalRevenue = activeBookings.reduce((acc, b) => acc + (b.totalAmount || 0), 0);
  const totalNightsBooked = activeBookings.reduce((acc, b) => acc + (b.nights || 1), 0);
  const adr = totalNightsBooked > 0 ? (totalRevenue / totalNightsBooked) : 0;

  const totalRoomUnits = rooms.reduce((acc, r) => acc + (r.totalRooms || 1), 0);
  const availableRoomNights = totalRoomUnits * 30; // 30-day baseline
  const revPar = availableRoomNights > 0 ? (totalRevenue / availableRoomNights) : 0;
  const occupancy = availableRoomNights > 0 ? Math.min(100, Math.round((totalNightsBooked / availableRoomNights) * 100)) : 0;

  const handleSendReply = () => {
    if (!replyReviewId || !replyText.trim()) return;
    onReplyReview(replyReviewId, replyText.trim());
    setReplyReviewId(null);
    setReplyText('');
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const newPromo: HotelPromotion = {
      id: `promo-${Date.now()}`,
      hotelId,
      code: promoCode.trim().toUpperCase(),
      title: promoTitle.trim(),
      discountPercentage: Math.max(1, Math.min(90, parseInt(promoDiscount) || 10)),
      startDate: promoStartDate,
      endDate: promoEndDate,
      minNights: Math.max(1, parseInt(promoMinNights) || 1),
      isActive: true
    };
    onAddPromotion(newPromo);
    setIsPromoModalOpen(false);
    setPromoCode('');
    setPromoTitle('');
  };

  return (
    <div className="space-y-6">
      {/* 1. GUEST REVIEWS */}
      {view === 'reviews' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Guest Ratings & Reviews</h2>
              <p className="text-xs text-slate-500 mt-1">
                Monitor customer sentiment, reply to guest feedback, and foster trust.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {hotelReviews.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center text-slate-400">
                <Star className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-700">No guest reviews submitted yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Reviews are collected automatically from guests after their check-out is completed.
                </p>
              </div>
            ) : (
              hotelReviews.map((rev) => (
                <div key={rev.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 font-black flex items-center justify-center">
                        {rev.userName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 text-sm">{rev.userName}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Verified Stay
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400">
                          Stayed on {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recent'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-50 px-3 py-1 rounded-xl text-amber-800 font-black text-xs">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{rev.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    "{rev.comment}"
                  </p>

                  {/* Owner reply */}
                  {rev.reply ? (
                    <div className="p-4 bg-slate-50 rounded-2xl border-l-4 border-blue-600 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase text-blue-600">Response from Hotel Management</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(rev.reply.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        {rev.reply.comment}
                      </p>
                    </div>
                  ) : (
                    <div>
                      {replyReviewId === rev.id ? (
                        <div className="space-y-2 mt-3 pt-3 border-t border-slate-100">
                          <textarea
                            rows={3}
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a professional, hospitable response..."
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => { setReplyReviewId(null); setReplyText(''); }}
                              className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleSendReply}
                              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-sm"
                            >
                              Publish Reply
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setReplyReviewId(rev.id); setReplyText(''); }}
                          className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 mt-2"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Reply to Guest
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 2. PROMOTIONS & DEALS */}
      {view === 'promotions' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Promotions & Special Deals</h2>
              <p className="text-xs text-slate-500 mt-1">
                Boost seasonal bookings with custom coupon codes and stay discounts.
              </p>
            </div>
            <button
              onClick={() => setIsPromoModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Create Deal
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotelPromos.length === 0 ? (
              <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-100 text-center text-slate-400">
                <Tag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-bold text-slate-700">No active promotions</p>
                <p className="text-xs text-slate-400 mt-1">Create an early-bird or long-stay offer to attract more guests.</p>
              </div>
            ) : (
              hotelPromos.map((promo) => (
                <div key={promo.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-black tracking-wider uppercase px-2.5 py-1 rounded-md bg-purple-100 text-purple-800">
                        {promo.code}
                      </span>
                      <button
                        onClick={() => onUpdatePromotion(promo.id, { isActive: !promo.isActive })}
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                          promo.isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {promo.isActive ? 'Active' : 'Paused'}
                      </button>
                    </div>

                    <h3 className="font-black text-slate-900 text-base mt-3">{promo.title}</h3>
                    <div className="text-2xl font-black text-blue-600 mt-1">
                      {promo.discountPercentage}% OFF
                    </div>

                    <div className="text-xs text-slate-500 space-y-1 mt-3">
                      <div>Min stay: <strong>{promo.minNights} nights</strong></div>
                      <div>Valid: <strong>{promo.startDate}</strong> to <strong>{promo.endDate}</strong></div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                    <button
                      onClick={() => onDeletePromotion(promo.id)}
                      className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove Offer
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 3. ANALYTICS (ADR, RevPAR, Occupancy) */}
      {view === 'analytics' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Hospitality Intelligence & RevPAR</h2>
              <p className="text-xs text-slate-500 mt-1">
                Industry standard hospitality metrics tracking property performance and yield.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">ADR (Average Daily Rate)</span>
              <div className="text-3xl font-black text-slate-900 mt-2">${adr.toFixed(2)}</div>
              <p className="text-[11px] text-slate-500 mt-1">Average rental revenue per paid occupied room</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">RevPAR</span>
              <div className="text-3xl font-black text-blue-600 mt-2">${revPar.toFixed(2)}</div>
              <p className="text-[11px] text-slate-500 mt-1">Revenue per available room unit across 30 days</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Projected Occupancy</span>
              <div className="text-3xl font-black text-emerald-600 mt-2">{occupancy}%</div>
              <p className="text-[11px] text-slate-500 mt-1">Total booked room nights vs total capacity</p>
            </div>
          </div>

          {/* Room Type Performance Breakdown */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-black text-slate-900 text-base">Category Performance Breakdown</h3>
            <div className="divide-y divide-slate-100 text-xs">
              {rooms.map((room) => {
                const roomBookings = bookings.filter(b => b.roomId === room.id && b.status !== 'CANCELLED');
                const roomRevenue = roomBookings.reduce((acc, b) => acc + (b.totalAmount || 0), 0);
                const roomNights = roomBookings.reduce((acc, b) => acc + (b.nights || 1), 0);

                return (
                  <div key={room.id} className="py-3 flex items-center justify-between">
                    <div>
                      <span className="font-black text-slate-900">{room.name}</span>
                      <span className="text-slate-400 block text-[11px]">
                        {roomBookings.length} bookings • {roomNights} nights
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-slate-900 block">${roomRevenue.toFixed(2)}</span>
                      <span className="text-slate-400 text-[10px]">Rate: ${room.price}/night</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Create Promotion Modal */}
      {isPromoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-slate-900 text-base">Create Special Promotion</h3>
              <button
                onClick={() => setIsPromoModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePromo} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Promotion Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SUMMER25"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl uppercase font-mono font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deal Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Sunshine Getaway"
                  value={promoTitle}
                  onChange={(e) => setPromoTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Discount (%) *</label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    required
                    value={promoDiscount}
                    onChange={(e) => setPromoDiscount(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Min Nights</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={promoMinNights}
                    onChange={(e) => setPromoMinNights(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={promoStartDate}
                    onChange={(e) => setPromoStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={promoEndDate}
                    onChange={(e) => setPromoEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPromoModalOpen(false)}
                  className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md"
                >
                  Publish Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
