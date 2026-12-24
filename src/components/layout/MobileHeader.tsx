import React, { useState } from 'react';
import { MapPin, ChevronDown, Bell, User, ShoppingCart, Gift } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { EabayLogo } from '../common/EabayLogo';
import { useTranslation } from '../../lib/i18n';
import { notificationService } from '../../lib/notifications/notificationService';

export const MobileHeader: React.FC = () => {
  const { 
    currentLocation, 
    setLocationModalOpen, 
    user, 
    setAuthModalOpen, 
    setActiveTab, 
    cart,
    language,
    setNotificationsModalOpen,
    setGiveawayModalOpen
  } = useAppStore();
  const { t } = useTranslation(language);

  const [unreadCount, setUnreadCount] = useState(0);
  const [avatarBroken, setAvatarBroken] = useState(false);

  React.useEffect(() => {
    setAvatarBroken(false);
  }, [user?.photoURL]);

  React.useEffect(() => {
    const updateCount = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const count = notificationService.getUnreadCount(user?.uid || 'current-user', user?.role);
      setUnreadCount(count);
    };
    updateCount();
    const timer = setInterval(updateCount, 60000);
    return () => clearInterval(timer);
  }, [user?.uid, user?.role]);

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="flex lg:hidden items-center justify-between px-3 sm:px-4 py-2.5 w-full text-white bg-[#0F172A] z-50 border-b border-slate-800/60 shadow-sm">
      {/* Front EABAY Brand Icon & Wordmark */}
      <div className="flex items-center shrink-0">
        <button 
          onClick={() => setActiveTab('home')} 
          className="flex items-center py-1 pr-2 hover:opacity-90 active:scale-95 transition-all focus:outline-none"
          aria-label="EABAY Home"
        >
          <EabayLogo light size="sm" />
        </button>
      </div>
      
      {/* Location Picker Pill (Visible on all screens) */}
      <button 
        onClick={() => setLocationModalOpen(true)}
        className="flex flex-1 mx-1.5 sm:mx-2 items-center justify-center gap-1 sm:gap-1.5 text-xs font-bold bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 px-2 sm:px-2.5 py-1.5 rounded-xl transition-all overflow-hidden max-w-[130px] sm:max-w-[170px]"
        title="Tap to change delivery location"
      >
        <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="truncate text-slate-200 text-[11px] sm:text-xs">
          {currentLocation ? `${currentLocation.city}` : t('header.location')}
        </span>
        <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
      </button>
      
      {/* Right Action Icons: Giveaway, Cart, Notifications, Only Profile */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Payment Giveaway */}
        <button
          onClick={() => setGiveawayModalOpen(true)}
          className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-amber-500/20 border border-amber-400/40 rounded-xl transition-all active:scale-90 text-amber-400 cursor-pointer"
          title="EABAY Payment Giveaway"
        >
          <Gift className="w-4 h-4 text-amber-400 animate-bounce" />
        </button>

        {/* Cart Tap */}
        <button 
          onClick={() => setActiveTab('cart')} 
          className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-800/90 hover:bg-slate-700 border border-slate-700/60 rounded-xl transition-all active:scale-90" 
          aria-label={t('nav.cart') || 'Cart'}
          title={t('nav.cart') || 'Cart'}
        >
          <ShoppingCart className="w-4 h-4 text-emerald-400" />
          {cartItemCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 bg-emerald-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-[#0F172A]">
              {cartItemCount}
            </span>
          )}
        </button>

        {/* Notifications */}
        <button 
          onClick={() => setNotificationsModalOpen(true)} 
          className="relative w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-slate-800/90 hover:bg-slate-700 border border-slate-700/60 rounded-xl transition-all active:scale-90" 
          aria-label={t('notif.title') || 'Notifications'}
          title={t('notif.title') || 'Notifications'}
        >
          <Bell className="w-4 h-4 text-slate-200" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-[#0F172A]">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
        
        {/* Only Profile Icon (No name text) */}
        {user ? (
          <button 
            onClick={() => setActiveTab('account')} 
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center overflow-hidden border border-emerald-400 shadow-xs hover:opacity-90 active:scale-90 transition-all shrink-0" 
            aria-label="My Profile"
            title={user.displayName ? `Signed in as ${user.displayName}` : 'My Profile'}
          >
            {user.photoURL && !avatarBroken ? (
              <img src={user.photoURL} alt={user.displayName || 'Profile'} className="w-full h-full object-cover" onError={() => setAvatarBroken(true)} />
            ) : (
              <span>{(user.displayName?.trim() || 'U').charAt(0).toUpperCase()}</span>
            )}
          </button>
        ) : (
          <button 
            onClick={() => setAuthModalOpen(true)} 
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-800/90 hover:bg-slate-700 border border-slate-700/60 text-slate-200 flex items-center justify-center transition-all active:scale-90 shrink-0" 
            aria-label="Profile Sign In"
            title="Sign In"
          >
            <User className="w-4 h-4 text-emerald-400" />
          </button>
        )}
      </div>
    </div>
  );
};
