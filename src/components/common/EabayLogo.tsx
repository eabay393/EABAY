import React from 'react';

export const EabayLogo: React.FC<{ 
  className?: string; 
  light?: boolean;
  showSubtext?: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ className = '', light = false, showSubtext = false, size = 'md' }) => {
  const svgSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14 md:w-16 md:h-16' : 'w-10 h-10 md:w-12 md:h-12';
  const textSize = size === 'sm' ? 'text-lg md:text-xl' : size === 'lg' ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl';

  return (
    <div className={`flex items-center gap-2 md:gap-2.5 ${className}`}>
      <div className="relative flex items-center justify-center shrink-0">
        {/* Crisp, Iconic EABAY Monogram with Pan-African Tricolor Harmony */}
        <svg 
          viewBox="0 0 100 100" 
          className={`${svgSize} drop-shadow-md transition-transform duration-200 group-hover:scale-105`} 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle modern rounded background badge */}
          <rect width="100" height="100" rx="26" fill={light ? "#0B132B" : "#0F172A"} />
          <rect x="1.5" y="1.5" width="97" height="97" rx="24.5" stroke={light ? "rgba(255,255,255,0.12)" : "rgba(16,185,129,0.25)"} strokeWidth="2.5"/>
          
          {/* Left vertical backbone spine (Emerald Green) */}
          <rect x="20" y="20" width="16" height="60" rx="8" fill="#10B981" />
          
          {/* Top dynamic horizontal wing (Sun-Gold Yellow) */}
          <path 
            d="M28 20 H74 C78.4 20 81.5 24.2 80.2 28.4 L78 35 C77 38 74.2 40 71 40 H28 V20 Z" 
            fill="#FBBF24"
          />
          
          {/* Middle dynamic wing (Emerald Green) */}
          <path 
            d="M28 43 H64 C67.8 43 70.6 46.8 69.4 50.4 L67.8 55 C66.8 58 64 60 60.8 60 H28 V43 Z" 
            fill="#10B981"
          />
          
          {/* Bottom dynamic wing (Crimson Red) */}
          <path 
            d="M28 63 H72 C76.4 63 79.5 67.2 78.2 71.4 L76 78 C75 81 72.2 83 69 83 H28 V63 Z" 
            fill="#EF4444"
          />

          {/* Forward Speed Dot (White/Light Sparkle) */}
          <circle cx="83" cy="24" r="3.5" fill="#FBBF24" opacity="0.9" />
        </svg>
      </div>

      <div className="flex flex-col justify-center">
        <div className="flex items-center gap-1">
          <span className={`${textSize} font-black tracking-tight ${light ? 'text-white' : 'text-[#0F172A]'} leading-none font-display`}>
            EABAY
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 self-baseline mt-1"></span>
        </div>
        {showSubtext && size !== 'sm' && (
          <span className={`text-[8px] md:text-[10px] font-bold mt-0.5 tracking-wider uppercase ${light ? 'text-emerald-400' : 'text-emerald-600'}`}>
            Shop • Food • Delivery • Escrow
          </span>
        )}
      </div>
    </div>
  );
};
