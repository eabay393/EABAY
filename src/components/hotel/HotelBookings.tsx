import React, { useState } from 'react';
import {
  CalendarCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  UserCheck,
  LogOut,
  AlertCircle,
  Eye,
  FileText,
  DollarSign,
  Phone,
  Mail,
  X
} from 'lucide-react';
import { HotelBooking, HotelBookingStatus } from '../../types';

interface HotelBookingsProps {
  bookings: HotelBooking[];
  onUpdateStatus: (id: string, status: HotelBookingStatus, reason?: string) => void;
  onUpdatePayment: (id: string, paymentStatus: any, ref?: string) => void;
}

export const HotelBookings: React.FC<HotelBookingsProps> = ({
  bookings,
  onUpdateStatus,
  onUpdatePayment
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<HotelBooking | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);

  // Filtered list
  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = filterStatus === 'ALL' || b.status === filterStatus;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      b.id.toLowerCase().includes(query) ||
      (b.customerName || '').toLowerCase().includes(query) ||
      (b.customerEmail || '').toLowerCase().includes(query) ||
      (b.roomName || '').toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const handleOpenCancel = (bookingId: string) => {
    setCancellingBookingId(bookingId);
    setCancellationReason('');
    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = () => {
    if (!cancellingBookingId) return;
    onUpdateStatus(cancellingBookingId, 'CANCELLED', cancellationReason || 'Cancelled by property operator');
    setIsCancelModalOpen(false);
    setCancellingBookingId(null);
    if (selectedBooking && selectedBooking.id === cancellingBookingId) {
      setSelectedBooking(null);
    }
  };

  const getStatusBadge = (status: HotelBookingStatus) => {
    switch (status) {
      case 'PENDING':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-md">Pending Approval</span>;
      case 'CONFIRMED':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-md">Confirmed</span>;
      case 'CHECKED_IN':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-md">Checked In</span>;
      case 'CHECKED_OUT':
        return <span className="bg-purple-100 text-purple-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-md">Checked Out</span>;
      case 'CANCELLED':
        return <span className="bg-red-100 text-red-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-md">Cancelled</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-md">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Reservation Management</h2>
          <p className="text-xs text-slate-500 mt-1">
            Accept pending requests, coordinate arrivals, verify payments, and process guest check-ins.
          </p>
        </div>

        {/* Search & Status Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by guest, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none w-48 sm:w-60"
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {['ALL', 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`text-xs font-bold px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
              filterStatus === st
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st === 'ALL' ? 'All Reservations' : st.replace('_', ' ')}
            <span className="ml-1.5 opacity-60 text-[10px]">
              ({st === 'ALL' ? bookings.length : bookings.filter(b => b.status === st).length})
            </span>
          </button>
        ))}
      </div>

      {/* Bookings Table / List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">No matching reservations found</p>
            <p className="text-xs text-slate-400 mt-1">Try clearing your search query or status filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <th className="p-4 pl-6">Booking Details</th>
                  <th className="p-4">Guest</th>
                  <th className="p-4">Room & Dates</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Booking ID & Time */}
                    <td className="p-4 pl-6 font-mono">
                      <span className="font-black text-slate-900 block">{b.id}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(b.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Guest Name & Contact */}
                    <td className="p-4">
                      <span className="font-bold text-slate-900 block">{b.customerName || 'Guest'}</span>
                      <span className="text-[10px] text-slate-500 block truncate max-w-[140px]">{b.customerEmail}</span>
                      <span className="text-[10px] text-slate-400">{b.customerPhone}</span>
                    </td>

                    {/* Room & Stay */}
                    <td className="p-4">
                      <span className="font-bold text-slate-800 block truncate max-w-[180px]">{b.roomName}</span>
                      <span className="text-slate-500 text-[11px] block">
                        {b.checkIn} → {b.checkOut} ({b.nights || 1} nights)
                      </span>
                      <span className="text-[10px] text-slate-400">{b.guests} Guests</span>
                    </td>

                    {/* Payment */}
                    <td className="p-4">
                      <span className="font-black text-slate-900 block">
                        ${b.totalAmount?.toFixed(2)}
                      </span>
                      <span className="text-[10px] text-slate-500 font-bold uppercase">
                        {b.paymentMethod || 'CARD'} • {b.paymentStatus || 'REQUIRED'}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      {getStatusBadge(b.status)}
                    </td>

                    {/* Actions */}
                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedBooking(b)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* State Transitions */}
                        {b.status === 'PENDING' && (
                          <button
                            onClick={() => onUpdateStatus(b.id, 'CONFIRMED')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] transition-all"
                          >
                            Confirm
                          </button>
                        )}

                        {b.status === 'CONFIRMED' && (
                          <button
                            onClick={() => onUpdateStatus(b.id, 'CHECKED_IN')}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-[10px] transition-all"
                          >
                            Check In
                          </button>
                        )}

                        {b.status === 'CHECKED_IN' && (
                          <button
                            onClick={() => onUpdateStatus(b.id, 'CHECKED_OUT')}
                            className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg text-[10px] transition-all"
                          >
                            Check Out
                          </button>
                        )}

                        {b.status !== 'CANCELLED' && b.status !== 'CHECKED_OUT' && (
                          <button
                            onClick={() => handleOpenCancel(b.id)}
                            className="px-2 py-1 text-red-600 hover:bg-red-50 rounded-lg text-[10px] font-bold"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reservation Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 overflow-hidden animate-in zoom-in-95 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Reservation Voucher</span>
                <h3 className="font-black text-slate-900 text-lg font-mono">#{selectedBooking.id}</h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Guest:</span>
                  <span className="font-black text-slate-900">{selectedBooking.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Email:</span>
                  <span className="font-medium text-slate-800">{selectedBooking.customerEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Phone:</span>
                  <span className="font-medium text-slate-800">{selectedBooking.customerPhone}</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Room Category:</span>
                  <span className="font-black text-slate-900">{selectedBooking.roomName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Check-in:</span>
                  <span className="font-bold text-slate-900">{selectedBooking.checkIn}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Check-out:</span>
                  <span className="font-bold text-slate-900">{selectedBooking.checkOut}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Length of Stay:</span>
                  <span className="font-black text-slate-900">{selectedBooking.nights || 1} nights</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Total Stay Amount:</span>
                  <span className="font-black text-emerald-600 text-sm">${selectedBooking.totalAmount?.toFixed(2)}</span>
                </div>
              </div>

              {selectedBooking.specialRequests && (
                <div className="p-4 bg-amber-50/60 border border-amber-100 rounded-2xl">
                  <span className="font-black text-amber-900 block mb-1">Guest Special Requests:</span>
                  <p className="text-amber-800 leading-relaxed">{selectedBooking.specialRequests}</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedBooking(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Reason Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 animate-in zoom-in-95 space-y-4">
            <h3 className="font-black text-slate-900 text-base">Cancel Reservation</h3>
            <p className="text-xs text-slate-500">
              Provide an official cancellation reason for the guest's notification.
            </p>
            <textarea
              rows={3}
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="e.g. Property maintenance, guest requested via phone..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsCancelModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Go Back
              </button>
              <button
                onClick={handleConfirmCancel}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
