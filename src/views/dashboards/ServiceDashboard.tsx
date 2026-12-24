import React, { useState } from 'react';
import { Settings, LogOut, TrendingUp, LifeBuoy } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import { BusinessSupportHub } from '../../components/support/BusinessSupportHub';

export const ServiceDashboard: React.FC = () => {
  const { user, setActiveTab } = useAppStore();
  const [activeTab, setLocalTab] = useState<'OVERVIEW' | 'SUPPORT'>('OVERVIEW');

  const handleLogout = async () => {
    await firebaseSignOutCompletely();
    setActiveTab('home');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 lg:pb-0">
      <div className="bg-[#0F172A] pt-12 pb-24 px-6 text-white relative">
         <div className="max-w-5xl mx-auto flex items-center justify-between relative z-10">
           <div>
             <h1 className="text-2xl font-black font-display mb-1">{user?.displayName || 'Service Partner'} (Service Provider)</h1>
             <p className="text-emerald-400 font-bold text-sm flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Active Listing
             </p>
           </div>
           <button onClick={handleLogout} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
             <LogOut className="w-5 h-5" />
           </button>
         </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-16 relative z-20">
        <div className="flex bg-white rounded-2xl shadow-sm border border-slate-100 p-1.5 mb-6 max-w-sm">
          <button
            onClick={() => setLocalTab('OVERVIEW')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${
              activeTab === 'OVERVIEW' ? 'bg-[#0F172A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Services Overview
          </button>
          <button
            onClick={() => setLocalTab('SUPPORT')}
            className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'SUPPORT' ? 'bg-[#0F172A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LifeBuoy className="w-3.5 h-3.5 text-emerald-400" /> Support & Help
          </button>
        </div>

        {activeTab === 'OVERVIEW' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                  <Settings className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-500 mb-1">Appointments</p>
                <h3 className="text-2xl font-black text-slate-900">0</h3>
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-black text-slate-900">Service Management</h3>
              </div>
              <div className="p-8 text-center text-slate-500 font-bold">
                No active appointments.
              </div>
            </div>
          </>
        )}

        {activeTab === 'SUPPORT' && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <BusinessSupportHub
              businessType="SERVICE"
              businessName={user?.displayName || 'Service Provider'}
            />
          </div>
        )}
      </div>
    </div>
  );
};
