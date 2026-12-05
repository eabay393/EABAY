import React, { useState } from 'react';
import { 
  Boxes, PackageCheck, Zap, Trophy, Mic, ShieldCheck, 
  CheckCircle2, AlertCircle, Plus, Check, ArrowRight, 
  MapPin, Clock, Thermometer, CloudRain, Sun, Flame, 
  Gift, Sparkles, Volume2, ArrowUpRight, DollarSign, 
  RefreshCw, ChevronRight, Lock, Unlock, Truck, Store, Plane
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { superAppEcosystemService } from '../lib/commerce/superAppEcosystemService';
import { walletService } from '../lib/wallet/walletService';
import { 
  B2bWholesaleProduct, 
  B2bPurchaseOrder, 
  SmartLockerStation, 
  ParcelLockerPickupBooking, 
  SurgePricingZone, 
  GamifiedLoyaltyProfile, 
  SupportedVoiceDialect,
  VoiceOrderTranscript
} from '../types';

export const SuperAppEcosystemView: React.FC = () => {
  const { user, currentLocation, setActiveTab, addToCart } = useAppStore();
  const userId = user?.uid || 'current-user';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Navigation tabs for Phases 51 to 55
  const [activeModule, setActiveModule] = useState<
    'b2b_wholesale' | 'smart_lockers' | 'surge_dispatch' | 'gamified_loyalty' | 'voice_commerce'
  >('b2b_wholesale');

  // Feedback notifications
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // P51 Wholesale State
  const [wholesaleProducts] = useState<B2bWholesaleProduct[]>(() => superAppEcosystemService.getWholesaleProducts());
  const [purchaseOrders, setPurchaseOrders] = useState<B2bPurchaseOrder[]>(() => superAppEcosystemService.getPurchaseOrders());
  const [selectedProduct, setSelectedProduct] = useState<B2bWholesaleProduct | null>(null);
  const [poQty, setPoQty] = useState('5');
  const [poTerms, setPoTerms] = useState<B2bPurchaseOrder['paymentTerms']>('NET_30');

  // P52 Smart Lockers State
  const [lockerStations] = useState<SmartLockerStation[]>(() => superAppEcosystemService.getLockerStations());
  const [selectedStationId, setSelectedStationId] = useState<string>(lockerStations[0]?.id || 'station_sandton');
  const [lockerBookings, setLockerBookings] = useState<ParcelLockerPickupBooking[]>(() => superAppEcosystemService.getLockerBookings());
  const [showBookLockerModal, setShowBookLockerModal] = useState(false);
  const [lockerPkgDesc, setLockerPkgDesc] = useState('Fresh Farm Produce & Bakery Pack');

  // P53 Surge Dispatch State
  const [surgeZones, setSurgeZones] = useState<SurgePricingZone[]>(() => superAppEcosystemService.getSurgeZones());
  const [simulatedWeather, setSimulatedWeather] = useState<'CLEAR' | 'HEAVY_RAIN' | 'THUNDERSTORM'>('HEAVY_RAIN');

  // P54 Gamified Loyalty State
  const [loyaltyProfile, setLoyaltyProfile] = useState<GamifiedLoyaltyProfile>(() => superAppEcosystemService.getGamifiedProfile(userId));

  // P55 Voice Commerce State
  const [voiceDialect, setVoiceDialect] = useState<SupportedVoiceDialect>('EN_ZA');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<VoiceOrderTranscript | null>(null);
  const [presetVoicePrompt, setPresetVoicePrompt] = useState('Order 2 Jollof Rice & Suya Platters from Mama Put');

  const refreshAll = () => {
    setPurchaseOrders(superAppEcosystemService.getPurchaseOrders());
    setLockerBookings(superAppEcosystemService.getLockerBookings());
    setLoyaltyProfile(superAppEcosystemService.getGamifiedProfile(userId));
  };

  // P51 Create PO
  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const qty = parseInt(poQty, 10);
    if (isNaN(qty) || qty < selectedProduct.minOrderQuantity) {
      setFeedbackMsg({ type: 'error', text: `Minimum order quantity is ${selectedProduct.minOrderQuantity} ${selectedProduct.unitOfMeasure}.` });
      setTimeout(() => setFeedbackMsg(null), 3500);
      return;
    }

    const order = superAppEcosystemService.createPurchaseOrder({
      buyerMerchantName: user?.displayName || 'My Restaurant / Store',
      product: selectedProduct,
      quantity: qty,
      paymentTerms: poTerms
    });

    if (poTerms === 'IMMEDIATE_WALLET') {
      walletService.charge({
        userId,
        amount: order.totalAmount,
        description: `B2B Wholesale PO ${order.poNumber} (${selectedProduct.name})`
      });
    }

    refreshAll();
    setSelectedProduct(null);
    setFeedbackMsg({ 
      type: 'success', 
      text: `Purchase Order ${order.poNumber} issued! Total: ${order.currency}${order.totalAmount.toLocaleString()} (${order.paymentTerms}).` 
    });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  // P52 Book Locker
  const handleBookLocker = (e: React.FormEvent) => {
    e.preventDefault();
    const station = lockerStations.find(s => s.id === selectedStationId) || lockerStations[0];
    const booking = superAppEcosystemService.bookLockerPickup({
      stationId: station.id,
      stationName: station.name,
      orderNumber: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      description: lockerPkgDesc.trim() || 'General Package'
    });

    refreshAll();
    setShowBookLockerModal(false);
    setFeedbackMsg({
      type: 'success',
      text: `Locker Reserved! Bay ${booking.compartmentNumber} at ${station.name}. OTP: ${booking.pickupOtp}`
    });
    setTimeout(() => setFeedbackMsg(null), 5000);
  };

  // P52 Unlock Bay
  const handleUnlockLocker = (bookingId: string) => {
    const res = superAppEcosystemService.unlockLocker(bookingId);
    if (res.success) {
      refreshAll();
      setFeedbackMsg({ type: 'success', text: res.message });
      setTimeout(() => setFeedbackMsg(null), 4500);
    }
  };

  // P53 Simulate Weather Surge
  const handleToggleWeather = (cond: 'CLEAR' | 'HEAVY_RAIN' | 'THUNDERSTORM') => {
    setSimulatedWeather(cond);
    const updated = surgeZones.map(z => {
      let multiplier = 1.0;
      let boost = 0;
      if (cond === 'HEAVY_RAIN') {
        multiplier = z.id === 'zone_sandton' ? 1.45 : 1.25;
        boost = 30;
      } else if (cond === 'THUNDERSTORM') {
        multiplier = 1.65;
        boost = 50;
      }
      return {
        ...z,
        weatherCondition: cond,
        currentMultiplier: multiplier,
        riderBoostPerTrip: boost
      };
    });
    setSurgeZones(updated);
    setFeedbackMsg({
      type: 'success',
      text: `Weather Dispatch Surge updated: ${cond} active. Rider boosts recalculated!`
    });
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  // P54 Daily Check-In
  const handleDailyCheckIn = () => {
    const res = superAppEcosystemService.claimDailyCheckIn(userId);
    if (res.success) {
      walletService.topUp({
        userId,
        amount: 25.00,
        method: `Daily Streak Bonus (${loyaltyProfile.streakDays + 1} Days)`
      });
      refreshAll();
      setFeedbackMsg({ type: 'success', text: `${res.message} R25.00 added to your EABAY Cash balance!` });
    } else {
      setFeedbackMsg({ type: 'error', text: res.message });
    }
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P54 Scratch Card
  const handleScratchCard = (cardId: string) => {
    const card = superAppEcosystemService.revealScratchCard(cardId);
    if (card) {
      if (card.rewardType === 'CASH_CREDIT') {
        walletService.topUp({
          userId,
          amount: card.rewardValue,
          method: `Scratch & Win Voucher (${card.code})`
        });
      }
      refreshAll();
      setFeedbackMsg({ type: 'success', text: `Scratch Card Revealed! You won ${card.rewardValue} ${card.rewardType}!` });
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  // P54 Mystery Crate
  const handleOpenCrate = (crateId: string) => {
    const res = superAppEcosystemService.openMysteryCrate(crateId);
    if (res.success) {
      refreshAll();
      setFeedbackMsg({ type: 'success', text: `Chest Unlocked! Loot: ${res.prize} added to your account!` });
      setTimeout(() => setFeedbackMsg(null), 4500);
    }
  };

  // P55 Voice Simulation
  const handleSimulateVoice = (promptText: string) => {
    setIsListening(true);
    setTranscript(null);
    setTimeout(() => {
      setIsListening(false);
      const parsed = superAppEcosystemService.simulateVoiceRecognition(promptText, voiceDialect);
      setTranscript(parsed);
    }, 1200);
  };

  const handleExecuteVoiceCommand = () => {
    if (!transcript) return;
    if (transcript.detectedIntent === 'WALLET_TRANSFER') {
      const amt = transcript.extractedEntities.amount || 150;
      walletService.charge({
        userId,
        amount: amt,
        description: `Voice Command Instant Transfer to ${transcript.extractedEntities.recipient}`
      });
      setFeedbackMsg({ type: 'success', text: `Voice transfer complete: ${currencySymbol}${amt} sent to ${transcript.extractedEntities.recipient}!` });
    } else {
      setFeedbackMsg({ type: 'success', text: `Voice Order confirmed for ${transcript.extractedEntities.restaurantOrItem}! Dispatching immediately.` });
    }
    setTimeout(() => setFeedbackMsg(null), 4500);
    setTranscript(null);
  };

  const navRibbon = [
    { id: 'b2b_wholesale', label: 'B2B Wholesale & POs', icon: Boxes, sub: "Active" },
    { id: 'smart_lockers', label: 'Smart Parcel Lockers', icon: PackageCheck, sub: "Active" },
    { id: 'surge_dispatch', label: 'Surge & Weather Dispatch', icon: Zap, sub: "Active" },
    { id: 'gamified_loyalty', label: 'Loyalty & Scratch Loot', icon: Trophy, sub: "Active" },
    { id: 'voice_commerce', label: 'Multilingual Voice AI', icon: Mic, sub: "Active" },
  ] as const;

  const currentStation = lockerStations.find(s => s.id === selectedStationId) || lockerStations[0];

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Ecosystem Master Hero Header */}
      <div className="bg-[#0A192F] text-white pt-8 pb-20 px-4 relative overflow-hidden shadow-xl border-b border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

        <div className="max-w-5xl mx-auto space-y-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-amber-400 font-black text-xs uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Next-Generation Super-App Mesh
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs font-bold">Phases 51 to 55 Enterprise Tier</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
                Global Commerce & Logistics Mesh
              </h1>
              <p className="text-xs text-slate-400 font-medium max-w-2xl">
                B2B supplier wholesale orders, 24/7 autonomous parcel lockers, dynamic weather surge dispatch, gamified loyalty loot, and multilingual voice checkout.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              <button
                onClick={() => setActiveTab('advanced_ecosystem')}
                className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Plane className="w-4 h-4 text-emerald-400" />
                Drones & P56–P60 Hub
              </button>
              <button
                onClick={() => setActiveTab('wallet')}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <ArrowRight className="w-4 h-4 text-emerald-400" />
                Wallet Hub
              </button>
            </div>
          </div>

          {/* Module Ribbon */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-700/80 -mx-2 px-2 sm:mx-0">
            {navRibbon.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
                    isActive 
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback banner */}
          {feedbackMsg && (
            <div className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in ${
              feedbackMsg.type === 'success' 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}>
              {feedbackMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              {feedbackMsg.text}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-10 relative z-10 space-y-6">

        {/* ==================================================== */}
        {/* PHASE 51: B2B WHOLESALE & SUPPLIER INVOICING */}
        {/* ==================================================== */}
        {activeModule === 'b2b_wholesale' && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                  Phase 51 Commercial Procurement
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Verified Supplier Catalog</h3>
                <p className="text-xs text-slate-500">Bulk restaurant ingredients, packaging & inventory with volume tiered discounts</p>
              </div>

              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200">
                Net-30 Financing Enabled
              </span>
            </div>

            {/* Wholesale Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wholesaleProducts.map((p) => (
                <div key={p.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="flex gap-4">
                    <img 
                      src={p.imageUrl} 
                      alt={p.name} 
                      className="w-24 h-24 rounded-2xl object-cover bg-slate-100 shrink-0" 
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-black uppercase text-slate-400">{p.category.replace(/_/g, ' ')}</span>
                        {p.supplierVerified && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-blue-50 text-blue-700">Verified</span>
                        )}
                      </div>
                      <h4 className="text-sm font-black text-slate-900 leading-snug">{p.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">By {p.supplierName}</p>
                      <div className="text-base font-black text-slate-900 font-display mt-2">
                        {p.currency}{p.unitPrice.toFixed(2)} <span className="text-xs font-medium text-slate-400">/ {p.unitOfMeasure}</span>
                      </div>
                    </div>
                  </div>

                  {/* Volume Tiers */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Tier Volume Discounts</span>
                    {p.tierDiscounts.map((td, i) => (
                      <span key={i} className="inline-block mr-2 px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[11px] font-bold text-slate-700">
                        {td.minQty}+ units: <strong>{td.discountPercent}% OFF</strong>
                      </span>
                    ))}
                    <span className="text-[11px] text-slate-400 block pt-1">Min Order: {p.minOrderQuantity} • Lead Time: {p.leadTimeDays} day(s)</span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedProduct(p);
                      setPoQty(`${p.minOrderQuantity}`);
                    }}
                    className="w-full py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-4 h-4" /> Generate Purchase Order
                  </button>
                </div>
              ))}
            </div>

            {/* Active Purchase Orders Table */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-black text-slate-900 text-base">Active B2B Purchase Orders</h4>
              <div className="divide-y divide-slate-100">
                {purchaseOrders.map((po) => (
                  <div key={po.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900">{po.poNumber}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                          po.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {po.status}
                        </span>
                        <span className="text-slate-400">Terms: {po.paymentTerms}</span>
                      </div>
                      <p className="text-slate-500 mt-0.5">
                        Supplier: <strong>{po.supplierName}</strong> • {po.items[0]?.quantity}x {po.items[0]?.productName}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-black text-slate-900 block">{po.currency}{po.totalAmount.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-400">Due: {new Date(po.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Purchase Order Modal */}
            {selectedProduct && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="font-black text-slate-900">Create B2B Purchase Order</h4>
                      <p className="text-xs text-slate-400">{selectedProduct.supplierName}</p>
                    </div>
                    <button onClick={() => setSelectedProduct(null)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleCreatePO} className="space-y-4 text-xs">
                    <div>
                      <span className="font-bold text-slate-700 block mb-1">Product</span>
                      <p className="p-2.5 bg-slate-50 rounded-xl font-bold text-slate-900">{selectedProduct.name}</p>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Quantity ({selectedProduct.unitOfMeasure})
                      </label>
                      <input
                        type="number"
                        min={selectedProduct.minOrderQuantity}
                        required
                        value={poQty}
                        onChange={(e) => setPoQty(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-black text-sm"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Financing & Payment Terms</label>
                      <select
                        value={poTerms}
                        onChange={(e) => setPoTerms(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs"
                      >
                        <option value="NET_30">Net-30 Terms (Pay invoice in 30 days)</option>
                        <option value="NET_15">Net-15 Terms (Early settlement discount)</option>
                        <option value="NET_60">Net-60 Commercial Terms</option>
                        <option value="IMMEDIATE_WALLET">Immediate EABAY Cash Wallet Settlement</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl text-xs font-black shadow-md transition-all"
                    >
                      Authorize Commercial Purchase Order
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 52: SMART AUTONOMOUS PARCEL LOCKERS */}
        {/* ==================================================== */}
        {activeModule === 'smart_lockers' && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
                  Phase 52 Contactless Click & Collect
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Autonomous Smart Locker Network</h3>
                <p className="text-xs text-slate-500">24/7 temperature-controlled parcel locker stations across key city centers</p>
              </div>

              <button
                onClick={() => setShowBookLockerModal(true)}
                className="px-4 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm self-start sm:self-center"
              >
                <Plus className="w-4 h-4" /> Reserve Locker Bay
              </button>
            </div>

            {/* Station Selector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lockerStations.map((st) => (
                <div 
                  key={st.id}
                  onClick={() => setSelectedStationId(st.id)}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer ${
                    selectedStationId === st.id 
                      ? 'bg-white border-teal-500 shadow-md ring-2 ring-teal-500/20' 
                      : 'bg-white border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-slate-400">{st.code}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
                      {st.availableCompartments} bays free
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900">{st.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{st.address}, {st.city}</span>
                  </p>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 text-teal-600 font-bold">
                      <Thermometer className="w-3.5 h-3.5" /> Cold-Chain 3.5°C
                    </span>
                    <span>• 24h Access</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Active Locker Bookings */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-black text-slate-900 text-base">Your Active Locker Pickups</h4>
              
              <div className="space-y-3">
                {lockerBookings.map((b) => (
                  <div key={b.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900">{b.stationName} • Bay {b.compartmentNumber}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                          b.status === 'COLLECTED' ? 'bg-slate-200 text-slate-700' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {b.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">{b.packageDescription} • Order #{b.orderNumber}</p>
                      <div className="flex items-center gap-3 pt-1 text-xs">
                        <span className="font-bold text-slate-700">Pickup OTP: <strong className="font-mono text-emerald-600 text-sm">{b.pickupOtp}</strong></span>
                        <span className="text-slate-400">Expires: {new Date(b.expiresAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {b.status !== 'COLLECTED' ? (
                      <button
                        onClick={() => handleUnlockLocker(b.id)}
                        className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Unlock className="w-4 h-4" /> Unlatch Door Now
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                        <Check className="w-4 h-4 text-emerald-600" /> Collected
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Book Locker Modal */}
            {showBookLockerModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Reserve Autonomous Locker Bay</h4>
                    <button onClick={() => setShowBookLockerModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleBookLocker} className="space-y-4 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Select Station</label>
                      <select
                        value={selectedStationId}
                        onChange={(e) => setSelectedStationId(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                      >
                        {lockerStations.map(s => (
                          <option key={s.id} value={s.id}>{s.name} ({s.city})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Package Contents / Note</label>
                      <input
                        type="text"
                        required
                        value={lockerPkgDesc}
                        onChange={(e) => setLockerPkgDesc(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                      />
                    </div>

                    <div className="p-3 bg-teal-50 rounded-xl text-teal-800 text-xs font-medium">
                      Smart cold-chain sensors will keep perishable groceries and meals chilled at 3.5°C until collection.
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black shadow-md transition-all"
                    >
                      Assign Compartment & Mint OTP
                    </button>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 53: DYNAMIC SURGE & WEATHER DISPATCH */}
        {/* ==================================================== */}
        {activeModule === 'surge_dispatch' && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                  Phase 53 Algorithmic Logistics
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Weather & Traffic Surge Engine</h3>
                <p className="text-xs text-slate-500">Live dynamic pricing multipliers balancing driver fleet availability and rain delay SLAs</p>
              </div>

              {/* Weather Simulator Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleWeather('CLEAR')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-colors ${
                    simulatedWeather === 'CLEAR' ? 'bg-amber-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" /> Clear Skies
                </button>
                <button
                  onClick={() => handleToggleWeather('HEAVY_RAIN')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-colors ${
                    simulatedWeather === 'HEAVY_RAIN' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <CloudRain className="w-3.5 h-3.5" /> Heavy Rain (+45%)
                </button>
                <button
                  onClick={() => handleToggleWeather('THUNDERSTORM')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-colors ${
                    simulatedWeather === 'THUNDERSTORM' ? 'bg-purple-700 text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" /> Storm Surge (+65%)
                </button>
              </div>
            </div>

            {/* Surge Zones Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {surgeZones.map((z) => (
                <div key={z.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h4 className="text-base font-black text-slate-900">{z.zoneName}</h4>
                      <p className="text-xs text-slate-400">{z.city} • Traffic: {z.trafficCongestionLevel}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-orange-600 font-display">{z.currentMultiplier}x</span>
                      <span className="text-[10px] text-slate-400 block font-bold">Surge Rate</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-3 bg-slate-50 rounded-2xl">
                      <span className="text-[10px] font-bold text-slate-400 block">Active Orders</span>
                      <strong className="text-slate-900 text-sm font-black">{z.activeOrders}</strong>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-2xl">
                      <span className="text-[10px] font-bold text-slate-400 block">Riders Online</span>
                      <strong className="text-slate-900 text-sm font-black">{z.availableCouriers}</strong>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-800">
                      <span className="text-[10px] font-bold block">Rider Bonus</span>
                      <strong className="text-sm font-black">+{currencySymbol}{z.riderBoostPerTrip}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span>Weather SLA Delay: +{z.estimatedDeliveryDelayMinutes} min</span>
                    <span className="font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md">
                      Surge Boost Active
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 54: UNIFIED GAMIFIED LOYALTY & MYSTERY BOXES */}
        {/* ==================================================== */}
        {activeModule === 'gamified_loyalty' && (
          <div className="space-y-6">
            
            {/* Sultan Profile Banner */}
            <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-amber-500/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-black uppercase text-amber-300 tracking-wider">Level {loyaltyProfile.currentLevel}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-white font-bold text-xs">{loyaltyProfile.levelTitle}</span>
                </div>
                <div className="text-3xl font-black font-display text-white">
                  {loyaltyProfile.xpPoints.toLocaleString()} <span className="text-sm font-bold text-amber-400">XP Points</span>
                </div>
                <p className="text-xs text-slate-400">
                  {loyaltyProfile.levelProgressPercent}% to next rank unlock • Unlock VIP concierge & zero delivery fees
                </p>
              </div>

              {/* Daily Streak Card */}
              <div className="bg-white/10 p-4 rounded-2xl border border-white/10 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-black text-xl">
                  🔥 {loyaltyProfile.streakDays}
                </div>
                <div>
                  <span className="text-xs font-black text-white block">Day Streak</span>
                  <span className="text-[11px] text-slate-400 block">Claim daily bonus rewards</span>
                  <button
                    onClick={handleDailyCheckIn}
                    className="mt-2 px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-black transition-colors"
                  >
                    Check In Today
                  </button>
                </div>
              </div>
            </div>

            {/* Scratch Cards & Mystery Crates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Scratch & Win */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <h4 className="font-black text-slate-900 text-base">Scratch & Win Cards</h4>
                <div className="space-y-3">
                  {loyaltyProfile.scratchCards.map((sc) => (
                    <div key={sc.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <h5 className="text-xs font-black text-slate-900">{sc.title}</h5>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{sc.code}</span>
                      </div>

                      {sc.revealed ? (
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-lg">
                          Won {sc.rewardValue} {sc.rewardType}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleScratchCard(sc.id)}
                          className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl text-xs font-black shadow-sm hover:opacity-95 transition-all"
                        >
                          Scratch to Reveal
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Mystery Loot Crates */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <h4 className="font-black text-slate-900 text-base">Mystery Loot Chests</h4>
                <div className="space-y-3">
                  {loyaltyProfile.mysteryCrates.map((crate) => (
                    <div key={crate.id} className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider">{crate.tier} CHEST</span>
                        <div className="text-xs text-slate-300 font-bold mt-0.5">
                          {crate.isOpen ? `Prize: ${crate.unlockedPrize}` : `Cost: ${crate.costInLoyaltyPoints} XP`}
                        </div>
                      </div>

                      {crate.isOpen ? (
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Opened
                        </span>
                      ) : (
                        <button
                          onClick={() => handleOpenCrate(crate.id)}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black transition-colors"
                        >
                          Unlock Chest
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Badges Gallery */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-black text-slate-900 text-base">Unlocked Achievement Badges</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {loyaltyProfile.unlockedBadges.map((b) => (
                  <div key={b.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                    <span className="text-2xl">{b.icon}</span>
                    <div>
                      <h5 className="text-xs font-black text-slate-900">{b.title}</h5>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5">{b.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 55: AI MULTILINGUAL VOICE COMMERCE */}
        {/* ==================================================== */}
        {activeModule === 'voice_commerce' && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                    Phase 55 Hands-Free Acoustic AI
                  </span>
                  <h3 className="text-xl font-black text-slate-900 font-display mt-1">Multilingual Voice Commerce</h3>
                  <p className="text-xs text-slate-500">Speak naturally in indigenous African & global dialects for instant hands-free orders and transfers</p>
                </div>

                {/* Dialect selector */}
                <select
                  value={voiceDialect}
                  onChange={(e) => setVoiceDialect(e.target.value as any)}
                  className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold self-start sm:self-center"
                >
                  <option value="EN_ZA">English (South Africa - EN_ZA)</option>
                  <option value="ZU_ZA">isiZulu (South Africa - ZU_ZA)</option>
                  <option value="XH_ZA">isiXhosa (South Africa - XH_ZA)</option>
                  <option value="SW_KE">Kiswahili (East Africa - SW_KE)</option>
                  <option value="YO_NG">Yoruba (Nigeria - YO_NG)</option>
                  <option value="AM_ET">Amharic (Ethiopia - AM_ET)</option>
                  <option value="AR_AE">Arabic (Middle East - AR_AE)</option>
                  <option value="FR_FR">French (Francophone Africa - FR_FR)</option>
                </select>
              </div>

              {/* Voice Interactive Simulation Pad */}
              <div className="bg-slate-950 text-white rounded-3xl p-8 text-center space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-2xl pointer-events-none"></div>

                <div className="max-w-md mx-auto space-y-4">
                  <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center transition-all ${
                    isListening 
                      ? 'bg-rose-500 animate-pulse ring-8 ring-rose-500/30' 
                      : 'bg-gradient-to-tr from-purple-600 to-indigo-600 shadow-lg'
                  }`}>
                    <Mic className="w-8 h-8 text-white" />
                  </div>

                  <div>
                    <span className="text-xs font-black uppercase text-purple-400 tracking-wider">
                      {isListening ? 'Listening & Transcribing...' : 'Ready for Speech'}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">
                      Say what you need: order food, book a locker, or send money peer-to-peer
                    </p>
                  </div>

                  {/* Preset prompt pills */}
                  <div className="flex flex-wrap gap-2 justify-center pt-2">
                    {[
                      'Order 2 Jollof Rice & Suya Platters from Mama Put',
                      'Thumela R150 ku Mama Put ngomhlaka (Send R150)',
                      'Book parcel locker in Sandton City Hub',
                      'Where is my courier order right now?'
                    ].map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSimulateVoice(p)}
                        className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs text-slate-300 font-medium transition-colors"
                      >
                        "{p}"
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Parsed Acoustic Entities Display */}
              {transcript && (
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-purple-600" />
                      <span className="text-xs font-black text-slate-900">Recognized Acoustic Command</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                        {(transcript.confidenceScore * 100).toFixed(0)}% Confidence
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{transcript.dialect}</span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 italic">
                    "{transcript.rawSpokenText}"
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 block">Detected Intent</span>
                      <strong className="text-slate-900">{transcript.detectedIntent.replace(/_/g, ' ')}</strong>
                    </div>
                    {transcript.extractedEntities.restaurantOrItem && (
                      <div className="p-3 bg-white rounded-xl border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-400 block">Item / Target</span>
                        <strong className="text-slate-900">{transcript.extractedEntities.restaurantOrItem}</strong>
                      </div>
                    )}
                    {transcript.extractedEntities.amount && (
                      <div className="p-3 bg-white rounded-xl border border-slate-200">
                        <span className="text-[10px] font-bold text-slate-400 block">Amount</span>
                        <strong className="text-emerald-600">{currencySymbol}{transcript.extractedEntities.amount}</strong>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleExecuteVoiceCommand}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" /> Execute Voice Transaction Now
                  </button>
                </div>
              )}

            </div>

          </div>
        )}

      </div>

    </div>
  );
};
