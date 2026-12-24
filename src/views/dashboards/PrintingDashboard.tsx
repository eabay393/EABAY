import React, { useState } from 'react';
import { Printer, LogOut, TrendingUp, FileText, CheckCircle2, LifeBuoy } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import { BusinessSupportHub } from '../../components/support/BusinessSupportHub';

export const PrintingDashboard: React.FC = () => {
  const { user, setActiveTab } = useAppStore();
  const [activeTab, setLocalTab] = useState<'NEW' | 'PROCESSING' | 'READY' | 'SUPPORT'>('NEW');

  const handleLogout = async () => {
    await firebaseSignOutCompletely();
    setActiveTab('home');
  };

  const orders = [
    { id: 'PR-102', customer: 'Alice Wong', items: '2x A4 Color, 1x Binding', total: '$12.50', status: 'NEW', time: '10 mins ago' },
    { id: 'PR-101', customer: 'Tech Startup', items: '500x Business Cards', total: '$45.00', status: 'PROCESSING', time: '2 hours ago' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 lg:pb-0">
      <div className="bg-[#0F172A] pt-12 pb-24 px-6 text-white relative">
         <div className="max-w-5xl mx-auto flex items-center justify-between relative z-10">
           <div>
             <h1 className="text-2xl font-black font-display mb-1">{user?.displayName || 'Print Partner'}</h1>
             <p className="text-slate-400 font-bold text-sm flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse"></span> Print Center Online
             </p>
           </div>
           <button onClick={handleLogout} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
             <LogOut className="w-5 h-5" />
           </button>
         </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-16 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-500 mb-1">New Orders</p>
            <h3 className="text-2xl font-black text-slate-900">1</h3>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Printer className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-500 mb-1">Processing</p>
            <h3 className="text-2xl font-black text-slate-900">1</h3>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-500 mb-1">Ready for Pickup</p>
            <h3 className="text-2xl font-black text-slate-900">0</h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex border-b border-slate-100">
            {[
              { id: 'NEW', label: 'New Orders' },
              { id: 'PROCESSING', label: 'Processing' },
              { id: 'READY', label: 'Ready/Completed' },
              { id: 'SUPPORT', label: 'Support & Help' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setLocalTab(tab.id as any)}
                className={`flex-1 py-4 font-black text-sm transition-colors ${activeTab === tab.id ? 'bg-[#0F172A] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 bg-slate-50">
            {activeTab === 'NEW' && (
              <div className="space-y-4">
                {orders.filter(o => o.status === 'NEW').map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">New Order • {order.id}</span>
                        <h4 className="font-bold text-slate-900">{order.customer}</h4>
                      </div>
                      <span className="text-xs font-bold text-slate-500">{order.time}</span>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-sm font-medium text-slate-700 mb-2">{order.items}</p>
                      <button className="text-blue-600 font-bold text-sm flex items-center gap-1 hover:underline">
                        <FileText className="w-4 h-4" /> Download Files (ZIP)
                      </button>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-black text-slate-900">{order.total}</span>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200">Reject</button>
                        <button className="px-4 py-2 bg-[#0F172A] text-white rounded-xl font-bold text-sm hover:bg-[#1E293B]">Accept & Print</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'PROCESSING' && (
              <div className="space-y-4">
                {orders.filter(o => o.status === 'PROCESSING').map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-black bg-amber-100 text-amber-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Printing • {order.id}</span>
                      <h4 className="font-bold text-slate-900">{order.customer}</h4>
                      <p className="text-xs text-slate-500">{order.items}</p>
                    </div>
                    <button className="px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 shadow-sm">Mark Ready</button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'READY' && (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <p className="text-slate-500 font-bold">No completed orders today.</p>
              </div>
            )}

            {activeTab === 'SUPPORT' && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <BusinessSupportHub
                  businessType="PRINTING"
                  businessName={user?.displayName || 'Print Partner'}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
