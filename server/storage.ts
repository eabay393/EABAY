import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { loadFirebaseProjectId } from './security.ts';

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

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

export type SupabaseBucketId = (typeof ALL_SUPABASE_BUCKETS)[number];

export interface SupabaseBucketRule {
  public: boolean;
  maxSizeMb: number;
  allowedMimes: readonly AllowedMimeType[];
}

export const SUPABASE_BUCKET_RULES: Record<SupabaseBucketId, SupabaseBucketRule> = {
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

const BUCKET_ALIASES: Record<string, SupabaseBucketId> = {
  // Canonical 9 Supabase buckets
  'product-images': 'product-images',
  'restaurant-images': 'restaurant-images',
  'business-banners': 'business-banners',
  'profile-images': 'profile-images',
  'application-media': 'application-media',
  'private-documents': 'private-documents',
  'payment-receipts': 'payment-receipts',
  'verification-documents': 'verification-documents',
  'printing-files': 'printing-files',
  // Legacy folder aliases mapped safely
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

const MIME_TO_EXT: Record<AllowedMimeType, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
};

export const DEFAULT_SUPABASE_URL = 'https://wnqphtuojbiiftxnpnnp.supabase.co';
export const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_2SNHNlf4BsMgSs1_vrIKUw_YJjmnmCQ';

export function normalizeSupabaseBaseUrl(rawUrl?: string): string {
  const cleaned = String(rawUrl || DEFAULT_SUPABASE_URL)
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim()
    .replace(/\/+$/, '');
  return cleaned.replace(/\/rest\/v1$/i, '') || DEFAULT_SUPABASE_URL;
}

function parseQuotaMb(rawValue: unknown, fallbackMb = 100): number {
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) && rawValue > 0 ? rawValue : fallbackMb;
  }
  const numericStr = String(rawValue ?? '')
    .trim()
    .replace(/[^0-9.]/g, '');
  const parsed = Number(numericStr);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallbackMb;
}

export function extractSupabaseLocationFromUrl(
  rawUrl?: string | null
): { bucket: SupabaseBucketId; objectPath: string } | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const protoMatch = rawUrl.match(/^supabase:\/\/([a-z0-9_-]+)\/(.+)$/i);
  if (protoMatch) {
    const bucket = normalizeSupabaseBucket(protoMatch[1]);
    if (!bucket) return null;
    return { bucket, objectPath: decodeURIComponent(protoMatch[2]).replace(/^\/+/, '') };
  }
  const publicMatch = rawUrl.match(/\/storage\/v1\/object\/public\/([a-z0-9_-]+)\/([^?]+)/i);
  if (publicMatch) {
    const bucket = normalizeSupabaseBucket(publicMatch[1]);
    if (!bucket) return null;
    return { bucket, objectPath: decodeURIComponent(publicMatch[2]).replace(/^\/+/, '') };
  }
  return null;
}

export function normalizeSupabaseBucket(raw?: string): SupabaseBucketId | null {
  const input = String(raw || 'application-media').trim().toLowerCase();
  if (!input || input.includes('..') || input.includes('/') || input.includes('\\')) {
    return null;
  }
  if (BUCKET_ALIASES[input]) return BUCKET_ALIASES[input];
  const normalized = input.replace(/[^a-z0-9_-]/g, '');
  if (BUCKET_ALIASES[normalized]) return BUCKET_ALIASES[normalized];
  return null;
}

export function isPrivateSupabaseBucket(bucket: SupabaseBucketId): boolean {
  return (PRIVATE_SUPABASE_BUCKETS as readonly string[]).includes(bucket);
}

export function normalizeDeclaredMimeType(raw?: string): AllowedMimeType | null {
  const lower = String(raw || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (lower === 'image/jpg') return 'image/jpeg';
  if ((ALLOWED_MIME_TYPES as readonly string[]).includes(lower)) {
    return lower as AllowedMimeType;
  }
  return null;
}

/**
 * Inspects file magic bytes to verify genuine content type and block spoofed extensions,
 * HTML, SVG, JavaScript, or binary executables.
 */
export function sniffMimeTypeFromBuffer(bytes: Buffer): AllowedMimeType | null {
  if (!bytes || bytes.length < 4) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // GIF: GIF87a or GIF89a
  if (bytes.length >= 6) {
    const gifHeader = bytes.subarray(0, 6).toString('ascii');
    if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
      return 'image/gif';
    }
  }

  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // PDF: %PDF-
  const pdfHead = bytes
    .subarray(0, Math.min(bytes.length, 32))
    .toString('utf8')
    .replace(/^\uFEFF/, '')
    .trimStart();
  if (pdfHead.startsWith('%PDF-')) {
    return 'application/pdf';
  }

  return null;
}

export function sanitizeStorageFilename(rawFilename: string, verifiedMime: AllowedMimeType): string {
  const raw = String(rawFilename || '');
  if (raw.includes('\0') || raw.includes('..') || raw.includes('/') || raw.includes('\\')) {
    const baseOnly = path.basename(raw.replace(/\\/g, '/'));
    if (!baseOnly || baseOnly === '.' || baseOnly === '..') {
      throw new StorageValidationError('INVALID_FILENAME', 'Filename contains invalid path characters.');
    }
  }

  const base = path.basename(raw.replace(/\\/g, '/'));
  let safe = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '');
  if (!safe) {
    safe = `upload${MIME_TO_EXT[verifiedMime]}`;
  }

  const expectedExt = MIME_TO_EXT[verifiedMime];
  const currentExt = path.extname(safe).toLowerCase();
  if (!currentExt || currentExt === '.') {
    safe = `${safe}${expectedExt}`;
  } else if (
    (verifiedMime === 'image/jpeg' && currentExt !== '.jpg' && currentExt !== '.jpeg') ||
    (verifiedMime !== 'image/jpeg' && currentExt !== expectedExt)
  ) {
    const stem = safe.slice(0, safe.length - currentExt.length) || 'upload';
    safe = `${stem}${expectedExt}`;
  }

  if (safe.length > 120) {
    const ext = path.extname(safe);
    safe = `${safe.slice(0, 120 - ext.length)}${ext}`;
  }

  return safe;
}

