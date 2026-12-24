import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import './index.css';

// Google Maps Platform Quota & Auth Failure Listener & global chunk recovery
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

  // Recover once per tab session if a new deployment invalidated cached lazy chunks
  const tryChunkReload = () => {
    try {
      const key = 'eabay_chunk_reload_attempted';
      if (sessionStorage.getItem(key) === '1') return;
      sessionStorage.setItem(key, '1');
      window.location.reload();
    } catch {
      // Do not force-loop reload if sessionStorage is blocked
    }
  };

  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    tryChunkReload();
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg = String(reason?.message || reason || '');
    if (
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('ChunkLoadError')
    ) {
      event.preventDefault();
    }
  });
}

// Forward any legacy window.alert calls to in-app toast notifications without blocking iframe execution;
// never auto-confirm destructive window.confirm prompts.
if (typeof window !== 'undefined') {
  try {
    import('./lib/uiFeedback')
      .then(({ notifyUser }) => {
        window.alert = (message?: any) => {
          notifyUser(String(message ?? ''), 'info');
        };
      })
      .catch(() => {});
  } catch {
    // ignore
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <ErrorBoundary fallbackTitle="EABAY encountered an unexpected error" fullScreen>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );
}

