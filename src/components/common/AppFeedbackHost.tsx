import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import {
  subscribeToToasts,
  subscribeToConfirms,
  type ToastItem,
  type ConfirmRequest,
} from '../../lib/uiFeedback';

export const AppFeedbackHost: React.FC = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmRequest | null>(null);

  useEffect(() => {
    const unsubToast = subscribeToToasts((toast) => {
      setToasts((prev) => [...prev.slice(-3), toast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 4500);
    });

    const unsubConfirm = subscribeToConfirms((req) => {
      setPendingConfirm((prev) => {
        if (prev) prev.resolve(false);
        return req;
      });
    });

    return () => {
      unsubToast();
      unsubConfirm();
    };
  }, []);

  const handleConfirmChoice = (accepted: boolean) => {
    if (!pendingConfirm) return;
    const resolve = pendingConfirm.resolve;
    setPendingConfirm(null);
    resolve(accepted);
  };

  return (
    <>
      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-4 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
        >
          {toasts.map((toast) => {
            const palette =
              toast.variant === 'error'
                ? 'bg-rose-950 text-white border-rose-700'
                : toast.variant === 'warning'
                ? 'bg-amber-950 text-amber-50 border-amber-700'
                : toast.variant === 'success'
                ? 'bg-emerald-950 text-emerald-50 border-emerald-700'
                : 'bg-slate-900 text-white border-slate-700';

            const Icon =
              toast.variant === 'error'
                ? XCircle
                : toast.variant === 'warning'
                ? AlertTriangle
                : toast.variant === 'success'
                ? CheckCircle2
                : Info;

            return (
              <div
                key={toast.id}
                className={`pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-2xl border shadow-xl text-xs font-bold leading-relaxed animate-in fade-in slide-in-from-top-2 ${palette}`}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="flex-1">{toast.message}</span>
                <button
                  type="button"
                  onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                  className="opacity-70 hover:opacity-100 p-0.5 cursor-pointer"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Dialog Modal */}
      {pendingConfirm && (
        <div className="fixed inset-0 z-[95] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  pendingConfirm.destructive ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-700'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900">
                  {pendingConfirm.title || 'Please Confirm'}
                </h3>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  {pendingConfirm.message}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleConfirmChoice(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black transition-colors cursor-pointer"
              >
                {pendingConfirm.cancelLabel || 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmChoice(true)}
                className={`px-4 py-2 rounded-xl text-white text-xs font-black transition-colors cursor-pointer ${
                  pendingConfirm.destructive
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-slate-900 hover:bg-slate-800'
                }`}
              >
                {pendingConfirm.confirmLabel || 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
