import React, { useState, useEffect } from 'react';
import { 
  Sun, Flame, Radio, Dna, Activity,
  CheckCircle2, AlertTriangle, RefreshCw,
  Zap, Shield, ShieldCheck, ChevronRight,
  Plane, Wind, Droplets, Target, Cpu, 
  Layers, Lock, Database, Compass, ArrowUpRight
} from 'lucide-react';
import { deepFrontierCenturyService } from '../lib/commerce/deepFrontierCenturyService';
import { 
  SpaceSolarSatellitePlatform, 
  GroundRectennaStation, 
  WildfireResponseSector, 
  AerialFirefightingFleet, 
  StratosphericHapsStation, 
  BiofermentationVessel, 
  CultivatedBiomassBatch, 
  QuantumGravimeterSensorStation 
} from '../types';
import { useAppStore } from '../store/useAppStore';

type CenturySubTab = 'ssp_power' | 'wildfire_aviation' | 'haps_telecom' | 'biomanufacturing' | 'quantum_gravimetry';

export const CenturyFrontierView: React.FC = () => {
  const { setActiveTab } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState<CenturySubTab>('ssp_power');
  const [notification, setNotification] = useState<string | null>(null);

  // P86 State
  const [sspSatellites, setSspSatellites] = useState<SpaceSolarSatellitePlatform[]>([]);
  const [groundRectennas, setGroundRectennas] = useState<GroundRectennaStation[]>([]);

  // P87 State
  const [wildfireSectors, setWildfireSectors] = useState<WildfireResponseSector[]>([]);
  const [firefightingFleets, setFirefightingFleets] = useState<AerialFirefightingFleet[]>([]);

  // P88 State
  const [hapsStations, setHapsStations] = useState<StratosphericHapsStation[]>([]);

  // P89 State
  const [bioVessels, setBioVessels] = useState<BiofermentationVessel[]>([]);
  const [cultivatedBatches, setCultivatedBatches] = useState<CultivatedBiomassBatch[]>([]);

  // P90 State
  const [gravimeterStations, setGravimeterStations] = useState<QuantumGravimeterSensorStation[]>([]);

  const loadData = () => {
    setSspSatellites(deepFrontierCenturyService.getSspSatellites());
    setGroundRectennas(deepFrontierCenturyService.getGroundRectennas());
    setWildfireSectors(deepFrontierCenturyService.getWildfireSectors());
    setFirefightingFleets(deepFrontierCenturyService.getFirefightingFleets());
    setHapsStations(deepFrontierCenturyService.getHapsStations());
    setBioVessels(deepFrontierCenturyService.getBioVessels());
    setCultivatedBatches(deepFrontierCenturyService.getCultivatedBatches());
    setGravimeterStations(deepFrontierCenturyService.getGravimeterStations());
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // P86 Actions
  const handleTuneSspBeam = (id: string) => {
    const updated = deepFrontierCenturyService.tuneMicrowaveBeamingPhasedArray(id);
    if (updated) {
      loadData();
      showToast(`Beam Phased Array Calibrated: ${updated.name} (Eff: ${updated.conversionEfficiencyPct}%)`);
    }
  };

  const handleToggleRectennaInterlock = (id: string) => {
    const updated = deepFrontierCenturyService.toggleGroundRectennaInterlock(id);
    if (updated) {
      loadData();
      showToast(`Rectenna Interlock: ${updated.name} is now ${updated.operationalSafetyInterlock}`);
    }
  };

  const handleEclipseTransition = (id: string) => {
    const updated = deepFrontierCenturyService.simulateOrbitalEclipseTransition(id);
    if (updated) {
      loadData();
      showToast(`Satellite Status: ${updated.name} is ${updated.status}`);
    }
  };

  // P87 Actions
  const handleDeployRetardant = (id: string) => {
    const updated = deepFrontierCenturyService.deployRetardantDrop(id);
    if (updated) {
      loadData();
      showToast(`Payload Dropped: ${updated.tailNumber} discharged retardant over fire perimeter!`);
    }
  };

  const handleRerouteCorridor = (id: string) => {
    const updated = deepFrontierCenturyService.rerouteEvacuationCorridor(id);
    if (updated) {
      loadData();
      showToast(`Evacuation Corridor ${updated.incidentName}: Safe Status = ${updated.evacuationCorridorSafe ? 'SAFE' : 'HAZARDOUS'}`);
    }
  };

  // P88 Actions
  const handleManeuverHaps = (id: string) => {
    const updated = deepFrontierCenturyService.maneuverHapsJetstream(id);
    if (updated) {
      loadData();
      showToast(`Stratospheric HAPS Adjusted: ${updated.callsign} altitude at ${updated.operatingAltitudeKm} km`);
    }
  };

  const handleSwitchHapsMode = (id: string, mode: StratosphericHapsStation['payloadType']) => {
    const updated = deepFrontierCenturyService.switchHapsPayloadMode(id, mode);
    if (updated) {
      loadData();
      showToast(`${updated.callsign} switched payload to ${mode}`);
    }
  };

  // P89 Actions
  const handleHarvestProtein = (id: string) => {
    const updated = deepFrontierCenturyService.harvestProteinCentrifuge(id);
    if (updated) {
      loadData();
      showToast(`Centrifuge Harvest Initiated: Batch yield extracted from ${updated.vesselCode}`);
    }
  };

  const handleGlucoseFeed = (id: string) => {
    const updated = deepFrontierCenturyService.injectGlucoseNutrientFeed(id);
    if (updated) {
      loadData();
      showToast(`Nutrient Feed Injected: ${updated.vesselCode} biomass now ${updated.currentBiomassGramsPerLiter} g/L`);
    }
  };

  const handleSterilizeVessel = (id: string) => {
    const updated = deepFrontierCenturyService.runCipSipSterilization(id);
    if (updated) {
      loadData();
      showToast(`CIP/SIP Cycle Complete: ${updated.vesselCode} 100% sterilized`);
    }
  };

  // P90 Actions
  const handleLaserLock = (id: string) => {
    const updated = deepFrontierCenturyService.calibrateQuantumLaserLock(id);
    if (updated) {
      loadData();
      showToast(`Cold-Atom Laser Lock: ${updated.stationName} sensitivity tuned to ${updated.gradientSensitivityNanoG} nG`);
    }
  };

  const handleTriggerDepthScan = (id: string) => {
    const updated = deepFrontierCenturyService.triggerSubterraneanDepthScan(id);
    if (updated) {
      loadData();
      showToast(`Gravimetric Depth Scan: ${updated.stationName} anomaly score at ${updated.anomalyDetectionScoreSigma}σ`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-gradient-to-r from-amber-500 to-orange-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in border border-amber-400/30">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800/80 px-4 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Century Expansion &bull; Phases 86–90
              </span>
              <span className="text-xs text-slate-400 font-medium">Progress: 90 / 100 Parts (90.0%)</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Sun className="w-8 h-8 text-amber-400" />
              Orbital Power, Wildfire Defense & Quantum Geophysics
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Space-based microwave power beaming, autonomous airborne wildfire suppression, stratospheric 6G HAPS gliders, precision cellular fermentation, and cold-atom quantum gravimetry.
            </p>
          </div>

          {/* Quick Cross-Navigation */}
          <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
            <button
              onClick={() => setActiveTab('master_frontier')}
              className="px-3.5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-teal-600/30 flex items-center gap-1.5 transition-colors"
            >
              <span>Master Frontier (P91–95)</span>
              <span>&rarr;</span>
            </button>
            <button
              onClick={() => setActiveTab('planetary_infra')}
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              &larr; P81–85
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              Home
            </button>
          </div>
        </div>

        {/* Phase Sub-Tabs */}
        <div className="max-w-7xl mx-auto mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setActiveSubTab('ssp_power')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'ssp_power'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Sun className="w-4 h-4" />
            P86: Space Solar Power (SSPB)
          </button>

          <button
            onClick={() => setActiveSubTab('wildfire_aviation')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'wildfire_aviation'
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Flame className="w-4 h-4" />
            P87: Autonomous Wildfire Aviation
          </button>

          <button
            onClick={() => setActiveSubTab('haps_telecom')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'haps_telecom'
                ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Plane className="w-4 h-4" />
            P88: Stratospheric HAPS 6G
          </button>

          <button
            onClick={() => setActiveSubTab('biomanufacturing')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'biomanufacturing'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Dna className="w-4 h-4" />
            P89: Precision Biomanufacturing
          </button>

          <button
            onClick={() => setActiveSubTab('quantum_gravimetry')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'quantum_gravimetry'
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            P90: Quantum Gravimetry
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">

        {/* ========================================================= */}
        {/* TAB 1: P86 Space Solar Power (SSPB) & Microwave Beaming   */}
        {/* ========================================================= */}
        {activeSubTab === 'ssp_power' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-amber-950/20 border border-amber-900/40">
              <div>
                <h2 className="text-xl font-bold text-amber-300 flex items-center gap-2">
                  <Sun className="w-6 h-6 text-amber-400" />
                  Orbital Solar Satellites & Terrestrial Rectenna Grid
                </h2>
                <p className="text-xs text-amber-200/80 mt-1 max-w-2xl">
                  Collecting continuous gigawatt solar flux in Geosynchronous Orbit (GEO) without weather disruption, transmitting power via 5.8 GHz retrodirective microwave phased arrays to ground rectenna receivers.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-amber-950/40 px-3 py-2 rounded-xl border border-amber-800/40">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Pilot Beam Interlock: Active & Calibrated</span>
              </div>
            </div>

            {/* Satellites Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {sspSatellites.map(sat => (
                <div key={sat.id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {sat.id}
                      </span>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        sat.status === 'BEAMING_POWER_ACTIVE' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : sat.status === 'CALIBRATING_PHASED_ARRAY'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-700/50 text-slate-300 border border-slate-600'
                      }`}>
                        {sat.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1">{sat.name}</h3>
                    <p className="text-xs text-slate-400 mb-4">{sat.orbitalSlot}</p>

                    <div className="grid grid-cols-2 gap-3 text-xs mb-4 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Collector Area:</span>
                        <span className="font-semibold text-white">{sat.solarCollectorAreaKm2} km²</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Raw Generation:</span>
                        <span className="font-semibold text-amber-400">{sat.rawSolarPowerGigawatts} GW</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">RF Frequency:</span>
                        <span className="font-semibold text-white">{sat.microwaveTransmitterFreqGhz} GHz</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">RF Efficiency:</span>
                        <span className="font-semibold text-emerald-400">{sat.conversionEfficiencyPct}%</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 mb-4 text-slate-300">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Pointing Accuracy:</span>
                        <span className="font-mono text-white">{sat.beamPointingAccuracyArcsec}″</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Bird Deflector Radar:</span>
                        <span className="font-semibold text-emerald-400">Active Protective Swarm</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Target Ground Station:</span>
                        <span className="font-mono text-amber-300">{sat.targetGroundRectennaId}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => handleTuneSspBeam(sat.id)}
                      className="flex-1 px-3 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-xl text-xs font-semibold border border-amber-500/30 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Fine-Tune Phased Array
                    </button>
                    <button
                      onClick={() => handleEclipseTransition(sat.id)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                      title="Simulate Shadow Standby"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Terrestrial Rectenna Stations */}
            <div>
              <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-amber-400" />
                Terrestrial Phased Rectenna Reception Parks
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {groundRectennas.map(rect => (
                  <div key={rect.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-slate-400">{rect.id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        rect.operationalSafetyInterlock === 'SECURE_ACTIVE'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {rect.operationalSafetyInterlock}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-0.5">{rect.name}</h4>
                    <p className="text-xs text-slate-400 mb-3">{rect.location}, {rect.country}</p>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-3 bg-slate-950 p-2.5 rounded-lg">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Captured Power:</span>
                        <span className="font-bold text-amber-400">{rect.receivedPowerMegawatts} MW</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Grid Injection:</span>
                        <span className="font-bold text-white">{rect.gridInjectionBusVoltageKv} kV</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Diameter:</span>
                        <span className="font-semibold text-slate-300">{rect.footprintDiameterKm} km</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Atm. Loss:</span>
                        <span className="font-semibold text-emerald-400">{rect.atmosphericAttenuationLossPct}%</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleRectennaInterlock(rect.id)}
                      className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                      Toggle Pilot Safety Beam
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: P87 Autonomous Swarm Disaster Response & Wildfire  */}
        {/* ========================================================= */}
        {activeSubTab === 'wildfire_aviation' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-orange-950/20 border border-orange-900/40">
              <div>
                <h2 className="text-xl font-bold text-orange-400 flex items-center gap-2">
                  <Flame className="w-6 h-6 text-orange-500" />
                  Autonomous Airborne Wildfire Suppression Fleet
                </h2>
                <p className="text-xs text-orange-200/80 mt-1 max-w-2xl">
                  Amphibious scooper water bombers and unmanned aerial retardant swarms coordinated via thermal infrared pathfinding drones and real-time civilian evacuation corridor tracking.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-orange-950/40 px-3 py-2 rounded-xl border border-orange-800/40">
                <Plane className="w-4 h-4 text-orange-400" />
                <span>Swarm Retardant Coordination Active</span>
              </div>
            </div>

            {/* Active Fire Sectors */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {wildfireSectors.map(sec => (
                <div key={sec.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-orange-500/40 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                      {sec.id}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      sec.fireBehaviorIndex === 'EXTREME_CROWN_FIRE'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {sec.fireBehaviorIndex.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-1">{sec.incidentName}</h3>
                  <p className="text-xs text-slate-400 mb-4">{sec.location}</p>

                  <div className="mb-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Containment Status:</span>
                      <span className="font-bold text-white">{sec.containmentPct}% contained</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-orange-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${sec.containmentPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div>
                      <span className="text-slate-500 text-[10px] block">Perimeter:</span>
                      <span className="font-bold text-white">{sec.perimeterAcres.toLocaleString()} ac</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Wind Velocity:</span>
                      <span className="font-bold text-orange-400">{sec.windSpeedKts} kts ({sec.windDirectionDeg}°)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] block">Air Quality:</span>
                      <span className="font-bold text-rose-400">{sec.airQualityAqi} AQI</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">Evacuation Corridor:</span>
                      <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        sec.evacuationCorridorSafe 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : 'bg-rose-500/20 text-rose-400'
                      }`}>
                        {sec.evacuationCorridorSafe ? 'CLEAR & SAFE' : 'COMPROMISED'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRerouteCorridor(sec.id)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
                    >
                      Update Corridor
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Firefighting Fleet Aircraft */}
            <div>
              <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                <Plane className="w-5 h-5 text-orange-400" />
                Autonomous Aerial Fleet Units
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {firefightingFleets.map(craft => (
                  <div key={craft.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-orange-400 font-bold">{craft.tailNumber}</span>
                        <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                          {craft.unitType.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="text-xs space-y-1.5 mb-3">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Flight Status:</span>
                          <span className="font-semibold text-amber-300">{craft.flightMode.replace(/_/g, ' ')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Target Sector:</span>
                          <span className="font-mono text-slate-200">{craft.sectorId}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Altitude / Speed:</span>
                          <span className="font-mono text-white">{craft.altitudeFt} ft &bull; {craft.speedKnots} kts</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Payload Capacity:</span>
                          <span className="font-bold text-orange-400">{craft.payloadCapacityGallons} Gal ({craft.currentPayloadPct}%)</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeployRetardant(craft.id)}
                      disabled={craft.currentPayloadPct <= 0}
                      className="w-full py-2 px-3 bg-orange-600 hover:bg-orange-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-orange-600/20"
                    >
                      <Droplets className="w-3.5 h-3.5" />
                      Deploy Retardant Salvo
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: P88 High-Altitude Pseudo-Satellite (HAPS) Telecom   */}
        {/* ========================================================= */}
        {activeSubTab === 'haps_telecom' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-sky-950/20 border border-sky-900/40">
              <div>
                <h2 className="text-xl font-bold text-sky-400 flex items-center gap-2">
                  <Wind className="w-6 h-6 text-sky-400" />
                  Stratospheric HAPS 6G Solar Gliders & Persistent Radar
                </h2>
                <p className="text-xs text-sky-200/80 mt-1 max-w-2xl">
                  Loitering at 20 km in the calm stratosphere for months on solar-electric power, delivering ultra-low-latency direct-to-device cellular broadband and synthetic aperture radar.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-sky-950/40 px-3 py-2 rounded-xl border border-sky-800/40">
                <Radio className="w-4 h-4 text-sky-400" />
                <span>Stratospheric Fleet Nominal</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {hapsStations.map(station => (
                <div key={station.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                        {station.callsign}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {station.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1">{station.platformType.replace(/_/g, ' ')}</h3>
                    <p className="text-xs text-slate-400 mb-4">Continuous Flight: {station.currentFlightDurationDays} Days aloft</p>

                    <div className="grid grid-cols-2 gap-3 text-xs mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Altitude:</span>
                        <span className="font-bold text-sky-400">{station.operatingAltitudeKm} km</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Ground Coverage:</span>
                        <span className="font-bold text-white">{station.coverageDiameterKm} km ⌀</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Solar Efficiency:</span>
                        <span className="font-semibold text-emerald-400">{station.solarCellEfficiencyPct}% GaAs</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Battery Reserve:</span>
                        <span className="font-semibold text-amber-400">{station.batteryReservePct}%</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 mb-4 text-slate-300">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Current Payload:</span>
                        <span className="font-bold text-sky-300">{station.payloadType.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Connected Users:</span>
                        <span className="font-mono text-white">{station.connectedUserTerminals.toLocaleString()} terminals</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Loiter Radius:</span>
                        <span className="font-semibold text-slate-300">±{station.loiterRadiusKm} km</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <button
                      onClick={() => handleManeuverHaps(station.id)}
                      className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Wind className="w-3.5 h-3.5" />
                      Adjust Jetstream Altitude
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleSwitchHapsMode(station.id, 'DIRECT_TO_DEVICE_6G')}
                        className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold rounded-lg border border-slate-700 transition-colors"
                      >
                        6G Cellular
                      </button>
                      <button
                        onClick={() => handleSwitchHapsMode(station.id, 'EMERGENCY_DISASTER_MESH')}
                        className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold rounded-lg border border-slate-700 transition-colors"
                      >
                        Disaster Mesh
                      </button>
                      <button
                        onClick={() => handleSwitchHapsMode(station.id, 'SYNTHETIC_APERTURE_RADAR_MARITIME')}
                        className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold rounded-lg border border-slate-700 transition-colors"
                      >
                        SAR Radar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: P89 Biomanufacturing Precision Fermentation        */}
        {/* ========================================================= */}
        {activeSubTab === 'biomanufacturing' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-emerald-950/20 border border-emerald-900/40">
              <div>
                <h2 className="text-xl font-bold text-emerald-400 flex items-center gap-2">
                  <Dna className="w-6 h-6 text-emerald-400" />
                  Industrial Precision Fermentation & Cellular Bio-Vessels
                </h2>
                <p className="text-xs text-emerald-200/80 mt-1 max-w-2xl">
                  Recombinant protein expression (casein, mycelium scaffolds, astaxanthin) in 50,000L sterile continuous bioreactors with 96%+ livestock emissions reduction.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-emerald-950/40 px-3 py-2 rounded-xl border border-emerald-800/40">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Sterility Index: 99.98% CIP/SIP</span>
              </div>
            </div>

            {/* Bioreactor Vessels */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {bioVessels.map(vessel => (
                <div key={vessel.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {vessel.vesselCode}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {vessel.batchStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-0.5">{vessel.targetProteinProduct.replace(/_/g, ' ')}</h3>
                    <p className="text-xs text-slate-400 mb-3">{vessel.facilityLocation} &bull; {vessel.workingVolumeLiters.toLocaleString()} L</p>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Biomass Density:</span>
                        <span className="font-bold text-emerald-400">{vessel.currentBiomassGramsPerLiter} g/L</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Dissolved O2:</span>
                        <span className="font-bold text-white">{vessel.dissolvedOxygenPct}%</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">pH / Temp:</span>
                        <span className="font-semibold text-slate-200">{vessel.phLevel} pH &bull; {vessel.tempCelsius}°C</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Elapsed Time:</span>
                        <span className="font-semibold text-slate-200">{vessel.incubationHoursElapsed} hrs</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 mb-4 text-slate-300">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Glucose Feed Rate:</span>
                        <span className="font-mono text-white">{vessel.glucoseFeedRateGramsPerHour} g/hr</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Sterility Assurance:</span>
                        <span className="font-bold text-emerald-400">{vessel.sterilityIntegrityPct}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 space-y-2">
                    <button
                      onClick={() => handleHarvestProtein(vessel.id)}
                      className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Dna className="w-3.5 h-3.5" />
                      Harvest Batch Centrifuge
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleGlucoseFeed(vessel.id)}
                        className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
                      >
                        + Nutrient Feed
                      </button>
                      <button
                        onClick={() => handleSterilizeVessel(vessel.id)}
                        className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
                      >
                        CIP/SIP Sterilize
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cultivated Harvest Records */}
            <div>
              <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Validated Cellular Harvest Batches & Carbon Credits
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cultivatedBatches.map(batch => (
                  <div key={batch.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono text-emerald-400">{batch.id}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                        {batch.isoQualityCertificate}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-2">{batch.productName}</h4>

                    <div className="grid grid-cols-3 gap-2 text-xs bg-slate-950 p-2.5 rounded-lg mb-2">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Yield Extracted:</span>
                        <span className="font-bold text-white">{batch.proteinYieldKg.toLocaleString()} kg</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Purity:</span>
                        <span className="font-bold text-emerald-400">{batch.purityYieldPct}%</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Carbon Cut:</span>
                        <span className="font-bold text-amber-400">-{batch.carbonFootprintReductionVsLivestockPct}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: P90 Quantum Sensor Underground Gravimetry          */}
        {/* ========================================================= */}
        {activeSubTab === 'quantum_gravimetry' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-950/20 border border-indigo-900/40">
              <div>
                <h2 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
                  <Activity className="w-6 h-6 text-indigo-400" />
                  Cold-Atom Quantum Gravimetry & Subterranean Geophysics
                </h2>
                <p className="text-xs text-indigo-200/80 mt-1 max-w-2xl">
                  Rubidium-87 atomic interferometers mapping microgal gravity anomalies to monitor deep aquifer depletion, magma inflation, fault line tectonic stress, and subterranean voids.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-indigo-950/40 px-3 py-2 rounded-xl border border-indigo-800/40">
                <Cpu className="w-4 h-4 text-indigo-400" />
                <span>Sensitivity: 0.01 nG Quantum Baseline</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {gravimeterStations.map(station => (
                <div key={station.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        {station.id}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        station.monitoringStatus === 'ANOMALY_CONFIRMED_ALERT'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}>
                        {station.monitoringStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-0.5">{station.stationName}</h3>
                    <p className="text-xs text-slate-400 mb-3">{station.region}</p>

                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 mb-3 text-xs space-y-1">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Target Subterranean Feature:</div>
                      <div className="font-bold text-indigo-300">{station.targetSubterraneanFeature.replace(/_/g, ' ')}</div>
                      <div className="text-[11px] text-slate-400">Sensor: {station.sensorMechanism.replace(/_/g, ' ')}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-4 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Absolute Gravity:</span>
                        <span className="font-mono text-[11px] text-white">{station.absoluteGravityMicroGals.toFixed(2)} µGal</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Gradient Sensitivity:</span>
                        <span className="font-mono text-[11px] text-indigo-400">{station.gradientSensitivityNanoG} nG</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Anomaly Score:</span>
                        <span className="font-bold text-amber-400">{station.anomalyDetectionScoreSigma}σ</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Est. Depth:</span>
                        <span className="font-bold text-white">{station.estimatedDepthMeters.toLocaleString()} m</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => handleLaserLock(station.id)}
                      className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Laser Atom Lock
                    </button>
                    <button
                      onClick={() => handleTriggerDepthScan(station.id)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                      title="Trigger Gravimetric Volumetric Scan"
                    >
                      <Activity className="w-3.5 h-3.5 text-indigo-400" />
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
