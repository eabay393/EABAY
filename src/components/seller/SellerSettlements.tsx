import React, { useState } from 'react';
import { DollarSign, ArrowUpRight, Clock, CheckCircle2, Building2, AlertCircle, Plus } from 'lucide-react';
import { Shop, SellerSettlement } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface SellerSettlementsProps {
  shop: Shop;
  settlements: SellerSettlement[];
  currencySymbol: string;
}

export const SellerSettlements: React.FC<SellerSettlementsProps> = ({
  shop,
  settlements,
  currencySymbol
}) => {
  const { addSellerSettlement, addAuditLog, user } = useAppStore();

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('100.00');

  const shopSettlements = settlements.filter(s => s.shopId === shop.id);

  const completedTotal = shopSettlements
    .filter(s => s.status === 'COMPLETED')
    .reduce((sum, s) => sum + (s.netPayout ?? (s.amount - (s.commissionFee || 0))), 0);

  const pendingTotal = shopSettlements
    .filter(s => s.status === 'PENDING' || s.status === 'PROCESSING')
    .reduce((sum, s) => sum + (s.netPayout ?? (s.amount - (s.commissionFee || 0))), 0);

  const handleRequestPayout = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(payoutAmount) || 0;
    if (amountNum <= 0) return;

    const commissionFee = amountNum * 0.05; // 5% marketplace commission
    const net = amountNum - commissionFee;

    const newSettlement: SellerSettlement = {
      id: `stl-${Date.now()}`,
      shopId: shop.id,
      shopName: shop.name,
      amount: amountNum,
      commissionFee,
      netPayout: net,
      status: 'PENDING',
      bankDetails: {
        bankName: shop.paymentSettings?.acceptedMethods?.[0]?.name || 'Bank Transfer',
        accountNumber: shop.paymentSettings?.acceptedMethods?.[0]?.accountNumber || 'Primary Store Account',
        accountHolder: shop.ownerName
      },
      requestedAt: Date.now()
    };

    addSellerSettlement(newSettlement);
    addAuditLog({
      action: 'CREATE',
      entityId: newSettlement.id,
      entityType: 'PAYMENT',
      performedBy: user?.uid || 'SELLER',
      performedByName: shop.name,
      details: `Settlement payout of ${currencySymbol}${amountNum.toFixed(2)} requested.`
    });

    setIsRequestModalOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Settlements & Payouts</h2>
          <p className="text-xs text-slate-500">
            Automated sales disbursement, platform fees, and merchant bank transfers.
          </p>
        </div>

        <button
          onClick={() => setIsRequestModalOpen(true)}
          className="px-4 py-2.5 bg-[#0F172A] hover:bg-emerald-600 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" /> Request Payout
        </button>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Settled</span>
          <h3 className="text-2xl font-black text-slate-900 mt-1 font-display">
            {currencySymbol}{completedTotal.toFixed(2)}
          </h3>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
            <CheckCircle2 className="w-3 h-3" /> Transferred to Bank
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Settlement</span>
          <h3 className="text-2xl font-black text-slate-900 mt-1 font-display">
            {currencySymbol}{pendingTotal.toFixed(2)}
          </h3>
          <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1 mt-1">
            <Clock className="w-3 h-3" /> In Processing
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Standard Payout Schedule</span>
          <h3 className="text-lg font-black text-slate-900 mt-1">
            Weekly (Mondays)
          </h3>
          <span className="text-[11px] font-medium text-slate-400 block mt-1">
            Direct Wire / Telebirr Escrow
          </span>
        </div>
      </div>

      {/* Settlements Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-4">
        <h3 className="text-sm font-black text-slate-900 font-display">Disbursement History</h3>

        {shopSettlements.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <DollarSign className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-bold text-slate-700">No Settlement History</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Approved payouts will appear here.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Settlement ID</th>
                  <th className="py-3 px-4">Gross Sales</th>
                  <th className="py-3 px-4">EABAY Fee (5%)</th>
                  <th className="py-3 px-4">Net Payout</th>
                  <th className="py-3 px-4">Bank Account</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shopSettlements.map(stl => (
                  <tr key={stl.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{stl.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{currencySymbol}{stl.amount.toFixed(2)}</td>
                    <td className="py-3 px-4 text-slate-500">-{currencySymbol}{stl.commissionFee.toFixed(2)}</td>
                    <td className="py-3 px-4 font-black text-emerald-600">{currencySymbol}{stl.netPayout.toFixed(2)}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {stl.bankDetails.bankName} (•••{stl.bankDetails.accountNumber.slice(-4)})
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        stl.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                        stl.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {stl.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">
                      {new Date(stl.requestedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* REQUEST PAYOUT MODAL */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-slate-900 font-display">Request Settlement Disbursement</h4>
            <p className="text-xs text-slate-500">
              Funds will be sent to your registered merchant account. Standard processing time is 24 business hours.
            </p>

            <form onSubmit={handleRequestPayout} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Payout Amount ({currencySymbol}) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="10"
                  required
                  value={payoutAmount}
                  onChange={e => setPayoutAmount(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-black focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl text-xs space-y-1 border border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-400">Gross Amount:</span>
                  <span className="font-bold text-slate-800">{currencySymbol}{(parseFloat(payoutAmount) || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Marketplace Fee (5%):</span>
                  <span className="text-slate-600">-{currencySymbol}{((parseFloat(payoutAmount) || 0) * 0.05).toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1 font-black text-emerald-600">
                  <span>Net Expected:</span>
                  <span>{currencySymbol}{((parseFloat(payoutAmount) || 0) * 0.95).toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0F172A] hover:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-sm transition-colors"
                >
                  Confirm Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
