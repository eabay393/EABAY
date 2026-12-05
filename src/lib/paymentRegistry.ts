/**
 * TWSVRE / EABAY Payment Registry & Provider Architecture
 * 
 * Comprehensive African Market Payment Configuration & Validation Engine
 * Supports: CARD, CASH, BANK_TRANSFER, KAZANG, FNB, MOBILE_MONEY, and Regional African Providers.
 */

// ============================================================================
// Types & Interfaces
// ============================================================================

export type PaymentMethodType = 
  | 'CARD' 
  | 'CASH' 
  | 'BANK_TRANSFER' 
  | 'KAZANG' 
  | 'FNB' 
  | 'MOBILE_MONEY' 
  | 'WALLET' 
  | 'QR' 
  | 'MANUAL';

export interface PaymentField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'textarea' | 'select' | 'tel';
  required: boolean;
  placeholder?: string;
  description?: string;
  options?: { label: string; value: string }[];
}

export interface PaymentProvider {
  id: string;
  name: string;
  type: PaymentMethodType;
  category?: 'CARD' | 'CASH' | 'BANK_TRANSFER' | 'KAZANG' | 'FNB' | 'MOBILE_MONEY' | 'WALLET' | 'VOUCHER' | 'MANUAL';
  countries: string[]; // ISO country codes where this is available, or 'GLOBAL' or 'AFRICA_ALL'
  currencies: string[]; // ISO currency codes e.g. ['ZAR'], ['ETB'], ['*'] for all
  requiresProof: boolean;
  description?: string;
  instructions?: string;
  iconName?: string;
  fields: PaymentField[];
  metadata?: Record<string, any>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  message?: string;
  sanitizedData?: Record<string, any>;
}

export interface CardPaymentInput {
  cardNumber: string;
  cardholderName: string;
  expiryMonth?: string | number;
  expiryYear?: string | number;
  expiryDate?: string; // MM/YY or MM/YYYY
  cvv: string;
}

export interface CashPaymentInput {
  orderTotal?: number;
  changeRequested?: number | string;
  instructions?: string;
  currency?: string;
}

export interface BankTransferPaymentInput {
  bankName?: string;
  accountHolder?: string;
  accountNumber?: string;
  branchCode?: string;
  swiftCode?: string;
  paymentReference?: string;
  proofDocumentUrl?: string;
}

export interface KazangPaymentInput {
  merchantId?: string;
  accountHolder?: string;
  voucherPin?: string;
  paymentReference?: string;
  receiptNumber?: string;
}

export interface FnbPaymentInput {
  subType?: 'EWALLET' | 'ACCOUNT_TRANSFER' | 'GEOPAY' | 'FNB_PAY';
  accountNumber?: string;
  accountHolder?: string;
  branchCode?: string;
  cellphoneNumber?: string;
  paymentReference?: string;
  noticeEmailOrPhone?: string;
}

export interface MobileMoneyPaymentInput {
  providerName?: string;
  phoneNumber?: string;
  accountHolder?: string;
  transactionReference?: string;
}

export interface AfricanCountryMarket {
  code: string; // ISO 2-letter
  iso3: string; // ISO 3-letter
  name: string;
  currencyCode: string;
  currencySymbol: string;
  currencyName: string;
  phoneDialCode: string;
  region: 'Southern Africa' | 'East Africa' | 'West Africa' | 'North Africa' | 'Central Africa' | 'Indian Ocean';
  primaryPaymentTypes: PaymentMethodType[];
  popularProviders: string[];
}

// ============================================================================
// Comprehensive African Countries & Currencies Database (All 54 African Nations)
// ============================================================================

