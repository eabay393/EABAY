import React, { useState, useEffect } from 'react';
import { 
  Bell, Mail, MessageSquare, Smartphone, Send, ShieldCheck, 
  Check, Lock, Sliders, AlertCircle, RefreshCw
} from 'lucide-react';
import { NotificationPreferences } from '../../types';
import { notificationService } from '../../lib/notifications/notificationService';
import { useAppStore } from '../../store/useAppStore';

interface Props {
  onClose?: () => void;
}

export const NotificationPreferencesView: React.FC<Props> = ({ onClose }) => {
  const { user } = useAppStore();
  const userId = user?.uid || 'current-user';

  const [prefs, setPrefs] = useState<NotificationPreferences>(() => 
    notificationService.getPreferences(userId)
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setPrefs(notificationService.getPreferences(userId));
  }, [userId]);

  const toggleChannel = (channelKey: keyof NotificationPreferences['channels']) => {
    const updated = {
      ...prefs,
      channels: {
        ...prefs.channels,
        [channelKey]: !prefs.channels[channelKey]
      }
    };
    setPrefs(updated);
    notificationService.updatePreferences(userId, updated);
    showSavedFeedback();
  };

  const toggleCategory = (catKey: keyof NotificationPreferences['categories']) => {
    // Security and system alerts cannot be disabled
    if (catKey === 'securityAlerts' || catKey === 'systemAlerts') return;

    const updated = {
      ...prefs,
      categories: {
        ...prefs.categories,
        [catKey]: !prefs.categories[catKey]
      }
    };
    setPrefs(updated);
    notificationService.updatePreferences(userId, updated);
    showSavedFeedback();
  };

  const showSavedFeedback = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 max-w-2xl mx-auto text-left">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-lg">Notification Preferences</h3>
            <p className="text-xs font-bold text-slate-500">Choose where and when EABAY sends you updates</p>
          </div>
        </div>
        {savedSuccess && (
          <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full animate-in fade-in">
            <Check className="w-3.5 h-3.5" /> Saved
          </span>
        )}
      </div>

      {/* Delivery Channels */}
      <div className="mb-8">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">Communication Channels</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          
          {/* In-App */}
          <div 
            onClick={() => toggleChannel('inApp')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
              prefs.channels.inApp ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-100 bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5" />
              <div>
                <p className="font-bold text-sm">In-App Notifications</p>
                <p className={`text-[11px] ${prefs.channels.inApp ? 'text-slate-300' : 'text-slate-500'}`}>Bell feed & alerts</p>
              </div>
            </div>
            <input type="checkbox" checked={prefs.channels.inApp} readOnly className="w-4 h-4 accent-emerald-500" />
          </div>

          {/* Email */}
          <div 
            onClick={() => toggleChannel('email')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
              prefs.channels.email ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-100 bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5" />
              <div>
                <p className="font-bold text-sm">Email Alerts</p>
                <p className={`text-[11px] ${prefs.channels.email ? 'text-slate-300' : 'text-slate-500'}`}>Order receipts & updates</p>
              </div>
            </div>
            <input type="checkbox" checked={prefs.channels.email} readOnly className="w-4 h-4 accent-emerald-500" />
          </div>

          {/* WhatsApp */}
          <div 
            onClick={() => toggleChannel('whatsapp')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
              prefs.channels.whatsapp ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-100 bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5" />
              <div>
                <p className="font-bold text-sm">WhatsApp Direct</p>
                <p className={`text-[11px] ${prefs.channels.whatsapp ? 'text-slate-300' : 'text-slate-500'}`}>Order & tracking chats</p>
              </div>
            </div>
            <input type="checkbox" checked={prefs.channels.whatsapp} readOnly className="w-4 h-4 accent-emerald-500" />
          </div>

          {/* SMS */}
          <div 
            onClick={() => toggleChannel('sms')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
              prefs.channels.sms ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-100 bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5" />
              <div>
                <p className="font-bold text-sm">SMS Text Message</p>
                <p className={`text-[11px] ${prefs.channels.sms ? 'text-slate-300' : 'text-slate-500'}`}>OTP PINs & arrivals</p>
              </div>
            </div>
            <input type="checkbox" checked={prefs.channels.sms} readOnly className="w-4 h-4 accent-emerald-500" />
          </div>

          {/* Push */}
          <div 
            onClick={() => toggleChannel('push')}
            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between sm:col-span-2 ${
              prefs.channels.push ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-100 bg-slate-50 text-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <Send className="w-5 h-5" />
              <div>
                <p className="font-bold text-sm">Push Notifications</p>
                <p className={`text-[11px] ${prefs.channels.push ? 'text-slate-300' : 'text-slate-500'}`}>Instant banner alerts on browser and device</p>
              </div>
            </div>
            <input type="checkbox" checked={prefs.channels.push} readOnly className="w-4 h-4 accent-emerald-500" />
          </div>
        </div>
      </div>

      {/* Category Toggles */}
      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Category Subscriptions</h4>
        
        {[
          { key: 'orders' as const, label: 'Food & Shop Orders', desc: 'Preparation, kitchen progress, and delivery statuses' },
          { key: 'packages' as const, label: 'Package & Courier Dispatch', desc: 'Pickup schedules, in-transit legs, OTP verification, and dropoff' },
          { key: 'printing' as const, label: 'Document & Copy Printing', desc: 'Print partner acceptance, proof approvals, ready alerts, and courier delivery' },
          { key: 'hotelBookings' as const, label: 'Hotel Bookings & Stays', desc: 'Reservation confirmations, room readiness, check-in reminders' },
          { key: 'jobAlerts' as const, label: 'Job Applications & Alerts', desc: 'Shortlists, employer views, interview schedules, hiring decisions' },
          { key: 'serviceUpdates' as const, label: 'Professional Services', desc: 'Technician quotes, arrival notices, and service completion' },
          { key: 'paymentUpdates' as const, label: 'Payment Receipts & Refunds', desc: 'Instant EFT confirmations, merchant slips, refund deposits' },
          { key: 'promotions' as const, label: 'Deals & Vouchers', desc: 'Special discount codes and merchant announcements in your city' },
        ].map((item) => (
          <div 
            key={item.key}
            onClick={() => toggleCategory(item.key)}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-colors cursor-pointer"
          >
            <div>
              <p className="font-bold text-sm text-slate-900">{item.label}</p>
              <p className="text-xs font-medium text-slate-500">{item.desc}</p>
            </div>
            <div className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
              prefs.categories[item.key] ? 'bg-emerald-500 border-emerald-600 text-white' : 'bg-white border-slate-300'
            }`}>
              {prefs.categories[item.key] && <Check className="w-3.5 h-3.5" />}
            </div>
          </div>
        ))}

        {/* Mandatory Security Alerts */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-amber-700" />
            <div>
              <p className="font-bold text-sm text-amber-900">Security & Critical System Alerts</p>
              <p className="text-xs font-medium text-amber-700">Password changes, login notices, and fraud prevention (Always enabled)</p>
            </div>
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded bg-amber-200 text-amber-900">
            Mandatory
          </span>
        </div>
      </div>

      {onClose && (
        <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 text-white font-bold text-sm rounded-xl hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      )}
    </div>
  );
};
