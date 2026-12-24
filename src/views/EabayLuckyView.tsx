import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Ticket,
  Search,
  Plus,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Trash2,
  Edit3,
  Shield,
  Lock,
  Inbox,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { auth } from '../lib/firebase';
import { cloudStorageService } from '../lib/storage/cloudStorageService';
import { buildSafeWhatsAppUrl, isSafeImageUrl } from '../lib/businessUrls';
import {
  LuckyCategory,
  LuckyInquiry,
  LuckyListing,
  LuckyNumberSlot,
  computeLuckySelectionTotal,
  deleteLuckyListing,
  fetchEDigitalProfile,
  fetchLuckyInquiriesForBuyer,
  fetchLuckyInquiriesForOwner,
  fetchLuckyListings,
  fetchLuckyPrivateIdentity,
  getLuckySlotPrice,
  isLuckySlotEffectivelyAvailable,
  reserveLuckyNumbers,
  saveEDigitalProfile,
  saveLuckyListing,
  saveLuckyPrivateIdentity,
  updateLuckyInquiryPayment,
  updateLuckyInquiryStatus,
} from '../lib/eDigitalService';
import { MerchantPaymentSettingsPanel } from '../components/payments/MerchantPaymentSettingsPanel';
import { SellerPaymentDetailsCard } from '../components/payments/SellerPaymentDetailsCard';
import { ProtectedFilePreview } from '../components/common/ProtectedFilePreview';
import {
  buildOrderPaymentWhatsappMessage,
  fetchMerchantPaymentConfig,
  formatPaymentStatusLabel,
  getEnabledPaymentMethodEntries,
  getLuckyMerchantId,
  sanitizeSellerWhatsapp,
  type MerchantPaymentConfig,
} from '../lib/merchantPaymentService';

const LUCKY_CATEGORIES: Array<'All' | LuckyCategory> = [
  'All',
  'Cars',
  'Laptops',
  'Phones',
  'Electronics',
  'Home & Appliances',
  'Other',
];

function generateSlots(spec: string): LuckyNumberSlot[] {
  const trimmed = spec.trim();
  const rangeMatch = trimmed.match(/^(\d{1,3})\s*-\s*(\d{1,3})$/);
  if (rangeMatch) {
    const start = Math.max(1, parseInt(rangeMatch[1], 10));
    const end = Math.min(start + 199, parseInt(rangeMatch[2], 10));
    const slots: LuckyNumberSlot[] = [];
    for (let n = start; n <= end; n++) {
      slots.push({ value: String(n).padStart(2, '0'), status: 'AVAILABLE' });
    }
    return slots;
  }
  const tokens = trimmed
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 200);
  const unique = Array.from(new Set(tokens));
  return unique.map((v) => ({ value: v, status: 'AVAILABLE' }));
}