export class StorageValidationError extends Error {
  code: string;
  httpStatus: number;
  constructor(code: string, message: string, httpStatus = 400) {
    super(message);
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export function decodeBase64UploadPayload(base64Data: string): { buffer: Buffer; embeddedMime?: string } {
  const trimmed = String(base64Data || '').trim();
  if (!trimmed) {
    throw new StorageValidationError('EMPTY_FILE', 'File content is empty.');
  }
  const dataUriMatch = trimmed.match(/^data:([^;]+);base64,(.+)$/s);
  if (dataUriMatch) {
    return {
      embeddedMime: dataUriMatch[1].trim().toLowerCase(),
      buffer: Buffer.from(dataUriMatch[2], 'base64'),
    };
  }
  return {
    buffer: Buffer.from(trimmed, 'base64'),
  };
}

export function resolveDefaultStorageDbPath(): string {
  if (process.env.EABAY_DB_PATH && process.env.EABAY_DB_PATH.trim()) {
    return process.env.EABAY_DB_PATH.trim();
  }
  return path.join(process.cwd(), 'data', 'eabay.sqlite');
}

export interface SupabaseStorageProbeStatus {
  provider: 'Supabase Storage';
  connected: boolean;
  supabaseUrl: string;
  authMode: 'service_role' | 'firebase_third_party_jwt';
  bucketsReady: SupabaseBucketId[];
  missingBuckets: SupabaseBucketId[];
  error?: string | null;
  sqlSetupRequired: boolean;
  checkedAt: number;
}

export interface StoredFileMetadata {
  fileId: string;
  ownerUid: string;
  ownerEmail?: string;
  bucket: SupabaseBucketId;
  objectPath: string;
  entityId?: string;
  entityType?: string;
  originalFilename: string;
  mimeType: AllowedMimeType;
  sizeBytes: number;
  sha256: string;
  publicUrl?: string;
  isPrivate: boolean;
  status: 'ACTIVE' | 'REPLACED' | 'DELETED';
  createdAt: number;
  deletedAt?: number;
}

export interface UploadStorageFileInput {
  ownerUid: string;
  ownerEmail?: string;
  firebaseIdToken?: string;
  filename: string;
  mimeType?: string;
  bucket?: string;
  folder?: string;
  entityId?: string;
  entityType?: string;
  replacePreviousFileId?: string;
  replacePreviousUrl?: string;
  deduplicate?: boolean;
  bytes: Buffer;
}

export interface UploadStorageFileResult {
  success: true;
  fileId: string;
  provider: 'SUPABASE';
  bucket: SupabaseBucketId;
  objectPath: string;
  storageReference: string;
  url: string;
  publicUrl?: string;
  signedUrl?: string;
  signedUrlExpiresAt?: number;
  downloadUrl: string;
  filename: string;
  mimeType: AllowedMimeType;
  sizeBytes: number;
  sha256: string;
  isPrivate: boolean;
  deduplicated: boolean;
  uploadedAt: number;
}

export interface StorageServiceOptions {
  dbPath?: string;
  supabaseUrl?: string;
  supabasePublishableKey?: string;
  supabaseServiceRoleKey?: string;
  userQuotaMb?: number;
  fetchImpl?: typeof fetch;
  clientFactory?: (authToken?: string) => SupabaseClient;
}

export class SupabaseStorageService {
  private readonly db: DatabaseSync;
  private readonly supabaseUrl: string;
  private readonly publishableKey: string;
  private readonly serviceRoleKey: string;
  private readonly userQuotaBytes: number;
  private readonly fetchImpl: typeof fetch;
  private readonly clientFactory?: (authToken?: string) => SupabaseClient;
  private cachedProbe: SupabaseStorageProbeStatus | null = null;

  constructor(options: StorageServiceOptions = {}) {
    const dbPath = options.dbPath || resolveDefaultStorageDbPath();
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS storage_objects_index (
        file_id TEXT PRIMARY KEY,
        owner_uid TEXT NOT NULL,
        owner_email TEXT,
        bucket TEXT NOT NULL,
        object_path TEXT NOT NULL,
        entity_id TEXT,
        entity_type TEXT,
        original_filename TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        sha256 TEXT NOT NULL,
        public_url TEXT,
        is_private INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        created_at INTEGER NOT NULL,
        deleted_at INTEGER
      );
      CREATE INDEX IF NOT EXISTS idx_supa_owner_status ON storage_objects_index(owner_uid, status);
      CREATE INDEX IF NOT EXISTS idx_supa_dedup ON storage_objects_index(owner_uid, bucket, sha256, status);
    `);

    this.supabaseUrl = normalizeSupabaseBaseUrl(
      options.supabaseUrl || process.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL
    );
    this.publishableKey = String(
      options.supabasePublishableKey ||
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        DEFAULT_SUPABASE_PUBLISHABLE_KEY
    ).trim();
    this.serviceRoleKey = String(
      options.supabaseServiceRoleKey ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
    ).trim();

    const quotaMb = parseQuotaMb(options.userQuotaMb ?? process.env.SUPABASE_USER_QUOTA_MB, 100);
    this.userQuotaBytes = quotaMb * 1024 * 1024;
    this.fetchImpl = options.fetchImpl || fetch;
    this.clientFactory = options.clientFactory;
  }

  public getSupabaseUrl(): string {
    return this.supabaseUrl;
  }

  public getUserQuotaMb(): number {
    return Math.round(this.userQuotaBytes / (1024 * 1024));
  }

  public hasServiceRoleKey(): boolean {
    return Boolean(this.serviceRoleKey);
  }

  private getClient(firebaseIdToken?: string, options?: { forceFirebaseJwt?: boolean }): SupabaseClient {
    if (this.clientFactory) {
      return this.clientFactory(options?.forceFirebaseJwt ? firebaseIdToken : this.serviceRoleKey || firebaseIdToken);
    }

    if (this.serviceRoleKey && !options?.forceFirebaseJwt) {
      return createClient(this.supabaseUrl, this.serviceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
        global: { fetch: this.fetchImpl },
      });
    }

    return createClient(this.supabaseUrl, this.publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: { fetch: this.fetchImpl },
      ...(firebaseIdToken
        ? {
            accessToken: async () => firebaseIdToken,
          }
        : {}),
    });
  }

  public async ensureBucketsWithServiceRole(): Promise<{ created: SupabaseBucketId[]; alreadyReady: SupabaseBucketId[]; failed: Array<{ bucket: SupabaseBucketId; error: string }> }> {
    const result = {
      created: [] as SupabaseBucketId[],
      alreadyReady: [] as SupabaseBucketId[],
      failed: [] as Array<{ bucket: SupabaseBucketId; error: string }>,
    };
    if (!this.serviceRoleKey) return result;

    const adminClient = this.getClient();
    const { data: listedBuckets } = await adminClient.storage.listBuckets().catch(() => ({ data: null }));
    const existing = new Set((listedBuckets || []).map((b) => b.id));

    for (const bucket of ALL_SUPABASE_BUCKETS) {
      if (existing.has(bucket)) {
        result.alreadyReady.push(bucket);
        continue;
      }
      const rule = SUPABASE_BUCKET_RULES[bucket];
      const { error } = await adminClient.storage.createBucket(bucket, {
        public: rule.public,
        fileSizeLimit: rule.maxSizeMb * 1024 * 1024,
        allowedMimeTypes: [...rule.allowedMimes],
      });
      if (error) {
        if (error.message?.toLowerCase().includes('already exists')) {
          result.alreadyReady.push(bucket);
        } else {
          result.failed.push({ bucket, error: error.message || 'Unable to create bucket' });
        }
      } else {
        result.created.push(bucket);
      }
    }
    this.cachedProbe = null;
    return result;
  }

  public async verifyFirebaseJwtIntegration(
    firebaseIdToken: string,
    ownerUid: string,
    bucket: SupabaseBucketId = 'profile-images'
  ): Promise<{
    supabaseUrl: string;
    firebaseProjectId: string;
    thirdPartyJwtAccepted: boolean;
    rlsWriteReady: boolean;
    errorCode?: string;
    error?: string;
  }> {
    const activeProjectId = loadFirebaseProjectId() || 'gen-lang-client-0422452231';
    const jwtClient = this.getClient(firebaseIdToken, { forceFirebaseJwt: true });
    // Minimal 1x1 PNG probe under caller's own UID prefix; immediately deleted if accepted.
    const probePng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const safeUid = ownerUid.replace(/[^a-zA-Z0-9_-]/g, '_');
    const probePath = `${safeUid}/__jwt_probe_${Date.now()}.png`;
    const { error } = await jwtClient.storage
      .from(bucket)
      .upload(probePath, new Uint8Array(probePng), { contentType: 'image/png', upsert: true });

    if (!error) {
      await jwtClient.storage.from(bucket).remove([probePath]).catch(() => {});
      return {
        supabaseUrl: this.supabaseUrl,
        firebaseProjectId: activeProjectId,
        thirdPartyJwtAccepted: true,
        rlsWriteReady: true,
      };
    }

    const msg = error.message || 'Supabase rejected Firebase ID token.';
    const lower = msg.toLowerCase();
    if (lower.includes('alg') || lower.includes('algorithm') || lower.includes('jwk') || lower.includes('invalid jwt')) {
      return {
        supabaseUrl: this.supabaseUrl,
        firebaseProjectId: activeProjectId,
        thirdPartyJwtAccepted: false,
        rlsWriteReady: false,
        errorCode: 'SUPABASE_THIRD_PARTY_AUTH_DISABLED',
        error: `Supabase rejected the RS256 Firebase ID token (${msg}). Enable Firebase Third-Party Auth for project '${activeProjectId}' in Supabase Dashboard -> Authentication -> Third-Party Auth.`,
      };
    }
    if (lower.includes('bucket') && lower.includes('not found')) {
      return {
        supabaseUrl: this.supabaseUrl,
        firebaseProjectId: activeProjectId,
        thirdPartyJwtAccepted: true,
        rlsWriteReady: false,
        errorCode: 'SUPABASE_BUCKET_NOT_FOUND',
        error: `Bucket '${bucket}' does not exist in ${this.supabaseUrl}. Run supabase/storage_setup.sql in Supabase SQL Editor.`,
      };
    }
    return {
      supabaseUrl: this.supabaseUrl,
      firebaseProjectId: activeProjectId,
      thirdPartyJwtAccepted: true,
      rlsWriteReady: false,
      errorCode: 'SUPABASE_RLS_DENIED',
      error: `Firebase JWT reached Supabase, but storage.objects RLS blocked write (${msg}). Run updated supabase/storage_setup.sql in Supabase SQL Editor.`,
    };
  }

  public async probeSupabaseStorageStatus(forceRefresh = false): Promise<SupabaseStorageProbeStatus> {
    const now = Date.now();
    if (!forceRefresh && this.cachedProbe && now - this.cachedProbe.checkedAt < 30_000) {
      return this.cachedProbe;
    }

    const client = this.getClient();
    try {
      const { data: listedBuckets, error: listErr } = await client.storage.listBuckets();

      if (listErr) {
        this.cachedProbe = {
          provider: 'Supabase Storage',
          connected: false,
          supabaseUrl: this.supabaseUrl,
          authMode: this.serviceRoleKey ? 'service_role' : 'firebase_third_party_jwt',
          bucketsReady: [],
          missingBuckets: [...ALL_SUPABASE_BUCKETS],
          error: listErr.message,
          sqlSetupRequired: true,
          checkedAt: now,
        };
        return this.cachedProbe;
      }

      const foundIds = new Set((listedBuckets || []).map((b) => b.id));
      // For publishable keys, private buckets aren't returned in listBuckets(); probe read-check on public buckets.
      const bucketsReady: SupabaseBucketId[] = [];
      const missingBuckets: SupabaseBucketId[] = [];

      for (const bucket of ALL_SUPABASE_BUCKETS) {
        if (foundIds.has(bucket)) {
          bucketsReady.push(bucket);
        } else if (!this.serviceRoleKey && !isPrivateSupabaseBucket(bucket)) {
          const probeRes = await this.fetchImpl(
            `${this.supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/__eabay_probe__.txt`,
            { headers: { apikey: this.publishableKey } }
          );
          const probeText = await probeRes.text().catch(() => '');
          const bucketMissing =
            probeText.includes('NoSuchBucket') || probeText.toLowerCase().includes('bucket not found');
          if (!bucketMissing && (probeRes.status === 200 || probeText.toLowerCase().includes('not_found') || probeText.toLowerCase().includes('object not found'))) {
            bucketsReady.push(bucket);
          } else {
            missingBuckets.push(bucket);
          }
        } else {
          missingBuckets.push(bucket);
        }
      }

      const allReady = missingBuckets.length === 0;
      const somePublicReady = bucketsReady.length > 0;
      const errorMsg = allReady
        ? null
        : !somePublicReady
          ? 'Supabase buckets have not been provisioned yet. Run supabase/storage_setup.sql in the Supabase SQL Editor and enable Firebase Third-Party Auth.'
          : !this.serviceRoleKey
            ? `Public buckets detected; private buckets (${missingBuckets.join(', ')}) cannot be enumerated with the publishable key until verified with an authenticated user.`
            : `Missing Supabase buckets: ${missingBuckets.join(', ')}. Run supabase/storage_setup.sql.`;

      this.cachedProbe = {
        provider: 'Supabase Storage',
        connected: true,
        supabaseUrl: this.supabaseUrl,
        authMode: this.serviceRoleKey ? 'service_role' : 'firebase_third_party_jwt',
        bucketsReady,
        missingBuckets,
        error: errorMsg,
        sqlSetupRequired: bucketsReady.length === 0 || (this.hasServiceRoleKey() && !allReady),
        checkedAt: now,
      };
      return this.cachedProbe;
    } catch (err: any) {
      this.cachedProbe = {
        provider: 'Supabase Storage',
        connected: false,
        supabaseUrl: this.supabaseUrl,
        authMode: this.serviceRoleKey ? 'service_role' : 'firebase_third_party_jwt',
        bucketsReady: [],
        missingBuckets: [...ALL_SUPABASE_BUCKETS],
        error: err?.message || 'Unable to connect to Supabase Storage.',
        sqlSetupRequired: true,
        checkedAt: now,
      };
      return this.cachedProbe;
    }
  }

  public async getPublicConfig(forceRefreshProbe = false) {
    let probe = await this.probeSupabaseStorageStatus(forceRefreshProbe);
    if (this.serviceRoleKey && probe.connected && probe.missingBuckets.length > 0) {
      const ensured = await this.ensureBucketsWithServiceRole();
      if (ensured.created.length > 0) {
        probe = await this.probeSupabaseStorageStatus(true);
      }
    }
    return {
      provider: 'Supabase Storage',
      activeStorageMode: 'supabase' as const,
      connected: probe.connected,
      supabaseUrl: this.supabaseUrl,
      firebaseProjectId: loadFirebaseProjectId() || 'gen-lang-client-0422452231',
      authMode: probe.authMode,
      buckets: ALL_SUPABASE_BUCKETS.map((id) => ({
        id,
        public: !isPrivateSupabaseBucket(id),
        maxSizeMb: SUPABASE_BUCKET_RULES[id].maxSizeMb,
        allowedMimes: [...SUPABASE_BUCKET_RULES[id].allowedMimes],
        ready: probe.bucketsReady.includes(id),
      })),
      bucketsReady: probe.bucketsReady,
      missingBuckets: probe.missingBuckets,
      sqlSetupRequired: probe.sqlSetupRequired,
      blocker: probe.error || null,
      userQuotaMb: this.getUserQuotaMb(),
      supportedMimeTypes: [...ALLOWED_MIME_TYPES],
    };
  }

  public getUserUsage(ownerUid: string): { usedBytes: number; fileCount: number; quotaBytes: number } {
    const row = this.db
      .prepare(
        `SELECT COALESCE(SUM(size_bytes), 0) AS used_bytes, COUNT(*) AS file_count
         FROM storage_objects_index
         WHERE owner_uid = ? AND status = 'ACTIVE' AND deleted_at IS NULL`
      )
      .get(ownerUid) as { used_bytes?: number; file_count?: number } | undefined;

    return {
      usedBytes: Number(row?.used_bytes || 0),
      fileCount: Number(row?.file_count || 0),
      quotaBytes: this.userQuotaBytes,
    };
  }

  private findDuplicateForOwner(
    ownerUid: string,
    bucket: SupabaseBucketId,
    sha256: string
  ): StoredFileMetadata | null {
    const row = this.db
      .prepare(
        `SELECT * FROM storage_objects_index
         WHERE owner_uid = ? AND bucket = ? AND sha256 = ? AND status = 'ACTIVE' AND deleted_at IS NULL
         ORDER BY created_at DESC LIMIT 1`
      )
      .get(ownerUid, bucket, sha256) as Record<string, any> | undefined;
    return row ? this.rowToMetadata(row) : null;
  }

  public async uploadFile(input: UploadStorageFileInput): Promise<UploadStorageFileResult> {
    if (!input.ownerUid || typeof input.ownerUid !== 'string') {
      throw new StorageValidationError('AUTH_REQUIRED', 'Authenticated user ID is required to upload files.', 401);
    }

    if (!input.bytes || input.bytes.length === 0) {
      throw new StorageValidationError('EMPTY_FILE', 'Uploaded file contains 0 bytes.');
    }

    const bucket = normalizeSupabaseBucket(input.bucket || input.folder);
    if (!bucket) {
      throw new StorageValidationError(
        'INVALID_BUCKET',
        `Unsupported Supabase storage bucket '${input.bucket || input.folder}'.`
      );
    }

    const rule = SUPABASE_BUCKET_RULES[bucket];
    const maxBytes = rule.maxSizeMb * 1024 * 1024;
    if (input.bytes.length > maxBytes) {
      throw new StorageValidationError(
        'FILE_TOO_LARGE',
        `File exceeds maximum ${rule.maxSizeMb} MB limit for bucket '${bucket}'.`,
        413
      );
    }

    const detectedMime = sniffMimeTypeFromBuffer(input.bytes);
    if (!detectedMime) {
      throw new StorageValidationError(
        'UNSUPPORTED_FILE_CONTENT',
        'File signature did not match an allowed JPEG, PNG, WEBP, GIF, or PDF format.'
      );
    }

    if (input.mimeType) {
      const normalizedDeclared = normalizeDeclaredMimeType(input.mimeType);
      if (!normalizedDeclared) {
        throw new StorageValidationError(
          'UNSUPPORTED_MIME_TYPE',
          `Unsupported MIME type '${input.mimeType}'. Allowed: JPEG, PNG, WEBP, GIF, PDF.`
        );
      }
      if (normalizedDeclared !== detectedMime) {
        throw new StorageValidationError(
          'MIME_MISMATCH',
          `Declared file type (${normalizedDeclared}) does not match actual file signature (${detectedMime}).`
        );
      }
    }

    if (!rule.allowedMimes.includes(detectedMime)) {
      throw new StorageValidationError(
        'UNSUPPORTED_BUCKET_MIME',
        `Bucket '${bucket}' does not accept '${detectedMime}' files.`
      );
    }

    const sha256 = crypto.createHash('sha256').update(input.bytes).digest('hex');
    const isPrivate = !rule.public;
    const client = this.getClient(input.firebaseIdToken);

    // Free-plan optimization: deduplicate identical active files for the same user + bucket
    if (input.deduplicate !== false) {
      const duplicate = this.findDuplicateForOwner(input.ownerUid, bucket, sha256);
      if (duplicate) {
        const signed = isPrivate
          ? await client.storage.from(bucket).createSignedUrl(duplicate.objectPath, 300)
          : null;
        const apiUrl = `/api/storage/files/${encodeURIComponent(duplicate.fileId)}`;
        const resolvedUrl = isPrivate
          ? apiUrl
          : duplicate.publicUrl || client.storage.from(bucket).getPublicUrl(duplicate.objectPath).data.publicUrl;

        return {
          success: true,
          fileId: duplicate.fileId,
          provider: 'SUPABASE',
          bucket,
          objectPath: duplicate.objectPath,
          storageReference: `supabase://${bucket}/${duplicate.objectPath}`,
          url: resolvedUrl,
          publicUrl: isPrivate ? undefined : resolvedUrl,
          signedUrl: signed?.data?.signedUrl || undefined,
          signedUrlExpiresAt: signed?.data?.signedUrl ? Date.now() + 300_000 : undefined,
          downloadUrl: `${apiUrl}?download=1`,
          filename: duplicate.originalFilename,
          mimeType: duplicate.mimeType,
          sizeBytes: duplicate.sizeBytes,
          sha256: duplicate.sha256,
          isPrivate,
          deduplicated: true,
          uploadedAt: duplicate.createdAt,
        };
      }
    }

    // Free-plan optimization: enforce per-user quota
    const usage = this.getUserUsage(input.ownerUid);
    if (usage.usedBytes + input.bytes.length > this.userQuotaBytes) {
      throw new StorageValidationError(
        'QUOTA_EXCEEDED',
        `Storage quota exceeded (${this.getUserQuotaMb()} MB limit per user on free plan). Delete unused files before uploading.`,
        413
      );
    }

    if (!this.serviceRoleKey && !input.firebaseIdToken) {
      throw new StorageValidationError(
        'AUTH_REQUIRED',
        'A valid Firebase authentication token is required to upload to Supabase Storage.',
        401
      );
    }

    const safeFilename = sanitizeStorageFilename(input.filename, detectedMime);
    const fileId = `sb_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const safeOwnerSegment = input.ownerUid.replace(/[^a-zA-Z0-9_-]/g, '_');
    const objectPath = `${safeOwnerSegment}/${fileId}_${safeFilename}`;

    let { error: uploadError } = await client.storage
      .from(bucket)
      .upload(objectPath, new Uint8Array(input.bytes), {
        contentType: detectedMime,
        upsert: false,
      });

    // If running with a valid server service_role key on a newly created project,
    // automatically provision the canonical buckets and retry upload once.
    if (
      uploadError &&
      this.serviceRoleKey &&
      uploadError.message?.toLowerCase().includes('bucket') &&
      uploadError.message?.toLowerCase().includes('not found')
    ) {
      await this.ensureBucketsWithServiceRole();
      const retry = await client.storage
        .from(bucket)
        .upload(objectPath, new Uint8Array(input.bytes), {
          contentType: detectedMime,
          upsert: false,
        });
      uploadError = retry.error;
    }

    if (uploadError) {
      const msg = uploadError.message || 'Supabase Storage upload failed.';
      const lower = msg.toLowerCase();
      if (lower.includes('bucket') && lower.includes('not found')) {
        throw new StorageValidationError(
          'SUPABASE_BUCKET_NOT_FOUND',
          `Supabase bucket '${bucket}' has not been created yet. Apply supabase/storage_setup.sql in the Supabase SQL Editor.`,
          503
        );
      }
      if (lower.includes('row-level security') || lower.includes('policy') || lower.includes('unauthorized') || lower.includes('jwt')) {
        const activeProj = loadFirebaseProjectId() || 'gen-lang-client-0422452231';
        throw new StorageValidationError(
          'SUPABASE_RLS_DENIED',
          `Supabase denied upload (${msg}). Ensure Firebase Third-Party Auth (projectId ${activeProj}) and supabase/storage_setup.sql RLS policies are configured.`,
          403
        );
      }
      throw new StorageValidationError('SUPABASE_UPLOAD_FAILED', msg, 502);
    }

    const now = Date.now();
    const publicUrl = isPrivate
      ? undefined
      : client.storage.from(bucket).getPublicUrl(objectPath).data.publicUrl;

    let signedUrl: string | undefined;
    if (isPrivate) {
      const { data: signedData } = await client.storage
        .from(bucket)
        .createSignedUrl(objectPath, 300);
      signedUrl = signedData?.signedUrl || undefined;
    }

    this.db
      .prepare(
        `INSERT INTO storage_objects_index (
          file_id, owner_uid, owner_email, bucket, object_path,
          entity_id, entity_type, original_filename, mime_type,
          size_bytes, sha256, public_url, is_private, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`
      )
      .run(
        fileId,
        input.ownerUid,
        input.ownerEmail || null,
        bucket,
        objectPath,
        input.entityId ? String(input.entityId).slice(0, 128) : null,
        input.entityType ? String(input.entityType).slice(0, 64) : null,
        safeFilename,
        detectedMime,
        input.bytes.length,
        sha256,
        publicUrl || null,
        isPrivate ? 1 : 0,
        now
      );

    // Automatically remove replaced file if requested (by fileId or public/supabase URL)
    if (input.replacePreviousFileId) {
      await this.deleteFile(
        input.replacePreviousFileId,
        { uid: input.ownerUid, firebaseIdToken: input.firebaseIdToken },
        'REPLACED'
      ).catch(() => {});
    } else if (input.replacePreviousUrl) {
      const prevLoc = extractSupabaseLocationFromUrl(input.replacePreviousUrl);
      if (prevLoc && prevLoc.objectPath !== objectPath) {
        await this.deleteByLocation(
          prevLoc,
          { uid: input.ownerUid, firebaseIdToken: input.firebaseIdToken },
          'REPLACED'
        ).catch(() => {});
      }
    }

    const apiUrl = `/api/storage/files/${encodeURIComponent(fileId)}`;
    return {
      success: true,
      fileId,
      provider: 'SUPABASE',
      bucket,
      objectPath,
      storageReference: `supabase://${bucket}/${objectPath}`,
      url: isPrivate ? apiUrl : publicUrl || apiUrl,
      publicUrl,
      signedUrl,
      signedUrlExpiresAt: signedUrl ? now + 300_000 : undefined,
      downloadUrl: `${apiUrl}?download=1`,
      filename: safeFilename,
      mimeType: detectedMime,
      sizeBytes: input.bytes.length,
      sha256,
      isPrivate,
      deduplicated: false,
      uploadedAt: now,
    };
  }

