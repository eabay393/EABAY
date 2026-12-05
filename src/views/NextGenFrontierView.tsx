import React, { useState, useEffect } from 'react';
import { 
  Ship, ShieldAlert, Flame, FileCheck, FastForward,
  CheckCircle2, AlertTriangle, RefreshCw, KeyRound,
  Layers, Activity, Compass, Cpu, Anchor, 
  MapPin, Check, Radio, Gauge, Zap, ArrowRight, ShieldCheck,
  ChevronRight, Box, Waves
} from 'lucide-react';
import { nextGenFrontierService } from '../lib/commerce/nextGenFrontierService';
import { useAppStore } from '../store/useAppStore';
import { 
  MaritimePortTerminal, 
  ContainerVesselBerthAssignment, 
  AutomatedTerminalJob, 
  PqcKeyEnclave, 
  PqcEncryptedPayloadAudit, 
  GeothermalLoopSite, 
  SubterraneanAcousticSensor, 
  ClinicalTrialProtocol, 
  PatientTeleConsentRecord, 
  HyperloopPneumaticCorridor, 
  HyperloopPodDispatch 
} from '../types';

export const NextGenFrontierView: React.FC = () => {
  const { setActiveTab } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState<'maritime' | 'pqc' | 'geothermal' | 'clinical' | 'hyperloop'>('maritime');

  // P76 State
  const [terminals, setTerminals] = useState<MaritimePortTerminal[]>([]);
  const [vessels, setVessels] = useState<ContainerVesselBerthAssignment[]>([]);
  const [jobs, setJobs] = useState<AutomatedTerminalJob[]>([]);
  const [containerNumber, setContainerNumber] = useState('');
  const [isoType, setIsoType] = useState<'40FT_HIGH_CUBE' | '20FT_STANDARD' | '45FT_REEFER_CONTAINER'>('40FT_HIGH_CUBE');
  const [weightTons, setWeightTons] = useState(26.5);
  const [maritimeSuccessMsg, setMaritimeSuccessMsg] = useState('');

  // P77 State
  const [enclaves, setEnclaves] = useState<PqcKeyEnclave[]>([]);
  const [audits, setAudits] = useState<PqcEncryptedPayloadAudit[]>([]);
  const [pqcSuccessMsg, setPqcSuccessMsg] = useState('');

  // P78 State
  const [geoSites, setGeoSites] = useState<GeothermalLoopSite[]>([]);
  const [acousticSensors, setAcousticSensors] = useState<SubterraneanAcousticSensor[]>([]);
  const [geoSuccessMsg, setGeoSuccessMsg] = useState('');

  // P79 State
  const [trials, setTrials] = useState<ClinicalTrialProtocol[]>([]);
  const [consents, setConsents] = useState<PatientTeleConsentRecord[]>([]);
  const [selectedTrialId, setSelectedTrialId] = useState('');
  const [cohortName, setCohortName] = useState('Arm 1 (Active Immunotherapy)');
  const [trialSuccessMsg, setTrialSuccessMsg] = useState('');

  // P80 State
  const [corridors, setCorridors] = useState<HyperloopPneumaticCorridor[]>([]);
  const [podDispatches, setPodDispatches] = useState<HyperloopPodDispatch[]>([]);
  const [selectedCorridorId, setSelectedCorridorId] = useState('');
  const [podClass, setPodClass] = useState<'PASSENGER_EXECUTIVE' | 'HIGH_PRIORITY_CARGO' | 'ORGAN_TRANSIT_SUBSONIC'>('PASSENGER_EXECUTIVE');
  const [hyperSuccessMsg, setHyperSuccessMsg] = useState('');

  const refreshData = () => {
    setTerminals(nextGenFrontierService.getPortTerminals());
    setVessels(nextGenFrontierService.getVesselAssignments());
    setJobs(nextGenFrontierService.getTerminalJobs());

    setEnclaves(nextGenFrontierService.getPqcEnclaves());
    setAudits(nextGenFrontierService.getPqcAudits());

    setGeoSites(nextGenFrontierService.getGeothermalSites());
    setAcousticSensors(nextGenFrontierService.getAcousticSensors());

    const tProtocols = nextGenFrontierService.getTrialProtocols();
    setTrials(tProtocols);
    if (!selectedTrialId && tProtocols.length > 0) {
      setSelectedTrialId(tProtocols[0].id);
    }
    setConsents(nextGenFrontierService.getTeleConsents());

    const hCorridors = nextGenFrontierService.getHyperloopCorridors();
    setCorridors(hCorridors);
    if (!selectedCorridorId && hCorridors.length > 0) {
      setSelectedCorridorId(hCorridors[0].id);
    }
    setPodDispatches(nextGenFrontierService.getPodDispatches());
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Actions
  const handleDispatchAgvJob = (e: React.FormEvent) => {
    e.preventDefault();
    const newJob = nextGenFrontierService.dispatchAgvJob({
      containerNumber: containerNumber || undefined,
      isoType,
      weightTons
    });
    setMaritimeSuccessMsg(`AGV automated transfer initiated: Container ${newJob.containerNumber} queued for ${newJob.assignedAgvId}`);
    setContainerNumber('');
    refreshData();
    setTimeout(() => setMaritimeSuccessMsg(''), 5000);
  };

  const handleRotateEnclave = (enclaveId: string) => {
    const success = nextGenFrontierService.rotatePqcKeyEnclave(enclaveId);
    if (success) {
      setPqcSuccessMsg(`Cryptographic Enclave ${enclaveId} rotated with post-quantum lattice keys.`);
      refreshData();
      setTimeout(() => setPqcSuccessMsg(''), 5000);
    }
  };

  const handleCalibrateSensor = (sensorId: string) => {
    const ok = nextGenFrontierService.calibrateAcousticSensor(sensorId);
    if (ok) {
      setGeoSuccessMsg(`Acoustic Sensor ${sensorId} calibrated: Baseline noise filtered, leak alarm cleared.`);
      refreshData();
      setTimeout(() => setGeoSuccessMsg(''), 5000);
    }
  };

  const handleEnrollSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrialId) return;
    const rec = nextGenFrontierService.enrollSubject(selectedTrialId, cohortName);
    setTrialSuccessMsg(`Subject enrolled: ${rec.anonymizedSubjectHash} with Zero-Knowledge verification & eConsent.`);
    refreshData();
    setTimeout(() => setTrialSuccessMsg(''), 5000);
  };

  const handleLaunchHyperloop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCorridorId) return;
    const pod = nextGenFrontierService.launchHyperloopPod(selectedCorridorId, podClass);
    setHyperSuccessMsg(`Pod ${pod.podCallsign} injected into vacuum tube corridor: Cruise speed 1,000+ km/h.`);
    refreshData();
    setTimeout(() => setHyperSuccessMsg(''), 5000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-28">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-b border-white/10 px-4 sm:px-8 py-8 sm:py-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-black uppercase tracking-wider mb-3">
                <Compass className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                Phases 76–80: Next-Gen Autonomous Logistics & Post-Quantum Grid
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight font-display">
                Next-Gen Frontier Infrastructure
              </h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-2xl mt-2 font-medium">
                Autonomous maritime gantry yards, lattice post-quantum HSM keys, deep geothermal district networks, decentralized clinical trials, and pneumatic hyperloop tube transit.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('planetary_infra')}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-lg shadow-emerald-600/30 transition-colors"
              >
                Planetary Infra (P81–P85) →
              </button>
              <button
                onClick={() => setActiveTab('frontier_deeptech')}
                className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-white/10 transition-colors"
              >
                ← Deep Tech (P71–P75)
              </button>
              <button
                onClick={() => setActiveTab('home')}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition-colors"
              >
                Return to Home
              </button>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar mt-8 pt-2 border-t border-white/10">
            <button
              onClick={() => setActiveSubTab('maritime')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'maritime'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Ship className="w-4 h-4 text-blue-300" />
              P76: Maritime & Robot Ports
            </button>

            <button
              onClick={() => setActiveSubTab('pqc')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'pqc'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <KeyRound className="w-4 h-4 text-purple-300" />
              P77: Post-Quantum Crypto (PQC)
            </button>

            <button
              onClick={() => setActiveSubTab('geothermal')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'geothermal'
                  ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-300" />
              P78: Subterranean Geothermal
            </button>

            <button
              onClick={() => setActiveSubTab('clinical')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'clinical'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <FileCheck className="w-4 h-4 text-emerald-300" />
              P79: Clinical Trials & Tele-Consent
            </button>

            <button
              onClick={() => setActiveSubTab('hyperloop')}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-black text-xs sm:text-sm whitespace-nowrap transition-all ${
                activeSubTab === 'hyperloop'
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <FastForward className="w-4 h-4 text-cyan-300" />
              P80: Pneumatic Hyperloop
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {/* ========================================================= */}
        {/* PHASE 76: Autonomous Maritime Cargo & Port Terminal Yard */}
        {/* ========================================================= */}
        {activeSubTab === 'maritime' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {maritimeSuccessMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {maritimeSuccessMsg}
              </div>
            )}

            {/* Ports KPI */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {terminals.map(terminal => (
                <div key={terminal.id} className="bg-slate-900 border border-white/10 rounded-3xl p-5 shadow-xl relative overflow-hidden">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30">
                        {terminal.countryCode} • Quay Automation {terminal.quayCraneAutomatedRatio}%
                      </span>
                      <h3 className="font-black text-lg text-white mt-2 leading-tight">{terminal.name}</h3>
                    </div>
                    <Anchor className="w-6 h-6 text-blue-400 shrink-0" />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-white/5 p-2.5 rounded-xl">
                      <span className="text-slate-400 font-medium block">Daily Throughput</span>
                      <span className="text-base font-black text-white">{terminal.throughputTeuPerDay.toLocaleString()} TEU</span>
                    </div>
                    <div className="bg-white/5 p-2.5 rounded-xl">
                      <span className="text-slate-400 font-medium block">ASC Crane Load</span>
                      <span className="text-base font-black text-emerald-400">{terminal.ascCraneUtilizationPct}%</span>
                    </div>
                    <div className="bg-white/5 p-2.5 rounded-xl">
                      <span className="text-slate-400 font-medium block">Tide Draft Limit</span>
                      <span className="text-base font-black text-white">{terminal.tideDraftLimitMeters}m</span>
                    </div>
                    <div className="bg-white/5 p-2.5 rounded-xl">
                      <span className="text-slate-400 font-medium block">Customs State</span>
                      <span className="text-base font-black text-blue-400">{terminal.customsClearanceStatus}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Dispatch Container AGV Form & Active Berth Assignments */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white flex items-center gap-2 mb-4">
                  <Box className="w-5 h-5 text-blue-400" />
                  Dispatch Quayside Autonomous AGV
                </h3>

                <form onSubmit={handleDispatchAgvJob} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Container Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. EABU-882914-1"
                      value={containerNumber}
                      onChange={e => setContainerNumber(e.target.value)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-400 block mb-1">ISO Container Type</label>
                      <select
                        value={isoType}
                        onChange={e => setIsoType(e.target.value as any)}
                        className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="40FT_HIGH_CUBE">40ft High Cube</option>
                        <option value="20FT_STANDARD">20ft Standard</option>
                        <option value="45FT_REEFER_CONTAINER">45ft Reefer Cold-Power</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-400 block mb-1">Weight (Tons)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={weightTons}
                        onChange={e => setWeightTons(parseFloat(e.target.value) || 20)}
                        className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black text-sm shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <Box className="w-4 h-4" />
                    Assign AGV Yard Transfer Job
                  </button>
                </form>
              </div>

              {/* Vessels & Jobs Table */}
              <div className="lg:col-span-7 space-y-6">
                <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                  <h3 className="text-lg font-black text-white mb-4 flex items-center justify-between">
                    <span>Moored & Incoming Container Vessels</span>
                    <span className="text-xs font-bold text-slate-400">{vessels.length} Active Mega-Vessels</span>
                  </h3>

                  <div className="space-y-3">
                    {vessels.map(v => (
                      <div key={v.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <Ship className="w-4 h-4 text-blue-400" />
                            <h4 className="font-black text-sm text-white">{v.vesselName}</h4>
                            <span className="text-[10px] text-slate-400 font-mono">({v.vesselImo})</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            {v.assignedBerthName} • Draft: {v.draftDepthMeters}m • Discharging {v.teusToDischarge.toLocaleString()} / {v.teusTotal.toLocaleString()} TEUs
                          </p>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                          v.status === 'MOORED_DISCHARGING' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}>
                          {v.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                  <h3 className="text-lg font-black text-white mb-3">Live AGV Yard Queues</h3>
                  <div className="space-y-2">
                    {jobs.map(j => (
                      <div key={j.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-cyan-400" />
                          <span className="font-mono font-bold text-white">{j.containerNumber}</span>
                          <span className="text-slate-400 text-[11px]">→ {j.targetYardSlot} ({j.assignedAgvId})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono">Batt {j.batteryPctAgv}%</span>
                          <span className="font-black text-blue-400 uppercase text-[10px] px-2 py-0.5 bg-blue-500/20 rounded">
                            {j.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 77: Quantum-Resistant Cryptography & PQC HSM */}
        {/* ========================================================= */}
        {activeSubTab === 'pqc' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {pqcSuccessMsg && (
              <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-2xl flex items-center gap-3 text-purple-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {pqcSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {enclaves.map(enc => (
                <div key={enc.id} className="bg-slate-900 border border-purple-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        {enc.algorithmStandard}
                      </span>
                      <h3 className="font-black text-lg text-white mt-2 leading-tight">{enc.enclaveName}</h3>
                    </div>
                    <KeyRound className="w-6 h-6 text-purple-400 shrink-0" />
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">HSM Security Level:</span>
                      <span className="font-bold text-white font-mono">{enc.hsmProvider}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Key Bit Strength:</span>
                      <span className="font-bold text-white font-mono">{enc.keyBitStrength} bits</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Quantum Vulnerability Score:</span>
                      <span className={`font-black ${enc.quantumVulnerabilityRiskScore < 5 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {enc.quantumVulnerabilityRiskScore}/100 (Optimal)
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-white/5">
                      <span className="text-slate-400">Active Lattice Keys:</span>
                      <span className="font-bold text-white">{enc.activeKeysCount}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRotateEnclave(enc.id)}
                    className="w-full mt-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-black text-xs shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Rotate Enclave Post-Quantum Keys
                  </button>
                </div>
              ))}
            </div>

            {/* Audit Log Table */}
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-400" />
                Live Post-Quantum Cryptographic Handshake Audit Stream
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-slate-400 border-b border-white/10 font-bold">
                    <tr>
                      <th className="pb-3">Transaction Digest</th>
                      <th className="pb-3">Subsystem</th>
                      <th className="pb-3">Algorithm</th>
                      <th className="pb-3">Lattice Level</th>
                      <th className="pb-3">Latency</th>
                      <th className="pb-3">Signature</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {audits.map(aud => (
                      <tr key={aud.id} className="hover:bg-white/5">
                        <td className="py-3 font-mono text-purple-300 font-bold">{aud.transactionDigest}</td>
                        <td className="py-3 text-slate-300">{aud.sourceSubsystem}</td>
                        <td className="py-3 text-slate-400">{aud.encryptionAlgorithm}</td>
                        <td className="py-3 font-bold text-white">{aud.latticeSecurityLevel}</td>
                        <td className="py-3 font-mono text-emerald-400">{aud.latencyMicros} µs</td>
                        <td className="py-3">
                          <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                            <Check className="w-3.5 h-3.5" /> Valid PQC
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 78: Subterranean Geothermal & Acoustic Utility */}
        {/* ========================================================= */}
        {activeSubTab === 'geothermal' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {geoSuccessMsg && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center gap-3 text-amber-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {geoSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {geoSites.map(site => (
                <div key={site.id} className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {site.operationalStatus}
                      </span>
                      <h3 className="font-black text-xl text-white mt-2 leading-tight">{site.siteName}</h3>
                      <p className="text-xs text-slate-400 mt-1">{site.region}</p>
                    </div>
                    <Flame className="w-7 h-7 text-amber-400 shrink-0" />
                  </div>

                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Borehole Depth</span>
                      <span className="text-lg font-black text-white font-mono">{site.depthMeters}m</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Underground Temp</span>
                      <span className="text-lg font-black text-amber-400 font-mono">{site.undergroundTempCelsius}°C</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Thermal Energy</span>
                      <span className="text-lg font-black text-emerald-400 font-mono">{site.thermalMWhGeneratedToday} MWh</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Buildings Heated</span>
                      <span className="text-lg font-black text-cyan-400 font-mono">{site.districtHeatingServedBuildings.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Subterranean Acoustic Sensors */}
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-black text-white mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Waves className="w-5 h-5 text-amber-400" />
                  Sub-Surface Acoustic Leak Detection & Pipeline Telemetry
                </span>
                <span className="text-xs font-bold text-slate-400">{acousticSensors.length} Acoustic Nodes Active</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {acousticSensors.map(s => (
                  <div key={s.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-amber-300">{s.sensorUid}</span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                          s.vibrationAnomalyDetected ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {s.vibrationAnomalyDetected ? 'Anomaly Warning' : 'Normal'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-bold mt-2">{s.utilityType} (Depth: {s.depthMeters}m)</p>
                      <div className="mt-3 space-y-1 text-xs text-slate-400">
                        <div className="flex justify-between">
                          <span>Acoustic Decibels:</span>
                          <span className="font-mono text-white font-bold">{s.acousticDecibels} dB</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Leak Probability:</span>
                          <span className="font-mono text-amber-400 font-bold">{s.leakProbabilityPct}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Soil Moisture:</span>
                          <span className="font-mono text-cyan-400 font-bold">{s.soilMoisturePct}%</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCalibrateSensor(s.id)}
                      className="mt-4 w-full py-2 bg-amber-600/30 hover:bg-amber-600 text-amber-200 rounded-xl font-bold text-xs border border-amber-500/40 transition-colors"
                    >
                      Calibrate & Filter Acoustic Baseline
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 79: Clinical Trial Protocols & Tele-Consent */}
        {/* ========================================================= */}
        {activeSubTab === 'clinical' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {trialSuccessMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {trialSuccessMsg}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Enroll Subject Form */}
              <div className="lg:col-span-5 bg-slate-900 border border-emerald-500/20 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white flex items-center gap-2 mb-4">
                  <FileCheck className="w-5 h-5 text-emerald-400" />
                  Decentralized Patient Tele-Consent (eICF)
                </h3>

                <form onSubmit={handleEnrollSubject} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Select Study Protocol</label>
                    <select
                      value={selectedTrialId}
                      onChange={e => setSelectedTrialId(e.target.value)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    >
                      {trials.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.protocolCode} - {t.therapeuticArea}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Cohort / Arm Allocation</label>
                    <input
                      type="text"
                      value={cohortName}
                      onChange={e => setCohortName(e.target.value)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-300 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                      <ShieldCheck className="w-4 h-4" />
                      FDA 21 CFR Part 11 Compliant Biometric Signature
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Patient private identification hash is encrypted using Zero-Knowledge proofs. Subject medical record remains completely non-attributable on-chain.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <FileCheck className="w-4 h-4" />
                    Verify ZK-Proof & Execute eConsent
                  </button>
                </form>
              </div>

              {/* Trials Overview */}
              <div className="lg:col-span-7 space-y-4">
                {trials.map(trial => (
                  <div key={trial.id} className="bg-slate-900 border border-white/10 rounded-3xl p-5 shadow-xl">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {trial.phase} • {trial.therapeuticArea}
                        </span>
                        <h4 className="font-black text-base text-white mt-2 leading-tight">{trial.studyTitle}</h4>
                        <p className="text-xs text-slate-400 mt-1">Code: {trial.protocolCode} | Lot: {trial.investigationalProductBatch}</p>
                      </div>
                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase bg-blue-500/20 text-blue-300">
                        {trial.status}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-white/5 p-2.5 rounded-xl">
                        <span className="text-slate-400 block">Enrolled / Target</span>
                        <span className="font-black text-white">{trial.activeEnrolledPatients} / {trial.targetEnrollment}</span>
                      </div>
                      <div className="bg-white/5 p-2.5 rounded-xl">
                        <span className="text-slate-400 block">Randomization</span>
                        <span className="font-bold text-emerald-400">{trial.doubleBlindRandomizationRatio}</span>
                      </div>
                      <div className="bg-white/5 p-2.5 rounded-xl">
                        <span className="text-slate-400 block">Amendment</span>
                        <span className="font-bold text-slate-300">{trial.protocolAmendmentVersion}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Consent Log */}
                <div className="bg-slate-900 border border-white/10 rounded-3xl p-5 shadow-xl">
                  <h4 className="text-sm font-black text-white mb-3">Enrolled Tele-Consent Records</h4>
                  <div className="space-y-2">
                    {consents.map(c => (
                      <div key={c.id} className="p-3 bg-white/5 rounded-xl flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono font-bold text-emerald-300">{c.anonymizedSubjectHash}</span>
                          <span className="text-slate-400 text-[11px] block">{c.cohortName} • Dosing: {c.dosingCompliancePct}%</span>
                        </div>
                        <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded">
                          ZK Verified
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PHASE 80: High-Speed Hyperloop & Maglev Pneumatic Tube */}
        {/* ========================================================= */}
        {activeSubTab === 'hyperloop' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {hyperSuccessMsg && (
              <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-2xl flex items-center gap-3 text-cyan-300 text-sm font-bold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {hyperSuccessMsg}
              </div>
            )}

            {/* Corridors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {corridors.map(c => (
                <div key={c.id} className="bg-slate-900 border border-cyan-500/20 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-1 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {c.operationalState}
                      </span>
                      <h3 className="font-black text-xl text-white mt-2 leading-tight">{c.corridorName}</h3>
                      <p className="text-xs text-slate-400 mt-1">{c.fromStation} ➔ {c.toStation} ({c.distanceKm} km)</p>
                    </div>
                    <FastForward className="w-7 h-7 text-cyan-400 shrink-0" />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Tube Pressure</span>
                      <span className="text-lg font-black text-cyan-400 font-mono">{c.tubePressureMillibar} mbar</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Design Speed</span>
                      <span className="text-lg font-black text-white font-mono">{c.maxSpeedKmh} km/h</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Active Pods</span>
                      <span className="text-lg font-black text-emerald-400 font-mono">{c.currentActivePods}</span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-2xl">
                      <span className="text-slate-400 font-medium block">Maglev Airgap</span>
                      <span className="text-lg font-black text-indigo-300 font-mono">{c.maglevLevitationGapMm} mm</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Launch Pod Form & Active Dispatches */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white flex items-center gap-2 mb-4">
                  <Gauge className="w-5 h-5 text-cyan-400" />
                  Dispatch Subsonic Pod into Vacuum Tube
                </h3>

                <form onSubmit={handleLaunchHyperloop} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Select Corridor</label>
                    <select
                      value={selectedCorridorId}
                      onChange={e => setSelectedCorridorId(e.target.value)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                    >
                      {corridors.map(c => (
                        <option key={c.id} value={c.id}>{c.corridorName}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Pod Classification</label>
                    <select
                      value={podClass}
                      onChange={e => setPodClass(e.target.value as any)}
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="PASSENGER_EXECUTIVE">Passenger Executive Pod (28 seats)</option>
                      <option value="HIGH_PRIORITY_CARGO">High-Priority Express Cargo (8 pallets)</option>
                      <option value="ORGAN_TRANSIT_SUBSONIC">Emergency Cryo Organ Subsonic Capsule</option>
                    </select>
                  </div>

                  <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-300 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-cyan-400">
                      <Zap className="w-4 h-4" />
                      Linear Induction Motor (LIM) Magnetic Propulsion
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Pod accelerates to 1,000+ km/h in 90 seconds within near-vacuum pressure (0.95 mbar) without acoustic sonic boom.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-black text-sm shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <FastForward className="w-4 h-4" />
                    Inject Pod into Airlock & Launch
                  </button>
                </form>
              </div>

              {/* Active Pods Table */}
              <div className="lg:col-span-7 bg-slate-900 border border-white/10 rounded-3xl p-6 shadow-xl">
                <h3 className="text-lg font-black text-white mb-4 flex items-center justify-between">
                  <span>In-Flight Hyperloop Pod Telemetry</span>
                  <span className="text-xs font-bold text-cyan-400">{podDispatches.length} Pods in Vacuum Tubes</span>
                </h3>

                <div className="space-y-3">
                  {podDispatches.map(p => (
                    <div key={p.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <Gauge className="w-4 h-4 text-cyan-400" />
                          <h4 className="font-black text-sm text-white">{p.podCallsign}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">({p.podClass})</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          {p.corridorName} • ETA: {p.arrivalTimeEta}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs font-mono">
                          <span className="text-cyan-300 font-bold">Speed: {p.currentSpeedKmh} km/h</span>
                          <span className="text-slate-400">G-Force: {p.gForceTelemetric}g</span>
                          <span className="text-amber-400">LIM: {p.linearInductionMotorKw} kW</span>
                        </div>
                      </div>

                      <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {p.dispatchStatus}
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
