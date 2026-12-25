import { auth } from '../firebase';
import { getFirebaseIdToken } from '../authHeaders';

export type StorageBucketId =
  | 'product-images'
  | 'restaurant-images'
  | 'business-banners'
  | 'profile-images'
  | 'application-media'
  | 'private-documents'
  | 'payment-receipts'
  | 'verification-documents'
  | 'printing-files';

export type StorageFolder =
  | StorageBucketId
  | 'products'
  | 'restaurants'
  | 'businesses'
  | 'business-files'
  | 'profiles'
  | 'avatars'
  | 'media'
  | 'documents'
  | 'receipts'
  | 'verification'
  | 'verification_documents'
  | 'resumes'
  | 'support_attachments'
  | 'printing'
  | 'reviews'
  | 'general';

export interface BucketRuleInfo {
  id: StorageBucketId;
  public: boolean;
  maxSizeMb: number;
  allowedMimes: string[];
  ready: boolean;
}

export interface StorageConfigResponse {
  provider: string;
  activeStorageMode: 'r2' | 'local-dev' | 'unconfigured';
  r2Configured?: boolean;
  connected: boolean;
  missingEnvVars?: string[];
  r2PublicBucket?: string | null;
  r2PrivateBucket?: string | null;
  r2EffectivePrivateBucket?: string | null;
  r2PrivateBucketFallbackActive?: boolean;
  r2Region?: string | null;
  r2ConfigWarning?: string | null;
  r2ConfigError?: string | null;
  r2PublicUrlConfigured?: boolean;
  r2EndpointHost?: string | null;
  r2HealthCheck?: {
    ok: boolean;
    region: string | null;
    publicBucket: string | null;
    privateBucket: string | null;
    effectivePrivateBucket?: string | null;
    privateBucketFallbackActive?: boolean;
    publicBucketOk: boolean;
    privateBucketOk: boolean;
    error?: string;
    warning?: string | null;
    checkedAt: number;
  };
  buckets: BucketRuleInfo[];
  bucketsReady: string[];
  missingBuckets: string[];
  blocker: string | null;
  userQuotaMb: number;
  supportedMimeTypes: string[];
}

export interface StorageUploadOptions {
  entityId?: string;
  entityType?: string;
  previousFileId?: string;
  previousUrl?: string;
  deduplicate?: boolean;
  onProgress?: (percent: number) => void;
  retryCount?: number;
}

export interface StorageUsageSummary {
  usedBytes: number;
  quotaBytes: number;
  fileCount: number;
  percentUsed: number;
}

export type StorageUsageStats = StorageUsageSummary;

export interface StorageFileListItem {
  fileId: string;
  ownerUid: string;
  filename: string;
  bucket: StorageBucketId;
  objectPath: string;
  entityId?: string;
  entityType?: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  isPrivate: boolean;
  url: string;
  publicUrl?: string;
  downloadUrl: string;
  uploadedAt: number;
}

export interface StorageUploadResult {
  success: boolean;
  provider: 'CLOUDFLARE_R2' | 'LOCAL' | 'LOCAL_DEV_FALLBACK';
  fileId?: string;
  filename?: string;
  bucket?: StorageBucketId;
  objectPath?: string;
  url?: string;
  publicUrl?: string;
  signedUrl?: string;
  storageReference?: string;
  downloadUrl?: string;
  mimeType?: string;
  sizeBytes?: number;
  sha256?: string;
  isPrivate?: boolean;
  deduplicated?: boolean;
  uploadedAt?: number;
  error?: string;
  errorCode?: string;
}

export const PRIVATE_BUCKETS: StorageBucketId[] = [
  'private-documents',
  'payment-receipts',
  'verification-documents',
  'printing-files',
];