export const AFRICAN_MARKETS: Record<string, AfricanCountryMarket> = {
  // Southern Africa
  ZA: {
    code: 'ZA',
    iso3: 'ZAF',
    name: 'South Africa',
    currencyCode: 'ZAR',
    currencySymbol: 'R',
    currencyName: 'South African Rand',
    phoneDialCode: '+27',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'FNB', 'KAZANG'],
    popularProviders: ['card_online', 'cash', 'fnb', 'kazang', 'flash', 'shop_to_shop', 'payfast', 'bank_transfer']
  },
  NA: {
    code: 'NA',
    iso3: 'NAM',
    name: 'Namibia',
    currencyCode: 'NAD',
    currencySymbol: 'N$',
    currencyName: 'Namibian Dollar',
    phoneDialCode: '+264',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'FNB', 'KAZANG'],
    popularProviders: ['card_online', 'cash', 'fnb', 'kazang', 'bank_transfer']
  },
  BW: {
    code: 'BW',
    iso3: 'BWA',
    name: 'Botswana',
    currencyCode: 'BWP',
    currencySymbol: 'P',
    currencyName: 'Botswana Pula',
    phoneDialCode: '+267',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'FNB', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'fnb', 'orange_money', 'bank_transfer']
  },
  SZ: {
    code: 'SZ',
    iso3: 'SWZ',
    name: 'Eswatini',
    currencyCode: 'SZL',
    currencySymbol: 'E',
    currencyName: 'Swazi Lilangeni',
    phoneDialCode: '+268',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'FNB', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'fnb', 'mtn_momo', 'bank_transfer']
  },
  LS: {
    code: 'LS',
    iso3: 'LSO',
    name: 'Lesotho',
    currencyCode: 'LSL',
    currencySymbol: 'M',
    currencyName: 'Lesotho Loti',
    phoneDialCode: '+266',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'FNB', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'fnb', 'mpesa', 'bank_transfer']
  },
  ZM: {
    code: 'ZM',
    iso3: 'ZMB',
    name: 'Zambia',
    currencyCode: 'ZMW',
    currencySymbol: 'ZK',
    currencyName: 'Zambian Kwacha',
    phoneDialCode: '+260',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'KAZANG', 'FNB', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'kazang', 'fnb', 'mtn_momo', 'airtel_money', 'bank_transfer']
  },
  ZW: {
    code: 'ZW',
    iso3: 'ZWE',
    name: 'Zimbabwe',
    currencyCode: 'ZWG',
    currencySymbol: 'ZiG',
    currencyName: 'Zimbabwe Gold',
    phoneDialCode: '+263',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY', 'KAZANG'],
    popularProviders: ['card_online', 'cash', 'ecocash', 'kazang', 'bank_transfer']
  },
  MZ: {
    code: 'MZ',
    iso3: 'MOZ',
    name: 'Mozambique',
    currencyCode: 'MZN',
    currencySymbol: 'MT',
    currencyName: 'Mozambican Metical',
    phoneDialCode: '+258',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'FNB', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'fnb', 'mpesa', 'bank_transfer']
  },
  AO: {
    code: 'AO',
    iso3: 'AGO',
    name: 'Angola',
    currencyCode: 'AOA',
    currencySymbol: 'Kz',
    currencyName: 'Angolan Kwanza',
    phoneDialCode: '+244',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER'],
    popularProviders: ['card_online', 'cash', 'multicaixa', 'bank_transfer']
  },
  MW: {
    code: 'MW',
    iso3: 'MWI',
    name: 'Malawi',
    currencyCode: 'MWK',
    currencySymbol: 'MK',
    currencyName: 'Malawian Kwacha',
    phoneDialCode: '+265',
    region: 'Southern Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'airtel_money', 'tnm_mpamba', 'bank_transfer']
  },

  // East Africa
  ET: {
    code: 'ET',
    iso3: 'ETH',
    name: 'Ethiopia',
    currencyCode: 'ETB',
    currencySymbol: 'Br',
    currencyName: 'Ethiopian Birr',
    phoneDialCode: '+251',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'telebirr', 'cbe_birr', 'bank_transfer']
  },
  KE: {
    code: 'KE',
    iso3: 'KEN',
    name: 'Kenya',
    currencyCode: 'KES',
    currencySymbol: 'KSh',
    currencyName: 'Kenyan Shilling',
    phoneDialCode: '+254',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mpesa', 'airtel_money', 'bank_transfer']
  },
  TZ: {
    code: 'TZ',
    iso3: 'TZA',
    name: 'Tanzania',
    currencyCode: 'TZS',
    currencySymbol: 'TSh',
    currencyName: 'Tanzanian Shilling',
    phoneDialCode: '+255',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mpesa', 'tigo_pesa', 'airtel_money', 'bank_transfer']
  },
  UG: {
    code: 'UG',
    iso3: 'UGA',
    name: 'Uganda',
    currencyCode: 'UGX',
    currencySymbol: 'USh',
    currencyName: 'Ugandan Shilling',
    phoneDialCode: '+256',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mtn_momo', 'airtel_money', 'bank_transfer']
  },
  RW: {
    code: 'RW',
    iso3: 'RWA',
    name: 'Rwanda',
    currencyCode: 'RWF',
    currencySymbol: 'RF',
    currencyName: 'Rwandan Franc',
    phoneDialCode: '+250',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mtn_momo', 'airtel_money', 'bank_transfer']
  },
  BI: {
    code: 'BI',
    iso3: 'BDI',
    name: 'Burundi',
    currencyCode: 'BIF',
    currencySymbol: 'FBu',
    currencyName: 'Burundian Franc',
    phoneDialCode: '+257',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'lumicash', 'ecocash_bi', 'bank_transfer']
  },
  SS: {
    code: 'SS',
    iso3: 'SSD',
    name: 'South Sudan',
    currencyCode: 'SSP',
    currencySymbol: '£',
    currencyName: 'South Sudanese Pound',
    phoneDialCode: '+211',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mgurush', 'bank_transfer']
  },
  SO: {
    code: 'SO',
    iso3: 'SOM',
    name: 'Somalia',
    currencyCode: 'SOS',
    currencySymbol: 'S',
    currencyName: 'Somali Shilling',
    phoneDialCode: '+252',
    region: 'East Africa',
    primaryPaymentTypes: ['CASH', 'MOBILE_MONEY', 'BANK_TRANSFER'],
    popularProviders: ['cash', 'evc_plus', 'zaad', 'sahal', 'bank_transfer']
  },
  DJ: {
    code: 'DJ',
    iso3: 'DJI',
    name: 'Djibouti',
    currencyCode: 'DJF',
    currencySymbol: 'Fdj',
    currencyName: 'Djiboutian Franc',
    phoneDialCode: '+253',
    region: 'East Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'd_money', 'bank_transfer']
  },
  ER: {
    code: 'ER',
    iso3: 'ERI',
    name: 'Eritrea',
    currencyCode: 'ERN',
    currencySymbol: 'Nfk',
    currencyName: 'Eritrean Nakfa',
    phoneDialCode: '+291',
    region: 'East Africa',
    primaryPaymentTypes: ['CASH', 'BANK_TRANSFER'],
    popularProviders: ['cash', 'bank_transfer']
  },

  // West Africa
  NG: {
    code: 'NG',
    iso3: 'NGA',
    name: 'Nigeria',
    currencyCode: 'NGN',
    currencySymbol: '₦',
    currencyName: 'Nigerian Naira',
    phoneDialCode: '+234',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'WALLET'],
    popularProviders: ['card_online', 'cash', 'paystack', 'flutterwave', 'opay', 'palmpay', 'bank_transfer']
  },
  GH: {
    code: 'GH',
    iso3: 'GHA',
    name: 'Ghana',
    currencyCode: 'GHS',
    currencySymbol: 'GH₵',
    currencyName: 'Ghanaian Cedi',
    phoneDialCode: '+233',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'FNB', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mtn_momo', 'vodafone_cash', 'fnb', 'bank_transfer']
  },
  CI: {
    code: 'CI',
    iso3: 'CIV',
    name: "Côte d'Ivoire",
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+225',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'wave', 'orange_money', 'mtn_momo', 'bank_transfer']
  },
  SN: {
    code: 'SN',
    iso3: 'SEN',
    name: 'Senegal',
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+221',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'wave', 'orange_money', 'free_money', 'bank_transfer']
  },
  CM: {
    code: 'CM',
    iso3: 'CMR',
    name: 'Cameroon',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    currencyName: 'Central African CFA Franc',
    phoneDialCode: '+237',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mtn_momo', 'orange_money', 'bank_transfer']
  },
  BJ: {
    code: 'BJ',
    iso3: 'BEN',
    name: 'Benin',
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+229',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mtn_momo', 'moov_money', 'bank_transfer']
  },
  TG: {
    code: 'TG',
    iso3: 'TGO',
    name: 'Togo',
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+228',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 't_money', 'moov_money', 'bank_transfer']
  },
  BF: {
    code: 'BF',
    iso3: 'BFA',
    name: 'Burkina Faso',
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+226',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'orange_money', 'moov_money', 'bank_transfer']
  },
  ML: {
    code: 'ML',
    iso3: 'MLI',
    name: 'Mali',
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+223',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'orange_money', 'moov_money', 'bank_transfer']
  },
  NE: {
    code: 'NE',
    iso3: 'NER',
    name: 'Niger',
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+227',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'airtel_money', 'alizza', 'bank_transfer']
  },
  GN: {
    code: 'GN',
    iso3: 'GIN',
    name: 'Guinea',
    currencyCode: 'GNF',
    currencySymbol: 'FG',
    currencyName: 'Guinean Franc',
    phoneDialCode: '+224',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'orange_money', 'mtn_momo', 'bank_transfer']
  },
  SL: {
    code: 'SL',
    iso3: 'SLE',
    name: 'Sierra Leone',
    currencyCode: 'SLE',
    currencySymbol: 'Le',
    currencyName: 'Sierra Leonean Leone',
    phoneDialCode: '+232',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'orange_money', 'africell_money', 'bank_transfer']
  },
  LR: {
    code: 'LR',
    iso3: 'LBR',
    name: 'Liberia',
    currencyCode: 'LRD',
    currencySymbol: 'L$',
    currencyName: 'Liberian Dollar',
    phoneDialCode: '+231',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'lonestar_mtn', 'orange_money', 'bank_transfer']
  },
  GM: {
    code: 'GM',
    iso3: 'GMB',
    name: 'Gambia',
    currencyCode: 'GMD',
    currencySymbol: 'D',
    currencyName: 'Gambian Dalasi',
    phoneDialCode: '+220',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'africell_money', 'qmoney', 'bank_transfer']
  },
  GW: {
    code: 'GW',
    iso3: 'GNB',
    name: 'Guinea-Bissau',
    currencyCode: 'XOF',
    currencySymbol: 'CFA',
    currencyName: 'West African CFA Franc',
    phoneDialCode: '+245',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'orange_money', 'mtn_momo', 'bank_transfer']
  },
  CV: {
    code: 'CV',
    iso3: 'CPV',
    name: 'Cabo Verde',
    currencyCode: 'CVE',
    currencySymbol: '$',
    currencyName: 'Cape Verdean Escudo',
    phoneDialCode: '+238',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER'],
    popularProviders: ['card_online', 'cash', 'vinte4', 'bank_transfer']
  },
  MR: {
    code: 'MR',
    iso3: 'MRT',
    name: 'Mauritania',
    currencyCode: 'MRU',
    currencySymbol: 'UM',
    currencyName: 'Mauritanian Ouguiya',
    phoneDialCode: '+222',
    region: 'West Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'WALLET'],
    popularProviders: ['card_online', 'cash', 'bankily', 'masrivi', 'bank_transfer']
  },

  // North Africa
  EG: {
    code: 'EG',
    iso3: 'EGY',
    name: 'Egypt',
    currencyCode: 'EGP',
    currencySymbol: 'E£',
    currencyName: 'Egyptian Pound',
    phoneDialCode: '+20',
    region: 'North Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'WALLET'],
    popularProviders: ['card_online', 'cash', 'fawry', 'vodafone_cash', 'instapay', 'bank_transfer']
  },
  MA: {
    code: 'MA',
    iso3: 'MAR',
    name: 'Morocco',
    currencyCode: 'MAD',
    currencySymbol: 'DH',
    currencyName: 'Moroccan Dirham',
    phoneDialCode: '+212',
    region: 'North Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER'],
    popularProviders: ['card_online', 'cash', 'cmi', 'wafacash', 'bank_transfer']
  },
  DZ: {
    code: 'DZ',
    iso3: 'DZA',
    name: 'Algeria',
    currencyCode: 'DZD',
    currencySymbol: 'DA',
    currencyName: 'Algerian Dinar',
    phoneDialCode: '+213',
    region: 'North Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER'],
    popularProviders: ['card_online', 'cash', 'baridimob', 'bank_transfer']
  },
  TN: {
    code: 'TN',
    iso3: 'TUN',
    name: 'Tunisia',
    currencyCode: 'TND',
    currencySymbol: 'DT',
    currencyName: 'Tunisian Dinar',
    phoneDialCode: '+216',
    region: 'North Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'WALLET'],
    popularProviders: ['card_online', 'cash', 'flouci', 'd17', 'bank_transfer']
  },
  LY: {
    code: 'LY',
    iso3: 'LBY',
    name: 'Libya',
    currencyCode: 'LYD',
    currencySymbol: 'LD',
    currencyName: 'Libyan Dinar',
    phoneDialCode: '+218',
    region: 'North Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'WALLET'],
    popularProviders: ['card_online', 'cash', 'sadad', 'moamalat', 'bank_transfer']
  },
  SD: {
    code: 'SD',
    iso3: 'SDN',
    name: 'Sudan',
    currencyCode: 'SDG',
    currencySymbol: 'SDG',
    currencyName: 'Sudanese Pound',
    phoneDialCode: '+249',
    region: 'North Africa',
    primaryPaymentTypes: ['CASH', 'BANK_TRANSFER', 'WALLET'],
    popularProviders: ['cash', 'bankak', 'bank_transfer']
  },

  // Central Africa & Indian Ocean
  CD: {
    code: 'CD',
    iso3: 'COD',
    name: 'DR Congo',
    currencyCode: 'CDF',
    currencySymbol: 'FC',
    currencyName: 'Congolese Franc',
    phoneDialCode: '+243',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mpesa', 'airtel_money', 'orange_money', 'bank_transfer']
  },
  CG: {
    code: 'CG',
    iso3: 'COG',
    name: 'Congo Republic',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    currencyName: 'Central African CFA Franc',
    phoneDialCode: '+242',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mtn_momo', 'airtel_money', 'bank_transfer']
  },
  GA: {
    code: 'GA',
    iso3: 'GAB',
    name: 'Gabon',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    currencyName: 'Central African CFA Franc',
    phoneDialCode: '+241',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'airtel_money', 'moov_money', 'bank_transfer']
  },
  TD: {
    code: 'TD',
    iso3: 'TCD',
    name: 'Chad',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    currencyName: 'Central African CFA Franc',
    phoneDialCode: '+235',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'airtel_money', 'moov_money', 'bank_transfer']
  },
  CF: {
    code: 'CF',
    iso3: 'CAF',
    name: 'Central African Republic',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    currencyName: 'Central African CFA Franc',
    phoneDialCode: '+236',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'orange_money', 'bank_transfer']
  },
  GQ: {
    code: 'GQ',
    iso3: 'GNQ',
    name: 'Equatorial Guinea',
    currencyCode: 'XAF',
    currencySymbol: 'FCFA',
    currencyName: 'Central African CFA Franc',
    phoneDialCode: '+240',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER'],
    popularProviders: ['card_online', 'cash', 'bank_transfer']
  },
  MU: {
    code: 'MU',
    iso3: 'MUS',
    name: 'Mauritius',
    currencyCode: 'MUR',
    currencySymbol: '₨',
    currencyName: 'Mauritian Rupee',
    phoneDialCode: '+230',
    region: 'Indian Ocean',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'WALLET'],
    popularProviders: ['card_online', 'cash', 'juice_mcb', 'myt_money', 'bank_transfer']
  },
  SC: {
    code: 'SC',
    iso3: 'SYC',
    name: 'Seychelles',
    currencyCode: 'SCR',
    currencySymbol: 'SR',
    currencyName: 'Seychellois Rupee',
    phoneDialCode: '+248',
    region: 'Indian Ocean',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER'],
    popularProviders: ['card_online', 'cash', 'bank_transfer']
  },
  MG: {
    code: 'MG',
    iso3: 'MDG',
    name: 'Madagascar',
    currencyCode: 'MGA',
    currencySymbol: 'Ar',
    currencyName: 'Malagasy Ariary',
    phoneDialCode: '+261',
    region: 'Indian Ocean',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'mvola', 'orange_money', 'airtel_money', 'bank_transfer']
  },
  KM: {
    code: 'KM',
    iso3: 'COM',
    name: 'Comoros',
    currencyCode: 'KMF',
    currencySymbol: 'CF',
    currencyName: 'Comorian Franc',
    phoneDialCode: '+269',
    region: 'Indian Ocean',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER', 'MOBILE_MONEY'],
    popularProviders: ['card_online', 'cash', 'huri_money', 'bank_transfer']
  },
  ST: {
    code: 'ST',
    iso3: 'STP',
    name: 'São Tomé and Príncipe',
    currencyCode: 'STN',
    currencySymbol: 'Db',
    currencyName: 'São Tomé and Príncipe Dobra',
    phoneDialCode: '+239',
    region: 'Central Africa',
    primaryPaymentTypes: ['CARD', 'CASH', 'BANK_TRANSFER'],
    popularProviders: ['card_online', 'cash', 'bank_transfer']
  }
};

