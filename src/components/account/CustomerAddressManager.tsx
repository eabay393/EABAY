import React, { useState } from 'react';
import { 
  MapPin, Plus, Home, Briefcase, Bookmark, Check, Trash2, Edit2, 
  X, CheckCircle2, Navigation, AlertCircle 
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { CustomerAddress, LocationData, AppCountryConfig } from '../../types';
import { confirmUserAction } from '../../lib/uiFeedback';

interface AddressFormData {
  label: 'HOME' | 'WORK' | 'OTHER';
  customLabel: string;
  recipientName: string;
  phone: string;
  countryCode: string;
  region: string;
  city: string;
  district: string;
  street: string;
  buildingUnit: string;
  postalCode: string;
  instructions: string;
  isDefault: boolean;
}

export const CustomerAddressManager: React.FC = () => {
  const { 
    user, 
    customerAddresses, 
    addCustomerAddress, 
    updateCustomerAddress, 
    deleteCustomerAddress, 
    setDefaultAddress,
    currentLocation,
    setLocation,
    countryConfigs 
  } = useAppStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const initialFormState: AddressFormData = {
    label: 'HOME',
    customLabel: '',
    recipientName: user?.displayName || '',
    phone: user?.phone || '',
    countryCode: currentLocation?.countryCode || countryConfigs[0]?.code || 'ZA',
    region: currentLocation?.region || '',
    city: currentLocation?.city || '',
    district: currentLocation?.district || '',
    street: '',
    buildingUnit: '',
    postalCode: currentLocation?.postalCode || '',
    instructions: '',
    isDefault: customerAddresses.length === 0
  };

  const [formData, setFormData] = useState<AddressFormData>(initialFormState);

  const selectedCountryConfig = countryConfigs.find(c => c.code === formData.countryCode) || countryConfigs[0];

  const handleOpenAdd = () => {
    setEditingAddressId(null);
    setFormData({
      ...initialFormState,
      countryCode: currentLocation?.countryCode || countryConfigs[0]?.code || 'ZA',
      region: currentLocation?.region || '',
      city: currentLocation?.city || '',
      district: currentLocation?.district || ''
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addr: CustomerAddress) => {
    setEditingAddressId(addr.id);
    setFormData({
      label: (addr.label as any) || 'HOME',
      customLabel: addr.customLabel || '',
      recipientName: addr.recipientName,
      phone: addr.phone,
      countryCode: addr.countryCode,
      region: addr.region || '',
      city: addr.city,
      district: addr.district || addr.suburb || '',
      street: addr.street,
      buildingUnit: addr.buildingUnit || '',
      postalCode: addr.postalCode || '',
      instructions: addr.instructions || '',
      isDefault: addr.isDefault
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirmUserAction({
      title: 'Delete Delivery Address',
      message: 'Are you sure you want to delete this delivery address?',
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (confirmed) {
      deleteCustomerAddress(id);
      setSuccessMsg('Address deleted successfully.');
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  const handleSetCurrentLocation = (addr: CustomerAddress) => {
    const newLoc: LocationData = {
      countryCode: addr.countryCode,
      country: addr.country,
      region: addr.region,
      city: addr.city,
      district: addr.district || addr.suburb,
      suburb: addr.suburb || addr.district,
      address: addr.street,
      addressLine1: addr.street,
      buildingUnit: addr.buildingUnit,
      postalCode: addr.postalCode,
      instructions: addr.instructions,
      coordinates: addr.latitude && addr.longitude ? { lat: addr.latitude, lng: addr.longitude } : undefined,
      latitude: addr.latitude,
      longitude: addr.longitude,
      activeCountry: addr.country,
      activeRegion: addr.region,
      activeCity: addr.city,
      activeDistrict: addr.district || addr.suburb,
      activePostalCode: addr.postalCode
    };
    setLocation(newLoc);
    setSuccessMsg(`Active delivery location set to ${addr.label} (${addr.city})`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.recipientName.trim()) {
      setFormError('Recipient name is required.');
      return;
    }
    if (!formData.phone.trim()) {
      setFormError('Phone number is required for delivery courier contact.');
      return;
    }
    if (!formData.street.trim()) {
      setFormError('Street address is required.');
      return;
    }
    if (!formData.city.trim()) {
      setFormError('City is required.');
      return;
    }

    const countryObj = countryConfigs.find(c => c.code === formData.countryCode) || selectedCountryConfig;

    if (editingAddressId) {
      updateCustomerAddress(editingAddressId, {
        label: formData.label,
        customLabel: formData.label === 'OTHER' ? formData.customLabel : undefined,
        recipientName: formData.recipientName.trim(),
        phone: formData.phone.trim(),
        country: countryObj.name,
        countryCode: countryObj.code,
        region: formData.region.trim() || undefined,
        city: formData.city.trim(),
        district: formData.district.trim() || undefined,
        suburb: formData.district.trim() || undefined,
        street: formData.street.trim(),
        buildingUnit: formData.buildingUnit.trim() || undefined,
        postalCode: formData.postalCode.trim() || undefined,
        instructions: formData.instructions.trim() || undefined,
        isDefault: formData.isDefault
      });
      setSuccessMsg('Address updated successfully.');
    } else {
      const newAddress: CustomerAddress = {
        id: `ADDR-${Date.now()}`,
        userId: user?.uid || 'guest-user',
        label: formData.label,
        customLabel: formData.label === 'OTHER' ? formData.customLabel : undefined,
        recipientName: formData.recipientName.trim(),
        phone: formData.phone.trim(),
        country: countryObj.name,
        countryCode: countryObj.code,
        region: formData.region.trim() || undefined,
        city: formData.city.trim(),
        district: formData.district.trim() || undefined,
        suburb: formData.district.trim() || undefined,
        street: formData.street.trim(),
        buildingUnit: formData.buildingUnit.trim() || undefined,
        postalCode: formData.postalCode.trim() || undefined,
        instructions: formData.instructions.trim() || undefined,
        isDefault: formData.isDefault,
        createdAt: Date.now()
      };
      addCustomerAddress(newAddress);
      setSuccessMsg('New delivery address saved.');
    }

    setIsModalOpen(false);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Toast Alert */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-sm font-bold">{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h3 className="text-lg font-black text-slate-900 font-display">Delivery Addresses</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your saved delivery locations for faster checkout and accurate delivery fee quotes.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl text-xs font-black shadow-md transition-all shrink-0"
        >
          <Plus className="w-4 h-4" /> Add New Address
        </button>
      </div>

      {/* Address List */}
      {customerAddresses.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <MapPin className="w-8 h-8" />
          </div>
          <h4 className="text-base font-bold text-slate-800 mb-1">No Saved Addresses</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
            You haven't saved any delivery addresses yet. Add your home, office, or custom location now.
          </p>
          <button
            onClick={handleOpenAdd}
            className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
          >
            Add Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customerAddresses.map((addr) => {
            const isCurrentlyActive = currentLocation?.city === addr.city && 
              (currentLocation?.district === addr.district || currentLocation?.address === addr.street);

            return (
              <div 
                key={addr.id}
                className={`p-5 rounded-3xl border transition-all flex flex-col justify-between ${
                  isCurrentlyActive 
                    ? 'bg-emerald-50/40 border-emerald-300 ring-2 ring-emerald-500/20 shadow-sm'
                    : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'
                }`}
              >
                <div>
                  {/* Top Bar: Icon + Labels + Default Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        isCurrentlyActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {addr.label === 'HOME' ? (
                          <Home className="w-4 h-4" />
                        ) : addr.label === 'WORK' ? (
                          <Briefcase className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <span className="font-bold text-sm text-slate-900">
                          {addr.label === 'OTHER' && addr.customLabel ? addr.customLabel : addr.label}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {addr.isDefault && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Default
                        </span>
                      )}
                      {isCurrentlyActive && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-900 text-white">
                          Active
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Address Details */}
                  <div className="text-xs text-slate-600 space-y-1 mt-2">
                    <p className="font-bold text-slate-900 text-sm">{addr.recipientName}</p>
                    <p className="text-slate-500 font-medium">{addr.phone}</p>
                    <p className="font-medium">
                      {addr.street}
                      {addr.buildingUnit ? `, ${addr.buildingUnit}` : ''}
                    </p>
                    <p className="text-slate-500">
                      {[addr.district || addr.suburb, addr.city, addr.region, addr.country].filter(Boolean).join(', ')}
                      {addr.postalCode ? ` (${addr.postalCode})` : ''}
                    </p>

                    {addr.instructions && (
                      <div className="mt-2.5 p-2 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-600 font-medium">
                        <span className="font-bold text-slate-700">Instructions:</span> {addr.instructions}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(addr)}
                      className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                      title="Edit Address"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(addr.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      title="Delete Address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {!addr.isDefault && (
                      <button
                        onClick={() => setDefaultAddress(addr.id)}
                        className="text-[11px] font-bold text-slate-500 hover:text-slate-900 px-2 py-1 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        Make Default
                      </button>
                    )}
                  </div>

                  {!isCurrentlyActive ? (
                    <button
                      onClick={() => handleSetCurrentLocation(addr)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5 text-slate-600" />
                      Deliver Here
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <Check className="w-4 h-4" /> Active Destination
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Address Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h3 className="text-base font-black text-slate-900 font-display">
                {editingAddressId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveForm} className="p-6 overflow-y-auto space-y-4 custom-scrollbar">
              
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Label Selector */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1.5">
                  Address Label
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['HOME', 'WORK', 'OTHER'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setFormData({ ...formData, label: lbl })}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-colors flex items-center justify-center gap-2 ${
                        formData.label === lbl
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {lbl === 'HOME' && <Home className="w-3.5 h-3.5" />}
                      {lbl === 'WORK' && <Briefcase className="w-3.5 h-3.5" />}
                      {lbl === 'OTHER' && <Bookmark className="w-3.5 h-3.5" />}
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              {formData.label === 'OTHER' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Custom Label Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Gym, Friend's House, Studio"
                    value={formData.customLabel}
                    onChange={(e) => setFormData({ ...formData, customLabel: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              )}

              {/* Recipient Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Morgan"
                    value={formData.recipientName}
                    onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Contact Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +27 82 123 4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* Country Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Country *
                </label>
                <select
                  value={formData.countryCode}
                  onChange={(e) => {
                    const nextCountry = countryConfigs.find(c => c.code === e.target.value);
                    setFormData({
                      ...formData,
                      countryCode: e.target.value,
                      region: nextCountry?.regions[0] || '',
                      city: nextCountry?.majorCities[0] || ''
                    });
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900 cursor-pointer"
                >
                  {countryConfigs.filter(c => c.isEnabled).map(c => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.currencyCode})
                    </option>
                  ))}
                </select>
              </div>

              {/* Region and City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {selectedCountryConfig.adminHierarchy?.regionLabel || 'Region / Province'}
                  </label>
                  {selectedCountryConfig.regions.length > 0 ? (
                    <select
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900 cursor-pointer"
                    >
                      <option value="">Select Region</option>
                      {selectedCountryConfig.regions.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      placeholder="e.g. Western Cape"
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {selectedCountryConfig.adminHierarchy?.cityLabel || 'City'} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Johannesburg"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* District / Suburb & Postal Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {selectedCountryConfig.adminHierarchy?.districtLabel || 'District / Suburb'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sandton Central, Rosebank"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2196"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* Street Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15 Alice Lane, Sandhurst Tower"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>

              {/* Building / Unit / Apt */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Apartment, Suite, Unit, or Floor (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Apt 4B, 3rd Floor"
                  value={formData.buildingUnit}
                  onChange={(e) => setFormData({ ...formData, buildingUnit: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>

              {/* Delivery Instructions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Delivery Notes / Courier Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Ring buzzer 402 at main gate. Leave with security desk if not available."
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900 resize-none"
                />
              </div>

              {/* Default Checkbox */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 border-slate-300 cursor-pointer"
                />
                <label htmlFor="isDefault" className="text-xs font-bold text-slate-800 cursor-pointer">
                  Set as my primary / default delivery address
                </label>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black shadow-md transition-colors"
                >
                  {editingAddressId ? 'Update Address' : 'Save Address'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
