import React, { useState, useEffect } from 'react';
import { 
  Sprout, Atom, Orbit, Waves, Wind,
  CheckCircle2, AlertTriangle, RefreshCw,
  Zap, Shield, ShieldCheck, Activity,
  Droplets, Flame, Compass, ChevronRight,
  Crosshair, Radio, BatteryCharging, ArrowRight,
  Sun, Layers, Mountain, Check
} from 'lucide-react';
import { planetaryInfraService } from '../lib/commerce/planetaryInfraService';
import { useAppStore } from '../store/useAppStore';
import { 
  AgriculturalDroneSwarmField, 
  AgriDroneMissionTask, 
  FusionSmrReactorPlant, 
  FusionPlasmaMagneticDiagnostic, 
  OrbitalDebrisConjunctionAlert, 
  SatelliteAvoidanceManeuver, 
  BenthicAuvExpedition, 
  HydrothermalSeafloorTelemetry, 
  DirectAirCaptureCollectorSite, 
  GeologicalMineralizationInjection 
} from '../types';

export const PlanetaryInfraView: React.FC = () => {
  const { setActiveTab } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState<'agri_drones' | 'fusion' | 'orbital_debris' | 'deep_sea' | 'carbon_dac'>('agri_drones');

  // P81 State
  const [fields, setFields] = useState<AgriculturalDroneSwarmField[]>([]);
  const [missions, setMissions] = useState<AgriDroneMissionTask[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState('');
  const [agriTaskType, setAgriTaskType] = useState<AgriDroneMissionTask['taskType']>('MULTISPECTRAL_NDVI_SCAN');
  const [agriSuccessMsg, setAgriSuccessMsg] = useState('');

  // P82 State
  const [fusionPlants, setFusionPlants] = useState<FusionSmrReactorPlant[]>([]);
  const [diagnostics, setDiagnostics] = useState<FusionPlasmaMagneticDiagnostic[]>([]);
  const [fusionSuccessMsg, setFusionSuccessMsg] = useState('');

  // P83 State
  const [conjunctionAlerts, setConjunctionAlerts] = useState<OrbitalDebrisConjunctionAlert[]>([]);
  const [avoidanceManeuvers, setAvoidanceManeuvers] = useState<SatelliteAvoidanceManeuver[]>([]);
  const [orbitalSuccessMsg, setOrbitalSuccessMsg] = useState('');

  // P84 State
  const [expeditions, setExpeditions] = useState<BenthicAuvExpedition[]>([]);
  const [hydrothermalSites, setHydrothermalSites] = useState<HydrothermalSeafloorTelemetry[]>([]);
  const [benthicSuccessMsg, setBenthicSuccessMsg] = useState('');

  // P85 State
  const [dacSites, setDacSites] = useState<DirectAirCaptureCollectorSite[]>([]);
  const [injections, setInjections] = useState<GeologicalMineralizationInjection[]>([]);
  const [selectedDacId, setSelectedDacId] = useState('');
  const [co2Tons, setCo2Tons] = useState(150);
  const [dacSuccessMsg, setDacSuccessMsg] = useState('');

  const refreshData = () => {
    const fList = planetaryInfraService.getAgriFields();
    setFields(fList);
    if (!selectedFieldId && fList.length > 0) setSelectedFieldId(fList[0].id);
    setMissions(planetaryInfraService.getAgriMissions());

    setFusionPlants(planetaryInfraService.getFusionPlants());
    setDiagnostics(planetaryInfraService.getPlasmaDiagnostics());

    setConjunctionAlerts(planetaryInfraService.getConjunctionAlerts());
    setAvoidanceManeuvers(planetaryInfraService.getAvoidanceManeuvers());

    setExpeditions(planetaryInfraService.getBenthicExpeditions());
    setHydrothermalSites(planetaryInfraService.getHydrothermalSites());

    const dList = planetaryInfraService.getDacSites();
    setDacSites(dList);
    if (!selectedDacId && dList.length > 0) setSelectedDacId(dList[0].id);
    setInjections(planetaryInfraService.getCo2Injections());
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Handlers
  const handleLaunchAgriMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFieldId) return;
    const m = planetaryInfraService.dispatchAgriMission(selectedFieldId, agriTaskType);
    setAgriSuccessMsg(`Drone swarm deployed: ${m.taskType.replace(/_/g, ' ')} on ${m.droneSwarmIds.length} aerial nodes.`);
    refreshData();
    setTimeout(() => setAgriSuccessMsg(''), 5000);
  };

  const handleTuneMagneticField = (plantId: string) => {
    const ok = planetaryInfraService.tuneFusionMagneticField(plantId, 0.25);
    if (ok) {
      setFusionSuccessMsg(`Superconducting magnetic confinement tuned: +0.25T. Q-factor increased with net positive plasma gain.`);
      refreshData();
      setTimeout(() => setFusionSuccessMsg(''), 5000);
    }
  };

  const handleExecuteAvoidanceBurn = (alertId: string) => {
    const maneuver = planetaryInfraService.queueAvoidanceManeuver(alertId);
    if (maneuver) {
      setOrbitalSuccessMsg(`Hall-effect Krypton ion thrusters fired: Orbit apogee raised, clearance expanded to ${maneuver.postManeuverMissDistanceKm} km.`);
      refreshData();
      setTimeout(() => setOrbitalSuccessMsg(''), 5000);
    }
  };

  const handleRecalibrateSonar = (vehicleId: string) => {
    const ok = planetaryInfraService.recalibrateBenthicSonar(vehicleId);
    if (ok) {
      setBenthicSuccessMsg(`3D Bathymetric sonar calibrated: Vent ecological buffer zone verified at >800m.`);
      refreshData();
      setTimeout(() => setBenthicSuccessMsg(''), 5000);
    }
  };

  const handleInjectCo2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDacId) return;
    const inj = planetaryInfraService.injectSupercriticalCo2(selectedDacId, co2Tons);
    setDacSuccessMsg(`Injected ${inj.supercriticalLiquidCo2Tons} metric tons of supercritical CO2 into basalt well for solid calcite stone mineralization.`);
    refreshData();
    setTimeout(() => setDacSuccessMsg(''), 5000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-28">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border-b border-white/10 px-4 sm:px-8 py-8 sm:py-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-black uppercase tracking-wider mb-3">
                <Sun className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                Phases 81–85: Planetary Earth & Orbital Deep Tech Systems
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
                Planetary Scale Infrastructure
              </h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-2xl mt-2 font-medium">
                Autonomous agricultural drone swarms, superconducting fusion microgrids, orbital debris collision avoidance, deep-sea benthic exploration, and direct air carbon mineralization.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('century_frontier')}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-600/30 transition-colors flex items-center gap-1.5"
              >
                <span>Century Deep Tech (P86–P90)</span>
                <span>&rarr;</span>
              </button>
              <button
                onClick={() => setActiveTab('nextgen_frontier')}
                className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-white/10 transition-colors"
              >
                ← P76–P80
              </button>
              <button
                onClick={() => setActiveTab('home')}
                className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-white/10 transition-colors"
              >
                Home
              </button>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-8 pt-2 border-t border-white/10">
            <button
              onClick={() => setActiveSubTab('agri_drones')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'agri_drones'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Sprout className="w-4 h-4 text-emerald-300" />
              P81: Agri Drone Swarms
            </button>

            <button
              onClick={() => setActiveSubTab('fusion')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'fusion'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Atom className="w-4 h-4 text-amber-300" />
              P82: Nuclear Fusion & SMRs
            </button>

            <button
              onClick={() => setActiveSubTab('orbital_debris')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'orbital_debris'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Orbit className="w-4 h-4 text-indigo-300" />
              P83: Orbital Debris Avoidance
            </button>

            <button
              onClick={() => setActiveSubTab('deep_sea')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'deep_sea'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Waves className="w-4 h-4 text-blue-300" />
              P84: Deep-Sea Benthic Exploration
            </button>

            <button
              onClick={() => setActiveSubTab('carbon_dac')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'carbon_dac'
                  ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Wind className="w-4 h-4 text-teal-300" />
              P85: Direct Air Carbon Mineralization
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {/* ========================================================= */}
        {/* PHASE 81: Agri Drone Swarms & Precision Soil Spectroscopy */}
        {/* ========================================================= */}
        {activeSubTab === 'agri_drones' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {agriSuccessMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {agriSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {fields.map(f => (
                <div key={f.id} className="bg-slate-900 border border-emerald-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {f.cropType.replace(/_/g, ' ')} • {f.hectares} Ha
                      </span>
                      <h3 className="font-black text-lg text-white mt-2 leading-tight">{f.farmName}</h3>
                    </div>
                    <Sprout className="w-6 h-6 text-emerald-400 shrink-0" />
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Vegetation Health (NDVI):</span>
                      <span className="font-bold text-emerald-400 font-mono">{(f.averageNdviScore * 100).toFixed(0)}% (Peak Canopy)</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Soil Moisture:</span>
                      <span className="font-bold text-cyan-300 font-mono">{f.soilMoisturePct}%</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Spectroscopy N-P-K:</span>
                      <span className="font-bold text-white font-mono">{f.nitrogenPpm}N / {f.phosphorusPpm}P / {f.potassiumPpm}K</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Autonomous Swarm Size:</span>
                      <span className="font-bold text-white">{f.droneSwarmSize} Multi-Rotors</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Dispatch Swarm Mission Form & Live Swarm Queues */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white flex items-center gap-2 mb-4">
                  <Droplets className="w-5 h-5 text-emerald-400" />
                  Dispatch Precision Agricultural Drone Swarm
                </h3>

                <form onSubmit={handleLaunchAgriMission} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Target Farm Field</label>
                    <select
                      value={selectedFieldId}
                      onChange={e => setSelectedFieldId(e.target.value)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      {fields.map(f => (
                        <option key={f.id} value={f.id}>{f.farmName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Mission Protocol</label>
                    <select
                      value={agriTaskType}
                      onChange={e => setAgriTaskType(e.target.value as any)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="MULTISPECTRAL_NDVI_SCAN">Multispectral NDVI Canopy Diagnostic Scan</option>
                      <option value="PRECISION_BIO_FERTILIZER_SPRAY">Precision Targeted Bio-Fertilizer Spray</option>
                      <option value="POLLINATION_SURGE">Autonomous Micro-Pollination Wave</option>
                      <option value="THERMAL_CANOPY_SURVEY">Infrared Thermal Water Stress Survey</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <Sprout className="w-4 h-4" />
                    Launch Swarm Formation
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white mb-4">Active Swarm Flight Telemetry</h3>
                <div className="space-y-3">
                  {missions.map(m => (
                    <div key={m.id} className="p-4 bg-white/5 rounded-2xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-emerald-300">{m.taskType.replace(/_/g, ' ')}</span>
                        <p className="text-slate-400 mt-0.5">
                          Swarm Nodes: {m.droneSwarmIds.join(', ')} • {m.launchedAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-cyan-300">Batt {m.batteryAvgPct}%</span>
                        <span className="font-black text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-full uppercase text-[10px]">
                          {m.missionStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 82: Nuclear Fusion & SMR Clean Microgrid */}
        {/* ========================================================= */}
        {activeSubTab === 'fusion' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {fusionSuccessMsg && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-3 text-amber-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {fusionSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {fusionPlants.map(p => (
                <div key={p.id} className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {p.technologyType.replace(/_/g, ' ')}
                      </span>
                      <h3 className="font-black text-xl text-white mt-2 leading-tight">{p.plantName}</h3>
                      <p className="text-xs text-slate-400 mt-1">{p.locationCoordinates}</p>
                    </div>
                    <Atom className="w-7 h-7 text-amber-400 shrink-0 animate-pulse" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-6">
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Power Output</span>
                      <span className="text-lg font-black text-emerald-400 font-mono">{p.currentPowerOutputMWe} MWe</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Core Temp</span>
                      <span className="text-lg font-black text-amber-400 font-mono">{p.coreTemperatureKelvinOrKeV}</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Q-Factor (Gain)</span>
                      <span className="text-lg font-black text-cyan-300 font-mono">Q={p.qFactorFusionEnergyGain}</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Magnetic Field</span>
                      <span className="text-lg font-black text-indigo-300 font-mono">{p.magneticFieldTesla} T</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleTuneMagneticField(p.id)}
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-black text-xs shadow-lg shadow-amber-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Tune Magnetic Field & Optimize Fusion Gain (+0.25T)
                  </button>
                </div>
              ))}
            </div>

            {/* Plasma Diagnostics Table */}
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-amber-400" />
                Live Magnetic Confinement Diagnostics Stream
              </h3>

              <div className="space-y-3">
                {diagnostics.map(d => (
                  <div key={d.id} className="p-4 bg-white/5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                    <div>
                      <span className="text-amber-300 font-bold">{d.shotRunNumber}</span>
                      <p className="text-slate-400 text-[11px] font-sans mt-0.5">
                        Confinement: {d.plasmaConfinementSeconds}s | Density: {d.electronDensityM3} | Impurity: {d.impurityRadiationFractionPct}%
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-400 font-bold">Thermal Eff: {d.thermalEfficiencyPct}%</span>
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 rounded font-black text-[10px]">
                        {d.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 83: Orbital Debris Tracking & Collision Avoidance */}
        {/* ========================================================= */}
        {activeSubTab === 'orbital_debris' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {orbitalSuccessMsg && (
              <div className="p-4 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center gap-3 text-indigo-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {orbitalSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {conjunctionAlerts.map(alert => (
                <div key={alert.id} className="bg-slate-900 border border-indigo-500/20 rounded-3xl p-6 shadow-xl">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className={`text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md border ${
                        alert.threatSeverity === 'CRITICAL_COLLISION_WARNING'
                          ? 'bg-red-500/20 text-red-300 border-red-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      }`}>
                        {alert.threatSeverity.replace(/_/g, ' ')}
                      </span>
                      <h4 className="font-black text-lg text-white mt-2">{alert.debrisNoradCatalogId}</h4>
                      <p className="text-xs text-slate-400 mt-1">Target Asset: {alert.targetAssetSatelliteName}</p>
                    </div>
                    <Orbit className="w-6 h-6 text-indigo-400 shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs mb-5 font-mono">
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Miss Distance</span>
                      <span className="text-base font-bold text-red-400">{alert.missDistanceMeters}m</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Relative Velocity</span>
                      <span className="text-base font-bold text-white">{alert.relativeVelocityKms} km/s</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleExecuteAvoidanceBurn(alert.id)}
                    disabled={alert.threatSeverity === 'SAFE_DISPERSED'}
                    className={`w-full py-2.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 ${
                      alert.threatSeverity === 'SAFE_DISPERSED'
                        ? 'bg-white/10 text-slate-500 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    {alert.threatSeverity === 'SAFE_DISPERSED' ? 'Threat Neutralized' : 'Execute Ion Thruster Avoidance Burn'}
                  </button>
                </div>
              ))}
            </div>

            {/* Avoidance Maneuvers Executed */}
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-black text-white mb-4">Satellite Maneuver Propulsion Log</h3>
              <div className="space-y-2">
                {avoidanceManeuvers.map(m => (
                  <div key={m.id} className="p-3 bg-white/5 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-white">{m.satelliteName}</span>
                      <p className="text-slate-400 text-[11px] font-mono mt-0.5">
                        Engine: {m.propulsionEngineType} • Delta-V: {m.deltaVMetersPerSec} m/s • Burn: {m.burnDurationSeconds}s
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-400 font-bold font-mono">Cleared: {m.postManeuverMissDistanceKm} km</span>
                      <span className="text-[10px] font-black uppercase text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded">
                        {m.executionStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 84: Deep-Sea Hydrothermal Mineral & Autonomous Benthic AUVs */}
        {/* ========================================================= */}
        {activeSubTab === 'deep_sea' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {benthicSuccessMsg && (
              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-center gap-3 text-blue-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {benthicSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {expeditions.map(exp => (
                <div key={exp.id} className="bg-slate-900 border border-blue-500/20 rounded-3xl p-6 shadow-xl">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        {exp.oceanBasinLocation.replace(/_/g, ' ')}
                      </span>
                      <h4 className="font-black text-xl text-white mt-2 leading-tight">{exp.vehicleName}</h4>
                      <p className="text-xs text-slate-400 mt-1">{exp.vehicleType.replace(/_/g, ' ')}</p>
                    </div>
                    <Waves className="w-7 h-7 text-blue-400 shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-5 font-mono">
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Abyssal Depth</span>
                      <span className="text-base font-bold text-white">{exp.depthMeters.toLocaleString()}m</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Pressure</span>
                      <span className="text-base font-bold text-cyan-300">{exp.ambientPressureAtm} atm</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Vent Stand-off</span>
                      <span className="text-base font-bold text-emerald-400">{exp.environmentalBiomassProximityMeters}m</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRecalibrateSonar(exp.id)}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Calibrate 3D Bathymetric Sonar & Confirm Eco-Buffer
                  </button>
                </div>
              ))}
            </div>

            {/* Hydrothermal Sites */}
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-black text-white mb-3">Hydrothermal Black Smoker Geochemical Telemetry</h3>
              <div className="space-y-3">
                {hydrothermalSites.map(site => (
                  <div key={site.id} className="p-4 bg-white/5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-black text-white">{site.siteName}</span>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Fluid Temp: {site.hydrothermalFluidTempCelsius}°C | pH: {site.phAcidityLevel} | Methane: {site.dissolvedMethaneNmKg} nM/kg
                      </p>
                    </div>
                    <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded">
                      {site.ecozoneProtectionClass.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 85: Direct Air Carbon Capture & Geological Mineralization */}
        {/* ========================================================= */}
        {activeSubTab === 'carbon_dac' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {dacSuccessMsg && (
              <div className="p-4 bg-teal-500/10 border border-teal-500/30 rounded-2xl flex items-center gap-3 text-teal-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {dacSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dacSites.map(site => (
                <div key={site.id} className="bg-slate-900 border border-teal-500/20 rounded-3xl p-6 shadow-xl">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-teal-500/20 text-teal-300 border border-teal-500/30">
                        {site.cdrCreditVerificationStandard}
                      </span>
                      <h4 className="font-black text-xl text-white mt-2 leading-tight">{site.facilityName}</h4>
                      <p className="text-xs text-slate-400 mt-1">{site.region}</p>
                    </div>
                    <Wind className="w-7 h-7 text-teal-400 shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-5 font-mono">
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Active Fans</span>
                      <span className="text-base font-bold text-white">{site.activeCollectorFans} / {site.solidSorbentFanCount}</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Capture Rate</span>
                      <span className="text-base font-bold text-teal-300">{site.currentCo2CaptureRateKgPerHour.toLocaleString()} kg/hr</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl">
                      <span className="text-slate-400 block font-sans">Stone Mineralized</span>
                      <span className="text-base font-bold text-emerald-400">{site.totalMetricTonsPermanentlyMineralized.toLocaleString()} Tons</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Air Injection Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white flex items-center gap-2 mb-4">
                  <Mountain className="w-5 h-5 text-teal-400" />
                  Pump Supercritical CO2 into Basalt Well
                </h3>

                <form onSubmit={handleInjectCo2} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Target DAC Facility</label>
                    <select
                      value={selectedDacId}
                      onChange={e => setSelectedDacId(e.target.value)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-teal-500"
                    >
                      {dacSites.map(s => (
                        <option key={s.id} value={s.id}>{s.facilityName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">CO2 Injection Volume (Metric Tons)</label>
                    <input
                      type="number"
                      step="10"
                      value={co2Tons}
                      onChange={e => setCo2Tons(parseFloat(e.target.value) || 100)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500 font-mono"
                    />
                  </div>

                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-300 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-teal-300">
                      <ShieldCheck className="w-4 h-4" />
                      Permanent Basalt Calcite Mineralization (Carbfix)
                    </div>
                    <p className="text-[11px] text-slate-400">
                      CO2 dissolves in water and reacts with sub-surface divalent cations (Ca²⁺, Mg²⁺, Fe²⁺) to turn permanently into solid stone within 730 days.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-black text-sm shadow-lg shadow-teal-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <Mountain className="w-4 h-4" />
                    Inject & Mineralize Permanently
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white mb-4">Basalt Well Injection Records</h3>
                <div className="space-y-3">
                  {injections.map(inj => (
                    <div key={inj.id} className="p-4 bg-white/5 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-bold text-white font-mono">{inj.injectionWellId}</span>
                        <p className="text-slate-400 text-[11px] mt-0.5">
                          Tons: {inj.supercriticalLiquidCo2Tons}t | Pore Pressure: {inj.reservoirPorePressureBar} bar | Calcite Days: {inj.mineralPrecipitationEstimatedDays}d
                        </p>
                      </div>
                      <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded font-mono">
                        Puro.earth Verified
                      </span>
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
