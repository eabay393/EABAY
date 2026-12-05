import React, { useState } from 'react';
import {
  Sparkles, Layers, Compass, Zap, Activity,
  Globe2, ShieldCheck, Heart, Clock, Truck,
  Sliders, ArrowUpRight, Flame, ChevronRight,
  RefreshCw, CheckCircle2, Box, Eye, UtensilsCrossed,
  Anchor, Wind, Cpu, Database, Atom, Dna, Radio,
  Leaf, Archive, Droplet, Shield, Gauge, Waves
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS } from '../data';
import {
  INITIAL_TECTONIC_STATIONS,
  INITIAL_WATER_HARVESTERS,
  INITIAL_GEOTHERMAL_WELLHEADS,
  INITIAL_KELP_REFINERIES,
  INITIAL_GRAVITATIONAL_CHRONOMETERS
} from '../lib/commerce/planetaryHorizonService';
import {
  TectonicResonanceShieldStation,
  AtmosphericNanotubeWaterHarvester,
  SupercriticalGeothermalWellhead,
  OceanKelpBioRefineryPlatform,
  RelativisticGravitationalChronometer
} from '../types';

interface PlanetaryHorizonViewProps {
  initialPhase?: 'phase121' | 'phase122' | 'phase123' | 'phase124' | 'phase125';
}

