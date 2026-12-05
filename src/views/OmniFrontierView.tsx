import React, { useState } from 'react';
import {
  Sparkles, Layers, Compass, Zap, Activity,
  Globe2, ShieldCheck, Heart, Clock, Truck,
  Sliders, ArrowUpRight, Flame, ChevronRight,
  RefreshCw, CheckCircle2, Box, Eye, UtensilsCrossed,
  Anchor, Wind, Cpu, Database
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS } from '../data';
import {
  INITIAL_HOLO_RESERVATIONS,
  INITIAL_VOLUMETRIC_FEEDS,
  INITIAL_NEURAL_PROFILE,
  INITIAL_AROMA_SESSION,
  INITIAL_FOOD_VAULTS,
  INITIAL_AIRSHIP_SKYPORTS,
  INITIAL_MOLECULAR_REPLICATOR
} from '../lib/commerce/omniFrontierService';
import {
  HolographicTableReservation,
  VolumetricDiningFeed,
  NeuralSynapseProfile,
  NeuroGastronomyAromaSession,
  GeothermalHydrothermalVault,
  StratosphericAirshipSkyPort,
  MolecularCuisineReplicator
} from '../types';

interface OmniFrontierViewProps {
  initialPhase?: 'phase111' | 'phase112' | 'phase113' | 'phase114' | 'phase115';
}

