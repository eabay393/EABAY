// Unified Multi-Country Payment Engine & Provider Architecture
// EABAY Super App & Delivery Platform

export type SupportedCountryCode = 'ZA' | 'ET' | 'NG' | 'KE' | 'GH' | 'GB' | 'US';

export type UnifiedCurrency = 'ZAR' | 'ETB' | 'NGN' | 'KES' | 'GHS' | 'GBP' | 'USD';

export type UnifiedProviderId = 
  | 'flutterwave' 
  | 'dlocal' 
  | 'paynow' 
  | 'paystack' 
  | 'chapa' 
  | 'fastpay' 
  | 'google_pay' 
  | 'apple_pay' 
  | 'cash_on_delivery' 
  | 'manual_bank_transfer'
  | 'wallet';

export interface UnifiedCountryConfig {
  code: SupportedCountryCode;
  name: string;
  currency: UnifiedCurrency;
  currencySymbol: string;
  flagEmoji: string;
  dialCode: string;
  defaultProviders: UnifiedProviderId[];
}

export const UNIFIED_COUNTRIES: Record<SupportedCountryCode, UnifiedCountryConfig> = {
  ZA: {
    code: 'ZA',
    name: 'South Africa',
    currency: 'ZAR',
    currencySymbol: 'R',
    flagEmoji: '🇿🇦',
    dialCode: '+27',
    defaultProviders: ['flutterwave', 'paystack', 'google_pay', 'apple_pay', 'cash_on_delivery', 'manual_bank_transfer']
  },
  ET: {
    code: 'ET',
    name: 'Ethiopia (ኢትዮጵያ)',
    currency: 'ETB',
    currencySymbol: 'Br',
    flagEmoji: '🇪🇹',
    dialCode: '+251',
    defaultProviders: ['paynow', 'chapa', 'cash_on_delivery', 'manual_bank_transfer']
  },
  NG: {
    code: 'NG',
    name: 'Nigeria',
    currency: 'NGN',
    currencySymbol: '₦',
    flagEmoji: '🇳🇬',
    dialCode: '+234',
    defaultProviders: ['flutterwave', 'paystack', 'google_pay', 'cash_on_delivery']
  },
  KE: {
    code: 'KE',
    name: 'Kenya',
    currency: 'KES',
    currencySymbol: 'KSh',
    flagEmoji: '🇰🇪',
    dialCode: '+254',
    defaultProviders: ['flutterwave', 'google_pay', 'cash_on_delivery']
  },
  GH: {
    code: 'GH',
    name: 'Ghana',
    currency: 'GHS',
    currencySymbol: 'GH₵',
    flagEmoji: '🇬🇭',
    dialCode: '+233',
    defaultProviders: ['flutterwave', 'paystack', 'google_pay', 'cash_on_delivery']
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    currency: 'GBP',
    currencySymbol: '£',
    flagEmoji: '🇬🇧',
    dialCode: '+44',
    defaultProviders: ['dlocal', 'google_pay', 'apple_pay', 'flutterwave']
  },
  US: {
    code: 'US',
    name: 'United States & Global',
    currency: 'USD',
    currencySymbol: '$',
    flagEmoji: '🇺🇸',
    dialCode: '+1',
    defaultProviders: ['dlocal', 'google_pay', 'apple_pay', 'flutterwave']
  }
};

export interface UnifiedPaymentOption {
  id: UnifiedProviderId;
  name: string;
  shortName: string;
  category: 'CARD' | 'MOBILE_MONEY' | 'BANK' | 'WALLET' | 'CASH';
  badge: string;
  supportedCountries: SupportedCountryCode[];
  supportedCurrencies: UnifiedCurrency[];
  supportsApplePay?: boolean;
  supportsGooglePay?: boolean;
  requiresRedirect: boolean;
  requiresProofUpload?: boolean;
  testModeSupported: boolean;
  description: {
    en: string;
    am: string;
  };
  subOptions?: {
    id: string;
    label: string;
    logo?: string;
  }[];
}

