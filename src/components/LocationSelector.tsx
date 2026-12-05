import React from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';

interface LocationSelectorProps {
  variant?: 'header' | 'compact' | 'banner' | 'pill';
  className?: string;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({ 
  variant = 'header',
  className = '' 
}) => {
  const { currentLocation, setLocationModalOpen, language } = useAppStore();
  const { t } = useTranslation(language);

  const displayLocation = currentLocation 
    ? [currentLocation.district, currentLocation.city, currentLocation.countryCode || currentLocation.country].filter(Boolean).join(', ')
    : t('header.location');

  if (variant === 'banner') {
    return (
      <div className={`p-4 bg-emerald-50 rounded-2xl border border-emerald-200/60 flex items-center justify-between ${className}`}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
              Active Delivery Destination
            </p>
            <p className="text-sm font-black text-slate-900 truncate">
              {displayLocation}
            </p>
          </div>
        </div>
        <button
          onClick={() => setLocationModalOpen(true)}
          className="text-xs font-black px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors shrink-0 shadow-sm"
        >
          {t('location.changeAddress')}
        </button>
      </div>
    );
  }

  if (variant === 'pill') {
    return (
      <button
        onClick={() => setLocationModalOpen(true)}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors ${className}`}
      >
        <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
        <span className="truncate max-w-[140px]">{currentLocation?.city || t('header.location')}</span>
        <ChevronDown className="w-3 h-3 text-emerald-600 shrink-0" />
      </button>
    );
  }

  return (
    <button 
      onClick={() => setLocationModalOpen(true)}
      className={`flex items-center gap-2 hover:bg-white/10 px-3 py-1.5 rounded-full transition-colors ${className}`}
      aria-label="Select delivery location"
    >
      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
        <MapPin className="w-4 h-4 text-emerald-400" />
      </div>
      <div className="text-left hidden sm:block">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
          {t('food.delivery') || 'Deliver to'}
        </p>
        <div className="flex items-center gap-1">
          <p className="text-sm font-bold text-white leading-none truncate max-w-[150px]">
            {displayLocation}
          </p>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </button>
  );
};
