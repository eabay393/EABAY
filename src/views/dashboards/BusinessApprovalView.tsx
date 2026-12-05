import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { Clock, CheckCircle, XCircle, AlertCircle, LogOut, ShieldCheck, FileText, ArrowLeft } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { VerificationCenter } from '../../components/security/VerificationCenter';

export const BusinessApprovalView: React.FC = () => {
  const { user, setUser, setActiveTab } = useAppStore();
  const [activeTab, setLocalTab] = useState<'status' | 'verification'>('verification');

  const handleLogout = () => {
    signOut(auth);
    setActiveTab('home');
  };

  const currentStatus = (user?.status as any) || 'APPLICATION_RECEIVED';
  const roleType = (user?.role ? user.role.toUpperCase() : 'RESTAURANT') as any;

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header Bar */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-white flex items-center justify-center font-bold text-lg font-display">
              {user?.businessName ? user.businessName.charAt(0) : 'E'}
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 font-display">
                {user?.businessName || user?.displayName || 'Business Partner Portal'}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {user?.role} Account
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs font-bold text-emerald-600">
                  ID: {user?.uid?.slice(0, 10) || 'BIZ-PARTNER'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Consumer App
            </button>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Verification Center */}
        <VerificationCenter 
          businessId={user?.uid || 'merchant-demo'}
          businessName={user?.businessName || user?.displayName || 'Registered Merchant'}
          businessType={roleType}
          currentStatus={currentStatus}
          rejectionReason={user?.status === 'REJECTED' ? 'Business registration document was not clearly legible. Please upload a high-resolution scan or certified copy.' : undefined}
          onStatusUpdate={(newStatus) => {
            if (user) {
              setUser({ ...user, status: newStatus as any });
            }
          }}
        />

      </div>
    </div>
  );
};
