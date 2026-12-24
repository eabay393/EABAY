import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Building2,
  CheckCircle2,
  Loader2,
  Save,
  ShieldCheck,
  Smartphone,
  Store,
  Ticket,
  Zap,
} from 'lucide-react';
import {
  createEmptyMerchantPaymentConfig,
  fetchMerchantPaymentConfigDetailed,
  getEnabledPaymentMethodEntries,
  isOfficialSupportNumber,
  normalizeMerchantPaymentConfig,
  saveMerchantPaymentConfig,
  type MerchantPaymentConfig,
  type SellerMerchantType,
} from '../../lib/merchantPaymentService';
import { auth } from '../../lib/firebase';

interface MerchantPaymentSettingsPanelProps {
  merchantId: string;
  merchantType: SellerMerchantType;
  merchantName: string;
  ownerId: string;
  currency?: string;
  initialWhatsapp?: string;
  legacyPaymentSettings?: any;
  onSaved?: (config: MerchantPaymentConfig) => void;
}

const ToggleSwitch: React.FC<{ checked: boolean; onChange: () => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <label className="relative inline-flex items-center cursor-pointer" aria-label={label}>
    <input type="checkbox" className="sr-only peer" checked={checked} onChange={onChange} />
    <div className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:border-slate-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white" />
  </label>
);

