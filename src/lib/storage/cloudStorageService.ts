// Centralized Supabase Storage Client Service for EABAY
// Uses Firebase Auth ID tokens + official @supabase/supabase-js + Firestore metadata references.
import { collection, doc, getDocs, limit, query, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { getFirebaseIdToken } from '../authHeaders';
import {
  isPrivateSupabaseBucket,
  resolveSupabaseBucket,
  supabase,
  SUPABASE_BUCKET_RULES,
  type SupabaseBucketId,
} from '../supabase';

export type EabayStorageFolder =
  | SupabaseBucketId
  // Legacy folder aliases still supported safely across existing components
  | 'profile_pictures'
  | 'product_images'
  | 'restaurant_images'
  | 'verification_documents'
  | 'payment_proofs'
  | 'pdfs'
  | 'resumes'
  | 'support_attachments'
  | 'reviews'
  | 'custom_cards'
  | 'general'
  | 'profiles'
  | 'menu_items'
  | 'receipts'
  | 'giveaway'
  | 'banners'
  | 'delivery_proofs';

export interface StorageConfigResponse {
  provider: string;
  activeStorageMode: 'supabase';
  connected: boolean;
  supabaseUrl: string;
  authMode: 'service_role' | 'firebase_third_party_jwt';
  buckets: Array<{
    id: SupabaseBucketId;
    public: boolean;
    maxSizeMb: number;
    allowedMimes: string[];
    ready: boolean;
  }>;
  bucketsReady: SupabaseBucketId[];
  missingBuckets: SupabaseBucketId[];
  sqlSetupRequired: boolean;
  blocker: string | null;
  userQuotaMb: number;
  supportedMimeTypes: string[];
}

export interface UploadFileOptions {
  entityId?: string;
  entityType?: string;
  previousUrl?: string;
  replacePreviousFileId?: string;
  compress?: boolean;
  deduplicate?: boolean;
  onProgress?: (percent: number) => void;
}

export interface UploadResult {
  success: boolean;
  fileId?: string;
  url: string;
  publicUrl?: string;
  signedUrl?: string;
  signedUrlExpiresAt?: number;
  downloadUrl?: string;
  storageReference?: string;
  bucket?: SupabaseBucketId;
  objectPath?: string;
  filename: string;
  folder?: string;
  mimeType?: string;
  sizeBytes: number;
  originalSizeBytes?: number;
  compressed?: boolean;
  sha256?: string;
  isPrivate?: boolean;
  deduplicated?: boolean;
  provider: 'SUPABASE';
  errorCode?: string;
  error?: string;
}

export interface StorageFileListItem {
  fileId: string;
  ownerUid: string;
  filename: string;
  bucket: SupabaseBucketId;
  objectPath: string;
  entityId?: string;
  entityType?: string;
  mimeType: string;
  sizeBytes: number;
  sha256?: string;
  isPrivate: boolean;
  url: string;
  publicUrl?: string;
  downloadUrl: string;
  uploadedAt: number;
}

export interface StorageUsageSummary {
  usedBytes: number;
  fileCount: number;
  quotaBytes: number;
}

export function extractStorageFileId(urlOrRef?: string | null): string | null {
  if (!urlOrRef) return null;
  const apiMatch = urlOrRef.match(/\/api\/storage\/files\/([a-zA-Z0-9_-]+)/);
  if (apiMatch) return apiMatch[1];
  return null;
}

export function extractSupabaseLocation(
  urlOrRef?: string | null
): { bucket: SupabaseBucketId; objectPath: string } | null {
  if (!urlOrRef) return null;
  const protoMatch = urlOrRef.match(/^supabase:\/\/([a-z0-9-]+)\/(.+)$/i);
  if (protoMatch) {
    return {
      bucket: resolveSupabaseBucket(protoMatch[1]),
      objectPath: decodeURIComponent(protoMatch[2]),
    };
  }
  const publicMatch = urlOrRef.match(/\/storage\/v1\/object\/public\/([a-z0-9-]+)\/([^?]+)/i);
  if (publicMatch) {
    return {
      bucket: resolveSupabaseBucket(publicMatch[1]),
      objectPath: decodeURIComponent(publicMatch[2]),
    };
  }
  return null;
}

export function isProtectedStorageUrl(urlOrRef?: string | null): boolean {
  if (!urlOrRef) return false;
  if (urlOrRef.startsWith('/api/storage/files/')) return true;
  if (urlOrRef.startsWith('supabase://')) return true;
  if (urlOrRef.includes('/storage/v1/object/sign/')) return true;
  return false;
}

async function computeFileSha256(blob: Blob): Promise<string | undefined> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return undefined;
    const buf = await blob.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return undefined;
  }
}

