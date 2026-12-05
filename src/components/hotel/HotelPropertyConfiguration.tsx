import React, { useState } from 'react';
import {
  Building,
  Sparkles,
  Clock,
  PhoneCall,
  ShieldCheck,
  Settings,
  CheckCircle2,
  Save,
  Globe,
  Mail,
  Phone,
  MapPin,
  FileText
} from 'lucide-react';
import { Hotel } from '../../types';

interface HotelPropertyConfigurationProps {
  view: 'profile' | 'amenities' | 'operating' | 'contact' | 'verification' | 'settings';
  hotel: Hotel;
  onUpdateHotel: (id: string, updated: Partial<Hotel>) => void;
}

const ALL_HOTEL_AMENITIES = [
  'Free Wi-Fi',
  'Swimming Pool',
  'Spa & Wellness',
  'Fitness Center',
  'Restaurant',
  'Bar / Lounge',
  'Airport Shuttle',
  'Free Parking',
  'Room Service',
  '24-Hour Front Desk',
  'Air Conditioning',
  'Business Center',
  'Concierge Service',
  'Valet Parking',
  'Laundry Service',
  'Childcare / Kids Club',
  'Pet Friendly',
  'Beach Access',
  'EV Charging Station'
];

export const HotelPropertyConfiguration: React.FC<HotelPropertyConfigurationProps> = ({
  view,
  hotel,
  onUpdateHotel
}) => {
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Profile Form State
  const [name, setName] = useState(hotel.name);
  const [hotelType, setHotelType] = useState(hotel.hotelType || 'Hotel');
  const [description, setDescription] = useState(hotel.description || '');
  const [coverUrl, setCoverUrl] = useState(hotel.coverUrl || '');
  const [logoUrl, setLogoUrl] = useState(hotel.logoUrl || '');
  const [address, setAddress] = useState(hotel.location.address || '');
  const [city, setCity] = useState(hotel.location.city || '');
  const [region, setRegion] = useState(hotel.location.region || '');
  const [country, setCountry] = useState(hotel.location.country || '');
  const [starRating, setStarRating] = useState(String(hotel.starRating || 5));
  const [startingPrice, setStartingPrice] = useState(String(hotel.startingPrice || 100));

  // Amenities State
  const [amenities, setAmenities] = useState<string[]>(hotel.amenities || []);

  // Operating Info State
  const [checkInTime, setCheckInTime] = useState(hotel.operatingInfo?.checkInTime || '14:00');
  const [checkOutTime, setCheckOutTime] = useState(hotel.operatingInfo?.checkOutTime || '11:00');
  const [reception24h, setReception24h] = useState(hotel.operatingInfo?.reception24h !== false);
  const [quietHours, setQuietHours] = useState(hotel.operatingInfo?.quietHours || '23:00 - 07:00');
  const [houseRules, setHouseRules] = useState(
    (hotel.operatingInfo?.houseRules || ['No smoking inside rooms', 'Pets allowed upon request']).join('\n')
  );

  // Contact State
  const [phone, setPhone] = useState(hotel.contactDetails?.phone || '+27 21 555 0199');
  const [email, setEmail] = useState(hotel.contactDetails?.email || 'reservations@property.com');
  const [whatsapp, setWhatsapp] = useState(hotel.contactDetails?.whatsapp || '+27 21 555 0199');
  const [website, setWebsite] = useState(hotel.contactDetails?.website || 'https://example.com');

  // Verification State
  const [businessReg, setBusinessReg] = useState(hotel.verificationDocs?.businessReg || 'REG-ZA-2024-88392');
  const [tourismLicense, setTourismLicense] = useState(hotel.verificationDocs?.tourismLicense || 'TOUR-CAT1-9921');
  const [taxId, setTaxId] = useState(hotel.verificationDocs?.taxId || 'VAT-99281726');

  // Settings State
  const [currency, setCurrency] = useState(hotel.settings?.currency || 'USD');
  const [autoConfirm, setAutoConfirm] = useState(hotel.settings?.autoConfirmBookings || false);
  const [defaultCancelPolicy, setDefaultCancelPolicy] = useState(
    hotel.settings?.defaultCancellationPolicy || 'Free cancellation up to 48 hours before check-in'
  );

  const triggerSaveNotification = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHotel(hotel.id, {
      name,
      hotelType,
      description,
      coverUrl,
      logoUrl,
      starRating: parseFloat(starRating) || 5,
      startingPrice: parseFloat(startingPrice) || 100,
      location: {
        ...hotel.location,
        address,
        city,
        region,
        country
      }
    });
    triggerSaveNotification();
  };

  const handleToggleAmenity = (amenity: string) => {
    const updated = amenities.includes(amenity)
      ? amenities.filter(a => a !== amenity)
      : [...amenities, amenity];
    setAmenities(updated);
    onUpdateHotel(hotel.id, { amenities: updated });
    triggerSaveNotification();
  };

  const handleSaveOperating = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHotel(hotel.id, {
      operatingInfo: {
        checkInTime,
        checkOutTime,
        reception24h,
        quietHours,
        houseRules: houseRules.split('\n').map(s => s.trim()).filter(Boolean)
      }
    });
    triggerSaveNotification();
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHotel(hotel.id, {
      contactDetails: {
        phone,
        email,
        whatsapp,
        website
      }
    });
    triggerSaveNotification();
  };

  const handleSaveVerification = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHotel(hotel.id, {
      verificationDocs: {
        businessReg,
        tourismLicense,
        taxId
      }
    });
    triggerSaveNotification();
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHotel(hotel.id, {
      settings: {
        currency,
        autoConfirmBookings: autoConfirm,
        defaultCancellationPolicy: defaultCancelPolicy
      }
    });
    triggerSaveNotification();
  };

  return (
    <div className="space-y-6">
      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Changes successfully saved to your property registry.
        </div>
      )}

      {/* 1. PROFILE */}
      {view === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900 font-display">Property Profile & Brand</h2>
            <p className="text-xs text-slate-500 mt-1">Configure your property's public listing, star rating, imagery, and address.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Property Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Property Type *</label>
              <select
                value={hotelType}
                onChange={(e) => setHotelType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                {['Hotel', 'Resort', 'Boutique Hotel', 'Apartment', 'Villa', 'Lodge', 'Guest House'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Official Star Rating</label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.5"
                value={starRating}
                onChange={(e) => setStarRating(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Starting Display Price ($)</label>
              <input
                type="number"
                min="1"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Cover Photo URL</label>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Logo URL</label>
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Street Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Region / State / Province</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Save className="w-4 h-4" /> Save Profile Changes
            </button>
          </div>
        </form>
      )}

      {/* 2. AMENITIES */}
      {view === 'amenities' && (
        <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900 font-display">Property Amenities Checklist</h2>
            <p className="text-xs text-slate-500 mt-1">
              Select all amenities provided at your establishment. Guests frequently filter by these.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {ALL_HOTEL_AMENITIES.map((item) => {
              const isSelected = amenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleToggleAmenity(item)}
                  className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-300 text-blue-900 shadow-sm'
                      : 'bg-slate-50/50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-xs font-bold">{item}</span>
                  {isSelected ? (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0"></span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. OPERATING INFO */}
      {view === 'operating' && (
        <form onSubmit={handleSaveOperating} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900 font-display">Operating Hours & House Rules</h2>
            <p className="text-xs text-slate-500 mt-1">Specify standard check-in/out policies and property regulations.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Standard Check-In Time</label>
              <input
                type="time"
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Standard Check-Out Time</label>
              <input
                type="time"
                value={checkOutTime}
                onChange={(e) => setCheckOutTime(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Quiet Hours Interval</label>
              <input
                type="text"
                value={quietHours}
                onChange={(e) => setQuietHours(e.target.value)}
                placeholder="23:00 - 07:00"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-4">
              <input
                type="checkbox"
                id="frontdesk24"
                checked={reception24h}
                onChange={(e) => setReception24h(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
              />
              <label htmlFor="frontdesk24" className="font-bold text-slate-800">
                24-Hour Front Desk / Night Porter Available
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">House Rules (one per line)</label>
              <textarea
                rows={4}
                value={houseRules}
                onChange={(e) => setHouseRules(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Save className="w-4 h-4" /> Save Operating Policies
            </button>
          </div>
        </form>
      )}

      {/* 4. CONTACT DETAILS */}
      {view === 'contact' && (
        <form onSubmit={handleSaveContact} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900 font-display">Guest Communication & Contact Channels</h2>
            <p className="text-xs text-slate-500 mt-1">Ensure travelers can directly reach your front desk staff.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Front Desk Phone *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Reservations Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">WhatsApp Concierge</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Official Website</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Save className="w-4 h-4" /> Save Contact Details
            </button>
          </div>
        </form>
      )}

      {/* 5. VERIFICATION */}
      {view === 'verification' && (
        <form onSubmit={handleSaveVerification} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Compliance & Licensing</h2>
              <p className="text-xs text-slate-500 mt-1">Official hospitality licenses and registered entity records.</p>
            </div>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
              {hotel.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Business Registration Number</label>
              <input
                type="text"
                value={businessReg}
                onChange={(e) => setBusinessReg(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Tourism Department License ID</label>
              <input
                type="text"
                value={tourismLicense}
                onChange={(e) => setTourismLicense(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Tax Identification / VAT Number</label>
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Save className="w-4 h-4" /> Save Verification Records
            </button>
          </div>
        </form>
      )}

      {/* 6. SETTINGS */}
      {view === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900 font-display">Property Hub Settings</h2>
            <p className="text-xs text-slate-500 mt-1">Configure default booking behavior, currencies, and cancellation policies.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Billing Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full sm:w-60 px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="USD">USD ($)</option>
                <option value="ZAR">ZAR (R)</option>
                <option value="ETB">ETB (Br)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="autoconfirm"
                checked={autoConfirm}
                onChange={(e) => setAutoConfirm(e.target.checked)}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
              />
              <label htmlFor="autoconfirm" className="font-bold text-slate-800">
                Instantly Auto-Confirm Bookings with Verified Payment
              </label>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Default Cancellation Policy</label>
              <input
                type="text"
                value={defaultCancelPolicy}
                onChange={(e) => setDefaultCancelPolicy(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <Save className="w-4 h-4" /> Save Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