  public getMetadata(fileId: string): StoredFileMetadata | null {
    const row = this.db
      .prepare(`SELECT * FROM storage_objects_index WHERE file_id = ? AND deleted_at IS NULL`)
      .get(fileId) as Record<string, any> | undefined;
    return row ? this.rowToMetadata(row) : null;
  }

  public getMetadataByLocation(bucket: string, objectPath: string): StoredFileMetadata | null {
    const row = this.db
      .prepare(
        `SELECT * FROM storage_objects_index WHERE bucket = ? AND object_path = ? AND deleted_at IS NULL LIMIT 1`
      )
      .get(bucket, objectPath) as Record<string, any> | undefined;
    return row ? this.rowToMetadata(row) : null;
  }

  public listFilesForOwner(ownerUid: string, bucketFilter?: string): StoredFileMetadata[] {
    const bucket = bucketFilter ? normalizeSupabaseBucket(bucketFilter) : null;
    const rows = bucket
      ? (this.db
          .prepare(
            `SELECT * FROM storage_objects_index WHERE owner_uid = ? AND bucket = ? AND status = 'ACTIVE' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 200`
          )
          .all(ownerUid, bucket) as Record<string, any>[])
      : (this.db
          .prepare(
            `SELECT * FROM storage_objects_index WHERE owner_uid = ? AND status = 'ACTIVE' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 200`
          )
          .all(ownerUid) as Record<string, any>[]);
    return rows.map((r) => this.rowToMetadata(r));
  }

