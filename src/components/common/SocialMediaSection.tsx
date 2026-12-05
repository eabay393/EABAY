import React, { useState } from 'react';
import { 
  ExternalLink, Share2, Sparkles, Check, Copy
} from 'lucide-react';
import { OFFICIAL_SOCIAL_LINKS, EABAY_SOCIAL_USERNAME } from '../../constants/socialLinks';
import {
  TikTokIcon, YouTubeIcon, InstagramIcon, XIcon,
  FacebookIcon, TelegramIcon, LinkedInIcon, WhatsAppIcon, KpagsmIcon
} from './SocialMediaIcons';

interface SocialMediaSectionProps {
  variant?: 'footer' | 'card' | 'compact';
  className?: string;
  title?: string;
  subtitle?: string;
}

export const SocialMediaSection: React.FC<SocialMediaSectionProps> = ({
  variant = 'card',
  className = '',
  title = 'Official Social Media Platforms',
  subtitle = 'Connect with EABAY across all verified channels — follow for live food drops, street merchant stories, and platform updates'
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyHandle = (e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(EABAY_SOCIAL_USERNAME);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getPlatformIcon = (id: string, className = 'w-4 h-4') => {
    switch (id) {
      case 'tiktok':
        return <TikTokIcon className={className} />;
      case 'kpagsm':
        return <KpagsmIcon className={className} />;
      case 'youtube':
        return <YouTubeIcon className={className} />;
      case 'instagram':
        return <InstagramIcon className={className} />;
      case 'x':
        return <XIcon className={className} />;
      case 'facebook':
        return <FacebookIcon className={className} />;
      case 'telegram':
        return <TelegramIcon className={className} />;
      case 'linkedin':
        return <LinkedInIcon className={className} />;
      case 'whatsapp':
        return <WhatsAppIcon className={className} />;
      default:
        return <Share2 className={className} />;
    }
  };

  const getCleanName = (name: string) => {
    if (name.includes('WhatsApp')) return 'WhatsApp';
    if (name.includes('X')) return 'X';
    return name.split(' ')[0];
  };

  // Compact Variant (Inline Pills)
  if (variant === 'compact') {
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        {OFFICIAL_SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title={`${getCleanName(item.name)} — ${EABAY_SOCIAL_USERNAME}`}
            className="px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-bold inline-flex items-center gap-2 transition-all shadow-xs"
          >
            <span className="text-slate-300 group-hover:text-white">
              {getPlatformIcon(item.id, 'w-3.5 h-3.5')}
            </span>
            <span>{getCleanName(item.name)}</span>
          </a>
        ))}
      </div>
    );
  }

  // Footer Variant (Smooth Single-Place Dock Bar)
  if (variant === 'footer') {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-bold text-white text-sm tracking-tight flex items-center gap-2">
              <Share2 className="w-4 h-4 text-emerald-400" />
              <span>Official Social Media</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Verified community networks — follow for announcements, drops, and live support
            </p>
          </div>

          <button
            onClick={handleCopyHandle}
            className="self-start sm:self-auto px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-800 hover:border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Click to copy handle"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-white">Copied {EABAY_SOCIAL_USERNAME}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>{EABAY_SOCIAL_USERNAME}</span>
              </>
            )}
          </button>
        </div>

        {/* Smooth single control row with brand logos & clean names */}
        <div className="bg-slate-950/90 rounded-2xl p-2.5 border border-slate-800/90 shadow-inner flex flex-wrap items-center justify-between gap-2">
          {OFFICIAL_SOCIAL_LINKS.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[100px] sm:min-w-[120px] py-2 px-3 rounded-xl bg-slate-900/60 hover:bg-slate-800/90 border border-slate-800/60 hover:border-slate-700 text-slate-300 hover:text-white transition-all flex items-center justify-center gap-2 group text-xs font-bold"
            >
              <span className="shrink-0 transition-transform group-hover:scale-110">
                {getPlatformIcon(item.id, 'w-4 h-4')}
              </span>
              <span className="tracking-tight">{getCleanName(item.name)}</span>
            </a>
          ))}
        </div>
      </div>
    );
  }

  // Full Card Variant (Prominently featured on Homepage)
  return (
    <div className={`p-6 sm:p-8 rounded-3xl bg-slate-950 border border-slate-800 text-white shadow-xl space-y-6 ${className}`}>
      
      {/* Header with Title and Single Verified Handle Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400" /> Official Channels
            </span>
            <span className="text-slate-500 text-xs">•</span>
            <span className="text-xs text-slate-400 font-medium">All platforms verified</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black font-display text-white">
            {title}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
            {subtitle}
          </p>
        </div>

        {/* Unified handle badge with 1-click copy */}
        <button
          onClick={handleCopyHandle}
          className="self-start sm:self-center px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold text-slate-200 hover:text-white flex items-center gap-2 transition-all cursor-pointer shadow-sm group"
          title="Click to copy handle"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-300 font-mono font-bold">Copied {EABAY_SOCIAL_USERNAME}</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition-colors" />
              <span className="font-mono text-emerald-400 font-bold">{EABAY_SOCIAL_USERNAME}</span>
              <span className="text-[10px] text-slate-400 uppercase font-black bg-slate-800 px-1.5 py-0.5 rounded">Verified</span>
            </>
          )}
        </button>
      </div>

      {/* Featured Social Platforms Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {OFFICIAL_SOCIAL_LINKS.map((item) => {
          // Customized badge per platform
          let badgeText = 'Official';
          let badgeColor = 'bg-slate-800 text-slate-300 border-slate-700';
          if (item.id === 'tiktok') {
            badgeText = 'Reels & Videos';
            badgeColor = 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30';
          } else if (item.id === 'kpagsm') {
            badgeText = 'Official App';
            badgeColor = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
          } else if (item.id === 'youtube') {
            badgeText = 'Live Docuseries';
            badgeColor = 'bg-red-500/10 text-red-300 border-red-500/30';
          } else if (item.id === 'instagram') {
            badgeText = 'Food Stories';
            badgeColor = 'bg-pink-500/10 text-pink-300 border-pink-500/30';
          } else if (item.id === 'telegram') {
            badgeText = 'Instant Deals';
            badgeColor = 'bg-sky-500/10 text-sky-300 border-sky-500/30';
          } else if (item.id === 'whatsapp') {
            badgeText = 'Chat & Orders';
            badgeColor = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30';
          } else if (item.id === 'x') {
            badgeText = 'Dispatches';
            badgeColor = 'bg-slate-800 text-slate-200 border-slate-700';
          }

          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between group shadow-sm hover:shadow-md hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center border border-slate-800/80 group-hover:border-slate-700 group-hover:scale-105 transition-all shrink-0">
                    {getPlatformIcon(item.id, 'w-5 h-5 text-slate-200 group-hover:text-white')}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${badgeColor}`}>
                    {badgeText}
                  </span>
                </div>

                <div className="mb-2">
                  <h4 className="text-sm font-black text-white group-hover:text-emerald-400 transition-colors flex items-center gap-1">
                    {item.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-slate-200">
                <span className="font-mono text-[11px] text-emerald-400/90">{EABAY_SOCIAL_USERNAME}</span>
                <span className="flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-white transition-colors">
                  Open <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-emerald-400" />
                </span>
              </div>
            </a>
          );
        })}
      </div>

      {/* Bottom Dispatch Ticker */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span>
            Follow our verified handle <strong className="text-white font-mono">{EABAY_SOCIAL_USERNAME}</strong> on TikTok, YouTube & Instagram for community highlights and merchant discounts.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] uppercase font-bold text-slate-500">Official Web:</span>
          <span className="font-mono text-emerald-400 font-bold text-xs">
            eabay.app
          </span>
        </div>
      </div>

    </div>
  );
};
