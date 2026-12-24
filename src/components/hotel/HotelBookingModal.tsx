import React, { useState } from 'react';
import {
  X,
  Calendar,
  Users,
  CheckCircle2,
  CreditCard,
  Building,
  ShieldCheck,
  Clock,
  Sparkles,
  AlertCircle,
  FileText,
  Printer,
  ChevronRight,
  Info
} from 'lucide-react';
import { Hotel, Room, HotelBooking, HotelBookingStatus, HotelPaymentStatus, HotelPaymentMethod } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { checkRoomAvailability, calculateNights, calculateStayPricing } from '../../utils/hotelAvailability';

interface HotelBookingModalProps {
  hotel: Hotel;
  room: Room;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: { adults: number; children: number };
  onClose: () => void;
  onBookingComplete?: (booking: HotelBooking) => void;
}

export const HotelBookingModal: React.FC<HotelBookingModalProps> = ({
  hotel,
  room,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  onClose,
  onBookingComplete
}) => {
  const { user, hotelBookings, addHotelBooking, hotelPromotions } = useAppStore();

  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Details & Pricing, 2: Payment, 3: Voucher

  // Dates & Guests
  const defaultDatePlus = (days: number) => new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
  const [checkIn, setCheckIn] = useState(() => initialCheckIn || defaultDatePlus(7));
  const [checkOut, setCheckOut] = useState(() => initialCheckOut || defaultDatePlus(10));
  const [adults, setAdults] = useState(initialGuests?.adults || 2);
  const [children, setChildren] = useState(initialGuests?.children || 0);

  // Guest Contact
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [arrivalTime, setArrivalTime] = useState('14:00 - 15:00');
  const [specialRequests, setSpecialRequests] = useState('');
  const [acceptPolicy, setAcceptPolicy] = useState(false);
  const [policyError, setPolicyError] = useState<string | null>(null);

  // Coupon / Promotion
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  // Payment Options
  const [paymentMethod, setPaymentMethod] = useState<HotelPaymentMethod>('BANK_TRANSFER');
  const [paymentReferenceInput, setPaymentReferenceInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<HotelBooking | null>(null);

  // Availability Calculation
  const availability = checkRoomAvailability(room, hotel, checkIn, checkOut, hotelBookings);
  const nights = calculateNights(checkIn, checkOut);
  const pricing = calculateStayPricing(room.price, nights, appliedDiscount);

  // Apply promo code check
  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    const cleanCode = couponCode.trim().toUpperCase();
    const promo = hotelPromotions.find(
      p => p.hotelId === hotel.id && p.code === cleanCode && p.isActive
    );

    if (promo) {
      if (nights < promo.minNights) {
        setCouponMessage(`Requires a minimum stay of ${promo.minNights} nights.`);
        return;
      }
      setAppliedDiscount(promo.discountPercentage);
      setCouponMessage(`Applied ${promo.discountPercentage}% discount: ${promo.title}`);
    } else {
      setCouponMessage('Invalid or expired promotional code for this property.');
    }
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!availability.available) return;
    if (nights <= 0) return;
    if (!acceptPolicy) {
      setPolicyError('Please agree to the hotel cancellation policy and house rules to continue.');
      return;
    }
    setPolicyError(null);
    setStep(2);
  };

  const handleFinalizeBooking = () => {
    setIsProcessing(true);

    setTimeout(() => {
      const generatedId = `EB-HTL-${Date.now().toString().slice(-6)}`;
      const isAutoConfirm = hotel.settings?.autoConfirmBookings !== false;

      const newBooking: HotelBooking = {
        id: generatedId,
        hotelId: hotel.id,
        hotelName: hotel.name,
        roomId: room.id,
        roomName: room.name,
        customerId: user?.uid || `guest-${Date.now()}`,
        customerName: guestName.trim() || 'Guest',
        customerEmail: guestEmail.trim() || 'guest@example.com',
        customerPhone: guestPhone.trim() || '+1 555-0199',
        checkIn,
        checkOut,
        nights,
        guests: adults + children,
        adults,
        children,
        roomsCount: 1,
        totalAmount: pricing.totalAmount,
        currency: hotel.settings?.currency || 'USD',
        status: (isAutoConfirm ? 'CONFIRMED' : 'PENDING') as HotelBookingStatus,
        paymentStatus: (
          (paymentMethod === 'BANK_TRANSFER' || paymentMethod === 'TELEBIRR') && paymentReferenceInput.trim()
            ? 'PAYMENT_SUBMITTED'
            : 'PAYMENT_REQUIRED'
        ) as HotelPaymentStatus,
        paymentMethod,
        paymentReference:
          paymentMethod === 'BANK_TRANSFER' || paymentMethod === 'TELEBIRR'
            ? (paymentReferenceInput.trim() || `REF-TX-${Math.floor(Math.random() * 900000 + 100000)}`)
            : undefined,
        specialRequests: specialRequests.trim() || undefined,
        cancellationPolicy: room.cancellationPolicy || hotel.settings?.defaultCancellationPolicy || 'Free cancellation up to 48 hours before check-in',
        cancellationDeadline: Date.now() + 86400000 * 2,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };

      addHotelBooking(newBooking);
      setCompletedBooking(newBooking);
      setIsProcessing(false);
      setStep(3);

      if (onBookingComplete) {
        onBookingComplete(newBooking);
      }
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-600">
              {step === 3 ? 'Reservation Confirmation' : 'Secure Booking Checkout'}
            </span>
            <h3 className="font-black text-slate-900 text-base sm:text-lg">
              {hotel.name}
            </h3>
            <p className="text-xs text-slate-500">{room.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* STEP 1: Details & Guest Info */}
          {step === 1 && (
            <form onSubmit={handleProceedToPayment} className="space-y-6">
              {/* Availability Alert if not available */}
              {!availability.available && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-3 text-xs">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-black">Room is Unavailable on Selected Dates</strong>
                    <span>{availability.reason || 'Please adjust your check-in or check-out dates.'}</span>
                  </div>
                </div>
              )}

              {/* Dates & Guests Row */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Check-in Date *</label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Check-out Date *</label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Adults</label>
                  <input
                    type="number"
                    min="1"
                    max={room.capacity || 4}
                    value={adults}
                    onChange={(e) => setAdults(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Children (under 12)</label>
                  <input
                    type="number"
                    min="0"
                    max="6"
                    value={children}
                    onChange={(e) => setChildren(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Guest Details */}
              <div className="space-y-4 text-xs">
                <h4 className="font-black text-slate-900 text-sm">Guest Contact Details</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Lead Guest Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Johnathan Smith"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="guest@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 019-2834"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Estimated Arrival Window</label>
                    <select
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                      <option value="12:00 - 14:00">12:00 - 14:00 (Early check-in request)</option>
                      <option value="14:00 - 16:00">14:00 - 16:00 (Standard arrival)</option>
                      <option value="16:00 - 19:00">16:00 - 19:00 (Evening)</option>
                      <option value="19:00 - 23:00">19:00 - 23:00 (Late arrival)</option>
                      <option value="00:00+">After Midnight (Night porter requested)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Special Requests (optional)</label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Upper floor, quiet room away from elevator, airport shuttle..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  />
                </div>
              </div>

              {/* Coupon Code Row */}
              <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-2xl space-y-2 text-xs">
                <label className="block font-bold text-purple-900">Have a Promotional Code?</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. LUXURY20"
                    className="flex-1 px-3 py-1.5 border border-purple-200 rounded-xl uppercase font-mono font-bold bg-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-4 py-1.5 bg-purple-700 text-white font-bold rounded-xl shadow-sm hover:bg-purple-600"
                  >
                    Apply Code
                  </button>
                </div>
                {couponMessage && (
                  <p className="text-[11px] font-bold text-purple-800">{couponMessage}</p>
                )}
              </div>

              {/* Pricing Breakdown */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>${room.price} x {nights} nights:</span>
                  <span className="font-bold text-slate-900">${pricing.subtotal.toFixed(2)}</span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-purple-700 font-bold">
                    <span>Promotional Discount:</span>
                    <span>-${pricing.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxes & Tourism Fees (10%):</span>
                  <span className="font-bold text-slate-900">${pricing.taxesAndFees.toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm">
                  <span className="font-black text-slate-900">Total Price:</span>
                  <span className="font-black text-emerald-600 text-base">${pricing.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Policy Checkbox */}
              <div className="p-4 bg-amber-50/70 border border-amber-200/70 rounded-2xl space-y-2 text-xs">
                <span className="font-black text-amber-900 block">Cancellation & Property Rules:</span>
                <p className="text-amber-800/90 leading-relaxed font-medium">
                  {room.cancellationPolicy || hotel.settings?.defaultCancellationPolicy || 'Free cancellation up to 48 hours before check-in.'} Standard check-in begins at {hotel.operatingInfo?.checkInTime || '14:00'}.
                </p>
                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="policyAccept"
                    required
                    checked={acceptPolicy}
                    onChange={(e) => {
                      setAcceptPolicy(e.target.checked);
                      if (e.target.checked) setPolicyError(null);
                    }}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 mt-0.5"
                  />
                  <label htmlFor="policyAccept" className="font-bold text-slate-800 leading-tight">
                    I agree to the property cancellation policy, house rules, and guest terms.
                  </label>
                </div>
                {policyError && (
                  <p className="text-xs font-bold text-rose-700 pt-1">{policyError}</p>
                )}
              </div>

              {/* Submit Step 1 */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!availability.available || nights <= 0 || !acceptPolicy}
                  className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  Continue to Payment <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Payment Selection */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in">
              <div className="flex items-center justify-between bg-blue-50 p-4 rounded-2xl text-xs text-blue-900 font-bold">
                <span>Total Due for {nights} Nights:</span>
                <span className="text-base font-black text-blue-950">${pricing.totalAmount.toFixed(2)}</span>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="font-black text-slate-900 text-sm">Select Payment Option</h4>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full self-start sm:self-auto">
                    Direct Property Transfer &amp; Front Desk Active
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl text-[11px] text-slate-600 font-medium">
                  Pay directly to {hotel.name} via bank transfer, mobile money transfer, or pay at the front desk. Automated online card billing opens post-launch.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('BANK_TRANSFER')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 cursor-pointer ${
                      paymentMethod === 'BANK_TRANSFER'
                        ? 'bg-blue-50 border-blue-400 text-blue-950 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Building className="w-5 h-5 text-emerald-600" />
                    <div>
                      <strong className="block font-black">Direct Bank / EFT</strong>
                      <span className="text-[11px] text-slate-500">Transfer directly to {hotel.name}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('TELEBIRR')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 cursor-pointer ${
                      paymentMethod === 'TELEBIRR'
                        ? 'bg-blue-50 border-blue-400 text-blue-950 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <div>
                      <strong className="block font-black">Mobile Money Transfer</strong>
                      <span className="text-[11px] text-slate-500">Telebirr / CBE Birr / M-Pesa / MoMo</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('PAY_AT_HOTEL')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 cursor-pointer ${
                      paymentMethod === 'PAY_AT_HOTEL'
                        ? 'bg-blue-50 border-blue-400 text-blue-950 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Clock className="w-5 h-5 text-amber-600" />
                    <div>
                      <strong className="block font-black">Pay at Front Desk</strong>
                      <span className="text-[11px] text-slate-500">Settle cash or card on arrival</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Method Specific Details */}
              {(paymentMethod === 'BANK_TRANSFER' || paymentMethod === 'TELEBIRR') && (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-3 text-xs text-emerald-950">
                  <strong className="block font-black">
                    {paymentMethod === 'TELEBIRR'
                      ? `${hotel.name} Mobile Money Transfer Instructions:`
                      : `${hotel.name} Direct Banking Instructions:`}
                  </strong>
                  {hotel.paymentSettings?.bankTransferDetails?.accountNumber ? (
                    <div className="space-y-1 font-mono text-[11px] bg-white/80 p-3 rounded-xl border border-emerald-200/70">
                      <div>Bank / Provider: <strong>{hotel.paymentSettings.bankTransferDetails.bankName || 'Direct Property Account'}</strong></div>
                      <div>Account Name: <strong>{hotel.paymentSettings.bankTransferDetails.accountName || hotel.name}</strong></div>
                      <div>Account / Mobile No: <strong>{hotel.paymentSettings.bankTransferDetails.accountNumber}</strong></div>
                      {hotel.paymentSettings.bankTransferDetails.branch && (
                        <div>Branch Code: <strong>{hotel.paymentSettings.bankTransferDetails.branch}</strong></div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-emerald-900 leading-relaxed">
                      Confirm {hotel.name}&apos;s direct transfer number via reception phone{' '}
                      <strong>{hotel.contactDetails?.phone || hotel.contactDetails?.whatsapp || hotel.contactDetails?.email || 'listed on your voucher'}</strong>. A unique booking reference will also be generated below.
                    </p>
                  )}
                  <div>
                    <label className="block font-bold text-emerald-950 mb-1">
                      Transfer Reference / Transaction ID (Optional if paying after booking)
                    </label>
                    <input
                      type="text"
                      value={paymentReferenceInput}
                      onChange={(e) => setPaymentReferenceInput(e.target.value)}
                      placeholder="e.g. EFT-92831 or Mobile Money Txn ID"
                      className="w-full px-3 py-2 border border-emerald-300 rounded-xl font-mono bg-white text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'PAY_AT_HOTEL' && (
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs text-amber-900">
                  <strong className="block font-black">Pay On Arrival Terms:</strong>
                  <p className="mt-1 leading-relaxed">
                    Your room will be held until 18:00 on check-in day. If arriving later, please notify the front desk at {hotel.contactDetails?.phone || 'reception'}.
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  ← Back to Details
                </button>
                <button
                  type="button"
                  onClick={handleFinalizeBooking}
                  disabled={isProcessing}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  {isProcessing ? 'Confirming Reservation...' : `Confirm & Book ($${pricing.totalAmount.toFixed(2)})`}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Booking Confirmation Voucher */}
          {step === 3 && completedBooking && (
            <div className="space-y-6 text-center animate-in zoom-in-95">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900 font-display">
                  Reservation Confirmed!
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  A copy of this reservation voucher has been logged to your guest profile.
                </p>
              </div>

              {/* Voucher Box */}
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-200 text-left space-y-4 text-xs font-sans">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Reservation Reference</span>
                    <span className="font-black text-slate-900 font-mono text-sm block">
                      #{completedBooking.id}
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    {completedBooking.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 font-bold block text-[10px]">PROPERTY</span>
                    <strong className="text-slate-900 text-xs block">{completedBooking.hotelName}</strong>
                    <span className="text-slate-500 text-[11px]">{hotel.location.address}, {hotel.location.city}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-bold block text-[10px]">ROOM CATEGORY</span>
                    <strong className="text-slate-900 text-xs block">{completedBooking.roomName}</strong>
                    <span className="text-slate-500 text-[11px]">{completedBooking.guests} Guests</span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-bold block text-[10px]">CHECK-IN</span>
                    <strong className="text-slate-900 text-xs block">{completedBooking.checkIn}</strong>
                    <span className="text-slate-500 text-[11px]">From {hotel.operatingInfo?.checkInTime || '14:00'}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-bold block text-[10px]">CHECK-OUT</span>
                    <strong className="text-slate-900 text-xs block">{completedBooking.checkOut}</strong>
                    <span className="text-slate-500 text-[11px]">Until {hotel.operatingInfo?.checkOutTime || '11:00'}</span>
                  </div>
                </div>

                {completedBooking.paymentReference && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px]">
                    <span className="font-bold text-emerald-900 block">Bank Transfer Reference:</span>
                    <span className="font-mono font-bold text-emerald-950">{completedBooking.paymentReference}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                  <span className="font-bold text-slate-600">Total Paid / Due:</span>
                  <span className="text-base font-black text-slate-900">${completedBooking.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
                >
                  <Printer className="w-4 h-4" /> Print Voucher
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