  public listAllActiveFiles(limit = 500): StoredFileMetadata[] {
    const rows = this.db
      .prepare(
        `SELECT * FROM storage_objects_index WHERE status = 'ACTIVE' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT ?`
      )
      .all(limit) as Record<string, any>[];
    return rows.map((r) => this.rowToMetadata(r));
  }

  public async getSignedAccessUrl(
    params: { fileId?: string; bucket?: string; objectPath?: string; expiresInSeconds?: number },
    requester?: { uid: string; isAdmin?: boolean; firebaseIdToken?: string } | null
  ): Promise<
    | { ok: true; signedUrl: string; expiresAt: number; bucket: SupabaseBucketId; objectPath: string }
    | { ok: false; httpStatus: number; code: string; error: string }
  > {
    let bucket: SupabaseBucketId | null = null;
    let objectPath = '';
    let ownerUid = '';
    let isPrivate = true;

    if (params.fileId) {
      const meta = this.getMetadata(params.fileId);
      if (!meta) {
        return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found.' };
      }
      bucket = meta.bucket;
      objectPath = meta.objectPath;
      ownerUid = meta.ownerUid;
      isPrivate = meta.isPrivate;
    } else if (params.bucket && params.objectPath) {
      bucket = normalizeSupabaseBucket(params.bucket);
      objectPath = String(params.objectPath).replace(/^\/+/, '');
      if (!bucket || !objectPath || objectPath.includes('..')) {
        return { ok: false, httpStatus: 400, code: 'INVALID_STORAGE_PATH', error: 'Invalid bucket or object path.' };
      }
      isPrivate = isPrivateSupabaseBucket(bucket);
      const indexed = this.getMetadataByLocation(bucket, objectPath);
      ownerUid = indexed?.ownerUid || objectPath.split('/')[0] || '';
    } else {
      return { ok: false, httpStatus: 400, code: 'MISSING_FILE_REF', error: 'fileId or bucket+objectPath is required.' };
    }

    if (isPrivate) {
      if (!requester?.uid) {
        return {
          ok: false,
          httpStatus: 401,
          code: 'AUTH_REQUIRED',
          error: 'Authentication is required to access private documents.',
        };
      }
      if (requester.uid !== ownerUid && !requester.isAdmin) {
        return {
          ok: false,
          httpStatus: 403,
          code: 'FORBIDDEN_FILE_ACCESS',
          error: 'Permission denied: You do not own this private document.',
        };
      }
    }

    const client = this.getClient(requester?.firebaseIdToken);
    if (!isPrivate) {
      const { data } = client.storage.from(bucket).getPublicUrl(objectPath);
      return {
        ok: true,
        signedUrl: data.publicUrl,
        expiresAt: Date.now() + 86_400_000,
        bucket,
        objectPath,
      };
    }

    const expiresIn = Math.min(Math.max(Number(params.expiresInSeconds || 300), 60), 3600);
    const { data, error } = await client.storage.from(bucket).createSignedUrl(objectPath, expiresIn);
    if (error || !data?.signedUrl) {
      const msg = error?.message || 'Unable to generate expiring signed URL from Supabase.';
      const lower = msg.toLowerCase();
      if (lower.includes('row-level security') || lower.includes('policy') || lower.includes('unauthorized') || lower.includes('jwt')) {
        return {
          ok: false,
          httpStatus: 403,
          code: 'SUPABASE_RLS_DENIED',
          error: `Supabase denied signed URL (${msg}). Ensure Firebase Third-Party Auth, role="authenticated" claim, and supabase/storage_setup.sql RLS policies match the active Firebase project.`,
        };
      }
      return {
        ok: false,
        httpStatus: 502,
        code: 'SIGNED_URL_FAILED',
        error: msg,
      };
    }

    return {
      ok: true,
      signedUrl: data.signedUrl,
      expiresAt: Date.now() + expiresIn * 1000,
      bucket,
      objectPath,
    };
  }

