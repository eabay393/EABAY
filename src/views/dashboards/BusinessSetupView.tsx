import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { db, auth, doc, setDoc, stripUndefinedFields } from '../../lib/firebase';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import {
  MapPin,
  Store,
  Truck,
  ArrowRight,
  LogOut,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Globe,
  Share2,
} from 'lucide-react';
import { InventoryQRScanner } from '../../components/merchant/InventoryQRScanner';
import { BusinessBrandingUploader } from '../../components/common/BusinessBrandingUploader';
import { formatFirebaseAuthError, upsertFirebaseUserProfile } from '../../lib/authHelpers';
import { normalizeSafeExternalUrl, sanitizeSocialLinks } from '../../lib/businessUrls';
import { confirmUserAction } from '../../lib/uiFeedback';
import { mergeRolesArray, normalizeProfileRole } from '../../lib/accountRoles';

export const BusinessSetupView: React.FC = () => {
  const {
    user,
    setUser,
    setActiveTab,
    restaurants,
    shops,
    menuItems,
    addRestaurant,
    updateRestaurant,
    addShop,
    updateShop,
  } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [activeSetupTab, setActiveSetupTab] = useState<'profile' | 'qr_inventory'>('profile');
  const [linkedCountNotice, setLinkedCountNotice] = useState<string>('');
  const [setupFeedback, setSetupFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const effectiveRole = normalizeProfileRole(user?.activeRole || user?.role);
  const isRestaurantRole = effectiveRole === 'restaurant';

  const currentRestaurant = user?.uid
    ? restaurants.find(
        (r) =>
          r.ownerId === user.uid ||
          (user.restaurantId && r.id === user.restaurantId) ||
          (user.businessId && !user.shopId && !user.businessId.startsWith('shop_') && r.id === user.businessId) ||
          (user.email && r.email && r.email.toLowerCase() === user.email.toLowerCase() && !r.ownerId)
      )
    : undefined;

  const currentShop = user?.uid
    ? shops.find(
        (s) =>
          s.ownerId === user.uid ||
          (user.shopId && s.id === user.shopId) ||
          (user.businessId && !user.restaurantId && !user.businessId.startsWith('rest_') && s.id === user.businessId) ||
          (user.email && s.email && s.email.toLowerCase() === user.email.toLowerCase() && !s.ownerId)
      )
    : undefined;

  const activeBusinessId = isRestaurantRole
    ? currentRestaurant?.id || user?.restaurantId || (user?.uid ? `rest_${user.uid}` : undefined)
    : currentShop?.id || user?.shopId || (user?.uid ? `shop_${user.uid}` : undefined);

  const storeItems = menuItems.filter((m) => m.restaurantId === currentRestaurant?.id);
  const linkedItemsCount = storeItems.filter((i) => i.isInventoryLinked).length;

  const [logoUrl, setLogoUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    businessName: user?.businessName || '',
    description: '',
    cuisine: '',
    email: user?.email || '',
    phone: user?.phone || '',
    whatsapp: user?.whatsapp || '',
    website: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    twitter: '',
    youtube: '',
    country: user?.country || 'Ethiopia',
    region: '',
    city: '',
    address: '',
    openingHours: '08:00 - 22:30',
    deliveryRadius: '10',
    deliveryFee: '25',
    minimumOrder: '50',
    hasDelivery: true,
    hasTakeaway: true,
    hasEatIn: false,
  });

  const hydratedEntityRef = useRef<string | null>(null);

  useEffect(() => {
    const biz = isRestaurantRole ? currentRestaurant : currentShop;
    if (!biz || hydratedEntityRef.current === biz.id) return;
    hydratedEntityRef.current = biz.id;

    setLogoUrl(biz.logoUrl || '');
    setCoverUrl(biz.coverUrl || '');
    setGalleryImages(Array.isArray(biz.galleryImages) ? biz.galleryImages : []);

    if (isRestaurantRole && currentRestaurant) {
      setFormData({
        businessName: currentRestaurant.name || user?.businessName || '',
        description: currentRestaurant.description || '',
        cuisine: Array.isArray(currentRestaurant.cuisine) ? currentRestaurant.cuisine.join(', ') : '',
        email: currentRestaurant.email || user?.email || '',
        phone: currentRestaurant.phone || user?.phone || '',
        whatsapp: currentRestaurant.whatsapp || currentRestaurant.orderWhatsapp || '',
        website: currentRestaurant.website || '',
        instagram: currentRestaurant.socialLinks?.instagram || '',
        facebook: currentRestaurant.socialLinks?.facebook || '',
        tiktok: currentRestaurant.socialLinks?.tiktok || '',
        twitter: currentRestaurant.socialLinks?.twitter || '',
        youtube: currentRestaurant.socialLinks?.youtube || '',
        country: currentRestaurant.location?.country || currentRestaurant.country || user?.country || 'Ethiopia',
        region: currentRestaurant.location?.region || currentRestaurant.region || '',
        city: currentRestaurant.location?.city || currentRestaurant.city || '',
        address: currentRestaurant.location?.address || '',
        openingHours: currentRestaurant.openingHours || '08:00 - 22:30',
        deliveryRadius: String(currentRestaurant.deliveryRadius ?? 10),
        deliveryFee: String(currentRestaurant.deliveryFee ?? 25),
        minimumOrder: String(currentRestaurant.minOrder ?? 50),
        hasDelivery: currentRestaurant.hasDelivery ?? true,
        hasTakeaway: currentRestaurant.hasTakeaway ?? true,
        hasEatIn: currentRestaurant.hasEatIn ?? false,
      });
    } else if (!isRestaurantRole && currentShop) {
      setFormData({
        businessName: currentShop.name || user?.businessName || '',
        description: currentShop.description || '',
        cuisine: currentShop.category || '',
        email: currentShop.email || user?.email || '',
        phone: currentShop.phone || user?.phone || '',
        whatsapp: currentShop.whatsapp || '',
        website: currentShop.website || '',
        instagram: currentShop.socialLinks?.instagram || '',
        facebook: currentShop.socialLinks?.facebook || '',
        tiktok: currentShop.socialLinks?.tiktok || '',
        twitter: currentShop.socialLinks?.twitter || '',
        youtube: currentShop.socialLinks?.youtube || '',
        country: currentShop.country || user?.country || 'Ethiopia',
        region: currentShop.region || '',
        city: currentShop.city || '',
        address: currentShop.address || '',
        openingHours: currentShop.openingHours || '08:00 - 22:30',
        deliveryRadius: String(currentShop.deliveryRadius ?? 10),
        deliveryFee: String(currentShop.deliveryFee ?? 25),
        minimumOrder: String(currentShop.minOrder ?? 50),
        hasDelivery: currentShop.hasDelivery ?? true,
        hasTakeaway: currentShop.hasPickup ?? true,
        hasEatIn: false,
      });
    }
  }, [isRestaurantRole, currentRestaurant, currentShop, user]);

  const persistBrandingPatch = (patch: {
    logoUrl?: string;
    coverUrl?: string;
    galleryImages?: string[];
  }) => {
    if (!auth.currentUser) return;
    if (isRestaurantRole && currentRestaurant) {
      updateRestaurant(currentRestaurant.id, patch);
    } else if (!isRestaurantRole && currentShop) {
      updateShop(currentShop.id, patch);
    }
    // Also keep owner's private business metadata synced for session hydration
    setDoc(
      doc(db, 'users', auth.currentUser.uid, 'private', 'business'),
      stripUndefinedFields({ ...patch, updatedAt: Date.now() }),
      { merge: true }
    ).catch(() => {});
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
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
      await firebaseSignOutCompletely();
      setActiveTab('home');
    }
  };

  const saveBusinessProfile = async (navigateAfterSave: boolean): Promise<boolean> => {
    setSetupFeedback(null);

    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !user) {
      setSetupFeedback({ type: 'error', message: 'Please sign in before saving your business settings.' });
      return false;
    }

    if (!formData.businessName.trim()) {
      setSetupFeedback({ type: 'error', message: 'Please enter your business name before saving.' });
      return false;
    }

    const normalizedWebsite = normalizeSafeExternalUrl(formData.website);
    if (normalizedWebsite === null) {
      setSetupFeedback({
        type: 'error',
        message: 'Please enter a valid website URL (e.g. https://yourbusiness.com).',
      });
      return false;
    }

    const { links: cleanSocials, errors: socialErrors } = sanitizeSocialLinks({
      instagram: formData.instagram,
      facebook: formData.facebook,
      tiktok: formData.tiktok,
      twitter: formData.twitter,
      youtube: formData.youtube,
    });
    const firstSocialError = Object.values(socialErrors)[0];
    if (firstSocialError) {
      setSetupFeedback({ type: 'error', message: firstSocialError });
      return false;
    }

    setLoading(true);
    try {
      const targetRole = isRestaurantRole ? 'restaurant' : effectiveRole === 'customer' ? 'seller' : effectiveRole;
      const targetBizId = activeBusinessId || (isRestaurantRole ? `rest_${firebaseUser.uid}` : `shop_${firebaseUser.uid}`);
      const existingStatus =
        (isRestaurantRole ? currentRestaurant?.status : currentShop?.status) ||
        user.status ||
        'APPLICATION_RECEIVED';
      const updatedRoles = mergeRolesArray(user.roles, targetRole);
      const roleIdPatch = isRestaurantRole
        ? { restaurantId: targetBizId }
        : { shopId: targetBizId };

      const updatedUser = await upsertFirebaseUserProfile(firebaseUser, {
        displayName: formData.businessName.trim() || user.displayName,
        businessName: formData.businessName.trim(),
        phone: formData.phone.trim(),
        role: targetRole,
        profileCompleted: true,
        businessId: targetBizId,
      });

      await setDoc(
        doc(db, 'users', firebaseUser.uid),
        {
          role: targetRole,
          activeRole: targetRole,
          roles: updatedRoles,
          businessId: targetBizId,
          ...roleIdPatch,
        },
        { merge: true }
      ).catch(() => {});

      const now = Date.now();
      const sharedPatch = {
        name: formData.businessName.trim(),
        description: formData.description.trim(),
        email: formData.email.trim() || user.email || '',
        phone: formData.phone.trim(),
        whatsapp: formData.whatsapp.trim(),
        website: normalizedWebsite || '',
        socialLinks: cleanSocials,
        logoUrl,
        coverUrl,
        galleryImages,
        country: formData.country.trim(),
        region: formData.region.trim(),
        city: formData.city.trim(),
        openingHours: formData.openingHours.trim(),
        deliveryFee: Number(formData.deliveryFee) || 0,
        minOrder: Number(formData.minimumOrder) || 0,
        deliveryRadius: Number(formData.deliveryRadius) || 10,
        hasDelivery: formData.hasDelivery,
        updatedAt: now,
      };

      if (isRestaurantRole) {
        const cuisines = formData.cuisine
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);
        const restRecord = {
          ...(currentRestaurant || {
            id: targetBizId,
            slug: formData.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || targetBizId,
            ownerName: user.displayName || formData.businessName.trim(),
            rating: 5.0,
            reviewCount: 0,
            deliveryTimeMin: 20,
            deliveryTimeMax: 45,
            isOpen: false,
            isPublished: false,
            countryCode: useAppStore.getState().currentLocation?.countryCode || 'ZA',
            createdAt: now,
          }),
          ...sharedPatch,
          id: targetBizId,
          ownerId: firebaseUser.uid,
          cuisine: cuisines.length > 0 ? cuisines : currentRestaurant?.cuisine || ['General'],
          location: {
            ...(currentRestaurant?.location || { lat: 0, lng: 0, city: '', country: '' }),
            country: formData.country.trim(),
            region: formData.region.trim(),
            city: formData.city.trim(),
            address: formData.address.trim(),
          },
          hasTakeaway: formData.hasTakeaway,
          hasEatIn: formData.hasEatIn,
          status: existingStatus,
        };
        await setDoc(
          doc(db, 'restaurants', targetBizId),
          stripUndefinedFields(restRecord),
          { merge: true }
        );
        if (currentRestaurant) {
          updateRestaurant(targetBizId, restRecord as any, { skipRemoteWrite: true });
        } else {
          addRestaurant(restRecord as any, { skipRemoteWrite: true });
        }
      } else {
        const shopRecord = {
          ...(currentShop || {
            id: targetBizId,
            ownerName: user.displayName || formData.businessName.trim(),
            rating: 5.0,
            reviewCount: 0,
            isOpen: false,
            isPublished: false,
            countryCode: useAppStore.getState().currentLocation?.countryCode || 'ZA',
            createdAt: now,
          }),
          ...sharedPatch,
          id: targetBizId,
          ownerId: firebaseUser.uid,
          category: formData.cuisine.trim() || currentShop?.category || 'General',
          address: formData.address.trim(),
          hasPickup: formData.hasTakeaway,
          status: existingStatus,
        };
        await setDoc(
          doc(db, 'shops', targetBizId),
          stripUndefinedFields(shopRecord),
          { merge: true }
        );
        if (currentShop) {
          updateShop(targetBizId, shopRecord as any, { skipRemoteWrite: true });
        } else {
          addShop(shopRecord as any, { skipRemoteWrite: true });
        }
      }

      // Mirror non-sensitive branding & website fields into private business profile for quick session hydration
      await setDoc(
        doc(db, 'users', firebaseUser.uid, 'private', 'business'),
        stripUndefinedFields({
          id: targetBizId,
          businessId: targetBizId,
          businessType: isRestaurantRole ? 'RESTAURANT' : 'SELLER',
          businessName: formData.businessName.trim(),
          category: formData.cuisine.trim() || (isRestaurantRole ? 'Restaurant' : 'Retail'),
          description: formData.description.trim(),
          logoUrl,
          coverUrl,
          galleryImages,
          website: normalizedWebsite || '',
          socialLinks: cleanSocials,
          phone: formData.phone.trim(),
          whatsapp: formData.whatsapp.trim(),
          email: formData.email.trim(),
          openingHours: formData.openingHours.trim(),
          location: formData.city.trim(),
          region: formData.region.trim(),
          address: formData.address.trim(),
          country: formData.country.trim(),
          updatedAt: now,
        }),
        { merge: true }
      );

      setUser({
        ...updatedUser,
        role: targetRole,
        activeRole: targetRole,
        roles: updatedRoles,
        businessId: targetBizId,
        ...roleIdPatch,
      });
      setSetupFeedback({ type: 'success', message: 'Business profile & branding saved successfully!' });

      if (navigateAfterSave) {
        setActiveTab(isRestaurantRole ? 'restaurant_dashboard' : 'seller_dashboard');
      }
      return true;
    } catch (err: any) {
      console.error('Error saving business profile to Firestore:', err);
      setSetupFeedback({ type: 'error', message: formatFirebaseAuthError(err) });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBusinessProfile(false);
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
              Business Setup & Storefront Branding
            </h1>
            <p className="text-slate-400 font-medium text-xs sm:text-sm mt-0.5">
              Upload your real logo, cover banner, and business photos, configure contact channels, and manage inventory links.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('business_dashboard')}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-colors shadow-xs cursor-pointer"
            >
              Open Dashboard →
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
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
            <span>Store Profile & Branding</span>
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

        {/* --- TAB 1: STORE PROFILE & BRANDING --- */}
        {activeSetupTab === 'profile' && (
          <div className="space-y-6 animate-in fade-in">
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

                {/* Real Cloudflare R2 Branding Assets Section */}
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-2">
                    <h3 className="text-base font-black text-slate-900">Branding Assets</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Upload your real store logo, cover banner, and business photographs directly to Cloudflare R2 storage.
                    </p>
                  </div>
                  <BusinessBrandingUploader
                    entityId={activeBusinessId}
                    entityTypePrefix={isRestaurantRole ? 'restaurant' : 'shop'}
                    logoBucket={isRestaurantRole ? 'restaurant-images' : 'business-banners'}
                    coverBucket="business-banners"
                    galleryBucket={isRestaurantRole ? 'restaurant-images' : 'business-banners'}
                    logoUrl={logoUrl}
                    coverUrl={coverUrl}
                    galleryImages={galleryImages}
                    onLogoChange={(url, meta) => {
                      setLogoUrl(url);
                      if (meta?.uploaded) persistBrandingPatch({ logoUrl: url });
                    }}
                    onCoverChange={(url, meta) => {
                      setCoverUrl(url);
                      if (meta?.uploaded) persistBrandingPatch({ coverUrl: url });
                    }}
                    onGalleryChange={(urls, meta) => {
                      setGalleryImages(urls);
                      if (meta?.uploaded) persistBrandingPatch({ galleryImages: urls });
                    }}
                    showGallery={true}
                    allowUrlPaste={true}
                  />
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isRestaurantRole ? 'Cuisine / Category' : 'Store Category'}
                      </label>
                      <input
                        type="text"
                        name="cuisine"
                        placeholder={isRestaurantRole ? 'e.g. Traditional Ethiopian, Grill, Cafe' : 'e.g. Fashion, Electronics, Groceries'}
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
                        rows={3}
                        value={formData.description}
                        onChange={handleChange}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                        placeholder="Describe your dishes, products, specialties, and service standards..."
                      />
                    </div>
                  </div>
                </div>

                {/* Contact, Website & Social Media */}
                <div className="space-y-4">
                  <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-500" /> Contact, Website & Social Links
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">Business Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="hello@yourbusiness.com"
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Business Website URL <span className="text-[10px] font-bold text-slate-400">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="https://www.yourbusiness.com"
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-sm text-slate-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="text-xs font-bold text-slate-600 mb-2 flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5 text-emerald-500" /> Social Media Links (Optional)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        name="instagram"
                        value={formData.instagram}
                        onChange={handleChange}
                        placeholder="Instagram (@handle or URL)"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                      />
                      <input
                        type="text"
                        name="facebook"
                        value={formData.facebook}
                        onChange={handleChange}
                        placeholder="Facebook page or URL"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                      />
                      <input
                        type="text"
                        name="tiktok"
                        value={formData.tiktok}
                        onChange={handleChange}
                        placeholder="TikTok (@handle or URL)"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                      />
                      <input
                        type="text"
                        name="twitter"
                        value={formData.twitter}
                        onChange={handleChange}
                        placeholder="X / Twitter (@handle or URL)"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                      />
                      <input
                        type="text"
                        name="youtube"
                        value={formData.youtube}
                        onChange={handleChange}
                        placeholder="YouTube channel URL"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-4">
                  <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-500" /> Business Location
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">Region / Province</label>
                      <input
                        type="text"
                        name="region"
                        value={formData.region}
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
                    <div className="md:col-span-3">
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
                        min={0}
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
                        min={1}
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
                        <span className="font-bold text-xs text-slate-900">Takeaway / Pickup</span>
                      </label>
                      {isRestaurantRole && (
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
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-4 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Save Profile</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void saveBusinessProfile(true)}
                    className="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black text-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    Done &amp; Return to Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('business_dashboard')}
                    className="px-5 py-4 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-2xl font-black text-sm transition-all cursor-pointer"
                  >
                    Return to Dashboard
                  </button>
                </div>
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
