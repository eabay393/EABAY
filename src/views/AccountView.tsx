import { LanguageSelector } from '../components/LanguageSelector';
import { EditProfileForm } from '../components/EditProfileForm';
import { NotificationCenter } from '../components/notifications/NotificationCenter';
import { notificationService } from '../lib/notifications/notificationService';
import { FavoritesView } from '../components/favorites/FavoritesView';
import { PromotionsView } from './PromotionsView';
import { CustomerAddressManager } from '../components/account/CustomerAddressManager';
import { SecurityHub } from '../components/account/SecurityHub';
import { PrivacyStoryCenter } from '../components/account/PrivacyStoryCenter';
import { SuperAppProgressTracker } from '../components/account/SuperAppProgressTracker';
import { SupportCenter } from '../components/support/SupportCenter';
import { AboutEabayProject } from '../components/about/AboutEabayProject';
import { EulaView } from '../components/legal/EulaView';
import { WorkspaceHub } from '../components/workspace/WorkspaceHub';
import { WalletView } from './WalletView';
import { SocialMediaSection } from '../components/common/SocialMediaSection';
import { APP_NAME, APP_VERSION } from '../constants/appInfo';
import { db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { confirmUserAction } from '../lib/uiFeedback';
import React, { useState, useMemo } from 'react';
import { 
  User, MapPin, Receipt, Heart, CreditCard, Bell, Shield, HelpCircle, 
  FileText, LogOut, ChevronRight, Settings, Globe, Package, Briefcase, 
  BookOpen, ArrowLeft, LifeBuoy, Edit, Lock, ShieldCheck, Key, Info, Box, Tag, MessageSquare, Share2, 
  Wallet, Crown, Scale, Users, Plus, Check, Download, Printer, ExternalLink, Sparkles, Building2, Truck, Landmark, Coins,
  Gift, RefreshCw, Leaf, Video, Boxes, PackageCheck, Zap, Trophy, Mic, Plane, Thermometer, Ticket, RefreshCcw,
  BatteryCharging, ShoppingBag, Stethoscope, Wrench, Fingerprint, UtensilsCrossed,
  Train, Sprout, Car, ChefHat, ThermometerSnowflake, Shirt, Radio,
  Ship, KeyRound, Flame, FileCheck, FastForward,
  Atom, Orbit, Waves, Wind,
  Sun, Dna, Activity,
  Droplets, Binary, Compass,
  Rocket, Moon, Target,
  Clock, ShieldAlert,
  Tv, Film, Award, Cpu, Layers, Archive
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { auth } from '../lib/firebase';
import { signOut, sendPasswordResetEmail, updateProfile } from 'firebase/auth';
import { walletService } from '../lib/wallet/walletService';
import { PartnerRegistrationModal } from '../components/auth/PartnerRegistrationModal';

import { verifyServerAdminAccess } from '../lib/authHeaders';
import { formatFirebaseAuthError, upsertFirebaseUserProfile } from '../lib/authHelpers';

export const AccountView: React.FC = () => {
  const { 
    user, 
    setUser,
    setAuthModalOpen, 
    setActiveTab, 
    currentLocation, 
    setLocationModalOpen, 
    language, 
    openChat,
    setInstallModalOpen,
    orders = [],
    restaurants = [],
    shops = [],
    isAdminVerified,
    setAdminVerification
  } = useAppStore();
  const { t } = useTranslation(language);
  const [activeSection, setActiveSection] = useState('menu');
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [selectedBizRole, setSelectedBizRole] = useState<'restaurant' | 'seller'>('restaurant');
  const [adminAccessError, setAdminAccessError] = useState<string | null>(null);

  // Payments sub-state
  const [savedCards, setSavedCards] = useState([
    { id: 'c1', type: 'visa', last4: '4242', exp: '08/28', holder: user?.displayName || 'Cardholder', isDefault: true },
    { id: 'c2', type: 'mastercard', last4: '8819', exp: '12/26', holder: user?.displayName || 'Cardholder', isDefault: false },
  ]);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardExp, setNewCardExp] = useState('');
  const [newCardCvv, setNewCardCvv] = useState('');
  const [newCardHolder, setNewCardHolder] = useState(user?.displayName || '');

  // Receipts sub-state
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<any | null>(null);

  // Quick name edit state
  const [isEditingNameModalOpen, setIsEditingNameModalOpen] = useState(false);
  const [tempName, setTempName] = useState(user?.displayName || '');
  const [nameSaveNotice, setNameSaveNotice] = useState<string | null>(null);
  const [nameSaveError, setNameSaveError] = useState<string | null>(null);
  const [roleSwitchError, setRoleSwitchError] = useState<string | null>(null);

  const handleQuickSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameSaveError(null);
    const trimmed = tempName.trim();
    if (!trimmed || !user) return;
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) {
      setNameSaveError('Please sign in with an active Firebase session to update your name.');
      return;
    }
    try {
      const updated = await upsertFirebaseUserProfile(firebaseUser, { displayName: trimmed });
      await updateProfile(firebaseUser, { displayName: trimmed }).catch(() => {});
      setUser(updated);
      setIsEditingNameModalOpen(false);
      setNameSaveNotice(`Name updated successfully to "${trimmed}".`);
      setTimeout(() => setNameSaveNotice(null), 3500);
    } catch (err: any) {
      setNameSaveError(formatFirebaseAuthError(err));
    }
  };

  const userWallet = useMemo(() => {
    return walletService.getWallet(user?.uid || 'user-default');
  }, [user, activeSection]);

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const unreadCount = useMemo(() => {
    return notificationService.getUnreadCount(user?.uid || 'current-user', user?.role);
  }, [user, activeSection]);

  const handleLogout = async () => {
    const confirmed = await confirmUserAction({
      title: 'Sign Out of EABAY',
      message: 'Are you sure you want to sign out of your account?',
      confirmLabel: 'Sign Out',
      destructive: true,
    });
    if (confirmed) {
      await signOut(auth);
      setUser(null);
      setActiveTab('home');
    }
  };

  const persistRoleSwitch = async (nextRole: string, openDashboard = true) => {
    setRoleSwitchError(null);
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !user) {
      setRoleSwitchError('Please sign in with your Firebase account before switching roles.');
      return;
    }
    try {
      const updated = await upsertFirebaseUserProfile(firebaseUser, {
        role: nextRole,
        profileCompleted: true,
        status: nextRole === 'customer' ? 'APPROVED' : 'UNDER_REVIEW',
      });
      setUser(updated);
      if (openDashboard && nextRole !== 'customer') {
        setActiveTab('business_dashboard');
      }
    } catch (err: any) {
      setRoleSwitchError(formatFirebaseAuthError(err));
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardNumber.trim() || !newCardExp.trim()) return;
    const cleanNum = newCardNumber.replace(/\s+/g, '');
    const last4 = cleanNum.slice(-4) || '9999';
    const newCard = {
      id: `c_${Date.now()}`,
      type: cleanNum.startsWith('4') ? 'visa' : 'mastercard',
      last4,
      exp: newCardExp.trim(),
      holder: newCardHolder.trim() || 'Cardholder',
      isDefault: savedCards.length === 0
    };
    setSavedCards(prev => [...prev, newCard]);
    setNewCardNumber('');
    setNewCardExp('');
    setNewCardCvv('');
    setShowAddCardModal(false);
  };

  const handleSetDefaultCard = (cardId: string) => {
    setSavedCards(prev => prev.map(c => ({
      ...c,
      isDefault: c.id === cardId
    })));
  };

  const handleRemoveCard = (cardId: string) => {
    setSavedCards(prev => prev.filter(c => c.id !== cardId));
  };

  if (!user) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
            <User className="w-12 h-12 text-slate-400" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2 font-display">{t('account.title')}</h2>
          <p className="text-slate-500 mb-8 max-w-sm">{t('account.signInDesc')}</p>
          <button 
            onClick={() => setAuthModalOpen(true)}
            className="px-8 py-4 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl font-black shadow-lg transition-colors w-full max-w-xs"
          >
            {t('account.signInRegister')}
          </button>
        </div>

        {/* Settings -> About Summary (accessible even when signed out) */}
        <div className="w-full max-w-md bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Info className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 text-xs">{APP_NAME}</span>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-mono font-bold rounded-md">
                  Version {APP_VERSION}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">App overview &amp; credits</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl text-xs font-black transition-colors cursor-pointer shrink-0"
          >
            About {APP_NAME} →
          </button>
        </div>
      </div>
    );
  }

  const menuGroups = [
    {
      title: 'Profile & Addresses',
      items: [
        { id: 'edit_profile', label: 'Edit Profile & Details', icon: Edit },
        { id: 'addresses', label: 'Delivery Addresses', icon: MapPin },
        { id: 'favorites', label: 'Saved Favorites', icon: Heart },
        { id: 'wallet', label: 'EABAY Cash & Digital Card Wallet', icon: Wallet },
        { id: 'payments', label: 'Payment Methods & Cards', icon: CreditCard },
      ]
    },
    {
      title: 'Orders & Bookings',
      items: [
        { id: 'orders', label: 'Food & Store Orders', icon: Package },
        { id: 'packages', label: 'Courier & Parcel Deliveries', icon: Box },
        { id: 'e_digital', label: 'E-Digital (Cards, News & Creators)', icon: Award },
        { id: 'bookings', label: 'Hotel Bookings', icon: BookOpen },
        { id: 'jobs', label: 'Job Applications', icon: Briefcase },
        { id: 'receipts', label: 'Receipts & Tax Invoices', icon: Receipt },
      ]
    },
    {
      title: 'Business & Merchant Portals',
      items: [
        { id: 'biz_restaurant', label: 'Restaurant & Dining Manager', icon: UtensilsCrossed },
        { id: 'biz_seller', label: 'Shop Merchant Portal', icon: ShoppingBag },
        { id: 'biz_rider', label: 'Courier & Rider Portal', icon: Truck },
        { id: 'biz_hotel', label: 'Hotel & Stay Manager', icon: Building2 },
        { id: 'biz_service', label: 'Services Provider Desk', icon: Settings },
        ...(isAdminVerified ? [{ id: 'biz_admin', label: 'Platform Administration Console', icon: ShieldCheck }] : []),
      ]
    },
    {
      title: 'App Settings & Support',
      items: [
        { id: 'download_app', label: 'Download & Install EABAY App', icon: Download, badge: 'PWA Mobile' },
        { id: 'workspace', label: 'Google Workspace (Meet, Classroom, Drive)', icon: Video, badge: 'Meet & Learn' },
        { id: 'whatsapp_desk', label: 'WhatsApp Live Ordering & Support', icon: MessageSquare },
        { id: 'notifications', label: 'Notifications & Alerts', icon: Bell, badge: unreadCount > 0 ? `${unreadCount}` : undefined },
        { id: 'promotions', label: 'Coupons & Promotions', icon: Tag },
        { id: 'language', label: 'Language & Region', icon: Globe },
        { id: 'location', label: 'Change Delivery Location', icon: MapPin },
        { id: 'support', label: 'Help & Customer Support', icon: LifeBuoy },
        { id: 'social_channels', label: 'Official Social Media (@eabay12)', icon: Share2, badge: '@eabay12' },
        { id: 'guidelines', label: 'Community Guidelines', icon: Shield },
        { id: 'terms', label: 'Terms & Conditions', icon: FileText },
        { id: 'privacy_policy', label: 'Privacy Policy & Data Rights', icon: ShieldCheck },
        { id: 'eula', label: 'EULA (End User License Agreement)', icon: FileText },
        { id: 'about', label: `About ${APP_NAME}`, icon: Info, badge: `v${APP_VERSION}` },
      ]
    }
  ];

  const handleItemClick = (id: string) => {
    if (id === 'biz_restaurant') {
      const existing = restaurants.find(r => r.ownerId === user?.uid);
      if (existing) {
        void persistRoleSwitch('restaurant', true);
      } else {
        setSelectedBizRole('restaurant');
        setIsPartnerModalOpen(true);
      }
      return;
    }
    if (id === 'biz_seller') {
      const existing = shops.find(s => s.ownerId === user?.uid);
      if (existing) {
        void persistRoleSwitch('seller', true);
      } else {
        setSelectedBizRole('seller');
        setIsPartnerModalOpen(true);
      }
      return;
    }
    if (id === 'biz_rider') {
      void persistRoleSwitch('rider', true);
      return;
    }
    if (id === 'biz_hotel') {
      void persistRoleSwitch('hotel', true);
      return;
    }
    if (id === 'biz_service') {
      void persistRoleSwitch('service', true);
      return;
    }
    if (id === 'biz_admin') {
      setAdminAccessError(null);
      verifyServerAdminAccess().then((result) => {
        if (result.authorized) {
          setAdminVerification(true, result.role || 'VIEWER', result.permissions || null);
          setActiveTab('admin');
        } else {
          setAdminVerification(false, 'VIEWER', null);
          setAdminAccessError(result.error || 'Access denied: Administrator privileges required.');
        }
      });
      return;
    }
    if (id === 'whatsapp_desk') {
      window.open('https://wa.me/27732154120?text=' + encodeURIComponent('Hello EABAY, I need assistance with an order or service.'), '_blank');
      return;
    }
    if (id === 'download_app') {
      setInstallModalOpen(true);
      return;
    }
    if (id === 'location') {
      setLocationModalOpen(true);
      return;
    }
    if (id === 'messages') {
      openChat();
      return;
    }
    if (id === 'orders') {
      setActiveTab('orders');
      return;
    }
    if (id === 'packages') {
      setActiveTab('package');
      return;
    }
    if (id === 'e_digital' || id === 'digital_cards') {
      setActiveTab('e_digital');
      return;
    }
    if (id === 'bookings') {
      setActiveTab('hotels');
      return;
    }
    if (id === 'jobs') {
      setActiveTab('jobs');
      return;
    }
    if (id === 'wallet') {
      setActiveTab('wallet');
      return;
    }
    if (id === 'promotions') {
      setActiveTab('promotions');
      return;
    }
    if (id === 'support') {
      setActiveTab('support');
      return;
    }
    if (id === 'profile') {
      setActiveSection('edit_profile');
      return;
    }
    setActiveSection(id);
  };

  if (activeSection !== 'menu') {
    const section = menuGroups.flatMap(g => g.items).find(i => i.id === activeSection);
    
    return (
      <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen">
        {/* Sticky Sub-navigation Bar */}
        <div className="bg-white sticky top-0 z-20 border-b border-slate-100 px-4 py-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveSection('menu')} 
              className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-700"
              aria-label="Back to account list"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-black text-slate-900 font-display">
              {section?.label || activeSection}
            </h2>
          </div>
          <button
            onClick={() => setActiveSection('menu')}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            Done
          </button>
        </div>
        
        <div className="max-w-3xl mx-auto p-4 sm:p-6 animate-in fade-in slide-in-from-bottom-2">
          
          {/* 1. NOTIFICATIONS */}
          {activeSection === 'notifications' && (
            <NotificationCenter />
          )}

          {/* 2. FAVORITES */}
          {activeSection === 'favorites' && (
            <FavoritesView />
          )}

          {/* 3. PROMOTIONS */}
          {activeSection === 'promotions' && (
            <PromotionsView />
          )}
          
          {/* 4. LANGUAGE */}
          {activeSection === 'language' && <LanguageSelector />}

          {/* SOCIAL MEDIA CHANNELS (@eabay12) */}
          {activeSection === 'social_channels' && (
            <div className="space-y-6">
              <SocialMediaSection 
                variant="card"
                title="Official EABAY Social Channels (@eabay12)"
                subtitle="Connect with EABAY across all official platforms. Verified handle: @eabay12."
              />
            </div>
          )}

          {/* 5. EDIT PROFILE */}
          {activeSection === 'edit_profile' && <EditProfileForm />}

          {/* 6. ADDRESSES */}
          {activeSection === 'addresses' && (
            <CustomerAddressManager />
          )}

          {/* 7. ACTIVE LOCATION */}
          {activeSection === 'location' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-display">Active App Location</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Currently shopping in: <span className="font-bold text-slate-900">{currentLocation ? [currentLocation.district, currentLocation.city, currentLocation.country].filter(Boolean).join(', ') : 'Not Selected'}</span>
                  </p>
                </div>
                <button
                  onClick={() => setLocationModalOpen(true)}
                  className="px-5 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl text-xs font-black shadow-md transition-all shrink-0"
                >
                  Change Location
                </button>
              </div>
              <CustomerAddressManager />
            </div>
          )}
          
          {/* SUPER APP ADOPTION JOURNEY */}
          {activeSection === 'adoption_journey' && (
            <SuperAppProgressTracker />
          )}

          {/* PRODUCT DECISION CENTER (100% REGISTRY) */}
          
          {/* 8. SECURITY & PASSWORDS */}
          {activeSection === 'security' && (
            <SecurityHub initialTab="security" />
          )}

          {activeSection === 'privacy' && (
            <PrivacyStoryCenter />
          )}

          {activeSection === 'change_password' && (
            <SecurityHub initialTab="password" />
          )}

          {/* 9. WALLET */}
          {activeSection === 'wallet' && (
            <WalletView />
          )}

          {/* 10. PAYMENT METHODS */}
          {activeSection === 'payments' && (
            <div className="space-y-6">
              {/* EABAY Cash Summary Card */}
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 shadow-xl border border-slate-800 relative overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-black uppercase text-emerald-400 tracking-wider">EABAY Cash</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase border border-emerald-500/40">
                    {userWallet.tier} Tier
                  </span>
                </div>
                <div className="text-3xl font-black font-display mb-1">
                  {currencySymbol}{userWallet.balance.toFixed(2)}
                </div>
                <p className="text-xs text-slate-400 mb-6">Instant 1-click checkout with 0% transaction fees</p>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setActiveTab('wallet')}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors flex items-center gap-1.5 shadow-md"
                  >
                    Top Up Balance
                  </button>
                  <button
                    onClick={() => setActiveTab('wallet')}
                    className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Wallet History
                  </button>
                </div>
              </div>

              {/* Saved Cards Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900">Saved Cards & Payment Methods</h3>
                  <p className="text-xs text-slate-500">Manage your cards and default payment options</p>
                </div>
                <button
                  onClick={() => setShowAddCardModal(true)}
                  className="px-4 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add Card
                </button>
              </div>

              {/* Saved Cards List */}
              <div className="space-y-3">
                {savedCards.map((card) => (
                  <div 
                    key={card.id}
                    className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-700 uppercase text-xs border border-slate-200">
                        {card.type === 'visa' ? 'VISA' : 'MC'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-slate-900">•••• {card.last4}</span>
                          {card.isDefault && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                              Default
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400 block mt-0.5">Expires {card.exp} • {card.holder}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!card.isDefault && (
                        <button
                          onClick={() => handleSetDefaultCard(card.id)}
                          className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={() => handleRemoveCard(card.id)}
                        className="px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Supported Regional Gateways */}
              <div className="p-5 bg-white rounded-2xl border border-slate-100 space-y-3">
                <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Supported Payment Rails</span>
                <p className="text-xs text-slate-600">
                  Direct store bank transfers, Telebirr, CBE Birr, M-Pesa, FNB eWallet, Cash on Delivery, and EABAY Cash are active for launch. Automated online card gateways will be enabled after post-launch verification.
                </p>
              </div>

              {/* Add Card Modal */}
              {showAddCardModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                  <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h4 className="font-black text-slate-900">Add Payment Card</h4>
                      <button onClick={() => setShowAddCardModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                    </div>
                    <form onSubmit={handleAddCard} className="space-y-4">
                      <div>
                        <label className="text-xs font-black text-slate-700 block mb-1">Cardholder Name</label>
                        <input
                          type="text"
                          required
                          value={newCardHolder}
                          onChange={(e) => setNewCardHolder(e.target.value)}
                          placeholder="Name on card"
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-black text-slate-700 block mb-1">Card Number</label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          value={newCardNumber}
                          onChange={(e) => setNewCardNumber(e.target.value)}
                          placeholder="4000 1234 5678 9010"
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-black text-slate-700 block mb-1">Expiry Date</label>
                          <input
                            type="text"
                            required
                            maxLength={5}
                            value={newCardExp}
                            onChange={(e) => setNewCardExp(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-black text-slate-700 block mb-1">CVV / CVC</label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            value={newCardCvv}
                            onChange={(e) => setNewCardCvv(e.target.value)}
                            placeholder="•••"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-black transition-colors shadow-md mt-2"
                      >
                        Save Card Securely
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 11. RECEIPTS & INVOICES */}
          {activeSection === 'receipts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-base font-black text-slate-900">Order Receipts & Tax Invoices</h3>
                  <p className="text-xs text-slate-500">Download and view official tax invoices for your purchases</p>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm space-y-3">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                    <Receipt className="w-8 h-8" />
                  </div>
                  <h4 className="font-black text-slate-900 text-base">No Receipts Yet</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Once you complete an order on food, retail, groceries, or packages, official invoices will appear here.
                  </p>
                  <button
                    onClick={() => setActiveTab('food')}
                    className="px-6 py-2.5 bg-[#0F172A] text-white rounded-xl text-xs font-black hover:bg-[#1E293B] transition-colors"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div 
                      key={order.id}
                      className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-slate-900">Order #{order.orderNumber || order.id.slice(0, 8)}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            order.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {order.paymentStatus || 'PAID'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {new Date(order.createdAt || Date.now()).toLocaleDateString()} • {order.items?.length || 1} item(s) • {order.restaurantName || 'EABAY Merchant'}
                        </p>
                        <span className="text-sm font-black text-slate-900 block">
                          Total: {currencySymbol}{(order.totalAmount || order.total || 0).toFixed(2)}
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedReceiptOrder(order)}
                        className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-colors self-start sm:self-center"
                      >
                        <FileText className="w-4 h-4 text-emerald-600" />
                        View Tax Invoice
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Receipt Modal */}
              {selectedReceiptOrder && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                  <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h4 className="font-black text-slate-900">Order Receipt</h4>
                        <span className="text-[11px] text-slate-400">EABAY Order Summary</span>
                      </div>
                      <button onClick={() => setSelectedReceiptOrder(null)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                    </div>

                    <div className="space-y-3 text-xs text-slate-600">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Invoice No:</span>
                        <strong className="text-slate-900">INV-{(selectedReceiptOrder.orderNumber || selectedReceiptOrder.id).slice(0, 10)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Date:</span>
                        <span className="text-slate-900">{new Date(selectedReceiptOrder.createdAt || Date.now()).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Vendor:</span>
                        <span className="text-slate-900">{selectedReceiptOrder.restaurantName || 'EABAY Merchant'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Customer:</span>
                        <span className="text-slate-900">{user.displayName || 'Customer'} ({user.email})</span>
                      </div>

                      <div className="border-t border-b border-slate-100 py-3 my-2 space-y-1.5">
                        <div className="font-black text-slate-800 mb-1">Purchased Items</div>
                        {(selectedReceiptOrder.items || []).map((item: any, idx: number) => (
                          <div key={idx} className="flex justify-between">
                            <span>{item.quantity}x {item.name}</span>
                            <span className="font-bold text-slate-900">{currencySymbol}{((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1 pt-1">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Subtotal:</span>
                          <span className="font-medium text-slate-800">{currencySymbol}{((selectedReceiptOrder.totalAmount || selectedReceiptOrder.total || 0) * 0.85).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">VAT (15%):</span>
                          <span className="font-medium text-slate-800">{currencySymbol}{((selectedReceiptOrder.totalAmount || selectedReceiptOrder.total || 0) * 0.15).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-100">
                          <span>Total Paid:</span>
                          <span className="text-emerald-600">{currencySymbol}{(selectedReceiptOrder.totalAmount || selectedReceiptOrder.total || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => window.print()}
                        className="flex-1 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-colors"
                      >
                        <Printer className="w-4 h-4" /> Print / Save PDF
                      </button>
                      <button
                        onClick={() => setSelectedReceiptOrder(null)}
                        className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 12. HELP CENTER */}
          {activeSection === 'help' && (
            <SupportCenter initialTab="help" />
          )}

          {/* 13. CUSTOMER SUPPORT */}
          {activeSection === 'support' && (
            <SupportCenter initialTab="contact" />
          )}

          {/* 14. MY TICKETS */}
          {activeSection === 'tickets' && (
            <SupportCenter initialTab="tickets" />
          )}

          {/* 15. COMMUNITY GUIDELINES */}
          {activeSection === 'guidelines' && (
            <div className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm text-left">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-black text-slate-900 font-display">Community & Merchant Guidelines</h3>
                <p className="text-xs text-slate-400 mt-1">Platform standards for honest trading, food hygiene, and safe delivery</p>
              </div>
              <div className="space-y-4 text-xs text-slate-600 leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
                <div>
                  <h4 className="font-black text-slate-900 text-sm mb-1">1. Respectful & Honest Interaction</h4>
                  <p>Buyers, cooks, merchants, and courier riders are all members of one community. We maintain strict zero-tolerance policies for harassment, discrimination, and unsafe driving.</p>
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm mb-1">2. Transparent Pricing Standard</h4>
                  <p>In-store prices must match or beat standard off-app prices. Artificial markups to compensate for aggregator fees are eliminated under EABAY's 0% predatory fee model.</p>
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm mb-1">3. Handover PIN Verification</h4>
                  <p>Both customer and courier must verify the 4-digit security code before handover. This protects against delivery discrepancies and releases rider funds immediately.</p>
                </div>
              </div>
            </div>
          )}

          {/* 16. TERMS & CONDITIONS */}
          {activeSection === 'terms' && (
            <div className="space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm text-left">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-xl font-black text-slate-900 font-display">Terms & Conditions of Use</h3>
                <p className="text-xs text-slate-400 mt-1">Last Updated: October 2026 • Version {APP_VERSION}</p>
              </div>

              <div className="space-y-4 text-xs text-slate-600 leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
                <div>
                  <h4 className="font-black text-slate-900 text-sm mb-1">1. Acceptance of Terms</h4>
                  <p>By accessing or utilizing the EABAY mobile application, web portal, or affiliated services, you enter into an agreement governed by these terms.</p>
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm mb-1">2. Marketplace & Multi-Vertical Transactions</h4>
                  <p>EABAY acts as a multi-sided marketplace facilitator. Dining, groceries, and retail goods are prepared and dispatched by independent certified merchants and riders.</p>
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm mb-1">3. Payments, Escrow & EABAY Cash</h4>
                  <p>Payments made via credit card, instant EFT, or EABAY Cash are held in programmatic escrow until courier delivery confirmation or customer item acceptance.</p>
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm mb-1">4. Cancellation & Dispute Arbitration</h4>
                  <p>Disputes regarding missing items, spoiled products, or non-delivery are governed by Standard Dispute Arbitration with immediate automated refund protocol.</p>
                </div>
              </div>
            </div>
          )}

          {/* 17. PRIVACY POLICY */}
          {activeSection === 'privacy_policy' && (
            <PrivacyStoryCenter />
          )}

          {/* 18. EULA (END USER LICENSE AGREEMENT - RIGHT AFTER PRIVACY) */}
          {activeSection === 'eula' && (
            <EulaView onBack={() => setActiveSection('menu')} />
          )}

          {/* 18. ABOUT EABAY (WHAT IT IS, SERVICES, DELIVERIES, PROJECT DETAILS & CREDITS) */}
          {activeSection === 'about' && (
            <AboutEabayProject onBack={() => setActiveSection('menu')} />
          )}

          {/* 20. GOOGLE WORKSPACE HUB (MEET, CLASSROOM, DRIVE, CALENDAR) */}
          {activeSection === 'workspace' && (
            <WorkspaceHub onBack={() => setActiveSection('menu')} />
          )}

        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen">
      {/* Account Hero */}
      <div className="bg-[#0F172A] pt-12 pb-24 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        
        <div className="max-w-3xl mx-auto relative z-10 flex items-center gap-4">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-white/20 shadow-xl overflow-hidden shrink-0">
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || 'User'} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-black text-[#0F172A]">
                {(user.displayName?.trim() || user.email?.charAt(0) || 'U').charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="text-white">
            <div className="flex items-center gap-2.5 mb-1 flex-wrap">
              <h1 className="text-2xl font-black font-display text-white">
                {user.displayName?.trim() || 'Valued User'}
              </h1>
              <button
                onClick={() => {
                  setTempName(user.displayName || '');
                  setIsEditingNameModalOpen(true);
                }}
                className="px-2.5 py-1 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold text-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Tap to change your name"
              >
                <Edit className="w-3.5 h-3.5 text-emerald-400" />
                <span>Change Name</span>
              </button>
            </div>

            {nameSaveNotice && (
              <div className="text-xs text-emerald-300 font-bold mb-1 animate-in fade-in">
                ✓ {nameSaveNotice}
              </div>
            )}

            <p className="text-emerald-400 font-bold text-sm">{user.email}</p>
            <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-1 bg-white/10 rounded-lg text-xs font-black uppercase tracking-wider backdrop-blur-sm flex-wrap">
              <span>{user.role} Account</span>
              <span className="w-1 h-1 rounded-full bg-emerald-400"></span>
              <span className="text-emerald-300 lowercase font-medium">{currencySymbol}{userWallet.balance.toFixed(2)} cash</span>
              <span className="w-1 h-1 rounded-full bg-amber-400"></span>
              <span className="text-amber-300 font-bold flex items-center gap-1">
                <Crown className="w-3 h-3 text-amber-400" />
                <span>Early Adopter</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main List */}
      <div className="max-w-3xl mx-auto px-4 -mt-16 relative z-20 space-y-5">
        
        {/* WhatsApp Store & Support Desk */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/20">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-slate-900 text-sm">WhatsApp Store & Support Desk</h3>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-full uppercase">Instant</span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Order products, track active deliveries, or request live customer assistance via WhatsApp.</p>
            </div>
          </div>
          <a
            href="https://wa.me/27732154120?text=Hello%20EABAY%2C%20I%20would%20like%20to%20order%20from%20the%20store%20or%20need%20assistance."
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-md shadow-emerald-600/20 transition-all text-center whitespace-nowrap active:scale-95"
          >
            Open WhatsApp
          </a>
        </div>

        {adminAccessError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between gap-2">
            <span>{adminAccessError}</span>
            <button type="button" onClick={() => setAdminAccessError(null)} className="text-rose-600 font-black">✕</button>
          </div>
        )}

        {/* Quick Role & Portal Switcher */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">Active Role & Portal Switcher</span>
            <span className="text-xs font-bold text-emerald-600">Active: {user.role.toUpperCase()}</span>
          </div>
          {roleSwitchError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
              {roleSwitchError}
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { role: 'customer', label: 'Customer', desc: 'Browse & Order' },
              { role: 'restaurant', label: 'Restaurant', desc: 'Manage Menu' },
              { role: 'seller', label: 'Shop Merchant', desc: 'Manage Products' },
              { role: 'rider', label: 'Courier Rider', desc: 'Deliveries' },
              { role: 'hotel', label: 'Hotel Manager', desc: 'Bookings' },
            ].map(r => (
              <button
                key={r.role}
                type="button"
                onClick={() => {
                  void persistRoleSwitch(r.role, r.role !== 'customer');
                }}
                className={`p-2.5 rounded-2xl text-left border transition-all ${
                  user.role === r.role
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-xs'
                    : 'border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <span className="block text-xs font-black">{r.label}</span>
                <span className="block text-[10px] text-slate-500 font-medium">{r.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Live Local Time & Jurisdiction Status */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between text-xs text-slate-600 flex-wrap gap-2">
          <div className="flex items-center gap-2 font-bold">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>Region: {currentLocation?.city || 'Johannesburg'}, {currentLocation?.country || 'South Africa'}</span>
          </div>
          <span className="font-black text-slate-900">
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • System 100% Online
          </span>
        </div>


        {menuGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">{group.title}</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {group.items.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group text-left"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors shrink-0">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block font-bold text-slate-800 group-hover:text-slate-900 text-sm">
                        {item.label}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {(item as any).badge && (
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-black rounded-lg uppercase tracking-wider">
                        {(item as any).badge}
                      </span>
                    )}
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
        
        {/* Settings -> About Summary */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Info className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 text-sm">{APP_NAME}</span>
                <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-mono font-bold rounded-md">
                  Version {APP_VERSION}
                </span>
              </div>
              <p className="text-xs text-slate-500">Application overview, services, and credits</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('about')}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl text-xs font-black transition-colors cursor-pointer self-start sm:self-center"
          >
            About {APP_NAME} →
          </button>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 p-4 bg-white rounded-2xl border border-red-100 text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors font-bold shadow-sm"
        >
          <LogOut className="w-5 h-5" />
          {t('account.logout')}
        </button>
      </div>

      {/* Quick Profile Name Edit Modal */}
      {isEditingNameModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-100 text-left">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900 font-display">Update Your Name</h3>
                <p className="text-xs text-slate-400">Set your genuine name for food orders and rider delivery</p>
              </div>
              <button 
                onClick={() => setIsEditingNameModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center font-black text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickSaveName} className="space-y-4">
              {nameSaveError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold">
                  {nameSaveError}
                </div>
              )}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Your Display Name</label>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="e.g. Eyob Tadesse"
                  required
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  autoFocus
                />
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Couriers, restaurants, and customer support will address you by this name.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-transform active:scale-95 shadow-md"
                >
                  Save Name
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingNameModalOpen(false)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner & Merchant Registration Modal */}
      <PartnerRegistrationModal 
        isOpen={isPartnerModalOpen} 
        onClose={() => setIsPartnerModalOpen(false)} 
        initialRole={selectedBizRole} 
      />
    </div>
  );
};
