import React from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const LocationPickerButton: React.FC = () => {
  const { currentLocation, setLocationModalOpen } = useAppStore();

  return (
    <button 
      onClick={() => setLocationModalOpen(true)}
      className="flex items-center gap-2 hover:bg-white/10 px-3 py-1.5 rounded-full transition-colors"
    >
      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
        <MapPin className="w-4 h-4 text-emerald-400" />
      </div>
      <div className="text-left hidden sm:block">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Deliver to</p>
        <div className="flex items-center gap-1">
          <p className="text-sm font-bold text-white leading-none truncate max-w-[150px]">
            {currentLocation ? `${currentLocation.city}, ${currentLocation.countryCode}` : 'Select Location'}
          </p>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </button>
  );
};
