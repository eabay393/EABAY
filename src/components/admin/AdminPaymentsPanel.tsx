import React, { useState } from 'react';
import { 
  CreditCard, Search, Filter, CheckCircle2, XCircle, AlertCircle, 
  Eye, RefreshCcw, ShieldCheck, DollarSign, Calendar, Phone, User, Store, FileText, Clock
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { FinancePaymentStatus, PaymentRecord } from '../../types';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';

export const AdminPaymentsPanel: React.FC = () => {
  const { 
    paymentRecords = [], 
    updatePaymentStatus, 
    requestRefund, 
    adminRole,
    user,
    currentLocation 
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [providerFilter, setProviderFilter] = useState<string>('ALL');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  
  // Selected payment for safe proof preview modal
  const [selectedProofPayment, setSelectedProofPayment] = useState<PaymentRecord | null>(null);

  // Reject modal state
  const [rejectingPaymentId, setRejectingPaymentId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Refund modal state
  const [refundingPayment, setRefundingPayment] = useState<PaymentRecord | null>(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundAmount, setRefundAmount] = useState<string>('');

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safePayments = paymentRecords || [];

  // Filtered Payments
  const filteredPayments = safePayments.filter(payment => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      payment.id.toLowerCase().includes(q) ||
      payment.orderId.toLowerCase().includes(q) ||
      (payment.orderNumber && payment.orderNumber.toLowerCase().includes(q)) ||
      payment.reference.toLowerCase().includes(q) ||
      payment.customerName.toLowerCase().includes(q) ||
      (payment.customerPhone && payment.customerPhone.toLowerCase().includes(q)) ||
      payment.businessName.toLowerCase().includes(q) ||
      payment.amount.toString().includes(q);

    const matchesStatus = statusFilter === 'ALL' || payment.status === statusFilter;
    const matchesProvider = providerFilter === 'ALL' || payment.providerId === providerFilter || payment.method === providerFilter;
    const matchesCountry = countryFilter === 'ALL' || payment.countryCode === countryFilter;

    return matchesSearch && matchesStatus && matchesProvider && matchesCountry;
  });

  const handleVerify = (paymentId: string) => {
    const canManageFinance = ['SUPER_ADMIN', 'FINANCE_ADMIN', 'OPERATIONS_ADMIN'].includes(adminRole);
    if (!canManageFinance) {
      alert('Permission Denied: Only Super Admin or Finance Admin can verify payments.');
      return;
    }
    updatePaymentStatus(paymentId, 'PAYMENT_VERIFIED', undefined, user?.displayName || 'Admin Verifier');
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingPaymentId) return;
    if (!rejectReason.trim()) {
      alert('Please specify a rejection reason for the audit trail.');
      return;
    }
    updatePaymentStatus(rejectingPaymentId, 'PAYMENT_REJECTED', rejectReason.trim(), user?.displayName || 'Admin Verifier');
    setRejectingPaymentId(null);
    setRejectReason('');
  };

  const handleRefundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundingPayment) return;
    const numAmount = parseFloat(refundAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      alert('Please enter a valid refund amount.');
      return;
    }
    if (numAmount > refundingPayment.amount) {
      alert(`Refund amount cannot exceed the original paid amount of ${refundingPayment.currency} ${refundingPayment.amount}`);
      return;
    }
    if (!refundReason.trim()) {
      alert('Please provide a reason for the refund.');
      return;
    }

    requestRefund({
      orderId: refundingPayment.orderId,
      paymentId: refundingPayment.id,
      customerId: refundingPayment.customerId,
      customerName: refundingPayment.customerName,
      businessId: refundingPayment.businessId,
      businessName: refundingPayment.businessName,
      currency: refundingPayment.currency,
      eligiblePaidAmount: refundingPayment.amount,
      requestedAmount: numAmount,
      reason: refundReason.trim(),
      status: 'REQUESTED'
    });

    updatePaymentStatus(refundingPayment.id, 'REFUND_REQUIRED');
    setRefundingPayment(null);
    setRefundReason('');
    setRefundAmount('');
  };

  const getStatusBadge = (status: FinancePaymentStatus) => {
    switch (status) {
      case 'PAYMENT_VERIFIED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> VERIFIED</span>;
      case 'PAYMENT_SUBMITTED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-800 flex items-center gap-1"><Clock className="w-3 h-3" /> SUBMITTED</span>;
      case 'PAYMENT_REQUIRED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> REQUIRED</span>;
      case 'PAYMENT_REJECTED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 flex items-center gap-1"><XCircle className="w-3 h-3" /> REJECTED</span>;
      case 'FAILED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-red-100 text-red-800 flex items-center gap-1"><XCircle className="w-3 h-3" /> FAILED</span>;
      case 'REFUND_REQUIRED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-800 flex items-center gap-1"><RefreshCcw className="w-3 h-3" /> REFUND REQ</span>;
      case 'REFUNDED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-slate-200 text-slate-700 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> REFUNDED</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Security Banner */}
      <div className="bg-emerald-950 text-emerald-100 p-4 rounded-2xl flex items-center justify-between border border-emerald-800 shadow-sm">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">Payment Security & Compliance Enforcement</p>
            <p className="text-xs text-emerald-200">
              Zero storage of card numbers, CVV, or payment passwords. All transactions verified with strict immutable ledger trails.
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-block text-[11px] font-bold bg-emerald-800/80 px-3 py-1 rounded-lg text-emerald-200">
          Role: {adminRole}
        </span>
      </div>

      {/* Control Filters Bar */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Payment Management</h2>
            <p className="text-xs text-slate-500 font-medium">Verify manual remittances, monitor gateways, and audit transactions</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              {filteredPayments.length} of {safePayments.length} Payments
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search order, ref, customer, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="PAYMENT_SUBMITTED">Submitted (Pending Review)</option>
              <option value="PAYMENT_VERIFIED">Verified (Paid)</option>
              <option value="PAYMENT_REQUIRED">Payment Required</option>
              <option value="PAYMENT_REJECTED">Payment Rejected</option>
              <option value="REFUND_REQUIRED">Refund Required</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>

          {/* Method / Provider Filter */}
          <div>
            <select
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Providers &amp; Methods</option>
              <option value="CASH">Cash Payments</option>
              <option value="BANK_TRANSFER">Bank Transfers</option>
              <option value="DIRECT_TRANSFER">Direct Merchant Transfers</option>
              <option value="kazang">Kazang Voucher</option>
              <option value="manual_bank_transfer">Manual Bank Transfer</option>
            </select>
          </div>

          {/* Country Filter */}
          <div>
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Countries</option>
              <option value="ZA">South Africa (ZAR)</option>
              <option value="ET">Ethiopia (ETB)</option>
              <option value="GB">United Kingdom (GBP)</option>
              <option value="US">United States (USD)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredPayments.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30 text-slate-400" />
            <p className="font-bold text-base text-slate-700">No data available yet.</p>
            <p className="text-xs text-slate-400 mt-1">Payment transactions will appear here automatically upon submission.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Payment & Order ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Merchant / Business</th>
                  <th className="py-3.5 px-4">Method & Country</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{p.id}</div>
                      <div className="text-[11px] text-slate-400">{p.orderNumber || p.orderId}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{p.customerName}</div>
                      <div className="text-[11px] text-slate-400">{p.customerPhone || 'N/A'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{p.businessName}</div>
                      <div className="text-[10px] text-slate-400 uppercase font-black">{p.businessType}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{p.providerName}</div>
                      <div className="text-[11px] text-slate-400">{p.countryCode} • {p.method}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-black text-sm text-slate-900">
                        {p.currency} {p.amount.toFixed(2)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(p.status)}
                      {p.rejectionReason && (
                        <p className="text-[10px] text-rose-500 mt-1 max-w-[140px] truncate" title={p.rejectionReason}>
                          {p.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {p.reference}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      {new Date(p.createdAt).toLocaleDateString()}<br/>
                      {new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Safe Proof Preview */}
                        <button
                          onClick={() => setSelectedProofPayment(p)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                          title="View Safe Payment Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* Actions for Pending Verification */}
                        {p.status === 'PAYMENT_SUBMITTED' && (
                          <>
                            <button
                              onClick={() => handleVerify(p.id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => setRejectingPaymentId(p.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {/* Refund trigger */}
                        {p.status === 'PAYMENT_VERIFIED' && (
                          <button
                            onClick={() => {
                              setRefundingPayment(p);
                              setRefundAmount(p.amount.toString());
                            }}
                            className="px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold transition-colors flex items-center gap-1"
                          >
                            <RefreshCcw className="w-3 h-3" /> Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Safe Payment Details & Proof Preview */}
      {selectedProofPayment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-lg text-slate-900">Payment Audit Record</h3>
              </div>
              <button 
                onClick={() => setSelectedProofPayment(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl space-y-1">
                <div className="flex justify-between"><span className="text-slate-500">Payment ID:</span><span className="font-mono font-bold text-slate-800">{selectedProofPayment.id}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Order ID:</span><span className="font-mono font-bold text-slate-800">{selectedProofPayment.orderId}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Gateway Reference:</span><span className="font-mono font-bold text-slate-800">{selectedProofPayment.reference}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Provider:</span><span className="font-bold text-slate-800">{selectedProofPayment.providerName}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Amount:</span><span className="font-black text-emerald-600">{selectedProofPayment.currency} {selectedProofPayment.amount.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Status:</span><span className="font-bold">{selectedProofPayment.status}</span></div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-amber-900 text-[11px]">
                <p className="font-bold mb-1">PCI-DSS Safe Masking Notice</p>
                <p>Card numbers, CVV codes, and buyer passwords are never collected or stored. Verification relies on encrypted gateway webhooks and authenticated bank references.</p>
              </div>

              {selectedProofPayment.proofUrl ? (
                <div className="space-y-1">
                  <p className="font-bold text-slate-700">Submitted Proof of Transfer:</p>
                  <div className="p-2 border border-slate-200 rounded-xl bg-slate-50 text-center">
                    <ProtectedFilePreview
                      fileUrl={selectedProofPayment.proofUrl}
                      alt="Payment Receipt"
                      className="max-h-48 mx-auto rounded-lg object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 rounded-xl text-center text-slate-400">
                  <FileText className="w-8 h-8 mx-auto mb-1 opacity-30" />
                  <p className="font-medium">Direct Digital Gateway / Cash Verification</p>
                  <p className="text-[10px] text-slate-400">No external receipt image attachment required for this provider.</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedProofPayment(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold text-xs text-slate-700 rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Reject Payment Reason */}
      {rejectingPaymentId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-rose-600">Reject Payment Remittance</h3>
              <button onClick={() => setRejectingPaymentId(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason for Rejection <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g., Transfer amount did not match order invoice, invalid bank reference, or unverified slip..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingPaymentId(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow transition-colors"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Request Refund */}
      {refundingPayment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-purple-700">Initiate Customer Refund</h3>
              <button onClick={() => setRefundingPayment(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleRefundSubmit} className="space-y-4">
              <div className="bg-purple-50 p-3 rounded-xl text-xs space-y-1 text-purple-900">
                <p><strong>Order:</strong> {refundingPayment.orderNumber || refundingPayment.orderId}</p>
                <p><strong>Customer:</strong> {refundingPayment.customerName}</p>
                <p><strong>Paid Total:</strong> {refundingPayment.currency} {refundingPayment.amount.toFixed(2)}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Refund Amount ({refundingPayment.currency}) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  max={refundingPayment.amount}
                  required
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
                <p className="text-[10px] text-slate-400 mt-1">Cannot exceed original payment of {refundingPayment.currency} {refundingPayment.amount.toFixed(2)}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Refund Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g., Customer requested cancellation prior to dispatch, item defective..."
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRefundingPayment(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow transition-colors"
                >
                  Submit Refund Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
