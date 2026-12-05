import React from 'react';
import { 
  Globe, Sparkles, Check, Crown,
  MapPin, Store, HeartHandshake, ArrowLeft, 
  Code2, Rocket, Calendar, ShieldCheck, ShoppingBag, 
  Truck, UtensilsCrossed, Smartphone, CheckCircle2
} from 'lucide-react';
import { SocialMediaSection } from '../common/SocialMediaSection';

interface AboutProps {
  onBack?: () => void;
  className?: string;
  isModal?: boolean;
}

export const AboutEabay: React.FC<AboutProps> = ({
  onBack,
  className = '',
  isModal = false
}) => {

  return (
    <div className={`space-y-8 text-left font-sans ${className}`}>
      
      {/* Top Header & Navigation */}
      {onBack && (
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="text-xs font-semibold text-slate-400">
            About EABAY & Platform Story
          </span>
        </div>
      )}

      {/* =========================================================================
          SECTION 1: EABAY FULL DEFINITION, BACKGROUND & GREETING
         ========================================================================= */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-display tracking-tight">
                About EABAY
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-emerald-600">
                The Community On-Demand Super App
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
              Pan-African & Global Reach
            </span>
          </div>
        </div>

        {/* Warm Community Greeting */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
          <p className="text-xs font-black uppercase text-emerald-800 tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Community Greeting
          </p>
          <p className="text-sm font-medium text-slate-800 leading-relaxed">
            Salam, Sawubona, Karibu, Dumela, and warm greetings to our entire community. Welcome to EABAY. We are honored to connect customers, neighborhood kitchens, street vendors, and independent courier couriers through everyday technology built with care and respect.
          </p>
        </div>

        {/* Full Platform Definition */}
        <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
          <h3 className="text-base font-black text-slate-900">
            What is EABAY and How Does It Work?
          </h3>
          <p>
            EABAY is an integrated on-demand super app engineered to power everyday commerce across Africa and beyond. It brings together local restaurants, traditional street food cooks, fresh produce markets, neighborhood retail stores, and courier delivery into a unified, reliable platform.
          </p>
          <p>
            Unlike conventional delivery aggregators with high commission deductions, EABAY was built from the ground up to support local merchant margins. Merchants can receive customer orders through the app, manage their catalog, process WhatsApp orders, and offer localized payment options.
          </p>
        </div>

        {/* 3 Core Ecosystem Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">For Customers</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Order authentic hot food, daily groceries, and retail goods in seconds. Pay with telebirr, CBE Birr, Ozow Instant EFT, M-Pesa, or cash on delivery.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Store className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">For Merchants</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Register with payout details, upload product photos, link physical items via QR barcode scanning, and receive orders directly via WhatsApp or the portal.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <Truck className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">For Couriers</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Live dispatch routing, transparent delivery fees, customer OTP handover verification, and reliable rider workflows.
            </p>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 2: MISSION STATEMENT
         ========================================================================= */}
      <div className="bg-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 leading-relaxed">
          <span className="font-bold text-white">Mission Statement: </span>
          Technology should uplift communities. EABAY is built to equip local cooks, family-owned shops, and delivery riders with accessible digital commerce tools.
        </div>
      </div>

      {/* Official Social Media Community (@eabay12) */}
      <SocialMediaSection 
        variant="card"
        title="Official Social Media & Community Channels"
        subtitle="Follow @eabay12 across all major platforms for live merchant highlights, feature drops, and community support."
      />

    </div>
  );
};
