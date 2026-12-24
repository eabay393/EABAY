import React, { useState } from 'react';
import { 
  Download, X, Smartphone, Check, Sparkles, ShieldCheck, 
  WifiOff, Bell, Zap, Share, PlusSquare, ArrowRight, Laptop
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useAppStore } from '../../store/useAppStore';
import { APP_VERSION } from '../../constants/appInfo';

export const PWAInstallModal: React.FC = () => {
  const { isInstallModalOpen, setInstallModalOpen } = useAppStore();
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [installing, setInstalling] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isInstallModalOpen) return null;

  const handleInstallClick = async () => {
    setInstalling(true);
    const outcome = await install();
    setInstalling(false);
    if (outcome) {
      setSuccess(true);
      setTimeout(() => {
        setInstallModalOpen(false);
        setSuccess(false);
      }, 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col relative max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 px-6 py-5 flex items-center justify-between text-white relative">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-950/60 backdrop-blur-md border border-white/25 flex items-center justify-center overflow-hidden shadow-inner shrink-0">
              <img src="/icon.svg" alt="EABAY Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-black/20 text-[10px] font-black uppercase tracking-wider">
                  Official Super App
                </span>
                <span className="text-[11px] text-emerald-100 font-bold">• Free Download</span>
              </div>
              <h2 className="text-xl font-black font-display tracking-tight text-white">
                Download &amp; Install EABAY
              </h2>
            </div>
          </div>

          <button
            onClick={() => setInstallModalOpen(false)}
            className="w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* Status Message when already installed */}
          {isInstalled && (
            <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center gap-3 text-emerald-200 text-xs">
              <Check className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>
                <strong>App is already installed!</strong> You can launch EABAY directly from your device home screen or application list.
              </span>
            </div>
          )}

          {/* 1-Click Install Button (When browser supports native trigger) */}
          {isInstallable && !isInstalled && (
            <div className="space-y-3">
              <button
                onClick={handleInstallClick}
                disabled={installing}
                className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
              >
                <Download className="w-5 h-5 stroke-[2.5]" />
                <span>{installing ? 'Installing...' : '1-Tap Install on Device'}</span>
              </button>
              <p className="text-[11px] text-center text-slate-400 font-medium">
                Fast, secure installation. Takes only 2 seconds and uses less than 3 MB of space.
              </p>
            </div>
          )}

          {/* Guided Instructions for iOS Safari */}
          {isIOS && !isInstalled && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase text-amber-400 tracking-wider">
                <Smartphone className="w-4 h-4" />
                <span>How to Install on iPhone / iPad (Safari)</span>
              </div>
              <ol className="text-xs text-slate-300 space-y-2 font-medium list-decimal list-inside leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</span>
                  <span>Tap the <strong>Share</strong> button <Share className="w-3.5 h-3.5 inline mx-1 text-sky-400" /> at the bottom of Safari.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</span>
                  <span>Scroll down and select <strong>"Add to Home Screen"</strong> <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-emerald-400" />.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</span>
                  <span>Tap <strong>Add</strong> in the top-right corner. EABAY will now launch like a native mobile app!</span>
                </li>
              </ol>
            </div>
          )}

          {/* Guided Instructions for Android (Chrome / Brave / Samsung Internet) */}
          {!isInstallable && !isIOS && !isInstalled && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-400 tracking-wider">
                <Smartphone className="w-4 h-4" />
                <span>How to Install on Android / Mobile</span>
              </div>
              <ol className="text-xs text-slate-300 space-y-2 font-medium leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</span>
                  <span>Open browser menu (the <strong>⋮</strong> 3-dots icon at the top right).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</span>
                  <span>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-200 font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</span>
                  <span>Confirm by tapping <strong>Install</strong>.</span>
                </li>
              </ol>
            </div>
          )}

          {/* Desktop Chrome / Edge guide */}
          {!isIOS && !isAndroid && !isInstallable && !isInstalled && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2 font-black uppercase text-slate-300 text-[11px]">
                <Laptop className="w-4 h-4 text-emerald-400" />
                <span>Desktop Browser Installation</span>
              </div>
              <p className="leading-relaxed">
                Click the <strong>Install EABAY</strong> icon in your browser URL address bar (top right, computer icon with down arrow) or press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[10px]">Ctrl+D</kbd> / <kbd className="px-1.5 py-0.5 bg-slate-800 rounded font-mono text-[10px]">Cmd+D</kbd> to bookmark.
              </p>
            </div>
          )}

          {/* Key Advantages of Installed App */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
              Installed App Features
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Instant Launch</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  Opens full-screen without browser address bars.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>Offline Ready</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  View past orders, addresses, and cached menus offline.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                <div className="flex items-center gap-2 text-sky-400 text-xs font-bold">
                  <Bell className="w-3.5 h-3.5" />
                  <span>Live Dispatch</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  Push notifications for kitchen prep and rider delivery.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-1">
                <div className="flex items-center gap-2 text-purple-400 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Zero Bloatware</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  Updates automatically with 0MB store delay.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
            <span>Version: {APP_VERSION} (PWA Standalone)</span>
          </div>
          <button
            onClick={() => setInstallModalOpen(false)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
