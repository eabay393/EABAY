import React, { useState } from 'react';
import {
  Compass, Zap, Activity,
  Globe2, ShieldCheck, Heart, Clock, Truck,
  Sliders, ArrowUpRight, ChevronRight,
  RefreshCw, CheckCircle2, Box, Eye, UtensilsCrossed,
  Wind, Cpu, Database, Atom, Radio,
  Droplet, Shield, Gauge, Waves, Plane,
  PhoneCall, Smartphone, CreditCard, ShoppingBag,
  Coins, Sparkles
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS } from '../data';
import {
  INITIAL_AFRICAN_FLEETS,
  INITIAL_USSD_RELAYS,
  INITIAL_CROSS_BORDER_ESCROWS,
  INITIAL_COLD_LOCKERS,
  INITIAL_SKY_HIGHWAYS
} from '../lib/commerce/panAfricanDeliveryService';
import {
  PanAfricanMultiModalCourierFleet,
  USSDOfflineMeshRelayStation,
  CrossBorderEscrowSettlementEngine,
  SolarColdChainLockerHub,
  PrecisionSkyHighwayCorridor
} from '../types';

interface PanAfricanDeliveryViewProps {
  initialPhase?: 'phase126' | 'phase127' | 'phase128' | 'phase129' | 'phase130';
}

