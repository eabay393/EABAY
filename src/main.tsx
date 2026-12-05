import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './index.css';

// Google Maps Platform Quota & Auth Failure Listener (Tier 1)
if (typeof window !== 'undefined') {
  (window as any).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    origError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

// Iframe sandbox safety guards for window.alert and window.confirm
if (typeof window !== 'undefined') {
  try {
    const originalAlert = window.alert;
    window.alert = (message?: any) => {
      console.info('[Notice]:', message);
    };
    window.confirm = (message?: any) => {
      console.info('[Confirm]:', message);
      return true;
    };
  } catch (e) {
    // ignore
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary fallbackTitle="Application Error">
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

