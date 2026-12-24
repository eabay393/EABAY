import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { CloudflareR2Client, createCloudflareR2Client } from './r2Storage';

export const PUBLIC_STORAGE_BUCKETS = [
  'product-images',
  'restaurant-images',
  'business-banners',
  'profile-images',
  'application-media',
] as const;

export const PRIVATE_STORAGE_BUCKETS = [
  'private-documents',
  'payment-receipts',
  'verification-documents',
  'printing-files',
] as const;

export const ALL_STORAGE_BUCKETS = [
  ...PUBLIC_STORAGE_BUCKETS,
  ...PRIVATE_STORAGE_BUCKETS,
] as const;

export type StorageBucketId = (typeof ALL_STORAGE_BUCKETS)[number];
export type StorageProviderKind = 'CLOUDFLARE_R2' | 'LOCAL_DEV_FALLBACK';

export interface StorageBucketRule {
  id: StorageBucketId;
  isPrivate: boolean;
  maxSizeBytes: number;
  maxSizeMb: number;
  allowedMimes: string[];
}

const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const DOC_MIMES = [...IMAGE_MIMES, 'application/pdf'];

export const STORAGE_BUCKET_RULES: Record<StorageBucketId, StorageBucketRule> = {
  'product-images': {
    id: 'product-images',
    isPrivate: false,
    maxSizeBytes: 10 * 1024 * 1024,
    maxSizeMb: 10,
    allowedMimes: IMAGE_MIMES,
  },
  'restaurant-images': {
    id: 'restaurant-images',
    isPrivate: false,
    maxSizeBytes: 10 * 1024 * 1024,
    maxSizeMb: 10,
    allowedMimes: IMAGE_MIMES,
  },
  'business-banners': {
    id: 'business-banners',
    isPrivate: false,
    maxSizeBytes: 10 * 1024 * 1024,
    maxSizeMb: 10,
    allowedMimes: IMAGE_MIMES,
  },
  'profile-images': {
    id: 'profile-images',
    isPrivate: false,
    maxSizeBytes: 5 * 1024 * 1024,
    maxSizeMb: 5,
    allowedMimes: IMAGE_MIMES,
  },
  'application-media': {
    id: 'application-media',
    isPrivate: false,
    maxSizeBytes: 10 * 1024 * 1024,
    maxSizeMb: 10,
    allowedMimes: IMAGE_MIMES,
  },
  'private-documents': {
    id: 'private-documents',
    isPrivate: true,
    maxSizeBytes: 15 * 1024 * 1024,
    maxSizeMb: 15,
    allowedMimes: DOC_MIMES,
  },
  'payment-receipts': {
    id: 'payment-receipts',
    isPrivate: true,
    maxSizeBytes: 15 * 1024 * 1024,
    maxSizeMb: 15,
    allowedMimes: DOC_MIMES,
  },
  'verification-documents': {
    id: 'verification-documents',
    isPrivate: true,
    maxSizeBytes: 15 * 1024 * 1024,
    maxSizeMb: 15,
    allowedMimes: DOC_MIMES,
  },
  'printing-files': {
    id: 'printing-files',
    isPrivate: true,
    maxSizeBytes: 15 * 1024 * 1024,
    maxSizeMb: 15,
    allowedMimes: DOC_MIMES,
  },
};

const FOLDER_TO_BUCKET_ALIAS: Record<string, StorageBucketId> = {
  'product-images': 'product-images',
  products: 'product-images',
  product: 'product-images',
  items: 'product-images',
  'restaurant-images': 'restaurant-images',
  restaurants: 'restaurant-images',
  restaurant: 'restaurant-images',
  menu: 'restaurant-images',
  'business-banners': 'business-banners',
  businesses: 'business-banners',
  business: 'business-banners',
  'business-files': 'business-banners',
  banners: 'business-banners',
  logos: 'business-banners',
  hotels: 'business-banners',
  'profile-images': 'profile-images',
  profiles: 'profile-images',
  profile: 'profile-images',
  avatars: 'profile-images',
  avatar: 'profile-images',
  'application-media': 'application-media',
  media: 'application-media',
  general: 'application-media',
  uploads: 'application-media',
  reviews: 'application-media',
  'private-documents': 'private-documents',
  documents: 'private-documents',
  docs: 'private-documents',
  resumes: 'private-documents',
  support_attachments: 'private-documents',
  'payment-receipts': 'payment-receipts',
  receipts: 'payment-receipts',
  receipt: 'payment-receipts',
  'verification-documents': 'verification-documents',
  verification: 'verification-documents',
  verification_documents: 'verification-documents',
  kyc: 'verification-documents',
  'printing-files': 'printing-files',
  printing: 'printing-files',
  print: 'printing-files',
};

export function resolveStorageBucket(bucketOrFolder?: string): StorageBucketId {
  const key = String(bucketOrFolder || 'application-media')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  return FOLDER_TO_BUCKET_ALIAS[key] || 'application-media';
}

export function isPrivateBucket(bucket: StorageBucketId): boolean {
  return (PRIVATE_STORAGE_BUCKETS as readonly string[]).includes(bucket);
}

export function resolveDefaultStorageDir(): string {
  const configured = String(process.env.LOCAL_STORAGE_DIR || '').trim();
  if (configured) {
    return path.resolve(configured);
  }
  const localDataDir = String(process.env.LOCAL_DATA_DIR || '').trim();
  if (localDataDir) {
    return path.resolve(localDataDir, 'storage');
  }
  return path.resolve(process.cwd(), '.local-data', 'storage');
}

export function resolveDefaultDbPath(): string {
  const configured = String(process.env.SQLITE_DB_PATH || process.env.EABAY_DB_PATH || '').trim();
  if (configured) {
    return configured === ':memory:' ? ':memory:' : path.resolve(configured);
  }
  const dataDir = String(process.env.LOCAL_DATA_DIR || process.env.DATA_DIR || '').trim();
  if (dataDir) {
    return path.resolve(dataDir, 'eabay.sqlite');
  }
  return path.resolve(process.cwd(), '.local-data', 'eabay.sqlite');
}

