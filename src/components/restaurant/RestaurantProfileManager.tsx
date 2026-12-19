import React, { useState } from 'react';
import { Store, MapPin, Phone, MessageSquare, Globe, Share2, Eye, Save, Check, Camera, Upload, ExternalLink, CreditCard, Image as ImageIcon } from 'lucide-react';
import { Restaurant } from '../../types';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';

interface Props {
  restaurant: Restaurant;
  onUpdateRestaurant: (updates: Partial<Restaurant>) => void;
  onPreviewCustomerView: (restaurantId: string) => void;
}

export const RestaurantProfileManager: React.FC<Props> = ({
  restaurant,
  onUpdateRestaurant,
  onPreviewCustomerView
}) => {
  const [formData, setFormData] = useState({
    name: restaurant.name || '',
    ownerName: restaurant.ownerName || '',
    description: restaurant.description || '',
    cuisineStr: restaurant.cuisine ? restaurant.cuisine.join(', ') : '',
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
    address: restaurant.location?.address || '',
    city: restaurant.location?.city || '',
    region: restaurant.location?.region || '',
    town: restaurant.location?.town || '',
    district: restaurant.location?.district || '',
    country: restaurant.location?.country || '',
  });

  const [saved, setSaved] = useState(false);
  const [uploadingField, setUploadingField] = useState<'logoUrl' | 'coverUrl' | 'businessCardUrl' | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileUpload = async (field: 'logoUrl' | 'coverUrl' | 'businessCardUrl', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setUploadError(null);
    const bucket = field === 'coverUrl' ? 'business-banners' : 'restaurant-images';
    const res = await cloudStorageService.replaceFile(formData[field], file, file.name, bucket, {
      entityId: restaurant.id,
      entityType: `restaurant_${field}`,
    });
    if (res.success && res.url) {
      setFormData(prev => ({ ...prev, [field]: res.url }));
    } else {
      setUploadError(res.error || 'Failed to upload restaurant image.');
    }
    setUploadingField(null);
    e.target.value = '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cuisines = formData.cuisineStr.split(',').map(c => c.trim()).filter(Boolean);

    onUpdateRestaurant({
      name: formData.name,
      ownerName: formData.ownerName,
      description: formData.description,
      cuisine: cuisines.length > 0 ? cuisines : ['General'],
      phone: formData.phone,
      whatsapp: formData.whatsapp,
      customerSupportWhatsapp: formData.customerSupportWhatsapp,
      orderWhatsapp: formData.orderWhatsapp,
      email: formData.email,
      website: formData.website,
      logoUrl: formData.logoUrl,
      coverUrl: formData.coverUrl,
      businessCardUrl: formData.businessCardUrl,
      socialLinks: {
        facebook: formData.facebook,
        instagram: formData.instagram,
        twitter: formData.twitter,
        tiktok: formData.tiktok,
        youtube: formData.youtube
      },
      location: {
        ...restaurant.location,
        address: formData.address,
        city: formData.city,
        region: formData.region,
        town: formData.town,
        district: formData.district,
        country: formData.country,
      }
    });

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Restaurant Profile & Storefront</h2>
          <p className="text-xs font-bold text-slate-500">How your restaurant appears to customers on EABAY</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => onPreviewCustomerView(restaurant.id)}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
          >
            <Eye className="w-4 h-4 text-emerald-600" /> Customer Live Preview
          </button>
          <button
            type="submit"
            className="flex-1 md:flex-initial px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-emerald-500/20"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save Profile'}
          </button>
        </div>
      </div>

      {/* Media Images: Logo, Business Card & Storefront Pictures */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-5">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-700">
            Storefront Visuals, Business Card & Logo
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Upload your professional profile pictures, business card, and official logo. Customers can view your verified business identity across EABAY.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 1. Official Logo */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <label className="block text-xs font-black text-slate-800 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-emerald-600" /> Official Logo
            </label>
            {formData.logoUrl ? (
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-xs relative group mx-auto">
                <img src={formData.logoUrl} alt="Logo" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-white border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 mx-auto">
                <Store className="w-6 h-6 text-slate-300 mb-1" />
                <span className="text-[9px]">No Logo</span>
              </div>
            )}
            <label className="w-full py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold text-center block cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 inline mr-1 text-emerald-600" /> Upload Logo File
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('logoUrl', e)} className="hidden" />
            </label>
            <input
              type="url"
              name="logoUrl"
              value={formData.logoUrl}
              onChange={handleChange}
              placeholder="Or paste Logo URL..."
              className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-[11px] font-medium outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* 2. Official Business Card */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <label className="block text-xs font-black text-slate-800 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-blue-600" /> Official Business Card
            </label>
            {formData.businessCardUrl ? (
              <div className="h-20 w-32 rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xs relative group mx-auto">
                <img src={formData.businessCardUrl} alt="Business Card" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="h-20 w-32 rounded-xl bg-white border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 mx-auto">
                <CreditCard className="w-6 h-6 text-slate-300 mb-1" />
                <span className="text-[9px]">No Card Uploaded</span>
              </div>
            )}
            <label className="w-full py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold text-center block cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 inline mr-1 text-blue-600" /> Upload Business Card
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('businessCardUrl', e)} className="hidden" />
            </label>
            <input
              type="url"
              name="businessCardUrl"
              value={formData.businessCardUrl}
              onChange={handleChange}
              placeholder="Or paste Card URL..."
              className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-[11px] font-medium outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* 3. Professional Profile & Cover Pictures */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <label className="block text-xs font-black text-slate-800 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-amber-600" /> Storefront Cover & Photos
            </label>
            {formData.coverUrl ? (
              <div className="h-20 w-full rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xs relative group">
                <img src={formData.coverUrl} alt="Cover Banner" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="h-20 w-full rounded-xl bg-white border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400">
                <ImageIcon className="w-6 h-6 text-slate-300 mb-1" />
                <span className="text-[9px]">No Cover Photo</span>
              </div>
            )}
            <label className="w-full py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold text-center block cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 inline mr-1 text-amber-600" /> Upload Cover Photo
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('coverUrl', e)} className="hidden" />
            </label>
            <input
              type="url"
              name="coverUrl"
              value={formData.coverUrl}
              onChange={handleChange}
              placeholder="Or paste Cover URL..."
              className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-[11px] font-medium outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
        {uploadingField && (
          <p className="text-xs font-bold text-emerald-700">Uploading image to storage...</p>
        )}
        {uploadError && (
          <p className="text-xs font-bold text-rose-600">{uploadError}</p>
        )}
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
          <Phone className="w-4 h-4 text-emerald-500" /> Phone & WhatsApp Direct Channels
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
              placeholder="Where automated order receipts ping"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
            {(formData.orderWhatsapp || formData.whatsapp) && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const num = (formData.orderWhatsapp || formData.whatsapp || '').replace(/[^0-9]/g, '');
                    if (!num) {
                      alert('Please enter a WhatsApp number first.');
                      return;
                    }
                    window.open(`https://wa.me/${num}?text=${encodeURIComponent(`Hello ${formData.name}, this is a test order message via EABAY.`)}`, '_blank');
                  }}
                  className="text-[11px] font-bold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-green-600" /> Test WhatsApp Connection
                </button>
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
            <label className="block text-xs font-black text-slate-700 mb-1">Official Website</label>
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Share2 className="w-4 h-4 text-emerald-500" /> Social Media Links
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Instagram URL</label>
            <input
              type="url"
              name="instagram"
              value={formData.instagram}
              onChange={handleChange}
              placeholder="https://instagram.com/eabay12"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Facebook URL</label>
            <input
              type="url"
              name="facebook"
              value={formData.facebook}
              onChange={handleChange}
              placeholder="https://facebook.com/eabay12"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">TikTok URL</label>
            <input
              type="url"
              name="tiktok"
              value={formData.tiktok}
              onChange={handleChange}
              placeholder="https://tiktok.com/@eabay12"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Twitter / X URL</label>
            <input
              type="url"
              name="twitter"
              value={formData.twitter}
              onChange={handleChange}
              placeholder="https://x.com/eabay12"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">YouTube URL</label>
            <input
              type="url"
              name="youtube"
              value={formData.youtube}
              onChange={handleChange}
              placeholder="https://youtube.com/@eabay12"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-black transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Profile Saved Successfully!' : 'Save All Profile Changes'}
        </button>
      </div>
    </form>
  );
};
