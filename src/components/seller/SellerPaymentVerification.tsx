import React, { useState } from 'react';
import { 
  CreditCard, CheckCircle2, XCircle, AlertCircle, Eye, 
  Download, FileText, Search, ShieldCheck, DollarSign
} from 'lucide-react';
import { Order } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';
import { formatPaymentStatusLabel } from '../../lib/merchantPaymentService';

interface SellerPaymentVerificationProps {
  shopId: string;
  shopName: string;
  orders: Order[];
  currencySymbol: string;
}

export const SellerPaymentVerification: React.FC<SellerPaymentVerificationProps> = ({
  shopId,
  shopName,
  orders,
  currencySymbol
}) => {
  const { updateOrderPaymentStatus, addAuditLog, user } = useAppStore();

  const [selectedProofOrder, setSelectedProofOrder] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Filter orders for this shop that used manual payment transfers
  const relevantOrders = orders.filter(o => {
    const isThisShop =
      o.shopId === shopId ||
      o.restaurantId === shopId ||
      o.items?.some(i => i.shopId === shopId || i.restaurantId === shopId);
    return isThisShop;
  });

  const PENDING_STATUSES = ['PENDING', 'AWAITING_PAYMENT', 'PAYMENT_SUBMITTED', 'PAYMENT_REFERENCE_SUBMITTED', 'AWAITING_SELLER_VERIFICATION'];
  const CONFIRMED_STATUSES = ['PAID', 'PAYMENT_CONFIRMED', 'PAYMENT_VERIFIED', 'VERIFIED'];

  const pendingVerificationOrders = relevantOrders.filter(
    o => PENDING_STATUSES.includes(String(o.paymentStatus || '').toUpperCase())
  );

  const verifiedOrders = relevantOrders.filter(
    o => CONFIRMED_STATUSES.includes(String(o.paymentStatus || '').toUpperCase())
  );

  const handleVerify = (orderId: string) => {
    updateOrderPaymentStatus(orderId, 'PAYMENT_CONFIRMED');
    addAuditLog({
      action: 'UPDATE_STATUS',
      entityId: orderId,
      entityType: 'ORDER',
      performedBy: user?.uid || 'SELLER',
      performedByName: shopName,
      details: `Payment confirmed by seller.`
    });
    setSelectedProofOrder(null);
  };

  const handleReject = (orderId: string) => {
    updateOrderPaymentStatus(orderId, 'PAYMENT_REJECTED');
    addAuditLog({
      action: 'UPDATE_STATUS',
      entityId: orderId,
      entityType: 'ORDER',
      performedBy: user?.uid || 'SELLER',
      performedByName: shopName,
      details: `Payment rejected by seller. Reason: ${rejectReason || 'Invalid slip'}`
    });
    setShowRejectModal(false);
    setSelectedProofOrder(null);
    setRejectReason('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 font-display">Payment Verification</h2>
        <p className="text-xs text-slate-500">
          Review and confirm customer bank transfers, Telebirr, and mobile money transaction slips.
        </p>
      </div>

      {/* Pending Verifications */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            <h3 className="text-sm font-black text-slate-900 font-display">
              Awaiting Verification ({pendingVerificationOrders.length})
            </h3>
          </div>
          <span className="text-xs text-slate-400">Verify slips before preparing orders</span>
        </div>

        {pendingVerificationOrders.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">All Payments Reconciled</p>
            <p className="text-[11px] text-slate-400 mt-0.5">No pending customer transfer slips to review.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingVerificationOrders.map(order => {
              const statusMeta = formatPaymentStatusLabel(order.paymentStatus);
              return (
              <div key={order.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-xs text-slate-900">
                      {order.orderNumber || order.id}
                    </span>
                    <span className={`px-2 py-0.5 border text-[10px] font-black rounded-md ${statusMeta.badgeClass}`}>
                      {statusMeta.label}
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-black rounded-md uppercase">
                      {order.paymentMethod?.replace(/_/g, ' ') || 'MANUAL TRANSFER'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-medium">
                    Customer: <strong className="text-slate-900">{order.customerName}</strong> ({order.customerPhone || 'No phone'})
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Amount: <strong className="text-slate-900 font-bold">{currencySymbol}{(order.totalAmount || order.total || 0).toFixed(2)}</strong>
                    {order.paymentReference ? <> • Ref: <span className="font-mono font-bold text-slate-800">{order.paymentReference}</span></> : null}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedProofOrder(order)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Slip
                  </button>

                  <button
                    onClick={() => handleVerify(order.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Verified Orders History */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h3 className="text-sm font-black text-slate-900 font-display">
          Recently Verified ({verifiedOrders.length})
        </h3>

        {verifiedOrders.length === 0 ? (
          <p className="text-xs text-slate-400">No verified orders in history.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {verifiedOrders.slice(0, 10).map(order => (
              <div key={order.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-slate-900 block">{order.orderNumber || order.id}</span>
                  <span className="text-[11px] text-slate-400">{order.customerName} • {order.paymentMethod?.replace(/_/g, ' ')}</span>
                </div>
                <div className="text-right">
                  <span className="font-black text-slate-900 block">{currencySymbol}{(order.totalAmount || order.total || 0).toFixed(2)}</span>
                  <span className="text-[10px] font-bold text-emerald-600">✓ Verified Paid</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PROOF INSPECTION MODAL */}
      {selectedProofOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div 
            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-100"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900 font-display">
                  Payment Slip Verification
                </h3>
                <span className="font-mono text-xs font-bold text-slate-500">
                  #{selectedProofOrder.orderNumber || selectedProofOrder.id}
                </span>
              </div>

              {/* Uploaded Slip Preview */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-center space-y-3">
                {selectedProofOrder.paymentProofUrl ? (
                  <ProtectedFilePreview
                    fileUrl={selectedProofOrder.paymentProofUrl}
                    alt="Customer Payment Slip"
                    className="max-h-56 mx-auto rounded-xl object-contain"
                  />
                ) : (
                  <FileText className="w-12 h-12 text-slate-400 mx-auto" />
                )}
                <div>
                  <h4 className="font-black text-sm text-slate-900">
                    {selectedProofOrder.paymentMethod?.replace(/_/g, ' ') || 'Bank Transfer'} Receipt
                  </h4>
                  <p className="text-xs text-slate-500 font-mono mt-1">
                    TXN-REF: {selectedProofOrder.paymentReference || 'Reference Not Provided'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl text-left text-xs space-y-1 border border-slate-100">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Payer Name:</span>
                    <span className="font-bold text-slate-800">{selectedProofOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Amount Sent:</span>
                    <span className="font-black text-slate-900">{currencySymbol}{(selectedProofOrder.totalAmount || selectedProofOrder.total || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Timestamp:</span>
                    <span className="text-slate-600">{new Date(selectedProofOrder.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setSelectedProofOrder(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold"
                >
                  Reject Slip
                </button>
                <button
                  onClick={() => handleVerify(selectedProofOrder.id)}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm"
                >
                  Confirm & Mark Paid
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && selectedProofOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-slate-900 font-display">Reject Payment Proof</h4>
            <p className="text-xs text-slate-500">
              Please enter the reason for rejecting this payment slip. The buyer will be notified.
            </p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Transaction reference not found in store bank account statement..."
              rows={3}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-500 outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Back
              </button>
              <button
                onClick={() => handleReject(selectedProofOrder.id)}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black shadow-sm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