export const UNIFIED_PAYMENT_CATALOG: UnifiedPaymentOption[] = [
  {
    id: 'flutterwave',
    name: 'Flutterwave Multi-Payment Gateway',
    shortName: 'Flutterwave',
    category: 'CARD',
    badge: 'Pan-African & Card Rails',
    supportedCountries: ['ZA', 'NG', 'KE', 'GH', 'GB', 'US'],
    supportedCurrencies: ['ZAR', 'NGN', 'KES', 'GHS', 'USD', 'GBP'],
    supportsGooglePay: true,
    supportsApplePay: true,
    requiresRedirect: true,
    testModeSupported: true,
    description: {
      en: 'Pay securely using Visa, Mastercard, Verve, M-Pesa, Mobile Money, and bank accounts across Africa.',
      am: 'በቪዛ፣ ማስተርካርድ፣ ኤም-ፔሳ እና የሞባይል ገንዘብ በአፍሪካ በሙሉ ደህንነቱ በተጠበቀ ሁኔታ ይክፈሉ።'
    },
    subOptions: [
      { id: 'flw_card', label: 'Debit / Credit Card (Visa, Mastercard, Verve)' },
      { id: 'flw_momo', label: 'Mobile Money (M-Pesa, MTN, Airtel)' },
      { id: 'flw_bank', label: 'Direct Bank Transfer / USSD' }
    ]
  },
  {
    id: 'paynow',
    name: 'PayNow Ethiopia (ቴሌብር & CBE Birr)',
    shortName: 'PayNow Ethiopia',
    category: 'MOBILE_MONEY',
    badge: 'Ethiopian Digital Rails',
    supportedCountries: ['ET'],
    supportedCurrencies: ['ETB'],
    requiresRedirect: true,
    testModeSupported: true,
    description: {
      en: 'Instant Ethiopian checkout via Telebirr (ቴሌብር), Commercial Bank of Ethiopia (CBE Birr), and Awash.',
      am: 'በቴሌብር (Telebirr)፣ የኢትዮጵያ ንግድ ባንክ (CBE Birr) እና አዋሽ ባንክ ፈጣን ክፍያ ይፈጽሙ።'
    },
    subOptions: [
      { id: 'telebirr_direct', label: 'Telebirr (ቴሌብር) SuperApp / USSD' },
      { id: 'cbe_birr_direct', label: 'CBE Birr (Commercial Bank of Ethiopia)' },
      { id: 'awash_birr', label: 'Awash Bank Direct Pay' }
    ]
  },
  {
    id: 'chapa',
    name: 'Chapa Financial Technologies',
    shortName: 'Chapa',
    category: 'MOBILE_MONEY',
    badge: 'Ethiopian Gateway',
    supportedCountries: ['ET'],
    supportedCurrencies: ['ETB', 'USD'],
    requiresRedirect: true,
    testModeSupported: true,
    description: {
      en: 'Modern Ethiopian digital payments supporting Telebirr, CBE, Bank of Abyssinia, and cards.',
      am: 'ቴሌብር፣ CBE እና የሀገር ውስጥ ካርዶችን የሚደግፍ ዘመናዊ የኢትዮጵያ ክፍያ ጌትዌይ።'
    },
    subOptions: [
      { id: 'chapa_telebirr', label: 'Telebirr Express' },
      { id: 'chapa_cbe', label: 'CBE Birr Instant' },
      { id: 'chapa_card', label: 'Local Ethiopian Debit Card' }
    ]
  },
  {
    id: 'paystack',
    name: 'Paystack Payment Gateway',
    shortName: 'Paystack',
    category: 'CARD',
    badge: 'Stripe for Africa',
    supportedCountries: ['ZA', 'NG', 'GH', 'KE'],
    supportedCurrencies: ['ZAR', 'NGN', 'GHS', 'KES'],
    supportsApplePay: true,
    requiresRedirect: true,
    testModeSupported: true,
    description: {
      en: 'Instant cards, Ozow Instant EFT, Capitec Pay, and Apple Pay checkout.',
      am: 'በካርድ፣ Ozow ፈጣን EFT፣ Capitec Pay እና Apple Pay ክፍያ ይፈጽሙ።'
    },
    subOptions: [
      { id: 'paystack_card', label: 'Card Payment (3D Secure)' },
      { id: 'paystack_ozow', label: 'Ozow Instant EFT (South Africa)' },
      { id: 'paystack_capitec', label: 'Capitec Pay' }
    ]
  },
  {
    id: 'dlocal',
    name: 'dLocal Cross-Border Emerging Markets',
    shortName: 'dLocal',
    category: 'CARD',
    badge: 'International & Multi-Market',
    supportedCountries: ['ZA', 'GB', 'US', 'NG', 'KE'],
    supportedCurrencies: ['ZAR', 'USD', 'GBP', 'NGN', 'KES'],
    supportsGooglePay: true,
    supportsApplePay: true,
    requiresRedirect: true,
    testModeSupported: true,
    description: {
      en: 'One dLocal connection for global cross-border transactions, alternative payment methods, and international cards.',
      am: 'ለአለም አቀፍ ካርዶች እና የውጭ አገር ክፍያዎች አስተማማኝ የአለም አቀፍ ጌትዌይ።'
    }
  },
  {
    id: 'fastpay',
    name: 'FastPay Digital Wallet',
    shortName: 'FastPay',
    category: 'WALLET',
    badge: 'Regional Mobile Wallet',
    supportedCountries: ['ZA', 'GB', 'US'],
    supportedCurrencies: ['USD', 'GBP', 'ZAR'],
    requiresRedirect: true,
    testModeSupported: true,
    description: {
      en: 'Fast 1-tap mobile wallet payment with instant PIN authorization.',
      am: 'በአንድ ጠቅታ ፈጣን የሞባይል ዋሌት ክፍያ በደህንነት ፒን ኮድ።'
    }
  },
  {
    id: 'google_pay',
    name: 'Google Pay',
    shortName: 'Google Pay',
    category: 'WALLET',
    badge: 'Instant 1-Click Pay',
    supportedCountries: ['ZA', 'NG', 'KE', 'GH', 'GB', 'US'],
    supportedCurrencies: ['ZAR', 'NGN', 'KES', 'GHS', 'GBP', 'USD'],
    requiresRedirect: false,
    testModeSupported: true,
    description: {
      en: 'Fast, secure checkout using cards saved to your Google Account.',
      am: 'በጉግል አካውንትዎ በተቀመጡ ካርዶች አማካኝነት በአንድ ጠቅታ በፍጥነት ይክፈሉ።'
    }
  },
  {
    id: 'apple_pay',
    name: 'Apple Pay',
    shortName: 'Apple Pay',
    category: 'WALLET',
    badge: 'Touch / Face ID',
    supportedCountries: ['ZA', 'GB', 'US'],
    supportedCurrencies: ['ZAR', 'GBP', 'USD'],
    requiresRedirect: false,
    testModeSupported: true,
    description: {
      en: 'Seamless payment using Apple Wallet, Touch ID, or Face ID on Apple devices.',
      am: 'በአፕል ዋሌት፣ በጣት አሻራ ወይም በFace ID ፈጣንና ደህንነቱ የተጠበቀ ክፍያ።'
    }
  },
  {
    id: 'cash_on_delivery',
    name: 'Cash on Delivery (COD)',
    shortName: 'Cash on Delivery',
    category: 'CASH',
    badge: 'Pay at Doorstep',
    supportedCountries: ['ZA', 'ET', 'NG', 'KE', 'GH'],
    supportedCurrencies: ['ZAR', 'ETB', 'NGN', 'KES', 'GHS'],
    requiresRedirect: false,
    testModeSupported: true,
    description: {
      en: 'Pay exact cash directly to the courier rider upon delivery handover.',
      am: 'ትዕዛዝዎ ሲደርስዎት ጥሬ ገንዘብ በቀጥታ ለአሽከርካሪው ይክፈሉ።'
    }
  },
  {
    id: 'manual_bank_transfer',
    name: 'Direct Bank Transfer / Proof Upload',
    shortName: 'Bank Transfer',
    category: 'BANK',
    badge: 'Official Bank Rails',
    supportedCountries: ['ZA', 'ET', 'NG', 'KE', 'GH', 'GB', 'US'],
    supportedCurrencies: ['ZAR', 'ETB', 'NGN', 'KES', 'GHS', 'GBP', 'USD'],
    requiresRedirect: false,
    requiresProofUpload: true,
    testModeSupported: true,
    description: {
      en: 'Transfer directly to merchant business account and upload bank slip / reference.',
      am: 'ቀጥታ ወደ ነጋዴው የባንክ ሂሳብ ያስተላልፉ እና የክፍያ ደረሰኙን ስቀሉ።'
    }
  }
];

