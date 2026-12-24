import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, RotateCcw } from 'lucide-react';
import { EabayLogo } from './EabayLogo';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
  fullScreen?: boolean;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

function isChunkLoadError(error: Error | null): boolean {
  if (!error) return false;
  const msg = `${error.name || ''} ${error.message || ''}`;
  return (
    msg.includes('ChunkLoadError') ||
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('error loading dynamically imported module')
  );
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[EABAY ErrorBoundary Caught Error]:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    if (isChunkLoadError(this.state.error)) {
      window.location.reload();
      return;
    }
    if (this.props.onReset) {
      this.props.onReset();
    }
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleClearCacheAndReload = async () => {
    try {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
      if (typeof caches !== 'undefined') {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((key) => caches.delete(key)));
      }
    } catch {
      // ignore storage/cache errors in restricted frames
    }
    try {
      sessionStorage.removeItem('eabay_chunk_reload_attempted');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const chunkError = isChunkLoadError(this.state.error);
      return (
        <div
          className={`${
            this.props.fullScreen ? 'min-h-screen' : 'min-h-[420px]'
          } flex items-center justify-center p-6 bg-slate-50`}
          role="alert"
        >
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 text-center">
            <div className="flex justify-center mb-5">
              <EabayLogo size="md" showSubtext={false} />
            </div>

            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-black text-slate-900 mb-2 font-display">
              {chunkError
                ? 'A newer version of EABAY is available'
                : this.props.fallbackTitle || 'Unable to display this view'}
            </h2>

            <p className="text-sm font-medium text-slate-600 mb-6 leading-relaxed">
              {chunkError
                ? 'Please refresh to load the latest version of the app cleanly.'
                : 'Something went wrong while rendering this screen. Try again or refresh to clear cached files.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-5">
              <button
                type="button"
                onClick={this.handleReset}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors shadow-md shadow-emerald-600/20 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                {chunkError ? 'Refresh App' : 'Try Again'}
              </button>

              <button
                type="button"
                onClick={() => void this.handleClearCacheAndReload()}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-slate-600" />
                Clear Cache &amp; Reload
              </button>
            </div>

            {Boolean(this.state.error) && (
              <details className="text-left bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs font-mono text-slate-700 overflow-x-auto">
                <summary className="font-bold cursor-pointer text-slate-600 hover:text-slate-900">
                  Technical details
                </summary>
                <pre className="whitespace-pre-wrap break-all mt-2 text-[11px] text-rose-700">
                  {this.state.error?.message || 'Unknown error'}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
