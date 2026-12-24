import React from 'react';
import { 
  LayoutDashboard, ShoppingBag, Package, CreditCard, Wallet,
  Boxes, RotateCcw, Star, DollarSign, Settings, ShieldCheck, 
  Store, Power, LogOut, ChevronRight, LifeBuoy, Megaphone
} from 'lucide-react';
import { Shop } from '../../types';

export type SellerSectionId = 
  | 'overview' 
  | 'products' 
  | 'orders' 
  | 'payments' 
  | 'payment_settings'
  | 'inventory' 
  | 'returns' 
  | 'reviews' 
  | 'settlements' 
  | 'advertising'
  | 'settings' 
  | 'verification'
  | 'support';

interface SellerSidebarProps {
  currentShop: Shop;
  activeSection: SellerSectionId;
  onSelectSection: (section: SellerSectionId) => void;
  pendingOrdersCount: number;
  lowStockCount: number;
  pendingReturnsCount: number;
  unverifiedPaymentsCount: number;
  onToggleStoreOpen: () => void;
  onLogout: () => void;
}

export const SellerSidebar: React.FC<SellerSidebarProps> = ({
  currentShop,
  activeSection,
  onSelectSection,
  pendingOrdersCount,
  lowStockCount,
  pendingReturnsCount,
  unverifiedPaymentsCount,
  onToggleStoreOpen,
  onLogout
}) => {
  const navItems: { id: SellerSectionId; label: string; icon: any; badge?: number; badgeColor?: string }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: ShoppingBag },
    { id: 'orders', label: 'Orders', icon: Package, badge: pendingOrdersCount, badgeColor: 'bg-amber-500' },
    { id: 'payments', label: 'Payment Checks', icon: CreditCard, badge: unverifiedPaymentsCount, badgeColor: 'bg-emerald-500' },
    { id: 'payment_settings', label: 'Payment Settings', icon: Wallet },
    { id: 'inventory', label: 'Inventory & Stock', icon: Boxes, badge: lowStockCount, badgeColor: 'bg-red-500' },
    { id: 'returns', label: 'Returns & Refunds', icon: RotateCcw, badge: pendingReturnsCount, badgeColor: 'bg-blue-500' },
    { id: 'reviews', label: 'Customer Reviews', icon: Star },
    { id: 'settlements', label: 'Settlements', icon: DollarSign },
    { id: 'advertising', label: 'Ads & Campaigns', icon: Megaphone },
    { id: 'settings', label: 'Store Settings', icon: Settings },
    { id: 'verification', label: 'Verification & Status', icon: ShieldCheck },
    { id: 'support', label: 'Support & Help', icon: LifeBuoy }
  ];

  return (
    <aside className="w-64 bg-[#0F172A] text-white flex flex-col h-full border-r border-slate-800 shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 p-0.5 shadow-md flex items-center justify-center shrink-0">
            {currentShop.logoUrl ? (
              <img src={currentShop.logoUrl} alt="" className="w-full h-full object-cover rounded-[14px]" />
            ) : (
              <Store className="w-5 h-5 text-white" />
            )}
          </div>
          <div className="overflow-hidden">
            <h2 className="font-black text-sm text-white truncate leading-tight font-display">
              {currentShop.name}
            </h2>
            <span className="text-[10px] font-bold text-emerald-400 block truncate">
              {currentShop.category}
            </span>
          </div>
        </div>

        {/* Store Open / Closed Toggle Switch */}
        <div className="bg-slate-800/60 p-2.5 rounded-2xl border border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${currentShop.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-xs font-bold text-slate-200">
              {currentShop.isOpen ? 'Store Open' : 'Store Paused'}
            </span>
          </div>
          <button
            onClick={onToggleStoreOpen}
            className={`p-1.5 rounded-xl text-xs font-black transition-colors ${
              currentShop.isOpen 
                ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30' 
                : 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
            }`}
            title="Toggle store status"
          >
            <Power className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1 hide-scrollbar">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center gap-3 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black text-white ${item.badgeColor || 'bg-amber-500'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Account */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-xs font-black text-slate-300">
              {currentShop.ownerName?.charAt(0) || 'S'}
            </div>
            <div className="truncate">
              <span className="text-xs font-bold text-slate-200 block truncate">{currentShop.ownerName}</span>
              <span className="text-[10px] text-slate-500 block truncate">{currentShop.email}</span>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
