import React from 'react';
import { EabayLogo } from './EabayLogo';

interface BrandLoadingScreenProps {
  message?: string;
  compact?: boolean;
}

export const BrandLoadingScreen: React.FC<BrandLoadingScreenProps> = ({
  message = 'Loading EABAY...',
  compact = false,
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center bg-slate-50 px-6 text-center ${
        compact ? 'min-h-[45vh] py-12' : 'min-h-screen'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="mb-5">
        <EabayLogo size={compact ? 'md' : 'lg'} showSubtext={!compact} />
      </div>
      <div className="flex items-center gap-2 text-slate-600 text-xs sm:text-sm font-bold">
        <span
          className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin shrink-0"
          aria-hidden="true"
        />
        <span>{message}</span>
      </div>
    </div>
  );
};