// ============================================================================
// Core Payment Providers Specification
// ============================================================================

export const PAYMENT_PROVIDERS: PaymentProvider[] = [
  // 1. CARD (Online Visa / Mastercard / UnionPay / Verve)
  {
    id: 'card_online',
    name: 'Credit / Debit Card',
    type: 'CARD',
    category: 'CARD',
    countries: ['GLOBAL', 'AFRICA_ALL'],
    currencies: ['*'],
    requiresProof: false,
    description: 'Instant & secure online card processing (Visa, Mastercard, Verve, UnionPay).',
    fields: [
      { name: 'cardNumber', label: 'Card Number', type: 'text', required: true, placeholder: '4000 1234 5678 9010' },
      { name: 'cardholderName', label: 'Cardholder Name', type: 'text', required: true, placeholder: 'JOHN DOE' },
      { name: 'expiryDate', label: 'Expiry Date (MM/YY)', type: 'text', required: true, placeholder: 'MM/YY' },
      { name: 'cvv', label: 'CVV / CVC', type: 'text', required: true, placeholder: '123' }
    ]
  },

  // 2. CASH (Cash on Delivery or Collection)
  {
    id: 'cash',
    name: 'Cash on Delivery / Pickup',
    type: 'CASH',
    category: 'CASH',
    countries: ['GLOBAL', 'AFRICA_ALL'],
    currencies: ['*'],
    requiresProof: false,
    description: 'Pay with physical cash upon receiving your order or collecting in-store.',
    fields: [
      { 
        name: 'changeRequested', 
        label: 'Change required for note (e.g. R200, 1000 ETB, 5000 NGN)', 
        type: 'number', 
        required: false,
        placeholder: 'Amount note you will pay with' 
      },
      { 
        name: 'instructions', 
        label: 'Cash Handling Instructions', 
        type: 'textarea', 
        required: false,
        placeholder: 'Any instructions for driver or counter staff' 
      }
    ]
  },

  // 3. BANK TRANSFER / EFT
  {
    id: 'bank_transfer',
    name: 'Direct Bank Transfer / EFT',
    type: 'BANK_TRANSFER',
    category: 'BANK_TRANSFER',
    countries: ['GLOBAL', 'AFRICA_ALL'],
    currencies: ['*'],
    requiresProof: true,
    description: 'Transfer funds directly to the business bank account with proof of payment.',
    instructions: 'Please make a transfer using the bank details below and attach or enter the payment reference number.',
    fields: [
      { name: 'bankName', label: 'Bank Name', type: 'text', required: true, placeholder: 'e.g. Standard Bank, CBE, Zenith, Equity' },
      { name: 'accountHolder', label: 'Account Holder Name', type: 'text', required: true, placeholder: 'e.g. EABAY Merchant Store' },
      { name: 'accountNumber', label: 'Account Number / IBAN', type: 'text', required: true, placeholder: 'Account Number' },
      { name: 'branchCode', label: 'Branch / Sort Code', type: 'text', required: false, placeholder: 'e.g. 051001 or Swift' },
      { name: 'instructions', label: 'Payment Reference Instructions', type: 'textarea', required: false }
    ]
  },

  // 4. KAZANG (Southern Africa voucher & merchant terminal network)
  {
    id: 'kazang',
    name: 'Kazang Merchant / Voucher',
    type: 'KAZANG',
    category: 'KAZANG',
    countries: ['ZA', 'ZM', 'NA', 'BW', 'ZW'],
    currencies: ['ZAR', 'ZMW', 'NAD', 'BWP', 'ZWG'],
    requiresProof: true,
    description: 'Pay via any Kazang terminal, Kazang Pay POS, or prepaid Kazang voucher.',
    instructions: 'Purchase a Kazang voucher or pay at any Kazang terminal merchant. Enter your 16-20 digit voucher PIN or transaction reference.',
    fields: [
      { name: 'merchantId', label: 'Kazang Merchant / Terminal ID', type: 'text', required: true, placeholder: 'e.g. KZ-789210' },
      { name: 'accountHolder', label: 'Registered Kazang Business Name', type: 'text', required: true, placeholder: 'e.g. Mama Africa Express' },
      { name: 'instructions', label: 'Terminal / Voucher Instructions', type: 'textarea', required: false, placeholder: 'Tell customer to quote merchant ID at terminal' }
    ]
  },

  // 5. FNB (First National Bank: eWallet, Geopay, and Direct Account EFT)
  {
    id: 'fnb',
    name: 'FNB (eWallet & Account Transfer)',
    type: 'FNB',
    category: 'FNB',
    countries: ['ZA', 'NA', 'BW', 'SZ', 'LS', 'MZ', 'ZM', 'GH'],
    currencies: ['ZAR', 'NAD', 'BWP', 'SZL', 'LSL', 'MZN', 'ZMW', 'GHS'],
    requiresProof: true,
    description: 'Pay via FNB eWallet cellphone payment, FNB Pay, or direct FNB account transfer.',
    instructions: 'Send money to our FNB cellphone number via eWallet or make a direct transfer to our FNB account. Universal branch code is 250655.',
    fields: [
      { name: 'accountHolder', label: 'FNB Account Holder / Contact', type: 'text', required: true, placeholder: 'e.g. Golden Spoon Eatery' },
      { name: 'accountNumber', label: 'FNB Account or Cellphone Number (eWallet)', type: 'text', required: true, placeholder: '10-digit account or 082 123 4567' },
      { name: 'branchCode', label: 'FNB Branch Code (Default: 250655)', type: 'text', required: false, placeholder: '250655' },
      { name: 'instructions', label: 'eWallet / Banking Notes', type: 'textarea', required: false, placeholder: 'e.g. Use Order Number as eWallet reference' }
    ]
  },

  // 6. FLASH (South Africa & SADC)
  {
    id: 'flash',
    name: 'Flash Network / 1Voucher',
    type: 'MANUAL',
    category: 'VOUCHER',
    countries: ['ZA'],
    currencies: ['ZAR'],
    requiresProof: true,
    description: 'Pay using the Flash merchant network or 1Voucher PIN.',
    fields: [
      { name: 'merchantId', label: 'Flash Merchant / Shop Number', type: 'text', required: true, placeholder: 'Flash Terminal No' },
      { name: 'accountHolder', label: 'Flash Account Holder', type: 'text', required: true },
      { name: 'instructions', label: 'Flash Instructions', type: 'textarea', required: false }
    ]
  },

  // 7. SHOP TO SHOP (South Africa trader network)
  {
    id: 'shop_to_shop',
    name: 'Shop to Shop Transfer',
    type: 'MANUAL',
    category: 'WALLET',
    countries: ['ZA'],
    currencies: ['ZAR'],
    requiresProof: true,
    description: 'Instant trader-to-trader wallet transfer on the Shop to Shop network.',
    fields: [
      { name: 'merchantId', label: 'Shop to Shop Trader ID', type: 'text', required: true, placeholder: 'S2S-100234' },
      { name: 'accountHolder', label: 'Shop Owner Name', type: 'text', required: true },
      { name: 'instructions', label: 'Payment Instructions', type: 'textarea', required: false }
    ]
  },

  // 8. 1VOUCHER / 1FORYOU (South Africa)
  {
    id: '1voucher',
    name: '1Voucher / 1ForYou PIN',
    type: 'MANUAL',
    category: 'VOUCHER',
    countries: ['ZA'],
    currencies: ['ZAR'],
    requiresProof: true,
    description: 'Pay instantly using a 16-digit 1Voucher / 1ForYou PIN bought at Shoprite, Checkers, Flash, or Pep.',
    instructions: 'Enter your 16-digit 1Voucher PIN or send the voucher deposit slip to our store WhatsApp line.',
    fields: [
      { name: 'voucherPin', label: '16-Digit 1Voucher PIN', type: 'text', required: true, placeholder: 'XXXX-XXXX-XXXX-XXXX' },
      { name: 'accountHolder', label: 'Customer Name / Contact', type: 'text', required: true, placeholder: 'Your Name' },
      { name: 'instructions', label: 'Voucher Notes', type: 'textarea', required: false }
    ]
  },

  // 9. OZOW INSTANT EFT (South Africa)
  {
    id: 'ozow',
    name: 'Ozow Instant EFT',
    type: 'BANK_TRANSFER',
    category: 'BANK_TRANSFER',
    countries: ['ZA'],
    currencies: ['ZAR'],
    requiresProof: false,
    description: 'Instant and automated bank EFT from Capitec, FNB, Standard Bank, Absa, Nedbank, and TymeBank.',
    instructions: 'Pay instantly through your mobile banking application with real-time settlement.',
    fields: [
      { name: 'bankName', label: 'Your Bank', type: 'select', required: true, options: [
        { label: 'Capitec Bank', value: 'capitec' },
        { label: 'FNB / RMB', value: 'fnb' },
        { label: 'Standard Bank', value: 'standard_bank' },
        { label: 'Absa Bank', value: 'absa' },
        { label: 'Nedbank', value: 'nedbank' },
        { label: 'TymeBank', value: 'tymebank' },
        { label: 'Investec', value: 'investec' },
        { label: 'Discovery Bank', value: 'discovery' }
      ]}
    ]
  },

  // 10. PAYFAST (South Africa)
  {
    id: 'payfast',
    name: 'PayFast South Africa',
    type: 'CARD',
    category: 'CARD',
    countries: ['ZA'],
    currencies: ['ZAR'],
    requiresProof: false,
    description: 'Secure instant card, Instant EFT, Masterpass and debit payment gateway.',
    fields: [
      { name: 'merchantId', label: 'PayFast Merchant ID', type: 'text', required: true },
      { name: 'merchantKey', label: 'PayFast Merchant Key', type: 'text', required: true }
    ]
  },

  // 9. M-PESA (Safaricom / Vodacom - Kenya, Tanzania, Mozambique, Lesotho, DRC, Egypt, Ghana)
  {
    id: 'mpesa',
    name: 'M-Pesa Mobile Money',
    type: 'MOBILE_MONEY',
    category: 'MOBILE_MONEY',
    countries: ['KE', 'TZ', 'UG', 'MZ', 'LS', 'EG', 'GH', 'CD'],
    currencies: ['KES', 'TZS', 'UGX', 'MZN', 'LSL', 'EGP', 'GHS', 'CDF'],
    requiresProof: true,
    description: 'Pay instantly with Safaricom / Vodacom M-Pesa Buy Goods Till or Paybill.',
    instructions: 'Go to Lipa na M-Pesa -> Buy Goods / Paybill. Enter Till number and transaction amount, then enter the M-Pesa code.',
    fields: [
      { name: 'merchantId', label: 'Till / Paybill Number', type: 'text', required: true, placeholder: 'e.g. 522123' },
      { name: 'accountHolder', label: 'Business Registered Name', type: 'text', required: true, placeholder: 'Store Name' },
      { name: 'accountNumber', label: 'Account Number (If Paybill)', type: 'text', required: false, placeholder: 'Account Number' },
      { name: 'instructions', label: 'M-Pesa Instructions', type: 'textarea', required: false }
    ]
  },

  // 10. TELEBIRR (Ethiopia - Ethio Telecom)
  {
    id: 'telebirr',
    name: 'telebirr (ቴሌብር)',
    type: 'MOBILE_MONEY',
    category: 'MOBILE_MONEY',
    countries: ['ET'],
    currencies: ['ETB'],
    requiresProof: true,
    description: 'Pay seamlessly with Ethio Telecom telebirr super-app / merchant QR.',
    instructions: 'Send payment to our registered telebirr mobile number or merchant ID. Enter the transaction reference code received via SMS.',
    fields: [
      { name: 'merchantId', label: 'telebirr Shortcode / Merchant Phone', type: 'text', required: true, placeholder: 'e.g. 0911XXXXXX or Shortcode' },
      { name: 'accountHolder', label: 'Registered Business Name', type: 'text', required: true, placeholder: 'Business name in telebirr' },
      { name: 'instructions', label: 'telebirr Payment Notes', type: 'textarea', required: false }
    ]
  },

  // 11. CBE BIRR (Ethiopia - Commercial Bank of Ethiopia)
  {
    id: 'cbe_birr',
    name: 'CBE Birr / CBE Mobile',
    type: 'MOBILE_MONEY',
    category: 'MOBILE_MONEY',
    countries: ['ET'],
    currencies: ['ETB'],
    requiresProof: true,
    description: 'Commercial Bank of Ethiopia CBE Birr or direct CBE account transfer.',
    instructions: 'Make a transfer to our CBE Birr number or CBE Account (1000XXXXXXXX). Provide the transaction confirmation code.',
    fields: [
      { name: 'accountNumber', label: 'CBE Account / Till Number', type: 'text', required: true, placeholder: '1000XXXXXXXX or Till' },
      { name: 'accountHolder', label: 'Account Holder Name', type: 'text', required: true, placeholder: 'CBE Account Name' },
      { name: 'instructions', label: 'CBE Payment Instructions', type: 'textarea', required: false }
    ]
  },

  // 12. MTN MOMO (Mobile Money - Uganda, Ghana, Rwanda, Nigeria, Ivory Coast, Cameroon, Benin, Zambia, Eswatini)
  {
    id: 'mtn_momo',
    name: 'MTN Mobile Money (MoMo)',
    type: 'MOBILE_MONEY',
    category: 'MOBILE_MONEY',
    countries: ['UG', 'GH', 'RW', 'NG', 'CI', 'CM', 'BJ', 'ZM', 'SZ', 'CG', 'GW'],
    currencies: ['UGX', 'GHS', 'RWF', 'NGN', 'XOF', 'XAF', 'ZMW', 'SZL'],
    requiresProof: true,
    description: 'Pay instantly via MTN Mobile Money MoMo merchant code or phone transfer.',
    fields: [
      { name: 'merchantId', label: 'MTN MoMo Merchant Code / Phone', type: 'text', required: true, placeholder: 'e.g. *165*3#' },
      { name: 'accountHolder', label: 'Registered Merchant Name', type: 'text', required: true },
      { name: 'instructions', label: 'MoMo Instructions', type: 'textarea', required: false }
    ]
  },

  // 13. WAVE (Senegal & Côte d'Ivoire)
  {
    id: 'wave',
    name: 'Wave Mobile Money',
    type: 'MOBILE_MONEY',
    category: 'MOBILE_MONEY',
    countries: ['SN', 'CI'],
    currencies: ['XOF'],
    requiresProof: true,
    description: 'Wave QR code scan or direct transfer with zero fees.',
    fields: [
      { name: 'merchantId', label: 'Wave Merchant Phone / QR Link', type: 'text', required: true, placeholder: '+221 77 XXX XX XX' },
      { name: 'accountHolder', label: 'Business Name on Wave', type: 'text', required: true },
      { name: 'instructions', label: 'Instructions for Wave User', type: 'textarea', required: false }
    ]
  },

  // 14. ORANGE MONEY (West & Central Africa, Egypt, Botswana)
  {
    id: 'orange_money',
    name: 'Orange Money',
    type: 'MOBILE_MONEY',
    category: 'MOBILE_MONEY',
    countries: ['SN', 'CI', 'CM', 'ML', 'BF', 'GN', 'BW', 'MG', 'CD', 'CF', 'SL', 'LR'],
    currencies: ['XOF', 'XAF', 'GNF', 'BWP', 'MGA', 'CDF', 'SLE', 'LRD'],
    requiresProof: true,
    description: 'Orange Money merchant payment or direct transfer.',
    fields: [
      { name: 'merchantId', label: 'Orange Money Code / Phone', type: 'text', required: true },
      { name: 'accountHolder', label: 'Orange Money Merchant Name', type: 'text', required: true },
      { name: 'instructions', label: 'Instructions', type: 'textarea', required: false }
    ]
  },

  // 15. PAYSTACK (Nigeria & Ghana)
  {
    id: 'paystack',
    name: 'Paystack Multi-Payment',
    type: 'CARD',
    category: 'CARD',
    countries: ['NG', 'GH'],
    currencies: ['NGN', 'GHS', 'USD'],
    requiresProof: false,
    description: 'Instant card, Apple Pay, USSD, and bank transfer via Paystack.',
    fields: [
      { name: 'email', label: 'Billing Email Address', type: 'text', required: true, placeholder: 'name@example.com' }
    ]
  },

  // 16. FASTPAY (South Africa Fast Checkout)
  {
    id: 'fastpay',
    name: 'FastPay Instant',
    type: 'WALLET',
    category: 'WALLET',
    countries: ['ZA'],
    currencies: ['ZAR'],
    requiresProof: false,
    description: 'Ultra-fast checkout in under 10 seconds with bank app push notification or stored wallet.',
    fields: [
      { name: 'cellphoneNumber', label: 'FastPay Registered Cellphone / ID', type: 'tel', required: true, placeholder: 'e.g. 082 123 4567 or Phone' }
    ]
  },

  // 17. CHAPA (Ethiopia National Payment Gateway: Telebirr, CBE Birr, Awash, Card)
  {
    id: 'chapa',
    name: 'Chapa Ethiopia (ቴሌብር / CBE Birr / Awash / Card)',
    type: 'MOBILE_MONEY',
    category: 'MOBILE_MONEY',
    countries: ['ET'],
    currencies: ['ETB', 'USD'],
    requiresProof: false,
    description: 'Ethiopia’s leading digital gateway. Pay with telebirr, CBE Birr, Awash Bank, or Visa/Mastercard.',
    fields: [
      { name: 'channel', label: 'Payment Channel', type: 'select', required: true, options: [
        { label: 'telebirr (ቴሌብር) Instant', value: 'telebirr' },
        { label: 'CBE Birr / Commercial Bank', value: 'cbebirr' },
        { label: 'Awash Bank Direct', value: 'awash' },
        { label: 'Ethiopian Birr Card (Visa/Mastercard)', value: 'card' }
      ]},
      { name: 'phone', label: 'Payer Phone Number', type: 'tel', required: true, placeholder: '0911XXXXXX' }
    ]
  },

  // 18. GOOGLE PAY (South Africa Digital Wallet)
  {
    id: 'google_pay',
    name: 'Google Pay',
    type: 'WALLET',
    category: 'WALLET',
    countries: ['ZA'],
    currencies: ['ZAR', 'USD'],
    requiresProof: false,
    description: 'Pay safely and instantly using cards saved in your Google Account without entering numbers.',
    fields: [
      { name: 'googleAccount', label: 'Confirmed Google Wallet Account', type: 'text', required: false, placeholder: 'One-tap authorization' }
    ]
  },

  // 19. PAY NOW (Zimbabwe Multi-Channel EFT/QR)
  {
    id: 'paynow',
    name: 'Pay Now Multi-Channel',
    type: 'CARD',
    category: 'CARD',
    countries: ['ZW'],
    currencies: ['ZWG', 'USD'],
    requiresProof: false,
    description: 'Instant multi-channel payment gateway supporting Instant EFT, EcoCash, OneMoney, and Zimswitch.',
    fields: [
      { name: 'channel', label: 'Channel', type: 'select', required: true, options: [
        { label: 'Instant EFT / Bank Push', value: 'instant_eft' },
        { label: 'EcoCash Mobile Wallet', value: 'ecocash' },
        { label: 'Visa / Mastercard / Zimswitch', value: 'card' }
      ]},
      { name: 'accountIdentifier', label: 'Phone / Account Reference', type: 'text', required: true, placeholder: 'Phone or Bank Account' }
    ]
  },

  // 20. DLOCAL (Cross-Border Emerging Markets Gateway)
  {
    id: 'dlocal',
    name: 'DLocal Cross-Border',
    type: 'CARD',
    category: 'CARD',
    countries: ['NG', 'KE', 'GH'],
    currencies: ['*'],
    requiresProof: false,
    description: 'Seamless cross-border payment gateway connecting emerging African and international payment rails.',
    fields: [
      { name: 'payerCountry', label: 'Your Issuing Country', type: 'text', required: true, placeholder: 'e.g. South Africa, Ethiopia, Kenya' }
    ]
  },

  // 21. FLUTTERWAVE (Pan-African Cards & Mobile Money)
  {
    id: 'flutterwave',
    name: 'Flutterwave (FUTTERAVE)',
    type: 'CARD',
    category: 'CARD',
    countries: ['NG', 'GH', 'KE', 'UG'],
    currencies: ['NGN', 'GHS', 'KES', 'UGX', 'USD'],
    requiresProof: false,
    description: 'Pan-African payments. Supports Visa, Mastercard, Verve, M-Pesa, MTN MoMo, Airtel.',
    fields: [
      { name: 'payerName', label: 'Account Holder Name', type: 'text', required: true, placeholder: 'Full Name' },
      { name: 'mobileMoneyOrCard', label: 'Preferred Method (Card, MoMo, MPesa)', type: 'text', required: true, placeholder: 'Card or Mobile Money Network' }
    ]
  }
];