const BUCKET_ALIASES: Record<string, StorageBucketId> = {
  'product-images': 'product-images',
  products: 'product-images',
  'restaurant-images': 'restaurant-images',
  restaurants: 'restaurant-images',
  'business-banners': 'business-banners',
  businesses: 'business-banners',
  'business-files': 'business-banners',
  'profile-images': 'profile-images',
  profiles: 'profile-images',
  avatars: 'profile-images',
  'application-media': 'application-media',
  media: 'application-media',
  reviews: 'application-media',
  general: 'application-media',
  'private-documents': 'private-documents',
  documents: 'private-documents',
  'payment-receipts': 'payment-receipts',
  receipts: 'payment-receipts',
  'verification-documents': 'verification-documents',
  verification: 'verification-documents',
  verification_documents: 'verification-documents',
  resumes: 'private-documents',
  support_attachments: 'private-documents',
  'printing-files': 'printing-files',
  printing: 'printing-files',
};

const MAX_MB: Record<StorageBucketId, number> = {
  'product-images': 10,
  'restaurant-images': 10,
  'business-banners': 10,
  'profile-images': 5,
  'application-media': 10,
  'private-documents': 15,
  'payment-receipts': 15,
  'verification-documents': 15,
  'printing-files': 15,
};

export function resolveBucket(folder: string): StorageBucketId {
  return BUCKET_ALIASES[String(folder || '').toLowerCase()] || 'application-media';
}

export function isManagedStorageUrl(urlOrRef?: string): boolean {
  if (!urlOrRef) return false;
  return (
    urlOrRef.startsWith('/api/local-files/') ||
    urlOrRef.startsWith('/api/local-files-private/') ||
    urlOrRef.startsWith('/api/storage/files/') ||
    /\.r2\.(dev|cloudflarestorage\.com)\//i.test(urlOrRef)
  );
}

export function isProtectedStorageUrl(urlOrRef?: string): boolean {
  if (!urlOrRef) return false;
  return (
    urlOrRef.startsWith('/api/local-files-private/') ||
    urlOrRef.startsWith('/api/storage/files/') ||
    /\.r2\.cloudflarestorage\.com\//i.test(urlOrRef)
  );
}

