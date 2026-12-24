import React, { useState } from 'react';
import { 
  Bell, Settings, Send, History, AlertTriangle, CheckCircle2, 
  RefreshCw, Radio, Shield, Mail, MessageSquare, Smartphone
} from 'lucide-react';
import { notificationService } from '../../lib/notifications/notificationService';
import { NotificationType, UserRole } from '../../types';

import { getAuthHeaders } from '../../lib/authHeaders';

export const AdminNotificationsPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'alerts' | 'broadcast' | 'providers' | 'logs'>('alerts');
  const [providerConfig, setProviderConfig] = useState(() => notificationService.getProviderConfig());
  const [logs, setLogs] = useState(() => notificationService.getDeliveryLogs());
  const [adminAlerts, setAdminAlerts] = useState<any[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);

  const loadAdminAlerts = async () => {
    setAlertsLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/notifications?limit=50', { headers });
      if (res.ok) {
        const data = await res.json();
        setAdminAlerts(Array.isArray(data.notifications) ? data.notifications : []);
      }
    } catch {
      // ignore transient error
    } finally {
      setAlertsLoading(false);
    }
  };

  React.useEffect(() => {
    loadAdminAlerts();
  }, []);

  // Broadcast state
  const [broadcastType, setBroadcastType] = useState<NotificationType>('SYSTEM');
  const [targetRole, setTargetRole] = useState<string>('ALL');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'NORMAL' | 'HIGH' | 'URGENT'>('NORMAL');
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  // Send broadcast
  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const targetUserId = targetRole === 'ALL' ? 'ALL' : `ALL_${targetRole}`;
    
    await notificationService.createNotification({
      userId: targetUserId,
      role: targetRole === 'ALL' ? undefined : (targetRole.toLowerCase() as UserRole),
      type: broadcastType,
      customTitle: title,
      customMessage: message,
      relatedEntityType: 'SYSTEM',
      relatedEntityId: `SYS-${Date.now().toString().slice(-4)}`,
      priority,
      idempotencyKey: `BROADCAST_${Date.now()}_${targetRole}`
    });

    setTitle('');
    setMessage('');
    setBroadcastSuccess(true);
    setTimeout(() => setBroadcastSuccess(false), 3000);
    setLogs(notificationService.getDeliveryLogs());
  };

  const handleUpdateProvider = (channel: 'email' | 'whatsapp' | 'sms' | 'push', field: string, value: any) => {
    const updated = {
      ...providerConfig,
      [channel]: {
        ...providerConfig[channel],
        [field]: value
      }
    };
    setProviderConfig(updated);
    notificationService.updateProviderConfig(updated);
  };

  const handleRetry = async (logId: string) => {
    await notificationService.retryDelivery(logId);
    setLogs([...notificationService.getDeliveryLogs()]);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Communication & Notification Center</h2>
          <p className="text-xs font-bold text-slate-500">
            Control messaging channels, monitor dispatch logs, and broadcast announcements
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
          <button
            onClick={() => {
              setActiveTab('alerts');
              loadAdminAlerts();
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'alerts' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            Admin Alerts
          </button>
          <button
            onClick={() => setActiveTab('broadcast')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'broadcast' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Broadcast
          </button>
          <button
            onClick={() => setActiveTab('providers')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'providers' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Providers
          </button>
          <button
            onClick={() => {
              setActiveTab('logs');
              setLogs(notificationService.getDeliveryLogs());
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'logs' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Logs
          </button>
        </div>
      </div>

      {/* Admin Verification & Platform Alerts Tab */}
      {activeTab === 'alerts' && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500">
              Incoming business verification submissions and system alerts
            </p>
            <button
              type="button"
              onClick={loadAdminAlerts}
              disabled={alertsLoading}
              className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${alertsLoading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
          {adminAlerts.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl text-xs text-slate-500 border border-dashed border-slate-200">
              No incoming verification alerts yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {adminAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black text-slate-900">{alert.title}</span>
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                        {String(alert.type || 'ALERT').replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{alert.message}</p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">
                    {alert.createdAt ? new Date(alert.createdAt).toLocaleString() : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Broadcast Tab */}
      {activeTab === 'broadcast' && (
        <form onSubmit={handleBroadcast} className="mt-6 max-w-2xl space-y-4">
          {broadcastSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Broadcast dispatched successfully across in-app channels and active listeners!
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1">Target Audience</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="ALL">All Users (Global)</option>
                <option value="CUSTOMER">Customers Only</option>
                <option value="RIDER">Couriers & Riders Only</option>
                <option value="RESTAURANT">Restaurant Merchants</option>
                <option value="SELLER">Shop Sellers</option>
                <option value="ADMIN">Platform Admins</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1">Alert Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High Priority</option>
                <option value="URGENT">Urgent (Red Alert)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1">Notification Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Scheduled System Upgrade at 02:00 AM"
              required
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1">Message Content</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Write detailed notification body..."
              required
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-900"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-colors"
          >
            <Radio className="w-4 h-4 text-emerald-400" />
            Dispatch Broadcast
          </button>
        </form>
      )}

      {/* Providers Tab */}
      {activeTab === 'providers' && (
        <div className="mt-6 space-y-6 max-w-2xl">
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-xs text-amber-900 font-medium">
            <strong>Security & Honesty Directive:</strong> When real API credentials for SendGrid/Twilio/Meta are not populated, EABAY operates transparently in verified <strong>DEMO</strong> mode. No fake sent statuses are generated.
          </div>

          {/* Email Provider */}
          <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-700" />
                <h4 className="font-bold text-sm text-slate-900">Email Gateway</h4>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                {providerConfig.email.status}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Sender Email</label>
                <input
                  type="text"
                  value={providerConfig.email.fromEmail}
                  onChange={(e) => handleUpdateProvider('email', 'fromEmail', e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Provider Adapter</label>
                <select
                  value={providerConfig.email.provider}
                  onChange={(e) => handleUpdateProvider('email', 'provider', e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option value="none">None (Safe Demo Mode)</option>
                  <option value="resend">Resend API</option>
                  <option value="sendgrid">SendGrid</option>
                  <option value="mailgun">Mailgun</option>
                </select>
              </div>
            </div>
          </div>

          {/* WhatsApp Provider */}
          <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <h4 className="font-bold text-sm text-slate-900">WhatsApp Gateway</h4>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                {providerConfig.whatsapp.status}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Support WhatsApp Phone</label>
                <input
                  type="text"
                  value={providerConfig.whatsapp.supportPhone}
                  onChange={(e) => handleUpdateProvider('whatsapp', 'supportPhone', e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Orders Hotline Phone</label>
                <input
                  type="text"
                  value={providerConfig.whatsapp.ordersPhone}
                  onChange={(e) => handleUpdateProvider('whatsapp', 'ordersPhone', e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>
          </div>

          {/* SMS Provider */}
          <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-600" />
                <h4 className="font-bold text-sm text-slate-900">SMS Gateway</h4>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                {providerConfig.sms.status}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Alpha Sender ID</label>
                <input
                  type="text"
                  value={providerConfig.sms.senderId}
                  onChange={(e) => handleUpdateProvider('sms', 'senderId', e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">SMS Gateway Adapter</label>
                <select
                  value={providerConfig.sms.provider}
                  onChange={(e) => handleUpdateProvider('sms', 'provider', e.target.value)}
                  className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs"
                >
                  <option value="none">None (Safe Demo SMS)</option>
                  <option value="twilio">Twilio SMS</option>
                  <option value="africastalking">Africa's Talking</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Logs Tab */}
      {activeTab === 'logs' && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-bold text-slate-500">Recent multi-channel dispatch attempts</p>
            <button
              onClick={() => setLogs(notificationService.getDeliveryLogs())}
              className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          {logs.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl text-xs text-slate-500">
              No outbound delivery attempts logged yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="pb-2">Time</th>
                    <th className="pb-2">Channel</th>
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Recipient</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-2.5 text-slate-500">
                        {new Date(log.lastAttemptAt).toLocaleTimeString()}
                      </td>
                      <td className="py-2.5 font-bold uppercase text-[10px]">
                        {log.channel}
                      </td>
                      <td className="py-2.5 text-slate-700 font-medium">
                        {log.notificationType}
                      </td>
                      <td className="py-2.5 text-slate-600 truncate max-w-[120px]">
                        {log.recipient}
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          log.status === 'SENT' ? 'bg-emerald-100 text-emerald-800' :
                          log.status.startsWith('DEMO') ? 'bg-amber-100 text-amber-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-2.5">
                        {log.canRetry && (
                          <button
                            onClick={() => handleRetry(log.id)}
                            className="text-[10px] font-bold text-blue-600 hover:underline"
                          >
                            Retry
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
