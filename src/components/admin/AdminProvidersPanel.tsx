import React, { useEffect, useState } from 'react';
import { 
  Building2, CheckCircle2, XCircle, AlertTriangle, Settings2, 
  Globe, Shield, KeyRound, DollarSign, ToggleLeft, ToggleRight, Edit3
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PaymentProvider } from '../../types';
import { getAuthHeaders } from '../../lib/authHeaders';

export const AdminProvidersPanel: React.FC = () => {
  const { paymentProviders = [], updatePaymentProvider, adminRole, isAdminVerified } = useAppStore();
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [editingProvider, setEditingProvider] = useState<PaymentProvider | null>(null);
  const [panelNotice, setPanelNotice] = useState<{ type: 'error' | 'info'; message: string } | null>(null);
  const [serverProviders, setServerProviders] = useState<PaymentProvider[] | null>(null);
  const [serverMissingEnvMap, setServerMissingEnvMap] = useState<Record<string, string[]>>({});

  const [formMerchantId, setFormMerchantId] = useState('');
  const [formApiKey, setFormApiKey] = useState('');
  const [formWebhookSecret, setFormWebhookSecret] = useState('');
  const [formIsTestMode, setFormIsTestMode] = useState(true);

  useEffect(() => {
    let active = true;
    if (!isAdminVerified) return;

    (async () => {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/admin/payment-providers', { headers });
        if (!res.ok || !active) return;
        const data = await res.json().catch(() => ({}));
        if (!Array.isArray(data.providers) || !active) return;

        const envMap: Record<string, string[]> = {};
        const normalizedProviders: PaymentProvider[] = [];
        for (const srvProvider of data.providers) {
          if (Array.isArray(srvProvider.missingEnvVars) && srvProvider.missingEnvVars.length > 0) {
            envMap[srvProvider.id] = srvProvider.missingEnvVars;
          }
          normalizedProviders.push({
            id: srvProvider.id,
            name: srvProvider.name,
            country: srvProvider.country,
            countryCode: srvProvider.countryCode,
            currency: srvProvider.currency,
            enabled: Boolean(srvProvider.enabled),
            supportedMethods: Array.isArray(srvProvider.supportedMethods) ? srvProvider.supportedMethods : [],
            configurationStatus: srvProvider.configurationStatus,
            isIntegrated: Boolean(srvProvider.isIntegrated),
            integrationSupported: srvProvider.integrationSupported !== false,
            statusDisplay: srvProvider.statusDisplay,
            apiKeySet: Boolean(srvProvider.configured),
            instructions:
              srvProvider.integrationSupported === false
                ? 'Integration not supported yet on server'
                : srvProvider.configured
                ? 'Server environment credentials configured'
                : 'Requires server environment variables',
          });
          updatePaymentProvider(srvProvider.id, {
            configurationStatus: srvProvider.configurationStatus,
            statusDisplay: srvProvider.statusDisplay,
            enabled: Boolean(srvProvider.enabled),
            apiKeySet: Boolean(srvProvider.configured),
            isIntegrated: Boolean(srvProvider.isIntegrated),
            integrationSupported: srvProvider.integrationSupported !== false,
          });
        }
        setServerProviders(normalizedProviders);
        setServerMissingEnvMap(envMap);
      } catch {
        // Keep store state if server status fetch fails
      }
    })();

    return () => {
      active = false;
    };
  }, [isAdminVerified, updatePaymentProvider]);

  const safeProviders = serverProviders || paymentProviders || [];

  const filteredProviders = safeProviders.filter(p => {
    return selectedCountry === 'ALL' || p.countryCode === selectedCountry || p.countryCode === 'ALL';
  });

  const handleEditClick = (provider: PaymentProvider) => {
    setPanelNotice(null);
    setEditingProvider(provider);
    setFormMerchantId(provider.merchantId || '');
    setFormApiKey(provider.apiKeySet ? '••••••••' : '');
    setFormWebhookSecret('');
    setFormIsTestMode(true);
  };

  const handleSaveProvider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProvider) return;

    if (editingProvider.integrationSupported === false) {
      setPanelNotice({
        type: 'info',
        message: `${editingProvider.name} does not have a supported server integration on EABAY yet. No credentials are needed or accepted for it.`
      });
      setEditingProvider(null);
      return;
    }

    const isOfflineManual = ['cash_on_delivery', 'manual_bank_transfer'].includes(editingProvider.id);
    if (!isOfflineManual) {
      setPanelNotice({
        type: 'info',
        message: `Online gateway credentials for ${editingProvider.name} must be configured via server environment variables (${(serverMissingEnvMap[editingProvider.id] || ['GATEWAY_SECRET_KEY']).join(', ')}) and verified webhook secrets. Browser form edits do not activate online gateways.`
      });
      setEditingProvider(null);
      return;
    }

    updatePaymentProvider(editingProvider.id, {
      merchantId: formMerchantId.trim(),
      instructions: formWebhookSecret.trim() ? `Manual instructions updated` : editingProvider.instructions
    });

    setEditingProvider(null);
  };

  const handleToggleEnabled = (provider: PaymentProvider) => {
    if (!isAdminVerified || !['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(adminRole)) {
      setPanelNotice({
        type: 'error',
        message: 'Permission Denied: Only server-verified Super Admin or Finance Admin accounts can modify payment provider statuses.'
      });
      return;
    }
    if (provider.integrationSupported === false) {
      setPanelNotice({
        type: 'error',
        message: `${provider.name} integration is not implemented on EABAY yet and cannot be enabled.`
      });
      return;
    }
    const isOfflineManual = ['cash_on_delivery', 'manual_bank_transfer'].includes(provider.id);
    if (!isOfflineManual && provider.configurationStatus !== 'CONFIGURED') {
      setPanelNotice({
        type: 'error',
        message: `${provider.name} cannot be enabled until server environment credentials (${(serverMissingEnvMap[provider.id] || ['API Secret']).join(', ')}) are configured.`
      });
      return;
    }
    setPanelNotice(null);
    updatePaymentProvider(provider.id, {
      enabled: !provider.enabled
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Payment Provider Registry & Gateways</h2>
          <p className="text-xs text-slate-500 font-medium">
            Configure acquiring gateways, settlement rails, mobile money, and point-of-sale collections
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Globe className="w-4 h-4 text-slate-400" />
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ALL">All Jurisdictions</option>
            <option value="ZA">South Africa (ZAR)</option>
            <option value="ET">Ethiopia (ETB)</option>
            <option value="GB">United Kingdom (GBP)</option>
            <option value="US">United States (USD)</option>
          </select>
        </div>
      </div>

      {/* Strict Compliance Warning */}
      <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Gateway Integration Verification Rule</p>
          <p className="mt-0.5 text-amber-800">
            EABAY does not display simulated or mock provider connections. If a provider lacks validated API credentials and verified secret keys on the server, it will strictly display: <strong className="font-mono bg-amber-200/70 px-1 py-0.5 rounded text-amber-950">PAYMENT PROVIDER NOT CONFIGURED</strong> to prevent checkout fraud.
          </p>
        </div>
      </div>

      {panelNotice && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-start justify-between gap-3 ${
            panelNotice.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-blue-50 border-blue-200 text-blue-900'
          }`}
        >
          <span>{panelNotice.message}</span>
          <button
            type="button"
            onClick={() => setPanelNotice(null)}
            className="text-current opacity-60 hover:opacity-100 font-black"
          >
            ✕
          </button>
        </div>
      )}

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProviders.map((provider) => {
          const isConfigured = provider.configurationStatus === 'CONFIGURED';
          return (
            <div 
              key={provider.id} 
              className={`bg-white rounded-3xl p-6 border shadow-sm transition-all flex flex-col justify-between ${
                provider.enabled ? 'border-slate-200' : 'border-slate-100 opacity-75'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 tracking-wider">
                    {provider.countryCode === 'ALL' ? 'Global Multi-Region' : `${provider.countryCode} • ${provider.currency}`}
                  </span>
                  
                  <button 
                    onClick={() => handleToggleEnabled(provider)}
                    className="flex items-center gap-1 text-xs font-bold transition-colors"
                  >
                    {provider.enabled ? (
                      <span className="text-emerald-600 flex items-center gap-1 font-extrabold"><ToggleRight className="w-6 h-6" /> ACTIVE</span>
                    ) : (
                      <span className="text-slate-400 flex items-center gap-1 font-bold"><ToggleLeft className="w-6 h-6" /> DISABLED</span>
                    )}
                  </button>
                </div>

                <h3 className="font-black text-lg text-slate-900 mb-1">{provider.name}</h3>
                <p className="text-xs text-slate-500 font-medium mb-3">{provider.instructions || 'Standard payment settlement rail'}</p>

                {/* Configuration State Badge */}
                <div className="mb-4">
                  {provider.integrationSupported === false ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-black">
                      <XCircle className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>INTEGRATION NOT SUPPORTED</span>
                    </div>
                  ) : isConfigured ? (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>CONFIGURED &amp; READY</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-black">
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>PAYMENT PROVIDER NOT CONFIGURED</span>
                    </div>
                  )}
                </div>

                {/* Supported Methods */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Supported Rails:</span>
                    <span className="font-bold text-slate-800">{provider.supportedMethods.join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Merchant Account:</span>
                    <span className="font-mono text-slate-800 truncate max-w-[140px]">{provider.merchantId ? '••••' + provider.merchantId.slice(-4) : 'Unassigned'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Server Status:</span>
                    <span className="font-bold">
                      {provider.integrationSupported === false
                        ? 'Not Implemented'
                        : provider.apiKeySet
                        ? 'Configured (Server Env)'
                        : 'Missing Credentials'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-semibold">
                  Provider ID: {provider.id}
                </span>
                <button
                  onClick={() => handleEditClick(provider)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Configure
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Provider Configuration Modal */}
      {editingProvider && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-black text-lg text-slate-900">{editingProvider.name} Configuration</h3>
                <p className="text-xs text-slate-400 font-semibold">{editingProvider.countryCode} • {editingProvider.currency}</p>
              </div>
              <button onClick={() => setEditingProvider(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleSaveProvider} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Merchant ID / Account Reference
                </label>
                <input
                  type="text"
                  placeholder="e.g., 10023491"
                  value={formMerchantId}
                  onChange={(e) => setFormMerchantId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Secret API Key / Gateway Token
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••••••"
                  value={formApiKey}
                  onChange={(e) => setFormApiKey(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Webhook Signature / Passphrase
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formWebhookSecret}
                  onChange={(e) => setFormWebhookSecret(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="sandboxMode"
                  checked={formIsTestMode}
                  onChange={(e) => setFormIsTestMode(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <label htmlFor="sandboxMode" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Operate in Test / Sandbox Mode
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProvider(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-colors"
                >
                  Save Provider Config
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
