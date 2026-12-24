import React from 'react';
import {
  GraduationCap,
  Ticket,
  ShoppingBag,
  Newspaper,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Mail,
  MessageCircle,
  LifeBuoy,
  UtensilsCrossed,
  ShoppingBasket,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { buildSafeWhatsAppUrl } from '../lib/businessUrls';

const SUPPORT_EMAIL = 'eabayesa@gmail.com';
const SUPPORT_WHATSAPP = '+27732154120';

export const EDigitalHubView: React.FC = () => {
  const user = useAppStore((s) => s.user);
  const currentLocation = useAppStore((s) => s.currentLocation);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setAuthModalOpen = useAppStore((s) => s.setAuthModalOpen);

  const services = [
    {
      id: 'eabay_school',
      title: 'EABAY School',
      tagline: 'Students, Teachers & Schools',
      description:
        'Connected education hub where students, teachers, and schools manage profiles, school information, announcements, and academic communication.',
      icon: GraduationCap,
      accent: 'from-blue-600 to-indigo-700',
      badge: 'Education Network',
      cta: 'Open EABAY School',
      features: ['Student & teacher dashboards', 'Institutional school profiles', 'Announcements & resources'],
    },
    {
      id: 'eabay_lucky',
      title: 'EABAY Lucky',
      tagline: 'Lucky-Number Listings & Seller Portal',
      description:
        'Browse cars, laptops, phones, and featured items with live lucky-number selection. Publish your own listings using your existing EABAY account.',
      icon: Ticket,
      accent: 'from-amber-500 to-orange-600',
      badge: 'Number Selection',
      cta: 'Open EABAY Lucky',
      features: ['Browse & select numbers', 'Seller listing manager', 'Independent seller payments'],
    },
    {
      id: 'eabay_news',
      title: 'EABAY News',
      tagline: 'Community News & Social Feed',
      description:
        'Share local updates, photos, comments, likes, and optional Zoom or Google Meet links with your nearby community.',
      icon: Newspaper,
      accent: 'from-rose-600 to-pink-700',
      badge: 'Community Feed',
      cta: 'Open EABAY News',
      features: ['Local & nearby news feed', 'Comments, likes & following', 'Optional meeting links'],
    },
    {
      id: 'nearby_services',
      title: 'Nearby Services',
      tagline: 'Local Discovery & Opportunities',
      description:
        'Find real nearby businesses, schools, restaurants, shops, jobs, professional services, and community information in your area.',
      icon: MapPin,
      accent: 'from-slate-800 to-slate-950',
      badge: 'Location Discovery',
      cta: 'Explore Nearby',
      features: ['Live category & city filters', 'Real platform listings only', 'Post your own listing'],
    },
  ];

  const waHref = buildSafeWhatsAppUrl(
    SUPPORT_WHATSAPP,
    'Hello EABAY Support, I have a question about E-DIGITAL services.'
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-14">
      {/* Hero Banner */}
      <section className="bg-[#0F172A] text-white pt-10 pb-16 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block px-3 py-1 rounded-md bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[11px] font-black uppercase tracking-widest">
              E-DIGITAL Ecosystem
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight leading-tight">
              One EABAY Account. Every Digital &amp; Local Service.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed">
              Sign in once to access EABAY School, EABAY Lucky, EABAY News, and Nearby Services — plus Food, Groceries, and Shop from the main navigation bar.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 sm:p-5 min-w-[270px] space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-black">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Single Connected Account</span>
            </div>
            {user ? (
              <div className="text-xs text-slate-200 space-y-1">
                <p className="font-bold text-white truncate">{user.displayName || user.email}</p>
                <p className="text-slate-300">
                  Location: {currentLocation?.city || 'Not set'}
                  {currentLocation?.country ? `, ${currentLocation.country}` : ''}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('account')}
                  className="mt-1 inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-black cursor-pointer"
                >
                  Manage Account <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-300">
                  Sign in once to publish listings, join EABAY School, or share community news.
                </p>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black transition-colors cursor-pointer"
                >
                  Sign In / Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main E-DIGITAL Services Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-20 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((svc) => {
            const Icon = svc.icon;
            return (
              <article
                key={svc.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all overflow-hidden flex flex-col"
              >
                <div className={`bg-gradient-to-br ${svc.accent} p-6 text-white relative overflow-hidden`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-black/20 text-white/95">
                      {svc.badge}
                    </span>
                  </div>
                  <h2 className="mt-4 text-2xl font-black font-display tracking-tight">{svc.title}</h2>
                  <p className="text-xs font-bold text-white/85 mt-0.5">{svc.tagline}</p>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                      {svc.description}
                    </p>
                    <ul className="space-y-1.5 text-xs font-bold text-slate-700">
                      {svc.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab(svc.id)}
                    className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>{svc.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}

          {/* Connected Core Services Shortcut Card */}
          <article className="bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-sm p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300">
                Also Connected
              </span>
              <h2 className="text-2xl font-black font-display">Core Marketplace</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Move smoothly between E-DIGITAL and your everyday Food, Groceries, and partner dashboards using the exact same sign-in session.
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('food')}
                  className="p-3 rounded-2xl bg-white/10 hover:bg-white/15 text-left transition-colors cursor-pointer"
                >
                  <UtensilsCrossed className="w-4 h-4 text-rose-400 mb-1.5" />
                  <span className="block text-xs font-black">EABAY Food</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('groceries')}
                  className="p-3 rounded-2xl bg-white/10 hover:bg-white/15 text-left transition-colors cursor-pointer"
                >
                  <ShoppingBasket className="w-4 h-4 text-sky-400 mb-1.5" />
                  <span className="block text-xs font-black">Groceries</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-black text-emerald-300">
                <LifeBuoy className="w-4 h-4" />
                <span>EABAY Customer Support</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </a>
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('support')}
                className="w-full py-2 text-[11px] font-bold text-slate-300 hover:text-white underline cursor-pointer"
              >
                Open Full Help &amp; Support Center
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