/**
 * Local disk fallback is strictly opt-in for non-production development only.
 * In production, Cloudflare R2 credentials MUST be configured.
 */
export function isLocalDevFallbackAllowed(): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  return String(process.env.ALLOW_LOCAL_STORAGE_FALLBACK || '').trim().toLowerCase() === 'true';
}

const EPHEMERAL_SIGNING_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  const configured = String(process.env.LOCAL_FILE_SIGNING_SECRET || '').trim();
  if (configured.length >= 16) return configured;
  return EPHEMERAL_SIGNING_SECRET;
}

export function sanitizeFilename(rawName: string, fallbackExt = '.bin'): string {
  const base = path.basename(String(rawName || 'file')).replace(/[\x00-\x1f\x7f]/g, '');
  const extMatch = base.match(/(\.[a-zA-Z0-9]{1,8})$/);
  const ext = (extMatch ? extMatch[1] : fallbackExt).toLowerCase();
  const stem = base
    .slice(0, extMatch ? -extMatch[1].length : undefined)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${stem || 'file'}${ext}`;
}

export function sanitizePathSegment(raw: string): string {
  const clean = String(raw || '').replace(/[^a-zA-Z0-9_.-]/g, '_');
  if (!clean || clean === '.' || clean === '..' || clean.includes('..')) {
    return 'user';
  }
  return clean.slice(0, 96);
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
};

export function sniffMimeTypeFromBytes(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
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
  if (bytes.length >= 6 && bytes.subarray(0, 6).toString('ascii').match(/^GIF8[79]a$/)) {
    return 'image/gif';
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  if (bytes.length >= 5 && bytes.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  return null;
}

export function decodeBase64UploadPayload(rawInput: string): {
  buffer: Buffer;
  embeddedMime: string | null;
} {
  const trimmed = String(rawInput || '').trim();
  const dataUrlMatch = trimmed.match(/^data:([^;]+);base64,(.+)$/i);
  if (dataUrlMatch) {
    return {
      embeddedMime: dataUrlMatch[1].trim().toLowerCase(),
      buffer: Buffer.from(dataUrlMatch[2], 'base64'),
    };
  }
  return {
    embeddedMime: null,
    buffer: Buffer.from(trimmed, 'base64'),
  };
}

export class StorageValidationError extends Error {
  public readonly code: string;
  public readonly httpStatus: number;

  constructor(code: string, message: string, httpStatus = 400) {
    super(message);
    this.name = 'StorageValidationError';
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export interface StoredFileMetadata {
  fileId: string;
  ownerUid: string;
  ownerEmail?: string;
  provider: StorageProviderKind;
  bucket: StorageBucketId;
  r2Bucket?: string;
  objectPath: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  isPrivate: boolean;
  publicUrl?: string;
  entityId?: string;
  entityType?: string;
  createdAt: number;
  deletedAt?: number | null;
}

export interface UploadFileInput {
  ownerUid: string;
  ownerEmail?: string;
  filename: string;
  mimeType?: string;
  bucket?: string;
  entityId?: string;
  entityType?: string;
  replacePreviousFileId?: string;
  replacePreviousUrl?: string;
  deduplicate?: boolean;
  bytes: Buffer;
}

export interface UploadFileResult {
  success: true;
  provider: StorageProviderKind;
  fileId: string;
  bucket: StorageBucketId;
  objectPath: string;
  url: string;
  publicUrl?: string;
  downloadUrl: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  isPrivate: boolean;
  deduplicated: boolean;
  uploadedAt: number;
}

export interface PresignUploadInput {
  ownerUid: string;
  ownerEmail?: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  bucket?: string;
  entityId?: string;
  entityType?: string;
  expiresInSeconds?: number;
}

export interface PresignUploadResult {
  ok: true;
  provider: 'CLOUDFLARE_R2';
  fileId: string;
  bucket: StorageBucketId;
  r2Bucket: string;
  r2Key: string;
  uploadUrl: string;
  expiresAt: number;
  mimeType: string;
  isPrivate: boolean;
  publicUrl?: string;
}

export interface StorageRequester {
  uid: string;
  isAdmin?: boolean;
}

export interface SignedUrlResult {
  ok: true;
  signedUrl: string;
  expiresAt: number;
  bucket: StorageBucketId;
  objectPath: string;
}

export interface StorageFailureResult {
  ok: false;
  httpStatus: number;
  code: string;
  error: string;
}

export interface StorageServiceOptions {
  storageDir?: string;
  dbPath?: string;
  userQuotaMb?: number;
  r2Client?: CloudflareR2Client;
}

function parseQuotaMb(raw: unknown, fallback: number): number {
  const cleaned = String(raw ?? '').trim();
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

export function extractLocalFileLocation(rawUrlOrRef?: string): {
  bucket?: StorageBucketId;
  objectPath?: string;
  fileId?: string;
} | null {
  const raw = String(rawUrlOrRef || '').trim();
  if (!raw) return null;

  const publicMatch = raw.match(/\/api\/local-files\/([a-z0-9-]+)\/(.+?)(?:\?.*)?$/i);
  if (publicMatch) {
    const bucket = resolveStorageBucket(publicMatch[1]);
    return {
      bucket,
      objectPath: decodeURIComponent(publicMatch[2]),
    };
  }

  const fileMatch = raw.match(/\/api\/(?:storage\/files|local-files-private)\/([^/?#]+)/i);
  if (fileMatch) {
    return {
      fileId: decodeURIComponent(fileMatch[1]),
    };
  }

  return null;
}

export class StorageService {
  private readonly storageDir: string;
  private readonly dbPath: string;
  private readonly userQuotaBytes: number;
  private readonly db: DatabaseSync;
  public readonly r2: CloudflareR2Client;

  constructor(options: StorageServiceOptions = {}) {
    this.storageDir = path.resolve(options.storageDir || resolveDefaultStorageDir());
    this.dbPath = options.dbPath || resolveDefaultDbPath();
    const quotaMb = parseQuotaMb(options.userQuotaMb ?? process.env.STORAGE_QUOTA_MB ?? process.env.LOCAL_STORAGE_QUOTA_MB, 250);
    this.userQuotaBytes = quotaMb * 1024 * 1024;
    this.r2 = options.r2Client || createCloudflareR2Client();

    if (this.dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(this.dbPath);
    this.initSchema();
  }

  private initSchema(): void {
    // Keep existing local_storage_files table name so all existing file metadata is preserved
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_storage_files (
        file_id TEXT PRIMARY KEY,
        owner_uid TEXT NOT NULL,
        owner_email TEXT,
        bucket TEXT NOT NULL,
        object_path TEXT NOT NULL,
        original_filename TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes INTEGER NOT NULL,
        sha256 TEXT NOT NULL,
        is_private INTEGER NOT NULL,
        public_url TEXT,
        entity_id TEXT,
        entity_type TEXT,
        created_at INTEGER NOT NULL,
        deleted_at INTEGER
      );
      CREATE INDEX IF NOT EXISTS idx_local_files_owner ON local_storage_files(owner_uid, deleted_at);
      CREATE INDEX IF NOT EXISTS idx_local_files_bucket_path ON local_storage_files(bucket, object_path);
      CREATE INDEX IF NOT EXISTS idx_local_files_sha ON local_storage_files(owner_uid, bucket, sha256, deleted_at);
    `);

    // Add R2 provider tracking columns safely (idempotent migration)
    const cols = this.db.prepare(`PRAGMA table_info(local_storage_files)`).all() as Array<{ name: string }>;
    const existingNames = new Set(cols.map((c) => c.name));
    if (!existingNames.has('provider')) {
      this.db.exec(`ALTER TABLE local_storage_files ADD COLUMN provider TEXT DEFAULT 'LOCAL_DEV_FALLBACK'`);
    }
    if (!existingNames.has('r2_bucket')) {
      this.db.exec(`ALTER TABLE local_storage_files ADD COLUMN r2_bucket TEXT`);
    }
    if (!existingNames.has('upload_status')) {
      this.db.exec(`ALTER TABLE local_storage_files ADD COLUMN upload_status TEXT DEFAULT 'ACTIVE'`);
    }
  }

  public getStorageDir(): string {
    return this.storageDir;
  }

  public getActiveMode(): 'r2' | 'local-dev' | 'unconfigured' {
    if (this.r2.isConfigured()) return 'r2';
    if (isLocalDevFallbackAllowed()) return 'local-dev';
    return 'unconfigured';
  }

  private assertWritableProvider(): StorageProviderKind {
    if (this.r2.isConfigured()) return 'CLOUDFLARE_R2';
    if (isLocalDevFallbackAllowed()) return 'LOCAL_DEV_FALLBACK';
    const status = this.r2.getStatus();
    throw new StorageValidationError(
      'R2_NOT_CONFIGURED',
      `Cloudflare R2 storage is not configured on the server. Missing environment variables: ${status.missingEnvVars.join(', ')}.`,
      503
    );
  }

  private ensureLocalBucketDir(bucket: StorageBucketId): void {
    fs.mkdirSync(path.join(this.storageDir, bucket), { recursive: true });
  }

  private resolveSafeDiskPath(bucket: StorageBucketId, objectPath: string): string {
    const normalizedRel = path.posix.normalize(String(objectPath || '').replace(/\\/g, '/'));
    if (
      !normalizedRel ||
      normalizedRel.startsWith('/') ||
      normalizedRel.startsWith('../') ||
      normalizedRel.includes('/../') ||
      normalizedRel.includes('\0')
    ) {
      throw new StorageValidationError('INVALID_PATH', 'Invalid file path.', 400);
    }

    const bucketRoot = path.resolve(this.storageDir, bucket);
    const fullPath = path.resolve(bucketRoot, normalizedRel);
    if (!fullPath.startsWith(bucketRoot + path.sep)) {
      throw new StorageValidationError('INVALID_PATH', 'Path escapes storage directory.', 400);
    }
    return fullPath;
  }

  public buildSignedToken(fileId: string, expiresAtSec: number): string {
    const payload = `${fileId}:${expiresAtSec}`;
    return crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex');
  }

  public verifySignedToken(fileId: string, expiresAtSec: number, signature: string): boolean {
    if (!fileId || !Number.isFinite(expiresAtSec) || !signature) return false;
    const nowSec = Math.floor(Date.now() / 1000);
    if (expiresAtSec < nowSec) return false;
    const expected = this.buildSignedToken(fileId, expiresAtSec);
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(String(signature), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  public createLocalPrivateSignedUrl(fileId: string, expiresInSeconds = 300): { signedUrl: string; expiresAt: number } {
    const clampedSec = Math.min(Math.max(Number(expiresInSeconds) || 300, 30), 3600);
    const expiresAtSec = Math.floor(Date.now() / 1000) + clampedSec;
    const sig = this.buildSignedToken(fileId, expiresAtSec);
    return {
      signedUrl: `/api/local-files-private/${encodeURIComponent(fileId)}?exp=${expiresAtSec}&sig=${sig}`,
      expiresAt: expiresAtSec * 1000,
    };
  }

  private rowToMetadata(row: Record<string, any>): StoredFileMetadata {
    const rawProvider = String(row.provider || 'LOCAL_DEV_FALLBACK');
    const provider: StorageProviderKind = rawProvider === 'CLOUDFLARE_R2' ? 'CLOUDFLARE_R2' : 'LOCAL_DEV_FALLBACK';
    return {
      fileId: String(row.file_id),
      ownerUid: String(row.owner_uid),
      ownerEmail: row.owner_email ? String(row.owner_email) : undefined,
      provider,
      bucket: resolveStorageBucket(row.bucket),
      r2Bucket: row.r2_bucket ? String(row.r2_bucket) : undefined,
      objectPath: String(row.object_path),
      originalFilename: String(row.original_filename),
      mimeType: String(row.mime_type),
      sizeBytes: Number(row.size_bytes),
      sha256: String(row.sha256),
      isPrivate: Boolean(row.is_private),
      publicUrl: row.public_url ? String(row.public_url) : undefined,
      entityId: row.entity_id ? String(row.entity_id) : undefined,
      entityType: row.entity_type ? String(row.entity_type) : undefined,
      createdAt: Number(row.created_at),
      deletedAt: row.deleted_at != null ? Number(row.deleted_at) : null,
    };
  }

  public getPublicConfig() {
    const r2Status = this.r2.getStatus();
    const activeMode = this.getActiveMode();
    const ready = activeMode === 'r2' || activeMode === 'local-dev';

    return {
      provider: activeMode === 'r2' ? 'Cloudflare R2' : activeMode === 'local-dev' ? 'Local Dev Fallback (R2 unset)' : 'Cloudflare R2 (Not Configured)',
      activeStorageMode: activeMode,
      r2Configured: r2Status.configured,
      connected: ready,
      missingEnvVars: r2Status.missingEnvVars,
      r2PublicBucket: r2Status.publicBucketName,
      r2PrivateBucket: r2Status.privateBucketName,
      r2EffectivePrivateBucket: r2Status.effectivePrivateBucket,
      r2PrivateBucketFallbackActive: r2Status.privateBucketFallbackActive,
      r2Region: r2Status.region,
      r2ConfigWarning: r2Status.configWarning,
      r2ConfigError: r2Status.configError,
      r2PublicUrlConfigured: r2Status.publicUrlConfigured,
      r2EndpointHost: r2Status.endpointHost,
      storageDirConfigured: activeMode === 'local-dev',
      buckets: ALL_STORAGE_BUCKETS.map((id) => {
        const rule = STORAGE_BUCKET_RULES[id];
        return {
          id,
          public: !rule.isPrivate,
          maxSizeMb: rule.maxSizeMb,
          allowedMimes: rule.allowedMimes,
          ready,
        };
      }),
      bucketsReady: ready ? [...ALL_STORAGE_BUCKETS] : [],
      missingBuckets: ready ? [] : [...ALL_STORAGE_BUCKETS],
      blocker: r2Status.configError
        ? r2Status.configError
        : r2Status.configured
          ? null
          : `Add server-side Cloudflare R2 variables: ${r2Status.missingEnvVars.join(', ')}`,
      userQuotaMb: Math.round(this.userQuotaBytes / (1024 * 1024)),
      supportedMimeTypes: DOC_MIMES,
    };
  }

  public getUserUsage(ownerUid: string): {
    usedBytes: number;
    quotaBytes: number;
    fileCount: number;
    percentUsed: number;
  } {
    const row = this.db
      .prepare(
        `SELECT COALESCE(SUM(size_bytes), 0) AS used_bytes, COUNT(*) AS file_count
         FROM local_storage_files
         WHERE owner_uid = ? AND deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'`
      )
      .get(ownerUid) as { used_bytes: number; file_count: number };
    const usedBytes = Number(row?.used_bytes || 0);
    const fileCount = Number(row?.file_count || 0);
    return {
      usedBytes,
      quotaBytes: this.userQuotaBytes,
      fileCount,
      percentUsed: Math.min(100, Math.round((usedBytes / this.userQuotaBytes) * 1000) / 10),
    };
  }

  /**
   * Generates a short-lived presigned PUT URL for direct browser → Cloudflare R2 upload.
   */
  public async createPresignedUpload(input: PresignUploadInput): Promise<PresignUploadResult | StorageFailureResult> {
    if (!input.ownerUid) {
      return { ok: false, httpStatus: 401, code: 'AUTH_REQUIRED', error: 'Please sign in before uploading files.' };
    }
    if (!this.r2.isConfigured()) {
      const missing = this.r2.getStatus().missingEnvVars.join(', ');
      return {
        ok: false,
        httpStatus: 503,
        code: 'R2_NOT_CONFIGURED',
        error: `Cloudflare R2 direct presigned uploads require: ${missing}.`,
      };
    }

    const bucket = resolveStorageBucket(input.bucket);
    const rule = STORAGE_BUCKET_RULES[bucket];
    const mimeType = String(input.mimeType || '').trim().toLowerCase();
    const sizeBytes = Number(input.sizeBytes);

    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
      return { ok: false, httpStatus: 400, code: 'EMPTY_FILE', error: 'Valid positive file size is required.' };
    }
    if (sizeBytes > rule.maxSizeBytes) {
      return {
        ok: false,
        httpStatus: 413,
        code: 'FILE_TOO_LARGE',
        error: `File exceeds the ${rule.maxSizeMb} MB limit for this folder.`,
      };
    }
    if (!rule.allowedMimes.includes(mimeType)) {
      const label = rule.allowedMimes.includes('application/pdf') ? 'JPG, PNG, WEBP, GIF, or PDF' : 'JPG, PNG, WEBP, or GIF';
      return {
        ok: false,
        httpStatus: 415,
        code: 'UNSUPPORTED_FILE_TYPE',
        error: `Unsupported file format. Please upload ${label}.`,
      };
    }

    const usage = this.getUserUsage(input.ownerUid);
    if (usage.usedBytes + sizeBytes > this.userQuotaBytes) {
      return {
        ok: false,
        httpStatus: 413,
        code: 'QUOTA_EXCEEDED',
        error: 'Storage limit reached. Delete unused files to upload more.',
      };
    }

    const fileId = `f_${Date.now().toString(36)}_${crypto.randomBytes(6).toString('hex')}`;
    const safeOwner = sanitizePathSegment(input.ownerUid);
    const safeFile = sanitizeFilename(input.filename, MIME_TO_EXT[mimeType] || '.bin');
    const relPath = `${safeOwner}/${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}-${safeFile}`;
    const isPrivate = isPrivateBucket(bucket);
    if (isPrivate) {
      await this.r2.ensurePrivateBucketResolved();
    }
    const { r2Bucket, r2Key } = this.r2.resolveBucketAndKey(bucket, relPath, isPrivate);

    const { uploadUrl, expiresAt } = await this.r2.createPresignedPutUrl({
      r2Bucket,
      r2Key,
      contentType: mimeType,
      contentLength: sizeBytes,
      expiresInSeconds: input.expiresInSeconds,
    });

    const publicUrl = isPrivate
      ? undefined
      : this.r2.buildPublicUrl(r2Key) || `/api/storage/files/${encodeURIComponent(fileId)}`;

    this.db
      .prepare(
        `INSERT INTO local_storage_files (
          file_id, owner_uid, owner_email, provider, bucket, r2_bucket, object_path,
          original_filename, mime_type, size_bytes, sha256,
          is_private, public_url, entity_id, entity_type, upload_status, created_at, deleted_at
        ) VALUES (?, ?, ?, 'CLOUDFLARE_R2', ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, 'PENDING', ?, NULL)`
      )
      .run(
        fileId,
        input.ownerUid,
        input.ownerEmail || null,
        bucket,
        r2Bucket,
        r2Key,
        safeFile,
        mimeType,
        sizeBytes,
        isPrivate ? 1 : 0,
        publicUrl || null,
        input.entityId || null,
        input.entityType || null,
        Date.now()
      );

    return {
      ok: true,
      provider: 'CLOUDFLARE_R2',
      fileId,
      bucket,
      r2Bucket,
      r2Key,
      uploadUrl,
      expiresAt,
      mimeType,
      isPrivate,
      publicUrl,
    };
  }

  public async confirmPresignedUpload(
    fileId: string,
    requester: StorageRequester
  ): Promise<{ ok: true; file: StoredFileMetadata; url: string } | StorageFailureResult> {
    const row = this.db
      .prepare(`SELECT * FROM local_storage_files WHERE file_id = ? AND deleted_at IS NULL`)
      .get(fileId) as Record<string, any> | undefined;
    if (!row) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'Upload record not found.' };
    }
    const meta = this.rowToMetadata(row);
    if (!requester.isAdmin && meta.ownerUid !== requester.uid) {
      return { ok: false, httpStatus: 403, code: 'FORBIDDEN', error: 'Permission denied.' };
    }
    if (meta.provider !== 'CLOUDFLARE_R2' || !meta.r2Bucket) {
      return { ok: false, httpStatus: 400, code: 'INVALID_PROVIDER', error: 'Not a presigned R2 upload.' };
    }

    const head = await this.r2.headObject(meta.r2Bucket, meta.objectPath);
    if (!head.exists) {
      return { ok: false, httpStatus: 404, code: 'OBJECT_NOT_UPLOADED', error: 'File was not found in Cloudflare R2.' };
    }

    const finalSize = head.contentLength ?? meta.sizeBytes;
    const rule = STORAGE_BUCKET_RULES[meta.bucket];
    if (finalSize > rule.maxSizeBytes) {
      await this.r2.deleteObject(meta.r2Bucket, meta.objectPath).catch(() => {});
      this.db.prepare(`UPDATE local_storage_files SET deleted_at = ? WHERE file_id = ?`).run(Date.now(), fileId);
      return {
        ok: false,
        httpStatus: 413,
        code: 'FILE_TOO_LARGE',
        error: `Uploaded file exceeds the ${rule.maxSizeMb} MB limit and was removed.`,
      };
    }

    this.db
      .prepare(`UPDATE local_storage_files SET upload_status = 'ACTIVE', size_bytes = ? WHERE file_id = ?`)
      .run(finalSize, fileId);

    let url = meta.publicUrl || `/api/storage/files/${encodeURIComponent(fileId)}`;
    if (meta.isPrivate) {
      const signed = await this.r2.createPresignedGetUrl({
        r2Bucket: meta.r2Bucket,
        r2Key: meta.objectPath,
        expiresInSeconds: 300,
      });
      url = signed.signedUrl;
    }

    return {
      ok: true,
      file: { ...meta, sizeBytes: finalSize },
      url,
    };
  }

  public async uploadFile(input: UploadFileInput): Promise<UploadFileResult> {
    if (!input.ownerUid) {
      throw new StorageValidationError('AUTH_REQUIRED', 'Please sign in before uploading files.', 401);
    }
    if (!Buffer.isBuffer(input.bytes) || input.bytes.length === 0) {
      throw new StorageValidationError('EMPTY_FILE', 'The selected file is empty.', 400);
    }

    const provider = this.assertWritableProvider();
    const bucket = resolveStorageBucket(input.bucket);
    const rule = STORAGE_BUCKET_RULES[bucket];

    if (input.bytes.length > rule.maxSizeBytes) {
      throw new StorageValidationError(
        'FILE_TOO_LARGE',
        `File exceeds the ${rule.maxSizeMb} MB limit for this folder.`,
        413
      );
    }

    const sniffedMime = sniffMimeTypeFromBytes(input.bytes);
    const declaredMime = String(input.mimeType || '').trim().toLowerCase();
    const mimeType = sniffedMime || declaredMime;

    if (!mimeType || !rule.allowedMimes.includes(mimeType)) {
      const label = rule.allowedMimes.includes('application/pdf')
        ? 'JPG, PNG, WEBP, GIF, or PDF'
        : 'JPG, PNG, WEBP, or GIF';
      throw new StorageValidationError(
        'UNSUPPORTED_FILE_TYPE',
        `Unsupported file format. Please upload ${label}.`,
        415
      );
    }

    if (
      sniffedMime &&
      declaredMime &&
      sniffedMime !== declaredMime &&
      !(declaredMime === 'image/jpg' && sniffedMime === 'image/jpeg')
    ) {
      throw new StorageValidationError(
        'MIME_MISMATCH',
        'File contents do not match the declared file type.',
        400
      );
    }

    const usage = this.getUserUsage(input.ownerUid);
    if (usage.usedBytes + input.bytes.length > this.userQuotaBytes) {
      throw new StorageValidationError(
        'QUOTA_EXCEEDED',
        'Storage limit reached. Delete unused files to upload more.',
        413
      );
    }

    const sha256 = crypto.createHash('sha256').update(input.bytes).digest('hex');

    if (input.deduplicate !== false) {
      const existing = this.db
        .prepare(
          `SELECT * FROM local_storage_files
           WHERE owner_uid = ? AND bucket = ? AND sha256 = ? AND provider = ?
             AND deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'
           ORDER BY created_at DESC LIMIT 1`
        )
        .get(input.ownerUid, bucket, sha256, provider) as Record<string, any> | undefined;

      if (existing) {
        const meta = this.rowToMetadata(existing);
        let exists = false;
        let accessUrl = meta.publicUrl || `/api/storage/files/${encodeURIComponent(meta.fileId)}`;
        if (meta.provider === 'CLOUDFLARE_R2' && meta.r2Bucket) {
          const head = await this.r2.headObject(meta.r2Bucket, meta.objectPath);
          exists = head.exists;
          if (exists && meta.isPrivate) {
            const signed = await this.r2.createPresignedGetUrl({
              r2Bucket: meta.r2Bucket,
              r2Key: meta.objectPath,
              expiresInSeconds: 300,
            });
            accessUrl = signed.signedUrl;
          }
        } else {
          const diskPath = this.resolveSafeDiskPath(meta.bucket, meta.objectPath);
          exists = fs.existsSync(diskPath);
          if (exists && meta.isPrivate) {
            accessUrl = this.createLocalPrivateSignedUrl(meta.fileId).signedUrl;
          }
        }

        if (exists) {
          return {
            success: true,
            provider: meta.provider,
            fileId: meta.fileId,
            bucket: meta.bucket,
            objectPath: meta.objectPath,
            url: accessUrl,
            publicUrl: meta.publicUrl,
            downloadUrl: `/api/storage/files/${encodeURIComponent(meta.fileId)}?download=1`,
            mimeType: meta.mimeType,
            sizeBytes: meta.sizeBytes,
            sha256: meta.sha256,
            isPrivate: meta.isPrivate,
            deduplicated: true,
            uploadedAt: meta.createdAt,
          };
        }
      }
    }

    const fileId = `f_${Date.now().toString(36)}_${crypto.randomBytes(6).toString('hex')}`;
    const safeOwner = sanitizePathSegment(input.ownerUid);
    const safeFile = sanitizeFilename(input.filename, MIME_TO_EXT[mimeType] || '.bin');
    const storedName = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}-${safeFile}`;
    const relPath = `${safeOwner}/${storedName}`;
    const createdAt = Date.now();
    const isPrivate = isPrivateBucket(bucket);

    let storedObjectPath = relPath;
    let r2BucketName: string | null = null;
    let publicUrl: string | undefined;
    let accessUrl: string;

    if (provider === 'CLOUDFLARE_R2') {
      const target = this.r2.resolveBucketAndKey(bucket, relPath, isPrivate);
      const putResult = await this.r2.putObject({
        r2Bucket: target.r2Bucket,
        r2Key: target.r2Key,
        bytes: input.bytes,
        contentType: mimeType,
        isPrivate,
        sha256,
        ownerUid: input.ownerUid,
      });
      r2BucketName = putResult.r2Bucket;
      storedObjectPath = target.r2Key;

      if (isPrivate) {
        const signed = await this.r2.createPresignedGetUrl({
          r2Bucket: r2BucketName,
          r2Key: target.r2Key,
          expiresInSeconds: 300,
        });
        accessUrl = signed.signedUrl;
      } else {
        publicUrl = this.r2.buildPublicUrl(target.r2Key) || `/api/storage/files/${encodeURIComponent(fileId)}`;
        accessUrl = publicUrl;
      }
    } else {
      this.ensureLocalBucketDir(bucket);
      const diskPath = this.resolveSafeDiskPath(bucket, relPath);
      fs.mkdirSync(path.dirname(diskPath), { recursive: true });
      fs.writeFileSync(diskPath, input.bytes);
      publicUrl = isPrivate
        ? undefined
        : `/api/local-files/${encodeURIComponent(bucket)}/${relPath.split('/').map(encodeURIComponent).join('/')}`;
      accessUrl = isPrivate ? this.createLocalPrivateSignedUrl(fileId).signedUrl : publicUrl!;
    }

    this.db
      .prepare(
        `INSERT INTO local_storage_files (
          file_id, owner_uid, owner_email, provider, bucket, r2_bucket, object_path,
          original_filename, mime_type, size_bytes, sha256,
          is_private, public_url, entity_id, entity_type, upload_status, created_at, deleted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, NULL)`
      )
      .run(
        fileId,
        input.ownerUid,
        input.ownerEmail || null,
        provider,
        bucket,
        r2BucketName,
        storedObjectPath,
        safeFile,
        mimeType,
        input.bytes.length,
        sha256,
        isPrivate ? 1 : 0,
        publicUrl || null,
        input.entityId || null,
        input.entityType || null,
        createdAt
      );

    // Best-effort cleanup of replaced file owned by the same user
    if (input.replacePreviousFileId) {
      await this.deleteFile(input.replacePreviousFileId, { uid: input.ownerUid }).catch(() => {});
    } else if (input.replacePreviousUrl) {
      await this.deleteByLocation({ url: input.replacePreviousUrl }, { uid: input.ownerUid }).catch(() => {});
    }

    return {
      success: true,
      provider,
      fileId,
      bucket,
      objectPath: storedObjectPath,
      url: accessUrl,
      publicUrl,
      downloadUrl: `/api/storage/files/${encodeURIComponent(fileId)}?download=1`,
      mimeType,
      sizeBytes: input.bytes.length,
      sha256,
      isPrivate,
      deduplicated: false,
      uploadedAt: createdAt,
    };
  }

  public getMetadata(fileId: string): StoredFileMetadata | null {
    const row = this.db
      .prepare(
        `SELECT * FROM local_storage_files
         WHERE file_id = ? AND deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'`
      )
      .get(fileId) as Record<string, any> | undefined;
    return row ? this.rowToMetadata(row) : null;
  }

  public listFilesForOwner(ownerUid: string, bucketOrFolder?: string): StoredFileMetadata[] {
    if (bucketOrFolder) {
      const bucket = resolveStorageBucket(bucketOrFolder);
      const rows = this.db
        .prepare(
          `SELECT * FROM local_storage_files
           WHERE owner_uid = ? AND bucket = ? AND deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'
           ORDER BY created_at DESC LIMIT 500`
        )
        .all(ownerUid, bucket) as Record<string, any>[];
      return rows.map((r) => this.rowToMetadata(r));
    }

    const rows = this.db
      .prepare(
        `SELECT * FROM local_storage_files
         WHERE owner_uid = ? AND deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'
         ORDER BY created_at DESC LIMIT 500`
      )
      .all(ownerUid) as Record<string, any>[];
    return rows.map((r) => this.rowToMetadata(r));
  }

  public listAllActiveFiles(limit = 500): StoredFileMetadata[] {
    const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 1000);
    const rows = this.db
      .prepare(
        `SELECT * FROM local_storage_files
         WHERE deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'
         ORDER BY created_at DESC LIMIT ?`
      )
      .all(safeLimit) as Record<string, any>[];
    return rows.map((r) => this.rowToMetadata(r));
  }

  public async getSignedAccessUrl(
    target: {
      fileId?: string;
      bucket?: string;
      objectPath?: string;
      expiresInSeconds?: number;
      download?: boolean;
      filename?: string;
    },
    requester: StorageRequester
  ): Promise<SignedUrlResult | StorageFailureResult> {
    let meta: StoredFileMetadata | null = null;
    if (target.fileId) {
      meta = this.getMetadata(String(target.fileId));
    } else if (target.bucket && target.objectPath) {
      const bucket = resolveStorageBucket(target.bucket);
      const row = this.db
        .prepare(
          `SELECT * FROM local_storage_files
           WHERE bucket = ? AND object_path = ? AND deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'
           LIMIT 1`
        )
        .get(bucket, String(target.objectPath)) as Record<string, any> | undefined;
      meta = row ? this.rowToMetadata(row) : null;
    } else if (target.objectPath) {
      const cleanPath = String(target.objectPath).replace(/^\/+/, '');
      const row = this.db
        .prepare(
          `SELECT * FROM local_storage_files
           WHERE object_path = ? AND deleted_at IS NULL AND COALESCE(upload_status, 'ACTIVE') = 'ACTIVE'
           LIMIT 1`
        )
        .get(cleanPath) as Record<string, any> | undefined;
      meta = row ? this.rowToMetadata(row) : null;
    }

    if (!meta) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found.' };
    }

    if (meta.isPrivate && !requester.isAdmin && meta.ownerUid !== requester.uid) {
      return { ok: false, httpStatus: 403, code: 'FORBIDDEN', error: 'You do not have permission to access this file.' };
    }

    if (!meta.isPrivate && meta.publicUrl && !target.download) {
      return {
        ok: true,
        signedUrl: meta.publicUrl,
        expiresAt: Date.now() + 3600 * 1000,
        bucket: meta.bucket,
        objectPath: meta.objectPath,
      };
    }

    if (meta.provider === 'CLOUDFLARE_R2' && meta.r2Bucket) {
      if (!this.r2.isConfigured()) {
        return {
          ok: false,
          httpStatus: 503,
          code: 'R2_NOT_CONFIGURED',
          error: 'Cloudflare R2 is not configured to sign this private file.',
        };
      }
      const safeName = String(target.filename || meta.originalFilename || 'document').replace(/[\r\n"]/g, '');
      const responseContentDisposition = target.download
        ? `attachment; filename="${safeName}"`
        : `inline; filename="${safeName}"`;
      const { signedUrl, expiresAt } = await this.r2.createPresignedGetUrl({
        r2Bucket: meta.r2Bucket,
        r2Key: meta.objectPath,
        expiresInSeconds: target.expiresInSeconds,
        responseContentDisposition,
      });
      return {
        ok: true,
        signedUrl,
        expiresAt,
        bucket: meta.bucket,
        objectPath: meta.objectPath,
      };
    }

    const { signedUrl, expiresAt } = this.createLocalPrivateSignedUrl(meta.fileId, target.expiresInSeconds);
    return {
      ok: true,
      signedUrl,
      expiresAt,
      bucket: meta.bucket,
      objectPath: meta.objectPath,
    };
  }

  public async readPublicFileBytes(
    rawBucket: string,
    rawObjectPath: string
  ): Promise<{ ok: true; bytes: Buffer; mimeType: string; filename: string } | StorageFailureResult> {
    const bucket = resolveStorageBucket(rawBucket);
    if (isPrivateBucket(bucket)) {
      return { ok: false, httpStatus: 403, code: 'PRIVATE_FILE', error: 'Private files require a signed link.' };
    }

    let diskPath: string;
    try {
      diskPath = this.resolveSafeDiskPath(bucket, rawObjectPath);
    } catch {
      return { ok: false, httpStatus: 400, code: 'INVALID_PATH', error: 'Invalid file path.' };
    }

    if (!fs.existsSync(diskPath)) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found.' };
    }

    const bytes = fs.readFileSync(diskPath);
    const row = this.db
      .prepare(
        `SELECT mime_type, original_filename FROM local_storage_files
         WHERE bucket = ? AND object_path = ? AND deleted_at IS NULL LIMIT 1`
      )
      .get(bucket, rawObjectPath) as { mime_type?: string; original_filename?: string } | undefined;

    const mimeType = row?.mime_type || sniffMimeTypeFromBytes(bytes) || 'application/octet-stream';
    const filename = row?.original_filename || path.basename(diskPath);
    return { ok: true, bytes, mimeType, filename };
  }

  public async readFileBytes(
    fileId: string,
    requester: StorageRequester | null
  ): Promise<{ ok: true; bytes: Buffer; metadata: StoredFileMetadata } | StorageFailureResult> {
    const meta = this.getMetadata(fileId);
    if (!meta) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found.' };
    }

    if (meta.isPrivate) {
      if (!requester) {
        return { ok: false, httpStatus: 401, code: 'AUTH_REQUIRED', error: 'Sign in to access this private file.' };
      }
      if (!requester.isAdmin && meta.ownerUid !== requester.uid) {
        return { ok: false, httpStatus: 403, code: 'FORBIDDEN', error: 'You do not have permission to view this file.' };
      }
    }

    if (meta.provider === 'CLOUDFLARE_R2' && meta.r2Bucket) {
      if (!this.r2.isConfigured()) {
        return {
          ok: false,
          httpStatus: 503,
          code: 'R2_NOT_CONFIGURED',
          error: 'Cloudflare R2 credentials are not configured on the server.',
        };
      }
      try {
        const bytes = await this.r2.getObjectBytes(meta.r2Bucket, meta.objectPath);
        return { ok: true, bytes, metadata: meta };
      } catch (err: any) {
        return {
          ok: false,
          httpStatus: 404,
          code: 'FILE_MISSING',
          error: err?.message || 'File could not be retrieved from Cloudflare R2.',
        };
      }
    }

    const diskPath = this.resolveSafeDiskPath(meta.bucket, meta.objectPath);
    if (!fs.existsSync(diskPath)) {
      return { ok: false, httpStatus: 404, code: 'FILE_MISSING', error: 'File is missing from disk.' };
    }

    return {
      ok: true,
      bytes: fs.readFileSync(diskPath),
      metadata: meta,
    };
  }

  public async deleteFile(
    fileId: string,
    requester: StorageRequester
  ): Promise<{ ok: true; fileId: string; bucket: StorageBucketId; objectPath: string } | StorageFailureResult> {
    const meta = this.getMetadata(fileId);
    if (!meta) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found.' };
    }

    if (!requester.isAdmin && meta.ownerUid !== requester.uid) {
      return { ok: false, httpStatus: 403, code: 'FORBIDDEN', error: 'You do not have permission to delete this file.' };
    }

    this.db.prepare(`UPDATE local_storage_files SET deleted_at = ? WHERE file_id = ?`).run(Date.now(), fileId);

    if (meta.provider === 'CLOUDFLARE_R2' && meta.r2Bucket && this.r2.isConfigured()) {
      await this.r2.deleteObject(meta.r2Bucket, meta.objectPath).catch(() => {});
    } else {
      try {
        const diskPath = this.resolveSafeDiskPath(meta.bucket, meta.objectPath);
        if (fs.existsSync(diskPath)) {
          fs.unlinkSync(diskPath);
        }
      } catch {
        // Ignore missing disk file after marking deleted
      }
    }

    return { ok: true, fileId: meta.fileId, bucket: meta.bucket, objectPath: meta.objectPath };
  }

  public async deleteByLocation(
    target: { url?: string; bucket?: string; objectPath?: string },
    requester: StorageRequester
  ): Promise<{ ok: true; fileId: string; bucket: StorageBucketId; objectPath: string } | StorageFailureResult> {
    if (target.url) {
      const byPublicUrl = this.db
        .prepare(
          `SELECT file_id FROM local_storage_files
           WHERE public_url = ? AND deleted_at IS NULL LIMIT 1`
        )
        .get(String(target.url)) as { file_id?: string } | undefined;
      if (byPublicUrl?.file_id) {
        return this.deleteFile(byPublicUrl.file_id, requester);
      }
    }

    const parsed = target.url ? extractLocalFileLocation(target.url) : null;
    if (parsed?.fileId) {
      return this.deleteFile(parsed.fileId, requester);
    }

    const bucket = target.bucket ? resolveStorageBucket(target.bucket) : parsed?.bucket;
    const objectPath = target.objectPath || parsed?.objectPath;
    if (!bucket || !objectPath) {
      return { ok: false, httpStatus: 400, code: 'INVALID_LOCATION', error: 'Could not identify the file to delete.' };
    }

    const row = this.db
      .prepare(
        `SELECT file_id FROM local_storage_files
         WHERE bucket = ? AND object_path = ? AND deleted_at IS NULL LIMIT 1`
      )
      .get(bucket, objectPath) as { file_id?: string } | undefined;

    if (!row?.file_id) {
      return { ok: false, httpStatus: 404, code: 'FILE_NOT_FOUND', error: 'File not found.' };
    }
    return this.deleteFile(row.file_id, requester);
  }

  public async cleanupUnusedFiles(params: {
    requester: StorageRequester;
    referencedUrlsOrPaths: string[];
    olderThanMs?: number;
    targetOwnerUid?: string;
  }): Promise<{ deletedCount: number; freedBytes: number }> {
    const ownerFilter =
      params.requester.isAdmin && params.targetOwnerUid ? params.targetOwnerUid : params.requester.uid;
    const olderThanCutoff = Date.now() - (params.olderThanMs ?? 24 * 3600 * 1000);
    const refSet = new Set(params.referencedUrlsOrPaths.map((s) => String(s || '').trim()).filter(Boolean));

    const candidates = this.listFilesForOwner(ownerFilter);
    let deletedCount = 0;
    let freedBytes = 0;

    for (const file of candidates) {
      if (file.createdAt > olderThanCutoff) continue;
      const isReferenced =
        refSet.has(file.fileId) ||
        refSet.has(file.objectPath) ||
        (file.publicUrl ? refSet.has(file.publicUrl) : false);
      if (isReferenced) continue;

      const res = await this.deleteFile(file.fileId, params.requester);
      if (res.ok) {
        deletedCount += 1;
        freedBytes += file.sizeBytes;
      }
    }

    return { deletedCount, freedBytes };
  }
}

export function createLocalStorageService(options?: StorageServiceOptions): StorageService {
  return new StorageService(options);
}
