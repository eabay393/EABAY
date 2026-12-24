import React, { useState } from 'react';
import {
  X, Store, FileText, Upload, ShieldCheck, CheckCircle2, ArrowRight, ArrowLeft,
  AlertCircle, Sparkles, Building2, Loader2, Trash2, RefreshCw
} from 'lucide-react';
import { Shop, VerificationDocument } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { DEMO_PRODUCT_CATEGORIES } from '../../data';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import { auth, db, stripUndefinedFields } from '../../lib/firebase';
import { doc, setDoc } from '../../lib/firebase';
import { formatFirebaseAuthError, upsertFirebaseUserProfile } from '../../lib/authHelpers';
import { submitBusinessVerificationToServer } from '../../lib/adminVerificationService';
import {
  INTERNATIONAL_COUNTRIES,
  OWNER_ID_TYPE_OPTIONS,
  OwnerIdOptionValue,
  validateInternationalIdNumber,
} from '../../lib/businessIdOptions';
import { normalizeSafeExternalUrl, sanitizeSocialLinks } from '../../lib/businessUrls';

interface SellerRegistrationModalProps {
  onClose: () => void;
  onSuccess?: (shopId: string) => void;
}

interface UploadedDocSlot {
  name: string;
  url: string;
  fileId: string;
}

