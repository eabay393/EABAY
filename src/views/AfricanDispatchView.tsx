import React, { useState } from 'react';
import {
  Compass, Zap, Activity,
  Globe2, ShieldCheck, Heart, Clock, Truck,
  Sliders, ArrowUpRight, ChevronRight,
  RefreshCw, CheckCircle2, Box, Eye, UtensilsCrossed,
  Wind, Cpu, Database, Atom, Radio,
  Droplet, Shield, Gauge, Waves, Plane,
  PhoneCall, Smartphone, CreditCard, ShoppingBag,
  Coins, Sparkles, Navigation, MapPin, Mic, Volume2,
  BatteryCharging, Landmark, Check, AlertCircle, Share2
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS } from '../data';
import {
  INITIAL_LANDMARK_NODES,
  INITIAL_MULTIMODAL_FLEET,
  INITIAL_INSTANT_PAYOUTS,
  INITIAL_LOW_BANDWIDTH_SESSIONS,
  INITIAL_FARM_COOPERATIVES
} from '../lib/commerce/africanDispatchService';
import {
  AfricanLandmarkDispatchNode,
  AfricanMultiModalFleetVehicle,
  InstantDriverPayoutTransaction,
  AfricanLowBandwidthOrderSession,
  PanAfricanFarmCooperativeHub
} from '../types';

interface AfricanDispatchViewProps {
  initialPhase?: 'phase131' | 'phase132' | 'phase133' | 'phase134' | 'phase135';
}