export const PanAfricanDeliveryView: React.FC<PanAfricanDeliveryViewProps> = ({ initialPhase = 'phase126' }) => {
  const { setActiveTab, setSelectedRestaurantId } = useAppStore();

  const [activePhase, setActivePhase] = useState<'phase126' | 'phase127' | 'phase128' | 'phase129' | 'phase130'>(initialPhase);

  // Phase 126 (Multi-Modal Fleet)
  const [fleets, setFleets] = useState<PanAfricanMultiModalCourierFleet[]>(INITIAL_AFRICAN_FLEETS);
  const [selectedFleet, setSelectedFleet] = useState<PanAfricanMultiModalCourierFleet>(INITIAL_AFRICAN_FLEETS[0]);
  const [isSurgingDispatch, setIsSurgingDispatch] = useState<boolean>(false);
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);

  // Phase 127 (USSD & Offline Mesh)
  const [relays, setRelays] = useState<USSDOfflineMeshRelayStation[]>(INITIAL_USSD_RELAYS);
  const [selectedRelay, setSelectedRelay] = useState<USSDOfflineMeshRelayStation>(INITIAL_USSD_RELAYS[0]);
  const [isPingingUSSD, setIsPingingUSSD] = useState<boolean>(false);
  const [ussdNotice, setUssdNotice] = useState<string | null>(null);

  // Phase 128 (Cross-Border Escrow)
  const [escrows, setEscrows] = useState<CrossBorderEscrowSettlementEngine[]>(INITIAL_CROSS_BORDER_ESCROWS);
  const [selectedEscrow, setSelectedEscrow] = useState<CrossBorderEscrowSettlementEngine>(INITIAL_CROSS_BORDER_ESCROWS[0]);
  const [isInstantSettling, setIsInstantSettling] = useState<boolean>(false);
  const [escrowNotice, setEscrowNotice] = useState<string | null>(null);

  // Phase 129 (Solar Cold Lockers)
  const [lockers, setLockers] = useState<SolarColdChainLockerHub[]>(INITIAL_COLD_LOCKERS);
  const [selectedLocker, setSelectedLocker] = useState<SolarColdChainLockerHub>(INITIAL_COLD_LOCKERS[0]);
  const [isUnlockingLocker, setIsUnlockingLocker] = useState<boolean>(false);
  const [lockerNotice, setLockerNotice] = useState<string | null>(null);

  // Phase 130 (Sky Highways)
  const [skyways, setSkyways] = useState<PrecisionSkyHighwayCorridor[]>(INITIAL_SKY_HIGHWAYS);
  const [selectedSkyway, setSelectedSkyway] = useState<PrecisionSkyHighwayCorridor>(INITIAL_SKY_HIGHWAYS[0]);
  const [isLaunchingDrone, setIsLaunchingDrone] = useState<boolean>(false);
  const [droneNotice, setDroneNotice] = useState<string | null>(null);

  // Handlers
  const handleSurgeFleetDispatch = () => {
    setIsSurgingDispatch(true);
    setTimeout(() => {
      setFleets(prev =>
        prev.map(f =>
          f.id === selectedFleet.id
            ? { ...f, activeDispatchedDeliveriesCount: f.activeDispatchedDeliveriesCount + 15, averageDeliveryMinutes: Math.max(9.5, f.averageDeliveryMinutes - 1.2) }
            : f
        )
      );
      setSelectedFleet(f => ({
        ...f,
        activeDispatchedDeliveriesCount: f.activeDispatchedDeliveriesCount + 15,
        averageDeliveryMinutes: Math.max(9.5, f.averageDeliveryMinutes - 1.2)
      }));
      setIsSurgingDispatch(false);
      setDispatchNotice(`Multi-modal electric boda & bajaj fleet surged! Average delivery dropped to ${selectedFleet.averageDeliveryMinutes - 1.2} mins for ${selectedFleet.anchoredImportantPlace}.`);
      setTimeout(() => setDispatchNotice(null), 4500);
    }, 900);
  };

  const handleTestUSSDDial = () => {
    setIsPingingUSSD(true);
    setTimeout(() => {
      setRelays(prev =>
        prev.map(r =>
          r.id === selectedRelay.id
            ? { ...r, dailyOfflineOrdersProcessed: r.dailyOfflineOrdersProcessed + 1, zeroInternetSyncSuccessRatePct: 100.0 }
            : r
        )
      );
      setSelectedRelay(r => ({
        ...r,
        dailyOfflineOrdersProcessed: r.dailyOfflineOrdersProcessed + 1,
        zeroInternetSyncSuccessRatePct: 100.0
      }));
      setIsPingingUSSD(false);
      setUssdNotice(`USSD Short-code ${selectedRelay.ussdShortCodeDial} responded in 0.8s! Offline SMS mesh synchronized orders with zero internet.`);
      setTimeout(() => setUssdNotice(null), 4500);
    }, 850);
  };

  const handleExecuteInstantEscrow = () => {
    setIsInstantSettling(true);
    setTimeout(() => {
      setEscrows(prev =>
        prev.map(e =>
          e.id === selectedEscrow.id
            ? { ...e, dailyCrossBorderVolumeUsd: e.dailyCrossBorderVolumeUsd + 50000, instantSettlementSpeedSeconds: 1.1 }
            : e
        )
      );
      setSelectedEscrow(e => ({
        ...e,
        dailyCrossBorderVolumeUsd: e.dailyCrossBorderVolumeUsd + 50000,
        instantSettlementSpeedSeconds: 1.1
      }));
      setIsInstantSettling(false);
      setEscrowNotice(`Instant multi-currency clearing executed in 1.1s across ${selectedEscrow.supportedCurrencies.join(', ')} with zero FX spread.`);
      setTimeout(() => setEscrowNotice(null), 4500);
    }, 950);
  };

  const handleClaimFreshLocker = () => {
    setIsUnlockingLocker(true);
    setTimeout(() => {
      setLockers(prev =>
        prev.map(l =>
          l.id === selectedLocker.id
            ? { ...l, occupiedCompartmentsCount: Math.max(1, l.occupiedCompartmentsCount - 1) }
            : l
        )
      );
      setSelectedLocker(l => ({ ...l, occupiedCompartmentsCount: Math.max(1, l.occupiedCompartmentsCount - 1) }));
      setIsUnlockingLocker(false);
      setLockerNotice(`Solar cold locker compartment unlocked! Fresh farm-batch ready at ${selectedLocker.hubName}.`);
      setTimeout(() => setLockerNotice(null), 4500);
    }, 800);
  };

  const handleLaunchPrecisionDrone = () => {
    setIsLaunchingDrone(true);
    setTimeout(() => {
      setSkyways(prev =>
        prev.map(s =>
          s.id === selectedSkyway.id
            ? { ...s, activeDronesInFlight: s.activeDronesInFlight + 1, completedAutonomousSortiesCount: s.completedAutonomousSortiesCount + 1 }
            : s
        )
      );
      setSelectedSkyway(s => ({
        ...s,
        activeDronesInFlight: s.activeDronesInFlight + 1,
        completedAutonomousSortiesCount: s.completedAutonomousSortiesCount + 1
      }));
      setIsLaunchingDrone(false);
      setDroneNotice(`Autonomous VTOL delivery drone airborne on ${selectedSkyway.corridorName}! Parachute drop accuracy: ${selectedSkyway.parachutedDropAccuracyCentimeters} cm.`);
      setTimeout(() => setDroneNotice(null), 4500);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Top Banner Navigation */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-amber-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
              <Truck className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  PHASES 126–130
                </span>
                <span className="text-xs font-bold text-slate-400">Pan-African Delivery & Mobility Sovereignty</span>
              </div>
              <h1 className="text-lg md:text-xl font-black text-white tracking-tight">
                EABAY Pan-African Multi-Modal Delivery & Escrow Network
              </h1>
            </div>
          </div>

          {/* Quick Cross-Nav back to Home / Important Places / Previous Suites */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-300 transition-colors flex items-center gap-1.5 border border-slate-700"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              Important Places (Home)
            </button>
            <button
              onClick={() => setActiveTab('planetary_horizon')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/80 text-xs font-black text-amber-300 transition-colors flex items-center gap-1.5 border border-amber-500/30"
            >
              <Globe2 className="w-3.5 h-3.5 text-amber-400" />
              Horizon 125
            </button>
            <button
              onClick={() => setActiveTab('quantum_civilization')}
              className="px-3.5 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/80 text-xs font-black text-cyan-300 transition-colors flex items-center gap-1.5 border border-cyan-500/30"
            >
              <Atom className="w-3.5 h-3.5 text-cyan-400" />
              Quantum 120
            </button>
            <button
              onClick={() => setActiveTab('african_dispatch')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-xs font-black text-emerald-300 transition-colors flex items-center gap-1.5 border border-emerald-500/40"
            >
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              Dispatch 135
            </button>
          </div>
        </div>
      </div>

      {/* Phase Selector Tabs */}
      <div className="bg-slate-900/40 border-b border-slate-800/80 px-4 py-2.5 overflow-x-auto scrollbar-none">
        <div className="max-w-7xl mx-auto flex items-center gap-2 min-w-max">
          <button
            onClick={() => setActivePhase('phase126')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase126'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Multi-Modal Courier Fleet</span>
          </button>

          <button
            onClick={() => setActivePhase('phase127')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase127'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>Offline USSD & SMS Mesh</span>
          </button>

          <button
            onClick={() => setActivePhase('phase128')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase128'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Borderless Instant Escrow</span>
          </button>

          <button
            onClick={() => setActivePhase('phase129')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase129'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>Solar Cold-Chain Lockers</span>
          </button>

          <button
            onClick={() => setActivePhase('phase130')}
            className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activePhase === 'phase130'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Plane className="w-4 h-4" />
            <span>Precision Sky Highway Drone</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">

        {/* ======================================================== */}
        {/* IMPORTANT PLACES & SIGNATURE RESTAURANTS ANCHOR */}
        {/* ======================================================== */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                African Delivery Sovereignty: Beyond Standard Ride & Food Apps
              </div>
              <h2 className="text-2xl font-black text-white mt-1">
                Important Places & Signature Restaurants
              </h2>
              <p className="text-sm text-slate-300 mt-1 max-w-2xl font-medium">
                EABAY is custom-engineered for African infrastructure: sub-15 minute EV boda dispatch, 
                offline USSD ordering with zero data, AfCFTA instant payment clearing, and precision drone drops:
              </p>
            </div>

            <button
              onClick={() => setActiveTab('home')}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2 shrink-0"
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
                className="bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 transition-all hover:scale-[1.02] flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={place.logoUrl}
                      alt={place.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700 group-hover:border-emerald-400 transition-colors"
                    />
                    <div>
                      <h4 className="font-black text-white text-sm group-hover:text-emerald-400 transition-colors leading-tight">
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
                      <span>Offline USSD:</span>
                      <span className="text-emerald-400 font-mono font-bold">*998# Dial</span>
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
                    className="flex-1 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 font-black text-xs rounded-lg transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Order Now</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedFleet(f => ({ ...f, anchoredImportantPlace: `${place.name} Express Dispatch` }));
                      setActivePhase('phase126');
                    }}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                    title="Audit Fleet Dispatch"
                  >
                    <Truck className="w-4 h-4 text-emerald-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ======================================================== */}
        {/* PHASE 126: Multi-Modal Courier Fleet */}
        {/* ======================================================== */}
        {activePhase === 'phase126' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                  PHASE 126
                </span>
                <h3 className="text-2xl font-black text-white">
                  Pan-African Multi-Modal Dispatch & Unified Cross-Border Delivery Fleet
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  EV Boda-Bodas, solar bajaj tuk-tuks, electric vans, and cargo drones delivering orders in under 15 minutes.
                </p>
              </div>

              {dispatchNotice && (
                <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 animate-bounce">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {dispatchNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {fleets.map((fleet) => (
                <div
                  key={fleet.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedFleet.id === fleet.id ? 'border-emerald-500 shadow-xl shadow-emerald-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
                        <Truck className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black">
                        {fleet.hubReadinessStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{fleet.fleetHubName}</h4>
                      <span className="text-xs text-slate-400 block mt-1">{fleet.regionalCountryCorridor}</span>
                      <span className="text-xs text-emerald-400 font-bold block mt-0.5">
                        Anchored to: {fleet.anchoredImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Avg Delivery Time:</span>
                        <span className="text-emerald-400 font-bold">{fleet.averageDeliveryMinutes} mins</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Available Couriers:</span>
                        <span className="text-white font-bold">{fleet.availableCouriersCount} active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">In Transit Deliveries:</span>
                        <span className="text-amber-400 font-bold">{fleet.activeDispatchedDeliveriesCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Daily Carbon Saved:</span>
                        <span className="text-cyan-400 font-bold">{fleet.fuelCarbonSavedKgPerDay.toLocaleString()} kg</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {fleet.activeTransportModes.map((mode, i) => (
                        <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                          {mode.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedFleet(fleet);
                        handleSurgeFleetDispatch();
                      }}
                      disabled={isSurgingDispatch}
                      className="w-full py-2 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      Trigger Multi-Modal Surge Dispatch
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 127: Offline-First USSD & SMS Mesh */}
        {/* ======================================================== */}
        {activePhase === 'phase127' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                  PHASE 127
                </span>
                <h3 className="text-2xl font-black text-white">
                  Offline-First USSD, SMS Mesh & Rural Last-Mile Telecommunication Hub
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Enables anyone across Africa to place orders and receive deliveries even when mobile data or power is completely offline.
                </p>
              </div>

              {ussdNotice && (
                <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {ussdNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relays.map((relay) => (
                <div
                  key={relay.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedRelay.id === relay.id ? 'border-emerald-500 shadow-xl shadow-emerald-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500/30 flex items-center justify-center">
                        <PhoneCall className="w-5 h-5 text-amber-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30 font-black">
                        {relay.stationOperationalStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{relay.stationName}</h4>
                      <span className="text-xs text-amber-400 font-bold block mt-1 font-mono">
                        Short Code: {relay.ussdShortCodeDial}
                      </span>
                      <span className="text-xs text-slate-400 block mt-0.5">
                        Linked Place: {relay.connectedImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Latency:</span>
                        <span className="text-emerald-400 font-bold">{relay.smsOrderProtocolLatencySeconds}s</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Mesh Coverage:</span>
                        <span className="text-white">{relay.meshCoverageRadiusKm} km radius</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Offline Orders Today:</span>
                        <span className="text-amber-400 font-bold">{relay.dailyOfflineOrdersProcessed.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Zero-Data Sync:</span>
                        <span className="text-cyan-400 font-bold">{relay.zeroInternetSyncSuccessRatePct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Solar Battery Autonomy:</span>
                        <span className="text-emerald-400">{relay.batteryBackupSolarHours}h runtime</span>
                      </div>
                    </div>

                    <div className="pt-1">
                      <span className="text-[11px] text-slate-400 block mb-1">Carrier Integrations:</span>
                      <div className="flex flex-wrap gap-1">
                        {relay.telecomCarriersIntegrated.map((carrier, i) => (
                          <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                            {carrier}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedRelay(relay);
                        handleTestUSSDDial();
                      }}
                      disabled={isPingingUSSD}
                      className="w-full py-2 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      Test Live Offline USSD Ping
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 128: Intra-African Borderless Digital Escrow */}
        {/* ======================================================== */}
        {activePhase === 'phase128' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                  PHASE 128
                </span>
                <h3 className="text-2xl font-black text-white">
                  Intra-African Borderless Digital Escrow & Instant Multi-Currency Settlement Grid
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  AfCFTA compliant multi-currency escrow allowing customers in Kenya, Ethiopia, and South Africa to trade effortlessly.
                </p>
              </div>

              {escrowNotice && (
                <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {escrowNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {escrows.map((escrow) => (
                <div
                  key={escrow.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedEscrow.id === escrow.id ? 'border-emerald-500 shadow-xl shadow-emerald-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-cyan-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black">
                        {escrow.settlementEngineStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{escrow.clearingGatewayName}</h4>
                      <span className="text-xs text-cyan-400 font-bold block mt-1 font-mono">Pair: {escrow.settlementPairId}</span>
                      <span className="text-xs text-slate-400 block mt-0.5">Anchored: {escrow.associatedImportantPlace}</span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Settlement Speed:</span>
                        <span className="text-emerald-400 font-bold">{escrow.instantSettlementSpeedSeconds}s Instant</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Dispute Rate:</span>
                        <span className="text-cyan-400 font-bold">{escrow.escrowDisputeRatePct}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Daily Escrow Volume:</span>
                        <span className="text-white font-bold">${(escrow.dailyCrossBorderVolumeUsd / 1000000).toFixed(2)}M USD</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">AfCFTA Compliance:</span>
                        <span className="text-emerald-400 font-bold">{escrow.centralBankAfCFTAComplianceScorePct}%</span>
                      </div>
                    </div>

                    <div className="pt-1 flex flex-wrap gap-1">
                      {escrow.supportedCurrencies.map((curr, i) => (
                        <span key={i} className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                          {curr}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedEscrow(escrow);
                        handleExecuteInstantEscrow();
                      }}
                      disabled={isInstantSettling}
                      className="w-full py-2 bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      Execute Instant Borderless Settlement
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 129: Solar Cold-Chain Lockers & Farmer-Direct Hub */}
        {/* ======================================================== */}
        {activePhase === 'phase129' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                  PHASE 129
                </span>
                <h3 className="text-2xl font-black text-white">
                  Solar Cold-Chain Hyper-Local Refrigerated Lockers & Farmer-Direct Hub
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  100% solar-powered smart refrigerated lockers delivering harvest-fresh ingredients straight from local cooperatives.
                </p>
              </div>

              {lockerNotice && (
                <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {lockerNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {lockers.map((locker) => (
                <div
                  key={locker.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedLocker.id === locker.id ? 'border-emerald-500 shadow-xl shadow-emerald-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
                        <Box className="w-5 h-5 text-emerald-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30 font-black">
                        {locker.lockerAccessMethod}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{locker.hubName}</h4>
                      <span className="text-xs text-slate-400 block mt-1">{locker.urbanZone}</span>
                      <span className="text-xs text-emerald-400 font-bold block mt-0.5">
                        Restaurant Partner: {locker.partnerImportantPlace}
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cooling Temp:</span>
                        <span className="text-cyan-400 font-bold">{locker.compartmentTemperatureRangeCelsius.min}°C – {locker.compartmentTemperatureRangeCelsius.max}°C</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Occupancy:</span>
                        <span className="text-white font-bold">{locker.occupiedCompartmentsCount} / {locker.totalTemperatureControlledCompartments} pods</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Solar Backup:</span>
                        <span className="text-emerald-400 font-bold">{locker.solarBatteryAutonomyHours}h reserve</span>
                      </div>
                    </div>

                    <div className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-500/20 text-xs">
                      <span className="text-emerald-300 font-bold block">Active Farm Batch:</span>
                      <span className="text-white block mt-0.5">{locker.directFromFarmerBatchActive.produceName}</span>
                      <div className="flex justify-between mt-1 text-[11px] text-slate-400">
                        <span>Farmer: {locker.directFromFarmerBatchActive.farmerName}</span>
                        <span className="text-emerald-400 font-bold">{locker.directFromFarmerBatchActive.availableKilos} kg</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedLocker(locker);
                        handleClaimFreshLocker();
                      }}
                      disabled={isUnlockingLocker}
                      className="w-full py-2 bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Unlock Smart Locker Batch
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 130: Precision Sky Highway Drone Delivery Corridor */}
        {/* ======================================================== */}
        {activePhase === 'phase130' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                  PHASE 130
                </span>
                <h3 className="text-2xl font-black text-white">
                  Autonomous Precision Drone Delivery Corridor & Sky-Highway Traffic Controller
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  High-speed autonomous VTOL air routes bypassing ground traffic jams in Addis Ababa, Nairobi, and Cape Town.
                </p>
              </div>

              {droneNotice && (
                <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-200 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  {droneNotice}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {skyways.map((skyway) => (
                <div
                  key={skyway.id}
                  className={`bg-slate-900 border rounded-3xl p-6 transition-all flex flex-col justify-between ${
                    selectedSkyway.id === skyway.id ? 'border-emerald-500 shadow-xl shadow-emerald-500/10' : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-teal-950 border border-teal-500/30 flex items-center justify-center">
                        <Plane className="w-5 h-5 text-teal-400" />
                      </div>
                      <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-black">
                        {skyway.realtimeCollisonAvoidanceStatus}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-white text-base leading-tight">{skyway.corridorName}</h4>
                      <span className="text-xs text-slate-400 block mt-1">
                        Origin: {skyway.originImportantPlace} → Pad: <strong className="text-teal-300">{skyway.destinationLandingPad}</strong>
                      </span>
                    </div>

                    <div className="space-y-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Air Speed:</span>
                        <span className="text-teal-400 font-bold">{skyway.maxAirCorridorSpeedKmh} km/h</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Drones in Flight:</span>
                        <span className="text-white font-bold">{skyway.activeDronesInFlight} active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Drop Accuracy:</span>
                        <span className="text-emerald-400 font-bold">±{skyway.parachutedDropAccuracyCentimeters} cm</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Total Sorties:</span>
                        <span className="text-cyan-400 font-bold">{skyway.completedAutonomousSortiesCount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setSelectedSkyway(skyway);
                        handleLaunchPrecisionDrone();
                      }}
                      disabled={isLaunchingDrone}
                      className="w-full py-2 bg-teal-500/20 hover:bg-teal-500 text-teal-300 hover:text-slate-950 border border-teal-500/40 font-black text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plane className="w-3.5 h-3.5" />
                      Dispatch Autonomous Cargo Drone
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
