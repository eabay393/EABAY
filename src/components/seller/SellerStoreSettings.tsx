import React, { useEffect, useState } from 'react';
import { Save, Check, Share2, AlertCircle, Globe, MapPin } from 'lucide-react';
import { Shop } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { BusinessBrandingUploader } from '../common/BusinessBrandingUploader';
import { normalizeSafeExternalUrl, sanitizeSocialLinks } from '../../lib/businessUrls';

interface SellerStoreSettingsProps {
  shop: Shop;
  currencySymbol: string;
  onReturnToDashboard?: () => void;
}

export const SellerStoreSettings: React.FC<SellerStoreSettingsProps> = ({
  shop,
  currencySymbol,
  onReturnToDashboard,
}) => {
  const { updateShop, addAuditLog, user } = useAppStore();

  const [name, setName] = useState(shop.name || '');
  const [description, setDescription] = useState(shop.description || '');
  const [category, setCategory] = useState(shop.category || '');
  const [logoUrl, setLogoUrl] = useState(shop.logoUrl || '');
  const [coverUrl, setCoverUrl] = useState(shop.coverUrl || '');
  const [galleryImages, setGalleryImages] = useState<string[]>(
    Array.isArray(shop.galleryImages) ? shop.galleryImages : []
  );
  const [email, setEmail] = useState(shop.email || '');
  const [phone, setPhone] = useState(shop.phone || '');
  const [whatsapp, setWhatsapp] = useState(shop.whatsapp || '');
  const [website, setWebsite] = useState(shop.website || '');
  const [instagram, setInstagram] = useState(shop.socialLinks?.instagram || '');
  const [facebook, setFacebook] = useState(shop.socialLinks?.facebook || '');
  const [tiktok, setTiktok] = useState(shop.socialLinks?.tiktok || '');
  const [twitter, setTwitter] = useState(shop.socialLinks?.twitter || '');
  const [youtube, setYoutube] = useState(shop.socialLinks?.youtube || '');
  const [openingHours, setOpeningHours] = useState(shop.openingHours || '');
  const [fullAddress, setFullAddress] = useState(shop.address || '');
  const [country, setCountry] = useState(shop.country || '');
  const [region, setRegion] = useState(shop.region || '');
  const [city, setCity] = useState(shop.city || '');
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
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setName(shop.name || '');
    setDescription(shop.description || '');
    setCategory(shop.category || '');
    setLogoUrl(shop.logoUrl || '');
    setCoverUrl(shop.coverUrl || '');
    setGalleryImages(Array.isArray(shop.galleryImages) ? shop.galleryImages : []);
    setEmail(shop.email || '');
    setPhone(shop.phone || '');
    setWhatsapp(shop.whatsapp || '');
    setWebsite(shop.website || '');
    setInstagram(shop.socialLinks?.instagram || '');
    setFacebook(shop.socialLinks?.facebook || '');
    setTiktok(shop.socialLinks?.tiktok || '');
    setTwitter(shop.socialLinks?.twitter || '');
    setYoutube(shop.socialLinks?.youtube || '');
    setOpeningHours(shop.openingHours || '');
    setFullAddress(shop.address || '');
    setCountry(shop.country || '');
    setRegion(shop.region || '');
    setCity(shop.city || '');
    setTown(shop.town || '');
    setDistrict(shop.district || '');
  }, [shop.id]);

  const shopGalleryKey = Array.isArray(shop.galleryImages) ? shop.galleryImages.join('|') : '';

  useEffect(() => {
    setLogoUrl((prev) => {
      const next = shop.logoUrl || '';
      return prev === next ? prev : next;
    });
    setCoverUrl((prev) => {
      const next = shop.coverUrl || '';
      return prev === next ? prev : next;
    });
    setGalleryImages((prev) => {
      if (prev.join('|') === shopGalleryKey) return prev;
      return shopGalleryKey ? shopGalleryKey.split('|') : [];
    });
  }, [shop.logoUrl, shop.coverUrl, shopGalleryKey]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const normalizedWebsite = normalizeSafeExternalUrl(website);
    if (normalizedWebsite === null) {
      setValidationError('Please enter a valid website URL (e.g. https://yourstore.com).');
      return;
    }

    const { links: cleanSocials, errors: socialErrors } = sanitizeSocialLinks({
      instagram,
      facebook,
      tiktok,
      twitter,
      youtube,
    });
    const firstSocialError = Object.values(socialErrors)[0];
    if (firstSocialError) {
      setValidationError(firstSocialError);
      return;
    }

    updateShop(shop.id, {
      name: name.trim(),
      description: description.trim(),
      category: category.trim(),
      logoUrl,
      coverUrl,
      galleryImages,
      email: email.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      website: normalizedWebsite || '',
      socialLinks: cleanSocials,
      openingHours: openingHours.trim(),
      country: country.trim(),
      region: region.trim(),
      address: fullAddress.trim(),
      city: city.trim(),
      town: town.trim(),
      district: district.trim(),
      deliveryFee: parseFloat(deliveryFee) || 0,
      deliveryRadius: parseFloat(deliveryRadius) || 10,
      minOrder: parseFloat(minOrder) || 0,
      hasDelivery,
      hasPickup,
      pickupInstructions: pickupInstructions.trim(),
      pickupEstimatedPrepTime: parseInt(prepTime, 10) || 15,
    });

    addAuditLog({
      action: 'UPDATE',
      entityId: shop.id,
      entityType: 'SHOP',
      performedBy: user?.uid || 'SELLER',
      performedByName: name.trim() || shop.name,
      details: 'Store settings, branding, contact links & fulfillment parameters updated.',
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Store Settings & Branding</h2>
          <p className="text-xs text-slate-500">
            Configure storefront logo, cover banner, gallery photos, website, contact links, and fulfillment.
          </p>
        </div>

        {savedSuccess && (
          <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-black rounded-xl flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5" /> Settings Saved!
          </span>
        )}
      </div>

      {validationError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Branding Assets */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="text-sm font-black text-slate-900 font-display">
              Storefront Logo, Cover Banner & Photos
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Uploads save immediately to Cloudflare R2 and remain visible after refreshing the page.
            </p>
          </div>

          <BusinessBrandingUploader
            entityId={shop.id}
            entityTypePrefix="shop"
            logoBucket="business-banners"
            coverBucket="business-banners"
            galleryBucket="business-banners"
            logoUrl={logoUrl}
            coverUrl={coverUrl}
            galleryImages={galleryImages}
            onLogoChange={(url, meta) => {
              setLogoUrl(url);
              if (meta?.uploaded) updateShop(shop.id, { logoUrl: url });
            }}
            onCoverChange={(url, meta) => {
              setCoverUrl(url);
              if (meta?.uploaded) updateShop(shop.id, { coverUrl: url });
            }}
            onGalleryChange={(urls, meta) => {
              setGalleryImages(urls);
              if (meta?.uploaded) updateShop(shop.id, { galleryImages: urls });
            }}
            showGallery={true}
            allowUrlPaste={true}
          />
        </div>

        {/* Brand & Profile */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-slate-900 font-display">Store Identity</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Store Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Category *</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Store Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        {/* Contact, Website & Hours */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-slate-900 font-display flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-emerald-600" /> Contact, Website & Social Media
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">WhatsApp Number</label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Business Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">
                Website URL <span className="text-[10px] font-bold text-slate-400">(Optional)</span>
              </label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourstore.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Opening Hours</label>
            <input
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              placeholder="e.g. 09:00 AM - 08:00 PM (Mon-Sat)"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2.5">
            <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-emerald-600" /> Social Media Links (Optional)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="Instagram (@handle or URL)"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <input
                type="text"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
                placeholder="Facebook page or URL"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <input
                type="text"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
                placeholder="TikTok (@handle or URL)"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <input
                type="text"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="X / Twitter (@handle or URL)"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
              <input
                type="text"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="YouTube channel URL"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h3 className="text-sm font-black text-slate-900 font-display flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-600" /> Store Location
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Region / Province</label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 mb-1 block">Street Address</label>
              <input
                type="text"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">District / Suburb</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
              />
            </div>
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
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Delivery Radius (km)</label>
              <input
                type="number"
                min="1"
                value={deliveryRadius}
                onChange={(e) => setDeliveryRadius(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Minimum Order ({currencySymbol})</label>
              <input
                type="number"
                min="0"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasDelivery}
                  onChange={(e) => setHasDelivery(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span className="text-xs font-bold text-slate-800">Enable Delivery</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPickup}
                  onChange={(e) => setHasPickup(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span className="text-xs font-bold text-slate-800">Enable Customer Store Pickup</span>
              </label>
            </div>

            {hasPickup && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-6">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Pickup Instructions</label>
                  <input
                    type="text"
                    value={pickupInstructions}
                    onChange={(e) => setPickupInstructions(e.target.value)}
                    placeholder="Instructions for customer at counter..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Est. Prep Time (mins)</label>
                  <input
                    type="number"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          {onReturnToDashboard && (
            <button
              type="button"
              onClick={onReturnToDashboard}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl text-xs font-black transition-all cursor-pointer"
            >
              Done & Return to Dashboard
            </button>
          )}
          <button
            type="submit"
            className="px-6 py-3 bg-[#0F172A] hover:bg-emerald-600 text-white rounded-2xl text-xs font-black shadow-md flex items-center gap-2 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Store Settings
          </button>
        </div>
      </form>
    </div>
  );
};
