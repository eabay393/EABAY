export const EABAY_SOCIAL_USERNAME = '@eabay12';
export const EABAY_SOCIAL_HANDLE = 'eabay12';

export interface SocialMediaLink {
  id: string;
  name: string;
  handle: string;
  url: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  description: string;
}

export const OFFICIAL_SOCIAL_LINKS: SocialMediaLink[] = [
  {
    id: 'x',
    name: 'X (Twitter)',
    handle: '@eabay12',
    url: 'https://x.com/eabay12',
    color: '#000000',
    bgClass: 'bg-slate-900 hover:bg-slate-800',
    textClass: 'text-white',
    borderClass: 'border-slate-800 hover:border-slate-700',
    description: 'Official announcements, founder dispatches & platform updates'
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@eabay12',
    url: 'https://instagram.com/eabay12',
    color: '#E1306C',
    bgClass: 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 hover:opacity-90',
    textClass: 'text-white',
    borderClass: 'border-pink-500/40',
    description: 'Local food stories, street merchants & community spotlights'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@eabay12',
    url: 'https://tiktok.com/@eabay12',
    color: '#000000',
    bgClass: 'bg-black hover:bg-slate-900',
    textClass: 'text-white',
    borderClass: 'border-slate-800 hover:border-cyan-500/50',
    description: 'Short reels, rider journeys & everyday market culture'
  },
  {
    id: 'kpagsm',
    name: 'KPAGSM',
    handle: '@eabay12',
    url: 'https://kpagsm.com/eabay12',
    color: '#10B981',
    bgClass: 'bg-slate-900 hover:bg-slate-850',
    textClass: 'text-white',
    borderClass: 'border-emerald-500/40',
    description: 'KPAGSM official app channel & community downloads'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@eabay12',
    url: 'https://youtube.com/@eabay12',
    color: '#FF0000',
    bgClass: 'bg-red-600 hover:bg-red-500',
    textClass: 'text-white',
    borderClass: 'border-red-500/40',
    description: 'Watch live broadcasts, super-app docuseries & tutorials'
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: '@eabay12',
    url: 'https://facebook.com/eabay12',
    color: '#1877F2',
    bgClass: 'bg-blue-600 hover:bg-blue-500',
    textClass: 'text-white',
    borderClass: 'border-blue-500/40',
    description: 'Community events, regional announcements & merchant groups'
  },
  {
    id: 'telegram',
    name: 'Telegram',
    handle: '@eabay12',
    url: 'https://t.me/eabay12',
    color: '#229ED9',
    bgClass: 'bg-sky-500 hover:bg-sky-400',
    textClass: 'text-white',
    borderClass: 'border-sky-400/40',
    description: 'Instant community channel, live order alerts & news'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: '@eabay12',
    url: 'https://linkedin.com/company/eabay12',
    color: '#0A66C2',
    bgClass: 'bg-blue-700 hover:bg-blue-600',
    textClass: 'text-white',
    borderClass: 'border-blue-600/40',
    description: 'Corporate careers, engineering articles & pan-African partnerships'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Community',
    handle: '@eabay12',
    url: 'https://wa.me/27732154120?text=Hello%20EABAY%20(@eabay12)%20Community',
    color: '#25D366',
    bgClass: 'bg-emerald-600 hover:bg-emerald-500',
    textClass: 'text-white',
    borderClass: 'border-emerald-500/40',
    description: 'Direct 1-on-1 customer service, rider dispatch & orders'
  }
];
