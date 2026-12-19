export type FeedbackVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  variant: FeedbackVariant;
}

export interface ConfirmRequest {
  id: string;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  resolve: (accepted: boolean) => void;
}

type ToastListener = (toast: ToastItem) => void;
type ConfirmListener = (req: ConfirmRequest) => void;

const toastListeners = new Set<ToastListener>();
const confirmListeners = new Set<ConfirmListener>();

export function subscribeToToasts(listener: ToastListener): () => void {
  toastListeners.add(listener);
  return () => toastListeners.delete(listener);
}

export function subscribeToConfirms(listener: ConfirmListener): () => void {
  confirmListeners.add(listener);
  return () => confirmListeners.delete(listener);
}

export function notifyUser(message: string, variant: FeedbackVariant = 'info'): void {
  const clean = String(message || '').trim();
  if (!clean) return;
  const item: ToastItem = {
    id: `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    message: clean,
    variant,
  };
  if (toastListeners.size === 0) {
    console.info(`[EABAY ${variant.toUpperCase()}]:`, clean);
    return;
  }
  toastListeners.forEach((listener) => listener(item));
}

export function confirmUserAction(options: {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    if (confirmListeners.size === 0) {
      // Safe fail-closed default if confirm modal host is not mounted
      resolve(false);
      return;
    }
    const req: ConfirmRequest = {
      id: `confirm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: options.title || 'Please Confirm',
      message: options.message,
      confirmLabel: options.confirmLabel || 'Confirm',
      cancelLabel: options.cancelLabel || 'Cancel',
      destructive: Boolean(options.destructive),
      resolve,
    };
    confirmListeners.forEach((listener) => listener(req));
  });
}
