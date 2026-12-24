import React from 'react';
import { ExternalLink, Instagram, Facebook, Youtube, Music2, AtSign } from 'lucide-react';
import { getSafeExternalHref } from '../../lib/businessUrls';

interface SocialLinksMap {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  twitter?: string;
  youtube?: string;
}

interface BusinessSocialLinksProps {
  socialLinks?: SocialLinksMap | null;
  className?: string;
}

const PLATFORMS: Array<{
  key: keyof SocialLinksMap;
  label: string;
  icon: React.FC<{ className?: string }>;
  hoverClass: string;
}> = [
  { key: 'instagram', label: 'Instagram', icon: Instagram, hoverClass: 'hover:bg-pink-50 hover:text-pink-700 hover:border-pink-200' },
  { key: 'facebook', label: 'Facebook', icon: Facebook, hoverClass: 'hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200' },
  { key: 'tiktok', label: 'TikTok', icon: Music2, hoverClass: 'hover:bg-slate-900 hover:text-white hover:border-slate-900' },
  { key: 'twitter', label: 'X / Twitter', icon: AtSign, hoverClass: 'hover:bg-slate-900 hover:text-white hover:border-slate-900' },
  { key: 'youtube', label: 'YouTube', icon: Youtube, hoverClass: 'hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200' },
];

export const BusinessSocialLinks: React.FC<BusinessSocialLinksProps> = ({
  socialLinks,
  className = '',
}) => {
  if (!socialLinks) return null;

  const valid = PLATFORMS.map((p) => {
    const href = getSafeExternalHref(socialLinks[p.key]);
    return href ? { ...p, href } : null;
  }).filter(Boolean) as Array<(typeof PLATFORMS)[number] & { href: string }>;

  if (valid.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {valid.map(({ key, label, icon: Icon, hoverClass, href }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${hoverClass}`}
        >
          <Icon className="w-3.5 h-3.5" />
          <span>{label}</span>
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      ))}
    </div>
  );
};
