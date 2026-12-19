import React, { useEffect, useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { auth, db } from '../lib/firebase';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc, writeBatch } from 'firebase/firestore';
import { Camera, Save, Trash2, Upload, User as UserIcon } from 'lucide-react';
import { cloudStorageService } from '../lib/storage/cloudStorageService';
import { StorageUploadStatus } from './common/StorageUploadStatus';

export const EditProfileForm: React.FC = () => {
  const { user, setUser } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [photoSuccess, setPhotoSuccess] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    phone: user?.phone || '',
    whatsapp: (user as any)?.whatsapp || '',
    country: (user as any)?.country || '',
    region: (user as any)?.region || '',
    city: (user as any)?.city || '',
    address: (user as any)?.address || '',
    photoURL: user?.photoURL || '',
  });

  useEffect(() => {
    if (!user) return;
    setFormData(prev => ({
      displayName: prev.displayName || user.displayName || '',
      phone: prev.phone || user.phone || '',
      whatsapp: prev.whatsapp || (user as any)?.whatsapp || '',
      country: prev.country || (user as any)?.country || '',
      region: prev.region || (user as any)?.region || '',
      city: prev.city || (user as any)?.city || '',
      address: prev.address || (user as any)?.address || '',
      photoURL: user.photoURL ?? prev.photoURL,
    }));
  }, [user?.uid, user?.photoURL]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingPhoto(true);
    setUploadProgress(5);
    setErrorMsg(null);
    setPhotoSuccess(null);
    setSuccess(false);
    try {
      const result = await cloudStorageService.replaceFile(
        formData.photoURL,
        file,
        file.name,
        'profile-images',
        {
          entityId: user.uid,
          entityType: 'user_profile',
          onProgress: setUploadProgress,
        }
      );
      if (!result.success || !result.url) {
        setErrorMsg(result.error || 'Failed to upload profile photo.');
        return;
      }

      setFormData(prev => ({ ...prev, photoURL: result.url }));
      const docRef = doc(db, 'users', user.uid);
      await setDoc(docRef, { photoURL: result.url }, { merge: true });
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: result.url }).catch(() => {});
      }
      setUser({ ...user, photoURL: result.url });
      setPhotoSuccess(result.deduplicated ? 'Profile photo updated.' : 'Profile photo saved.');
      setSuccess(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not upload profile photo.');
    } finally {
      setUploadingPhoto(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    if (!user || !formData.photoURL) return;
    setUploadingPhoto(true);
    setErrorMsg(null);
    try {
      await cloudStorageService.deleteFile(formData.photoURL).catch(() => {});
      setFormData(prev => ({ ...prev, photoURL: '' }));
      await setDoc(doc(db, 'users', user.uid), { photoURL: '' }, { merge: true });
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: '' }).catch(() => {});
      }
      setUser({ ...user, photoURL: undefined });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not remove profile photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setSuccess(false);
    setErrorMsg(null);
    try {
      const docRef = doc(db, 'users', user.uid);
      const privateRef = doc(db, 'users', user.uid, 'private', 'info');
      const batch = writeBatch(db);
      batch.set(docRef, formData, { merge: true });
      batch.set(
        privateRef,
        {
          phone: formData.phone,
          whatsapp: formData.whatsapp,
          country: formData.country,
          region: formData.region,
          city: formData.city,
          address: formData.address,
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      await batch.commit();
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: formData.displayName,
          photoURL: formData.photoURL || undefined,
        }).catch(() => {});
      }
      setUser({ ...user, ...formData });
      setSuccess(true);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || "Could not save profile to database.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="text-left space-y-4 max-w-lg mx-auto">
      {success && (
        <div className="p-3 bg-emerald-50 text-emerald-700 font-bold rounded-xl border border-emerald-100 text-sm">
          Profile updated successfully!
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 text-rose-700 font-bold rounded-xl border border-rose-200 text-sm">
          {errorMsg}
        </div>
      )}

      {/* Profile Picture Upload */}
      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center shrink-0">
          {formData.photoURL ? (
            <img src={formData.photoURL} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-7 h-7 text-slate-300" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-emerald-600" />
            <span>Profile Picture</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-emerald-600" />
              <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploadingPhoto}
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {formData.photoURL && (
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={handleRemovePhoto}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            )}
          </div>
          <StorageUploadStatus
            uploading={uploadingPhoto}
            progress={uploadProgress}
            label="Optimizing & uploading profile image..."
            successMessage={photoSuccess}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
          <input required type="text" name="displayName" value={formData.displayName} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Phone Number</label>
          <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">WhatsApp</label>
          <input type="tel" name="whatsapp" value={formData.whatsapp} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Country</label>
          <input type="text" name="country" value={formData.country} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">Region / State</label>
          <input type="text" name="region" value={formData.region} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">City</label>
          <input type="text" name="city" value={formData.city} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-slate-700 mb-1">Address</label>
          <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
        </div>
      </div>

      <button disabled={loading || uploadingPhoto} type="submit" className="w-full mt-4 py-4 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl font-black transition-colors flex items-center justify-center gap-2">
        {loading ? 'Saving...' : <><Save className="w-5 h-5" /> Save Changes</>}
      </button>
    </form>
  );
};
