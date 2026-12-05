import React, { useState } from 'react';
import { Truck, MapPin, CheckCircle, Package, Settings, LogOut, TrendingUp, Navigation, AlertTriangle, LifeBuoy } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { OrderStatus, PackageStatus } from '../../types';
import { BusinessSupportHub } from '../../components/support/BusinessSupportHub';

export const RiderDashboard: React.FC = () => {
  const { user, setActiveTab, orders, packages, updateOrderStatus, updatePackageStatus } = useAppStore();
  const [isOnline, setIsOnline] = useState(true);
  const [activeOrderTab, setActiveOrderTab] = useState<'AVAILABLE' | 'ACTIVE' | 'HISTORY' | 'SUPPORT'>('AVAILABLE');

  const handleLogout = () => {
    signOut(auth);
    setActiveTab('home');
  };

  // Get unassigned jobs (for demo, any order ready for pickup or package created)
  const safeOrders = orders || [];
  const safePackages = packages || [];

  const availableOrders = safeOrders.filter(o => o.status === 'READY_FOR_PICKUP');
  const availablePackages = safePackages.filter(p => p.status === 'CREATED' || p.status === 'PICKUP_SCHEDULED');

  // Get active jobs
  const activeOrders = safeOrders.filter(o => o.status === 'RIDER_ASSIGNED' || o.status === 'PICKED_UP' || o.status === 'ON_THE_WAY');
  const activePackages = safePackages.filter(p => p.status === 'RIDER_ASSIGNED' || p.status === 'PICKED_UP' || p.status === 'IN_TRANSIT' || p.status === 'OUT_FOR_DELIVERY');

  // Get history
  const historyOrders = safeOrders.filter(o => o.status === 'DELIVERED');
  const historyPackages = safePackages.filter(p => p.status === 'DELIVERED');

  const acceptOrder = (id: string) => updateOrderStatus(id, 'RIDER_ASSIGNED');
  const acceptPackage = (id: string) => updatePackageStatus(id, 'RIDER_ASSIGNED');

  return (
    <div className="min-h-screen bg-slate-50 pb-20 lg:pb-0">
      <div className="bg-[#0F172A] pt-12 pb-24 px-6 text-white relative">
         <div className="max-w-5xl mx-auto flex items-center justify-between relative z-10">
           <div>
             <h1 className="text-2xl font-black font-display mb-1">{user?.displayName || 'Courier'} (Rider)</h1>
             <p className={`font-bold text-sm flex items-center gap-2 ${isOnline ? 'text-emerald-400' : 'text-slate-400'}`}>
               <span className={`w-2 h-2 rounded-full animate-pulse ${isOnline ? 'bg-emerald-400' : 'bg-slate-400'}`}></span>
               {isOnline ? 'Online and accepting deliveries' : 'Offline'}
             </p>
           </div>
           
           <div className="flex items-center gap-4">
             <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input type="checkbox" className="sr-only" checked={isOnline} onChange={() => setIsOnline(!isOnline)} />
                  <div className={`block w-14 h-8 rounded-full transition-colors ${isOnline ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
                  <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${isOnline ? 'transform translate-x-6' : ''}`}></div>
                </div>
             </label>
             <button onClick={handleLogout} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
               <LogOut className="w-5 h-5" />
             </button>
           </div>
         </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-16 relative z-20">
        
        {/* Warning about demo tracking */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex gap-3 shadow-sm items-start">
          <AlertTriangle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-blue-900 text-sm">DEMO TRACKING ENABLED</h3>
            <p className="text-blue-700 text-xs font-medium mt-1">
              Live GPS navigation requires a connected map provider. Currently running in demo mode.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Package className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-500 mb-1">Today's Deliveries</p>
            <h3 className="text-2xl font-black text-slate-900">{historyOrders.length + historyPackages.length}</h3>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-500 mb-1">Earnings</p>
            <h3 className="text-2xl font-black text-slate-900">
              ${(historyOrders.reduce((acc, curr) => acc + curr.deliveryFee, 0) + historyPackages.reduce((acc, curr) => acc + curr.price, 0)).toFixed(2)}
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          
          <div className="flex border-b border-slate-100">
            {[
              { id: 'AVAILABLE', label: `Available (${availableOrders.length + availablePackages.length})` },
              { id: 'ACTIVE', label: `Active (${activeOrders.length + activePackages.length})` },
              { id: 'HISTORY', label: `History (${historyOrders.length + historyPackages.length})` },
              { id: 'SUPPORT', label: 'Support & Help' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveOrderTab(tab.id as any)}
                className={`flex-1 py-4 font-black text-sm transition-colors ${activeOrderTab === tab.id ? 'bg-[#0F172A] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 bg-slate-50">
            {activeOrderTab === 'AVAILABLE' && (
              <div className="space-y-4">
                {availableOrders.length === 0 && availablePackages.length === 0 && (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">No available jobs.</p>
                  </div>
                )}
                {availableOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Food Delivery</span>
                      <h4 className="font-bold text-slate-900">{order.restaurantName}</h4>
                      <p className="text-xs text-slate-500">{order.deliveryAddress?.address || order.deliveryAddress?.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600 mb-2">{order.currency}{order.deliveryFee.toFixed(2)}</p>
                      <button onClick={() => acceptOrder(order.id)} className="px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-colors">Accept</button>
                    </div>
                  </div>
                ))}
                {availablePackages.map(pkg => (
                  <div key={pkg.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-black bg-purple-100 text-purple-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Package • {pkg.packageType}</span>
                      <h4 className="font-bold text-slate-900">Pickup: {pkg.pickupAddress.city}</h4>
                      <p className="text-xs text-slate-500">Dropoff: {pkg.destinationAddress.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600 mb-2">{pkg.currency}{pkg.price.toFixed(2)}</p>
                      <button onClick={() => acceptPackage(pkg.id)} className="px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-colors">Accept</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeOrderTab === 'ACTIVE' && (
              <div className="space-y-4">
                {activeOrders.length === 0 && activePackages.length === 0 && (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">No active deliveries.</p>
                  </div>
                )}
                {/* Active Orders List */}
                {activeOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Food Delivery • {order.status}</span>
                        <h4 className="font-bold text-slate-900">{order.restaurantName}</h4>
                      </div>
                      <span className="font-black text-emerald-600">{order.currency}{order.deliveryFee.toFixed(2)}</span>
                    </div>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex gap-3 items-start mb-4">
                        <MapPin className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase">Pickup</p>
                          <p className="font-medium text-slate-700">{order.restaurantName}</p>
                        </div>
                      </div>
                      <div className="flex gap-3 items-start">
                        <Navigation className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase">Dropoff</p>
                          <p className="font-medium text-slate-700">{order.customerName}</p>
                          <p className="text-sm text-slate-500">{order.deliveryAddress?.address || order.deliveryAddress?.city}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      {order.status === 'RIDER_ASSIGNED' && <button onClick={() => updateOrderStatus(order.id, 'ON_THE_WAY')} className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-bold">Picked Up</button>}
                      {order.status === 'ON_THE_WAY' && <button onClick={() => updateOrderStatus(order.id, 'DELIVERED')} className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold">Mark Delivered (Proof)</button>}
                    </div>
                  </div>
                ))}

                {/* Active Packages List */}
                {activePackages.map(pkg => (
                  <div key={pkg.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black bg-purple-100 text-purple-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Package • {pkg.status}</span>
                        <h4 className="font-bold text-slate-900">Tracking: {pkg.trackingNumber}</h4>
                      </div>
                      <span className="font-black text-emerald-600">{pkg.currency}{pkg.price.toFixed(2)}</span>
                    </div>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <div className="flex gap-3 items-start mb-4">
                        <MapPin className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase">Pickup: {pkg.senderName}</p>
                          <p className="font-medium text-slate-700">{pkg.pickupAddress.city}</p>
                        </div>
                      </div>
                      <div className="flex gap-3 items-start">
                        <Navigation className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-slate-400 uppercase">Dropoff: {pkg.recipientName}</p>
                          <p className="font-medium text-slate-700">{pkg.destinationAddress.city}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      {pkg.status === 'RIDER_ASSIGNED' && <button onClick={() => updatePackageStatus(pkg.id, 'IN_TRANSIT')} className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-bold">Picked Up</button>}
                      {pkg.status === 'IN_TRANSIT' && <button onClick={() => updatePackageStatus(pkg.id, 'OUT_FOR_DELIVERY')} className="flex-1 py-3 bg-amber-500 text-white rounded-xl font-bold">Out For Delivery</button>}
                      {pkg.status === 'OUT_FOR_DELIVERY' && <button onClick={() => updatePackageStatus(pkg.id, 'DELIVERED')} className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold">Mark Delivered (Proof)</button>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeOrderTab === 'HISTORY' && (
              <div className="space-y-4">
                {historyOrders.length === 0 && historyPackages.length === 0 && (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">No delivery history.</p>
                  </div>
                )}
                {/* Completed rendering... */}
                {historyOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center opacity-70">
                    <div>
                      <h4 className="font-bold text-slate-900">{order.restaurantName}</h4>
                      <p className="text-xs text-emerald-600 font-bold mt-1">Delivered</p>
                    </div>
                    <p className="font-black text-slate-900">{order.currency}{order.deliveryFee.toFixed(2)}</p>
                  </div>
                ))}
                {historyPackages.map(pkg => (
                  <div key={pkg.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center opacity-70">
                    <div>
                      <h4 className="font-bold text-slate-900">Package ({pkg.trackingNumber})</h4>
                      <p className="text-xs text-emerald-600 font-bold mt-1">Delivered</p>
                    </div>
                    <p className="font-black text-slate-900">{pkg.currency}{pkg.price.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}

            {activeOrderTab === 'SUPPORT' && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <BusinessSupportHub
                  businessType="RIDER"
                  businessName={user?.displayName || 'Courier Partner'}
                />
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
};