/**
 * Compresses raster images client-side using Canvas (skipping PDFs and GIFs)
 * to optimize Supabase free-plan storage quotas and upload speed.
 */
export async function compressImageForBucket(
  file: Blob,
  filename: string,
  bucket: SupabaseBucketId
): Promise<{ blob: Blob; filename: string; compressed: boolean }> {
  const mime = (file.type || '').toLowerCase();
  if (
    typeof document === 'undefined' ||
    typeof createImageBitmap === 'undefined' ||
    !mime.startsWith('image/') ||
    mime === 'image/gif' ||
    file.size < 45 * 1024
  ) {
    return { blob: file, filename, compressed: false };
  }

  const maxDimension = bucket === 'profile-images' ? 800 : 1600;
  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.max(1, Math.round(width * ratio));
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return { blob: file, filename, compressed: false };
    }

    try {
      ctx.drawImage(bitmap, 0, 0, width, height);
    } finally {
      bitmap.close();
    }

    const compressedBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', 0.82)
    );

    if (!compressedBlob || compressedBlob.size >= file.size) {
      return { blob: file, filename, compressed: false };
    }

    const stem = filename.replace(/\.[^.]+$/, '') || 'image';
    return {
      blob: compressedBlob,
      filename: `${stem}.webp`,
      compressed: true,
    };
  } catch {
    return { blob: file, filename, compressed: false };
  }
}

export class CloudStorageService {
  private claimSyncedUid: string | null = null;

  public async getStorageConfig(forceRefresh = false): Promise<StorageConfigResponse | null> {
    try {
      const res = await fetch(`/api/storage/config${forceRefresh ? '?refresh=1' : ''}`);
      if (!res.ok) return null;
      return (await res.json()) as StorageConfigResponse;
    } catch {
      return null;
    }
  }

