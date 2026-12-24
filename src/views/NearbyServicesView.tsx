import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Check,
  ExternalLink,
  GraduationCap,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Trash2,
  Utensils,
  Users,
  Wrench,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { auth } from '../lib/firebase';
import { cloudStorageService } from '../lib/storage/cloudStorageService';
import { normalizeSafeExternalUrl } from '../lib/businessUrls';
import {
  createNearbyListing,
  deleteNearbyListing,
  fetchNearbyListings,
  fetchSchoolProfiles,
  type NearbyCategory,
  type NearbyListing,
  type SchoolProfile,
} from '../lib/eDigitalService';

const NEARBY_CATEGORIES: NearbyCategory[] = [
  'Businesses',
  'Schools',
  'Restaurants',
  'Shops',
  'Jobs',
  'Professional Services',
  'Opportunities',
  'Community Info',
];

interface AggregatedNearbyItem {
  id: string;
  source: 'restaurant' | 'shop' | 'job' | 'school' | 'community';
  category: NearbyCategory;
  title: string;
  subtitle: string;
  city: string;
  country: string;
  address: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  imageUrl?: string;
  ownerId?: string;
  onOpen?: () => void;
}

export const NearbyServicesView: React.FC = () => {
  const {
    restaurants,
    shops,
    jobs,
    currentLocation,
    setActiveTab,
    setSelectedRestaurantId,
    setAuthModalOpen,
    isAdminVerified,
    user,
  } = useAppStore();
  const uid = auth.currentUser?.uid || user?.uid || '';

  const [schools, setSchools] = useState<SchoolProfile[]>([]);
  const [listings, setListings] = useState<NearbyListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NearbyCategory | 'ALL'>('ALL');
  const [locationFilter, setLocationFilter] = useState(currentLocation?.city || '');
  const [gpsStatus, setGpsStatus] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);

  // Add listing modal
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [formCategory, setFormCategory] = useState<NearbyCategory>('Professional Services');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCity, setFormCity] = useState(currentLocation?.city || '');
  const [formCountry, setFormCountry] = useState(currentLocation?.country || '');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formWhatsapp, setFormWhatsapp] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formWebsite, setFormWebsite] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = async (force = false) => {
    setLoading(true);
    try {
      const [loadedSchools, loadedListings] = await Promise.all([
        fetchSchoolProfiles(force),
        fetchNearbyListings(force),
      ]);
      setSchools(loadedSchools);
      setListings(loadedListings);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Unable to load nearby listings right now.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData(false);
  }, []);

  const allItems = useMemo<AggregatedNearbyItem[]>(() => {
    const items: AggregatedNearbyItem[] = [];

    restaurants
      .filter((r) => r.isPublished !== false)
      .forEach((r) => {
        items.push({
          id: `rest_${r.id}`,
          source: 'restaurant',
          category: 'Restaurants',
          title: r.name,
          subtitle: r.cuisine?.join(', ') || r.description || 'Restaurant on EABAY Food',
          city: r.location?.city || '',
          country: r.location?.country || '',
          address: r.location?.address || '',
          phone: r.phone,
          whatsapp: r.whatsapp,
          website: r.website,
          imageUrl: r.coverUrl || r.logoUrl,
          onOpen: () => {
            setSelectedRestaurantId(r.id);
            setActiveTab('food');
          },
        });
      });

    shops
      .filter((s) => s.isPublished !== false)
      .forEach((s) => {
        items.push({
          id: `shop_${s.id}`,
          source: 'shop',
          category: 'Shops',
          title: s.name,
          subtitle: s.description || s.category || 'Verified Shop on EABAY',
          city: s.city || '',
          country: s.country || '',
          address: s.address || '',
          phone: s.phone,
          whatsapp: s.whatsapp,
          website: s.website,
          imageUrl: s.coverUrl || s.logoUrl,
          onOpen: () => setActiveTab('shop'),
        });
      });

    jobs
      .filter((j) => j.status === 'PUBLISHED' || !j.status)
      .forEach((j) => {
        const jAny = j as any;
        items.push({
          id: `job_${j.id}`,
          source: 'job',
          category: 'Jobs',
          title: j.title,
          subtitle: `${jAny.companyName || jAny.company || 'Employer'} • ${jAny.type || jAny.employmentType || 'Job'}`,
          city: jAny.city || '',
          country: jAny.country || '',
          address: jAny.location || jAny.city || '',
          phone: undefined,
          onOpen: () => setActiveTab('jobs'),
        });
      });

    schools.forEach((sc) => {
      items.push({
        id: `school_${sc.id}`,
        source: 'school',
        category: 'Schools',
        title: sc.name,
        subtitle: sc.description || sc.curriculum || 'Registered School on EABAY School',
        city: sc.city || '',
        country: sc.country || '',
        address: sc.address || '',
        phone: sc.phone,
        whatsapp: sc.whatsapp,
        website: sc.website,
        imageUrl: sc.coverUrl || sc.logoUrl,
        onOpen: () => setActiveTab('eabay_school'),
      });
    });

    listings
      .filter((l) => l.status === 'ACTIVE')
      .forEach((l) => {
        items.push({
          id: l.id,
          source: 'community',
          category: l.category,
          title: l.title,
          subtitle: l.description,
          city: l.city || '',
          country: l.country || '',
          address: l.address || '',
          phone: l.phone,
          whatsapp: l.whatsapp,
          website: l.website,
          imageUrl: l.imageUrl,
          ownerId: l.ownerId,
        });
      });

    return items;
  }, [restaurants, shops, jobs, schools, listings, setActiveTab, setSelectedRestaurantId]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    return allItems.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (loc) {
        const locHay = `${item.city} ${item.country} ${item.address}`.toLowerCase();
        if (!locHay.includes(loc)) return false;
      }
      if (q) {
        const hay = `${item.title} ${item.subtitle} ${item.category} ${item.city} ${item.address}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, searchQuery, selectedCategory, locationFilter]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setFeedback({ type: 'error', text: 'Geolocation is not supported in this browser.' });
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus(`${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`);
        if (!locationFilter && currentLocation?.city) setLocationFilter(currentLocation.city);
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setFeedback({ type: 'error', text: 'Location permission denied. Type your city or town to filter.' });
      },
      { timeout: 8000 }
    );
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!auth.currentUser?.uid) {
      setAuthModalOpen(true);
      return;
    }
    setUploadingImage(true);
    try {
      const res = await cloudStorageService.uploadFile(file, file.name, 'media');
      if (!res.success || !res.url) throw new Error(res.error || 'Upload failed.');
      setFormImageUrl(res.url);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not upload photo.' });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser?.uid) {
      setAuthModalOpen(true);
      return;
    }
    if (!formTitle.trim() || !formDescription.trim()) {
      setFeedback({ type: 'error', text: 'Title and description are required.' });
      return;
    }

    let safeWebsite = '';
    if (formWebsite.trim()) {
      const normalized = normalizeSafeExternalUrl(formWebsite);
      if (!normalized) {
        setFeedback({ type: 'error', text: 'Enter a valid http:// or https:// website URL.' });
        return;
      }
      safeWebsite = normalized;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const created = await createNearbyListing({
        category: formCategory,
        title: formTitle.trim(),
        description: formDescription.trim(),
        city: formCity.trim(),
        country: formCountry.trim(),
        address: formAddress.trim(),
        phone: formPhone.trim(),
        whatsapp: formWhatsapp.trim(),
        email: formEmail.trim(),
        website: safeWebsite,
        imageUrl: formImageUrl,
      });
      setListings((prev) => [created, ...prev]);
      setIsPostModalOpen(false);
      setFormTitle('');
      setFormDescription('');
      setFormAddress('');
      setFormPhone('');
      setFormWhatsapp('');
      setFormEmail('');
      setFormWebsite('');
      setFormImageUrl('');
      setFeedback({ type: 'success', text: 'Your nearby listing is now live.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Could not publish listing.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteListing = async (id: string) => {
    try {
      await deleteNearbyListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
      setFeedback({ type: 'success', text: 'Listing removed.' });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to delete listing.' });
    }
  };

  const renderCategoryIcon = (cat: NearbyCategory) => {
    switch (cat) {
      case 'Restaurants':
        return <Utensils className="w-4 h-4" />;
      case 'Shops':
        return <Store className="w-4 h-4" />;
      case 'Schools':
        return <GraduationCap className="w-4 h-4" />;
      case 'Jobs':
        return <Briefcase className="w-4 h-4" />;
      case 'Professional Services':
        return <Wrench className="w-4 h-4" />;
      case 'Opportunities':
        return <Sparkles className="w-4 h-4" />;
      case 'Community Info':
        return <Users className="w-4 h-4" />;
      default:
        return <Building2 className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Hero */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('e_digital')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white mb-4 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to E-DIGITAL
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5">
              <MapPin className="w-7 h-7 text-emerald-400" /> Nearby Services & Directory
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl">
              Discover real restaurants, shops, schools, jobs, businesses, and community listings registered on EABAY — zero invented entries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
            >
              Bookable Services
            </button>
            <button
              type="button"
              onClick={() => {
                if (!auth.currentUser?.uid) {
                  setAuthModalOpen(true);
                } else {
                  setIsPostModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Post a Listing
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between gap-3 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-6">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search businesses, schools, services, jobs..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div className="relative md:col-span-4">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Filter city, town, or country"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div className="md:col-span-2 flex gap-2">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={gpsLoading}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer"
            >
              {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
              {gpsStatus ? 'GPS On' : 'Near Me'}
            </button>
            <button
              type="button"
              onClick={() => void loadData(true)}
              title="Refresh listings"
              className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black shrink-0 cursor-pointer ${
              selectedCategory === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All ({allItems.length})
          </button>
          {NEARBY_CATEGORIES.map((cat) => {
            const count = allItems.filter((i) => i.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                  selectedCategory === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {renderCategoryIcon(cat)}
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 flex items-center justify-center gap-2 text-sm font-bold text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading real nearby records...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <MapPin className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-base font-black text-slate-800">No registered listings match this filter yet.</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            EABAY only displays real submitted businesses, schools, restaurants, shops, jobs, and community listings. Try clearing the city filter or post a listing.
          </p>
          <div className="flex justify-center gap-2 pt-2">
            {locationFilter && (
              <button
                type="button"
                onClick={() => setLocationFilter('')}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Show All Locations
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!auth.currentUser?.uid) setAuthModalOpen(true);
                else setIsPostModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black cursor-pointer"
            >
              Post a Nearby Listing
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const safeSite = item.website ? normalizeSafeExternalUrl(item.website) : '';
            const canDelete = item.source === 'community' && (item.ownerId === uid || isAdminVerified);

            return (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-40 object-cover bg-slate-100"
                    />
                  ) : (
                    <div className="w-full h-24 bg-slate-50 border-b border-slate-100 flex items-center justify-center text-slate-400">
                      {renderCategoryIcon(item.category)}
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold">
                        {renderCategoryIcon(item.category)}
                        {item.category}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteListing(item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Delete listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <h3 className="text-base font-black text-slate-900 line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{item.subtitle}</p>
                    {(item.city || item.country || item.address) && (
                      <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 pt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                        <span className="truncate">
                          {[item.address, item.city, item.country].filter(Boolean).join(', ')}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex flex-wrap items-center gap-2">
                  {item.onOpen && (
                    <button
                      type="button"
                      onClick={item.onOpen}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                  {item.whatsapp && (
                    <a
                      href={`https://wa.me/${item.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold"
                    >
                      WhatsApp
                    </a>
                  )}
                  {!item.whatsapp && item.phone && (
                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </a>
                  )}
                  {safeSite && (
                    <a
                      href={safeSite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold"
                    >
                      Site <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Post Nearby Listing Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateListing}
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-900">Post a Nearby Listing</h2>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as NearbyCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {NEARBY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Title *</label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Certified Plumbing & Electrical Repair"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
              <textarea
                rows={3}
                required
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Describe what you offer, hours, or opportunity details..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                placeholder="City"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={formCountry}
                onChange={(e) => setFormCountry(e.target.value)}
                placeholder="Country"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                placeholder="Street / Area"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm sm:col-span-2"
              />
              <input
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="Phone"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="tel"
                value={formWhatsapp}
                onChange={(e) => setFormWhatsapp(e.target.value)}
                placeholder="WhatsApp (with country code)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="email"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                placeholder="Email (optional)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="url"
                value={formWebsite}
                onChange={(e) => setFormWebsite(e.target.value)}
                placeholder="Website https:// (optional)"
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                {uploadingImage ? 'Uploading...' : 'Add Photo (Optional)'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => void handleUploadImage(e)}
                />
              </label>
              {formImageUrl && <span className="text-xs font-bold text-emerald-700">Photo attached</span>}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingImage}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Publish Listing
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
