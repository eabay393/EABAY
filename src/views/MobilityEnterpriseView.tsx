import React, { useState } from 'react';
import { 
  Plane, Train, Sprout, Car, Box, ChefHat, 
  CheckCircle2, Clock, MapPin, QrCode, ArrowUpRight, DollarSign, 
  Award, Shield, Sparkles, AlertCircle, RefreshCw, Zap, Users,
  Layers, Package, Check, ChevronRight, BarChart3, Radio, Fuel
} from 'lucide-react';
import { mobilityEnterpriseService } from '../lib/commerce/mobilityEnterpriseService';
import { walletService } from '../lib/wallet/walletService';
import { useAppStore } from '../store/useAppStore';
import { 
  TransitBooking, 
  AgriProduceLot, 
  AutonomousMobilityVehicle, 
  AutonomousMobilityTrip, 
  CommunityLendingItem, 
  ToolLendingReservation, 
  CommissarySharedFacility, 
  CloudFoodHallVirtualBrand 
} from '../types';

export const MobilityEnterpriseView: React.FC = () => {
  const { user, setActiveTab: setGlobalTab } = useAppStore();
  const userId = user?.id || 'usr_guest';

  // Active Tab state for P66-P70
  const [activeTab, setActiveTab] = useState<'transit' | 'agri' | 'robotaxi' | 'lending' | 'commissary'>('transit');
  const [notification, setNotification] = useState<{type: 'success' | 'info'; text: string} | null>(null);

  // P66 State
  const [transitList, setTransitList] = useState<TransitBooking[]>(mobilityEnterpriseService.getTransitBookings());
  const [transitOrigin, setTransitOrigin] = useState('Central Downtown Station');
  const [transitDest, setTransitDest] = useState('Airport Express Terminal');
  const [transitType, setTransitType] = useState<TransitBooking['tripType']>('AIRPORT_EXPRESS');

  // P67 State
  const [agriLots, setAgriLots] = useState<AgriProduceLot[]>(mobilityEnterpriseService.getAgriLots());
  const [selectedLotId, setSelectedLotId] = useState<string>(agriLots[0]?.id || '');
  const [bidPrice, setBidPrice] = useState<number>(3.50);
  const [bidQuantityKg, setBidQuantityKg] = useState<number>(100);

  // P68 State
  const [mobilityFleet, setMobilityFleet] = useState<AutonomousMobilityVehicle[]>(mobilityEnterpriseService.getMobilityFleet());
  const [mobilityTrips, setMobilityTrips] = useState<AutonomousMobilityTrip[]>(mobilityEnterpriseService.getMobilityTrips());
  const [passengerPickup, setPassengerPickup] = useState('Financial Center Vertiport 3');
  const [passengerDropoff, setPassengerDropoff] = useState('West Coast Marina Bay');

  // P69 State
  const [lendingItems, setLendingItems] = useState<CommunityLendingItem[]>(mobilityEnterpriseService.getLendingItems());
  const [reservations, setReservations] = useState<ToolLendingReservation[]>(mobilityEnterpriseService.getLendingReservations());

  // P70 State
  const [commissaries] = useState<CommissarySharedFacility[]>(mobilityEnterpriseService.getCommissaryFacilities());
  const [virtualBrands] = useState<CloudFoodHallVirtualBrand[]>(mobilityEnterpriseService.getVirtualBrands());

  const showNotification = (type: 'success' | 'info', text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4500);
  };

  // P66 Action
  const handleBookTransit = (e: React.FormEvent) => {
    e.preventDefault();
    const fare = transitType === 'AIRPORT_EXPRESS' ? 24.50 : 3.50;
    const booking = mobilityEnterpriseService.bookTransitTicket({
      userId,
      tripType: transitType,
      origin: transitOrigin,
      destination: transitDest,
      departureTime: 'In 12 minutes (Next Pod/Train)',
      arrivalTime: 'In 32 minutes',
      carrierName: transitType === 'AIRPORT_EXPRESS' ? 'SkyLink HyperLoop Direct' : 'Urban Metro MetroLine 3',
      ticketClass: 'VIP_LOUNGE_ACCESS',
      platformOrTerminal: 'Platform 4 - FastTrack Gate B',
      seatAllocation: 'Reserved Carriage #2, Seat 08B',
      price: fare,
      currency: 'USD',
      flightTrackingSync: transitType === 'AIRPORT_EXPRESS' ? {
        flightNumber: 'Flight AF-1049 (On-Time)',
        gateDelayMins: 0,
        luggageCarousel: 'Gate Priority Bay 3'
      } : undefined
    });

    walletService.topUp({
      userId,
      amount: 1.50,
      method: 'PROMO_CREDIT'
    });

    setTransitList(mobilityEnterpriseService.getTransitBookings());
    showNotification('success', `Transit pass generated! Ticket ID: ${booking.id}. Earned $1.50 Green Commute Rebate!`);
  };

  // P67 Action
  const handlePlaceAgriBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLotId) return;
    const bid = mobilityEnterpriseService.placeAgriBid(
      selectedLotId,
      'Farm-Direct Culinary Collective',
      'RESTAURANT_CHAIN',
      Number(bidPrice),
      Number(bidQuantityKg)
    );
    setAgriLots(mobilityEnterpriseService.getAgriLots());
    showNotification('success', `Bid placed for $${bid.bidPerKg}/kg (${bid.quantityKg}kg total)! Total commitment: $${bid.totalCommitment.toFixed(2)}`);
  };

  // P68 Action
  const handleDispatchRoboTaxi = (vehId: string) => {
    const trip = mobilityEnterpriseService.dispatchAutonomousTrip(
      vehId,
      'EABAY Executive Traveler',
      passengerPickup,
      passengerDropoff,
      22.00
    );
    setMobilityFleet(mobilityEnterpriseService.getMobilityFleet());
    setMobilityTrips(mobilityEnterpriseService.getMobilityTrips());
    showNotification('success', `L4 Autonomous vehicle dispatched! ETA: ${trip.etaMins} mins. Vertiport Gate assigned.`);
  };

  // P69 Action
  const handleBorrowItem = (itemId: string) => {
    const res = mobilityEnterpriseService.borrowCommunityItem(itemId, 'Local Neighbor Member', 2);
    setLendingItems(mobilityEnterpriseService.getLendingItems());
    setReservations(mobilityEnterpriseService.getLendingReservations());
    showNotification('success', `Smart locker unlocked! Item: ${res.itemTitle}. Access code: ${res.pickupCode}`);
  };

  const handleReturnItem = (resId: string) => {
    mobilityEnterpriseService.returnCommunityItem(resId);
    setLendingItems(mobilityEnterpriseService.getLendingItems());
    setReservations(mobilityEnterpriseService.getLendingReservations());
    showNotification('info', 'Item returned to smart community vault! Deposit escrow refunded.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border border-indigo-500/20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-xs font-black tracking-wide text-indigo-300 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                EABAY Super App • Transit & Mobility Grid
              </span>
              <span className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full text-xs font-black text-emerald-300">
                Century Roadmap: 70% Complete
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white mb-2">
              Autonomous Mobility, Farm-to-Fork & Enterprise Cloud Hub
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl font-medium">
              Multi-modal airport transit, L4 robo-taxis & eVTOL air shuttles, transparent farm auctions, zero-waste neighborhood lending vaults, and enterprise commissary food halls.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => setGlobalTab('frontier_deeptech')}
              className="px-4 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-2xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition shadow-lg shadow-cyan-600/30"
            >
              <Sparkles className="w-4 h-4 text-cyan-200" /> Frontier Deep Tech →
            </button>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-md">
              <div className="text-xs text-indigo-300 font-bold uppercase tracking-wider mb-1">Global Roadmap</div>
              <div className="text-2xl font-black text-white">75 / 100 Parts</div>
              <div className="w-full bg-white/10 h-2 rounded-full mt-2 overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full w-[75%]" />
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 flex flex-wrap gap-2 pt-6 border-t border-white/10">
          <button
            onClick={() => setActiveTab('transit')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'transit'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            <Plane className="w-4 h-4" /> Multi-Modal Transit
          </button>
          <button
            onClick={() => setActiveTab('agri')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'agri'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            <Sprout className="w-4 h-4" /> Farm-to-Fork Agri
          </button>
          <button
            onClick={() => setActiveTab('robotaxi')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'robotaxi'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            <Car className="w-4 h-4" /> RoboTaxi & eVTOL
          </button>
          <button
            onClick={() => setActiveTab('lending')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'lending'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            <Box className="w-4 h-4" /> Circular Lending Vaults
          </button>
          <button
            onClick={() => setActiveTab('commissary')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'commissary'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'bg-white/10 hover:bg-white/20 text-slate-300'
            }`}
          >
            <ChefHat className="w-4 h-4" /> Commissary Food Halls
          </button>
        </div>
      </div>

      {/* Notification Banner */}
      {notification && (
        <div className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-sm font-bold animate-in fade-in slide-in-from-top-2 shadow-lg ${
          notification.type === 'success' ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-800' : 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-800'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{notification.text}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-xs uppercase hover:underline opacity-70">
            Dismiss
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MULTI-MODAL TRAVEL & AIRPORT COMMUTE */}
      {/* ========================================================================= */}
      {activeTab === 'transit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Book Pass Form */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Plane className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Book Multi-Modal Transit</h3>
                  <p className="text-xs font-semibold text-slate-500">Live Airport Maglev & Smart NFC Metro Pass</p>
                </div>
              </div>

              <form onSubmit={handleBookTransit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Transit Type</label>
                  <select
                    value={transitType}
                    onChange={(e) => setTransitType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="AIRPORT_EXPRESS">Airport Express Maglev (FastTrack & Lounge)</option>
                    <option value="METRO_SMART_QR">HyperUrban Metro QR Pass</option>
                    <option value="INTERCITY_HIGH_SPEED_RAIL">Intercity High-Speed Rail Bullet</option>
                    <option value="ON_DEMAND_FERRY">Waterfront On-Demand Ferry</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Origin Station / Hub</label>
                  <input
                    type="text"
                    value={transitOrigin}
                    onChange={(e) => setTransitOrigin(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Destination</label>
                  <input
                    type="text"
                    value={transitDest}
                    onChange={(e) => setTransitDest(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="p-3.5 bg-indigo-50/60 rounded-2xl border border-indigo-100 flex items-center justify-between">
                  <div className="text-xs font-bold text-indigo-900">
                    <div>Estimated Fare</div>
                    <span className="text-[10px] text-indigo-600 font-semibold">Includes Green Rebate</span>
                  </div>
                  <div className="text-lg font-black text-indigo-700">
                    {transitType === 'AIRPORT_EXPRESS' ? '$24.50' : '$3.25'}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black text-sm transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2"
                >
                  <QrCode className="w-4 h-4" /> Issue Gate Pass & NFC Ticket
                </button>
              </form>
            </div>

            {/* Issued Passes */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900">Active Digital Boarding Passes</h3>
                <span className="text-xs font-bold text-slate-500">Live Turnstile Sync Active</span>
              </div>

              <div className="space-y-4">
                {transitList.map((t) => (
                  <div key={t.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm relative overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-black rounded-full uppercase">
                            {t.tripType.replace(/_/g, ' ')}
                          </span>
                          <span className="text-xs font-bold text-slate-400">ID: {t.id}</span>
                        </div>
                        <h4 className="text-base font-black text-slate-900">{t.carrierName}</h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-black rounded-lg">
                          {t.status}
                        </span>
                        <div className="text-right">
                          <div className="text-sm font-black text-slate-900">${t.price.toFixed(2)}</div>
                          <div className="text-[10px] text-slate-400 font-bold">{t.ticketClass}</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 text-xs">
                      <div>
                        <span className="text-slate-400 font-medium block">From</span>
                        <span className="font-bold text-slate-800">{t.origin}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">To</span>
                        <span className="font-bold text-slate-800">{t.destination}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Departure</span>
                        <span className="font-bold text-indigo-600">{t.departureTime}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Assigned Spot</span>
                        <span className="font-bold text-slate-800">{t.seatAllocation}</span>
                      </div>
                    </div>

                    {t.flightTrackingSync && (
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 flex items-center justify-between text-xs font-bold text-amber-900 mb-4">
                        <div className="flex items-center gap-2">
                          <Plane className="w-4 h-4 text-amber-600" />
                          <span>Flight Sync: {t.flightTrackingSync.flightNumber}</span>
                        </div>
                        <span className="text-amber-700 text-[11px] font-black">{t.flightTrackingSync.luggageCarousel}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                        <QrCode className="w-4 h-4 text-slate-400" />
                        <span>Pass Code: {t.qrGatePass}</span>
                      </div>
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                        {t.platformOrTerminal}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* AGRI-COMMERCE & FARM-TO-FORK AUCTIONS */}
      {/* ========================================================================= */}
      {activeTab === 'agri' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bid Form */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Direct Grower Sourcing</h3>
                  <p className="text-xs font-semibold text-slate-500">Reverse Wholesale Farm Auctions</p>
                </div>
              </div>

              <form onSubmit={handlePlaceAgriBid} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Select Active Lot</label>
                  <select
                    value={selectedLotId}
                    onChange={(e) => setSelectedLotId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    {agriLots.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.cropName} ({l.growerName}) - High: ${l.currentHighestBidPerKg}/kg
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Bid Price ($/Kg)</label>
                    <input
                      type="number"
                      step="0.05"
                      value={bidPrice}
                      onChange={(e) => setBidPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Quantity (Kg)</label>
                    <input
                      type="number"
                      value={bidQuantityKg}
                      onChange={(e) => setBidQuantityKg(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex items-center justify-between">
                  <div className="text-xs font-bold text-emerald-900">
                    <div>Total Escrow Commitment</div>
                    <span className="text-[10px] text-emerald-600 font-semibold">100% Fair-Trade Protected</span>
                  </div>
                  <div className="text-lg font-black text-emerald-700">
                    ${(bidPrice * bidQuantityKg).toFixed(2)}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-sm transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  <DollarSign className="w-4 h-4" /> Place Binding Produce Bid
                </button>
              </form>
            </div>

            {/* Live Lots List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900">Live Fresh Produce Auction Lots</h3>
                <span className="text-xs font-bold text-slate-500">Zero Middleman Markups</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {agriLots.map((lot) => (
                  <div key={lot.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-full uppercase">
                          {lot.gradeQuality.replace(/_/g, ' ')}
                        </span>
                        <h4 className="text-base font-black text-slate-900 mt-1">{lot.cropName}</h4>
                        <p className="text-xs font-semibold text-slate-500">{lot.growerName}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-black text-emerald-600">${lot.currentHighestBidPerKg.toFixed(2)}/kg</div>
                        <div className="text-[10px] text-slate-400 font-bold">{lot.bidCount} bids placed</div>
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-3 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Harvest Time:</span>
                        <span className="font-bold text-slate-800">{lot.harvestDate}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Available Volume:</span>
                        <span className="font-bold text-slate-800">{lot.availableKg} kg / {lot.totalQuantityKg} kg</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Auction Closes:</span>
                        <span className="font-bold text-amber-600">{lot.auctionEndsAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                      <span className="flex items-center gap-1 text-slate-500 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> {lot.farmLocation}
                      </span>
                      <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        Cold-Chain Synced
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* AUTONOMOUS ROBO-TAXI & eVTOL MOBILITY */}
      {/* ========================================================================= */}
      {activeTab === 'robotaxi' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Dispatch Form */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Request Autonomous Vehicle</h3>
                  <p className="text-xs font-semibold text-slate-500">L4 Waymo-Spec & Joby eVTOL Air Shuttles</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Pickup Vertiport / Curbside</label>
                  <input
                    type="text"
                    value={passengerPickup}
                    onChange={(e) => setPassengerPickup(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Dropoff Destination</label>
                  <input
                    type="text"
                    value={passengerDropoff}
                    onChange={(e) => setPassengerDropoff(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-2">
                  <div className="flex justify-between text-xs font-bold text-blue-900">
                    <span>Teleoperation Enclave</span>
                    <span className="text-emerald-600">Active 24/7 Monitor</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-blue-900">
                    <span>Standard Flat Fare</span>
                    <span className="text-blue-700 font-black text-sm">$22.00</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-slate-700 block">Select Fleet Unit to Hail:</span>
                  {mobilityFleet.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => handleDispatchRoboTaxi(v.id)}
                      className="w-full p-3 rounded-2xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition-all flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-black text-slate-900">{v.modelName}</div>
                        <div className="text-[10px] text-slate-500 font-semibold">{v.fleetCode} • Battery: {v.batterySocPct}%</div>
                      </div>
                      <span className="px-2.5 py-1 bg-blue-600 text-white rounded-lg text-xs font-black">
                        Hail Unit
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Active Fleet Telemetry */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900">Autonomous Fleet Live Telemetry</h3>
                <span className="text-xs font-bold text-slate-500">LiDAR & AI Safety Enclave Verified</span>
              </div>

              <div className="space-y-4">
                {mobilityFleet.map((vehicle) => (
                  <div key={vehicle.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm relative">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-black rounded-full uppercase">
                            {vehicle.vehicleType.replace(/_/g, ' ')}
                          </span>
                          <span className="text-xs font-bold text-slate-400">Code: {vehicle.fleetCode}</span>
                        </div>
                        <h4 className="text-base font-black text-slate-900">{vehicle.modelName}</h4>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-black rounded-lg">
                          {vehicle.status}
                        </span>
                        <div className="text-right">
                          <div className="text-sm font-black text-slate-900">{vehicle.batterySocPct}% SOC</div>
                          <div className="text-[10px] text-slate-400 font-bold">Safety: {vehicle.safetyRating}%</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 text-xs">
                      <div>
                        <span className="text-slate-400 font-medium block">Teleop Supervisor</span>
                        <span className="font-bold text-slate-800">{vehicle.teleopSupervisorName}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Sensor Health</span>
                        <span className="font-bold text-emerald-600">{vehicle.sensorHealth}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Speed / Cruise</span>
                        <span className="font-bold text-slate-800">{vehicle.currentSpeedKmh} km/h</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-medium block">Trips Completed</span>
                        <span className="font-bold text-slate-800">{vehicle.totalTripsCompleted}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* NEIGHBORHOOD CIRCULAR SHARING & TOOL VAULTS */}
      {/* ========================================================================= */}
      {activeTab === 'lending' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900">Neighborhood Tool Lending & Gear Vaults</h3>
              <p className="text-xs font-semibold text-slate-500">Zero-waste circular economy with automated smart lockers</p>
            </div>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
              Community Escrow Protected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {lendingItems.map((item) => (
              <div key={item.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-black rounded-full uppercase">
                      {item.category.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-black text-slate-700">★ {item.communityRating}</span>
                  </div>
                  <h4 className="text-base font-black text-slate-900">{item.title}</h4>
                  <p className="text-xs font-medium text-slate-500 mt-1">Owner: {item.ownerName} • {item.neighborhoodZone}</p>

                  <div className="mt-4 p-3 bg-slate-50 rounded-2xl space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Daily Fee:</span>
                      <span className="font-black text-slate-900">${item.dailyFee.toFixed(2)}/day</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Security Deposit:</span>
                      <span className="font-bold text-slate-700">${item.securityDeposit.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Smart Locker:</span>
                      <span className="font-bold text-indigo-600">{item.lendingLockerSlot}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  {item.availableNow ? (
                    <button
                      onClick={() => handleBorrowItem(item.id)}
                      className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black transition-all shadow-md shadow-amber-600/20"
                    >
                      Unlock & Borrow (2 Days)
                    </button>
                  ) : (
                    <span className="w-full py-2.5 bg-slate-100 text-slate-400 rounded-xl text-xs font-bold block text-center">
                      Currently Checked Out
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Active Reservations */}
          {reservations.length > 0 && (
            <div className="mt-8 bg-slate-50 rounded-3xl p-6 border border-slate-200">
              <h4 className="text-sm font-black text-slate-900 mb-4">Your Active Tool Checkouts & Vault Passes</h4>
              <div className="space-y-3">
                {reservations.map((res) => (
                  <div key={res.id} className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-black text-slate-900">{res.itemTitle}</div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        Borrower: {res.borrowerName} • Code: <span className="font-mono text-indigo-600 font-bold">{res.pickupCode}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        {res.status}
                      </span>
                      {res.status === 'PICKED_UP' && (
                        <button
                          onClick={() => handleReturnItem(res.id)}
                          className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
                        >
                          Return to Locker
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ENTERPRISE COMMISSARY KITCHENS & CLOUD FOOD HALLS */}
      {/* ========================================================================= */}
      {activeTab === 'commissary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Commissary Hubs */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Shared Commissary Facilities</h3>
                  <p className="text-xs font-semibold text-slate-500">Centralized Cloud Kitchens & Cold Storage</p>
                </div>
              </div>

              <div className="space-y-4">
                {commissaries.map((hub) => (
                  <div key={hub.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-black text-slate-900">{hub.hubName}</h4>
                        <span className="text-xs font-semibold text-slate-500">{hub.metroArea}</span>
                      </div>
                      <span className="text-xs font-black text-purple-600 bg-purple-50 px-2.5 py-1 rounded-lg">
                        {hub.totalBays} Kitchen Bays
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="text-slate-600">
                        Freezer Temp: <span className="font-bold text-slate-800">{hub.sharedWalkInFreezerTempC}°C</span>
                      </div>
                      <div className="text-slate-600">
                        Power Source: <span className="font-bold text-emerald-600">{hub.energyGridSource}</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Operating Virtual Brands:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {hub.activeBrandsOperating.map((brand, i) => (
                          <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[11px] font-semibold text-slate-700">
                            {brand}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Virtual Brands Queue */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">Virtual Food Hall Operations</h3>
                  <p className="text-xs font-semibold text-slate-500">Shared Ticket Dispatch & Ghost Kitchen Prep</p>
                </div>
              </div>

              <div className="space-y-4">
                {virtualBrands.map((brand) => (
                  <div key={brand.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-[10px] font-black rounded-full uppercase">
                        {brand.cuisine}
                      </span>
                      <h4 className="text-sm font-black text-slate-900 mt-1">{brand.brandName}</h4>
                      <p className="text-xs font-semibold text-slate-500">{brand.bayNumber} • Avg Prep: {brand.avgPreparationTimeMins} mins</p>
                    </div>

                    <div className="text-right">
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs font-black rounded-lg">
                        {brand.activeStatus}
                      </span>
                      <div className="text-xs font-bold text-slate-600 mt-1">{brand.dailyOrdersAvg} orders/day</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
