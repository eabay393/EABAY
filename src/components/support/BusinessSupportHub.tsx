import React, { useState } from 'react';
import { 
  LifeBuoy, HelpCircle, Phone, MessageSquare, Plus, FileText, 
  Send, ExternalLink, ShieldCheck, ChevronRight, AlertTriangle 
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SupportCategory } from '../../types';
import { SupportCenter } from './SupportCenter';

export interface BusinessSupportHubProps {
  businessType: 'RESTAURANT' | 'SELLER' | 'HOTEL' | 'SERVICE' | 'EMPLOYER' | 'PRINTING' | 'RIDER';
  businessName: string;
}

export const BusinessSupportHub: React.FC<BusinessSupportHubProps> = ({
  businessType,
  businessName
}) => {
  const { user, currentLocation } = useAppStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'tickets' | 'create' | 'faq'>('overview');

  const getCategoryForType = (): SupportCategory => {
    switch (businessType) {
      case 'RESTAURANT': return 'RESTAURANT';
      case 'SELLER': return 'SHOP';
      case 'HOTEL': return 'HOTEL';
      case 'SERVICE': return 'SERVICES';
      case 'EMPLOYER': return 'JOBS';
      case 'PRINTING': return 'PRINTING';
      case 'RIDER': return 'DELIVERY';
      default: return 'OTHER';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Quick Nav Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div 
          onClick={() => setActiveTab('overview')}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            activeTab === 'overview' ? 'border-slate-900 bg-slate-900 text-white shadow-md' : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-800'
          }`}
        >
          <LifeBuoy className={`w-6 h-6 mb-3 ${activeTab === 'overview' ? 'text-emerald-400' : 'text-emerald-600'}`} />
          <h4 className="font-black text-sm">Partner Help Desk</h4>
          <p className={`text-xs mt-1 ${activeTab === 'overview' ? 'text-slate-300' : 'text-slate-500'}`}>Contact & operational directory</p>
        </div>

        <div 
          onClick={() => setActiveTab('tickets')}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            activeTab === 'tickets' ? 'border-slate-900 bg-slate-900 text-white shadow-md' : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-800'
          }`}
        >
          <MessageSquare className={`w-6 h-6 mb-3 ${activeTab === 'tickets' ? 'text-blue-400' : 'text-blue-600'}`} />
          <h4 className="font-black text-sm">My Support Tickets</h4>
          <p className={`text-xs mt-1 ${activeTab === 'tickets' ? 'text-slate-300' : 'text-slate-500'}`}>Track partner inquiries</p>
        </div>

        <div 
          onClick={() => setActiveTab('create')}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            activeTab === 'create' ? 'border-slate-900 bg-slate-900 text-white shadow-md' : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-800'
          }`}
        >
          <Plus className={`w-6 h-6 mb-3 ${activeTab === 'create' ? 'text-amber-400' : 'text-amber-600'}`} />
          <h4 className="font-black text-sm">Report a Problem</h4>
          <p className={`text-xs mt-1 ${activeTab === 'create' ? 'text-slate-300' : 'text-slate-500'}`}>Open priority partner request</p>
        </div>

        <div 
          onClick={() => setActiveTab('faq')}
          className={`p-5 rounded-3xl border cursor-pointer transition-all ${
            activeTab === 'faq' ? 'border-slate-900 bg-slate-900 text-white shadow-md' : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-800'
          }`}
        >
          <HelpCircle className={`w-6 h-6 mb-3 ${activeTab === 'faq' ? 'text-purple-400' : 'text-purple-600'}`} />
          <h4 className="font-black text-sm">Merchant FAQ</h4>
          <p className={`text-xs mt-1 ${activeTab === 'faq' ? 'text-slate-300' : 'text-slate-500'}`}>Payouts, delivery & catalog guides</p>
        </div>
      </div>

      {/* Render Integrated Support Center Scoped to Business Mode */}
      <SupportCenter
        businessMode={true}
        businessName={businessName}
        initialCategory={getCategoryForType()}
        initialTab={activeTab === 'tickets' ? 'tickets' : activeTab === 'create' ? 'create' : activeTab === 'faq' ? 'help' : 'contact'}
      />

    </div>
  );
};
