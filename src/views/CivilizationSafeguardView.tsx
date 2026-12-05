import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Rocket, Moon, Sprout, Radio, 
  Target, AlertTriangle, RefreshCw, Zap, 
  Layers, CheckCircle2, ChevronRight, Activity, 
  Database, Flame, Compass, Award, Globe2,
  Cpu, Thermometer, Wind, Droplets, Binary
} from 'lucide-react';
import { civilizationSafeguardService } from '../lib/commerce/civilizationSafeguardService';
import { 
  NearEarthAsteroidCandidate, 
  AsteroidSurveyCraft, 
  LunarIsruPlant, 
  RegolithSinteringBatch, 
  BioregenerativeHabitatDome, 
  OxygenHydroponicsLoop, 
  DeepSpaceLaserTerminal, 
  OpticalMeshTransmissionJob, 
  PlanetaryDefenseVector, 
  KineticInterceptorMission 
} from '../types';
import { useAppStore } from '../store/useAppStore';

type SafeguardTab = 'asteroid_prospecting' | 'lunar_isru' | 'celss_biospheres' | 'dsoc_laser' | 'planetary_defense';

export const CivilizationSafeguardView: React.FC = () => {
  const { setActiveTab } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState<SafeguardTab>('planetary_defense');

  // State
  const [asteroids, setAsteroids] = useState<NearEarthAsteroidCandidate[]>([]);
  const [surveyCrafts, setSurveyCrafts] = useState<AsteroidSurveyCraft[]>([]);
  const [lunarPlants, setLunarPlants] = useState<LunarIsruPlant[]>([]);
  const [sinteringBatches, setSinteringBatches] = useState<RegolithSinteringBatch[]>([]);
  const [habitatDomes, setHabitatDomes] = useState<BioregenerativeHabitatDome[]>([]);
  const [hydroponicsLoops, setHydroponicsLoops] = useState<OxygenHydroponicsLoop[]>([]);
  const [laserTerminals, setLaserTerminals] = useState<DeepSpaceLaserTerminal[]>([]);
  const [transmissionJobs, setTransmissionJobs] = useState<OpticalMeshTransmissionJob[]>([]);
  const [defenseVectors, setDefenseVectors] = useState<PlanetaryDefenseVector[]>([]);
  const [interceptorMissions, setInterceptorMissions] = useState<KineticInterceptorMission[]>([]);

  const [notification, setNotification] = useState<string | null>(null);

  const refreshData = () => {
    setAsteroids(civilizationSafeguardService.getAsteroids());
    setSurveyCrafts(civilizationSafeguardService.getSurveyCrafts());
    setLunarPlants(civilizationSafeguardService.getLunarPlants());
    setSinteringBatches(civilizationSafeguardService.getSinteringBatches());
    setHabitatDomes(civilizationSafeguardService.getHabitatDomes());
    setHydroponicsLoops(civilizationSafeguardService.getHydroponicsLoops());
    setLaserTerminals(civilizationSafeguardService.getLaserTerminals());
    setTransmissionJobs(civilizationSafeguardService.getTransmissionJobs());
    setDefenseVectors(civilizationSafeguardService.getDefenseVectors());
    setInterceptorMissions(civilizationSafeguardService.getInterceptorMissions());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const showBanner = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4500);
  };

  // Handlers
  const handleSpectrometerPulse = (craftId: string) => {
    const updated = civilizationSafeguardService.fireSpectrometerPulse(craftId);
    if (updated) {
      showBanner(`Laser Spectrometer pulse calibrated on ${updated.craftName}. SNR increased to ${updated.laserSpectrometerSignalToNoise} dB.`);
      refreshData();
    }
  };

  const handleDeployPenetrator = (craftId: string) => {
    const updated = civilizationSafeguardService.deploySurfaceSamplingPenetrator(craftId);
    if (updated) {
      showBanner(`Autonomous Surface Penetrator Probe successfully deployed by ${updated.craftName}!`);
      refreshData();
    }
  };

  const handleRunSolarSinter = (plantId: string, output: 'LANDING_PAD_HEX_TILES' | 'HABITAT_RADIATION_SHIELD_BLOCKS' | 'PRESSURIZED_TUNNEL_LUNETTE') => {
    const batch = civilizationSafeguardService.runConcentratedSolarSinter(plantId, output);
    if (batch) {
      showBanner(`High-Density Sintering Complete: Batch ${batch.batchCode} with ${batch.structuralCompressiveStrengthMpa} MPa compressive rating.`);
      refreshData();
    }
  };

  const handleBoostOxygenYield = (plantId: string) => {
    const plant = civilizationSafeguardService.boostHydrogenReductionOxygenYield(plantId);
    if (plant) {
      showBanner(`Hydrogen reduction boosted! Extracted oxygen rate raised to ${plant.extractedOxygenLitersPerHour} L/hr.`);
      refreshData();
    }
  };

  const handleAtmosphericBalance = (domeId: string) => {
    const dome = civilizationSafeguardService.balanceAtmosphericEquilibrium(domeId);
    if (dome) {
      showBanner(`Biosphere atmospheric loops balanced: O2: ${dome.oxygenFractionPct}%, CO2: ${dome.carbonDioxidePpm} ppm.`);
      refreshData();
    }
  };

  const handleHarvestAlgae = (domeId: string) => {
    const dome = civilizationSafeguardService.harvestAlgalPhotobioreactor(domeId);
    if (dome) {
      showBanner(`Spirulina photobioreactor biomass harvested! Monthly yield increased to ${dome.cropChamberYieldKgPerMonth} kg/mo.`);
      refreshData();
    }
  };

  const handleLockOpticsBeam = (terminalId: string) => {
    const term = civilizationSafeguardService.lockAdaptiveOpticsBeam(terminalId);
    if (term) {
      showBanner(`Adaptive optics wavefront lock established on ${term.terminalName}! Transmission speed: ${term.dataTransmissionRateGbps} Gbps.`);
      refreshData();
    }
  };

  const handleSendLaserPacket = (terminalId: string) => {
    const job = civilizationSafeguardService.transmitOpticalMeshPacket(terminalId, 'PLANETARY_PROBE_4K_LIDAR');
    if (job) {
      showBanner(`Deep-Space optical packet queued: ${job.dataVolumeGigabytes} GB secured with Kyber-1024 post-quantum encryption.`);
      refreshData();
    }
  };

  const handleArmInterceptor = (vectorId: string) => {
    const miss = civilizationSafeguardService.armCivilizationSafeguardInterceptor(vectorId);
    if (miss) {
      showBanner(`Civilization Safeguard Mission armed: ${miss.interceptorName} on terminal intercept course (${miss.impactVelocityKmPerSec} km/s)!`);
      refreshData();
    }
  };

  const handleSimulateImpact = (vectorId: string) => {
    const res = civilizationSafeguardService.simulateKineticDeflectionImpact(vectorId);
    if (res.success) {
      showBanner(`KINETIC IMPACTOR SUCCESSFUL: Planetary deflection of ${res.deflectionMmPerSec.toFixed(2)} mm/s confirmed! Hazard neutralized.`);
      refreshData();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Top Banner / Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-semibold border border-emerald-400/40 backdrop-blur-md animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-200" />
          <span>{notification}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-950 border-b border-indigo-500/20 px-6 py-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-bold rounded-full uppercase tracking-widest border border-indigo-400/30 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                PHASES 96 – 100 • 100% CENTURY ARCHITECTURE
              </span>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full uppercase tracking-widest border border-emerald-400/30">
                100 / 100 PARTS COMPLETED
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <ShieldCheck className="w-9 h-9 text-indigo-400" />
              Civilization Safeguard & Deep Frontier Century
            </h1>
            <p className="text-slate-400 text-sm md:text-base mt-1 max-w-3xl">
              Asteroid Resource Prospecting, Lunar Sintering ISRU Base, Closed-Loop Bioregenerative Biospheres, Deep-Space Optical Laser Relays, and Planetary Defense Kinetic Safeguard.
            </p>
          </div>

          {/* Quick Cross-Navigation */}
          <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
            <button
              onClick={() => setActiveTab('cosmos_interstellar')}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-purple-600/30"
            >
              <Compass className="w-3.5 h-3.5 text-amber-300" />
              Cosmos Interstellar &rarr;
            </button>
            <button
              onClick={() => setActiveTab('master_frontier')}
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700"
            >
              <Binary className="w-3.5 h-3.5 text-teal-400" />
              Master Frontier
            </button>
            <button
              onClick={() => setActiveTab('century_frontier')}
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Century Power
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
            >
              <Globe2 className="w-3.5 h-3.5" />
              Home Overview
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none border-b border-slate-800">
          <button
            onClick={() => setActiveSubTab('asteroid_prospecting')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'asteroid_prospecting'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/25 border border-amber-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Rocket className="w-4 h-4 text-amber-400" />
            Asteroid Prospecting
          </button>
          <button
            onClick={() => setActiveSubTab('lunar_isru')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'lunar_isru'
                ? 'bg-slate-700 text-white shadow-lg shadow-slate-700/25 border border-slate-500/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Moon className="w-4 h-4 text-slate-300" />
            Lunar ISRU & Sintering
          </button>
          <button
            onClick={() => setActiveSubTab('celss_biospheres')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'celss_biospheres'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 border border-emerald-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Sprout className="w-4 h-4 text-emerald-300" />
            CELSS Biospheres
          </button>
          <button
            onClick={() => setActiveSubTab('dsoc_laser')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'dsoc_laser'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/25 border border-cyan-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Radio className="w-4 h-4 text-cyan-300" />
            Deep-Space Optical Laser
          </button>
          <button
            onClick={() => setActiveSubTab('planetary_defense')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'planetary_defense'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/25 border border-rose-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-rose-300" />
            Planetary Defense Safeguard
          </button>
        </div>

        {/* ======================================================== */}
        {/* PHASE 96: Asteroid Resource Prospecting */}
        {/* ======================================================== */}
        {activeSubTab === 'asteroid_prospecting' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-amber-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Rocket className="w-5 h-5 text-amber-400" />
                    Near-Earth Asteroid (NEO) Spectrometry & Harvester Fleet
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Multi-spectral mineral mapping, volatile assays, and penetrator sample return targeting metallic M-type and volatile C-type asteroids.
                  </p>
                </div>
              </div>

              {/* Asteroid Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {asteroids.map(ast => (
                  <div key={ast.id} className="bg-slate-950/60 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 text-[10px] font-bold rounded-md uppercase border border-amber-500/30">
                          {ast.spectralType.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs font-semibold text-emerald-400">
                          ${ast.estimatedPlatinumGroupValueUsdTrillions}T Est. Value
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-white mb-2">{ast.designation}</h3>
                      <div className="space-y-1.5 text-xs text-slate-300">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Estimated Diameter:</span>
                          <span className="font-semibold text-white">{ast.estimatedDiameterMeters} m</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Delta-V Requirement:</span>
                          <span className="font-semibold text-amber-300">{ast.deltaVRequirementKmPerSec} km/s</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Water Volatiles Mass:</span>
                          <span className="font-semibold text-cyan-300">{(ast.waterVolatilesMassMetricTons / 1000).toFixed(0)}k Tons</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Orbit (Perihelion/Aphelion):</span>
                          <span className="font-semibold text-slate-300">{ast.orbitalPerihelionAu} / {ast.orbitalAphelionAu} AU</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-indigo-300">{ast.prospectingStatus.replace(/_/g, ' ')}</span>
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Prospector Survey Craft Fleet */}
              <h3 className="text-lg font-bold text-white mt-8 mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" />
                Active Prospector Probe Crafts
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {surveyCrafts.map(craft => (
                  <div key={craft.id} className="bg-slate-950/60 rounded-2xl border border-indigo-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-base font-bold text-white">{craft.craftName}</h4>
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold rounded">
                        {craft.craftState.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px] uppercase">Ion Engine Thrust</span>
                        <span className="text-white font-bold text-sm">{craft.ionEngineThrustMillinewtons} mN</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px] uppercase">Xenon Remaining</span>
                        <span className="text-amber-300 font-bold text-sm">{craft.xenonPropellantRemainingKg} kg</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px] uppercase">Laser Spectrometer SNR</span>
                        <span className="text-emerald-300 font-bold text-sm">{craft.laserSpectrometerSignalToNoise} dB</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px] uppercase">Telemetry Latency</span>
                        <span className="text-cyan-300 font-bold text-sm">{craft.telemetryLatencyMinutes} min</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleSpectrometerPulse(craft.id)}
                        className="flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Fire Spectrometer Laser
                      </button>
                      <button
                        onClick={() => handleDeployPenetrator(craft.id)}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-indigo-500/30"
                      >
                        <Target className="w-3.5 h-3.5" />
                        Deploy Penetrator
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 97: Lunar ISRU & Sintering */}
        {/* ======================================================== */}
        {activeSubTab === 'lunar_isru' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-slate-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Moon className="w-5 h-5 text-slate-300" />
                    Lunar In-Situ Resource Utilization (ISRU) & Regolith Sintering Base
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Solar thermal sintering of lunar regolith pavers for landing pads, radiation shielding blocks, and Ilmenite hydrogen-reduction oxygen extraction.
                  </p>
                </div>
              </div>

              {/* Plant Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {lunarPlants.map(plant => (
                  <div key={plant.id} className="bg-slate-950/60 rounded-2xl border border-slate-800 p-5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-base font-bold text-white">{plant.baseLocation}</h3>
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded-md uppercase">
                        {plant.systemStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 my-4 text-xs">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Processing Rate</span>
                        <span className="text-white font-bold">{plant.regolithProcessingRateKgPerHour} kg/hr</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Extracted O2</span>
                        <span className="text-cyan-300 font-bold">{plant.extractedOxygenLitersPerHour} L/hr</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Pavers / Day</span>
                        <span className="text-amber-300 font-bold">{plant.sinteredStructuralPaversPerDay} units</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Cold Trap Water-Ice Purity:</span>
                        <span className="font-semibold text-emerald-400">{plant.waterIceColdTrapPurityPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Solar Concentrator Efficiency:</span>
                        <span className="font-semibold text-amber-300">{plant.solarTowerConcentratorEfficiencyPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Reduction Bed Temperature:</span>
                        <span className="font-semibold text-rose-300">{plant.hydrogenReductionTempCelsius}°C</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleRunSolarSinter(plant.id, 'LANDING_PAD_HEX_TILES')}
                        className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <Flame className="w-3.5 h-3.5" />
                        Sinter Hex Tile
                      </button>
                      <button
                        onClick={() => handleBoostOxygenYield(plant.id)}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-cyan-500/30"
                      >
                        <Droplets className="w-3.5 h-3.5" />
                        Boost O2 Yield
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sintering Batches */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-slate-400" />
                Structural Sintered Batches & Compaction Quality
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sinteringBatches.map(batch => (
                  <div key={batch.id} className="bg-slate-950/60 rounded-xl border border-slate-800/80 p-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold text-sm">{batch.batchCode}</span>
                        <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-[10px] rounded font-semibold">
                          {batch.batchOutput.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs mt-1">
                        Density: <span className="text-white font-medium">{batch.compactionDensityGramsPerCm3} g/cm³</span> • Compressive: <span className="text-emerald-400 font-bold">{batch.structuralCompressiveStrengthMpa} MPa</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded">
                      {batch.qcStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 98: CELSS Biospheres */}
        {/* ======================================================== */}
        {activeSubTab === 'celss_biospheres' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-emerald-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Sprout className="w-5 h-5 text-emerald-400" />
                    Closed-Loop Bioregenerative Life Support (CELSS) & Space Habitat Biospheres
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Integrated algal photobioreactors, automated hydroponic crop chambers, closed-loop water recovery (&gt;99%), and atmospheric CO2/O2 balancing.
                  </p>
                </div>
              </div>

              {/* Habitat Biospheres */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {habitatDomes.map(dome => (
                  <div key={dome.id} className="bg-slate-950/60 rounded-2xl border border-emerald-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{dome.habitatName}</h3>
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded-md uppercase">
                        {dome.systemHealth.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">O2 Fraction</span>
                        <span className="text-emerald-300 font-bold">{dome.oxygenFractionPct}%</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">CO2 Level</span>
                        <span className="text-amber-300 font-bold">{dome.carbonDioxidePpm} ppm</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Water Recycling</span>
                        <span className="text-cyan-300 font-bold">{dome.closedLoopWaterRecyclingPct}%</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Atmospheric Pressure:</span>
                        <span className="font-semibold text-white">{dome.atmosphericPressureKpa} kPa</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Algal Biomass Density:</span>
                        <span className="font-semibold text-emerald-400">{dome.algalPhotobioreactorBiomassGramsPerLiter} g/L</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Crop Chamber Yield:</span>
                        <span className="font-semibold text-amber-300">{dome.cropChamberYieldKgPerMonth} kg/month</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleAtmosphericBalance(dome.id)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Balance Atmosphere
                      </button>
                      <button
                        onClick={() => handleHarvestAlgae(dome.id)}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-emerald-500/30"
                      >
                        <Sprout className="w-3.5 h-3.5" />
                        Harvest Photobioreactor
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Hydroponic loops */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Droplets className="w-5 h-5 text-cyan-400" />
                Active Hydroponics & Microalgae Loops
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hydroponicsLoops.map(loop => (
                  <div key={loop.id} className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{loop.zoneCode} — {loop.cropType.replace(/_/g, ' ')}</span>
                      <span className="text-xs font-bold text-emerald-400">+{loop.photosyntheticO2GenerationRateLitersPerMin} L/min O2</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3 text-[11px] text-slate-300">
                      <div>Photon Flux: <span className="font-semibold text-amber-300">{loop.ledPhotosyntheticPhotonFlux} µmol</span></div>
                      <div>Nutrient pH: <span className="font-semibold text-white">{loop.nutrientSolutionPh}</span></div>
                      <div>Evapotranspiration: <span className="font-semibold text-cyan-300">{loop.evapotranspirationRecoveryRateLitersPerDay} L/d</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 99: Deep-Space Optical Laser Communications */}
        {/* ======================================================== */}
        {activeSubTab === 'dsoc_laser' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-cyan-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Radio className="w-5 h-5 text-cyan-400" />
                    Deep-Space Optical Laser Communications (DSOC) & Interplanetary Mesh Relay
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Near-infrared 1550nm photon-counting communications, adaptive optics scintillation correction, and post-quantum Kyber-1024 mesh relay.
                  </p>
                </div>
              </div>

              {/* Laser Terminals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {laserTerminals.map(term => (
                  <div key={term.id} className="bg-slate-950/60 rounded-2xl border border-cyan-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{term.terminalName}</h3>
                      <span className="px-2.5 py-1 bg-cyan-500/20 text-cyan-300 text-[10px] font-bold rounded-md uppercase">
                        {term.linkStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Data Rate</span>
                        <span className="text-cyan-300 font-bold">{term.dataTransmissionRateGbps} Gbps</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Wavelength</span>
                        <span className="text-white font-bold">{term.wavelengthNanometers} nm</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Pointing Accuracy</span>
                        <span className="text-amber-300 font-bold">{term.pointingAccuracyMicroRadians} µrad</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Distance:</span>
                        <span className="font-semibold text-white">{term.orbitalDistanceAstronomicalUnits} AU</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Adaptive Optics Correction:</span>
                        <span className="font-semibold text-emerald-400">{term.atmosphericScintillationCorrectionAdaptiveOpticsPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Quantum Photon Detection Efficiency:</span>
                        <span className="font-semibold text-cyan-300">{term.quantumPhotonDetectionEfficiencyPct}%</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleLockOpticsBeam(term.id)}
                        className="flex-1 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <Target className="w-3.5 h-3.5" />
                        Lock Adaptive Beam
                      </button>
                      <button
                        onClick={() => handleSendLaserPacket(term.id)}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-cyan-500/30"
                      >
                        <Radio className="w-3.5 h-3.5" />
                        Transmit Mesh Packet
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optical Mesh Transmissions */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Binary className="w-5 h-5 text-indigo-400" />
                Interplanetary Optical Transmission Mesh Jobs
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {transmissionJobs.map(job => (
                  <div key={job.id} className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{job.payloadCategory.replace(/_/g, ' ')}</span>
                      <span className="text-xs font-bold text-cyan-400">{job.dataVolumeGigabytes} GB</span>
                    </div>
                    <p className="text-slate-400 text-xs mt-1">Destination: <span className="text-white">{job.destinationNode}</span></p>
                    <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400">
                      <span>Encryption: <span className="text-indigo-300">{job.encryptionProtocol}</span></span>
                      <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 rounded font-bold">{job.jobStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 100: Planetary Defense Kinetic Safeguard */}
        {/* ======================================================== */}
        {activeSubTab === 'planetary_defense' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-rose-500/30 p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] font-extrabold rounded-md uppercase tracking-wider border border-rose-500/40">
                      PHASE 100 • CENTURY PINNACLE
                    </span>
                    <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-extrabold rounded-md uppercase tracking-wider border border-indigo-500/40">
                      CIVILIZATION SAFEGUARD
                    </span>
                  </div>
                  <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
                    <ShieldCheck className="w-7 h-7 text-rose-400" />
                    Planetary Defense Kinetic Deflection & Gravitational Tractor Shield
                  </h2>
                  <p className="text-slate-400 text-xs md:text-sm mt-1 max-w-3xl">
                    Hypervelocity kinetic impactor interceptors, gravitational tractor standoff deflection, and orbital resonant keyhole clearance to guarantee Earth civilization continuity.
                  </p>
                </div>
              </div>

              {/* Threat Vectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {defenseVectors.map(vec => (
                  <div key={vec.id} className="bg-slate-950/70 rounded-2xl border border-rose-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{vec.threatDesignation}</h3>
                      <span className={`px-2.5 py-1 text-[10px] font-bold rounded-md uppercase ${
                        vec.torinoHazardScale > 0 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        Torino {vec.torinoHazardScale} • {vec.civilizationShieldReadiness.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Mass (Megatons)</span>
                        <span className="text-white font-bold">{vec.estimatedImpactorMassMetricMegatons} Mt</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Req. Deflection Δv</span>
                        <span className="text-amber-300 font-bold">{vec.deflectionDeltaVRequiredMmPerSec} mm/s</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Intercept Window</span>
                        <span className="text-cyan-300 font-bold">{vec.interceptWindowYears} Years</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Architecture:</span>
                        <span className="font-semibold text-rose-300">{vec.defenseArchitecture.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Palermo Hazard Scale:</span>
                        <span className="font-semibold text-white">{vec.palermoTechnicalScale}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleArmInterceptor(vec.id)}
                        className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30"
                      >
                        <Rocket className="w-3.5 h-3.5" />
                        Arm Kinetic Interceptor
                      </button>
                      <button
                        onClick={() => handleSimulateImpact(vec.id)}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-rose-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-rose-500/30"
                      >
                        <Target className="w-3.5 h-3.5" />
                        Execute Deflection
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Active Kinetic Missions */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-rose-400" />
                Active Kinetic Impactor Interceptor Crafts & Guidance State
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {interceptorMissions.map(miss => (
                  <div key={miss.id} className="bg-slate-950/70 rounded-xl border border-rose-500/30 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{miss.interceptorName}</span>
                      <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] rounded font-bold">
                        {miss.missionState.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-3 text-[11px] text-slate-300">
                      <div>Velocity: <span className="font-semibold text-white">{miss.impactVelocityKmPerSec} km/s</span></div>
                      <div>Kinetic Energy: <span className="font-semibold text-amber-300">{miss.kineticEnergyGigajoules} GJ</span></div>
                      <div>Confidence: <span className="font-semibold text-emerald-400">{miss.safeguardConfidencePct}%</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Century Milestone 100/100 Completion Card */}
        <div className="mt-12 bg-gradient-to-r from-indigo-900/40 via-purple-900/40 to-slate-900/60 rounded-3xl border border-indigo-500/30 p-8 text-center relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold uppercase tracking-widest border border-emerald-400/30">
              <Award className="w-4 h-4 text-amber-400" />
              100-Part Century Architecture Achieved
            </div>
            <h3 className="text-3xl font-extrabold text-white">
              Planetary to Deep Space Infrastructure Complete
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Every single component across all 100 phases—from hyper-local commercial logistics, hydrogen microgrids, and sub-sea telemetry to orbital robotics, superconducting hypergrids, and planetary defense deflection—is seamlessly orchestrated.
            </p>
            <div className="pt-2 flex items-center justify-center gap-4 flex-wrap">
              <button
                onClick={() => setActiveTab('home')}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all shadow-xl shadow-indigo-600/30 flex items-center gap-2"
              >
                Return to Home & Popular Places
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