// ============================================================================
// Core Validation Engine
// ============================================================================

/**
 * Luhn algorithm check for credit/debit cards
 */
export function validateLuhn(cardNumber: string): boolean {
  const cleanNumber = cardNumber.replace(/\D/g, '');
  if (cleanNumber.length < 13 || cleanNumber.length > 19) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = cleanNumber.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanNumber.charAt(i), 10);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Detects card brand from number prefix
 */
export function detectCardBrand(cardNumber: string): 'VISA' | 'MASTERCARD' | 'AMEX' | 'VERVE' | 'DISCOVER' | 'UNKNOWN' {
  const clean = cardNumber.replace(/\D/g, '');
  if (/^4[0-9]{12}(?:[0-9]{3})?$/.test(clean)) return 'VISA';
  if (/^(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}$/.test(clean)) return 'MASTERCARD';
  if (/^3[47][0-9]{13}$/.test(clean)) return 'AMEX';
  if (/^(506[01]|507[89]|6500)[0-9]{12,15}$/.test(clean)) return 'VERVE'; // Nigeria Verve card
  if (/^6(?:011|5[0-9]{2})[0-9]{12}$/.test(clean)) return 'DISCOVER';
  return 'UNKNOWN';
}

/**
 * Validates Card Expiry Date
 */
