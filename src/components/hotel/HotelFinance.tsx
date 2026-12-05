import React, { useState } from 'react';
import {
  CreditCard,
  DollarSign,
  Receipt,
  CheckCircle,
  XCircle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  Download,
  AlertCircle,
  Building,
  ShieldCheck
} from 'lucide-react';
import { HotelBooking, HotelSettlement, HotelPaymentStatus } from '../../types';

interface HotelFinanceProps {
  view: 'payments' | 'earnings' | 'settlements';
  bookings: HotelBooking[];
  settlements: HotelSettlement[];
  onVerifyPayment: (bookingId: string) => void;
  onRejectPayment: (bookingId: string, reason: string) => void;
  onRequestPayout?: () => void;
}

export const HotelFinance: React.FC<HotelFinanceProps> = ({
  view,
  bookings,
  settlements,
  onVerifyPayment,
  onRejectPayment
}) => {
  const [rejectModalId, setRejectModalId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [payoutRequested, setPayoutRequested] = useState(false);

  // Financial Computations
  const completedStays = bookings.filter(b => b.status === 'CHECKED_OUT' || b.status === 'CHECKED_IN');
  const grossSales = bookings
    .filter(b => b.status !== 'CANCELLED')
    .reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  const platformFeeRate = 0.08; // 8% EABAY commission
  const platformFees = Math.round(grossSales * platformFeeRate * 100) / 100;
  const netEarnings = Math.round((grossSales - platformFees) * 100) / 100;

  const totalSettled = settlements
    .filter(s => s.status === 'PAID')
    .reduce((acc, s) => acc + (s.netAmount ?? s.netPayout ?? 0), 0);

  const availableBalance = Math.max(0, Math.round((netEarnings - totalSettled) * 100) / 100);

  const handleConfirmReject = () => {
    if (!rejectModalId) return;
    onRejectPayment(rejectModalId, rejectReason || 'Payment verification failed');
    setRejectModalId(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      {/* 1. PAYMENTS VIEW */}
      {view === 'payments' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Guest Payments & Transactions</h2>
              <p className="text-xs text-slate-500 mt-1">
                Audit payment references, confirm bank transfers, and verify front-desk settlements.
              </p>
            </div>
          </div>

          {/* Payments Table */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-400">
                    <th className="p-4 pl-6">Booking Reference</th>
                    <th className="p-4">Guest</th>
                    <th className="p-4">Method & Ref</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Payment State</th>
                    <th className="p-4 pr-6 text-right">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {bookings.map((b) => {
                    const isVerified = b.paymentStatus === 'PAYMENT_VERIFIED';
                    const isPending = b.paymentStatus === 'PAYMENT_SUBMITTED' || b.paymentStatus === 'PAYMENT_REQUIRED';
                    const isRejected = b.paymentStatus === 'PAYMENT_REJECTED';
                    const isRefunded = b.paymentStatus === 'REFUNDED';

                    return (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 pl-6 font-mono font-bold text-slate-900">
                          {b.id}
                          <span className="block text-[10px] text-slate-400 font-normal">
                            {new Date(b.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-slate-900">
                          {b.customerName}
                          <span className="block text-[10px] text-slate-400 font-normal">{b.customerPhone}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-slate-800 uppercase text-[11px] block">{b.paymentMethod || 'CARD'}</span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {b.paymentReference || 'Direct Tokenized'}
                          </span>
                        </td>
                        <td className="p-4 font-black text-slate-900">
                          ${b.totalAmount?.toFixed(2)}
                        </td>
                        <td className="p-4">
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                              isVerified
                                ? 'bg-emerald-100 text-emerald-800'
                                : isPending
                                ? 'bg-amber-100 text-amber-800'
                                : isRejected
                                ? 'bg-red-100 text-red-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {b.paymentStatus ? b.paymentStatus.replace('_', ' ') : 'REQUIRED'}
                          </span>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {!isVerified && !isRefunded && (
                              <button
                                onClick={() => onVerifyPayment(b.id)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px]"
                              >
                                Mark Verified
                              </button>
                            )}
                            {isPending && (
                              <button
                                onClick={() => setRejectModalId(b.id)}
                                className="px-2 py-1 text-red-600 hover:bg-red-50 font-bold rounded-lg text-[10px]"
                              >
                                Reject
                              </button>
                            )}
                            {isVerified && (
                              <span className="text-emerald-600 flex items-center gap-1 text-[11px] font-bold">
                                <CheckCircle className="w-3.5 h-3.5" /> Settled
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. EARNINGS VIEW */}
      {view === 'earnings' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Property Earnings & Payouts</h2>
              <p className="text-xs text-slate-500 mt-1">
                Transparent revenue breakdown, platform fee deductions, and available withdraw balance.
              </p>
            </div>
            <button
              onClick={() => setPayoutRequested(true)}
              disabled={availableBalance <= 0 || payoutRequested}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all"
            >
              <DollarSign className="w-4 h-4" /> {payoutRequested ? 'Payout Requested' : 'Request Payout'}
            </button>
          </div>

          {payoutRequested && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Payout request submitted for ${availableBalance.toFixed(2)}. Processing cycle is 24–48 hours.
            </div>
          )}

          {/* Earnings Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Booking Sales</span>
              <div className="text-3xl font-black text-slate-900 mt-2">${grossSales.toFixed(2)}</div>
              <p className="text-[11px] text-slate-500 mt-1">Total revenue generated through EABAY platform</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Platform Commission (8%)</span>
              <div className="text-3xl font-black text-slate-700 mt-2">-${platformFees.toFixed(2)}</div>
              <p className="text-[11px] text-slate-500 mt-1">Includes 24/7 guest support, global distribution, fraud protection</p>
            </div>

            <div className="bg-gradient-to-br from-emerald-500 to-teal-700 text-white p-6 rounded-3xl shadow-md">
              <span className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Available for Payout</span>
              <div className="text-3xl font-black text-white mt-2">${availableBalance.toFixed(2)}</div>
              <p className="text-[11px] text-emerald-100 mt-1">Ready for automated deposit to your property bank account</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. SETTLEMENTS VIEW */}
      {view === 'settlements' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Settlement Ledger & Statements</h2>
              <p className="text-xs text-slate-500 mt-1">
                Audited payout batches disbursed to your registered banking institution.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-black uppercase tracking-wider text-slate-400">
                    <th className="p-4 pl-6">Settlement ID</th>
                    <th className="p-4">Period</th>
                    <th className="p-4">Gross Revenue</th>
                    <th className="p-4">Fee Deductions</th>
                    <th className="p-4">Net Payout</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 pr-6 text-right">Bank Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {settlements.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 pl-6 font-mono font-bold text-slate-900">{s.id}</td>
                      <td className="p-4 font-medium text-slate-600">{s.period}</td>
                      <td className="p-4 font-bold text-slate-800">${s.grossRevenue.toFixed(2)}</td>
                      <td className="p-4 text-red-500 font-medium">-${s.platformFee.toFixed(2)}</td>
                      <td className="p-4 font-black text-emerald-600">${s.netAmount.toFixed(2)}</td>
                      <td className="p-4">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                          {s.status}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right font-mono text-[11px] text-slate-500">
                        {s.bankReference}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Reject Payment Modal */}
      {rejectModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4">
            <h3 className="font-black text-slate-900 text-base">Reject Payment Submission</h3>
            <p className="text-xs text-slate-500">
              Provide reason (e.g. invalid bank slip, amount mismatch) to alert the guest.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Bank slip transfer reference was not recognized..."
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalId(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl"
              >
                Reject Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
