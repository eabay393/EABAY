import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Loader2, ShieldCheck, ArrowRight, Home, RefreshCw, LogIn } from 'lucide-react';
import { onAuthStateChanged } from '../../lib/firebase';
import { auth } from '../../lib/firebase';
import { getAuthHeaders } from '../../lib/authHeaders';
import { useAppStore } from '../../store/useAppStore';

interface CallbackParams {
  reference: string;
  transactionId: string;
  providerTransactionId: string;
  orderId: string;
  gateway: string;
}

export function readCheckoutCallbackParams(): CallbackParams | null {
  if (typeof window === 'undefined') return null;
  const path = window.location.pathname;
  const search = new URLSearchParams(window.location.search);
  const reference = (search.get('tx_ref') || search.get('trx_ref') || search.get('reference') || '').trim();
  const transactionId = (search.get('transactionId') || '').trim();
  const providerTransactionId = (search.get('transaction_id') || '').trim();
  const orderId = (search.get('orderId') || '').trim();
  const explicitGateway = (search.get('gateway') || '').trim();
  const inferredGateway =
    explicitGateway ||
    (providerTransactionId || reference.toUpperCase().includes('FLUTTERWAVE') ? 'flutterwave' : 'chapa');

  if (path === '/checkout/callback' || Boolean(reference) || Boolean(providerTransactionId)) {
    return { reference, transactionId, providerTransactionId, orderId, gateway: inferredGateway };
  }
  return null;
}

export const CheckoutCallbackView: React.FC<{
  params: CallbackParams;
  onDismiss: () => void;
}> = ({ params, onDismiss }) => {
  const { setActiveTab, setSelectedOrderId, upsertServerOrders, updateOrderPaymentStatus, setAuthModalOpen, orders } = useAppStore();
  const [status, setStatus] = useState<'WAITING_AUTH' | 'VERIFYING' | 'VERIFIED' | 'NEEDS_SIGN_IN' | 'FAILED'>('WAITING_AUTH');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    orderId: string;
    transactionId: string;
    reference: string;
    amount: number;
    currency: string;
    gateway: string;
    receiptNumber?: string;
  } | null>(null);
  const [attemptCounter, setAttemptCounter] = useState(0);

  useEffect(() => {
    let active = true;
    let verifiedOnce = false;

    const runVerification = async () => {
      if (!active || verifiedOnce) return;
      if (!params.reference && !params.transactionId) {
        setStatus('FAILED');
        setErrorMessage('Missing payment reference from gateway callback.');
        return;
      }

      setStatus('VERIFYING');
      setErrorMessage(null);
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/payments/verify', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            transactionId: params.transactionId || undefined,
            reference: params.reference || undefined,
            providerTransactionId: params.providerTransactionId || undefined,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok || !data.verified) {
          setStatus('FAILED');
          setErrorMessage(
            data.error ||
              data.message ||
              'Payment could not be verified with the gateway yet. Please check your order history or retry.'
          );
          return;
        }

        verifiedOnce = true;
        const resolvedOrderId = String(data.orderId || params.orderId || '');
        if (data.order && data.order.id) {
          upsertServerOrders([data.order]);
        }
        if (resolvedOrderId) {
          updateOrderPaymentStatus(resolvedOrderId, 'PAID');
          setSelectedOrderId(resolvedOrderId);
        }
        setReceipt({
          orderId: resolvedOrderId,
          transactionId: String(data.transactionId || params.transactionId || ''),
          reference: String(data.reference || params.reference || ''),
          amount: Number(data.amount || 0),
          currency: String(data.currency || 'ETB'),
          gateway: String(data.gateway || params.gateway || 'chapa'),
          receiptNumber: data.receiptNumber,
        });
        setStatus('VERIFIED');
      } catch {
        if (!active) return;
        setStatus('FAILED');
        setErrorMessage('Network error while verifying payment with server.');
      }
    };

    const unsub = onAuthStateChanged(auth, (fbUser) => {
      if (!active) return;
      if (fbUser) {
        void runVerification();
      } else {
        setStatus('NEEDS_SIGN_IN');
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [params.reference, params.transactionId, params.providerTransactionId, params.orderId, params.gateway, attemptCounter, upsertServerOrders, updateOrderPaymentStatus, setSelectedOrderId]);

  const clearCallbackUrl = () => {
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/');
    }
    onDismiss();
  };

  const handleGoToOrder = () => {
    const targetOrderId = receipt?.orderId || params.orderId;
    clearCallbackUrl();
    if (targetOrderId && orders.some((o) => o.id === targetOrderId)) {
      setSelectedOrderId(targetOrderId);
      setActiveTab('order_flow');
    } else {
      setActiveTab('orders');
    }
  };

  const handleGoHome = () => {
    clearCallbackUrl();
    setActiveTab('home');
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 text-center space-y-6">
        {(status === 'WAITING_AUTH' || status === 'VERIFYING') && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Server Verification
              </span>
              <h2 className="text-xl font-black text-slate-900">
                Verifying Your {params.gateway.charAt(0).toUpperCase() + params.gateway.slice(1)} Payment...
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Confirming transaction status directly with the payment gateway for reference{' '}
                <span className="font-mono font-bold text-slate-700">
                  {params.reference || params.transactionId || params.providerTransactionId}
                </span>
                .
              </p>
            </div>
          </>
        )}

        {status === 'NEEDS_SIGN_IN' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <LogIn className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black text-slate-900">Sign In to Complete Verification</h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Please sign in to your EABAY account to verify payment reference{' '}
                <span className="font-mono font-bold text-slate-800">{params.reference || params.transactionId}</span>.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="flex-1 py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm cursor-pointer"
              >
                Sign In Now
              </button>
              <button
                type="button"
                onClick={handleGoHome}
                className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </>
        )}

        {status === 'VERIFIED' && receipt && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1.5">
              <span className="inline-block text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                Payment Confirmed • {receipt.gateway.toUpperCase()}
              </span>
              <h2 className="text-2xl font-black text-slate-900">Payment Verified!</h2>
              <p className="text-xs text-slate-500">
                Your order has been settled and locked against duplicate charges.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-xs text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Order ID</span>
                <span className="font-mono font-black text-slate-900">{receipt.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Reference</span>
                <span className="font-mono font-bold text-slate-800">{receipt.reference}</span>
              </div>
              {receipt.receiptNumber && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Receipt #</span>
                  <span className="font-mono font-bold text-emerald-700">{receipt.receiptNumber}</span>
                </div>
              )}
              <div className="flex justify-between pt-1.5 border-t border-slate-200">
                <span className="text-slate-600 font-bold">Amount Paid</span>
                <span className="font-black text-emerald-700 text-sm">
                  {receipt.currency} {receipt.amount.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleGoToOrder}
                className="flex-1 py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>View Order Status</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleGoHome}
                className="py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Home</span>
              </button>
            </div>
          </>
        )}

        {status === 'FAILED' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-black text-slate-900">Payment Verification Incomplete</h2>
              <p className="text-xs sm:text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl p-3 font-medium">
                {errorMessage || 'We could not confirm payment settlement yet.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setAttemptCounter((c) => c + 1)}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Verification</span>
              </button>
              <button
                type="button"
                onClick={handleGoToOrder}
                className="py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm cursor-pointer"
              >
                View Orders
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