export const PlanetaryHorizonView: React.FC<PlanetaryHorizonViewProps> = ({ initialPhase = 'phase121' }) => {
  const { setActiveTab, setSelectedRestaurantId } = useAppStore();

  const [activePhase, setActivePhase] = useState<'phase121' | 'phase122' | 'phase123' | 'phase124' | 'phase125'>(initialPhase);

  // Phase 121 (Tectonic Resonance)
  const [tectonicStations, setTectonicStations] = useState<TectonicResonanceShieldStation[]>(INITIAL_TECTONIC_STATIONS);
  const [selectedStation, setSelectedStation] = useState<TectonicResonanceShieldStation>(INITIAL_TECTONIC_STATIONS[0]);
  const [isDamping, setIsDamping] = useState<boolean>(false);
  const [dampingNotice, setDampingNotice] = useState<string | null>(null);

  // Phase 122 (Water Harvesters)
  const [harvesters, setHarvesters] = useState<AtmosphericNanotubeWaterHarvester[]>(INITIAL_WATER_HARVESTERS);
  const [selectedHarvester, setSelectedHarvester] = useState<AtmosphericNanotubeWaterHarvester>(INITIAL_WATER_HARVESTERS[0]);
  const [isDispensingPureWater, setIsDispensingPureWater] = useState<boolean>(false);
  const [waterNotice, setWaterNotice] = useState<string | null>(null);

  // Phase 123 (Supercritical Geothermal)
  const [wellheads, setWellheads] = useState<SupercriticalGeothermalWellhead[]>(INITIAL_GEOTHERMAL_WELLHEADS);
  const [selectedWellhead, setSelectedWellhead] = useState<SupercriticalGeothermalWellhead>(INITIAL_GEOTHERMAL_WELLHEADS[0]);
  const [isTurbineOverdrive, setIsTurbineOverdrive] = useState<boolean>(false);
  const [energyNotice, setEnergyNotice] = useState<string | null>(null);

  // Phase 124 (Ocean Kelp Bio-Refinery)
  const [refineries, setRefineries] = useState<OceanKelpBioRefineryPlatform[]>(INITIAL_KELP_REFINERIES);
  const [selectedRefinery, setSelectedRefinery] = useState<OceanKelpBioRefineryPlatform>(INITIAL_KELP_REFINERIES[0]);
  const [isGeneratingBioPack, setIsGeneratingBioPack] = useState<boolean>(false);
  const [kelpNotice, setKelpNotice] = useState<string | null>(null);

  // Phase 125 (Gravitational Wave Chronometer)
  const [chronometers, setChronometers] = useState<RelativisticGravitationalChronometer[]>(INITIAL_GRAVITATIONAL_CHRONOMETERS);
  const [selectedChrono, setSelectedChrono] = useState<RelativisticGravitationalChronometer>(INITIAL_GRAVITATIONAL_CHRONOMETERS[0]);
  const [isSyncingLIGO, setIsSyncingLIGO] = useState<boolean>(false);
  const [chronoNotice, setChronoNotice] = useState<string | null>(null);

  // Handlers
  const handleTriggerHarmonicPulse = () => {
    setIsDamping(true);
    setTimeout(() => {
      setTectonicStations(prev =>
        prev.map(s =>
          s.id === selectedStation.id
            ? { ...s, tectonicStressIndex: 0.05, shieldIntegrityPct: 100.0, dissipatedMegaJoules: s.dissipatedMegaJoules + 250000 }
            : s
        )
      );
      setSelectedStation(s => ({
        ...s,
        tectonicStressIndex: 0.05,
        shieldIntegrityPct: 100.0,
        dissipatedMegaJoules: s.dissipatedMegaJoules + 250000
      }));
      setIsDamping(false);
      setDampingNotice(`Harmonic anti-resonance pulse locked! Seismic stress index reduced to 0.05 for ${selectedStation.shieldedImportantPlace}.`);
      setTimeout(() => setDampingNotice(null), 4500);
    }, 1000);
  };

  const handleDispenseNanotubeWater = () => {
    setIsDispensingPureWater(true);
    setTimeout(() => {
      setHarvesters(prev =>
        prev.map(h =>
          h.id === selectedHarvester.id
            ? { ...h, dailyYieldLiters: h.dailyYieldLiters + 5000 }
            : h
        )
      );
      setSelectedHarvester(h => ({ ...h, dailyYieldLiters: h.dailyYieldLiters + 5000 }));
      setIsDispensingPureWater(false);
      setWaterNotice(`Ultra-pure 99.9999% atmospheric mineral water dispatched to ${selectedHarvester.servicedImportantPlace}!`);
      setTimeout(() => setWaterNotice(null), 4500);
    }, 900);
  };

  const handleBoostTurbinePower = () => {
    setIsTurbineOverdrive(true);
    setTimeout(() => {
      setWellheads(prev =>
        prev.map(w =>
          w.id === selectedWellhead.id
            ? { ...w, megawattOutputCapacity: w.megawattOutputCapacity + 50, currentTurbineLoadPct: 98.5, gridInjectionStatus: 'PEAK_COMMERCE_BOOST' }
            : w
        )
      );
      setSelectedWellhead(w => ({
        ...w,
        megawattOutputCapacity: w.megawattOutputCapacity + 50,
        currentTurbineLoadPct: 98.5,
        gridInjectionStatus: 'PEAK_COMMERCE_BOOST'
      }));
      setIsTurbineOverdrive(false);
      setEnergyNotice(`Supercritical magma turbine surged to ${selectedWellhead.megawattOutputCapacity + 50} MW closed-loop power for ${selectedWellhead.poweredImportantPlace}!`);
      setTimeout(() => setEnergyNotice(null), 4500);
    }, 950);
  };

  const handleRefineBioPackaging = () => {
    setIsGeneratingBioPack(true);
    setTimeout(() => {
      setRefineries(prev =>
        prev.map(r =>
          r.id === selectedRefinery.id
            ? { ...r, dailyBioPlasticPackagingYieldKg: r.dailyBioPlasticPackagingYieldKg + 800 }
            : r
        )
      );
      setSelectedRefinery(r => ({
        ...r,
        dailyBioPlasticPackagingYieldKg: r.dailyBioPlasticPackagingYieldKg + 800
      }));
      setIsGeneratingBioPack(false);
      setKelpNotice(`800 kg edible kelp zero-waste containers manufactured for ${selectedRefinery.supplyingImportantPlace} deliveries!`);
      setTimeout(() => setKelpNotice(null), 4500);
    }, 1000);
  };

  const handleSyncGravitationalHorizon = () => {
    setIsSyncingLIGO(true);
    setTimeout(() => {
      setChronometers(prev =>
        prev.map(c =>
          c.id === selectedChrono.id
            ? { ...c, relativisticTimeDilationDriftPicoSeconds: 0.0001, quantumConsensusBlockHeight: c.quantumConsensusBlockHeight + 1, validatedUniversalTransactionsCount: c.validatedUniversalTransactionsCount + 4500 }
            : c
        )
      );
      setSelectedChrono(c => ({
        ...c,
        relativisticTimeDilationDriftPicoSeconds: 0.0001,
        quantumConsensusBlockHeight: c.quantumConsensusBlockHeight + 1,
        validatedUniversalTransactionsCount: c.validatedUniversalTransactionsCount + 4500
      }));
      setIsSyncingLIGO(false);
      setChronoNotice(`Gravitational wave strain metric synchronized across relativistic frames for ${selectedChrono.synchronizedImportantPlace}!`);
      setTimeout(() => setChronoNotice(null), 4500);
    }, 1100);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Top Banner Navigation */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
              <Globe2 className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-amber-400 uppercase bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                  PHASES 121–125
                </span>
                <span className="text-xs font-bold text-slate-400">Planetary Horizon & Deep Civilization</span>
              </div>
              <h1 className="text-lg md:text-xl font-black text-white tracking-tight">
                EABAY Planetary Horizon Tectonic & Relativistic Infrastructure
              </h1>
            </div>
          </div>

          {/* Cross Nav */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-300 transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              Important Places (Home)
            </button>
            <button
              onClick={() => setActiveTab('quantum_civilization')}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/80 text-xs font-black text-cyan-300 transition-colors flex items-center gap-1.5 border border-cyan-500/30"
            >
              <Atom className="w-3.5 h-3.5 text-cyan-400" />
              Quantum 120
            </button>
            <button
              onClick={() => setActiveTab('omni_frontier')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/80 text-xs font-black text-emerald-300 transition-colors flex items-center gap-1.5 border border-emerald-500/30"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Omni-Bio 115
            </button>
            <button
              onClick={() => setActiveTab('african_delivery')}
              className="px-3.5 py-1.5 rounded-xl bg-teal-950/60 hover:bg-teal-900/80 text-xs font-black text-teal-300 transition-colors flex items-center gap-1.5 border border-teal-500/30"
            >
              <Truck className="w-3.5 h-3.5 text-teal-400" />
              Africa 130
            </button>
          </div>
        </div>
      </div>

      {/* Phase Selector Tabs */}
      <div className="bg-slate-900/40 border-b border-slate-800/80 px-4 py-2.5 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-2 min-w-max">
          <button
            onClick={() => setActivePhase('phase121')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase121'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Tectonic Seismic Shield</span>
          </button>

          <button
            onClick={() => setActivePhase('phase122')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase122'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Droplet className="w-4 h-4" />
            <span>Atmospheric Water Condensers</span>
          </button>

          <button
            onClick={() => setActivePhase('phase123')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase123'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Supercritical Geothermal Magma</span>
          </button>

          <button
            onClick={() => setActivePhase('phase124')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase124'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Waves className="w-4 h-4" />
            <span>Ocean Kelp Bio-Refineries</span>
          </button>

          <button
            onClick={() => setActivePhase('phase125')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase125'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Gauge className="w-4 h-4" />
            <span>Relativistic Chronometer</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">

        {/* ======================================================== */}
        {/* IMPORTANT PLACES & SIGNATURE RESTAURANTS ANCHOR */}
        {/* ======================================================== */}
        <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                Never Skipped: Vital Signature Locations Anchor
              </div>
              <h2 className="text-2xl font-black text-white mt-1">
                Important Places & Signature Restaurants
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl font-medium">
                Phases 121 through 125 guarantee planetary seismic stability, endless pure nanotube water, 
                supercritical geothermal power, and relativistic clock locking for these community anchors:
              </p>
            </div>

            <button
              onClick={() => setActiveTab('home')}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2 shrink-0"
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
                className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 transition-all hover:scale-[1.02] flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={place.logoUrl}
                      alt={place.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700 group-hover:border-amber-400 transition-colors"
                    />
                    <div>
                      <h4 className="font-black text-white text-sm group-hover:text-amber-400 transition-colors leading-tight">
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
                    className="flex-1 py-1.5 bg-amber-950/80 hover:bg-amber-900 border border-amber-500/40 text-amber-300 font-black text-xs rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Order Now</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedStation(s => ({ ...s, shieldedImportantPlace: `${place.name} (Direct Tectonic Lock)` }));
                      setActivePhase('phase121');
                    }}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                    title="Audit Tectonic Shield"
                  >
                    <Shield className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ======================================================== */}
        {/* PHASE 121: Planetary Geo-Resonance Seismic Damping */}
        {/* ======================================================== */}
        {activePhase === 'phase121' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-amber-400 uppercase">
                  PHASE 121
                </span>
                <h3 className="text-2xl font-black text-white">
                  Planetary Geo-Resonance Seismic Damping & Infrastructure Tectonic Shield
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Neutralizing tectonic stresses via Schumann harmonic counter-oscillation protecting all commercial hubs.
                </p>
              </div>

              {dampingNotice && (
                <div className="bg-amber-950/90 border border-amber-500 text-amber-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 animate-bounce">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  {dampingNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {tectonicStations.map((station) => (
                <div
                  key={station.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedStation.id === station.id ? 'border-amber-500 shadow-xl shadow-amber-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500/30 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-amber-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black">
                        {station.activeDampingStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{station.stationName}</h4>
                      <span className="text-xs text-slate-400 block mt-1">{station.faultLineZone}</span>
                      <span className="text-xs text-amber-400 font-bold block mt-0.5">
                        Shielding: {station.shieldedImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Harmonic Frequency:</span>
                        <span className="text-amber-400 font-bold">{station.harmonicDampingFrequencyHz} Hz</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Piezo Efficiency:</span>
                        <span className="text-emerald-400">{station.piezoElectricAbsorptionEfficiencyPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Tectonic Stress Index:</span>
                        <span className="text-white font-bold">{station.tectonicStressIndex}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Stability Radius:</span>
                        <span className="text-slate-300">{station.surroundingStabilityRadiusKm} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Energy Dissipated:</span>
                        <span className="text-cyan-400 font-bold">{(station.dissipatedMegaJoules / 1000000).toFixed(2)} TJ</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedStation(station);
                        handleTriggerHarmonicPulse();
                      }}
                      disabled={isDamping}
                      className="w-full py-2 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      Engage Harmonic Damping Wave
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 122: Atmospheric Water Nanotube Condensation */}
        {/* ======================================================== */}
        {activePhase === 'phase122' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-amber-400 uppercase">
                  PHASE 122
                </span>
                <h3 className="text-2xl font-black text-white">
                  Atmospheric-Water Nanotube Condensation & Solar Desalination Harvesters
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Extracting ultra-pure mineralized culinary water directly from atmospheric vapor at molecular scale.
                </p>
              </div>

              {waterNotice && (
                <div className="bg-amber-950/90 border border-amber-500 text-amber-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  {waterNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {harvesters.map((harvester) => (
                <div
                  key={harvester.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedHarvester.id === harvester.id ? 'border-amber-500 shadow-xl shadow-amber-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center">
                        <Droplet className="w-5 h-5 text-cyan-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black">
                        {harvester.dispenseStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{harvester.harvesterName}</h4>
                      <span className="text-xs text-slate-400 block mt-1">{harvester.deploymentLocation}</span>
                      <span className="text-xs text-cyan-400 font-bold block mt-0.5">
                        Servicing: {harvester.servicedImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Daily Water Yield:</span>
                        <span className="text-cyan-400 font-bold">{harvester.dailyYieldLiters.toLocaleString()} L</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Formula:</span>
                        <span className="text-white">{harvester.mineralizationFormula}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Purity Level:</span>
                        <span className="text-emerald-400 font-bold">{harvester.filtrationPurityPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Reservoir Level:</span>
                        <span className="text-amber-400 font-bold">{harvester.storageReservoirLevelPct}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedHarvester(harvester);
                        handleDispenseNanotubeWater();
                      }}
                      disabled={isDispensingPureWater}
                      className="w-full py-2 bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Droplet className="w-3.5 h-3.5" />
                      Dispatch Fresh Water Inflow
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 123: Sub-Crustal Magma Geothermal Power Tap */}
        {/* ======================================================== */}
        {activePhase === 'phase123' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-amber-400 uppercase">
                  PHASE 123
                </span>
                <h3 className="text-2xl font-black text-white">
                  Sub-Crustal Magma Geothermal Power Tap & Supercritical Energy Wellheads
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Continuous zero-emissions baseload supercritical steam turbines powering regional kitchens and logistic grids.
                </p>
              </div>

              {energyNotice && (
                <div className="bg-amber-950/90 border border-amber-500 text-amber-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  {energyNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {wellheads.map((well) => (
                <div
                  key={well.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedWellhead.id === well.id ? 'border-amber-500 shadow-xl shadow-amber-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500/30 flex items-center justify-center">
                        <Flame className="w-5 h-5 text-amber-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30 font-black">
                        {well.gridInjectionStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{well.wellheadName}</h4>
                      <span className="text-xs text-slate-400 block mt-1">{well.riftGeologicalBasin}</span>
                      <span className="text-xs text-amber-400 font-bold block mt-0.5">
                        Baseload Recipient: {well.poweredImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Steam Temp:</span>
                        <span className="text-amber-400 font-bold">{well.supercriticalSteamTempCelsius}°C</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Downhole Pressure:</span>
                        <span className="text-white">{well.downholePressureBar} bar</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Output Capacity:</span>
                        <span className="text-cyan-400 font-bold">{well.megawattOutputCapacity} MW</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Turbine Load:</span>
                        <span className="text-emerald-400 font-bold">{well.currentTurbineLoadPct}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedWellhead(well);
                        handleBoostTurbinePower();
                      }}
                      disabled={isTurbineOverdrive}
                      className="w-full py-2 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Surge Geothermal Turbine Load
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 124: Ocean Kelp Bio-Refinery & Blue Carbon Sinks */}
        {/* ======================================================== */}
        {activePhase === 'phase124' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-amber-400 uppercase">
                  PHASE 124
                </span>
                <h3 className="text-2xl font-black text-white">
                  Autonomous Regenerative Ocean Kelp Bio-Refinery & Blue Carbon Sinks
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  100% biodegradable zero-waste delivery packaging and ocean alkalization platforms.
                </p>
              </div>

              {kelpNotice && (
                <div className="bg-amber-950/90 border border-amber-500 text-amber-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  {kelpNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {refineries.map((refinery) => (
                <div
                  key={refinery.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedRefinery.id === refinery.id ? 'border-amber-500 shadow-xl shadow-amber-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
                        <Waves className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30 font-black">
                        {refinery.refineryOperationalStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{refinery.platformName}</h4>
                      <span className="text-xs text-slate-400 block mt-1">{refinery.maritimeZone}</span>
                      <span className="text-xs text-emerald-400 font-bold block mt-0.5">
                        Packaging Supplier: {refinery.supplyingImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Bio-Packaging Yield:</span>
                        <span className="text-emerald-400 font-bold">{refinery.dailyBioPlasticPackagingYieldKg.toLocaleString()} kg/day</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Kelp Canopy Area:</span>
                        <span className="text-white">{refinery.kelpCanopyAreaHectares} hectares</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Carbon Sequestered:</span>
                        <span className="text-cyan-400 font-bold">-{refinery.sequestrationCarbonTonsYear.toLocaleString()} t/year</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Harvester Drones:</span>
                        <span className="text-amber-400">{refinery.autonomousHarvesterDronesActive} active</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedRefinery(refinery);
                        handleRefineBioPackaging();
                      }}
                      disabled={isGeneratingBioPack}
                      className="w-full py-2 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Synthesize Edible Kelp Packaging
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 125: Galactic Horizon Gravitational Wave Chronometer */}
        {/* ======================================================== */}
        {activePhase === 'phase125' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-amber-400 uppercase">
                  PHASE 125
                </span>
                <h3 className="text-2xl font-black text-white">
                  Galactic Horizon Gravitational Wave Chronometer & Relativistic Order Ledger
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Laser interferometric gravitational wave locking maintaining zero time-dilation drift across interplanetary orders.
                </p>
              </div>

              {chronoNotice && (
                <div className="bg-amber-950/90 border border-amber-500 text-amber-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  {chronoNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {chronometers.map((chrono) => (
                <div
                  key={chrono.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedChrono.id === chrono.id ? 'border-amber-500 shadow-xl shadow-amber-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-500/30 flex items-center justify-center">
                        <Gauge className="w-5 h-5 text-purple-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black">
                        {chrono.tamperProofProofOfGravityStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{chrono.chronometerNodeId}</h4>
                      <span className="text-xs text-slate-400 block mt-1">{chrono.interplanetaryRelayStation}</span>
                      <span className="text-xs text-amber-400 font-bold block mt-0.5">
                        Synchronized Place: {chrono.synchronizedImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Strain Metric h:</span>
                        <span className="text-purple-400 font-bold">{chrono.gravitationalStrainMetricH}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Relativistic Drift:</span>
                        <span className="text-emerald-400">{chrono.relativisticTimeDilationDriftPicoSeconds} ps</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Consensus Height:</span>
                        <span className="text-white font-bold">{chrono.quantumConsensusBlockHeight.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Validated Orders:</span>
                        <span className="text-cyan-400 font-bold">{chrono.validatedUniversalTransactionsCount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedChrono(chrono);
                        handleSyncGravitationalHorizon();
                      }}
                      disabled={isSyncingLIGO}
                      className="w-full py-2 bg-purple-500/20 hover:bg-purple-500 text-purple-300 hover:text-slate-950 border border-purple-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingLIGO ? 'animate-spin' : ''}`} />
                      Lock Gravitational Wave Clock
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
