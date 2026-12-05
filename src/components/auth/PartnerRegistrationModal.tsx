import React from 'react';
import { X, Store } from 'lucide-react';
import { BusinessRegistrationForm } from './BusinessRegistrationForm';
import { useAppStore } from '../../store/useAppStore';

interface PartnerRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: string;
}

export const PartnerRegistrationModal: React.FC<PartnerRegistrationModalProps> = ({
  isOpen,
  onClose,
  initialRole = 'restaurant',
}) => {
  const { setActiveTab } = useAppStore();

  if (!isOpen) return null;

  const handleSuccess = (businessId: string) => {
    onClose();
    setActiveTab('business_dashboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl h-[92vh] max-h-[850px] rounded-[32px] sm:rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-slate-100">
        
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-tight">Partner & Merchant Registration</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950">
                  Firestore Synchronized
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Unified onboarding: Banking payout, service options, WhatsApp order slip, & signature items
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
            aria-label="Close registration"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Robust Unified Registration Form Component */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <BusinessRegistrationForm
            initialRole={initialRole === 'seller' ? 'seller' : 'restaurant'}
            onSuccess={handleSuccess}
            onCancel={onClose}
          />
        </div>

      </div>
    </div>
  );
};
