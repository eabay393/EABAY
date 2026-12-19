import React, { useState } from 'react';
import { 
  X, Store, User, Mail, Phone, Globe, MapPin, FileText, 
  Upload, ShieldCheck, CheckCircle2, ArrowRight, ArrowLeft,
  Truck, DollarSign, Clock, AlertCircle, Sparkles, Building2, Loader2
} from 'lucide-react';
import { Shop, VerificationDocument } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { DEMO_PRODUCT_CATEGORIES } from '../../data';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import { auth, db } from '../../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { formatFirebaseAuthError, upsertFirebaseUserProfile } from '../../lib/authHelpers';

interface SellerRegistrationModalProps {
  onClose: () => void;
  onSuccess?: (shopId: string) => void;
}

export const SellerRegistrationModal: React.FC<SellerRegistrationModalProps> = ({
  onClose,
  onSuccess
}) => {
  const { user, setUser, addShop, addAuditLog, currentLocation } = useAppStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedShopId, setSubmittedShopId] = useState<string | null>(null);
  const [draftShopId] = useState(() => `shop-${Date.now()}`);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    ownerName: user?.displayName || '',
    storeName: '',
    category: 'Ethiopian Products',
    description: '',
    logoUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=1200&auto=format&fit=crop',
    email: user?.email || '',
    phone: '',
    whatsapp: '',
    website: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    country: currentLocation?.country || 'Ethiopia',
    countryCode: currentLocation?.countryCode || 'ET',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    town: 'Bole',
    district: 'Bole Medhanealem',
    fullAddress: '',
    openingHours: '09:00 AM - 07:00 PM (Mon-Sat)',
    deliveryFee: 3.00,
    deliveryRadius: 15,
    minOrder: 10.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Collect at the storefront counter with your EABAY Order Number.',
    pickupEstimatedPrepTime: 20,
    // Bank & payout info
    payoutBankName: 'Commercial Bank of Ethiopia (CBE)',
    payoutAccountNumber: '',
    payoutAccountHolder: '',
    // Document Uploads
    tradeLicenseDocName: 'trade_license_scan.pdf',
    tradeLicenseDocUrl: '',
    identityDocName: 'national_id_scan.pdf',
    identityDocUrl: '',
    taxCertDocName: 'tax_pin_cert.pdf',
    taxCertDocUrl: ''
  });

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRealFileUpload = async (
    file: File,
    folder: 'product-images' | 'business-banners' | 'verification-documents',
    nameField: string,
    urlField: string
  ) => {
    setUploadingField(urlField);
    setUploadProgress(0);
    setUploadError(null);
    const prevUrl = (formData as any)[urlField] as string | undefined;
    const res = await cloudStorageService.replaceFile(prevUrl, file, file.name, folder, {
      entityId: draftShopId,
      entityType: `seller_onboarding_${urlField}`,
      onProgress: setUploadProgress,
    });
    setUploadingField(null);
    if (!res.success || !res.url) {
      setUploadError(res.error || 'Upload failed. Please sign in to upload files.');
      return;
    }
    setFormData(prev => ({
      ...prev,
      ...(nameField ? { [nameField]: file.name } : {}),
      [urlField]: res.url,
    }));
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      setStep((step + 1) as any);
    } else {
      handleSubmitApplication();
    }
  };

  const handleSubmitApplication = async () => {
    setUploadError(null);
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      setUploadError('Please sign in or create a Firebase account before submitting your seller application.');
      return;
    }

    setIsSubmitting(true);

    try {
      const newShopId = draftShopId;
      const verificationDocs: VerificationDocument[] = [
        {
          id: `doc-${Date.now()}-1`,
          type: 'Commercial Trade License',
          name: formData.tradeLicenseDocName || 'trade_license.pdf',
          url: formData.tradeLicenseDocUrl || undefined,
          status: 'PENDING',
          uploadedAt: Date.now()
        },
        {
          id: `doc-${Date.now()}-2`,
          type: 'Government Issued Identity Document',
          name: formData.identityDocName || 'owner_id.pdf',
          url: formData.identityDocUrl || undefined,
          status: 'PENDING',
          uploadedAt: Date.now()
        },
        {
          id: `doc-${Date.now()}-3`,
          type: 'Tax Identification Certificate',
          name: formData.taxCertDocName || 'tax_certificate.pdf',
          url: formData.taxCertDocUrl || undefined,
          status: 'PENDING',
          uploadedAt: Date.now()
        }
      ];

      const newShop: Shop = {
        id: newShopId,
        ownerId: firebaseUser.uid,
        ownerName: formData.ownerName,
        name: formData.storeName,
        logoUrl: formData.logoUrl,
        coverUrl: formData.coverUrl,
        email: formData.email,
        phone: formData.phone,
        whatsapp: formData.whatsapp || formData.phone,
        website: formData.website,
        socialLinks: {
          instagram: formData.instagram ? `https://instagram.com/${formData.instagram.replace('@', '')}` : undefined,
          facebook: formData.facebook ? `https://facebook.com/${formData.facebook}` : undefined,
          tiktok: formData.tiktok ? `https://tiktok.com/@${formData.tiktok.replace('@', '')}` : undefined
        },
        country: formData.country,
        countryCode: formData.countryCode,
        region: formData.region,
        city: formData.city,
        town: formData.town,
        district: formData.district,
        address: formData.fullAddress,
        description: formData.description,
        category: formData.category,
        // MANDATORY RULE: Never automatically approve a seller!
        status: 'APPLICATION_RECEIVED',
        rating: 5.0,
        reviewCount: 0,
        isOpen: false, // will open upon approval
        isPublished: false,
        openingHours: formData.openingHours,
        deliveryFee: Number(formData.deliveryFee),
        deliveryRadius: Number(formData.deliveryRadius),
        minOrder: Number(formData.minOrder),
        hasDelivery: formData.hasDelivery,
        hasPickup: formData.hasPickup,
        pickupInstructions: formData.pickupInstructions,
        pickupEstimatedPrepTime: Number(formData.pickupEstimatedPrepTime),
        verificationDocuments: verificationDocs,
        paymentSettings: {
          currency: formData.countryCode === 'ZA' ? 'ZAR' : formData.countryCode === 'ET' ? 'ETB' : 'USD',
          acceptedMethods: [
            {
              id: `sp-${Date.now()}-1`,
              name: formData.payoutBankName,
              type: 'BANK_TRANSFER',
              isEnabled: true,
              requiresProof: true,
              accountNumber: formData.payoutAccountNumber,
              accountHolder: formData.payoutAccountHolder || formData.storeName
            },
            {
              id: `sp-${Date.now()}-2`,
              name: 'Debit / Credit Card (EABAY Escrow)',
              type: 'CARD',
              isEnabled: true,
              requiresProof: false
            },
            {
              id: `sp-${Date.now()}-3`,
              name: 'Cash on Delivery',
              type: 'CASH',
              isEnabled: true,
              requiresProof: false
            }
          ]
        },
        createdAt: Date.now()
      };

      await setDoc(doc(db, 'shops', newShopId), newShop);
      const updatedProfile = await upsertFirebaseUserProfile(firebaseUser, {
        role: user?.role === 'admin' ? user.role : 'seller',
        businessType: 'seller',
        businessName: formData.storeName,
        businessId: newShopId,
        status: 'APPLICATION_RECEIVED',
      });

      addShop(newShop);
      addAuditLog({
        action: 'UPDATE_STATUS',
        entityId: newShopId,
        entityType: 'SHOP',
        performedBy: firebaseUser.uid,
        performedByName: formData.ownerName,
        details: `New seller application registered for "${formData.storeName}". Status: APPLICATION_RECEIVED.`
      });

      setUser(updatedProfile);
      setSubmittedShopId(newShopId);
      setStep(5); // Success step
      if (onSuccess) onSuccess(newShopId);
    } catch (err: any) {
      setUploadError(formatFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 font-display">Seller Registration</h2>
              <p className="text-[11px] text-slate-500 font-medium">Join the EABAY Global Merchant Network</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicator (Steps 1 to 4) */}
        {step < 5 && (
          <div className="px-6 pt-4 pb-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            {[
              { num: 1, label: 'Store Info' },
              { num: 2, label: 'Contact' },
              { num: 3, label: 'Location' },
              { num: 4, label: 'Docs & Payout' }
            ].map(s => (
              <div key={s.num} className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full text-xs font-black flex items-center justify-center transition-colors ${
                  step === s.num
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : step > s.num
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}>
                  {step > s.num ? '✓' : s.num}
                </div>
                <span className={`text-xs font-bold hidden sm:inline ${
                  step === s.num ? 'text-slate-900' : 'text-slate-400'
                }`}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* STEP 1: Store & Owner Information */}
          {step === 1 && (
            <form id="step-1-form" onSubmit={handleNextStep} className="space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 mb-1">Business Profile</h3>
                <p className="text-xs text-slate-500">Provide legal details and identity for your store.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Owner / Representative Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.ownerName}
                    onChange={e => handleChange('ownerName', e.target.value)}
                    placeholder="e.g. Tewodros Kassahun"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Store / Business Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.storeName}
                    onChange={e => handleChange('storeName', e.target.value)}
                    placeholder="e.g. Addis Heritage & Spices"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Primary Business Category *</label>
                <select
                  value={formData.category}
                  onChange={e => handleChange('category', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  {DEMO_PRODUCT_CATEGORIES.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Business Description *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={e => handleChange('description', e.target.value)}
                  placeholder="Describe your products, authenticity, heritage, and specialties..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Store Logo (Upload or URL)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.logoUrl}
                      onChange={e => handleChange('logoUrl', e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <label className="cursor-pointer px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0">
                      {uploadingField === 'logoUrl' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) handleRealFileUpload(file, 'product-images', '', 'logoUrl');
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Cover Banner (Upload or URL)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.coverUrl}
                      onChange={e => handleChange('coverUrl', e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <label className="cursor-pointer px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0">
                      {uploadingField === 'coverUrl' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) handleRealFileUpload(file, 'business-banners', '', 'coverUrl');
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* STEP 2: Contact, Socials & Hours */}
          {step === 2 && (
            <form id="step-2-form" onSubmit={handleNextStep} className="space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 mb-1">Contact & Communications</h3>
                <p className="text-xs text-slate-500">How customers and dispatchers will reach your store.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Official Business Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={e => handleChange('email', e.target.value)}
                    placeholder="orders@yourstore.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Business Phone *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={e => handleChange('phone', e.target.value)}
                    placeholder="+251 91 123 4567"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">WhatsApp Business Number</label>
                  <input
                    type="tel"
                    value={formData.whatsapp}
                    onChange={e => handleChange('whatsapp', e.target.value)}
                    placeholder="+251 91 123 4567"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Website Link</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={e => handleChange('website', e.target.value)}
                    placeholder="https://yourstore.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Instagram Handle</label>
                  <input
                    type="text"
                    value={formData.instagram}
                    onChange={e => handleChange('instagram', e.target.value)}
                    placeholder="@eabay12"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Facebook Page</label>
                  <input
                    type="text"
                    value={formData.facebook}
                    onChange={e => handleChange('facebook', e.target.value)}
                    placeholder="eabay12"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">TikTok Handle</label>
                  <input
                    type="text"
                    value={formData.tiktok}
                    onChange={e => handleChange('tiktok', e.target.value)}
                    placeholder="@eabay12"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Operating / Opening Hours *</label>
                <input
                  type="text"
                  required
                  value={formData.openingHours}
                  onChange={e => handleChange('openingHours', e.target.value)}
                  placeholder="09:00 AM - 07:00 PM (Mon-Sat)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </form>
          )}

          {/* STEP 3: Location & Fulfillment Rules */}
          {step === 3 && (
            <form id="step-3-form" onSubmit={handleNextStep} className="space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 mb-1">Store Location & Fulfillment</h3>
                <p className="text-xs text-slate-500">Physical address and customer pickup/delivery options.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Country *</label>
                  <input
                    type="text"
                    required
                    value={formData.country}
                    onChange={e => handleChange('country', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Region / State / Province *</label>
                  <input
                    type="text"
                    required
                    value={formData.region}
                    onChange={e => handleChange('region', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={e => handleChange('city', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Town</label>
                  <input
                    type="text"
                    value={formData.town}
                    onChange={e => handleChange('town', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">District / Suburb</label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={e => handleChange('district', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Full Street Address & Landmark *</label>
                <input
                  type="text"
                  required
                  value={formData.fullAddress}
                  onChange={e => handleChange('fullAddress', e.target.value)}
                  placeholder="e.g. Bole Medhanealem Square, Heritage Plaza 2nd Floor #14"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Delivery Fee ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={formData.deliveryFee}
                    onChange={e => handleChange('deliveryFee', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Delivery Radius (km)</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.deliveryRadius}
                    onChange={e => handleChange('deliveryRadius', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Min Order ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minOrder}
                    onChange={e => handleChange('minOrder', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.hasPickup}
                    onChange={e => handleChange('hasPickup', e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-800">Enable Customer Self-Pickup at Store</span>
                </label>
                {formData.hasPickup && (
                  <input
                    type="text"
                    value={formData.pickupInstructions}
                    onChange={e => handleChange('pickupInstructions', e.target.value)}
                    placeholder="Pickup instructions for buyers..."
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none mt-1"
                  />
                )}
              </div>
            </form>
          )}

          {/* STEP 4: Verification Documents & Payout Bank Details */}
          {step === 4 && (
            <form id="step-4-form" onSubmit={handleNextStep} className="space-y-5">
              <div>
                <h3 className="text-sm font-black text-slate-900 mb-1">Compliance & Payout Details</h3>
                <p className="text-xs text-slate-500">Required legal documents for merchant verification.</p>
              </div>

              {/* Document upload previews */}
              <StorageUploadStatus
                uploading={Boolean(uploadingField)}
                progress={uploadProgress}
                label="Encrypting & uploading compliance document..."
                error={uploadError}
              />
              <div className="space-y-2.5">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Commercial Trade License / Registration</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {formData.tradeLicenseDocName}
                        {formData.tradeLicenseDocUrl ? ' • Uploaded' : ''}
                      </span>
                    </div>
                  </div>
                  <label className="cursor-pointer px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-50 shadow-sm flex items-center gap-1">
                    {uploadingField === 'tradeLicenseDocUrl' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                    <span>{uploadingField === 'tradeLicenseDocUrl' ? 'Uploading...' : 'Upload File'}</span>
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleRealFileUpload(file, 'verification-documents', 'tradeLicenseDocName', 'tradeLicenseDocUrl');
                      }}
                    />
                  </label>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Owner National ID or Passport</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {formData.identityDocName}
                        {formData.identityDocUrl ? ' • Uploaded' : ''}
                      </span>
                    </div>
                  </div>
                  <label className="cursor-pointer px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-50 shadow-sm flex items-center gap-1">
                    {uploadingField === 'identityDocUrl' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                    <span>{uploadingField === 'identityDocUrl' ? 'Uploading...' : 'Upload File'}</span>
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleRealFileUpload(file, 'verification-documents', 'identityDocName', 'identityDocUrl');
                      }}
                    />
                  </label>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Tax Identification Number (TIN) Certificate</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {formData.taxCertDocName}
                        {formData.taxCertDocUrl ? ' • Uploaded' : ''}
                      </span>
                    </div>
                  </div>
                  <label className="cursor-pointer px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-50 shadow-sm flex items-center gap-1">
                    {uploadingField === 'taxCertDocUrl' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                    <span>{uploadingField === 'taxCertDocUrl' ? 'Uploading...' : 'Upload File'}</span>
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={e => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) handleRealFileUpload(file, 'verification-documents', 'taxCertDocName', 'taxCertDocUrl');
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Settlement Bank Account */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Settlement & Payout Account</h4>
                
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Payout Bank or Mobile Money Provider *</label>
                  <input
                    type="text"
                    required
                    value={formData.payoutBankName}
                    onChange={e => handleChange('payoutBankName', e.target.value)}
                    placeholder="e.g. Commercial Bank of Ethiopia (CBE) or Telebirr"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Account Number / Phone PIN *</label>
                    <input
                      type="text"
                      required
                      value={formData.payoutAccountNumber}
                      onChange={e => handleChange('payoutAccountNumber', e.target.value)}
                      placeholder="e.g. 100099887766 or 0911223344"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Account Holder Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.payoutAccountHolder}
                      onChange={e => handleChange('payoutAccountHolder', e.target.value)}
                      placeholder="Name as it appears on bank account"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Compliance notice */}
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">
                  <strong>Verification Notice:</strong> All merchant applications undergo rigorous compliance review by EABAY compliance administrators. Sellers are never automatically approved without document inspection.
                </p>
              </div>
            </form>
          )}

          {/* STEP 5: Success & Application Status */}
          {step === 5 && (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-xl font-black text-slate-900 font-display">
                  Application Received!
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Your store application for <strong className="text-slate-900">{formData.storeName}</strong> has been submitted successfully to the EABAY Merchant Review Board.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Application Status:</span>
                  <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 font-black rounded-full text-[11px]">
                    APPLICATION_RECEIVED
                  </span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Store ID:</span>
                  <span className="font-mono text-slate-700 font-bold">{submittedShopId}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Review Timeline:</span>
                  <span className="font-bold text-slate-900">1 - 2 Business Days</span>
                </div>
              </div>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-[#0F172A] text-white rounded-2xl font-black text-xs hover:bg-slate-800 transition-colors shadow-md"
                >
                  Done
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        {step < 5 && (
          <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-between shrink-0">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((step - 1) as any)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              form={`step-${step}-form`}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-black hover:bg-emerald-600 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Submitting...</span>
              ) : step === 4 ? (
                <>
                  <span>Submit Application</span>
                  <Sparkles className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