export const MerchantPaymentSettingsPanel: React.FC<MerchantPaymentSettingsPanelProps> = ({
  merchantId,
  merchantType,
  merchantName,
  ownerId,
  currency = 'ZAR',
  initialWhatsapp = '',
  legacyPaymentSettings,
  onSaved,
}) => {
  const [config, setConfig] = useState<MerchantPaymentConfig>(() =>
    normalizeMerchantPaymentConfig(legacyPaymentSettings, {
      merchantId,
      merchantType,
      ownerId,
      merchantName,
      currency,
      whatsapp: initialWhatsapp,
    })
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const dirtyRef = React.useRef(false);

  const updateConfig = (updater: (prev: MerchantPaymentConfig) => MerchantPaymentConfig) => {
    dirtyRef.current = true;
    setSavedMessage(null);
    setConfig(updater);
  };

  useEffect(() => {
    let active = true;
    dirtyRef.current = false;
    setLoading(true);
    setLoadFailed(false);
    setError(null);
    setSavedMessage(null);
    fetchMerchantPaymentConfigDetailed(merchantId, true)
      .then(({ config: remote, error: readErr }) => {
        if (!active || dirtyRef.current) return;
        if (readErr) {
          setLoadFailed(true);
          setError(`Could not load your saved payment settings (${readErr}). Your previously saved details were NOT erased.`);
          return;
        }
        if (remote) {
          setConfig({
            ...remote,
            merchantName: merchantName || remote.merchantName,
            currency: remote.currency || currency,
          });
          setSavedAt(remote.updatedAt || null);
        } else {
          setConfig(
            legacyPaymentSettings
              ? normalizeMerchantPaymentConfig(legacyPaymentSettings, {
                  merchantId,
                  merchantType,
                  ownerId,
                  merchantName,
                  currency,
                  whatsapp: initialWhatsapp,
                })
              : createEmptyMerchantPaymentConfig({
                  merchantId,
                  merchantType,
                  ownerId,
                  merchantName,
                  currency,
                  whatsapp: initialWhatsapp,
                })
          );
          setSavedAt(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [merchantId, reloadTick]);

  const validateBeforeSave = (): string | null => {
    if (config.whatsapp.trim() && isOfficialSupportNumber(config.whatsapp)) {
      return 'Do not enter the EABAY customer-support WhatsApp number (+27732154120). Enter your own seller WhatsApp number.';
    }
    if (config.bankTransfer.enabled) {
      if (!config.bankTransfer.bankName.trim()) return 'Enter your Bank Name for Bank Transfer.';
      if (!config.bankTransfer.accountHolder.trim()) return 'Enter the Account Holder Name for Bank Transfer.';
      if (!config.bankTransfer.accountNumber.trim()) return 'Enter your Account Number for Bank Transfer.';
    }
    if (config.shop2shop.enabled && !config.shop2shop.referenceNumber.trim()) {
      return 'Enter your Shop2Shop payment number or account reference.';
    }
    if (config.kazang.enabled && !config.kazang.referenceNumber.trim()) {
      return 'Enter your Kazang payment number or account reference.';
    }
    if (config.flash.enabled && !config.flash.referenceNumber.trim()) {
      return 'Enter your Flash payment reference or voucher instructions.';
    }
    if (config.cash.enabled && !config.cash.allowCollection && !config.cash.allowDelivery) {
      return 'Enable at least Cash on Collection or Cash on Delivery, or turn Cash off.';
    }
    return null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMessage(null);

    if (!auth.currentUser?.uid) {
      setError('Please sign in with your seller account before saving payment details.');
      return;
    }

    const validationError = validateBeforeSave();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    try {
      const saved = await saveMerchantPaymentConfig({
        ...config,
        merchantId,
        merchantType,
        ownerId: auth.currentUser.uid,
        merchantName,
      });
      setConfig(saved);
      dirtyRef.current = false;
      setSavedAt(saved.updatedAt);
      setSavedMessage(
        'Payment settings saved! Customers ordering from you will now see only your active methods and account details.'
      );
      onSaved?.(saved);
    } catch (err: any) {
      setError(err?.message || 'Failed to save payment settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const activeCount = getEnabledPaymentMethodEntries(config).length;

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 text-xs font-black uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Independent Seller Payment Settings</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-display">
            {merchantName || 'Your Store'} — Payment Methods
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Configure only the payment methods you accept. Customers only see your saved payment details during checkout — never another seller&apos;s account and never EABAY support details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start">
          <div className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-black">
            {activeCount} Active Method{activeCount === 1 ? '' : 's'}
          </div>
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wide shadow-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Payment Settings'}</span>
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 py-4">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>Loading your saved payment details...</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          {loadFailed && (
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black shrink-0 cursor-pointer"
            >
              Retry Load
            </button>
          )}
        </div>
      )}

      {savedMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Seller WhatsApp Contact */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">Your Seller WhatsApp Number</h3>
            <p className="text-[11px] text-slate-500">
              Used when buyers send you payment references, slips, or order questions directly.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-black uppercase text-slate-600 mb-1">
              Seller WhatsApp (with country code)
            </label>
            <input
              type="tel"
              value={config.whatsapp}
              onChange={(e) => updateConfig((prev) => ({ ...prev, whatsapp: e.target.value }))}
              placeholder="e.g. +27 82 000 0000"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-black uppercase text-slate-600 mb-1">
              Currency
            </label>
            <input
              type="text"
              value={config.currency}
              onChange={(e) =>
                updateConfig((prev) => ({ ...prev, currency: e.target.value.toUpperCase().slice(0, 6) }))
              }
              placeholder="ZAR"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* 1. BANK TRANSFER */}
      <div
        className={`p-5 rounded-2xl border transition-all space-y-4 ${
          config.bankTransfer.enabled ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                config.bankTransfer.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">1. Bank Transfer / EFT</h3>
              <p className="text-[11px] text-slate-500">Customers transfer directly to your bank account.</p>
            </div>
          </div>
          <ToggleSwitch
            label="Enable Bank Transfer"
            checked={config.bankTransfer.enabled}
            onChange={() =>
              updateConfig((prev) => ({
                ...prev,
                bankTransfer: { ...prev.bankTransfer, enabled: !prev.bankTransfer.enabled },
              }))
            }
          />
        </div>

        {config.bankTransfer.enabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-emerald-200/60 text-xs">
            <div>
              <label className="block font-black text-slate-700 mb-1">Bank Name *</label>
              <input
                type="text"
                value={config.bankTransfer.bankName}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    bankTransfer: { ...prev.bankTransfer, bankName: e.target.value },
                  }))
                }
                placeholder="Enter your bank name"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-black text-slate-700 mb-1">Account Holder Name *</label>
              <input
                type="text"
                value={config.bankTransfer.accountHolder}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    bankTransfer: { ...prev.bankTransfer, accountHolder: e.target.value },
                  }))
                }
                placeholder="Name on bank account"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-black text-slate-700 mb-1">Account Number *</label>
              <input
                type="text"
                value={config.bankTransfer.accountNumber}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    bankTransfer: { ...prev.bankTransfer, accountNumber: e.target.value },
                  }))
                }
                placeholder="Your account number"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-black text-slate-700 mb-1">Branch Code (Optional)</label>
              <input
                type="text"
                value={config.bankTransfer.branchCode}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    bankTransfer: { ...prev.bankTransfer, branchCode: e.target.value },
                  }))
                }
                placeholder="e.g. branch or sort code"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-black text-slate-700 mb-1">Additional Payment Instructions</label>
              <textarea
                rows={2}
                value={config.bankTransfer.instructions}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    bankTransfer: { ...prev.bankTransfer, instructions: e.target.value },
                  }))
                }
                placeholder="e.g. Use your order number as payment reference"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-900"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. SHOP2SHOP */}
      <div
        className={`p-5 rounded-2xl border transition-all space-y-4 ${
          config.shop2shop.enabled ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                config.shop2shop.enabled ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">2. Shop2Shop</h3>
              <p className="text-[11px] text-slate-500">Accept payments through your Shop2Shop account reference.</p>
            </div>
          </div>
          <ToggleSwitch
            label="Enable Shop2Shop"
            checked={config.shop2shop.enabled}
            onChange={() =>
              updateConfig((prev) => ({
                ...prev,
                shop2shop: { ...prev.shop2shop, enabled: !prev.shop2shop.enabled },
              }))
            }
          />
        </div>

        {config.shop2shop.enabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-emerald-200/60 text-xs">
            <div>
              <label className="block font-black text-slate-700 mb-1">Shop2Shop Payment Number / Reference *</label>
              <input
                type="text"
                value={config.shop2shop.referenceNumber}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    shop2shop: { ...prev.shop2shop, referenceNumber: e.target.value },
                  }))
                }
                placeholder="Your Shop2Shop number or account reference"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-black text-slate-700 mb-1">Account Holder / Recipient Name</label>
              <input
                type="text"
                value={config.shop2shop.recipientName}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    shop2shop: { ...prev.shop2shop, recipientName: e.target.value },
                  }))
                }
                placeholder="Recipient name"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-black text-slate-700 mb-1">Payment Instructions</label>
              <textarea
                rows={2}
                value={config.shop2shop.instructions}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    shop2shop: { ...prev.shop2shop, instructions: e.target.value },
                  }))
                }
                placeholder="Instructions for customers paying via Shop2Shop"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-900"
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. KAZANG */}
      <div
        className={`p-5 rounded-2xl border transition-all space-y-4 ${
          config.kazang.enabled ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                config.kazang.enabled ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">3. Kazang</h3>
              <p className="text-[11px] text-slate-500">Accept payments via your Kazang number or terminal reference.</p>
            </div>
          </div>
          <ToggleSwitch
            label="Enable Kazang"
            checked={config.kazang.enabled}
            onChange={() =>
              updateConfig((prev) => ({
                ...prev,
                kazang: { ...prev.kazang, enabled: !prev.kazang.enabled },
              }))
            }
          />
        </div>

        {config.kazang.enabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-emerald-200/60 text-xs">
            <div>
              <label className="block font-black text-slate-700 mb-1">Kazang Payment Number / Reference *</label>
              <input
                type="text"
                value={config.kazang.referenceNumber}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    kazang: { ...prev.kazang, referenceNumber: e.target.value },
                  }))
                }
                placeholder="Your Kazang payment number or reference"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-black text-slate-700 mb-1">Recipient Name</label>
              <input
                type="text"
                value={config.kazang.recipientName}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    kazang: { ...prev.kazang, recipientName: e.target.value },
                  }))
                }
                placeholder="Recipient name"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-black text-slate-700 mb-1">Payment Instructions</label>
              <textarea
                rows={2}
                value={config.kazang.instructions}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    kazang: { ...prev.kazang, instructions: e.target.value },
                  }))
                }
                placeholder="Instructions for customers paying via Kazang"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-900"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4. FLASH / VOUCHER */}
      <div
        className={`p-5 rounded-2xl border transition-all space-y-4 ${
          config.flash.enabled ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                config.flash.enabled ? 'bg-yellow-500 text-slate-950' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">4. Flash / Voucher</h3>
              <p className="text-[11px] text-slate-500">Accept Flash payment references or voucher payments.</p>
            </div>
          </div>
          <ToggleSwitch
            label="Enable Flash / Voucher"
            checked={config.flash.enabled}
            onChange={() =>
              updateConfig((prev) => ({
                ...prev,
                flash: { ...prev.flash, enabled: !prev.flash.enabled },
              }))
            }
          />
        </div>

        {config.flash.enabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-emerald-200/60 text-xs">
            <div>
              <label className="block font-black text-slate-700 mb-1">Flash Reference / Voucher Info *</label>
              <input
                type="text"
                value={config.flash.referenceNumber}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    flash: { ...prev.flash, referenceNumber: e.target.value },
                  }))
                }
                placeholder="Flash terminal / payment reference"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block font-black text-slate-700 mb-1">Recipient Information</label>
              <input
                type="text"
                value={config.flash.recipientName}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    flash: { ...prev.flash, recipientName: e.target.value },
                  }))
                }
                placeholder="Recipient name or details"
                className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-black text-slate-700 mb-1">Payment Instructions</label>
              <textarea
                rows={2}
                value={config.flash.instructions}
                onChange={(e) =>
                  updateConfig((prev) => ({
                    ...prev,
                    flash: { ...prev.flash, instructions: e.target.value },
                  }))
                }
                placeholder="Voucher submission or Flash reference instructions"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-900"
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. CASH */}
      <div
        className={`p-5 rounded-2xl border transition-all space-y-4 ${
          config.cash.enabled ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                config.cash.enabled ? 'bg-slate-900 text-emerald-400' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">5. Cash Payment</h3>
              <p className="text-[11px] text-slate-500">Allow cash on collection and/or cash on delivery.</p>
            </div>
          </div>
          <ToggleSwitch
            label="Enable Cash"
            checked={config.cash.enabled}
            onChange={() =>
              updateConfig((prev) => ({
                ...prev,
                cash: { ...prev.cash, enabled: !prev.cash.enabled },
              }))
            }
          />
        </div>

        {config.cash.enabled && (
          <div className="space-y-3 pt-2 border-t border-emerald-200/60 text-xs">
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.cash.allowCollection}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      cash: { ...prev.cash, allowCollection: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                Cash on Collection
              </label>
              <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.cash.allowDelivery}
                  onChange={(e) =>
                    updateConfig((prev) => ({
                      ...prev,
                      cash: { ...prev.cash, allowDelivery: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                Cash on Delivery
              </label>
            </div>
            <textarea
              rows={2}
              value={config.cash.instructions}
              onChange={(e) =>
                updateConfig((prev) => ({
                  ...prev,
                  cash: { ...prev.cash, instructions: e.target.value },
                }))
              }
              placeholder="Optional cash handling notes (e.g. exact change appreciated)"
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-900"
            />
          </div>
        )}
      </div>

      <div className="sticky bottom-3 z-20 p-4 rounded-2xl bg-white/95 backdrop-blur border border-slate-200 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div className="text-[11px] text-slate-600 font-medium space-y-0.5">
          <p>
            Bound strictly to your account ({ownerId || auth.currentUser?.uid || 'sign in required'}).
          </p>
          {savedAt && (
            <p className="text-emerald-700 font-bold">
              Last saved: {new Date(savedAt).toLocaleString()}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={saving || loading}
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-slate-950 hover:bg-emerald-600 text-white rounded-2xl text-xs font-black uppercase tracking-wide shadow-md transition-colors cursor-pointer disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving Payment Settings...' : 'Save Payment Settings'}</span>
        </button>
      </div>
    </form>
  );
};
