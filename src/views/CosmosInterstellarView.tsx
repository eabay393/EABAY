import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Compass, Waves, Clock, ShieldAlert,
  Globe, CheckCircle2, AlertTriangle, RefreshCw, 
  Zap, Shield, ChevronRight, Activity, Database,
  Sun, Target, Award, Rocket, Radio, Layers, Tv
} from 'lucide-react';
import { cosmosInterstellarService } from '../lib/commerce/cosmosInterstellarService';
import { 
  InterstellarSolarSailProbe,
  DirectedEnergyLaserArray,
  SubsurfaceOceanCryobotProbe,
  ExtraterrestrialHydrothermalVent,
  OpticalLatticeAtomicClockNode,
  QuantumEntanglementSyncLink,
  MagnetosphericDeflectionShieldArray,
  SolarCmeEventForecast,
  LagrangeArtificialDipolePlatform,
  TerraEngineeringAtmosphereMetric
} from '../types';
import { useAppStore } from '../store/useAppStore';

type CosmosSubTab = 'solar_sail' | 'cryo_oceans' | 'quantum_time' | 'magnetospheric_shield' | 'planetary_terra';

export const CosmosInterstellarView: React.FC = () => {
  const { setActiveTab } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState<CosmosSubTab>('solar_sail');

  // State
  const [sailProbes, setSailProbes] = useState<InterstellarSolarSailProbe[]>([]);
  const [laserArrays, setLaserArrays] = useState<DirectedEnergyLaserArray[]>([]);
  const [cryobots, setCryobots] = useState<SubsurfaceOceanCryobotProbe[]>([]);
  const [hydrothermalVents, setHydrothermalVents] = useState<ExtraterrestrialHydrothermalVent[]>([]);
  const [atomicClocks, setAtomicClocks] = useState<OpticalLatticeAtomicClockNode[]>([]);
  const [quantumSyncLinks, setQuantumSyncLinks] = useState<QuantumEntanglementSyncLink[]>([]);
  const [magneticShields, setMagneticShields] = useState<MagnetosphericDeflectionShieldArray[]>([]);
  const [cmeForecasts, setCmeForecasts] = useState<SolarCmeEventForecast[]>([]);
  const [dipolePlatforms, setDipolePlatforms] = useState<LagrangeArtificialDipolePlatform[]>([]);
  const [terraMetrics, setTerraMetrics] = useState<TerraEngineeringAtmosphereMetric[]>([]);

  const [notification, setNotification] = useState<string | null>(null);

  const refreshData = () => {
    setSailProbes(cosmosInterstellarService.getSailProbes());
    setLaserArrays(cosmosInterstellarService.getLaserArrays());
    setCryobots(cosmosInterstellarService.getCryobots());
    setHydrothermalVents(cosmosInterstellarService.getHydrothermalVents());
    setAtomicClocks(cosmosInterstellarService.getAtomicClocks());
    setQuantumSyncLinks(cosmosInterstellarService.getQuantumSyncLinks());
    setMagneticShields(cosmosInterstellarService.getMagneticShields());
    setCmeForecasts(cosmosInterstellarService.getCmeForecasts());
    setDipolePlatforms(cosmosInterstellarService.getDipolePlatforms());
    setTerraMetrics(cosmosInterstellarService.getTerraMetrics());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const showBanner = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4500);
  };

  // Action Handlers
  const handleAccelerateProbe = (probeId: string) => {
    const updated = cosmosInterstellarService.accelerateSailProbeLaserBeam(probeId);
    if (updated) {
      showBanner(`Relativistic laser pulse delivered to ${updated.probeName}! Velocity increased to ${updated.relativisticVelocityPctC}% c.`);
      refreshData();
    }
  };

  const handleTuneLaserPhasing = (stationId: string) => {
    const updated = cosmosInterstellarService.tuneDirectedEnergyPhasing(stationId);
    if (updated) {
      showBanner(`Interferometric phase lock maximized on ${updated.stationName}: ${updated.interferometricPhaseCoherencePct}% coherence.`);
      refreshData();
    }
  };

  const handleMeltAdvance = (probeId: string) => {
    const updated = cosmosInterstellarService.advanceCryobotThermalMelt(probeId);
    if (updated) {
      showBanner(`Thermal melt cycle advanced for ${updated.probeName}: Penetrated ${updated.iceShellDepthPenetratedMeters}m / ${updated.totalIceShellThicknessMeters}m.`);
      refreshData();
    }
  };

  const handleAnalyzeVent = (ventId: string) => {
    const updated = cosmosInterstellarService.analyzeHydrothermalBiosignature(ventId);
    if (updated) {
      showBanner(`Spectrometry complete on ${updated.oceanLocation}: Chemosynthetic flux ${updated.potentialChemosyntheticEnergyWattsPerM2} W/m² with confirmed biosignatures!`);
      refreshData();
    }
  };

  const handleSyncClockComb = (nodeId: string) => {
    const updated = cosmosInterstellarService.syncOpticalLatticeComb(nodeId);
    if (updated) {
      showBanner(`Optical lattice frequency comb locked on ${updated.nodeName}: Stability ${updated.fractionalFrequencyUncertainty}.`);
      refreshData();
    }
  };

  const handleQuantumRelock = (linkId: string) => {
    const updated = cosmosInterstellarService.reestablishQuantumEntanglementLock(linkId);
    if (updated) {
      showBanner(`Continuous quantum entanglement lock verified: Fidelity ${updated.quantumStateFidelityPct}% across nodes.`);
      refreshData();
    }
  };

  const handleShieldSurge = (shieldId: string) => {
    const updated = cosmosInterstellarService.engageCmeDeflectionSurge(shieldId);
    if (updated) {
      showBanner(`Magnetic toroid power surge engaged on ${updated.shieldPlatformName}! Field strength: ${updated.magneticFieldStrengthTesla} Tesla.`);
      refreshData();
    }
  };

  const handleBoostDipole = (platformId: string) => {
    const updated = cosmosInterstellarService.boostDipoleMagneticMoment(platformId);
    if (updated) {
      showBanner(`Lagrange L1 artificial dipole moment amplified: Solar wind ion escape reduced by ${updated.solarWindStrippingMitigationPct}%.`);
      refreshData();
    }
  };

  const handleInjectGreenhouse = (metricId: string) => {
    const updated = cosmosInterstellarService.injectTerraformingGreenhouseGases(metricId);
    if (updated) {
      showBanner(`Terraforming cycle active: Surface pressure increased to ${updated.surfaceAtmosphericPressureMbar} mbar (${updated.terraformingProgressDecadeTargetPct}% progress).`);
      refreshData();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-violet-600 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-semibold border border-violet-400/40 backdrop-blur-md animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-violet-200" />
          <span>{notification}</span>
        </div>
      )}

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-purple-950 via-slate-900 to-slate-950 border-b border-purple-500/20 px-6 py-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-xs font-bold rounded-full uppercase tracking-widest border border-purple-400/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                PHASES 101 – 105 • COSMOS CENTURY PLUS
              </span>
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full uppercase tracking-widest border border-emerald-400/30">
                105 / 105 PARTS INTEGRATED
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Compass className="w-9 h-9 text-purple-400" />
              Cosmos Interstellar & Planetary Terra-Engineering
            </h1>
            <p className="text-slate-400 text-sm md:text-base mt-1 max-w-3xl">
              Relativistic Laser Solar Sails, Subsurface Cryo-Ocean Exploration, Quantum Entanglement Clocks, Space Weather Defense Shields, and Artificial Magnetosphere Terra-Engineering.
            </p>
          </div>

          {/* Quick Cross-Nav Buttons */}
          <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
            <button
              onClick={() => setActiveTab('watch')}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-rose-600/30"
            >
              <Tv className="w-3.5 h-3.5" />
              5-Part Watch Hub
            </button>
            <button
              onClick={() => setActiveTab('civilization_safeguard')}
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700"
            >
              <Shield className="w-3.5 h-3.5 text-rose-400" />
              Civilization Safeguard
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-purple-600/30"
            >
              <Globe className="w-3.5 h-3.5" />
              Home Overview (Popular Places)
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none border-b border-slate-800">
          <button
            onClick={() => setActiveSubTab('solar_sail')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'solar_sail'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/25 border border-amber-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            Relativistic Solar Sails
          </button>
          <button
            onClick={() => setActiveSubTab('cryo_oceans')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'cryo_oceans'
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/25 border border-cyan-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Waves className="w-4 h-4 text-cyan-300" />
            Subsurface Cryo-Oceans
          </button>
          <button
            onClick={() => setActiveSubTab('quantum_time')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'quantum_time'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 border border-indigo-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Clock className="w-4 h-4 text-indigo-300" />
            Quantum Atomic Clocks
          </button>
          <button
            onClick={() => setActiveSubTab('magnetospheric_shield')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'magnetospheric_shield'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/25 border border-rose-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-300" />
            Magnetospheric Shielding
          </button>
          <button
            onClick={() => setActiveSubTab('planetary_terra')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap ${
              activeSubTab === 'planetary_terra'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 border border-emerald-400/40'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Globe className="w-4 h-4 text-emerald-300" />
            Terra-Engineering Magnetosphere
          </button>
        </div>

        {/* ======================================================== */}
        {/* PHASE 101: Relativistic Solar Sails */}
        {/* ======================================================== */}
        {activeSubTab === 'solar_sail' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-amber-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    Interstellar Solar Sail Propulsion & Directed-Energy Beaming Arrays
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Nanogram-scale nanocrafts propelled by 100GW phased optical laser arrays to 20% speed of light for target exploration of Alpha Centauri and nearby stars.
                  </p>
                </div>
              </div>

              {/* Probes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {sailProbes.map(probe => (
                  <div key={probe.id} className="bg-slate-950/60 rounded-2xl border border-amber-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{probe.probeName}</h3>
                      <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 text-[10px] font-bold rounded-md uppercase">
                        {probe.propulsionStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Relativistic Speed</span>
                        <span className="text-amber-300 font-bold text-sm">{probe.relativisticVelocityPctC}% c</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Transit Est.</span>
                        <span className="text-white font-bold text-sm">{probe.projectedTransitTimeYears} yrs</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Distance</span>
                        <span className="text-cyan-300 font-bold text-sm">{probe.currentDistanceAu.toFixed(1)} AU</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Target System:</span>
                        <span className="font-semibold text-white">{probe.targetStarSystem}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Sail Material & Area:</span>
                        <span className="font-semibold text-amber-300">{probe.sailMaterial} ({probe.sailAreaSquareMeters} m²)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Payload Mass:</span>
                        <span className="font-semibold text-emerald-400">{probe.totalMassGrams} grams</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAccelerateProbe(probe.id)}
                      className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Pulse 100GW Laser Acceleration
                    </button>
                  </div>
                ))}
              </div>

              {/* Laser Emitters */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" />
                Phased Directed-Energy Laser Arrays
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {laserArrays.map(arr => (
                  <div key={arr.id} className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-white">{arr.stationName}</span>
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] rounded font-bold">
                        {arr.totalLaserPowerGigawatts} GW Phased
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 mb-3">
                      <div>Aperture: <span className="font-semibold text-white">{arr.opticalApertureDiameterMeters} m</span></div>
                      <div>Coherence: <span className="font-semibold text-emerald-400">{arr.interferometricPhaseCoherencePct}%</span></div>
                      <div>Efficiency: <span className="font-semibold text-amber-300">{arr.beamingEfficiencyPct}%</span></div>
                    </div>
                    <button
                      onClick={() => handleTuneLaserPhasing(arr.id)}
                      className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-lg text-xs font-bold transition-all border border-indigo-500/30"
                    >
                      Tune Interferometric Phasing
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 102: Subsurface Cryo-Oceans */}
        {/* ======================================================== */}
        {activeSubTab === 'cryo_oceans' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-cyan-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Waves className="w-5 h-5 text-cyan-400" />
                    Subsurface Ocean Cryo-Drilling & Hydrothermal Exploration
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Thermal melting probes penetrating kilometers of ice shell on Europa and Enceladus to survey deep extraterrestrial ocean vents for alien microbial biosignatures.
                  </p>
                </div>
              </div>

              {/* Cryobots */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {cryobots.map(bot => (
                  <div key={bot.id} className="bg-slate-950/60 rounded-2xl border border-cyan-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{bot.probeName}</h3>
                      <span className="px-2.5 py-1 bg-cyan-500/20 text-cyan-300 text-[10px] font-bold rounded-md uppercase">
                        {bot.missionStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-slate-300 mb-1">
                        <span>Ice Shell Penetration:</span>
                        <span className="font-bold text-cyan-300">
                          {bot.iceShellDepthPenetratedMeters} m / {bot.totalIceShellThicknessMeters} m ({((bot.iceShellDepthPenetratedMeters / bot.totalIceShellThicknessMeters) * 100).toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2.5 rounded-full transition-all"
                          style={{ width: `${(bot.iceShellDepthPenetratedMeters / bot.totalIceShellThicknessMeters) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Thermal Drill Power</span>
                        <span className="text-white font-bold">{bot.thermalDrillPowerThermalKw} kW thermal</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Biosignature Score</span>
                        <span className="text-emerald-400 font-bold">{bot.waterSamplingSpectrometryBioSignatureScore} / 1.0</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleMeltAdvance(bot.id)}
                      className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20"
                    >
                      <Waves className="w-3.5 h-3.5" />
                      Advance Thermal Cryo-Drill
                    </button>
                  </div>
                ))}
              </div>

              {/* Hydrothermal Vents */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                Surveyed Extraterrestrial Ocean Hydrothermal Vents
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hydrothermalVents.map(vent => (
                  <div key={vent.id} className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-white">{vent.oceanLocation}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] rounded font-bold">
                        Temp: +{vent.ventWaterTempCelsius}°C
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 mb-3">
                      <div>Methane: <span className="font-semibold text-amber-300">{vent.methaneConcentrationPpm} ppm</span></div>
                      <div>H2S: <span className="font-semibold text-white">{vent.hydrogenSulfidePpm} ppm</span></div>
                      <div>Energy Flux: <span className="font-semibold text-emerald-400">{vent.potentialChemosyntheticEnergyWattsPerM2} W/m²</span></div>
                    </div>
                    <button
                      onClick={() => handleAnalyzeVent(vent.id)}
                      className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg text-xs font-bold transition-all border border-emerald-500/30"
                    >
                      Sample Chemosynthetic Biosignatures
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 103: Quantum Atomic Clocks */}
        {/* ======================================================== */}
        {activeSubTab === 'quantum_time' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-indigo-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-indigo-400" />
                    Quantum Entanglement Hyper-Secure Synchronization & Interplanetary Atomic Clock Grid
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Optical lattice strontium clocks with 10⁻¹⁹ stability synchronized through continuous quantum entanglement photon pairs across deep-space baselines.
                  </p>
                </div>
              </div>

              {/* Atomic Clock Nodes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {atomicClocks.map(clk => (
                  <div key={clk.id} className="bg-slate-950/60 rounded-2xl border border-indigo-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{clk.nodeName}</h3>
                      <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold rounded-md uppercase">
                        {clk.operationalStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Clock Species</span>
                        <span className="text-white font-bold">{clk.atomSpecies.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Uncertainty (Δf/f)</span>
                        <span className="text-emerald-400 font-bold">{clk.fractionalFrequencyUncertainty}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Frequency:</span>
                        <span className="font-semibold text-white">{clk.clockFrequencyHertz.toLocaleString()} Hz</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Gravitational Redshift Correction:</span>
                        <span className="font-semibold text-indigo-300">{clk.gravitationalRedshiftCorrectionPicoSeconds} ps</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSyncClockComb(clk.id)}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Sync Optical Frequency Comb
                    </button>
                  </div>
                ))}
              </div>

              {/* Quantum Entanglement Links */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                Interplanetary Entangled Photon Pair Links
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quantumSyncLinks.map(lnk => (
                  <div key={lnk.id} className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-white">Quantum Link: {lnk.id}</span>
                      <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] rounded font-bold">
                        {lnk.syncProtocolState.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 mb-3">
                      <div>Pair Rate: <span className="font-semibold text-cyan-300">{(lnk.entangledPhotonPairRatePerSec / 1000000).toFixed(0)}M/s</span></div>
                      <div>Fidelity: <span className="font-semibold text-emerald-400">{lnk.quantumStateFidelityPct}%</span></div>
                      <div>Time Drift: <span className="font-semibold text-indigo-300">{lnk.interplanetaryTimeDriftSubFemtoseconds} fs</span></div>
                    </div>
                    <button
                      onClick={() => handleQuantumRelock(lnk.id)}
                      className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-bold transition-all border border-cyan-500/30"
                    >
                      Re-establish Entanglement Lock
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 104: Magnetospheric Shielding */}
        {/* ======================================================== */}
        {activeSubTab === 'magnetospheric_shield' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-rose-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-rose-400" />
                    Magnetospheric Magnetic Shielding & Cislunar Space Weather Defense Ring
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Superconducting magnetic toroid platforms generating 140km+ artificial plasma bubbles to deflect solar energetic particle events and coronal mass ejections.
                  </p>
                </div>
              </div>

              {/* Magnetic Shields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {magneticShields.map(sh => (
                  <div key={sh.id} className="bg-slate-950/60 rounded-2xl border border-rose-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{sh.shieldPlatformName}</h3>
                      <span className="px-2.5 py-1 bg-rose-500/20 text-rose-300 text-[10px] font-bold rounded-md uppercase">
                        {sh.shieldStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Field Strength</span>
                        <span className="text-rose-300 font-bold">{sh.magneticFieldStrengthTesla} Tesla</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Coil Current</span>
                        <span className="text-white font-bold">{sh.superconductingCoilCurrentKiloAmps} kA</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Bubble Diam.</span>
                        <span className="text-cyan-300 font-bold">{sh.plasmaShieldDiameterKilometers} km</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Cosmic Ray Deflection:</span>
                        <span className="font-semibold text-emerald-400">{sh.solarCosmicRayDeflectionEfficiencyPct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Power Demand:</span>
                        <span className="font-semibold text-amber-300">{sh.shieldPowerDemandMegawatts} MW</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleShieldSurge(sh.id)}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Engage Magnetic Deflection Surge
                    </button>
                  </div>
                ))}
              </div>

              {/* Space Weather CME Forecast */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Sun className="w-5 h-5 text-amber-400" />
                Active Solar CME & Geomagnetic Storm Warning Telemetry
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cmeForecasts.map(cme => (
                  <div key={cme.id} className="bg-slate-950/60 rounded-xl border border-amber-500/30 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-amber-300">{cme.cmeClass.replace(/_/g, ' ')}</span>
                      <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 text-[10px] rounded font-bold">
                        Kp Index: {cme.geomagneticStormKpIndex}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300">
                      <div>Wind Speed: <span className="font-semibold text-white">{cme.solarWindSpeedKmPerSec} km/s</span></div>
                      <div>Arrival Window: <span className="font-semibold text-amber-300">{cme.estimatedEarthArrivalTimeHours} hrs</span></div>
                      <div>Readiness: <span className="font-semibold text-emerald-400">PROTECTED</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 105: Terra-Engineering Magnetosphere */}
        {/* ======================================================== */}
        {activeSubTab === 'planetary_terra' && (
          <div className="mt-8 space-y-8 animate-fade-in">
            <div className="bg-slate-900/80 rounded-3xl border border-emerald-500/20 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-emerald-400" />
                    Planetary Artificial Magnetosphere & Martian Atmosphere Restoration Terra-Engineering
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Deploying Lagrange L1 artificial magnetic dipole beacons to halt solar wind atmospheric stripping, enabling long-term planetary atmospheric thickening and warming.
                  </p>
                </div>
              </div>

              {/* Dipole Platforms */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                {dipolePlatforms.map(dip => (
                  <div key={dip.id} className="bg-slate-950/60 rounded-2xl border border-emerald-500/30 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-base font-bold text-white">{dip.platformName}</h3>
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold rounded-md uppercase">
                        {dip.platformHealth.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Dipole Magnetic Moment</span>
                        <span className="text-white font-bold">{dip.dipoleMagneticMomentTeslaM3.toExponential(1)} T·m³</span>
                      </div>
                      <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Ion Loss Mitigation</span>
                        <span className="text-emerald-400 font-bold">{dip.solarWindStrippingMitigationPct}%</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-300 mb-4">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Stationing Point:</span>
                        <span className="font-semibold text-white">{dip.orbitalStation.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Regolith Degassing Rate:</span>
                        <span className="font-semibold text-cyan-300">{dip.atmosphericRegolithDegassingGramsPerSec} g/sec</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBoostDipole(dip.id)}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Amplify Dipole Shield Field
                    </button>
                  </div>
                ))}
              </div>

              {/* Terraforming Metrics */}
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-400" />
                Planetary Atmosphere Restoration Telemetry
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {terraMetrics.map(met => (
                  <div key={met.id} className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-white">{met.targetPlanet} Terra-Engineering</span>
                      <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] rounded font-bold">
                        {met.terraformingProgressDecadeTargetPct}% Century Milestone
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-300 mb-3">
                      <div>Pressure: <span className="font-semibold text-emerald-400">{met.surfaceAtmosphericPressureMbar} mbar</span></div>
                      <div>Mean Temp: <span className="font-semibold text-amber-300">{met.surfaceMeanTempCelsius}°C</span></div>
                      <div>Loss: <span className="font-semibold text-cyan-300">{met.annualIonAtmosphericLossTons} tons/yr</span></div>
                    </div>
                    <button
                      onClick={() => handleInjectGreenhouse(met.id)}
                      className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg text-xs font-bold transition-all border border-emerald-500/30"
                    >
                      Inject Sublimation Greenhouse Warming
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Return to Home Section */}
        <div className="mt-12 bg-slate-900/60 rounded-3xl border border-slate-800 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h4 className="text-base font-bold text-white">Explore Full Ecosystem & Commercial Orders</h4>
            <p className="text-slate-400 text-xs mt-0.5">
              Instant access to popular local restaurants, express delivery, retail shops, and deep-space infrastructure.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('home')}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-purple-600/30 whitespace-nowrap"
          >
            <Globe className="w-4 h-4" />
            Go to Popular Places (Home)
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
