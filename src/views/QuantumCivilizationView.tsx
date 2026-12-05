import React, { useState } from 'react';
import {
  Sparkles, Layers, Compass, Zap, Activity,
  Globe2, ShieldCheck, Heart, Clock, Truck,
  Sliders, ArrowUpRight, Flame, ChevronRight,
  RefreshCw, CheckCircle2, Box, Eye, UtensilsCrossed,
  Anchor, Wind, Cpu, Database, Atom, Dna, Radio,
  Leaf, Archive, Share2, Play
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS } from '../data';
import {
  INITIAL_QUANTUM_COURIERS,
  INITIAL_CRYO_VAULTS,
  INITIAL_HYPERLOOP_PODS,
  INITIAL_BIO_CANOPY_DOMES,
  INITIAL_TASTE_CAPSULES
} from '../lib/commerce/quantumCivilizationService';
import {
  QuantumEntangledCourierTelemetry,
  CryoBiodiversitySeedVault,
  HyperloopPneumaticTransitPod,
  SolarReflectanceBioCanopyDome,
  QuantumHeritageTasteCapsule,
  CartItem
} from '../types';

interface QuantumCivilizationViewProps {
  initialPhase?: 'phase116' | 'phase117' | 'phase118' | 'phase119' | 'phase120';
}

