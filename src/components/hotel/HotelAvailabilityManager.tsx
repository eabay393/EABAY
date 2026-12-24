import React, { useState } from 'react';
import {
  CalendarRange,
  BedDouble,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { Room, HotelBooking } from '../../types';

interface HotelAvailabilityManagerProps {
  rooms: Room[];
  bookings: HotelBooking[];
  onToggleBlockedDate: (roomId: string, date: string) => void;
}

export const HotelAvailabilityManager: React.FC<HotelAvailabilityManagerProps> = ({
  rooms,
  bookings,
  onToggleBlockedDate
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[0]?.id || '');
  const [customDate, setCustomDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [dateError, setDateError] = useState<string | null>(null);

  const currentRoom = rooms.find(r => r.id === selectedRoomId) || rooms[0];

  if (!currentRoom) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center text-slate-400">
        <BedDouble className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="font-bold text-slate-700">No rooms available to manage</p>
        <p className="text-xs text-slate-400 mt-1">Add a room in the Rooms & Suites section first.</p>
      </div>
    );
  }

  const blockedDates = currentRoom.blockedDates || [];

  // Active bookings for this room
  const roomBookings = bookings.filter(
    b => b.roomId === currentRoom.id && ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(b.status)
  );

  const handleAddBlockedDate = () => {
    if (!customDate) return;
    if (blockedDates.includes(customDate)) {
      setDateError('This date is already blocked.');
      return;
    }
    setDateError(null);
    onToggleBlockedDate(currentRoom.id, customDate);
  };

  const handleRemoveBlockedDate = (date: string) => {
    onToggleBlockedDate(currentRoom.id, date);
  };

  // Generate next 14 days preview
  const next14Days: string[] = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    next14Days.push(d.toISOString().split('T')[0]);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Real Availability & Date Blocking</h2>
          <p className="text-xs text-slate-500 mt-1">
            Prevent double bookings and block dates for scheduled maintenance, VIP holds, or renovations.
          </p>
        </div>

        {/* Room Switcher */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-500">Selected Room:</label>
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.totalRooms || 1} units)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive 14-Day Calendar Matrix */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-slate-900 text-base">Next 14 Days Status Matrix</h3>
          <div className="flex items-center gap-4 text-xs font-bold">
            <span className="flex items-center gap-1.5 text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Open
            </span>
            <span className="flex items-center gap-1.5 text-blue-600">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Booked
            </span>
            <span className="flex items-center gap-1.5 text-red-600">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Blocked
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {next14Days.map((dateStr) => {
            const isBlocked = blockedDates.includes(dateStr);
            const activeBookingOnDate = roomBookings.find(
              b => dateStr >= b.checkIn && dateStr < b.checkOut
            );

            const d = new Date(dateStr + 'T00:00:00');
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
            const dayNum = d.getDate();
            const monthName = d.toLocaleDateString('en-US', { month: 'short' });

            return (
              <div
                key={dateStr}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col justify-between h-28 ${
                  isBlocked
                    ? 'bg-red-50/70 border-red-200 text-red-900'
                    : activeBookingOnDate
                    ? 'bg-blue-50/70 border-blue-200 text-blue-900'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 block">{dayName}</span>
                  <span className="text-lg font-black block">{dayNum} {monthName}</span>
                </div>

                <div>
                  {isBlocked ? (
                    <button
                      onClick={() => handleRemoveBlockedDate(dateStr)}
                      className="text-[10px] font-bold text-red-600 hover:underline block w-full"
                    >
                      Unblock
                    </button>
                  ) : activeBookingOnDate ? (
                    <span className="text-[10px] font-bold text-blue-700 block truncate" title={activeBookingOnDate.customerName}>
                      {activeBookingOnDate.customerName || 'Booked'}
                    </span>
                  ) : (
                    <button
                      onClick={() => onToggleBlockedDate(currentRoom.id, dateStr)}
                      className="text-[10px] font-bold text-slate-500 hover:text-red-600 block w-full"
                    >
                      + Block
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Block Form & List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Block Specific Date Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-black text-slate-900 text-base">Block Specific Maintenance Date</h3>
          <p className="text-xs text-slate-500">
            Selected dates will be immediately made unavailable across guest search results.
          </p>

          <div className="flex items-center gap-3">
            <input
              type="date"
              value={customDate}
              onChange={(e) => {
                setCustomDate(e.target.value);
                setDateError(null);
              }}
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button
              onClick={handleAddBlockedDate}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              Block Date
            </button>
          </div>
          {dateError && (
            <p className="text-xs font-bold text-rose-700">{dateError}</p>
          )}

          <div className="p-4 bg-amber-50 border border-amber-200/70 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Real availability logic prevents booking when any date in the stay overlaps with blocked dates.
            </span>
          </div>
        </div>

        {/* Current Blocked Dates List */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-black text-slate-900 text-base">
            Currently Blocked Dates ({blockedDates.length})
          </h3>

          {blockedDates.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No dates are currently blocked for {currentRoom.name}.</p>
          ) : (
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
              {blockedDates.map((d) => (
                <div
                  key={d}
                  className="flex items-center gap-2 bg-red-50 text-red-800 border border-red-200 px-3 py-1.5 rounded-xl text-xs font-bold font-mono"
                >
                  <span>{d}</span>
                  <button
                    onClick={() => handleRemoveBlockedDate(d)}
                    className="text-red-500 hover:text-red-700"
                    title="Remove Block"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
