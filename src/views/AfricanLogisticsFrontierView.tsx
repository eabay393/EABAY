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
  BatteryCharging, Landmark, Check, AlertCircle, Share2,
  QrCode, Thermometer, Battery, Vote, Users, Award, Download, FileText
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS } from '../data';
import {
  INITIAL_AFCFTA_CORRIDORS,
  INITIAL_VACCINE_NODES,
  INITIAL_CIRCULAR_BATTERIES,
  INITIAL_VOICE_DIALECT_SESSIONS,
  INITIAL_COOPERATIVE_TREASURIES
} from '../lib/commerce/africanTradeService';
import {
  AfCftaFreightCorridorNode,
  SovereignVaccineColdChainNode,
  CircularBatterySecondLifeNode,
  PanAfricanVoiceDialectSession,
  MerchantCooperativeTreasuryNode
} from '../types';

interface AfricanLogisticsFrontierViewProps {
  initialPhase?: 'phase136' | 'phase137' | 'phase138' | 'phase139' | 'phase140';
}

export const AfricanLogisticsFrontierView: React.FC<AfricanLogisticsFrontierViewProps> = ({ initialPhase = 'phase136' }) => {
  const { setActiveTab, setSelectedRestaurantId } = useAppStore();

  const [activePhase, setActivePhase] = useState<'phase136' | 'phase137' | 'phase138' | 'phase139' | 'phase140'>(initialPhase);

  // Phase 136: AfCFTA Freight Corridors State
  const [corridors, setCorridors] = useState<AfCftaFreightCorridorNode[]>(INITIAL_AFCFTA_CORRIDORS);
  const [selectedCorridor, setSelectedCorridor] = useState<AfCftaFreightCorridorNode>(INITIAL_AFCFTA_CORRIDORS[0]);
  const [showQrPass, setShowQrPass] = useState(false);
  const [corridorNotice, setCorridorNotice] = useState<string | null>(null);

  // Phase 137: Sovereign Vaccine & Medical State
  const [vaccineNodes, setVaccineNodes] = useState<SovereignVaccineColdChainNode[]>(INITIAL_VACCINE_NODES);
  const [selectedMedNode, setSelectedMedNode] = useState<SovereignVaccineColdChainNode>(INITIAL_VACCINE_NODES[0]);
  const [isDispatchingMed, setIsDispatchingMed] = useState(false);
  const [medNotice, setMedNotice] = useState<string | null>(null);

  // Phase 138: Circular EV Battery State
  const [batteries, setBatteries] = useState<CircularBatterySecondLifeNode[]>(INITIAL_CIRCULAR_BATTERIES);
  const [selectedBattery, setSelectedBattery] = useState<CircularBatterySecondLifeNode>(INITIAL_CIRCULAR_BATTERIES[0]);
  const [batteryNotice, setBatteryNotice] = useState<string | null>(null);

  // Phase 139: Multi-Lingual African Voice AI State
  const [voiceSessions, setVoiceSessions] = useState<PanAfricanVoiceDialectSession[]>(INITIAL_VOICE_DIALECT_SESSIONS);
  const [selectedVoice, setSelectedVoice] = useState<PanAfricanVoiceDialectSession>(INITIAL_VOICE_DIALECT_SESSIONS[0]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Phase 140: Merchant Cooperative Treasury State
  const [cooperatives, setCooperatives] = useState<MerchantCooperativeTreasuryNode[]>(INITIAL_COOPERATIVE_TREASURIES);
  const [selectedCoop, setSelectedCoop] = useState<MerchantCooperativeTreasuryNode>(INITIAL_COOPERATIVE_TREASURIES[0]);
  const [hasVoted, setHasVoted] = useState(false);
  const [coopNotice, setCoopNotice] = useState<string | null>(null);

  // Signature Restaurants
  const signatureRestaurants = DEMO_RESTAURANTS.slice(0, 6);

  // Handlers
  const handleVerifyESeal = () => {
    setCorridorNotice(`Electronic e-Seal for ${selectedCorridor.corridorName} verified via Single-Window Customs! Tamper score: 0.00% (Clean).`);
    setTimeout(() => setCorridorNotice(null), 4500);
  };

  const handleDispatchLifeLineMed = () => {
    setIsDispatchingMed(true);
    setTimeout(() => {
      setVaccineNodes(prev =>
        prev.map(node =>
          node.id === selectedMedNode.id
            ? { ...node, currentLiveTempCelsius: 3.6, potenceIntegrityScore: 100.0, etaMinutes: Math.max(3, node.etaMinutes - 4) }
            : node
        )
      );
      setSelectedMedNode(curr => ({ ...curr, currentLiveTempCelsius: 3.6, potenceIntegrityScore: 100.0, etaMinutes: Math.max(3, curr.etaMinutes - 4) }));
      setIsDispatchingMed(false);
      setMedNotice(`LifeLine Express dispatched to ${selectedMedNode.assignedHospital}! Real-time temp verified at 3.6°C.`);
      setTimeout(() => setMedNotice(null), 4500);
    }, 850);
  };

  const handleTradeInBattery = () => {
    setBatteries(prev =>
      prev.map(b =>
        b.id === selectedBattery.id
          ? { ...b, driverTradeInCredits: b.driverTradeInCredits + 500, carbonOffsetKg: b.carbonOffsetKg + 250 }
          : b
      )
    );
    setSelectedBattery(curr => ({ ...curr, driverTradeInCredits: curr.driverTradeInCredits + 500, carbonOffsetKg: curr.carbonOffsetKg + 250 }));
    setBatteryNotice(`Battery ${selectedBattery.batteryPackId} repurposed to ${selectedBattery.secondLifeApplication}! Credited driver wallet with 500 points.`);
    setTimeout(() => setBatteryNotice(null), 4500);
  };

  const handleSimulateVoiceOrder = () => {
    setIsPlayingAudio(true);
    setVoiceNotice(`Streaming authentic voice recording in ${selectedVoice.languageName}... Transcribing order to kitchen ticket.`);
    setTimeout(() => {
      setIsPlayingAudio(false);
      setVoiceNotice(`Order received and accepted by ${selectedVoice.targetRestaurantName}! Driver assigned via landmark: ${selectedVoice.deliveryLandmarkNote}`);
      setTimeout(() => setVoiceNotice(null), 5000);
    }, 1800);
  };

  const handleCastVote = (approved: boolean) => {
    setCooperatives(prev =>
      prev.map(c =>
        c.id === selectedCoop.id
          ? {
              ...c,
              cooperativeVotePassedPercent: approved
                ? Math.min(99.9, Number((c.cooperativeVotePassedPercent + 0.5).toFixed(1)))
                : Math.max(50.0, Number((c.cooperativeVotePassedPercent - 0.5).toFixed(1)))
            }
          : c
      )
    );
    setSelectedCoop(curr => ({
      ...curr,
      cooperativeVotePassedPercent: approved
        ? Math.min(99.9, Number((curr.cooperativeVotePassedPercent + 0.5).toFixed(1)))
        : Math.max(50.0, Number((curr.cooperativeVotePassedPercent - 0.5).toFixed(1)))
    }));
    setHasVoted(true);
    setCoopNotice(`Your vote on "${selectedCoop.topProposalTitle}" recorded on the cooperative member ledger!`);
    setTimeout(() => setCoopNotice(null), 4500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 w-full max-w-[100vw] overflow-x-hidden">
      {/* Top Banner Navigation */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-amber-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
              <Globe2 className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  CONTINENTAL TRADE
                </span>
                <span className="text-xs font-bold text-slate-400">Continental Trade & Sovereign Medical-Energy Arc</span>
              </div>
              <h1 className="text-lg md:text-xl font-black text-white tracking-tight">
                EABAY Pan-African Sovereign Corridors & Cooperative Treasury
              </h1>
            </div>
          </div>

          {/* Quick Cross-Nav to other suites */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-300 transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              Home
            </button>
            <button
              onClick={() => setActiveTab('african_dispatch')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-xs font-black text-emerald-300 transition-colors flex items-center gap-1.5 border border-emerald-500/40"
            >
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              Fast Dispatch
            </button>
            <button
              onClick={() => setActiveTab('african_delivery')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900 text-xs font-black text-emerald-300 transition-colors flex items-center gap-1.5 border border-emerald-500/30"
            >
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              Pan-Africa Courier
            </button>
            <button
              onClick={() => setActiveTab('planetary_horizon')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 text-xs font-black text-amber-300 transition-colors flex items-center gap-1.5 border border-amber-500/30"
            >
              <Globe2 className="w-3.5 h-3.5 text-amber-400" />
              Global Grid
            </button>
          </div>
        </div>
      </div>

      {/* Phase Selector Tabs */}
      <div className="bg-slate-900/40 border-b border-slate-800/80 px-4 py-2.5 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-2 min-w-max">
          <button
            onClick={() => setActivePhase('phase136')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase136'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>AfCFTA Freight & e-Seals</span>
          </button>

          <button
            onClick={() => setActivePhase('phase137')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase137'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Sovereign Vaccine LifeLine</span>
          </button>

          <button
            onClick={() => setActivePhase('phase138')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase138'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <BatteryCharging className="w-3.5 h-3.5" />
            <span>Circular EV Battery Mesh</span>
          </button>

          <button
            onClick={() => setActivePhase('phase139')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase139'
                ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Multi-Lingual Voice AI (Amharic, Oromo, Swahili)</span>
          </button>

          <button
            onClick={() => setActivePhase('phase140')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase140'
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/25'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            <Vote className="w-3.5 h-3.5" />
            <span>Merchant Cooperative Treasury</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">

        {/* ============================================================== */}
        {/* PHASE 136: AfCFTA CROSS-BORDER FREIGHT & e-SEALS */}
        {/* ============================================================== */}
        {activePhase === 'phase136' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 p-6 sm:p-8 rounded-3xl border border-emerald-500/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      PHASE 136
                    </span>
                    <span className="text-xs font-bold text-slate-400">AfCFTA Single-Window Transit</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-1">
                    Pan-African Cross-Border Freight & e-Seal Customs Clearance
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    Digital customs clearance and IoT tamper-proof e-Seals reducing border wait times from 48 hours to under 2 hours across continental trade corridors.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleVerifyESeal}
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shadow-md shadow-emerald-500/20"
                  >
                    <ShieldCheck className="w-4 h-4" /> Verify Live e-Seal
                  </button>
                  <button
                    onClick={() => setShowQrPass(!showQrPass)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-black uppercase tracking-wider border border-slate-700 flex items-center gap-2"
                  >
                    <QrCode className="w-4 h-4 text-emerald-400" /> Single-Window Pass
                  </button>
                </div>
              </div>

              {corridorNotice && (
                <div className="mt-4 p-3 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-xs font-bold text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{corridorNotice}</span>
                </div>
              )}
            </div>

            {/* Corridor Selector Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {corridors.map(c => {
                const isSelected = selectedCorridor.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCorridor(c)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-emerald-500 shadow-lg shadow-emerald-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        {c.transitDistanceKm} km
                      </span>
                      <span className="text-xs font-bold text-slate-400">-{c.tariffSavingsPercent}% Tariff</span>
                    </div>
                    <h3 className="font-black text-sm text-white mb-1">{c.corridorName}</h3>
                    <p className="text-xs text-slate-400 mb-3">{c.originCity} ({c.originCountry}) ↔ {c.destinationCity} ({c.destinationCountry})</p>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold">{c.activeTrucksEnRoute} Trucks Active</span>
                      <span className="font-bold text-emerald-400">~{c.averageBorderClearanceHours}h border avg</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Corridor Live Telemetry Dashboard */}
            <div className="bg-slate-900/80 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-white font-display">{selectedCorridor.corridorName}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Border Post: <span className="text-emerald-400 font-bold">{selectedCorridor.customsBorderPost}</span></p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> e-Seal: {selectedCorridor.eSealStatus}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Driver & Heavy Rig</span>
                  <strong className="text-sm text-white font-bold block">{selectedCorridor.liveTelemetry.driverName}</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Total Cargo Payload</span>
                  <strong className="text-sm text-white font-bold block">{selectedCorridor.liveTelemetry.cargoTonnes} Metric Tonnes</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">IoT Seal Battery</span>
                  <strong className="text-sm text-emerald-400 font-bold block">{selectedCorridor.liveTelemetry.sealBatteryPercent}% Healthy</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Reefer Box Temp</span>
                  <strong className="text-sm text-cyan-400 font-bold block">{selectedCorridor.liveTelemetry.temperatureCelsius}°C Regulated</strong>
                </div>
              </div>

              <div>
                <span className="text-xs font-black uppercase text-slate-400 tracking-wider block mb-2">Priority Freight Cargo Manifest</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedCorridor.primaryFreightTypes.map((cargo, idx) => (
                    <span key={idx} className="px-3 py-1 rounded-xl bg-slate-800 text-xs font-bold text-slate-200 border border-slate-700">
                      📦 {cargo}
                    </span>
                  ))}
                </div>
              </div>

              {/* Verified e-Seal Pass Modal */}
              {showQrPass && (
                <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 text-xs space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                    <span className="font-black text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                      <QrCode className="w-4 h-4" /> AfCFTA Single-Window Electronic Border Pass
                    </span>
                    <button onClick={() => setShowQrPass(false)} className="text-slate-400 hover:text-white font-bold">✕</button>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-24 h-24 bg-white p-2 rounded-xl flex items-center justify-center shrink-0">
                      <QrCode className="w-20 h-20 text-slate-950" />
                    </div>
                    <div className="space-y-1 text-slate-300">
                      <p><strong className="text-white">Security Hash:</strong> {selectedCorridor.liveTelemetry.eSealQrCode}</p>
                      <p><strong className="text-white">Customs Authority:</strong> Ethiopian Customs Commission & Regional Single-Window Portal</p>
                      <p><strong className="text-white">Pre-Clearance Status:</strong> Green Corridor Authorized (Zero Physical Unloading Required)</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 137: SOVEREIGN VACCINE & COLD-CHAIN MEDICAL SUPPLY */}
        {/* ============================================================== */}
        {activePhase === 'phase137' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-rose-950/80 via-slate-900 to-slate-900 p-6 sm:p-8 rounded-3xl border border-rose-500/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      PHASE 137
                    </span>
                    <span className="text-xs font-bold text-slate-400">LifeLine Express Medical Cold-Chain</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-1">
                    Sovereign Vaccine, Insulin & Emergency Blood Supply Grid
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    Zero-compromise pharmaceutical logistics across Africa. Cryptographically monitored 2°C–8°C cold boxes dispatched via solar motorbikes and emergency VTOL drones.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    disabled={isDispatchingMed}
                    onClick={handleDispatchLifeLineMed}
                    className="px-5 py-3 bg-rose-500 hover:bg-rose-400 disabled:bg-rose-900 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shadow-lg shadow-rose-500/25"
                  >
                    <Heart className="w-4 h-4" /> {isDispatchingMed ? 'Dispatching LifeLine...' : 'Launch LifeLine Dispatch'}
                  </button>
                </div>
              </div>

              {medNotice && (
                <div className="mt-4 p-3 rounded-xl bg-rose-950/90 border border-rose-500/50 text-xs font-bold text-rose-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{medNotice}</span>
                </div>
              )}
            </div>

            {/* Medical Stations Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {vaccineNodes.map(m => {
                const isSelected = selectedMedNode.id === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setSelectedMedNode(m)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-rose-500 shadow-lg shadow-rose-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-rose-500/20 text-rose-300">
                        {m.supplyType}
                      </span>
                      <span className="text-xs font-bold text-rose-400">{m.currentLiveTempCelsius}°C Live</span>
                    </div>
                    <h3 className="font-black text-sm text-white mb-1">{m.medicalFacilityName}</h3>
                    <p className="text-xs text-slate-400 mb-3">{m.city}, {m.country}</p>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold">{m.dispatchCourierType}</span>
                      <span className="font-bold text-rose-300">ETA {m.etaMinutes} mins</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Station Deep Telemetry */}
            <div className="bg-slate-900/80 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-white font-display">{selectedMedNode.medicalFacilityName}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">En route to: <span className="text-rose-400 font-bold">{selectedMedNode.assignedHospital}</span></p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  {selectedMedNode.urgentStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Target Temp Window</span>
                  <strong className="text-sm text-white font-bold block">{selectedMedNode.targetTempRangeCelsius}</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Current Potency Integrity</span>
                  <strong className="text-sm text-emerald-400 font-bold block">{selectedMedNode.potenceIntegrityScore}% Active</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Cold-Box Autonomy</span>
                  <strong className="text-sm text-cyan-400 font-bold block">{selectedMedNode.coldBoxBatteryHours} Hours Remaining</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Estimated Arrival</span>
                  <strong className="text-sm text-amber-400 font-bold block">{selectedMedNode.etaMinutes} Minutes to Bedside</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 138: CIRCULAR EV BATTERY SECOND-LIFE MESH */}
        {/* ============================================================== */}
        {activePhase === 'phase138' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-slate-900 p-6 sm:p-8 rounded-3xl border border-amber-500/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      PHASE 138
                    </span>
                    <span className="text-xs font-bold text-slate-400">Circular Energy & Second-Life Storage</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-1">
                    Pan-African Circular EV Battery Second-Life Mesh
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    Repurposing degraded courier motorcycle batteries (70%-80% SOH) into silent solar power supplies for street food stalls, night kiosks, and off-grid health clinics.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleTradeInBattery}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shadow-md shadow-amber-500/20"
                  >
                    <BatteryCharging className="w-4 h-4" /> Credit Driver & Repurpose
                  </button>
                </div>
              </div>

              {batteryNotice && (
                <div className="mt-4 p-3 rounded-xl bg-amber-950/90 border border-amber-500/50 text-xs font-bold text-amber-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{batteryNotice}</span>
                </div>
              )}
            </div>

            {/* Battery Packs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {batteries.map(b => {
                const isSelected = selectedBattery.id === b.id;
                return (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBattery(b)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-amber-500 shadow-lg shadow-amber-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        {b.previousVehicleType}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">{b.currentSOHPercent}% SOH</span>
                    </div>
                    <h3 className="font-black text-sm text-white mb-1">{b.batteryPackId}</h3>
                    <p className="text-xs text-slate-400 mb-3">{b.secondLifeApplication}</p>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold">{b.carbonOffsetKg} kg CO₂ saved</span>
                      <span className="font-bold text-amber-300">+{b.driverTradeInCredits} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Battery Details */}
            <div className="bg-slate-900/80 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-white font-display">{selectedBattery.batteryPackId}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Location: <span className="text-amber-400 font-bold">{selectedBattery.locationCity}</span></p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {selectedBattery.healthStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Second-Life Microgrid User</span>
                  <strong className="text-sm text-white font-bold block">{selectedBattery.microgridPartnerName}</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">State of Health (SOH)</span>
                  <strong className="text-sm text-emerald-400 font-bold block">{selectedBattery.currentSOHPercent}% (Grade B+)</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Cycles Completed</span>
                  <strong className="text-sm text-white font-bold block">{selectedBattery.totalDischargeCycles} Cycles</strong>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Diesel Generator Displaced</span>
                  <strong className="text-sm text-cyan-400 font-bold block">100% Silent Green Energy</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 139: MULTI-LINGUAL VOICE AI & DIALECT DISPATCH */}
        {/* ============================================================== */}
        {activePhase === 'phase139' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-950/80 via-slate-900 to-slate-900 p-6 sm:p-8 rounded-3xl border border-purple-500/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/40">
                      PHASE 139
                    </span>
                    <span className="text-xs font-bold text-slate-400">Mother-Tongue African Dispatch</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-1">
                    Multi-Lingual Voice AI & Dialect Dispatch Hub
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    Order food and dispatch couriers speaking your native language: Amharic (አማርኛ), Afaan Oromoo, Kiswahili, Èdè Yorùbá, and Tigrinya (ትግርኛ) with zero keyboard typing.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    disabled={isPlayingAudio}
                    onClick={handleSimulateVoiceOrder}
                    className="px-5 py-3 bg-purple-500 hover:bg-purple-400 disabled:bg-purple-900 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shadow-lg shadow-purple-500/25"
                  >
                    <Volume2 className="w-4 h-4" /> {isPlayingAudio ? 'Transcribing Audio...' : 'Play & Transcribe Audio'}
                  </button>
                </div>
              </div>

              {voiceNotice && (
                <div className="mt-4 p-3 rounded-xl bg-purple-950/90 border border-purple-500/50 text-xs font-bold text-purple-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>{voiceNotice}</span>
                </div>
              )}
            </div>

            {/* Voice Dialects Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {voiceSessions.map(v => {
                const isSelected = selectedVoice.id === v.id;
                return (
                  <div
                    key={v.id}
                    onClick={() => setSelectedVoice(v)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-purple-500 shadow-lg shadow-purple-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                        {v.languageName}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">{v.confidenceScore}% Accuracy</span>
                    </div>
                    <p className="text-xs font-medium text-slate-200 line-clamp-2 italic mb-3">"{v.nativeScriptSample}"</p>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold">{v.targetRestaurantName}</span>
                      <span className="font-bold text-purple-300">{v.recordedAudioDurationSeconds}s audio</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Voice Pipeline Details */}
            <div className="bg-slate-900/80 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-white font-display">{selectedVoice.languageName} Pipeline</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Target Kitchen: <span className="text-purple-400 font-bold">{selectedVoice.targetRestaurantName}</span></p>
                </div>
                <button
                  onClick={() => {
                    setSelectedRestaurantId(selectedVoice.targetRestaurantId);
                    setActiveTab('food');
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white rounded-xl border border-slate-700 flex items-center gap-1.5"
                >
                  <UtensilsCrossed className="w-3.5 h-3.5 text-emerald-400" /> View Restaurant Menu
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <span className="text-xs font-black uppercase text-purple-400">Raw Audio Native Transcription</span>
                  <p className="text-sm text-white font-bold leading-relaxed">{selectedVoice.transcribedOrderText}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <span className="text-xs font-black uppercase text-emerald-400">English Standardized Kitchen Ticket</span>
                  <p className="text-sm text-slate-200 font-medium leading-relaxed">{selectedVoice.translatedEnglishSummary}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/40 border border-slate-800/80">
                <span className="text-xs font-black uppercase text-slate-400 tracking-wider block mb-2">Detected Dishes & Add-ons</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedVoice.detectedFoodItems.map((dish, i) => (
                    <span key={i} className="px-3 py-1 rounded-xl bg-purple-950/60 text-xs font-bold text-purple-200 border border-purple-500/30">
                      🍛 {dish}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PHASE 140: MERCHANT COOPERATIVE COMMUNITY TREASURY */}
        {/* ============================================================== */}
        {activePhase === 'phase140' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-cyan-950/80 via-slate-900 to-slate-900 p-6 sm:p-8 rounded-3xl border border-cyan-500/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                      PHASE 140
                    </span>
                    <span className="text-xs font-bold text-slate-400">Merchant Micro-Equity & Shared Profits</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-1">
                    Pan-African Merchant Micro-Equity & Cooperative Treasury
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    Every delivery builds ownership. Merchants and couriers earn fractional equity in their local delivery treasury, governing platform fees and emergency repair funds.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    disabled={hasVoted}
                    onClick={() => handleCastVote(true)}
                    className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shadow-md shadow-cyan-500/20"
                  >
                    <Vote className="w-4 h-4" /> {hasVoted ? 'Vote Cast' : 'Vote Approve (Yes)'}
                  </button>
                  <button
                    disabled={hasVoted}
                    onClick={() => handleCastVote(false)}
                    className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 rounded-xl text-xs font-black uppercase border border-slate-700"
                  >
                    Vote No
                  </button>
                </div>
              </div>

              {coopNotice && (
                <div className="mt-4 p-3 rounded-xl bg-cyan-950/90 border border-cyan-500/50 text-xs font-bold text-cyan-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{coopNotice}</span>
                </div>
              )}
            </div>

            {/* Cooperative Hubs Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {cooperatives.map(c => {
                const isSelected = selectedCoop.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCoop(c);
                      setHasVoted(false);
                    }}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-cyan-500 shadow-lg shadow-cyan-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                        {c.city}, {c.country}
                      </span>
                      <span className="text-xs font-bold text-cyan-400">${(c.totalTreasuryBalanceUsd / 1000).toFixed(0)}k Pool</span>
                    </div>
                    <h3 className="font-black text-sm text-white mb-1">{c.cooperativeHubName}</h3>
                    <p className="text-xs text-slate-400 mb-3">{c.activeMerchantPartnersCount} Kitchens • {c.activeRiderMembersCount} Couriers</p>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-semibold">{c.democraticProposalsCount} Proposals Active</span>
                      <span className="font-bold text-emerald-400">{c.cooperativeVotePassedPercent}% Approval</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Cooperative Treasury Metrics */}
            <div className="bg-slate-900/80 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-black text-white font-display">{selectedCoop.cooperativeHubName}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Democratic Proposal: <span className="text-cyan-400 font-bold">{selectedCoop.topProposalTitle}</span></p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-400 block">Voting Deadline</span>
                  <strong className="text-sm text-white font-bold">{selectedCoop.votingDeadline}</strong>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Total Cooperative Capital</span>
                  <strong className="text-lg text-emerald-400 font-black block">${selectedCoop.totalTreasuryBalanceUsd.toLocaleString()} USD</strong>
                  <span className="text-[10px] text-slate-400">≈ {selectedCoop.totalBirrEquivalent.toLocaleString()} Local Currency</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Quarterly Dividends Paid</span>
                  <strong className="text-lg text-white font-black block">${selectedCoop.memberDividendsDistributedUsd.toLocaleString()} USD</strong>
                  <span className="text-[10px] text-emerald-400">Direct to Mobile Wallets</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">0% Emergency Loans</span>
                  <strong className="text-lg text-cyan-400 font-black block">{selectedCoop.activeEmergencyLoansCount} Issued</strong>
                  <span className="text-[10px] text-slate-400">For Tyres, Rain Gear & Parts</span>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                  <span className="text-[11px] text-slate-400 block mb-1">Solar Conversion Grants</span>
                  <strong className="text-lg text-amber-400 font-black block">{selectedCoop.approvedRepairGrantsCount} Funded</strong>
                  <span className="text-[10px] text-slate-400">100% Subsidized</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* IMPORTANT PLACES & SIGNATURE RESTAURANTS INTEGRATION */}
        {/* ============================================================== */}
        <div className="bg-slate-900/60 rounded-3xl p-6 sm:p-8 border border-slate-800/80 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <UtensilsCrossed className="w-4 h-4 text-emerald-400" />
                <h2 className="text-xl font-black text-white font-display">
                  Signature Restaurants & Verified African Kitchens
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Connected directly to AfCFTA freight corridors, farm-fresh cold chain, and native dialect voice dispatch.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('food')}
              className="text-xs font-black text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              Explore Full Food Menu <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {signatureRestaurants.map(rest => (
              <div
                key={rest.id}
                onClick={() => {
                  setSelectedRestaurantId(rest.id);
                  setActiveTab('food');
                }}
                className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group flex flex-col"
              >
                <div className="relative h-28 overflow-hidden bg-slate-800">
                  <img
                    src={rest.coverUrl}
                    alt={rest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/60 backdrop-blur-xs rounded text-[10px] font-black text-amber-400">
                    ★ {rest.rating}
                  </div>
                </div>

                <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                  <div>
                    <h3 className="font-black text-xs text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                      {rest.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{rest.cuisine?.join(', ')}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">{rest.deliveryTimeMin}-{rest.deliveryTimeMax}m</span>
                    <span className="font-black text-emerald-400">Order →</span>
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