const EMPTY_DOC: UploadedDocSlot = { name: '', url: '', fileId: '' };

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
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Form Fields (A–E structure; zero fake prefilled filenames or IDs)
  const [formData, setFormData] = useState({
    // A. Business Information
    ownerName: user?.displayName || '',
    storeName: '',
    category: 'Ethiopian Products',
    description: '',
    businessRegistrationNumber: '',
    // E. Business Branding
    logoUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=1200&auto=format&fit=crop',
    // Contact
    email: user?.email || '',
    phone: '',
    whatsapp: '',
    website: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    // Location
    country: currentLocation?.country || 'Ethiopia',
    countryCode: currentLocation?.countryCode || 'ET',
    region: '',
    city: '',
    town: '',
    district: '',
    fullAddress: '',
    openingHours: '09:00 AM - 07:00 PM (Mon-Sat)',
    deliveryFee: 3.00,
    deliveryRadius: 15,
    minOrder: 10.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Collect at the storefront counter with your EABAY Order Number.',
    pickupEstimatedPrepTime: 20,
    // B. Owner Identification (International)
    idCountryOfIssue: currentLocation?.country || 'Ethiopia',
    idType: 'NATIONAL_ID' as OwnerIdOptionValue,
    idNumber: '',
    // C. Tax Information (Optional)
    taxNumber: '',
    // D. Optional supporting notes
    supportingNotes: '',
    // Bank & payout info
    payoutBankName: '',
    payoutAccountNumber: '',
    payoutAccountHolder: '',
  });

  // Real optional uploaded documents (no fake prefilled filenames)
  const [tradeLicenseDoc, setTradeLicenseDoc] = useState<UploadedDocSlot>(EMPTY_DOC);
  const [businessRegDoc, setBusinessRegDoc] = useState<UploadedDocSlot>(EMPTY_DOC);
  const [identityDoc, setIdentityDoc] = useState<UploadedDocSlot>(EMPTY_DOC);
  const [taxCertDoc, setTaxCertDoc] = useState<UploadedDocSlot>(EMPTY_DOC);
  const [supportingDoc, setSupportingDoc] = useState<UploadedDocSlot>(EMPTY_DOC);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCountrySelect = (countryName: string) => {
    const match = INTERNATIONAL_COUNTRIES.find(c => c.name === countryName);
    setFormData(prev => ({
      ...prev,
      country: countryName,
      countryCode: match?.code || prev.countryCode || 'XX',
    }));
  };

  const handleBrandImageUpload = async (
    file: File,
    folder: 'product-images' | 'business-banners',
    urlField: 'logoUrl' | 'coverUrl',
    label: string
  ) => {
    setUploadingField(urlField);
    setUploadProgress(0);
    setUploadError(null);
    setUploadSuccess(null);
    const prevUrl = formData[urlField];
    const res = await cloudStorageService.replaceFile(prevUrl, file, file.name, folder, {
      entityId: draftShopId,
      entityType: `seller_onboarding_${urlField}`,
      onProgress: setUploadProgress,
    });
    setUploadingField(null);
    if (!res.success || !res.url) {
      setUploadError(res.error || `Could not upload ${label}. Please sign in and try again.`);
      return;
    }
    setFormData(prev => ({ ...prev, [urlField]: res.url! }));
    setUploadSuccess(`${label} uploaded successfully.`);
  };

  const handleOptionalDocUpload = async (
    file: File,
    slotKey: string,
    currentSlot: UploadedDocSlot,
    setter: React.Dispatch<React.SetStateAction<UploadedDocSlot>>,
    label: string
  ) => {
    setUploadingField(slotKey);
    setUploadProgress(0);
    setUploadError(null);
    setUploadSuccess(null);
    const res = await cloudStorageService.replaceFile(
      currentSlot.fileId || currentSlot.url || undefined,
      file,
      file.name,
      'verification-documents',
      {
        entityId: draftShopId,
        entityType: `seller_onboarding_${slotKey}`,
        onProgress: setUploadProgress,
      }
    );
    setUploadingField(null);
    if (!res.success || !res.url) {
      setUploadError(res.error || `Could not upload ${label}. Please try again.`);
      return;
    }
    setter({
      name: file.name,
      url: res.url,
      fileId: res.fileId || '',
    });
    setUploadSuccess(`${label} uploaded privately.`);
  };

  const handleRemoveOptionalDoc = async (
    slot: UploadedDocSlot,
    setter: React.Dispatch<React.SetStateAction<UploadedDocSlot>>
  ) => {
    if (slot.fileId || slot.url) {
      await cloudStorageService.deleteFile(slot.fileId || slot.url).catch(() => {});
    }
    setter(EMPTY_DOC);
    setUploadSuccess(null);
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);
    if (step < 4) {
      setStep((step + 1) as any);
    } else {
      handleSubmitApplication();
    }
  };

  const handleSubmitApplication = async () => {
    setUploadError(null);
    setUploadSuccess(null);
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      setUploadError('Please sign in or create an account before submitting your seller application.');
      return;
    }

    const idErr = validateInternationalIdNumber(formData.idNumber);
    if (idErr) {
      setUploadError(idErr);
      return;
    }

    if (!formData.payoutBankName.trim() || !formData.payoutAccountNumber.trim() || !formData.payoutAccountHolder.trim()) {
      setUploadError('Please complete the payout account fields before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      const now = Date.now();
      const newShopId = draftShopId;

      // Only include genuinely uploaded documents — never fake placeholders
      const privateDocs: Array<VerificationDocument & { fileId?: string }> = [];
      if (tradeLicenseDoc.url) {
        privateDocs.push({
          id: tradeLicenseDoc.fileId || `doc-trade-${now}`,
          type: 'Commercial Trade License',
          name: tradeLicenseDoc.name,
          url: tradeLicenseDoc.url,
          fileId: tradeLicenseDoc.fileId,
          status: 'PENDING',
          uploadedAt: now,
        });
      }
      if (businessRegDoc.url) {
        privateDocs.push({
          id: businessRegDoc.fileId || `doc-reg-${now}`,
          type: 'Business Registration Certificate',
          name: businessRegDoc.name,
          url: businessRegDoc.url,
          fileId: businessRegDoc.fileId,
          status: 'PENDING',
          uploadedAt: now,
        });
      }
      if (identityDoc.url) {
        privateDocs.push({
          id: identityDoc.fileId || `doc-id-${now}`,
          type: 'Owner Identification Document',
          name: identityDoc.name,
          url: identityDoc.url,
          fileId: identityDoc.fileId,
          status: 'PENDING',
          uploadedAt: now,
        });
      }
      if (taxCertDoc.url) {
        privateDocs.push({
          id: taxCertDoc.fileId || `doc-tax-${now}`,
          type: 'Tax Identification Certificate',
          name: taxCertDoc.name,
          url: taxCertDoc.url,
          fileId: taxCertDoc.fileId,
          status: 'PENDING',
          uploadedAt: now,
        });
      }
      if (supportingDoc.url) {
        privateDocs.push({
          id: supportingDoc.fileId || `doc-support-${now}`,
          type: 'Supporting Business Document',
          name: supportingDoc.name,
          url: supportingDoc.url,
          fileId: supportingDoc.fileId,
          status: 'PENDING',
          uploadedAt: now,
        });
      }

      // Public shop record — contains NO sensitive ID numbers or private identity doc references
      const newShop: Shop = {
        id: newShopId,
        ownerId: firebaseUser.uid,
        ownerName: formData.ownerName.trim(),
        name: formData.storeName.trim(),
        logoUrl: formData.logoUrl,
        coverUrl: formData.coverUrl,
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        whatsapp: (formData.whatsapp || formData.phone).trim(),
        website: normalizeSafeExternalUrl(formData.website) || '',
        socialLinks: sanitizeSocialLinks({
          instagram: formData.instagram,
          facebook: formData.facebook,
          tiktok: formData.tiktok,
        }).links,
        country: formData.country,
        countryCode: formData.countryCode,
        region: formData.region.trim(),
        city: formData.city.trim(),
        town: formData.town.trim(),
        district: formData.district.trim(),
        address: formData.fullAddress.trim(),
        description: formData.description.trim(),
        category: formData.category,
        // Never automatically approve a seller!
        status: 'APPLICATION_RECEIVED',
        rating: 5.0,
        reviewCount: 0,
        isOpen: false,
        isPublished: false,
        openingHours: formData.openingHours,
        deliveryFee: Number(formData.deliveryFee),
        deliveryRadius: Number(formData.deliveryRadius),
        minOrder: Number(formData.minOrder),
        hasDelivery: formData.hasDelivery,
        hasPickup: formData.hasPickup,
        pickupInstructions: formData.pickupInstructions,
        pickupEstimatedPrepTime: Number(formData.pickupEstimatedPrepTime),
        paymentSettings: {
          currency: formData.countryCode === 'ZA' ? 'ZAR' : formData.countryCode === 'ET' ? 'ETB' : 'USD',
          acceptedMethods: [
            {
              id: `sp-${now}-1`,
              name: formData.payoutBankName.trim(),
              type: 'BANK_TRANSFER',
              isEnabled: true,
              requiresProof: true,
              accountNumber: formData.payoutAccountNumber.trim(),
              accountHolder: formData.payoutAccountHolder.trim() || formData.storeName.trim()
            },
            {
              id: `sp-${now}-2`,
              name: 'Debit / Credit Card (EABAY Escrow)',
              type: 'CARD',
              isEnabled: true,
              requiresProof: false
            },
            {
              id: `sp-${now}-3`,
              name: 'Cash on Delivery',
              type: 'CASH',
              isEnabled: true,
              requiresProof: false
            }
          ]
        },
        createdAt: now
      };

      // 1. Write public shop document (without sensitive ID numbers / private doc URLs)
      await setDoc(doc(db, 'shops', newShopId), stripUndefinedFields(newShop));

      // 2. Write sensitive owner identification, optional tax/reg numbers & private doc refs to users/{uid}/private/business
      await setDoc(
        doc(db, 'users', firebaseUser.uid, 'private', 'business'),
        stripUndefinedFields({
          businessId: newShopId,
          businessType: 'SELLER',
          businessName: formData.storeName.trim(),
          businessRegistrationNumber: formData.businessRegistrationNumber.trim() || null,
          ownerFullName: formData.ownerName.trim(),
          idCountryOfIssue: formData.idCountryOfIssue,
          idType: formData.idType,
          idNumber: formData.idNumber.trim(),
          taxNumber: formData.taxNumber.trim() || null,
          supportingNotes: formData.supportingNotes.trim() || null,
          verificationDocuments: privateDocs,
          verificationStatus: 'application_received',
          publishingEnabled: false,
          submittedAt: now,
          updatedAt: now,
        }),
        { merge: true }
      );

      // 3. Submit to backend SQLite verification queue so admins can review even when optional docs are skipped
      const serverRes = await submitBusinessVerificationToServer({
        businessId: newShopId,
        businessType: 'SELLER',
        businessName: formData.storeName.trim(),
        ownerName: formData.ownerName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        country: formData.country,
        countryCode: formData.countryCode,
        region: formData.region.trim(),
        city: formData.city.trim(),
        address: formData.fullAddress.trim(),
        businessRegistrationNumber: formData.businessRegistrationNumber.trim() || undefined,
        idCountryOfIssue: formData.idCountryOfIssue,
        idType: formData.idType,
        idNumber: formData.idNumber.trim(),
        taxNumber: formData.taxNumber.trim() || undefined,
        supportingNotes: formData.supportingNotes.trim() || undefined,
        logoUrl: formData.logoUrl,
        coverUrl: formData.coverUrl,
        documents: privateDocs.map(d => ({
          id: d.id,
          type: d.type,
          name: d.name,
          url: d.url,
          fileId: d.fileId,
          uploadedAt: d.uploadedAt,
        })),
      });

      if (!serverRes.ok) {
        setUploadError(
          `Your store and private documents were saved to Firestore, but syncing to the admin verification queue failed: ${serverRes.error || 'Server rejected submission.'}`
        );
      }

      const updatedRoles = Array.from(new Set([...(user?.roles || []), 'customer', 'seller']));
      const updatedProfile = await upsertFirebaseUserProfile(firebaseUser, {
        role: user?.role === 'admin' ? user.role : 'seller',
        businessType: 'seller',
        businessName: formData.storeName.trim(),
        businessId: newShopId,
        status: 'APPLICATION_RECEIVED',
      });

      await setDoc(
        doc(db, 'users', firebaseUser.uid),
        {
          activeRole: 'seller',
          roles: updatedRoles,
          shopId: newShopId,
        },
        { merge: true }
      );

      addShop(newShop);
      addAuditLog({
        action: 'UPDATE_STATUS',
        entityId: newShopId,
        entityType: 'SHOP',
        performedBy: firebaseUser.uid,
        performedByName: formData.ownerName.trim(),
        details: `New seller application registered for "${formData.storeName.trim()}". Status: APPLICATION_RECEIVED. Optional documents uploaded: ${privateDocs.length}.`
      });

      setUser({
        ...updatedProfile,
        role: user?.role === 'admin' ? user.role : 'seller',
        activeRole: 'seller',
        roles: updatedRoles,
        shopId: newShopId,
      });
      setSubmittedShopId(newShopId);
      if (serverRes.ok) {
        setStep(5);
        if (onSuccess) onSuccess(newShopId);
      }
    } catch (err: any) {
      setUploadError(formatFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderOptionalDocRow = (
    slotKey: string,
    title: string,
    subtitle: string,
    slot: UploadedDocSlot,
    setter: React.Dispatch<React.SetStateAction<UploadedDocSlot>>,
    icon: React.ReactNode
  ) => {
    const isBusy = uploadingField === slotKey;
    return (
      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="shrink-0 mt-0.5">{icon}</div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-900">{title}</span>
              <span className="px-1.5 py-0.5 bg-slate-200 text-slate-700 text-[9px] font-black uppercase rounded">
                OPTIONAL
              </span>
            </div>
            <span className="text-[11px] text-slate-500 block mt-0.5">{subtitle}</span>
            {slot.url ? (
              <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-1 truncate">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{slot.name} • Uploaded privately</span>
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 block mt-1">
                No file uploaded — you can skip and add later.
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <label className="cursor-pointer px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-100 shadow-xs flex items-center gap-1.5">
            {isBusy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : slot.url ? (
              <RefreshCw className="w-3 h-3" />
            ) : (
              <Upload className="w-3 h-3" />
            )}
            <span>{isBusy ? 'Uploading...' : slot.url ? 'Replace' : 'Upload File'}</span>
            <input
              type="file"
              accept=".pdf,image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              disabled={isBusy}
              onChange={e => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) handleOptionalDocUpload(file, slotKey, slot, setter, title);
              }}
            />
          </label>
          {slot.url && (
            <button
              type="button"
              onClick={() => handleRemoveOptionalDoc(slot, setter)}
              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer"
              title="Remove uploaded file"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  };

  const selectedIdPlaceholder =
    OWNER_ID_TYPE_OPTIONS.find(o => o.value === formData.idType)?.placeholder ||
    'Enter your government-issued ID number';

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
            className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Indicator (Steps 1 to 4) */}
        {step < 5 && (
          <div className="px-6 pt-4 pb-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            {[
              { num: 1, label: 'Business & Brand' },
              { num: 2, label: 'Contact' },
              { num: 3, label: 'Location' },
              { num: 4, label: 'ID, Docs & Payout' }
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

          {/* STEP 1: A. Business Information & E. Business Branding */}
          {step === 1 && (
            <form id="step-1-form" onSubmit={handleNextStep} className="space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900 mb-1">A. Business Information</h3>
                <p className="text-xs text-slate-500">Provide your store details and optional business registration number.</p>
              </div>

              <StorageUploadStatus
                uploading={uploadingField === 'logoUrl' || uploadingField === 'coverUrl'}
                progress={uploadProgress}
                label="Uploading business image to Cloudflare R2..."
                error={uploadError}
                successMessage={uploadSuccess}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    Owner / Representative Name
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">REQUIRED</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.ownerName}
                    onChange={e => handleChange('ownerName', e.target.value)}
                    placeholder="Full legal name"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    Store / Business Name
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">REQUIRED</span>
                  </label>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    Primary Business Category
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">REQUIRED</span>
                  </label>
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
                  <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                    Business Registration Number
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded">OPTIONAL</span>
                  </label>
                  <input
                    type="text"
                    value={formData.businessRegistrationNumber}
                    onChange={e => handleChange('businessRegistrationNumber', e.target.value)}
                    placeholder="Leave blank if not yet registered"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  Business Description
                  <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">REQUIRED</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={e => handleChange('description', e.target.value)}
                  placeholder="Describe your products, authenticity, heritage, and specialties..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* E. Business Branding */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div>
                  <h4 className="text-xs font-black text-slate-900">E. Business Branding <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span></h4>
                  <p className="text-[11px] text-slate-500">Upload your store logo and cover image, or keep the default placeholder and update later.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Store Logo</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.logoUrl}
                        onChange={e => handleChange('logoUrl', e.target.value)}
                        placeholder="https://..."
                        className="flex-1 min-w-0 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                      <label className="cursor-pointer px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0">
                        {uploadingField === 'logoUrl' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">Upload</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (file) handleBrandImageUpload(file, 'product-images', 'logoUrl', 'Store logo');
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Cover Banner</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.coverUrl}
                        onChange={e => handleChange('coverUrl', e.target.value)}
                        placeholder="https://..."
                        className="flex-1 min-w-0 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                      <label className="cursor-pointer px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0">
                        {uploadingField === 'coverUrl' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">Upload</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (file) handleBrandImageUpload(file, 'business-banners', 'coverUrl', 'Cover banner');
                          }}
                        />
                      </label>
                    </div>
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
                    placeholder="@yourstore"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Facebook Page</label>
                  <input
                    type="text"
                    value={formData.facebook}
                    onChange={e => handleChange('facebook', e.target.value)}
                    placeholder="yourstore"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">TikTok Handle</label>
                  <input
                    type="text"
                    value={formData.tiktok}
                    onChange={e => handleChange('tiktok', e.target.value)}
                    placeholder="@yourstore"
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
                  <select
                    required
                    value={formData.country}
                    onChange={e => handleCountrySelect(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    {INTERNATIONAL_COUNTRIES.map(c => (
                      <option key={c.code} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Region / State / Province *</label>
                  <input
                    type="text"
                    required
                    value={formData.region}
                    onChange={e => handleChange('region', e.target.value)}
                    placeholder="e.g. Gauteng, Addis Ababa, London"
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
                  placeholder="Building, street name, suite or landmark"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Delivery Fee</label>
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
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Min Order</label>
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

          {/* STEP 4: B. Owner Identification, C. Tax Info (Optional), D. Business Docs (Optional), Payout */}
          {step === 4 && (
            <form id="step-4-form" onSubmit={handleNextStep} className="space-y-5">
              <div>
                <h3 className="text-sm font-black text-slate-900 mb-1">Owner Identification, Optional Documents & Payout</h3>
                <p className="text-xs text-slate-500">
                  Document uploads are <strong>optional</strong> during initial registration. You can submit now and upload or replace files later. All identification numbers and uploaded files remain strictly private.
                </p>
              </div>

              <StorageUploadStatus
                uploading={Boolean(uploadingField)}
                progress={uploadProgress}
                label="Uploading private compliance document..."
                error={uploadError}
                successMessage={uploadSuccess}
              />

              {/* B. Owner Identification */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    B. Owner Identification
                  </h4>
                  <span className="text-[9px] font-black uppercase text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                    ID details required • file upload optional
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">Country of Issue *</label>
                    <select
                      required
                      value={formData.idCountryOfIssue}
                      onChange={e => handleChange('idCountryOfIssue', e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      {INTERNATIONAL_COUNTRIES.map(c => (
                        <option key={c.code} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 mb-1 block">Identification Type *</label>
                    <select
                      required
                      value={formData.idType}
                      onChange={e => handleChange('idType', e.target.value as OwnerIdOptionValue)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      {OWNER_ID_TYPE_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                    Identification Number * <span className="font-normal text-slate-500">(International formats accepted, never shown publicly)</span>
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={60}
                    value={formData.idNumber}
                    onChange={e => handleChange('idNumber', e.target.value)}
                    placeholder={selectedIdPlaceholder}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                {renderOptionalDocRow(
                  'identityDocUrl',
                  'Owner ID Document Copy',
                  'Photo or PDF scan of your selected ID, passport, or residence permit',
                  identityDoc,
                  setIdentityDoc,
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                )}
              </div>

              {/* C. Tax Information (Optional) */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    C. Tax Information
                  </h4>
                  <span className="text-[9px] font-black uppercase text-slate-700 bg-slate-200 px-2 py-0.5 rounded">
                    OPTIONAL
                  </span>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 mb-1 block">
                    Tax Identification Number (TIN) / VAT Number <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.taxNumber}
                    onChange={e => handleChange('taxNumber', e.target.value)}
                    placeholder="Leave blank if not applicable in your country"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                {renderOptionalDocRow(
                  'taxCertDocUrl',
                  'Tax Identification Number (TIN) Certificate',
                  'Optional tax registration or VAT certificate from your local authority',
                  taxCertDoc,
                  setTaxCertDoc,
                  <Building2 className="w-5 h-5 text-emerald-600" />
                )}
              </div>

              {/* D. Business Documents (Optional) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    D. Business Documents
                  </h4>
                  <span className="text-[9px] font-black uppercase text-slate-700 bg-slate-200 px-2 py-0.5 rounded">
                    ALL OPTIONAL — SKIP IF NOT AVAILABLE
                  </span>
                </div>

                {renderOptionalDocRow(
                  'tradeLicenseDocUrl',
                  'Commercial Trade License',
                  'PDF or image (JPG, PNG, WEBP) — max 15 MB',
                  tradeLicenseDoc,
                  setTradeLicenseDoc,
                  <FileText className="w-5 h-5 text-emerald-600" />
                )}

                {renderOptionalDocRow(
                  'businessRegDocUrl',
                  'Business Registration Certificate',
                  'Company formation or sole-proprietor certificate, if available',
                  businessRegDoc,
                  setBusinessRegDoc,
                  <FileText className="w-5 h-5 text-emerald-600" />
                )}

                {renderOptionalDocRow(
                  'supportingDocUrl',
                  'Supporting Business Document',
                  'Utility bill, lease, health permit, or bank letter (optional)',
                  supportingDoc,
                  setSupportingDoc,
                  <FileText className="w-5 h-5 text-emerald-600" />
                )}
              </div>

              {/* Settlement Bank Account */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Settlement & Payout Account</h4>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Payout Bank or Mobile Money Provider *</label>
                  <input
                    type="text"
                    required
                    value={formData.payoutBankName}
                    onChange={e => handleChange('payoutBankName', e.target.value)}
                    placeholder="e.g. Commercial Bank of Ethiopia, FNB, M-Pesa, Wise"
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
                      placeholder="Account number or mobile wallet"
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
                      placeholder="Name as it appears on account"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Compliance notice */}
              <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">
                  <strong>Verification Notice:</strong> Entering an identification number does not automatically approve your store. An EABAY administrator will review your application and may request additional documents if needed.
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
                  Your store application for <strong className="text-slate-900">{formData.storeName}</strong> has been submitted for administrator review.
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Application Status:</span>
                  <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 font-black rounded-full text-[11px]">
                    Pending review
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
                  className="px-6 py-3 bg-[#0F172A] text-white rounded-2xl font-black text-xs hover:bg-slate-800 transition-colors shadow-md cursor-pointer"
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
                onClick={() => {
                  setUploadError(null);
                  setUploadSuccess(null);
                  setStep((step - 1) as any);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            ) : (
              <div />
            )}

            <button
              type="submit"
              form={`step-${step}-form`}
              disabled={isSubmitting || Boolean(uploadingField)}
              className="px-6 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-black hover:bg-emerald-600 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer"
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
