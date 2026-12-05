import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { Save } from 'lucide-react';

export const EditProfileForm: React.FC = () => {
  const { user, setUser } = useAppStore();
  const [loading, setLoading] = useState(false);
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
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setSuccess(false);
    setErrorMsg(null);
    try {
      const docRef = doc(db, 'users', user.uid);
      await setDoc(docRef, formData, { merge: true });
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

      <button disabled={loading} type="submit" className="w-full mt-4 py-4 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl font-black transition-colors flex items-center justify-center gap-2">
        {loading ? 'Saving...' : <><Save className="w-5 h-5" /> Save Changes</>}
      </button>
    </form>
  );
};
