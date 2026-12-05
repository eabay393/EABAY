import React, { useState } from 'react';
import { RotateCcw, CheckCircle2, XCircle, Clock, AlertCircle, DollarSign, MessageSquare } from 'lucide-react';
import { ProductReturn } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface SellerReturnsProps {
  shopId: string;
  shopName: string;
  returns: ProductReturn[];
  currencySymbol: string;
}

export const SellerReturns: React.FC<SellerReturnsProps> = ({
  shopId,
  shopName,
  returns,
  currencySymbol
}) => {
  const { updateProductReturnStatus, addAuditLog, user } = useAppStore();

  const [selectedReturn, setSelectedReturn] = useState<ProductReturn | null>(null);
  const [sellerNote, setSellerNote] = useState('');

  const shopReturns = returns.filter(r => r.shopId === shopId);

  const handleAction = (returnId: string, newStatus: ProductReturn['status']) => {
    updateProductReturnStatus(returnId, newStatus, sellerNote);
    addAuditLog({
      action: 'UPDATE_STATUS',
      entityId: returnId,
      entityType: 'RETURN',
      performedBy: user?.uid || 'SELLER',
      performedByName: shopName,
      details: `Return request ${returnId} updated to ${newStatus}. Note: ${sellerNote || 'N/A'}`
    });
    setSelectedReturn(null);
    setSellerNote('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 font-display">Returns & Refunds</h2>
        <p className="text-xs text-slate-500">
          Manage buyer return claims, inspection verifications, and refund settlements.
        </p>
      </div>

      {/* Returns List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h3 className="text-sm font-black text-slate-900 font-display">
          Return Requests ({shopReturns.length})
        </h3>

        {shopReturns.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <RotateCcw className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-bold text-slate-700">No Return Claims</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Your store has zero pending return or replacement disputes.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {shopReturns.map(ret => (
              <div key={ret.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black text-slate-900">{ret.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      ret.status === 'APPROVED' || ret.status === 'REFUNDED' ? 'bg-emerald-100 text-emerald-800' :
                      ret.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {ret.status}
                    </span>
                    <span className="text-[11px] text-slate-400">Order: {ret.orderId}</span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900">
                    {ret.quantity}x {ret.productName}
                  </h4>

                  <p className="text-xs text-slate-600">
                    Reason: <span className="italic font-medium">"{ret.reason}"</span>
                  </p>

                  <p className="text-[11px] text-slate-400">
                    Buyer: {ret.customerName} • Requested: {new Date(ret.createdAt).toLocaleDateString()}
                  </p>

                  {ret.sellerNote && (
                    <div className="mt-1 p-2 bg-slate-50 rounded-xl text-[11px] text-slate-600 border border-slate-200">
                      <strong>Seller Note:</strong> {ret.sellerNote}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs font-black text-slate-900 block">
                      {currencySymbol}{ret.refundAmount.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-slate-400">Refund Amount</span>
                  </div>

                  <button
                    onClick={() => setSelectedReturn(ret)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-[#0F172A] hover:text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Take Action
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ACTION MODAL */}
      {selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-slate-900 font-display">
              Manage Return Request
            </h4>
            
            <div className="p-3.5 bg-slate-50 rounded-2xl text-xs space-y-1">
              <p><strong>Item:</strong> {selectedReturn.productName}</p>
              <p><strong>Customer:</strong> {selectedReturn.customerName}</p>
              <p><strong>Claim:</strong> {selectedReturn.reason}</p>
              <p><strong>Refund:</strong> {currencySymbol}{selectedReturn.refundAmount.toFixed(2)}</p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Response Note to Buyer</label>
              <textarea
                value={sellerNote}
                onChange={e => setSellerNote(e.target.value)}
                placeholder="Explain return approval instructions or rejection reason..."
                rows={3}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedReturn(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction(selectedReturn.id, 'REJECTED')}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold"
              >
                Reject Claim
              </button>
              <button
                onClick={() => handleAction(selectedReturn.id, 'APPROVED')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
              >
                Approve Return
              </button>
              <button
                onClick={() => handleAction(selectedReturn.id, 'REFUNDED')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm"
              >
                Issue Refund
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
