import React from 'react';
import { 
  Building2, UtensilsCrossed, ShoppingBag, Truck, Package, 
  Bed, Briefcase, Settings, Printer, ShieldCheck, 
  CheckCircle2, ArrowRight, Zap, Globe, HeartHandshake, 
  MapPin, Clock, Smartphone, Sparkles, Scale, Layers
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  APP_NAME,
  APP_VERSION,
  FOUNDER_NAME,
  ABOUT_ATTRIBUTION
} from '../../constants/appInfo';

interface AboutEabayProjectProps {
  onBack?: () => void;
  className?: string;
}

export const AboutEabayProject: React.FC<AboutEabayProjectProps> = ({
  onBack,
  className = ''
}) => {
  const { setActiveTab } = useAppStore();

  return (
    <div className={`space-y-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm text-left ${className}`}>
      
      {/* Header */}
      <div className="border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
            Platform Overview
          </span>
          <span className="text-xs text-slate-400 font-mono">Version {APP_VERSION}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display">
          About {APP_NAME}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
          The multi-vertical marketplace and on-demand delivery platform.
        </p>
      </div>

      {/* 1. What is EABAY? */}
      <div className="space-y-3">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
          <Globe className="w-5 h-5 text-emerald-600" />
          <span>What is EABAY?</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          <strong>EABAY</strong> is a unified digital commerce ecosystem engineered to connect everyday consumers directly with local kitchens, neighborhood grocery markets, retail shops, certified service providers, and independent couriers across Africa and emerging global markets.
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Designed to support independent merchants and neighborhood kitchens without burdensome commission penalties, EABAY was built from the ground up to provide transparent pricing for buyers and fair tools for local cooks, drivers, and artisans.
        </p>
      </div>

      {/* 2. What EABAY Does for Customers */}
      <div className="space-y-3 pt-2">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-emerald-600" />
          <span>What EABAY Does for Customers</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          EABAY eliminates the need to switch between ten different apps by bringing all daily community necessities into one intuitive, high-speed interface:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">Food & Dining</h4>
              <p className="text-[11px] text-slate-500">Order from neighborhood street cooks, local bakeries, and premier restaurants at fair in-store menu prices.</p>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">Fresh Groceries</h4>
              <p className="text-[11px] text-slate-500">Pantry essentials, fresh produce, and butcher cuts delivered straight from local markets in under 45 minutes.</p>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">Retail & Electronics</h4>
              <p className="text-[11px] text-slate-500">Verified gadgets, fashion, home goods, and stationery from authenticated local stores.</p>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">Instant Courier Delivery</h4>
              <p className="text-[11px] text-slate-500">On-demand point-to-point document and parcel delivery with live map tracking and 4-digit PIN handovers.</p>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Bed className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">Hotels & Stays</h4>
              <p className="text-[11px] text-slate-500">Verified hotel rooms, guesthouses, and lodges with instant reservation confirmations.</p>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900">Trades & Services</h4>
              <p className="text-[11px] text-slate-500">Certified local electricians, plumbers, painters, and technical repair specialists on demand.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. What EABAY Delivers (Delivery & Security Standards) */}
      <div className="space-y-3 pt-2">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
          <Truck className="w-5 h-5 text-emerald-600" />
          <span>What EABAY Delivers</span>
        </h3>
        
        <div className="space-y-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-950">Real-Time Dispatch Radar:</strong> Live vehicle vector telemetry, dynamic countdown clock, and direct phone/WhatsApp contact with your assigned rider.
            </div>
          </div>

          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-950">Secure OTP Handover (Code 5923):</strong> Every courier delivery requires a 4-digit verification code confirmed on the driver's device before payment is released.
            </div>
          </div>

          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-950">Multi-Currency Sovereignty:</strong> Transparent pricing in South African Rand (ZAR), Ethiopian Birr (ETB), US Dollars ($), and British Pounds (£) without deceptive foreign exchange penalties.
            </div>
          </div>

          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-950">Direct WhatsApp Ordering:</strong> One-tap ordering desk for customers who prefer chatting directly with cooks or receiving live voice support.
            </div>
          </div>
        </div>
      </div>

      {/* 4. EABAY Project Details */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-600" />
          <span>EABAY Project Details</span>
        </h3>
        <div className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <p>
            <strong>Project Architecture:</strong> Engineered as a Progressive Web App (PWA) with instant offline cache capabilities, localized telemetry radar, and zero-downtime microservices.
          </p>
          <p>
            <strong>Merchant Protection:</strong> 0% predatory aggregator fee model. Merchants keep what they earn, helping preserve authentic family culinary heritage and community wealth.
          </p>
        </div>
      </div>

      {/* 5. Credits (Single Official Attribution Section) */}
      <div className="pt-2 border-t border-slate-100">
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 sm:p-6">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
              Credits
            </span>
            <h4 className="text-base sm:text-lg font-black text-slate-900 font-display tracking-tight">
              {FOUNDER_NAME}
            </h4>
            <p className="text-xs font-semibold text-emerald-700">
              Founder, Designer, Developer &amp; Application Administrator
            </p>
            <p className="text-xs text-slate-500 pt-1">
              {ABOUT_ATTRIBUTION}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
        <button
          onClick={() => setActiveTab('home')}
          className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-colors cursor-pointer"
        >
          Explore Marketplace
        </button>
        <span className="text-[11px] font-bold text-slate-400">
          {APP_NAME} • Version {APP_VERSION}
        </span>
      </div>

    </div>
  );
};