export function extractStorageFileId(urlOrRef?: string): string | null {
  if (!urlOrRef) return null;
  if (/^f_[a-z0-9_]+$/i.test(urlOrRef.trim())) return urlOrRef.trim();
  const m = String(urlOrRef).match(/\/api\/(?:storage\/files|local-files-private)\/([^/?#]+)/i);
  return m ? decodeURIComponent(m[1]) : null;
}

export function extractStorageLocation(urlOrRef?: string): {
  bucket?: StorageBucketId;
  objectPath?: string;
  fileId?: string;
} | null {
  if (!urlOrRef) return null;
  const trimmed = urlOrRef.trim();
  if (/^f_[a-z0-9_]+$/i.test(trimmed)) {
    return { fileId: trimmed };
  }
  const pub = trimmed.match(/\/api\/local-files\/([a-z0-9-]+)\/(.+?)(?:\?.*)?$/i);
  if (pub) {
    return {
      bucket: resolveBucket(pub[1]),
      objectPath: decodeURIComponent(pub[2]),
    };
  }
  const priv = trimmed.match(/\/api\/(?:storage\/files|local-files-private)\/([^/?#]+)/i);
  if (priv) {
    return { fileId: decodeURIComponent(priv[1]) };
  }
  if (/\.r2\.cloudflarestorage\.com\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const parts = parsed.pathname.replace(/^\/+/, '').split('/');
      // Path-style R2 URLs are /<bucket>/<key...>
      if (parts.length >= 2) {
        const keyCandidate = parts.slice(1).join('/');
        if (keyCandidate.startsWith('private/') || keyCandidate.startsWith('public/')) {
          return { objectPath: decodeURIComponent(keyCandidate) };
        }
      }
      if (parsed.pathname.includes('/private/')) {
        const idx = parsed.pathname.indexOf('private/');
        return { objectPath: decodeURIComponent(parsed.pathname.slice(idx)) };
      }
    } catch {
      return null;
    }
  }
  return null;
}

function normalizeUploadOptions(opts?: StorageUploadOptions | string): StorageUploadOptions {
  if (typeof opts === 'string') return { entityId: opts };
  return opts || {};
}

class LocalCloudStorageClient {
  private cachedConfig: StorageConfigResponse | null = null;

  public async getConfig(forceRefresh = false): Promise<StorageConfigResponse | null> {
    if (this.cachedConfig && !forceRefresh) return this.cachedConfig;
    try {
      const res = await fetch(`/api/storage/config${forceRefresh ? '?refresh=1' : ''}`);
      if (!res.ok) return null;
      const data = (await res.json()) as StorageConfigResponse;
      this.cachedConfig = data;
      return data;
    } catch {
      return null;
    }
  }

  public async getStorageConfig(forceRefresh = false): Promise<StorageConfigResponse | null> {
    return this.getConfig(forceRefresh);
  }

  public async uploadFile(
    file: File | Blob,
    filename: string,
    folder: StorageFolder = 'application-media',
    optionsOrEntityId?: StorageUploadOptions | string
  ): Promise<StorageUploadResult> {
    const options = normalizeUploadOptions(optionsOrEntityId);
    const bucket = resolveBucket(folder);
    const maxMb = MAX_MB[bucket];
    const isPrivate = PRIVATE_BUCKETS.includes(bucket);

    if (file.size === 0) {
      return { success: false, provider: 'LOCAL', errorCode: 'EMPTY_FILE', error: 'The selected file is empty.' };
    }
    if (file.size > maxMb * 1024 * 1024) {
      return {
        success: false,
        provider: 'LOCAL',
        errorCode: 'FILE_TOO_LARGE',
        error: `File is too large. Maximum size is ${maxMb} MB.`,
      };
    }

    const inferMimeFromName = (name: string): string => {
      const lower = name.toLowerCase();
      if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
      if (lower.endsWith('.png')) return 'image/png';
      if (lower.endsWith('.webp')) return 'image/webp';
      if (lower.endsWith('.gif')) return 'image/gif';
      if (lower.endsWith('.pdf')) return 'application/pdf';
      return '';
    };

    const normalizeMime = (raw: string): string => {
      const lower = raw.trim().toLowerCase();
      if (lower === 'image/jpg' || lower === 'image/pjpeg') return 'image/jpeg';
      return lower;
    };

    const effectiveMime = normalizeMime(file.type) || inferMimeFromName(filename);

    const allowed = isPrivate
      ? ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
      : ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (effectiveMime && !allowed.includes(effectiveMime)) {
      return {
        success: false,
        provider: 'LOCAL',
        errorCode: 'UNSUPPORTED_FILE_TYPE',
        error: isPrivate
          ? 'Please select a JPG, PNG, WEBP, GIF, or PDF file.'
          : 'Please select a JPG, PNG, WEBP, or GIF image.',
      };
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      return {
        success: false,
        provider: 'LOCAL',
        errorCode: 'AUTH_REQUIRED',
        error: 'Please sign in before uploading files.',
      };
    }

    const token = await getFirebaseIdToken(currentUser);
    if (!token) {
      return {
        success: false,
        provider: 'LOCAL',
        errorCode: 'AUTH_REQUIRED',
        error: 'Your session has expired. Please sign in again.',
      };
    }

    const parseUploadResponse = (
      xhr: XMLHttpRequest
    ): { result: StorageUploadResult; retryWithJson: boolean } => {
      const contentType = (xhr.getResponseHeader('content-type') || '').toLowerCase();
      const rawText = (xhr.responseText || '').trim();
      const looksLikeHtml =
        contentType.includes('text/html') ||
        /^<!doctype\s+html/i.test(rawText) ||
        /^<html[\s>]/i.test(rawText);

      let data: any = null;
      if (rawText && !looksLikeHtml) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      }

      if (xhr.status >= 200 && xhr.status < 300 && data && data.success) {
        options.onProgress?.(100);
        return {
          retryWithJson: false,
          result: {
            ...(data as StorageUploadResult),
            filename: data.filename || filename,
            signedUrl: data.signedUrl || data.url,
            storageReference:
              data.storageReference ||
              (data.bucket && data.objectPath ? `${data.bucket}/${data.objectPath}` : data.fileId),
          },
        };
      }

      if (looksLikeHtml) {
        return {
          retryWithJson: xhr.status >= 200 && xhr.status < 300,
          result: {
            success: false,
            provider: 'LOCAL',
            errorCode: 'UNEXPECTED_HTML_RESPONSE',
            error:
              `The upload request reached a web page instead of the upload server (HTTP ${xhr.status}). ` +
              'Please refresh the page, confirm you are signed in, and try again.',
          },
        };
      }

      if (data === null && xhr.status >= 200 && xhr.status < 300) {
        const formatLabel = contentType ? contentType.split(';')[0] : 'empty response';
        return {
          retryWithJson: true,
          result: {
            success: false,
            provider: 'LOCAL',
            errorCode: 'NON_JSON_RESPONSE',
            error: `Upload server returned an unexpected response (${formatLabel}, HTTP ${xhr.status}). Please try again.`,
          },
        };
      }

      const fallbackMsg = xhr.status
        ? `Upload failed (HTTP ${xhr.status}). Please try again.`
        : 'Could not upload file. Please try again.';
      return {
        retryWithJson: false,
        result: {
          success: false,
          provider: 'LOCAL',
          errorCode: data?.errorCode || 'UPLOAD_FAILED',
          error: data?.error || data?.message || fallbackMsg,
        },
      };
    };

    const sendMultipartUpload = () =>
      new Promise<{ result: StorageUploadResult; retryWithJson: boolean }>((resolve) => {
        const formData = new FormData();
        formData.append('file', file, filename);
        formData.append('filename', filename);
        formData.append('mimeType', effectiveMime || 'application/octet-stream');
        formData.append('bucket', bucket);
        if (options.entityId) formData.append('entityId', options.entityId);
        if (options.entityType) formData.append('entityType', options.entityType);
        if (options.previousFileId) formData.append('replacePreviousFileId', options.previousFileId);
        if (options.previousUrl) formData.append('replacePreviousUrl', options.previousUrl);
        if (options.deduplicate === false) formData.append('deduplicate', 'false');

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/storage/upload');
        xhr.timeout = 60000;
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.setRequestHeader('Accept', 'application/json');

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable && evt.total > 0) {
            const pct = Math.min(95, Math.round((evt.loaded / evt.total) * 90) + 5);
            options.onProgress?.(pct);
          }
        };

        xhr.onload = () => resolve(parseUploadResponse(xhr));

        xhr.onerror = () =>
          resolve({
            retryWithJson: false,
            result: {
              success: false,
              provider: 'LOCAL',
              errorCode: 'NETWORK_ERROR',
              error: 'Upload failed due to a network error. Please check your connection and try again.',
            },
          });

        xhr.ontimeout = () =>
          resolve({
            retryWithJson: false,
            result: {
              success: false,
              provider: 'LOCAL',
              errorCode: 'UPLOAD_TIMEOUT',
              error: 'Upload timed out. Please check your connection and try again.',
            },
          });

        xhr.send(formData);
      });

    const blobToBase64 = (input: Blob): Promise<string> =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          const commaIdx = result.indexOf(',');
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(new Error('Could not read selected file.'));
        reader.readAsDataURL(input);
      });

    const sendJsonBase64Upload = async (): Promise<StorageUploadResult> => {
      const base64Data = await blobToBase64(file);
      return new Promise<StorageUploadResult>((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/storage/upload');
        xhr.timeout = 60000;
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.setRequestHeader('Accept', 'application/json');

        xhr.onload = () => resolve(parseUploadResponse(xhr).result);
        xhr.onerror = () =>
          resolve({
            success: false,
            provider: 'LOCAL',
            errorCode: 'NETWORK_ERROR',
            error: 'Upload failed due to a network error. Please check your connection and try again.',
          });
        xhr.ontimeout = () =>
          resolve({
            success: false,
            provider: 'LOCAL',
            errorCode: 'UPLOAD_TIMEOUT',
            error: 'Upload timed out. Please check your connection and try again.',
          });

        xhr.send(
          JSON.stringify({
            filename,
            base64Data,
            mimeType: effectiveMime || undefined,
            bucket,
            entityId: options.entityId,
            entityType: options.entityType,
            replacePreviousFileId: options.previousFileId,
            replacePreviousUrl: options.previousUrl,
            deduplicate: options.deduplicate,
          })
        );
      });
    };

    options.onProgress?.(20);

    try {
      const attempt = await sendMultipartUpload();
      if (attempt.result.success) {
        return attempt.result;
      }

      // If a proxy returned HTTP 200 HTML/non-JSON for multipart/form-data, retry once via JSON base64.
      if (attempt.retryWithJson && file.size <= 11 * 1024 * 1024) {
        const fallbackAttempt = await sendJsonBase64Upload();
        if (fallbackAttempt.success) {
          return fallbackAttempt;
        }
        return fallbackAttempt;
      }

      return attempt.result;
    } catch (err: any) {
      return {
        success: false,
        provider: 'LOCAL',
        errorCode: 'UPLOAD_FAILED',
        error: err?.message || 'Could not upload file. Please try again.',
      };
    }
  }

  /**
   * Matches existing app call convention: replaceFile(previousUrl, file, filename, folder, options)
   */
  public async replaceFile(
    previousUrlOrId: string | undefined | null,
    file: File | Blob,
    filename: string,
    folder: StorageFolder,
    options: StorageUploadOptions = {}
  ): Promise<StorageUploadResult> {
    const loc = previousUrlOrId ? extractStorageLocation(previousUrlOrId) : null;
    return this.uploadFile(file, filename, folder, {
      ...options,
      previousFileId: options.previousFileId || loc?.fileId,
      previousUrl: options.previousUrl || previousUrlOrId || undefined,
    });
  }

  public async listUserFiles(params?: {
    bucket?: StorageFolder;
    includeAllAdmin?: boolean;
  }): Promise<{ success: boolean; files: StorageFileListItem[]; usage?: StorageUsageSummary; error?: string }> {
    return this.listFiles(params?.bucket, Boolean(params?.includeAllAdmin));
  }

  public async listFiles(
    bucket?: StorageFolder,
    includeAll = false
  ): Promise<{ success: boolean; files: StorageFileListItem[]; usage?: StorageUsageSummary; error?: string }> {
    const token = await getFirebaseIdToken();
    if (!token) return { success: false, files: [], error: 'Please sign in to view your files.' };

    const params = new URLSearchParams();
    if (bucket) params.set('bucket', resolveBucket(bucket));
    if (includeAll) params.set('all', 'true');

    try {
      const res = await fetch(`/api/storage/files?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, files: [], error: data.error || 'Could not load files.' };
      }
      return {
        success: true,
        files: Array.isArray(data.files) ? data.files : [],
        usage: data.usage,
      };
    } catch {
      return { success: false, files: [], error: 'Network error while loading files.' };
    }
  }

  public async getSignedUrl(
    targetOrUrl:
      | string
      | {
          fileId?: string;
          bucket?: StorageBucketId;
          objectPath?: string;
          expiresInSeconds?: number;
          download?: boolean;
          filename?: string;
        },
    expiresInSeconds = 300,
    options?: { download?: boolean; filename?: string }
  ): Promise<{ success: boolean; signedUrl?: string; error?: string }> {
    if (typeof targetOrUrl === 'string') {
      if (targetOrUrl.startsWith('/api/local-files/') && !options?.download) {
        return { success: true, signedUrl: targetOrUrl };
      }
      if (targetOrUrl.startsWith('/api/local-files-private/') && targetOrUrl.includes('sig=')) {
        return { success: true, signedUrl: targetOrUrl };
      }
      const loc = extractStorageLocation(targetOrUrl);
      if (!loc) return { success: true, signedUrl: targetOrUrl };
      return this.requestSignedUrl({
        ...loc,
        expiresInSeconds,
        download: options?.download,
        filename: options?.filename,
      });
    }
    return this.requestSignedUrl({
      ...targetOrUrl,
      expiresInSeconds: targetOrUrl.expiresInSeconds ?? expiresInSeconds,
      download: targetOrUrl.download ?? options?.download,
      filename: targetOrUrl.filename ?? options?.filename,
    });
  }

  private async requestSignedUrl(target: {
    fileId?: string;
    bucket?: StorageBucketId;
    objectPath?: string;
    expiresInSeconds?: number;
    download?: boolean;
    filename?: string;
  }): Promise<{ success: boolean; signedUrl?: string; error?: string }> {
    const token = await getFirebaseIdToken();
    if (!token) return { success: false, error: 'Please sign in first.' };

    try {
      const res = await fetch('/api/storage/signed-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(target),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.signedUrl) {
        return { success: false, error: data.error || `Could not create file link (${res.status}).` };
      }
      return { success: true, signedUrl: String(data.signedUrl) };
    } catch {
      return { success: false, error: 'Network error while creating file link.' };
    }
  }

  public async fetchProtectedFileBlob(
    fileUrlOrId: string,
    explicitFileId?: string
  ): Promise<{ success: boolean; blob?: Blob; mimeType?: string; filename?: string; error?: string }> {
    const fileId = explicitFileId || extractStorageFileId(fileUrlOrId);
    const token = await getFirebaseIdToken();
    if (!token) {
      return { success: false, error: 'Please sign in with an authorized account to view this document.' };
    }

    // Primary path: authenticated backend proxy by fileId (works reliably in iframes without CORS issues)
    if (fileId) {
      try {
        const res = await fetch(`/api/storage/files/${encodeURIComponent(fileId)}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          return {
            success: false,
            error: errData.error || `Access denied or file unavailable (HTTP ${res.status}).`,
          };
        }
        const blob = await res.blob();
        const mimeType = res.headers.get('content-type') || blob.type || 'application/octet-stream';
        const disp = res.headers.get('content-disposition') || '';
        const nameMatch = disp.match(/filename="?([^";]+)"?/i);
        return {
          success: true,
          blob,
          mimeType,
          filename: nameMatch ? nameMatch[1] : undefined,
        };
      } catch {
        return { success: false, error: 'Network error while fetching protected document.' };
      }
    }

    // Fallback: request a fresh short-lived signed URL for older references
    const signed = await this.getSignedUrl(fileUrlOrId, 300);
    if (!signed.success || !signed.signedUrl) {
      return { success: false, error: signed.error || 'Could not resolve secure document URL.' };
    }
    try {
      const headers = signed.signedUrl.startsWith('/api/') ? { Authorization: `Bearer ${token}` } : undefined;
      const res = await fetch(signed.signedUrl, headers ? { headers } : undefined);
      if (!res.ok) {
        return { success: false, error: `Document could not be loaded (HTTP ${res.status}).` };
      }
      const blob = await res.blob();
      return {
        success: true,
        blob,
        mimeType: res.headers.get('content-type') || blob.type || 'application/octet-stream',
      };
    } catch {
      return { success: false, error: 'Browser blocked direct preview; use Open Securely or Download.' };
    }
  }

  public async openOrDownloadProtectedFile(
    fileUrlOrId: string,
    filename?: string,
    download = false,
    explicitFileId?: string
  ): Promise<{ success: boolean; url?: string; error?: string }> {
    const fileId = explicitFileId || extractStorageFileId(fileUrlOrId);

    // For downloads, fetch authenticated blob directly so filename + auth work inside sandboxed frames
    if (download && fileId) {
      const fetched = await this.fetchProtectedFileBlob(fileUrlOrId, fileId);
      if (fetched.success && fetched.blob) {
        const objectUrl = URL.createObjectURL(fetched.blob);
        try {
          const anchor = document.createElement('a');
          anchor.href = objectUrl;
          anchor.download = filename || fetched.filename || 'document';
          anchor.rel = 'noopener noreferrer';
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
          return { success: true };
        } catch {
          URL.revokeObjectURL(objectUrl);
          return { success: false, error: 'Unable to trigger file download.' };
        }
      }
      // Fall through to signed URL download if proxy fails
    }

    const res = await this.getSignedUrl(
      fileId ? { fileId, expiresInSeconds: 300, download, filename } : fileUrlOrId,
      300,
      { download, filename }
    );
    if (!res.success || !res.signedUrl) {
      return { success: false, error: res.error || 'Could not open this file. Please sign in and try again.' };
    }
    const signedUrl = res.signedUrl;
    const isR2Signed = /\.r2\.cloudflarestorage\.com\//i.test(signedUrl);
    const finalUrl =
      download && !isR2Signed
        ? `${signedUrl}${signedUrl.includes('?') ? '&' : '?'}download=1`
        : signedUrl;

    try {
      const anchor = document.createElement('a');
      anchor.href = finalUrl;
      anchor.rel = 'noopener noreferrer';
      if (download) {
        anchor.download = filename || 'file';
      } else {
        anchor.target = '_blank';
      }
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      return { success: true, url: finalUrl };
    } catch {
      return { success: false, error: 'Unable to open file in browser.' };
    }
  }

  public async deleteFile(fileIdOrUrl: string): Promise<{ success: boolean; error?: string }> {
    const loc = extractStorageLocation(fileIdOrUrl);
    if (loc && !loc.fileId && (loc.bucket || loc.objectPath)) {
      return this.deleteByLocation(fileIdOrUrl);
    }
    const fileId = loc?.fileId || fileIdOrUrl;
    const token = await getFirebaseIdToken();
    if (!token) return { success: false, error: 'Please sign in first.' };

    try {
      const res = await fetch(`/api/storage/files/${encodeURIComponent(fileId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not delete file.' };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'Network error while deleting file.' };
    }
  }

  public async deleteByLocation(urlOrRef: string): Promise<{ success: boolean; error?: string }> {
    const token = await getFirebaseIdToken();
    if (!token) return { success: false, error: 'Please sign in first.' };

    try {
      const res = await fetch('/api/storage/delete-by-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: urlOrRef }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || 'Could not delete file.' };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'Network error while deleting file.' };
    }
  }

  public async cleanupUnusedFiles(params: {
    referencedUrlsOrPaths: string[];
    olderThanHours?: number;
    targetOwnerUid?: string;
  }): Promise<{ success: boolean; scanned: number; deletedCount: number; freedBytes: number; error?: string }> {
    const token = await getFirebaseIdToken();
    if (!token) return { success: false, scanned: 0, deletedCount: 0, freedBytes: 0, error: 'Please sign in first.' };

    try {
      const res = await fetch('/api/storage/cleanup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(params),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          scanned: 0,
          deletedCount: 0,
          freedBytes: 0,
          error: data.error || 'Cleanup failed.',
        };
      }
      return {
        success: true,
        scanned: data.scanned || 0,
        deletedCount: data.deletedCount || 0,
        freedBytes: data.freedBytes || 0,
      };
    } catch {
      return {
        success: false,
        scanned: 0,
        deletedCount: 0,
        freedBytes: 0,
        error: 'Network error during cleanup.',
      };
    }
  }
}

export const cloudStorageService = new LocalCloudStorageClient();