export function validateExpiry(month: number | string, year: number | string): boolean {
  const m = typeof month === 'string' ? parseInt(month, 10) : month;
  let y = typeof year === 'string' ? parseInt(year, 10) : year;

  if (isNaN(m) || isNaN(y) || m < 1 || m > 12) {
    return false;
  }

  // Handle 2-digit years
  if (y < 100) {
    y += 2000;
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-indexed

  if (y < currentYear) {
    return false;
  }
  if (y === currentYear && m < currentMonth) {
    return false;
  }
  if (y > currentYear + 20) {
    return false; // unreasonable future date
  }

  return true;
}

/**
 * 1. Validate CARD Payment
 */
export function validateCardPayment(input: CardPaymentInput): ValidationResult {
  const errors: Record<string, string> = {};
  const cleanCardNumber = (input.cardNumber || '').replace(/[\s-]/g, '');

  if (!cleanCardNumber) {
    errors.cardNumber = 'Card number is required.';
  } else if (!/^\d{13,19}$/.test(cleanCardNumber)) {
    errors.cardNumber = 'Card number must be between 13 and 19 digits.';
  } else if (!validateLuhn(cleanCardNumber)) {
    errors.cardNumber = 'Invalid card number checksum (Luhn check failed).';
  }

  if (!input.cardholderName || input.cardholderName.trim().length < 2) {
    errors.cardholderName = 'Cardholder name is required (minimum 2 characters).';
  }

  // Handle expiry date (either MM/YY string or separate month/year)
  let month = input.expiryMonth;
  let year = input.expiryYear;

  if (input.expiryDate && (!month || !year)) {
    const parts = input.expiryDate.split(/[\/\.-]/);
    if (parts.length === 2) {
      month = parts[0].trim();
      year = parts[1].trim();
    }
  }

  if (!month || !year) {
    errors.expiryDate = 'Card expiry date is required (MM/YY format).';
  } else if (!validateExpiry(month, year)) {
    errors.expiryDate = 'Card is expired or expiry date is invalid.';
  }

  const cleanCvv = (input.cvv || '').trim();
  const brand = detectCardBrand(cleanCardNumber);
  const expectedCvvLength = brand === 'AMEX' ? 4 : 3;

  if (!cleanCvv) {
    errors.cvv = 'CVV / CVC code is required.';
  } else if (!new RegExp(`^\\d{${expectedCvvLength}}$`).test(cleanCvv)) {
    errors.cvv = `CVV must be ${expectedCvvLength} digits for ${brand === 'UNKNOWN' ? 'this card' : brand}.`;
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    message: isValid ? 'Card details verified successfully.' : 'Please correct the card details above.',
    sanitizedData: isValid ? {
      cardNumberMasked: `•••• •••• •••• ${cleanCardNumber.slice(-4)}`,
      brand,
      cardholderName: input.cardholderName.trim().toUpperCase()
    } : undefined
  };
}

/**
 * 2. Validate CASH Payment
 */
export function validateCashPayment(input: CashPaymentInput, countryCode = 'ZA'): ValidationResult {
  const errors: Record<string, string> = {};

  const orderTotal = Number(input.orderTotal) || 0;
  
  if (orderTotal < 0) {
    errors.orderTotal = 'Order total cannot be negative.';
  }

  if (input.changeRequested !== undefined && input.changeRequested !== '') {
    const change = Number(input.changeRequested);
    if (isNaN(change) || change <= 0) {
      errors.changeRequested = 'Change note amount must be a positive number.';
    } else if (orderTotal > 0 && change < orderTotal) {
      errors.changeRequested = `Change amount (${change}) must be greater than or equal to the order total (${orderTotal}).`;
    }
  }

  // Maximum cash limit checks per currency (anti-theft safety for drivers)
  const market = AFRICAN_MARKETS[countryCode.toUpperCase()];
  const currency = input.currency || market?.currencyCode || 'ZAR';

  const maxCashLimits: Record<string, number> = {
    ZAR: 3000,
    ETB: 15000,
    NGN: 150000,
    KES: 30000,
    GHS: 2500,
    EGP: 8000,
    USD: 200
  };

  const limit = maxCashLimits[currency] || 3000;
  if (orderTotal > limit) {
    errors.orderTotal = `Orders exceeding ${currency} ${limit.toLocaleString()} cannot be paid with Cash on Delivery for driver safety. Please select Card, Bank Transfer, or Mobile Money.`;
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    message: isValid ? 'Cash on delivery accepted.' : 'Invalid cash payment specification.',
    sanitizedData: isValid ? {
      orderTotal,
      changeRequested: input.changeRequested ? Number(input.changeRequested) : undefined,
      instructions: input.instructions?.trim()
    } : undefined
  };
}

/**
 * 3. Validate BANK_TRANSFER / EFT Payment
 */
export function validateBankTransferPayment(input: BankTransferPaymentInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.paymentReference || input.paymentReference.trim().length < 4) {
    errors.paymentReference = 'Payment Reference / Transaction ID is required (minimum 4 alphanumeric characters).';
  } else if (!/^[A-Za-z0-9_\-\.\/]{4,35}$/.test(input.paymentReference.trim())) {
    errors.paymentReference = 'Payment reference contains invalid characters or exceeds 35 characters.';
  }

  if (input.accountNumber && !/^[A-Za-z0-9\-]{6,34}$/.test(input.accountNumber.replace(/\s/g, ''))) {
    errors.accountNumber = 'Account number must be between 6 and 34 alphanumeric characters.';
  }

  if (input.branchCode && !/^\d{3,8}$/.test(input.branchCode.trim())) {
    errors.branchCode = 'Branch code must be 3-8 digits.';
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    message: isValid ? 'Bank transfer details confirmed.' : 'Invalid bank transfer reference.',
    sanitizedData: isValid ? {
      paymentReference: input.paymentReference?.trim().toUpperCase(),
      bankName: input.bankName?.trim(),
      accountHolder: input.accountHolder?.trim()
    } : undefined
  };
}

