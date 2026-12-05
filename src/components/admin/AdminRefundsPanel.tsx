import React, { useState } from 'react';
import { 
  RefreshCcw, Search, Filter, CheckCircle2, XCircle, Clock, 
  AlertCircle, ShieldCheck, DollarSign, User, Store, FileText
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { RefundRecord, RefundStatus } from '../../types';

export const AdminRefundsPanel: React.FC = () => {
  const { refundRecords = [], updateRefundStatus, adminRole, currentLocation } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Review / Decision Modal
  const [selectedRefund, setSelectedRefund] = useState<RefundRecord | null>(null);
  const [decisionAction, setDecisionAction] = useState<'APPROVE' | 'REJECT' | null>(null);
  const [approvedAmount, setApprovedAmount] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safeRefunds = refundRecords || [];

  const filteredRefunds = safeRefunds.filter(r => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      r.refundNumber.toLowerCase().includes(q) ||
      r.orderId.toLowerCase().includes(q) ||
      r.customerName.toLowerCase().includes(q) ||
      (r.businessName && r.businessName.toLowerCase().includes(q)) ||
      r.reason.toLowerCase().includes(q);

    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenDecision = (refund: RefundRecord, action: 'APPROVE' | 'REJECT') => {
    if (!['SUPER_ADMIN', 'FINANCE_ADMIN', 'SUPPORT_ADMIN'].includes(adminRole)) {
      alert('Permission Denied: Clearance required to authorize customer refunds.');
      return;
    }
    setSelectedRefund(refund);
    setDecisionAction(action);
    setApprovedAmount(refund.requestedAmount.toString());
    setRejectionReason('');
  };

  const handleDecisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRefund || !decisionAction) return;

    if (decisionAction === 'APPROVE') {
      const numAmount = parseFloat(approvedAmount);
      if (isNaN(numAmount) || numAmount <= 0) {
        alert('Please enter a valid refund amount.');
        return;
      }
      if (numAmount > selectedRefund.requestedAmount) {
        alert(`Cannot approve amount greater than requested amount of ${selectedRefund.currency} ${selectedRefund.requestedAmount}`);
        return;
      }

      // Mark REFUNDED which creates reversal ledger entry
      updateRefundStatus(selectedRefund.id, 'REFUNDED', undefined, numAmount);
    } else {
      if (!rejectionReason.trim()) {
        alert('Please provide a reason for rejecting the refund request.');
        return;
      }
      updateRefundStatus(selectedRefund.id, 'REJECTED', rejectionReason.trim());
    }

    setSelectedRefund(null);
    setDecisionAction(null);
  };

  const getStatusBadge = (status: RefundStatus) => {
    switch (status) {
      case 'REFUNDED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> REFUNDED</span>;
      case 'APPROVED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> APPROVED</span>;
      case 'REQUESTED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800 flex items-center gap-1"><Clock className="w-3 h-3" /> REQUESTED</span>;
      case 'UNDER_REVIEW':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-purple-100 text-purple-800 flex items-center gap-1"><Clock className="w-3 h-3" /> UNDER REVIEW</span>;
      case 'REJECTED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800 flex items-center gap-1"><XCircle className="w-3 h-3" /> REJECTED</span>;
      case 'FAILED':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-red-100 text-red-800">FAILED</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Customer Refund Approvals</h2>
            <p className="text-xs text-slate-500 font-medium">
              Audit return requests, approve reversals, and ensure PCI and consumer protection compliance
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              {filteredRefunds.length} Total Refunds
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search refund #, order, customer, reason..."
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
              <option value="ALL">All Refund Statuses</option>
              <option value="REQUESTED">Requested (Pending Review)</option>
              <option value="APPROVED">Approved</option>
              <option value="REFUNDED">Refund Completed</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Refunds Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredRefunds.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <RefreshCcw className="w-12 h-12 mx-auto mb-3 opacity-30 text-slate-400" />
            <p className="font-bold text-base text-slate-700">No data available yet.</p>
            <p className="text-xs text-slate-400 mt-1">Incoming customer refund requests will populate here for review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Refund # & Order</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Merchant Partner</th>
                  <th className="py-3.5 px-4">Requested Amount</th>
                  <th className="py-3.5 px-4">Reason</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Requested Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">
                {filteredRefunds.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{r.refundNumber}</div>
                      <div className="text-[11px] text-slate-400">Order: {r.orderId}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{r.customerName}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{r.businessName}</div>
                    </td>
                    <td className="py-3.5 px-4 font-black text-sm text-slate-900">
                      {r.currency} {r.requestedAmount.toFixed(2)}
                      {r.approvedAmount && r.approvedAmount !== r.requestedAmount && (
                        <p className="text-[10px] text-emerald-600 font-bold">Approved: {r.currency} {r.approvedAmount.toFixed(2)}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs text-slate-700">
                      <p className="truncate font-medium" title={r.reason}>{r.reason}</p>
                      {r.rejectionReason && (
                        <p className="text-[10px] text-rose-500 font-bold truncate">Rejected: {r.rejectionReason}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(r.status)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {r.status === 'REQUESTED' && (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenDecision(r, 'APPROVE')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleOpenDecision(r, 'REJECT')}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Decision Modal */}
      {selectedRefund && decisionAction && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className={`font-black text-lg ${decisionAction === 'APPROVE' ? 'text-emerald-700' : 'text-rose-600'}`}>
                {decisionAction === 'APPROVE' ? 'Approve Customer Refund' : 'Reject Refund Request'}
              </h3>
              <button onClick={() => { setSelectedRefund(null); setDecisionAction(null); }} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleDecisionSubmit} className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1">
                <p><strong>Refund #:</strong> {selectedRefund.refundNumber}</p>
                <p><strong>Order ID:</strong> {selectedRefund.orderId}</p>
                <p><strong>Customer:</strong> {selectedRefund.customerName}</p>
                <p><strong>Customer Reason:</strong> {selectedRefund.reason}</p>
              </div>

              {decisionAction === 'APPROVE' ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Approved Refund Amount ({selectedRefund.currency})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    max={selectedRefund.requestedAmount}
                    required
                    value={approvedAmount}
                    onChange={(e) => setApprovedAmount(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Cannot exceed requested {selectedRefund.currency} {selectedRefund.requestedAmount.toFixed(2)}</p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Rejection Reason <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Order delivered on time without defect; policy period expired..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setSelectedRefund(null); setDecisionAction(null); }}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white text-xs font-bold rounded-xl shadow transition-colors ${
                    decisionAction === 'APPROVE' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Confirm {decisionAction === 'APPROVE' ? 'Approval & Credit' : 'Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
