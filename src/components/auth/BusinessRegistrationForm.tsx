import React, { useState } from 'react';
import { 
  Store, Building2, MessageSquare, CreditCard, Utensils, 
  ShoppingBag, ShieldCheck, CheckCircle2, AlertCircle, ArrowLeft, 
  ArrowRight, Check, Sparkles, Clock, MapPin, Eye, EyeOff, 
  ExternalLink, RefreshCw, Smartphone, DollarSign, Package
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth, db } from '../../lib/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, writeBatch } from 'firebase/firestore';
import { Restaurant, Shop, MenuItem, BusinessPaymentMethod, LocationData } from '../../types';
import { formatFirebaseAuthError, syncSupabaseAuthClaim, upsertFirebaseUserProfile } from '../../lib/authHelpers';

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
  | 'saving_firestore' 
  | 'publishing_items' 
  | 'complete';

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
  
  // Loading & Error states
  const [stage, setStage] = useState<RegistrationStage>('idle');
  const [errorBanner, setErrorBanner] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // STEP 1: Business Identity & Login
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [role, setRole] = useState<'restaurant' | 'seller'>(initialRole);
  const [businessCategory, setBusinessCategory] = useState('Traditional Ethiopian & Grill');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState<string>(currentLocation?.countryCode || 'ZA');
  const [city, setCity] = useState<string>(currentLocation?.city || 'Johannesburg');
  const [streetAddress, setStreetAddress] = useState('12 Commercial Market Street, Central');

  // STEP 2: Operations & Service Options (Mandatory)
  const [openingHours, setOpeningHours] = useState('08:00 - 22:30');
  const [deliveryRadius, setDeliveryRadius] = useState<number>(12);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState<number>(20);
  const [minOrder, setMinOrder] = useState<number>(50);
  const [deliveryFee, setDeliveryFee] = useState<number>(25);
  const [hasDelivery, setHasDelivery] = useState<boolean>(true);
  const [hasTakeaway, setHasTakeaway] = useState<boolean>(true);
  const [hasEatIn, setHasEatIn] = useState<boolean>(true);

  // STEP 3: WhatsApp Channels & Order Links (Mandatory)
  const [orderWhatsapp, setOrderWhatsapp] = useState('');
  const [slipWhatsapp, setSlipWhatsapp] = useState('');
  const [whatsappWelcomeNote, setWhatsappWelcomeNote] = useState(
    'Welcome! Send your item order list or attach your payment/deposit slip here for instant verification.'
  );

  // STEP 4: Bank Account Payout Details (Mandatory)
  const [bankName, setBankName] = useState('First National Bank (FNB)');
  const [accountNumber, setAccountNumber] = useState('62839401923');
  const [accountHolder, setAccountHolder] = useState('');
  const [branchCode, setBranchCode] = useState('250655');

  // STEP 5: Three Accepted Payment Methods (Mandatory)
  const [paymentOption1, setPaymentOption1] = useState('Direct Bank Transfer / EFT');
  const [paymentOption2, setPaymentOption2] = useState('FNB eWallet / Mobile Money');
  const [paymentOption3, setPaymentOption3] = useState('Cash on Delivery / In-store');

  // STEP 6: Three Signature Launch Items & ID Verification (Mandatory)
  const [item1Name, setItem1Name] = useState('Signature Braai Platter');
  const [item1Price, setItem1Price] = useState<number>(145);
  const [item1Category, setItem1Category] = useState('Signature Specials');
  const [item1Desc, setItem1Desc] = useState('Flame-grilled boerewors, marinated short rib, chicken wings with chakalaka and pap.');

  const [item2Name, setItem2Name] = useState('Flame Grilled Quarter Chicken');
  const [item2Price, setItem2Price] = useState<number>(75);
  const [item2Category, setItem2Category] = useState('Chef Favorites');
  const [item2Desc, setItem2Desc] = useState('Basted with peri-peri marinade, served with fresh slap chips.');

  const [item3Name, setItem3Name] = useState('Craft Malva Pudding');
  const [item3Price, setItem3Price] = useState<number>(45);
  const [item3Category, setItem3Category] = useState('Desserts & Beverages');
  const [item3Desc, setItem3Desc] = useState('Warm caramelized sponge pudding served with vanilla bean custard.');

  // Branding & Verification
  const [logoUrl, setLogoUrl] = useState('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80');
  const [coverUrl, setCoverUrl] = useState('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80');
  const [idNumber, setIdNumber] = useState('ZA-9408125089087');
  const [taxNumber, setTaxNumber] = useState('TAX-ZA-893041');
  const [certifiedTruth, setCertifiedTruth] = useState<boolean>(true);

  // Preset 1-Tap Data
  const applyPreset = (preset: 'ET' | 'ZA') => {
    setErrorBanner('');
    setFieldErrors({});

    if (preset === 'ET') {
      setRole('restaurant');
      setCountryCode('ET');
      setCity('Addis Ababa');
      setStreetAddress('Bole Sub-City, Road 4, House 120');
      setBusinessName('Habesha Heritage Kitchen & Lounge');
      setOwnerName('Tewodros Kassahun');
      setBusinessCategory('Ethiopian Traditional & Buna');
      setEmail(`habesha.${Date.now().toString().slice(-4)}@eabaymarket.com`);
      setPassword('PartnerPass2026!');
      setPhone('+251 91 145 6789');

      setOpeningHours('07:30 - 23:00');
      setDeliveryRadius(15);
      setPrepTimeMinutes(25);
      setMinOrder(200);
      setDeliveryFee(60);
      setHasDelivery(true);
      setHasTakeaway(true);
      setHasEatIn(true);

      setOrderWhatsapp('+251 91 145 6789');
      setSlipWhatsapp('+251 91 145 6789');
      setWhatsappWelcomeNote('Welcome to Habesha Heritage! Send your order or CBE/Telebirr slip here for instant confirmation.');

      setBankName('Commercial Bank of Ethiopia (CBE)');
      setAccountNumber('1000293847192');
      setAccountHolder('Habesha Heritage Kitchen PLC');
      setBranchCode('1002 - Bole Branch');

      setPaymentOption1('Telebirr Instant QR & Mobile');
      setPaymentOption2('Commercial Bank of Ethiopia (CBE Birr)');
      setPaymentOption3('Cash on Delivery / Pickup');

      setItem1Name('Special Doro Wat & Injera Feast');
      setItem1Price(380);
      setItem1Category('Signature Specials');
      setItem1Desc('Slow-cooked chicken in rich berbere stew, hardboiled egg, fresh teff injera, and ayib cottage cheese.');

      setItem2Name('Sizzling Beef Tibs Platter');
      setItem2Price(340);
      setItem2Category('Chef Favorites');
      setItem2Desc('Tender beef cubes sautéed with onions, rosemary, jalapeño peppers, and spiced kibe butter.');

      setItem3Name('Traditional Buna Coffee Ceremony Set');
      setItem3Price(120);
      setItem3Category('Desserts & Beverages');
      setItem3Desc('Freshly roasted authentic Ethiopian coffee served with frankincense aroma, popcorn, and kolo.');

      setLogoUrl('https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=400&q=80');
      setCoverUrl('https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=1200&q=80');
      setIdNumber('ET-ID-992019482');
      setTaxNumber('TIN-004928172');
      setCertifiedTruth(true);
    } else {
      setRole('restaurant');
      setCountryCode('ZA');
      setCity('Johannesburg');
      setStreetAddress('45 7th Street, Melville');
      setBusinessName('Mzansi Flame Braai & Smokehouse');
      setOwnerName('Sipho Ndlovu');
      setBusinessCategory('Flame Braai & Traditional Grill');
      setEmail(`mzansi.${Date.now().toString().slice(-4)}@eabaymarket.com`);
      setPassword('PartnerPass2026!');
      setPhone('+27 82 000 0000');

      setOpeningHours('10:00 - 22:30');
      setDeliveryRadius(12);
      setPrepTimeMinutes(20);
      setMinOrder(100);
      setDeliveryFee(35);
      setHasDelivery(true);
      setHasTakeaway(true);
      setHasEatIn(true);

      setOrderWhatsapp('+27 82 000 0000');
      setSlipWhatsapp('+27 82 000 0000');
      setWhatsappWelcomeNote('Welcome to Mzansi Flame! Order directly or upload your EFT deposit slip for instant service.');

      setBankName('First National Bank (FNB)');
      setAccountNumber('62839401923');
      setAccountHolder('Mzansi Smokehouse (Pty) Ltd');
      setBranchCode('250655');

      setPaymentOption1('FNB eWallet / Direct Transfer');
      setPaymentOption2('Direct Bank Transfer / EFT');
      setPaymentOption3('Cash on Delivery');

      setItem1Name('Full Mzansi Braai Platter');
      setItem1Price(195);
      setItem1Category('Signature Specials');
      setItem1Desc('Boerewors coil, flame short rib, spicy wings, chakalaka, steamed pap, and relish.');

      setItem2Name('Peri-Peri Half Chicken');
      setItem2Price(110);
      setItem2Category('Chef Favorites');
      setItem2Desc('Open-flame basted with Mozambique chili glaze and golden slap chips.');

      setItem3Name('Traditional Malva Pudding');
      setItem3Price(48);
      setItem3Category('Desserts & Beverages');
      setItem3Desc('Decadent apricot sponge drenched in warm caramel cream, served with custard.');

      setLogoUrl('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80');
      setCoverUrl('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80');
      setIdNumber('ZA-9408125089087');
      setTaxNumber('SARS-9827364102');
      setCertifiedTruth(true);
    }
  };

  // Validation function
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // 1. Business Identity
    if (!businessName.trim() || businessName.trim().length < 2) {
      errors.businessName = 'Business name is required (at least 2 characters).';
    }
    if (!ownerName.trim() || ownerName.trim().length < 2) {
      errors.ownerName = 'Owner / Manager full legal name is required.';
    }
    if (!businessCategory.trim()) {
      errors.businessCategory = 'Business category or cuisine type is required.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errors.email = 'Please provide a valid business email address.';
    }
    if (!password || password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    if (!phone.trim() || phone.trim().length < 7) {
      errors.phone = 'Valid business phone number is required.';
    }
    if (!city.trim()) {
      errors.city = 'City location is required.';
    }

    // 2. Service Options (Mandatory)
    if (!hasDelivery && !hasTakeaway && !hasEatIn) {
      errors.serviceOptions = 'You must enable at least one service option (Delivery, Takeaway, or Dine-in).';
    }
    if (deliveryRadius <= 0) {
      errors.deliveryRadius = 'Delivery radius must be greater than 0 km.';
    }
    if (prepTimeMinutes <= 0) {
      errors.prepTimeMinutes = 'Estimated preparation time must be greater than 0 minutes.';
    }

    // 3. WhatsApp Order Links (Mandatory)
    const cleanOrderPhone = orderWhatsapp.replace(/[^0-9]/g, '');
    if (!cleanOrderPhone || cleanOrderPhone.length < 8) {
      errors.orderWhatsapp = 'Valid WhatsApp order line is required (including country code).';
    }
    const cleanSlipPhone = slipWhatsapp.replace(/[^0-9]/g, '');
    if (!cleanSlipPhone || cleanSlipPhone.length < 8) {
      errors.slipWhatsapp = 'Valid WhatsApp payment slip receive line is required.';
    }

    // 4. Banking Details (Mandatory)
    if (!bankName.trim()) {
      errors.bankName = 'Bank or Mobile Money institution name is required.';
    }
    if (!accountNumber.trim() || accountNumber.trim().length < 5) {
      errors.accountNumber = 'Valid account or till number is required (at least 5 digits).';
    }
    const finalAccountHolder = accountHolder.trim() || ownerName.trim();
    if (!finalAccountHolder) {
      errors.accountHolder = 'Bank account holder legal name is required.';
    }

    // 5. Payment Options (Mandatory)
    if (!paymentOption1.trim() || !paymentOption2.trim() || !paymentOption3.trim()) {
      errors.paymentOptions = 'All three accepted payment options must be specified.';
    }

    // 6. Signature Items (Mandatory)
    if (!item1Name.trim() || item1Price <= 0) {
      errors.item1 = 'Item 1 must have a name and price greater than 0.';
    }
    if (!item2Name.trim() || item2Price <= 0) {
      errors.item2 = 'Item 2 must have a name and price greater than 0.';
    }
    if (!item3Name.trim() || item3Price <= 0) {
      errors.item3 = 'Item 3 must have a name and price greater than 0.';
    }

    // Legal
    if (!certifiedTruth) {
      errors.certifiedTruth = 'You must certify the accuracy of your business registration details.';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      // Find which step has errors and jump there
      if (errors.businessName || errors.ownerName || errors.email || errors.password || errors.phone || errors.businessCategory || errors.city) {
        setActiveStep(1);
        setErrorBanner('Please fix the highlighted errors in Step 1 (Business Identity & Credentials).');
      } else if (errors.serviceOptions || errors.deliveryRadius || errors.prepTimeMinutes) {
        setActiveStep(2);
        setErrorBanner('Please fix the highlighted errors in Step 2 (Service Options).');
      } else if (errors.orderWhatsapp || errors.slipWhatsapp) {
        setActiveStep(3);
        setErrorBanner('Please fix the highlighted errors in Step 3 (WhatsApp Channels).');
      } else if (errors.bankName || errors.accountNumber || errors.accountHolder) {
        setActiveStep(4);
        setErrorBanner('Please fix the highlighted errors in Step 4 (Bank Account Details).');
      } else if (errors.paymentOptions) {
        setActiveStep(5);
        setErrorBanner('Please specify all three accepted payment options in Step 5.');
      } else if (errors.item1 || errors.item2 || errors.item3 || errors.certifiedTruth) {
        setActiveStep(6);
        setErrorBanner('Please fix the highlighted errors in Step 6 (Signature Items & Verification).');
      }
      return false;
    }

    setErrorBanner('');
    return true;
  };

  // Submission handler with robust Firestore writes
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setStage('validating');
    setErrorBanner('');

    try {
      // 1. Authenticate strictly with real Firebase Authentication (no synthetic fallback UIDs)
      setStage('authenticating');
      let firebaseUser = auth.currentUser;
      let isNewFirebaseAccount = false;

      if (!firebaseUser) {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
          firebaseUser = userCredential.user;
          isNewFirebaseAccount = true;
          await updateProfile(firebaseUser, { displayName: businessName.trim() });
        } catch (authError: any) {
          if (authError?.code === 'auth/email-already-in-use') {
            const signinCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
            firebaseUser = signinCredential.user;
          } else {
            throw authError;
          }
        }
      }

      if (!firebaseUser?.uid) {
        throw new Error('Firebase authentication failed to return a valid user ID.');
      }

      const uid = firebaseUser.uid;
      if (isNewFirebaseAccount) {
        await sendEmailVerification(firebaseUser).catch((verErr) => {
          console.warn('Email verification dispatch note:', verErr);
        });
      }

      // 2. Prepare Structured Data
      setStage('saving_firestore');

      const finalAccountHolder = accountHolder.trim() || ownerName.trim();
      const restaurantId = `rest-${uid}`;
      const shopId = `shop-${uid}`;

      const acceptedPaymentMethods: BusinessPaymentMethod[] = [
        {
          id: 'pm-1',
          providerId: countryCode === 'ET' ? 'telebirr' : (countryCode === 'KE' ? 'mpesa' : (countryCode === 'ZA' ? 'fnb' : 'bank_transfer')),
          name: paymentOption1.trim(),
          type: countryCode === 'ET' || countryCode === 'KE' ? 'mobile_money' : 'bank_transfer',
          isActive: true,
          isEnabled: true,
          accountHolder: finalAccountHolder,
          accountNumber: accountNumber.trim(),
          bankName: bankName.trim(),
          branchCode: branchCode.trim(),
          whatsapp: slipWhatsapp.trim(),
          instructions: `Direct transfer to store • Send slip to WhatsApp: ${slipWhatsapp.trim()}`
        },
        {
          id: 'pm-2',
          providerId: countryCode === 'ET' ? 'cbe_birr' : (countryCode === 'ZA' ? 'fnb' : 'bank_transfer'),
          name: paymentOption2.trim(),
          type: 'bank_transfer',
          isActive: true,
          isEnabled: true,
          accountHolder: finalAccountHolder,
          accountNumber: accountNumber.trim(),
          bankName: bankName.trim(),
          branchCode: branchCode.trim(),
          whatsapp: slipWhatsapp.trim(),
          instructions: `Send payment receipt / deposit slip to WhatsApp: ${slipWhatsapp.trim()}`
        },
        {
          id: 'pm-3',
          providerId: 'cash_on_delivery',
          name: paymentOption3.trim(),
          type: 'cash',
          isActive: true,
          isEnabled: true,
          instructions: 'Collected on delivery or at in-store pickup counter'
        },
        {
          id: 'pm-bank-direct',
          providerId: 'bank_transfer',
          name: 'Direct Bank Transfer / EFT',
          type: 'bank_transfer',
          isActive: true,
          isEnabled: true,
          accountHolder: finalAccountHolder,
          accountNumber: accountNumber.trim(),
          bankName: bankName.trim(),
          branchCode: branchCode.trim(),
          whatsapp: slipWhatsapp.trim(),
          instructions: `Send payment slip to WhatsApp: ${slipWhatsapp.trim()}`
        }
      ];

      const locationData: LocationData = {
        country: countryCode === 'ET' ? 'Ethiopia' : 'South Africa',
        countryCode,
        city: city.trim(),
        address: streetAddress.trim(),
        addressLine1: streetAddress.trim(),
        coordinates: countryCode === 'ET' ? { lat: 9.0249, lng: 38.7469 } : { lat: -26.2041, lng: 28.0473 }
      };

      // User Record
      const userProfile = {
        uid,
        email: email.trim(),
        displayName: businessName.trim(),
        name: ownerName.trim(),
        phone: phone.trim(),
        role,
        status: 'APPLICATION_RECEIVED',
        businessType: businessCategory.trim(),
        businessName: businessName.trim(),
        preferredLanguage: countryCode === 'ET' ? 'am' : 'en',
        profileCompleted: true,
        createdAt: Date.now(),
        photoURL: logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
        businessId: role === 'restaurant' ? restaurantId : shopId
      };

      // Restaurant Record
      const newRestaurant: Restaurant = {
        id: restaurantId,
        slug: businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        ownerId: uid,
        ownerName: ownerName.trim(),
        name: businessName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        whatsapp: orderWhatsapp.trim(),
        orderWhatsapp: orderWhatsapp.trim(),
        customerSupportWhatsapp: slipWhatsapp.trim(),
        description: `${businessName.trim()} - Top rated ${businessCategory.trim()} in ${city.trim()}. Verified client partner.`,
        cuisine: [businessCategory.trim(), countryCode === 'ET' ? 'Ethiopian' : 'African Grill', 'Signature'],
        logoUrl: logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
        coverUrl: coverUrl || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
        rating: 5.0,
        reviewCount: 1,
        deliveryFee,
        minOrder,
        deliveryRadius,
        deliveryTimeMin: prepTimeMinutes,
        deliveryTimeMax: prepTimeMinutes + 20,
        isOpen: true,
        isPublished: true,
        openingHours: openingHours.trim(),
        location: locationData,
        country: countryCode === 'ET' ? 'Ethiopia' : 'South Africa',
        countryCode,
        city: city.trim(),
        status: 'APPLICATION_RECEIVED',
        hasDelivery,
        hasTakeaway,
        hasEatIn,
        takeawayEstimatedPrepTime: prepTimeMinutes,
        paymentSettings: {
          currency: countryCode === 'ET' ? 'ETB' : 'ZAR',
          whatsapp: slipWhatsapp.trim(),
          email: email.trim(),
          phone: phone.trim(),
          acceptCashOnDelivery: true,
          acceptCardOnline: false,
          acceptBankTransfer: true,
          bankTransferDetails: {
            bankName: bankName.trim(),
            accountName: finalAccountHolder,
            accountNumber: accountNumber.trim(),
            branch: branchCode.trim()
          },
          acceptedMethods: acceptedPaymentMethods
        },
        verificationDocuments: [
          {
            id: 'doc-gov-id',
            type: 'NATIONAL_ID',
            name: `ID / License (${idNumber.trim()})`,
            status: 'PENDING',
            uploadedAt: Date.now()
          }
        ],
        createdAt: Date.now()
      };

      // Shop Record (if role is seller)
      const newShop: Shop = {
        id: shopId,
        ownerId: uid,
        ownerName: ownerName.trim(),
        name: businessName.trim(),
        logoUrl: logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
        coverUrl: coverUrl || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
        email: email.trim(),
        phone: phone.trim(),
        whatsapp: orderWhatsapp.trim(),
        country: countryCode === 'ET' ? 'Ethiopia' : 'South Africa',
        countryCode,
        region: city.trim(),
        city: city.trim(),
        address: streetAddress.trim(),
        description: `${businessName.trim()} - Marketplace merchant in ${city.trim()}.`,
        category: businessCategory.trim(),
        status: 'APPLICATION_RECEIVED',
        rating: 5.0,
        reviewCount: 1,
        isOpen: true,
        isPublished: true,
        hasDelivery,
        hasPickup: hasTakeaway,
        minOrder,
        deliveryFee,
        deliveryRadius,
        pickupEstimatedPrepTime: prepTimeMinutes,
        createdAt: Date.now(),
        paymentSettings: {
          currency: countryCode === 'ET' ? 'ETB' : 'ZAR',
          whatsapp: slipWhatsapp.trim(),
          email: email.trim(),
          phone: phone.trim(),
          acceptCashOnDelivery: true,
          acceptCardOnline: false,
          acceptBankTransfer: true,
          bankTransferDetails: {
            bankName: bankName.trim(),
            accountName: finalAccountHolder,
            accountNumber: accountNumber.trim(),
            branch: branchCode.trim()
          },
          acceptedMethods: acceptedPaymentMethods
        }
      };

      // 3. Signature Items
      setStage('publishing_items');
      const menuItemsToAdd: MenuItem[] = [
        {
          id: `item-1-${Date.now()}`,
          restaurantId,
          name: item1Name.trim(),
          price: Number(item1Price) || 120,
          description: item1Desc.trim(),
          category: item1Category.trim() || 'Signature Specials',
          isAvailable: true,
          imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
          prepTimeMinutes
        },
        {
          id: `item-2-${Date.now()}`,
          restaurantId,
          name: item2Name.trim(),
          price: Number(item2Price) || 85,
          description: item2Desc.trim(),
          category: item2Category.trim() || 'Chef Favorites',
          isAvailable: true,
          imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
          prepTimeMinutes
        },
        {
          id: `item-3-${Date.now()}`,
          restaurantId,
          name: item3Name.trim(),
          price: Number(item3Price) || 45,
          description: item3Desc.trim(),
          category: item3Category.trim() || 'Desserts & Beverages',
          isAvailable: true,
          imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
          prepTimeMinutes: 10
        }
      ];

      // 4. Persist to Firestore BEFORE marking registration complete or updating local state
      const persistedUserProfile = await upsertFirebaseUserProfile(firebaseUser, {
        email: email.trim(),
        displayName: businessName.trim(),
        name: ownerName.trim(),
        phone: phone.trim(),
        role,
        status: 'APPLICATION_RECEIVED',
        businessType: businessCategory.trim(),
        businessName: businessName.trim(),
        preferredLanguage: countryCode === 'ET' ? 'am' : 'en',
        profileCompleted: true,
        photoURL: userProfile.photoURL,
        businessId: role === 'restaurant' ? restaurantId : shopId,
      });

      const restRef = doc(db, 'restaurants', restaurantId);
      const shopRef = role === 'seller' ? doc(db, 'shops', shopId) : null;
      const [restSnap, shopSnap] = await Promise.all([
        getDoc(restRef),
        shopRef ? getDoc(shopRef) : Promise.resolve(null),
      ]);

      const batch = writeBatch(db);
      if (restSnap.exists()) {
        const { createdAt: _omitCreated, ...restPatch } = newRestaurant as any;
        batch.set(restRef, restPatch, { merge: true });
      } else {
        batch.set(restRef, newRestaurant);
      }

      if (shopRef && shopSnap) {
        if (shopSnap.exists()) {
          const { createdAt: _omitShopCreated, ...shopPatch } = newShop as any;
          batch.set(shopRef, shopPatch, { merge: true });
        } else {
          batch.set(shopRef, newShop);
        }
      }

      for (const item of menuItemsToAdd) {
        batch.set(doc(db, 'menuItems', item.id), {
          ...item,
          ownerId: uid,
        });
      }

      await batch.commit();

      void syncSupabaseAuthClaim(firebaseUser);

      // 5. Update App Store only after Firebase Auth + Firestore writes succeeded
      setUser(persistedUserProfile);
      addRestaurant(newRestaurant);
      if (role === 'seller') {
        addShop(newShop);
      }
      for (const item of menuItemsToAdd) {
        addMenuItem(item);
      }

      setStage('complete');

      // Call onSuccess callback or switch tabs directly into merchant dashboard
      setTimeout(() => {
        if (onSuccess) {
          onSuccess(restaurantId);
        } else {
          setActiveTab('business_dashboard');
        }
      }, 500);

    } catch (err: any) {
      console.error('Business Registration Error:', err);
      setErrorBanner(formatFirebaseAuthError(err));
      setStage('idle');
    }
  };

  const getCleanOrderUrl = () => {
    const clean = orderWhatsapp.replace(/[^0-9]/g, '');
    return `https://wa.me/${clean}?text=${encodeURIComponent(whatsappWelcomeNote)}`;
  };

  const getCleanSlipUrl = () => {
    const clean = slipWhatsapp.replace(/[^0-9]/g, '');
    return `https://wa.me/${clean}?text=${encodeURIComponent('Hello, I am sending my payment deposit slip.')}`;
  };

  return (
    <div className={`w-full bg-white flex flex-col ${isEmbedded ? '' : 'h-full max-h-[85vh]'}`}>
      
      {/* 1-Tap Quick Fill Presets Bar */}
      <div className="bg-amber-50 px-4 sm:px-6 py-2.5 border-b border-amber-200/60 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
          <span className="text-xs font-black text-amber-950">Quick 1-Tap Verified Presets:</span>
          <span className="text-[11px] text-amber-800 hidden md:inline">Instantly fill all mandatory fields</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => applyPreset('ET')}
            disabled={stage !== 'idle'}
            className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-black border border-amber-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
          >
            <span>🇪🇹 Habesha Kitchen Addis</span>
          </button>
          <button
            type="button"
            onClick={() => applyPreset('ZA')}
            disabled={stage !== 'idle'}
            className="px-3 py-1 bg-white hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-black border border-amber-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
          >
            <span>🇿🇦 Mzansi Braai Grill</span>
          </button>
        </div>
      </div>

      {/* Step Tabs */}
      <div className="bg-slate-50 px-4 sm:px-6 py-3 border-b border-slate-200/80 flex items-center justify-between gap-1 sm:gap-2 overflow-x-auto shrink-0">
        {[
          { step: 1, label: 'Identity & Login' },
          { step: 2, label: 'Service Options' },
          { step: 3, label: 'WhatsApp Links' },
          { step: 4, label: 'Bank Account' },
          { step: 5, label: '3 Payment Options' },
          { step: 6, label: 'Signature Items & ID' },
        ].map((s) => (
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
            <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black ${
              activeStep === s.step ? 'bg-emerald-400 text-slate-950' : activeStep > s.step ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
            }`}>
              {activeStep > s.step ? '✓' : s.step}
            </span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {/* Main Scrollable Form Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white custom-scrollbar">
        
        {/* Error Banner */}
        {errorBanner && (
          <div className="mb-6 p-4 bg-red-50 text-red-800 rounded-2xl flex items-start gap-3 text-xs font-bold border border-red-200 animate-in fade-in shadow-xs">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
            <div className="flex-1">
              <strong className="block font-black text-sm mb-0.5 text-red-950">Registration Incomplete</strong>
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="text-red-500 hover:text-red-800 p-1 font-bold text-xs"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Progress State Screen */}
        {stage !== 'idle' && (
          <div className="p-8 my-4 bg-slate-900 text-white rounded-3xl shadow-xl border border-slate-800 text-center space-y-4 animate-in fade-in">
            <div className="w-16 h-16 rounded-full border-4 border-emerald-500/30 border-t-emerald-400 animate-spin mx-auto" />
            
            <div>
              <h3 className="text-lg font-black tracking-tight text-white">
                {stage === 'validating' && 'Validating Mandatory Business Requirements...'}
                {stage === 'authenticating' && 'Securing Merchant Authentication Credentials...'}
                {stage === 'saving_firestore' && 'Synchronizing Store & Banking Ledger to Firestore...'}
                {stage === 'publishing_items' && 'Publishing WhatsApp Channels & Signature Catalog...'}
                {stage === 'complete' && 'Registration Complete! Launching Portal...'}
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Please wait while your business account and Firestore documents are provisioned.
              </p>
            </div>

            <div className="max-w-md mx-auto bg-slate-800 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{
                  width: stage === 'validating' ? '20%' : 
                         stage === 'authenticating' ? '45%' : 
                         stage === 'saving_firestore' ? '70%' : 
                         stage === 'publishing_items' ? '90%' : '100%'
                }}
              />
            </div>
          </div>
        )}

        {/* Form Steps */}
        <form onSubmit={handleSubmit} className={`space-y-6 ${stage !== 'idle' ? 'opacity-40 pointer-events-none' : ''}`}>

          {/* STEP 1: IDENTITY & CREDENTIALS */}
          {activeStep === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Store className="w-5 h-5 text-emerald-600" />
                  Step 1: Business Identity & Login Credentials
                </h3>
                <p className="text-xs text-slate-500 font-medium">Establish your store brand and secure account credentials</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Business / Shop Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Habesha Heritage Kitchen or Mzansi Grill"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none transition-all ${
                      fieldErrors.businessName ? 'border-red-500 bg-red-50/20' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.businessName && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.businessName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Owner / Manager Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tewodros Kassahun or Sipho Ndlovu"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none transition-all ${
                      fieldErrors.ownerName ? 'border-red-500 bg-red-50/20' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.ownerName && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.ownerName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Business Role Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('restaurant')}
                      className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        role === 'restaurant'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Utensils className="w-4 h-4" />
                      Restaurant / Food
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('seller')}
                      className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        role === 'seller'
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Shop / Supermarket
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Business Category / Cuisine *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Traditional Ethiopian, Flame Grill, Bakery, Grocery"
                    value={businessCategory}
                    onChange={(e) => setBusinessCategory(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none transition-all ${
                      fieldErrors.businessCategory ? 'border-red-500 bg-red-50/20' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.businessCategory && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.businessCategory}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Login Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="owner@yourbusiness.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none transition-all ${
                      fieldErrors.email ? 'border-red-500 bg-red-50/20' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Account Password (min. 6 chars) *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Create secure password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none pr-10 transition-all ${
                        fieldErrors.password ? 'border-red-500 bg-red-50/20' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.password}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Official Business Contact Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+251 91 000 0000 or +27 82 000 0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none transition-all ${
                      fieldErrors.phone ? 'border-red-500 bg-red-50/20' : 'border-slate-200 focus:bg-white focus:border-slate-900'
                    }`}
                  />
                  {fieldErrors.phone && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Country & City Location *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                    >
                      <option value="ET">🇪🇹 Ethiopia</option>
                      <option value="ZA">🇿🇦 South Africa</option>
                      <option value="KE">🇰🇪 Kenya</option>
                      <option value="NG">🇳🇬 Nigeria</option>
                      <option value="EG">🇪🇬 Egypt</option>
                      <option value="RW">🇷🇼 Rwanda</option>
                    </select>
                    <input
                      type="text"
                      placeholder="City (e.g. Addis Ababa)"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={`px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                        fieldErrors.city ? 'border-red-500' : 'border-slate-200'
                      }`}
                    />
                  </div>
                  {fieldErrors.city && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.city}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-slate-700 mb-1">Physical Store Address</label>
                  <input
                    type="text"
                    placeholder="Building, Street, District / Sub-city"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: SERVICE OPTIONS (MANDATORY) */}
          {activeStep === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-emerald-600" />
                  Step 2: Service Options & Operations (Mandatory)
                </h3>
                <p className="text-xs text-slate-500 font-medium">Configure fulfillment options, service radius, and preparation timing</p>
              </div>

              {fieldErrors.serviceOptions && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-700">
                  {fieldErrors.serviceOptions}
                </div>
              )}

              <div>
                <label className="block text-xs font-black text-slate-700 mb-2">
                  Supported Customer Fulfillment Methods * (Select at least one)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                    hasDelivery ? 'bg-emerald-50/50 border-emerald-400 shadow-xs' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <input
                      type="checkbox"
                      checked={hasDelivery}
                      onChange={(e) => setHasDelivery(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-black text-slate-900">Doorstep Delivery</div>
                      <div className="text-[11px] text-slate-500 font-medium">Couriers pick up and deliver</div>
                    </div>
                  </label>

                  <label className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                    hasTakeaway ? 'bg-emerald-50/50 border-emerald-400 shadow-xs' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <input
                      type="checkbox"
                      checked={hasTakeaway}
                      onChange={(e) => setHasTakeaway(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-black text-slate-900">Takeaway / Pickup</div>
                      <div className="text-[11px] text-slate-500 font-medium">Counter pickup by customer</div>
                    </div>
                  </label>

                  <label className={`p-4 rounded-2xl border flex items-center gap-3 cursor-pointer transition-all ${
                    hasEatIn ? 'bg-emerald-50/50 border-emerald-400 shadow-xs' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <input
                      type="checkbox"
                      checked={hasEatIn}
                      onChange={(e) => setHasEatIn(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
                    />
                    <div>
                      <div className="text-xs font-black text-slate-900">Dine-in / In-store</div>
                      <div className="text-[11px] text-slate-500 font-medium">Table service & store browsing</div>
                    </div>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Daily Operating Hours *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 08:00 - 22:30"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Delivery Radius (km) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={deliveryRadius}
                    onChange={(e) => setDeliveryRadius(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                  {fieldErrors.deliveryRadius && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.deliveryRadius}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Est. Preparation Time (min) *
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    required
                    value={prepTimeMinutes}
                    onChange={(e) => setPrepTimeMinutes(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                  {fieldErrors.prepTimeMinutes && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.prepTimeMinutes}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Minimum Order Amount</label>
                  <input
                    type="number"
                    min={0}
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Base Delivery Fee</label>
                  <input
                    type="number"
                    min={0}
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: WHATSAPP ORDER LINKS (MANDATORY) */}
          {activeStep === 3 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-emerald-600" />
                  Step 3: WhatsApp Order Links & Deposit Slip Verification (Mandatory)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Direct customer messaging architecture for receiving WhatsApp orders and payment proof slips
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    WhatsApp Direct Order Line *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+251 91 000 0000 or +27 82 000 0000"
                    value={orderWhatsapp}
                    onChange={(e) => setOrderWhatsapp(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none font-mono ${
                      fieldErrors.orderWhatsapp ? 'border-red-500' : 'border-slate-200'
                    }`}
                  />
                  <div className="flex items-center justify-between mt-1 text-[11px]">
                    <span className="text-slate-500">Customers send items directly here</span>
                    <a
                      href={getCleanOrderUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-600 font-bold flex items-center gap-1 hover:underline"
                    >
                      <span>Preview Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {fieldErrors.orderWhatsapp && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.orderWhatsapp}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    WhatsApp Payment Slip / Proof Send Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+251 91 000 0000 or +27 82 000 0000"
                    value={slipWhatsapp}
                    onChange={(e) => setSlipWhatsapp(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none font-mono ${
                      fieldErrors.slipWhatsapp ? 'border-red-500' : 'border-slate-200'
                    }`}
                  />
                  <div className="flex items-center justify-between mt-1 text-[11px]">
                    <span className="text-slate-500">For CBE Birr, Telebirr, EFT deposit slips</span>
                    <a
                      href={getCleanSlipUrl()}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-600 font-bold flex items-center gap-1 hover:underline"
                    >
                      <span>Preview Slip Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {fieldErrors.slipWhatsapp && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.slipWhatsapp}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    WhatsApp Auto-Order Note / Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={whatsappWelcomeNote}
                    onChange={(e) => setWhatsappWelcomeNote(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-900 text-sm outline-none resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: BANK ACCOUNT (MANDATORY) */}
          {activeStep === 4 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-600" />
                  Step 4: Bank Account Payout Details & Payment Systems (Mandatory)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Verified financial institution for daily order settlements and customer direct bank payments
                </p>
              </div>

              {/* Informative Guidance Banner for the Restaurant Owner */}
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs space-y-1.5 text-emerald-950">
                <div className="flex items-center gap-2 font-black text-emerald-900">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>How Payment & WhatsApp Proof Work on EABAY:</span>
                </div>
                <p className="text-emerald-800 leading-relaxed font-medium">
                  1. The bank name and account / till number you register here are shown to buyers when checking out.
                  <br />
                  2. Directly after ordering, buyers are prompted to send their payment proof (deposit slip or mobile screenshot) to your WhatsApp: <strong className="font-mono text-emerald-950">+{slipWhatsapp.replace(/[^0-9]/g, '')}</strong>.
                  <br />
                  3. You verify the funds in your account and confirm preparation with 0% predatory aggregator fees.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Bank / Financial Institution *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Commercial Bank of Ethiopia (CBE), FNB, Standard Bank, Awash Bank"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.bankName ? 'border-red-500' : 'border-slate-200'
                    }`}
                  />
                  {fieldErrors.bankName && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.bankName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Bank Account / Till / IBAN Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1000293847192 or 62839401923"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none font-mono ${
                      fieldErrors.accountNumber ? 'border-red-500' : 'border-slate-200'
                    }`}
                  />
                  {fieldErrors.accountNumber && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.accountNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    Account Holder Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Legal name on bank account statement"
                    value={accountHolder || ownerName}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold text-slate-900 text-sm outline-none ${
                      fieldErrors.accountHolder ? 'border-red-500' : 'border-slate-200'
                    }`}
                  />
                  {fieldErrors.accountHolder && (
                    <p className="text-[11px] text-red-600 font-bold mt-1">{fieldErrors.accountHolder}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Branch Code / SWIFT</label>
                  <input
                    type="text"
                    placeholder="e.g. 250655 or 1002"
                    value={branchCode}
                    onChange={(e) => setBranchCode(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: 3 ACCEPTED PAYMENT OPTIONS (MANDATORY) */}
          {activeStep === 5 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-600" />
                  Step 5: Three Best Accepted Payment Options (Mandatory)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Displayed prominently to buyers on checkout and invoice receipts
                </p>
              </div>

              {fieldErrors.paymentOptions && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-bold text-red-700">
                  {fieldErrors.paymentOptions}
                </div>
              )}

              <div className="space-y-3">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-black">1</span>
                    <label className="text-xs font-black text-slate-900">
                      Payment Option 1 (Mobile Money / Direct Transfer) *
                    </label>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Telebirr Direct Transfer (ET) or Direct Bank / FNB eWallet (ZA)"
                    value={paymentOption1}
                    onChange={(e) => setPaymentOption1(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-black">2</span>
                    <label className="text-xs font-black text-slate-900">
                      Payment Option 2 (Direct Bank / EFT) *
                    </label>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Commercial Bank of Ethiopia (CBE Birr) or FNB Instant EFT"
                    value={paymentOption2}
                    onChange={(e) => setPaymentOption2(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-black">3</span>
                    <label className="text-xs font-black text-slate-900">
                      Payment Option 3 (Cash Handover) *
                    </label>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cash on Delivery / Counter Pickup"
                    value={paymentOption3}
                    onChange={(e) => setPaymentOption3(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: THREE SIGNATURE ITEMS & ID (MANDATORY) */}
          {activeStep === 6 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-emerald-600" />
                  Step 6: Three Signature Launch Items & ID Verification (Mandatory)
                </h3>
                <p className="text-xs text-slate-500 font-medium">Publish your initial 3 signature items to live discoverability</p>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {/* Item 1 */}
                <div className={`p-4 bg-slate-50 rounded-2xl border ${fieldErrors.item1 ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}>
                  <span className="text-xs font-black text-slate-900 block mb-2">Signature Item #1 *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        required
                        placeholder="Item Name (e.g. Special Doro Wat Feast or Braai Platter)"
                        value={item1Name}
                        onChange={(e) => setItem1Name(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        required
                        placeholder="Price"
                        value={item1Price}
                        onChange={(e) => setItem1Price(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        placeholder="Description of food, ingredients, preparation..."
                        value={item1Desc}
                        onChange={(e) => setItem1Desc(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Item 2 */}
                <div className={`p-4 bg-slate-50 rounded-2xl border ${fieldErrors.item2 ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}>
                  <span className="text-xs font-black text-slate-900 block mb-2">Signature Item #2 *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        required
                        placeholder="Item Name (e.g. Sizzling Tibs or Grilled Chicken)"
                        value={item2Name}
                        onChange={(e) => setItem2Name(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        required
                        placeholder="Price"
                        value={item2Price}
                        onChange={(e) => setItem2Price(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        placeholder="Description of food, ingredients, preparation..."
                        value={item2Desc}
                        onChange={(e) => setItem2Desc(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Item 3 */}
                <div className={`p-4 bg-slate-50 rounded-2xl border ${fieldErrors.item3 ? 'border-red-500 bg-red-50/10' : 'border-slate-200'}`}>
                  <span className="text-xs font-black text-slate-900 block mb-2">Signature Item #3 *</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        required
                        placeholder="Item Name (e.g. Coffee Ceremony Set or Malva Pudding)"
                        value={item3Name}
                        onChange={(e) => setItem3Name(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                      />
                    </div>
                    <div>
                      <input
                        type="number"
                        required
                        placeholder="Price"
                        value={item3Price}
                        onChange={(e) => setItem3Price(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        placeholder="Description of food, ingredients, preparation..."
                        value={item3Desc}
                        onChange={(e) => setItem3Desc(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ID Verification & Legal Certification */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="text-xs font-black text-slate-900">National ID / Passport & Tax Verification</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Government ID Number</label>
                    <input
                      type="text"
                      placeholder="e.g. ZA-9408125089087 or ET-ID-992019482"
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Business License / Tax Code</label>
                    <input
                      type="text"
                      placeholder="e.g. TAX-9827364102"
                      value={taxNumber}
                      onChange={(e) => setTaxNumber(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 text-xs"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={certifiedTruth}
                    onChange={(e) => setCertifiedTruth(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded mt-0.5 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    I confirm that the banking details, WhatsApp numbers, and business credentials provided belong to an authentic operating business registered in our jurisdiction.
                  </span>
                </label>
                {fieldErrors.certifiedTruth && (
                  <p className="text-[11px] text-red-600 font-bold">{fieldErrors.certifiedTruth}</p>
                )}
              </div>
            </div>
          )}

          {/* Form Navigation & Submission Buttons */}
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
            ) : <div />}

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
                disabled={stage !== 'idle'}
                className="px-8 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center gap-2 cursor-pointer transition-all shadow-md active:scale-98 disabled:opacity-50"
              >
                {stage !== 'idle' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing with Firestore...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Submit & Push to Firestore</span>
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
