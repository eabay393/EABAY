import React, { useState, useEffect } from 'react';
import { 
  Save, CheckCircle2, AlertCircle, Globe, Building2, 
  Smartphone, MessageSquare, CreditCard, ShieldCheck, Check
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { getAvailableProvidersForCountry, AFRICAN_MARKETS, getAfricanCountryMarket } from '../../lib/paymentRegistry';
import { BusinessPaymentMethod } from '../../types';
import { db } from '../../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

export const PaymentSettings: React.FC = () => {
  const { currentLocation, user, restaurants, updateRestaurant } = useAppStore();
  
  // Scoped strictly to active user's restaurant
  const currentRestaurant = restaurants?.find(
    (r) =>
      r.ownerId === user?.uid ||
      (user?.email && r.email && r.email.toLowerCase() === user.email.toLowerCase())
  );
  
  const [selectedCountry, setSelectedCountry] = useState<string>(
    currentRestaurant?.countryCode || currentLocation?.countryCode || 'ZA'
  );
  const market = getAfricanCountryMarket(selectedCountry);
  const availableProviders = getAvailableProvidersForCountry(selectedCountry);

  // Bank Account & Payout Info
  const [bankName, setBankName] = useState(
    currentRestaurant?.paymentSettings?.bankTransferDetails?.bankName || 
    (currentRestaurant?.paymentSettings as any)?.bankName || 
    'First National Bank (FNB)'
  );
  const [accountNumber, setAccountNumber] = useState(
    currentRestaurant?.paymentSettings?.bankTransferDetails?.accountNumber || 
    (currentRestaurant?.paymentSettings as any)?.accountNumber || 
    ''
  );
  const [accountHolder, setAccountHolder] = useState(
    currentRestaurant?.paymentSettings?.bankTransferDetails?.accountName || 
    currentRestaurant?.ownerName || 
    currentRestaurant?.name || 
    'Merchant Account Holder'
  );
  const [branchCode, setBranchCode] = useState(
    currentRestaurant?.paymentSettings?.bankTransferDetails?.branch || 
    (currentRestaurant?.paymentSettings as any)?.branchCode || 
    ''
  );

  // WhatsApp Lines
  const [orderWhatsapp, setOrderWhatsapp] = useState(
    currentRestaurant?.orderWhatsapp || 
    currentRestaurant?.whatsapp || 
    ''
  );
  const [slipWhatsapp, setSlipWhatsapp] = useState(
    currentRestaurant?.paymentSettings?.whatsapp || 
    currentRestaurant?.customerSupportWhatsapp || 
    ''
  );

  // Payment Methods
  const [paymentMethods, setPaymentMethods] = useState<BusinessPaymentMethod[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Initialize payment methods from store
  useEffect(() => {
    if (currentRestaurant?.paymentSettings?.acceptedMethods) {
      setPaymentMethods(currentRestaurant.paymentSettings.acceptedMethods);
    } else {
      // Default initial methods focused on direct transfer & COD for launch
      setPaymentMethods([
        {
          id: 'pm-online',
          providerId: selectedCountry === 'ET' ? 'telebirr' : (selectedCountry === 'KE' ? 'mpesa' : 'bank_transfer'),
          name: selectedCountry === 'ET' ? 'Telebirr Mobile Money' : (selectedCountry === 'KE' ? 'M-Pesa Direct Till' : 'Direct Bank Transfer / EFT'),
          type: selectedCountry === 'ET' || selectedCountry === 'KE' ? 'mobile_money' : 'bank_transfer',
          isActive: true,
          accountNumber,
          bankName,
          accountHolder,
          branchCode,
          whatsapp: slipWhatsapp
        },
        {
          id: 'pm-bank',
          providerId: selectedCountry === 'ET' ? 'cbe_birr' : (selectedCountry === 'ZA' ? 'fnb' : 'bank_transfer'),
          name: selectedCountry === 'ET' ? 'Commercial Bank of Ethiopia (CBE)' : 'Bank Transfer / Instant EFT',
          type: 'bank_transfer',
          isActive: true,
          accountNumber,
          bankName,
          accountHolder,
          branchCode,
          whatsapp: slipWhatsapp
        },
        {
          id: 'pm-cash',
          providerId: 'cash_on_delivery',
          name: 'Cash on Delivery / Pickup',
          type: 'cash',
          isActive: true
        }
      ]);
    }
  }, [currentRestaurant, selectedCountry]);

  const handleToggleProvider = (providerId: string) => {
    setPaymentMethods(prev => {
      const existing = prev.find(p => p.providerId === providerId);
      if (existing) {
        return prev.map(p => p.providerId === providerId ? { ...p, isActive: !p.isActive } : p);
      }
      return [...prev, { 
        providerId, 
        isActive: true, 
        accountNumber, 
        bankName, 
        accountHolder, 
        branchCode, 
        whatsapp: slipWhatsapp 
      }];
    });
  };

  const handleChange = (providerId: string, field: keyof BusinessPaymentMethod, value: string) => {
    setPaymentMethods(prev => {
      const existing = prev.find(p => p.providerId === providerId);
      if (existing) {
        return prev.map(p => p.providerId === providerId ? { ...p, [field]: value } : p);
      }
      return [...prev, { providerId, isActive: false, [field]: value }];
    });
  };

  const getMethodConfig = (providerId: string) => {
    return paymentMethods.find(p => p.providerId === providerId) || { providerId, isActive: false };
  };

  const handleSave = async () => {
    if (!currentRestaurant) return;
    setIsSaving(true);

    try {
      const updatedPaymentSettings = {
        ...currentRestaurant.paymentSettings,
        currency: currentRestaurant.paymentSettings?.currency || (selectedCountry === 'ET' ? 'ETB' : 'ZAR'),
        whatsapp: slipWhatsapp.trim(),
        orderWhatsapp: orderWhatsapp.trim(),
        customerSupportWhatsapp: slipWhatsapp.trim(),
        bankTransferDetails: {
          bankName: bankName.trim(),
          accountName: accountHolder.trim(),
          accountNumber: accountNumber.trim(),
          branch: branchCode.trim(),
          whatsapp: slipWhatsapp.trim()
        },
        acceptedMethods: paymentMethods
      };

      // 1. Update in-memory AppStore immediately
      updateRestaurant(currentRestaurant.id, {
        whatsapp: orderWhatsapp.trim(),
        orderWhatsapp: orderWhatsapp.trim(),
        customerSupportWhatsapp: slipWhatsapp.trim(),
        paymentSettings: updatedPaymentSettings
      });

      // 2. Sync to Firestore in resilient background call
      try {
        await setDoc(doc(db, 'restaurants', currentRestaurant.id), {
          whatsapp: orderWhatsapp.trim(),
          orderWhatsapp: orderWhatsapp.trim(),
          customerSupportWhatsapp: slipWhatsapp.trim(),
          paymentSettings: updatedPaymentSettings
        }, { merge: true });
      } catch (err) {
        console.warn('Firestore payment settings update note:', err);
      }

      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (err) {
      console.error('Save Payment Settings Error:', err);
      setIsSaving(false);
    }
  };

  if (!currentRestaurant) {
    return (
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-center space-y-3">
        <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
        <h3 className="text-base font-black text-slate-900">Register Your Restaurant First</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Complete your restaurant profile so payout bank details and WhatsApp slip lines bind strictly to your own store.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 space-y-8 animate-in fade-in">
      
      {/* Header Bar */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
          <div>
            <h2 className="text-2xl font-black text-slate-900 font-display">
              Payment Systems & WhatsApp Slip Verification
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Store: <strong className="text-slate-900">{currentRestaurant?.name || 'My Restaurant'}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 self-start sm:self-auto">
            <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-xs font-bold text-slate-600">Market:</span>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="bg-transparent text-xs font-black text-slate-800 outline-none cursor-pointer"
            >
              {Object.values(AFRICAN_MARKETS).map((m) => (
                <option key={m.code} value={m.code}>
                  {m.name} ({m.currencyCode} - {m.currencySymbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-slate-600 font-medium text-xs sm:text-sm leading-relaxed max-w-3xl">
          When customers order from your shop, they will see your registered bank details and are prompted to send their payment proof (deposit slip or transaction reference) directly to your WhatsApp line.
        </p>
      </div>

      {/* SECTION 1: BANK ACCOUNT & PAYOUT NUMBER */}
      <div className="p-6 bg-slate-50/70 rounded-3xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-sm">
              Primary Bank Account / Mobile Money Payout Details
            </h3>
            <p className="text-[11px] text-slate-500">
              Displayed to buyers during checkout when choosing Bank Transfer, Instant EFT, or Mobile Money
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-black text-slate-700 mb-1">
              Bank / Institution Name *
            </label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g. First National Bank (FNB), Commercial Bank of Ethiopia (CBE), Telebirr"
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block font-black text-slate-700 mb-1">
              Bank Account / Till / IBAN / Merchant Mobile Number *
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="e.g. 62839401923 or 1000293847192"
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block font-black text-slate-700 mb-1">
              Account Holder Full Legal Name *
            </label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Name on bank statement"
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block font-black text-slate-700 mb-1">
              Branch Code / SWIFT
            </label>
            <input
              type="text"
              value={branchCode}
              onChange={(e) => setBranchCode(e.target.value)}
              placeholder="e.g. 250655"
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: WHATSAPP ORDER & PAYMENT PROOF LINES */}
      <div className="p-6 bg-slate-50/70 rounded-3xl border border-slate-200 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/80">
          <div className="w-9 h-9 rounded-xl bg-green-100 text-green-700 flex items-center justify-center font-bold">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-sm">
              WhatsApp Ordering & Deposit Slip Receive Lines
            </h3>
            <p className="text-[11px] text-slate-500">
              Where buyers send their orders and upload bank/EFT deposit slips
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-black text-slate-700 mb-1">
              WhatsApp Direct Order Line *
            </label>
            <input
              type="tel"
              value={orderWhatsapp}
              onChange={(e) => setOrderWhatsapp(e.target.value)}
              placeholder="+27 82 000 0000"
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Used when customers click "Order via WhatsApp Direct"
            </span>
          </div>

          <div>
            <label className="block font-black text-slate-700 mb-1">
              WhatsApp Payment Proof Receive Line *
            </label>
            <input
              type="tel"
              value={slipWhatsapp}
              onChange={(e) => setSlipWhatsapp(e.target.value)}
              placeholder="+27 82 000 0000"
              className="w-full p-3 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Customers will be directed to this WhatsApp to send payment proof
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 3: ACCEPTED PAYMENT RAILS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-black text-slate-900">
              Accepted Customer Payment Systems
            </h3>
            <p className="text-xs text-slate-500">
              Toggle which direct-transfer and cash methods you accept for {market?.name || 'your market'}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black self-start sm:self-auto">
            Direct Store Transfer Active
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 font-medium">
          External online gateways (Chapa, Paystack, PayFast, Flutterwave, and online cards) are skipped during launch until post-launch merchant verification. Customers transfer directly to your store&apos;s bank or mobile money account above and send slips to your WhatsApp.
        </div>

        <div className="space-y-4">
          {availableProviders
            .filter(provider => provider.requiresProof || provider.type === 'CASH')
            .map(provider => {
            const config = getMethodConfig(provider.id);
            return (
              <div 
                key={provider.id} 
                className={`border rounded-2xl p-5 transition-all ${
                  config.isActive 
                    ? 'border-emerald-500 bg-emerald-50/15 shadow-2xs' 
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                      config.isActive ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                    }`}>
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{provider.name}</h4>
                      <p className="text-xs text-slate-500">{provider.description}</p>
                    </div>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={config.isActive} 
                      onChange={() => handleToggleProvider(provider.id)} 
                    />
                    <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>

                {config.isActive && (
                  <div className="pt-3 border-t border-slate-200/60 mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600">
                      Settles to: <strong className="text-slate-900">{bankName} ({accountNumber || 'Add account number above'})</strong>
                    </span>
                    <span className="text-emerald-700 font-bold">
                      Proof sent to WhatsApp: {slipWhatsapp || 'Add WhatsApp number above'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-8 py-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-2xl font-black text-xs transition-all shadow-md active:scale-98 disabled:opacity-70 cursor-pointer"
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save & Publish Payment Settings</span>
            </>
          )}
        </button>

        {saveSuccess && (
          <span className="flex items-center gap-2 text-emerald-600 font-bold text-xs animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            Payment systems and WhatsApp proof lines saved successfully!
          </span>
        )}
      </div>

    </div>
  );
};
