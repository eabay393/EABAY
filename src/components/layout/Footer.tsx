import React from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { EabayLogo } from '../common/EabayLogo';
import { useTranslation, SUPPORTED_LANGUAGES } from '../../lib/i18n';
import { SUPPORTED_COUNTRIES } from '../../data/countries';
import { SocialMediaSection } from '../common/SocialMediaSection';

export const Footer: React.FC = () => {
  const { 
    setActiveTab, 
    setLocationModalOpen, 
    currentLocation, 
    language, 
    setLanguage,
    setAuthModalOpen,
    setInstallModalOpen,
    setAiModalOpen
  } = useAppStore();
  const { t } = useTranslation(language);

  const currentCountry = SUPPORTED_COUNTRIES.find(c => c.code === currentLocation?.countryCode) || SUPPORTED_COUNTRIES[0];

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-12 pb-24 lg:pb-12 font-sans selection:bg-emerald-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* --- Top Row: Brand & Mission --- */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-10 border-b border-slate-900 gap-6">
          <div className="max-w-md space-y-2">
            <div className="flex items-center gap-3">
              <EabayLogo light size="lg" />
            </div>
            <p className="text-xs text-slate-400 font-normal leading-relaxed">
              Everyday on-demand marketplace connecting communities to local restaurants, groceries, courier logistics, and retail merchants.
            </p>
          </div>

          {/* Regional & Language Selectors */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setLocationModalOpen(true)}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-200 transition-colors"
            >
              <span>{currentCountry.flag}</span>
              <span>{currentCountry.name} ({currentCountry.currencyCode})</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs text-slate-300">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-slate-200 font-semibold outline-none cursor-pointer text-xs"
              >
                {SUPPORTED_LANGUAGES.map(lang => (
                  <option key={lang.languageCode} value={lang.languageCode} className="bg-slate-900 text-white">
                    {lang.languageName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* --- Middle Navigation Grid: Clean 4 Columns --- */}
        <div className="py-10 border-b border-slate-900 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          
          {/* Column 1: Explore */}
          <div className="space-y-3">
            <p className="font-bold text-white text-[13px] tracking-tight">{t('footer.explore') || 'Explore'}</p>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={() => setActiveTab('food')} className="hover:text-white transition-colors cursor-pointer">
                  {t('nav.food') || 'Food & Dining'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('groceries')} className="hover:text-white transition-colors cursor-pointer">
                  {t('nav.groceries') || 'Groceries & Markets'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('shop')} className="hover:text-white transition-colors cursor-pointer">
                  {t('nav.shop') || 'Retail & Marketplace'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('e_digital')} className="hover:text-white transition-colors cursor-pointer text-amber-300 font-semibold">
                  E-Digital (Cards & News)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('courier')} className="hover:text-white transition-colors cursor-pointer">
                  {t('home.sendPackage') || 'Courier Delivery'}
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('hotels')} className="hover:text-white transition-colors cursor-pointer">
                  {t('nav.hotels') || 'Hotels & Lodges'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Partner With Us */}
          <div className="space-y-3">
            <p className="font-bold text-white text-[13px] tracking-tight">Partner With Us</p>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={() => setAuthModalOpen(true)} className="hover:text-white transition-colors">
                  Become a Delivery Courier
                </button>
              </li>
              <li>
                <button onClick={() => setAuthModalOpen(true)} className="hover:text-white transition-colors">
                  Register Restaurant
                </button>
              </li>
              <li>
                <button onClick={() => setAuthModalOpen(true)} className="hover:text-white transition-colors">
                  Sell as a Merchant
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('business_dashboard')} className="hover:text-white transition-colors">
                  Merchant Hub
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Platform */}
          <div className="space-y-3">
            <p className="font-bold text-white text-[13px] tracking-tight">Platform</p>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={() => setInstallModalOpen(true)} className="hover:text-emerald-400 text-emerald-400 font-bold transition-colors flex items-center gap-1.5 cursor-pointer">
                  <span>Download EABAY App</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">PWA</span>
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('jobs')} className="hover:text-white transition-colors">
                  Careers & Hiring
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('support')} className="hover:text-white transition-colors">
                  Help Center & FAQs
                </button>
              </li>
              <li>
                <button onClick={() => setAiModalOpen(true)} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  Virtual Assistant
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('promotions')} className="hover:text-white transition-colors">
                  Promotions & Deals
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Policy */}
          <div className="space-y-3">
            <p className="font-bold text-white text-[13px] tracking-tight">Legal & Policy</p>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={() => setActiveTab('compliance')} className="hover:text-white transition-colors">
                  Community Guidelines
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('compliance')} className="hover:text-white transition-colors">
                  Terms of Service
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('privacy')} className="hover:text-white transition-colors">
                  Privacy Policy & Data Rights
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('eula')} className="hover:text-white transition-colors">
                  EULA (End User License Agreement)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('about')} className="hover:text-white transition-colors">
                  About EABAY (Services & Delivery)
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* --- Middle Row: Official Social Media (@eabay12) --- */}
        <SocialMediaSection variant="footer" className="py-8 border-t border-slate-900" />

        {/* --- Bottom Row: Copyright, Guidelines, Terms, Privacy, EULA, About EABAY --- */}
        <div className="pt-6 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1.5 text-center md:text-left">
            <span>© 2026 EABAY. All rights reserved.</span>
            <span>•</span>
            <button onClick={() => setActiveTab('compliance')} className="hover:text-slate-300 transition-colors cursor-pointer">
              Guidelines
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('compliance')} className="hover:text-slate-300 transition-colors cursor-pointer">
              Terms
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('privacy')} className="hover:text-slate-300 transition-colors cursor-pointer">
              Privacy
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('eula')} className="hover:text-slate-300 transition-colors cursor-pointer">
              EULA
            </button>
            <span>•</span>
            <button onClick={() => setActiveTab('about')} className="hover:text-slate-300 transition-colors cursor-pointer font-medium">
              About EABAY
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