export const EabayLuckyView: React.FC = () => {
  const user = useAppStore((s) => s.user);
  const currentLocation = useAppStore((s) => s.currentLocation);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setAuthModalOpen = useAppStore((s) => s.setAuthModalOpen);

  const [mode, setMode] = useState<'browse' | 'seller_profile' | 'payment_settings' | 'seller_listings' | 'inquiries'>('browse');
  const [listings, setListings] = useState<LuckyListing[]>([]);
  const [inquiries, setInquiries] = useState<LuckyInquiry[]>([]);
  const [myPurchases, setMyPurchases] = useState<LuckyInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | LuckyCategory>('All');

  // Detail modal state
  const [selectedListing, setSelectedListing] = useState<LuckyListing | null>(null);
  const [selectedNumbers, setSelectedNumbers] = useState<string[]>([]);
  const [buyerName, setBuyerName] = useState('');
  const [buyerWhatsapp, setBuyerWhatsapp] = useState('');
  const [buyerMessage, setBuyerMessage] = useState('');
  const [submittingInquiry, setSubmittingInquiry] = useState(false);

  // Selected listing seller payment details (strictly scoped to selectedListing.ownerId)
  const [sellerPayConfig, setSellerPayConfig] = useState<MerchantPaymentConfig | null>(null);
  const [loadingSellerPay, setLoadingSellerPay] = useState(false);
  const [selectedPayMethodId, setSelectedPayMethodId] = useState<string>('');
  const [luckyPayRef, setLuckyPayRef] = useState('');
  const [luckyPayProofUrl, setLuckyPayProofUrl] = useState('');
  const [uploadingLuckyProof, setUploadingLuckyProof] = useState(false);

  // Seller profile state (same Firebase UID; passport stored ONLY in private/edigital)
  const [sellerFullName, setSellerFullName] = useState('');
  const [sellerWhatsapp, setSellerWhatsapp] = useState('');
  const [sellerAddress, setSellerAddress] = useState('');
  const [sellerPhotoURL, setSellerPhotoURL] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [passportPhotoUrl, setPassportPhotoUrl] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Listing editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [termsAndPolicy, setTermsAndPolicy] = useState('');
  const [category, setCategory] = useState<LuckyCategory>('Cars');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState(currentLocation?.countryCode === 'ZA' ? 'ZAR' : currentLocation?.countryCode === 'ET' ? 'ETB' : 'USD');
  const [numberSpec, setNumberSpec] = useState('1-20');
  const [itemImageUrl, setItemImageUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [vipNumberSpec, setVipNumberSpec] = useState('');
  const [vipNumberPrice, setVipNumberPrice] = useState('');
  const [listingStatus, setListingStatus] = useState<'ACTIVE' | 'PAUSED' | 'CLOSED'>('ACTIVE');
  const [savingListing, setSavingListing] = useState(false);
  const [buyerProofRefs, setBuyerProofRefs] = useState<Record<string, string>>({});
  const [lastReservedInquiry, setLastReservedInquiry] = useState<LuckyInquiry | null>(null);

  const loadData = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchLuckyListings(force);
      setListings(items);
      if (user?.uid) {
        const [edProfile, priv, myInq, myBought] = await Promise.all([
          fetchEDigitalProfile(user.uid),
          fetchLuckyPrivateIdentity(user.uid),
          fetchLuckyInquiriesForOwner(user.uid),
          fetchLuckyInquiriesForBuyer(user.uid),
        ]);
        setInquiries(myInq);
        setMyPurchases(myBought);
        setSellerFullName(priv?.fullName || edProfile?.fullName || user.displayName || '');
        setSellerWhatsapp(priv?.whatsapp || edProfile?.whatsapp || user.whatsapp || user.phone || '');
        setSellerAddress(priv?.streetAddress || edProfile?.streetAddress || user.address || '');
        setSellerPhotoURL(edProfile?.photoURL || user.photoURL || '');
        setPassportNumber(priv?.passportNumber || '');
        setPassportPhotoUrl(priv?.passportPhotoUrl || '');
        setBuyerName(edProfile?.fullName || user.displayName || '');
        setBuyerWhatsapp(edProfile?.whatsapp || user.whatsapp || user.phone || '');
      }
    } catch (err: any) {
      setError(err?.message || 'Could not load EABAY Lucky listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [user?.uid]);

  // Fetch the selected listing owner's independent payment methods (never mixed across sellers)
  useEffect(() => {
    let active = true;
    setSelectedPayMethodId('');
    setLuckyPayRef('');
    setLuckyPayProofUrl('');
    if (!selectedListing?.ownerId) {
      setSellerPayConfig(null);
      setLoadingSellerPay(false);
      return;
    }
    setLoadingSellerPay(true);
    fetchMerchantPaymentConfig(getLuckyMerchantId(selectedListing.ownerId), true)
      .then((cfg) => {
        if (!active) return;
        setSellerPayConfig(cfg);
        const entries = getEnabledPaymentMethodEntries(cfg);
        if (entries.length > 0) setSelectedPayMethodId(entries[0].id);
      })
      .catch(() => {
        if (active) setSellerPayConfig(null);
      })
      .finally(() => {
        if (active) setLoadingSellerPay(false);
      });
    return () => {
      active = false;
    };
  }, [selectedListing?.id, selectedListing?.ownerId]);

  const sellerPayEntries = useMemo(
    () => getEnabledPaymentMethodEntries(sellerPayConfig),
    [sellerPayConfig]
  );
  const activeSellerPayEntry = useMemo(
    () => sellerPayEntries.find((e) => e.id === selectedPayMethodId) || sellerPayEntries[0],
    [sellerPayEntries, selectedPayMethodId]
  );
  const selectedSellerWa = sanitizeSellerWhatsapp(
    sellerPayConfig?.whatsapp || selectedListing?.sellerWhatsapp
  );

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (item.status !== 'ACTIVE' && item.ownerId !== user?.uid) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [listings, categoryFilter, searchQuery, user?.uid]);

  const myListings = useMemo(
    () => (user?.uid ? listings.filter((l) => l.ownerId === user.uid) : []),
    [listings, user?.uid]
  );

  const handleR2Upload = async (
    file: File,
    field: 'avatar' | 'passport' | 'item' | 'gallery',
    bucket: 'profile-images' | 'verification-documents' | 'product-images'
  ) => {
    if (!auth.currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setUploadingField(field);
    setError(null);
    const res = await cloudStorageService.uploadFile(file, file.name, bucket, {
      entityId: user?.uid,
      entityType: `lucky_${field}`,
    });
    setUploadingField(null);
    if (!res.success || !res.url) {
      setError(res.error || 'Upload failed. Please try again.');
      return;
    }
    if (field === 'avatar') setSellerPhotoURL(res.url);
    else if (field === 'passport') setPassportPhotoUrl(res.url);
    else if (field === 'gallery') setGalleryImages((prev) => Array.from(new Set([...prev, res.url!])).slice(0, 8));
    else setItemImageUrl(res.url);
    setNotice('File uploaded to Cloudflare R2.');
    setTimeout(() => setNotice(null), 3000);
  };

  const handleSaveSellerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) {
      setAuthModalOpen(true);
      return;
    }
    if (!sellerFullName.trim() || !sellerWhatsapp.trim()) {
      setError('Full name and WhatsApp number are required.');
      return;
    }
    setSavingProfile(true);
    setError(null);
    try {
      await saveEDigitalProfile({
        fullName: sellerFullName,
        email: user.email,
        whatsapp: sellerWhatsapp,
        streetAddress: sellerAddress,
        city: currentLocation?.city || '',
        country: currentLocation?.country || '',
        photoURL: sellerPhotoURL,
      });
      await saveLuckyPrivateIdentity({
        fullName: sellerFullName,
        whatsapp: sellerWhatsapp,
        streetAddress: sellerAddress,
        email: user.email,
        passportNumber,
        passportPhotoUrl,
      });
      setNotice('Seller profile saved securely (passport info is strictly private).');
      setTimeout(() => setNotice(null), 4000);
    } catch (err: any) {
      setError(err?.message || 'Could not save seller profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const resetListingForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setTermsAndPolicy('');
    setCategory('Cars');
    setPrice('');
    setNumberSpec('1-20');
    setVipNumberSpec('');
    setVipNumberPrice('');
    setItemImageUrl('');
    setGalleryImages([]);
    setListingStatus('ACTIVE');
  };

  const startEditListing = (l: LuckyListing) => {
    setEditingId(l.id);
    setTitle(l.title);
    setDescription(l.description);
    setTermsAndPolicy(l.termsAndPolicy || '');
    setCategory(l.category);
    setPrice(String(l.price));
    setCurrency(l.currency);
    setNumberSpec(l.numbers.map((n) => n.value).join(', '));
    const vipSlots = l.numbers.filter((n) => typeof n.price === 'number' && n.price !== l.price);
    setVipNumberSpec(vipSlots.map((n) => n.value).join(', '));
    setVipNumberPrice(vipSlots[0]?.price ? String(vipSlots[0].price) : '');
    setItemImageUrl(l.imageUrl);
    setGalleryImages(l.galleryImages || []);
    setListingStatus(l.status);
    setMode('seller_listings');
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) {
      setAuthModalOpen(true);
      return;
    }
    if (!title.trim() || !sellerWhatsapp.trim()) {
      setError('Please enter a listing title and complete your seller WhatsApp number first.');
      return;
    }
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid price.');
      return;
    }
    const existingListing = editingId ? listings.find((l) => l.id === editingId) : undefined;
    const existingMap = new Map((existingListing?.numbers || []).map((s) => [s.value, s]));
    const vipSet = new Set(
      vipNumberSpec
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    );
    const parsedVipPrice = Number(vipNumberPrice);
    const hasVipPrice = vipSet.size > 0 && Number.isFinite(parsedVipPrice) && parsedVipPrice >= 0;

    const slots = generateSlots(numberSpec).map((slot) => {
      const prev = existingMap.get(slot.value);
      const customPrice = hasVipPrice && vipSet.has(slot.value) ? parsedVipPrice : undefined;
      if (prev) {
        return {
          ...prev,
          ...(customPrice !== undefined ? { price: customPrice } : {}),
        };
      }
      return customPrice !== undefined ? { ...slot, price: customPrice } : slot;
    });
    if (slots.length === 0) {
      setError('Add at least one number option (e.g., 1-20 or 07, 14, 21).');
      return;
    }

    setSavingListing(true);
    setError(null);
    try {
      await saveLuckyListing({
        id: editingId || undefined,
        sellerName: sellerFullName.trim() || user.displayName || 'Seller',
        sellerPhotoURL,
        sellerWhatsapp: sellerWhatsapp.trim(),
        sellerLocation: sellerAddress.trim() || currentLocation?.city || '',
        city: currentLocation?.city || '',
        country: currentLocation?.country || '',
        title: title.trim(),
        description: description.trim(),
        termsAndPolicy: termsAndPolicy.trim(),
        category,
        imageUrl: itemImageUrl || galleryImages[0] || '',
        galleryImages,
        price: parsedPrice,
        currency,
        numbers: slots,
        status: listingStatus,
      });
      resetListingForm();
      await loadData(true);
      setNotice(editingId ? 'Listing updated (existing reserved/sold numbers preserved).' : 'Listing published to EABAY Lucky!');
      setTimeout(() => setNotice(null), 4000);
    } catch (err: any) {
      setError(err?.message || 'Could not save listing.');
    } finally {
      setSavingListing(false);
    }
  };

  const handleDeleteListing = async (id: string) => {
    setError(null);
    try {
      await deleteLuckyListing(id);
      setListings((prev) => prev.filter((l) => l.id !== id));
      setNotice('Listing removed.');
    } catch (err: any) {
      setError(err?.message || 'Could not remove listing.');
    }
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;
    if (!user?.uid) {
      setAuthModalOpen(true);
      return;
    }
    if (selectedNumbers.length === 0) {
      setError('Select at least one available lucky number.');
      return;
    }
    if (!buyerName.trim() || !buyerWhatsapp.trim()) {
      setError('Enter your name and WhatsApp number so the seller can reach you.');
      return;
    }
    setSubmittingInquiry(true);
    setError(null);
    try {
      const hasRefOrProof = Boolean(luckyPayRef.trim() || luckyPayProofUrl);
      const created = await reserveLuckyNumbers({
        listing: selectedListing,
        selectedNumbers,
        buyerName,
        buyerWhatsapp,
        message: buyerMessage,
        paymentMethod: activeSellerPayEntry?.id,
        paymentReference: luckyPayRef.trim() || undefined,
        paymentProofUrl: luckyPayProofUrl || undefined,
        paymentStatus: hasRefOrProof ? 'PAYMENT_REFERENCE_SUBMITTED' : 'AWAITING_PAYMENT',
      });
      setLastReservedInquiry(created);
      setNotice(
        hasRefOrProof
          ? 'Your numbers are atomically reserved and payment reference submitted. Status: Awaiting Seller Verification.'
          : 'Your numbers are reserved for 30 minutes. Complete payment and send your reference on WhatsApp to confirm.'
      );
      setSelectedNumbers([]);
      setBuyerMessage('');
      setLuckyPayRef('');
      setLuckyPayProofUrl('');
      await loadData(true);
    } catch (err: any) {
      setError(err?.message || 'Could not reserve selected numbers.');
    } finally {
      setSubmittingInquiry(false);
    }
  };

  const handleLuckyProofUpload = async (file: File) => {
    if (!auth.currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setUploadingLuckyProof(true);
    setError(null);
    const res = await cloudStorageService.uploadFile(file, file.name, 'payment-receipts', {
      entityId: selectedListing?.id,
      entityType: 'lucky_payment_receipt',
    });
    setUploadingLuckyProof(false);
    if (!res.success || !res.url) {
      setError(res.error || 'Could not upload payment proof.');
      return;
    }
    setLuckyPayProofUrl(res.url);
    setNotice('Payment proof uploaded securely.');
  };

  const toggleNumberSelection = (slot: LuckyNumberSlot) => {
    if (!isLuckySlotEffectivelyAvailable(slot)) return;
    setSelectedNumbers((prev) =>
      prev.includes(slot.value) ? prev.filter((v) => v !== slot.value) : [...prev, slot.value]
    );
  };

  const updateSlotStatusAsOwner = async (listing: LuckyListing, numValue: string, nextStatus: LuckyNumberSlot['status']) => {
    const nextNumbers = listing.numbers.map((s) => (s.value === numValue ? { ...s, status: nextStatus } : s));
    await saveLuckyListing({ ...listing, numbers: nextNumbers });
    await loadData(true);
    setSelectedListing((prev) => (prev && prev.id === listing.id ? { ...prev, numbers: nextNumbers } : prev));
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-12">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-600 via-orange-600 to-slate-900 text-white pt-6 pb-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-5">
          <button
            type="button"
            onClick={() => setActiveTab('e_digital')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-100 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to E-DIGITAL
          </button>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/25 text-amber-200 text-[10px] font-black uppercase tracking-widest">
                <Ticket className="w-3.5 h-3.5" /> EABAY Lucky
              </span>
              <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight">
                Lucky-Number Listings &amp; Seller Portal
              </h1>
              <p className="text-amber-50/90 text-xs sm:text-sm max-w-2xl font-medium">
                Browse cars, laptops, phones, and more. Select available lucky numbers and contact the seller directly — no separate account required and no simulated payment charges.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'browse', label: 'Browse Listings' },
                { id: 'seller_profile', label: 'Seller Profile' },
                { id: 'payment_settings', label: 'Payment Settings' },
                { id: 'seller_listings', label: `My Listings (${myListings.length})` },
                { id: 'inquiries', label: `Orders & Inquiries (${inquiries.length + myPurchases.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    if (t.id !== 'browse' && !user) {
                      setAuthModalOpen(true);
                      return;
                    }
                    setMode(t.id as any);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    mode === t.id
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 space-y-5">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button type="button" onClick={() => setError(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
        )}
        {notice && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* CUSTOMER BROWSE */}
        {mode === 'browse' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cars, laptops, phones, or city..."
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto">
                {LUCKY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                      categoryFilter === cat ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-16 flex flex-col items-center gap-2 text-slate-500">
                <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
                <span className="text-xs font-bold">Loading listings...</span>
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
                <Ticket className="w-10 h-10 text-amber-500 mx-auto" />
                <h2 className="text-lg font-black text-slate-900">No active lucky-number listings yet</h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Publish the first real car, laptop, phone, or item listing using your existing EABAY account.
                </p>
                <button
                  type="button"
                  onClick={() => (user ? setMode('seller_listings') : setAuthModalOpen(true))}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black cursor-pointer"
                >
                  Publish a Listing
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredListings.map((item) => {
                  const availCount = item.numbers.filter((n) => n.status === 'AVAILABLE').length;
                  return (
                    <article
                      key={item.id}
                      className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
                    >
                      <div className="aspect-[16/10] bg-slate-100 relative overflow-hidden">
                        {isSafeImageUrl(item.imageUrl) ? (
                          <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <ImageIcon className="w-8 h-8" />
                          </div>
                        )}
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/85 text-white text-[10px] font-black uppercase">
                          {item.category}
                        </span>
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-emerald-600 text-white text-[10px] font-black">
                          {availCount}/{item.numbers.length} Available
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-1.5">
                          <h3 className="text-base font-black text-slate-900 line-clamp-1">{item.title}</h3>
                          <p className="text-xs text-slate-500 line-clamp-2">{item.description || 'No description provided.'}</p>
                          <p className="text-sm font-black text-amber-700 pt-1">
                            {item.currency} {item.price.toLocaleString()} <span className="text-[11px] font-bold text-slate-400">/ number</span>
                          </p>
                          <p className="text-[11px] font-bold text-slate-500">
                            Seller: {item.sellerName} {item.city ? `• ${item.city}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedListing(item);
                            setSelectedNumbers([]);
                          }}
                          className="w-full py-2.5 bg-slate-900 hover:bg-amber-600 text-white rounded-xl text-xs font-black transition-colors cursor-pointer"
                        >
                          View Numbers &amp; Contact Seller
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SELLER PROFILE */}
        {mode === 'seller_profile' && (
          <form onSubmit={handleSaveSellerProfile} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 max-w-3xl mx-auto">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Lucky Seller Profile</h2>
              <p className="text-xs text-slate-500 mt-1">
                Linked directly to your existing EABAY account ({user?.email}). No second account needed.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                {isSafeImageUrl(sellerPhotoURL) ? (
                  <img src={sellerPhotoURL} alt="Seller" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-lg font-black text-slate-400">{(sellerFullName || 'S').charAt(0).toUpperCase()}</span>
                )}
              </div>
              <label className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer">
                {uploadingField === 'avatar' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                <span>{uploadingField === 'avatar' ? 'Uploading...' : 'Upload Profile Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleR2Upload(f, 'avatar', 'profile-images');
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Full Name *</label>
                <input required value={sellerFullName} onChange={(e) => setSellerFullName(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
              <div>
                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">WhatsApp Number *</label>
                <input required value={sellerWhatsapp} onChange={(e) => setSellerWhatsapp(e.target.value)} placeholder="+27..." className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
              <div>
                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Account Email (Linked)</label>
                <input disabled value={user?.email || ''} className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 font-medium" />
              </div>
              <div>
                <label className="text-[11px] font-black text-slate-600 uppercase block mb-1">Street Address / Location</label>
                <input value={sellerAddress} onChange={(e) => setSellerAddress(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-slate-800">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span>Private Optional Verification</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Passport number and passport photo are strictly private (stored under your private account record only — never shown publicly on listings).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Passport Number (Optional)</label>
                  <input value={passportNumber} onChange={(e) => setPassportNumber(e.target.value)} className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium outline-none" />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Passport Photograph (OPTIONAL)</label>
                  <label className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                    {uploadingField === 'passport' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5 text-emerald-600" />}
                    <span>{passportPhotoUrl ? 'Replace Passport Photo' : 'Upload Passport Photo'}</span>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = '';
                        if (f) void handleR2Upload(f, 'passport', 'verification-documents');
                      }}
                    />
                  </label>
                  {passportPhotoUrl && <span className="ml-2 text-[10px] font-bold text-emerald-700">Saved privately</span>}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-3 bg-slate-900 hover:bg-amber-600 text-white rounded-xl text-xs font-black transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Seller Profile'}
            </button>
          </form>
        )}

        {/* INDEPENDENT LUCKY SELLER PAYMENT SETTINGS */}
        {mode === 'payment_settings' && user?.uid && (
          <div className="max-w-4xl mx-auto">
            <MerchantPaymentSettingsPanel
              merchantId={getLuckyMerchantId(user.uid)}
              merchantType="LUCKY"
              merchantName={sellerFullName || user.displayName || 'Lucky Seller'}
              ownerId={user.uid}
              currency={currency}
              initialWhatsapp={sellerWhatsapp}
            />
          </div>
        )}

        {/* SELLER LISTINGS */}
        {mode === 'seller_listings' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <form onSubmit={handleSaveListing} className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-900">{editingId ? 'Edit Listing' : 'Publish New Listing'}</h2>
                {editingId && (
                  <button type="button" onClick={resetListingForm} className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer">
                    Cancel
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Item Photograph</label>
                  <div className="flex items-center gap-3">
                    <div className="w-20 h-16 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                      {isSafeImageUrl(itemImageUrl) ? (
                        <img src={itemImageUrl} alt="Item" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <label className="px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                      {uploadingField === 'item' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{itemImageUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) void handleR2Upload(f, 'item', 'product-images');
                        }}
                      />
                    </label>
                  </div>
                </div>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Item name (e.g., Toyota Corolla 2020, MacBook Pro)" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none" />
                <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Item condition, specifications, and pickup details..." className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none" />
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Terms &amp; Conditions / Participation Policy</label>
                  <textarea rows={2} value={termsAndPolicy} onChange={(e) => setTermsAndPolicy(e.target.value)} placeholder="Eligibility rules, draw/selection schedule, refund policy, and handover terms..." className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <select value={category} onChange={(e) => setCategory(e.target.value as LuckyCategory)} className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold">
                    {LUCKY_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select value={listingStatus} onChange={(e) => setListingStatus(e.target.value as any)} className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold">
                    <option value="ACTIVE">Active</option>
                    <option value="PAUSED">Paused</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <input value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase().slice(0, 5))} placeholder="ZAR" className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" />
                  <input required type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price per #" className="col-span-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium" />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-bold text-slate-600 block">Additional Gallery Photos (Optional)</label>
                  <div className="flex flex-wrap items-center gap-2">
                    {galleryImages.map((gUrl) => (
                      <div key={gUrl} className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-200">
                        <img src={gUrl} alt="Gallery" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setGalleryImages((prev) => prev.filter((u) => u !== gUrl))}
                          className="absolute top-0 right-0 bg-slate-900/80 text-white p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                      {uploadingField === 'gallery' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                      <span>Add Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          e.target.value = '';
                          if (f) void handleR2Upload(f, 'gallery', 'product-images');
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Lucky Numbers (range like 1-20 or comma list)</label>
                  <input required value={numberSpec} onChange={(e) => setNumberSpec(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input value={vipNumberSpec} onChange={(e) => setVipNumberSpec(e.target.value)} placeholder="Special group #s (opt, e.g. 01, 07)" className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono" />
                  <input type="number" min="0" step="0.01" value={vipNumberPrice} onChange={(e) => setVipNumberPrice(e.target.value)} placeholder="Group price (opt)" className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px]" />
                </div>
              </div>

              <button type="submit" disabled={savingListing} className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black cursor-pointer disabled:opacity-50">
                {savingListing ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Listing'}
              </button>
            </form>

            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-base font-black text-slate-900">Your Published Listings ({myListings.length})</h2>
              {myListings.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                  You haven't published any listings yet.
                </div>
              ) : (
                myListings.map((l) => (
                  <div key={l.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                      {isSafeImageUrl(l.imageUrl) && <img src={l.imageUrl} alt={l.title} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-black text-slate-900 truncate">{l.title}</h3>
                      <p className="text-xs text-slate-500">
                        {l.currency} {l.price} • {l.numbers.filter((n) => n.status === 'AVAILABLE').length}/{l.numbers.length} avail • {l.status}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => startEditListing(l)} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer" title="Edit">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => void handleDeleteListing(l.id)} className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SELLER INQUIRIES & BUYER SELECTIONS */}
        {mode === 'inquiries' && (
          <div className="space-y-8">
            <div className="space-y-3">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Inbox className="w-5 h-5 text-amber-600" /> Incoming Buyer Orders &amp; Payment Checks ({inquiries.length})
              </h2>
              {inquiries.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-500">
                  No customer inquiries or payment references received yet.
                </div>
              ) : (
                inquiries.map((inq) => {
                  const wa = buildSafeWhatsAppUrl(
                    inq.buyerWhatsapp,
                    `Hello ${inq.buyerName}, regarding your EABAY Lucky order for "${inq.listingTitle}" (numbers: ${inq.selectedNumbers.join(', ')}).`
                  );
                  const payMeta = formatPaymentStatusLabel(inq.paymentStatus);
                  return (
                    <div key={inq.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black uppercase ${payMeta.badgeClass}`}>
                              {payMeta.label}
                            </span>
                            <span className="text-[10px] font-black uppercase text-slate-500">{inq.status}</span>
                            {inq.paymentMethod && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                {inq.paymentMethod.replace(/_/g, ' ')}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-black text-slate-900">{inq.listingTitle}</h3>
                          <p className="text-xs font-bold text-slate-700">
                            {inq.buyerName} ({inq.buyerWhatsapp}) — Numbers: <span className="font-mono text-emerald-700">{inq.selectedNumbers.join(', ')}</span>
                          </p>
                          <p className="text-xs text-slate-500">
                            Total: <strong className="text-slate-900">{inq.currency} {inq.totalAmount.toLocaleString()}</strong>
                            {inq.paymentReference ? <> • Ref: <span className="font-mono font-bold text-slate-900">{inq.paymentReference}</span></> : null}
                            {inq.message ? ` • "${inq.message}"` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {wa && (
                            <a href={wa} target="_blank" rel="noopener noreferrer" className="px-3 py-2 bg-[#25D366] text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5">
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Buyer
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              await updateLuckyInquiryStatus(inq.id, 'CONTACTED', 'PAYMENT_CONFIRMED', {
                                listingId: inq.listingId,
                                buyerId: inq.buyerId,
                                selectedNumbers: inq.selectedNumbers,
                                listingTitle: inq.listingTitle,
                              });
                              setInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, status: 'CONTACTED', paymentStatus: 'PAYMENT_CONFIRMED' } : x)));
                              await loadData(true);
                              setNotice(`Payment confirmed! Numbers [${inq.selectedNumbers.join(', ')}] are now marked SOLD and buyer notified.`);
                            }}
                            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black cursor-pointer"
                          >
                            Confirm Paid
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await updateLuckyInquiryStatus(inq.id, 'CONTACTED', 'PAYMENT_REJECTED', {
                                listingId: inq.listingId,
                                buyerId: inq.buyerId,
                                selectedNumbers: inq.selectedNumbers,
                                listingTitle: inq.listingTitle,
                              });
                              setInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, status: 'CONTACTED', paymentStatus: 'PAYMENT_REJECTED' } : x)));
                              await loadData(true);
                              setNotice(`Payment rejected. Reserved numbers [${inq.selectedNumbers.join(', ')}] released back to available.`);
                            }}
                            className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-black cursor-pointer"
                          >
                            Reject
                          </button>
                          <select
                            value={inq.status}
                            onChange={async (e) => {
                              const s = e.target.value as LuckyInquiry['status'];
                              await updateLuckyInquiryStatus(inq.id, s, inq.paymentStatus);
                              setInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, status: s } : x)));
                            }}
                            className="px-2.5 py-2 bg-slate-100 rounded-xl text-xs font-bold"
                          >
                            <option value="NEW">New</option>
                            <option value="CONTACTED">Contacted</option>
                            <option value="CLOSED">Closed</option>
                          </select>
                        </div>
                      </div>
                      {inq.paymentProofUrl && (
                        <ProtectedFilePreview
                          fileUrl={inq.paymentProofUrl}
                          filename={`Lucky-Proof-${inq.id}`}
                          label="Submitted Payment Proof"
                          compact
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {myPurchases.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-black text-slate-900">My Lucky Reservations ({myPurchases.length})</h2>
                {myPurchases.map((p) => {
                  const payMeta = formatPaymentStatusLabel(p.paymentStatus);
                  const canSubmitProof = !['PAYMENT_CONFIRMED', 'PAYMENT_REJECTED'].includes(String(p.paymentStatus || '').toUpperCase());
                  const refDraft = buyerProofRefs[p.id] || '';
                  return (
                    <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-black uppercase mb-1 ${payMeta.badgeClass}`}>
                            {payMeta.label}
                          </span>
                          <h3 className="text-sm font-black text-slate-900">{p.listingTitle}</h3>
                          <p className="text-xs text-slate-500">
                            Numbers: <span className="font-mono font-bold text-slate-800">{p.selectedNumbers.join(', ')}</span> • {p.currency} {p.totalAmount.toLocaleString()}
                            {p.paymentReference ? <> • Ref: <span className="font-mono font-bold">{p.paymentReference}</span></> : null}
                          </p>
                        </div>
                        {p.paymentProofUrl && (
                          <ProtectedFilePreview
                            fileUrl={p.paymentProofUrl}
                            filename={`My-Proof-${p.id}`}
                            label="Proof"
                            compact
                          />
                        )}
                      </div>
                      {canSubmitProof && (
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                          <input
                            value={refDraft}
                            onChange={(e) => setBuyerProofRefs((prev) => ({ ...prev, [p.id]: e.target.value }))}
                            placeholder="Submit/update payment reference..."
                            className="flex-1 min-w-[180px] px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                          />
                          <button
                            type="button"
                            disabled={!refDraft.trim()}
                            onClick={async () => {
                              await updateLuckyInquiryPayment(
                                p.id,
                                { paymentReference: refDraft.trim(), paymentStatus: 'PAYMENT_REFERENCE_SUBMITTED' },
                                { ownerId: p.ownerId, listingTitle: p.listingTitle, selectedNumbers: p.selectedNumbers }
                              );
                              setBuyerProofRefs((prev) => ({ ...prev, [p.id]: '' }));
                              await loadData(true);
                              setNotice('Payment reference sent to seller for verification.');
                            }}
                            className="px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-black cursor-pointer disabled:opacity-50"
                          >
                            Submit Reference
                          </button>
                          <label className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold cursor-pointer">
                            Upload Proof
                            <input
                              type="file"
                              accept=".pdf,image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                e.target.value = '';
                                if (!f || !auth.currentUser) return;
                                const up = await cloudStorageService.uploadFile(f, f.name, 'payment-receipts', {
                                  entityId: p.id,
                                  entityType: 'lucky_payment_receipt',
                                });
                                if (up.success && up.url) {
                                  await updateLuckyInquiryPayment(
                                    p.id,
                                    { paymentProofUrl: up.url, paymentStatus: 'AWAITING_SELLER_VERIFICATION' },
                                    { ownerId: p.ownerId, listingTitle: p.listingTitle, selectedNumbers: p.selectedNumbers }
                                  );
                                  await loadData(true);
                                  setNotice('Payment proof uploaded and seller notified.');
                                } else {
                                  setError(up.error || 'Could not upload payment proof.');
                                }
                              }}
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Listing Detail & Number Selection Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-lg font-black text-slate-900">{selectedListing.title}</h2>
                <p className="text-xs text-slate-500">
                  {selectedListing.category} • {selectedListing.currency} {selectedListing.price} per number
                </p>
              </div>
              <button type="button" onClick={() => setSelectedListing(null)} className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {isSafeImageUrl(selectedListing.imageUrl) && (
                <img src={selectedListing.imageUrl} alt={selectedListing.title} className="w-full h-56 object-cover rounded-2xl bg-slate-100" />
              )}
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{selectedListing.description}</p>

              {selectedListing.termsAndPolicy && (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block">
                    Terms &amp; Conditions / Participation Policy
                  </span>
                  <p className="whitespace-pre-wrap leading-relaxed font-medium">{selectedListing.termsAndPolicy}</p>
                </div>
              )}

              <div className="space-y-2">
                {isSafeImageUrl(selectedListing.imageUrl) && Array.isArray(selectedListing.galleryImages) && selectedListing.galleryImages.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {selectedListing.galleryImages.filter(isSafeImageUrl).map((img) => (
                      <img key={img} src={img} alt="Gallery" className="w-20 h-16 rounded-xl object-cover border border-slate-200 shrink-0" />
                    ))}
                  </div>
                )}
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Select Available Lucky Numbers
                </h3>
                <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                  {selectedListing.numbers.map((slot) => {
                    const isPicked = selectedNumbers.includes(slot.value);
                    const isOwner = user?.uid === selectedListing.ownerId;
                    const effAvail = isLuckySlotEffectivelyAvailable(slot);
                    const slotPrice = getLuckySlotPrice(selectedListing, slot);
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        onClick={() => {
                          if (isOwner) {
                            const next = slot.status === 'AVAILABLE' ? 'RESERVED' : slot.status === 'RESERVED' ? 'SOLD' : 'AVAILABLE';
                            void updateSlotStatusAsOwner(selectedListing, slot.value, next);
                          } else {
                            toggleNumberSelection(slot);
                          }
                        }}
                        disabled={!isOwner && !effAvail}
                        className={`py-2 rounded-xl text-xs font-mono font-black border transition-all cursor-pointer disabled:cursor-not-allowed ${
                          isPicked
                            ? 'bg-amber-600 text-white border-amber-700'
                            : effAvail
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:border-emerald-500'
                            : slot.status === 'RESERVED'
                            ? 'bg-amber-50 text-amber-700 border-amber-200 opacity-75'
                            : 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        }`}
                        title={isOwner ? `Click to cycle status (currently ${slot.status})` : `${effAvail ? 'AVAILABLE' : slot.status} • ${selectedListing.currency} ${slotPrice}`}
                      >
                        <span className="block">{slot.value}</span>
                        {slotPrice !== selectedListing.price && (
                          <span className="block text-[9px] font-bold opacity-80">{selectedListing.currency}{slotPrice}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {user?.uid === selectedListing.ownerId && (
                  <p className="text-[11px] text-slate-500">Tip: As listing owner, click any number to toggle Available / Reserved / Sold.</p>
                )}
              </div>

              {selectedListing.ownerId !== user?.uid && (
                <form onSubmit={handleSubmitInquiry} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  {lastReservedInquiry && lastReservedInquiry.listingId === selectedListing.id && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs space-y-2">
                      <p className="font-black">
                        Reserved #{lastReservedInquiry.selectedNumbers.join(', ')} (ID: {lastReservedInquiry.id}) — 30-min hold active!
                      </p>
                      <p>
                        Transfer <strong>{lastReservedInquiry.currency} {lastReservedInquiry.totalAmount.toLocaleString()}</strong> to the seller&apos;s account below and send your payment details on WhatsApp so they can verify and confirm your numbers.
                      </p>
                      {selectedSellerWa &&
                        buildSafeWhatsAppUrl(
                          selectedSellerWa,
                          buildOrderPaymentWhatsappMessage({
                            merchantName: selectedListing.sellerName,
                            customerName: lastReservedInquiry.buyerName,
                            orderNumber: lastReservedInquiry.id,
                            itemSummary: `${selectedListing.title} (Numbers: ${lastReservedInquiry.selectedNumbers.join(', ')})`,
                            paymentMethodLabel: activeSellerPayEntry?.label || lastReservedInquiry.paymentMethod || 'Direct Transfer',
                            paymentReference: lastReservedInquiry.paymentReference || 'Will attach slip here',
                            orderAmount: `${lastReservedInquiry.currency} ${lastReservedInquiry.totalAmount.toLocaleString()}`,
                          })
                        ) && (
                          <a
                            href={
                              buildSafeWhatsAppUrl(
                                selectedSellerWa,
                                buildOrderPaymentWhatsappMessage({
                                  merchantName: selectedListing.sellerName,
                                  customerName: lastReservedInquiry.buyerName,
                                  orderNumber: lastReservedInquiry.id,
                                  itemSummary: `${selectedListing.title} (Numbers: ${lastReservedInquiry.selectedNumbers.join(', ')})`,
                                  paymentMethodLabel: activeSellerPayEntry?.label || lastReservedInquiry.paymentMethod || 'Direct Transfer',
                                  paymentReference: lastReservedInquiry.paymentReference || 'Will attach slip here',
                                  orderAmount: `${lastReservedInquiry.currency} ${lastReservedInquiry.totalAmount.toLocaleString()}`,
                                })
                              )!
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] text-white text-xs font-black"
                          >
                            <MessageCircle className="w-4 h-4" /> Send Payment Details to WhatsApp
                          </a>
                        )}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs font-black text-slate-800">
                    <span>Selected: {selectedNumbers.length > 0 ? selectedNumbers.join(', ') : 'None yet'}</span>
                    <span className="text-amber-700">
                      Total: {selectedListing.currency} {computeLuckySelectionTotal(selectedListing, selectedNumbers).toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input required value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Your Full Name" className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium" />
                    <input required value={buyerWhatsapp} onChange={(e) => setBuyerWhatsapp(e.target.value)} placeholder="Your WhatsApp Number" className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium" />
                  </div>
                  <textarea rows={2} value={buyerMessage} onChange={(e) => setBuyerMessage(e.target.value)} placeholder="Message for the seller (optional)..." className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium" />
                  {/* Seller's Independent Payment Details */}
                  <div className="pt-2 border-t border-slate-200 space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                      Pay Directly to {selectedListing.sellerName}
                    </h4>

                    {loadingSellerPay ? (
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-bold">
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                        <span>Loading seller payment methods...</span>
                      </div>
                    ) : sellerPayEntries.length === 0 ? (
                      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                        This seller has not published payment methods yet. Send your number selection below or contact their seller WhatsApp directly.
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {sellerPayEntries.map((entry) => (
                            <button
                              key={entry.id}
                              type="button"
                              onClick={() => setSelectedPayMethodId(entry.id)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
                                activeSellerPayEntry?.id === entry.id
                                  ? 'bg-emerald-600 text-white border-emerald-700'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                              }`}
                            >
                              {entry.shortLabel}
                            </button>
                          ))}
                        </div>

                        {activeSellerPayEntry && (
                          <SellerPaymentDetailsCard
                            merchantName={selectedListing.sellerName}
                            entry={activeSellerPayEntry}
                            sellerWhatsapp={selectedSellerWa}
                            whatsappPrefillText={`Hello ${selectedListing.sellerName}, I selected numbers [${selectedNumbers.join(', ')}] on "${selectedListing.title}" (Total: ${selectedListing.currency} ${(selectedNumbers.length * selectedListing.price).toLocaleString()}).`}
                          />
                        )}
                      </>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={luckyPayRef}
                        onChange={(e) => setLuckyPayRef(e.target.value)}
                        placeholder="Payment reference (if already paid)"
                        className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold"
                      />
                      <label className="px-3 py-2 bg-white hover:bg-emerald-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer">
                        {uploadingLuckyProof ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" /> : <Upload className="w-3.5 h-3.5 text-emerald-600" />}
                        <span>{luckyPayProofUrl ? 'Proof Attached (Replace)' : 'Upload Payment Proof'}</span>
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = '';
                            if (f) void handleLuckyProofUpload(f);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    Orders are never auto-marked paid. Status stays Awaiting Payment / Verification until the seller confirms receipt.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" disabled={submittingInquiry || selectedNumbers.length === 0} className="flex-1 py-2.5 bg-slate-900 hover:bg-amber-600 text-white rounded-xl text-xs font-black cursor-pointer disabled:opacity-50">
                      {submittingInquiry ? 'Reserving...' : 'Reserve Number & Submit Payment Info'}
                    </button>
                    {selectedSellerWa &&
                      buildSafeWhatsAppUrl(
                        selectedSellerWa,
                        buildOrderPaymentWhatsappMessage({
                          merchantName: selectedListing.sellerName,
                          customerName: buyerName || user?.displayName || 'Customer',
                          orderNumber: lastReservedInquiry?.id || `LUCKY-${selectedListing.id.slice(-6)}`,
                          itemSummary: `${selectedListing.title}${selectedNumbers.length ? ` (Numbers: ${selectedNumbers.join(', ')})` : ''}`,
                          paymentMethodLabel: activeSellerPayEntry?.label || 'Direct Transfer',
                          paymentReference: luckyPayRef || 'Will send slip here',
                          orderAmount: `${selectedListing.currency} ${computeLuckySelectionTotal(selectedListing, selectedNumbers).toLocaleString()}`,
                        })
                      ) && (
                      <a
                        href={buildSafeWhatsAppUrl(
                          selectedSellerWa,
                          buildOrderPaymentWhatsappMessage({
                            merchantName: selectedListing.sellerName,
                            customerName: buyerName || user?.displayName || 'Customer',
                            orderNumber: lastReservedInquiry?.id || `LUCKY-${selectedListing.id.slice(-6)}`,
                            itemSummary: `${selectedListing.title}${selectedNumbers.length ? ` (Numbers: ${selectedNumbers.join(', ')})` : ''}`,
                            paymentMethodLabel: activeSellerPayEntry?.label || 'Direct Transfer',
                            paymentReference: luckyPayRef || 'Will send slip here',
                            orderAmount: `${selectedListing.currency} ${computeLuckySelectionTotal(selectedListing, selectedNumbers).toLocaleString()}`,
                          })
                        )!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 bg-[#25D366] text-white rounded-xl text-xs font-black inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Send Payment Details to WhatsApp
                      </a>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
