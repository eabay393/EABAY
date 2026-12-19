import React, { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  BedDouble,
  Users,
  CheckCircle,
  XCircle,
  Image,
  DollarSign,
  Sparkles,
  X,
  Layers,
  ShieldAlert
} from 'lucide-react';
import { Room, RoomType, BedType } from '../../types';
import { confirmUserAction } from '../../lib/uiFeedback';

interface HotelRoomsProps {
  hotelId: string;
  rooms: Room[];
  onAddRoom: (room: Room) => void;
  onUpdateRoom: (id: string, room: Partial<Room>) => void;
  onDeleteRoom: (id: string) => void;
}

const ROOM_TYPES: RoomType[] = [
  'Single',
  'Double',
  'Twin',
  'Family',
  'Suite',
  'Apartment',
  'Deluxe',
  'Villa',
  'Studio'
];

const BED_TYPES: BedType[] = [
  'King Bed',
  'Queen Bed',
  'Twin Beds',
  'Single Bed',
  'Bunk Beds',
  'Double Bed'
];

const STANDARD_AMENITIES = [
  'Air Conditioning',
  'Private Bathroom',
  'Flat-screen TV',
  'Balcony',
  'Mini-bar',
  'Safe',
  'Coffee Maker',
  'Free Wi-Fi',
  'Mountain View',
  'City View',
  'Ocean View',
  'Jacuzzi',
  'Full Kitchen',
  'Living Area',
  'Work Desk'
];

