import React, { useState, useEffect } from 'react';
import { 
  Plane, Zap, ThermometerSnowflake, Shirt, Radio,
  ShieldCheck, CheckCircle2, AlertTriangle, RefreshCw,
  Wind, Activity, Sparkles, MapPin, QrCode,
  DollarSign, ArrowUpRight, BatteryCharging, Check,
  Navigation, Eye, Shield, Users, Layers, AlertCircle
} from 'lucide-react';
import { frontierDeepTechService } from '../lib/commerce/frontierDeepTechService';
import { walletService } from '../lib/wallet/walletService';
import { useAppStore } from '../store/useAppStore';
import { 
  SkyportTerminal, 
  EvtolFlightBooking, 
  MicrogridProsumerNode, 
  VppGridEvent, 
  CryoBioLogisticsDispatch, 
  DigitalProductPassport, 
  SatelliteIoTPacket 
} from '../types';

export const FrontierDeepTechView: React.FC = () => {
  const { setActiveTab } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState<'evtol' | 'microgrid' | 'cryo_bio' | 'dpp' | 'sat_iot'>('evtol');

  // P71 State
  const [skyports, setSkyports] = useState<SkyportTerminal[]>([]);
  const [bookings, setBookings] = useState<EvtolFlightBooking[]>([]);
  const [passengerName, setPassengerName] = useState('Elena Rostova');
  const [depSkyport, setDepSkyport] = useState('');
  const [arrSkyport, setArrSkyport] = useState('');
  const [luggageKg, setLuggageKg] = useState(12);
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState('');

  // P72 State
  const [nodes, setNodes] = useState<MicrogridProsumerNode[]>([]);
  const [vppEvents, setVppEvents] = useState<VppGridEvent[]>([]);
  const [targetKWh, setTargetKWh] = useState(400);
  const [vppSuccessMsg, setVppSuccessMsg] = useState('');

  // P73 State
  const [cryoDispatches, setCryoDispatches] = useState<CryoBioLogisticsDispatch[]>([]);
  const [cargoType, setCargoType] = useState<'DONOR_HEART' | 'BONE_MARROW_STEM_CELLS' | 'RARE_PLASMA_SERUM' | 'CRYO_GENE_THERAPY'>('DONOR_HEART');
  const [targetTemp, setTargetTemp] = useState(4.0);
  const [destClinic, setDestClinic] = useState('Children & Adult Transplant Pavillion');
  const [transitMethod, setTransitMethod] = useState<'AMBULANCE_RAPID_LANE' | 'DRONE_DIRECT_MEDIC' | 'EVTOL_EMERGENCY_CORRIDOR'>('EVTOL_EMERGENCY_CORRIDOR');
  const [cryoSuccessMsg, setCryoSuccessMsg] = useState('');

  // P74 State
  const [passports, setPassports] = useState<DigitalProductPassport[]>([]);
  const [brandName, setBrandName] = useState('Maison EABAY Circular Atelier');
  const [garmentTitle, setGarmentTitle] = useState('Biomorphic Recycled Silk Trench');
  const [garmentCategory, setGarmentCategory] = useState<'HAUTE_COUTURE' | 'TECHNICAL_OUTERWEAR' | 'CIRCULAR_DENIM'>('HAUTE_COUTURE');
  const [organicCotton, setOrganicCotton] = useState(40);
  const [recycledPoly, setRecycledPoly] = useState(45);
  const [garmentOrigin, setGarmentOrigin] = useState('Biella, Italy (Renewable Mill)');
  const [resaleValuation, setResaleValuation] = useState(720);
  const [dppSuccessMsg, setDppSuccessMsg] = useState('');

  // P75 State
  const [satPackets, setSatPackets] = useState<SatelliteIoTPacket[]>([]);
  const [satSuccessMsg, setSatSuccessMsg] = useState('');

  const refreshData = () => {
    const sp = frontierDeepTechService.getSkyports();
    setSkyports(sp);
    if (!depSkyport && sp.length > 0) setDepSkyport(sp[0].id);
    if (!arrSkyport && sp.length > 1) setArrSkyport(sp[1].id);

    setBookings(frontierDeepTechService.getEvtolBookings());
    setNodes(frontierDeepTechService.getMicrogridNodes());
    setVppEvents(frontierDeepTechService.getVppEvents());
    setCryoDispatches(frontierDeepTechService.getCryoDispatches());
    setPassports(frontierDeepTechService.getDppPassports());
    setSatPackets(frontierDeepTechService.getSatellitePackets());
  };

  useEffect(() => {
    refreshData();
    const unsubscribe = frontierDeepTechService.subscribe(refreshData);
    return () => unsubscribe();
  }, []);

  // Handlers
  const handleBookEvtol = (e: React.FormEvent) => {
    e.preventDefault();
    const price = 160;
    frontierDeepTechService.bookEvtolFlight({
      passengerName,
      departureSkyportId: depSkyport || skyports[0]?.id || '',
      arrivalSkyportId: arrSkyport || skyports[1]?.id || '',
      luggageWeightKg: luggageKg,
      priceUsd: price
    });
    setBookingSuccessMsg(`Boarding pass issued for ${passengerName}! Departure corridor cleared.`);
    setTimeout(() => setBookingSuccessMsg(''), 4000);
  };

  const handleTriggerVpp = () => {
    const evt = frontierDeepTechService.triggerVppStabilizationEvent(targetKWh);
    setVppSuccessMsg(`VPP event triggered! Dispatched ${evt.activeDispatchedNodesCount} microgrid nodes for frequency regulation.`);
    setTimeout(() => setVppSuccessMsg(''), 4000);
  };

  const handleDispatchCryo = (e: React.FormEvent) => {
    e.preventDefault();
    frontierDeepTechService.dispatchBioSpecimen({
      cargoType,
      targetTemp,
      destinationClinic: destClinic,
      transitMethod
    });
    setCryoSuccessMsg(`Bio-specimen cleared for ultra-cryo corridor transit at ${targetTemp}°C!`);
    setTimeout(() => setCryoSuccessMsg(''), 4000);
  };

  const handleRegisterDpp = (e: React.FormEvent) => {
    e.preventDefault();
    frontierDeepTechService.registerDppGarment({
      brandName,
      garmentTitle,
      category: garmentCategory,
      organicCottonPct: organicCotton,
      recycledPolyPct: recycledPoly,
      origin: garmentOrigin,
      resaleValuation
    });
    setDppSuccessMsg(`Digital Product Passport minted with NFC cryptographic hash!`);
    setTimeout(() => setDppSuccessMsg(''), 4000);
  };

  const handleSendSatPing = () => {
    frontierDeepTechService.triggerSatelliteUplinkPing();
    setSatSuccessMsg('LEO satellite telemetry packet uplinked successfully!');
    setTimeout(() => setSatSuccessMsg(''), 4000);
  };

  const handleToggleSos = (id: string) => {
    frontierDeepTechService.sendSatelliteEmergencySos(id);
  };

  const handleVerifyAirlock = (id: string) => {
    frontierDeepTechService.verifyAirlockTamperSeal(id);
    setCryoSuccessMsg('Airlock biometric tamper seal verified and cleared!');
    setTimeout(() => setCryoSuccessMsg(''), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-28">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-cyan-950 to-slate-950 border-b border-cyan-800/40 py-8 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" /> Frontier Deep Tech & Aerospace (Phases 71–75)
              </span>
              <span className="text-xs font-bold text-cyan-400/80 bg-cyan-950/60 px-2.5 py-0.5 rounded-md border border-cyan-800/60">
                75% Milestone
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white font-display tracking-tight flex items-center gap-3">
              Deep Tech, UAM & Space-Ground Grid
            </h1>
            <p className="text-slate-300 text-sm sm:text-base mt-1 max-w-2xl font-medium">
              Autonomous eVTOL urban air corridors, peer-to-peer virtual power microgrids, ultra-cryo bio-logistics, circular luxury product passports & LEO oceanic satellite IoT.
            </p>
          </div>

          <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
            <button
              onClick={() => setActiveTab('nextgen_frontier')}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs sm:text-sm font-black transition shadow-md shadow-blue-900/40"
            >
              Next-Gen Frontier (P76–P80) →
            </button>
            <button
              onClick={() => setActiveTab('mobility_hub')}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs sm:text-sm font-semibold transition"
            >
              ← Mobility Hub (P66-P70)
            </button>
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs sm:text-sm font-semibold transition shadow-md shadow-cyan-900/40"
            >
              Explore Home & Food
            </button>
          </div>
        </div>

        {/* Five Phase Navigation Pills */}
        <div className="max-w-7xl mx-auto mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setActiveSubTab('evtol')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 border ${
              activeSubTab === 'evtol'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Plane className="w-4 h-4" />
            <span>P71: eVTOL Air Mobility</span>
            <span className="text-[10px] opacity-75 font-normal">({bookings.length} Flights)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('microgrid')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 border ${
              activeSubTab === 'microgrid'
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/20'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>P72: Microgrid & VPP</span>
            <span className="text-[10px] opacity-75 font-normal">({nodes.length} Nodes)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('cryo_bio')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 border ${
              activeSubTab === 'cryo_bio'
                ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/20'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <ThermometerSnowflake className="w-4 h-4" />
            <span>P73: Ultra-Cryo Bio-Logistics</span>
            <span className="text-[10px] opacity-75 font-normal">({cryoDispatches.length} Cargo)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('dpp')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 border ${
              activeSubTab === 'dpp'
                ? 'bg-purple-500 text-white border-purple-400 shadow-lg shadow-purple-500/20'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Shirt className="w-4 h-4" />
            <span>P74: Textile Product Passport</span>
            <span className="text-[10px] opacity-75 font-normal">({passports.length} DPPs)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('sat_iot')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap transition-all flex items-center gap-2 border ${
              activeSubTab === 'sat_iot'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>P75: Satellite IoT & Oceanic Fleet</span>
            <span className="text-[10px] opacity-75 font-normal">({satPackets.length} Beacons)</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">

        {/* ======================================================== */}
        {/* PHASE 71: Aerospace & eVTOL Urban Air Mobility */}
        {/* ======================================================== */}
        {activeSubTab === 'evtol' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {bookingSuccessMsg && (
              <div className="p-4 rounded-2xl bg-cyan-950/80 border border-cyan-400 text-cyan-200 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
                <span className="text-sm font-bold">{bookingSuccessMsg}</span>
              </div>
            )}

            {/* Vertiports status deck */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-white font-display flex items-center gap-2">
                  <Plane className="w-5 h-5 text-cyan-400" /> Vertiport Terminals & Elevated Skyports
                </h2>
                <span className="text-xs text-slate-400">Live UAM Telemetry</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {skyports.map((sp) => (
                  <div key={sp.id} className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700 shadow-md">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="text-xs font-mono font-bold text-cyan-400">{sp.cityCode}</span>
                        <h3 className="text-base font-black text-white">{sp.name}</h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" /> {sp.metroArea}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-[10px] font-black">
                        {sp.airspaceClearanceStatus.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-700/60 my-3 text-center">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Pads</span>
                        <span className="text-sm font-black text-white">{sp.elevatedHelipadCount}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Chargers</span>
                        <span className="text-sm font-black text-cyan-400">{sp.activeEvtolChargers} Megawatt</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Elevation</span>
                        <span className="text-sm font-black text-white">{sp.elevationMeters}m</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                      <span className="flex items-center gap-1">
                        <Wind className="w-3.5 h-3.5 text-cyan-400" /> {sp.weatherConditions.windKnots} kts wind
                      </span>
                      <span>Vis: {sp.weatherConditions.visibilityKm}km</span>
                      <span>{sp.weatherConditions.tempC}°C</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Booking Form & Live Flights */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Booking Panel */}
              <div className="bg-slate-800/90 rounded-2xl p-6 border border-cyan-800/50 shadow-lg">
                <h3 className="text-lg font-black text-white font-display mb-1 flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-cyan-400" /> Book Instant eVTOL Air Taxi
                </h3>
                <p className="text-xs text-slate-400 mb-5">
                  Point-to-point quiet flight corridor clearance with real-time baggage balance calculations.
                </p>

                <form onSubmit={handleBookEvtol} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Passenger Full Name</label>
                    <input
                      type="text"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Departure Vertiport</label>
                    <select
                      value={depSkyport}
                      onChange={(e) => setDepSkyport(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-cyan-400"
                    >
                      {skyports.map((sp) => (
                        <option key={sp.id} value={sp.id}>{sp.name} ({sp.cityCode})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Arrival Vertiport</label>
                    <select
                      value={arrSkyport}
                      onChange={(e) => setArrSkyport(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-cyan-400"
                    >
                      {skyports.map((sp) => (
                        <option key={sp.id} value={sp.id}>{sp.name} ({sp.cityCode})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                      <span>Luggage Weight</span>
                      <span className="text-cyan-400">{luggageKg} kg</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={32}
                      value={luggageKg}
                      onChange={(e) => setLuggageKg(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                    <span className="text-[10px] text-slate-500">Max limit: 32kg per eVTOL payload specification.</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Flight Fare</span>
                      <span className="text-xl font-black text-white font-display">$160.00</span>
                    </div>
                    <span className="text-xs text-emerald-400 font-bold bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-800">
                      -38kg CO₂ vs Heli
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-cyan-500/20"
                  >
                    <Plane className="w-4 h-4" /> Clear Flight & Issue Boarding Pass
                  </button>
                </form>
              </div>

              {/* Active Bookings & Digital Boarding Passes */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-white font-display flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-cyan-400" /> Active Flight Reservations & Boarding Tokens
                  </h3>
                  <span className="text-xs text-slate-400">{bookings.length} reservations</span>
                </div>

                <div className="space-y-4">
                  {bookings.map((b) => (
                    <div key={b.id} className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700 hover:border-cyan-500/40 transition">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-700/60 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                            <Plane className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs font-mono text-cyan-400 font-bold">{b.bookingRef}</span>
                            <h4 className="text-base font-black text-white">{b.passengerName}</h4>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                            b.status === 'BOARDING' 
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                          }`}>
                            {b.status}
                          </span>
                          <span className="text-lg font-black text-white font-display">${b.priceUsd}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Route Corridor</span>
                          <span className="font-bold text-white">{b.departureSkyportName.split(' ')[0]} → {b.arrivalSkyportName.split(' ')[0]}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Airborne Slot</span>
                          <span className="font-bold text-cyan-300">{b.departureTime} – {b.arrivalTime} ({b.durationMinutes}m)</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Aircraft Model</span>
                          <span className="font-bold text-slate-200">{b.aircraftModel}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Vertiport Gate / Seat</span>
                          <span className="font-bold text-slate-200">{b.vertiportGate} • Seat {b.seatNumber}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <QrCode className="w-4 h-4 text-cyan-400" />
                          <span className="font-mono text-slate-300">{b.qrVerificationToken}</span>
                        </div>
                        <span className="text-emerald-400 font-bold">Saved {b.carbonSavedKgVsHelicopter}kg CO₂</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 72: Decentralized Renewable Microgrid & VPP */}
        {/* ======================================================== */}
        {activeSubTab === 'microgrid' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {vppSuccessMsg && (
              <div className="p-4 rounded-2xl bg-amber-950/80 border border-amber-400 text-amber-200 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0" />
                <span className="text-sm font-bold">{vppSuccessMsg}</span>
              </div>
            )}

            {/* Microgrid VPP Control Header */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-800 to-slate-900 border border-amber-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <span className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Zap className="w-4 h-4" /> Autonomous Virtual Power Plant Dispatcher
                </span>
                <h2 className="text-2xl font-black text-white font-display">
                  Decentralized Microgrid & P2P Energy Pool
                </h2>
                <p className="text-xs text-slate-300 max-w-xl mt-1">
                  Synchronize residential and industrial batteries to shave grid frequency peaks and monetize distributed kilowatt-hours in real-time.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-700 text-right">
                  <span className="text-[10px] text-slate-400 block">Target Dispatch</span>
                  <span className="text-lg font-black text-amber-400">{targetKWh} kWh</span>
                </div>
                <button
                  onClick={handleTriggerVpp}
                  className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 transition shadow-lg shadow-amber-400/20"
                >
                  <Activity className="w-4 h-4" /> Trigger Grid Stabilization Event
                </button>
              </div>
            </div>

            {/* Prosumer Nodes Deck */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-black text-white font-display flex items-center gap-2">
                  <BatteryCharging className="w-4 h-4 text-amber-400" /> Active Prosumer Nodes & Smart Inverters
                </h3>
                <span className="text-xs text-slate-400">{nodes.length} connected distributed assets</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {nodes.map((node) => (
                  <div key={node.id} className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="text-[10px] font-mono text-amber-400 font-bold">{node.id}</span>
                        <h4 className="text-base font-black text-white">{node.nodeName}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{node.ownerName}</p>
                      </div>
                      <span className="px-2 py-0.5 bg-amber-400/20 text-amber-300 border border-amber-400/30 rounded text-[10px] font-black">
                        {node.nodeType.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="space-y-3 py-3 border-y border-slate-700/60 my-3">
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-slate-400">Battery State of Charge</span>
                          <span className="text-amber-400">{node.currentChargePercent}% ({node.batteryCapacityKWh} kWh)</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2">
                          <div 
                            className="bg-amber-400 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${node.currentChargePercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 block">Export Flow</span>
                          <span className="font-bold text-white">{node.exportPowerKW} kW</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 block">Current Tariff</span>
                          <span className="font-bold text-emerald-400">${node.currentTariffPerKWh}/kWh</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Monthly Revenue</span>
                        <span className="font-black text-white text-base">${node.monthlyRevenueEarnedUsd.toLocaleString()}</span>
                      </div>
                      <span className="px-2.5 py-1 bg-slate-900 text-slate-300 rounded-lg text-[10px] font-bold border border-slate-700">
                        {node.smartInverterStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* VPP Log */}
            <div>
              <h3 className="text-lg font-black text-white font-display mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" /> Virtual Power Plant Dispatch Telemetry Ledger
              </h3>
              <div className="space-y-3">
                {vppEvents.map((evt) => (
                  <div key={evt.id} className="bg-slate-800/80 rounded-xl p-4 border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white">{evt.id}</span>
                          <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded font-bold">{evt.eventType}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Frequency: {evt.gridFrequencyHz} Hz • Dispatched: {evt.dispatchTargetKWh} kWh across {evt.activeDispatchedNodesCount} distributed nodes
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs self-end sm:self-center">
                      <span className="text-emerald-400 font-black">${evt.stabilizationPayoutRate}/kWh payout</span>
                      <span className="px-2.5 py-1 rounded bg-slate-900 text-slate-300 border border-slate-700 font-bold text-[10px]">
                        {evt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 73: Cold-Chain Bio-Logistics */}
        {/* ======================================================== */}
        {activeSubTab === 'cryo_bio' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {cryoSuccessMsg && (
              <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-400 text-rose-200 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-rose-400 shrink-0" />
                <span className="text-sm font-bold">{cryoSuccessMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form */}
              <div className="bg-slate-800/90 rounded-2xl p-6 border border-rose-800/50 shadow-lg">
                <h3 className="text-lg font-black text-white font-display mb-1 flex items-center gap-2">
                  <ThermometerSnowflake className="w-4 h-4 text-rose-400" /> Dispatch Ultra-Cryo Specimen
                </h3>
                <p className="text-xs text-slate-400 mb-5">
                  Liquid nitrogen bio-carrier monitoring with shock sensors and biometric physician airlock custody.
                </p>

                <form onSubmit={handleDispatchCryo} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Cargo Specimen Type</label>
                    <select
                      value={cargoType}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setCargoType(val);
                        if (val === 'DONOR_HEART') setTargetTemp(4.0);
                        else if (val === 'BONE_MARROW_STEM_CELLS') setTargetTemp(-196.0);
                        else if (val === 'RARE_PLASMA_SERUM') setTargetTemp(-20.0);
                        else setTargetTemp(-80.0);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-rose-400"
                    >
                      <option value="DONOR_HEART">Donor Heart (Organ Care System +4°C)</option>
                      <option value="BONE_MARROW_STEM_CELLS">Bone Marrow Stem Cells (LN2 Dry Shipper -196°C)</option>
                      <option value="RARE_PLASMA_SERUM">Rare Plasma Serum (-20°C)</option>
                      <option value="CRYO_GENE_THERAPY">Cryo Gene Therapy Vector (-80°C)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Target Temperature (°C)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={targetTemp}
                      onChange={(e) => setTargetTemp(Number(e.target.value))}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-rose-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Destination Clinic / Surgery Dept</label>
                    <input
                      type="text"
                      value={destClinic}
                      onChange={(e) => setDestClinic(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-rose-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Rapid Transit Method</label>
                    <select
                      value={transitMethod}
                      onChange={(e) => setTransitMethod(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-rose-400"
                    >
                      <option value="EVTOL_EMERGENCY_CORRIDOR">eVTOL Emergency Air Corridor (Fastest)</option>
                      <option value="DRONE_DIRECT_MEDIC">Drone Direct Medic Pod (Autonomous)</option>
                      <option value="AMBULANCE_RAPID_LANE">Smart Ambulance Priority Rapid Lane</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-black text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-rose-500/20"
                  >
                    <ThermometerSnowflake className="w-4 h-4" /> Seal & Dispatch Ultra-Cold Pod
                  </button>
                </form>
              </div>

              {/* Dispatches List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-white font-display flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-400" /> Active Cryogenic Bio-Shipments
                  </h3>
                  <span className="text-xs text-slate-400">{cryoDispatches.length} specimens</span>
                </div>

                <div className="space-y-4">
                  {cryoDispatches.map((cd) => (
                    <div key={cd.id} className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700 hover:border-rose-500/40 transition">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-700/60 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
                            <ThermometerSnowflake className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs font-mono text-rose-400 font-bold">{cd.trackingCode}</span>
                            <h4 className="text-base font-black text-white">{cd.cargoType.replace(/_/g, ' ')}</h4>
                            <p className="text-xs text-slate-400">{cd.patientCaseId}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="px-3 py-1 bg-slate-900 border border-rose-500/40 text-rose-300 rounded-lg text-sm font-mono font-black">
                            {cd.currentTemperatureC}°C (Tgt: {cd.targetTemperatureC}°C)
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-4 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Route Origin → Dest</span>
                          <span className="font-bold text-white">{cd.originHospital.split(' ')[0]} → {cd.destinationClinic}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Transit Method / ETA</span>
                          <span className="font-bold text-cyan-300">{cd.transitMethod.replace(/_/g, ' ')} ({cd.eta})</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Biometric Receiver</span>
                          <span className="font-bold text-slate-200">{cd.biometricHandoffPhysician}</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span className="text-slate-300 font-semibold">Seal Status: {cd.lidTamperSealStatus}</span>
                        </div>
                        {cd.lidTamperSealStatus !== 'VERIFIED_AT_AIRLOCK' && (
                          <button
                            onClick={() => handleVerifyAirlock(cd.id)}
                            className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 border border-rose-400/40 rounded-lg font-bold text-[11px] transition"
                          >
                            Verify Airlock Seal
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
        {/* PHASE 74: Circular Textile & Luxury Apparel DPP */}
        {/* ======================================================== */}
        {activeSubTab === 'dpp' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {dppSuccessMsg && (
              <div className="p-4 rounded-2xl bg-purple-950/80 border border-purple-400 text-purple-200 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-400 shrink-0" />
                <span className="text-sm font-bold">{dppSuccessMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form */}
              <div className="bg-slate-800/90 rounded-2xl p-6 border border-purple-800/50 shadow-lg">
                <h3 className="text-lg font-black text-white font-display mb-1 flex items-center gap-2">
                  <Shirt className="w-4 h-4 text-purple-400" /> Mint Digital Product Passport
                </h3>
                <p className="text-xs text-slate-400 mb-5">
                  Embed cryptographic NFC/RFID fiber provenance, water savings, repair warranties & circular resale values.
                </p>

                <form onSubmit={handleRegisterDpp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Brand Atelier / Designer</label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Garment Title</label>
                    <input
                      type="text"
                      value={garmentTitle}
                      onChange={(e) => setGarmentTitle(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Garment Category</label>
                    <select
                      value={garmentCategory}
                      onChange={(e) => setGarmentCategory(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-purple-400"
                    >
                      <option value="HAUTE_COUTURE">Haute Couture Atelier</option>
                      <option value="TECHNICAL_OUTERWEAR">Technical Performance Outerwear</option>
                      <option value="CIRCULAR_DENIM">Circular Selvedge Denim</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Organic Cotton %</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={organicCotton}
                        onChange={(e) => setOrganicCotton(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">Recycled Poly %</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={recycledPoly}
                        onChange={(e) => setRecycledPoly(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Manufacturing Origin Mill</label>
                    <input
                      type="text"
                      value={garmentOrigin}
                      onChange={(e) => setGarmentOrigin(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-purple-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Resale Index Valuation ($)</label>
                    <input
                      type="number"
                      value={resaleValuation}
                      onChange={(e) => setResaleValuation(Number(e.target.value))}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-purple-400 font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-purple-500/20"
                  >
                    <QrCode className="w-4 h-4" /> Mint Circular Product Passport
                  </button>
                </form>
              </div>

              {/* DPP Cards */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-white font-display flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-purple-400" /> Minted Digital Product Passports (DPPs)
                  </h3>
                  <span className="text-xs text-slate-400">{passports.length} certified items</span>
                </div>

                <div className="space-y-4">
                  {passports.map((p) => (
                    <div key={p.id} className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700 hover:border-purple-500/40 transition">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-700/60 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
                            <Shirt className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs font-mono text-purple-400 font-bold">{p.rfidChipUid}</span>
                            <h4 className="text-base font-black text-white">{p.garmentTitle}</h4>
                            <p className="text-xs text-slate-400">{p.brandName} • {p.category.replace(/_/g, ' ')}</p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-xs text-slate-400 block">Resale Valuation</span>
                          <span className="text-xl font-black text-purple-300 font-display">${p.currentResaleValuationUsd}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Composition</span>
                          <span className="font-bold text-white">
                            {p.fiberComposition.organicCottonPct}% Cotton / {p.fiberComposition.recycledPolymerPct}% Poly
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Mill Origin</span>
                          <span className="font-bold text-slate-200">{p.manufacturingOrigin}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Eco Savings</span>
                          <span className="font-bold text-emerald-400">{p.waterSavedLiters.toLocaleString()}L H₂O / {p.carbonFootprintKg}kg CO₂</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Repair Warranty</span>
                          <span className="font-bold text-purple-300">{p.repairWarrantyActive ? 'Active Lifetime' : 'Expired'}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-purple-400" />
                          <span className="font-mono text-slate-400 truncate max-w-[280px]">Hash: {p.authenticitySignatureHash}</span>
                        </div>
                        <span className="text-slate-300 font-bold">Ownership Transfers: {p.ownershipHistoryCount}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 75: Space-Ground Satellite IoT & Oceanic Telematics */}
        {/* ======================================================== */}
        {activeSubTab === 'sat_iot' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {satSuccessMsg && (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-400 text-emerald-200 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span className="text-sm font-bold">{satSuccessMsg}</span>
              </div>
            )}

            {/* Satellite Constellation Header */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-800 to-slate-900 border border-emerald-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <span className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Radio className="w-4 h-4" /> Space-Ground LEO Telematics Gateway
                </span>
                <h2 className="text-2xl font-black text-white font-display">
                  Remote Oceanic Fleet & Arctic Satellite IoT
                </h2>
                <p className="text-xs text-slate-300 max-w-xl mt-1">
                  Direct satellite-to-cell and LEO telemetry coverage across high seas, polar shipping lanes, and isolated industrial pipelines.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleSendSatPing}
                  className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 transition shadow-lg shadow-emerald-500/20"
                >
                  <Radio className="w-4 h-4" /> Uplink LEO Satellite Ping
                </button>
              </div>
            </div>

            {/* Packets Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-white font-display flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" /> Active Oceanic & Remote Sensor Transceivers
                </h3>
                <span className="text-xs text-slate-400">{satPackets.length} transceivers communicating</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {satPackets.map((pkt) => (
                  <div key={pkt.id} className="bg-slate-800/90 rounded-2xl p-5 border border-slate-700 shadow-md">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span className="text-xs font-mono font-bold text-emerald-400">{pkt.beaconId}</span>
                        <h4 className="text-base font-black text-white leading-tight mt-0.5">{pkt.assetName}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">{pkt.oceanicZone}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                        pkt.emergencySosStatus === 'SOS_ACTIVE_RESCUE_NOTIFIED'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400 animate-pulse'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {pkt.emergencySosStatus === 'SOS_ACTIVE_RESCUE_NOTIFIED' ? 'MAYDAY / SOS ACTIVE' : 'TELEMETRY OK'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-700/60 my-3 text-center text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Constellation</span>
                        <span className="font-bold text-cyan-300 text-[11px]">{pkt.satelliteConstellation.split('_')[0]}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Signal</span>
                        <span className="font-bold text-white">{pkt.signalStrengthDbm} dBm</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Battery</span>
                        <span className="font-bold text-emerald-400">{pkt.batteryPercent}%</span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-300 space-y-1 mb-4 font-mono">
                      <div>Coord: {pkt.coordinates.lat}°N, {pkt.coordinates.lng}°W</div>
                      <div className="text-slate-400 text-[11px] font-sans">Uplink: {pkt.pingTimestamp}</div>
                      <div className="text-slate-400 text-[11px] font-sans">Sensor Ambient: {pkt.temperatureC}°C</div>
                    </div>

                    <button
                      onClick={() => handleToggleSos(pkt.id)}
                      className={`w-full py-2.5 rounded-xl font-black text-xs transition flex items-center justify-center gap-2 ${
                        pkt.emergencySosStatus === 'SOS_ACTIVE_RESCUE_NOTIFIED'
                          ? 'bg-slate-700 hover:bg-slate-600 text-white'
                          : 'bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {pkt.emergencySosStatus === 'SOS_ACTIVE_RESCUE_NOTIFIED' ? 'Cancel SOS Alert' : 'Trigger Coast Guard SOS'}
                    </button>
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