export interface UnifiedCommissionBreakdown {
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  platformFeePercentage: number;
  merchantPayable: number;
  riderEarning: number;
  riderSharePercentage: number;
  customerTotal: number;
  currency: UnifiedCurrency;
  currencySymbol: string;
}

export function calculateUnifiedCommissions(params: {
  subtotal: number;
  deliveryFee: number;
  countryCode: SupportedCountryCode;
  businessType?: string;
  tip?: number;
}): UnifiedCommissionBreakdown {
  const { subtotal, deliveryFee, countryCode, businessType = 'RESTAURANT', tip = 0 } = params;
  const country = UNIFIED_COUNTRIES[countryCode] || UNIFIED_COUNTRIES.ZA;

  // Standard marketplace rates:
  // Restaurant: 12% commission, Rider gets 85% of delivery fee
  // Shop / Groceries: 8% commission, Rider gets 80% of delivery fee
  const isShop = businessType === 'SHOP' || businessType === 'GROCERY';
  const feePct = isShop ? 8 : 12;
  const riderSharePct = isShop ? 80 : 85;
  const fixedServiceFee = country.currency === 'ETB' ? 15 : country.currency === 'ZAR' ? 3.5 : 0.5;

  const platformFee = Number(((subtotal * (feePct / 100)) + fixedServiceFee).toFixed(2));
  const merchantPayable = Number(Math.max(0, subtotal - platformFee).toFixed(2));
  const riderEarning = Number(((deliveryFee * (riderSharePct / 100)) + tip).toFixed(2));
  const customerTotal = Number((subtotal + deliveryFee + tip).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee: Number(deliveryFee.toFixed(2)),
    platformFee,
    platformFeePercentage: feePct,
    merchantPayable,
    riderEarning,
    riderSharePercentage: riderSharePct,
    customerTotal,
    currency: country.currency,
    currencySymbol: country.currencySymbol
  };
}

export function filterPaymentOptionsForCountry(
  countryCode: SupportedCountryCode,
  businessAcceptsCOD: boolean = true
): UnifiedPaymentOption[] {
  return UNIFIED_PAYMENT_CATALOG.filter(opt => {
    if (!opt.supportedCountries.includes(countryCode)) return false;
    if (opt.id === 'cash_on_delivery' && !businessAcceptsCOD) return false;
    return true;
  });
}
