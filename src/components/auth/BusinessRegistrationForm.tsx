import React, { useState } from 'react';
import {
  Store,
  Building2,
  CreditCard,
  Utensils,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Eye,
  EyeOff,
  ExternalLink,
  RefreshCw,
  Upload,
  FileText,
  Trash2,
  Loader2,
  MapPin,
  Phone,
  Camera,
  Share2,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  doc,
  getDoc,
  setDoc,
  writeBatch,
  stripUndefinedFields,
} from '../../lib/firebase';
import {
  Restaurant,
  Shop,
  MenuItem,
  BusinessPaymentMethod,
  LocationData,
} from '../../types';
import { formatFirebaseAuthError, upsertFirebaseUserProfile } from '../../lib/authHelpers';
import { submitBusinessVerificationToServer } from '../../lib/adminVerificationService';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import { BusinessBrandingUploader } from '../common/BusinessBrandingUploader';
import {
  INTERNATIONAL_COUNTRIES,
  OWNER_ID_TYPE_OPTIONS,
  OwnerIdOptionValue,
  validateInternationalIdNumber,
} from '../../lib/businessIdOptions';
import {
  buildSafeWhatsAppUrl,
  normalizeSafeExternalUrl,
  sanitizeSocialLinks,
} from '../../lib/businessUrls';
import { mergeRolesArray } from '../../lib/accountRoles';
import {
  buildPublicPaymentSummary,
  createEmptyMerchantPaymentConfig,
  saveMerchantPaymentConfig,
} from '../../lib/merchantPaymentService';

export interface BusinessRegistrationFormProps {
  onSuccess?: (businessId: string) => void;
  onCancel?: () => void;
  initialRole?: 'restaurant' | 'seller';
  isEmbedded?: boolean;
}

export type RegistrationStage =
  | 'idle'
  | 'validating'
  | 'authenticating'
  | 'uploading_media'
  | 'saving_firestore'
  | 'publishing_items'
  | 'complete';

type OptionalDocKey =
  | 'trade_license'
  | 'business_reg'
  | 'tax_cert'
  | 'owner_id'
  | 'supporting_doc';

interface DocSlotState {
  file: File | null;
  name: string;
  url: string;
  fileId: string;
}

const EMPTY_SLOT: DocSlotState = { file: null, name: '', url: '', fileId: '' };

const STEP_META = [
  { step: 1, label: 'Business Info', icon: Store },
  { step: 2, label: 'Branding', icon: Camera },
  { step: 3, label: 'Contact', icon: Phone },
  { step: 4, label: 'Location', icon: MapPin },
  { step: 5, label: 'Owner ID', icon: ShieldCheck },
  { step: 6, label: 'Documents', icon: FileText },
] as const;

