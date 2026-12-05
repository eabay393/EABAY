import React, { useState } from 'react';
import { 
  Plane, Thermometer, Ticket, RefreshCcw, Building2, 
  ShieldCheck, AlertCircle, CheckCircle2, Plus, 
  Compass, Radio, BatteryCharging, Lock, Unlock, 
  Calendar, MapPin, QrCode, ArrowUpRight, DollarSign, 
  Leaf, RotateCcw, Box, Store, Sparkles, Check, 
  Clock, Truck, ChevronRight, Zap
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { advancedEcosystemService } from '../lib/commerce/advancedEcosystemService';
import { walletService } from '../lib/wallet/walletService';
import { 
  AutonomousFlightMission, 
  GeofencedLandingPad, 
  ColdChainConsignment, 
  LiveEventPass, 
  InSeatConcessionOrder, 
  ReverseLogisticsReturn, 
  CircularTradeInQuote, 
  FranchiseStoreBranch, 
  CentralCommissarySupplyItem 
} from '../types';

export const AdvancedEcosystemView: React.FC = () => {
  const { user, currentLocation, setActiveTab } = useAppStore();
  const userId = user?.uid || 'current-user';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Navigation module tabs for Phases 56 to 60
  const [activeModule, setActiveModule] = useState<
    'drone_dispatch' | 'cold_chain' | 'event_tickets' | 'circular_trade' | 'franchise_hub'
  >('drone_dispatch');

  // Notification / Feedback Banner
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // P56 State: Drone & Robot Fleet
  const [missions, setMissions] = useState<AutonomousFlightMission[]>(() => advancedEcosystemService.getFlightMissions());
  const [landingPads] = useState<GeofencedLandingPad[]>(() => advancedEcosystemService.getLandingPads());
  const [selectedVehicleType, setSelectedVehicleType] = useState<AutonomousFlightMission['vehicleType']>('OCTOCOPTER_DRONE');
  const [selectedPadId, setSelectedPadId] = useState<string>(landingPads[0]?.id || 'pad_sandton_roof');
  const [payloadKg, setPayloadKg] = useState('2.5');

  // P57 State: Cold Chain & Rx
  const [consignments, setConsignments] = useState<ColdChainConsignment[]>(() => advancedEcosystemService.getColdChainConsignments());
  const [tempSimVal, setTempSimVal] = useState('4.5');

  // P58 State: Events & Concessions
  const [eventPasses, setEventPasses] = useState<LiveEventPass[]>(() => advancedEcosystemService.getAvailableEvents());
  const [concessionOrders, setConcessionOrders] = useState<InSeatConcessionOrder[]>(() => advancedEcosystemService.getConcessionOrders());
  const [selectedPass, setSelectedPass] = useState<LiveEventPass>(eventPasses[0]);
  const [concessionItem, setConcessionItem] = useState('Gourmet Burger & Truffle Fries');
  const [concessionQty, setConcessionQty] = useState('1');

  // P59 State: Reverse Logistics & Trade-In
  const [returns, setReturns] = useState<ReverseLogisticsReturn[]>(() => advancedEcosystemService.getReverseLogisticsReturns());
  const [tradeQuotes, setTradeQuotes] = useState<CircularTradeInQuote[]>(() => advancedEcosystemService.getTradeInQuotes());
  const [deviceCat, setDeviceCat] = useState<CircularTradeInQuote['deviceCategory']>('SMARTPHONE');
  const [deviceModel, setDeviceModel] = useState('Samsung Galaxy S23 Ultra');
  const [deviceCond, setDeviceCond] = useState<CircularTradeInQuote['condition']>('GOOD_MINOR_SCRATCHES');

  // P60 State: Franchise Governance & Commissary
  const [branches, setBranches] = useState<FranchiseStoreBranch[]>(() => advancedEcosystemService.getFranchiseBranches());
  const [commissaryItems, setCommissaryItems] = useState<CentralCommissarySupplyItem[]>(() => advancedEcosystemService.getCommissaryItems());

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const refreshAll = () => {
    setMissions(advancedEcosystemService.getFlightMissions());
    setConsignments(advancedEcosystemService.getColdChainConsignments());
    setEventPasses(advancedEcosystemService.getAvailableEvents());
    setConcessionOrders(advancedEcosystemService.getConcessionOrders());
    setReturns(advancedEcosystemService.getReverseLogisticsReturns());
    setTradeQuotes(advancedEcosystemService.getTradeInQuotes());
    setBranches(advancedEcosystemService.getFranchiseBranches());
    setCommissaryItems(advancedEcosystemService.getCommissaryItems());
  };

  // P56 Actions
  const handleLaunchDrone = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = parseFloat(payloadKg) || 1.5;
    const mission = advancedEcosystemService.dispatchDroneMission({
      vehicleType: selectedVehicleType,
      destinationPadId: selectedPadId,
      payloadWeightKg: weight
    });
    refreshAll();
    showToast('success', `Autonomous mission ${mission.id} launched! Sky Corridor PIN: ${mission.safetyLockPin}`);
  };

  const handleAbortMission = (id: string) => {
    advancedEcosystemService.abortFlightMission(id);
    refreshAll();
    showToast('error', `Mission ${id} aborted. Automated parachute & emergency hover engaged.`);
  };

  // P57 Actions
  const handleLogTemp = (consignmentId: string) => {
    const val = parseFloat(tempSimVal);
    if (isNaN(val)) return;
    const updated = advancedEcosystemService.logTemperatureReading(consignmentId, val);
    refreshAll();
    if (updated && updated.temperatureBreachCount > 0) {
      showToast('error', `CRITICAL: Temperature breach recorded (${val}°C)! Bio-safety telemetry alert sent.`);
    } else {
      showToast('success', `IoT temperature probe synced at ${val}°C (Within certified safe envelope).`);
    }
  };

  const handleDispenseRx = (consignmentId: string) => {
    const success = advancedEcosystemService.breakTamperSealAndDeliver(consignmentId);
    if (success) {
      refreshAll();
      showToast('success', 'Prescription tamper seal broken by patient. Medication marked dispensed!');
    }
  };

  // P58 Actions
  const handleOrderConcession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPass) return;
    const qty = parseInt(concessionQty, 10) || 1;
    const itemPrice = 120;
    const total = itemPrice * qty;

    // Charge customer wallet
    walletService.charge({
      userId,
      amount: total,
      description: `In-Seat VIP Concessions at ${selectedPass.venueName} (${selectedPass.section})`
    });

    const order = advancedEcosystemService.orderInSeatConcession({
      eventPassId: selectedPass.id,
      seatLocation: `${selectedPass.section} • ${selectedPass.row}, ${selectedPass.seatNumber}`,
      items: [{ itemName: concessionItem, qty, price: itemPrice }],
      totalPrice: total,
      currency: currencySymbol
    });

    refreshAll();
    showToast('success', `In-Seat Order placed! Expediter ${order.runnerName} is dispatching to your seat.`);
  };

  // P59 Actions
  const handleGetTradeInQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const quote = advancedEcosystemService.requestTradeInValuation({
      deviceCategory: deviceCat,
      brandModel: deviceModel,
      condition: deviceCond,
      currency: currencySymbol
    });
    refreshAll();
    showToast('success', `Valuation ready: ${currencySymbol}${quote.estimatedTradeInValue.toLocaleString()} + ${currencySymbol}${quote.ecoCreditsBonus} Eco-Bonus!`);
  };

  const handleAcceptTradeIn = (quoteId: string, value: number, bonus: number) => {
    advancedEcosystemService.acceptTradeInAndCreditWallet(quoteId);
    walletService.topUp({
      userId,
      amount: value + bonus,
      method: 'PROMO_CREDIT',
      currency: currencySymbol
    });
    refreshAll();
    showToast('success', `Instant trade-in approved! ${currencySymbol}${(value + bonus).toLocaleString()} credited to your EABAY Cash Wallet!`);
  };

  // P60 Actions
  const handleSettleRoyalty = (branchId: string, brandName: string) => {
    advancedEcosystemService.settleRoyaltyPayout(branchId);
    refreshAll();
    showToast('success', `Master franchise royalty for ${brandName} settled successfully into Central Treasury.`);
  };

  const handleReorderCommissary = (itemId: string, name: string) => {
    advancedEcosystemService.triggerCommissaryReorder(itemId, 50);
    refreshAll();
    showToast('success', `Replenishment dispatched: +50 units of ${name} sent to kitchen distribution lines.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            <span onClick={() => setActiveTab('home')} className="hover:text-emerald-600 cursor-pointer">EABAY Super App</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-emerald-700">Enterprise Logistics & Ecosystem</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-black">PHASES 56–60</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Plane className="w-8 h-8 text-emerald-600" />
            Advanced Logistics & Enterprise Hub
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Autonomous drone corridors, certified cold-chain pharma, anti-scalping event passports, circular trade-in & franchise governance.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => setActiveTab('wallet')}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <DollarSign className="w-4 h-4" />
            EABAY Cash Wallet
          </button>
          <button 
            onClick={() => setActiveTab('ecosystem')}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all"
          >
            <Box className="w-4 h-4 text-slate-600" />
            B2B & Lockers (P51-55)
          </button>
          <button 
            onClick={() => setActiveTab('global_infra')}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <Zap className="w-4 h-4 text-emerald-300" />
            EV & Edge Hub (P61-P65)
          </button>
        </div>
      </div>

      {/* Floating Toast Notification */}
      {feedbackMsg && (
        <div className={`mb-6 p-4 rounded-xl border flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2 ${
          feedbackMsg.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-3">
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span className="text-sm font-semibold">{feedbackMsg.text}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="text-xs font-bold underline opacity-70 hover:opacity-100">
            Dismiss
          </button>
        </div>
      )}

      {/* 5-Module Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-8">
        {[
          { id: 'drone_dispatch', label: 'Autonomous Drone Fleet', phase: 'P56', icon: Plane, desc: 'SkyHubs & Landing Pads' },
          { id: 'cold_chain', label: 'Cold-Chain Pharma', phase: 'P57', icon: Thermometer, desc: 'IoT Sensors & Bio-Seals' },
          { id: 'event_tickets', label: 'Live Event Passes', phase: 'P58', icon: Ticket, desc: 'Rotating QR & In-Seat VIP' },
          { id: 'circular_trade', label: 'Circular Trade-In', phase: 'P59', icon: RefreshCcw, desc: 'E-Waste & Instant Cash' },
          { id: 'franchise_hub', label: 'Franchise Governance', phase: 'P60', icon: Building2, desc: 'Royalties & Commissary' }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeModule === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveModule(tab.id as any)}
              className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                isActive 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-emerald-500/20' 
                  : 'bg-white text-slate-700 border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className={`p-2 rounded-xl ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-100 text-slate-600'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                    isActive ? 'bg-white/10 text-emerald-300' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tab.phase}
                  </span>
                </div>
                <div className="font-bold text-sm tracking-tight">{tab.label}</div>
              </div>
              <div className={`text-[11px] mt-1 font-medium ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                {tab.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* MODULE 1: P56 AUTONOMOUS DRONE & ROBOT HUB */}
      {/* ======================================================== */}
      {activeModule === 'drone_dispatch' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Dispatch Mission Form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Compass className="w-5 h-5 text-emerald-600" />
                <h2 className="text-lg font-bold text-slate-900">Launch Autonomous Flight Mission</h2>
              </div>
              <p className="text-xs text-slate-600 mb-5">
                Dispatch unmanned aerial octocopters or pavement delivery rovers to geo-fenced rooftop SkyPads.
              </p>

              <form onSubmit={handleLaunchDrone} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Vehicle Drone Specification
                  </label>
                  <select 
                    value={selectedVehicleType}
                    onChange={(e) => setSelectedVehicleType(e.target.value as any)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="OCTOCOPTER_DRONE">SkyHawk Octocopter Drone (Airborne, 65 km/h)</option>
                    <option value="GROUND_ROVER_ROBOT">Terrabot Pavement Autonomous Rover (Ground, 18 km/h)</option>
                    <option value="VTOL_LONG_RANGE">Aerolink VTOL Express (Long-Range Intercity, 110 km/h)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Target Geo-Fenced Landing Pad
                  </label>
                  <select 
                    value={selectedPadId}
                    onChange={(e) => setSelectedPadId(e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {landingPads.map(pad => (
                      <option key={pad.id} value={pad.id}>
                        {pad.name} (Max {pad.maxPayloadKg}kg, {pad.isRooftop ? 'Rooftop' : 'Curbside'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Payload Net Weight (KG)
                  </label>
                  <input 
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="10.0"
                    value={payloadKg}
                    onChange={(e) => setPayloadKg(e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">Weather Corridor Clearance:</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                    Optimum (0% Windshear)
                  </span>
                </div>

                <button 
                  type="submit"
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <Plane className="w-4 h-4 text-emerald-400" />
                  Initiate Pre-Flight & Dispatch
                </button>
              </form>
            </div>

            {/* Active Flight Missions Feed */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Radio className="w-4 h-4 text-emerald-600" />
                  Live Airborne Telemetry & Sky Corridors ({missions.length} Missions)
                </h3>
                <span className="text-xs text-slate-500">Autonomous Airspace Control Active</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {missions.map(m => (
                  <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                          {m.vehicleType === 'OCTOCOPTER_DRONE' ? <Plane className="w-4 h-4 text-emerald-600" /> : <Truck className="w-4 h-4 text-amber-600" />}
                          {m.vehicleName}
                        </span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          m.status === 'AIRBORNE' ? 'bg-sky-100 text-sky-800' :
                          m.status === 'DESCENDING_TO_PAD' ? 'bg-amber-100 text-amber-800' :
                          m.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {m.status.replace(/_/g, ' ')}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs text-slate-600 mb-4">
                        <div className="flex justify-between">
                          <span>Destination:</span>
                          <span className="font-bold text-slate-900">{m.destinationPadLabel}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Altitude / Speed:</span>
                          <span className="font-semibold text-slate-800">{m.currentAltitudeMeters}m • {m.groundSpeedKmh} km/h</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Battery Life:</span>
                          <span className="font-bold text-emerald-600 flex items-center gap-1">
                            <BatteryCharging className="w-3.5 h-3.5" />
                            {m.batteryLevelPercent}%
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>SkyPad Unlock PIN:</span>
                          <span className="font-mono font-black text-slate-900 tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">
                            {m.safetyLockPin}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-medium">ETA: {m.etaMinutes} mins</span>
                      {m.status !== 'ABORTED' && m.status !== 'DELIVERED' && (
                        <button 
                          onClick={() => handleAbortMission(m.id)}
                          className="text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:underline"
                        >
                          Emergency Hover / Abort
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODULE 2: P57 SMART COLD-CHAIN & RX MEDICATIONS */}
      {/* ======================================================== */}
      {activeModule === 'cold_chain' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="bg-gradient-to-r from-sky-900 to-slate-900 text-white rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-300 bg-sky-800/60 px-2 py-0.5 rounded">
                  ISO 13485 Pharma Logistics Compliance
                </span>
                <h2 className="text-xl font-black mt-2 flex items-center gap-2">
                  <Thermometer className="w-6 h-6 text-sky-400" />
                  Smart Cold-Chain & Doctor Prescription Dispensing
                </h2>
                <p className="text-xs text-sky-100 mt-1 max-w-2xl">
                  Real-time IoT temperature probes, cryptographic doctor verification, and tamper-evident biohazard seals.
                </p>
              </div>

              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                <div className="text-xs">
                  <div className="font-bold text-white">HPCSA Certified</div>
                  <div className="text-sky-200">Tamper-Proof Cryo Envelopes</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {consignments.map(c => (
              <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                      {c.prescriptionNumber}
                    </span>
                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                      c.status === 'VERIFIED_ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {c.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mb-1">{c.medicationName}</h3>
                  <div className="text-xs text-slate-500 mb-4">{c.dosage} • {c.quantityUnits} Units • Patient: {c.patientName}</div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-[10px] uppercase font-bold text-slate-500">Live Temperature</div>
                      <div className="text-lg font-black text-slate-900 mt-0.5 flex items-center gap-1">
                        <Thermometer className="w-4 h-4 text-sky-600" />
                        {c.currentTempCelsius}°C
                      </div>
                      <div className="text-[10px] text-slate-500">Safe Range: {c.minAllowedTempCelsius}°C to {c.maxAllowedTempCelsius}°C</div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-[10px] uppercase font-bold text-slate-500">Tamper-Proof Seal</div>
                      <div className="text-xs font-bold text-slate-900 mt-1 flex items-center gap-1">
                        {c.isTamperSealIntact ? (
                          <Lock className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        {c.isTamperSealIntact ? 'SEAL INTACT' : 'OPENED & DISPENSED'}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">{c.tamperSealCode}</div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1 mb-5">
                    <div><span className="font-semibold">Prescriber:</span> {c.prescribingDoctor} ({c.doctorLicenseNumber})</div>
                    <div><span className="font-semibold">Fulfillment Depot:</span> {c.certifiedPharmaPartner}</div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <input 
                      type="number"
                      step="0.5"
                      value={tempSimVal}
                      onChange={(e) => setTempSimVal(e.target.value)}
                      className="w-16 text-xs p-1.5 border border-slate-200 rounded font-mono font-bold"
                    />
                    <button 
                      onClick={() => handleLogTemp(c.id)}
                      className="text-xs px-2.5 py-1.5 bg-sky-100 hover:bg-sky-200 text-sky-800 rounded font-bold"
                    >
                      Sync Sensor
                    </button>
                  </div>

                  {c.isTamperSealIntact && (
                    <button 
                      onClick={() => handleDispenseRx(c.id)}
                      className="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold"
                    >
                      Break Seal & Mark Dispensed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODULE 3: P58 ON-DEMAND EVENT PASSES & IN-SEAT CONCESSIONS */}
      {/* ======================================================== */}
      {activeModule === 'event_tickets' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live Pass Details with Anti-Scalping QR */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    ANTI-SCALPING SECURE PASS
                  </span>
                  <Ticket className="w-5 h-5 text-emerald-400" />
                </div>

                <h3 className="text-xl font-black mb-1">{selectedPass.eventTitle}</h3>
                <div className="text-xs text-slate-400 mb-4 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {selectedPass.eventDate}
                </div>

                <div className="bg-white/5 p-4 rounded-xl border border-white/10 mb-5 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Venue:</span>
                    <span className="font-bold text-white">{selectedPass.venueName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Section / Seat:</span>
                    <span className="font-bold text-emerald-400">{selectedPass.section} • {selectedPass.row}, {selectedPass.seatNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tier:</span>
                    <span className="font-bold text-white">{selectedPass.tier.replace(/_/g, ' ')}</span>
                  </div>
                </div>

                {/* Rotating Anti-Scalping QR Mockup */}
                <div className="bg-white text-slate-900 p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-inner">
                  <QrCode className="w-28 h-28 text-slate-900 mb-2" />
                  <div className="text-[10px] font-mono font-bold tracking-wider text-slate-700">
                    {selectedPass.antiScalpingRotatingToken}
                  </div>
                  <div className="text-[9px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-600 animate-spin" />
                    Rotates cryptographically every {selectedPass.qrRefreshSeconds}s
                  </div>
                </div>
              </div>

              <div className="mt-5 text-center">
                <span className="text-[11px] text-slate-400">Present this dynamic barcode at turnstile turnstiles</span>
              </div>
            </div>

            {/* In-Seat Concessions Order Form & Concourse Runners */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <h3 className="text-lg font-bold text-slate-900">In-Seat Concourse VIP Delivery</h3>
                  </div>
                  <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold">
                    Direct to {selectedPass.section}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mb-5">
                  Skip the stadium concourse lines! Runners deliver gourmet food & chilled beverages directly to your seat row.
                </p>

                <form onSubmit={handleOrderConcession} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Concession Item
                      </label>
                      <select 
                        value={concessionItem}
                        onChange={(e) => setConcessionItem(e.target.value)}
                        className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Flame Grilled Boerewors Roll with Chakalaka">Flame Grilled Boerewors Roll ({currencySymbol}95)</option>
                        <option value="Gourmet Smash Burger & Seasoned Fries">Gourmet Smash Burger & Fries ({currencySymbol}120)</option>
                        <option value="Artisanal Stadium Nachos with Guacamole">Stadium Loaded Nachos ({currencySymbol}85)</option>
                        <option value="Chilled Craft Beer & Sparkling Water Pack">Chilled Beverage Duo ({currencySymbol}65)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Quantity
                      </label>
                      <input 
                        type="number"
                        min="1"
                        max="6"
                        value={concessionQty}
                        onChange={(e) => setConcessionQty(e.target.value)}
                        className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600">Debited automatically from:</span>
                    <span className="font-bold text-slate-900">EABAY Cash Wallet</span>
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm"
                  >
                    <DollarSign className="w-4 h-4" />
                    Place In-Seat Order ({currencySymbol}{(120 * parseInt(concessionQty || '1', 10)).toLocaleString()})
                  </button>
                </form>
              </div>

              {/* Concession Orders Status */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Live Concourse Runner Dispatch ({concessionOrders.length} Orders)
                </h4>
                {concessionOrders.map(o => (
                  <div key={o.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{o.items.map(i => `${i.qty}x ${i.itemName}`).join(', ')}</div>
                      <div className="text-slate-500 text-[11px] mt-0.5">Destination: {o.seatLocation} • Runner: {o.runnerName}</div>
                    </div>
                    <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full font-bold text-[10px] uppercase">
                      {o.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODULE 4: P59 REVERSE LOGISTICS & CIRCULAR TRADE-IN */}
      {/* ======================================================== */}
      {activeModule === 'circular_trade' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Device Trade-In Valuation Calculator */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <RotateCcw className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-slate-900">Circular E-Waste Device Trade-In</h3>
              </div>
              <p className="text-xs text-slate-600 mb-5">
                Calculate instant cash valuation for used electronics. Receive direct wallet cash + 8% green sustainability credits.
              </p>

              <form onSubmit={handleGetTradeInQuote} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select 
                    value={deviceCat}
                    onChange={(e) => setDeviceCat(e.target.value as any)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="SMARTPHONE">Smartphone (Apple, Samsung, Xiaomi)</option>
                    <option value="LAPTOP">Laptop / MacBook / ThinkPad</option>
                    <option value="SMARTWATCH">Smartwatch (Apple Watch, Garmin)</option>
                    <option value="TABLET">Tablet / iPad</option>
                    <option value="AUDIO_HEADPHONES">Audio Headphones (Sony, Bose)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Brand & Specific Model
                  </label>
                  <input 
                    type="text"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Physical & Operational Condition
                  </label>
                  <select 
                    value={deviceCond}
                    onChange={(e) => setDeviceCond(e.target.value as any)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="LIKE_NEW_MINT">Like New / Mint (No scratches, 100% battery health)</option>
                    <option value="GOOD_MINOR_SCRATCHES">Good (Minor surface scuffs, working fine)</option>
                    <option value="WORKING_CRACKED_SCREEN">Working with Cracked Screen or Back Glass</option>
                    <option value="FAULTY_SCRAP">Faulty / Does Not Power On (Raw e-waste recycling)</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Generate Instant AI Valuation
                </button>
              </form>
            </div>

            {/* Generated Trade-in Quotes Feed */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Leaf className="w-4 h-4 text-emerald-600" />
                Active Circular Valuation Offers ({tradeQuotes.length})
              </h4>

              {tradeQuotes.map(q => (
                <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-900">{q.brandModel}</span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                      q.status === 'E_CREDITS_DEPOSITED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {q.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 mb-4">
                    Condition: {q.condition.replace(/_/g, ' ')} • Partner: {q.recyclingPartner}
                  </div>

                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between mb-4">
                    <div>
                      <div className="text-[10px] font-bold text-emerald-800 uppercase">Total Cash + Eco-Credits</div>
                      <div className="text-lg font-black text-emerald-950">
                        {currencySymbol}{(q.estimatedTradeInValue + q.ecoCreditsBonus).toLocaleString()}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700">
                      +{currencySymbol}{q.ecoCreditsBonus} Bonus
                    </span>
                  </div>

                  {q.status === 'VALUATION_ESTIMATED' && (
                    <button 
                      onClick={() => handleAcceptTradeIn(q.id, q.estimatedTradeInValue, q.ecoCreditsBonus)}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                    >
                      Accept Offer & Deposit To Wallet
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODULE 5: P60 FRANCHISE MULTI-STORE GOVERNANCE & COMMISSARY */}
      {/* ======================================================== */}
      {activeModule === 'franchise_hub' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase">Master Franchise Network</div>
              <div className="text-2xl font-black text-slate-900 mt-1">3 Flagship Branches</div>
              <div className="text-xs text-emerald-600 mt-0.5 font-semibold">97.0% Network Health Avg</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase">Today's Network Gross Sales</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{currencySymbol}145,550.00</div>
              <div className="text-xs text-slate-500 mt-0.5 font-semibold">959 Orders Delivered</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="text-xs font-bold text-slate-500 uppercase">Central Royalty Accrual (5.5%)</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">{currencySymbol}8,005.25</div>
              <div className="text-xs text-emerald-600 mt-0.5 font-semibold">Automated Daily Split</div>
            </div>
          </div>

          {/* Franchise Branches Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Store className="w-5 h-5 text-emerald-600" />
              Multi-Branch Operational & Royalty Governance
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Branch / Operator</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Daily Sales</th>
                    <th className="py-3 px-4">Health Score</th>
                    <th className="py-3 px-4">Royalty (5.5%)</th>
                    <th className="py-3 px-4">Compliance</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {branches.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {b.branchName}
                        <div className="text-[11px] font-normal text-slate-500">{b.operatorPartnerName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{b.city}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{currencySymbol}{b.dailyGrossRevenue.toLocaleString()}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-emerald-700">{b.healthInspectionScore}/100</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{currencySymbol}{b.royaltyDueToday.toLocaleString()}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          b.complianceStatus === 'FULLY_COMPLIANT' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {b.complianceStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {b.royaltyDueToday > 0 ? (
                          <button 
                            onClick={() => handleSettleRoyalty(b.id, b.branchName)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[11px] font-bold"
                          >
                            Settle Split
                          </button>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-bold flex items-center justify-end gap-1">
                            <Check className="w-3.5 h-3.5" /> Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Central Commissary Inventory Supply Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Central Commissary Ingredient & Packaging Supply</h3>
                <p className="text-xs text-slate-500">Automated synchronization across all franchise kitchen production lines</p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                JIT Automated Replenishment
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {commissaryItems.map(item => (
                <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">{item.category.replace(/_/g, ' ')}</span>
                    <h4 className="text-xs font-bold text-slate-900 mt-1 mb-2">{item.ingredientName}</h4>
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="text-slate-500">Stock on Hand:</span>
                      <span className={`font-mono font-bold ${item.stockLevelUnits < item.minimumReserveThreshold ? 'text-rose-600' : 'text-emerald-700'}`}>
                        {item.stockLevelUnits} {item.bulkUnit}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleReorderCommissary(item.id, item.ingredientName)}
                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Reorder 50 Units
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
