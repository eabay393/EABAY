import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Camera, CheckCircle2, Loader2, Save, Trash2, Upload, User as UserIcon } from 'lucide-react';
import { fetchFirebaseUserProfile, updateOwnFirebaseProfile } from '../lib/firebaseAuth';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export interface EditProfileFormHandle {
  saveChanges: () => Promise<boolean>;
}

interface EditProfileFormProps {
  onSavingChange?: (saving: boolean) => void;
}

export const EditProfileForm = forwardRef<EditProfileFormHandle, EditProfileFormProps>(
  ({ onSavingChange }, ref) => {
    const { user, setUser } = useAppStore();
    const [loading, setLoading] = useState(false);
    const [profileLoading, setProfileLoading] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [removingPhoto, setRemovingPhoto] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<number>(0);
    const [previewUrl, setPreviewUrl] = useState<string>(user?.photoURL || '');
    const [success, setSuccess] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const objectUrlRef = useRef<string | null>(null);

    const [formData, setFormData] = useState({
      username: (user as any)?.username || '',
      displayName: user?.displayName || '',
      phone: user?.phone || '',
      whatsapp: (user as any)?.whatsapp || '',
      country: (user as any)?.country || '',
      region: (user as any)?.region || '',
      city: (user as any)?.city || '',
      address: (user as any)?.address || '',
    });

    const revokeTempPreview = () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };

    useEffect(() => {
      return () => revokeTempPreview();
    }, []);

    // Load fresh profile details from Firestore whenever opening the page or switching account
    useEffect(() => {
      if (!user?.uid) return;
      let cancelled = false;

      const syncFromServer = async () => {
        setProfileLoading(true);
        try {
          const fresh = await fetchFirebaseUserProfile(user.uid);
          if (cancelled) return;
          if (fresh) {
            setUser({ ...user, ...fresh });
            setFormData({
              username: fresh.username || '',
              displayName: fresh.displayName || '',
              phone: fresh.phone || '',
              whatsapp: fresh.whatsapp || '',
              country: fresh.country || '',
              region: fresh.region || '',
              city: fresh.city || '',
              address: fresh.address || '',
            });
            setPreviewUrl(fresh.photoURL || '');
          }
        } finally {
          if (!cancelled) setProfileLoading(false);
        }
      };

      setFormData({
        username: (user as any)?.username || '',
        displayName: user.displayName || '',
        phone: user.phone || '',
        whatsapp: (user as any)?.whatsapp || '',
        country: (user as any)?.country || '',
        region: (user as any)?.region || '',
        city: (user as any)?.city || '',
        address: (user as any)?.address || '',
      });
      setPreviewUrl(user.photoURL || '');
      void syncFromServer();

      return () => {
        cancelled = true;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.uid]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file || !user) return;

      setSuccess(null);
      setErrorMsg(null);

      if (file.type && !ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
        setErrorMsg('Please choose a JPG, PNG, WEBP, or GIF image.');
        return;
      }
      if (file.size === 0) {
        setErrorMsg('The selected image file is empty.');
        return;
      }
      if (file.size > MAX_AVATAR_BYTES) {
        setErrorMsg('Profile photo must be 5 MB or smaller.');
        return;
      }

      revokeTempPreview();
      const tempPreview = URL.createObjectURL(file);
      objectUrlRef.current = tempPreview;
      setPreviewUrl(tempPreview);
      setUploadingPhoto(true);
      setUploadProgress(5);

      try {
        const result = await updateOwnFirebaseProfile(user.uid, {
          avatarFile: file,
          previousPhotoUrl: user.photoURL,
          onUploadProgress: (pct) => setUploadProgress(pct),
        });

        if (!result.ok || !result.profile) {
          revokeTempPreview();
          setPreviewUrl(user.photoURL || '');
          setErrorMsg(result.error || 'Could not upload profile photo.');
          return;
        }

        const nextPhoto = result.profile.photoURL || '';
        revokeTempPreview();
        setPreviewUrl(nextPhoto);
        setUser({ ...user, ...result.profile });
        setUploadProgress(100);
        setSuccess('Profile photo uploaded and saved.');
      } catch (err: any) {
        revokeTempPreview();
        setPreviewUrl(user.photoURL || '');
        setErrorMsg(err?.message || 'Could not upload profile photo.');
      } finally {
        setUploadingPhoto(false);
        setTimeout(() => setUploadProgress(0), 1200);
      }
    };

    const handleRemovePhoto = async () => {
      if (!user || (!previewUrl && !user.photoURL)) return;
      setSuccess(null);
      setErrorMsg(null);
      setRemovingPhoto(true);
      try {
        const result = await updateOwnFirebaseProfile(user.uid, {
          removeAvatar: true,
          previousPhotoUrl: user.photoURL,
        });
        if (!result.ok || !result.profile) {
          setErrorMsg(result.error || 'Could not remove profile photo.');
          return;
        }
        revokeTempPreview();
        setPreviewUrl('');
        setUser({ ...user, ...result.profile, photoURL: undefined });
        setSuccess('Profile photo removed.');
      } catch (err: any) {
        setErrorMsg(err?.message || 'Could not remove profile photo.');
      } finally {
        setRemovingPhoto(false);
      }
    };

    const persistDetails = async (): Promise<boolean> => {
      if (!user) return false;
      const trimmedName = formData.displayName.trim();
      if (!trimmedName) {
        setErrorMsg('Full name is required.');
        return false;
      }

      const rawUsername = formData.username.trim().replace(/^@+/, '');
      if (rawUsername && !/^[a-zA-Z0-9._-]{3,64}$/.test(rawUsername)) {
        setErrorMsg('Username must be 3–64 characters and use only letters, numbers, dots, underscores, or hyphens.');
        return false;
      }

      setLoading(true);
      onSavingChange?.(true);
      setSuccess(null);
      setErrorMsg(null);
      try {
        const result = await updateOwnFirebaseProfile(user.uid, {
          username: rawUsername,
          fullName: trimmedName,
          phone: formData.phone,
          whatsapp: formData.whatsapp,
          country: formData.country,
          region: formData.region,
          city: formData.city,
          address: formData.address,
        });

        if (!result.ok || !result.profile) {
          setErrorMsg(result.error || 'Could not update profile.');
          return false;
        }

        setUser({ ...user, ...result.profile });
        setFormData((prev) => ({
          ...prev,
          username: result.profile?.username ?? rawUsername.toLowerCase(),
          displayName: result.profile?.displayName || trimmedName,
          phone: result.profile?.phone ?? prev.phone.trim(),
          whatsapp: (result.profile as any)?.whatsapp ?? prev.whatsapp.trim(),
          country: (result.profile as any)?.country ?? prev.country.trim(),
          region: (result.profile as any)?.region ?? prev.region.trim(),
          city: (result.profile as any)?.city ?? prev.city.trim(),
          address: (result.profile as any)?.address ?? prev.address.trim(),
        }));
        setSuccess('Profile details saved successfully.');
        return true;
      } catch (err: any) {
        setErrorMsg(err?.message || 'Could not update profile.');
        return false;
      } finally {
        setLoading(false);
        onSavingChange?.(false);
      }
    };

    useImperativeHandle(ref, () => ({
      saveChanges: persistDetails,
    }));

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      await persistDetails();
    };

    const busy = loading || uploadingPhoto || removingPhoto;

    return (
      <form onSubmit={handleSubmit} className="text-left space-y-4 max-w-xl mx-auto">
        {success && (
          <div className="p-3 bg-emerald-50 text-emerald-800 font-semibold rounded-xl border border-emerald-200 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{success}</span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 bg-rose-50 text-rose-800 font-semibold rounded-xl border border-rose-200 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center shrink-0 relative">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Profile"
                onError={() => setPreviewUrl('')}
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="w-7 h-7 text-slate-300" />
            )}
            {(uploadingPhoto || removingPhoto) && (
              <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-white animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-emerald-600" />
              <span>Profile Picture</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label
                className={`px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                  busy ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                }`}
              >
                <Upload className="w-3.5 h-3.5 text-emerald-600" />
                <span>{uploadingPhoto ? `Uploading ${uploadProgress}%` : 'Choose Photo'}</span>
                <input
                  type="file"
                  disabled={busy}
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {previewUrl && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleRemovePhoto}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 disabled:opacity-60 text-rose-700 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> {removingPhoto ? 'Removing...' : 'Remove Photo'}
                </button>
              )}
            </div>
            {uploadProgress > 0 && (
              <div className="space-y-1">
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-150"
                    style={{ width: `${Math.min(100, Math.max(0, uploadProgress))}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 font-medium">
                  {uploadingPhoto ? `Uploading photo... ${uploadProgress}%` : 'Photo upload complete.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Read-only account identity summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 block">Email</span>
            <span className="font-bold text-slate-900 truncate block">{user?.email || '—'}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Account Type</span>
            <span className="font-bold text-slate-900 uppercase">{(user as any)?.accountType || user?.role || 'customer'}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Registered</span>
            <span className="font-bold text-slate-900 tabular-nums">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>

        {profileLoading && (
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Loading latest profile details...</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Username</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold">@</span>
              <input
                type="text"
                placeholder="your.username"
                value={formData.username}
                onChange={(e) => setFormData((p) => ({ ...p, username: e.target.value.replace(/^@+/, '') }))}
                className="w-full pl-7 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              required
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData((p) => ({ ...p, displayName: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Number</label>
            <input
              type="tel"
              value={formData.whatsapp}
              onChange={(e) => setFormData((p) => ({ ...p, whatsapp: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
            <input
              type="text"
              value={formData.country}
              onChange={(e) => setFormData((p) => ({ ...p, country: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Region / Province</label>
            <input
              type="text"
              value={formData.region}
              onChange={(e) => setFormData((p) => ({ ...p, region: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        <button
          disabled={busy}
          type="submit"
          className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white rounded-xl text-sm font-black transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving profile...' : uploadingPhoto ? 'Uploading photo...' : 'Save Changes'}
        </button>
      </form>
    );
  }
);

EditProfileForm.displayName = 'EditProfileForm';
