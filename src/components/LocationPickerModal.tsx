import React, { useState, useMemo } from 'react';
import { 
  MapPin, Navigation, X, Check, Search, AlertCircle, Globe, ChevronRight, 
  ArrowLeft, Loader2, Home, Briefcase, Bookmark, ChevronDown, CheckCircle2, Sparkles 
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { getSearchableLocations, FlatLocationResult } from '../data/countries';
import { LocationData, AppCountryConfig, CustomerAddress } from '../types';
import { useGeolocation } from '../hooks/useGeolocation';
import { GoogleMapsLocationPicker } from './location/GoogleMapsLocationPicker';

export const LocationPickerModal: React.FC = () => {
  const { 
    isLocationModalOpen, 
    setLocationModalOpen, 
    setLocation, 
    currentLocation,
    countryConfigs,
    customerAddresses,
    user,
    addCustomerAddress
  } = useAppStore();
  
  const [activeTabMode, setActiveTabMode] = useState<'BROWSE' | 'ENTER_ADDRESS' | 'GOOGLE_MAP'>('BROWSE');
  const [step, setStep] = useState<'COUNTRY' | 'REGION' | 'CITY' | 'DISTRICT'>('COUNTRY');
  const [selectedCountry, setSelectedCountry] = useState<AppCountryConfig | null>(() => {
    if (currentLocation?.countryCode) {
      return countryConfigs.find(c => c.code === currentLocation.countryCode) || countryConfigs[0];
    }
    return countryConfigs[0] || null;
  });
  
  const [selectedRegion, setSelectedRegion] = useState<string>(currentLocation?.region || '');
  const [selectedCity, setSelectedCity] = useState<string>(currentLocation?.city || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [manualGpsError, setManualGpsError] = useState<string | null>(null);

  const {
    requestLocation,
    isLoading: gpsLoading,
    error: geoError,
    clearError: clearGeoError
  } = useGeolocation({
    enableHighAccuracy: true,
    syncWithStore: true
  });

  // Address entry form state
  const [addressForm, setAddressForm] = useState({
    countryCode: currentLocation?.countryCode || countryConfigs[0]?.code || 'ZA',
    region: currentLocation?.region || '',
    city: currentLocation?.city || '',
    district: currentLocation?.district || '',
    street: currentLocation?.addressLine1 || currentLocation?.address || '',
    buildingUnit: currentLocation?.buildingUnit || '',
    postalCode: currentLocation?.postalCode || '',
    instructions: currentLocation?.instructions || '',
    addressLabel: 'HOME',
    saveToAccount: false
  });

  // Instant global search results when user types >= 2 characters
  const searchResults: FlatLocationResult[] = useMemo(() => {
    if (searchQuery.trim().length < 2) return [];
    return getSearchableLocations(searchQuery);
  }, [searchQuery]);

  const handleUseGPS = async () => {
    setManualGpsError(null);
    clearGeoError();
    const loc = await requestLocation();
    if (loc) {
      setLocation(loc);
      setLocationModalOpen(false);
    }
  };

  const handleSelectSearchResult = (res: FlatLocationResult) => {
    const loc: LocationData = {
      countryCode: res.countryCode,
      country: res.countryName,
      region: res.region,
      city: res.city,
      district: res.district,
      suburb: res.district,
      postalCode: res.postalCode,
      coordinates: res.coordinates || { lat: 0, lng: 0 },
      latitude: res.coordinates?.lat,
      longitude: res.coordinates?.lng,
      activeCountry: res.countryName,
      activeRegion: res.region,
      activeCity: res.city,
      activeDistrict: res.district,
      activePostalCode: res.postalCode
    };
    setLocation(loc);
  };

  const handleSelectSavedAddress = (addr: CustomerAddress) => {
    const loc: LocationData = {
      countryCode: addr.countryCode,
      country: addr.country,
      region: addr.region,
      city: addr.city,
      district: addr.district || addr.suburb || addr.town,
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
    setLocation(loc);
  };

  const handleSelectCountry = (country: AppCountryConfig) => {
    setSelectedCountry(country);
    setSearchQuery('');
    setManualGpsError(null);
    clearGeoError();
    if (country.hierarchy && country.hierarchy.length > 0) {
      setStep('REGION');
    } else if (country.majorCities.length > 0) {
      setSelectedRegion('');
      setStep('CITY');
    } else {
      // Fallback
      setLocation({
        countryCode: country.code,
        country: country.name,
        city: country.majorCities[0] || country.name,
        activeCountry: country.name,
        activeCity: country.majorCities[0] || country.name
      });
    }
  };

  const handleSelectRegion = (region: string) => {
    setSelectedRegion(region);
    setSearchQuery('');
    setStep('CITY');
  };

  const handleSelectCity = (cityObj: { name: string; districts?: string[]; coordinates?: { lat: number; lng: number } }) => {
    if (!selectedCountry) return;
    setSelectedCity(cityObj.name);
    
    const newLoc: LocationData = {
      countryCode: selectedCountry.code,
      country: selectedCountry.name,
      region: selectedRegion || undefined,
      city: cityObj.name,
      coordinates: cityObj.coordinates || { lat: 0, lng: 0 },
      activeCountry: selectedCountry.name,
      activeRegion: selectedRegion || undefined,
      activeCity: cityObj.name
    };
    setLocation(newLoc);
  };

  const handleSelectDistrict = (district: string) => {
    if (!selectedCountry) return;
    const regionObj = selectedCountry.hierarchy?.find(h => h.region === selectedRegion);
    const cityObj = regionObj?.cities.find(c => c.name === selectedCity);

    const newLoc: LocationData = {
      countryCode: selectedCountry.code,
      country: selectedCountry.name,
      region: selectedRegion || undefined,
      city: selectedCity,
      district: district,
      suburb: district,
      coordinates: cityObj?.coordinates || { lat: 0, lng: 0 },
      activeCountry: selectedCountry.name,
      activeRegion: selectedRegion || undefined,
      activeCity: selectedCity,
      activeDistrict: district
    };
    setLocation(newLoc);
  };

  const handleApplyCustomAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.city.trim() || !addressForm.street.trim()) {
      return;
    }
    const country = countryConfigs.find(c => c.code === addressForm.countryCode) || countryConfigs[0];
    const loc: LocationData = {
      country: country.name,
      countryCode: country.code,
      region: addressForm.region.trim() || selectedRegion || undefined,
      city: addressForm.city.trim(),
      district: addressForm.district.trim() || undefined,
      suburb: addressForm.district.trim() || undefined,
      address: addressForm.street.trim(),
      addressLine1: addressForm.street.trim(),
      buildingUnit: addressForm.buildingUnit.trim() || undefined,
      postalCode: addressForm.postalCode.trim() || undefined,
      instructions: addressForm.instructions.trim() || undefined,
      activeCountry: country.name,
      activeRegion: addressForm.region.trim() || selectedRegion || undefined,
      activeCity: addressForm.city.trim(),
      activeDistrict: addressForm.district.trim() || undefined,
      activeAddress: addressForm.street.trim(),
      activePostalCode: addressForm.postalCode.trim() || undefined
    };

    if (addressForm.saveToAccount && user) {
      addCustomerAddress({
        id: `addr-${Date.now()}`,
        userId: user.uid,
        label: addressForm.addressLabel as any,
        recipientName: user.displayName || 'Customer',
        phone: user.phone || '',
        country: country.name,
        countryCode: country.code,
        region: addressForm.region.trim() || selectedRegion || undefined,
        city: addressForm.city.trim(),
        district: addressForm.district.trim() || undefined,
        street: addressForm.street.trim(),
        buildingUnit: addressForm.buildingUnit.trim() || undefined,
        postalCode: addressForm.postalCode.trim() || undefined,
        instructions: addressForm.instructions.trim() || undefined,
        isDefault: customerAddresses.length === 0,
        createdAt: Date.now()
      });
    }

    setLocation(loc);
  };

  const handleSkipDistrict = () => {
    if (!selectedCountry) return;
    const regionObj = selectedCountry.hierarchy?.find(h => h.region === selectedRegion);
    const cityObj = regionObj?.cities.find(c => c.name === selectedCity);

    const newLoc: LocationData = {
      countryCode: selectedCountry.code,
      country: selectedCountry.name,
      region: selectedRegion || undefined,
      city: selectedCity,
      coordinates: cityObj?.coordinates || { lat: 0, lng: 0 },
      activeCountry: selectedCountry.name,
      activeRegion: selectedRegion || undefined,
      activeCity: selectedCity
    };
    setLocation(newLoc);
  };

  const goBack = () => {
    setManualGpsError(null);
    clearGeoError();
    if (step === 'DISTRICT') setStep('CITY');
    else if (step === 'CITY') setStep('REGION');
    else if (step === 'REGION') setStep('COUNTRY');
    setSearchQuery('');
  };

  // Hierarchy navigation items
  const currentHierarchyRegions = useMemo(() => {
    if (!selectedCountry?.hierarchy) return selectedCountry?.regions || [];
    return selectedCountry.hierarchy.map(h => h.region);
  }, [selectedCountry]);

  const currentHierarchyCities = useMemo(() => {
    if (!selectedCountry) return [];
    if (selectedCountry.hierarchy && selectedRegion) {
      const reg = selectedCountry.hierarchy.find(h => h.region === selectedRegion);
      if (reg) return reg.cities;
    }
    // Fallback to major cities
    return selectedCountry.majorCities.map(c => ({ name: c, districts: [] }));
  }, [selectedCountry, selectedRegion]);

  const currentDistricts = useMemo(() => {
    const cityObj = currentHierarchyCities.find(c => c.name === selectedCity);
    return cityObj?.districts || [];
  }, [currentHierarchyCities, selectedCity]);

  if (!isLocationModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-0 md:p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full h-full md:h-auto md:max-h-[90vh] md:max-w-lg md:rounded-[36px] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-4 duration-300">
        
        {/* Header */}
        <div className="relative pt-safe bg-white z-10 shrink-0">
          <div className="flex items-center justify-between p-4 md:p-5 border-b border-slate-100">
            {step !== 'COUNTRY' && searchQuery.trim().length < 2 ? (
              <button 
                onClick={goBack} 
                className="p-2 text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                aria-label="Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center">
                <Globe className="w-5 h-5 text-slate-600" />
              </div>
            )}
            
            <div className="text-center">
              <h2 className="text-lg font-black font-display tracking-tight text-slate-900">
                {searchQuery.trim().length >= 2 
                  ? 'Search Results'
                  : step === 'COUNTRY' 
                    ? 'Select Country' 
                    : step === 'REGION' 
                      ? `${selectedCountry?.adminHierarchy?.regionLabel || 'Region'} (${selectedCountry?.name})`
                      : step === 'CITY'
                        ? `${selectedCountry?.adminHierarchy?.cityLabel || 'City'} (${selectedRegion})`
                        : `${selectedCountry?.adminHierarchy?.districtLabel || 'District / Suburb'} (${selectedCity})`}
              </h2>
              {currentLocation && (
                <p className="text-[11px] font-bold text-emerald-600 truncate max-w-[200px] md:max-w-xs">
                  Active: {[currentLocation.district, currentLocation.city, currentLocation.country].filter(Boolean).join(', ')}
                </p>
              )}
            </div>

            <button 
              onClick={() => setLocationModalOpen(false)} 
              className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Mode Switcher: Browse Areas vs Enter Exact Address */}
        <div className="flex border-b border-slate-100 bg-white px-5 pt-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTabMode('BROWSE')}
            className={`pb-2.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all mr-6 flex items-center gap-1.5 ${
              activeTabMode === 'BROWSE'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Browse & Search
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTabMode('ENTER_ADDRESS');
              setSearchQuery('');
            }}
            className={`pb-2.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              activeTabMode === 'ENTER_ADDRESS'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            Enter Address
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTabMode('GOOGLE_MAP');
              setSearchQuery('');
            }}
            className={`pb-2.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 ${
              activeTabMode === 'GOOGLE_MAP'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-400 hover:text-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Google Map Pin
          </button>
        </div>

        {/* Global Instant Search Input & Quick Cities (Visible in BROWSE mode) */}
        {activeTabMode === 'BROWSE' && (
          <div className="px-5 pt-3 pb-2 bg-white shrink-0 space-y-2">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search country, city, district, postal code..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-10 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] outline-none transition-all font-bold text-sm text-[#0F172A] placeholder:text-slate-400"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Quick Popular Cities */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-1 text-xs">
              <span className="text-[10px] font-black uppercase text-slate-400 shrink-0">Popular:</span>
              {[
                { city: 'Johannesburg', country: 'South Africa', code: 'ZA' },
                { city: 'Cape Town', country: 'South Africa', code: 'ZA' },
                { city: 'Durban', country: 'South Africa', code: 'ZA' },
                { city: 'Nairobi', country: 'Kenya', code: 'KE' },
                { city: 'Lagos', country: 'Nigeria', code: 'NG' },
                { city: 'Cairo', country: 'Egypt', code: 'EG' },
                { city: 'Dubai', country: 'United Arab Emirates', code: 'AE' },
                { city: 'London', country: 'United Kingdom', code: 'GB' },
              ].map(c => (
                <button
                  key={c.city}
                  type="button"
                  onClick={() => {
                    setLocation({
                      countryCode: c.code,
                      country: c.country,
                      city: c.city,
                      activeCountry: c.country,
                      activeCity: c.city
                    });
                  }}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-bold whitespace-nowrap transition-colors shrink-0"
                >
                  {c.city}
                </button>
              ))}
            </div>

            {searchQuery.trim().length > 0 && searchQuery.trim().length < 2 && (
              <p className="text-[11px] text-slate-400 font-medium ml-2">Type at least 2 characters to search globally...</p>
            )}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-8 bg-white custom-scrollbar">
          
          {/* ENTER_ADDRESS MODE */}
          {activeTabMode === 'ENTER_ADDRESS' ? (
            <form onSubmit={handleApplyCustomAddress} className="mt-4 space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-xs font-bold text-slate-700">Enter your full delivery address</p>
                <p className="text-[11px] text-slate-500 mt-0.5">This sets your active destination for orders and calculates exact delivery fees.</p>
              </div>

              {/* Country Selection */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  Country
                </label>
                <select
                  value={addressForm.countryCode}
                  onChange={e => {
                    const cCode = e.target.value;
                    const c = countryConfigs.find(item => item.code === cCode);
                    setAddressForm({
                      ...addressForm,
                      countryCode: cCode,
                      city: c?.majorCities[0] || addressForm.city
                    });
                  }}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-emerald-600"
                >
                  {countryConfigs.filter(c => c.isEnabled).map(c => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name} ({c.currencyCode})
                    </option>
                  ))}
                </select>
              </div>

              {/* City & District */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Johannesburg"
                    value={addressForm.city}
                    onChange={e => setAddressForm({ ...addressForm, city: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    District / Suburb
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sandton Central"
                    value={addressForm.district}
                    onChange={e => setAddressForm({ ...addressForm, district: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Street Address */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15 Alice Lane"
                  value={addressForm.street}
                  onChange={e => setAddressForm({ ...addressForm, street: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-emerald-600"
                />
              </div>

              {/* Building & Postal Code */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Building / Apt / Unit
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Apt 4B"
                    value={addressForm.buildingUnit}
                    onChange={e => setAddressForm({ ...addressForm, buildingUnit: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 2196"
                    value={addressForm.postalCode}
                    onChange={e => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              {/* Delivery Instructions */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Gate code, buzzer number, drop off instructions..."
                  value={addressForm.instructions}
                  onChange={e => setAddressForm({ ...addressForm, instructions: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 outline-none focus:border-emerald-600 resize-none"
                />
              </div>

              {/* Save to Account Checkbox if user is signed in */}
              {user && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="saveAddressCheck"
                    checked={addressForm.saveToAccount}
                    onChange={e => setAddressForm({ ...addressForm, saveToAccount: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="saveAddressCheck" className="text-xs font-bold text-slate-700 cursor-pointer">
                    Save to My Saved Addresses
                  </label>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!addressForm.city.trim() || !addressForm.street.trim()}
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-black text-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-md"
                >
                  Set Active Delivery Address
                </button>
              </div>
            </form>
          ) : activeTabMode === 'GOOGLE_MAP' ? (
            <div className="mt-4">
              <GoogleMapsLocationPicker />
            </div>
          ) : (
            <>
          
          {/* GPS Error Banner */}
          {(geoError || manualGpsError) && (
            <div className="mt-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 animate-in fade-in">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-bold">{geoError?.message || manualGpsError}</p>
                <p className="text-[11px] text-amber-700 mt-0.5">Please choose your city from the list below or allow location in your browser.</p>
              </div>
              <button 
                onClick={() => {
                  clearGeoError();
                  setManualGpsError(null);
                }} 
                className="text-amber-500 hover:text-amber-800 p-1"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Instant Search Results */}
          {searchQuery.trim().length >= 2 ? (
            <div className="space-y-1.5 mt-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Matches ({searchResults.length})
                </span>
                <span className="text-xs text-slate-500">Global Search</span>
              </div>

              {searchResults.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                    <Search className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">No matching location found</p>
                  <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                    Try searching by country name, major city, or postal code.
                  </p>
                </div>
              ) : (
                searchResults.map(result => (
                  <button
                    key={result.id}
                    onClick={() => handleSelectSearchResult(result)}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl shrink-0">{result.flag}</span>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 text-sm group-hover:text-emerald-700 transition-colors truncate">
                          {result.displayTitle}
                        </div>
                        <div className="text-xs text-slate-400 font-medium truncate">
                          {result.displaySubtitle}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-black px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg uppercase tracking-wider ml-2">
                      {result.level}
                    </span>
                  </button>
                ))
              )}
            </div>
          ) : (
            /* Standard Hierarchical Browsing & Quick Pickers */
            <div className="mt-3 space-y-4">
              
              {/* Use Current GPS Location */}
              {step === 'COUNTRY' && (
                <button
                  onClick={handleUseGPS}
                  disabled={gpsLoading}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-emerald-50 text-emerald-800 font-bold hover:bg-emerald-100 transition-colors border border-emerald-200/80 group shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                      {gpsLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Navigation className="w-5 h-5" />
                      )}
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-black text-emerald-900">
                        {gpsLoading ? 'Detecting GPS Position...' : 'Use Current Location'}
                      </div>
                      <div className="text-xs text-emerald-700 font-medium">
                        Automatic geocoding & nearby service matching
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}

              {/* Saved Customer Addresses (Quick Switch) */}
              {step === 'COUNTRY' && customerAddresses && customerAddresses.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Saved Addresses
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {customerAddresses.length} saved
                    </span>
                  </div>
                  <div className="space-y-2">
                    {customerAddresses.map(addr => {
                      const isActive = currentLocation?.city === addr.city && 
                        (currentLocation?.district === addr.district || currentLocation?.address === addr.street);

                      return (
                        <button
                          key={addr.id}
                          onClick={() => handleSelectSavedAddress(addr)}
                          className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left ${
                            isActive 
                              ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900 shadow-sm'
                              : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {addr.label === 'HOME' ? (
                                <Home className="w-4 h-4" />
                              ) : addr.label === 'WORK' ? (
                                <Briefcase className="w-4 h-4" />
                              ) : (
                                <Bookmark className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-slate-900">{addr.label}</span>
                                {addr.isDefault && (
                                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 truncate mt-0.5">
                                {[addr.street, addr.district, addr.city, addr.country].filter(Boolean).join(', ')}
                              </p>
                            </div>
                          </div>
                          {isActive && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 1: COUNTRY PICKER */}
              {step === 'COUNTRY' && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Supported Countries ({countryConfigs.filter(c => c.isEnabled).length})
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {countryConfigs.filter(c => c.isEnabled).map(country => {
                      const isSelected = currentLocation?.countryCode === country.code;
                      return (
                        <button
                          key={country.code}
                          onClick={() => handleSelectCountry(country)}
                          className={`w-full flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left group ${
                            isSelected 
                              ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                              : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <span className="text-2xl shrink-0">{country.flag}</span>
                            <div>
                              <div className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-slate-800 group-hover:text-slate-900'}`}>
                                {country.name}
                              </div>
                              <div className={`text-xs ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                                {country.currencyCode} ({country.currencySymbol}) • {country.regions.length} {country.adminHierarchy?.regionLabel || 'Regions'}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className={`w-5 h-5 ${isSelected ? 'text-emerald-400' : 'text-slate-300 group-hover:text-slate-600'}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: REGION PICKER */}
              {step === 'REGION' && selectedCountry && (
                <div className="space-y-1.5">
                  <div className="p-3 bg-slate-50 rounded-2xl mb-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{selectedCountry.flag}</span>
                      <span className="font-bold text-slate-700">{selectedCountry.name}</span>
                    </div>
                    <button onClick={() => setStep('COUNTRY')} className="text-emerald-600 font-bold hover:underline">
                      Change Country
                    </button>
                  </div>

                  <span className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                    Select {selectedCountry.adminHierarchy?.regionLabel || 'Region / Province'}
                  </span>

                  {currentHierarchyRegions.map(regionName => {
                    const isSelected = currentLocation?.region === regionName;
                    const regionHierarchy = selectedCountry.hierarchy?.find(h => h.region === regionName);
                    const cityCount = regionHierarchy?.cities.length || 0;

                    return (
                      <button
                        key={regionName}
                        onClick={() => handleSelectRegion(regionName)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left group ${
                          isSelected 
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                            : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                            {regionName}
                          </div>
                          {cityCount > 0 && (
                            <div className={`text-xs ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                              {cityCount} configured {selectedCountry.adminHierarchy?.cityLabel || 'cities'}
                            </div>
                          )}
                        </div>
                        <ChevronRight className={`w-5 h-5 ${isSelected ? 'text-emerald-400' : 'text-slate-300 group-hover:text-slate-600'}`} />
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Step 3: CITY PICKER */}
              {step === 'CITY' && selectedCountry && (
                <div className="space-y-1.5">
                  <div className="p-3 bg-slate-50 rounded-2xl mb-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{selectedCountry.flag}</span>
                      <span className="font-bold text-slate-700">{selectedRegion}, {selectedCountry.name}</span>
                    </div>
                    <button onClick={() => setStep('REGION')} className="text-emerald-600 font-bold hover:underline">
                      Change Region
                    </button>
                  </div>

                  <span className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                    Select {selectedCountry.adminHierarchy?.cityLabel || 'City'}
                  </span>

                  {currentHierarchyCities.map(cityObj => {
                    const isSelected = currentLocation?.city === cityObj.name;
                    return (
                      <button
                        key={cityObj.name}
                        onClick={() => handleSelectCity(cityObj)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left group ${
                          isSelected 
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                            : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                            {cityObj.name}
                          </div>
                          {cityObj.districts && cityObj.districts.length > 0 && (
                            <div className={`text-xs ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                              {cityObj.districts.length} {selectedCountry.adminHierarchy?.districtLabel || 'districts / suburbs'} available
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {cityObj.districts && cityObj.districts.length > 0 ? (
                            <span className={`text-xs font-bold ${isSelected ? 'text-emerald-400' : 'text-emerald-600'}`}>
                              Choose District
                            </span>
                          ) : (
                            isSelected && <Check className="w-5 h-5 text-emerald-400" />
                          )}
                          <ChevronRight className={`w-5 h-5 ${isSelected ? 'text-emerald-400' : 'text-slate-300 group-hover:text-slate-600'}`} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Step 4: DISTRICT / SUBURB PICKER */}
              {step === 'DISTRICT' && selectedCountry && (
                <div className="space-y-2">
                  <div className="p-3 bg-slate-50 rounded-2xl mb-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{selectedCountry.flag}</span>
                      <span className="font-bold text-slate-700">{selectedCity}, {selectedRegion}</span>
                    </div>
                    <button onClick={() => setStep('CITY')} className="text-emerald-600 font-bold hover:underline">
                      Change City
                    </button>
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Select {selectedCountry.adminHierarchy?.districtLabel || 'District / Suburb'}
                    </span>
                    <button 
                      onClick={handleSkipDistrict}
                      className="text-xs font-bold text-slate-600 hover:text-slate-900 underline"
                    >
                      Use Entire {selectedCity}
                    </button>
                  </div>

                  {currentDistricts.map(district => {
                    const isSelected = currentLocation?.district === district;
                    return (
                      <button
                        key={district}
                        onClick={() => handleSelectDistrict(district)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left group ${
                          isSelected 
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                            : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                          {district}
                        </span>
                        {isSelected ? (
                          <Check className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

            </div>
          )}
          </>
          )}
        </div>
      </div>
    </div>
  );
};