  public async readFileBytes(
    fileId: string,
    requester?: { uid: string; isAdmin?: boolean; firebaseIdToken?: string } | null
  ): Promise<
    | { ok: true; metadata: StoredFileMetadata; bytes: Buffer }
    | { ok: false; httpStatus: number; code: string; error: string }
  > {
    const metadata = this.getMetadata(fileId);
    if (!metadata) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found.' };
    }

    if (metadata.isPrivate) {
      if (!requester?.uid) {
        return {
          ok: false,
          httpStatus: 401,
          code: 'AUTH_REQUIRED',
          error: 'Authentication is required to access private documents.',
        };
      }
      if (requester.uid !== metadata.ownerUid && !requester.isAdmin) {
        return {
          ok: false,
          httpStatus: 403,
          code: 'FORBIDDEN_FILE_ACCESS',
          error: 'Permission denied: You do not own this private document.',
        };
      }
    }

    const client = this.getClient(requester?.firebaseIdToken);
    const { data, error } = await client.storage.from(metadata.bucket).download(metadata.objectPath);
    if (error || !data) {
      return {
        ok: false,
        httpStatus: 404,
        code: 'SUPABASE_DOWNLOAD_FAILED',
        error: error?.message || 'Unable to download file from Supabase Storage.',
      };
    }

