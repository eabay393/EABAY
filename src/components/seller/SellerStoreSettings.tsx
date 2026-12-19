import React, { useState } from 'react';
import { Save, Store, MapPin, Phone, Truck, Clock, ShieldCheck, Check, DollarSign, Upload } from 'lucide-react';
import { Shop } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';

interface SellerStoreSettingsProps {
  shop: Shop;
  currencySymbol: string;
}

export const SellerStoreSettings: React.FC<SellerStoreSettingsProps> = ({
  shop,
  currencySymbol
}) => {
  const { updateShop, addAuditLog, user } = useAppStore();

  const [name, setName] = useState(shop.name);
  const [description, setDescription] = useState(shop.description);
  const [category, setCategory] = useState(shop.category);
  const [logoUrl, setLogoUrl] = useState(shop.logoUrl || '');
  const [coverUrl, setCoverUrl] = useState(shop.coverUrl || '');
  const [phone, setPhone] = useState(shop.phone);
  const [whatsapp, setWhatsapp] = useState(shop.whatsapp || '');
  const [website, setWebsite] = useState(shop.website || '');
  const [openingHours, setOpeningHours] = useState(shop.openingHours || '');
  const [fullAddress, setFullAddress] = useState(shop.address);
  const [city, setCity] = useState(shop.city);
  const [town, setTown] = useState(shop.town || '');
  const [district, setDistrict] = useState(shop.district || '');
  const [deliveryFee, setDeliveryFee] = useState((shop.deliveryFee || 0).toString());
  const [deliveryRadius, setDeliveryRadius] = useState((shop.deliveryRadius || 10).toString());
  const [minOrder, setMinOrder] = useState((shop.minOrder || 0).toString());
  const [hasDelivery, setHasDelivery] = useState(shop.hasDelivery);
  const [hasPickup, setHasPickup] = useState(shop.hasPickup);
  const [pickupInstructions, setPickupInstructions] = useState(shop.pickupInstructions || '');
  const [prepTime, setPrepTime] = useState((shop.pickupEstimatedPrepTime || 15).toString());

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [uploadingField, setUploadingField] = useState<'logoUrl' | 'coverUrl' | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const handleImageUpload = async (field: 'logoUrl' | 'coverUrl', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setUploadProgress(5);
    setUploadError(null);
    setUploadSuccess(null);
    const bucket = field === 'coverUrl' ? 'business-banners' : 'product-images';
    const prevUrl = field === 'logoUrl' ? logoUrl : coverUrl;
    const res = await cloudStorageService.replaceFile(prevUrl, file, file.name, bucket, {
      entityId: shop.id,
      entityType: `shop_${field}`,
      onProgress: setUploadProgress,
    });
    if (res.success && res.url) {
      if (field === 'logoUrl') setLogoUrl(res.url);
      else setCoverUrl(res.url);
      setUploadSuccess(field === 'logoUrl' ? 'Store logo uploaded.' : 'Store cover banner uploaded.');
    } else {
      setUploadError(res.error || 'Image upload failed.');
    }
    setUploadingField(null);
    setUploadProgress(0);
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    updateShop(shop.id, {
      name,
      description,
      category,
      logoUrl,
      coverUrl,
      phone,
      whatsapp,
      website,
      openingHours,
      address: fullAddress,
      city,
      town,
      district,
      deliveryFee: parseFloat(deliveryFee) || 0,
      deliveryRadius: parseFloat(deliveryRadius) || 10,
      minOrder: parseFloat(minOrder) || 0,
      hasDelivery,
      hasPickup,
      pickupInstructions,
      pickupEstimatedPrepTime: parseInt(prepTime, 10) || 15
    });

    addAuditLog({
      action: 'UPDATE',
      entityId: shop.id,
      entityType: 'SHOP',
      performedBy: user?.uid || 'SELLER',
      performedByName: shop.name,
      details: 'Store settings & fulfillment parameters updated.'
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Store Settings</h2>
          <p className="text-xs text-slate-500">Configure storefront branding, fulfillment, and operations.</p>
        </div>

        {savedSuccess && (
          <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-black rounded-xl flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5" /> Settings Saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Brand & Profile */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-slate-900 font-display">Brand & Identity</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Store Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Category</label>
              <input
                type="text"
                required
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Store Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 mb-1 block">Logo Image</label>
              <div className="flex items-center gap-2">
                {logoUrl && (
                  <img src={logoUrl} alt="Store Logo" className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                )}
                <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{uploadingField === 'logoUrl' ? 'Uploading...' : 'Upload Logo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={uploadingField !== null}
                    onChange={e => handleImageUpload('logoUrl', e)}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="url"
                value={logoUrl}
                onChange={e => setLogoUrl(e.target.value)}
                placeholder="Or paste Logo URL..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 mb-1 block">Cover Banner</label>
              <div className="flex items-center gap-2">
                {coverUrl && (
                  <img src={coverUrl} alt="Store Cover" className="w-16 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                )}
                <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{uploadingField === 'coverUrl' ? 'Uploading...' : 'Upload Cover'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={uploadingField !== null}
                    onChange={e => handleImageUpload('coverUrl', e)}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="url"
                value={coverUrl}
                onChange={e => setCoverUrl(e.target.value)}
                placeholder="Or paste Cover Banner URL..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>
          <StorageUploadStatus
            uploading={uploadingField !== null}
            progress={uploadProgress}
            label={uploadingField === 'coverUrl' ? 'Uploading cover banner...' : 'Uploading store logo...'}
            error={uploadError}
            successMessage={uploadSuccess}
          />
        </div>

        {/* Contact & Hours */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-slate-900 font-display">Contact & Operating Schedule</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">WhatsApp</label>
              <input
                type="text"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Website</label>
              <input
                type="url"
                value={website}
                onChange={e => setWebsite(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Opening Hours</label>
            <input
              type="text"
              value={openingHours}
              onChange={e => setOpeningHours(e.target.value)}
              placeholder="e.g. 09:00 AM - 08:00 PM (Mon-Sat)"
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>
        </div>

        {/* Fulfillment & Delivery */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-slate-900 font-display">Fulfillment Parameters</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Delivery Fee ({currencySymbol})</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={deliveryFee}
                onChange={e => setDeliveryFee(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Delivery Radius (km)</label>
              <input
                type="number"
                min="1"
                value={deliveryRadius}
                onChange={e => setDeliveryRadius(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Minimum Order ({currencySymbol})</label>
              <input
                type="number"
                min="0"
                value={minOrder}
                onChange={e => setMinOrder(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasPickup}
                onChange={e => setHasPickup(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span className="text-xs font-bold text-slate-800">Enable Customer Store Pickup</span>
            </label>

            {hasPickup && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-6">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Pickup Instructions</label>
                  <input
                    type="text"
                    value={pickupInstructions}
                    onChange={e => setPickupInstructions(e.target.value)}
                    placeholder="Instructions for customer at counter..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Est. Prep Time (mins)</label>
                  <input
                    type="number"
                    value={prepTime}
                    onChange={e => setPrepTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 bg-[#0F172A] hover:bg-emerald-600 text-white rounded-2xl text-xs font-black shadow-md flex items-center gap-2 transition-all"
          >
            <Save className="w-4 h-4" /> Save Store Settings
          </button>
        </div>

      </form>

    </div>
  );
};
