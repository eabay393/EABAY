import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Globe2, FileText, CheckCircle2, Clock, 
  Search, AlertTriangle, ArrowRight, DollarSign, Filter,
  Building2, Plane, Scale, Check, X, Plus, Sparkles, Award,
  ShieldCheck, Lock, Store
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { 
  disputeService, 
  TARIFF_CATALOG 
} from '../lib/compliance/disputeService';
import { DisputeCase, CrossBorderShipmentDeclaration } from '../types';

export const ComplianceAndDisputesView: React.FC = () => {
  const { activeTab, setActiveTab, user } = useAppStore();
  const [activeModule, setActiveModule] = useState<'terms' | 'disputes' | 'customs'>(() => 
    activeTab === 'customs' ? 'customs' : (activeTab === 'disputes' ? 'disputes' : 'terms')
  );

  useEffect(() => {
    if (activeTab === 'customs') {
      setActiveModule('customs');
    } else if (activeTab === 'disputes') {
      setActiveModule('disputes');
    } else if (activeTab === 'compliance' || activeTab === 'terms') {
      setActiveModule('terms');
    }
  }, [activeTab]);

  // P34 Dispute State
  const [disputes, setDisputes] = useState<DisputeCase[]>(() => disputeService.getDisputes());
  const [selectedDispute, setSelectedDispute] = useState<DisputeCase | null>(disputes[0] || null);
  const [showFileModal, setShowFileModal] = useState(false);
  const [orderNumberInput, setOrderNumberInput] = useState('');
  const [disputeTypeInput, setDisputeTypeInput] = useState<DisputeCase['type']>('ORDER_MISSING_ITEMS');
  const [claimAmountInput, setClaimAmountInput] = useState('15.00');
  const [descriptionInput, setDescriptionInput] = useState('');

  // P35 Customs State
  const [declarations, setDeclarations] = useState<CrossBorderShipmentDeclaration[]>(() => disputeService.getDeclarations());
  const [hsSearchQuery, setHsSearchQuery] = useState('');
  const [calcValue, setCalcValue] = useState('200');
  const [selectedHsCode, setSelectedHsCode] = useState(TARIFF_CATALOG[0].hsCode);

  const selectedTariff = TARIFF_CATALOG.find(t => t.hsCode === selectedHsCode) || TARIFF_CATALOG[0];
  const calculatedDuty = (parseFloat(calcValue || '0') * (selectedTariff.dutyRatePercent / 100)).toFixed(2);
  const calculatedVat = ((parseFloat(calcValue || '0') + parseFloat(calculatedDuty)) * (selectedTariff.vatRatePercent / 100)).toFixed(2);
  const totalLandedTax = (parseFloat(calculatedDuty) + parseFloat(calculatedVat)).toFixed(2);

  const handleCreateDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumberInput.trim() || !descriptionInput.trim()) return;

    const newCase = disputeService.fileDispute({
      orderNumber: orderNumberInput.trim(),
      type: disputeTypeInput,
      claimAmount: parseFloat(claimAmountInput) || 10,
      description: descriptionInput.trim(),
      merchantName: 'Mama Put Kitchen'
    });

    const updated = disputeService.getDisputes();
    setDisputes(updated);
    setSelectedDispute(newCase);
    setShowFileModal(false);
    setOrderNumberInput('');
    setDescriptionInput('');
  };

  const handleResolve = (resolution: 'REFUND' | 'REJECT') => {
    if (!selectedDispute) return;
    disputeService.resolveDispute(selectedDispute.id, resolution);
    const updated = disputeService.getDisputes();
    setDisputes(updated);
    setSelectedDispute(updated.find(d => d.id === selectedDispute.id) || null);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Banner */}
      <div className="bg-[#0F172A] text-white pt-10 pb-16 px-4 shadow-xl border-b border-slate-800">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-emerald-400 font-black text-xs uppercase tracking-wider flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" /> Platform Governance & Legal
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs font-bold">Terms, Arbitration & Cross-Border Logistics</span>
              </div>
              <h1 className="text-3xl font-black font-display text-white">
                Terms, Compliance & Dispute Tribunal
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm font-medium max-w-xl">
                Official terms of service, grassroots street vendor protection, dispute arbitration, and cross-border customs declarations.
              </p>
            </div>

            {/* Module Switcher */}
            <div className="flex bg-slate-800 p-1.5 rounded-2xl border border-slate-700/80 self-start sm:self-center flex-wrap gap-1">
              <button
                onClick={() => setActiveModule('terms')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeModule === 'terms' ? 'bg-emerald-500 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" /> Terms & Guidelines
              </button>
              <button
                onClick={() => setActiveModule('disputes')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeModule === 'disputes' ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                <ShieldAlert className="w-4 h-4" /> Dispute Arbitration
              </button>
              <button
                onClick={() => setActiveModule('customs')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeModule === 'customs' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Globe2 className="w-4 h-4" /> Customs & Tariffs
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-8 space-y-8">

        {/* ==================================================== */}
        {/* MODULE 0: TERMS OF SERVICE & MERCHANT GUIDELINES */}
        {/* ==================================================== */}
        {activeModule === 'terms' && (
          <div className="space-y-6">
            {/* Platform Covenant Banner */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Official Platform Covenant
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-300">
                    Updated October 2026
                  </span>
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Official Legal Documentation • Sovereign Commerce
                </div>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white font-display mb-1.5">
                  EABAY Terms of Service & Community Guidelines
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
                  EABAY is an everyday on-demand marketplace platform built to elevate grassroots independent businesses, street cooks, neighborhood supermarkets, and express couriers across Africa. These terms govern the relationship between customers, merchants, logistics riders, and the platform.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 leading-relaxed flex items-start gap-3">
                <Store className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white mb-0.5">Grassroots Commerce & Street Vendor Empowerment</p>
                  <p className="text-slate-400">
                    EABAY was created with a direct mission: ensuring street-corner kitchens, market stalls, and independent shops enjoy the same advanced digital storefronts, order tracking, and bank integrations as massive conglomerates, without exorbitant commissions.
                  </p>
                </div>
              </div>
            </div>

            {/* Terms Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Card 1: Consumer Order & Payment */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  1
                </div>
                <h3 className="text-base font-black text-slate-900">Direct Local Payments & Transparency</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Customers can pay using direct sovereign local rails: telebirr and CBE Birr in Ethiopia, Direct EFT and FNB eWallet in South Africa, M-Pesa in Kenya, or verified Cash On Delivery. No hidden card surcharges or undisclosed platform markups are ever permitted.
                </p>
                <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                  ✓ Instant bank reference verification protects both buyer and merchant against payment discrepancies.
                </div>
              </div>

              {/* Card 2: Food Safety & Genuine Goods */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  2
                </div>
                <h3 className="text-base font-black text-slate-900">Food Safety & Authentic Products</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  All registered kitchens, street food operators, and grocery vendors must maintain rigorous hygiene and food handling standards. Counterfeit electronics or expired produce result in immediate delisting and forfeiture of payout escrow.
                </p>
                <div className="text-[11px] font-bold text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                  ✓ Merchants must present valid trade registration or national identification upon onboarding.
                </div>
              </div>

              {/* Card 3: Courier Fulfillment & Delivery Times */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  3
                </div>
                <h3 className="text-base font-black text-slate-900">Express Delivery & Location Privacy</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Orders are dispatched via real-time courier matching. To safeguard customer privacy, customer phone numbers are masked through proxy channels, and precise GPS landmarks are permanently unlinked once the delivery confirmation code is scanned.
                </p>
                <div className="text-[11px] font-bold text-blue-700 bg-blue-50 p-2.5 rounded-xl border border-blue-100">
                  ✓ 30-minute standard target for prepared meals and express neighborhood parcels.
                </div>
              </div>

              {/* Card 4: Dispute Guarantees & Refunds */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                  4
                </div>
                <h3 className="text-base font-black text-slate-900">100% Refund & Dispute Guarantee</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  In case of missing dishes, incorrect order fulfillment, damaged merchandise, or rider non-delivery, customers can submit a dispute with photo evidence. Our independent arbitration tribunal reviews cases within 2 hours with instant wallet or bank refunds.
                </p>
                <div className="text-[11px] font-bold text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
                  ✓ Zero-risk buyer protection backed by EABAY Merchant Escrow Guarantee.
                </div>
              </div>

            </div>

            {/* Merchant Covenant */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-lg font-black text-slate-900 font-display">Merchant & Partner Covenant</h3>
              <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                <p>
                  Every merchant registered on EABAY operates as an independent business owner. EABAY does not dictate merchant retail pricing, menu selections, or operational hours. Merchants retain full ownership of their brand identity, photos, customer WhatsApp order channels, and payout banking accounts.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Direct Daily Payouts</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> In-Store QR Linking</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> WhatsApp Slip Integration</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Zero Platform Lock-in</span>
                </div>
              </div>
            </div>

            {/* Legal Architecture & Ownership Footer */}
            <div className="p-5 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">Intellectual Property & Platform Governance</span>
                <span className="text-[10px] text-slate-400">Proprietary Architecture</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                EABAY platform systems, design frameworks, multi-currency routing engine, and software architecture are operated and administered by the EABAY Application Administrator. All rights reserved © 2026 EABAY.
              </p>
            </div>
          </div>
        )}
        {/* ==================================================== */}
        {activeModule === 'disputes' && (
          <div className="space-y-6">
            
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">EABAY Buyer & Merchant Protection</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Independent claims tribunal reviewing delivery evidence, photographic proofs, and chargebacks.
                </p>
              </div>

              <button
                onClick={() => setShowFileModal(true)}
                className="px-5 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-md transition-all active:scale-95"
              >
                <Plus className="w-4 h-4 text-emerald-400" /> File New Dispute
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Disputes Queue */}
              <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  Dispute Registry ({disputes.length})
                </h4>

                <div className="space-y-2.5">
                  {disputes.map((c) => {
                    const isSelected = selectedDispute?.id === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedDispute(c)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'border-rose-500 bg-rose-50/40 shadow-xs' 
                            : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[11px] font-bold text-slate-500">{c.caseNumber}</span>
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            c.status === 'RESOLVED_REFUND'
                              ? 'bg-emerald-100 text-emerald-800'
                              : c.status === 'INVESTIGATING'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-700'
                          }`}>
                            {c.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h5 className="text-xs font-black text-slate-900 truncate">
                          {c.type.replace(/_/g, ' ')}
                        </h5>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                          Order: {c.orderNumber} • ${c.claimAmount.toFixed(2)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Case Details View */}
              {selectedDispute && (
                <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
                  <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-black text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-md">
                          {selectedDispute.caseNumber}
                        </span>
                        <span className="text-xs font-bold text-slate-400">
                          Filed {new Date(selectedDispute.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900">
                        {selectedDispute.type.replace(/_/g, ' ')}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Order #{selectedDispute.orderNumber} • Merchant: <strong className="text-slate-800">{selectedDispute.merchantName}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">Claim Amount</span>
                      <span className="text-xl font-black text-rose-600">${selectedDispute.claimAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Claim Description */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-700 space-y-1">
                    <span className="font-black text-slate-900 block mb-1">Customer Statement:</span>
                    <p className="leading-relaxed">{selectedDispute.description}</p>
                  </div>

                  {/* Resolution Banner */}
                  {selectedDispute.resolutionSummary && (
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                      <div className="flex items-center gap-1.5 font-black text-emerald-950">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Arbitration Ruling Confirmed
                      </div>
                      <p>{selectedDispute.resolutionSummary}</p>
                    </div>
                  )}

                  {/* Actions for Open/Investigating Disputes */}
                  {selectedDispute.status === 'INVESTIGATING' || selectedDispute.status === 'OPEN' ? (
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        onClick={() => handleResolve('REFUND')}
                        className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-xs font-black shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" /> Grant Full Refund (${selectedDispute.claimAmount.toFixed(2)})
                      </button>
                      <button
                        onClick={() => handleResolve('REJECT')}
                        className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-black transition-colors"
                      >
                        Decline Claim
                      </button>
                    </div>
                  ) : null}
                </div>
              )}

            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* MODULE 2: CROSS-BORDER TRADE & TARIFF ENGINE */}
        {/* ==================================================== */}
        {activeModule === 'customs' && (
          <div className="space-y-6">
            
            {/* Tariff Duty Calculator */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-black text-slate-900">Harmonized Tariff (HS Code) Calculator</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Calculate landed import duties, cross-border VAT, and automated commercial export declarations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-black text-slate-700 mb-1.5 block">Select Product Category (HS Code)</label>
                  <select
                    value={selectedHsCode}
                    onChange={(e) => setSelectedHsCode(e.target.value)}
                    className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {TARIFF_CATALOG.map((t) => (
                      <option key={t.hsCode} value={t.hsCode}>
                        {t.hsCode} • {t.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black text-slate-700 mb-1.5 block">Declared Consignment Value ($ USD)</label>
                  <input
                    type="number"
                    value={calcValue}
                    onChange={(e) => setCalcValue(e.target.value)}
                    className="w-full p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase text-blue-700 block">Total Landed Tax & Duty</span>
                    <span className="text-2xl font-black text-blue-950">${totalLandedTax}</span>
                    <span className="text-[10px] text-blue-700 block mt-0.5">
                      Duty: ${calculatedDuty} ({selectedTariff.dutyRatePercent}%) • VAT: ${calculatedVat} ({selectedTariff.vatRatePercent}%)
                    </span>
                  </div>
                  <Plane className="w-8 h-8 text-blue-400" />
                </div>
              </div>
            </div>

            {/* International Declarations Registry */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-black text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Active Customs Filings ({declarations.length})
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-400 font-black uppercase text-[10px] border-b border-slate-100">
                    <tr>
                      <th className="p-3">Filing No.</th>
                      <th className="p-3">Route</th>
                      <th className="p-3">Tariff Code</th>
                      <th className="p-3">Value</th>
                      <th className="p-3">Duty + VAT</th>
                      <th className="p-3">Customs Clearance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {declarations.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3 font-mono font-bold text-slate-900">{d.declarationNumber}</td>
                        <td className="p-3">
                          {d.exportCountry} <span className="text-slate-400">➔</span> {d.importCountry}
                        </td>
                        <td className="p-3 font-mono">{d.tariffCode}</td>
                        <td className="p-3 font-bold">${d.declaredValue.toFixed(2)}</td>
                        <td className="p-3 text-slate-900 font-bold">${(d.dutyAmount + d.vatAmount).toFixed(2)}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            d.customsStatus === 'CLEARED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {d.customsStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Modal: File New Dispute */}
      {showFileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 space-y-4">
            <h3 className="text-lg font-black text-slate-900">File Protection Claim</h3>
            <form onSubmit={handleCreateDispute} className="space-y-3">
              <div>
                <label className="text-xs font-black text-slate-700 mb-1 block">Order Number *</label>
                <input
                  type="text"
                  placeholder="e.g. EAB-2026-004419"
                  value={orderNumberInput}
                  onChange={(e) => setOrderNumberInput(e.target.value)}
                  className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 mb-1 block">Dispute Category</label>
                <select
                  value={disputeTypeInput}
                  onChange={(e) => setDisputeTypeInput(e.target.value as any)}
                  className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="ORDER_MISSING_ITEMS">Missing Items</option>
                  <option value="DAMAGED_GOODS">Damaged Goods in Transit</option>
                  <option value="FOOD_QUALITY">Food Quality / Incorrect Meal</option>
                  <option value="COURIER_NO_SHOW">Courier Never Arrived</option>
                  <option value="UNAUTHORIZED_CHARGE">Unauthorized Charge</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 mb-1 block">Claimed Refund Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={claimAmountInput}
                  onChange={(e) => setClaimAmountInput(e.target.value)}
                  className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-black text-slate-700 mb-1 block">Explain What Happened *</label>
                <textarea
                  rows={3}
                  placeholder="Please describe the issue in detail..."
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFileModal(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-colors"
                >
                  Submit Dispute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