export const QuantumCivilizationView: React.FC<QuantumCivilizationViewProps> = ({ initialPhase = 'phase116' }) => {
  const { setActiveTab, setSelectedRestaurantId, addToCart } = useAppStore();

  const [activePhase, setActivePhase] = useState<'phase116' | 'phase117' | 'phase118' | 'phase119' | 'phase120'>(initialPhase);

  // Phase 116 State (Quantum Entangled Couriers)
  const [couriers, setCouriers] = useState<QuantumEntangledCourierTelemetry[]>(INITIAL_QUANTUM_COURIERS);
  const [selectedCourier, setSelectedCourier] = useState<QuantumEntangledCourierTelemetry>(INITIAL_QUANTUM_COURIERS[0]);
  const [isCollapsingWaveform, setIsCollapsingWaveform] = useState<boolean>(false);
  const [quantumSuccessNotice, setQuantumSuccessNotice] = useState<string | null>(null);

  // Phase 117 State (Cryo Seed Vaults)
  const [seedVaults, setSeedVaults] = useState<CryoBiodiversitySeedVault[]>(INITIAL_CRYO_VAULTS);
  const [selectedVault, setSelectedVault] = useState<CryoBiodiversitySeedVault>(INITIAL_CRYO_VAULTS[0]);
  const [isInitiatingTrial, setIsInitiatingTrial] = useState<boolean>(false);
  const [trialMessage, setTrialMessage] = useState<string | null>(null);

  // Phase 118 State (Hyperloop Pneumatic Dining Pods)
  const [pods, setPods] = useState<HyperloopPneumaticTransitPod[]>(INITIAL_HYPERLOOP_PODS);
  const [selectedPod, setSelectedPod] = useState<HyperloopPneumaticTransitPod>(INITIAL_HYPERLOOP_PODS[0]);
  const [isBoostingMagLev, setIsBoostingMagLev] = useState<boolean>(false);
  const [podNotice, setPodNotice] = useState<string | null>(null);

  // Phase 119 State (Solar Reflectance Bio-Canopy Agro-Forestry)
  const [canopies, setCanopies] = useState<SolarReflectanceBioCanopyDome[]>(INITIAL_BIO_CANOPY_DOMES);
  const [selectedCanopy, setSelectedCanopy] = useState<SolarReflectanceBioCanopyDome>(INITIAL_BIO_CANOPY_DOMES[0]);
  const [isRecalibratingAlbedo, setIsRecalibratingAlbedo] = useState<boolean>(false);
  const [canopyNotice, setCanopyNotice] = useState<string | null>(null);

  // Phase 120 State (Quantum Heritage Recipe Archivist)
  const [capsules, setCapsules] = useState<QuantumHeritageTasteCapsule[]>(INITIAL_TASTE_CAPSULES);
  const [selectedCapsule, setSelectedCapsule] = useState<QuantumHeritageTasteCapsule>(INITIAL_TASTE_CAPSULES[0]);
  const [isPlayingOralHistory, setIsPlayingOralHistory] = useState<boolean>(false);
  const [synthesisCapsuleNotice, setSynthesisCapsuleNotice] = useState<string | null>(null);

  // Handlers
  const handleCollapseQuantumWave = () => {
    setIsCollapsingWaveform(true);
    setTimeout(() => {
      setCouriers(prev =>
        prev.map(c =>
          c.id === selectedCourier.id
            ? { ...c, transitPhase: 'DELIVERY_VERIFIED', targetArrivalCountdownSeconds: 0, quantumStateFidelityPct: 99.99 }
            : c
        )
      );
      setSelectedCourier(c => ({
        ...c,
        transitPhase: 'DELIVERY_VERIFIED',
        targetArrivalCountdownSeconds: 0,
        quantumStateFidelityPct: 99.99
      }));
      setIsCollapsingWaveform(false);
      setQuantumSuccessNotice(`Quantum state collapsed! Order ${selectedCourier.orderId} delivered instantaneously to ${selectedCourier.recipientImportantPlace}.`);
      setTimeout(() => setQuantumSuccessNotice(null), 5000);
    }, 1200);
  };

  const handleRunGerminationTrial = () => {
    setIsInitiatingTrial(true);
    setTimeout(() => {
      setSeedVaults(prev =>
        prev.map(v =>
          v.id === selectedVault.id
            ? {
                ...v,
                activeGerminationTrial: v.activeGerminationTrial
                  ? { ...v.activeGerminationTrial, germinationRatePct: 99.8, daysInCryoStasis: v.activeGerminationTrial.daysInCryoStasis + 1 }
                  : undefined
              }
            : v
        )
      );
      setIsInitiatingTrial(false);
      setTrialMessage(`Germination trial verified with 99.8% viability for ${selectedVault.facilityName}!`);
      setTimeout(() => setTrialMessage(null), 5000);
    }, 1000);
  };

  const handleBoostMagLev = () => {
    setIsBoostingMagLev(true);
    setTimeout(() => {
      setPods(prev =>
        prev.map(p =>
          p.id === selectedPod.id
            ? { ...p, currentVelocityKmh: Math.min(p.maxVelocityKmh, p.currentVelocityKmh + 150), capsuleIntegrityStatus: 'LEVITATING_CRUISE' }
            : p
        )
      );
      setSelectedPod(p => ({
        ...p,
        currentVelocityKmh: Math.min(p.maxVelocityKmh, p.currentVelocityKmh + 150),
        capsuleIntegrityStatus: 'LEVITATING_CRUISE'
      }));
      setIsBoostingMagLev(false);
      setPodNotice(`MagLev pulse engaged! Velocity surged to ${selectedPod.currentVelocityKmh + 150} km/h with 100% dish stabilization.`);
      setTimeout(() => setPodNotice(null), 4000);
    }, 900);
  };

  const handleRecalibrateAlbedo = () => {
    setIsRecalibratingAlbedo(true);
    setTimeout(() => {
      setCanopies(prev =>
        prev.map(c =>
          c.id === selectedCanopy.id
            ? { ...c, microclimateTempDeltaCelsius: -5.6, soilMoistureRetentionPct: 98.5 }
            : c
        )
      );
      setSelectedCanopy(c => ({
        ...c,
        microclimateTempDeltaCelsius: -5.6,
        soilMoistureRetentionPct: 98.5
      }));
      setIsRecalibratingAlbedo(false);
      setCanopyNotice(`Reflectance bio-canopy optimized. Microclimate cooled by -5.6°C for ${selectedCanopy.associatedImportantPlace} agricultural buffers.`);
      setTimeout(() => setCanopyNotice(null), 4500);
    }, 1100);
  };

  const handleArchiveTasteDish = (capsule: QuantumHeritageTasteCapsule) => {
    setSynthesisCapsuleNotice(`Synthesizing quantum taste replica for "${capsule.recipeName}" via ${capsule.curatorImportantPlace}...`);
    setTimeout(() => {
      setSynthesisCapsuleNotice(`Dish "${capsule.recipeName}" successfully reconstituted with 99.99% sensory fidelity!`);
      setTimeout(() => setSynthesisCapsuleNotice(null), 4500);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Top Banner Navigation */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/20">
              <Atom className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-cyan-400 uppercase bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                  PHASES 116–120
                </span>
                <span className="text-xs font-bold text-slate-400">Quantum Logistics & Civilization Arc</span>
              </div>
              <h1 className="text-lg md:text-xl font-black text-white tracking-tight">
                EABAY Quantum Hyper-Logistics & Heritage Arc Suites
              </h1>
            </div>
          </div>

          {/* Quick Cross-Nav back to Home / Important Places / Previous Suites */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-300 transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              Important Places (Home)
            </button>
            <button
              onClick={() => setActiveTab('omni_frontier')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-xs font-black text-emerald-300 transition-colors flex items-center gap-1.5 border border-emerald-500/30"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Omni-Bio 115
            </button>
            <button
              onClick={() => setActiveTab('watch')}
              className="px-3.5 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-xs font-black text-rose-300 transition-colors flex items-center gap-1.5 border border-rose-500/30"
            >
              <Eye className="w-3.5 h-3.5 text-rose-400" />
              5-Part Watch Hub
            </button>
            <button
              onClick={() => setActiveTab('planetary_horizon')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 text-xs font-black text-amber-300 transition-colors flex items-center gap-1.5 border border-amber-500/30"
            >
              <Globe2 className="w-3.5 h-3.5 text-amber-400" />
              Horizon 125
            </button>
          </div>
        </div>
      </div>

      {/* Phase Selector Tabs */}
      <div className="bg-slate-900/40 border-b border-slate-800/80 px-4 py-2.5 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-2 min-w-max">
          <button
            onClick={() => setActivePhase('phase116')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase116'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Atom className="w-4 h-4" />
            <span>P116: Quantum Entangled Logistics</span>
          </button>

          <button
            onClick={() => setActivePhase('phase117')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase117'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Dna className="w-4 h-4" />
            <span>P117: Cryo Heirloom Seed Vaults</span>
          </button>

          <button
            onClick={() => setActivePhase('phase118')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase118'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>P118: Hyperloop Pneumatic Tubes</span>
          </button>

          <button
            onClick={() => setActivePhase('phase119')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase119'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Leaf className="w-4 h-4" />
            <span>P119: Solar Bio-Canopy Agro-Forestry</span>
          </button>

          <button
            onClick={() => setActivePhase('phase120')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase120'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Archive className="w-4 h-4" />
            <span>P120: Heritage Quantum Taste Capsule</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">

        {/* ======================================================== */}
        {/* PROMINENT IMPORTANT PLACES SPOTLIGHT BANNER */}
        {/* ======================================================== */}
        <div className="bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-cyan-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-cyan-400">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                Never Skipped: Important Places Core Anchor
              </div>
              <h2 className="text-2xl font-black text-white mt-1">
                Important Places & Signature Restaurants
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl font-medium">
                Every phase (116 through 120) anchors directly to your local signature dining places. 
                Browse active telemetry, cryo-vault access, hyperloop arrival chutes, and taste capsules for these locations:
              </p>
            </div>

            <button
              onClick={() => setActiveTab('home')}
              className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-2 shrink-0"
            >
              <span>View On Main Home</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Place Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 relative z-10">
            {DEMO_RESTAURANTS.map((place) => (
              <div
                key={place.id}
                className="bg-slate-950/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 transition-all hover:scale-[1.02] flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={place.logoUrl}
                      alt={place.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700 group-hover:border-cyan-400 transition-colors"
                    />
                    <div>
                      <h4 className="font-black text-white text-sm group-hover:text-cyan-400 transition-colors leading-tight">
                        {place.name}
                      </h4>
                      <span className="text-xs text-slate-400 font-medium">{place.cuisine[0]}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <span className="text-amber-400 font-bold">★ {place.rating} ({place.reviewCount})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery Time:</span>
                      <span className="text-white font-mono">{place.deliveryTimeMin}-{place.deliveryTimeMax} min</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={`font-black ${place.isOpen ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {place.isOpen ? 'OPEN' : 'CLOSED'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedRestaurantId(place.id);
                      setActiveTab('food');
                    }}
                    className="flex-1 py-1.5 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-black text-xs rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Order Now</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCourier(c => ({ ...c, recipientImportantPlace: `${place.name} (Direct Telemetry)` }));
                      setActivePhase('phase116');
                    }}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                    title="Track Quantum Courier"
                  >
                    <Atom className="w-4 h-4 text-cyan-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ======================================================== */}
        {/* PHASE 116: Quantum Entangled Hyper-Logistics */}
        {/* ======================================================== */}
        {activePhase === 'phase116' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-cyan-400 uppercase">
                  PHASE 116
                </span>
                <h3 className="text-2xl font-black text-white">
                  Quantum Entangled Hyper-Logistics & Instantaneous Courier Telemetry
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Sub-atomic Bell-state entanglement pairing between kitchen dispatch accelerators and dining destinations.
                </p>
              </div>

              {quantumSuccessNotice && (
                <div className="bg-cyan-950/90 border border-cyan-500 text-cyan-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 animate-bounce">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  {quantumSuccessNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Col: Couriers List */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Radio className="w-4 h-4 text-cyan-400" />
                  Active Entangled Couriers
                </h4>

                <div className="space-y-3">
                  {couriers.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => setSelectedCourier(c)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedCourier.id === c.id
                          ? 'bg-cyan-950/50 border-cyan-500 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-black text-white">{c.orderId}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                          {c.transitPhase}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-bold mb-1">{c.recipientImportantPlace}</p>
                      <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                        <span>Fidelity: {c.quantumStateFidelityPct}%</span>
                        <span>ETA: {c.targetArrivalCountdownSeconds}s</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Middle & Right: Telemetry & Waveform Controls */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                    <div>
                      <span className="text-xs font-black text-cyan-400 font-mono">
                        {selectedCourier.entangledPairId}
                      </span>
                      <h4 className="text-lg font-black text-white mt-0.5">
                        {selectedCourier.recipientImportantPlace}
                      </h4>
                      <p className="text-xs text-slate-400">Originating from: {selectedCourier.dispatchHub}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">Polarization Angle</span>
                      <span className="text-lg font-black text-cyan-400 font-mono">
                        {selectedCourier.bellStatePolarizationAngleDeg}°
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-slate-500 text-xs block mb-1">Quantum Fidelity</span>
                      <span className="text-xl font-black text-white font-mono">{selectedCourier.quantumStateFidelityPct}%</span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-slate-500 text-xs block mb-1">Thermal Retention</span>
                      <span className="text-xl font-black text-cyan-400 font-mono">
                        {(selectedCourier.thermalPreservationKelvin - 273.15).toFixed(1)}°C
                      </span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-slate-500 text-xs block mb-1">Zero-Decoherence</span>
                      <span className="text-xl font-black text-emerald-400 font-mono">
                        {selectedCourier.zeroDecoherenceVerified ? 'VERIFIED' : 'CALIBRATING'}
                      </span>
                    </div>
                    <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-slate-500 text-xs block mb-1">Countdown</span>
                      <span className="text-xl font-black text-amber-400 font-mono">{selectedCourier.targetArrivalCountdownSeconds}s</span>
                    </div>
                  </div>

                  {/* Waveform Visualization */}
                  <div className="mt-6 bg-slate-950 rounded-2xl p-5 border border-slate-800 space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-300">
                      <span>Quantum State Superposition Density</span>
                      <span className="text-cyan-400 font-mono">|Ψ⟩ = α|00⟩ + β|11⟩</span>
                    </div>
                    <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden flex">
                      <div className="h-full bg-cyan-500 animate-pulse" style={{ width: '45%' }} />
                      <div className="h-full bg-indigo-500" style={{ width: '35%' }} />
                      <div className="h-full bg-emerald-500" style={{ width: '20%' }} />
                    </div>
                    <span className="text-[11px] text-slate-400 block">
                      Hyper-secure quantum teleportation protocol actively maintaining thermal and molecular consistency.
                    </span>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                  <span className="text-xs text-slate-400">
                    Target destination confirmed: <strong className="text-white">{selectedCourier.recipientImportantPlace}</strong>
                  </span>
                  <button
                    onClick={handleCollapseQuantumWave}
                    disabled={isCollapsingWaveform || selectedCourier.transitPhase === 'DELIVERY_VERIFIED'}
                    className="w-full sm:w-auto px-6 py-3 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
                  >
                    <RefreshCw className={`w-4 h-4 ${isCollapsingWaveform ? 'animate-spin' : ''}`} />
                    {selectedCourier.transitPhase === 'DELIVERY_VERIFIED'
                      ? 'Telemetry Complete (Delivered)'
                      : isCollapsingWaveform
                      ? 'Collapsing Wave Function...'
                      : 'Trigger Wave-Function Collapse & Instant Arrival'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 117: Sub-Micron Cryo-Preserved Seed & Heirloom Vaults */}
        {/* ======================================================== */}
        {activePhase === 'phase117' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-cyan-400 uppercase">
                  PHASE 117
                </span>
                <h3 className="text-2xl font-black text-white">
                  Sub-Micron Cryo-Preserved Seed & Heirloom Biodiversity Vaults
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Safeguarding millennial heritage strains of Teff, Arabica, Rooibos, and indigenous spices at -196°C.
                </p>
              </div>

              {trialMessage && (
                <div className="bg-cyan-950/90 border border-cyan-500 text-cyan-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  {trialMessage}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {seedVaults.map((vault) => (
                <div
                  key={vault.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedVault.id === vault.id ? 'border-cyan-500 shadow-xl shadow-cyan-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center">
                        <Dna className="w-5 h-5 text-cyan-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black">
                        {vault.cryoNitrogenTankStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{vault.facilityName}</h4>
                      <span className="text-xs text-slate-400 font-bold block mt-1">{vault.geographicalZone}</span>
                      <span className="text-xs text-cyan-400 font-bold block mt-0.5">
                        Direct Heritage Anchor: {vault.linkedImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Temp:</span>
                        <span className="text-cyan-400">{vault.vaultTemperatureKelvin} K (-196°C)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Heirloom Species:</span>
                        <span className="text-white">{vault.heirloomSpeciesCount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Genetic Purity:</span>
                        <span className="text-emerald-400">{vault.indigenousCropHeritagePurityPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Permafrost Depth:</span>
                        <span className="text-slate-300">{vault.permafrostDepthMeters}m</span>
                      </div>
                    </div>

                    {vault.activeGerminationTrial && (
                      <div className="p-3 bg-cyan-950/40 rounded-xl border border-cyan-500/20 text-xs">
                        <span className="text-cyan-300 font-bold block">Active Germination Trial:</span>
                        <span className="text-white block mt-0.5">{vault.activeGerminationTrial.cropName}</span>
                        <div className="flex justify-between mt-1 text-[11px] text-slate-400">
                          <span>Viability: {vault.activeGerminationTrial.germinationRatePct}%</span>
                          <span>Yield: {vault.activeGerminationTrial.expectedHarvestYieldKg.toLocaleString()} kg</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedVault(vault);
                        handleRunGerminationTrial();
                      }}
                      disabled={isInitiatingTrial}
                      className="w-full py-2 bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      Run Viability Audit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 118: Magnetically Levitated Hyper-Loop Pneumatic Tube */}
        {/* ======================================================== */}
        {activePhase === 'phase118' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-cyan-400 uppercase">
                  PHASE 118
                </span>
                <h3 className="text-2xl font-black text-white">
                  Magnetically Levitated Hyper-Loop Pneumatic Dining Tube
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  1,200 km/h vacuum-tube dining pods with active inertial dampening ensuring delicate cuisine arrives pristine.
                </p>
              </div>

              {podNotice && (
                <div className="bg-cyan-950/90 border border-cyan-500 text-cyan-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  {podNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Col: Pods */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  Hyper-Tube Arterials
                </h4>

                <div className="space-y-3">
                  {pods.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPod(p)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedPod.id === p.id
                          ? 'bg-cyan-950/50 border-cyan-500 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-black text-white">{p.tubeRouteName}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                          {p.capsuleIntegrityStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">Terminus: <strong className="text-cyan-300">{p.destinationImportantPlace}</strong></p>
                      <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2">
                        <span>Speed: {p.currentVelocityKmh} km/h</span>
                        <span>Gap: {p.magneticLevitationGapMm} mm</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Col: Details & Dishes Inside Capsule */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-800">
                    <div>
                      <h4 className="text-lg font-black text-white">{selectedPod.tubeRouteName}</h4>
                      <p className="text-xs text-slate-400">
                        Origin: {selectedPod.originHub} → Destination: <strong className="text-cyan-400">{selectedPod.destinationImportantPlace}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-cyan-400">
                        Vacuum: {selectedPod.tubeVacuumPressureMillibar} mbar
                      </span>
                    </div>
                  </div>

                  {/* Velocity Gauge */}
                  <div className="mt-6 bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Velocity Telemetry</span>
                      <span className="text-xl font-black text-cyan-400 font-mono">
                        {selectedPod.currentVelocityKmh} / {selectedPod.maxVelocityKmh} km/h
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500"
                        style={{ width: `${(selectedPod.currentVelocityKmh / selectedPod.maxVelocityKmh) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Dishes inside Pod */}
                  <div className="mt-6 space-y-3">
                    <h5 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <UtensilsCrossed className="w-4 h-4 text-cyan-400" />
                      Dishes in Inertial Suspension
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedPod.activeDishesInTransit.map((dish, idx) => (
                        <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 space-y-2">
                          <div className="flex justify-between items-start">
                            <span className="text-xs font-black text-white">{dish.dishName}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-900 text-slate-400 rounded">
                              {dish.portionCount} portions
                            </span>
                          </div>
                          <div className="flex justify-between text-[11px] font-mono text-slate-400">
                            <span>Serving Temp: <strong className="text-cyan-300">{dish.servingTemperatureCelsius}°C</strong></span>
                            <span>Inertial Lock: <strong className="text-emerald-400">{dish.inertialDampenerStabilizationPct}%</strong></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-between items-center border-t border-slate-800">
                  <span className="text-xs text-slate-400">
                    Levitation Gap: <strong className="text-white">{selectedPod.magneticLevitationGapMm} mm</strong>
                  </span>
                  <button
                    onClick={handleBoostMagLev}
                    disabled={isBoostingMagLev}
                    className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-2"
                  >
                    <Zap className={`w-4 h-4 ${isBoostingMagLev ? 'animate-bounce' : ''}`} />
                    {isBoostingMagLev ? 'Accelerating Tube...' : 'Engage Linear Induction Surge'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 119: Solar-Reflectance & Thermal Bio-Canopy Agro-Forestry */}
        {/* ======================================================== */}
        {activePhase === 'phase119' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-cyan-400 uppercase">
                  PHASE 119
                </span>
                <h3 className="text-2xl font-black text-white">
                  Planetary Atmosphere Solar-Reflectance & Thermal Bio-Canopy Agro-Forestry
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  High-albedo regenerative agro-forestry domes providing microclimate cooling and perpetual harvests for restaurants.
                </p>
              </div>

              {canopyNotice && (
                <div className="bg-cyan-950/90 border border-cyan-500 text-cyan-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  {canopyNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {canopies.map((canopy) => (
                <div
                  key={canopy.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedCanopy.id === canopy.id ? 'border-cyan-500 shadow-xl shadow-cyan-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
                        <Leaf className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30 font-black">
                        Albedo: {canopy.albedoReflectanceCoefficient}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{canopy.canopyLocation}</h4>
                      <span className="text-xs text-cyan-400 font-bold block mt-1">
                        Supplying: {canopy.associatedImportantPlace}
                      </span>
                      <span className="text-xs text-slate-400 block mt-0.5">
                        Area: {canopy.totalCanopyAreaSqKm} sq km
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Microclimate Cooling:</span>
                        <span className="text-emerald-400 font-bold">{canopy.microclimateTempDeltaCelsius}°C</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Soil Moisture:</span>
                        <span className="text-white">{canopy.soilMoistureRetentionPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Photosynthetic Eff:</span>
                        <span className="text-cyan-400">{canopy.photosyntheticEfficiencyPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Carbon Capture:</span>
                        <span className="text-emerald-400">-{canopy.netNegativeCarbonTonsPerDay} t/day</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Fresh Harvest:</span>
                        <span className="text-white font-bold">{canopy.communityHarvestAvailableKg.toLocaleString()} kg</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {canopy.activeBioShieldModes.map((mode, i) => (
                        <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                          {mode}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedCanopy(canopy);
                        handleRecalibrateAlbedo();
                      }}
                      disabled={isRecalibratingAlbedo}
                      className="w-full py-2 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Optimize Agro-Albedo Reflectance
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 120: Inter-Civilization Autonomous Heritage Recipe Archivist */}
        {/* ======================================================== */}
        {activePhase === 'phase120' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-cyan-400 uppercase">
                  PHASE 120
                </span>
                <h3 className="text-2xl font-black text-white">
                  Inter-Civilization Autonomous Heritage Recipe Archivist & Quantum Taste Capsule
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Perpetual sensory preservation of cultural gastronomy—molecular volatiles, umami vectors, and oral histories.
                </p>
              </div>

              {synthesisCapsuleNotice && (
                <div className="bg-cyan-950/90 border border-cyan-500 text-cyan-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  {synthesisCapsuleNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Col: Capsule List */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Archive className="w-4 h-4 text-cyan-400" />
                  Preserved Heritage Taste Capsules
                </h4>

                <div className="space-y-3">
                  {capsules.map((cap) => (
                    <div
                      key={cap.id}
                      onClick={() => setSelectedCapsule(cap)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedCapsule.id === cap.id
                          ? 'bg-cyan-950/50 border-cyan-500 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-xs font-black text-white">{cap.recipeName}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                          {cap.restorationStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{cap.culturalOriginRegion}</p>
                      <span className="text-xs text-cyan-300 font-bold block mt-1">
                        Curator: {cap.curatorImportantPlace}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Col: 6-Dimensional Taste Vector & Oral History */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 flex flex-col justify-between">
                <div>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-800">
                    <div>
                      <span className="text-xs font-black text-cyan-400 font-mono">
                        HASH: {selectedCapsule.quantumTasteSignatureHash}
                      </span>
                      <h4 className="text-lg font-black text-white mt-0.5">{selectedCapsule.recipeName}</h4>
                      <p className="text-xs text-slate-400">
                        {selectedCapsule.culturalOriginRegion} • Curated by <strong className="text-white">{selectedCapsule.curatorImportantPlace}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 block">Preservation Fidelity</span>
                      <span className="text-xl font-black text-emerald-400 font-mono">
                        {selectedCapsule.preservationFidelityPct}%
                      </span>
                    </div>
                  </div>

                  {/* 6-Dimensional Taste Vector */}
                  <div className="mt-6 space-y-4">
                    <h5 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      6-Axis Sensory Taste Vector Analysis
                    </h5>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {Object.entries(selectedCapsule.timelessTasteVector).map(([dimension, value]) => (
                        <div key={dimension} className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span className="text-slate-300 capitalize">{dimension}</span>
                            <span className="text-cyan-400 font-mono">{value} / 100</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                            <div className="h-full bg-cyan-500" style={{ width: `${value}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Oral History Archive */}
                  <div className="mt-6 p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center">
                        <Play className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">
                          Indigenous Culinary Elder Audio Oral History
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {selectedCapsule.molecularScentCompoundsCount} identified volatile aromatic compounds recorded
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsPlayingOralHistory(!isPlayingOralHistory)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-black text-white rounded-lg transition-colors"
                    >
                      {isPlayingOralHistory ? 'Pause Audio' : 'Play Narrative'}
                    </button>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-slate-800">
                  <span className="text-xs text-slate-400">
                    Heritage culinary artifact locked in perpetual quantum storage.
                  </span>
                  <button
                    onClick={() => handleArchiveTasteDish(selectedCapsule)}
                    className="w-full sm:w-auto px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
                  >
                    <UtensilsCrossed className="w-4 h-4" />
                    Reconstitute & Taste Heritage Dish
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
