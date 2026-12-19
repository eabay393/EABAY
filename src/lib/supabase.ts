import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getFirebaseIdToken } from './authHeaders';

const DEFAULT_SUPABASE_URL = 'https://wnqphtuojbiiftxnpnnp.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_2SNHNlf4BsMgSs1_vrIKUw_YJjmnmCQ';

export function normalizeSupabaseBaseUrl(rawUrl?: string): string {
  const cleaned = String(rawUrl || DEFAULT_SUPABASE_URL)
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim()
    .replace(/\/+$/, '');
  return cleaned.replace(/\/rest\/v1$/i, '') || DEFAULT_SUPABASE_URL;
}

function cleanSupabaseKey(rawKey?: string): string {
  return String(rawKey || '')
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

const rawViteEnv = (import.meta as any)?.env || {};
export const SUPABASE_URL = normalizeSupabaseBaseUrl(
  rawViteEnv.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL
);
export const SUPABASE_PUBLISHABLE_KEY =
  cleanSupabaseKey(rawViteEnv.VITE_SUPABASE_PUBLISHABLE_KEY) || DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const PUBLIC_SUPABASE_BUCKETS = [
  'product-images',
  'restaurant-images',
  'business-banners',
  'profile-images',
  'application-media',
] as const;

export const PRIVATE_SUPABASE_BUCKETS = [
  'private-documents',
  'payment-receipts',
  'verification-documents',
  'printing-files',
] as const;

export const ALL_SUPABASE_BUCKETS = [
  ...PUBLIC_SUPABASE_BUCKETS,
  ...PRIVATE_SUPABASE_BUCKETS,
] as const;

export type PublicSupabaseBucket = (typeof PUBLIC_SUPABASE_BUCKETS)[number];
export type PrivateSupabaseBucket = (typeof PRIVATE_SUPABASE_BUCKETS)[number];
export type SupabaseBucketId = (typeof ALL_SUPABASE_BUCKETS)[number];

export function isPrivateSupabaseBucket(bucket: SupabaseBucketId): boolean {
  return (PRIVATE_SUPABASE_BUCKETS as readonly string[]).includes(bucket);
}

const BUCKET_ALIASES: Record<string, SupabaseBucketId> = {
  // Canonical buckets
  'product-images': 'product-images',
  'restaurant-images': 'restaurant-images',
  'business-banners': 'business-banners',
  'profile-images': 'profile-images',
  'application-media': 'application-media',
  'private-documents': 'private-documents',
  'payment-receipts': 'payment-receipts',
  'verification-documents': 'verification-documents',
  'printing-files': 'printing-files',
  // Legacy aliases mapped cleanly to centralized Supabase buckets
  profile_pictures: 'profile-images',
  profiles: 'profile-images',
  avatars: 'profile-images',
  product_images: 'product-images',
  products: 'product-images',
  restaurant_images: 'restaurant-images',
  restaurants: 'restaurant-images',
  menu_items: 'restaurant-images',
  banners: 'business-banners',
  business_banners: 'business-banners',
  reviews: 'application-media',
  general: 'application-media',
  giveaway: 'application-media',
  delivery_proofs: 'application-media',
  verification_documents: 'verification-documents',
  verification: 'verification-documents',
  compliance: 'verification-documents',
  payment_proofs: 'payment-receipts',
  receipts: 'payment-receipts',
  pdfs: 'private-documents',
  documents: 'private-documents',
  resumes: 'private-documents',
  cv: 'private-documents',
  support_attachments: 'private-documents',
  support: 'private-documents',
  custom_cards: 'printing-files',
  printing: 'printing-files',
};

export function resolveSupabaseBucket(folderOrBucket?: string): SupabaseBucketId {
  const raw = String(folderOrBucket || 'application-media')
    .trim()
    .toLowerCase();
  if (BUCKET_ALIASES[raw]) return BUCKET_ALIASES[raw];
  const hyphenated = raw.replace(/_/g, '-');
  if (BUCKET_ALIASES[hyphenated]) return BUCKET_ALIASES[hyphenated];
  const underscored = raw.replace(/-/g, '_');
  if (BUCKET_ALIASES[underscored]) return BUCKET_ALIASES[underscored];
  return 'application-media';
}

export const SUPABASE_BUCKET_RULES: Record<
  SupabaseBucketId,
  { public: boolean; maxSizeMb: number; allowedMimes: readonly string[] }
> = {
  'product-images': {
    public: true,
    maxSizeMb: 10,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
  'restaurant-images': {
    public: true,
    maxSizeMb: 10,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
  'business-banners': {
    public: true,
    maxSizeMb: 10,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
  'profile-images': {
    public: true,
    maxSizeMb: 5,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
  'application-media': {
    public: true,
    maxSizeMb: 10,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  },
  'private-documents': {
    public: false,
    maxSizeMb: 15,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'],
  },
  'payment-receipts': {
    public: false,
    maxSizeMb: 15,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'],
  },
  'verification-documents': {
    public: false,
    maxSizeMb: 15,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'],
  },
  'printing-files': {
    public: false,
    maxSizeMb: 15,
    allowedMimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'],
  },
};

/**
 * Official @supabase/supabase-js client initialized with base Project URL + Publishable Key
 * and bridged to Firebase Authentication ID tokens for Supabase Third-Party Auth & RLS.
 */
export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  accessToken: async () => {
    const token = await getFirebaseIdToken();
    return token ?? null;
  },
});

export function createSupabaseClientWithFirebaseToken(firebaseIdToken?: string | null): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    ...(firebaseIdToken
      ? {
          accessToken: async () => firebaseIdToken,
        }
      : {}),
  });
}
