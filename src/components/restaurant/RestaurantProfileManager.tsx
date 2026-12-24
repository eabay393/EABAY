import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  MessageSquare,
  Share2,
  Eye,
  Save,
  Check,
  Upload,
  CreditCard,
  Trash2,
  AlertCircle,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { Restaurant } from '../../types';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { BusinessBrandingUploader } from '../common/BusinessBrandingUploader';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import {
  buildSafeWhatsAppUrl,
  normalizeSafeExternalUrl,
  sanitizeSocialLinks,
} from '../../lib/businessUrls';

interface Props {
  restaurant: Restaurant;
  onUpdateRestaurant: (updates: Partial<Restaurant>) => void;
  onPreviewCustomerView: (restaurantId: string) => void;
  onReturnToDashboard?: () => void;
}

export const RestaurantProfileManager: React.FC<Props> = ({
  restaurant,
  onUpdateRestaurant,
  onPreviewCustomerView,
  onReturnToDashboard,
}) => {
  const [formData, setFormData] = useState({
    name: restaurant.name || '',
    ownerName: restaurant.ownerName || '',
    description: restaurant.description || '',
    cuisineStr: Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(', ') : '',
    phone: restaurant.phone || '',
    whatsapp: restaurant.whatsapp || '',
    customerSupportWhatsapp: restaurant.customerSupportWhatsapp || '',
    orderWhatsapp: restaurant.orderWhatsapp || '',
    email: restaurant.email || '',
    website: restaurant.website || '',
    facebook: restaurant.socialLinks?.facebook || '',
    instagram: restaurant.socialLinks?.instagram || '',
    twitter: restaurant.socialLinks?.twitter || '',
    tiktok: restaurant.socialLinks?.tiktok || '',
    youtube: restaurant.socialLinks?.youtube || '',
    logoUrl: restaurant.logoUrl || '',
    coverUrl: restaurant.coverUrl || '',
    businessCardUrl: restaurant.businessCardUrl || '',
    galleryImages: Array.isArray(restaurant.galleryImages) ? restaurant.galleryImages : [],
    address: restaurant.location?.address || '',
    city: restaurant.location?.city || '',
    region: restaurant.location?.region || '',
    town: restaurant.location?.town || '',
    district: restaurant.location?.district || '',
    country: restaurant.location?.country || '',
  });

  const [saved, setSaved] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [cardUploading, setCardUploading] = useState(false);
  const [cardProgress, setCardProgress] = useState(0);
  const [cardError, setCardError] = useState<string | null>(null);
  const [cardSuccess, setCardSuccess] = useState<string | null>(null);

  const restaurantGalleryKey = Array.isArray(restaurant.galleryImages)
    ? restaurant.galleryImages.join('|')
    : '';

  useEffect(() => {
    setFormData((prev) => {
      const nextLogo = restaurant.logoUrl || '';
      const nextCover = restaurant.coverUrl || '';
      const nextCard = restaurant.businessCardUrl || '';
      const nextGallery = restaurantGalleryKey ? restaurantGalleryKey.split('|') : [];
      const prevGalleryKey = prev.galleryImages.join('|');
      if (
        prev.logoUrl === nextLogo &&
        prev.coverUrl === nextCover &&
        prev.businessCardUrl === nextCard &&
        prevGalleryKey === restaurantGalleryKey
      ) {
        return prev;
      }
      return {
        ...prev,
        logoUrl: nextLogo,
        coverUrl: nextCover,
        businessCardUrl: nextCard,
        galleryImages: nextGallery,
      };
    });
  }, [restaurant.id, restaurant.logoUrl, restaurant.coverUrl, restaurant.businessCardUrl, restaurantGalleryKey]);

  const handleCardUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCardUploading(true);
    setCardProgress(10);
    setCardError(null);
    setCardSuccess(null);

    const res = await cloudStorageService.replaceFile(
      formData.businessCardUrl || undefined,
      file,
      file.name,
      'restaurant-images',
      {
        entityId: restaurant.id,
        entityType: 'restaurant_businessCardUrl',
        onProgress: setCardProgress,
      }
    );

    setCardUploading(false);
    setCardProgress(0);
    if (res.success && res.url) {
      setFormData((prev) => ({ ...prev, businessCardUrl: res.url! }));
      onUpdateRestaurant({ businessCardUrl: res.url });
      setCardSuccess('Business card uploaded and saved.');
    } else {
      setCardError(res.error || 'Failed to upload business card. Please try again.');
    }
  };

  const handleRemoveCard = async () => {
    const oldUrl = formData.businessCardUrl;
    setFormData((prev) => ({ ...prev, businessCardUrl: '' }));
    onUpdateRestaurant({ businessCardUrl: '' });
    if (oldUrl) {
      await cloudStorageService.deleteFile(oldUrl).catch(() => {});
    }
    setCardSuccess('Business card removed.');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError(null);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const normalizedWebsite = normalizeSafeExternalUrl(formData.website);
    if (normalizedWebsite === null) {
      setValidationError('Please enter a valid website URL (starting with https:// or a domain like example.com).');
      return;
    }

    const { links: cleanSocials, errors: socialErrors } = sanitizeSocialLinks({
      facebook: formData.facebook,
      instagram: formData.instagram,
      twitter: formData.twitter,
      tiktok: formData.tiktok,
      youtube: formData.youtube,
    });
    const firstSocialError = Object.values(socialErrors)[0];
    if (firstSocialError) {
      setValidationError(firstSocialError);
      return;
    }

    const cuisines = formData.cuisineStr
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    onUpdateRestaurant({
      name: formData.name.trim(),
      ownerName: formData.ownerName.trim(),
      description: formData.description.trim(),
      cuisine: cuisines.length > 0 ? cuisines : ['General'],
      phone: formData.phone.trim(),
      whatsapp: formData.whatsapp.trim(),
      customerSupportWhatsapp: formData.customerSupportWhatsapp.trim(),
      orderWhatsapp: formData.orderWhatsapp.trim(),
      email: formData.email.trim(),
      website: normalizedWebsite || '',
      logoUrl: formData.logoUrl,
      coverUrl: formData.coverUrl,
      businessCardUrl: formData.businessCardUrl,
      galleryImages: formData.galleryImages,
      socialLinks: cleanSocials,
      location: {
        ...restaurant.location,
        address: formData.address.trim(),
        city: formData.city.trim(),
        region: formData.region.trim(),
        town: formData.town.trim(),
        district: formData.district.trim(),
        country: formData.country.trim(),
      },
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const testWaHref = buildSafeWhatsAppUrl(
    formData.orderWhatsapp || formData.whatsapp,
    `Hello ${formData.name || 'Restaurant'}, this is a test order message via EABAY.`
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Restaurant Profile & Storefront</h2>
          <p className="text-xs font-bold text-slate-500">
            Manage your commercial storefront banner, logo, gallery photos, website, and contact channels.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => onPreviewCustomerView(restaurant.id)}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-emerald-600" /> Customer Live Preview
          </button>
          <button
            type="submit"
            className="flex-1 md:flex-initial px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save Profile'}
          </button>
        </div>
      </div>

      {validationError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Storefront Visuals: Logo, Cover Banner & Gallery Photos */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-700">
            Storefront Logo, Cover Banner & Photo Gallery
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Images upload directly to Cloudflare R2 and save automatically to your public storefront.
          </p>
        </div>

        <BusinessBrandingUploader
          entityId={restaurant.id}
          entityTypePrefix="restaurant"
          logoBucket="restaurant-images"
          coverBucket="business-banners"
          galleryBucket="restaurant-images"
          logoUrl={formData.logoUrl}
          coverUrl={formData.coverUrl}
          galleryImages={formData.galleryImages}
          onLogoChange={(url, meta) => {
            setFormData((prev) => ({ ...prev, logoUrl: url }));
            if (meta?.uploaded) onUpdateRestaurant({ logoUrl: url });
          }}
          onCoverChange={(url, meta) => {
            setFormData((prev) => ({ ...prev, coverUrl: url }));
            if (meta?.uploaded) onUpdateRestaurant({ coverUrl: url });
          }}
          onGalleryChange={(urls, meta) => {
            setFormData((prev) => ({ ...prev, galleryImages: urls }));
            if (meta?.uploaded) onUpdateRestaurant({ galleryImages: urls });
          }}
          showGallery={true}
          allowUrlPaste={true}
        />

        {/* Official Business Card (Optional) */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {formData.businessCardUrl ? (
                <div className="h-16 w-28 rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xs shrink-0">
                  <img src={formData.businessCardUrl} alt="Business Card" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="h-16 w-28 rounded-xl bg-white border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 shrink-0">
                  <CreditCard className="w-5 h-5 text-slate-300 mb-0.5" />
                  <span className="text-[9px] font-bold">No Card</span>
                </div>
              )}
              <div>
                <span className="text-xs font-black text-slate-800 block">
                  Official Business Card <span className="text-[10px] font-bold text-slate-400 ml-1">(Optional)</span>
                </span>
                <span className="text-[11px] text-slate-500">
                  Displayed on your restaurant storefront so guests can save your contact details.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <label className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                {cardUploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                ) : formData.businessCardUrl ? (
                  <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Upload className="w-3.5 h-3.5 text-emerald-600" />
                )}
                <span>{cardUploading ? 'Uploading...' : formData.businessCardUrl ? 'Replace Card' : 'Upload Card'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={cardUploading}
                  onChange={handleCardUpload}
                  className="hidden"
                />
              </label>
              {formData.businessCardUrl && (
                <button
                  type="button"
                  onClick={() => void handleRemoveCard()}
                  className="p-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl cursor-pointer"
                  title="Remove business card"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <StorageUploadStatus
            uploading={cardUploading}
            progress={cardProgress}
            label="Uploading business card..."
            error={cardError}
            successMessage={cardSuccess}
          />
        </div>
      </div>

      {/* Basic Info */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Restaurant Name *</label>
            <input
              type="text"
              required
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Owner Name *</label>
            <input
              type="text"
              required
              name="ownerName"
              value={formData.ownerName}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-black text-slate-700 mb-1">Cuisine Types (comma separated)</label>
            <input
              type="text"
              name="cuisineStr"
              value={formData.cuisineStr}
              onChange={handleChange}
              placeholder="e.g. Ethiopian, Traditional, Spicy, Grill, Vegan Options"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-black text-slate-700 mb-1">About / Description</label>
            <textarea
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell customers about your kitchen, chef specialties, fresh ingredients..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-emerald-500" /> Location & Physical Address
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Country</label>
            <input
              type="text"
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Region / Province</label>
            <input
              type="text"
              name="region"
              value={formData.region}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Town</label>
            <input
              type="text"
              name="town"
              value={formData.town}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">District / Suburb</label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Street Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>
        </div>
      </div>

      {/* Direct Contact Channels */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Phone className="w-4 h-4 text-emerald-500" /> Phone, WhatsApp & Website
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Official Restaurant Phone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Main WhatsApp Number</label>
            <input
              type="tel"
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Customer Support WhatsApp</label>
            <input
              type="tel"
              name="customerSupportWhatsapp"
              value={formData.customerSupportWhatsapp}
              onChange={handleChange}
              placeholder="Direct support for customers"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Kitchen / Order WhatsApp</label>
            <input
              type="tel"
              name="orderWhatsapp"
              value={formData.orderWhatsapp}
              onChange={handleChange}
              placeholder="Where order receipts ping"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
            {testWaHref && (
              <div className="pt-1.5">
                <a
                  href={testWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-green-600" /> Test WhatsApp Connection
                </a>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">
              Official Website <span className="text-[10px] font-bold text-slate-400">(Optional)</span>
            </label>
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://yourrestaurant.com"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Share2 className="w-4 h-4 text-emerald-500" /> Social Media Links (Optional)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Instagram</label>
            <input
              type="text"
              name="instagram"
              value={formData.instagram}
              onChange={handleChange}
              placeholder="@handle or https://instagram.com/..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Facebook</label>
            <input
              type="text"
              name="facebook"
              value={formData.facebook}
              onChange={handleChange}
              placeholder="page or https://facebook.com/..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">TikTok</label>
            <input
              type="text"
              name="tiktok"
              value={formData.tiktok}
              onChange={handleChange}
              placeholder="@handle or https://tiktok.com/..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">X / Twitter</label>
            <input
              type="text"
              name="twitter"
              value={formData.twitter}
              onChange={handleChange}
              placeholder="@handle or https://x.com/..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">YouTube</label>
            <input
              type="text"
              name="youtube"
              value={formData.youtube}
              onChange={handleChange}
              placeholder="https://youtube.com/@..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {onReturnToDashboard && (
          <button
            type="button"
            onClick={onReturnToDashboard}
            className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-sm font-black transition-all cursor-pointer"
          >
            Done & Return to Dashboard
          </button>
        )}
        <button
          type="submit"
          className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-black transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Profile Saved Successfully!' : 'Save All Profile Changes'}
        </button>
      </div>
    </form>
  );
};