  private async ensureSupabaseRoleClaimIfNeeded(token: string): Promise<void> {
    const uid = auth.currentUser?.uid;
    if (!uid || this.claimSyncedUid === uid) return;
    this.claimSyncedUid = uid;
    try {
      const res = await fetch('/api/auth/supabase-claim', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (json?.updated && auth.currentUser) {
        await auth.currentUser.getIdToken(true).catch(() => {});
      }
    } catch {
      // Non-fatal: Third-party auth check continues cleanly
    }
  }

  private async persistFileReferenceToFirestore(payload: {
    fileId: string;
    ownerId: string;
    bucket: SupabaseBucketId;
    objectPath: string;
    filename: string;
    mimeType: string;
    sizeBytes: number;
    sha256?: string;
    isPrivate: boolean;
    entityId?: string;
    entityType?: string;
    publicUrl?: string;
  }): Promise<void> {
    try {
      const cleanDoc: Record<string, any> = {
        ownerId: payload.ownerId,
        bucket: payload.bucket,
        objectPath: payload.objectPath,
        filename: payload.filename.slice(0, 200),
        mimeType: payload.mimeType,
        sizeBytes: payload.sizeBytes,
        isPrivate: payload.isPrivate,
        status: 'ACTIVE',
        createdAt: Date.now(),
      };
      if (payload.sha256) cleanDoc.sha256 = payload.sha256;
      if (payload.entityId) cleanDoc.entityId = payload.entityId.slice(0, 128);
      if (payload.entityType) cleanDoc.entityType = payload.entityType.slice(0, 64);
      if (payload.publicUrl) cleanDoc.publicUrl = payload.publicUrl.slice(0, 1024);

      await setDoc(doc(db, 'storage_files', payload.fileId), cleanDoc);
    } catch (err) {
      console.warn('Unable to mirror storage file reference to Firestore:', err);
    }
  }

  private sendWithProgress(
    formData: FormData,
    token: string,
    onProgress?: (percent: number) => void
  ): Promise<{ status: number; data: any }> {
    return new Promise((resolve, reject) => {
      if (typeof XMLHttpRequest === 'undefined' || !onProgress) {
        fetch('/api/storage/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })
          .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            resolve({ status: res.status, data });
          })
          .catch(reject);
        return;
      }

      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/storage/upload');
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const pct = Math.min(95, Math.max(5, Math.round((event.loaded / event.total) * 95)));
          onProgress(pct);
        }
      };

      xhr.onload = () => {
        onProgress(100);
        try {
          const parsed = xhr.responseText ? JSON.parse(xhr.responseText) : {};
          resolve({ status: xhr.status, data: parsed });
        } catch {
          resolve({ status: xhr.status, data: {} });
        }
      };

      xhr.onerror = () => reject(new Error('Network error while uploading to Supabase Storage.'));
      xhr.send(formData);
    });
  }

  /**
   * Genuine upload to Supabase Storage with compression, free-plan deduplication,
   * quota enforcement, progress updates, persistent Firestore metadata, and old-file cleanup.
   */
  public async uploadFile(
    file: File | Blob,
    customFilename?: string,
    folderOrBucket: EabayStorageFolder = 'application-media',
    entityIdOrOptions?: string | UploadFileOptions
  ): Promise<UploadResult> {
    const opts: UploadFileOptions =
      typeof entityIdOrOptions === 'string'
        ? { entityId: entityIdOrOptions }
        : entityIdOrOptions || {};

    const bucket = resolveSupabaseBucket(folderOrBucket);
    const rule = SUPABASE_BUCKET_RULES[bucket];
    const initialFilename =
      customFilename || (file instanceof File ? file.name : `upload_${Date.now()}.png`);

    if (!file || file.size === 0) {
      return {
        success: false,
        url: '',
        filename: initialFilename,
        sizeBytes: 0,
        provider: 'SUPABASE',
        errorCode: 'EMPTY_FILE',
        error: 'Selected file is empty (0 bytes).',
      };
    }

    const initialToken = await getFirebaseIdToken();
    const uid = auth.currentUser?.uid;
    if (!initialToken || !uid) {
      return {
        success: false,
        url: '',
        filename: initialFilename,
        sizeBytes: file.size,
        provider: 'SUPABASE',
        errorCode: 'AUTH_REQUIRED',
        error: 'Please sign in to upload files to Supabase Storage.',
      };
    }

    opts.onProgress?.(3);
    await this.ensureSupabaseRoleClaimIfNeeded(initialToken);
    const token = (await getFirebaseIdToken()) || initialToken;

    // Optimize image size before validation/upload when compress !== false
    const originalSizeBytes = file.size;
    const shouldCompress = opts.compress !== false;
    const processed = shouldCompress
      ? await compressImageForBucket(file, initialFilename, bucket)
      : { blob: file, filename: initialFilename, compressed: false };

    const maxBytes = rule.maxSizeMb * 1024 * 1024;
    if (processed.blob.size > maxBytes) {
      return {
        success: false,
        url: '',
        filename: processed.filename,
        sizeBytes: processed.blob.size,
        originalSizeBytes,
        provider: 'SUPABASE',
        errorCode: 'FILE_TOO_LARGE',
        error: `File exceeds the ${rule.maxSizeMb} MB limit for ${bucket}.`,
      };
    }

    const mime = (processed.blob.type || file.type || '').toLowerCase();
    if (mime && !rule.allowedMimes.includes(mime)) {
      return {
        success: false,
        url: '',
        filename: processed.filename,
        sizeBytes: processed.blob.size,
        provider: 'SUPABASE',
        errorCode: 'UNSUPPORTED_MIME_TYPE',
        error: `Unsupported file type '${mime}' for ${bucket}. Allowed: ${rule.allowedMimes.join(', ')}.`,
      };
    }

    // Free-plan deduplication: check Firestore if caller already has an identical active file
    const clientSha256 = await computeFileSha256(processed.blob);
    const replacePreviousFileId =
      opts.replacePreviousFileId || extractStorageFileId(opts.previousUrl) || undefined;

    try {
      const formData = new FormData();
      formData.append('bucket', bucket);
      formData.append('filename', processed.filename);
      if (opts.entityId) formData.append('entityId', opts.entityId);
      if (opts.entityType) formData.append('entityType', opts.entityType);
      if (replacePreviousFileId) formData.append('replacePreviousFileId', replacePreviousFileId);
      else if (opts.previousUrl) formData.append('replacePreviousUrl', opts.previousUrl);
      if (opts.deduplicate === false) formData.append('deduplicate', 'false');
      if (processed.blob.type) formData.append('mimeType', processed.blob.type);
      formData.append('file', processed.blob, processed.filename);

      const { status, data } = await this.sendWithProgress(formData, token, opts.onProgress);

      if (status < 200 || status >= 300 || !data?.success || !data?.url) {
        return {
          success: false,
          url: '',
          filename: processed.filename,
          sizeBytes: processed.blob.size,
          originalSizeBytes,
          provider: 'SUPABASE',
          errorCode: data?.errorCode || `HTTP_${status}`,
          error: data?.error || `Supabase upload failed (HTTP ${status}).`,
        };
      }

      // Persist file metadata reference in Firestore cleanly
      await this.persistFileReferenceToFirestore({
        fileId: data.fileId,
        ownerId: uid,
        bucket: data.bucket || bucket,
        objectPath: data.objectPath,
        filename: data.filename || processed.filename,
        mimeType: data.mimeType || processed.blob.type || 'application/octet-stream',
        sizeBytes: Number(data.sizeBytes || processed.blob.size),
        sha256: data.sha256 || clientSha256,
        isPrivate: Boolean(data.isPrivate),
        entityId: opts.entityId,
        entityType: opts.entityType,
        publicUrl: data.publicUrl,
      });

      return {
        success: true,
        fileId: data.fileId,
        url: data.url,
        publicUrl: data.publicUrl,
        signedUrl: data.signedUrl,
        signedUrlExpiresAt: data.signedUrlExpiresAt,
        downloadUrl: data.downloadUrl,
        storageReference: data.storageReference,
        bucket: data.bucket || bucket,
        objectPath: data.objectPath,
        filename: data.filename || processed.filename,
        folder: data.bucket || bucket,
        mimeType: data.mimeType || processed.blob.type,
        sizeBytes: Number(data.sizeBytes || processed.blob.size),
        originalSizeBytes,
        compressed: processed.compressed,
        sha256: data.sha256 || clientSha256,
        isPrivate: Boolean(data.isPrivate),
        deduplicated: Boolean(data.deduplicated),
        provider: 'SUPABASE',
      };
    } catch (err: any) {
      return {
        success: false,
        url: '',
        filename: processed.filename,
        sizeBytes: processed.blob.size,
        originalSizeBytes,
        provider: 'SUPABASE',
        errorCode: 'NETWORK_ERROR',
        error: err?.message || 'Network error while uploading to Supabase Storage.',
      };
    }
  }

  public async replaceFile(
    previousUrlOrFileId: string | null | undefined,
    newFile: File | Blob,
    customFilename?: string,
    folderOrBucket: EabayStorageFolder = 'application-media',
    options?: Omit<UploadFileOptions, 'previousUrl' | 'replacePreviousFileId'>
  ): Promise<UploadResult> {
    const previousFileId = extractStorageFileId(previousUrlOrFileId) || undefined;
    const result = await this.uploadFile(newFile, customFilename, folderOrBucket, {
      ...options,
      previousUrl: previousUrlOrFileId || undefined,
      replacePreviousFileId: previousFileId,
    });

    // Sync Firestore metadata status if previous URL was a direct Supabase public URL
    if (result.success && previousUrlOrFileId && !previousFileId) {
      const loc = extractSupabaseLocation(previousUrlOrFileId);
      if (loc && loc.objectPath !== result.objectPath) {
        const uid = auth.currentUser?.uid;
        if (uid) {
          try {
            const snap = await getDocs(
              query(
                collection(db, 'storage_files'),
                where('ownerId', '==', uid),
                where('objectPath', '==', loc.objectPath),
                limit(10)
              )
            );
            if (!snap.empty) {
              const batch = writeBatch(db);
              snap.docs.forEach((d) => batch.update(d.ref, { status: 'REPLACED' }));
              await batch.commit().catch(() => {});
            }
          } catch {
            // Non-fatal cleanup
          }
        }
      }
    }

    return result;
  }

  public async deleteFile(fileIdOrUrl: string): Promise<{ success: boolean; error?: string }> {
    const fileId = extractStorageFileId(fileIdOrUrl);
    const supaLoc = extractSupabaseLocation(fileIdOrUrl);
    const token = await getFirebaseIdToken();
    if (!token) {
      return { success: false, error: 'Authentication required to delete files.' };
    }

    try {
      if (fileId || (!supaLoc && !fileIdOrUrl.includes('/'))) {
        const targetId = fileId || fileIdOrUrl;
        const res = await fetch(`/api/storage/files/${encodeURIComponent(targetId)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.success) {
          return { success: false, error: data?.error || `Delete failed (HTTP ${res.status}).` };
        }
        await updateDoc(doc(db, 'storage_files', targetId), { status: 'DELETED' }).catch(() => {});
        return { success: true };
      }

      if (supaLoc) {
        const res = await fetch('/api/storage/delete-by-url', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            url: fileIdOrUrl,
            bucket: supaLoc.bucket,
            objectPath: supaLoc.objectPath,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.success) {
          const { error } = await supabase.storage.from(supaLoc.bucket).remove([supaLoc.objectPath]);
          if (error) {
            return { success: false, error: data?.error || error.message };
          }
        }

        const uid = auth.currentUser?.uid;
        if (uid) {
          try {
            const snap = await getDocs(
              query(
                collection(db, 'storage_files'),
                where('ownerId', '==', uid),
                where('objectPath', '==', supaLoc.objectPath),
                limit(10)
              )
            );
            if (!snap.empty) {
              const batch = writeBatch(db);
              snap.docs.forEach((d) => batch.update(d.ref, { status: 'DELETED' }));
              await batch.commit().catch(() => {});
            }
          } catch {
            // Non-fatal metadata update
          }
        }
        return { success: true };
      }

      return { success: false, error: 'Invalid file reference.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error while deleting file.' };
    }
  }

  public async getSignedUrl(
    fileIdOrUrl: string,
    expiresInSeconds = 300
  ): Promise<{ success: boolean; signedUrl?: string; expiresAt?: number; error?: string }> {
    const token = await getFirebaseIdToken();
    if (!token) {
      return { success: false, error: 'Sign in required to access private files.' };
    }

    const fileId = extractStorageFileId(fileIdOrUrl);
    const supaLoc = extractSupabaseLocation(fileIdOrUrl);

    try {
      if (fileId) {
        const res = await fetch('/api/storage/signed-url', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ fileId, expiresInSeconds }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.signedUrl) {
          return { success: false, error: data?.error || `Unable to create signed URL (HTTP ${res.status}).` };
        }
        return { success: true, signedUrl: data.signedUrl, expiresAt: data.expiresAt };
      }

      if (supaLoc) {
        if (!isPrivateSupabaseBucket(supaLoc.bucket)) {
          const { data } = supabase.storage.from(supaLoc.bucket).getPublicUrl(supaLoc.objectPath);
          return { success: true, signedUrl: data.publicUrl, expiresAt: Date.now() + 86_400_000 };
        }
        const { data, error } = await supabase.storage
          .from(supaLoc.bucket)
          .createSignedUrl(supaLoc.objectPath, expiresInSeconds);
        if (error || !data?.signedUrl) {
          return { success: false, error: error?.message || 'Unable to generate signed URL.' };
        }
        return { success: true, signedUrl: data.signedUrl, expiresAt: Date.now() + expiresInSeconds * 1000 };
      }

      return { success: true, signedUrl: fileIdOrUrl };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Unable to generate signed URL.' };
    }
  }

  public async listUserFiles(options?: {
    bucket?: SupabaseBucketId;
    includeAllAdmin?: boolean;
  }): Promise<{ files: StorageFileListItem[]; usage?: StorageUsageSummary; error?: string }> {
    const token = await getFirebaseIdToken();
    if (!token) return { files: [], error: 'Sign in required.' };

    try {
      const qs = new URLSearchParams();
      if (options?.bucket) qs.set('bucket', options.bucket);
      if (options?.includeAllAdmin) qs.set('all', 'true');
      const res = await fetch(`/api/storage/files${qs.toString() ? `?${qs.toString()}` : ''}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        return { files: [], error: data?.error || `Unable to list files (HTTP ${res.status}).` };
      }
      return { files: data.files || [], usage: data.usage };
    } catch (err: any) {
      return { files: [], error: err?.message || 'Unable to list files.' };
    }
  }

  public async cleanupUnusedFiles(params: {
    referencedUrlsOrPaths?: string[];
    olderThanHours?: number;
    targetOwnerUid?: string;
  }): Promise<{ success: boolean; deletedCount: number; freedBytes: number; scanned: number; error?: string }> {
    const token = await getFirebaseIdToken();
    if (!token) {
      return { success: false, deletedCount: 0, freedBytes: 0, scanned: 0, error: 'Authentication required.' };
    }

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
      if (!res.ok || !data?.success) {
        return {
          success: false,
          deletedCount: 0,
          freedBytes: 0,
          scanned: 0,
          error: data?.error || `Cleanup failed (HTTP ${res.status}).`,
        };
      }
      return {
        success: true,
        deletedCount: Number(data.deletedCount || 0),
        freedBytes: Number(data.freedBytes || 0),
        scanned: Number(data.scanned || 0),
      };
    } catch (err: any) {
      return {
        success: false,
        deletedCount: 0,
        freedBytes: 0,
        scanned: 0,
        error: err?.message || 'Network error during cleanup.',
      };
    }
  }

  /**
   * Opens or downloads a file. Private Supabase documents resolve via expiring signed URL first,
   * falling back to authenticated backend stream if needed.
   */
  public async openOrDownloadProtectedFile(
    fileUrl: string,
    filename?: string,
    download = false
  ): Promise<{ success: boolean; error?: string }> {
    if (!fileUrl) return { success: false, error: 'No file URL available.' };

    // Resolve signed URL if private or /api/storage/files/
    if (isProtectedStorageUrl(fileUrl)) {
      const signedRes = await this.getSignedUrl(fileUrl, 300);
      if (signedRes.success && signedRes.signedUrl) {
        const a = document.createElement('a');
        a.href = signedRes.signedUrl;
        if (download) {
          a.download = filename || 'eabay-document';
        } else {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        document.body.appendChild(a);
        a.click();
        a.remove();
        return { success: true };
      }

      // Fallback to authenticated binary proxy
      const token = await getFirebaseIdToken();
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      try {
        const res = await fetch(
          `${fileUrl}${download ? (fileUrl.includes('?') ? '&download=1' : '?download=1') : ''}`,
          { method: 'GET', headers }
        );
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          return {
            success: false,
            error: err?.error || signedRes.error || `Access denied or file unavailable (HTTP ${res.status}).`,
          };
        }

        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        if (download) {
          a.download = filename || 'eabay-document';
        } else {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), download ? 10_000 : 60_000);
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err?.message || signedRes.error || 'Unable to load file.' };
      }
    }

    const a = document.createElement('a');
    a.href = fileUrl;
    if (download) {
      a.download = filename || 'eabay-file';
    } else {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
    return { success: true };
  }
}

export const cloudStorageService = new CloudStorageService();
