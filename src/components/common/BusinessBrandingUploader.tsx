import React, { useEffect, useState } from 'react';
import {
  Camera,
  Image as ImageIcon,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Store,
  Trash2,
  Upload,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import { cloudStorageService, StorageBucketId } from '../../lib/storage/cloudStorageService';
import { isSafeImageUrl } from '../../lib/businessUrls';
import { StorageUploadStatus } from './StorageUploadStatus';

export interface BusinessBrandingUploaderProps {
  entityId?: string;
  entityTypePrefix?: string;
  logoBucket?: StorageBucketId;
  coverBucket?: StorageBucketId;
  galleryBucket?: StorageBucketId;
  logoUrl: string;
  coverUrl: string;
  galleryImages?: string[];
  onLogoChange: (url: string, meta?: { uploaded?: boolean }) => void;
  onCoverChange: (url: string, meta?: { uploaded?: boolean }) => void;
  onGalleryChange?: (urls: string[], meta?: { uploaded?: boolean }) => void;
  /**
   * Optional staging callbacks used during registration when the user has not
   * signed in yet. Files preview instantly via object URLs and upload once
   * Firebase Authentication completes.
   */
  stagedLogoFile?: File | null;
  stagedCoverFile?: File | null;
  stagedGalleryFiles?: File[];
  onStageLogoFile?: (file: File | null) => void;
  onStageCoverFile?: (file: File | null) => void;
  onStageGalleryFiles?: (files: File[]) => void;
  showGallery?: boolean;
  maxGalleryImages?: number;
  allowUrlPaste?: boolean;
  compact?: boolean;
}

const ACCEPTED_IMAGES = 'image/jpeg,image/png,image/webp,image/gif';
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const EMPTY_STRING_ARRAY: string[] = [];
const EMPTY_FILE_ARRAY: File[] = [];

function validateImageFile(file: File): string | null {
  if (!file.type || !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type.toLowerCase())) {
    return 'Please select a valid image file (JPG, PNG, WebP, or GIF).';
  }
  if (file.size === 0) {
    return 'The selected image file is empty.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image is too large. Maximum supported size is 10 MB.';
  }
  return null;
}

