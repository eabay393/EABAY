import React from 'react';
import {
  CalendarCheck,
  BedDouble,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Plus,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Hotel, Room, HotelBooking } from '../../types';
import { HotelSectionId } from './HotelSidebar';

interface HotelOverviewProps {
  hotel: Hotel;
  rooms: Room[];
  bookings: HotelBooking[];
  onNavigate: (section: HotelSectionId) => void;
  onPreviewPublic: () => void;
}

export const HotelOverview: React.FC<HotelOverviewProps> = ({
  hotel,
  rooms,
  bookings,
  onNavigate,
  onPreviewPublic
}) => {
  // Real KPI calculations
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.status === 'PENDING').length;
  const activeCheckIns = bookings.filter(b => b.status === 'CHECKED_IN').length;
  const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED').length;

  const grossRevenue = bookings
    .filter(b => b.status !== 'CANCELLED')
    .reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  const totalRoomInventory = rooms.reduce((acc, r) => acc + (r.totalRooms || 1), 0);
  const occupancyRate = totalRoomInventory > 0
    ? Math.min(100, Math.round((activeCheckIns / totalRoomInventory) * 100))
    : 0;

  const recentBookings = [...bookings]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-sm border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full border border-blue-500/30">
                {hotel.hotelType || 'Luxury Property'}
              </span>
              <span className="text-[11px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Live & Accepting Bookings
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black font-display tracking-tight text-white">
              {hotel.name}
            </h1>
            <p className="text-slate-300 text-xs md:text-sm mt-1 max-w-xl leading-relaxed">
              Manage your guest reservations, update room rates, monitor daily arrivals, and configure property amenities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('rooms')}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Plus className="w-4 h-4" /> Add Room Type
            </button>
            <button
              onClick={onPreviewPublic}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all hover:text-white"
            >
              <Eye className="w-4 h-4" /> Guest View
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-slate-900">
            ${grossRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <span className="text-[11px] font-bold text-slate-500 mt-1 inline-block">
            Across {totalBookings} total stays
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Guests</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <BedDouble className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-slate-900">
            {activeCheckIns}
          </div>
          <span className="text-[11px] font-bold text-blue-600 mt-1 inline-block">
            Currently checked-in
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Confirmations</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-slate-900">
            {pendingBookings}
          </div>
          <span className="text-[11px] font-bold text-amber-600 mt-1 inline-block">
            Action required
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Occupancy</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-black text-slate-900">
            {occupancyRate}%
          </div>
          <span className="text-[11px] font-bold text-purple-600 mt-1 inline-block">
            {totalRoomInventory} Total property units
          </span>
        </div>
      </div>

      {/* Quick Actions & Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Reservations (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-black text-slate-900 text-lg">Recent Reservations</h3>
              <p className="text-xs text-slate-500">Live booking feed across all room categories</p>
            </div>
            <button
              onClick={() => onNavigate('bookings')}
              className="text-xs font-black text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View All <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentBookings.length === 0 ? (
              <div className="p-10 text-center text-slate-400 text-xs">
                No reservations received yet. Ensure your room categories are active and published.
              </div>
            ) : (
              recentBookings.map((booking) => {
                const isPending = booking.status === 'PENDING';
                const isConfirmed = booking.status === 'CONFIRMED';
                const isCheckedIn = booking.status === 'CHECKED_IN';
                const isCancelled = booking.status === 'CANCELLED';

                return (
                  <div key={booking.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">{booking.customerName || 'Guest'}</span>
                        <span className="text-xs text-slate-400 font-mono">#{booking.id}</span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
                        {booking.roomName} • {booking.checkIn} to {booking.checkOut} ({booking.nights || 1} nights)
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-black text-slate-900 block text-sm">
                        ${booking.totalAmount?.toFixed(2)}
                      </span>
                      <span
                        className={`inline-block mt-0.5 text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                          isPending
                            ? 'bg-amber-100 text-amber-800'
                            : isConfirmed
                            ? 'bg-blue-100 text-blue-800'
                            : isCheckedIn
                            ? 'bg-emerald-100 text-emerald-800'
                            : isCancelled
                            ? 'bg-red-100 text-red-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {booking.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Management Triggers */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-3">
            <h3 className="font-black text-slate-900 text-base">Quick Operations</h3>
            
            <button
              onClick={() => onNavigate('availability')}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition-all font-bold text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <CalendarCheck className="w-4 h-4" />
                </div>
                <span>Block Maintenance Dates</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('promotions')}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-purple-50 hover:text-purple-700 text-slate-700 transition-all font-bold text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span>Create Season Discount</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => onNavigate('operating')}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 transition-all font-bold text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <span>Update Check-in Hours</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Property Rating Badge Card */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200/60 p-6 rounded-3xl shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black uppercase tracking-wider text-amber-800">Guest Rating Score</span>
              <span className="text-xl font-black text-amber-900">{hotel.rating || 5.0} ★</span>
            </div>
            <p className="text-xs text-amber-800/80 leading-relaxed font-medium">
              Based on {hotel.reviewCount || 0} verified guest reviews. Maintain high hospitality standards to earn EABAY SuperHost status.
            </p>
            <button
              onClick={() => onNavigate('reviews')}
              className="mt-4 text-xs font-black text-amber-900 underline hover:text-amber-950"
            >
              Manage & Reply to Reviews →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
