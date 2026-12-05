import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, MapPin } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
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
    if (this.props.onReset) {
      this.props.onReset();
    }
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  private handleResetLocationAndReload = () => {
    try {
      localStorage.removeItem('eabay_selected_location');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  private handleClearAllAndReload = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(registrations => {
          for (const reg of registrations) {
            reg.unregister();
          }
        });
      }
    } catch {
      // ignore
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center p-6 bg-slate-50">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-black text-slate-900 mb-2 font-display">
              {this.props.fallbackTitle || 'Unable to display this view'}
            </h2>
            
            <p className="text-sm font-medium text-slate-500 mb-6">
              An unexpected error occurred while loading this section. You can retry or reset stored settings to continue.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
              <button
                onClick={this.handleReset}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors shadow-md shadow-emerald-600/20"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>

              <button
                onClick={this.handleClearAllAndReload}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors"
              >
                <MapPin className="w-4 h-4 text-emerald-600" />
                Reset & Reload
              </button>
            </div>

            {Boolean(this.state.error) && (
              <details className="text-left bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs font-mono text-slate-700 overflow-x-auto">
                <summary className="font-bold cursor-pointer text-slate-600 hover:text-slate-900 mb-1">
                  Debug Details ({this.state.error?.message || 'Error occurred'})
                </summary>
                <pre className="whitespace-pre-wrap break-all mt-2 text-[11px] text-red-600">
                  {this.state.error?.stack || this.state.error?.message}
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