export const BusinessRegistrationForm: React.FC<BusinessRegistrationFormProps> = ({
  onSuccess,
  onCancel,
  initialRole = 'restaurant',
  isEmbedded = false,
}) => {
  const {
    user,
    setUser,
    addRestaurant,
    addShop,
    addMenuItem,
    setActiveTab,
    currentLocation,
  } = useAppStore();

  const [activeStep, setActiveStep] = useState<number>(1);
  const totalSteps = 6;

  // Progress & errors
  const [stage, setStage] = useState<RegistrationStage>('idle');
  const [errorBanner, setErrorBanner] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // STEP 1 — Business Information
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState(user?.displayName || '');
  const [role, setRole] = useState<'restaurant' | 'seller'>(initialRole);
  const [businessCategory, setBusinessCategory] = useState(
    initialRole === 'restaurant' ? 'Traditional & Grill' : 'General Retail'
  );
  const [description, setDescription] = useState('');
  const [businessRegistrationNumber, setBusinessRegistrationNumber] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');

  // STEP 2 — Branding (real Cloudflare R2 uploads with instant preview)
  const [logoUrl, setLogoUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [stagedLogoFile, setStagedLogoFile] = useState<File | null>(null);
  const [stagedCoverFile, setStagedCoverFile] = useState<File | null>(null);
  const [stagedGalleryFiles, setStagedGalleryFiles] = useState<File[]>([]);

  // STEP 3 — Contact Information
  const [phone, setPhone] = useState(user?.phone || '');
  const [orderWhatsapp, setOrderWhatsapp] = useState(user?.whatsapp || '');
  const [slipWhatsapp, setSlipWhatsapp] = useState('');
  const [whatsappWelcomeNote, setWhatsappWelcomeNote] = useState(
    'Welcome! Send your order list or payment slip here for quick confirmation.'
  );
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [twitter, setTwitter] = useState('');
  const [youtube, setYoutube] = useState('');
  const [openingHours, setOpeningHours] = useState('08:00 - 22:00');

  // STEP 4 — Business Location & Fulfillment
  const [countryCode, setCountryCode] = useState<string>(currentLocation?.countryCode || 'ZA');
  const [region, setRegion] = useState<string>('');
  const [city, setCity] = useState<string>(currentLocation?.city || '');
  const [streetAddress, setStreetAddress] = useState('');
  const [locationDetails, setLocationDetails] = useState('');
  const [deliveryRadius, setDeliveryRadius] = useState<number>(12);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState<number>(20);
  const [minOrder, setMinOrder] = useState<number>(50);
  const [deliveryFee, setDeliveryFee] = useState<number>(25);
  const [hasDelivery, setHasDelivery] = useState<boolean>(true);
  const [hasTakeaway, setHasTakeaway] = useState<boolean>(true);
  const [hasEatIn, setHasEatIn] = useState<boolean>(false);

  // STEP 5 — Owner Identification (strictly private)
  const [idCountryOfIssue, setIdCountryOfIssue] = useState<string>(
    currentLocation?.country || 'South Africa'
  );
  const [idType, setIdType] = useState<OwnerIdOptionValue>('NATIONAL_ID');
  const [idNumber, setIdNumber] = useState('');

  // STEP 6 — Optional Business Documents, Tax, Payout & Certification
  const [taxNumber, setTaxNumber] = useState('');
  const [supportingNotes, setSupportingNotes] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [certifiedTruth, setCertifiedTruth] = useState<boolean>(false);

  const [docSlots, setDocSlots] = useState<Record<OptionalDocKey, DocSlotState>>({
    trade_license: EMPTY_SLOT,
    business_reg: EMPTY_SLOT,
    tax_cert: EMPTY_SLOT,
    owner_id: EMPTY_SLOT,
    supporting_doc: EMPTY_SLOT,
  });
  const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const resolveCountryName = (code: string) =>
    INTERNATIONAL_COUNTRIES.find((c) => c.code === code)?.name || currentLocation?.country || code;

  const isSignedIn = Boolean(auth.currentUser);

  const handleOptionalDocPick = async (key: OptionalDocKey, file: File, label: string) => {
    setUploadError(null);
    setUploadSuccess(null);
    if (!auth.currentUser) {
      setDocSlots((prev) => ({
        ...prev,
        [key]: { file, name: file.name, url: '', fileId: '' },
      }));
      setUploadSuccess(`${label} attached — it will upload privately when you submit.`);
      return;
    }
    setUploadingDocKey(key);
    setUploadProgress(10);
    const existing = docSlots[key];
    const res = await cloudStorageService.replaceFile(
      existing.fileId || existing.url || undefined,
      file,
      file.name,
      'verification-documents',
      { entityType: `business_reg_${key}`, onProgress: setUploadProgress }
    );
    setUploadingDocKey(null);
    setUploadProgress(0);
    if (!res.success || !res.url) {
      setUploadError(res.error || `Could not upload ${label}. Please try again.`);
      return;
    }
    setDocSlots((prev) => ({
      ...prev,
      [key]: { file: null, name: file.name, url: res.url!, fileId: res.fileId || '' },
    }));
    setUploadSuccess(`${label} uploaded privately.`);
  };

  const handleRemoveDocSlot = async (key: OptionalDocKey) => {
    const slot = docSlots[key];
    if ((slot.fileId || slot.url) && auth.currentUser) {
      await cloudStorageService.deleteFile(slot.fileId || slot.url).catch(() => {});
    }
    setDocSlots((prev) => ({ ...prev, [key]: EMPTY_SLOT }));
    setUploadSuccess(null);
  };

  // Optional 1-tap sample presets (leaves sensitive ID/tax fields blank for real input)
  const applyPreset = (preset: 'ET' | 'ZA') => {
    setErrorBanner('');
    setFieldErrors({});
    if (preset === 'ET') {
      setRole('restaurant');
      setBusinessName('Habesha Heritage Kitchen & Lounge');
      setOwnerName('Tewodros Kassahun');
      setBusinessCategory('Ethiopian Traditional & Buna');
      setDescription('Authentic Ethiopian home-style platters, sizzling tibs, and freshly roasted buna coffee ceremony.');
      if (!auth.currentUser) {
        setEmail(`habesha.${Date.now().toString().slice(-4)}@example.com`);
        setPassword('PartnerPass2026!');
      }
      setPhone('+251 91 145 6789');
      setOrderWhatsapp('+251 91 145 6789');
      setSlipWhatsapp('+251 91 145 6789');
      setWebsite('');
      setOpeningHours('07:30 - 23:00');
      setCountryCode('ET');
      setRegion('Addis Ababa');
      setCity('Addis Ababa');
      setStreetAddress('Bole Sub-City, Road 4, House 120');
      setLocationDetails('Near Edna Mall roundabout');
      setDeliveryRadius(15);
      setPrepTimeMinutes(25);
      setMinOrder(200);
      setDeliveryFee(60);
      setHasDelivery(true);
      setHasTakeaway(true);
      setHasEatIn(true);
      setIdCountryOfIssue('Ethiopia');
      setIdNumber('');
      setTaxNumber('');
      setBankName('Commercial Bank of Ethiopia (CBE)');
    } else {
      setRole('seller');
      setBusinessName('Mzansi Heritage Market');
      setOwnerName('Sipho Ndlovu');
      setBusinessCategory('Specialty Foods & Home Goods');
      setDescription('Curated South African spices, artisan coffee, pantry staples, and handcrafted homeware.');
      if (!auth.currentUser) {
        setEmail(`mzansi.${Date.now().toString().slice(-4)}@example.com`);
        setPassword('PartnerPass2026!');
      }
      setPhone('+27 82 555 0192');
      setOrderWhatsapp('+27 82 555 0192');
      setSlipWhatsapp('+27 82 555 0192');
      setWebsite('');
      setOpeningHours('09:00 - 19:00');
      setCountryCode('ZA');
      setRegion('Gauteng');
      setCity('Johannesburg');
      setStreetAddress('45 7th Street, Melville');
      setLocationDetails('Opposite the corner bakery');
      setDeliveryRadius(12);
      setPrepTimeMinutes(20);
      setMinOrder(100);
      setDeliveryFee(35);
      setHasDelivery(true);
      setHasTakeaway(true);
      setHasEatIn(false);
      setIdCountryOfIssue('South Africa');
      setIdNumber('');
      setTaxNumber('');
      setBankName('First National Bank (FNB)');
    }
  };

  const validateForm = (): { ok: boolean; normalizedWebsite: string; cleanSocials: Record<string, string> } => {
    const errors: Record<string, string> = {};

    // Step 1: Business Info
    if (!businessName.trim() || businessName.trim().length < 2) {
      errors.businessName = 'Business name is required (at least 2 characters).';
    }
    if (!ownerName.trim() || ownerName.trim().length < 2) {
      errors.ownerName = 'Owner / representative full name is required.';
    }
    if (!businessCategory.trim()) {
      errors.businessCategory = 'Please select or enter your business category.';
    }
    if (!description.trim() || description.trim().length < 10) {
      errors.description = 'Please write a short description of your business (at least 10 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const effectiveEmail = (auth.currentUser?.email || email).trim();
    if (!effectiveEmail || !emailRegex.test(effectiveEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!auth.currentUser && (!password || password.length < 6)) {
      errors.password = 'Password must be at least 6 characters.';
    }

    // Step 3: Contact Info
    if (!phone.trim() || phone.trim().length < 7) {
      errors.phone = 'Valid business phone number is required.';
    }
    const normalizedWebsite = normalizeSafeExternalUrl(website);
    if (normalizedWebsite === null) {
      errors.website = 'Enter a valid website URL (e.g. https://yourbusiness.com).';
    }
    const { links: cleanSocials, errors: socialErrors } = sanitizeSocialLinks({
      instagram,
      facebook,
      tiktok,
      twitter,
      youtube,
    });
    if (Object.keys(socialErrors).length > 0) {
      errors.socialLinks = Object.values(socialErrors)[0];
    }

    // Step 4: Location
    if (!city.trim()) {
      errors.city = 'City is required.';
    }
    if (!streetAddress.trim()) {
      errors.streetAddress = 'Street address is required.';
    }
    if (!hasDelivery && !hasTakeaway && !hasEatIn) {
      errors.serviceOptions = 'Select at least one fulfillment option.';
    }

    // Step 5: Owner ID (International, private)
    const idErr = validateInternationalIdNumber(idNumber);
    if (idErr) {
      errors.idNumber = idErr;
    }

    // Step 6: Certification
    if (!certifiedTruth) {
      errors.certifiedTruth = 'Please confirm that your submitted details are accurate.';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      if (
        errors.businessName ||
        errors.ownerName ||
        errors.businessCategory ||
        errors.description ||
        errors.email ||
        errors.password
      ) {
        setActiveStep(1);
        setErrorBanner('Please complete the required fields in Step 1 (Business Information).');
      } else if (errors.phone || errors.website || errors.socialLinks) {
        setActiveStep(3);
        setErrorBanner('Please fix the highlighted fields in Step 3 (Contact Information).');
      } else if (errors.city || errors.streetAddress || errors.serviceOptions) {
        setActiveStep(4);
        setErrorBanner('Please complete the required fields in Step 4 (Business Location).');
      } else if (errors.idNumber) {
        setActiveStep(5);
        setErrorBanner('Please enter your owner identification details in Step 5.');
      } else {
        setActiveStep(6);
        setErrorBanner('Please confirm accuracy in Step 6 before submitting.');
      }
      return { ok: false, normalizedWebsite: '', cleanSocials: {} };
    }

    setErrorBanner('');
    return { ok: true, normalizedWebsite: normalizedWebsite || '', cleanSocials };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateForm();
    if (!validation.ok) return;

    setStage('validating');
    setErrorBanner('');

    try {
      // 1. Ensure real Firebase Auth session
      setStage('authenticating');
      let firebaseUser = auth.currentUser;
      let isNewAccount = false;
      const cleanEmail = (firebaseUser?.email || email).trim();

      if (!firebaseUser) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
          firebaseUser = cred.user;
          isNewAccount = true;
          await updateProfile(firebaseUser, { displayName: businessName.trim() }).catch(() => {});
        } catch (authError: any) {
          if (authError?.code === 'auth/email-already-in-use') {
            const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
            firebaseUser = cred.user;
          } else {
            throw authError;
          }
        }
      }

      if (!firebaseUser?.uid) {
        throw new Error('Authentication failed to return a valid user session.');
      }

      const uid = firebaseUser.uid;
      if (isNewAccount) {
        await sendEmailVerification(firebaseUser).catch(() => {});
      }

      const restaurantId = `rest-${uid}`;
      const shopId = `shop-${uid}`;
      const targetBusinessId = role === 'restaurant' ? restaurantId : shopId;
      const countryName = resolveCountryName(countryCode);
      const effectiveWhatsapp = (orderWhatsapp || phone).trim();
      const effectiveSlipWhatsapp = (slipWhatsapp || effectiveWhatsapp).trim();

      // 2. Upload any staged branding images & gallery photos to Cloudflare R2
      setStage('uploading_media');
      let resolvedLogoUrl = logoUrl;
      let resolvedCoverUrl = coverUrl;
      const resolvedGallery: string[] = [...galleryImages];

      if (stagedLogoFile) {
        const upLogo = await cloudStorageService.uploadFile(
          stagedLogoFile,
          stagedLogoFile.name,
          role === 'restaurant' ? 'restaurant-images' : 'business-banners',
          { entityId: targetBusinessId, entityType: 'business_reg_logo', onProgress: setUploadProgress }
        );
        if (!upLogo.success || !upLogo.url) {
          throw new Error(upLogo.error || 'Could not upload store logo. Please try again.');
        }
        resolvedLogoUrl = upLogo.url;
        setLogoUrl(upLogo.url);
        setStagedLogoFile(null);
      }

      if (stagedCoverFile) {
        const upCover = await cloudStorageService.uploadFile(
          stagedCoverFile,
          stagedCoverFile.name,
          'business-banners',
          { entityId: targetBusinessId, entityType: 'business_reg_cover', onProgress: setUploadProgress }
        );
        if (!upCover.success || !upCover.url) {
          throw new Error(upCover.error || 'Could not upload cover banner. Please try again.');
        }
        resolvedCoverUrl = upCover.url;
        setCoverUrl(upCover.url);
        setStagedCoverFile(null);
      }

      if (stagedGalleryFiles.length > 0) {
        for (const f of stagedGalleryFiles) {
          const upPhoto = await cloudStorageService.uploadFile(
            f,
            f.name,
            role === 'restaurant' ? 'restaurant-images' : 'business-banners',
            { entityId: targetBusinessId, entityType: 'business_reg_gallery', onProgress: setUploadProgress }
          );
          if (!upPhoto.success || !upPhoto.url) {
            throw new Error(upPhoto.error || `Could not upload "${f.name}". Please try again.`);
          }
          resolvedGallery.push(upPhoto.url);
        }
        setGalleryImages(resolvedGallery);
        setStagedGalleryFiles([]);
      }

      // 3. Upload any staged optional compliance documents privately
      const DOC_LABELS: Record<OptionalDocKey, string> = {
        trade_license: 'Commercial Trade License',
        business_reg: 'Business Registration Certificate',
        tax_cert: 'Tax Identification Certificate',
        owner_id: 'Owner Identification Document',
        supporting_doc: 'Supporting Business Document',
      };
      const uploadedPrivateDocs: Array<{
        id: string;
        type: string;
        name: string;
        url: string;
        fileId?: string;
        status: 'PENDING';
        uploadedAt: number;
      }> = [];

      for (const key of Object.keys(docSlots) as OptionalDocKey[]) {
        const slot = docSlots[key];
        if (slot.url) {
          uploadedPrivateDocs.push({
            id: slot.fileId || `doc-${key}-${Date.now()}`,
            type: DOC_LABELS[key],
            name: slot.name,
            url: slot.url,
            fileId: slot.fileId || undefined,
            status: 'PENDING',
            uploadedAt: Date.now(),
          });
        } else if (slot.file) {
          const upDoc = await cloudStorageService.uploadFile(
            slot.file,
            slot.file.name,
            'verification-documents',
            { entityId: targetBusinessId, entityType: `business_reg_${key}`, onProgress: setUploadProgress }
          );
          if (!upDoc.success || !upDoc.url) {
            throw new Error(
              upDoc.error || `Could not upload ${DOC_LABELS[key]}. You can remove it and submit without it.`
            );
          }
          uploadedPrivateDocs.push({
            id: upDoc.fileId || `doc-${key}-${Date.now()}`,
            type: DOC_LABELS[key],
            name: slot.file.name,
            url: upDoc.url,
            fileId: upDoc.fileId,
            status: 'PENDING',
            uploadedAt: Date.now(),
          });
        }
      }

      // 4. Build PUBLIC catalog docs (NO sensitive ID numbers, tax numbers, or private doc URLs)
      setStage('saving_firestore');
      const fullAddress = locationDetails.trim()
        ? `${streetAddress.trim()} (${locationDetails.trim()})`
        : streetAddress.trim();

      const locationData: LocationData = {
        country: countryName,
        countryCode,
        region: region.trim() || city.trim(),
        city: city.trim(),
        address: fullAddress,
        addressLine1: streetAddress.trim(),
        coordinates:
          countryCode === 'ET'
            ? { lat: 9.0249, lng: 38.7469 }
            : { lat: -26.2041, lng: 28.0473 },
      };

      const hasInitialBank = Boolean(bankName.trim() && accountNumber.trim());
      const resolvedCurrency = countryCode === 'ET' ? 'ETB' : countryCode === 'ZA' ? 'ZAR' : 'USD';
      const initialPaymentConfig = {
        ...createEmptyMerchantPaymentConfig({
          merchantId: targetBusinessId,
          merchantType: role === 'restaurant' ? 'RESTAURANT' : 'SHOP',
          ownerId: uid,
          merchantName: businessName.trim(),
          currency: resolvedCurrency,
          whatsapp: effectiveSlipWhatsapp,
        }),
        bankTransfer: {
          enabled: hasInitialBank,
          bankName: bankName.trim(),
          accountHolder: accountHolder.trim() || ownerName.trim(),
          accountNumber: accountNumber.trim(),
          branchCode: branchCode.trim(),
          instructions: hasInitialBank
            ? `Direct transfer to store • Send slip to WhatsApp: ${effectiveSlipWhatsapp}`
            : '',
        },
        cash: {
          enabled: true,
          allowCollection: true,
          allowDelivery: true,
          instructions: 'Collected on delivery or at in-store counter',
        },
      };

      // Non-sensitive summary safe for public catalog doc (bank account numbers go ONLY in merchantPaymentMethods)
      const paymentSettings = buildPublicPaymentSummary(initialPaymentConfig);

      const newRestaurant: Restaurant = {
        id: restaurantId,
        slug: businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        ownerId: uid,
        ownerName: ownerName.trim(),
        name: businessName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        whatsapp: effectiveWhatsapp,
        orderWhatsapp: effectiveWhatsapp,
        customerSupportWhatsapp: effectiveSlipWhatsapp,
        website: validation.normalizedWebsite || '',
        socialLinks: validation.cleanSocials,
        description: description.trim(),
        cuisine: [businessCategory.trim(), countryName],
        logoUrl: resolvedLogoUrl || '',
        coverUrl: resolvedCoverUrl || '',
        galleryImages: resolvedGallery,
        rating: 5.0,
        reviewCount: 0,
        deliveryFee: Number(deliveryFee) || 0,
        minOrder: Number(minOrder) || 0,
        deliveryRadius: Number(deliveryRadius) || 12,
        deliveryTimeMin: Number(prepTimeMinutes) || 20,
        deliveryTimeMax: (Number(prepTimeMinutes) || 20) + 20,
        isOpen: false,
        isPublished: false,
        openingHours: openingHours.trim(),
        location: locationData,
        country: countryName,
        countryCode,
        region: region.trim() || city.trim(),
        city: city.trim(),
        status: 'APPLICATION_RECEIVED',
        hasDelivery,
        hasTakeaway,
        hasEatIn,
        takeawayEstimatedPrepTime: Number(prepTimeMinutes) || 20,
        paymentSettings,
        createdAt: Date.now(),
      };

      const newShop: Shop = {
        id: shopId,
        ownerId: uid,
        ownerName: ownerName.trim(),
        name: businessName.trim(),
        logoUrl: resolvedLogoUrl || '',
        coverUrl: resolvedCoverUrl || '',
        galleryImages: resolvedGallery,
        email: cleanEmail,
        phone: phone.trim(),
        whatsapp: effectiveWhatsapp,
        website: validation.normalizedWebsite || '',
        socialLinks: validation.cleanSocials,
        country: countryName,
        countryCode,
        region: region.trim() || city.trim(),
        city: city.trim(),
        address: fullAddress,
        description: description.trim(),
        category: businessCategory.trim(),
        status: 'APPLICATION_RECEIVED',
        rating: 5.0,
        reviewCount: 0,
        isOpen: false,
        isPublished: false,
        openingHours: openingHours.trim(),
        hasDelivery,
        hasPickup: hasTakeaway,
        minOrder: Number(minOrder) || 0,
        deliveryFee: Number(deliveryFee) || 0,
        deliveryRadius: Number(deliveryRadius) || 12,
        pickupEstimatedPrepTime: Number(prepTimeMinutes) || 20,
        paymentSettings,
        createdAt: Date.now(),
      };

      const updatedRoles = mergeRolesArray(useAppStore.getState().user?.roles, role);
      const roleSpecificIdPatch =
        role === 'restaurant' ? { restaurantId } : { shopId };

      const persistedUserProfile = await upsertFirebaseUserProfile(firebaseUser, {
        email: cleanEmail,
        displayName: businessName.trim(),
        name: ownerName.trim(),
        phone: phone.trim(),
        role,
        status: 'APPLICATION_RECEIVED',
        businessType: businessCategory.trim(),
        businessName: businessName.trim(),
        preferredLanguage: countryCode === 'ET' ? 'am' : 'en',
        profileCompleted: true,
        ...(resolvedLogoUrl ? { photoURL: resolvedLogoUrl } : {}),
        businessId: targetBusinessId,
        isOpen: false,
      });

      await setDoc(
        doc(db, 'users', uid),
        {
          role,
          activeRole: role,
          roles: updatedRoles,
          accountType: 'business',
          ...roleSpecificIdPatch,
        },
        { merge: true }
      );

      const restRef = role === 'restaurant' ? doc(db, 'restaurants', restaurantId) : null;
      const shopRef = role === 'seller' ? doc(db, 'shops', shopId) : null;
      const [restSnap, shopSnap] = await Promise.all([
        restRef ? getDoc(restRef) : Promise.resolve(null),
        shopRef ? getDoc(shopRef) : Promise.resolve(null),
      ]);

      const batch = writeBatch(db);
      if (restRef && restSnap) {
        if (restSnap.exists()) {
          const { createdAt: _omitCreated, ...restPatch } = newRestaurant as any;
          batch.set(restRef, stripUndefinedFields(restPatch), { merge: true });
        } else {
          batch.set(restRef, stripUndefinedFields(newRestaurant));
        }
      }
      if (shopRef && shopSnap) {
        if (shopSnap.exists()) {
          const { createdAt: _omitCreated, ...shopPatch } = newShop as any;
          batch.set(shopRef, stripUndefinedFields(shopPatch), { merge: true });
        } else {
          batch.set(shopRef, stripUndefinedFields(newShop));
        }
      }
      await batch.commit();

      // Persist independent payment config to merchantPaymentMethods/{targetBusinessId}
      // so Admin Payment Management and Checkout immediately see the seller's real details
      await saveMerchantPaymentConfig(initialPaymentConfig).catch((payErr) => {
        console.warn('Could not save initial merchant payment config:', payErr);
      });

      // 5. Store PRIVATE identification, optional tax/reg numbers & docs strictly in users/{uid}/private/business
      await setDoc(
        doc(db, 'users', uid, 'private', 'business'),
        stripUndefinedFields({
          id: targetBusinessId,
          businessId: targetBusinessId,
          businessType: role === 'restaurant' ? 'RESTAURANT' : 'SELLER',
          businessName: businessName.trim(),
          category: businessCategory.trim(),
          description: description.trim(),
          location: city.trim(),
          country: countryName,
          countryCode,
          phone: phone.trim(),
          whatsapp: effectiveWhatsapp,
          email: cleanEmail,
          website: validation.normalizedWebsite || '',
          socialLinks: validation.cleanSocials,
          openingHours: openingHours.trim(),
          logoUrl: resolvedLogoUrl || '',
          coverUrl: resolvedCoverUrl || '',
          galleryImages: resolvedGallery,
          businessRegistrationNumber: businessRegistrationNumber.trim() || null,
          ownerFullName: ownerName.trim(),
          idCountryOfIssue,
          idType,
          idNumber: idNumber.trim(),
          taxNumber: taxNumber.trim() || null,
          supportingNotes: supportingNotes.trim() || null,
          verificationDocuments: uploadedPrivateDocs,
          verificationStatus: 'pending',
          publishingEnabled: false,
          submittedAt: Date.now(),
          updatedAt: Date.now(),
        }),
        { merge: true }
      );

      // 6. Submit to persistent backend admin verification queue
      setStage('publishing_items');
      const serverSync = await submitBusinessVerificationToServer({
        businessId: targetBusinessId,
        businessType: role === 'restaurant' ? 'RESTAURANT' : 'SELLER',
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        country: countryName,
        countryCode,
        region: region.trim() || city.trim(),
        city: city.trim(),
        address: fullAddress,
        businessRegistrationNumber: businessRegistrationNumber.trim() || undefined,
        idCountryOfIssue,
        idType,
        idNumber: idNumber.trim(),
        taxNumber: taxNumber.trim() || undefined,
        supportingNotes: supportingNotes.trim() || undefined,
        logoUrl: resolvedLogoUrl || undefined,
        coverUrl: resolvedCoverUrl || undefined,
        documents: uploadedPrivateDocs.map((d) => ({
          id: d.id,
          type: d.type,
          name: d.name,
          url: d.url,
          fileId: d.fileId,
          uploadedAt: d.uploadedAt,
        })),
      });

      setUser({
        ...persistedUserProfile,
        role,
        activeRole: role,
        roles: updatedRoles,
        ...roleSpecificIdPatch,
      });
      if (role === 'restaurant') {
        addRestaurant(newRestaurant, { skipRemoteWrite: true });
      } else {
        addShop(newShop, { skipRemoteWrite: true });
      }

      if (!serverSync.ok) {
        setErrorBanner(
          `Your business profile and private documents were saved to Firestore, but syncing to the admin verification queue failed: ${serverSync.error || 'Server rejected submission.'}`
        );
        setStage('idle');
        return;
      }

      setStage('complete');
      setTimeout(() => {
        if (onSuccess) {
          onSuccess(targetBusinessId);
        } else {
          setActiveTab(role === 'restaurant' ? 'restaurant_dashboard' : 'seller_dashboard');
        }
      }, 450);
    } catch (err: any) {
      console.error('Business Registration Error:', err);
      setErrorBanner(formatFirebaseAuthError(err));
      setStage('idle');
    }
  };

  const previewOrderWa = buildSafeWhatsAppUrl(orderWhatsapp, whatsappWelcomeNote);
  const previewSlipWa = buildSafeWhatsAppUrl(
    slipWhatsapp || orderWhatsapp,
    'Hello, I am sending my payment slip for confirmation.'
  );
  const selectedIdPlaceholder =
    OWNER_ID_TYPE_OPTIONS.find((o) => o.value === idType)?.placeholder ||
    'Enter your government-issued ID number';

  return (
    <div className={`w-full bg-white flex flex-col ${isEmbedded ? '' : 'h-full max-h-[88vh]'}`}>
      {/* Quick Fill Bar */}
      <div className="bg-amber-50/90 px-4 sm:px-6 py-2.5 border-b border-amber-200/70 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span className="text-xs font-black text-amber-950">Sample Templates:</span>
          <span className="text-[11px] text-amber-800 hidden md:inline">
            Pre-fills business fields (ID left blank for your real details)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => applyPreset('ET')}
            disabled={stage !== 'idle'}
            className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-black border border-amber-300 transition-all cursor-pointer disabled:opacity-50"
          >
            Ethiopian Restaurant
          </button>
          <button
            type="button"
            onClick={() => applyPreset('ZA')}
            disabled={stage !== 'idle'}
            className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-black border border-amber-300 transition-all cursor-pointer disabled:opacity-50"
          >
            South African Shop
          </button>
        </div>
      </div>

      {/* 6-Step Progress Bar */}
      <div className="bg-slate-50 px-4 sm:px-6 py-3 border-b border-slate-200/80 flex items-center justify-between gap-1 sm:gap-2 overflow-x-auto shrink-0">
        {STEP_META.map((s) => (
          <button
            key={s.step}
            type="button"
            disabled={stage !== 'idle'}
            onClick={() => setActiveStep(s.step)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer disabled:opacity-50 ${
              activeStep === s.step
                ? 'bg-slate-900 text-white shadow-xs'
                : activeStep > s.step
                ? 'bg-emerald-100 text-emerald-800'
                : 'text-slate-500 hover:bg-slate-200'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                activeStep === s.step
                  ? 'bg-emerald-400 text-slate-950'
                  : activeStep > s.step
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-300 text-slate-700'
              }`}
            >
              {activeStep > s.step ? '✓' : s.step}
            </span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white">
        {errorBanner && (
          <div className="mb-5 p-4 bg-rose-50 text-rose-800 rounded-2xl flex items-start gap-3 text-xs font-bold border border-rose-200">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
            <div className="flex-1">
              <strong className="block font-black text-sm mb-0.5 text-rose-950">
                Please Check Your Details
              </strong>
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="text-rose-500 hover:text-rose-800 font-bold text-xs cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {stage !== 'idle' && (
          <div className="p-8 my-4 bg-slate-900 text-white rounded-3xl shadow-xl border border-slate-800 text-center space-y-4">
            <div className="w-14 h-14 rounded-full border-4 border-emerald-500/30 border-t-emerald-400 animate-spin mx-auto" />
            <div>
              <h3 className="text-lg font-black text-white">
                {stage === 'validating' && 'Validating business information...'}
                {stage === 'authenticating' && 'Securing your account...'}
                {stage === 'uploading_media' && 'Uploading logo, banner & documents to Cloudflare R2...'}
                {stage === 'saving_firestore' && 'Saving your business storefront...'}
                {stage === 'publishing_items' && 'Submitting for verification review...'}
                {stage === 'complete' && 'Registration Complete!'}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Please keep this window open until finished.
              </p>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className={`space-y-6 ${stage !== 'idle' ? 'opacity-40 pointer-events-none' : ''}`}
        >
          {/* STEP 1 — BUSINESS INFORMATION */}
          {activeStep === 1 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Store className="w-5 h-5 text-emerald-600" />
                  Step 1 — Business Information
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tell us about your business and choose whether you are opening a restaurant or a shop.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-black text-slate-700 mb-1.5">
                    Business Type <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('restaurant')}
                      className={`p-3.5 rounded-2xl border text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        role === 'restaurant'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Utensils className="w-4 h-4 text-emerald-400" />
                      Restaurant / Food
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('seller')}
                      className={`p-3.5 rounded-2xl border text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        role === 'seller'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      Shop / Supermarket
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Business Name <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Addis Heritage Kitchen"
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.businessName ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.businessName && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.businessName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Owner / Representative Full Name <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Full legal name"
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.ownerName ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.ownerName && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.ownerName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    {role === 'restaurant' ? 'Cuisine / Category' : 'Store Category'}{' '}
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={businessCategory}
                    onChange={(e) => setBusinessCategory(e.target.value)}
                    placeholder={
                      role === 'restaurant'
                        ? 'e.g. Ethiopian, Grill, Cafe, Bakery'
                        : 'e.g. Groceries, Fashion, Electronics'
                    }
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.businessCategory ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Business Registration Number{' '}
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
                  </label>
                  <input
                    type="text"
                    value={businessRegistrationNumber}
                    onChange={(e) => setBusinessRegistrationNumber(e.target.value)}
                    placeholder="Leave blank if not yet registered"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none focus:bg-white focus:border-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Business Description{' '}
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your specialties, dishes, products, and what makes your business stand out..."
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-medium text-slate-900 text-xs outline-none resize-none ${
                      fieldErrors.description ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.description && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.description}</p>
                  )}
                </div>

                {!isSignedIn && (
                  <>
                    <div>
                      <label className="block text-xs font-black text-slate-700 mb-1">
                        Account Login Email{' '}
                        <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="owner@yourbusiness.com"
                        className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                          fieldErrors.email ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-black text-slate-700 mb-1">
                        Account Password (min. 6 chars){' '}
                        <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create secure password"
                          className={`w-full px-4 py-3 pr-10 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                            fieldErrors.password ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {fieldErrors.password && (
                        <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.password}</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* STEP 2 — BRANDING */}
          {activeStep === 2 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-600" />
                  Step 2 — Branding Assets
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload your real business logo, cover banner, and photographs. Files store securely on Cloudflare R2 (you can also update them anytime later).
                </p>
              </div>

              <BusinessBrandingUploader
                entityTypePrefix={role === 'restaurant' ? 'restaurant' : 'shop'}
                logoBucket={role === 'restaurant' ? 'restaurant-images' : 'business-banners'}
                coverBucket="business-banners"
                galleryBucket={role === 'restaurant' ? 'restaurant-images' : 'business-banners'}
                logoUrl={logoUrl}
                coverUrl={coverUrl}
                galleryImages={galleryImages}
                onLogoChange={(url) => setLogoUrl(url)}
                onCoverChange={(url) => setCoverUrl(url)}
                onGalleryChange={(urls) => setGalleryImages(urls)}
                stagedLogoFile={stagedLogoFile}
                stagedCoverFile={stagedCoverFile}
                stagedGalleryFiles={stagedGalleryFiles}
                onStageLogoFile={setStagedLogoFile}
                onStageCoverFile={setStagedCoverFile}
                onStageGalleryFiles={setStagedGalleryFiles}
                showGallery={true}
                allowUrlPaste={true}
              />
            </div>
          )}

          {/* STEP 3 — CONTACT INFORMATION */}
          {activeStep === 3 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-emerald-600" />
                  Step 3 — Contact Information
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Help customers reach you by phone, WhatsApp, website, or social media.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Business Phone{' '}
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+251 91 000 0000 or +27 82 000 0000"
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.phone ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.phone && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    WhatsApp Order / Contact Line{' '}
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
                  </label>
                  <input
                    type="tel"
                    value={orderWhatsapp}
                    onChange={(e) => setOrderWhatsapp(e.target.value)}
                    placeholder="Defaults to business phone if blank"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none font-mono"
                  />
                  {previewOrderWa && (
                    <a
                      href={previewOrderWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-emerald-700 font-bold inline-flex items-center gap-1 mt-1 hover:underline"
                    >
                      Test WhatsApp Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Business Email{' '}
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={isSignedIn ? auth.currentUser?.email || email : email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hello@yourbusiness.com"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Website URL{' '}
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
                  </label>
                  <input
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://www.yourbusiness.com"
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.website ? 'border-rose-500' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.website && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.website}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Opening Hours</label>
                  <input
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    placeholder="e.g. 08:00 - 22:00 (Mon-Sun)"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    WhatsApp Payment Slip Line{' '}
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
                  </label>
                  <input
                    type="tel"
                    value={slipWhatsapp}
                    onChange={(e) => setSlipWhatsapp(e.target.value)}
                    placeholder="Defaults to WhatsApp number"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none font-mono"
                  />
                  {previewSlipWa && slipWhatsapp && (
                    <a
                      href={previewSlipWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-emerald-700 font-bold inline-flex items-center gap-1 mt-1 hover:underline"
                    >
                      Preview Slip Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-black text-slate-900">Social Media Links</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded">OPTIONAL</span>
                </div>
                {fieldErrors.socialLinks && (
                  <p className="text-[11px] text-rose-600 font-bold">{fieldErrors.socialLinks}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="Instagram (@handle or URL)"
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                  <input
                    type="text"
                    value={facebook}
                    onChange={(e) => setFacebook(e.target.value)}
                    placeholder="Facebook page or URL"
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                  <input
                    type="text"
                    value={tiktok}
                    onChange={(e) => setTiktok(e.target.value)}
                    placeholder="TikTok (@handle or URL)"
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                  <input
                    type="text"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    placeholder="X / Twitter (@handle or URL)"
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                  <input
                    type="text"
                    value={youtube}
                    onChange={(e) => setYoutube(e.target.value)}
                    placeholder="YouTube channel URL"
                    className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 — BUSINESS LOCATION */}
          {activeStep === 4 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  Step 4 — Business Location
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Where is your business located and how do you serve customers?
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Country <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <select
                    value={countryCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      setCountryCode(code);
                      const match = INTERNATIONAL_COUNTRIES.find((c) => c.code === code);
                      if (match) setIdCountryOfIssue(match.name);
                    }}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  >
                    {INTERNATIONAL_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Region / State / Province</label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. Addis Ababa, Gauteng, London"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    City / Town <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City name"
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.city ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {fieldErrors.city && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Street / Address <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="Building, street name, suite"
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.streetAddress ? 'border-rose-500' : 'border-slate-200'
                    }`}
                  />
                  {fieldErrors.streetAddress && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.streetAddress}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Location Details / Landmark{' '}
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
                  </label>
                  <input
                    type="text"
                    value={locationDetails}
                    onChange={(e) => setLocationDetails(e.target.value)}
                    placeholder="Floor, unit, nearby landmark, or delivery directions"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 text-sm outline-none"
                  />
                </div>
              </div>

              {/* Fulfillment options */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <label className="block text-xs font-black text-slate-700">
                  Fulfillment Options *
                </label>
                {fieldErrors.serviceOptions && (
                  <p className="text-[11px] text-rose-600 font-bold">{fieldErrors.serviceOptions}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className={`p-3 rounded-2xl border flex items-center gap-2.5 cursor-pointer ${hasDelivery ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200'}`}>
                    <input type="checkbox" checked={hasDelivery} onChange={(e) => setHasDelivery(e.target.checked)} className="w-4 h-4 text-emerald-600 rounded" />
                    <span className="text-xs font-bold text-slate-900">Delivery</span>
                  </label>
                  <label className={`p-3 rounded-2xl border flex items-center gap-2.5 cursor-pointer ${hasTakeaway ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200'}`}>
                    <input type="checkbox" checked={hasTakeaway} onChange={(e) => setHasTakeaway(e.target.checked)} className="w-4 h-4 text-emerald-600 rounded" />
                    <span className="text-xs font-bold text-slate-900">Pickup / Takeaway</span>
                  </label>
                  {role === 'restaurant' && (
                    <label className={`p-3 rounded-2xl border flex items-center gap-2.5 cursor-pointer ${hasEatIn ? 'bg-emerald-50 border-emerald-400' : 'bg-slate-50 border-slate-200'}`}>
                      <input type="checkbox" checked={hasEatIn} onChange={(e) => setHasEatIn(e.target.checked)} className="w-4 h-4 text-emerald-600 rounded" />
                      <span className="text-xs font-bold text-slate-900">Dine-in</span>
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Delivery Fee</label>
                    <input type="number" min={0} value={deliveryFee} onChange={(e) => setDeliveryFee(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Delivery Radius (km)</label>
                    <input type="number" min={1} value={deliveryRadius} onChange={(e) => setDeliveryRadius(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Min Order</label>
                    <input type="number" min={0} value={minOrder} onChange={(e) => setMinOrder(Number(e.target.value))} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5 — OWNER IDENTIFICATION (STRICTLY PRIVATE) */}
          {activeStep === 5 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  Step 5 — Owner Identification
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  International government IDs accepted. Identification numbers and document copies are strictly private and <strong>never</strong> shown on your public storefront.
                </p>
              </div>

              <div className="p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Identification Country{' '}
                      <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                    </label>
                    <select
                      value={idCountryOfIssue}
                      onChange={(e) => setIdCountryOfIssue(e.target.value)}
                      className="w-full px-3.5 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs outline-none"
                    >
                      {INTERNATIONAL_COUNTRIES.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Identification Type{' '}
                      <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                    </label>
                    <select
                      value={idType}
                      onChange={(e) => setIdType(e.target.value as OwnerIdOptionValue)}
                      className="w-full px-3.5 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs outline-none"
                    >
                      {OWNER_ID_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Identification Number{' '}
                    <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1">REQUIRED</span>
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={60}
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder={selectedIdPlaceholder}
                    className={`w-full px-4 py-3 bg-white border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.idNumber ? 'border-rose-500' : 'border-slate-200 focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.idNumber && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">{fieldErrors.idNumber}</p>
                  )}
                  <p className="text-[11px] text-slate-500 mt-1">
                    Stored exclusively in your private verification record for administrator review.
                  </p>
                </div>

                {/* Optional physical ID document upload */}
                <div className="pt-3 border-t border-slate-200">
                  <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-800 block">
                          Upload ID Document Copy{' '}
                          <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">
                            OPTIONAL
                          </span>
                        </span>
                        {docSlots.owner_id.url || docSlots.owner_id.file ? (
                          <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 truncate mt-0.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            {docSlots.owner_id.name} {docSlots.owner_id.url ? '(uploaded privately)' : '(ready to upload)'}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">PDF, JPG, PNG, WebP — you can skip and upload later.</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label className="cursor-pointer px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        {uploadingDocKey === 'owner_id' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>{docSlots.owner_id.url || docSlots.owner_id.file ? 'Replace' : 'Upload'}</span>
                        <input
                          type="file"
                          accept=".pdf,image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (file) void handleOptionalDocPick('owner_id', file, 'Owner ID Document');
                          }}
                        />
                      </label>
                      {(docSlots.owner_id.url || docSlots.owner_id.file) && (
                        <button
                          type="button"
                          onClick={() => void handleRemoveDocSlot('owner_id')}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer"
                          title="Remove file"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6 — OPTIONAL BUSINESS DOCUMENTS & SUBMIT */}
          {activeStep === 6 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  Step 6 — Optional Business Documents
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  All documents in this step are <strong>OPTIONAL</strong>. You can submit your registration now and add documents later inside your dashboard.
                </p>
              </div>

              <StorageUploadStatus
                uploading={Boolean(uploadingDocKey)}
                progress={uploadProgress}
                label="Uploading private document to Cloudflare R2..."
                error={uploadError}
                successMessage={uploadSuccess}
              />

              <div className="space-y-2.5">
                {(
                  [
                    {
                      key: 'trade_license',
                      label: 'Commercial Trade License',
                      hint: 'Local trade or operating license, if applicable',
                    },
                    {
                      key: 'business_reg',
                      label: 'Business Registration Certificate',
                      hint: 'Company incorporation or sole-proprietor certificate',
                    },
                    {
                      key: 'tax_cert',
                      label: 'Tax Certificate',
                      hint: 'TIN / VAT certificate from your local tax authority',
                    },
                    {
                      key: 'supporting_doc',
                      label: 'Supporting Documents',
                      hint: 'Lease agreement, utility bill, health permit, or bank letter',
                    },
                  ] as Array<{ key: OptionalDocKey; label: string; hint: string }>
                ).map(({ key, label, hint }) => {
                  const slot = docSlots[key];
                  const hasFile = Boolean(slot.url || slot.file);
                  return (
                    <div
                      key={key}
                      className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900">{label}</span>
                            <span className="px-1.5 py-0.5 bg-slate-200 text-slate-700 text-[9px] font-black uppercase rounded">
                              OPTIONAL
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 block mt-0.5">{hint}</span>
                          {hasFile && (
                            <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 truncate mt-1">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              {slot.name} {slot.url ? '(uploaded privately)' : '(ready to upload)'}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <label className="cursor-pointer px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1">
                          {uploadingDocKey === key ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{hasFile ? 'Replace' : 'Upload File'}</span>
                          <input
                            type="file"
                            accept=".pdf,image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (file) void handleOptionalDocPick(key, file, label);
                            }}
                          />
                        </label>
                        {hasFile && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveDocSlot(key)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer"
                            title="Remove file"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Optional Tax Number & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tax / TIN / VAT Number{' '}
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
                  </label>
                  <input
                    type="text"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    placeholder="Leave blank if not applicable"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Notes for Reviewer{' '}
                    <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded ml-1">OPTIONAL</span>
                  </label>
                  <input
                    type="text"
                    value={supportingNotes}
                    onChange={(e) => setSupportingNotes(e.target.value)}
                    placeholder="Any extra context about your business"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                  />
                </div>
              </div>

              {/* Optional Payout Details */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-black text-slate-900">Payout / Bank Details</span>
                  <span className="text-[9px] font-black uppercase text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded">OPTIONAL</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="Bank or Mobile Money Provider"
                    className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none"
                  />
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Account / Till Number"
                    className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono outline-none"
                  />
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    placeholder="Account Holder Name"
                    className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none"
                  />
                  <input
                    type="text"
                    value={branchCode}
                    onChange={(e) => setBranchCode(e.target.value)}
                    placeholder="Branch / SWIFT Code (optional)"
                    className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none"
                  />
                </div>
              </div>

              {/* Truth Certification */}
              <label className="flex items-start gap-2.5 p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={certifiedTruth}
                  onChange={(e) => setCertifiedTruth(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded mt-0.5 cursor-pointer"
                />
                <span className="text-xs font-bold text-slate-800 leading-relaxed">
                  I confirm that my business and identification details are accurate. I understand my application undergoes administrator review before public publishing is enabled, and my private identification details will never be shown publicly.
                </span>
              </label>
              {fieldErrors.certifiedTruth && (
                <p className="text-[11px] text-rose-600 font-bold">{fieldErrors.certifiedTruth}</p>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            {activeStep > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorBanner('');
                  setActiveStep(activeStep - 1);
                }}
                disabled={stage !== 'idle'}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>
            ) : onCancel ? (
              <button
                type="button"
                onClick={onCancel}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
            ) : (
              <div />
            )}

            {activeStep < totalSteps ? (
              <button
                type="button"
                onClick={() => {
                  setErrorBanner('');
                  setActiveStep(activeStep + 1);
                }}
                disabled={stage !== 'idle'}
                className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs flex items-center gap-2 cursor-pointer transition-colors shadow-xs disabled:opacity-50"
              >
                <span>Next Step ({activeStep + 1}/{totalSteps})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={stage !== 'idle' || Boolean(uploadingDocKey)}
                className="px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 cursor-pointer transition-all shadow-md disabled:opacity-50"
              >
                {stage !== 'idle' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Submit Business Registration</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
