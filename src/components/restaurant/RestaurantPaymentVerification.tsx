import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, Search, FileText, DollarSign, Clock, Eye } from 'lucide-react';
import { Order } from '../../types';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';
import { formatPaymentStatusLabel } from '../../lib/merchantPaymentService';

interface Props {
  orders: Order[];
  onUpdatePaymentStatus: (orderId: string, status: Order['paymentStatus']) => void;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
}

export const RestaurantPaymentVerification: React.FC<Props> = ({
  orders,
  onUpdatePaymentStatus,
  onUpdateOrderStatus
}) => {
  const [filter, setFilter] = useState<'PENDING' | 'VERIFIED' | 'REJECTED' | 'ALL'>('PENDING');
  const [rejectModalOrder, setRejectModalOrder] = useState<Order | null>(null);
  const [proofModalOrder, setProofModalOrder] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState('Payment reference was not found in our bank account');

  const PENDING_STATUSES = ['PENDING', 'AWAITING_PAYMENT', 'PAYMENT_SUBMITTED', 'PAYMENT_REFERENCE_SUBMITTED', 'AWAITING_SELLER_VERIFICATION'];
  const CONFIRMED_STATUSES = ['PAYMENT_VERIFIED', 'PAYMENT_CONFIRMED', 'VERIFIED', 'PAID'];
  const REJECTED_STATUSES = ['PAYMENT_REJECTED', 'FAILED'];

  const verificationOrders = orders.filter(order => {
    const st = String(order.paymentStatus || '').toUpperCase();
    if (filter === 'PENDING') return PENDING_STATUSES.includes(st);
    if (filter === 'VERIFIED') return CONFIRMED_STATUSES.includes(st);
    if (filter === 'REJECTED') return REJECTED_STATUSES.includes(st);
    return true;
  });

  const pendingCount = orders.filter(o => PENDING_STATUSES.includes(String(o.paymentStatus || '').toUpperCase())).length;

  const handleApprove = (order: Order) => {
    onUpdatePaymentStatus(order.id, 'PAYMENT_CONFIRMED');
    if (order.status === 'NEW') {
      onUpdateOrderStatus(order.id, 'ACCEPTED');
    }
  };

  const handleConfirmReject = () => {
    if (!rejectModalOrder) return;
    onUpdatePaymentStatus(rejectModalOrder.id, 'PAYMENT_REJECTED');
    setRejectModalOrder(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Payment Verification Queue</h2>
          <p className="text-xs font-bold text-slate-500">Verify customer bank transfers, mobile money codes, and payment vouchers</p>
        </div>

        <div className="flex items-center gap-2">
          {(['PENDING', 'VERIFIED', 'REJECTED', 'ALL'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                filter === tab 
                  ? 'bg-slate-900 text-white shadow-sm' 
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab === 'PENDING' ? `Awaiting Verification (${pendingCount})` : tab}
            </button>
          ))}
        </div>
      </div>

      {verificationOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-black text-slate-800 text-base">No Payments in this Queue</h3>
          <p className="text-xs text-slate-500 mt-1">When customers submit payment proofs or vouchers, they will appear here for verification.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {verificationOrders.map(order => {
            const isPending = PENDING_STATUSES.includes(String(order.paymentStatus || '').toUpperCase());
            const statusMeta = formatPaymentStatusLabel(order.paymentStatus);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="font-black text-slate-900 text-base">{order.orderNumber}</span>
                    <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}>
                      {statusMeta.label}
                    </span>
                    <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md uppercase">
                      {order.paymentMethod?.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-xs font-medium text-slate-600">
                    Customer: <strong className="text-slate-900">{order.customerName}</strong> ({order.customerPhone || 'No phone'})
                  </div>

                  <div className="mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Payment Reference / Slip</span>
                      <span className="font-mono font-black text-slate-900 text-sm">{order.paymentReference || 'None provided'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Total Order Amount</span>
                      <span className="font-black text-emerald-600 text-sm">{order.currency}{order.totalAmount.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-bold block text-[10px] uppercase">Submission Time</span>
                      <span className="font-bold text-slate-700">{new Date(order.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end border-t lg:border-t-0 pt-3 lg:pt-0">
                  {order.paymentProofUrl && (
                    <button
                      type="button"
                      onClick={() => setProofModalOrder(order)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Proof
                    </button>
                  )}

                  {order.customerPhone && (
                    <a
                      href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${order.customerName}, regarding your payment proof for order #${order.orderNumber}...`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                      title="Message customer on WhatsApp"
                    >
                      <span>💬 WhatsApp Customer</span>
                    </a>
                  )}

                  {isPending ? (
                    <>
                      <button
                        onClick={() => setRejectModalOrder(order)}
                        className="flex-1 lg:flex-initial px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-black transition-colors flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" /> Reject Payment
                      </button>
                      <button
                        onClick={() => handleApprove(order)}
                        className="flex-1 lg:flex-initial px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve & Confirm
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-bold text-slate-500">
                      Status: {statusMeta.label}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Payment Modal */}
      {rejectModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-black text-lg text-slate-900">Reject Payment Proof?</h3>
            </div>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Order {rejectModalOrder.orderNumber} for {rejectModalOrder.currency}{rejectModalOrder.totalAmount.toFixed(2)}.
              Please state why this payment proof could not be verified:
            </p>

            <select
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="Payment reference was not found in our bank account">Payment reference was not found in our bank account</option>
              <option value="Amount paid does not match order total">Amount paid does not match order total</option>
              <option value="Voucher code is already used or expired">Voucher code is already used or expired</option>
              <option value="Screenshot/Slip is illegible or suspicious">Screenshot/Slip is illegible or suspicious</option>
            </select>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setRejectModalOrder(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black text-xs transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleConfirmReject}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs transition-colors shadow-lg shadow-rose-600/20"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Proof Inspection Modal */}
      {proofModalOrder && proofModalOrder.paymentProofUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-slate-900">Payment Proof • {proofModalOrder.orderNumber}</h3>
              <button
                onClick={() => setProofModalOrder(null)}
                className="px-2 py-1 text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
              <ProtectedFilePreview
                fileUrl={proofModalOrder.paymentProofUrl}
                alt={`Payment Proof for ${proofModalOrder.orderNumber}`}
                className="max-h-64 mx-auto rounded-xl object-contain"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setProofModalOrder(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-black"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
