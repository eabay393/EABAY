import React, { useState } from 'react';
import { 
  Zap, BatteryCharging, ShoppingBag, Stethoscope, Wrench, 
  Fingerprint, ShieldCheck, AlertCircle, CheckCircle2, Clock, 
  MapPin, RefreshCw, QrCode, ArrowUpRight, DollarSign, 
  UserCheck, Award, HeartHandshake, Eye, Sparkles, Plus,
  Sliders, ChevronRight, Activity, Cpu, Lock, Check
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { globalInfraService } from '../lib/commerce/globalInfraService';
import { walletService } from '../lib/wallet/walletService';
import { 
  EVBatterySwapStation, 
  EVCourierTelemetry, 
  DarkStoreMicroHub, 
  DarkStoreOrderJob, 
  DarkStoreInventoryItem, 
  TelehealthConsultation, 
  DigitalPrescription, 
  VerifiedHomePro, 
  HomeServiceBooking, 
  ZKBiometricCredential, 
  SecurityAccessAuditLog 
} from '../types';

export const GlobalInfraView: React.FC = () => {
  const { user, currentLocation, setActiveTab } = useAppStore();
  const userId = user?.uid || 'current-user';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Navigation module tabs for Phases 61 to 65
  const [activeModule, setActiveModule] = useState<
    'ev_fleet' | 'dark_store' | 'telehealth' | 'home_services' | 'zk_identity'
  >('ev_fleet');

  // Notification Banner
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'info' | 'error'; text: string } | null>(null);

  const showNotification = (type: 'success' | 'info' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4500);
  };

  // P61: EV Fleet & Battery Swapping State
  const [stations, setStations] = useState<EVBatterySwapStation[]>(() => globalInfraService.getSwapStations());
  const [courierTelemetry, setCourierTelemetry] = useState<EVCourierTelemetry>(() => globalInfraService.getCourierTelemetry());
  const [selectedStationId, setSelectedStationId] = useState<string>(stations[0]?.id || '');

  // P62: Dark Store Micro-Hubs & Robotics State
  const [darkHubs] = useState<DarkStoreMicroHub[]>(() => globalInfraService.getDarkStoreHubs());
  const [darkJobs, setDarkJobs] = useState<DarkStoreOrderJob[]>(() => globalInfraService.getDarkStoreJobs());
  const [darkInventory, setDarkInventory] = useState<DarkStoreInventoryItem[]>(() => globalInfraService.getDarkStoreInventory());

  // P63: Telehealth State
  const [consults, setConsults] = useState<TelehealthConsultation[]>(() => globalInfraService.getConsultations());
  const [prescriptions, setPrescriptions] = useState<DigitalPrescription[]>(() => globalInfraService.getPrescriptions());
  const [patientNameInput, setPatientNameInput] = useState('Alex Mercer');
  const [doctorSpecialty, setDoctorSpecialty] = useState<TelehealthConsultation['specialty']>('GENERAL_PRACTICE');
  const [symptomInput, setSymptomInput] = useState('Mild seasonal allergy and chest wheezing check');
  const [newMedName, setNewMedName] = useState('Amoxicillin + Clavulanate 1000mg');
  const [newMedDosage, setNewMedDosage] = useState('1 tablet twice daily with meals for 7 days');
  const [rxColdChainRequired, setRxColdChainRequired] = useState(false);

  // P64: Hyperlocal Home Services State
  const [verifiedPros] = useState<VerifiedHomePro[]>(() => globalInfraService.getVerifiedPros());
  const [homeBookings, setHomeBookings] = useState<HomeServiceBooking[]>(() => globalInfraService.getBookings());
  const [selectedProId, setSelectedProId] = useState(verifiedPros[0]?.id || '');
  const [serviceJobTitle, setServiceJobTitle] = useState('Rapid Inverter & Circuit Board Inspection');

  // P65: ZK Biometric Identity State
  const [zkCredentials, setZkCredentials] = useState<ZKBiometricCredential[]>(() => globalInfraService.getZKCredentials());
  const [auditLogs, setAuditLogs] = useState<SecurityAccessAuditLog[]>(() => globalInfraService.getSecurityAuditLogs());
  const [zkCandidateName, setZkCandidateName] = useState('David K. Mokoena');
  const [zkCandidateRole, setZkCandidateRole] = useState<ZKBiometricCredential['userType']>('COURIER_PARTNER');

  // P61 Handlers
  const handleReserveSwap = (stationId: string) => {
    const success = globalInfraService.reserveSwapSlot(stationId);
    if (success) {
      setStations(globalInfraService.getSwapStations());
      setCourierTelemetry(globalInfraService.getCourierTelemetry());
      showNotification('success', 'Swap slot reserved! Navigate to designated VoltGrid robotic bay.');
    } else {
      showNotification('error', 'No fully charged battery packs currently ready at this station.');
    }
  };

  const handleExecuteSwap = (stationId: string) => {
    const res = globalInfraService.executeQuickBatterySwap(stationId);
    if (res.success) {
      setStations(globalInfraService.getSwapStations());
      setCourierTelemetry(globalInfraService.getCourierTelemetry());
      showNotification('success', 'Battery successfully swapped! SoC restored to 100% (+145 km range).');
    }
  };

  // P62 Handlers
  const handleAdvanceJob = (jobId: string) => {
    const updated = globalInfraService.advanceJobStatus(jobId);
    if (updated) {
      setDarkJobs(globalInfraService.getDarkStoreJobs());
      showNotification('info', `Order ${jobId} updated to ${updated.status.replace(/_/g, ' ')}`);
    }
  };

  const handleRestock = (itemId: string, name: string) => {
    globalInfraService.restockDarkStoreItem(itemId, 25);
    setDarkInventory(globalInfraService.getDarkStoreInventory());
    showNotification('success', `Restocked 25 units of ${name} via AMR autonomous replenishment bot.`);
  };

  // P63 Handlers
  const handleBookConsult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientNameInput.trim()) return;
    const newConsult = globalInfraService.bookConsultation(patientNameInput, doctorSpecialty, symptomInput);
    setConsults(globalInfraService.getConsultations());
    showNotification('success', `Consultation ${newConsult.id} scheduled. Doctor will join virtual room.`);
  };

  const handleIssueRx = (consultId: string) => {
    const rx = globalInfraService.issuePrescriptionFromConsult(consultId, newMedName, newMedDosage, rxColdChainRequired);
    setConsults(globalInfraService.getConsultations());
    setPrescriptions(globalInfraService.getPrescriptions());
    showNotification('success', `Cryptographic e-Rx ${rx.id} generated with verified doctor license!`);
  };

  const handleDispatchRx = (rxId: string) => {
    globalInfraService.dispatchRxToPharmacy(rxId);
    setPrescriptions(globalInfraService.getPrescriptions());
    showNotification('success', `e-Rx ${rxId} sent for automated fulfillment & delivery dispatch!`);
  };

  // P64 Handlers
  const handleBookPro = (e: React.FormEvent) => {
    e.preventDefault();
    const pro = verifiedPros.find(p => p.id === selectedProId);
    const amount = pro ? pro.hourlyRate : 350;
    const booking = globalInfraService.bookHomeService(selectedProId, serviceJobTitle, amount);
    setHomeBookings(globalInfraService.getBookings());
    showNotification('success', `Technician booked! ${currencySymbol}${amount} locked securely in EABAY Escrow.`);
  };

  const handleReleaseEscrow = (bookingId: string) => {
    globalInfraService.releaseBookingEscrow(bookingId);
    setHomeBookings(globalInfraService.getBookings());
    walletService.topUp({
      userId,
      amount: 15,
      method: 'PROMO_CREDIT'
    });
    showNotification('success', 'Job completed and approved! Escrow payment released to verified technician.');
  };

  // P65 Handlers
  const handleZKEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zkCandidateName.trim()) return;
    const cred = globalInfraService.performZKBiometricScan(zkCandidateName, zkCandidateRole);
    setZkCredentials(globalInfraService.getZKCredentials());
    setAuditLogs(globalInfraService.getSecurityAuditLogs());
    showNotification('success', `Biometric Pass Enclave issued: DID ${cred.didHash.substring(0, 20)}...`);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-28">
      {/* Top Header Hub */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 border-b border-indigo-900/50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>EABAY Super App Infrastructure • Phases 61–65</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
                Global Infrastructure & AI Edge Hub
              </h1>
              <p className="text-slate-400 text-sm sm:text-base mt-1 max-w-3xl">
                Real-time EV swap telemetry, automated dark store picking robotics, on-demand certified telehealth consults, verified home services escrow, and zero-knowledge biometric credentials.
              </p>
            </div>

            {/* Quick action buttons to previous hubs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveTab('mobility_hub')}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition shadow-md"
              >
                <span>Mobility & Food Halls (P66–P70)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('advanced_ecosystem')}
                className="px-3.5 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition"
              >
                <span>Drones & Cold-Chain (P56–P60)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('home')}
                className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs sm:text-sm font-semibold transition"
              >
                Back to Store
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6">
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>VoltGrid EV Hubs</span>
                <BatteryCharging className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-lg font-bold text-white mt-1">3 Active Stations</div>
              <div className="text-[11px] text-emerald-400 mt-0.5">34 Packs Charged</div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Dark Store SLA</span>
                <Clock className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-lg font-bold text-white mt-1">10-Min Target</div>
              <div className="text-[11px] text-blue-400 mt-0.5">99.85% Accuracy</div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Telehealth MDs</span>
                <Stethoscope className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-lg font-bold text-white mt-1">On-Call Ready</div>
              <div className="text-[11px] text-rose-400 mt-0.5">e-Rx Auto-Sync</div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Verified Pros</span>
                <Wrench className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-lg font-bold text-white mt-1">4 Trades Live</div>
              <div className="text-[11px] text-amber-400 mt-0.5">Escrow Guaranteed</div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>ZK Biometric Pass</span>
                <Fingerprint className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-lg font-bold text-white mt-1">Enclave L3</div>
              <div className="text-[11px] text-purple-400 mt-0.5">Anti-Spoof 3D</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex overflow-x-auto no-scrollbar gap-2 p-1.5 bg-slate-800/80 rounded-2xl border border-slate-700/80">
          <button
            onClick={() => setActiveModule('ev_fleet')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition ${
              activeModule === 'ev_fleet'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>P61: EV Fleet & Battery Swapping</span>
          </button>

          <button
            onClick={() => setActiveModule('dark_store')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition ${
              activeModule === 'dark_store'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>P62: Dark Store & AMR Robotics</span>
          </button>

          <button
            onClick={() => setActiveModule('telehealth')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition ${
              activeModule === 'telehealth'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            <span>P63: Telehealth & Virtual Doctor</span>
          </button>

          <button
            onClick={() => setActiveModule('home_services')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition ${
              activeModule === 'home_services'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>P64: Hyperlocal Home Services</span>
          </button>

          <button
            onClick={() => setActiveModule('zk_identity')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm whitespace-nowrap transition ${
              activeModule === 'zk_identity'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            <Fingerprint className="w-4 h-4" />
            <span>P65: ZK-KYC Biometric Passport</span>
          </button>
        </div>

        {/* Feedback Alert Banner */}
        {feedbackMsg && (
          <div
            className={`mt-4 p-3.5 rounded-xl border flex items-center gap-3 text-sm animate-fadeIn ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200'
                : feedbackMsg.type === 'error'
                ? 'bg-rose-950/80 border-rose-500/40 text-rose-200'
                : 'bg-blue-950/80 border-blue-500/40 text-blue-200'
            }`}
          >
            {feedbackMsg.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
            {feedbackMsg.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
            {feedbackMsg.type === 'info' && <Sparkles className="w-5 h-5 text-blue-400 shrink-0" />}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODULE 1: P61 EV FLEET & BATTERY SWAPPING GRID */}
        {/* ========================================================= */}
        {activeModule === 'ev_fleet' && (
          <div className="mt-6 space-y-6">
            {/* Courier Telemetry Live Card */}
            <div className="bg-gradient-to-r from-emerald-950/60 via-slate-800 to-slate-900 border border-emerald-500/30 rounded-2xl p-5 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-base">EABAY Electric Courier Telemetry</span>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-300">
                        {courierTelemetry.vehiclePlate}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      ID: {courierTelemetry.courierId} • Real-time CAN-Bus Telemetry Node
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleExecuteSwap(selectedStationId || stations[0].id)}
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-emerald-900/50 transition"
                  >
                    <BatteryCharging className="w-4 h-4" />
                    <span>Run Robot Battery Swap (100% Boost)</span>
                  </button>
                </div>
              </div>

              {/* Telemetry Visuals */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t border-slate-700/60">
                <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-700">
                  <span className="text-xs text-slate-400">State of Charge (SoC)</span>
                  <div className="text-xl font-black text-emerald-400 mt-1 flex items-baseline gap-1">
                    {courierTelemetry.batterySoCPercent}%
                    <span className="text-[11px] font-medium text-slate-400">
                      ({courierTelemetry.rangeRemainingKm} km range)
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${courierTelemetry.batterySoCPercent}%` }}
                    />
                  </div>
                </div>

                <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-700">
                  <span className="text-xs text-slate-400">State of Health (SoH)</span>
                  <div className="text-xl font-black text-white mt-1">
                    {courierTelemetry.batterySoHPercent}%
                  </div>
                  <span className="text-[11px] text-emerald-400">Optimal Cell Degradation</span>
                </div>

                <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-700">
                  <span className="text-xs text-slate-400">Carbon Offset</span>
                  <div className="text-xl font-black text-emerald-300 mt-1">
                    {courierTelemetry.carbonSavedKg} kg CO₂
                  </div>
                  <span className="text-[11px] text-slate-400">Green Delivery Certified</span>
                </div>

                <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-700">
                  <span className="text-xs text-slate-400">Swap Bay Status</span>
                  <div className="text-xl font-black text-white mt-1 uppercase">
                    {courierTelemetry.swapStatus}
                  </div>
                  <span className="text-[11px] text-blue-400">Zero-Emission Dispatch</span>
                </div>
              </div>
            </div>

            {/* Stations Directory */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  <span>VoltGrid Automated Battery Swapping Stations</span>
                </h2>
                <span className="text-xs text-slate-400">Fast 180s Robot Swap Guarantee</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {stations.map(station => (
                  <div
                    key={station.id}
                    onClick={() => setSelectedStationId(station.id)}
                    className={`bg-slate-800/80 border rounded-2xl p-4 cursor-pointer transition relative overflow-hidden ${
                      selectedStationId === station.id
                        ? 'border-emerald-500 shadow-md shadow-emerald-950'
                        : 'border-slate-700/80 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-white text-sm">{station.name}</h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-slate-500" />
                          <span>{station.locationName}</span>
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          station.status === 'OPTIMAL'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {station.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-700/60 text-center">
                      <div>
                        <span className="text-[10px] text-slate-400">Charged Packs</span>
                        <div className="text-sm font-bold text-emerald-400">
                          {station.availableChargedPacks} / {station.totalSlots}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">Wait Time</span>
                        <div className="text-sm font-bold text-white">{station.waitTimeMinutes} mins</div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">Swap Fee</span>
                        <div className="text-sm font-bold text-white">
                          {currencySymbol}{station.pricePerSwap}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReserveSwap(station.id);
                        }}
                        disabled={station.availableChargedPacks === 0}
                        className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                          station.reservedByCurrentUser
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-700 hover:bg-emerald-600 hover:text-slate-950 text-white'
                        }`}
                      >
                        {station.reservedByCurrentUser ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Reserved For You</span>
                          </>
                        ) : (
                          <>
                            <Zap className="w-3.5 h-3.5" />
                            <span>Reserve Bay Slot</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODULE 2: P62 DARK STORE MICRO-FULFILLMENT & ROBOTICS */}
        {/* ========================================================= */}
        {activeModule === 'dark_store' && (
          <div className="mt-6 space-y-6">
            {/* Hubs Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {darkHubs.map(hub => (
                <div key={hub.id} className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-white text-base">{hub.name}</h3>
                      <p className="text-xs text-blue-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{hub.zoneName}</span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-blue-500/20 text-blue-300 text-xs font-bold">
                      {hub.targetDeliveryTimeMins}-Min SLA
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-700/60 text-center">
                    <div>
                      <span className="text-[10px] text-slate-400">AMR Robots</span>
                      <div className="text-sm font-bold text-white">{hub.activeAMRRobots} Autonomous</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">Orders Packed</span>
                      <div className="text-sm font-bold text-emerald-400">{hub.ordersPackedToday} Today</div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">Pick Accuracy</span>
                      <div className="text-sm font-bold text-white">{hub.pickingAccuracyRate}%</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Live AMR Picking & Packing Queue */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-blue-400" />
                    <span>Real-Time Autonomous Pick-and-Pack Queue</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    High-speed AMR robotic bin retrieving and barcode validation
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-400">
                  {darkJobs.length} Orders in Flow
                </span>
              </div>

              <div className="space-y-3">
                {darkJobs.map(job => (
                  <div
                    key={job.id}
                    className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{job.id}</span>
                        <span className="text-xs text-slate-400">• {job.customerName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            job.status === 'DISPATCHED_TO_RIDER'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : job.status === 'BARCODE_VERIFIED'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {job.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        Basket: {job.basketSummary} ({job.itemsCount} items, {job.totalWeightKg} kg)
                      </p>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <Cpu className="w-3 h-3 text-slate-400" />
                        <span>Assigned to {job.assignedRobotId}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {job.status !== 'DISPATCHED_TO_RIDER' ? (
                        <button
                          onClick={() => handleAdvanceJob(job.id)}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                        >
                          <span>Advance AMR Stage</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>With Courier</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dark Store Rapid Inventory */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-base">High-Velocity Inventory Matrix</h3>
                <span className="text-xs text-slate-400">Automated Min-Threshold Replenishment</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {darkInventory.map(item => (
                  <div key={item.id} className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="font-mono">{item.sku}</span>
                      <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                        {item.shelfBinLocation}
                      </span>
                    </div>
                    <div className="font-bold text-white text-sm mt-1">{item.name}</div>
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-700/60">
                      <div>
                        <span className="text-[10px] text-slate-400">Stock</span>
                        <div
                          className={`text-sm font-bold ${
                            item.stockLevel <= item.minAlertLevel ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {item.stockLevel} units
                        </div>
                      </div>
                      <button
                        onClick={() => handleRestock(item.id, item.name)}
                        className="p-1.5 bg-slate-700 hover:bg-blue-600 text-slate-200 hover:text-white rounded-lg transition"
                        title="Restock bin with 25 units"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODULE 3: P63 TELEHEALTH & VIRTUAL DOCTOR CONSULTS */}
        {/* ========================================================= */}
        {activeModule === 'telehealth' && (
          <div className="mt-6 space-y-6">
            {/* Book Consult Form */}
            <div className="bg-slate-800/80 border border-rose-500/30 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base flex items-center gap-2 mb-3">
                <Stethoscope className="w-4 h-4 text-rose-400" />
                <span>Book On-Demand Certified Telehealth Doctor Consult</span>
              </h3>

              <form onSubmit={handleBookConsult} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Patient Full Name</label>
                  <input
                    type="text"
                    value={patientNameInput}
                    onChange={(e) => setPatientNameInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    placeholder="e.g. Alex Mercer"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Clinical Specialty</label>
                  <select
                    value={doctorSpecialty}
                    onChange={(e) => setDoctorSpecialty(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    <option value="GENERAL_PRACTICE">General Practitioner (Family MD)</option>
                    <option value="PEDIATRICS">Pediatrics (Children's Care)</option>
                    <option value="DERMATOLOGY">Dermatology (Skin & Allergies)</option>
                    <option value="VETERINARY">Licensed Veterinary Care</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Symptoms Summary</label>
                  <input
                    type="text"
                    value={symptomInput}
                    onChange={(e) => setSymptomInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    placeholder="Brief description of symptoms"
                    required
                  />
                </div>

                <div className="sm:col-span-3 flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md shadow-rose-950"
                  >
                    <Stethoscope className="w-4 h-4" />
                    <span>Confirm Consultation Booking</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Consultations List */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base mb-3">Active Consultations & Clinical Triage</h3>
              <div className="space-y-3">
                {consults.map(c => (
                  <div
                    key={c.id}
                    className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{c.id}</span>
                        <span className="text-xs text-rose-300">• {c.specialty.replace(/_/g, ' ')}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {c.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 font-medium">
                        Patient: {c.patientName} ({c.patientAge}yo) — Assigned MD: {c.doctorName}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">Symptoms: {c.symptomsSummary}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {c.status !== 'COMPLETED' && (
                        <button
                          onClick={() => handleIssueRx(c.id)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Generate e-Rx</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Digital e-Rx Vault */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base flex items-center gap-2 mb-3">
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span>Cryptographic Digital Prescriptions (e-Rx)</span>
              </h3>

              <div className="space-y-3">
                {prescriptions.map(rx => (
                  <div
                    key={rx.id}
                    className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{rx.id}</span>
                        <span className="text-xs text-slate-400">Doctor License: {rx.doctorLicenseNo}</span>
                        {rx.coldChainRequired && (
                          <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded-full text-[10px] font-bold">
                            Cold-Chain 2-8°C
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-emerald-300 font-semibold mt-1">
                        Rx: {rx.medicationName}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Instructions: {rx.dosageInstruction} (Refills: {rx.refillsAllowed})
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-300 bg-slate-800 px-2 py-1 rounded">
                        Status: {rx.fulfillmentStatus.replace(/_/g, ' ')}
                      </span>
                      {rx.fulfillmentStatus === 'GENERATED' && (
                        <button
                          onClick={() => handleDispatchRx(rx.id)}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition"
                        >
                          Dispatch to Courier
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODULE 4: P64 HYPERLOCAL HOME SERVICES & VERIFIED PROS */}
        {/* ========================================================= */}
        {activeModule === 'home_services' && (
          <div className="mt-6 space-y-6">
            {/* Verified Pros Directory */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  <span>National Background-Checked Certified Service Pros</span>
                </h2>
                <span className="text-xs text-slate-400">Escrow-Guaranteed Workmanship</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {verifiedPros.map(pro => (
                  <div
                    key={pro.id}
                    onClick={() => setSelectedProId(pro.id)}
                    className={`bg-slate-800/80 border rounded-2xl p-4 cursor-pointer transition ${
                      selectedProId === pro.id
                        ? 'border-amber-500 shadow-md shadow-amber-950'
                        : 'border-slate-700/80 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-bold text-white text-sm">{pro.name}</h4>
                        <span className="text-xs text-amber-400 font-semibold">{pro.trade}</span>
                      </div>
                      <span className="text-xs font-bold text-yellow-400">★ {pro.rating}</span>
                    </div>

                    <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">{pro.badge}</p>

                    <div className="mt-3 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-400">Rate:</span>{' '}
                        <span className="font-bold text-white">
                          {currencySymbol}{pro.hourlyRate}/hr
                        </span>
                      </div>
                      <span className="text-emerald-400 text-[11px] font-medium">
                        {pro.jobsCompleted} Completed
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Book Service Pro Form */}
            <div className="bg-slate-800/80 border border-amber-500/30 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base mb-3 flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-400" />
                <span>Book Service Technician (Funds Protected in EABAY Escrow Vault)</span>
              </h3>

              <form onSubmit={handleBookPro} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={serviceJobTitle}
                  onChange={(e) => setServiceJobTitle(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  placeholder="Describe your maintenance or repair requirement"
                  required
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-md shadow-amber-950 whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Lock Escrow & Dispatch</span>
                </button>
              </form>
            </div>

            {/* Active Bookings Tracker */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base mb-3">Live Service Bookings & Escrow Vault</h3>
              <div className="space-y-3">
                {homeBookings.map(b => (
                  <div
                    key={b.id}
                    className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{b.id}</span>
                        <span className="text-xs text-amber-300 font-semibold">• {b.serviceName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === 'COMPLETED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {b.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">
                        Technician: {b.proName} ({b.trade}) • Time: {b.scheduledTime}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Escrow Amount: {currencySymbol}{b.escrowAmount} (100% Satisfaction Money-Back Guarantee)
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {b.status !== 'COMPLETED' ? (
                        <button
                          onClick={() => handleReleaseEscrow(b.id)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-md shadow-emerald-950"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Release Escrow</span>
                        </button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Escrow Settled</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* MODULE 5: P65 PLATFORM AI EDGE & ZK BIOMETRIC PASSPORT */}
        {/* ========================================================= */}
        {activeModule === 'zk_identity' && (
          <div className="mt-6 space-y-6">
            {/* Enrollment Simulation */}
            <div className="bg-slate-800/80 border border-purple-500/30 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base flex items-center gap-2 mb-3">
                <Fingerprint className="w-4 h-4 text-purple-400" />
                <span>Zero-Knowledge Biometric Passport Issuance (Hardware Enclave L3)</span>
              </h3>

              <form onSubmit={handleZKEnrollment} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Subject Full Name</label>
                  <input
                    type="text"
                    value={zkCandidateName}
                    onChange={(e) => setZkCandidateName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                    placeholder="Candidate Name"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">User Permission Role</label>
                  <select
                    value={zkCandidateRole}
                    onChange={(e) => setZkCandidateRole(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    <option value="COURIER_PARTNER">Courier Partner (Restricted Meds Release)</option>
                    <option value="MERCHANT_PRINCIPAL">Merchant Principal (Treasury Vault Access)</option>
                    <option value="VIP_BUYER">VIP Buyer (Instant Escrow Authorization)</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-md shadow-purple-950"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Run 3D Liveness & Mint DID</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Issued Credentials Vault */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base mb-3">Verifiable Biometric Credentials</h3>
              <div className="space-y-3">
                {zkCredentials.map(cred => (
                  <div
                    key={cred.id}
                    className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{cred.holderName}</span>
                        <span className="text-xs text-purple-300 font-semibold">• {cred.userType.replace(/_/g, ' ')}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300">
                          {cred.verificationLevel}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-slate-400 mt-1">
                        DID: {cred.didHash}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span>3D Liveness Score: <strong className="text-emerald-400">{cred.livenessCheckScore}%</strong></span>
                        <span>Fraud Risk: <strong className="text-emerald-400">{cred.fraudRiskScore} / 100</strong></span>
                        <span>Issued: {cred.issuedAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Anti-Spoof Verified</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security Audit Log */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-5">
              <h3 className="font-bold text-white text-base mb-3">Hardware Enclave Real-Time Audit Logs</h3>
              <div className="space-y-2">
                {auditLogs.map(log => (
                  <div
                    key={log.id}
                    className="bg-slate-900/60 border border-slate-700/60 rounded-lg p-2.5 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-purple-400" />
                      <span className="font-mono text-slate-300">{log.credentialId}</span>
                      <span className="text-slate-400">—</span>
                      <span className="font-bold text-white">{log.action.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <span>{log.ipGeoLocation}</span>
                      <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-300 font-bold rounded">
                        {log.status}
                      </span>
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
