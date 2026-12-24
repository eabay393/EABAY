import React, { useState } from 'react';
import { MapPin, ChevronDown, Bell, User, ShoppingCart, Gift, MessageCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { EabayLogo } from '../common/EabayLogo';
import { MobileHeader } from './MobileHeader';
import { useTranslation } from '../../lib/i18n';
import { notificationService } from '../../lib/notifications/notificationService';
import { isRecordVerified } from '../../lib/verificationStatus';

export const Header: React.FC = () => {
  const { 
    currentLocation, 
    setLocationModalOpen, 
    user, 
    setAuthModalOpen, 
    activeTab, 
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

  const navLinks = [
    { id: 'home', label: t('nav.home') || 'Home' },
    { id: 'food', label: t('nav.food') || 'Food' },
    { id: 'shop', label: t('nav.shop') || 'Shop' },
    { id: 'courier', label: 'Delivery' },
    { id: 'hotels', label: t('nav.hotels') || 'Hotels' },
    { id: 'jobs', label: t('nav.jobs') || 'Jobs' },
    { id: 'e_digital', label: 'E-DIGITAL' },
    { id: 'groceries', label: t('nav.groceries') || 'Groceries' },
  ];

  const isEDigitalActive = ['e_digital', 'eabay_school', 'eabay_lucky', 'eabay_news', 'nearby_services', 'services'].includes(activeTab);

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-[#0F172A] lg:bg-white lg:border-b lg:border-slate-100 pt-safe lg:shadow-xs transition-colors">
      <MobileHeader />
      
      {/* Desktop Layout */}
      <div className="hidden lg:flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-8">
          <button onClick={() => setActiveTab('home')} className="cursor-pointer hover:opacity-85 transition-opacity">
             <EabayLogo showSubtext={true} />
          </button>
          
          <nav className="hidden xl:flex items-center gap-6">
            {navLinks.map(link => {
              const active = link.id === 'e_digital' ? isEDigitalActive : activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`text-[13px] font-black uppercase tracking-wider transition-colors cursor-pointer ${active ? 'text-emerald-600' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={() => setLocationModalOpen(true)}
            className="flex items-center gap-2 text-xs font-bold text-slate-800 hover:bg-slate-50 px-3.5 py-2 rounded-xl transition-colors border border-slate-200/80"
          >
            <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
              <MapPin className="w-3 h-3 text-emerald-600" />
            </div>
            <span className="truncate max-w-[140px]">
              {currentLocation ? `${currentLocation.city}, ${currentLocation.countryCode}` : t('header.location')}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
          
          <div className="w-px h-6 bg-slate-200 mx-1"></div>

          {/* Payment Giveaway Button */}
          <button 
            onClick={() => setGiveawayModalOpen(true)}
            className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition-all relative cursor-pointer"
            title="EABAY Community Payment Giveaway"
          >
            <Gift className="w-5 h-5 text-amber-500 animate-bounce" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-400"></span>
          </button>

          {/* WhatsApp Direct Support */}
          <a
            href="https://wa.me/27732154120?text=Hello%20EABAY%20Support%20(@eabay12)"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all cursor-pointer"
            title="Official WhatsApp Business Support (@eabay12) +27 73 215 4120"
          >
            <MessageCircle className="w-5 h-5" />
          </a>

          {/* Cart Button */}
          <button 
            onClick={() => setActiveTab('cart')} 
            className="relative p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition-colors" 
            aria-label={t('nav.cart')}
            title={t('nav.cart')}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartItemCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-emerald-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white">
                {cartItemCount}
              </span>
            )}
          </button>

          {/* Notifications Button */}
          <button 
            onClick={() => setNotificationsModalOpen(true)} 
            className="relative p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-xl transition-colors" 
            aria-label={t('notif.title') || 'Notifications'}
            title={t('notif.title') || 'Notifications'}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 px-1 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>
          
          {/* Only Profile Avatar (No name text) */}
          {user ? (
            <button 
              onClick={() => setActiveTab('account')} 
              className="relative w-9 h-9 rounded-full bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 flex items-center justify-center transition-all shadow-xs hover:scale-105 ml-1" 
              aria-label={t('nav.account') || 'Profile'}
              title={user.displayName ? `Signed in as ${user.displayName}${user.isVerified ? ' (Verified)' : ''}` : 'Profile'}
            >
              <span className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                {user.photoURL && !avatarBroken ? (
                  <img src={user.photoURL} alt={user.displayName || 'Profile'} className="w-full h-full object-cover" onError={() => setAvatarBroken(true)} />
                ) : (
                  <span className="text-xs font-black text-emerald-800">{(user.displayName?.trim() || 'U').charAt(0).toUpperCase()}</span>
                )}
              </span>
              {isRecordVerified(user.verificationStatus || user.status, user.isVerified) && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white border border-white flex items-center justify-center text-[8px] font-black" title="Verified Account">
                  ✓
                </span>
              )}
            </button>
          ) : (
            <button 
              onClick={() => setAuthModalOpen(true)} 
              className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-all shadow-xs hover:scale-105 ml-1" 
              aria-label={t('header.signin') || 'Sign In'}
              title={t('header.signin') || 'Sign In'}
            >
              <User className="w-4 h-4 text-emerald-400" />
            </button>
          )}

        </div>
      </div>
    </header>
  );
};
