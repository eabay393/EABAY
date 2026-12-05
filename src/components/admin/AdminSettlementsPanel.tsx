import React, { useState } from 'react';
import { 
  DollarSign, Search, Filter, CheckCircle2, Clock, XCircle, 
  ArrowUpRight, Building2, ShieldCheck, AlertCircle, Plus, Send
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SettlementRecord, SettlementStatus } from '../../types';
import { getAuthHeaders } from '../../lib/authHeaders';

export const AdminSettlementsPanel: React.FC = () => {
  const { 
    settlementRecords = [], 
    createSettlement, 
    updateSettlementStatus,
    restaurants = [],
    shops = [],
    orders = [],
    paymentRecords = [],
    adminRole,
    currentLocation 
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  
  // New Settlement Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedBusinessId, setSelectedBusinessId] = useState('');
  const [selectedPayoutMethod, setSelectedPayoutMethod] = useState<string>('BANK_TRANSFER');
  const [payoutNotes, setPayoutNotes] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);

  // Settlement Process Modal
  const [processingSettlement, setProcessingSettlement] = useState<SettlementRecord | null>(null);
  const [bankRefNumber, setBankRefNumber] = useState('');

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safeSettlements = settlementRecords || [];

  // Businesses list
  const allBusinesses = [
    ...restaurants.map(r => ({ id: r.id, name: r.name, type: 'RESTAURANT' })),
    ...shops.map(s => ({ 
      id: s.id, 
      name: s.name, 
      type: (s.isGroceryStore || s.storeType === 'GROCERY' || s.category?.toLowerCase() === 'groceries') ? 'GROCERY' : 'SHOP'
    }))
  ];

  // Filtered settlements
  const filteredSettlements = safeSettlements.filter(s => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      s.settlementNumber.toLowerCase().includes(q) ||
      s.businessName.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q) ||
      (s.referenceNumber && s.referenceNumber.toLowerCase().includes(q));

    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate pending balances per business from VERIFIED transactions
  const getBusinessFinancials = (bizId: string) => {
    const verifiedPayments = paymentRecords.filter(
      p => p.businessId === bizId && p.status === 'PAYMENT_VERIFIED'
    );

    const grossSales = verifiedPayments.reduce((sum, p) => sum + p.amount, 0);
    const platformFees = grossSales * 0.1; // 10% fee standard
    const refunds = 0; // Deductions
    const netAmount = Math.max(0, grossSales - platformFees - refunds);

    return {
      grossSales: Number(grossSales.toFixed(2)),
      platformFees: Number(platformFees.toFixed(2)),
      refunds: Number(refunds.toFixed(2)),
      netAmount: Number(netAmount.toFixed(2)),
      transactionCount: verifiedPayments.length
    };
  };

  const handleCreateSettlementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBusinessId) {
      alert('Please select a partner business.');
      return;
    }

    const business = allBusinesses.find(b => b.id === selectedBusinessId);
    if (!business) return;

    setIsCalculating(true);

    try {
      // Calculate securely via server backend using verified Firebase ID token
      const headers = await getAuthHeaders();
      const response = await fetch('/api/admin/settlements/calculate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          businessId: business.id,
          businessType: business.type,
          countryCode: currentLocation?.countryCode || 'ZA',
          currency: currentLocation?.countryCode === 'ZA' ? 'ZAR' : 'USD'
        })
      });

      const calcData = await response.json().catch(() => ({}));
      if (!response.ok) {
        alert(calcData.error || 'Permission denied: Server administrator authorization is required to calculate settlements.');
        setIsCalculating(false);
        return;
      }

      if (calcData.netAmount <= 0) {
        alert('No cleared pending balance found for this business to settle.');
        setIsCalculating(false);
        return;
      }

      createSettlement({
        businessId: business.id,
        businessName: business.name,
        businessType: business.type,
        periodStart: Date.now() - (7 * 24 * 60 * 60 * 1000),
        periodEnd: Date.now(),
        currency: currentLocation?.countryCode === 'ZA' ? 'ZAR' : 'USD',
        grossSales: calcData.grossSales,
        refunds: calcData.refunds,
        platformFees: calcData.platformFees,
        otherAdjustments: 0,
        netAmount: calcData.netAmount,
        payoutMethod: selectedPayoutMethod,
        status: 'PENDING'
      });

      setIsCreateModalOpen(false);
      setSelectedBusinessId('');
      setPayoutNotes('');
    } catch (err) {
      console.error('Error calculating settlement:', err);
      alert('Unable to reach server settlement verification endpoint.');
    } finally {
      setIsCalculating(false);
    }
  };

  const handleProcessPayout = (settlement: SettlementRecord) => {
    if (!['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(adminRole)) {
      alert('Permission Denied: Only Super Admin or Finance Admin can execute payouts.');
      return;
    }
    setProcessingSettlement(settlement);
  };

  const handleConfirmPayout = (status: 'PAID' | 'FAILED') => {
    if (!processingSettlement) return;

    if (status === 'PAID') {
      if (!bankRefNumber.trim()) {
        alert('Please enter a bank/gateway transaction reference number for audit verification.');
        return;
      }
      updateSettlementStatus(processingSettlement.id, 'PAID', undefined, bankRefNumber.trim());
    } else {
      const reason = prompt('Please provide reason for settlement failure:');
      if (!reason) return;
      updateSettlementStatus(processingSettlement.id, 'FAILED', reason);
    }

    setProcessingSettlement(null);
    setBankRefNumber('');
  };

  const getStatusBadge = (status: SettlementStatus) => {
    switch (status) {
      case 'PAID':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> PAID</span>;
      case 'PROCESSING':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-800 flex items-center gap-1"><Clock className="w-3 h-3" /> PROCESSING</span>;
      case 'PENDING':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 flex items-center gap-1"><Clock className="w-3 h-3" /> PENDING</span>;
      case 'FAILED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 flex items-center gap-1"><XCircle className="w-3 h-3" /> FAILED</span>;
      case 'ON_HOLD':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-800 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> ON HOLD</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-slate-200 text-slate-700">CANCELLED</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Merchant & Partner Settlements</h2>
            <p className="text-xs text-slate-500 font-medium">
              Server-calculated net payouts derived from verified ledger records
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow"
            >
              <Plus className="w-4 h-4" /> Generate Settlement Batch
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search settlement number, business name, reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Settlement Statuses</option>
              <option value="PENDING">Pending Approval</option>
              <option value="PROCESSING">Processing Transfer</option>
              <option value="PAID">Completed & Paid</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="FAILED">Transfer Failed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Settlements Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredSettlements.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-30 text-slate-400" />
            <p className="font-bold text-base text-slate-700">No data available yet.</p>
            <p className="text-xs text-slate-400 mt-1">Generated settlements will appear here for audit review and payout execution.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Settlement #</th>
                  <th className="py-3.5 px-4">Business Partner</th>
                  <th className="py-3.5 px-4">Period</th>
                  <th className="py-3.5 px-4 text-right">Gross Sales</th>
                  <th className="py-3.5 px-4 text-right">Platform Fee</th>
                  <th className="py-3.5 px-4 text-right">Net Payout</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                {filteredSettlements.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {s.settlementNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{s.businessName}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-black">{s.businessType}</div>
                    </td>
                    <td className="py-3.5 px-4 text-[11px] text-slate-500">
                      {new Date(s.periodStart).toLocaleDateString()} - {new Date(s.periodEnd).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-800">
                      {s.currency} {s.grossSales.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-sky-600">
                      -{s.currency} {s.platformFees.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-sm text-emerald-600">
                      {s.currency} {s.netAmount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] font-bold text-slate-600">{s.payoutMethod}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(s.status)}
                      {s.referenceNumber && (
                        <p className="font-mono text-[10px] text-slate-400 mt-0.5 truncate">Ref: {s.referenceNumber}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {['PENDING', 'PROCESSING'].includes(s.status) && (
                        <button
                          onClick={() => handleProcessPayout(s)}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors"
                        >
                          Execute Payout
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

      {/* Modal: Generate Settlement */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-slate-900">Generate Business Settlement</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateSettlementSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Partner Business</label>
                <select
                  required
                  value={selectedBusinessId}
                  onChange={(e) => setSelectedBusinessId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">-- Choose Restaurant or Shop --</option>
                  {allBusinesses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.type})
                    </option>
                  ))}
                </select>
              </div>

              {selectedBusinessId && (
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Cleared Gross Sales:</span>
                    <span className="font-bold text-slate-900">{currencySymbol}{getBusinessFinancials(selectedBusinessId).grossSales}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Platform Commission (10%):</span>
                    <span className="font-bold text-sky-600">-{currencySymbol}{getBusinessFinancials(selectedBusinessId).platformFees}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200 font-black text-slate-900">
                    <span>Net Payable Balance:</span>
                    <span className="text-emerald-600">{currencySymbol}{getBusinessFinancials(selectedBusinessId).netAmount}</span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Disbursement Channel</label>
                <select
                  value={selectedPayoutMethod}
                  onChange={(e) => setSelectedPayoutMethod(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="BANK_TRANSFER">Direct Electronic Bank Transfer (EFT)</option>
                  <option value="PAYFAST">PayFast Payout Split</option>
                  <option value="MOBILE_MONEY">Mobile Money (Telebirr / M-Pesa)</option>
                  <option value="CASH">Cash Settlement Voucher</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Audit Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Regular weekly settlement cycle..."
                  value={payoutNotes}
                  onChange={(e) => setPayoutNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCalculating}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-colors disabled:opacity-50"
                >
                  {isCalculating ? 'Computing Ledger...' : 'Generate Settlement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Process Payout Execution */}
      {processingSettlement && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-slate-900">Execute Settlement Payout</h3>
              <button onClick={() => setProcessingSettlement(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 text-xs space-y-1 text-emerald-950">
              <p><strong>Settlement:</strong> {processingSettlement.settlementNumber}</p>
              <p><strong>Partner:</strong> {processingSettlement.businessName}</p>
              <p><strong>Amount:</strong> <span className="font-black text-base text-emerald-700">{processingSettlement.currency} {processingSettlement.netAmount.toFixed(2)}</span></p>
              <p><strong>Method:</strong> {processingSettlement.payoutMethod}</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bank / Gateway Transaction Reference <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EFT-20260921-98712"
                  value={bankRefNumber}
                  onChange={(e) => setBankRefNumber(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleConfirmPayout('FAILED')}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl transition-colors"
                >
                  Mark as Failed
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setProcessingSettlement(null)}
                    className="px-3.5 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmPayout('PAID')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition-colors"
                  >
                    Confirm Paid
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
