import React from 'react';
import { useAppStore } from '../store/useAppStore';
import { ShoppingBag, DollarSign, TrendingUp, Package, Settings, Store } from 'lucide-react';

export const SellerDashboard: React.FC = () => {
  const { user } = useAppStore();

  return (
    <div className="min-h-[calc(100vh-130px)] bg-slate-50 p-4 md:p-8 animate-in fade-in">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
            <Store className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 font-display">Seller Dashboard</h1>
            <p className="text-slate-500 font-medium">Welcome back, {user?.displayName}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <ShoppingBag className="w-5 h-5 text-emerald-500" />
              <span className="font-bold text-slate-500 text-sm uppercase tracking-wider">New Orders</span>
            </div>
            <div className="text-3xl font-black text-slate-900">5</div>
          </div>
          
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="w-5 h-5 text-blue-500" />
              <span className="font-bold text-slate-500 text-sm uppercase tracking-wider">Revenue</span>
            </div>
            <div className="text-3xl font-black text-slate-900">$890</div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-orange-500" />
              <span className="font-bold text-slate-500 text-sm uppercase tracking-wider">Store Visits</span>
            </div>
            <div className="text-3xl font-black text-slate-900">230</div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-2">
              <Package className="w-5 h-5 text-purple-500" />
              <span className="font-bold text-slate-500 text-sm uppercase tracking-wider">Products</span>
            </div>
            <div className="text-3xl font-black text-slate-900">145</div>
          </div>
        </div>

        {/* Orders Area */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-xl font-black text-slate-900 font-display">Recent Orders</h2>
            <button className="text-sm font-bold text-emerald-600 hover:text-emerald-700">View All</button>
          </div>
          <div className="p-6 text-center text-slate-500 font-medium">
            No active orders at the moment.
          </div>
        </div>

      </div>
    </div>
  );
};