export const HotelRooms: React.FC<HotelRoomsProps> = ({
  hotelId,
  rooms,
  onAddRoom,
  onUpdateRoom,
  onDeleteRoom
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [roomType, setRoomType] = useState<RoomType>('Suite');
  const [price, setPrice] = useState('120');
  const [capacity, setCapacity] = useState('2');
  const [numberOfBeds, setNumberOfBeds] = useState('1');
  const [bedType, setBedType] = useState<BedType>('King Bed');
  const [photosStr, setPhotosStr] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['Air Conditioning', 'Private Bathroom', 'Free Wi-Fi']);
  const [totalRooms, setTotalRooms] = useState('5');
  const [isAvailable, setIsAvailable] = useState(true);
  const [rules, setRules] = useState('Non-smoking. Quiet hours from 23:00.');
  const [cancellationPolicy, setCancellationPolicy] = useState('Free cancellation up to 48 hours before check-in');

  const openAddModal = () => {
    setEditingRoomId(null);
    setName('');
    setRoomType('Suite');
    setPrice('120');
    setCapacity('2');
    setNumberOfBeds('1');
    setBedType('King Bed');
    setPhotosStr('https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=800&auto=format&fit=crop');
    setDescription('');
    setSelectedAmenities(['Air Conditioning', 'Private Bathroom', 'Free Wi-Fi', 'Flat-screen TV']);
    setTotalRooms('4');
    setIsAvailable(true);
    setRules('Non-smoking. Quiet hours from 23:00.');
    setCancellationPolicy('Free cancellation up to 48 hours before check-in');
    setIsModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoomId(room.id);
    setName(room.name);
    setRoomType((room.roomType as RoomType) || 'Suite');
    setPrice(String(room.price));
    setCapacity(String(room.capacity || room.maxGuests || 2));
    setNumberOfBeds(String(room.numberOfBeds || 1));
    setBedType((room.bedType as BedType) || 'King Bed');
    setPhotosStr((room.photos || []).join('\n'));
    setDescription(room.description || '');
    setSelectedAmenities(room.amenities || []);
    setTotalRooms(String(room.totalRooms || 1));
    setIsAvailable(room.isAvailable !== false);
    setRules(room.rules || '');
    setCancellationPolicy(room.cancellationPolicy || 'Free cancellation up to 48 hours before check-in');
    setIsModalOpen(true);
  };

  const handleToggleAmenity = (amenity: string) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const photos = photosStr
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    if (photos.length === 0) {
      photos.push('https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=800&auto=format&fit=crop');
    }

    const roomPayload: Room = {
      id: editingRoomId || `room-${Date.now()}`,
      hotelId,
      name: name.trim() || `${roomType} Room`,
      roomType,
      price: Math.max(1, parseFloat(price) || 50),
      currency: 'USD',
      capacity: Math.max(1, parseInt(capacity) || 2),
      maxGuests: Math.max(1, parseInt(capacity) || 2),
      numberOfBeds: Math.max(1, parseInt(numberOfBeds) || 1),
      bedType,
      photos,
      description: description.trim(),
      amenities: selectedAmenities,
      isAvailable,
      totalRooms: Math.max(1, parseInt(totalRooms) || 1),
      rules: rules.trim(),
      cancellationPolicy: cancellationPolicy.trim(),
      cancellationDeadlineHours: 48,
      blockedDates: editingRoomId ? (rooms.find(r => r.id === editingRoomId)?.blockedDates || []) : []
    };

    if (editingRoomId) {
      onUpdateRoom(editingRoomId, roomPayload);
    } else {
      onAddRoom(roomPayload);
    }

    setIsModalOpen(false);
  };

  const handleDelete = async (id: string, roomName: string) => {
    const confirmed = await confirmUserAction({
      title: 'Delete Room',
      message: `Are you sure you want to delete room "${roomName}"? This cannot be undone.`,
      confirmLabel: 'Delete Room',
      destructive: true,
    });
    if (confirmed) {
      onDeleteRoom(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Rooms & Suites Inventory</h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure room types, rates per night, total inventory units, amenities, and photos.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add New Room Type
        </button>
      </div>

      {/* Room Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-100 text-center">
            <BedDouble className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-black text-slate-800 text-base">No Rooms Configured</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
              You must configure at least one active room category for guests to discover and book your property.
            </p>
            <button
              onClick={openAddModal}
              className="px-6 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl"
            >
              Add First Room
            </button>
          </div>
        ) : (
          rooms.map((room) => {
            const coverPhoto = room.photos && room.photos.length > 0
              ? room.photos[0]
              : 'https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=800&auto=format&fit=crop';

            return (
              <div
                key={room.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                {/* Photo Header */}
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={coverPhoto}
                    alt={room.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-slate-900/80 text-white backdrop-blur-sm">
                      {room.roomType || 'Suite'}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full backdrop-blur-sm ${
                        room.isAvailable !== false
                          ? 'bg-emerald-500/90 text-white'
                          : 'bg-red-500/90 text-white'
                      }`}
                    >
                      {room.isAvailable !== false ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-white/95 px-3 py-1 rounded-xl shadow-md">
                    <span className="text-xs font-black text-slate-900">
                      ${room.price}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold"> / night</span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-black text-slate-900 text-base leading-snug">{room.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {room.description || 'Comfortable and elegantly appointed accommodation.'}
                    </p>

                    {/* Specs */}
                    <div className="flex flex-wrap items-center gap-3 mt-4 text-xs font-bold text-slate-600">
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        <span>Up to {room.capacity || room.maxGuests || 2} guests</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                        <span>{room.numberOfBeds || 1} {room.bedType || 'Bed'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-slate-400" />
                        <span>{room.totalRooms || 1} units inventory</span>
                      </div>
                    </div>

                    {/* Amenities pills */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(room.amenities || []).slice(0, 4).map((amenity, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                        >
                          {amenity}
                        </span>
                      ))}
                      {(room.amenities || []).length > 4 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-400">
                          +{(room.amenities || []).length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() =>
                        onUpdateRoom(room.id, { isAvailable: room.isAvailable === false })
                      }
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                        room.isAvailable !== false
                          ? 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          : 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                      }`}
                    >
                      {room.isAvailable !== false ? 'Pause Bookings' : 'Activate Room'}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(room)}
                        className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Room"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(room.id, room.name)}
                        className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Room"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Room Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-lg">
                  {editingRoomId ? 'Edit Room Type' : 'Add New Room Category'}
                </h3>
                <p className="text-xs text-slate-500">
                  Fill in standard guest room attributes and transparent nightly rates.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Room Name / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Deluxe Ocean View Suite"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category Type *
                  </label>
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value as RoomType)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {ROOM_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Rate / Night ($) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Max Guests *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    required
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Beds Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={numberOfBeds}
                    onChange={(e) => setNumberOfBeds(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bed Configuration
                  </label>
                  <select
                    value={bedType}
                    onChange={(e) => setBedType(e.target.value as BedType)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {BED_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Inventory Units in Property
                </label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={totalRooms}
                  onChange={(e) => setTotalRooms(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  The system prevents double-booking beyond this physical room capacity.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe view, bathroom features, square meters..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Photo URLs (one URL per line)
                </label>
                <textarea
                  rows={3}
                  value={photosStr}
                  onChange={(e) => setPhotosStr(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>

              {/* Room Amenities Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Included Amenities
                </label>
                <div className="flex flex-wrap gap-2">
                  {STANDARD_AMENITIES.map((amenity) => {
                    const isChecked = selectedAmenities.includes(amenity);
                    return (
                      <button
                        type="button"
                        key={amenity}
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                          isChecked
                            ? 'bg-blue-50 border-blue-300 text-blue-700'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Room Rules
                  </label>
                  <input
                    type="text"
                    value={rules}
                    onChange={(e) => setRules(e.target.value)}
                    placeholder="e.g. Non-smoking. No loud music."
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Cancellation Policy
                  </label>
                  <input
                    type="text"
                    value={cancellationPolicy}
                    onChange={(e) => setCancellationPolicy(e.target.value)}
                    placeholder="e.g. Free cancellation up to 48 hours"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md transition-all"
                >
                  {editingRoomId ? 'Save Room Changes' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
