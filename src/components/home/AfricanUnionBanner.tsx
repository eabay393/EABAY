import React, { useMemo } from 'react';
import { 
  Sparkles, Globe2, MapPin, ArrowRight, ShieldCheck, 
  UtensilsCrossed, Coffee, ShoppingBag, Flame, ChevronRight,
  Compass, Heart, CheckCircle2, Award
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { EabayLogo } from '../common/EabayLogo';
import { useTranslation } from '../../lib/i18n';
import { CartItem } from '../../types';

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

export const AfricanUnionBanner: React.FC = () => {
  const { 
    currentLocation, 
    language, 
    setActiveTab, 
    setSelectedRestaurantId,
    addToCart,
    setLocationModalOpen
  } = useAppStore();
  const { t } = useTranslation(language);

  const countryCode = (currentLocation?.countryCode || 'ZA').toUpperCase();
  const cityName = currentLocation?.city || (countryCode === 'ET' ? 'Addis Ababa' : countryCode === 'KE' ? 'Nairobi' : countryCode === 'NG' ? 'Lagos' : 'Johannesburg');

  // Country-specific metadata and African Union theme configuration
  const bannerConfig = useMemo(() => {
    switch (countryCode) {
      case 'ET':
        return {
          countryName: 'Ethiopia',
          flag: '🇪🇹',
          secondaryFlag: '🌍',
          unionBadge: 'African Union Headquarters • Addis Ababa',
          currencySymbol: 'Br',
          currencyCode: 'ETB',
          amharicGreeting: 'እንኳን ወደ ኢአባይ በደህና መጡ!',
          headline: 'Addis Ababa Premier Food, Buna & Cultural Marketplace',
          subtext: 'Authentic Habesha culinary feasts, fresh Yirgacheffe coffee ceremonies, traditional fasting platters, and express 25-minute delivery across Bole, Kazanchis, and Piazza.',
          localHighlight: 'Bole, Kazanchis, Piazza & Old Airport Express Delivery',
          paymentHighlight: 'telebirr & CBE Birr Instant Checkout',
          themeGradient: 'from-[#052e16] via-[#064e3b] to-[#022c22]',
          accentColor: '#10B981',
          goldAccent: '#F59E0B',
          bundles: [
            {
              id: 'et-bundle-1',
              title: 'Addis Habesha Royal Feast',
              amharicTitle: 'የአዲስ አበባ ልዩ የበዓል ድግስ',
              category: 'FEAST',
              description: 'Doro Wat with boiled farm eggs, spicy Siga Tibs, Shiro, Ayib cottage cheese, and warm layered Teff Injera.',
              price: 420,
              currencySymbol: 'Br',
              image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?q=80&w=900&auto=format&fit=crop',
              badge: '⭐ Most Popular',
              restaurantId: 'r1',
              restaurantName: 'Bole Traditional Habesha Kitchen',
              tags: ['Authentic', 'Doro Wat', 'Teff Injera']
            },
            {
              id: 'et-bundle-2',
              title: 'Yirgacheffe Buna Ceremony Hamper',
              amharicTitle: 'የይርጋጨፌ ባህላዊ የቡና ስነ-ስርዓት',
              category: 'COFFEE',
              description: 'Freshly roasted Grade-1 Yirgacheffe Arabica beans, traditional clay Jabena, frankincense incense & salted popcorn.',
              price: 310,
              currencySymbol: 'Br',
              image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=900&auto=format&fit=crop',
              badge: '☕ Cultural Heritage',
              restaurantId: 'r1',
              restaurantName: 'Addis Artisan Coffee Roasters',
              tags: ['Specialty Coffee', 'Jabena', 'Organic']
            },
            {
              id: 'et-bundle-3',
              title: 'Tsom Beyaynetu Vegan Platter',
              amharicTitle: 'የጾም በያይነቱ ልዩ ማዕድ',
              category: 'FOOD',
              description: '8-dish traditional vegan assortment: Misir Wat, Kik Alicha, Gomen, Fosolia, Timatim Salata & whole Teff Injera.',
              price: 280,
              currencySymbol: 'Br',
              image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=900&auto=format&fit=crop',
              badge: '🌱 100% Vegan Fasting',
              restaurantId: 'r1',
              restaurantName: 'Kazanchis Cultural Veggie Table',
              tags: ['Fasting', 'Healthy', 'Injera']
            },
            {
              id: 'et-bundle-4',
              title: 'Addis Morning Chechebsa & Ful',
              amharicTitle: 'የጠዋት ቁርስ ጨጨብሳ እና ፉል',
              category: 'FOOD',
              description: 'Warm shredded flatbread tossed in spiced clarified kibe & honey, served with slow-cooked fava bean Ful and spiced tea.',
              price: 210,
              currencySymbol: 'Br',
              image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=900&auto=format&fit=crop',
              badge: '☀️ Fresh Morning Combo',
              restaurantId: 'r1',
              restaurantName: 'Piazza Morning Bakery & Cafe',
              tags: ['Breakfast', 'Kibe', 'Honey']
            }
          ] as AfricanBundle[]
        };

      case 'KE':
        return {
          countryName: 'Kenya',
          flag: '🇰🇪',
          secondaryFlag: '🌍',
          unionBadge: 'East African Economic Corridor • Nairobi',
          currencySymbol: 'KSh',
          currencyCode: 'KES',
          amharicGreeting: 'Karibu EABAY Kenya!',
          headline: 'Nairobi Gourmet Dining, Nyama Choma & Organic Farm Produce',
          subtext: 'Direct delivery of charcoal-grilled Nyama Choma, authentic Swahili Coastal biryani, Mount Kenya highland coffee, and grocery essentials across Westlands, Kilimani & Karen.',
          localHighlight: 'Westlands, Kilimani, Karen & Nairobi CBD 30-Min Fast Track',
          paymentHighlight: 'M-Pesa Daraja STK Push & Cash on Delivery',
          themeGradient: 'from-[#14532d] via-[#166534] to-[#0f172a]',
          accentColor: '#10B981',
          goldAccent: '#F59E0B',
          bundles: [
            {
              id: 'ke-bundle-1',
              title: 'Nairobi Prime Nyama Choma Feast',
              category: 'FEAST',
              description: 'Slow-charcoal-roasted goat cuts, fresh tangy kachumbari tomato salsa, steaming ugali, and seasoned sukuma wiki.',
              price: 1450,
              currencySymbol: 'KSh',
              image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=900&auto=format&fit=crop',
              badge: '🔥 Nairobi Grill Special',
              restaurantId: 'r2',
              restaurantName: 'Carnivore & Nyama Express',
              tags: ['Nyama Choma', 'Grilled', 'Ugali']
            },
            {
              id: 'ke-bundle-2',
              title: 'Swahili Coastal Chicken Biryani',
              category: 'FOOD',
              description: 'Authentic Mombasa spiced saffron basmati rice, tender marinated free-range chicken, tamarind raita & fried onions.',
              price: 850,
              currencySymbol: 'KSh',
              image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=900&auto=format&fit=crop',
              badge: '🍛 Coastal Heritage',
              restaurantId: 'r2',
              restaurantName: 'Swahili Coast Kitchen Westlands',
              tags: ['Biryani', 'Coastal', 'Halal']
            },
            {
              id: 'ke-bundle-3',
              title: 'Great Rift Estate Coffee & Tea Hamper',
              category: 'COFFEE',
              description: 'Freshly milled Mount Kenya AA beans, Kericho gold artisan black tea, and pure Acacia honey from the Rift Valley.',
              price: 950,
              currencySymbol: 'KSh',
              image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=900&auto=format&fit=crop',
              badge: '☕ Single Origin AA',
              restaurantId: 'r2',
              restaurantName: 'Rift Valley Coffee Roasters',
              tags: ['Kenya AA', 'Kericho Gold', 'Artisan']
            },
            {
              id: 'ke-bundle-4',
              title: 'Highland Fresh Organic Farm Basket',
              category: 'PANTRY',
              description: 'Hand-picked buttery Hass avocados, sweet Naivasha mangoes, fresh farm greens, and ripe passionfruit.',
              price: 680,
              currencySymbol: 'KSh',
              image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?q=80&w=900&auto=format&fit=crop',
              badge: '🥑 Farm to Table',
              restaurantId: 'r2',
              restaurantName: 'Nairobi Organic Greengrocers',
              tags: ['Organic', 'Avocado', 'Fresh']
            }
          ] as AfricanBundle[]
        };

      case 'NG':
        return {
          countryName: 'Nigeria',
          flag: '🇳🇬',
          secondaryFlag: '🌍',
          unionBadge: 'West African Commercial Hub • Lagos',
          currencySymbol: '₦',
          currencyCode: 'NGN',
          amharicGreeting: 'Welcome to EABAY Nigeria!',
          headline: 'Lagos Island & Mainland Smoky Jollof, Suya & Fast Groceries',
          subtext: 'Legendary firewood party jollof rice, tender beef suya with yaji pepper, rich egusi soup with pounded yam, and prompt 35-min delivery across Victoria Island, Lekki & Ikeja.',
          localHighlight: 'Victoria Island, Lekki Phase 1 & Ikeja GRA Express Delivery',
          paymentHighlight: 'Paystack, Instant Bank Transfer & Cash',
          themeGradient: 'from-[#064e3b] via-[#047857] to-[#0f172a]',
          accentColor: '#10B981',
          goldAccent: '#F59E0B',
          bundles: [
            {
              id: 'ng-bundle-1',
              title: 'Lagos Party Jollof & Peppered Beef Box',
              category: 'FEAST',
              description: 'Signature smoky firewood party jollof rice, sweet fried plantains (dodo), spiced peppered beef, and crunchy coleslaw.',
              price: 9500,
              currencySymbol: '₦',
              image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=900&auto=format&fit=crop',
              badge: '🍲 Naija Party Special',
              restaurantId: 'r3',
              restaurantName: 'Lekki Jollof & Grill House',
              tags: ['Party Jollof', 'Dodo', 'Peppered Beef']
            },
            {
              id: 'ng-bundle-2',
              title: 'Pounded Yam & Rich Egusi Stew Feast',
              category: 'FOOD',
              description: 'Silky pounded yam served with thick melon seed egusi soup, stockfish, tender beef, and steamed bitterleaf.',
              price: 8200,
              currencySymbol: '₦',
              image: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?q=80&w=900&auto=format&fit=crop',
              badge: '⭐ Traditional Classic',
              restaurantId: 'r3',
              restaurantName: 'Victoria Island Heritage Kitchen',
              tags: ['Egusi', 'Pounded Yam', 'Soups']
            },
            {
              id: 'ng-bundle-3',
              title: 'Aboki Night Market Beef Suya Box',
              category: 'FOOD',
              description: 'Thinly sliced premium beef skewers roasted over open coals, coated in authentic spicy yaji pepper with red onions.',
              price: 5500,
              currencySymbol: '₦',
              image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=900&auto=format&fit=crop',
              badge: '🍢 Spicy Street Hero',
              restaurantId: 'r3',
              restaurantName: 'Mainland Suya Express',
              tags: ['Suya', 'Yaji Pepper', 'Street Food']
            },
            {
              id: 'ng-bundle-4',
              title: 'Naija Mega Market Pantry Kit',
              category: 'PANTRY',
              description: 'Premium white garri, ground crayfish, unrefined pure red palm oil, and crunchy artisanal plantain chips.',
              price: 6800,
              currencySymbol: '₦',
              image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=900&auto=format&fit=crop',
              badge: '🧺 Pantry Essentials',
              restaurantId: 'r3',
              restaurantName: 'Lagos Central Provisions',
              tags: ['Garri', 'Palm Oil', 'Groceries']
            }
          ] as AfricanBundle[]
        };

      case 'ZA':
      default:
        return {
          countryName: 'South Africa',
          flag: '🇿🇦',
          secondaryFlag: '🇪🇹', // Explicitly requested: South Africa shows Ethiopian flag & African Union
          unionBadge: 'African Union Fraternity • South Africa & Ethiopia Gateway',
          currencySymbol: 'R',
          currencyCode: 'ZAR',
          amharicGreeting: 'Welcome to EABAY South Africa!',
          headline: 'Mzansi Braai, Sandton Gourmet & Authentic Ethiopian Addis Platters',
          subtext: 'Celebrate African unity with South African heritage braai, succulent biltong, fresh grocers, alongside authentic Addis Ababa Habesha dining delivered in Sandton, Rosebank & Cape Town.',
          localHighlight: 'Sandton Central, Rosebank & Cape Town City Bowl Express',
          paymentHighlight: 'Card, Instant Ozow EFT, FNB Pay & Cash',
          themeGradient: 'from-[#0F172A] via-[#022c22] to-[#14532d]',
          accentColor: '#10B981',
          goldAccent: '#F59E0B',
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
    }
  }, [countryCode]);

  const handleOrderBundle = (bundle: AfricanBundle) => {
    // Construct cart item for bundle conforming to CartItem interface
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
          HERO BANNER: AFRICAN UNION LUXURY DESIGN
          Deep obsidian with African emerald & gold accents, unity badges,
          and dynamic country styling
         ========================================================================= */}
      <div className={`relative overflow-hidden bg-gradient-to-br ${bannerConfig.themeGradient} text-white border-b border-emerald-900/40 shadow-2xl transition-all duration-500`}>
        {/* Subtle Geometric African Motif Overlay */}
        <div className="absolute inset-0 opacity-15 mix-blend-overlay bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        {/* Soft Ambient Light Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/2 -right-24 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              


              {/* African Union & Country Brotherhood Badges */}
              <div className="flex items-center gap-2 flex-wrap pt-1">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-white/10 hover:bg-white/15 text-white border border-white/20 flex items-center gap-2 backdrop-blur-md shadow-xs">
                  <span className="text-base">{bannerConfig.flag}</span>
                  <span>{bannerConfig.countryName}</span>
                  {bannerConfig.secondaryFlag && (
                    <span className="text-base">{bannerConfig.secondaryFlag}</span>
                  )}
                </span>

                <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 backdrop-blur-md">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>{bannerConfig.unionBadge}</span>
                </span>

                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>{bannerConfig.paymentHighlight}</span>
                </span>
              </div>

              {/* Bilingual Headline */}
              <div>
                {bannerConfig.amharicGreeting && (
                  <div className="text-emerald-400 font-black text-sm sm:text-base tracking-wide mb-1.5 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span>{bannerConfig.amharicGreeting}</span>
                  </div>
                )}
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white font-display tracking-tight leading-tight">
                  {bannerConfig.headline}
                </h1>
              </div>

              <p className="text-sm sm:text-base text-slate-200/90 font-medium leading-relaxed max-w-2xl">
                {bannerConfig.subtext}
              </p>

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
                  <span className="truncate max-w-[180px]">{cityName}, {countryCode}</span>
                </button>
              </div>

            </div>

            {/* Right Feature Card Column */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-slate-900/85 backdrop-blur-xl border border-emerald-500/30 p-6 sm:p-7 shadow-2xl space-y-4">
                
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{bannerConfig.flag}</span>
                    <span className="text-xs font-black uppercase text-amber-400 tracking-wider">
                      Featured Regional Bundles
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-black border border-emerald-500/30">
                    Live Payouts
                  </span>
                </div>

                {/* Hero Top Bundle Highlight */}
                {bannerConfig.bundles[0] && (
                  <div 
                    onClick={() => handleOrderBundle(bannerConfig.bundles[0])}
                    className="group cursor-pointer p-3.5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 transition-all border border-slate-700/60 hover:border-emerald-500/40 flex items-center gap-3.5"
                  >
                    <img 
                      src={bannerConfig.bundles[0].image} 
                      alt="" 
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 shadow-md group-hover:scale-105 transition-transform"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md">
                          {bannerConfig.bundles[0].badge}
                        </span>
                      </div>
                      <h4 className="text-white font-black text-sm truncate group-hover:text-emerald-400 transition-colors">
                        {bannerConfig.bundles[0].title}
                      </h4>
                      <p className="text-slate-400 text-xs line-clamp-1 mt-0.5">
                        {bannerConfig.bundles[0].description}
                      </p>
                      <div className="flex items-center justify-between mt-1.5">
                        <span className="text-emerald-400 font-black text-sm">
                          {bannerConfig.currencySymbol} {bannerConfig.bundles[0].price}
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
                    <span>{bannerConfig.localHighlight}</span>
                  </span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>

      {/* =========================================================================
          INTERACTIVE AFRICAN REGIONAL BUNDLES SECTION
          Smooth cards showing cultural meals, specialty coffees, and regional bundles
         ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{bannerConfig.flag}</span>
              <span className="text-xs font-black uppercase text-emerald-600 tracking-wider">
                African Signature Collections
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-display">
              {countryCode === 'ET' ? 'የተመረጡ የባህል ምግቦችና ቡና • Handcrafted Ethiopian Bundles'
                : countryCode === 'KE' ? 'Finest Kenyan Feasts & Highland Roasts'
                : countryCode === 'NG' ? 'Naija Party Favorites & Suya Grills'
                : 'South African & Pan-African Signature Bundles'}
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
          {bannerConfig.bundles.map((bundle) => (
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
    </div>
  );
};
