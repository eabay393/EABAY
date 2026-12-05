import React from 'react';
import { 
  Crown, MapPin, Globe, Sparkles, Check, 
  Store, HeartHandshake, ArrowLeft, Code2, Rocket, Calendar, 
  ShieldCheck, ShoppingBag, Truck, UtensilsCrossed, Smartphone, 
  CheckCircle2, Compass, Award, ExternalLink, LifeBuoy
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SocialMediaSection } from '../components/common/SocialMediaSection';

interface AboutEabayViewProps {
  onBack?: () => void;
  className?: string;
}

export const AboutEabayView: React.FC<AboutEabayViewProps> = ({
  onBack,
  className = ''
}) => {
  const { setActiveTab } = useAppStore();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      setActiveTab('home');
    }
  };

  return (
    <div className={`min-h-screen bg-slate-50 pb-20 ${className}`}>
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-30 px-4 py-3 shadow-2xs">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button 
            onClick={handleBack}
            className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-600" />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Official Platform Attribution
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-300">
        
        {/* Header Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-[#032319] text-white p-6 sm:p-10 border border-emerald-500/30 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-4 text-left">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold uppercase tracking-wider">
              <span>About EABAY</span>
            </span>

            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-display tracking-tight">
                EABAY Platform Overview
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-3xl font-medium leading-relaxed">
                The multi-vertical marketplace and on-demand delivery platform.
              </p>
            </div>
          </div>
        </div>

        {/* Platform Overview & Community Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-4 text-slate-800">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 font-display">About EABAY</h2>
                  <p className="text-xs text-slate-500 font-semibold">Multi-vertical marketplace and on-demand delivery platform</p>
                </div>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-slate-700">
                <p>
                  <strong>EABAY</strong> (The World in Your Hands) connects customers, neighborhood kitchens, grocery markets, retail shops, and independent couriers in one unified application.
                </p>
                <p>
                  Built from the ground up with localized payment workflows, direct merchant communication, and live delivery tracking, the platform empowers small businesses to serve customers directly.
                </p>
              </div>
            </div>

            {/* Cultural Greetings Banner */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">
                Inclusive Community Greetings
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="block text-base font-black text-emerald-600 font-display">Salam!</span>
                  <span className="text-[11px] font-bold text-slate-500">Ethiopia &amp; Horn</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="block text-base font-black text-emerald-600 font-display">Sawubona!</span>
                  <span className="text-[11px] font-bold text-slate-500">South Africa</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="block text-base font-black text-emerald-600 font-display">Karibu!</span>
                  <span className="text-[11px] font-bold text-slate-500">East Africa</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="block text-base font-black text-emerald-600 font-display">Dumela!</span>
                  <span className="text-[11px] font-bold text-slate-500">Southern Africa</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-md border border-slate-800 space-y-4">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-emerald-400" />
                <h4 className="text-sm font-black text-white">Explore EABAY</h4>
              </div>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                Browse local restaurants, groceries, retail stores, and courier services across the platform.
              </p>
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => setActiveTab('food')}
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-colors cursor-pointer"
                >
                  Explore Food &amp; Dining
                </button>
                <button
                  onClick={() => setActiveTab('shop')}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-black transition-colors cursor-pointer"
                >
                  Browse Retail Marketplace
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Official Social Media Community (@eabay12) */}
        <SocialMediaSection 
          variant="card"
          title="Official Social Media & Community Channels"
          subtitle="Follow @eabay12 across all major platforms for live merchant highlights, feature drops, and platform updates."
        />

      </div>
    </div>
  );
};
