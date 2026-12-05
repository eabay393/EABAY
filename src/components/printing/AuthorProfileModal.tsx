import React, { useState } from 'react';
import { 
  X, CheckCircle2, MessageSquare, Star, Award, 
  MapPin, Heart, Share2, Briefcase, ExternalLink, 
  Palette, Sparkles, Check, UserPlus, UserCheck
} from 'lucide-react';
import { CardCreator } from '../../data/edigitalData';

interface AuthorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  creator: CardCreator | null;
  onOrderWithCreator?: (creator: CardCreator) => void;
}

export const AuthorProfileModal: React.FC<AuthorProfileModalProps> = ({
  isOpen,
  onClose,
  creator,
  onOrderWithCreator
}) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(creator?.followers || 1200);

  if (!isOpen || !creator) return null;

  const handleToggleFollow = () => {
    if (isFollowing) {
      setIsFollowing(false);
      setFollowerCount(prev => prev - 1);
    } else {
      setIsFollowing(true);
      setFollowerCount(prev => prev + 1);
    }
  };

  const handleOpenWhatsApp = () => {
    const text = `Hello ${creator.name}! 👋
I found your Card Doer profile on EABAY E-Digital.
I would like to discuss a custom card design / print project:
• Creator Specialty: ${creator.specialties[0]}
• Rate: R ${creator.priceZAR} / $ ${creator.priceUSD}
Please let me know your availability for a custom proof!`;

    const target = creator.whatsapp.replace(/[^0-9]/g, '') || '27732154120';
    window.open(`https://wa.me/${target}?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      
      <div className="bg-white rounded-[28px] max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900">
        
        {/* Top Cover Banner */}
        <div className="relative h-28 bg-gradient-to-r from-slate-950 via-purple-950 to-slate-900 p-4 flex items-start justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-purple-300 border border-white/15 backdrop-blur-md">
            Verified Card Doer Profile
          </span>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Header (Avatar overlapping cover) */}
        <div className="px-6 pb-6 pt-0 -mt-12 space-y-4 overflow-y-auto flex-1">
          
          <div className="flex items-end justify-between gap-3">
            <div className="relative">
              <img
                src={creator.avatarUrl}
                alt={creator.name}
                className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-xl bg-slate-100"
              />
              {creator.verified && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            <button
              onClick={handleToggleFollow}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                isFollowing
                  ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-md'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Following</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Follow</span>
                </>
              )}
            </button>
          </div>

          <div>
            <h3 className="text-xl font-black text-slate-900 font-display flex items-center gap-2">
              {creator.name}
            </h3>
            <p className="text-xs font-bold text-purple-700 mt-0.5">
              {creator.title}
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {creator.location}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-amber-500 font-black">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {creator.rating} ({creator.reviewCount})
              </span>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Cards Done</span>
              <strong className="text-sm font-black text-slate-900">{creator.completedCards}+</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Followers</span>
              <strong className="text-sm font-black text-slate-900">{followerCount.toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Starting Fee</span>
              <strong className="text-sm font-black text-emerald-700">R {creator.priceZAR} / ${creator.priceUSD}</strong>
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-1 text-xs">
            <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">About Creator</span>
            <p className="text-slate-700 leading-relaxed font-medium bg-slate-50/60 p-3 rounded-xl border border-slate-100">
              "{creator.bio}"
            </p>
          </div>

          {/* Specialties Pills */}
          <div className="space-y-1.5 text-xs">
            <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">Design Specialties</span>
            <div className="flex flex-wrap gap-1.5">
              {creator.specialties.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-900 font-bold text-[11px] border border-purple-200"
                >
                  ✓ {s}
                </span>
              ))}
            </div>
          </div>

          {/* Action Buttons: WhatsApp & Order */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
            <button
              onClick={handleOpenWhatsApp}
              className="w-full sm:flex-1 py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Connect & Hire on WhatsApp</span>
            </button>

            {onOrderWithCreator && (
              <button
                onClick={() => {
                  onOrderWithCreator(creator);
                  onClose();
                }}
                className="w-full sm:w-auto py-3.5 px-5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Palette className="w-4 h-4 text-amber-400" />
                <span>Load in Studio</span>
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
