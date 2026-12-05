import React from 'react';
import { 
  LayoutDashboard, ShoppingBag, UtensilsCrossed, Package, Tags, 
  Boxes, Users, CreditCard, CheckCircle2, DollarSign, Wallet, 
  Star, Percent, BarChart3, Store, Clock, Truck, ShoppingCart, 
  Utensils, MessageCircle, Phone, Mail, Globe, Share2, 
  ShieldCheck, Bell, HelpCircle, Settings, LogOut, ChevronRight, X
} from 'lucide-react';
import { Restaurant, Order } from '../../types';

export type RestaurantSectionId = 
  | 'overview'
  | 'orders'
  | 'menu'
  | 'food_items'
  | 'categories'
  | 'inventory'
  | 'customers'
  | 'payments'
  | 'payment_verification'
  | 'earnings'
  | 'settlements'
  | 'reviews'
  | 'promotions'
  | 'analytics'
  | 'restaurant_profile'
  | 'opening_hours'
  | 'delivery_settings'
  | 'takeaway_settings'
  | 'eat_in_settings'
  | 'whatsapp'
  | 'phone'
  | 'email'
  | 'website'
  | 'social_links'
  | 'verification'
  | 'notifications'
  | 'support'
  | 'settings'
  | 'logout';

interface Props {
  currentSection: RestaurantSectionId;
  onSelectSection: (section: RestaurantSectionId) => void;
  restaurant: Restaurant;
  orders: Order[];
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export const RESTAURANT_SECTIONS = [
  {
    category: 'Core Operations',
    items: [
      { id: 'overview' as RestaurantSectionId, label: '1. Overview', icon: LayoutDashboard },
      { id: 'orders' as RestaurantSectionId, label: '2. Orders', icon: ShoppingBag, badgeKey: 'orders' },
      { id: 'menu' as RestaurantSectionId, label: '3. Full Menu', icon: UtensilsCrossed },
      { id: 'food_items' as RestaurantSectionId, label: '4. Food Items', icon: Package },
      { id: 'categories' as RestaurantSectionId, label: '5. Categories', icon: Tags },
      { id: 'inventory' as RestaurantSectionId, label: '6. Inventory & Stock', icon: Boxes },
    ]
  },
  {
    category: 'Finance & Verification',
    items: [
      { id: 'payment_verification' as RestaurantSectionId, label: '9. Payment Verification', icon: CheckCircle2, badgeKey: 'paymentVerify' },
      { id: 'payments' as RestaurantSectionId, label: '8. Payment Methods', icon: CreditCard },
      { id: 'earnings' as RestaurantSectionId, label: '10. Earnings & Revenue', icon: DollarSign },
      { id: 'settlements' as RestaurantSectionId, label: '11. Settlements & Payouts', icon: Wallet },
    ]
  },
  {
    category: 'Customers & Growth',
    items: [
      { id: 'customers' as RestaurantSectionId, label: '7. Customers', icon: Users },
      { id: 'reviews' as RestaurantSectionId, label: '12. Reviews & Ratings', icon: Star },
      { id: 'promotions' as RestaurantSectionId, label: '13. Promotions & Deals', icon: Percent },
      { id: 'analytics' as RestaurantSectionId, label: '14. Analytics', icon: BarChart3 },
    ]
  },
  {
    category: 'Restaurant Profile & Operations',
    items: [
      { id: 'restaurant_profile' as RestaurantSectionId, label: '15. Restaurant Profile', icon: Store },
      { id: 'opening_hours' as RestaurantSectionId, label: '16. Opening Hours', icon: Clock },
      { id: 'delivery_settings' as RestaurantSectionId, label: '17. Delivery Settings', icon: Truck },
      { id: 'takeaway_settings' as RestaurantSectionId, label: '18. Takeaway Settings', icon: ShoppingCart },
      { id: 'eat_in_settings' as RestaurantSectionId, label: '19. Eat-in / Dine-in', icon: Utensils },
    ]
  },
  {
    category: 'Channels & Contact',
    items: [
      { id: 'whatsapp' as RestaurantSectionId, label: '20. WhatsApp Setup', icon: MessageCircle },
      { id: 'phone' as RestaurantSectionId, label: '21. Phone Number', icon: Phone },
      { id: 'email' as RestaurantSectionId, label: '22. Email Contact', icon: Mail },
      { id: 'website' as RestaurantSectionId, label: '23. Website', icon: Globe },
      { id: 'social_links' as RestaurantSectionId, label: '24. Social Links', icon: Share2 },
    ]
  },
  {
    category: 'Compliance & Settings',
    items: [
      { id: 'verification' as RestaurantSectionId, label: '25. Verification Docs', icon: ShieldCheck },
      { id: 'notifications' as RestaurantSectionId, label: '26. Notifications', icon: Bell },
      { id: 'support' as RestaurantSectionId, label: '27. Support & Help', icon: HelpCircle },
      { id: 'settings' as RestaurantSectionId, label: '28. Store Settings', icon: Settings },
      { id: 'logout' as RestaurantSectionId, label: '29. Logout', icon: LogOut, isDanger: true },
    ]
  }
];

export const RestaurantSidebar: React.FC<Props> = ({
  currentSection,
  onSelectSection,
  restaurant,
  orders,
  isOpenMobile,
  onCloseMobile,
  onLogout
}) => {
  const newOrdersCount = orders.filter(o => o.status === 'NEW').length;
  const pendingPaymentCount = orders.filter(o => o.paymentStatus === 'PAYMENT_SUBMITTED').length;

  const content = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-300 select-none">
      {/* Brand & Restaurant Profile Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
            <img 
              src={restaurant.logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=100'} 
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-black text-white text-sm truncate leading-tight">{restaurant.name}</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${restaurant.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
              <span className="text-[11px] font-bold text-slate-400">{restaurant.isOpen ? 'Open for Orders' : 'Store Paused'}</span>
            </div>
          </div>
        </div>
        {isOpenMobile && (
          <button 
            onClick={onCloseMobile}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto py-3 px-3 space-y-5 scrollbar-thin scrollbar-thumb-slate-700">
        {RESTAURANT_SECTIONS.map((group) => (
          <div key={group.category} className="space-y-1">
            <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-500 px-3 mb-1.5">
              {group.category}
            </h3>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentSection === item.id;
              
              let badgeCount = 0;
              if (item.badgeKey === 'orders') badgeCount = newOrdersCount;
              if (item.badgeKey === 'paymentVerify') badgeCount = pendingPaymentCount;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'logout') {
                      onLogout();
                    } else {
                      onSelectSection(item.id);
                    }
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-bold text-xs transition-all ${
                    isActive 
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                      : item.isDanger 
                        ? 'text-rose-400 hover:bg-rose-500/10 hover:text-rose-300' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.isDanger ? 'text-rose-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {badgeCount > 0 && (
                    <span className={`px-1.5 py-0.5 text-[10px] font-black rounded-full ${
                      isActive ? 'bg-white text-emerald-600' : 'bg-amber-500 text-slate-900 animate-pulse'
                    }`}>
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40 text-[11px] text-slate-500 flex items-center justify-between">
        <span className="truncate">EABAY Restaurant Partner</span>
        <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded font-black text-[9px]">v2.6</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-800 h-[calc(100vh-65px)] sticky top-[65px] z-20">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative w-80 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-300">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