/**
 * 4. Validate KAZANG Payment (Voucher PIN or Merchant Reference)
 */
export function validateKazangPayment(input: KazangPaymentInput): ValidationResult {
  const errors: Record<string, string> = {};

  const voucher = (input.voucherPin || '').replace(/[\s-]/g, '');
  const ref = (input.paymentReference || input.receiptNumber || '').trim();

  // Kazang accepts either a prepaid voucher PIN or a merchant payment receipt reference
  if (!voucher && !ref) {
    errors.kazang = 'Please provide either a 16-20 digit Kazang voucher PIN or a transaction reference.';
  }

  if (voucher) {
    if (!/^\d{16,20}$/.test(voucher)) {
      errors.voucherPin = 'Kazang voucher PIN must be between 16 and 20 numeric digits.';
    }
  }

  if (ref) {
    if (!/^[A-Za-z0-9_\-]{5,30}$/.test(ref)) {
      errors.paymentReference = 'Kazang reference must be 5 to 30 alphanumeric characters.';
    }
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    message: isValid ? 'Kazang voucher/reference verified.' : 'Invalid Kazang payment proof.',
    sanitizedData: isValid ? {
      voucherMasked: voucher ? `${voucher.slice(0, 4)} •••• •••• ${voucher.slice(-4)}` : undefined,
      paymentReference: ref || undefined,
      merchantId: input.merchantId?.trim()
    } : undefined
  };
}

