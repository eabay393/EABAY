import React, { useState } from 'react';
import {
  Users,
  Search,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  BedDouble,
  UserCheck
} from 'lucide-react';
import { HotelBooking } from '../../types';

interface HotelGuestDirectoryProps {
  bookings: HotelBooking[];
}

interface GuestSummary {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalBookings: number;
  totalNights: number;
  totalSpend: number;
  lastStayDate: string;
  roomTypesBooked: string[];
}

export const HotelGuestDirectory: React.FC<HotelGuestDirectoryProps> = ({ bookings }) => {
  const [search, setSearch] = useState('');

  // Group bookings by customerId or email
  const guestsMap = new Map<string, GuestSummary>();

  bookings.forEach((b) => {
    const key = b.customerId || b.customerEmail || b.customerName;
    if (!key) return;

    if (!guestsMap.has(key)) {
      guestsMap.set(key, {
        id: b.customerId,
        name: b.customerName || 'Guest',
        email: b.customerEmail || 'N/A',
        phone: b.customerPhone || 'N/A',
        totalBookings: 0,
        totalNights: 0,
        totalSpend: 0,
        lastStayDate: b.checkIn,
        roomTypesBooked: []
      });
    }

    const guest = guestsMap.get(key)!;
    guest.totalBookings += 1;
    guest.totalNights += (b.nights || 1);
    if (b.status !== 'CANCELLED') {
      guest.totalSpend += (b.totalAmount || 0);
    }
    if (b.checkIn > guest.lastStayDate) {
      guest.lastStayDate = b.checkIn;
    }
    if (b.roomName && !guest.roomTypesBooked.includes(b.roomName)) {
      guest.roomTypesBooked.push(b.roomName);
    }
  });

  const guestsList = Array.from(guestsMap.values()).filter((g) => {
    const query = search.toLowerCase().trim();
    return (
      !query ||
      g.name.toLowerCase().includes(query) ||
      g.email.toLowerCase().includes(query) ||
      g.phone.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Guest Directory & CRM</h2>
          <p className="text-xs text-slate-500 mt-1">
            Build lasting hospitality relationships with verified guests who stayed at your property.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by guest name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none w-56 sm:w-64"
          />
        </div>
      </div>

      {/* Guest Cards / Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {guestsList.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">No guest profiles found</p>
            <p className="text-xs text-slate-400 mt-1">Guest profiles will automatically build as reservations are placed.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-400">
                  <th className="p-4 pl-6">Guest Profile</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Stays & Nights</th>
                  <th className="p-4">Total Property Spend</th>
                  <th className="p-4">Preferred Categories</th>
                  <th className="p-4 pr-6 text-right">Most Recent Stay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {guestsList.map((g, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 font-black flex items-center justify-center text-sm">
                          {g.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-black text-slate-900 block">{g.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono">ID: {g.id.slice(0, 10)}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{g.email}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{g.phone}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-medium text-slate-700">
                      <span className="font-bold text-slate-900">{g.totalBookings} stays</span>
                      <span className="text-slate-400 block text-[10px]">{g.totalNights} nights total</span>
                    </td>

                    <td className="p-4 font-black text-emerald-600">
                      ${g.totalSpend.toFixed(2)}
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {g.roomTypesBooked.slice(0, 2).map((room, rIdx) => (
                          <span key={rIdx} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md truncate max-w-[140px]">
                            {room}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="p-4 pr-6 text-right font-medium text-slate-600">
                      {g.lastStayDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
