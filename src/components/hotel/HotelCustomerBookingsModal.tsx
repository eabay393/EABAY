import React, { useState } from 'react';
import {
  X,
  CalendarCheck,
  Building,
  BedDouble,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Star,
  Printer,
  ChevronRight,
  Send
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { HotelBooking, HotelReview } from '../../types';

interface HotelCustomerBookingsModalProps {
  onClose: () => void;
}

export const HotelCustomerBookingsModal: React.FC<HotelCustomerBookingsModalProps> = ({ onClose }) => {
  const {
    user,
    hotelBookings,
    cancelHotelBooking,
    addHotelReview
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'ALL' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED'>('ALL');
  const [selectedVoucher, setSelectedVoucher] = useState<HotelBooking | null>(null);

  // Review Modal state
  const [reviewBooking, setReviewBooking] = useState<HotelBooking | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // Cancellation Modal
  const [cancelModalBooking, setCancelModalBooking] = useState<HotelBooking | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Isolate customer bookings
  const myBookings = hotelBookings.filter(
    b => b.customerId === user?.uid || (user?.email && b.customerEmail === user.email)
  );

  const filteredBookings = myBookings.filter((b) => {
    if (activeTab === 'UPCOMING') return b.status === 'CONFIRMED' || b.status === 'PENDING';
    if (activeTab === 'COMPLETED') return b.status === 'CHECKED_OUT' || b.status === 'CHECKED_IN';
    if (activeTab === 'CANCELLED') return b.status === 'CANCELLED';
    return true;
  });

  const handleConfirmCancel = () => {
    if (!cancelModalBooking) return;
    cancelHotelBooking(cancelModalBooking.id, cancelReason || 'Cancelled by guest request', 'CUSTOMER');
    setCancelModalBooking(null);
    setCancelReason('');
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking || !comment.trim()) return;

    const newReview: HotelReview = {
      id: `rev-${Date.now()}`,
      hotelId: reviewBooking.hotelId,
      bookingId: reviewBooking.id,
      userId: user?.uid || 'guest-user',
      userName: user?.name || reviewBooking.customerName || 'Verified Guest',
      rating,
      comment: comment.trim(),
      createdAt: Date.now()
    };

    addHotelReview(newReview);
    setReviewBooking(null);
    setComment('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-black text-slate-900 text-lg">My Hotel Reservations</h3>
            <p className="text-xs text-slate-500">Track upcoming check-ins, view vouchers, and manage your stays.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 p-4 border-b border-slate-100 bg-white">
          {(['ALL', 'UPCOMING', 'COMPLETED', 'CANCELLED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* List of Bookings */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {filteredBookings.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-bold text-slate-700">No reservations in this category</p>
              <p className="text-xs text-slate-400 mt-1">Book your next getaway from the EABAY Hotels search catalog.</p>
            </div>
          ) : (
            filteredBookings.map((booking) => {
              const isConfirmed = booking.status === 'CONFIRMED';
              const isPending = booking.status === 'PENDING';
              const isCheckedIn = booking.status === 'CHECKED_IN';
              const isCheckedOut = booking.status === 'CHECKED_OUT';
              const isCancelled = booking.status === 'CANCELLED';

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:border-blue-200 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-black text-slate-900 text-base">{booking.hotelName}</h4>
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                            isConfirmed
                              ? 'bg-emerald-100 text-emerald-800'
                              : isPending
                              ? 'bg-amber-100 text-amber-800'
                              : isCheckedIn
                              ? 'bg-blue-100 text-blue-800'
                              : isCheckedOut
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 font-mono">Reference: #{booking.id}</span>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-base font-black text-slate-900 block">${booking.totalAmount.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">{booking.paymentMethod}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px]">ROOM</span>
                      <strong className="text-slate-800 truncate block">{booking.roomName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px]">CHECK-IN</span>
                      <strong className="text-slate-800">{booking.checkIn}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px]">CHECK-OUT</span>
                      <strong className="text-slate-800">{booking.checkOut}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px]">GUESTS</span>
                      <strong className="text-slate-800">{booking.guests} Guests ({booking.nights || 1} nights)</strong>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <button
                      onClick={() => setSelectedVoucher(booking)}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    >
                      View Voucher Details <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-2">
                      {isCheckedOut && (
                        <button
                          onClick={() => setReviewBooking(booking)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl"
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> Write Review
                        </button>
                      )}

                      {!isCancelled && !isCheckedOut && (
                        <button
                          onClick={() => setCancelModalBooking(booking)}
                          className="px-3 py-1.5 text-red-600 hover:bg-red-50 text-xs font-bold rounded-xl border border-red-200 transition-colors"
                        >
                          Cancel Stay
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Voucher Modal */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400">Reservation Receipt</span>
                <h4 className="font-black text-slate-900 font-mono text-sm">#{selectedVoucher.id}</h4>
              </div>
              <button onClick={() => setSelectedVoucher(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-slate-700">
              <div>Property: <strong>{selectedVoucher.hotelName}</strong></div>
              <div>Room: <strong>{selectedVoucher.roomName}</strong></div>
              <div>Dates: <strong>{selectedVoucher.checkIn}</strong> to <strong>{selectedVoucher.checkOut}</strong></div>
              <div>Total: <strong className="text-emerald-600">${selectedVoucher.totalAmount.toFixed(2)}</strong></div>
              <div>Status: <strong className="uppercase">{selectedVoucher.status}</strong></div>
              <div>Payment: <strong className="uppercase">{selectedVoucher.paymentStatus}</strong></div>
              {selectedVoucher.paymentReference && (
                <div>Ref: <span className="font-mono">{selectedVoucher.paymentReference}</span></div>
              )}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
              <button
                onClick={() => setSelectedVoucher(null)}
                className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <h4 className="font-black text-slate-900 text-base">Cancel Reservation</h4>
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900">
              <strong className="block mb-1">Cancellation Policy:</strong>
              <p className="leading-relaxed">{cancelModalBooking.cancellationPolicy}</p>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Reason for Cancellation</label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Flight schedule change, emergency..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setCancelModalBooking(null)}
                className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Keep Stay
              </button>
              <button
                onClick={handleConfirmCancel}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <form onSubmit={handleAddReview} className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4 text-xs">
            <h4 className="font-black text-slate-900 text-base">Review Your Stay</h4>
            <p className="text-slate-500">Rate your experience at {reviewBooking.hotelName}.</p>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Star Rating</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Your Feedback</label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you love? How were the rooms, staff, and amenities?"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                className="px-4 py-2 font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