/**
 * 5. Validate FNB Payment (eWallet Cellphone or Account Transfer)
 */
export function validateFnbPayment(input: FnbPaymentInput): ValidationResult {
  const errors: Record<string, string> = {};

  const subType = input.subType || (input.cellphoneNumber ? 'EWALLET' : 'ACCOUNT_TRANSFER');

  if (subType === 'EWALLET') {
    const rawPhone = (input.cellphoneNumber || '').replace(/[\s\-\(\)]/g, '');
    // Supports SA 08x, 07x, 06x (10 digits) or international +278x (12 digits) or general African cellphone (9-13 digits)
    if (!rawPhone) {
      errors.cellphoneNumber = 'FNB eWallet recipient cellphone number is required.';
    } else if (!/^(?:\+?27|0)[678][0-9]{8}$|^\+?[1-9]\d{8,13}$/.test(rawPhone)) {
      errors.cellphoneNumber = 'Invalid cellphone number format for FNB eWallet (e.g. 082 123 4567).';
    }
  } else {
    // FNB Account Transfer
    const acc = (input.accountNumber || '').replace(/[\s-]/g, '');
    if (!acc) {
      errors.accountNumber = 'FNB Account number is required.';
    } else if (!/^\d{9,12}$/.test(acc)) {
      errors.accountNumber = 'FNB Account numbers typically contain 9 to 12 digits.';
    }

    if (input.branchCode) {
      const cleanBranch = input.branchCode.replace(/[\s-]/g, '');
      if (!/^\d{6}$/.test(cleanBranch)) {
        errors.branchCode = 'FNB Universal branch code is 6 digits (standard: 250655).';
      }
    }
  }

  // Reference validation
  if (input.paymentReference !== undefined && input.paymentReference !== '') {
    if (input.paymentReference.trim().length < 3) {
      errors.paymentReference = 'Payment reference must be at least 3 characters.';
    }
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    message: isValid ? 'FNB payment details verified.' : 'Invalid FNB payment details.',
    sanitizedData: isValid ? {
      subType,
      accountNumberMasked: input.accountNumber ? `••••${input.accountNumber.slice(-4)}` : undefined,
      cellphoneMasked: input.cellphoneNumber ? `${input.cellphoneNumber.slice(0, 3)} ••• ••${input.cellphoneNumber.slice(-2)}` : undefined,
      branchCode: input.branchCode || '250655',
      paymentReference: input.paymentReference?.trim()
    } : undefined
  };
}

