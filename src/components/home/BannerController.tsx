import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Sparkles, Globe2, MapPin, ArrowRight, ShieldCheck, 
  UtensilsCrossed, Coffee, ShoppingBag, Flame, ChevronRight,
  Compass, Heart, CheckCircle2, Award, Navigation, RefreshCw,
  Layers, Check
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { EabayLogo } from '../common/EabayLogo';
import { useTranslation } from '../../lib/i18n';
import { CartItem } from '../../types';
import { calculateDistanceKm } from '../../lib/location/geocodingService';

export interface AfricanBundle {
  id: string;
  title: string;
  amharicTitle?: string;
  category: 'FOOD' | 'COFFEE' | 'PANTRY' | 'FEAST';
  description: string;
  price: number;
  currencySymbol: string;
  image: string;
  badge: string;
  restaurantId?: string;
  restaurantName: string;
  tags: string[];
}

export type DetectedCountryMode = 'ET' | 'ZA';

let hasAutoDetectedCountry = false;

export interface BannerControllerProps {
  hideBundles?: boolean;
  bundlesOnly?: boolean;
  disableAutoDetect?: boolean;
}

export const BannerController: React.FC<BannerControllerProps> = ({
  hideBundles = false,
  bundlesOnly = false,
  disableAutoDetect = false
}) => {
  const { 
    currentLocation, 
    setLocation,
    language, 
    setLanguage,
    setActiveTab, 
    addToCart,
    setLocationModalOpen
  } = useAppStore();
  const { t } = useTranslation(language);

  // Detection states
  const [detectionSource, setDetectionSource] = useState<'GPS' | 'IP' | 'STORE' | 'MANUAL'>('STORE');
  const [isDetecting, setIsDetecting] = useState<boolean>(false);
  const [activeCountry, setActiveCountry] = useState<DetectedCountryMode>(() => {
    const code = (currentLocation?.countryCode || 'ZA').toUpperCase();
    return code === 'ET' ? 'ET' : 'ZA';
  });

  // Keep active country synchronized when currentLocation changes
  useEffect(() => {
    if (currentLocation?.countryCode) {
      const code = currentLocation.countryCode.toUpperCase();
      if (code === 'ET' || code === 'ZA') {
        setActiveCountry(code);
      }
    }
  }, [currentLocation?.countryCode]);

  // Coordinate-based country resolution
  const resolveCountryFromCoordinates = useCallback((lat: number, lng: number): DetectedCountryMode => {
    // Addis Ababa reference coordinates: ~9.03, 38.74
    // Johannesburg reference coordinates: ~-26.20, 28.04
    const distToAddis = calculateDistanceKm(lat, lng, 9.032, 38.748);
    const distToJhb = calculateDistanceKm(lat, lng, -26.204, 28.047);

    // Ethiopia geographic bounding box: 3.4°N to 15.0°N, 32.9°E to 48.0°E
    const isInsideEthiopiaBounds = lat >= 3.4 && lat <= 15.0 && lng >= 32.9 && lng <= 48.0;

    // South Africa geographic bounding box: -35.5°S to -22.0°S, 16.0°E to 33.5°E
    const isInsideSouthAfricaBounds = lat >= -35.5 && lat <= -22.0 && lng >= 16.0 && lng <= 33.5;

    if (isInsideEthiopiaBounds || distToAddis < distToJhb) {
      return 'ET';
    } else if (isInsideSouthAfricaBounds || distToJhb <= distToAddis) {
      return 'ZA';
    }
    return 'ZA';
  }, []);

  // Detect location via IP automatically on mount; use browser GPS only when user clicks detect
  const detectLocation = useCallback(async (useGps: boolean = false) => {
    setIsDetecting(true);

    // 1. Try Browser Coordinates only on explicit user action (avoids slow prompt/timeout on homepage load)
    if (useGps && typeof window !== 'undefined' && navigator.geolocation) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 15000
          });
        });

        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const country = resolveCountryFromCoordinates(lat, lng);
        
        setActiveCountry(country);
        setDetectionSource('GPS');

        // Automatically align app store location and language
        if (country === 'ET') {
          setLocation({
            country: 'Ethiopia',
            countryCode: 'ET',
            city: 'Addis Ababa',
            region: 'Addis Ababa',
            district: 'Bole Sub-city',
            latitude: lat,
            longitude: lng,
            coordinates: { lat, lng }
          });
          setLanguage('am');
        } else {
          setLocation({
            country: 'South Africa',
            countryCode: 'ZA',
            city: 'Johannesburg',
            region: 'Gauteng',
            district: 'Sandton Central',
            latitude: lat,
            longitude: lng,
            coordinates: { lat, lng }
          });
          setLanguage('en');
        }

        setIsDetecting(false);
        return;
      } catch (geoErr) {
        // GPS prompt declined or timeout, proceed to IP detection
      }
    }

    // 2. Fallback to Server IP & Header Geo-detection
    try {
      const res = await fetch('/api/location/detect-ip');
      if (res.ok) {
        const data = await res.json();
        const countryCode = data.countryCode === 'ET' ? 'ET' : 'ZA';
        setActiveCountry(countryCode);
        setDetectionSource('IP');

        if (countryCode === 'ET') {
          setLocation({
            country: 'Ethiopia',
            countryCode: 'ET',
            city: data.city || 'Addis Ababa',
            region: 'Addis Ababa'
          });
          setLanguage('am');
        } else {
          setLocation({
            country: 'South Africa',
            countryCode: 'ZA',
            city: data.city || 'Johannesburg',
            region: 'Gauteng'
          });
          setLanguage('en');
        }

        setIsDetecting(false);
        return;
      }
    } catch (ipErr) {
      // Proceed with current store state
    }

    setIsDetecting(false);
  }, [resolveCountryFromCoordinates, setLocation, setLanguage]);

  // Initial auto-detection check on mount (runs at most once, IP-only, non-blocking)
  useEffect(() => {
    if (currentLocation?.latitude && currentLocation?.longitude) {
      const country = resolveCountryFromCoordinates(currentLocation.latitude, currentLocation.longitude);
      setActiveCountry(country);
      setDetectionSource('GPS');
      return;
    }
    if (disableAutoDetect || hasAutoDetectedCountry) return;
    hasAutoDetectedCountry = true;
    void detectLocation(false);
  }, [currentLocation?.latitude, currentLocation?.longitude, resolveCountryFromCoordinates, detectLocation, disableAutoDetect]);

  // Manual country toggle handler (Allows instant testing between Ethiopia and South Africa)
  const handleCountryToggle = (mode: DetectedCountryMode) => {
    setActiveCountry(mode);
    setDetectionSource('MANUAL');
    if (mode === 'ET') {
      setLocation({
        country: 'Ethiopia',
        countryCode: 'ET',
        city: 'Addis Ababa',
        region: 'Addis Ababa',
        district: 'Bole Sub-city',
        address: 'Bole Medhanealem, Addis Ababa'
      });
      setLanguage('am');
    } else {
      setLocation({
        country: 'South Africa',
        countryCode: 'ZA',
        city: 'Johannesburg',
        region: 'Gauteng',
        district: 'Sandton Central',
        address: 'Sandton Central, Johannesburg'
      });
      setLanguage('en');
    }
  };

  // Country-specific cultural assets and banners
  const bannerData = useMemo(() => {
    const isAmharic = language === 'am';
    if (activeCountry === 'ET' || isAmharic) {
      return {
        countryCode: 'ET',
        countryName: isAmharic ? 'ኢትዮጵያ' : 'Ethiopia',
        flag: '🇪🇹',
        secondaryFlag: '🌍',
        unionBadge: isAmharic ? 'የአፍሪካ ህብረት ዋና መሥሪያ ቤት • አዲስ አበባ' : 'African Union Headquarters • Addis Ababa',
        currencySymbol: 'Br',
        currencyCode: 'ETB',
        amharicGreeting: 'እንኳን ወደ ኢአባይ በደህና መጡ!',
        headline: isAmharic ? 'የአዲስ አበባ ምርጥ ምግብ፣ ቡና እና የባህል ገበያ' : 'Addis Ababa Premier Food, Buna & Cultural Marketplace',
        subtext: isAmharic ? 'የኢትዮጵያ ባህላዊ ምግቦች፣ የይርጋጨፌ ቡና ስነ-ስርዓት፣ የጾም በያይነቱ ማዕድ እና በቦሌ፣ በካዛንቺስ እና በፒያሳ ፈጣን ማድረስ።' : 'Authentic Habesha culinary feasts, fresh Yirgacheffe coffee ceremonies, traditional fasting platters, and express 25-minute delivery across Bole, Kazanchis, and Piazza.',
        localHighlight: isAmharic ? 'ቦሌ፣ ካዛንቺስ፣ ፒያሳ እና ኦልድ ኤርፖርት ፈጣን ማድረስ' : 'Bole, Kazanchis, Piazza & Old Airport Express Delivery',
        paymentHighlight: isAmharic ? 'ቴሌብር እና ሲቢኢ ብር ፈጣን ክፍያ' : 'telebirr & CBE Birr Instant Checkout',
        themeGradient: 'from-[#052e16] via-[#064e3b] to-[#022c22]',
        cultureHighlights: isAmharic ? [
          '☕ የይርጋጨፌ ባህላዊ ቡና እና ጀበና',
          '🥘 የዶሮ ወጥ፣ ሲጋ ቲብስ እና ተፈ እንጀራ',
          '🌱 100% የጾም በያይነቱ ማዕድ',
          '🍯 የተሰመመ ቅቤ፣ የይርጋለም ጠጅ እና ፉል'
        ] : [
          '☕ Hand-Roasted Yirgacheffe Buna & Clay Jabena',
          '🥘 Doro Wat, Siga Tibs & Teff Injera',
          '🌱 100% Tsom Beyaynetu Vegan Platters',
          '🍯 Spiced Kibe, Tej Honey Wine & Fresh Ful'
        ],
        bundles: [
          {
            id: 'et-bundle-1',
            title: 'Addis Habesha Royal Feast',
            amharicTitle: 'የአዲስ አበባ ልዩ የበዓል ድግስ',
            category: 'FEAST',
            description: isAmharic ? 'የዶሮ ወጥ ከእንቁላል፣ ቅመም አጠኑ ቲብስ፣ ሽሮ፣ አﻴﺐ እና ለስላሳ የተፈ እንጀራ።' : 'Doro Wat with boiled farm eggs, spicy Siga Tibs, Shiro, Ayib cottage cheese, and warm layered Teff Injera.',
            price: 420,
            currencySymbol: 'Br',
            image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?q=80&w=900&auto=format&fit=crop',
            badge: isAmharic ? '⭐ በጣም ተወዳጅ' : '⭐ Most Popular',
            restaurantId: 'r1',
            restaurantName: 'Bole Traditional Habesha Kitchen',
            tags: ['Authentic', 'Doro Wat', 'Teff Injera']
          },
          {
            id: 'et-bundle-2',
            title: 'Yirgacheffe Buna Ceremony Hamper',
            amharicTitle: 'የይርጋጨፌ ባህላዊ የቡና ስነ-ስርዓት',
            category: 'COFFEE',
            description: isAmharic ? 'አዲስ የተጠበሰ የይርጋጨፌ ቡና ፍሬዎች፣ የሸክላ ጀበና፣ እጣን እና በቆሎ።' : 'Freshly roasted Grade-1 Yirgacheffe Arabica beans, traditional clay Jabena, frankincense incense & salted popcorn.',
            price: 310,
            currencySymbol: 'Br',
            image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=900&auto=format&fit=crop',
            badge: isAmharic ? '☕ የባህል ቅርስ' : '☕ Cultural Heritage',
            restaurantId: 'r1',
            restaurantName: 'Addis Artisan Coffee Roasters',
            tags: ['Specialty Coffee', 'Jabena', 'Organic']
          },
          {
            id: 'et-bundle-3',
            title: 'Tsom Beyaynetu Vegan Platter',
            amharicTitle: 'የጾም በያይነቱ ልዩ ማዕድ',
            category: 'FOOD',
            description: isAmharic ? '8 ዓይነት የጾም ምግቦች፡ ምስር ወጥ፣ kik አሊቻ፣ ጎመን፣ fasolia እና ሙሉ እንጀራ።' : '8-dish traditional vegan assortment: Misir Wat, Kik Alicha, Gomen, Fosolia, Timatim Salata & whole Teff Injera.',
            price: 280,
            currencySymbol: 'Br',
            image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=900&auto=format&fit=crop',
            badge: isAmharic ? '🌱 100% የጾም ምግብ' : '🌱 100% Vegan Fasting',
            restaurantId: 'r1',
            restaurantName: 'Kazanchis Cultural Veggie Table',
            tags: ['Fasting', 'Healthy', 'Injera']
          },
          {
            id: 'et-bundle-4',
            title: 'Addis Morning Chechebsa & Ful',
            amharicTitle: 'የጠዋት ቁርስ ጨጨብሳ እና ፉል',
            category: 'FOOD',
            description: isAmharic ? 'በቅቤ እና ማር የተለወሰ ጨጨብሳ ከፉል ጋር።' : 'Warm shredded flatbread tossed in spiced clarified kibe & honey, served with slow-cooked fava bean Ful and spiced tea.',
            price: 210,
            currencySymbol: 'Br',
            image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=900&auto=format&fit=crop',
            badge: isAmharic ? '☀️ የጠዋት ቁርስ' : '☀️ Fresh Morning Combo',
            restaurantId: 'r1',
            restaurantName: 'Piazza Morning Bakery & Cafe',
            tags: ['Breakfast', 'Kibe', 'Honey']
          }
        ] as AfricanBundle[]
      };
    }

    // Default / South Africa
    return {
      countryCode: 'ZA',
      countryName: isAmharic ? 'ደቡብ አፍሪካ' : 'South Africa',
      flag: '🇿🇦',
      secondaryFlag: '🇪🇹',
      unionBadge: isAmharic ? 'የአፍሪካ ህብረት ወንድማማችነት • የደቡብ አፍሪካ እና ኢትዮጵያ መተላለፊያ' : 'African Union Fraternity • South Africa & Ethiopia Gateway',
      currencySymbol: 'R',
      currencyCode: 'ZAR',
      amharicGreeting: isAmharic ? 'እንኳን ወደ ኢአባይ ደቡብ አፍሪካ በደህና መጡ!' : 'Welcome to EABAY South Africa!',
      headline: isAmharic ? 'የሳንድተን ብራኢ፣ የምግብ ዓይነቶች እና የኢትዮጵያ እንጀራ' : 'Mzansi Braai, Sandton Gourmet & Authentic Ethiopian Addis Platters',
      subtext: isAmharic ? 'የደቡብ አፍሪካ እና የኢትዮጵያ ባህላዊ ምግቦች በሳንድተን፣ ሮዝባንክ እና ኬፕ ታውን ይድረሱ።' : 'Celebrate African unity with South African heritage braai, succulent biltong, fresh grocers, alongside authentic Addis Ababa Habesha dining delivered in Sandton, Rosebank & Cape Town.',
      localHighlight: isAmharic ? 'ሳንድተን ሴንትራል እና ኬፕ ታውን ፈጣን ማድረስ' : 'Sandton Central, Rosebank & Cape Town City Bowl Express',
      paymentHighlight: isAmharic ? 'ካርድ፣ ኦዞው ኢኤፍቲ እና በጥሬ ገንዘብ ክፍያ' : 'Card, Instant Ozow EFT, FNB Pay & Cash',
      themeGradient: 'from-[#0F172A] via-[#022c22] to-[#14532d]',
      cultureHighlights: [
        '🥩 Premium Boerewors, Karoo Biltong & Droëwors',
        '🔥 Shisanyama Braai Feast with Pap & Chakalaka',
        '🥘 Sandton Authentic Ethiopian Injera & Tibs',
        '🐟 Cape Malay Fragrant Yellowtail Curries'
      ],
      bundles: [
        {
          id: 'za-bundle-1',
          title: 'Mzansi Heritage Shisanyama & Braai Box',
          category: 'FEAST',
          description: 'Juicy spiced Boerewors, marinated sirloin steak, spicy chakalaka relish, buttery stywe pap, and garlic bread.',
          price: 320,
          currencySymbol: 'R',
          image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=900&auto=format&fit=crop',
          badge: '🔥 Mzansi Braai Master',
          restaurantId: 'r2',
          restaurantName: 'Sandton Shisanyama & Smokehouse',
          tags: ['Braai', 'Boerewors', 'Chakalaka']
        },
        {
          id: 'za-bundle-2',
          title: 'Sandton Ethiopian Addis Sister Platter',
          category: 'FOOD',
          description: 'Traditional Ethiopian celebration feast: sizzling beef tibs, slow-simmered misir wat, spicy awaze dip, and rolled teff injera.',
          price: 295,
          currencySymbol: 'R',
          image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?q=80&w=900&auto=format&fit=crop',
          badge: '🇪🇹 Ethiopian Unity Special',
          restaurantId: 'r1',
          restaurantName: 'Addis Ababa Cultural Kitchen JHB',
          tags: ['Ethiopian', 'Tibs', 'Injera']
        },
        {
          id: 'za-bundle-3',
          title: 'Cape Malay Fragrant Yellowtail Curry',
          category: 'FOOD',
          description: 'Cape Town coastal yellowtail fish curry with fragrant turmeric yellow rice, buttery rotis, and sweet fruit chutney.',
          price: 275,
          currencySymbol: 'R',
          image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=900&auto=format&fit=crop',
          badge: '🐟 Cape Atlantic Feast',
          restaurantId: 'r2',
          restaurantName: 'Kalk Bay Seafood & Malay Curries',
          tags: ['Cape Malay', 'Yellowtail', 'Curry']
        },
        {
          id: 'za-bundle-4',
          title: 'Artisanal Karoo Biltong & Farm Pantry',
          category: 'PANTRY',
          description: 'Dry-cured Karoo beef biltong slices, traditional droëwors, raw indigenous fynbos honey, and stoneground rusks.',
          price: 195,
          currencySymbol: 'R',
          image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=900&auto=format&fit=crop',
          badge: '🥩 Karoo Farm Fresh',
          restaurantId: 'r2',
          restaurantName: 'Rosebank Artisanal Deli & Pantry',
          tags: ['Biltong', 'Droëwors', 'Honey']
        }
      ] as AfricanBundle[]
    };
  }, [activeCountry]);

  const handleOrderBundle = (bundle: AfricanBundle) => {
    const item: CartItem = {
      id: `cart-${bundle.id}-${Date.now()}`,
      itemType: 'FOOD',
      quantity: 1,
      itemTotal: bundle.price,
      restaurantId: bundle.restaurantId || 'r1',
      menuItem: {
        id: bundle.id,
        restaurantId: bundle.restaurantId || 'r1',
        category: 'African Bundles',
        categoryId: 'cat-bundle',
        name: bundle.title,
        description: bundle.description,
        price: bundle.price,
        imageUrl: bundle.image,
        isAvailable: true,
        isFeatured: true
      },
      options: [
        { groupName: 'Special Selection', optionName: 'Bundle Edition', price: 0 }
      ]
    };

    addToCart(item);
    setActiveTab('checkout');
  };

  return (
    <div className="w-full">
      {/* =========================================================================
          HERO BANNER: CONTROLLED BY BANNERCONTROLLER
          Detects coordinates or IP to serve country-specific hero banners
          maintaining consistent branding
         ========================================================================= */}
      {!bundlesOnly && (
        <div className={`relative overflow-hidden bg-gradient-to-br ${bannerData.themeGradient} text-white border-b border-emerald-900/40 shadow-2xl transition-all duration-500`}>
        {/* Subtle Geometric African Motif Overlay */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        {/* Soft Ambient Light Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 -right-24 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 lg:py-14">
          
          {/* Top Telemetry & Country Switcher Bar */}
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4 pb-3 border-b border-white/10">
            {/* Detection status pill */}
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/10 text-slate-200 border border-white/15 flex items-center gap-1.5 backdrop-blur-md">
                <Navigation className={`w-3.5 h-3.5 ${isDetecting ? 'animate-spin text-amber-400' : 'text-emerald-400'}`} />
                <span>
                  {isDetecting ? 'Detecting Location...' : `${detectionSource} Auto-Detected: ${bannerData.countryName}`}
                </span>
                <span className="text-sm">{bannerData.flag}</span>
              </span>

              <button
                type="button"
                onClick={() => void detectLocation(true)}
                disabled={isDetecting}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors disabled:opacity-50 cursor-pointer"
                title="Re-detect location via GPS coordinates or IP"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isDetecting ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Quick Country Switcher: Ethiopia vs South Africa */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-900/60 rounded-2xl border border-slate-700/60 backdrop-blur-md">
              <span className="text-[11px] font-bold text-slate-400 px-2 hidden sm:inline">Country:</span>
              <button
                type="button"
                onClick={() => handleCountryToggle('ET')}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeCountry === 'ET' 
                    ? 'bg-emerald-500 text-slate-950 shadow-sm' 
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>🇪🇹 Ethiopia</span>
                {activeCountry === 'ET' && <Check className="w-3 h-3 text-slate-950" />}
              </button>

              <button
                type="button"
                onClick={() => handleCountryToggle('ZA')}
                className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeCountry === 'ZA' 
                    ? 'bg-emerald-500 text-slate-950 shadow-sm' 
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>🇿🇦 South Africa</span>
                {activeCountry === 'ZA' && <Check className="w-3 h-3 text-slate-950" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              


              {/* Badges: National Flags & African Union Heritage */}
              <div className="flex items-center gap-2 flex-wrap pt-1">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-white/10 text-white border border-white/20 flex items-center gap-2 backdrop-blur-md shadow-xs">
                  <span className="text-base">{bannerData.flag}</span>
                  <span>{bannerData.countryName}</span>
                  {bannerData.secondaryFlag && (
                    <span className="text-base">{bannerData.secondaryFlag}</span>
                  )}
                </span>

                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 backdrop-blur-md">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>{bannerData.unionBadge}</span>
                </span>

                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>{bannerData.paymentHighlight}</span>
                </span>
              </div>

              {/* Greeting & Headline */}
              <div>
                {bannerData.amharicGreeting && (
                  <div className="text-emerald-400 font-black text-sm sm:text-base tracking-wide mb-1.5 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>{bannerData.amharicGreeting}</span>
                  </div>
                )}
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white font-display tracking-tight leading-tight">
                  {bannerData.headline}
                </h1>
              </div>

              <p className="text-sm sm:text-base text-slate-200/90 font-medium leading-relaxed max-w-2xl">
                {bannerData.subtext}
              </p>

              {/* Cultural Asset Highlights */}
              <div className="pt-2 pb-1 border-t border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-amber-300 tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Regional Highlights & Cultural Assets
                  </span>
                  <span className="text-[10px] text-emerald-300 font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    Authentic Sourced
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {bannerData.cultureHighlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-slate-200 font-medium bg-white/5 hover:bg-white/10 transition-colors border border-white/10 px-3 py-2 rounded-xl backdrop-blur-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 flex-wrap pt-2">
                <button
                  onClick={() => setActiveTab('food')}
                  className="px-5 py-3 rounded-2xl bg-[#10B981] hover:bg-emerald-400 text-slate-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/25 flex items-center gap-2 active:scale-95 cursor-pointer"
                >
                  <UtensilsCrossed className="w-4 h-4" />
                  <span>{t('nav.food')}</span>
                </button>

                <button
                  onClick={() => setActiveTab('shop')}
                  className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-all border border-white/20 backdrop-blur-md flex items-center gap-2 active:scale-95 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t('nav.shop')}</span>
                </button>

                <button
                  onClick={() => setLocationModalOpen(true)}
                  className="px-4 py-3 rounded-2xl bg-slate-900/60 hover:bg-slate-900/80 text-slate-200 font-bold text-xs sm:text-sm transition-all border border-slate-700/60 backdrop-blur-md flex items-center gap-2 active:scale-95 cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <span className="truncate max-w-[180px]">
                    {currentLocation?.city || (activeCountry === 'ET' ? 'Addis Ababa' : 'Johannesburg')}, {activeCountry}
                  </span>
                </button>
              </div>

            </div>

            {/* Right Feature Card Column */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-slate-900/85 backdrop-blur-xl border border-emerald-500/30 p-6 sm:p-7 shadow-2xl space-y-4">
                
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{bannerData.flag}</span>
                    <span className="text-xs font-black uppercase text-amber-400 tracking-wider">
                      {activeCountry === 'ET' ? 'Addis Cultural Showcase' : 'Mzansi & Pan-African Showcase'}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-black border border-emerald-500/30">
                    Live Dispatch
                  </span>
                </div>

                {/* Hero Top Featured Bundle Highlight */}
                {bannerData.bundles[0] && (
                  <div 
                    onClick={() => handleOrderBundle(bannerData.bundles[0])}
                    className="group cursor-pointer p-3.5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 transition-all border border-slate-700/60 hover:border-emerald-500/40 flex items-center gap-3.5"
                  >
                    <img 
                      src={bannerData.bundles[0].image} 
                      alt="" 
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 shadow-md group-hover:scale-105 transition-transform"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md">
                          {bannerData.bundles[0].badge}
                        </span>
                      </div>
                      <h4 className="text-white font-black text-sm truncate group-hover:text-emerald-400 transition-colors">
                        {bannerData.bundles[0].title}
                      </h4>
                      <p className="text-slate-400 text-xs line-clamp-1 mt-0.5">
                        {bannerData.bundles[0].description}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-emerald-400 font-black text-sm">
                          {bannerData.currencySymbol} {bannerData.bundles[0].price}
                        </span>
                        <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Order Now <ArrowRight className="w-3 h-3 text-emerald-400" />
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Local Guarantees & Features */}
                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-slate-300 text-[11px] font-bold">100% Halal & Clean</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/40 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-slate-300 text-[11px] font-bold">Verified Riders</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{bannerData.localHighlight}</span>
                  </span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
      )}

      {/* =========================================================================
          INTERACTIVE AFRICAN REGIONAL BUNDLES SECTION
          Cultural meals, specialty coffees, and signature assets
         ========================================================================= */}
      {!hideBundles && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{bannerData.flag}</span>
              <span className="text-xs font-black uppercase text-emerald-600 tracking-wider">
                {activeCountry === 'ET' ? 'የኢትዮጵያ ምርጥ ባህላዊ ምግቦች' : 'South African & Pan-African Heritage'}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-display">
              {activeCountry === 'ET' 
                ? 'የተመረጡ የባህል ምግቦችና ቡና • Handcrafted Ethiopian Bundles' 
                : 'South African Braai & Addis Sister Collections'}
            </h3>
          </div>
          <button
            onClick={() => setActiveTab('food')}
            className="hidden sm:flex items-center gap-1.5 text-xs font-black text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
          >
            <span>Explore All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bundles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {bannerData.bundles.map((bundle) => (
            <div
              key={bundle.id}
              className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-500/50 p-4 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative rounded-xl overflow-hidden aspect-4/3 mb-3 bg-slate-100">
                  <img
                    src={bundle.image}
                    alt={bundle.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-slate-900/85 text-amber-300 backdrop-blur-md shadow-sm">
                      {bundle.badge}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 mb-3">
                  {bundle.amharicTitle && (
                    <span className="text-[11px] font-bold text-emerald-600 block truncate">
                      {bundle.amharicTitle}
                    </span>
                  )}
                  <h4 className="font-black text-slate-900 text-sm leading-snug group-hover:text-emerald-600 transition-colors line-clamp-1">
                    {bundle.title}
                  </h4>
                  <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">
                    {bundle.description}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Bundle Price</span>
                    <span className="text-base font-black text-slate-900">
                      {bundle.currencySymbol} {bundle.price.toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOrderBundle(bundle)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-[#10B981] text-white hover:text-slate-950 font-black text-xs transition-colors shadow-sm active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Order</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
};
