import React from 'react';
import { Home, Search, Receipt, ShoppingCart, User } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, cart, user, setAuthModalOpen, language } = useAppStore();
  const { t } = useTranslation(language);
  
  const navItems = [
    { id: 'home', icon: Home, label: t('nav.home') },
    { id: 'search', icon: Search, label: t('nav.search') },
    { id: 'orders', icon: Receipt, label: t('nav.orders') },
    { id: 'cart', icon: ShoppingCart, label: t('nav.cart') },
    { id: 'account', icon: User, label: t('nav.account') }
  ];

  const handleNavClick = (id: string) => {
    if (id === 'orders' && !user) {
      setAuthModalOpen(true);
      return;
    }
    setActiveTab(id);
  };

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="fixed bottom-0 w-full bg-white border-t border-slate-100 pb-safe z-50 lg:hidden shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.id || (item.id === 'home' && !['search', 'orders', 'cart', 'account'].includes(activeTab));
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="relative flex flex-col items-center justify-center w-full h-full space-y-1"
            >
              <div className="relative">
                {item.id === 'account' && user ? (
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black border transition-all overflow-hidden ${
                    isActive 
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs' 
                      : 'bg-slate-200 text-slate-700 border-slate-300'
                  }`}>
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{(user.displayName?.trim() || 'U').charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                ) : (
                  <item.icon 
                    className={`w-6 h-6 transition-all duration-300 ${
                      isActive 
                        ? 'text-emerald-600 fill-emerald-600/20' 
                        : 'text-slate-400'
                    }`} 
                    strokeWidth={isActive ? 2.5 : 2} 
                  />
                )}
                
                {item.id === 'cart' && cartItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full border-2 border-white flex items-center justify-center shadow-sm">
                    {cartItemCount}
                  </span>
                )}
              </div>
              <span className={`text-[10px] transition-colors duration-300 ${
                isActive ? 'font-bold text-emerald-600' : 'font-semibold text-slate-500'
              }`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  );
};
