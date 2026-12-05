import React, { useState } from 'react';
import { DollarSign, Wallet, TrendingUp, Calendar, CreditCard, ArrowUpRight, BarChart3, Users } from 'lucide-react';
import { Order, Restaurant } from '../../types';

interface Props {
  restaurant: Restaurant;
  orders: Order[];
  mode: 'earnings' | 'settlements' | 'analytics' | 'customers';
}

export const RestaurantEarningsSettlements: React.FC<Props> = ({
  restaurant,
  orders,
  mode
}) => {
  const completedOrders = orders.filter(o => o.status === 'DELIVERED');
  const paidOrders = orders.filter(o => o.paymentStatus === 'PAID' || o.paymentStatus === 'PAYMENT_VERIFIED');

  const grossSales = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const platformFees = paidOrders.reduce((sum, o) => sum + o.platformFee, 0);
  const deliveryRevenue = paidOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
  const netEarnings = grossSales - platformFees;

  // Customers calculation
  const customerMap = new Map<string, {
    name: string;
    phone?: string;
    orderCount: number;
    totalSpent: number;
    lastOrder: number;
  }>();

  orders.forEach(o => {
    const key = o.customerId || o.customerName;
    const existing = customerMap.get(key);
    if (existing) {
      existing.orderCount += 1;
      existing.totalSpent += o.totalAmount;
      if (o.createdAt > existing.lastOrder) existing.lastOrder = o.createdAt;
    } else {
      customerMap.set(key, {
        name: o.customerName,
        phone: o.customerPhone,
        orderCount: 1,
        totalSpent: o.totalAmount,
        lastOrder: o.createdAt
      });
    }
  });

  const uniqueCustomers = Array.from(customerMap.values());

  return (
    <div className="space-y-6">
      {/* Dynamic Title */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 leading-tight">
          {mode === 'earnings' && 'Earnings & Revenue Breakdown'}
          {mode === 'settlements' && 'Settlements & Payout Schedule'}
          {mode === 'analytics' && 'Restaurant Performance Analytics'}
          {mode === 'customers' && `Customer Directory (${uniqueCustomers.length})`}
        </h2>
        <p className="text-xs font-bold text-slate-500">
          {mode === 'earnings' && 'Track gross sales, platform commissions, and net payout earnings'}
          {mode === 'settlements' && 'Bank transfer disbursements and payout account details'}
          {mode === 'analytics' && 'Order volume, conversion rates, and repeat customer retention'}
          {mode === 'customers' && 'Customers who have placed food orders with your kitchen'}
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-1">Gross Sales</span>
          <div className="text-2xl font-black text-slate-900">${grossSales.toFixed(2)}</div>
          <span className="text-[11px] font-bold text-slate-400 mt-1 block">{paidOrders.length} paid orders</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-1">Platform Commission</span>
          <div className="text-2xl font-black text-rose-600">-${platformFees.toFixed(2)}</div>
          <span className="text-[11px] font-bold text-slate-400 mt-1 block">Standard partner rate</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-1">Delivery Fees</span>
          <div className="text-2xl font-black text-blue-600">${deliveryRevenue.toFixed(2)}</div>
          <span className="text-[11px] font-bold text-slate-400 mt-1 block">Earned via delivery</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm bg-gradient-to-br from-emerald-500/5 to-transparent">
          <span className="text-xs font-black text-emerald-700 uppercase tracking-wider block mb-1">Net Payout Available</span>
          <div className="text-2xl font-black text-emerald-600">${netEarnings.toFixed(2)}</div>
          <span className="text-[11px] font-bold text-emerald-700 mt-1 block flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Ready for next cycle
          </span>
        </div>
      </div>

      {/* Mode Specific Body */}
      {mode === 'customers' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Total Orders</th>
                  <th className="p-4">Total Spent</th>
                  <th className="p-4 text-right">Last Ordered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {uniqueCustomers.map((cust, i) => (
                  <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 font-black text-slate-900">{cust.name}</td>
                    <td className="p-4 text-slate-500">{cust.phone || 'N/A'}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md font-black">
                        {cust.orderCount} orders
                      </span>
                    </td>
                    <td className="p-4 font-black text-emerald-600">${cust.totalSpent.toFixed(2)}</td>
                    <td className="p-4 text-right text-slate-400">{new Date(cust.lastOrder).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {mode === 'settlements' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h3 className="font-black text-slate-900 text-base">Bank Payout Destination</h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Disbursements are wired automatically every Tuesday</p>
              <div className="mt-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-slate-700" />
                </div>
                <div>
                  <span className="font-black text-slate-900 text-sm">Commercial Bank Account</span>
                  <p className="text-xs text-slate-400">**** 4920 • Commercial Bank of Ethiopia / Standard Bank</p>
                </div>
              </div>
            </div>

            <button 
              onClick={() => alert("Payout request submitted for processing.")}
              className="px-6 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl font-black text-xs transition-colors shadow-md"
            >
              Request Early Payout (${netEarnings.toFixed(2)})
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
            <h4 className="font-black text-slate-900 text-sm mb-3">Settlement History</h4>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-3 flex justify-between items-center">
                <div>
                  <div className="font-black text-slate-900">Weekly Disbursement #SET-2026-081</div>
                  <div className="text-[11px] text-slate-400">Paid to Primary Bank • Sep 15, 2026</div>
                </div>
                <span className="font-black text-emerald-600 text-sm">+$420.50 (Completed)</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <div>
                  <div className="font-black text-slate-900">Weekly Disbursement #SET-2026-074</div>
                  <div className="text-[11px] text-slate-400">Paid to Primary Bank • Sep 08, 2026</div>
                </div>
                <span className="font-black text-emerald-600 text-sm">+$380.00 (Completed)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {(mode === 'earnings' || mode === 'analytics') && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
          <h3 className="font-black text-slate-900 text-base">Payment Method Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {['card', 'cash', 'mobile_money', 'fnb', 'kazang'].map(m => {
              const methodOrders = paidOrders.filter(o => o.paymentMethod.toLowerCase().includes(m));
              const amount = methodOrders.reduce((sum, o) => sum + o.totalAmount, 0);

              return (
                <div key={m} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{m.replace(/_/g, ' ')}</span>
                  <div className="text-xl font-black text-slate-900 mt-1">${amount.toFixed(2)}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{methodOrders.length} transactions</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