export const OmniFrontierView: React.FC<OmniFrontierViewProps> = ({ initialPhase = 'phase111' }) => {
  const { setActiveTab, setSelectedRestaurantId, addToCart } = useAppStore();

  const [activePhase, setActivePhase] = useState<'phase111' | 'phase112' | 'phase113' | 'phase114' | 'phase115'>(initialPhase);

  // Phase 111 State
  const [holoReservations, setHoloReservations] = useState<HolographicTableReservation[]>(INITIAL_HOLO_RESERVATIONS);
  const [volumetricFeeds] = useState<VolumetricDiningFeed[]>(INITIAL_VOLUMETRIC_FEEDS);
  const [selectedFeed, setSelectedFeed] = useState<VolumetricDiningFeed>(INITIAL_VOLUMETRIC_FEEDS[0]);
  const [activeFilterZone, setActiveFilterZone] = useState<string>('ALL');
  const [reservationNotice, setReservationNotice] = useState<string | null>(null);

  // Phase 112 State
  const [neuralProfile, setNeuralProfile] = useState<NeuralSynapseProfile>(INITIAL_NEURAL_PROFILE);
  const [aromaSession, setAromaSession] = useState<NeuroGastronomyAromaSession>(INITIAL_AROMA_SESSION);
  const [isCalibratingEEG, setIsCalibratingEEG] = useState<boolean>(false);

  // Phase 113 State
  const [vaults, setVaults] = useState<GeothermalHydrothermalVault[]>(INITIAL_FOOD_VAULTS);
  const [selectedVault, setSelectedVault] = useState<GeothermalHydrothermalVault>(INITIAL_FOOD_VAULTS[0]);
  const [isPurgingCore, setIsPurgingCore] = useState<boolean>(false);

  // Phase 114 State
  const [skyports, setSkyports] = useState<StratosphericAirshipSkyPort[]>(INITIAL_AIRSHIP_SKYPORTS);
  const [selectedSkyport, setSelectedSkyport] = useState<StratosphericAirshipSkyPort>(INITIAL_AIRSHIP_SKYPORTS[0]);
  const [isDispatchingPod, setIsDispatchingPod] = useState<boolean>(false);
  const [dispatchedPodMessage, setDispatchedPodMessage] = useState<string | null>(null);

  // Phase 115 State
  const [replicator, setReplicator] = useState<MolecularCuisineReplicator>(INITIAL_MOLECULAR_REPLICATOR);
  const [synthesisProgress, setSynthesisProgress] = useState<number>(78);
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [synthesisSuccessMessage, setSynthesisSuccessMessage] = useState<string | null>(null);

  // Important Places from DEMO_RESTAURANTS
  const importantPlaces = DEMO_RESTAURANTS;

  // Book Holographic Table
  const handleConfirmReservation = (resId: string) => {
    setHoloReservations(prev => prev.map(r => r.id === resId ? { ...r, status: 'HOLO_RESERVED' } : r));
    setReservationNotice(`Holographic Table Reservation confirmed! 3D Spatial coordinates registered.`);
    setTimeout(() => setReservationNotice(null), 4000);
  };

  // Re-calibrate Neural EEG
  const handleRecalibrateEEG = () => {
    setIsCalibratingEEG(true);
    setTimeout(() => {
      setNeuralProfile(prev => ({
        ...prev,
        eegBandAlphaRelaxation: Math.min(100, Math.floor(prev.eegBandAlphaRelaxation + (Math.random() * 10 - 5))),
        eegBandBetaFocus: Math.min(100, Math.floor(prev.eegBandBetaFocus + (Math.random() * 10 - 5))),
        synapseScoreNormalized: +(92 + Math.random() * 7).toFixed(1)
      }));
      setIsCalibratingEEG(false);
    }, 1200);
  };

  // Dispatch Sub-Orbital Drop Pod
  const handleDispatchDropPod = () => {
    setIsDispatchingPod(true);
    setTimeout(() => {
      setIsDispatchingPod(false);
      setDispatchedPodMessage(`Hypersonic Pod Pod-X7 launched from ${selectedSkyport.airshipCallsign}! Re-entry velocity Mach 4.8.`);
      setTimeout(() => setDispatchedPodMessage(null), 5000);
      setSkyports(prev => prev.map(sp => sp.id === selectedSkyport.id ? { ...sp, subOrbitalGlidePodsReady: Math.max(0, sp.subOrbitalGlidePodsReady - 1) } : sp));
    }, 1500);
  };

  // Trigger Molecular Synthesis
  const handleRunSynthesis = () => {
    setIsSynthesizing(true);
    setSynthesisProgress(10);
    const interval = setInterval(() => {
      setSynthesisProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setIsSynthesizing(false);
          setSynthesisSuccessMessage(`Dish Synthesized with 99.94% Peptide Purity! Ready for tasting.`);
          setTimeout(() => setSynthesisSuccessMessage(null), 5000);
          setReplicator(r => ({ ...r, totalSynthesizedDishes: r.totalSynthesizedDishes + 1 }));
          return 100;
        }
        return p + 15;
      });
    }, 300);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Top Banner Navigation */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  PHASES 111–115
                </span>
                <span className="text-xs font-bold text-slate-400">Omni-Frontier Bio-Synthetics</span>
              </div>
              <h1 className="text-lg md:text-xl font-black text-white tracking-tight">
                EABAY Spatial Gastronomy & Molecular Infrastructure
              </h1>
            </div>
          </div>

          {/* Quick Cross-Nav back to Home / Important Places */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-300 transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              Important Places (Home)
            </button>
            <button
              onClick={() => setActiveTab('watch')}
              className="px-3.5 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-xs font-black text-rose-300 transition-colors flex items-center gap-1.5 border border-rose-500/30"
            >
              <Eye className="w-3.5 h-3.5 text-rose-400" />
              5-Part Watch Hub
            </button>
            <button
              onClick={() => setActiveTab('cosmos_interstellar')}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/80 text-xs font-black text-indigo-300 transition-colors flex items-center gap-1.5 border border-indigo-500/30"
            >
              <Globe2 className="w-3.5 h-3.5 text-indigo-400" />
              Cosmos 105
            </button>
            <button
              onClick={() => setActiveTab('quantum_civilization')}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/80 text-xs font-black text-cyan-300 transition-colors flex items-center gap-1.5 border border-cyan-500/30"
            >
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Quantum 120
            </button>
          </div>
        </div>

        {/* 5-Phase Tab Selector */}
        <div className="max-w-7xl mx-auto mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setActivePhase('phase111')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase111'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Holographic Tables & 3D Places</span>
          </button>

          <button
            onClick={() => setActivePhase('phase112')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase112'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Neural & Biometric Synapse</span>
          </button>

          <button
            onClick={() => setActivePhase('phase113')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase113'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Geothermal Food Vaults</span>
          </button>

          <button
            onClick={() => setActivePhase('phase114')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase114'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Wind className="w-4 h-4" />
            <span>Stratospheric Airship Sky-Ports</span>
          </button>

          <button
            onClick={() => setActivePhase('phase115')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase115'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Molecular Cuisine Replicator</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">

        {/* ======================================================== */}
        {/* PROMINENT IMPORTANT PLACES SPOTLIGHT BANNER */}
        {/* ======================================================== */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Preserved & Integrated High-Priority Feature
              </div>
              <h2 className="text-2xl font-black text-white mt-1">
                Important Places & Signature Restaurants
              </h2>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                Every phase (111–115) integrates directly with your key venues, including real-time photogrammetry feeds, volumetric tables, and hypersonic delivery corridors.
              </p>
            </div>

            <button
              onClick={() => setActiveTab('home')}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-sm flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 shrink-0"
            >
              <span>Explore All Important Places</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Carousel / Grid of Important Places */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {importantPlaces.slice(0, 4).map((place) => (
              <div
                key={place.id}
                onClick={() => {
                  setSelectedRestaurantId(place.id);
                  setActiveTab('food');
                }}
                className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-3 flex items-center gap-3 cursor-pointer group transition-all"
              >
                <img
                  src={place.coverUrl}
                  alt={place.name}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-700 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-white truncate group-hover:text-emerald-400 transition-colors">
                    {place.name}
                  </div>
                  <div className="text-[11px] font-bold text-slate-400">
                    ★ {place.rating} • {place.cuisine[0]}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> {place.deliveryTimeMin}-{place.deliveryTimeMax} min
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* ======================================================== */}
        {/* PHASE 111: Holographic Spatial Table Reservation & Volumetric Dining Feeds */}
        {/* ======================================================== */}
        {activePhase === 'phase111' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-black text-emerald-400 tracking-wider uppercase">
                  Module
                </span>
                <h3 className="text-2xl font-black text-white">
                  Holographic Spatial Table Reservation & Volumetric Plating Feeds
                </h3>
                <p className="text-sm text-slate-400">
                  Inspect signature restaurants with millimetric photogrammetry scans, preview chef plating in full 3D voxels, and lock interactive tables.
                </p>
              </div>

              {reservationNotice && (
                <div className="px-4 py-2 bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {reservationNotice}
                </div>
              )}
            </div>

            {/* Volumetric Feeds & Active 3D Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Main Volumetric 3D Screen */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[420px]">
                <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${selectedFeed.photogrammetryModelUrl})` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />

                {/* Top HUD */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-black flex items-center gap-1.5">
                      <Box className="w-3.5 h-3.5" />
                      3D VOXEL STREAM: {selectedFeed.voxelDensityMillions}M VOXELS
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-400 text-xs font-black flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {selectedFeed.currentViewerCount} VIEWERS
                    </span>
                  </div>

                  <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800/80 px-2 py-1 rounded">
                    PLATING LATENCY: 14ms
                  </span>
                </div>

                {/* Center Graphic */}
                <div className="relative z-10 text-center my-8">
                  <div className="inline-block p-4 rounded-full bg-emerald-500/10 border border-emerald-500/30 mb-3 animate-pulse">
                    <Layers className="w-10 h-10 text-emerald-400" />
                  </div>
                  <h4 className="text-2xl font-black text-white">{selectedFeed.dishName}</h4>
                  <p className="text-sm font-bold text-emerald-400 mt-1">
                    {selectedFeed.restaurantName} • Plated live by {selectedFeed.chefName}
                  </p>
                </div>

                {/* Bottom Bar Controls */}
                <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
                  <div>
                    <span className="text-xs text-slate-400 block">Menu Price (Instant Holographic Pre-Order)</span>
                    <span className="text-2xl font-black text-white">${selectedFeed.priceUsd.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button
                      onClick={() => {
                        addToCart({
                          id: `cart-holo-${selectedFeed.id}`,
                          restaurantId: selectedFeed.restaurantId,
                          itemType: 'FOOD',
                          quantity: 1,
                          itemTotal: selectedFeed.priceUsd,
                          menuItem: {
                            id: `menu-holo-${selectedFeed.id}`,
                            restaurantId: selectedFeed.restaurantId,
                            name: selectedFeed.dishName,
                            description: `Live 3D Volumetric dish from ${selectedFeed.restaurantName} plated by ${selectedFeed.chefName}`,
                            price: selectedFeed.priceUsd,
                            imageUrl: selectedFeed.photogrammetryModelUrl,
                            category: selectedFeed.cuisineCategory,
                            isAvailable: true
                          }
                        });
                        setReservationNotice(`Added ${selectedFeed.dishName} to your EABAY Tray!`);
                        setTimeout(() => setReservationNotice(null), 3000);
                      }}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center justify-center gap-2"
                    >
                      <UtensilsCrossed className="w-4 h-4" />
                      Add Dish to Cart
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRestaurantId(selectedFeed.restaurantId);
                        setActiveTab('food');
                      }}
                      className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-xl text-xs transition-all flex items-center justify-center gap-2 border border-slate-700"
                    >
                      View Place Details
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Col: Feed Selector List */}
              <div className="space-y-3">
                <h4 className="text-sm font-black text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Live Volumetric Plating Feeds
                </h4>
                {volumetricFeeds.map(feed => (
                  <div
                    key={feed.id}
                    onClick={() => setSelectedFeed(feed)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      selectedFeed.id === feed.id
                        ? 'bg-slate-900 border-emerald-500 shadow-lg shadow-emerald-500/10'
                        : 'bg-slate-900/50 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400 mb-1">
                      <span>{feed.cuisineCategory}</span>
                      <span className="text-emerald-400 font-mono">{feed.voxelDensityMillions}M voxels</span>
                    </div>
                    <div className="font-black text-sm text-white">{feed.dishName}</div>
                    <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
                      <span>{feed.restaurantName}</span>
                      <span className="font-bold text-white">${feed.priceUsd.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Spatial Table Reservations */}
            <div className="space-y-4 pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h4 className="text-lg font-black text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-400" />
                  Holographic Spatial Table Reservations for Important Places
                </h4>

                <div className="flex items-center gap-2">
                  {['ALL', 'ATRIUM_WATERFALL', 'CHEF_COUNTER_VIP', 'OBSERVATORY_DOME'].map(zone => (
                    <button
                      key={zone}
                      onClick={() => setActiveFilterZone(zone)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                        activeFilterZone === zone
                          ? 'bg-emerald-500 text-slate-950 font-black'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {zone.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {holoReservations
                  .filter(r => activeFilterZone === 'ALL' || r.seatingZone === activeFilterZone)
                  .map(res => (
                    <div key={res.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-3">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                            {res.seatingZone.replace('_', ' ')}
                          </span>
                          <span className={`px-2 py-0.5 rounded font-black text-[11px] ${
                            res.status === 'HOLO_RESERVED'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}>
                            {res.status}
                          </span>
                        </div>

                        <h5 className="font-black text-lg text-white">{res.tableNumber}</h5>
                        <p className="text-xs font-bold text-emerald-400">{res.restaurantName}</p>

                        <div className="mt-4 space-y-2 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Slot:</span>
                            <span className="font-bold">{res.reservationTimeSlot}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Spatial Coords:</span>
                            <span className="font-mono">({res.spatialCoordinates.x}, {res.spatialCoordinates.y}, {res.spatialCoordinates.z})</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Pre-Order:</span>
                            <span className="font-bold text-slate-200 truncate max-w-[160px]">{res.signatureDishPreOrdered || 'None'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">AR Sightlines:</span>
                            <span className="text-emerald-400 font-bold">3D Verified</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-slate-400 block">Deposit:</span>
                          <span className="text-sm font-black text-white">${res.depositAmountUsd.toFixed(2)}</span>
                        </div>
                        <button
                          onClick={() => handleConfirmReservation(res.id)}
                          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl transition-all"
                        >
                          {res.status === 'HOLO_RESERVED' ? 'Re-confirm Seat' : 'Lock 3D Table'}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 112: Neural & Biometric Sensory Synapse Flavor Synthesizer */}
        {/* ======================================================== */}
        {activePhase === 'phase112' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-black text-emerald-400 tracking-wider uppercase">
                  Module
                </span>
                <h3 className="text-2xl font-black text-white">
                  Neural & Biometric Sensory Synapse Flavor Synthesizer
                </h3>
                <p className="text-sm text-slate-400">
                  Decodes EEG mental state and blood glucose pacing to automatically balance umami, acid, and aroma profiles with dishes from Important Places.
                </p>
              </div>

              <button
                onClick={handleRecalibrateEEG}
                disabled={isCalibratingEEG}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isCalibratingEEG ? 'animate-spin' : ''}`} />
                {isCalibratingEEG ? 'Reading Synapse Bands...' : 'Re-Calibrate EEG Sensor'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* EEG Bands Visualizer */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Real-Time EEG Neuro-Bands
                  </h4>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    Sync: {neuralProfile.synapseScoreNormalized}%
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-400">Alpha Band (Relaxation & Dining Calm)</span>
                      <span className="text-emerald-400">{neuralProfile.eegBandAlphaRelaxation}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${neuralProfile.eegBandAlphaRelaxation}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-400">Beta Band (Sensory Focus & Alertness)</span>
                      <span className="text-cyan-400">{neuralProfile.eegBandBetaFocus}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${neuralProfile.eegBandBetaFocus}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-slate-400">Theta Band (Deep Satiety & Harmonic Flow)</span>
                      <span className="text-indigo-400">{neuralProfile.eegBandThetaDeepCalm}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${neuralProfile.eegBandThetaDeepCalm}%` }} />
                    </div>
                  </div>
                </div>

                {/* Metabolic Window */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-bold">Circadian Pacing:</span>
                    <span className="text-emerald-400 font-bold">ACTIVE (Optimal Metabolic Window)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-bold">Target Glucose Window:</span>
                    <span className="font-mono text-slate-300">{neuralProfile.bloodGlucoseTargetWindowMgDl.min} - {neuralProfile.bloodGlucoseTargetWindowMgDl.max} mg/dL</span>
                  </div>
                </div>
              </div>

              {/* Flavor Profile Sliders */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  Dynamic Palate Bio-Matching
                </h4>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-400">Umami Affinity Index</span>
                      <span className="text-white">{neuralProfile.umamiAffinityPct}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={neuralProfile.umamiAffinityPct}
                      onChange={(e) => setNeuralProfile({ ...neuralProfile, umamiAffinityPct: Number(e.target.value) })}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-400">Sweetness Sensitivity Pacing</span>
                      <span className="text-white">{neuralProfile.sweetnessSensitivityPct}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={neuralProfile.sweetnessSensitivityPct}
                      onChange={(e) => setNeuralProfile({ ...neuralProfile, sweetnessSensitivityPct: Number(e.target.value) })}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-400">Acid & Crispness Preference</span>
                      <span className="text-white">{neuralProfile.acidCrispnessPreferencePct}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={neuralProfile.acidCrispnessPreferencePct}
                      onChange={(e) => setNeuralProfile({ ...neuralProfile, acidCrispnessPreferencePct: Number(e.target.value) })}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>

                <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-xs text-emerald-300">
                  Capsaicin Heat Tolerance calibrated to {neuralProfile.spicyThresholdScoville.toLocaleString()} SHU (Mitmita & Awaze optimized).
                </div>
              </div>

              {/* Recommended Dish from Important Place */}
              <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-emerald-500/40 rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/20">
                    SYNAPSE-ALIGNED MATCH
                  </span>
                  <h4 className="text-xl font-black text-white mt-3">
                    {neuralProfile.recommendedImportantDish}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Direct from <span className="text-emerald-400 font-bold">{neuralProfile.recommendedPlaceName}</span>
                  </p>

                  <div className="mt-4 p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Active Aroma Compound:</span>
                      <span className="font-bold text-white">{aromaSession.diffusedAromaCompound}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Bio-Harmonic:</span>
                      <span className="font-mono text-emerald-400">{aromaSession.activeBioHarmonicFrequencyHz} Hz</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 mt-6 flex gap-3">
                  <button
                    onClick={() => {
                      setSelectedRestaurantId(neuralProfile.recommendedPlaceId);
                      setActiveTab('food');
                    }}
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Order from Place</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 113: Deep Earth Geothermal & Sub-Oceanic Hydrothermal Food Vaults */}
        {/* ======================================================== */}
        {activePhase === 'phase113' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-black text-emerald-400 tracking-wider uppercase">
                  Module
                </span>
                <h3 className="text-2xl font-black text-white">
                  Deep Earth Geothermal & Sub-Oceanic Hydrothermal Food Vaults
                </h3>
                <p className="text-sm text-slate-400">
                  Sub-crustal subterranean vaults preserving heirloom agriculture and feeding geothermal nutrients to the kitchens of Important Places.
                </p>
              </div>

              <button
                onClick={() => {
                  setIsPurgingCore(true);
                  setTimeout(() => {
                    setIsPurgingCore(false);
                    setVaults(v => v.map(vt => vt.id === selectedVault.id ? { ...vt, hydrothermalTurbinePowerKw: vt.hydrothermalTurbinePowerKw + 150 } : vt));
                  }, 1200);
                }}
                disabled={isPurgingCore}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-2"
              >
                <Flame className={`w-4 h-4 ${isPurgingCore ? 'animate-bounce' : ''}`} />
                {isPurgingCore ? 'Optimizing Geothermal Turbine...' : 'Tune Geothermal Cycle'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {vaults.map(vault => (
                <div
                  key={vault.id}
                  onClick={() => setSelectedVault(vault)}
                  className={`p-6 rounded-3xl border cursor-pointer transition-all ${
                    selectedVault.id === vault.id
                      ? 'bg-slate-900 border-emerald-500 shadow-xl shadow-emerald-500/10'
                      : 'bg-slate-900/60 border-slate-800 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-black text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                      {vault.vaultCode}
                    </span>
                    <span className="text-xs font-black text-slate-300">
                      {vault.preservationStatus}
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-white">{vault.facilityName}</h4>
                  <p className="text-xs text-slate-400 mt-1">{vault.locationRegion}</p>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block">Depth</span>
                      <span className="text-white font-mono font-bold">{vault.depthMeters.toLocaleString()} m</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block">Thermal Gradient</span>
                      <span className="text-emerald-400 font-mono font-bold">{vault.thermalGradientCelsius}°C</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block">Heirloom Crops</span>
                      <span className="text-white font-mono font-bold">{vault.storedHeirloomCropsCount.toLocaleString()}</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block">Power Gen</span>
                      <span className="text-cyan-400 font-mono font-bold">{vault.hydrothermalTurbinePowerKw} kW</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 text-xs">
                    <span className="text-slate-500 block mb-1">Supplied Important Places:</span>
                    <div className="flex flex-wrap gap-1">
                      {vault.associatedImportantPlaces.map(place => (
                        <span key={place} className="px-2 py-0.5 bg-slate-800 text-slate-200 rounded font-bold text-[10px]">
                          {place}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 114: Stratospheric High-Altitude Solar Airship Sky-Ports */}
        {/* ======================================================== */}
        {activePhase === 'phase114' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-black text-emerald-400 tracking-wider uppercase">
                  Module
                </span>
                <h3 className="text-2xl font-black text-white">
                  Stratospheric High-Altitude Solar Airship Sky-Ports & Sub-Orbital Drop Pods
                </h3>
                <p className="text-sm text-slate-400">
                  Global 30-minute hot delivery connecting continent-spanning Important Places via hypersonic sub-orbital glide pods.
                </p>
              </div>

              {dispatchedPodMessage && (
                <div className="px-4 py-2 bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {dispatchedPodMessage}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Skyports List */}
              <div className="space-y-4">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Wind className="w-4 h-4 text-emerald-400" />
                  Active Stratospheric Fleet
                </h4>
                {skyports.map(sp => (
                  <div
                    key={sp.id}
                    onClick={() => setSelectedSkyport(sp)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      selectedSkyport.id === sp.id
                        ? 'bg-slate-900 border-emerald-500 shadow-lg shadow-emerald-500/10'
                        : 'bg-slate-900/50 border-slate-800 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-black text-emerald-400">{sp.airshipCallsign}</span>
                      <span className="text-[11px] font-bold text-slate-400">{sp.dockingStatus}</span>
                    </div>
                    <div className="text-sm font-black text-white">Altitude: {sp.currentAltitudeKm} km (Stratosphere)</div>
                    <div className="text-xs text-slate-400 mt-2 flex justify-between">
                      <span>Solar: {sp.solarArrayOutputKw} kW</span>
                      <span className="text-emerald-400 font-bold">{sp.subOrbitalGlidePodsReady} Pods Ready</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Main Corridors & Dispatch Screen */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xl font-black text-white">{selectedSkyport.airshipCallsign} Delivery Hub</h4>
                    <p className="text-xs text-slate-400">Point-to-point hypersonic trajectory corridors for fresh restaurant deliveries</p>
                  </div>

                  <button
                    onClick={handleDispatchDropPod}
                    disabled={isDispatchingPod || selectedSkyport.subOrbitalGlidePodsReady === 0}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                  >
                    <Zap className={`w-4 h-4 ${isDispatchingPod ? 'animate-bounce' : ''}`} />
                    {isDispatchingPod ? 'Re-entry Trajectory Calculated...' : 'Launch Sub-Orbital Drop Pod'}
                  </button>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-black text-slate-300 uppercase tracking-wider block">
                    Active Hypersonic Corridors
                  </span>
                  {selectedSkyport.activeGlobalDeliveryCorridors.map((c, idx) => (
                    <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-black text-sm text-white flex items-center gap-2">
                          <span>{c.originCity}</span>
                          <span className="text-emerald-400">➔</span>
                          <span>{c.destinationCity}</span>
                        </div>
                        <span className="text-xs text-slate-400 mt-0.5 block">Re-entry Thermal Shield Locked • Freshness Preserved</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs">
                        <div className="text-right">
                          <span className="text-slate-500 block">Flight Time</span>
                          <span className="font-mono font-black text-emerald-400 text-sm">{c.flightMinutes} min</span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-500 block">Speed</span>
                          <span className="font-mono font-black text-cyan-400 text-sm">Mach {c.machVelocity}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 115: Universal Bio-Synthetic Molecular Cuisine Synthesizer */}
        {/* ======================================================== */}
        {activePhase === 'phase115' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-black text-emerald-400 tracking-wider uppercase">
                  Module
                </span>
                <h3 className="text-2xl font-black text-white">
                  Universal Bio-Synthetic Molecular Cuisine Synthesizer & Nanoscale Replicator
                </h3>
                <p className="text-sm text-slate-400">
                  Atom-by-atom peptide folding replicating legendary recipes from historic Important Places with zero cell waste.
                </p>
              </div>

              {synthesisSuccessMessage && (
                <div className="px-4 py-2 bg-emerald-500/20 border border-emerald-500 text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {synthesisSuccessMessage}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 cols: Active Synthesis Chamber */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-emerald-400">{replicator.replicatorModel}</span>
                    <h4 className="text-xl font-black text-white mt-1">Nanoscale Peptide Printing Chamber</h4>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-mono font-black rounded-lg border border-emerald-500/30">
                    Resolution: {replicator.atomicResolutionNanometers} nm
                  </span>
                </div>

                {replicator.activeSynthesizingRecipe && (
                  <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Vintage Archive Synthesis
                        </span>
                        <div className="text-lg font-black text-white">
                          {replicator.activeSynthesizingRecipe.recipeName}
                        </div>
                        <div className="text-xs text-emerald-400 font-bold">
                          Origin: {replicator.activeSynthesizingRecipe.originImportantPlace} ({replicator.activeSynthesizingRecipe.historicOriginYear})
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-slate-500 block">Nutritional Purity</span>
                        <span className="text-sm font-mono font-black text-white">
                          {replicator.activeSynthesizingRecipe.nutritionalPurityPct}%
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-slate-400">Synthesis Progress</span>
                        <span className="text-emerald-400 font-mono">{synthesisProgress}%</span>
                      </div>
                      <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
                          style={{ width: `${synthesisProgress}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-between items-center">
                      <span className="text-xs text-slate-400">Zero cell waste verified • 100% bio-organic peptides</span>
                      <button
                        onClick={handleRunSynthesis}
                        disabled={isSynthesizing}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 text-slate-950 font-black text-xs rounded-xl transition-all flex items-center gap-2"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSynthesizing ? 'animate-spin' : ''}`} />
                        {isSynthesizing ? 'Printing Peptides...' : 'Synthesize Fresh Plate'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-xs block">Total Synthesized</span>
                    <span className="text-lg font-black text-white font-mono">{replicator.totalSynthesizedDishes.toLocaleString()}</span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-xs block">Bio-Matrix Fill</span>
                    <span className="text-lg font-black text-emerald-400 font-mono">{replicator.peptideBioMatrixLevelPct}%</span>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <span className="text-slate-500 text-xs block">Energy Efficiency</span>
                    <span className="text-lg font-black text-cyan-400 font-mono">{replicator.systemPowerEfficiencyKwPerKg} kW/kg</span>
                  </div>
                </div>
              </div>

              {/* Right Col: Amino Acid Cartridges */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" />
                  Amino-Acid & Bio-Matrix Cartridges
                </h4>

                <div className="space-y-3">
                  {replicator.aminoAcidCartridges.map((cart, idx) => (
                    <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-slate-300">{cart.compound}</span>
                        <span className="text-emerald-400 font-mono">{cart.fillPct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${cart.fillPct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