/**
 * 6. Validate MOBILE_MONEY (M-Pesa, telebirr, MoMo, etc.)
 */
export function validateMobileMoneyPayment(input: MobileMoneyPaymentInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.phoneNumber) {
    const raw = input.phoneNumber.replace(/[\s\-\(\)]/g, '');
    if (!/^\+?[0-9]{9,15}$/.test(raw)) {
      errors.phoneNumber = 'Invalid phone number format for Mobile Money.';
    }
  }

  if (!input.transactionReference || input.transactionReference.trim().length < 5) {
    errors.transactionReference = 'Transaction confirmation code / SMS reference is required (minimum 5 characters).';
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    message: isValid ? 'Mobile Money reference accepted.' : 'Invalid Mobile Money details.',
    sanitizedData: isValid ? {
      transactionReference: input.transactionReference?.trim().toUpperCase(),
      phoneNumber: input.phoneNumber?.trim()
    } : undefined
  };
}

/**
 * Unified Dispatcher: validatePayment
 */
export function validatePayment(
  type: PaymentMethodType | string,
  data: Record<string, any>,
  countryCode = 'ZA'
): ValidationResult {
  switch (type) {
    case 'CARD':
      return validateCardPayment(data as CardPaymentInput);
    case 'CASH':
      return validateCashPayment(data as CashPaymentInput, countryCode);
    case 'BANK_TRANSFER':
      return validateBankTransferPayment(data as BankTransferPaymentInput);
    case 'KAZANG':
      return validateKazangPayment(data as KazangPaymentInput);
    case 'FNB':
      return validateFnbPayment(data as FnbPaymentInput);
    case 'MOBILE_MONEY':
      return validateMobileMoneyPayment(data as MobileMoneyPaymentInput);
    case 'MANUAL':
    case 'WALLET':
    case 'QR':
    default:
      if (data.paymentReference && data.paymentReference.trim().length < 3) {
        return {
          isValid: false,
          errors: { paymentReference: 'Payment reference must be at least 3 characters.' },
          message: 'Payment reference is too short.'
        };
      }
      return {
        isValid: true,
        errors: {},
        message: 'Payment information recorded.'
      };
  }
}

// ============================================================================
// Payment Registry Service Class (Provider-Based Architecture)
// ============================================================================

export class PaymentRegistry {
  private providers: Map<string, PaymentProvider> = new Map();
  private markets: Map<string, AfricanCountryMarket> = new Map();

  constructor() {
    // Populate providers
    for (const provider of PAYMENT_PROVIDERS) {
      this.providers.set(provider.id, provider);
    }

    // Populate African country markets
    for (const [code, market] of Object.entries(AFRICAN_MARKETS)) {
      this.markets.set(code.toUpperCase(), market);
    }
  }

  /**
   * Register a new or custom payment provider dynamically
   */
  public registerProvider(provider: PaymentProvider): void {
    this.providers.set(provider.id, provider);
  }

  /**
   * Retrieve a specific provider by its ID
   */
  public getProvider(id: string): PaymentProvider | undefined {
    return this.providers.get(id);
  }

  /**
   * Get all registered providers
   */
  public getAllProviders(): PaymentProvider[] {
    return Array.from(this.providers.values());
  }

  /**
   * Get all payment providers active for a given country code (ISO 2-letter).
   * Strictly scopes payment methods to the active country/location.
   */
  public getProvidersForCountry(countryCode?: string): PaymentProvider[] {
    const targetCode = (countryCode || 'ZA').toUpperCase();

    return this.getAllProviders().filter(provider => {
      // 1. Explicit country match (e.g. ZA, ET, KE, NG)
      if (provider.countries.includes(targetCode)) return true;

      // 2. Baseline universal rails: Card, Cash, Direct Bank Transfer
      if (['card_online', 'cash', 'bank_transfer'].includes(provider.id)) {
        return true;
      }

      return false;
    });
  }

  /**
   * Get providers by PaymentMethodType (e.g. all 'FNB', 'KAZANG', 'CARD' providers)
   */
  public getProvidersByType(type: PaymentMethodType): PaymentProvider[] {
    return this.getAllProviders().filter(p => p.type === type || p.category === type);
  }

  /**
   * Get providers by Currency Code (e.g. 'ZAR', 'ETB', 'KES', 'NGN')
   */
  public getProvidersByCurrency(currencyCode: string): PaymentProvider[] {
    const upper = currencyCode.toUpperCase();
    return this.getAllProviders().filter(p => p.currencies.includes('*') || p.currencies.includes(upper));
  }

  /**
   * Get market info for an African country
   */
  public getMarket(countryCode?: string): AfricanCountryMarket | undefined {
    if (!countryCode) return undefined;
    return this.markets.get(countryCode.toUpperCase());
  }

  /**
   * Get list of all African countries supported
   */
  public getAllAfricanMarkets(): AfricanCountryMarket[] {
    return Array.from(this.markets.values());
  }

  /**
   * Format currency for an African country or code
   */
  public formatCurrency(amount: number, countryCodeOrCurrency: string): string {
    const upper = (countryCodeOrCurrency || '').toUpperCase();
    const market = this.markets.get(upper) || Array.from(this.markets.values()).find(m => m.currencyCode === upper);

    const symbol = market?.currencySymbol || (upper === 'ZA' || upper === 'ZAR' ? 'R' : '$');
    return `${symbol}${amount.toFixed(2)}`;
  }
}

// Global Singleton Instance
export const paymentRegistry = new PaymentRegistry();

// ============================================================================
// Backwards Compatibility & Utility Helper Functions
// ============================================================================

/**
 * Returns available providers for a country code (backward-compatible with existing CheckoutView & PaymentSettings)
 */
export const getAvailableProvidersForCountry = (countryCode: string | undefined): PaymentProvider[] => {
  return paymentRegistry.getProvidersForCountry(countryCode);
};

/**
 * Returns payment provider by ID
 */
export const getPaymentProvider = (providerId: string): PaymentProvider | undefined => {
  return paymentRegistry.getProvider(providerId);
};

/**
 * Formats currency amount based on country or currency code
 */
export const formatAfricanCurrency = (amount: number, countryCodeOrCurrency: string): string => {
  return paymentRegistry.formatCurrency(amount, countryCodeOrCurrency);
};

/**
 * Gets African country market metadata
 */
export const getAfricanCountryMarket = (countryCode: string): AfricanCountryMarket | undefined => {
  return paymentRegistry.getMarket(countryCode);
};
