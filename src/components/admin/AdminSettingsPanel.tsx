import React, { useEffect, useState } from 'react';
import { Settings, Save, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { getAuthHeaders } from '../../lib/authHeaders';

interface PlatformSettingsState {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
  defaultCurrency: string;
  requireManualBusinessApproval: boolean;
  allowNewMerchantRegistrations: boolean;
  maintenanceMode: boolean;
  defaultCommissionPercent: number;
  maxUploadSizeMb: number;
  updatedAt?: number;
  updatedBy?: string;
}

export const AdminSettingsPanel: React.FC = () => {
  const [settings, setSettings] = useState<PlatformSettingsState>({
    platformName: 'EABAY',
    supportEmail: 'eabayesa@gmail.com',
    supportPhone: '',
    defaultCurrency: 'ZAR',
    requireManualBusinessApproval: true,
    allowNewMerchantRegistrations: true,
    maintenanceMode: false,
    defaultCommissionPercent: 10,
    maxUploadSizeMb: 10,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/platform-settings', { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || `Failed to load settings (${res.status})`);
        return;
      }
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load platform settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/platform-settings', {
        method: 'PUT',
        headers,
        body: JSON.stringify(settings),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || `Failed to save settings (${res.status})`);
        return;
      }
      if (data.settings) setSettings(data.settings);
      setMessage('Platform settings saved and logged to audit history.');
    } catch (err: any) {
      setError(err?.message || 'Unable to save platform settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6 animate-in fade-in">
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0F172A] text-white rounded-xl flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 font-display">Platform Settings</h2>
            <p className="text-xs text-slate-500">Persisted server configuration for onboarding, uploads, and commission rules</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadSettings}
          disabled={loading}
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Reload
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs font-bold text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs font-bold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Platform Name</label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Default Currency</label>
            <select
              value={settings.defaultCurrency}
              onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
            >
              <option value="ZAR">ZAR (South African Rand)</option>
              <option value="ETB">ETB (Ethiopian Birr)</option>
              <option value="KES">KES (Kenyan Shilling)</option>
              <option value="USD">USD (US Dollar)</option>
              <option value="GBP">GBP (British Pound)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Support Email</label>
            <input
              type="email"
              value={settings.supportEmail}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Support Phone</label>
            <input
              type="text"
              value={settings.supportPhone}
              onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
              placeholder="+27 ..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Default Commission (%)</label>
            <input
              type="number"
              min={0}
              max={50}
              value={settings.defaultCommissionPercent}
              onChange={(e) => setSettings({ ...settings, defaultCommissionPercent: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-700 mb-1">Max Upload Size (MB)</label>
            <input
              type="number"
              min={1}
              max={50}
              value={settings.maxUploadSizeMb}
              onChange={(e) => setSettings({ ...settings, maxUploadSizeMb: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
            />
          </div>
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-100">
          <label className="flex items-center justify-between gap-4 p-3 bg-slate-50 rounded-xl cursor-pointer">
            <div>
              <span className="block text-xs font-black text-slate-900">Require Manual Business Approval</span>
              <span className="block text-[11px] text-slate-500">New restaurants and shops stay unpublished until approved by an admin.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.requireManualBusinessApproval}
              onChange={(e) => setSettings({ ...settings, requireManualBusinessApproval: e.target.checked })}
              className="w-4 h-4 accent-emerald-600"
            />
          </label>
          <label className="flex items-center justify-between gap-4 p-3 bg-slate-50 rounded-xl cursor-pointer">
            <div>
              <span className="block text-xs font-black text-slate-900">Allow New Merchant Registrations</span>
              <span className="block text-[11px] text-slate-500">Controls whether new partners can submit applications.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.allowNewMerchantRegistrations}
              onChange={(e) => setSettings({ ...settings, allowNewMerchantRegistrations: e.target.checked })}
              className="w-4 h-4 accent-emerald-600"
            />
          </label>
          <label className="flex items-center justify-between gap-4 p-3 bg-rose-50/60 border border-rose-100 rounded-xl cursor-pointer">
            <div>
              <span className="block text-xs font-black text-rose-900">Maintenance Mode</span>
              <span className="block text-[11px] text-rose-700">Temporarily flag the marketplace as under maintenance.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              className="w-4 h-4 accent-rose-600"
            />
          </label>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-[11px] text-slate-400 font-medium">
            {settings.updatedAt ? `Last updated ${new Date(settings.updatedAt).toLocaleString()}` : ''}
          </span>
          <button
            type="submit"
            disabled={saving || loading}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
