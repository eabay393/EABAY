import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { db, auth } from '../../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { 
  Camera, MapPin, Store, Clock, Truck, Save, ArrowRight, 
  Upload, LogOut, QrCode, Package, Sparkles, CheckCircle2, 
  Layers, ExternalLink, ShieldCheck, AlertCircle
} from 'lucide-react';
import { InventoryQRScanner } from '../../components/merchant/InventoryQRScanner';
import { formatFirebaseAuthError, upsertFirebaseUserProfile } from '../../lib/authHelpers';
import { confirmUserAction } from '../../lib/uiFeedback';

export const BusinessSetupView: React.FC = () => {
  const { user, setUser, setActiveTab, restaurants, menuItems } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [activeSetupTab, setActiveSetupTab] = useState<'profile' | 'qr_inventory'>('profile');
  const [linkedCountNotice, setLinkedCountNotice] = useState<string>('');
  const [setupFeedback, setSetupFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const currentRestaurant = user?.uid ? restaurants.find(r => r.ownerId === user.uid) : undefined;
  const storeItems = menuItems.filter(m => m.restaurantId === currentRestaurant?.id);
  const linkedItemsCount = storeItems.filter(i => i.isInventoryLinked).length;
  
  const [formData, setFormData] = useState({
    businessName: user?.businessName || '',
    description: '',
    cuisine: '',
    phone: user?.phone || '',
    whatsapp: '',
    country: 'Ethiopia',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    address: '',
    openingHours: '08:00 - 22:30',
    deliveryRadius: '10',
    deliveryFee: '25',
    minimumOrder: '50',
    hasDelivery: true,
    hasTakeaway: true,
    hasEatIn: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleLogout = async () => {
    const confirmed = await confirmUserAction({
      title: 'Sign Out',
      message: 'Are you sure you want to sign out?',
      confirmLabel: 'Sign Out',
      destructive: true,
    });
    if (confirmed) {
      await signOut(auth);
      setActiveTab('home');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupFeedback(null);
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !user) {
      setSetupFeedback({ type: 'error', message: 'Please sign in with an active Firebase account before saving business settings.' });
      return;
    }
    setLoading(true);
    try {
      const updatedUser = await upsertFirebaseUserProfile(firebaseUser, {
        displayName: formData.businessName || user.displayName,
        businessName: formData.businessName,
        phone: formData.phone,
        status: 'APPROVED',
        profileCompleted: true,
      });

      if (user.role === 'restaurant' && currentRestaurant) {
        await setDoc(doc(db, 'restaurants', currentRestaurant.id), {
          ownerId: firebaseUser.uid,
          name: formData.businessName || currentRestaurant.name,
          description: formData.description,
          phone: formData.phone,
          whatsapp: formData.whatsapp,
          country: formData.country,
          city: formData.city,
          openingHours: formData.openingHours,
          deliveryFee: Number(formData.deliveryFee),
          minOrder: Number(formData.minimumOrder),
          deliveryRadius: Number(formData.deliveryRadius),
          hasDelivery: formData.hasDelivery,
          hasTakeaway: formData.hasTakeaway,
          hasEatIn: formData.hasEatIn,
          status: 'APPROVED'
        }, { merge: true });
      }

      setUser(updatedUser);
      setSetupFeedback({ type: 'success', message: 'Business setup saved to Firestore! Opening business dashboard...' });
      setTimeout(() => setActiveTab('business_dashboard'), 600);
    } catch (err: any) {
      console.error('Error saving business profile to Firestore:', err);
      setSetupFeedback({ type: 'error', message: formatFirebaseAuthError(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col animate-in fade-in">
      
      {/* Top Banner */}
      <div className="bg-[#0F172A] text-white py-10 px-4 relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500 rounded-full blur-[110px] opacity-20 -mr-20 -mt-20 pointer-events-none" />
        <div className="max-w-4xl mx-auto relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950 uppercase tracking-wide">
                Merchant Center
              </span>
              <span className="text-xs text-slate-400 font-bold">
                {user?.role ? user.role.toUpperCase() : 'STORE ONBOARDING'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
              Business Setup & Inventory Linker
            </h1>
            <p className="text-slate-400 font-medium text-xs sm:text-sm mt-0.5">
              Configure your store operations and scan physical QR codes to link warehouse inventory to your EABAY catalog.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button 
              type="button" 
              onClick={() => setActiveTab('business_dashboard')}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-colors shadow-xs"
            >
              Open Dashboard →
            </button>
            <button 
              type="button" 
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl text-xs font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 -mt-4 relative z-20 pb-24 space-y-6">
        
        {/* Navigation Switcher Tabs */}
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSetupTab('profile')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSetupTab === 'profile'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Store className="w-4 h-4 text-emerald-400" />
            <span>Store Profile & Operations</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSetupTab('qr_inventory')}
            className={`flex-1 py-3 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSetupTab === 'qr_inventory'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-4 h-4 text-emerald-400" />
            <span>Physical Inventory QR Scanner</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950">
              {linkedItemsCount} Linked
            </span>
          </button>
        </div>

        {/* --- TAB 1: STORE PROFILE & OPERATIONS --- */}
        {activeSetupTab === 'profile' && (
          <div className="space-y-6 animate-in fade-in">
            
            {/* Quick QR Scanner Teaser Banner */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 text-white rounded-3xl border border-emerald-500/30 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shrink-0">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-white">Have Physical Barcodes or QR Labels?</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-400 text-slate-950">
                      New
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-medium mt-0.5">
                    Scan products with your webcam or phone camera to map warehouse stock directly to your storefront.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveSetupTab('qr_inventory')}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black transition-all flex items-center gap-2 shadow-xs cursor-pointer active:scale-95 whitespace-nowrap self-stretch sm:self-auto justify-center"
              >
                <span>Launch QR Scanner</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Profile Setup Form */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-8">
                {setupFeedback && (
                  <div
                    className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
                      setupFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    {setupFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{setupFeedback.message}</span>
                  </div>
                )}
                
                {/* Branding Section */}
                <div className="space-y-4">
                  <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-2">
                    Branding Assets
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-emerald-500 hover:text-emerald-500 transition-colors cursor-pointer bg-slate-50">
                      <Upload className="w-8 h-8 mb-2" />
                      <span className="font-bold text-xs text-slate-700">Store Logo Preview Active</span>
                      <span className="text-[10px] text-slate-400 mt-1">Default brand badge enabled</span>
                    </div>
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-emerald-500 hover:text-emerald-500 transition-colors cursor-pointer bg-slate-50">
                      <Camera className="w-8 h-8 mb-2" />
                      <span className="font-bold text-xs text-slate-700">Cover Banner Preview Active</span>
                      <span className="text-[10px] text-slate-400 mt-1">African culinary/retail showcase</span>
                    </div>
                  </div>
                </div>

                {/* Basic Info */}
                <div className="space-y-4">
                  <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                    <Store className="w-4 h-4 text-emerald-500" /> Basic Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Business Name *</label>
                      <input 
                        required 
                        type="text" 
                        name="businessName" 
                        value={formData.businessName} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none" 
                        placeholder="e.g. Habesha Heritage Kitchen"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Cuisine / Category</label>
                      <input 
                        type="text" 
                        name="cuisine" 
                        placeholder="e.g. Traditional Ethiopian, Grill, Grocery" 
                        value={formData.cuisine} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none" 
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                      <textarea 
                        required 
                        name="description" 
                        rows={2} 
                        value={formData.description} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                        placeholder="Describe your dishes, specialties, and service standards..."
                      />
                    </div>
                  </div>
                </div>

                {/* Contact & Location */}
                <div className="space-y-4">
                  <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-500" /> Contact & Location
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                      <input 
                        required 
                        type="tel" 
                        name="phone" 
                        value={formData.phone} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Order Line</label>
                      <input 
                        type="tel" 
                        name="whatsapp" 
                        value={formData.whatsapp} 
                        onChange={handleChange} 
                        placeholder="+251 91 145 6789 or +27 82 555 0192" 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none font-mono" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                      <input 
                        required 
                        type="text" 
                        name="country" 
                        value={formData.country} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">City / Town</label>
                      <input 
                        required 
                        type="text" 
                        name="city" 
                        value={formData.city} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none" 
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">Full Physical Address *</label>
                      <input 
                        required 
                        type="text" 
                        name="address" 
                        value={formData.address} 
                        onChange={handleChange} 
                        placeholder="Building, Road, District / Sub-city" 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none" 
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery & Operations */}
                <div className="space-y-4">
                  <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-emerald-500" /> Delivery & Service Operations
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Opening Hours</label>
                      <input 
                        required 
                        type="text" 
                        name="openingHours" 
                        value={formData.openingHours} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Fee</label>
                      <input 
                        type="number" 
                        name="deliveryFee" 
                        value={formData.deliveryFee} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Radius (km)</label>
                      <input 
                        type="number" 
                        name="deliveryRadius" 
                        value={formData.deliveryRadius} 
                        onChange={handleChange} 
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs text-slate-900 outline-none" 
                      />
                    </div>

                    <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                        <input 
                          type="checkbox" 
                          name="hasDelivery" 
                          checked={formData.hasDelivery} 
                          onChange={handleChange} 
                          className="w-4 h-4 text-emerald-600 rounded cursor-pointer" 
                        />
                        <span className="font-bold text-xs text-slate-900">Doorstep Delivery</span>
                      </label>
                      <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                        <input 
                          type="checkbox" 
                          name="hasTakeaway" 
                          checked={formData.hasTakeaway} 
                          onChange={handleChange} 
                          className="w-4 h-4 text-emerald-600 rounded cursor-pointer" 
                        />
                        <span className="font-bold text-xs text-slate-900">Takeaway Pickup</span>
                      </label>
                      <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                        <input 
                          type="checkbox" 
                          name="hasEatIn" 
                          checked={formData.hasEatIn} 
                          onChange={handleChange} 
                          className="w-4 h-4 text-emerald-600 rounded cursor-pointer" 
                        />
                        <span className="font-bold text-xs text-slate-900">Dine-in / In-store</span>
                      </label>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-4 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Save Business Profile & Launch Dashboard</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* --- TAB 2: PHYSICAL INVENTORY QR SCANNER --- */}
        {activeSetupTab === 'qr_inventory' && (
          <div className="space-y-6 animate-in fade-in">
            <InventoryQRScanner 
              onItemLinked={(item) => {
                setLinkedCountNotice(`Item "${item.name}" successfully linked to storefront!`);
                setTimeout(() => setLinkedCountNotice(''), 4000);
              }}
            />

            {linkedCountNotice && (
              <div className="p-4 bg-emerald-50 text-emerald-950 border border-emerald-200 rounded-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{linkedCountNotice}</span>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
