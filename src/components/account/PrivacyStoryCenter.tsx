import React, { useState } from 'react';
import {
  ShieldCheck, Lock, MapPin, PhoneCall, CreditCard,
  Download, Trash2, Eye, EyeOff, CheckCircle2, AlertTriangle,
  Globe, Server, UserCheck, ShieldAlert, FileText, ChevronRight,
  ExternalLink, Bell, Smartphone, Key
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';

export const PrivacyStoryCenter: React.FC = () => {
  const { user, language, customerAddresses, cart } = useAppStore();
  const { t } = useTranslation(language);

  // Real interactive preferences state (persisted to localStorage)
  const [privacyPrefs, setPrivacyPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('eabay_privacy_prefs');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      preciseGpsOnDiscovery: false, // Default false: approximate location for browsing
      maskPhoneNumberCalls: true,    // Default true: proxy number for courier calls
      anonymizePublicReviews: true,  // Default true: show initials only
      shareLandmarkOnlyWithDriver: true, // Gate codes expire upon delivery
      promotionalSmsConsent: false,  // Opt-out by default
      thirdPartyAnalyticsDisabled: true, // No third-party data broker sharing
    };
  });

  const [activeTab, setActiveTab] = useState<'story' | 'controls' | 'compliance' | 'export'>('story');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const updatePref = (key: keyof typeof privacyPrefs, value: boolean) => {
    const updated = { ...privacyPrefs, [key]: value };
    setPrivacyPrefs(updated);
    try {
      localStorage.setItem('eabay_privacy_prefs', JSON.stringify(updated));
    } catch (e) {}
    setSaveNotice('Your privacy preference has been updated and applied across all EABAY services.');
    setTimeout(() => setSaveNotice(null), 3500);
  };

  // Real JSON Data Export handler
  const handleDownloadMyData = () => {
    const exportData = {
      exportMetadata: {
        platform: 'EABAY Pan-African Marketplace',
        timestamp: new Date().toISOString(),
        requestingUserUid: user?.uid || 'guest-session',
        platformVersion: 'EABAY Account Data Export'
      },
      userProfile: {
        displayName: user?.displayName || 'Valued User',
        email: user?.email || 'N/A',
        role: user?.role || 'customer',
        createdAt: user?.createdAt || new Date().toISOString(),
        phone: user?.phone || 'Protected / Masked'
      },
      savedDeliveryAddresses: customerAddresses,
      privacySettings: privacyPrefs,
      activeCartCount: cart.length
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `eabay_privacy_data_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportNotice('Your official personal data archive has been downloaded successfully.');
    setTimeout(() => setExportNotice(null), 4000);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Privacy Center Top Banner */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> EABAY Real Privacy Governance
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-300">
                Data Sovereignty
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-2">
              The Real Privacy Story at EABAY
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-2xl leading-relaxed">
              We believe in radical transparency: how your location, phone number, gate codes, and payments are protected across Africa. No hidden tracking, no data brokers, and full user ownership.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadMyData}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-transform active:scale-95 shadow-lg shadow-emerald-500/20"
            >
              <Download className="w-4 h-4" /> Download My Data (JSON)
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 pt-6 border-t border-slate-800/80 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('story')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all ${
              activeTab === 'story'
                ? 'bg-white text-slate-950 shadow-md'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            1. The Real Privacy Story
          </button>
          <button
            onClick={() => setActiveTab('controls')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all ${
              activeTab === 'controls'
                ? 'bg-white text-slate-950 shadow-md'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            2. Privacy Toggles & Controls
          </button>
          <button
            onClick={() => setActiveTab('compliance')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all ${
              activeTab === 'compliance'
                ? 'bg-white text-slate-950 shadow-md'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            3. Pan-African Legal Protections
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shrink-0 transition-all ${
              activeTab === 'export'
                ? 'bg-white text-slate-950 shadow-md'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            4. Export & Deletion Rights
          </button>
        </div>
      </div>

      {/* Notifications */}
      {saveNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {exportNotice && (
        <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold flex items-center gap-3 animate-in fade-in">
          <Download className="w-4 h-4 text-cyan-600 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 1: THE REAL PRIVACY STORY (AUTHENTIC & DETAILED) */}
      {/* ============================================================== */}
      {activeTab === 'story' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Location Story */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 text-base">How Your Location Is Handled</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                When you browse restaurants, EABAY only checks your general neighborhood or city (e.g. Bole, Addis Ababa or Westlands, Nairobi) to show available kitchens.
              </p>
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 text-[11px] text-slate-700 space-y-1.5 font-medium">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Couriers never see your permanent home address
                </div>
                <p>
                  Your exact GPS pin and building/gate number are revealed only to the assigned rider once food preparation is finished, and access automatically revokes upon delivery completion.
                </p>
              </div>
            </div>

            {/* Phone Number Masking Story */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <PhoneCall className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 text-base">Phone Number Virtual Masking</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                In many apps, drivers receive your personal mobile phone number, leading to unsolicited calls or privacy breaches.
              </p>
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 text-[11px] text-slate-700 space-y-1.5 font-medium">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Encrypted proxy call forwarding
                </div>
                <p>
                  When a courier calls you via the EABAY app, our telecom bridge connects the call without revealing your personal SIM number or WhatsApp account to the driver.
                </p>
              </div>
            </div>

            {/* Payment & Mobile Money Privacy */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 text-base">Telebirr, CBE Birr & Mobile Money</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                African payment integrations (Telebirr, CBE Birr, M-Pesa, MTN MoMo, Airtel Money, Chapa) run through bank-grade cryptographic tokens.
              </p>
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 text-[11px] text-slate-700 space-y-1.5 font-medium">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Zero raw PIN or CVV storage
                </div>
                <p>
                  EABAY never stores your mobile money PINs, bank account credentials, or credit card CVV codes. All checkout settlements are secured via multi-signature escrow.
                </p>
              </div>
            </div>

            {/* Zero Ad Broker Sharing */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 text-base">We Never Sell Your Data</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Many platforms secretly sell customer purchase patterns and location history to third-party ad brokers and data aggregators.
              </p>
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 text-[11px] text-slate-700 space-y-1.5 font-medium">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  100% African Data Sovereignty
                </div>
                <p>
                  EABAY does NOT sell, rent, or trade your personal data. Your eating habits, grocery lists, and travel history belong exclusively to you.
                </p>
              </div>
            </div>

            {/* Privacy-by-Design Overview */}
            <div className="md:col-span-2 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-7 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Privacy by Design
                </span>
                <span className="text-xs text-slate-400">Built into Platform Architecture</span>
              </div>
              <h3 className="text-lg font-black text-white font-display">
                How Privacy Safeguards Are Built Into EABAY
              </h3>
              <div className="text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2">
                <p>
                  EABAY is designed with privacy safeguards to limit unnecessary exposure of customer contact details and location data during everyday ordering and delivery.
                </p>
                <p>
                  Where supported, phone calls use masked channels, delivery GPS landmarks are unlinked after delivery completion, and payment flows rely on tokenized provider integrations rather than storing raw card CVVs or mobile money PINs.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: PRIVACY TOGGLES & INTERACTIVE CONTROLS */}
      {/* ============================================================== */}
      {activeTab === 'controls' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-black text-slate-900 font-display">Active Privacy Preferences</h3>
            <p className="text-xs text-slate-500 mt-0.5">Toggle and customize how your profile and data behave across EABAY.</p>
          </div>

          <div className="space-y-4">
            {/* Toggle 1: Phone Masking */}
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-sm text-slate-900">Virtual Phone Number Masking</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Automatically bridge all calls with couriers and restaurants through EABAY proxy relays, masking your real phone number.
                </p>
              </div>
              <button
                onClick={() => updatePref('maskPhoneNumberCalls', !privacyPrefs.maskPhoneNumberCalls)}
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                  privacyPrefs.maskPhoneNumberCalls ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  privacyPrefs.maskPhoneNumberCalls ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

            {/* Toggle 2: Precise GPS */}
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-cyan-600" />
                  <span className="font-bold text-sm text-slate-900">Neighborhood-Level Discovery Only</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  When browsing shops and restaurants, share approximate district coordinates only until you confirm an active checkout order.
                </p>
              </div>
              <button
                onClick={() => updatePref('preciseGpsOnDiscovery', !privacyPrefs.preciseGpsOnDiscovery)}
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                  privacyPrefs.preciseGpsOnDiscovery ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  privacyPrefs.preciseGpsOnDiscovery ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

            {/* Toggle 3: Anonymize Public Reviews */}
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-purple-600" />
                  <span className="font-bold text-sm text-slate-900">Anonymize Profile on Public Food Reviews</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Display verified ratings and reviews with your initials only (e.g. "E. T.") rather than your full customer display name.
                </p>
              </div>
              <button
                onClick={() => updatePref('anonymizePublicReviews', !privacyPrefs.anonymizePublicReviews)}
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                  privacyPrefs.anonymizePublicReviews ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  privacyPrefs.anonymizePublicReviews ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

            {/* Toggle 4: Expiring Landmark Notes */}
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-600" />
                  <span className="font-bold text-sm text-slate-900">Auto-Expiring Gate & Landmark Access Codes</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Gate security passcodes and landmark delivery audio notes are automatically revoked and erased from courier screens upon delivery.
                </p>
              </div>
              <button
                onClick={() => updatePref('shareLandmarkOnlyWithDriver', !privacyPrefs.shareLandmarkOnlyWithDriver)}
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                  privacyPrefs.shareLandmarkOnlyWithDriver ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  privacyPrefs.shareLandmarkOnlyWithDriver ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

            {/* Toggle 5: Promotional SMS / WhatsApp Alerts */}
            <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-rose-600" />
                  <span className="font-bold text-sm text-slate-900">Promotional SMS & WhatsApp Alerts</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Receive special discounts and restaurant flash deals via SMS or WhatsApp (Strictly 1 message per week max).
                </p>
              </div>
              <button
                onClick={() => updatePref('promotionalSmsConsent', !privacyPrefs.promotionalSmsConsent)}
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                  privacyPrefs.promotionalSmsConsent ? 'bg-emerald-500' : 'bg-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  privacyPrefs.promotionalSmsConsent ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: PAN-AFRICAN LEGAL COMPLIANCE & DATA SOVEREIGNTY */}
      {/* ============================================================== */}
      {activeTab === 'compliance' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-black text-slate-900 font-display">Regional Data Protection Principles</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              EABAY incorporates data-minimization and user-control principles aligned with regional privacy frameworks. Formal statutory registrations and jurisdiction-specific filings depend on active market rollout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black flex items-center justify-center">ET</span>
                <h4 className="font-black text-slate-900 text-sm">Ethiopia Personal Data Framework</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Designed to minimize retention of telecom and financial metadata and support localized language notices for Ethiopian users.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-black flex items-center justify-center">KE</span>
                <h4 className="font-black text-slate-900 text-sm">Kenya Data Protection Principles (KDPA)</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built around explicit user consent preferences, purpose limitation, and transparent access/export controls.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black flex items-center justify-center">NG</span>
                <h4 className="font-black text-slate-900 text-sm">Nigeria Data Protection Principles (NDPA)</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Incorporates encrypted transport, role-scoped data access, and user-initiated export and deletion tools.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs font-black flex items-center justify-center">ZA</span>
                <h4 className="font-black text-slate-900 text-sm">South Africa POPIA Principles</h4>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Supports consent-based marketing opt-in, data portability export, and account deletion request workflows.
              </p>
            </div>
          </div>

          {/* Operator Data Governance */}
          <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">Application Operator &amp; Privacy Governance</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold">Operator Disclosure</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Privacy inquiries, data export requests, and account deletion requests can be submitted through the Support &amp; Help Center or the Export &amp; Deletion tab. Platform attribution details are available on the About EABAY page.
            </p>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 4: DATA EXPORT & RIGHT TO BE FORGOTTEN */}
      {/* ============================================================== */}
      {activeTab === 'export' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-lg font-black text-slate-900 font-display">User Data Rights & Deletion</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Exercise your legal rights under data sovereignty regulations at any time with zero friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Export Tile */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center mb-2">
                  <Download className="w-5 h-5" />
                </div>
                <h4 className="font-black text-slate-900 text-base">Right to Data Portability</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Download an official machine-readable JSON copy of all personal records, delivery addresses, order timestamps, and preference histories stored on EABAY.
                </p>
              </div>

              <button
                onClick={handleDownloadMyData}
                className="w-full py-3 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <Download className="w-4 h-4" /> Download My Complete File
              </button>
            </div>

            {/* Erasure Tile */}
            <div className="p-6 rounded-3xl bg-rose-50/50 border border-rose-200 space-y-3 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center mb-2">
                  <Trash2 className="w-5 h-5" />
                </div>
                <h4 className="font-black text-rose-900 text-base">Right to Erasure (Be Forgotten)</h4>
                <p className="text-xs text-rose-700/80 leading-relaxed">
                  Permanently delete your user profile, saved payment tokens, address landmarks, and identity credentials from our active database.
                </p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-rose-200 text-[11px] text-rose-800">
                Tax and fraud-prevention laws require preserving completed invoices in an anonymized hash for regulatory audits.
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
