import React, { useState, useEffect } from 'react';
import { 
  Users, Share2, Plus, Check, Clock, ShieldCheck, MapPin, 
  Bike, Truck, Radio, Zap, AlertCircle, Copy, ArrowRight,
  DollarSign, CheckCircle2, Lock, Unlock, ShoppingBag
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { groupOrderService } from '../lib/groupOrder/groupOrderService';
import { fleetService } from '../lib/fleet/fleetService';
import { GroupOrderSession, FleetCourierProfile } from '../types';

export const GroupOrderView: React.FC = () => {
  const { activeTab, setActiveTab, currentLocation, user } = useAppStore();
  const [activeTabMode, setActiveTabMode] = useState<'group_order' | 'fleet_radar'>(() => 
    activeTab === 'fleet' ? 'fleet_radar' : 'group_order'
  );

  useEffect(() => {
    if (activeTab === 'fleet') {
      setActiveTabMode('fleet_radar');
    } else if (activeTab === 'group_order') {
      setActiveTabMode('group_order');
    }
  }, [activeTab]);
  
  // P31 Group Order State
  const [session, setSession] = useState<GroupOrderSession>(() => groupOrderService.getSession());
  const [newMemberName, setNewMemberName] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [addItemMemberId, setAddItemMemberId] = useState<string | null>(null);
  const [customItemName, setCustomItemName] = useState('');
  const [customItemPrice, setCustomItemPrice] = useState('');
  
  // P32 Fleet Radar State
  const [couriers, setCouriers] = useState<FleetCourierProfile[]>(() => fleetService.getCouriers());
  const zones = fleetService.getZones();
  const [selectedCourier, setSelectedCourier] = useState<FleetCourierProfile | null>(couriers[0] || null);

  const totalOrderValue = session.members.reduce((sum, m) => sum + m.shareAmount, 0);
  const allPaid = session.members.every(m => m.hasPaid);

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(`https://eabay.com/group/${session.shareCode}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    groupOrderService.addMember(newMemberName.trim());
    setSession(groupOrderService.getSession());
    setNewMemberName('');
  };

  const handleAddItem = (memberId: string) => {
    const price = parseFloat(customItemPrice);
    if (!customItemName.trim() || isNaN(price) || price <= 0) return;
    groupOrderService.addItemToMember(memberId, {
      name: customItemName.trim(),
      price,
      quantity: 1
    });
    setSession(groupOrderService.getSession());
    setCustomItemName('');
    setCustomItemPrice('');
    setAddItemMemberId(null);
  };

  const handleToggleLock = () => {
    const updated = groupOrderService.toggleLockSession();
    setSession(updated);
  };

  const handlePlaceGroupOrder = () => {
    const updated = groupOrderService.lockAndPlaceOrder();
    setSession(updated);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-[#0F172A] text-white pt-8 pb-12 px-4 shadow-lg border-b border-slate-800">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-emerald-400 font-black text-xs uppercase tracking-wider">
                  Group Ordering
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs font-bold">Collaborative Logistics Engine</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
                Group Orders & Fleet Radar
              </h1>
            </div>

            {/* Navigation Mode Switch */}
            <div className="flex bg-slate-800/80 p-1.5 rounded-2xl border border-slate-700/80 self-start sm:self-center">
              <button
                onClick={() => setActiveTabMode('group_order')}
                className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                  activeTabMode === 'group_order' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" /> Group Cart & Bill Split
              </button>
              <button
                onClick={() => setActiveTabMode('fleet_radar')}
                className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all ${
                  activeTabMode === 'fleet_radar' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Radio className="w-4 h-4" /> Dispatch Radar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-6">
        
        {/* ==================================================== */}
        {/* TAB 1: GROUP ORDERS & SPLIT BILLING */}
        {/* ==================================================== */}
        {activeTabMode === 'group_order' && (
          <div className="space-y-6">
            
            {/* Session Info Bar */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                  <img src={session.restaurantLogo} alt="" className="w-full h-full object-cover" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900">{session.restaurantName}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      session.status === 'OPEN' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {session.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Delivery to: <span className="font-semibold text-slate-700">{session.deliveryAddress}</span>
                  </p>
                </div>
              </div>

              {/* Share & Code Controls */}
              <div className="flex items-center gap-2.5 w-full md:w-auto">
                <button
                  onClick={handleCopyLink}
                  className="flex-1 md:flex-initial px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-colors border border-slate-200"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  {copiedLink ? 'Link Copied!' : session.shareCode}
                </button>
                <button
                  onClick={handleToggleLock}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-colors"
                >
                  {session.status === 'OPEN' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  {session.status === 'OPEN' ? 'Lock Cart' : 'Unlock Cart'}
                </button>
              </div>
            </div>

            {/* Members & Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Member Columns */}
              <div className="md:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-600" />
                    Contributors ({session.members.length})
                  </h3>
                  <span className="text-xs font-bold text-slate-500">
                    Split Mode: <strong className="text-slate-800">{session.splitType}</strong>
                  </span>
                </div>

                {/* Member Cards */}
                {session.members.map((member) => (
                  <div key={member.id} className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-black">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-sm font-black text-slate-900">{member.name}</h4>
                            {member.isHost && (
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                Host
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {member.items.length} items added
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900">
                          ${member.shareAmount.toFixed(2)}
                        </span>
                        {member.hasPaid ? (
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              groupOrderService.markMemberPaid(member.id);
                              setSession(groupOrderService.getSession());
                            }}
                            className="px-2 py-0.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-bold transition-colors"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Member Item List */}
                    <div className="space-y-1.5">
                      {member.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-xs text-slate-700 py-1">
                          <span className="font-medium">
                            {item.quantity}x {item.name}
                            {item.options && <span className="text-slate-400 block text-[10px]">{item.options.join(', ')}</span>}
                          </span>
                          <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Add Item to Member form */}
                    {addItemMemberId === member.id ? (
                      <div className="pt-2 border-t border-slate-50 flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Dish or item name"
                          value={customItemName}
                          onChange={(e) => setCustomItemName(e.target.value)}
                          className="flex-1 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                        <input
                          type="number"
                          placeholder="$ Price"
                          value={customItemPrice}
                          onChange={(e) => setCustomItemPrice(e.target.value)}
                          className="w-20 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                        <button
                          onClick={() => handleAddItem(member.id)}
                          className="px-3 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => setAddItemMemberId(null)}
                          className="px-2 py-2 text-slate-400 text-xs hover:text-slate-600"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      session.status === 'OPEN' && (
                        <button
                          onClick={() => setAddItemMemberId(member.id)}
                          className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 pt-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add item for {member.name.split(' ')[0]}
                        </button>
                      )
                    )}
                  </div>
                ))}

                {/* Add New Contributor */}
                {session.status === 'OPEN' && (
                  <form onSubmit={handleAddMember} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add co-worker or friend's name..."
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      className="flex-1 p-3 bg-white rounded-2xl border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
                    />
                    <button
                      type="submit"
                      className="px-5 py-3 bg-[#0F172A] hover:bg-slate-800 text-white rounded-2xl text-xs font-black transition-colors"
                    >
                      Invite
                    </button>
                  </form>
                )}
              </div>

              {/* Order Summary & Checkout Sidebar */}
              <div className="space-y-4">
                <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4 sticky top-6">
                  <h4 className="font-black text-slate-900 text-base">Group Checkout Summary</h4>
                  
                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span>Total Dishes & Items</span>
                      <span className="font-bold text-slate-900">
                        {session.members.reduce((sum, m) => sum + m.items.length, 0)} items
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-bold text-slate-900">${totalOrderValue.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Group Delivery Fee</span>
                      <span className="font-bold text-emerald-600">FREE (Group Promo)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Platform Service</span>
                      <span className="font-bold text-slate-900">$2.00</span>
                    </div>
                    <div className="border-t border-slate-100 pt-2 flex justify-between text-sm font-black text-slate-900">
                      <span>Grand Total</span>
                      <span>${(totalOrderValue + 2.00).toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      Session Closes In
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Contributors can add dishes until the host locks cart.
                    </p>
                  </div>

                  <button
                    onClick={handlePlaceGroupOrder}
                    disabled={session.status === 'PLACED'}
                    className={`w-full py-3.5 rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all ${
                      session.status === 'PLACED' 
                        ? 'bg-emerald-600 text-white cursor-default'
                        : 'bg-emerald-500 hover:bg-emerald-600 text-white active:scale-98 shadow-emerald-500/20'
                    }`}
                  >
                    {session.status === 'PLACED' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Group Order Dispatched!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" /> Submit Group Order
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 2: FLEET MANAGEMENT & DISPATCH RADAR */}
        {/* ==================================================== */}
        {activeTabMode === 'fleet_radar' && (
          <div className="space-y-6">
            
            {/* Zones Summary Ribbon */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {zones.map((zone) => (
                <div key={zone.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-black uppercase text-slate-400">{zone.name}</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {zone.surgeMultiplier}x Surge
                    </span>
                  </div>
                  <div className="text-xl font-black text-slate-900">
                    {zone.activeOrdersCount} Active Deliveries
                  </div>
                  <div className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-1">
                    <Bike className="w-3.5 h-3.5 text-slate-400" />
                    {zone.activeCouriersCount} Couriers • ~{zone.avgWaitTimeMinutes}m ETA
                  </div>
                </div>
              ))}
            </div>

            {/* Courier Dispatch Radar Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Couriers List */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Bike className="w-5 h-5 text-emerald-600" />
                  Active Couriers ({couriers.length})
                </h3>

                <div className="space-y-2.5">
                  {couriers.map((courier) => {
                    const isSelected = selectedCourier?.id === courier.id;
                    return (
                      <div
                        key={courier.id}
                        onClick={() => setSelectedCourier(courier)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'border-emerald-500 bg-emerald-50/40 shadow-xs' 
                            : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-900 overflow-hidden shrink-0 border border-slate-200">
                              <img src={courier.avatar} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <h4 className="text-xs font-black text-slate-900">{courier.name}</h4>
                                <span className="text-[10px] font-bold text-amber-500">★ {courier.rating}</span>
                              </div>
                              <span className="text-[11px] text-slate-500 font-medium">
                                {courier.vehicleType} • {courier.vehiclePlate}
                              </span>
                            </div>
                          </div>

                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            courier.status === 'AVAILABLE' 
                              ? 'bg-emerald-100 text-emerald-800'
                              : courier.status === 'ON_DELIVERY'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}>
                            {courier.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Telemetry Detail Card */}
              {selectedCourier && (
                <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-slate-900 overflow-hidden border border-slate-200">
                        <img src={selectedCourier.avatar} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-black text-slate-900">{selectedCourier.name}</h3>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                            Verified Driver
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">
                          Zone: <strong className="text-slate-800">{selectedCourier.zone}</strong> • {selectedCourier.phone}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 font-black uppercase block">Daily Earnings</span>
                      <span className="text-lg font-black text-emerald-600">${selectedCourier.earningsToday.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Telemetry Metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Battery / Fuel</span>
                      <span className="text-base font-black text-slate-900">{selectedCourier.batteryLevel}%</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Today's Trips</span>
                      <span className="text-base font-black text-slate-900">{selectedCourier.completedDeliveriesToday} Completed</span>
                    </div>
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Current Order</span>
                      <span className="text-xs font-black text-blue-600 truncate block">
                        {selectedCourier.activeOrderNumber || 'Idle • Standing By'}
                      </span>
                    </div>
                  </div>

                  {/* Radar Simulation Display */}
                  <div className="h-56 bg-slate-900 rounded-2xl relative overflow-hidden flex items-center justify-center border border-slate-800">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>
                    <div className="w-36 h-36 rounded-full border border-emerald-500/30 animate-ping absolute"></div>
                    <div className="w-24 h-24 rounded-full border border-emerald-500/50 absolute"></div>
                    <div className="z-10 text-center space-y-1">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/50">
                        <Bike className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-black text-white block">
                        Lat: {selectedCourier.currentCoordinates.lat.toFixed(4)}, Lng: {selectedCourier.currentCoordinates.lng.toFixed(4)}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">
                        Real-Time Satellite GPS Lock
                      </span>
                    </div>
                  </div>

                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