export const AfricanDispatchView: React.FC<AfricanDispatchViewProps> = ({ initialPhase = 'phase131' }) => {
  const { setActiveTab, setSelectedRestaurantId } = useAppStore();

  const [activePhase, setActivePhase] = useState<'phase131' | 'phase132' | 'phase133' | 'phase134' | 'phase135'>(initialPhase);

  // Phase 131: Landmarks State
  const [landmarks, setLandmarks] = useState<AfricanLandmarkDispatchNode[]>(INITIAL_LANDMARK_NODES);
  const [selectedLandmark, setSelectedLandmark] = useState<AfricanLandmarkDispatchNode>(INITIAL_LANDMARK_NODES[0]);
  const [gateCodeRevealed, setGateCodeRevealed] = useState(false);
  const [landmarkSimNotice, setLandmarkSimNotice] = useState<string | null>(null);

  // Phase 132: Multi-Modal Fleet State
  const [fleetVehicles, setFleetVehicles] = useState<AfricanMultiModalFleetVehicle[]>(INITIAL_MULTIMODAL_FLEET);
  const [selectedVehicle, setSelectedVehicle] = useState<AfricanMultiModalFleetVehicle>(INITIAL_MULTIMODAL_FLEET[0]);
  const [fleetStatusNotice, setFleetStatusNotice] = useState<string | null>(null);

  // Phase 133: Instant Driver Payouts State
  const [payouts, setPayouts] = useState<InstantDriverPayoutTransaction[]>(INITIAL_INSTANT_PAYOUTS);
  const [payoutNotice, setPayoutNotice] = useState<string | null>(null);
  const [payoutAmount, setPayoutAmount] = useState<string>('850');
  const [selectedPayoutProvider, setSelectedPayoutProvider] = useState<'TELEBIRR' | 'CBE_BIRR' | 'M_PESA' | 'MTN_MOMO'>('TELEBIRR');

  // Phase 134: Low-Bandwidth & Voice Orders
  const [lowBandwidthSessions, setLowBandwidthSessions] = useState<AfricanLowBandwidthOrderSession[]>(INITIAL_LOW_BANDWIDTH_SESSIONS);
  const [isRecordingSim, setIsRecordingSim] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Phase 135: Cold-Chain Farm-to-Table
  const [cooperatives, setCooperatives] = useState<PanAfricanFarmCooperativeHub[]>(INITIAL_FARM_COOPERATIVES);
  const [selectedCoop, setSelectedCoop] = useState<PanAfricanFarmCooperativeHub>(INITIAL_FARM_COOPERATIVES[0]);
  const [coopDispatchNotice, setCoopDispatchNotice] = useState<string | null>(null);

  // Handlers
  const handleSimulateLandmarkDispatch = () => {
    setLandmarkSimNotice(`Dispatch routed via landmark "${selectedLandmark.landmarkName}" with W3W code ${selectedLandmark.what3wordsCode}. Rider received audio directions!`);
    setTimeout(() => setLandmarkSimNotice(null), 5000);
  };

  const handleSimulateBatterySwap = (vehicleId: string) => {
    setFleetVehicles(prev => prev.map(v => v.id === vehicleId ? { ...v, currentBatteryPercent: 100, status: 'EN_ROUTE_PICKUP' } : v));
    if (selectedVehicle.id === vehicleId) {
      setSelectedVehicle(prev => ({ ...prev, currentBatteryPercent: 100, status: 'EN_ROUTE_PICKUP' }));
    }
    setFleetStatusNotice(`Solar battery swap completed for ${selectedVehicle.driverName} (${selectedVehicle.plateNumber}). Energy reserve restored to 100%!`);
    setTimeout(() => setFleetStatusNotice(null), 5000);
  };

  const handleTriggerInstantPayout = () => {
    const amt = parseFloat(payoutAmount) || 500;
    const newTx: InstantDriverPayoutTransaction = {
      id: `payout-live-${Date.now()}`,
      driverId: 'drv-live-09',
      driverName: 'Dawit Mengistu (Bole Fleet)',
      provider: selectedPayoutProvider,
      amount: amt,
      currency: selectedPayoutProvider === 'TELEBIRR' || selectedPayoutProvider === 'CBE_BIRR' ? 'ETB' : selectedPayoutProvider === 'M_PESA' ? 'KES' : 'NGN',
      transactionRef: `${selectedPayoutProvider}-INST-${Date.now().toString().slice(-6)}`,
      instantDisbursalStatus: 'DISBURSED_INSTANTLY',
      disbursementLatencySeconds: 0.8,
      timestampIso: new Date().toISOString()
    };
    setPayouts(prev => [newTx, ...prev]);
    setPayoutNotice(`Instant cash-out of ${amt} ${newTx.currency} disbursed to ${newTx.driverName} via ${selectedPayoutProvider} in 0.8s! Zero commission deducted.`);
    setTimeout(() => setPayoutNotice(null), 5000);
  };

  const handleSimulateVoiceOrderAmharic = () => {
    setIsRecordingSim(true);
    setTimeout(() => {
      setIsRecordingSim(false);
      const newSession: AfricanLowBandwidthOrderSession = {
        id: `voice-sess-${Date.now()}`,
        clientMode: 'VOICE_ASSISTED_AMHARIC',
        compressedPayloadKb: 12.4,
        voiceTranscript: 'አንድ የበሬ ጥብስ እና ሁለት ክትፎ ከቆጮ ጋር በአስቸኳይ ይላኩልኝ',
        resolvedMenuDish: 'Special Kitfo with Kocho & Sizzling Beef Tibs',
        selectedRestaurantName: 'Kategna Restaurant (Bole)',
        networkLatencyMs: 38,
        batteryOptimizationLevel: 'MAXIMUM_SAVER_MODE',
        orderStatus: 'CONFIRMED_VOICE_AI'
      };
      setLowBandwidthSessions(prev => [newSession, ...prev]);
      setVoiceNotice('Amharic voice prompt processed in 38ms! Order synthesized with 12.4 KB payload and dispatched to nearest Boda-boda courier.');
      setTimeout(() => setVoiceNotice(null), 5000);
    }, 1400);
  };

  const handleSimulateCoopVanDispatch = () => {
    setCooperatives(prev => prev.map(c => c.id === selectedCoop.id ? { ...c, activeDispatchVansCount: c.activeDispatchVansCount + 1 } : c));
    setSelectedCoop(prev => ({ ...prev, activeDispatchVansCount: prev.activeDispatchVansCount + 1 }));
    setCoopDispatchNotice(`Solar-refrigerated van dispatched from ${selectedCoop.cooperativeName} keeping produce at ${selectedCoop.solarRefrigeratedTransitTempCelsius}°C directly to ${selectedCoop.directRestaurantPartners[0]}!`);
    setTimeout(() => setCoopDispatchNotice(null), 5000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 w-full overflow-x-hidden">
      {/* Top Hero Banner */}
      <div className="relative border-b border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.15),rgba(255,255,255,0))] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" /> African Mobility Sovereignty • Phases 131–135
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Better than Uber in Africa
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight font-display mb-2">
                Hyper-Local African Delivery & Logistics Grid
              </h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-3xl font-medium">
                Engineered specifically for African infrastructure realities: landmark-based addressing without street numbers, multi-modal boda/bajaj fleet control, instant driver cash-outs via Telebirr & M-Pesa, ultra-low bandwidth 2G ordering, and farm-to-table cold chains.
              </p>
            </div>

            {/* Quick Cross-Nav back to core / previous suites */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveTab('food')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
                Food Delivery
              </button>
              <button
                onClick={() => setActiveTab('african_delivery')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60 flex items-center gap-1.5 transition-colors"
              >
                <Truck className="w-3.5 h-3.5 text-emerald-400" />
                Pan-Africa Courier
              </button>
              <button
                onClick={() => setActiveTab('planetary_horizon')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-950/70 hover:bg-amber-900 text-amber-300 border border-amber-800/60 flex items-center gap-1.5 transition-colors"
              >
                <Globe2 className="w-3.5 h-3.5 text-amber-400" />
                Global Grid
              </button>
              <button
                onClick={() => setActiveTab('quantum_civilization')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-950/70 hover:bg-cyan-900 text-cyan-300 border border-cyan-800/60 flex items-center gap-1.5 transition-colors"
              >
                <Atom className="w-3.5 h-3.5 text-cyan-400" />
                Logistics Grid
              </button>
              <button
                onClick={() => setActiveTab('african_frontier')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-950/90 hover:bg-emerald-800 text-emerald-200 border border-emerald-500/50 flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Globe2 className="w-3.5 h-3.5 text-emerald-400" />
                Continental Trade
              </button>
            </div>
          </div>

          {/* Phase Switcher Tabs */}
          <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide border-b border-slate-800/80">
            <button
              onClick={() => setActivePhase('phase131')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all flex items-center gap-2 ${
                activePhase === 'phase131'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Landmark className="w-4 h-4" />
              Landmark & Gate Geocoding
            </button>

            <button
              onClick={() => setActivePhase('phase132')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all flex items-center gap-2 ${
                activePhase === 'phase132'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BatteryCharging className="w-4 h-4" />
              Boda, Bajaj & Solar EV Fleets
            </button>

            <button
              onClick={() => setActivePhase('phase133')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all flex items-center gap-2 ${
                activePhase === 'phase133'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Coins className="w-4 h-4" />
              Instant Driver Cash-Out (Telebirr/M-Pesa)
            </button>

            <button
              onClick={() => setActivePhase('phase134')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all flex items-center gap-2 ${
                activePhase === 'phase134'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Mic className="w-4 h-4" />
              2G Lite Mode & Voice AI (Amharic)
            </button>

            <button
              onClick={() => setActivePhase('phase135')}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all flex items-center gap-2 ${
                activePhase === 'phase135'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Cold-Chain Farm-to-Table Hub
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        
        {/* ============================================================== */}
        {/* PHASE 131: LANDMARK & GATE GEOCODING */}
        {/* ============================================================== */}
        {activePhase === 'phase131' && (
          <div className="space-y-6">
            {landmarkSimNotice && (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-sm flex items-center gap-3 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{landmarkSimNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Landmark Selection List */}
              <div className="space-y-3">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  Active African Landmark Hubs
                </h2>
                <div className="space-y-2.5">
                  {landmarks.map(node => (
                    <div
                      key={node.id}
                      onClick={() => {
                        setSelectedLandmark(node);
                        setGateCodeRevealed(false);
                      }}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        selectedLandmark.id === node.id
                          ? 'bg-slate-900 border-emerald-500 shadow-md shadow-emerald-500/10'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="font-bold text-sm text-white">{node.landmarkName}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400">
                          {node.city}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mb-2 font-mono">{node.what3wordsCode} • {node.plusCode}</p>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                        <span>Category: {node.landmarkCategory.replace('_', ' ')}</span>
                        <span>{node.lastDispatchedOrderTime}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Landmark Active Node Inspector */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        {selectedLandmark.city}, {selectedLandmark.country}
                      </span>
                      <h3 className="text-xl font-black text-white font-display">
                        {selectedLandmark.landmarkName}
                      </h3>
                    </div>
                    <button
                      onClick={handleSimulateLandmarkDispatch}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shrink-0"
                    >
                      <Navigation className="w-4 h-4" /> Dispatch Rider Via Landmark
                    </button>
                  </div>

                  {/* Photo & Directions Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
                    <div className="relative rounded-2xl overflow-hidden h-48 bg-slate-950 border border-slate-800">
                      <img
                        src={selectedLandmark.landmarkPhotoUrl}
                        alt={selectedLandmark.landmarkName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 text-xs font-bold text-white bg-slate-950/80 px-2.5 py-1 rounded-lg backdrop-blur-xs flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Photo-Verified Landmark
                      </div>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5 mb-1.5">
                          <Volume2 className="w-4 h-4 text-cyan-400" /> Turn-by-Turn Audio Landmark Directions:
                        </span>
                        <p className="text-sm font-medium text-slate-200 italic bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                          "{selectedLandmark.audioDirectionsPrompt}"
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-slate-400 block font-semibold">Security Gate Pass:</span>
                          <span className="text-xs font-bold text-slate-200">
                            {selectedLandmark.gatePassRequired ? 'Required by Estate Security' : 'Open Public Access'}
                          </span>
                        </div>
                        {selectedLandmark.gatePassRequired && (
                          <button
                            onClick={() => setGateCodeRevealed(!gateCodeRevealed)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/30 transition-colors"
                          >
                            {gateCodeRevealed ? selectedLandmark.gatePassSecurityCode : 'Reveal Gate Code'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Connected Signature Restaurants */}
                  <div className="mt-4 pt-4 border-t border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Connected Signature Restaurants at this Landmark:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedLandmark.linkedImportantPlaces.map((rest, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveTab('food')}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
                        >
                          <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
                          {rest}
                          <ArrowUpRight className="w-3 h-3 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 132: BODA, BAJAJ & SOLAR EV FLEETS */}
        {/* ============================================================== */}
        {activePhase === 'phase132' && (
          <div className="space-y-6">
            {fleetStatusNotice && (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-sm flex items-center gap-3 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{fleetStatusNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Vehicle List */}
              <div className="space-y-3">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-400" />
                  Active African Mobility Units
                </h2>
                <div className="space-y-2.5">
                  {fleetVehicles.map(v => (
                    <div
                      key={v.id}
                      onClick={() => setSelectedVehicle(v)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        selectedVehicle.id === v.id
                          ? 'bg-slate-900 border-emerald-500 shadow-md shadow-emerald-500/10'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div>
                          <span className="font-bold text-sm text-white block">{v.driverName}</span>
                          <span className="text-xs text-slate-400 font-mono">{v.plateNumber}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400">
                          {v.vehicleType.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-2">
                        <span className="text-slate-400">{v.operationalCity}</span>
                        <span className="font-black text-emerald-400">{v.currentBatteryPercent}% Battery</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Fleet Vehicle Details */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        {selectedVehicle.operationalCity} • {selectedVehicle.vehicleType.replace(/_/g, ' ')}
                      </span>
                      <h3 className="text-2xl font-black text-white font-display">
                        {selectedVehicle.driverName}
                      </h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">Phone: {selectedVehicle.driverPhone} • Plate: {selectedVehicle.plateNumber}</p>
                    </div>

                    <button
                      onClick={() => handleSimulateBatterySwap(selectedVehicle.id)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shrink-0"
                    >
                      <BatteryCharging className="w-4 h-4" /> Swap Solar Battery (100%)
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">State of Charge</span>
                      <span className="text-xl font-black text-emerald-400">{selectedVehicle.currentBatteryPercent}%</span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">Active Pillion Bags</span>
                      <span className="text-xl font-black text-white">{selectedVehicle.activePillionOrdersCount} Orders</span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">Suspension Index</span>
                      <span className="text-xl font-black text-cyan-400">{selectedVehicle.roughTerrainSuspensionRating}/10</span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">Current Status</span>
                      <span className="text-xs font-bold text-amber-400 block mt-1">{selectedVehicle.status.replace(/_/g, ' ')}</span>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 my-4 space-y-2">
                    <span className="text-xs font-bold text-slate-400 block">Assigned Restaurant & Battery Station:</span>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2 text-white font-bold">
                        <UtensilsCrossed className="w-4 h-4 text-amber-400" />
                        <span>{selectedVehicle.assignedRestaurant}</span>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{selectedVehicle.batterySwapStationNear}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setActiveTab('food')}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4 text-emerald-400" />
                      Order From {selectedVehicle.assignedRestaurant}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 133: INSTANT DRIVER CASH-OUT */}
        {/* ============================================================== */}
        {activePhase === 'phase133' && (
          <div className="space-y-6">
            {payoutNotice && (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-sm flex items-center gap-3 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{payoutNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Trigger Instant Disbursal Form */}
              <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 space-y-4">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Coins className="w-4 h-4 text-emerald-400" />
                  Instant Rider Cash-Out Dispatch
                </h2>
                <p className="text-xs text-slate-400 font-medium">
                  Unlike traditional apps that withhold driver earnings for a week, Eabay pays African drivers instantaneously with 0% withdrawal fees.
                </p>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Select Driver Payment Provider:</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['TELEBIRR', 'CBE_BIRR', 'M_PESA', 'MTN_MOMO'] as const).map(prov => (
                        <button
                          key={prov}
                          type="button"
                          onClick={() => setSelectedPayoutProvider(prov)}
                          className={`p-2.5 rounded-xl text-xs font-black transition-all border ${
                            selectedPayoutProvider === prov
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md'
                              : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {prov.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">Payout Amount:</label>
                    <input
                      type="number"
                      value={payoutAmount}
                      onChange={e => setPayoutAmount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-bold focus:border-emerald-500 outline-none"
                    />
                  </div>

                  <button
                    onClick={handleTriggerInstantPayout}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-emerald-500/20"
                  >
                    <Coins className="w-4 h-4" /> Disburse Cash-Out (0.8s)
                  </button>
                </div>
              </div>

              {/* Live Payout Ledger */}
              <div className="lg:col-span-2 space-y-3">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  Live Pan-African Driver Disbursal Ledger
                </h2>

                <div className="space-y-2.5">
                  {payouts.map(tx => (
                    <div
                      key={tx.id}
                      className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
                          <Check className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-bold text-sm text-white block">{tx.driverName}</span>
                          <span className="text-xs text-slate-400 font-mono">{tx.transactionRef} • {tx.provider}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-lg font-black text-emerald-400 block font-mono">
                          +{tx.amount.toLocaleString()} {tx.currency}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          Disbursed in {tx.disbursementLatencySeconds}s • {tx.instantDisbursalStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 134: 2G LITE MODE & VOICE AI */}
        {/* ============================================================== */}
        {activePhase === 'phase134' && (
          <div className="space-y-6">
            {voiceNotice && (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-sm flex items-center gap-3 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{voiceNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Voice AI Simulation Pod */}
              <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 space-y-4">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Mic className="w-4 h-4 text-emerald-400" />
                  Voice-Assisted Order Assistant
                </h2>
                <p className="text-xs text-slate-400 font-medium">
                  Designed for users who prefer ordering by voice in their native mother tongue (Amharic, Afaan Oromoo, Swahili, Pidgin) with ultra-compressed sub-15KB network packets.
                </p>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center space-y-3">
                  <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center transition-all ${
                    isRecordingSim ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}>
                    <Mic className="w-8 h-8" />
                  </div>

                  <span className="text-xs font-bold text-slate-300 block">
                    {isRecordingSim ? 'Listening in Amharic (የአማርኛ ድምፅ በማዳመጥ ላይ)...' : 'Tap below to test Amharic Voice Dispatch'}
                  </span>

                  <button
                    onClick={handleSimulateVoiceOrderAmharic}
                    disabled={isRecordingSim}
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-transform active:scale-95 disabled:opacity-50"
                  >
                    <Mic className="w-4 h-4" />
                    {isRecordingSim ? 'Processing Voice...' : 'Record Amharic Order (የአማርኛ ድምፅ ትዕዛዝ)'}
                  </button>
                </div>
              </div>

              {/* Processed Sessions */}
              <div className="lg:col-span-2 space-y-3">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  Compressed 2G Low-Data Sessions
                </h2>

                <div className="space-y-3">
                  {lowBandwidthSessions.map(sess => (
                    <div
                      key={sess.id}
                      className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                          {sess.clientMode.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-mono font-bold text-emerald-400">
                          Payload: {sess.compressedPayloadKb} KB • {sess.networkLatencyMs}ms
                        </span>
                      </div>

                      {sess.voiceTranscript && (
                        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <span className="text-[11px] text-slate-400 block font-semibold mb-0.5">Voice Transcript:</span>
                          <span className="text-sm font-bold text-slate-100">"{sess.voiceTranscript}"</span>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-xs">
                        <div>
                          <span className="text-slate-400">Resolved Dish: </span>
                          <span className="font-bold text-white">{sess.resolvedMenuDish}</span>
                        </div>
                        <div className="text-emerald-400 font-bold flex items-center gap-1">
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                          <span>{sess.selectedRestaurantName}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 135: COLD-CHAIN FARM-TO-TABLE */}
        {/* ============================================================== */}
        {activePhase === 'phase135' && (
          <div className="space-y-6">
            {coopDispatchNotice && (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-sm flex items-center gap-3 animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{coopDispatchNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Farm Cooperative List */}
              <div className="space-y-3">
                <h2 className="text-base font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Pan-African Agricultural Hubs
                </h2>
                <div className="space-y-2.5">
                  {cooperatives.map(coop => (
                    <div
                      key={coop.id}
                      onClick={() => setSelectedCoop(coop)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        selectedCoop.id === coop.id
                          ? 'bg-slate-900 border-emerald-500 shadow-md shadow-emerald-500/10'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="font-bold text-sm text-white">{coop.cooperativeName}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400">
                          {coop.country}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mb-1">{coop.farmingRegion}</p>
                      <div className="flex items-center justify-between text-xs mt-2">
                        <span className="text-emerald-400 font-bold">{coop.solarRefrigeratedTransitTempCelsius}°C Cold-Chain</span>
                        <span className="text-slate-400">{coop.activeDispatchVansCount} Vans Active</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Cooperative Inspector */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        {selectedCoop.farmingRegion} • {selectedCoop.country}
                      </span>
                      <h3 className="text-2xl font-black text-white font-display">
                        {selectedCoop.cooperativeName}
                      </h3>
                    </div>

                    <button
                      onClick={handleSimulateCoopVanDispatch}
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shrink-0"
                    >
                      <Truck className="w-4 h-4" /> Dispatch Solar-Chilled Van
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">Cold Temp</span>
                      <span className="text-xl font-black text-cyan-400">{selectedCoop.solarRefrigeratedTransitTempCelsius}°C</span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">Farmer Share</span>
                      <span className="text-xl font-black text-emerald-400">{selectedCoop.fairTradeDirectPayoutPercent}%</span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">Bulk Volume</span>
                      <span className="text-xl font-black text-white">{selectedCoop.bulkAvailableMetricTons} Tons</span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-500 font-bold block mb-1">Fleet En Route</span>
                      <span className="text-xl font-black text-amber-400">{selectedCoop.activeDispatchVansCount} Vans</span>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 mb-4">
                    <span className="text-xs font-bold text-slate-400 block">Primary Fresh Produce:</span>
                    <p className="text-sm font-semibold text-slate-200">{selectedCoop.primaryProduce}</p>
                  </div>

                  <div className="pt-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Direct Restaurant Beneficiaries:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedCoop.directRestaurantPartners.map((rest, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveTab('food')}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
                        >
                          <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
                          {rest}
                          <ArrowUpRight className="w-3 h-3 text-slate-400" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* IMPORTANT PLACES & SIGNATURE RESTAURANTS SPOTLIGHT */}
        {/* ============================================================== */}
        <div className="mt-12 pt-8 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Core Service Foundation
                </span>
                <span className="text-xs font-bold text-slate-400">• Preserved & Never Skipped</span>
              </div>
              <h2 className="text-2xl font-black text-white font-display">
                Important Places & Signature Restaurants
              </h2>
            </div>

            <button
              onClick={() => setActiveTab('food')}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shrink-0"
            >
              <UtensilsCrossed className="w-4 h-4" /> View Full Food Delivery Menu
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DEMO_RESTAURANTS.slice(0, 4).map(rest => (
              <div
                key={rest.id}
                onClick={() => {
                  setSelectedRestaurantId(rest.id);
                  setActiveTab('food');
                }}
                className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 hover:border-emerald-500/50 transition-all group cursor-pointer flex flex-col"
              >
                <div className="relative h-40 bg-slate-950 overflow-hidden">
                  <img
                    src={rest.coverUrl || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800'}
                    alt={rest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-xs text-[10px] font-black text-amber-300 border border-amber-400/30">
                    ★ {rest.rating}
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-black text-sm text-white mb-1 group-hover:text-emerald-400 transition-colors">
                      {rest.name}
                    </h3>
                    <p className="text-xs text-slate-400 mb-2">{rest.cuisine?.join(', ')}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-semibold">{rest.deliveryTimeMin}-{rest.deliveryTimeMax} mins</span>
                    <span className="font-black text-emerald-400">Order Online →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
