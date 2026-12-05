import React, { useState } from 'react';
import { 
  BookOpen, Search, Filter, ShieldCheck, ArrowDownRight, ArrowUpRight, 
  PlusCircle, RefreshCw, FileText, AlertCircle, CheckCircle2, History
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { LedgerEntry, LedgerEntryType } from '../../types';

export const AdminLedgerPanel: React.FC = () => {
  const { ledgerEntries = [], addLedgerEntry, adminRole, currentLocation } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);

  // New adjustment form state
  const [adjType, setAdjType] = useState<LedgerEntryType>('ADJUSTMENT');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjDescription, setAdjDescription] = useState('');
  const [adjEntityId, setAdjEntityId] = useState('');
  const [adjBusinessId, setAdjBusinessId] = useState('');

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safeEntries = ledgerEntries || [];

  const filteredEntries = safeEntries.filter(entry => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      entry.id.toLowerCase().includes(q) ||
      entry.transactionId.toLowerCase().includes(q) ||
      entry.description.toLowerCase().includes(q) ||
      (entry.businessName && entry.businessName.toLowerCase().includes(q)) ||
      (entry.businessId && entry.businessId.toLowerCase().includes(q));

    const matchesType = typeFilter === 'ALL' || entry.type === typeFilter;
    return matchesSearch && matchesType;
  });

  // Calculate totals
  const totalInflows = safeEntries
    .filter(e => e.amount > 0)
    .reduce((sum, e) => sum + e.amount, 0);

  const totalOutflows = safeEntries
    .filter(e => e.amount < 0)
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);

  const netBalance = totalInflows - totalOutflows;

  const handleCreateAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(adminRole)) {
      alert('Permission Denied: Only Super Admin or Finance Admin can create manual ledger adjustments.');
      return;
    }

    const num = parseFloat(adjAmount);
    if (isNaN(num) || num === 0) {
      alert('Please enter a non-zero adjustment amount (positive for credits, negative for debits).');
      return;
    }

    if (!adjDescription.trim()) {
      alert('Please enter an audit reason for the ledger adjustment.');
      return;
    }

    addLedgerEntry({
      transactionId: adjEntityId.trim() || `ADJ-${Date.now()}`,
      entityType: 'ADJUSTMENT',
      currency: currentLocation?.countryCode === 'ZA' ? 'ZAR' : 'USD',
      amount: num,
      type: adjType,
      status: 'CLEARED',
      description: `[Manual Adjustment] ${adjDescription.trim()}`,
      businessId: adjBusinessId.trim() || undefined,
      isReversal: false
    });

    setIsAdjustmentModalOpen(false);
    setAdjAmount('');
    setAdjDescription('');
    setAdjEntityId('');
    setAdjBusinessId('');
  };

  const getTypeBadge = (type: LedgerEntryType) => {
    switch (type) {
      case 'CUSTOMER_PAYMENT':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800">CUSTOMER PAYMENT</span>;
      case 'BUSINESS_SALE':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800">BUSINESS SALE</span>;
      case 'PLATFORM_FEE':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-sky-100 text-sky-800">PLATFORM FEE</span>;
      case 'DELIVERY_FEE':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-teal-100 text-teal-800">DELIVERY CHARGE</span>;
      case 'RIDER_EARNING':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-indigo-100 text-indigo-800">RIDER EARNING</span>;
      case 'REFUND':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-rose-100 text-rose-800">REFUND</span>;
      case 'SETTLEMENT':
      case 'PAYOUT':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-purple-100 text-purple-800">PAYOUT / SETTLEMENT</span>;
      case 'ADJUSTMENT':
      default:
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-slate-200 text-slate-800">ADJUSTMENT</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <ArrowDownRight className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Credits (Inflows)</span>
          </div>
          <p className="text-2xl font-black text-slate-900">
            {currencySymbol}{totalInflows.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Customer payments & platform commission collections</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600 mb-1">
            <ArrowUpRight className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Debits (Outflows)</span>
          </div>
          <p className="text-2xl font-black text-slate-900">
            {currencySymbol}{totalOutflows.toFixed(2)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Merchant payables, rider disbursements & refunds</p>
        </div>

        <div className="bg-slate-900 text-white p-5 rounded-3xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Ledger Book Balance</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-black text-emerald-400 mt-1">
              {currencySymbol}{netBalance.toFixed(2)}
            </p>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Immutable double-entry balance check</p>
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Central Financial Ledger</h2>
            <p className="text-xs text-slate-500 font-medium">
              Permanent audit journal tracking every cent entering or leaving the platform
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAdjustmentModalOpen(true)}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Manual Adjustment
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search ledger entry ID, order ID, description, business..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Transaction Categories</option>
              <option value="CUSTOMER_PAYMENT">Customer Payments (+)</option>
              <option value="BUSINESS_SALE">Business Sales Payable (-)</option>
              <option value="PLATFORM_FEE">Platform Fees (+)</option>
              <option value="DELIVERY_FEE">Delivery Fees</option>
              <option value="RIDER_EARNING">Rider Earnings (-)</option>
              <option value="REFUND">Refunds (-)</option>
              <option value="SETTLEMENT">Settlement Payouts (-)</option>
              <option value="ADJUSTMENT">Manual Adjustments</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredEntries.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30 text-slate-400" />
            <p className="font-bold text-base text-slate-700">No data available yet.</p>
            <p className="text-xs text-slate-400 mt-1">Double-entry ledger transactions post here automatically.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Ledger ID</th>
                  <th className="py-3.5 px-4">Source Transaction</th>
                  <th className="py-3.5 px-4">Category / Type</th>
                  <th className="py-3.5 px-4">Description & Audit Trail</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Posted Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                {filteredEntries.map((e) => {
                  const isPositive = e.amount > 0;
                  return (
                    <tr key={e.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {e.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-slate-800">{e.transactionId}</span>
                        <div className="text-[10px] text-slate-400 uppercase font-black">{e.entityType}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        {getTypeBadge(e.type)}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="text-slate-800 font-semibold truncate" title={e.description}>
                          {e.description}
                        </p>
                        {e.businessName && (
                          <p className="text-[11px] text-slate-400 truncate">Merchant: {e.businessName}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-black text-sm">
                        <span className={isPositive ? 'text-emerald-600' : 'text-slate-900'}>
                          {isPositive ? '+' : ''}{e.currency} {e.amount.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                          {e.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {new Date(e.createdAt).toLocaleDateString()}<br/>
                        {new Date(e.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Manual Ledger Adjustment */}
      {isAdjustmentModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-slate-900" />
                <h3 className="font-black text-lg text-slate-900">Post Ledger Adjustment</h3>
              </div>
              <button onClick={() => setIsAdjustmentModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs">
              <p className="font-bold mb-0.5">Immutable Accounting Notice</p>
              <p>Historical records cannot be deleted. This adjustment will create a new immutable offsetting journal entry with your user ID stamped in the audit trail.</p>
            </div>

            <form onSubmit={handleCreateAdjustment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Entry Category</label>
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value as LedgerEntryType)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="ADJUSTMENT">Manual Balancing Adjustment</option>
                  <option value="PLATFORM_FEE">Fee Correction</option>
                  <option value="REFUND">Customer Refund Correction</option>
                  <option value="BUSINESS_SALE">Merchant Balance Adjustment</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Adjustment Amount (Use - for Debit, + for Credit) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. -50.00 or 120.50"
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Related Transaction or Order ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. ord-101 or pay-101"
                  value={adjEntityId}
                  onChange={(e) => setAdjEntityId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Audit Reason / Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Detailed justification for manual balance intervention..."
                  value={adjDescription}
                  onChange={(e) => setAdjDescription(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAdjustmentModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow transition-colors"
                >
                  Post Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