export const BusinessBrandingUploader: React.FC<BusinessBrandingUploaderProps> = ({
  entityId,
  entityTypePrefix = 'business',
  logoBucket = 'restaurant-images',
  coverBucket = 'business-banners',
  galleryBucket = 'restaurant-images',
  logoUrl,
  coverUrl,
  galleryImages = EMPTY_STRING_ARRAY,
  onLogoChange,
  onCoverChange,
  onGalleryChange,
  stagedLogoFile = null,
  stagedCoverFile = null,
  stagedGalleryFiles = EMPTY_FILE_ARRAY,
  onStageLogoFile,
  onStageCoverFile,
  onStageGalleryFiles,
  showGallery = true,
  maxGalleryImages = 8,
  allowUrlPaste = true,
  compact = false,
}) => {
  const [logoPreviewLocal, setLogoPreviewLocal] = useState<string | null>(null);
  const [coverPreviewLocal, setCoverPreviewLocal] = useState<string | null>(null);
  const [stagedGalleryPreviews, setStagedGalleryPreviews] = useState<string[]>([]);

  const [logoBroken, setLogoBroken] = useState(false);
  const [coverBroken, setCoverBroken] = useState(false);

  const [uploadingSlot, setUploadingSlot] = useState<'logo' | 'cover' | 'gallery' | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [lastRetry, setLastRetry] = useState<{ slot: 'logo' | 'cover' | 'gallery'; file: File } | null>(null);

  // Sync object URL previews for staged files cleanly
  useEffect(() => {
    if (!stagedLogoFile) {
      setLogoPreviewLocal((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }
    const objUrl = URL.createObjectURL(stagedLogoFile);
    setLogoBroken(false);
    setLogoPreviewLocal(objUrl);
    return () => {
      URL.revokeObjectURL(objUrl);
    };
  }, [stagedLogoFile]);

  useEffect(() => {
    if (!stagedCoverFile) {
      setCoverPreviewLocal((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }
    const objUrl = URL.createObjectURL(stagedCoverFile);
    setCoverBroken(false);
    setCoverPreviewLocal(objUrl);
    return () => {
      URL.revokeObjectURL(objUrl);
    };
  }, [stagedCoverFile]);

  useEffect(() => {
    if (!stagedGalleryFiles || stagedGalleryFiles.length === 0) {
      setStagedGalleryPreviews((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    const urls = stagedGalleryFiles.map((f) => URL.createObjectURL(f));
    setStagedGalleryPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [stagedGalleryFiles]);

  useEffect(() => {
    setLogoBroken(false);
  }, [logoUrl]);

  useEffect(() => {
    setCoverBroken(false);
  }, [coverUrl]);

  const effectiveLogoSrc = logoPreviewLocal || (isSafeImageUrl(logoUrl) ? logoUrl : '');
  const effectiveCoverSrc = coverPreviewLocal || (isSafeImageUrl(coverUrl) ? coverUrl : '');

  const uploadSingle = async (slot: 'logo' | 'cover', file: File) => {
    const validationErr = validateImageFile(file);
    if (validationErr) {
      setError(validationErr);
      setSuccess(null);
      return;
    }

    setError(null);
    setSuccess(null);
    setLastRetry(null);

    // If not signed in and staging callback provided, stage file with instant preview
    if (!auth.currentUser && ((slot === 'logo' && onStageLogoFile) || (slot === 'cover' && onStageCoverFile))) {
      if (slot === 'logo') {
        onStageLogoFile?.(file);
        setSuccess('Logo selected — it will upload securely to Cloudflare R2 when you submit.');
      } else {
        onStageCoverFile?.(file);
        setSuccess('Cover banner selected — it will upload securely to Cloudflare R2 when you submit.');
      }
      return;
    }

    const tempPreview = URL.createObjectURL(file);
    if (slot === 'logo') {
      setLogoPreviewLocal(tempPreview);
      setLogoBroken(false);
    } else {
      setCoverPreviewLocal(tempPreview);
      setCoverBroken(false);
    }

    setUploadingSlot(slot);
    setProgress(8);

    const prevUrl = slot === 'logo' ? logoUrl : coverUrl;
    const bucket = slot === 'logo' ? logoBucket : coverBucket;

    const res = await cloudStorageService.replaceFile(prevUrl || undefined, file, file.name, bucket, {
      entityId,
      entityType: `${entityTypePrefix}_${slot}`,
      onProgress: setProgress,
    });

    setUploadingSlot(null);
    setProgress(0);
    URL.revokeObjectURL(tempPreview);

    if (!res.success || !res.url) {
      if (slot === 'logo') setLogoPreviewLocal(null);
      else setCoverPreviewLocal(null);
      setLastRetry({ slot, file });
      setError(res.error || `Could not upload ${slot === 'logo' ? 'store logo' : 'cover banner'}. Please try again.`);
      return;
    }

    if (slot === 'logo') {
      setLogoPreviewLocal(null);
      setLogoBroken(false);
      onStageLogoFile?.(null);
      onLogoChange(res.url, { uploaded: true });
      setSuccess('Store logo uploaded and saved.');
    } else {
      setCoverPreviewLocal(null);
      setCoverBroken(false);
      onStageCoverFile?.(null);
      onCoverChange(res.url, { uploaded: true });
      setSuccess('Cover banner uploaded and saved.');
    }
  };

  const handleRemoveSingle = async (slot: 'logo' | 'cover') => {
    setError(null);
    setSuccess(null);
    setLastRetry(null);

    if (slot === 'logo') {
      const oldUrl = logoUrl;
      onStageLogoFile?.(null);
      setLogoPreviewLocal(null);
      setLogoBroken(false);
      onLogoChange('', { uploaded: true });
      if (oldUrl && auth.currentUser) {
        await cloudStorageService.deleteFile(oldUrl).catch(() => {});
      }
      setSuccess('Store logo removed.');
    } else {
      const oldUrl = coverUrl;
      onStageCoverFile?.(null);
      setCoverPreviewLocal(null);
      setCoverBroken(false);
      onCoverChange('', { uploaded: true });
      if (oldUrl && auth.currentUser) {
        await cloudStorageService.deleteFile(oldUrl).catch(() => {});
      }
      setSuccess('Cover banner removed.');
    }
  };

  const handleGalleryUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    setSuccess(null);
    setLastRetry(null);

    const remaining = Math.max(0, maxGalleryImages - galleryImages.length - stagedGalleryFiles.length);
    if (remaining === 0) {
      setError(`You can upload up to ${maxGalleryImages} business photographs.`);
      return;
    }

    const files = Array.from(fileList).slice(0, remaining);
    for (const f of files) {
      const err = validateImageFile(f);
      if (err) {
        setError(err);
        return;
      }
    }

    if (!auth.currentUser && onStageGalleryFiles) {
      onStageGalleryFiles([...stagedGalleryFiles, ...files]);
      setSuccess(`${files.length} photo${files.length > 1 ? 's' : ''} added — they will upload securely when you submit.`);
      return;
    }

    if (!onGalleryChange) return;

    setUploadingSlot('gallery');
    const uploadedUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      setProgress(Math.round((i / files.length) * 100));
      const res = await cloudStorageService.uploadFile(f, f.name, galleryBucket, {
        entityId,
        entityType: `${entityTypePrefix}_gallery`,
        onProgress: (p) => {
          const overall = Math.round(((i + p / 100) / files.length) * 100);
          setProgress(overall);
        },
      });
      if (!res.success || !res.url) {
        setUploadingSlot(null);
        setProgress(0);
        setLastRetry({ slot: 'gallery', file: f });
        setError(res.error || `Could not upload "${f.name}". Please try again.`);
        if (uploadedUrls.length > 0) {
          onGalleryChange([...galleryImages, ...uploadedUrls], { uploaded: true });
        }
        return;
      }
      uploadedUrls.push(res.url);
    }

    setUploadingSlot(null);
    setProgress(0);
    onGalleryChange([...galleryImages, ...uploadedUrls], { uploaded: true });
    setSuccess(`${uploadedUrls.length} business photo${uploadedUrls.length > 1 ? 's' : ''} uploaded and saved.`);
  };

  const handleRemoveGalleryUrl = async (urlToRemove: string) => {
    setError(null);
    setSuccess(null);
    onGalleryChange?.(
      galleryImages.filter((u) => u !== urlToRemove),
      { uploaded: true }
    );
    if (auth.currentUser) {
      await cloudStorageService.deleteFile(urlToRemove).catch(() => {});
    }
  };

  const handleRemoveStagedGallery = (index: number) => {
    if (!onStageGalleryFiles) return;
    onStageGalleryFiles(stagedGalleryFiles.filter((_, idx) => idx !== index));
  };

  const isBusy = uploadingSlot !== null;

  return (
    <div className="space-y-5">
      {/* Live Cover + Logo Composite Preview */}
      <div className="rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xs">
        <div className={`relative w-full ${compact ? 'h-36' : 'h-44 sm:h-52'} bg-slate-900`}>
          {effectiveCoverSrc && !coverBroken ? (
            <img
              src={effectiveCoverSrc}
              alt="Business cover banner preview"
              onError={() => setCoverBroken(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950 text-slate-300 px-4 text-center">
              <Camera className="w-8 h-8 mb-2 text-emerald-400/80" />
              <span className="text-xs font-black text-white">No Cover Banner Uploaded Yet</span>
              <span className="text-[11px] text-slate-400 mt-0.5">Recommended: 1600 × 600px landscape photo (JPG, PNG, WebP)</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />

          {/* Cover Upload Action Overlay */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <label
              className={`px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-xs font-black shadow-md flex items-center gap-1.5 cursor-pointer transition-all ${
                isBusy ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              {uploadingSlot === 'cover' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              ) : effectiveCoverSrc ? (
                <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-emerald-600" />
              )}
              <span>
                {uploadingSlot === 'cover'
                  ? 'Uploading...'
                  : effectiveCoverSrc
                  ? 'Replace Banner'
                  : 'Upload Cover Banner'}
              </span>
              <input
                type="file"
                accept={ACCEPTED_IMAGES}
                disabled={isBusy}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void uploadSingle('cover', file);
                }}
              />
            </label>
            {effectiveCoverSrc && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleRemoveSingle('cover')}
                className="p-1.5 rounded-xl bg-rose-600/95 hover:bg-rose-700 text-white shadow-md cursor-pointer disabled:opacity-60"
                title="Remove cover banner"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Logo Avatar Overlapping Banner */}
          <div className="absolute bottom-3 left-4 flex items-end gap-3">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border-4 border-white shadow-xl overflow-hidden flex items-center justify-center shrink-0">
              {effectiveLogoSrc && !logoBroken ? (
                <img
                  src={effectiveLogoSrc}
                  alt="Business logo preview"
                  onError={() => setLogoBroken(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400">
                  <Store className="w-7 h-7 mb-0.5" />
                  <span className="text-[9px] font-bold">No Logo</span>
                </div>
              )}
            </div>
            <div className="pb-1 text-white drop-shadow">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block">
                Live Storefront Preview
              </span>
              <span className="text-xs font-bold text-white/95">
                {effectiveLogoSrc && !logoBroken ? 'Logo ready' : 'Upload logo'} •{' '}
                {effectiveCoverSrc && !coverBroken ? 'Banner ready' : 'Upload cover banner'}
              </span>
            </div>
          </div>
        </div>

        {/* Independent Controls for Logo and Cover Banner */}
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/70 border-t border-slate-100">
          {/* Store Logo Control Card */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-emerald-600" />
                Store Logo
              </span>
              <span className="text-[10px] font-bold text-slate-400">Square • max 10 MB</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label
                className={`px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isBusy ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                {uploadingSlot === 'logo' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : effectiveLogoSrc ? (
                  <RefreshCw className="w-3.5 h-3.5" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>
                  {uploadingSlot === 'logo'
                    ? 'Uploading...'
                    : effectiveLogoSrc
                    ? 'Replace Logo'
                    : 'Choose Logo'}
                </span>
                <input
                  type="file"
                  accept={ACCEPTED_IMAGES}
                  disabled={isBusy}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) void uploadSingle('logo', file);
                  }}
                />
              </label>
              {effectiveLogoSrc && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleRemoveSingle('logo')}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>
            {allowUrlPaste && (
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => {
                  onStageLogoFile?.(null);
                  setLogoBroken(false);
                  onLogoChange(e.target.value, { uploaded: false });
                }}
                placeholder="Or paste image URL (https://...)"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            )}
          </div>

          {/* Cover Banner Control Card */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-emerald-600" />
                Cover Banner
              </span>
              <span className="text-[10px] font-bold text-slate-400">Landscape • max 10 MB</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label
                className={`px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isBusy ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                {uploadingSlot === 'cover' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : effectiveCoverSrc ? (
                  <RefreshCw className="w-3.5 h-3.5" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>
                  {uploadingSlot === 'cover'
                    ? 'Uploading...'
                    : effectiveCoverSrc
                    ? 'Replace Banner'
                    : 'Choose Banner'}
                </span>
                <input
                  type="file"
                  accept={ACCEPTED_IMAGES}
                  disabled={isBusy}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) void uploadSingle('cover', file);
                  }}
                />
              </label>
              {effectiveCoverSrc && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleRemoveSingle('cover')}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>
            {allowUrlPaste && (
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => {
                  onStageCoverFile?.(null);
                  setCoverBroken(false);
                  onCoverChange(e.target.value, { uploaded: false });
                }}
                placeholder="Or paste banner URL (https://...)"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            )}
          </div>
        </div>
      </div>

      {/* Upload Progress & Error Feedback */}
      <StorageUploadStatus
        uploading={isBusy}
        progress={progress}
        label={
          uploadingSlot === 'logo'
            ? 'Uploading store logo to Cloudflare R2...'
            : uploadingSlot === 'cover'
            ? 'Uploading cover banner to Cloudflare R2...'
            : 'Uploading business photographs to Cloudflare R2...'
        }
        error={error}
        successMessage={success}
      />

      {lastRetry && !isBusy && (
        <button
          type="button"
          onClick={() => {
            if (lastRetry.slot === 'gallery') {
              const dt = new DataTransfer();
              dt.items.add(lastRetry.file);
              void handleGalleryUpload(dt.files);
            } else {
              void uploadSingle(lastRetry.slot, lastRetry.file);
            }
          }}
          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Retry Upload
        </button>
      )}

      {/* Optional Business Photographs / Gallery */}
      {showGallery && (onGalleryChange || onStageGalleryFiles) && (
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-emerald-600" />
                Business Photographs & Gallery
                <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-600 text-[9px] font-black uppercase">
                  OPTIONAL
                </span>
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Showcase your interior, kitchen, products, or storefront ({galleryImages.length + stagedGalleryFiles.length}/{maxGalleryImages} photos)
              </p>
            </div>
            {galleryImages.length + stagedGalleryFiles.length < maxGalleryImages && (
              <label
                className={`px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs ${
                  isBusy ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                <span>Add Photos</span>
                <input
                  type="file"
                  accept={ACCEPTED_IMAGES}
                  multiple
                  disabled={isBusy}
                  className="hidden"
                  onChange={(e) => {
                    const files = e.target.files;
                    void handleGalleryUpload(files);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>

          {galleryImages.length === 0 && stagedGalleryPreviews.length === 0 ? (
            <div className="py-6 border border-dashed border-slate-300 rounded-xl bg-white text-center text-xs text-slate-400">
              No gallery photographs added yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {galleryImages.map((url) => (
                <div
                  key={url}
                  className="relative group aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 border border-slate-200"
                >
                  <img src={url} alt="Business gallery" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => void handleRemoveGalleryUrl(url)}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Remove photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {stagedGalleryPreviews.map((previewUrl, idx) => (
                <div
                  key={`staged-${idx}`}
                  className="relative group aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 border border-emerald-400"
                >
                  <img src={previewUrl} alt="Staged business photo" className="w-full h-full object-cover" />
                  <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-slate-900/80 text-emerald-300 text-[9px] font-black uppercase">
                    Ready
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveStagedGallery(idx)}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white cursor-pointer"
                    title="Remove photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
