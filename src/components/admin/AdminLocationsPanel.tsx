import React, { useState } from 'react';
import { 
  Globe, MapPin, Map, Plus, Search, Edit2, Trash2, CheckCircle2, 
  X, AlertTriangle, ShieldCheck, DollarSign, Clock, Truck, ChevronRight 
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { AppCountryConfig, ServiceArea, ServiceAreaType } from '../../types';

interface AdminLocationsPanelProps {
  initialSubTab?: 'countries' | 'hierarchy' | 'zones';
}

export const AdminLocationsPanel: React.FC<AdminLocationsPanelProps> = ({ initialSubTab = 'countries' }) => {
  const { 
    countryConfigs, 
    addCountryConfig,
    updateCountryConfig, 
    toggleCountryEnabled, 
    serviceAreas, 
    addServiceArea, 
    updateServiceArea, 
    deleteServiceArea,
    restaurants,
    shops 
  } = useAppStore();

  const [activeSubTab, setActiveSubTab] = useState<'countries' | 'hierarchy' | 'zones'>(initialSubTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(countryConfigs[0]?.code || 'ZA');

  // Country Delivery Fee Editing Modal State
  const [editingCountry, setEditingCountry] = useState<AppCountryConfig | null>(null);
  const [countryFeeForm, setCountryFeeForm] = useState({
    baseDeliveryFee: 2.50,
    perKmRate: 0.50,
    minDeliveryFee: 1.50,
    freeDeliveryThreshold: 25.00,
    defaultRadiusKm: 15
  });

  // Country Add Modal State
  const [isAddCountryModalOpen, setIsAddCountryModalOpen] = useState(false);
  const [newCountryForm, setNewCountryForm] = useState({
    name: '',
    code: '',
    flag: '🌍',
    currencyCode: 'USD',
    currencySymbol: '$',
    phoneCode: '+1',
    timezone: 'UTC',
    regions: '',
    majorCities: '',
    baseDeliveryFee: 3.00,
    perKmRate: 0.50,
    minDeliveryFee: 1.50,
    freeDeliveryThreshold: 30.00,
    defaultRadiusKm: 15
  });

  // Country Features & Commission Edit Modal
  const [editingFeaturesCountry, setEditingFeaturesCountry] = useState<AppCountryConfig | null>(null);
  const [featuresForm, setFeaturesForm] = useState({
    taxPercent: 15,
    commissionPercent: 10,
    foodDelivery: true,
    groceryDelivery: true,
    marketplaceShop: true,
    hotelBooking: true,
    servicesBooking: true,
    printingPress: true,
    jobPortal: true
  });

  // Hierarchy Expansion Modals (Region, City, District)
  const [isAddRegionModalOpen, setIsAddRegionModalOpen] = useState(false);
  const [newRegionInput, setNewRegionInput] = useState('');

  const [isAddCityModalOpen, setIsAddCityModalOpen] = useState(false);
  const [targetRegionForCity, setTargetRegionForCity] = useState('');
  const [newCityName, setNewCityName] = useState('');
  const [newCityDistricts, setNewCityDistricts] = useState('');

  const [isAddDistrictModalOpen, setIsAddDistrictModalOpen] = useState(false);
  const [targetRegionForDistrict, setTargetRegionForDistrict] = useState('');
  const [targetCityForDistrict, setTargetCityForDistrict] = useState('');
  const [newDistrictName, setNewDistrictName] = useState('');

  // Service Area Creation / Editing Modal State
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [zoneForm, setZoneForm] = useState<{
    businessId: string;
    businessType: 'RESTAURANT' | 'SHOP' | 'GROCERY' | 'HOTEL' | 'SERVICE' | 'PRINTING' | 'COURIER';
    areaType: ServiceAreaType;
    countryCode: string;
    region: string;
    city: string;
    district: string;
    postalCode: string;
    radiusKm: number;
    deliveryFee: number;
    estimatedDeliveryMin: number;
    minOrderAmount: number;
    isActive: boolean;
  }>({
    businessId: '',
    businessType: 'RESTAURANT',
    areaType: 'CITY',
    countryCode: 'ZA',
    region: 'Gauteng',
    city: 'Johannesburg',
    district: '',
    postalCode: '',
    radiusKm: 10,
    deliveryFee: 3.00,
    estimatedDeliveryMin: 30,
    minOrderAmount: 10.00,
    isActive: true
  });

  const selectedCountry = countryConfigs.find(c => c.code === selectedCountryCode) || countryConfigs[0];

  const handleOpenEditCountryFees = (country: AppCountryConfig) => {
    setEditingCountry(country);
    setCountryFeeForm({
      baseDeliveryFee: country.deliverySettings?.baseDeliveryFee || 2.50,
      perKmRate: country.deliverySettings?.perKmRate || 0.50,
      minDeliveryFee: country.deliverySettings?.minDeliveryFee || 1.50,
      freeDeliveryThreshold: country.deliverySettings?.freeDeliveryThreshold || 30.00,
      defaultRadiusKm: country.deliverySettings?.defaultRadiusKm || 15
    });
  };

  const handleSaveCountryFees = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCountry) return;

    updateCountryConfig(editingCountry.code, {
      deliverySettings: {
        baseDeliveryFee: Number(countryFeeForm.baseDeliveryFee),
        perKmRate: Number(countryFeeForm.perKmRate),
        minDeliveryFee: Number(countryFeeForm.minDeliveryFee),
        freeDeliveryThreshold: Number(countryFeeForm.freeDeliveryThreshold),
        defaultRadiusKm: Number(countryFeeForm.defaultRadiusKm),
        currency: editingCountry.currencyCode,
        currencySymbol: editingCountry.currencySymbol
      }
    });

    setEditingCountry(null);
  };

  const handleCreateCountry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCountryForm.name || !newCountryForm.code) return;

    const codeUpper = newCountryForm.code.toUpperCase().trim();
    const regionList = newCountryForm.regions.split(',').map(r => r.trim()).filter(Boolean);
    const cityList = newCountryForm.majorCities.split(',').map(c => c.trim()).filter(Boolean);

    const newCountry: AppCountryConfig = {
      code: codeUpper,
      name: newCountryForm.name.trim(),
      flag: newCountryForm.flag || '🌍',
      currencyCode: newCountryForm.currencyCode.toUpperCase().trim(),
      currencySymbol: newCountryForm.currencySymbol.trim(),
      phoneCode: newCountryForm.phoneCode.trim(),
      timezone: newCountryForm.timezone.trim(),
      regions: regionList.length > 0 ? regionList : ['Central Region'],
      majorCities: cityList.length > 0 ? cityList : ['Capital City'],
      isEnabled: true,
      iso3: codeUpper.length === 2 ? `${codeUpper}X` : codeUpper,
      adminHierarchy: {
        regionLabel: 'Province / State',
        cityLabel: 'City',
        districtLabel: 'District / Suburb'
      },
      hierarchy: [
        {
          region: regionList[0] || 'Central Region',
          cities: [
            {
              name: cityList[0] || 'Capital City',
              districts: ['Central District', 'North Suburb', 'South Suburb'],
              postalCodes: ['1001', '1002']
            }
          ]
        }
      ],
      deliverySettings: {
        baseDeliveryFee: Number(newCountryForm.baseDeliveryFee),
        perKmRate: Number(newCountryForm.perKmRate),
        minDeliveryFee: Number(newCountryForm.minDeliveryFee),
        freeDeliveryThreshold: Number(newCountryForm.freeDeliveryThreshold),
        defaultRadiusKm: Number(newCountryForm.defaultRadiusKm),
        currency: newCountryForm.currencyCode.toUpperCase().trim(),
        currencySymbol: newCountryForm.currencySymbol.trim()
      }
    };

    addCountryConfig(newCountry);
    setIsAddCountryModalOpen(false);
    setSelectedCountryCode(codeUpper);
    setNewCountryForm({
      name: '',
      code: '',
      flag: '🌍',
      currencyCode: 'USD',
      currencySymbol: '$',
      phoneCode: '+1',
      timezone: 'UTC',
      regions: '',
      majorCities: '',
      baseDeliveryFee: 3.00,
      perKmRate: 0.50,
      minDeliveryFee: 1.50,
      freeDeliveryThreshold: 30.00,
      defaultRadiusKm: 15
    });
  };

  const handleOpenEditFeatures = (country: AppCountryConfig) => {
    setEditingFeaturesCountry(country);
    setFeaturesForm({
      taxPercent: (country as any).taxPercent ?? 15,
      commissionPercent: (country as any).commissionPercent ?? 10,
      foodDelivery: (country as any).features?.food ?? true,
      groceryDelivery: (country as any).features?.grocery ?? true,
      marketplaceShop: (country as any).features?.shop ?? true,
      hotelBooking: (country as any).features?.hotels ?? true,
      servicesBooking: (country as any).features?.services ?? true,
      printingPress: (country as any).features?.printing ?? true,
      jobPortal: (country as any).features?.jobs ?? true
    });
  };

  const handleSaveFeatures = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFeaturesCountry) return;

    updateCountryConfig(editingFeaturesCountry.code, {
      ...editingFeaturesCountry,
      taxPercent: Number(featuresForm.taxPercent),
      commissionPercent: Number(featuresForm.commissionPercent),
      features: {
        food: featuresForm.foodDelivery,
        grocery: featuresForm.groceryDelivery,
        shop: featuresForm.marketplaceShop,
        hotels: featuresForm.hotelBooking,
        services: featuresForm.servicesBooking,
        printing: featuresForm.printingPress,
        jobs: featuresForm.jobPortal
      }
    } as any);

    setEditingFeaturesCountry(null);
  };

  const handleAddRegion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRegionInput.trim() || !selectedCountry) return;

    const rName = newRegionInput.trim();
    const updatedRegions = Array.from(new Set([...selectedCountry.regions, rName]));
    const currentHierarchy = selectedCountry.hierarchy || [];
    const updatedHierarchy = [
      ...currentHierarchy,
      {
        region: rName,
        cities: []
      }
    ];

    updateCountryConfig(selectedCountry.code, {
      regions: updatedRegions,
      hierarchy: updatedHierarchy
    });

    setNewRegionInput('');
    setIsAddRegionModalOpen(false);
  };

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName.trim() || !targetRegionForCity || !selectedCountry) return;

    const cName = newCityName.trim();
    const dList = newCityDistricts.split(',').map(d => d.trim()).filter(Boolean);
    const updatedMajorCities = Array.from(new Set([...selectedCountry.majorCities, cName]));

    const currentHierarchy = selectedCountry.hierarchy || [];
    const updatedHierarchy = currentHierarchy.map(reg => {
      if (reg.region === targetRegionForCity) {
        return {
          ...reg,
          cities: [
            ...reg.cities,
            {
              name: cName,
              districts: dList.length > 0 ? dList : ['Center District'],
              postalCodes: ['1000']
            }
          ]
        };
      }
      return reg;
    });

    updateCountryConfig(selectedCountry.code, {
      majorCities: updatedMajorCities,
      hierarchy: updatedHierarchy
    });

    setNewCityName('');
    setNewCityDistricts('');
    setIsAddCityModalOpen(false);
  };

  const handleAddDistrict = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDistrictName.trim() || !targetRegionForDistrict || !targetCityForDistrict || !selectedCountry) return;

    const dName = newDistrictName.trim();
    const currentHierarchy = selectedCountry.hierarchy || [];
    const updatedHierarchy = currentHierarchy.map(reg => {
      if (reg.region === targetRegionForDistrict) {
        return {
          ...reg,
          cities: reg.cities.map(city => {
            if (city.name === targetCityForDistrict) {
              const currentDistricts = city.districts || [];
              return {
                ...city,
                districts: Array.from(new Set([...currentDistricts, dName]))
              };
            }
            return city;
          })
        };
      }
      return reg;
    });

    updateCountryConfig(selectedCountry.code, {
      hierarchy: updatedHierarchy
    });

    setNewDistrictName('');
    setIsAddDistrictModalOpen(false);
  };

  const handleOpenCreateZone = () => {
    setEditingZoneId(null);
    setZoneForm({
      businessId: restaurants[0]?.id || 'global-platform',
      businessType: 'RESTAURANT',
      areaType: 'CITY',
      countryCode: selectedCountryCode,
      region: selectedCountry?.regions[0] || '',
      city: selectedCountry?.majorCities[0] || '',
      district: '',
      postalCode: '',
      radiusKm: 12,
      deliveryFee: 3.50,
      estimatedDeliveryMin: 35,
      minOrderAmount: 15.00,
      isActive: true
    });
    setIsZoneModalOpen(true);
  };

  const handleOpenEditZone = (zone: ServiceArea) => {
    setEditingZoneId(zone.id);
    setZoneForm({
      businessId: zone.businessId,
      businessType: zone.businessType,
      areaType: zone.areaType,
      countryCode: zone.countryCode,
      region: zone.region || '',
      city: zone.city || '',
      district: zone.district || '',
      postalCode: zone.postalCode || '',
      radiusKm: zone.radiusKm || 10,
      deliveryFee: zone.deliveryFee || 0,
      estimatedDeliveryMin: zone.estimatedDeliveryMin || 30,
      minOrderAmount: zone.minOrderAmount || 0,
      isActive: zone.isActive
    });
    setIsZoneModalOpen(true);
  };

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    const allBusinesses = [
      ...restaurants.map(r => ({ id: r.id, name: r.name })),
      ...shops.map(s => ({ id: s.id, name: s.name }))
    ];
    const bName = allBusinesses.find(b => b.id === zoneForm.businessId)?.name || 'Platform Wide';

    if (editingZoneId) {
      updateServiceArea(editingZoneId, {
        ...zoneForm,
        businessName: bName
      });
    } else {
      const newZone: ServiceArea = {
        id: `SA-${Date.now()}`,
        businessId: zoneForm.businessId,
        businessName: bName,
        businessType: zoneForm.businessType,
        areaType: zoneForm.areaType,
        countryCode: zoneForm.countryCode,
        region: zoneForm.region || undefined,
        city: zoneForm.city || undefined,
        district: zoneForm.district || undefined,
        postalCode: zoneForm.postalCode || undefined,
        radiusKm: zoneForm.radiusKm,
        deliveryFee: Number(zoneForm.deliveryFee),
        estimatedDeliveryMin: Number(zoneForm.estimatedDeliveryMin),
        minOrderAmount: Number(zoneForm.minOrderAmount),
        isActive: zoneForm.isActive
      };
      addServiceArea(newZone);
    }

    setIsZoneModalOpen(false);
  };

  const filteredCountries = countryConfigs.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.currencyCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Navigation Tabs */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('countries')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
              activeSubTab === 'countries'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Globe className="w-4 h-4 text-emerald-600" />
            Global Countries ({countryConfigs.length})
          </button>
          
          <button
            onClick={() => setActiveSubTab('hierarchy')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
              activeSubTab === 'hierarchy'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            Hierarchy & Cities
          </button>

          <button
            onClick={() => setActiveSubTab('zones')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
              activeSubTab === 'zones'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Map className="w-4 h-4 text-emerald-600" />
            Delivery Zones ({serviceAreas.length})
          </button>
        </div>

        {activeSubTab === 'zones' && (
          <button
            onClick={handleOpenCreateZone}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl text-xs font-black shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Delivery Zone
          </button>
        )}
      </div>

      {/* 1. COUNTRIES TAB */}
      {activeSubTab === 'countries' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative flex-1 w-full max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search countries, currency, or ISO code..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-slate-900"
              />
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <span className="text-xs font-bold text-slate-500">
                {filteredCountries.length} countries
              </span>
              <button
                onClick={() => setIsAddCountryModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Country
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCountries.map(country => (
              <div 
                key={country.code}
                className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between hover:border-slate-200 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{country.flag}</span>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm leading-tight">{country.name}</h4>
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                          {country.code} • {country.iso3 || country.code}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => toggleCountryEnabled(country.code)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-colors ${
                        country.isEnabled 
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' 
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {country.isEnabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-2xl space-y-1.5 text-xs text-slate-600 mb-4">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold">Currency:</span>
                      <span className="font-bold text-slate-800">{country.currencyCode} ({country.currencySymbol})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold">Phone Code:</span>
                      <span className="font-bold text-slate-800">{country.phoneCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold">Timezone:</span>
                      <span className="font-bold text-slate-800">{country.timezone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold">Tax & Commission:</span>
                      <span className="font-bold text-slate-800">
                        {(country as any).taxPercent ?? 15}% VAT • {(country as any).commissionPercent ?? 10}% Fee
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-700">Delivery Pricing</span>
                      <span className="font-bold text-emerald-600">
                        Base: {country.currencySymbol}{country.deliverySettings?.baseDeliveryFee || 2.50}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium">
                      +{country.currencySymbol}{country.deliverySettings?.perKmRate || 0.50}/km • Free above {country.currencySymbol}{country.deliverySettings?.freeDeliveryThreshold || 30}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSelectedCountryCode(country.code);
                      setActiveSubTab('hierarchy');
                    }}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1"
                  >
                    View Hierarchy <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditFeatures(country)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                      title="Features & Commission"
                    >
                      Features
                    </button>
                    <button
                      onClick={() => handleOpenEditCountryFees(country)}
                      className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                      title="Configure Delivery Rates"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. HIERARCHY & CITIES TAB */}
      {activeSubTab === 'hierarchy' && selectedCountry && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{selectedCountry.flag}</span>
              <div>
                <h3 className="font-black text-slate-900 text-base font-display">
                  {selectedCountry.name} Administrative Hierarchy
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedCountry.adminHierarchy?.regionLabel || 'Region'} → {selectedCountry.adminHierarchy?.cityLabel || 'City'} → {selectedCountry.adminHierarchy?.districtLabel || 'District / Suburb'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsAddRegionModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add {selectedCountry.adminHierarchy?.regionLabel || 'Region'}
              </button>

              <span className="text-xs font-bold text-slate-400">Switch Country:</span>
              <select
                value={selectedCountryCode}
                onChange={e => setSelectedCountryCode(e.target.value)}
                className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:border-slate-900 cursor-pointer"
              >
                {countryConfigs.map(c => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {selectedCountry.hierarchy && selectedCountry.hierarchy.length > 0 ? (
              selectedCountry.hierarchy.map((regHierarchy, idx) => (
                <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-xs font-black uppercase tracking-wider">
                        {selectedCountry.adminHierarchy?.regionLabel || 'Region'}
                      </span>
                      <h4 className="text-base font-black text-slate-900">{regHierarchy.region}</h4>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400">
                        {regHierarchy.cities.length} {selectedCountry.adminHierarchy?.cityLabel || 'Cities'}
                      </span>
                      <button
                        onClick={() => {
                          setTargetRegionForCity(regHierarchy.region);
                          setIsAddCityModalOpen(true);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold transition-colors"
                      >
                        <Plus className="w-3 h-3" /> Add City
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {regHierarchy.cities.map((city, cIdx) => (
                      <div key={cIdx} className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2">
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-slate-900 text-sm">{city.name}</h5>
                          <button
                            onClick={() => {
                              setTargetRegionForDistrict(regHierarchy.region);
                              setTargetCityForDistrict(city.name);
                              setIsAddDistrictModalOpen(true);
                            }}
                            className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5"
                          >
                            <Plus className="w-3 h-3" /> Add Suburb
                          </button>
                        </div>

                        {city.districts && city.districts.length > 0 && (
                          <div>
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                              {selectedCountry.adminHierarchy?.districtLabel || 'Districts / Suburbs'}:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {city.districts.map((d, dIdx) => (
                                <span key={dIdx} className="px-2 py-0.5 bg-white rounded-lg border border-slate-200 text-slate-700 text-[11px] font-bold">
                                  {d}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {city.postalCodes && city.postalCodes.length > 0 && (
                          <div className="pt-1">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                              Postal Codes:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {city.postalCodes.map((pc, pIdx) => (
                                <span key={pIdx} className="px-1.5 py-0.5 bg-slate-200/70 text-slate-700 rounded text-[10px] font-mono font-bold">
                                  {pc}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white p-8 rounded-3xl border border-slate-100 text-center">
                <p className="text-slate-500 font-bold">
                  Major cities for {selectedCountry.name}: {selectedCountry.majorCities.join(', ')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. SERVICE AREAS & DELIVERY ZONES TAB */}
      {activeSubTab === 'zones' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between gap-4">
            <span className="text-xs font-bold text-slate-500">
              Active Delivery Service Areas ({serviceAreas.length})
            </span>
          </div>

          {serviceAreas.length === 0 ? (
            <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center shadow-sm">
              <Map className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-800 mb-1">No Delivery Zones Configured</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
                Create service areas for restaurants and shops to enforce geographic delivery boundaries.
              </p>
              <button
                onClick={handleOpenCreateZone}
                className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Add First Zone
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {serviceAreas.map(zone => (
                <div 
                  key={zone.id}
                  className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between hover:border-slate-200 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200/60 rounded-full text-[10px] font-black uppercase tracking-wider">
                        {zone.areaType} ZONE
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        zone.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {zone.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm mb-1">{zone.businessName || 'Platform Merchant'}</h4>
                    <p className="text-xs text-slate-500 font-medium mb-3">
                      {[zone.district, zone.city, zone.region, zone.countryCode].filter(Boolean).join(', ')}
                    </p>

                    <div className="bg-slate-50 p-3 rounded-2xl space-y-1 text-xs text-slate-600 mb-3">
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">Delivery Fee:</span>
                        <span className="font-bold text-slate-800">${zone.deliveryFee?.toFixed(2) || '0.00'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">Estimated Time:</span>
                        <span className="font-bold text-slate-800">{zone.estimatedDeliveryMin || 30} mins</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400 font-bold">Min Order:</span>
                        <span className="font-bold text-slate-800">${zone.minOrderAmount?.toFixed(2) || '0.00'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEditZone(zone)}
                      className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                      title="Edit Zone"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteServiceArea(zone.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      title="Delete Zone"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Country Delivery Rates Modal */}
      {editingCountry && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{editingCountry.flag}</span>
                <h3 className="font-black text-slate-900 text-sm font-display">
                  Delivery Rates: {editingCountry.name}
                </h3>
              </div>
              <button onClick={() => setEditingCountry(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCountryFees} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Base Delivery Fee ({editingCountry.currencyCode})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={countryFeeForm.baseDeliveryFee}
                  onChange={e => setCountryFeeForm({ ...countryFeeForm, baseDeliveryFee: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Per Kilometer Rate ({editingCountry.currencyCode})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={countryFeeForm.perKmRate}
                  onChange={e => setCountryFeeForm({ ...countryFeeForm, perKmRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Free Delivery Threshold ({editingCountry.currencyCode})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={countryFeeForm.freeDeliveryThreshold}
                  onChange={e => setCountryFeeForm({ ...countryFeeForm, freeDeliveryThreshold: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Default Maximum Radius (Kilometers)
                </label>
                <input
                  type="number"
                  required
                  value={countryFeeForm.defaultRadiusKm}
                  onChange={e => setCountryFeeForm({ ...countryFeeForm, defaultRadiusKm: parseInt(e.target.value) || 10 })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingCountry(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-black shadow-md hover:bg-slate-800 transition-colors"
                >
                  Save Rates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Service Area Modal */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h3 className="font-black text-slate-900 text-sm font-display">
                {editingZoneId ? 'Edit Delivery Service Area' : 'Add Delivery Service Area'}
              </h3>
              <button onClick={() => setIsZoneModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveZone} className="p-6 overflow-y-auto space-y-4 custom-scrollbar">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Business Type
                  </label>
                  <select
                    value={zoneForm.businessType}
                    onChange={e => setZoneForm({ ...zoneForm, businessType: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900 cursor-pointer"
                  >
                    <option value="RESTAURANT">Restaurant</option>
                    <option value="SHOP">Shop</option>
                    <option value="GROCERY">Grocery</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Zone Rule Type
                  </label>
                  <select
                    value={zoneForm.areaType}
                    onChange={e => setZoneForm({ ...zoneForm, areaType: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900 cursor-pointer"
                  >
                    <option value="CITY">City-wide</option>
                    <option value="DISTRICT">Specific District</option>
                    <option value="RADIUS">Radius from Store</option>
                    <option value="POSTAL_CODE">Postal Code</option>
                    <option value="NATIONWIDE">Nationwide</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                  <select
                    value={zoneForm.countryCode}
                    onChange={e => setZoneForm({ ...zoneForm, countryCode: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900 cursor-pointer"
                  >
                    {countryConfigs.map(c => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={zoneForm.city}
                    onChange={e => setZoneForm({ ...zoneForm, city: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {zoneForm.areaType === 'DISTRICT' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">District / Suburb</label>
                  <input
                    type="text"
                    placeholder="e.g. Sandton Central"
                    value={zoneForm.district}
                    onChange={e => setZoneForm({ ...zoneForm, district: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Fee</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={zoneForm.deliveryFee}
                    onChange={e => setZoneForm({ ...zoneForm, deliveryFee: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Est. Minutes</label>
                  <input
                    type="number"
                    required
                    value={zoneForm.estimatedDeliveryMin}
                    onChange={e => setZoneForm({ ...zoneForm, estimatedDeliveryMin: parseInt(e.target.value) || 30 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Min Order</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={zoneForm.minOrderAmount}
                    onChange={e => setZoneForm({ ...zoneForm, minOrderAmount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="zoneActive"
                  checked={zoneForm.isActive}
                  onChange={e => setZoneForm({ ...zoneForm, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900 border-slate-300"
                />
                <label htmlFor="zoneActive" className="text-xs font-bold text-slate-800">
                  Zone is Active and Accepting Deliveries
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsZoneModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black shadow-md transition-colors"
                >
                  {editingZoneId ? 'Update Zone' : 'Create Zone'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Country Modal */}
      {isAddCountryModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-slate-900 text-base font-display">Add Global Country</h3>
              </div>
              <button onClick={() => setIsAddCountryModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCountry} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Country Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kenya"
                    value={newCountryForm.name}
                    onChange={e => setNewCountryForm({ ...newCountryForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ISO-2 Code</label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    placeholder="KE"
                    value={newCountryForm.code}
                    onChange={e => setNewCountryForm({ ...newCountryForm, code: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 uppercase focus:bg-white focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Flag Emoji</label>
                  <input
                    type="text"
                    value={newCountryForm.flag}
                    onChange={e => setNewCountryForm({ ...newCountryForm, flag: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 text-center"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Currency</label>
                  <input
                    type="text"
                    required
                    placeholder="KES"
                    value={newCountryForm.currencyCode}
                    onChange={e => setNewCountryForm({ ...newCountryForm, currencyCode: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Symbol</label>
                  <input
                    type="text"
                    required
                    placeholder="KSh"
                    value={newCountryForm.currencySymbol}
                    onChange={e => setNewCountryForm({ ...newCountryForm, currencySymbol: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="+254"
                    value={newCountryForm.phoneCode}
                    onChange={e => setNewCountryForm({ ...newCountryForm, phoneCode: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Regions / States (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Nairobi County, Mombasa County, Kisumu County"
                  value={newCountryForm.regions}
                  onChange={e => setNewCountryForm({ ...newCountryForm, regions: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Major Cities (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Nairobi, Mombasa, Kisumu"
                  value={newCountryForm.majorCities}
                  onChange={e => setNewCountryForm({ ...newCountryForm, majorCities: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Base Delivery Fee</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newCountryForm.baseDeliveryFee}
                    onChange={e => setNewCountryForm({ ...newCountryForm, baseDeliveryFee: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rate per KM</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newCountryForm.perKmRate}
                    onChange={e => setNewCountryForm({ ...newCountryForm, perKmRate: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddCountryModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md"
                >
                  Add Country
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Country Features & Commission Modal */}
      {editingFeaturesCountry && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{editingFeaturesCountry.flag}</span>
                <h3 className="font-black text-slate-900 text-sm font-display">
                  Tax, Commission & Features: {editingFeaturesCountry.name}
                </h3>
              </div>
              <button onClick={() => setEditingFeaturesCountry(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFeatures} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">VAT / Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={featuresForm.taxPercent}
                    onChange={e => setFeaturesForm({ ...featuresForm, taxPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Platform Commission (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={featuresForm.commissionPercent}
                    onChange={e => setFeaturesForm({ ...featuresForm, commissionPercent: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="block text-xs font-bold text-slate-700 mb-2">Enabled Country Modules</span>
                <div className="space-y-2">
                  {[
                    { key: 'foodDelivery', label: 'Food Delivery & Restaurants' },
                    { key: 'groceryDelivery', label: 'Groceries Delivery' },
                    { key: 'marketplaceShop', label: 'Marketplace Shops & Products' },
                    { key: 'hotelBooking', label: 'Hotel Booking & Accommodation' },
                    { key: 'servicesBooking', label: 'On-Demand Local Services' },
                    { key: 'printingPress', label: 'Print & Copy Document Hub' },
                    { key: 'jobPortal', label: 'Job Board & Recruitment' }
                  ].map(item => (
                    <label key={item.key} className="flex items-center gap-2.5 p-2 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100">
                      <input
                        type="checkbox"
                        checked={(featuresForm as any)[item.key]}
                        onChange={e => setFeaturesForm({ ...featuresForm, [item.key]: e.target.checked })}
                        className="w-4 h-4 rounded text-slate-900 border-slate-300"
                      />
                      <span className="text-xs font-bold text-slate-800">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingFeaturesCountry(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black shadow-md"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Region Modal */}
      {isAddRegionModalOpen && selectedCountry && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 space-y-4">
            <h3 className="font-black text-slate-900 text-sm">
              Add {selectedCountry.adminHierarchy?.regionLabel || 'Region'} to {selectedCountry.name}
            </h3>
            <form onSubmit={handleAddRegion} className="space-y-4">
              <input
                type="text"
                required
                placeholder="e.g. Eastern Province"
                value={newRegionInput}
                onChange={e => setNewRegionInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddRegionModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Add Region
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add City Modal */}
      {isAddCityModalOpen && selectedCountry && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 space-y-4">
            <h3 className="font-black text-slate-900 text-sm">
              Add City to {targetRegionForCity} ({selectedCountry.name})
            </h3>
            <form onSubmit={handleAddCity} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Coastal City"
                  value={newCityName}
                  onChange={e => setNewCityName(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Suburbs / Districts (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Waterfront, Old Port, Uptown"
                  value={newCityDistricts}
                  onChange={e => setNewCityDistricts(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCityModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Add City
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add District / Suburb Modal */}
      {isAddDistrictModalOpen && selectedCountry && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 space-y-4">
            <h3 className="font-black text-slate-900 text-sm">
              Add Suburb to {targetCityForDistrict}
            </h3>
            <form onSubmit={handleAddDistrict} className="space-y-4">
              <input
                type="text"
                required
                placeholder="e.g. North Ridge Extension"
                value={newDistrictName}
                onChange={e => setNewDistrictName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddDistrictModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                >
                  Add Suburb
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
