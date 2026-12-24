import React, { useState, useEffect } from 'react';
import { 
  Bell, Check, Trash2, Sliders, ExternalLink, MessageSquare, 
  Mail, Phone, Package, ShoppingBag, Printer, Bed, Briefcase, 
  Wrench, CreditCard, ShieldAlert, CheckCheck, Clock, Search, 
  Filter, AlertCircle, Info, ChevronRight, X
} from 'lucide-react';
import { EabayNotification, NotificationType } from '../../types';
import { notificationService } from '../../lib/notifications/notificationService';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';
import { NotificationPreferencesView } from './NotificationPreferencesView';

interface Props {
  onClose?: () => void;
  isModal?: boolean;
}

export const NotificationCenter: React.FC<Props> = ({ onClose, isModal = false }) => {
  const { user, setActiveTab, setSelectedOrderId, language } = useAppStore();
  const { t } = useTranslation(language);
  const userId = user?.uid || 'current-user';
  const role = user?.role || 'customer';

  const [notifications, setNotifications] = useState<EabayNotification[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [onlyUnread, setOnlyUnread] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showPreferences, setShowPreferences] = useState<boolean>(false);

  // Load and subscribe to notifications
  const refreshNotifications = () => {
    const list = notificationService.getNotifications(userId, role, selectedCategory);
    setNotifications(list);
  };

  useEffect(() => {
    refreshNotifications();
    if (user?.uid) {
      notificationService.loadUserNotifications(user.uid).then(() => {
        refreshNotifications();
      }).catch(() => {});
    }
    const interval = setInterval(refreshNotifications, 5000);
    return () => clearInterval(interval);
  }, [userId, user?.uid, role, selectedCategory]);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await notificationService.markAsRead(id);
    refreshNotifications();
  };

  const handleMarkAllAsRead = async () => {
    await notificationService.markAllAsRead(userId, role);
    refreshNotifications();
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await notificationService.deleteNotification(id);
    refreshNotifications();
  };

  // Deep Link navigation router
  const handleOpenAction = (notif: EabayNotification) => {
    handleMarkAsRead(notif.id);

    if (notif.relatedEntityType === 'ORDER') {
      if (setSelectedOrderId) setSelectedOrderId(notif.relatedEntityId);
      setActiveTab('orders');
    } else if (notif.relatedEntityType === 'PACKAGE') {
      setActiveTab('courier');
    } else if (notif.relatedEntityType === 'PRINTING') {
      setActiveTab('printing');
    } else if (notif.relatedEntityType === 'HOTEL') {
      setActiveTab('hotels');
    } else if (notif.relatedEntityType === 'JOB') {
      setActiveTab('jobs');
    } else if (notif.relatedEntityType === 'SERVICE') {
      setActiveTab('services');
    } else if (notif.relatedEntityType === 'PAYMENT') {
      setActiveTab('account');
    } else {
      setActiveTab('account');
    }

    if (onClose) {
      onClose();
    }
  };

  // Filter based on search & unread
  const filteredNotifications = notifications.filter(n => {
    if (onlyUnread && n.read) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(q) || 
             n.message.toLowerCase().includes(q) || 
             n.relatedEntityId.toLowerCase().includes(q);
    }
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const categories = [
    { id: 'ALL', label: t('notif.all') || 'All' },
    { id: 'ORDERS', label: t('notif.orders') || 'Orders' },
    { id: 'PACKAGES', label: t('notif.packages') || 'Packages' },
    { id: 'PRINTING', label: t('notif.printing') || 'Printing' },
    { id: 'PAYMENTS', label: t('notif.payments') || 'Payments' },
    { id: 'HOTELS', label: 'Hotels' },
    { id: 'JOBS', label: 'Jobs' },
    { id: 'SERVICES', label: 'Services' },
    { id: 'SYSTEM', label: t('notif.system') || 'System' }
  ];

  const getNotificationIcon = (type: NotificationType, entityType: string) => {
    switch (entityType) {
      case 'ORDER':
        return <ShoppingBag className="w-5 h-5 text-emerald-600" />;
      case 'PACKAGE':
        return <Package className="w-5 h-5 text-blue-600" />;
      case 'PRINTING':
        return <Printer className="w-5 h-5 text-amber-600" />;
      case 'HOTEL':
        return <Bed className="w-5 h-5 text-indigo-600" />;
      case 'JOB':
        return <Briefcase className="w-5 h-5 text-violet-600" />;
      case 'SERVICE':
        return <Wrench className="w-5 h-5 text-teal-600" />;
      case 'PAYMENT':
        return <CreditCard className="w-5 h-5 text-emerald-700" />;
      default:
        return <ShieldAlert className="w-5 h-5 text-slate-700" />;
    }
  };

  const formatRelativeTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / (1000 * 60));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    return `${days}d ago`;
  };

  return (
    <div className={`flex flex-col bg-white ${isModal ? 'h-full max-h-[85vh] rounded-3xl overflow-hidden' : 'min-h-[600px] rounded-3xl border border-slate-100 shadow-sm'}`}>
      
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-[#0F172A] text-white">
        <div className="flex items-center gap-3">
          <div className="relative p-2.5 bg-white/10 rounded-2xl">
            <Bell className="w-5 h-5 text-emerald-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-red-500 text-white text-[10px] font-black rounded-full border-2 border-[#0F172A]">
                {unreadCount}
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black font-display tracking-tight text-white">
                {t('notif.title') || 'Notifications'}
              </h2>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Real-time multi-channel communication center
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button 
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-colors"
              title={t('notif.markAllRead') || 'Mark all as read'}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('notif.markAllRead') || 'Mark all read'}</span>
            </button>
          )}

          <button 
            onClick={() => setShowPreferences(!showPreferences)}
            className={`p-2 rounded-xl text-xs font-bold transition-colors ${
              showPreferences ? 'bg-emerald-500 text-slate-900' : 'bg-white/10 hover:bg-white/20 text-slate-200'
            }`}
            title="Notification Preferences"
          >
            <Sliders className="w-4 h-4" />
          </button>

          {onClose && (
            <button 
              onClick={onClose}
              className="p-2 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl transition-colors ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {showPreferences ? (
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[70vh]">
          <NotificationPreferencesView onClose={() => setShowPreferences(false)} />
        </div>
      ) : (
        <>
          {/* Controls Bar: Search & Category Pills */}
          <div className="p-4 border-b border-slate-100 bg-slate-50 space-y-3">
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="text"
                  placeholder="Search notifications, IDs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 font-medium"
                />
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-2">
                <button
                  onClick={() => setOnlyUnread(!onlyUnread)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors border ${
                    onlyUnread 
                      ? 'bg-[#0F172A] text-white border-transparent' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Unread only ({unreadCount})
                </button>
              </div>
            </div>

            {/* Category horizontal scroll tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-500 text-slate-900 shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200/60'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Provider Transparency Banner */}
          <div className="px-4 py-2 bg-slate-100/80 border-b border-slate-200/60 text-[11px] font-medium text-slate-600 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>External channels operate with strict provider validation. Unconfigured providers render verified DEMO labels.</span>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 hidden sm:inline">Zero Fake Delivery</span>
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[60vh] sm:max-h-[65vh]">
            {filteredNotifications.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Bell className="w-7 h-7 text-slate-300" />
                </div>
                <h3 className="text-base font-black text-slate-900 mb-1">
                  {t('notif.empty') || 'No notifications right now'}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {t('notif.emptyDesc') || 'Status updates for your orders, package dispatches, printing jobs, and payments will appear here in real-time.'}
                </p>
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const icon = getNotificationIcon(notif.type, notif.relatedEntityType);
                const isUrgent = notif.priority === 'URGENT' || notif.priority === 'HIGH';

                return (
                  <div 
                    key={notif.id}
                    onClick={() => handleOpenAction(notif)}
                    className={`group relative p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                      !notif.read 
                        ? 'bg-emerald-50/20 border-emerald-300 shadow-sm hover:border-emerald-400' 
                        : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                        !notif.read ? 'bg-white border-emerald-200 shadow-xs' : 'bg-slate-50 border-slate-100'
                      }`}>
                        {icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                              {notif.relatedEntityType}
                            </span>
                            {isUrgent && (
                              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-red-100 text-red-700">
                                {notif.priority}
                              </span>
                            )}
                            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatRelativeTime(notif.createdAt)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            {!notif.read && (
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                            )}
                            <button
                              onClick={(e) => handleDelete(notif.id, e)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 rounded-lg transition-opacity"
                              title="Delete notification"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h4 className={`text-sm font-black mb-1 leading-snug ${!notif.read ? 'text-slate-900' : 'text-slate-700'}`}>
                          {notif.title}
                        </h4>
                        
                        <p className="text-xs text-slate-600 font-medium line-clamp-2 mb-2 leading-relaxed">
                          {notif.message}
                        </p>

                        {/* Location context if present */}
                        {notif.locationContext?.city && (
                          <p className="text-[10px] font-bold text-slate-400 mb-2">
                            Location: {notif.locationContext.city}{notif.locationContext.countryCode ? `, ${notif.locationContext.countryCode}` : ''}
                          </p>
                        )}

                        {/* Action Buttons & Providers */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100/80">
                          
                          {/* Deep Link Action */}
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 hover:text-emerald-700">
                              {notif.relatedEntityType === 'ORDER' && (t('notif.action.viewOrder') || 'View Order')}
                              {notif.relatedEntityType === 'PACKAGE' && (t('notif.action.trackPackage') || 'Track Package')}
                              {notif.relatedEntityType === 'PRINTING' && (t('notif.action.viewPrinting') || 'View Print Order')}
                              {notif.relatedEntityType === 'HOTEL' && (t('notif.action.viewBooking') || 'View Booking')}
                              {notif.relatedEntityType === 'JOB' && (t('notif.action.viewJob') || 'View Job')}
                              {notif.relatedEntityType === 'SERVICE' && (t('notif.action.viewService') || 'View Service')}
                              {notif.relatedEntityType === 'PAYMENT' && 'View Payment'}
                              {!['ORDER', 'PACKAGE', 'PRINTING', 'HOTEL', 'JOB', 'SERVICE', 'PAYMENT'].includes(notif.relatedEntityType) && 'View Details'}
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </div>

                          {/* External Communication Buttons */}
                          <div className="flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
                            {notif.contactActions?.whatsappUrl && (
                              <a
                                href={notif.contactActions.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-100/70 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold transition-colors"
                              >
                                <MessageSquare className="w-3 h-3" />
                                <span>WhatsApp</span>
                              </a>
                            )}

                            {notif.contactActions?.emailUrl && (
                              <a
                                href={notif.contactActions.emailUrl}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[10px] font-bold transition-colors"
                              >
                                <Mail className="w-3 h-3" />
                                <span>Email</span>
                              </a>
                            )}

                            {notif.contactActions?.phoneUrl && (
                              <a
                                href={notif.contactActions.phoneUrl}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition-colors"
                              >
                                <Phone className="w-3 h-3" />
                                <span>Call</span>
                              </a>
                            )}

                            {/* Provider Delivery Badges */}
                            {notif.deliveryStatus?.email?.status && notif.deliveryStatus.email.status.startsWith('DEMO') && (
                              <span className="text-[9px] font-black tracking-wider px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                DEMO EMAIL
                              </span>
                            )}
                            {notif.deliveryStatus?.sms?.status && notif.deliveryStatus.sms.status.startsWith('DEMO') && (
                              <span className="text-[9px] font-black tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                DEMO SMS
                              </span>
                            )}
                            {notif.deliveryStatus?.push?.status && notif.deliveryStatus.push.status.startsWith('DEMO') && (
                              <span className="text-[9px] font-black tracking-wider px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                                DEMO PUSH
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
};
