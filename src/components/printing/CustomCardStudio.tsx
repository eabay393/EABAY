import React, { useState } from 'react';
import { 
  Sparkles, Camera, Upload, CheckCircle2, ShoppingBag, 
  MessageSquare, Heart, Award, Home as HomeIcon, 
  Send, Landmark, Briefcase, Printer, Truck, ArrowRight, X, ChevronRight, Loader2
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';
import { CartItem } from '../../types';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';

export type CardCategoryType = 
  | 'wedding' 
  | 'congratulations' 
  | 'welcome' 
  | 'farewell' 
  | 'historical' 
  | 'business';

interface CardCategoryOption {
  id: CardCategoryType;
  title: string;
  amharicTitle: string;
  icon: string;
  badge: string;
  description: string;
  sampleHeadline: string;
  sampleMessage: string;
  accentColor: string;
  bgGradient: string;
}

export const CARD_CATEGORIES: CardCategoryOption[] = [
  {
    id: 'wedding',
    title: 'Wedding & Engagement',
    amharicTitle: 'የሠርግ እና የቁርባን ካርድ',
    icon: '💍',
    badge: 'Ceremony & Love',
    description: 'Gold-embossed wedding invitations, RSVP inserts, and celebratory keepsake cards.',
    sampleHeadline: 'The Wedding Celebration of Natnael & Selam',
    sampleMessage: 'Together with our families, we joyfully invite you to celebrate our union.',
    accentColor: 'from-amber-600 to-rose-600',
    bgGradient: 'from-rose-950 via-slate-900 to-slate-950'
  },
  {
    id: 'congratulations',
    title: 'Congratulations & Success',
    amharicTitle: 'የእንኳን ደስ አላችሁ ካርድ',
    icon: '🎓',
    badge: 'Milestones & Honors',
    description: 'Graduations, career promotions, new birth celebrations, and academic triumphs.',
    sampleHeadline: 'Congratulations on Your Graduation!',
    sampleMessage: 'Honoring your dedication, resilience, and outstanding achievements.',
    accentColor: 'from-emerald-600 to-teal-600',
    bgGradient: 'from-emerald-950 via-slate-900 to-slate-950'
  },
  {
    id: 'welcome',
    title: 'Welcome & Hospitality',
    amharicTitle: 'የእንኳን ደህና መጣችሁ ካርድ',
    icon: '🏡',
    badge: 'Warm Greetings',
    description: 'Housewarmings, hotel VIP guest welcomes, baby showers, and homecoming receptions.',
    sampleHeadline: 'Welcome to Our New Home!',
    sampleMessage: 'We warmly welcome you to share laughter, blessings, and memorable moments.',
    accentColor: 'from-blue-600 to-indigo-600',
    bgGradient: 'from-blue-950 via-slate-900 to-slate-950'
  },
  {
    id: 'farewell',
    title: 'Farewell & Bon Voyage',
    amharicTitle: 'የደህና ሁኑ እና የስንብት ካርድ',
    icon: '✈️',
    badge: 'Bon Voyage & Send-off',
    description: 'Retirement honors, farewell banquets, travels abroad, and fond memories.',
    sampleHeadline: 'Wishing You Joy on Your Next Journey!',
    sampleMessage: 'Thank you for your warmth and wisdom. You will be dearly missed!',
    accentColor: 'from-purple-600 to-violet-600',
    bgGradient: 'from-purple-950 via-slate-900 to-slate-950'
  },
  {
    id: 'historical',
    title: 'Historical & Memorial Days',
    amharicTitle: 'የታሪካዊ እና የክብረ በዓል ቀን ካርድ',
    icon: '🏛️',
    badge: 'Cultural Heritage',
    description: 'Adwa victory days, Timket, Meskel, national freedom days, and family memorial cards.',
    sampleHeadline: 'Commemorating Our Heritage & Freedom',
    sampleMessage: 'Honoring the legacy of our ancestors with pride, courage, and timeless unity.',
    accentColor: 'from-amber-600 to-yellow-600',
    bgGradient: 'from-amber-950 via-slate-900 to-slate-950'
  },
  {
    id: 'business',
    title: 'Executive Business Cards',
    amharicTitle: 'የባለሙያ እና የንግድ ካርድ',
    icon: '💼',
    badge: 'High Impact 350gsm',
    description: 'NFC smart contact cards, matte laminate merchant cards, and executive identity.',
    sampleHeadline: 'EABAY Certified Merchant & Executive',
    sampleMessage: 'Premium quality networking cards with custom QR code linking to your digital shop.',
    accentColor: 'from-slate-700 to-slate-900',
    bgGradient: 'from-slate-950 via-slate-900 to-[#031d16]'
  }
];

export const CustomCardStudio: React.FC<{
  onOrderCompleted?: () => void;
  className?: string;
}> = ({ onOrderCompleted, className = '' }) => {
  const { addToCart, setActiveTab, currentLocation, language } = useAppStore();
  const { t } = useTranslation(language);

  const isZar = currentLocation?.countryCode === 'ZA' || (currentLocation as any)?.currencyCode === 'ZAR';
  const currencySymbol = isZar ? 'R' : 'ETB ';
  const base100Price = isZar ? 450 : 1450;

  // Selected state
  const [selectedCat, setSelectedCat] = useState<CardCategoryType>('wedding');
  const [cardTitle, setCardTitle] = useState('The Wedding Celebration of Natnael & Selam');
  const [namesText, setNamesText] = useState('Natnael Bekele & Selamawit Tadesse');
  const [messageText, setMessageText] = useState('Together with our families, we joyfully invite you to celebrate our union.');
  const [dateVenueText, setDateVenueText] = useState('Saturday, December 12, 2026 • Skylight Grand Hall, Addis Ababa');
  const [contactText, setContactText] = useState('RSVP: +251 91 123 4567 / +27 82 555 0192');
  const [uploadedPhoto, setUploadedPhoto] = useState<string>('');
  const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState<string>('');
  
  // Customization options
  const [cardFinish, setCardFinish] = useState<'matte' | 'gold_foil' | 'linen' | 'kraft'>('gold_foil');
  const [quantityPack, setQuantityPack] = useState<100 | 250 | 500>(100);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoUploadProgress, setPhotoUploadProgress] = useState(0);
  const [photoUploadError, setPhotoUploadError] = useState<string | null>(null);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);

  const activeCategoryConfig = CARD_CATEGORIES.find(c => c.id === selectedCat) || CARD_CATEGORIES[0];

  // Price calculation
  const calculatedPrice = Math.round(
    (base100Price * (quantityPack / 100)) + 
    (cardFinish === 'gold_foil' ? (quantityPack === 100 ? (isZar ? 120 : 350) : (isZar ? 250 : 750)) : 0)
  );

  const handleSelectCategory = (cat: CardCategoryType) => {
    setSelectedCat(cat);
    const cfg = CARD_CATEGORIES.find(c => c.id === cat);
    if (cfg) {
      setCardTitle(cfg.sampleHeadline);
      setMessageText(cfg.sampleMessage);
      if (cat === 'wedding') {
        setNamesText('Natnael Bekele & Selamawit Tadesse');
        setDateVenueText('Saturday, December 12, 2026 • Skylight Grand Hall, Addis Ababa');
      } else if (cat === 'congratulations') {
        setNamesText('Dr. Yonas Mulugeta — Faculty of Medicine');
        setDateVenueText('Graduation Gala • Addis Ababa University');
      } else if (cat === 'welcome') {
        setNamesText('The Haile Family Residence');
        setDateVenueText('Housewarming Dinner & Coffee Ceremony • Bole Atlas');
      } else if (cat === 'farewell') {
        setNamesText('Honoring Solomon Desta');
        setDateVenueText('Farewell Reception • Sheraton Ballroom');
      } else if (cat === 'historical') {
        setNamesText('Adwa Victory 130th Commemoration');
        setDateVenueText('National Cultural Heritage Hall');
      } else if (cat === 'business') {
        setNamesText('Thabo Mokoena — Creative Director');
        setDateVenueText('Horizon Print Studio • Johannesburg & Addis Ababa');
      }
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoUploading(true);
    setPhotoUploadProgress(0);
    setPhotoUploadError(null);
    const res = await cloudStorageService.replaceFile(
      uploadedPhoto || undefined,
      file,
      file.name,
      'printing-files',
      {
        entityId: selectedCat,
        entityType: 'custom_print_artwork',
        onProgress: setPhotoUploadProgress,
      }
    );
    setPhotoUploading(false);
    if (!res.success || !res.url) {
      setPhotoUploadError(res.error || 'Failed to upload card artwork. Please sign in and retry.');
      return;
    }
    setUploadedPhoto(res.url);
    setUploadedPhotoPreview(res.signedUrl || res.url);
    setIsPhotoModalOpen(false);
  };

  const handleAddToCart = () => {
    const item: CartItem = {
      id: `custom-cards-${Date.now()}`,
      itemType: 'PRODUCT',
      quantity: 1,
      itemTotal: calculatedPrice,
      restaurantId: 'p-cards-studio',
      menuItem: {
        id: `card-${selectedCat}-${Date.now()}`,
        restaurantId: 'p-cards-studio',
        category: 'Custom Print Studio',
        categoryId: 'custom_cards',
        name: `Pack of ${quantityPack} Custom ${activeCategoryConfig.title} Cards`,
        description: `${cardFinish.toUpperCase()} Finish • Title: "${cardTitle}" • Personalized names, message & date included.`,
        price: calculatedPrice,
        imageUrl: uploadedPhoto || 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop',
        isAvailable: true,
        isFeatured: true
      },
      options: [
        { groupName: 'Finish', optionName: cardFinish.replace('_', ' ').toUpperCase(), price: 0 },
        { groupName: 'Pack Size', optionName: `${quantityPack} Cards`, price: 0 }
      ]
    };

    addToCart(item);
    setOrderNotice(`Success! Pack of ${quantityPack} ${activeCategoryConfig.title} cards added to your cart.`);
    setTimeout(() => {
      setOrderNotice(null);
      setActiveTab('checkout');
    }, 1500);
  };

  const handleWhatsAppOrder = () => {
    const text = `*EABAY Custom Card Print Order (${quantityPack} Cards)*\n` +
      `Category: ${activeCategoryConfig.title} (${activeCategoryConfig.amharicTitle})\n` +
      `Quantity: ${quantityPack} Cards\n` +
      `Finish: ${cardFinish.toUpperCase()}\n` +
      `Title: ${cardTitle}\n` +
      `Names: ${namesText}\n` +
      `Event / Venue: ${dateVenueText}\n` +
      `RSVP/Contact: ${contactText}\n` +
      `Estimated Total: ${currencySymbol}${calculatedPrice}\n\n` +
      `Please let me know how to send my high-resolution photos for the print designer.`;

    const url = `https://wa.me/27732154120?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className={`bg-white rounded-[32px] p-6 sm:p-8 lg:p-10 border border-slate-200/90 shadow-sm text-left ${className}`}>
      
      {/* Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-6 border-b border-slate-100 gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5 text-emerald-600" />
              EABAY Print & Card Studio
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-800">
              100 Cards Pack Delivered
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display tracking-tight">
            Design & Print Custom Cards for Every Occasion
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl font-medium">
            Weddings, congratulations, welcoming guests, farewell send-offs, historical national days, and professional business cards. Choose your design, upload your picture, and get 100 printed cards delivered to your doorstep.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-right">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">Bundle Total</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900 font-display">
              {currencySymbol}{calculatedPrice}
            </span>
          </div>
        </div>
      </div>

      {/* Occasion / Category Selector */}
      <div className="pt-6 space-y-3">
        <label className="text-xs font-black uppercase text-slate-700 tracking-wider block">
          1. Select Your Card Occasion
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {CARD_CATEGORIES.map((cat) => {
            const isSelected = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between h-full ${
                  isSelected 
                    ? 'border-emerald-600 bg-emerald-50/70 shadow-sm ring-2 ring-emerald-500/20' 
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-2xl mb-1.5">{cat.icon}</div>
                  <p className="text-xs font-black text-slate-900 leading-tight">{cat.title}</p>
                  <p className="text-[10px] font-bold text-slate-400 truncate mt-0.5">{cat.amharicTitle}</p>
                </div>
                <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase text-slate-500">{cat.badge}</span>
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Workspace: 2-Column (Controls on Left, Live Card Preview on Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-start">
        
        {/* LEFT COLUMN: Customization Controls */}
        <div className="lg:col-span-6 space-y-4">
          
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <p className="text-xs font-black uppercase text-slate-800 tracking-wider">
              2. Personalize Card Details & Text
            </p>

            <div>
              <label className="text-[11px] font-black text-slate-700 block mb-1">
                Event Headline / Card Title
              </label>
              <input
                type="text"
                value={cardTitle}
                onChange={(e) => setCardTitle(e.target.value)}
                placeholder="e.g. Wedding Celebration, Welcome Home, etc."
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-black text-slate-700 block mb-1">
                  Honoree / Couple / Merchant Names
                </label>
                <input
                  type="text"
                  value={namesText}
                  onChange={(e) => setNamesText(e.target.value)}
                  placeholder="Names or Company Name"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-black text-slate-700 block mb-1">
                  Event Date & Venue
                </label>
                <input
                  type="text"
                  value={dateVenueText}
                  onChange={(e) => setDateVenueText(e.target.value)}
                  placeholder="e.g. Saturday, Dec 12 • Addis Ababa"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-black text-slate-700 block mb-1">
                Custom Message / Invitation Greeting
              </label>
              <textarea
                rows={2}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Write your greeting or invitation message..."
                className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs font-medium text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-black text-slate-700 block mb-1">
                RSVP / Contact Phone / WhatsApp
              </label>
              <input
                type="text"
                value={contactText}
                onChange={(e) => setContactText(e.target.value)}
                placeholder="Phone number or WhatsApp for RSVPs"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Photo Upload Trigger */}
            <div className="pt-1">
              <label className="text-[11px] font-black text-slate-700 block mb-1">
                Include Photo / Logo / Artwork on Card
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPhotoModalOpen(true)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-emerald-600" />
                  <span>{uploadedPhoto ? 'Change Card Photo' : 'Upload Photo or Logo'}</span>
                </button>
                {uploadedPhoto && (
                  <button
                    type="button"
                    onClick={async () => {
                      const prev = uploadedPhoto;
                      setUploadedPhoto('');
                      setUploadedPhotoPreview('');
                      if (prev.startsWith('/api/storage/files/')) {
                        await cloudStorageService.deleteFile(prev);
                      }
                    }}
                    className="text-xs text-rose-500 hover:underline font-bold"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* Card Finish & Quantity Pack Selector */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <p className="text-xs font-black uppercase text-slate-800 tracking-wider">
              3. Card Finish & Pack Size
            </p>

            {/* Finish */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'gold_foil', name: 'Gold Foil Luxe', icon: '✨' },
                { id: 'matte', name: 'Silk Matte 350g', icon: '📜' },
                { id: 'linen', name: 'Textured Linen', icon: '🧵' },
                { id: 'kraft', name: 'Eco Kraft', icon: '🌿' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCardFinish(f.id as any)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    cardFinish === f.id
                      ? 'border-emerald-600 bg-white shadow-xs font-black text-emerald-800'
                      : 'border-slate-200 bg-white/60 text-slate-600 font-bold hover:bg-white'
                  }`}
                >
                  <span className="text-base block">{f.icon}</span>
                  <span className="text-[10px] mt-0.5 block">{f.name}</span>
                </button>
              ))}
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs font-bold text-slate-700">Quantity Bundle:</span>
              <div className="flex items-center gap-2">
                {[100, 250, 500].map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setQuantityPack(qty as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      quantityPack === qty
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {qty} Cards
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Action Buttons: Order via App or Direct WhatsApp Design Support */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-wider transition-all shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 active:scale-98 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Order Pack of {quantityPack} Cards — {currencySymbol}{calculatedPrice}</span>
            </button>

            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="w-full py-3.5 rounded-2xl bg-green-500 hover:bg-green-600 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send Picture & Design on WhatsApp with Print Specialist</span>
            </button>
          </div>

          {orderNotice && (
            <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold rounded-xl animate-in fade-in flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{orderNotice}</span>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: Interactive Live Physical Card Preview */}
        <div className="lg:col-span-6 sticky top-24">
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Live Card Print Preview ({quantityPack} Cards Pack)
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                {cardFinish.replace('_', ' ')}
              </span>
            </div>

            {/* The Physical Card Replica */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-[#031d16] text-white p-6 sm:p-8 min-h-[360px] flex flex-col justify-between">
              
              {/* Gold foil border glow effect if selected */}
              {cardFinish === 'gold_foil' && (
                <div className="absolute inset-0 border-2 border-amber-400/40 rounded-3xl pointer-events-none" />
              )}

              {/* Card Top: Branding & Emblem */}
              <div className="relative z-10 flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{activeCategoryConfig.icon}</span>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block">
                      {activeCategoryConfig.title}
                    </span>
                    <span className="text-[9px] text-slate-400">{activeCategoryConfig.amharicTitle}</span>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-black text-amber-300 border border-white/15">
                  EABAY
                </div>
              </div>

              {/* Card Center: Headline, Names & Picture */}
              <div className="relative z-10 py-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                {uploadedPhoto ? (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-lg shrink-0 bg-slate-800">
                    <img src={uploadedPhotoPreview || uploadedPhoto} alt="Card Custom" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-white/5 border border-dashed border-white/20 flex flex-col items-center justify-center text-slate-400 p-2 shrink-0">
                    <Camera className="w-5 h-5 text-slate-500 mb-1" />
                    <span className="text-[9px] text-center">Your Photo Here</span>
                  </div>
                )}

                <div className="space-y-1.5 flex-1">
                  <h3 className="text-lg sm:text-xl font-black text-white font-display tracking-tight leading-snug text-balance">
                    {cardTitle}
                  </h3>
                  <p className="text-sm font-bold text-amber-300">
                    {namesText}
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed pt-1 max-w-sm">
                    "{messageText}"
                  </p>
                </div>
              </div>

              {/* Card Bottom: Date, Venue, Contact & Micro Details */}
              <div className="relative z-10 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400">
                <div className="space-y-0.5">
                  <span className="font-bold text-slate-200 block truncate">{dateVenueText}</span>
                  <span className="text-[10px] text-emerald-400">{contactText}</span>
                </div>

                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 self-end sm:self-auto">
                  <Truck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Doorstep Courier Delivery</span>
                </div>
              </div>

              {/* Background ambient lighting */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            </div>

            {/* Quality assurance notice */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
              <span className="font-medium">✨ High precision 300 DPI offset print • 100 Cards bundle</span>
              <span className="font-bold text-emerald-600">Free Doorstep Delivery</span>
            </div>
          </div>
        </div>

      </div>

      {/* Photo Upload Modal */}
      {isPhotoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-base font-black text-slate-900">Add Picture to Card</h4>
              <button 
                onClick={() => setIsPhotoModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="p-4 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 hover:border-emerald-500 text-center block cursor-pointer transition-colors">
                {photoUploading ? (
                  <Loader2 className="w-6 h-6 text-emerald-600 mx-auto mb-1 animate-spin" />
                ) : (
                  <Upload className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                )}
                <span className="text-xs font-bold text-slate-700 block">
                  {photoUploading ? 'Uploading image...' : 'Upload Image from Device'}
                </span>
                <span className="text-[10px] text-slate-400">JPG, PNG, WebP supported</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={photoUploading}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              <StorageUploadStatus
                uploading={photoUploading}
                progress={photoUploadProgress}
                label="Uploading print artwork to private storage..."
                error={photoUploadError}
              />

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Or paste image URL..."
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (photoUrlInput.trim()) {
                      setUploadedPhoto(photoUrlInput.trim());
                      setUploadedPhotoPreview(photoUrlInput.trim());
                      setIsPhotoModalOpen(false);
                    }
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                >
                  Use URL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
