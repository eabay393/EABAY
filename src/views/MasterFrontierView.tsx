import React, { useState, useEffect } from 'react';
import { 
  Zap, Wrench, Droplets, Binary, Compass,
  CheckCircle2, AlertTriangle, RefreshCw,
  Shield, ShieldCheck, ChevronRight, Activity,
  Layers, Thermometer, Wind, Radio, Database,
  Cpu, ArrowUpRight, Lock, Satellite
} from 'lucide-react';
import { masterCenturyService } from '../lib/commerce/masterCenturyService';
import { 
  SuperconductingHtsCableLink,
  CryogenicCoolingStation,
  OrbitalIsamServiceCraft,
  MicrogravitySynthesisJob,
  AtmosphericFogHarvesterSite,
  DnaStorageArchiveEnclave,
  MolecularSynthesisBatch,
  CryosphereGlacialSensorTether,
  SubIceAuvMission
} from '../types';
import { useAppStore } from '../store/useAppStore';

type MasterSubTab = 'hts_supergrid' | 'orbital_isam' | 'fog_harvesting' | 'dna_storage' | 'cryosphere_robotics';

export const MasterFrontierView: React.FC = () => {
  const { setActiveTab } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState<MasterSubTab>('hts_supergrid');
  const [notification, setNotification] = useState<string | null>(null);

  // P91
  const [htsLinks, setHtsLinks] = useState<SuperconductingHtsCableLink[]>([]);
  const [coolingStations, setCoolingStations] = useState<CryogenicCoolingStation[]>([]);

  // P92
  const [isamCrafts, setIsamCrafts] = useState<OrbitalIsamServiceCraft[]>([]);
  const [synthesisJobs, setSynthesisJobs] = useState<MicrogravitySynthesisJob[]>([]);

  // P93
  const [fogSites, setFogSites] = useState<AtmosphericFogHarvesterSite[]>([]);

  // P94
  const [dnaEnclaves, setDnaEnclaves] = useState<DnaStorageArchiveEnclave[]>([]);
  const [synthesisBatches, setSynthesisBatches] = useState<MolecularSynthesisBatch[]>([]);

  // P95
  const [glacialTethers, setGlacialTethers] = useState<CryosphereGlacialSensorTether[]>([]);
  const [auvMissions, setAuvMissions] = useState<SubIceAuvMission[]>([]);

  const loadData = () => {
    setHtsLinks(masterCenturyService.getHtsLinks());
    setCoolingStations(masterCenturyService.getCoolingStations());
    setIsamCrafts(masterCenturyService.getIsamCrafts());
    setSynthesisJobs(masterCenturyService.getSynthesisJobs());
    setFogSites(masterCenturyService.getFogSites());
    setDnaEnclaves(masterCenturyService.getDnaEnclaves());
    setSynthesisBatches(masterCenturyService.getSynthesisBatches());
    setGlacialTethers(masterCenturyService.getGlacialTethers());
    setAuvMissions(masterCenturyService.getAuvMissions());
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // P91 Actions
  const handleChillDown = (id: string) => {
    const updated = masterCenturyService.chillDownSuperconductor(id);
    if (updated) {
      loadData();
      showToast(`Superconductor Chilled: ${updated.corridorName} is now at ${updated.liquidNitrogenTempKelvin} K`);
    }
  };

  const handleTuneVacuum = (id: string) => {
    const updated = masterCenturyService.tuneCryocoolerFlow(id);
    if (updated) {
      loadData();
      showToast(`Vacuum Insulation Purged: ${updated.corridorName} pressure at ${updated.vacuumInsulationPressureTorr} Torr`);
    }
  };

  // P92 Actions
  const handleDocking = (id: string) => {
    const updated = masterCenturyService.dispatchIsamDocking(id);
    if (updated) {
      loadData();
      showToast(`ISAM Manipulator Engaged: ${updated.callsign} locked on ${updated.targetClientSatelliteName}`);
    }
  };

  const handleSynthesizeCrystals = (jobId: string) => {
    const updated = masterCenturyService.synthesizeMicrogravityCrystals(jobId);
    if (updated) {
      loadData();
      showToast(`Microgravity Crystal Progress: ${updated.productType} reached ${updated.completionPct}% (${updated.yieldGrams}g)`);
    }
  };

  // P93 Actions
  const handleCleanseMesh = (siteId: string) => {
    const updated = masterCenturyService.triggerElectrostaticCleanse(siteId);
    if (updated) {
      loadData();
      showToast(`Electrostatic Cleanse: ${updated.siteName} yield increased to ${updated.dailyWaterYieldLiters.toLocaleString()} L/day`);
    }
  };

  const handleInjectAquifer = (siteId: string) => {
    const updated = masterCenturyService.injectCleanAquiferReserve(siteId);
    if (updated) {
      loadData();
      showToast(`Aquifer Recharge: ${updated.siteName} injection rate raised to ${updated.aquiferInjectionRateLitersHour} L/hr`);
    }
  };

  // P94 Actions
  const handleDnaSynthesis = (id: string) => {
    const updated = masterCenturyService.initiateDeNovoDnaSynthesis(id);
    if (updated) {
      loadData();
      showToast(`De Novo Enzymatic Synthesis: ${updated.enclaveCode} stored data expanded to ${updated.storedDataPetabytes} PB`);
    }
  };

  const handleVerifyHash = (id: string) => {
    const updated = masterCenturyService.verifyOligoSequencingHash(id);
    if (updated) {
      loadData();
      showToast(`Sequencing Verification Passed: ${updated.enclaveCode} Reed-Solomon parity validated (0 errors)`);
    }
  };

  // P95 Actions
  const handleLaunchAuv = (id: string) => {
    const updated = masterCenturyService.launchSubIceAuvSurvey(id);
    if (updated) {
      loadData();
      showToast(`Sub-Ice AUV Dispatched: Surveying ${updated.glacierName} grounding line cavity`);
    }
  };

  const handleRecalibrateSignal = (id: string) => {
    const updated = masterCenturyService.recalibrateGroundingLineTelemetry(id);
    if (updated) {
      loadData();
      showToast(`Acoustic Telemetry Tuned: ${updated.glacierName} signal strength at ${updated.acousticTelemetrySignalDb} dB`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-gradient-to-r from-teal-500 to-cyan-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in border border-teal-400/30">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{notification}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800/80 px-4 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-500/10 text-teal-400 border border-teal-500/30">
                Pinnacle Century Master &bull; Phases 91–95
              </span>
              <span className="text-xs text-slate-400 font-medium">Progress: 95 / 100 Parts (95.0%)</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              <Zap className="w-8 h-8 text-teal-400" />
              Superconducting Supergrid, ISAM & Molecular DNA
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Lossless cryogenic HTS continental power supergrids, in-space robotic servicing & crystal fabrication, atmospheric fog nanofiltration, petabyte enzymatic DNA storage, and Antarctic sub-glacial robotics.
            </p>
          </div>

          {/* Quick Cross-Navigation */}
          <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
            <button
              onClick={() => setActiveTab('civilization_safeguard')}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-rose-600/30 flex items-center gap-1.5 transition-all"
            >
              Civilization Safeguard &rarr;
            </button>
            <button
              onClick={() => setActiveTab('century_frontier')}
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              &larr; P86–P90
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Phase Sub-Tabs */}
        <div className="max-w-7xl mx-auto mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setActiveSubTab('hts_supergrid')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'hts_supergrid'
                ? 'bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            Superconducting Supergrid
          </button>

          <button
            onClick={() => setActiveSubTab('orbital_isam')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'orbital_isam'
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Satellite className="w-4 h-4" />
            Orbital ISAM Servicing
          </button>

          <button
            onClick={() => setActiveSubTab('fog_harvesting')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'fog_harvesting'
                ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Droplets className="w-4 h-4" />
            Atmospheric Fog Desalination
          </button>

          <button
            onClick={() => setActiveSubTab('dna_storage')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'dna_storage'
                ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Binary className="w-4 h-4" />
            Molecular DNA Storage
          </button>

          <button
            onClick={() => setActiveSubTab('cryosphere_robotics')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
              activeSubTab === 'cryosphere_robotics'
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" />
            Cryosphere Glacial Robotics
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">

        {/* ========================================================= */}
        {/* TAB 1: P91 Superconducting HTS Supergrid                 */}
        {/* ========================================================= */}
        {activeSubTab === 'hts_supergrid' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-teal-950/20 border border-teal-900/40">
              <div>
                <h2 className="text-xl font-bold text-teal-300 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-teal-400" />
                  Liquid-Nitrogen High-Temperature Superconducting (HTS) Supergrid
                </h2>
                <p className="text-xs text-teal-200/80 mt-1 max-w-2xl">
                  Transmitting 10–15 Gigawatts of renewable power across 1,000+ km with virtually zero resistive loss (0.02%) enclosed within vacuum-jacketed cryogenic envelopes cooled to 68K.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-teal-950/40 px-3 py-2 rounded-xl border border-teal-800/40">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Lossless Core: Active Superconduction</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {htsLinks.map(link => (
                <div key={link.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-teal-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                        {link.id}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {link.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1">{link.corridorName}</h3>
                    <p className="text-xs text-slate-400 mb-4">{link.sourceHub} &rarr; {link.destinationHub}</p>

                    <div className="grid grid-cols-3 gap-2 text-xs mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Capacity:</span>
                        <span className="font-bold text-teal-400">{link.capacityGigawatts} GW</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Length:</span>
                        <span className="font-bold text-white">{link.lengthKm.toLocaleString()} km</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Core Temp:</span>
                        <span className="font-bold text-cyan-400">{link.liquidNitrogenTempKelvin} K</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 mb-4 text-slate-300">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Resistive Losses:</span>
                        <span className="font-bold text-emerald-400">{link.electricalLossPct}% (Superconducting)</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Cryocooler Stations:</span>
                        <span className="font-mono text-white">{link.cryocoolerStationCount} distributed units</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Vacuum Cryostat:</span>
                        <span className="font-mono text-slate-300">{link.vacuumInsulationPressureTorr} Torr</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => handleChillDown(link.id)}
                      className="flex-1 py-2 px-3 bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Thermometer className="w-3.5 h-3.5" />
                      Chill-Down Liquid N2
                    </button>
                    <button
                      onClick={() => handleTuneVacuum(link.id)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                      title="Purge Vacuum Cryostat"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-teal-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Cryogenic Cooling Stations */}
            <div>
              <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-teal-400" />
                Distributed Cryogenic Liquefaction & Vacuum Stations
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coolingStations.map(station => (
                  <div key={station.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-teal-400">{station.id}</span>
                        <span className="text-[10px] font-bold text-slate-400">KM Marker: {station.kilometerMarker}</span>
                      </div>
                      <div className="text-xs text-slate-300">
                        LN2 Flow: <span className="font-bold text-white">{station.liquidNitrogenFlowLitersPerMin} L/min</span> &bull; Compressor: <span className="font-mono text-teal-400">{station.compressorPowerKw} kW</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {station.operationalHealth}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: P92 Autonomous Orbital ISAM Servicing              */}
        {/* ========================================================= */}
        {activeSubTab === 'orbital_isam' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-cyan-950/20 border border-cyan-900/40">
              <div>
                <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
                  <Satellite className="w-6 h-6 text-cyan-400" />
                  Autonomous In-Space Servicing, Assembly & Manufacturing (ISAM)
                </h2>
                <p className="text-xs text-cyan-200/80 mt-1 max-w-2xl">
                  Autonomous orbital service craft refueling GEO satellites, assembling structural trusses with 7-DOF dexterous robotic arms, and synthesizing ultra-pure ZBLAN optical fibers in microgravity vacuum.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-cyan-950/40 px-3 py-2 rounded-xl border border-cyan-800/40">
                <Wrench className="w-4 h-4 text-cyan-400" />
                <span>Manipulator Ready: 7-DOF Active</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {isamCrafts.map(craft => (
                <div key={craft.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                        {craft.callsign}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {craft.servicingStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1">{craft.currentMissionType.replace(/_/g, ' ')}</h3>
                    <p className="text-xs text-slate-400 mb-4">Target: {craft.targetClientSatelliteName} (Alt: {craft.orbitAltitudeKm.toLocaleString()} km)</p>

                    <div className="grid grid-cols-3 gap-2 text-xs mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Propellant:</span>
                        <span className="font-bold text-cyan-400">{craft.propellantRemainingKg} kg</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Robotic Arm:</span>
                        <span className="font-bold text-white">{craft.roboticArmDof}-DOF</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Alignment:</span>
                        <span className="font-bold text-emerald-400">±{craft.dockingAlignmentMm} mm</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDocking(craft.id)}
                    className="w-full py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Engage Robotic Docking Latches
                  </button>
                </div>
              ))}
            </div>

            {/* Microgravity Manufacturing Jobs */}
            <div>
              <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" />
                Orbital Microgravity Crystal & Fiber Synthesis Jobs
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {synthesisJobs.map(job => (
                  <div key={job.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-mono text-cyan-400">{job.id}</span>
                        <span className="text-[10px] font-bold text-emerald-400">Purity: {job.purityPct}%</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-2">{job.productType.replace(/_/g, ' ')}</h4>

                      <div className="mb-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-slate-400">Crystal Growth:</span>
                          <span className="font-bold text-white">{job.completionPct}% ({job.yieldGrams}g)</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-cyan-400 h-1.5 rounded-full transition-all duration-500"
                            style={{ width: `${job.completionPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSynthesizeCrystals(job.id)}
                      className="w-full py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-semibold border border-slate-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Advance Molecular Vapor Deposition
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: P93 Atmospheric Fog Harvesting                     */}
        {/* ========================================================= */}
        {activeSubTab === 'fog_harvesting' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-sky-950/20 border border-sky-900/40">
              <div>
                <h2 className="text-xl font-bold text-sky-300 flex items-center gap-2">
                  <Droplets className="w-6 h-6 text-sky-400" />
                  Atmospheric Fog Desalination & Coastal Graphene Nanofiltration
                </h2>
                <p className="text-xs text-sky-200/80 mt-1 max-w-2xl">
                  Harvesting moisture directly from maritime marine layer fog nets in hyper-arid coastlines, filtering through 4-stage graphene-oxide membranes with zero energy-intensive thermal desalination.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-sky-950/40 px-3 py-2 rounded-xl border border-sky-800/40">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>WHO Potable Certified: Re-mineralized</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {fogSites.map(site => (
                <div key={site.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-sky-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                        {site.id}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {site.systemState.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1">{site.siteName}</h3>
                    <p className="text-xs text-slate-400 mb-4">{site.coastalBiome}</p>

                    <div className="grid grid-cols-3 gap-2 text-xs mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Daily Yield:</span>
                        <span className="font-bold text-sky-400">{site.dailyWaterYieldLiters.toLocaleString()} L</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Mesh Area:</span>
                        <span className="font-bold text-white">{site.collectorMeshAreaM2.toLocaleString()} m²</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Relative Humidity:</span>
                        <span className="font-bold text-emerald-400">{site.relativeHumidityPct}%</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 mb-4 text-slate-300">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Nanofiltration:</span>
                        <span className="font-bold text-white">{site.nanofiltrationStages}-Stage Graphene Oxide</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Aquifer Injection:</span>
                        <span className="font-mono text-sky-300">{site.aquiferInjectionRateLitersHour} L/hr</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Purity Grade:</span>
                        <span className="font-semibold text-emerald-400">{site.mineralRebalancingStatus.replace(/_/g, ' ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => handleCleanseMesh(site.id)}
                      className="flex-1 py-2 px-3 bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Electrostatic Mesh Cleanse
                    </button>
                    <button
                      onClick={() => handleInjectAquifer(site.id)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                      title="Boost Deep Aquifer Injection"
                    >
                      <Droplets className="w-3.5 h-3.5 text-sky-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: P94 Molecular DNA Data Storage                     */}
        {/* ========================================================= */}
        {activeSubTab === 'dna_storage' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-violet-950/20 border border-violet-900/40">
              <div>
                <h2 className="text-xl font-bold text-violet-300 flex items-center gap-2">
                  <Binary className="w-6 h-6 text-violet-400" />
                  Synthetic Biology DNA Data Storage & Enzymatic Archival Enclaves
                </h2>
                <p className="text-xs text-violet-200/80 mt-1 max-w-2xl">
                  Encoding hundreds of petabytes into synthetic DNA oligonucleotides with million-fold volumetric density and thousands of years of zero-power stability at -18°C.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-violet-950/40 px-3 py-2 rounded-xl border border-violet-800/40">
                <Lock className="w-4 h-4 text-violet-400" />
                <span>Cold Enclave Immutable</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {dnaEnclaves.map(enc => (
                <div key={enc.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-violet-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
                        {enc.enclaveCode}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                        {enc.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-1">{enc.archiveDomain.replace(/_/g, ' ')}</h3>
                    <p className="text-xs text-slate-400 mb-4">{enc.facilityLocation}</p>

                    <div className="grid grid-cols-3 gap-2 text-xs mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Stored Data:</span>
                        <span className="font-bold text-violet-400">{enc.storedDataPetabytes} PB</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Oligo Strands:</span>
                        <span className="font-bold text-white">{enc.synthesizedOligoCountBillions} B</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Temp:</span>
                        <span className="font-bold text-cyan-400">{enc.storageMediumTempCelsius}°C</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 mb-4 text-slate-300">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Synthesis Speed:</span>
                        <span className="font-mono text-white">{enc.enzymaticSynthesisThroughputMbPerSec} MB/sec</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Read Recovery Error Rate:</span>
                        <span className="font-mono text-emerald-400">{enc.readRecoveryErrorRatePct}% (Reed-Solomon Parity)</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => handleDnaSynthesis(enc.id)}
                      className="flex-1 py-2 px-3 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Binary className="w-3.5 h-3.5" />
                      De Novo Enzymatic Synthesis
                    </button>
                    <button
                      onClick={() => handleVerifyHash(enc.id)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                      title="Verify DNA Sequencing Hash"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Synthesis Batches */}
            <div>
              <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                <Database className="w-5 h-5 text-violet-400" />
                Validated Molecular DNA Base-Pair Batches
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {synthesisBatches.map(batch => (
                  <div key={batch.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono text-violet-400">{batch.id}</span>
                      <span className="text-[10px] font-bold text-emerald-400">Enzyme: {batch.polymeraseEnzymePurityPct}% Pure</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-2">{batch.datasetName}</h4>
                    <div className="text-xs text-slate-400 flex items-center justify-between bg-slate-950 p-2 rounded-lg">
                      <span>Encoded Base Pairs: <strong className="text-white">{(batch.encodedBasePairs / 1000000000).toFixed(1)} Gbp</strong></span>
                      <span>Cycle: <strong className="text-violet-300">{batch.synthesisCycleSeconds}s</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: P95 Polar Cryosphere Glacial Telemetry             */}
        {/* ========================================================= */}
        {activeSubTab === 'cryosphere_robotics' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-blue-950/20 border border-blue-900/40">
              <div>
                <h2 className="text-xl font-bold text-blue-300 flex items-center gap-2">
                  <Compass className="w-6 h-6 text-blue-400" />
                  Polar & Cryosphere Autonomous Ice-Shelf Robotics & Grounding Line Telemetry
                </h2>
                <p className="text-xs text-blue-200/80 mt-1 max-w-2xl">
                  Robotic sub-ice autonomous underwater vehicles (AUVs) and thermal sensor tethers penetrating deep Antarctic ice shelves to monitor grounding line retreat and circumpolar ocean heat flux.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs bg-blue-950/40 px-3 py-2 rounded-xl border border-blue-800/40">
                <Activity className="w-4 h-4 text-blue-400" />
                <span>Acoustic Tether: Streaming</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {glacialTethers.map(tether => (
                <div key={tether.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        {tether.id}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        {tether.sensorStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-1">{tether.glacierName}</h3>
                    <p className="text-xs text-slate-400 mb-4">{tether.region.replace(/_/g, ' ')}</p>

                    <div className="grid grid-cols-3 gap-2 text-xs mb-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Ice Thickness:</span>
                        <span className="font-bold text-white">{tether.iceShelfThicknessMeters} m</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Ocean Temp:</span>
                        <span className="font-bold text-rose-400">+{tether.subIceCavityOceanTempCelsius}°C</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Basal Melt:</span>
                        <span className="font-bold text-amber-400">{tether.basalMeltRateMetersPerYear} m/yr</span>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 mb-4 text-slate-300">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Grounding Line Retreat:</span>
                        <span className="font-mono text-rose-300">{tether.groundingLineRetreatSpeedMetersPerYear} m/year</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Assigned Sub-Ice AUV:</span>
                        <span className="font-semibold text-blue-300">{tether.subIceAuvCallsign}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Acoustic Signal:</span>
                        <span className="font-mono text-slate-300">{tether.acousticTelemetrySignalDb} dB</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center gap-2">
                    <button
                      onClick={() => handleLaunchAuv(tether.id)}
                      className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      Deploy Sub-Ice Cavity AUV
                    </button>
                    <button
                      onClick={() => handleRecalibrateSignal(tether.id)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                      title="Recalibrate Acoustic Transceiver"
                    >
                      <Radio className="w-3.5 h-3.5 text-blue-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* AUV Missions */}
            <div>
              <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                <Compass className="w-5 h-5 text-blue-400" />
                Active Under-Ice Autonomous Submersible Transects
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {auvMissions.map(auv => (
                  <div key={auv.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-blue-400 font-bold">{auv.subName}</span>
                        <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                          {auv.missionPhase.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="text-xs text-slate-300">
                        Depth: <strong className="text-white">{auv.diveDepthMeters} m</strong> &bull; Seafloor Altitude: <strong className="text-cyan-400">{auv.seafloorDistanceMeters} m</strong>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <span className="text-[10px] text-slate-500 block">Battery:</span>
                      <span className="font-bold text-emerald-400">{auv.batteryRemainingPct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
