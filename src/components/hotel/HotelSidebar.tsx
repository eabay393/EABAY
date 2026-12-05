import React from 'react';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  Users,
  CreditCard,
  DollarSign,
  Receipt,
  Star,
  Tag,
  TrendingUp,
  Building,
  Sparkles,
  Clock,
  CalendarRange,
  PhoneCall,
  ShieldCheck,
  Bell,
  HelpCircle,
  Settings,
  LogOut,
  X,
  ExternalLink
} from 'lucide-react';
import { Hotel } from '../../types';

export type HotelSectionId =
  | 'overview'
  | 'rooms'
  | 'bookings'
  | 'customers'
  | 'payments'
  | 'earnings'
  | 'settlements'
  | 'reviews'
  | 'promotions'
  | 'analytics'
  | 'profile'
  | 'amenities'
  | 'operating'
  | 'availability'
  | 'contact'
  | 'verification'
  | 'notifications'
  | 'support'
  | 'settings';

interface HotelSidebarProps {
  currentHotel: Hotel;
  activeSection: HotelSectionId;
  setActiveSection: (section: HotelSectionId) => void;
  pendingBookingsCount: number;
  pendingPaymentsCount: number;
  onLogout: () => void;
  onPreviewPublic: () => void;
  isMobile?: boolean;
  onCloseMobile?: () => void;
}

export const HotelSidebar: React.FC<HotelSidebarProps> = ({
  currentHotel,
  activeSection,
  setActiveSection,
  pendingBookingsCount,
  pendingPaymentsCount,
  onLogout,
  onPreviewPublic,
  isMobile = false,
  onCloseMobile
}) => {
  const menuItems = [
    {
      group: 'Core Operations',
      items: [
        { id: 'overview' as HotelSectionId, label: 'Overview', icon: LayoutDashboard },
        { id: 'rooms' as HotelSectionId, label: 'Rooms & Suites', icon: BedDouble },
        {
          id: 'bookings' as HotelSectionId,
          label: 'Reservations',
          icon: CalendarCheck,
          badge: pendingBookingsCount > 0 ? pendingBookingsCount : undefined
        },
        { id: 'availability' as HotelSectionId, label: 'Availability & Calendar', icon: CalendarRange },
        { id: 'customers' as HotelSectionId, label: 'Guests Directory', icon: Users }
      ]
    },
    {
      group: 'Finance & Growth',
      items: [
        {
          id: 'payments' as HotelSectionId,
          label: 'Payments',
          icon: CreditCard,
          badge: pendingPaymentsCount > 0 ? pendingPaymentsCount : undefined
        },
        { id: 'earnings' as HotelSectionId, label: 'Earnings', icon: DollarSign },
        { id: 'settlements' as HotelSectionId, label: 'Settlements', icon: Receipt },
        { id: 'promotions' as HotelSectionId, label: 'Promotions & Deals', icon: Tag },
        { id: 'analytics' as HotelSectionId, label: 'Analytics & RevPAR', icon: TrendingUp }
      ]
    },
    {
      group: 'Property & Brand',
      items: [
        { id: 'profile' as HotelSectionId, label: 'Hotel Profile', icon: Building },
        { id: 'amenities' as HotelSectionId, label: 'Amenities', icon: Sparkles },
        { id: 'operating' as HotelSectionId, label: 'Operating & Check-in', icon: Clock },
        { id: 'contact' as HotelSectionId, label: 'Contact Details', icon: PhoneCall },
        { id: 'reviews' as HotelSectionId, label: 'Guest Reviews', icon: Star },
        { id: 'verification' as HotelSectionId, label: 'Verification & Docs', icon: ShieldCheck }
      ]
    },
    {
      group: 'System & Support',
      items: [
        { id: 'notifications' as HotelSectionId, label: 'Notifications', icon: Bell },
        { id: 'support' as HotelSectionId, label: 'Partner Support', icon: HelpCircle },
        { id: 'settings' as HotelSectionId, label: 'Settings', icon: Settings }
      ]
    }
  ];

  const handleSelect = (id: HotelSectionId) => {
    setActiveSection(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 w-full max-w-xs border-r border-slate-800 select-none">
      {/* Property Header */}
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400">Hotel Partner Hub</span>
          </div>
          {isMobile && onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <img
            src={currentHotel.logoUrl || currentHotel.coverUrl || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=200&auto=format&fit=crop'}
            alt={currentHotel.name}
            className="w-12 h-12 rounded-2xl object-cover border border-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <h3 className="font-black text-white text-sm truncate leading-tight">{currentHotel.name}</h3>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              {currentHotel.location.city}, {currentHotel.location.country}
            </p>
            <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {currentHotel.status}
            </span>
          </div>
        </div>

        {/* Public Preview Button */}
        <button
          onClick={onPreviewPublic}
          className="mt-4 w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700/60 transition-all hover:text-white"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Preview Guest View
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-700">
        {menuItems.map((group, idx) => (
          <div key={idx} className="space-y-1">
            <h4 className="px-3 text-[10px] font-black tracking-wider uppercase text-slate-500 mb-2">
              {group.group}
            </h4>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                        isActive ? 'bg-white text-blue-600' : 'bg-blue-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of Hotel Hub</span>
        </button>
      </div>
    </div>
  );
};
