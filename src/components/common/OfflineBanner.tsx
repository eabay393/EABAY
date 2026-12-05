import React, { useEffect, useState } from 'react';
import { 
  WifiOff, Wifi, RefreshCw, Database, ShieldAlert, 
  CheckCircle2, ArrowRight, X, AlertTriangle, Layers
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const OfflineBanner: React.FC = () => {
  const { 
    isOffline, 
    setIsOffline, 
    isCachedOnlyMode, 
    setIsCachedOnlyMode, 
    toggleCachedOnlyMode 
  } = useAppStore();

  const [isReconnecting, setIsReconnecting] = useState(false);
  const [justReconnected, setJustReconnected] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      const timer = setTimeout(() => setJustReconnected(false), 4000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOffline(true);
      setIsDismissed(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setIsOffline(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setIsOffline]);

  const handleRetryConnection = () => {
    setIsReconnecting(true);
    setTimeout(() => {
      if (typeof navigator !== 'undefined') {
        const online = navigator.onLine;
        setIsOffline(!online);
        if (online) {
          setJustReconnected(true);
          setTimeout(() => setJustReconnected(false), 4000);
        }
      }
      setIsReconnecting(false);
    }, 800);
  };

  // Reconnected success notification
  if (justReconnected) {
    return (
      <div className="w-full bg-emerald-600 text-white px-4 py-2.5 shadow-md flex items-center justify-between transition-all animate-in slide-in-from-top-2">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs font-bold">
            <span className="p-1 rounded-lg bg-emerald-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
            </span>
            <span>Connection Restored! Live marketplace data and real-time checkout are now active.</span>
          </div>
          <button 
            onClick={() => setJustReconnected(false)}
            className="p-1 hover:bg-emerald-700 rounded-lg text-emerald-200 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Active Offline Alert or Cached-Only Mode Banner
  if ((isOffline || isCachedOnlyMode) && !isDismissed) {
    return (
      <div className="w-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-slate-950 px-4 py-3 shadow-lg border-b border-amber-400 relative z-30 animate-in slide-in-from-top duration-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          
          {/* Status info */}
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-950/20 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
              <WifiOff className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-slate-950 text-amber-400 text-[10px] font-black uppercase tracking-wider">
                  {isOffline ? 'Offline Detected' : 'Cached-Only Mode'}
                </span>
                <span className="text-xs sm:text-sm font-black text-slate-950">
                  {isOffline 
                    ? 'Internet Connection Lost — Browsing Saved Marketplace' 
                    : 'Cached-Only Browsing Active (Data Saver)'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-900/90 font-medium mt-0.5">
                Stores, products, and offline menus remain accessible from local cache. Orders will queue when reconnected.
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end shrink-0 pt-1 sm:pt-0">
            {/* Toggle Cached-Only mode */}
            <button
              onClick={toggleCachedOnlyMode}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all border flex items-center gap-1.5 shadow-2xs ${
                isCachedOnlyMode 
                  ? 'bg-slate-950 text-white border-slate-900 hover:bg-slate-800' 
                  : 'bg-white/90 text-slate-950 border-white hover:bg-white'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>{isCachedOnlyMode ? 'Exit Cached Mode' : 'Enable Cached Only'}</span>
            </button>

            {/* Check/Retry Button */}
            <button
              onClick={handleRetryConnection}
              disabled={isReconnecting}
              className="px-3 py-1.5 rounded-xl bg-slate-950/15 hover:bg-slate-950/25 text-slate-950 text-xs font-black transition-colors flex items-center gap-1.5 border border-slate-950/20 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReconnecting ? 'animate-spin' : ''}`} />
              <span>{isReconnecting ? 'Checking...' : 'Retry'}</span>
            </button>

            {/* Dismiss banner */}
            <button
              onClick={() => setIsDismissed(true)}
              className="p-1.5 text-slate-950/70 hover:text-slate-950 hover:bg-slate-950/10 rounded-lg transition-colors"
              title="Dismiss warning"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    );
  }

  // When fully online, render a discrete test/toggle trigger bar or null
  return (
    <div className="bg-slate-100 border-b border-slate-200/80 px-4 py-1.5 text-[11px] font-bold text-slate-600 flex items-center justify-between max-w-7xl mx-auto rounded-none lg:rounded-b-2xl mb-2">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-slate-700">Marketplace Online: Real-time synchronization active</span>
      </div>
      <button
        onClick={toggleCachedOnlyMode}
        className="flex items-center gap-1.5 text-slate-700 hover:text-emerald-700 px-2 py-0.5 rounded-lg hover:bg-white transition-all text-[10px] font-black uppercase tracking-wider border border-transparent hover:border-slate-200"
        title="Toggle cached-only browsing to save mobile bandwidth or test offline operation"
      >
        <Database className="w-3 h-3 text-slate-500" />
        <span>Go Offline (Cached Mode)</span>
      </button>
    </div>
  );
};