    const bytes = Buffer.from(await data.arrayBuffer());
    return { ok: true, metadata, bytes };
  }

  public async deleteFile(
    fileId: string,
    requester: { uid: string; isAdmin?: boolean; firebaseIdToken?: string },
    targetStatus: 'DELETED' | 'REPLACED' = 'DELETED'
  ): Promise<
    | { ok: true; fileId: string; bucket: SupabaseBucketId; objectPath: string }
    | { ok: false; httpStatus: number; code: string; error: string }
  > {
    if (!requester?.uid) {
      return { ok: false, httpStatus: 401, code: 'AUTH_REQUIRED', error: 'Authentication required.' };
    }

    const metadata = this.getMetadata(fileId);
    if (!metadata) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found or already deleted.' };
    }

    if (metadata.ownerUid !== requester.uid && !requester.isAdmin) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'FORBIDDEN_FILE_DELETE',
        error: 'Permission denied: You do not own this file.',
      };
    }

    const client = this.getClient(requester.firebaseIdToken);
    const { error } = await client.storage.from(metadata.bucket).remove([metadata.objectPath]);
    if (error) {
      return {
        ok: false,
        httpStatus: 502,
        code: 'SUPABASE_DELETE_FAILED',
        error: error.message || 'Unable to delete file from Supabase Storage.',
      };
    }

    this.db
      .prepare(`UPDATE storage_objects_index SET status = ?, deleted_at = ? WHERE file_id = ?`)
      .run(targetStatus, Date.now(), fileId);

    return {
      ok: true,
      fileId,
      bucket: metadata.bucket,
      objectPath: metadata.objectPath,
    };
  }

  public async deleteByLocation(
    location: { bucket?: string; objectPath?: string; url?: string },
    requester: { uid: string; isAdmin?: boolean; firebaseIdToken?: string },
    targetStatus: 'DELETED' | 'REPLACED' = 'DELETED'
  ): Promise<
    | { ok: true; fileId?: string; bucket: SupabaseBucketId; objectPath: string }
    | { ok: false; httpStatus: number; code: string; error: string }
  > {
    if (!requester?.uid) {
      return { ok: false, httpStatus: 401, code: 'AUTH_REQUIRED', error: 'Authentication required.' };
    }

    const fromUrl = location.url ? extractSupabaseLocationFromUrl(location.url) : null;
    const bucket = normalizeSupabaseBucket(location.bucket || fromUrl?.bucket);
    const objectPath = String(location.objectPath || fromUrl?.objectPath || '').replace(/^\/+/, '');
    if (!bucket || !objectPath || objectPath.includes('..')) {
      return { ok: false, httpStatus: 400, code: 'INVALID_STORAGE_PATH', error: 'Invalid Supabase bucket or object path.' };
    }

    const indexed = this.getMetadataByLocation(bucket, objectPath);
    const safeUidPrefix = requester.uid.replace(/[^a-zA-Z0-9_-]/g, '_');
    const pathOwnedByRequester =
      objectPath.startsWith(`${requester.uid}/`) || objectPath.startsWith(`${safeUidPrefix}/`);
    const indexedOwnedByRequester = indexed ? indexed.ownerUid === requester.uid : false;

    if (!requester.isAdmin && !indexedOwnedByRequester && !(indexed === null && pathOwnedByRequester)) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'FORBIDDEN_FILE_DELETE',
        error: 'Permission denied: You do not own this file.',
      };
    }

    const client = this.getClient(requester.firebaseIdToken);
    const { error } = await client.storage.from(bucket).remove([objectPath]);
    if (error) {
      return {
        ok: false,
        httpStatus: 502,
        code: 'SUPABASE_DELETE_FAILED',
        error: error.message || 'Unable to delete file from Supabase Storage.',
      };
    }

    if (indexed) {
      this.db
        .prepare(`UPDATE storage_objects_index SET status = ?, deleted_at = ? WHERE file_id = ?`)
        .run(targetStatus, Date.now(), indexed.fileId);
    }

    return {
      ok: true,
      fileId: indexed?.fileId,
      bucket,
      objectPath,
    };
  }

  public async cleanupUnusedFiles(params: {
    requester: { uid: string; isAdmin?: boolean; firebaseIdToken?: string };
    referencedUrlsOrPaths?: string[];
    olderThanMs?: number;
    targetOwnerUid?: string;
  }): Promise<{ scanned: number; deletedCount: number; freedBytes: number; deletedFileIds: string[] }> {
    const ownerFilter =
      params.requester.isAdmin && params.targetOwnerUid
        ? params.targetOwnerUid
        : params.requester.isAdmin && !params.targetOwnerUid
          ? null
          : params.requester.uid;

    const candidates = ownerFilter
      ? this.listFilesForOwner(ownerFilter)
      : this.listAllActiveFiles(500);

    const refsSet = new Set((params.referencedUrlsOrPaths || []).filter(Boolean));
    const cutoff = params.olderThanMs ? Date.now() - params.olderThanMs : Number.MAX_SAFE_INTEGER;

    const deletedFileIds: string[] = [];
    let freedBytes = 0;

    for (const file of candidates) {
      if (file.createdAt > cutoff) continue;
      const apiPath = `/api/storage/files/${encodeURIComponent(file.fileId)}`;
      const isReferenced =
        refsSet.has(file.fileId) ||
        refsSet.has(file.objectPath) ||
        (file.publicUrl ? refsSet.has(file.publicUrl) : false) ||
        refsSet.has(apiPath);

      if (!isReferenced) {
        const res = await this.deleteFile(file.fileId, params.requester);
        if (res.ok) {
          deletedFileIds.push(file.fileId);
          freedBytes += file.sizeBytes;
        }
      }
    }

    return {
      scanned: candidates.length,
      deletedCount: deletedFileIds.length,
      freedBytes,
      deletedFileIds,
    };
  }

  public close(): void {
    this.db.close();
  }

  private rowToMetadata(row: Record<string, any>): StoredFileMetadata {
    return {
      fileId: String(row.file_id),
      ownerUid: String(row.owner_uid),
      ownerEmail: row.owner_email ? String(row.owner_email) : undefined,
      bucket: String(row.bucket) as SupabaseBucketId,
      objectPath: String(row.object_path),
      entityId: row.entity_id ? String(row.entity_id) : undefined,
      entityType: row.entity_type ? String(row.entity_type) : undefined,
      originalFilename: String(row.original_filename),
      mimeType: String(row.mime_type) as AllowedMimeType,
      sizeBytes: Number(row.size_bytes),
      sha256: String(row.sha256),
      publicUrl: row.public_url ? String(row.public_url) : undefined,
      isPrivate: Number(row.is_private) === 1,
      status: (row.status || 'ACTIVE') as StoredFileMetadata['status'],
      createdAt: Number(row.created_at),
      deletedAt: row.deleted_at ? Number(row.deleted_at) : undefined,
    };
  }
}

export function createSupabaseStorageService(options?: StorageServiceOptions): SupabaseStorageService {
  return new SupabaseStorageService(options);
}
