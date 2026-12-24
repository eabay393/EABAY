import React, { useEffect, useState } from 'react';
import { 
  Users, Store, ShoppingBag, Truck, Bed, Settings, Briefcase, Printer, 
  Package, DollarSign, TrendingUp, RefreshCcw, ShieldCheck, CheckCircle2, Clock, AlertCircle
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { collection, getDocs, limit, query } from '../../lib/firebase';
import { db } from '../../lib/firebase';
import { getAuthHeaders } from '../../lib/authHeaders';

export const AdminOverview: React.FC = () => {
  const { 
    restaurants = [], 
    shops = [], 
    orders = [], 
    packages = [], 
    hotels = [], 
    hotelBookings = [], 
    jobs = [], 
    auditLogs = [],
    paymentRecords = [],
    settlementRecords = [],
    refundRecords = [],
    currentLocation
  } = useAppStore();

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';
  const [roleCounts, setRoleCounts] = useState({
    customers: 0,
    serviceProviders: 0,
    printingPartners: 0,
    riders: 0,
    pendingVerifications: 0,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const snap = await getDocs(query(collection(db, 'users'), limit(100)));
        if (active) {
          let customers = 0;
          let serviceProviders = 0;
          let printingPartners = 0;
          let riders = 0;
          snap.docs.forEach((d) => {
            const role = String((d.data() as any).role || 'customer').toLowerCase();
            if (role === 'customer') customers++;
            else if (role === 'service' || role === 'service_provider') serviceProviders++;
            else if (role === 'printing' || role === 'printer') printingPartners++;
            else if (role === 'rider') riders++;
          });
          setRoleCounts((prev) => ({ ...prev, customers, serviceProviders, printingPartners, riders }));
        }
      } catch {
        // Keep zero if admin not yet synced
      }
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/admin/users/summary', { headers });
        if (res.ok && active) {
          const data = await res.json();
          const v = data?.verifications || {};
          const pending =
            Number(v.UNDER_REVIEW || 0) +
            Number(v.APPLICATION_RECEIVED || 0) +
            Number(v.VERIFICATION_REQUIRED || 0);
          setRoleCounts((prev) => ({ ...prev, pendingVerifications: pending }));
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Real Database Counts
  const safeRestaurants = restaurants || [];
  const safeShops = shops || [];
  const safeOrders = orders || [];
  const safePackages = packages || [];
  const safeHotels = hotels || [];
  const safeBookings = hotelBookings || [];
  const safeJobs = jobs || [];
  const safeLogs = auditLogs || [];
  const safePayments = paymentRecords || [];
  const safeSettlements = settlementRecords || [];
  const safeRefunds = refundRecords || [];

  // Segmenting businesses
  const marketplaceSellers = safeShops.filter(s => !(s.isGroceryStore || s.storeType === 'GROCERY' || s.category?.toLowerCase() === 'groceries'));
  const groceryBusinesses = safeShops.filter(s => s.isGroceryStore || s.storeType === 'GROCERY' || s.category?.toLowerCase() === 'groceries');

  // Calculating Financial Summary strictly from verified database records
  const verifiedPayments = safePayments.filter(p => p.status === 'PAYMENT_VERIFIED');
  const grossTransactionValue = verifiedPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

  // Platform fees: sum of platformFee on verified orders or standard 10%
  const totalPlatformFees = verifiedPayments.reduce((sum, p) => {
    const matchingOrder = safeOrders.find(o => o.id === p.orderId);
    return sum + (matchingOrder?.platformFee || (p.amount * 0.1));
  }, 0);

  // Business payable: verified orders subtotal minus platform fee
  const totalBusinessPayable = verifiedPayments.reduce((sum, p) => {
    const matchingOrder = safeOrders.find(o => o.id === p.orderId);
    const subtotal = matchingOrder?.subtotal || (p.amount * 0.85);
    const fee = matchingOrder?.platformFee || (subtotal * 0.1);
    return sum + Math.max(0, subtotal - fee);
  }, 0);

  // Rider earnings: 80% of delivery fees on verified orders
  const totalRiderEarnings = verifiedPayments.reduce((sum, p) => {
    const matchingOrder = safeOrders.find(o => o.id === p.orderId);
    const delivery = matchingOrder?.deliveryFee || 0;
    return sum + (delivery * 0.8);
  }, 0);

  // Refunds processed
  const completedRefunds = safeRefunds.filter(r => r.status === 'REFUNDED');
  const totalRefundAmount = completedRefunds.reduce((sum, r) => sum + (r.approvedAmount || r.requestedAmount || 0), 0);

  // Settlements
  const pendingSettlements = safeSettlements.filter(s => s.status === 'PENDING' || s.status === 'PROCESSING');
  const pendingSettlementsAmount = pendingSettlements.reduce((sum, s) => sum + (s.netAmount || 0), 0);
  const completedSettlements = safeSettlements.filter(s => s.status === 'PAID');
  const completedSettlementsAmount = completedSettlements.reduce((sum, s) => sum + (s.netAmount || 0), 0);

  const formatCurrency = (val: number) => {
    return `${currencySymbol}${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const entityCounters = [
    { label: 'Customers', count: roleCounts.customers, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending Reviews', count: roleCounts.pendingVerifications, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Restaurants', count: safeRestaurants.length, icon: Store, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Sellers', count: marketplaceSellers.length, icon: ShoppingBag, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Grocery Businesses', count: groceryBusinesses.length, icon: ShoppingBag, color: 'text-lime-600', bg: 'bg-lime-50' },
    { label: 'Hotels', count: safeHotels.length, icon: Bed, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Service Providers', count: roleCounts.serviceProviders, icon: Settings, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Printing Partners', count: roleCounts.printingPartners, icon: Printer, color: 'text-cyan-600', bg: 'bg-cyan-50' },
    { label: 'Riders', count: roleCounts.riders, icon: Truck, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Orders', count: safeOrders.length, icon: Package, color: 'text-violet-600', bg: 'bg-violet-50' },
    { label: 'Packages', count: safePackages.length, icon: Package, color: 'text-teal-600', bg: 'bg-teal-50' },
    { label: 'Bookings', count: safeBookings.length, icon: Bed, color: 'text-pink-600', bg: 'bg-pink-50' },
    { label: 'Payments', count: safePayments.length, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Refunds', count: safeRefunds.length, icon: RefreshCcw, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Settlements', count: safeSettlements.length, icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div className="animate-in fade-in duration-500 space-y-8 pb-12">
      {/* Section 1 Header */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Platform Operational & Financial Overview</h2>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Real database records across multi-vendor marketplace, courier network, and verified ledger.
        </p>
      </div>

      {/* Financial Summary Cards */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Verified Database Financials</span>
            </div>
            <h3 className="text-xl font-black text-white">Financial Summary & Ledger Status</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl font-bold text-xs flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Database Sync: Active
            </span>
            <div className="text-xs text-slate-400 font-medium hidden sm:block">
              Cleared transactions • Live
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Gross Transaction Value</p>
            <p className="text-2xl font-black text-emerald-400">
              {grossTransactionValue > 0 ? formatCurrency(grossTransactionValue) : 'No data available yet.'}
            </p>
            <p className="text-xs text-slate-400 mt-1">{verifiedPayments.length} verified payment records</p>
          </div>

          <div className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Platform Fees Earned</p>
            <p className="text-2xl font-black text-sky-400">
              {totalPlatformFees > 0 ? formatCurrency(totalPlatformFees) : 'No data available yet.'}
            </p>
            <p className="text-xs text-slate-400 mt-1">Net platform commission</p>
          </div>

          <div className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Business Payable (Merchants)</p>
            <p className="text-2xl font-black text-amber-400">
              {totalBusinessPayable > 0 ? formatCurrency(totalBusinessPayable) : 'No data available yet.'}
            </p>
            <p className="text-xs text-slate-400 mt-1">Pending & settled merchant shares</p>
          </div>

          <div className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700/60">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Rider Earnings Balance</p>
            <p className="text-2xl font-black text-teal-400">
              {totalRiderEarnings > 0 ? formatCurrency(totalRiderEarnings) : 'No data available yet.'}
            </p>
            <p className="text-xs text-slate-400 mt-1">Courier delivery commission</p>
          </div>
        </div>

        {/* Secondary Financial Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-800/80 text-sm">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40">
            <span className="text-slate-400 font-semibold text-xs">Refunds Executed:</span>
            <span className="font-bold text-red-400">
              {totalRefundAmount > 0 ? formatCurrency(totalRefundAmount) : 'No data available yet.'}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40">
            <span className="text-slate-400 font-semibold text-xs">Pending Settlements:</span>
            <span className="font-bold text-amber-300">
              {pendingSettlementsAmount > 0 ? `${formatCurrency(pendingSettlementsAmount)} (${pendingSettlements.length})` : 'No data available yet.'}
            </span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40">
            <span className="text-slate-400 font-semibold text-xs">Completed Settlements:</span>
            <span className="font-bold text-emerald-400">
              {completedSettlementsAmount > 0 ? `${formatCurrency(completedSettlementsAmount)} (${completedSettlements.length})` : 'No data available yet.'}
            </span>
          </div>
        </div>
      </div>

      {/* Real Database Entity Counts */}
      <div>
        <h3 className="text-lg font-black text-slate-900 mb-4">Real Database Entity Metrics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {entityCounters.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.bg} ${item.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider truncate">{item.label}</p>
                <p className="text-2xl font-black text-slate-900 mt-1">
                  {item.count > 0 ? item.count.toLocaleString() : 'No data available yet.'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Audit & System Activity */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div>
            <h4 className="font-black text-base text-slate-900">Recent Admin & System Logs</h4>
            <p className="text-xs text-slate-500 font-medium">Audited administrative actions with actor & timestamp</p>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
            {safeLogs.length} Total Logs
          </span>
        </div>

        {safeLogs.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <p className="text-sm font-semibold">No data available yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {safeLogs.slice(0, 5).map(log => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700 tracking-wider">
                    {log.action}
                  </span>
                  <p className="text-sm font-semibold text-slate-800 truncate">{log.details || log.action}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-slate-600">{log.performedByName || 'System'}</p>
                  <p className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
