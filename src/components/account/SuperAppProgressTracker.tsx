import React, { useState, useMemo } from 'react';
import {
  Trophy, Award, CheckCircle2, ChevronRight, Sparkles,
  Zap, Lock, ArrowRight, UtensilsCrossed, ShoppingBag,
  Package, Wallet, MapPin, Bed, Wrench, Globe, Star,
  Coins, Gift, Flame, Info, Check, ShieldCheck, Heart,
  Truck, BatteryCharging, Leaf, Radio, Share2, Compass,
  Crown, Shield, Eye
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';

export interface MilestoneItem {
  id: string;
  vertical: 'food' | 'groceries' | 'courier' | 'wallet' | 'location' | 'travel' | 'cooperative' | 'security';
  title: string;
  description: string;
  icon: any;
  xpValue: number;
  unlocked: boolean;
  unlockedAt?: string;
  perk: string;
  actionTab: string;
  actionLabel: string;
}

export interface MilestoneBadge {
  id: string;
  name: string;
  tagline: string;
  category: 'FOUNDER' | 'COMMUNITY' | 'LOGISTICS' | 'FINTECH' | 'SOVEREIGNTY';
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  icon: any;
  color: string;
  bgGradient: string;
  borderGlow: string;
  currentValue: number;
  thresholdValue: number;
  unit: string;
  unlocked: boolean;
  unlockedDate?: string;
  perkDescription: string;
  criteriaDescription: string;
  actionTab?: string;
  actionLabel?: string;
}

export const SuperAppProgressTracker: React.FC = () => {
  const { 
    user, 
    orders = [], 
    customerAddresses = [], 
    favorites = [], 
    setActiveTab, 
    language 
  } = useAppStore();
  const { t } = useTranslation(language);

  const [expandedMilestones, setExpandedMilestones] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<MilestoneItem | null>(null);
  const [claimRewardNotice, setClaimRewardNotice] = useState<string | null>(null);

  // Badges UI State
  const [selectedBadge, setSelectedBadge] = useState<MilestoneBadge | null>(null);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [equippedBadgeId, setEquippedBadgeId] = useState<string>('badge-early-adopter');
  const [simulatedLocalOrderCount, setSimulatedLocalOrderCount] = useState<number>(0);
  const [simulatedCourierCount, setSimulatedCourierCount] = useState<number>(0);

  // Confetti & Celebration State
  const [celebrationBadge, setCelebrationBadge] = useState<MilestoneBadge | null>(null);
  const [isCelebrationActive, setIsCelebrationActive] = useState<boolean>(false);

  // Compute live usage metrics
  const foodOrdersCount = useMemo(() => {
    return orders.filter(o => !o.items?.some(i => (i as any).isGrocery || (i as any).isProduct || (i as any).type === 'grocery')).length;
  }, [orders]);

  const groceryOrShopCount = useMemo(() => {
    return orders.filter(o => o.items?.some(i => (i as any).isGrocery || (i as any).isProduct || (i as any).type === 'grocery')).length;
  }, [orders]);

  const hasAddress = customerAddresses.length > 0;
  const hasFavorites = favorites.length > 0;

  // Adoption Milestones definitions
  const milestones: MilestoneItem[] = useMemo(() => [
    {
      id: 'm-food',
      vertical: 'food',
      title: 'First Authentic Feast',
      description: 'Order from a verified African kitchen or street restaurant',
      icon: UtensilsCrossed,
      xpValue: 150,
      unlocked: foodOrdersCount > 0 || orders.length > 0,
      unlockedAt: 'Completed',
      perk: 'Free spicy Awaze / condiment addon on your next food order',
      actionTab: 'food',
      actionLabel: 'Order Food'
    },
    {
      id: 'm-address',
      vertical: 'location',
      title: 'Pinpoint Landmark Pioneer',
      description: 'Save a custom delivery address with landmark gate directions',
      icon: MapPin,
      xpValue: 100,
      unlocked: hasAddress,
      unlockedAt: hasAddress ? 'Saved Address' : undefined,
      perk: 'Priority courier dispatch with rough-terrain route bypass',
      actionTab: 'account',
      actionLabel: 'Add Landmark'
    },
    {
      id: 'm-wallet',
      vertical: 'wallet',
      title: 'Cashless Escrow Citizen',
      description: 'Explore EABAY Cash wallet or instant mobile money checkout',
      icon: Wallet,
      xpValue: 200,
      unlocked: true,
      unlockedAt: 'Tier Active',
      perk: '0% transaction fee programmatic escrow & instant rider tips',
      actionTab: 'wallet',
      actionLabel: 'View Wallet'
    },
    {
      id: 'm-groceries',
      vertical: 'groceries',
      title: 'Pantry Farm-Direct Harvest',
      description: 'Purchase fresh market produce, Teff grain, or household goods',
      icon: ShoppingBag,
      xpValue: 150,
      unlocked: groceryOrShopCount > 0,
      unlockedAt: groceryOrShopCount > 0 ? 'Harvest Active' : undefined,
      perk: '5% agro-cooperative cashback on fresh farm produce',
      actionTab: 'groceries',
      actionLabel: 'Shop Groceries'
    },
    {
      id: 'm-courier',
      vertical: 'courier',
      title: 'Lightning Courier Runner',
      description: 'Dispatch a point-to-point parcel via solar boda or express drone',
      icon: Package,
      xpValue: 180,
      unlocked: simulatedCourierCount > 0,
      perk: 'Instant 20% discount on next city parcel dispatch',
      actionTab: 'courier',
      actionLabel: 'Send Package'
    },
    {
      id: 'm-favorites',
      vertical: 'food',
      title: 'Flavors Curator',
      description: 'Bookmark at least 1 favorite dish or neighborhood merchant',
      icon: Star,
      xpValue: 80,
      unlocked: hasFavorites || favorites.length > 0,
      unlockedAt: hasFavorites ? 'Curator Active' : undefined,
      perk: 'Flash discount notifications when your favorite items go on sale',
      actionTab: 'food',
      actionLabel: 'Save Favorites'
    },
    {
      id: 'm-travel',
      vertical: 'travel',
      title: 'Pan-African Voyager',
      description: 'Browse regional accommodations or inter-city hotel stays',
      icon: Bed,
      xpValue: 140,
      unlocked: false,
      perk: 'VIP early check-in & complimentary breakfast partner voucher',
      actionTab: 'hotels',
      actionLabel: 'Explore Hotels'
    },
    {
      id: 'm-sovereignty',
      vertical: 'cooperative',
      title: 'Continental Trade Ambassador',
      description: 'Experience AfCFTA freight corridors & merchant cooperative voting',
      icon: Globe,
      xpValue: 250,
      unlocked: true,
      unlockedAt: 'Milestone Achieved',
      perk: 'Governance voting rights on cooperative dividend payouts',
      actionTab: 'african_frontier',
      actionLabel: 'Trade Corridors'
    }
  ], [foodOrdersCount, orders.length, groceryOrShopCount, hasAddress, hasFavorites, favorites.length, simulatedCourierCount]);

  // Unlockable Milestone Badges
  const effectiveLocalCount = orders.length + customerAddresses.length + (hasFavorites ? 1 : 0) + simulatedLocalOrderCount;
  const effectiveCourierCount = orders.filter(o => o.deliveryFee > 0 || (o as any).type === 'package').length + simulatedCourierCount;

  const milestoneBadges: MilestoneBadge[] = useMemo(() => [
    {
      id: 'badge-early-adopter',
      name: 'Early Adopter',
      tagline: 'Founding EABAY Genesis Member',
      category: 'FOUNDER',
      rarity: 'LEGENDARY',
      icon: Crown,
      color: 'text-amber-400',
      bgGradient: 'from-amber-500/20 via-yellow-500/10 to-slate-900',
      borderGlow: 'border-amber-400/60 shadow-amber-500/20',
      currentValue: 1,
      thresholdValue: 1,
      unit: 'Era',
      unlocked: true,
      unlockedDate: 'Founding Member',
      perkDescription: 'Permanent VIP Founding badge on reviews + 1.25x EABAY Points multiplier on all orders.',
      criteriaDescription: 'Registered or active during the Pan-African Super App launch.'
    },
    {
      id: 'badge-local-hero',
      name: 'Local Hero',
      tagline: 'Neighborhood Food & Merchant Champion',
      category: 'COMMUNITY',
      rarity: 'EPIC',
      icon: Heart,
      color: 'text-rose-400',
      bgGradient: 'from-rose-500/20 via-pink-500/10 to-slate-900',
      borderGlow: 'border-rose-400/60 shadow-rose-500/20',
      currentValue: Math.min(3, effectiveLocalCount),
      thresholdValue: 3,
      unit: 'Local Orders/Actions',
      unlocked: effectiveLocalCount >= 3,
      unlockedDate: effectiveLocalCount >= 3 ? 'Verified Community' : undefined,
      perkDescription: 'Zero platform service fee when ordering from community-owned kitchens & local Mama Puts.',
      criteriaDescription: 'Support local neighborhood merchants: complete 3 local orders, save landmark gate directions, or bookmark favorites.',
      actionTab: 'food',
      actionLabel: 'Order Local'
    },
    {
      id: 'badge-pro-courier',
      name: 'Pro Courier',
      tagline: 'Solar Boda & Velocity Dispatch Master',
      category: 'LOGISTICS',
      rarity: 'RARE',
      icon: Truck,
      color: 'text-cyan-400',
      bgGradient: 'from-cyan-500/20 via-blue-500/10 to-slate-900',
      borderGlow: 'border-cyan-400/60 shadow-cyan-500/20',
      currentValue: Math.min(2, effectiveCourierCount),
      thresholdValue: 2,
      unit: 'Courier Dispatches',
      unlocked: effectiveCourierCount >= 2,
      unlockedDate: effectiveCourierCount >= 2 ? 'Master Dispatcher' : undefined,
      perkDescription: 'Priority route dispatch, express smart-locker reservation access, and 15% discount on city parcel shipping.',
      criteriaDescription: 'Dispatch or complete 2+ point-to-point courier parcel deliveries across city zones.',
      actionTab: 'courier',
      actionLabel: 'Send Package'
    },
    {
      id: 'badge-cashless-sovereign',
      name: 'Cashless Sovereign',
      tagline: 'Telebirr & M-Pesa Escrow Pioneer',
      category: 'FINTECH',
      rarity: 'EPIC',
      icon: Coins,
      color: 'text-emerald-400',
      bgGradient: 'from-emerald-500/20 via-teal-500/10 to-slate-900',
      borderGlow: 'border-emerald-400/60 shadow-emerald-500/20',
      currentValue: 1,
      thresholdValue: 1,
      unit: 'Wallet Escrow',
      unlocked: true,
      unlockedDate: 'Cashless Escrow Ready',
      perkDescription: 'Instant 0-second programmatic escrow releases and zero withdrawal fees across mobile money networks.',
      criteriaDescription: 'Activate or fund EABAY Cash wallet via Telebirr, CBE Birr, or M-Pesa.',
      actionTab: 'wallet',
      actionLabel: 'View Wallet'
    },
    {
      id: 'badge-eco-boda',
      name: 'Eco Boda Champion',
      tagline: 'Zero-Emission Green Courier Ally',
      category: 'LOGISTICS',
      rarity: 'RARE',
      icon: BatteryCharging,
      color: 'text-teal-400',
      bgGradient: 'from-teal-500/20 via-emerald-500/10 to-slate-900',
      borderGlow: 'border-teal-400/60 shadow-teal-500/20',
      currentValue: Math.min(2, orders.length + (effectiveLocalCount > 0 ? 1 : 0)),
      thresholdValue: 2,
      unit: 'Solar EV Trips',
      unlocked: orders.length + (effectiveLocalCount > 0 ? 1 : 0) >= 2,
      unlockedDate: orders.length + (effectiveLocalCount > 0 ? 1 : 0) >= 2 ? 'Clean Energy Certified' : undefined,
      perkDescription: 'Carbon offset certificate & automatic entry into quarterly solar home backup grant lottery.',
      criteriaDescription: 'Complete 2 deliveries powered by solar EV boda-bodas or battery swap networks.',
      actionTab: 'african_dispatch',
      actionLabel: 'EV Fleets'
    },
    {
      id: 'badge-continental-envoy',
      name: 'Continental Envoy',
      tagline: 'AfCFTA Trade & Treasury Citizen',
      category: 'SOVEREIGNTY',
      rarity: 'LEGENDARY',
      icon: Globe,
      color: 'text-amber-400',
      bgGradient: 'from-amber-500/20 via-purple-500/10 to-slate-900',
      borderGlow: 'border-amber-400/60 shadow-amber-500/20',
      currentValue: 1,
      thresholdValue: 1,
      unit: 'Treasury Vote',
      unlocked: true,
      unlockedDate: 'Platform Ambassador',
      perkDescription: 'Direct governance voting rights and quarterly profit-sharing cooperative dividends.',
      criteriaDescription: 'Inspect cross-border freight e-Seals or participate in cooperative treasury voting.',
      actionTab: 'african_frontier',
      actionLabel: 'Trade Corridors'
    }
  ], [effectiveLocalCount, effectiveCourierCount, orders.length]);

  // Filtered badges
  const filteredBadges = useMemo(() => {
    if (badgeFilter === 'unlocked') return milestoneBadges.filter(b => b.unlocked);
    if (badgeFilter === 'locked') return milestoneBadges.filter(b => !b.unlocked);
    return milestoneBadges;
  }, [milestoneBadges, badgeFilter]);

  const unlockedBadgesCount = milestoneBadges.filter(b => b.unlocked).length;

  // Derived progress calculations
  const totalMilestones = milestones.length;
  const unlockedMilestones = milestones.filter(m => m.unlocked).length;
  const progressPercent = Math.round((unlockedMilestones / totalMilestones) * 100);

  const totalPossibleXp = milestones.reduce((sum, m) => sum + m.xpValue, 0);
  const currentXp = milestones.filter(m => m.unlocked).reduce((sum, m) => sum + m.xpValue, 0);

  // Adoption Tiers
  const currentTier = useMemo(() => {
    if (progressPercent >= 85) return { name: 'Continental Sovereign', level: 5, color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/40' };
    if (progressPercent >= 60) return { name: 'Super App Power Citizen', level: 4, color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40' };
    if (progressPercent >= 35) return { name: 'Pan-African Navigator', level: 3, color: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500/40' };
    if (progressPercent >= 15) return { name: 'Urban Explorer', level: 2, color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500/40' };
    return { name: 'Novice Pioneer', level: 1, color: 'text-slate-300', bg: 'bg-slate-700/40', border: 'border-slate-600' };
  }, [progressPercent]);

  const equippedBadge = useMemo(() => {
    return milestoneBadges.find(b => b.id === equippedBadgeId) || milestoneBadges[0];
  }, [milestoneBadges, equippedBadgeId]);

  const handleClaimReward = (m: MilestoneItem) => {
    setClaimRewardNotice(`Claimed! "${m.perk}" has been credited to your account perks.`);
    setTimeout(() => setClaimRewardNotice(null), 4000);
  };

  const handleEquipBadge = (badge: MilestoneBadge) => {
    if (!badge.unlocked) return;
    setEquippedBadgeId(badge.id);
    setClaimRewardNotice(`Equipped badge "${badge.name}"! Displaying prominently on your profile hero card.`);
    setTimeout(() => setClaimRewardNotice(null), 4000);
  };

  const triggerBadgeCelebration = (badge: MilestoneBadge) => {
    setCelebrationBadge(badge);
    setIsCelebrationActive(true);
  };

  const handleSimulateThreshold = (type: 'local' | 'courier') => {
    if (type === 'local') {
      const nextCount = effectiveLocalCount + 1;
      setSimulatedLocalOrderCount(prev => prev + 1);
      if (nextCount >= 3) {
        const localHeroBadge = milestoneBadges.find(b => b.id === 'badge-local-hero');
        if (localHeroBadge) {
          triggerBadgeCelebration({ ...localHeroBadge, unlocked: true, currentValue: 3 });
        }
      } else {
        setClaimRewardNotice(`Simulated local action! Threshold updated (${nextCount}/3).`);
        setTimeout(() => setClaimRewardNotice(null), 4000);
      }
    } else {
      const nextCount = effectiveCourierCount + 1;
      setSimulatedCourierCount(prev => prev + 1);
      if (nextCount >= 2) {
        const proCourierBadge = milestoneBadges.find(b => b.id === 'badge-pro-courier');
        if (proCourierBadge) {
          triggerBadgeCelebration({ ...proCourierBadge, unlocked: true, currentValue: 2 });
        }
      } else {
        setClaimRewardNotice(`Simulated express parcel dispatch! Threshold updated (${nextCount}/2).`);
        setTimeout(() => setClaimRewardNotice(null), 4000);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-100 text-left space-y-7 relative">
      
      {/* Subtle Confetti & Radiant Glow Celebration Modal */}
      {isCelebrationActive && celebrationBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in">
          {/* Confetti Particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {Array.from({ length: 48 }).map((_, i) => {
              const colors = ['#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6', '#EAB308', '#3B82F6', '#EF4444'];
              const color = colors[i % colors.length];
              const left = `${(i * 2.1 + (i % 5) * 3) % 96 + 2}%`;
              const animDelay = `${(i * 0.04).toFixed(2)}s`;
              const animDuration = `${(2.0 + (i % 4) * 0.4).toFixed(2)}s`;
              const size = i % 3 === 0 ? 'w-2 h-4' : i % 2 === 0 ? 'w-2.5 h-2.5' : 'w-3 h-2';
              return (
                <div
                  key={i}
                  className={`absolute top-0 ${size} rounded-xs animate-confetti-fall`}
                  style={{
                    left,
                    backgroundColor: color,
                    animationDelay: animDelay,
                    animationDuration: animDuration,
                    transform: `rotate(${i * 35}deg)`
                  }}
                />
              );
            })}
          </div>

          {/* Celebration Card with Radiant Pulse Glow */}
          <div className="relative z-10 w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-amber-500/40 shadow-[0_0_60px_rgba(245,158,11,0.35)] text-center space-y-5 animate-in zoom-in-95">
            {/* Glowing Ring Halo */}
            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-amber-500/40 via-emerald-500/30 to-purple-500/40 blur-xl animate-pulse" />
              <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center border-2 border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.6)] bg-slate-800">
                <celebrationBadge.icon className={`w-10 h-10 ${celebrationBadge.color} animate-bounce`} />
              </div>
            </div>

            <div>
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                MILESTONE UNLOCKED!
              </span>
              <h3 className="text-2xl font-black text-white font-display">
                {celebrationBadge.name}
              </h3>
              <p className="text-xs text-slate-300 font-medium mt-1">
                {celebrationBadge.tagline}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-xs text-left space-y-1">
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">
                Exclusive Perk Unlocked:
              </span>
              <p className="text-slate-200 font-medium leading-relaxed">
                {celebrationBadge.perkDescription}
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  handleEquipBadge(celebrationBadge);
                  setIsCelebrationActive(false);
                }}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/30 active:scale-95"
              >
                Equip as Profile Badge
              </button>
              <button
                onClick={() => setIsCelebrationActive(false)}
                className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header with Title and Tier Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-amber-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-emerald-500/20">
              <Trophy className="w-4 h-4 text-slate-950" />
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 font-display">
              Super App Adoption Journey & Milestone Badges
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Track your ecosystem progress and unlock exclusive status badges like Early Adopter, Local Hero, and Pro Courier.
          </p>
        </div>

        {/* Equipped Badge & Tier Display */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {equippedBadge && (
            <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white flex items-center gap-2 shadow-xs">
              <equippedBadge.icon className={`w-3.5 h-3.5 ${equippedBadge.color}`} />
              <div>
                <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block leading-none">Equipped Badge</span>
                <strong className={`text-xs font-black ${equippedBadge.color} block`}>{equippedBadge.name}</strong>
              </div>
            </div>
          )}

          <div className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 ${currentTier.bg} ${currentTier.border}`}>
            <Sparkles className={`w-3.5 h-3.5 ${currentTier.color}`} />
            <div>
              <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block leading-none">Tier {currentTier.level}</span>
              <strong className={`text-xs font-black ${currentTier.color} block`}>{currentTier.name}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Progress Bar & XP Meter */}
      <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-600 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Adoption Progress: <strong>{unlockedMilestones} of {totalMilestones} Milestones</strong></span>
          </span>
          <span className="text-emerald-700 font-black">{progressPercent}% Unlocked ({currentXp} / {totalPossibleXp} XP)</span>
        </div>

        <div className="w-full bg-slate-200/80 h-3 rounded-full overflow-hidden p-0.5">
          <div 
            className="bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 h-full rounded-full transition-all duration-700 shadow-sm"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Multi-Vertical Interactive Radar Chips */}
        <div className="pt-2 flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Ecosystem:</span>
          {milestones.map(m => (
            <button
              key={m.id}
              onClick={() => setSelectedMilestone(m)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                m.unlocked 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs' 
                  : 'bg-white text-slate-400 border border-slate-200/80 hover:border-slate-300'
              }`}
            >
              {m.unlocked ? <Check className="w-3 h-3 text-emerald-600" /> : <Lock className="w-3 h-3 text-slate-400" />}
              <span>{m.title.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Notice Banner */}
      {claimRewardNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{claimRewardNotice}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* UNLOCKABLE MILESTONE BADGES SHOWCASE */}
      {/* ============================================================== */}
      <div className="space-y-4 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-black text-slate-900 font-display uppercase tracking-wider">
                Unlockable Milestone Badges ({unlockedBadgesCount}/{milestoneBadges.length} Unlocked)
              </h3>
            </div>
            <p className="text-[11px] text-slate-400">
              Reach specific usage thresholds to unlock and equip prestigious title badges.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            {(['all', 'unlocked', 'locked'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setBadgeFilter(tab)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all ${
                  badgeFilter === tab
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredBadges.map(b => {
            const Icon = b.icon;
            const isEquipped = equippedBadgeId === b.id;
            const progressRatio = Math.min(100, Math.round((b.currentValue / b.thresholdValue) * 100));

            return (
              <div
                key={b.id}
                onClick={() => setSelectedBadge(b)}
                className={`relative rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 group ${
                  b.unlocked
                    ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white border-slate-800 hover:border-emerald-500/50 shadow-md'
                    : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300 text-slate-800 opacity-85 hover:opacity-100'
                }`}
              >
                {/* Top Row: Icon, Rarity, Lock Status */}
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105 ${
                    b.unlocked
                      ? `bg-slate-800 ${b.borderGlow} shadow-md`
                      : 'bg-slate-200/80 border-slate-300 text-slate-400'
                  }`}>
                    <Icon className={`w-6 h-6 ${b.unlocked ? b.color : 'text-slate-400'}`} />
                  </div>

                  <div className="text-right flex flex-col items-end gap-1">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                      b.rarity === 'LEGENDARY' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                      b.rarity === 'EPIC' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                      'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    }`}>
                      {b.rarity}
                    </span>

                    {isEquipped && (
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[9px] font-black uppercase">
                        Equipped
                      </span>
                    )}
                  </div>
                </div>

                {/* Middle: Title & Tagline */}
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <h4 className={`text-sm font-black ${b.unlocked ? 'text-white' : 'text-slate-900'}`}>{b.name}</h4>
                    {b.unlocked ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <p className={`text-[11px] line-clamp-1 ${b.unlocked ? 'text-slate-400' : 'text-slate-500'}`}>{b.tagline}</p>
                </div>

                {/* Bottom: Progress toward threshold & Perk */}
                <div className={`pt-2 border-t text-xs space-y-1.5 ${b.unlocked ? 'border-slate-800' : 'border-slate-200'}`}>
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className={b.unlocked ? 'text-slate-400' : 'text-slate-500'}>
                      {b.unlocked ? 'Threshold Achieved' : `Progress: ${b.currentValue}/${b.thresholdValue} ${b.unit}`}
                    </span>
                    <span className={b.unlocked ? 'text-emerald-400' : 'text-slate-600'}>
                      {b.unlocked ? '✓ Unlocked' : `${progressRatio}%`}
                    </span>
                  </div>

                  {!b.unlocked && (
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${progressRatio}%` }} />
                    </div>
                  )}

                  <div className="text-[10px] font-medium truncate text-amber-300/90 pt-0.5">
                    🎁 {b.perkDescription}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Badge Detailed Modal / Inspection Drawer */}
      {selectedBadge && (
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white border border-slate-800 space-y-4 animate-in fade-in">
          <div className="flex items-start justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${
                selectedBadge.unlocked ? `bg-slate-800 ${selectedBadge.borderGlow}` : 'bg-slate-800 border-slate-700 text-slate-500'
              }`}>
                <selectedBadge.icon className={`w-7 h-7 ${selectedBadge.unlocked ? selectedBadge.color : 'text-slate-500'}`} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-base font-black text-white font-display">{selectedBadge.name}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/10 text-slate-300 border border-white/10">
                    {selectedBadge.rarity}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{selectedBadge.tagline}</p>
              </div>
            </div>

            <button onClick={() => setSelectedBadge(null)} className="text-slate-400 hover:text-white text-xs font-bold p-1">
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Unlock Criteria</span>
              <p className="text-slate-200 font-medium leading-relaxed">{selectedBadge.criteriaDescription}</p>
              <div className="pt-2 flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span>Current Usage:</span>
                <span className="text-emerald-400">{selectedBadge.currentValue} / {selectedBadge.thresholdValue} {selectedBadge.unit}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1">
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">Exclusive Holder Perk</span>
              <p className="text-slate-200 font-medium leading-relaxed">{selectedBadge.perkDescription}</p>
              <div className="pt-2 flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span>Status:</span>
                <span className={selectedBadge.unlocked ? 'text-emerald-400 font-black' : 'text-slate-400'}>
                  {selectedBadge.unlocked ? `Unlocked (${selectedBadge.unlockedDate || 'Verified'})` : 'Locked (Requirements pending)'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              {!selectedBadge.unlocked && (
                <button
                  onClick={() => handleSimulateThreshold(selectedBadge.id === 'badge-local-hero' ? 'local' : 'courier')}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold transition-all border border-white/10"
                >
                  ⚡ Simulate Usage Step (+1)
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {selectedBadge.unlocked ? (
                <>
                  <button
                    onClick={() => triggerBadgeCelebration(selectedBadge)}
                    className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95"
                    title="View celebratory confetti & glow animation"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Confetti & Glow</span>
                  </button>

                  <button
                    onClick={() => handleEquipBadge(selectedBadge)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 active:scale-95 shadow-md ${
                      equippedBadgeId === selectedBadge.id
                        ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/25'
                        : 'bg-white text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    {equippedBadgeId === selectedBadge.id ? 'Equipped on Profile' : 'Equip as Profile Badge'}
                  </button>
                </>
              ) : selectedBadge.actionTab ? (
                <button
                  onClick={() => {
                    if (selectedBadge.actionTab) setActiveTab(selectedBadge.actionTab);
                    setSelectedBadge(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md"
                >
                  <span>{selectedBadge.actionLabel || 'Launch Feature'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Selected Milestone Detail Card (If Clicked) */}
      {selectedMilestone && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white border border-slate-800 space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${selectedMilestone.unlocked ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                <selectedMilestone.icon className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-sm font-black text-white">{selectedMilestone.title}</h4>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">+{selectedMilestone.xpValue} XP Reward</span>
              </div>
            </div>
            <button onClick={() => setSelectedMilestone(null)} className="text-slate-400 hover:text-white text-xs font-bold">✕ Close</button>
          </div>

          <p className="text-xs text-slate-300">{selectedMilestone.description}</p>

          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 text-xs flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-400 block">Milestone Perk:</span>
              <span className="text-slate-200 font-medium">{selectedMilestone.perk}</span>
            </div>
            {selectedMilestone.unlocked ? (
              <button
                onClick={() => handleClaimReward(selectedMilestone)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider shrink-0 transition-all active:scale-95"
              >
                Claim Perk
              </button>
            ) : (
              <button
                onClick={() => {
                  setActiveTab(selectedMilestone.actionTab);
                  setSelectedMilestone(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider shrink-0 transition-all flex items-center gap-1"
              >
                {selectedMilestone.actionLabel} <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Milestones Quests Grid */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">
            Super App Quests ({unlockedMilestones}/{totalMilestones} Completed)
          </h3>
          <button 
            onClick={() => setExpandedMilestones(!expandedMilestones)}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            {expandedMilestones ? 'Show Less' : 'View All Quests'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(expandedMilestones ? milestones : milestones.slice(0, 4)).map(m => {
            const Icon = m.icon;
            return (
              <div 
                key={m.id}
                onClick={() => setSelectedMilestone(m)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 group ${
                  m.unlocked 
                    ? 'bg-slate-50/70 border-slate-200/80 hover:border-emerald-400' 
                    : 'bg-white border-slate-100 hover:border-slate-200 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                    m.unlocked 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : 'bg-slate-100 text-slate-400'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{m.title}</h4>
                      {m.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{m.description}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        +{m.xpValue} XP
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium truncate max-w-[140px]">
                        🎁 {m.perk}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 pt-1">
                  {m.unlocked ? (
                    <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider">
                      Done
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                      Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
