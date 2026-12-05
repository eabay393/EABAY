import React, { useState, useEffect } from 'react';
import { 
  Download, Smartphone, Laptop, Apple, Play, Sparkles, Check, 
  ExternalLink, ShieldCheck, Zap, ArrowRight, Monitor
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useAppStore } from '../../store/useAppStore';

export const AppDownloadSection: React.FC = () => {
  const { setInstallModalOpen } = useAppStore();
  const { isInstallable, isInstalled, install, isIOS, isAndroid } = usePWAInstall();
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);

  useEffect(() => {
    // Detect whether currently running as an installed on-site standalone application
    const standalone = 
      (typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches) ||
      (typeof window !== 'undefined' && (window.navigator as any)?.standalone === true) ||
      (typeof document !== 'undefined' && document.referrer.includes('android-app://'));

    setIsStandaloneApp(standalone);
  }, []);

  // If already running inside the installed phone or desktop app, DO NOT render this section.
  // "The styling button should only appear if someone is opening the application via the website. 
  // If they are opening it via the on-site application, it must not come out."
  if (isStandaloneApp || isInstalled) {
    return null;
  }

  const handleDownloadClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (!outcome) {
        setInstallModalOpen(true);
      }
    } else {
      setInstallModalOpen(true);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 my-10 animate-in fade-in duration-300">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-[#042017] text-white p-6 sm:p-10 border border-emerald-500/30 shadow-2xl">
        
        {/* Glow Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          
          {/* Left Column: Heading & Value Proposition */}
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Official App Downloads</span>
              </span>
              <span className="text-xs text-slate-400 font-medium">• Available for Android, iOS &amp; Windows</span>
            </div>

            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-display tracking-tight leading-tight">
              Get the EABAY Super App
            </h3>

            <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
              Order food, browse markets, book couriers, and track live rider dispatches with 0MB app store delay. Installs directly to your home screen or desktop.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-bold text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Check className="w-4 h-4 text-emerald-400" /> Instant launch
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Check className="w-4 h-4 text-emerald-400" /> Works offline
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Check className="w-4 h-4 text-emerald-400" /> Push notifications
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Check className="w-4 h-4 text-emerald-400" /> 100% Free
              </span>
            </div>
          </div>

          {/* Right Column: Platform Action Badges & 1-Click Install */}
          <div className="w-full lg:w-auto flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            
            {/* Primary 1-Click Install Button */}
            <button
              onClick={handleDownloadClick}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-sm flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer group"
            >
              <Download className="w-5 h-5 stroke-[2.5] text-slate-950 group-hover:-translate-y-0.5 transition-transform" />
              <span>{isInstallable ? 'Install EABAY App Now' : 'Download Application'}</span>
              <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Platform Badges Row: Android / Play Store, iOS Safari, Windows Desktop */}
            <div className="grid grid-cols-3 gap-2 w-full">
              
              {/* Google Play / Android */}
              <button
                onClick={() => setInstallModalOpen(true)}
                className="p-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-left transition-all cursor-pointer group"
                title="Android App (com.eabay.app)"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Smartphone className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Android</span>
                </div>
                <span className="text-xs font-black text-white block">Google Play</span>
              </button>

              {/* Apple iOS */}
              <button
                onClick={() => setInstallModalOpen(true)}
                className="p-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-left transition-all cursor-pointer group"
                title="Apple iOS Safari PWA"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Smartphone className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">iPhone</span>
                </div>
                <span className="text-xs font-black text-white block">Apple iOS</span>
              </button>

              {/* Windows Desktop */}
              <button
                onClick={() => setInstallModalOpen(true)}
                className="p-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-left transition-all cursor-pointer group"
                title="Windows PC Desktop Application"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Monitor className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">PC / Mac</span>
                </div>
                <span className="text-xs font-black text-white block">Windows App</span>
              </button>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
