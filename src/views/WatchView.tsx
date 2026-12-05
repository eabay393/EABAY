import React, { useState, useEffect } from 'react';
import {
  Play, Pause, Volume2, VolumeX, Maximize2, Heart, MessageSquare,
  Share2, Bookmark, ShoppingBag, Radio, Sparkles, CheckCircle2,
  Tv, Film, Compass, Globe, Users, ArrowUpRight, Flame,
  Clock, Shield, Award, ChevronRight, Send, Plus, RefreshCw,
  ExternalLink, Layers
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  watchHubService,
  SEED_LIVE_STREAMS,
  SEED_REELS,
  SEED_MASTERCLASSES,
  SEED_PLANETARY_CAMS,
  SEED_WATCH_PARTY_ROOM
} from '../lib/commerce/watchHubService';
import {
  ShoppableLiveStream,
  WatchVideoReel,
  MasterclassDocuseries,
  DocuseriesEpisode,
  PlanetaryLiveCamera,
  WatchPartyRoom,
  LiveStreamProductTag
} from '../types';

export type WatchPartTab = 'live_streams' | 'video_reels' | 'masterclasses' | 'planetary_cams' | 'watch_party';

interface WatchViewProps {
  initialPart?: WatchPartTab;
}

export const WatchView: React.FC<WatchViewProps> = ({ initialPart = 'live_streams' }) => {
  const { setActiveTab, addToCart, cart } = useAppStore();
  const [activePart, setActivePart] = useState<WatchPartTab>(initialPart);

  // Notifications / feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ----------------------------------------------------
  // PART 1 (Phase 106): Live Shoppable Streams State
  // ----------------------------------------------------
  const [liveStreams, setLiveStreams] = useState<ShoppableLiveStream[]>(SEED_LIVE_STREAMS);
  const [selectedStreamId, setSelectedStreamId] = useState<string>(SEED_LIVE_STREAMS[0].id);
  const [isPlayingLive, setIsPlayingLive] = useState<boolean>(true);
  const [isMutedLive, setIsMutedLive] = useState<boolean>(false);
  const [liveChatInput, setLiveChatInput] = useState<string>('');
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; left: number }[]>([]);

  const activeStream = liveStreams.find(s => s.id === selectedStreamId) || liveStreams[0];

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveChatInput.trim()) return;
    watchHubService.sendLiveStreamChat(activeStream.id, 'You (Viewer)', liveChatInput.trim());
    setLiveChatInput('');
    setLiveStreams([...watchHubService.getLiveStreams()]);
  };

  const handleLikeStream = () => {
    watchHubService.likeLiveStream(activeStream.id);
    setLiveStreams([...watchHubService.getLiveStreams()]);
    // Spawn floating heart
    const newHeart = { id: Date.now() + Math.random(), left: 30 + Math.random() * 40 };
    setFloatingHearts(prev => [...prev.slice(-12), newHeart]);
  };

  const handleBuyStreamProduct = (product: LiveStreamProductTag) => {
    addToCart({
      id: `live_cart_${product.id}_${Date.now()}`,
      quantity: 1,
      itemTotal: product.price,
      itemType: 'PRODUCT',
      specialInstructions: `Purchased during Live Stream: ${activeStream.title}`
    });
    showToast(`Added "${product.name}" to your cart! ($${product.price.toFixed(2)})`);
  };

  // ----------------------------------------------------
  // PART 2 (Phase 107): Short-Form Video Reels State
  // ----------------------------------------------------
  const [reels, setReels] = useState<WatchVideoReel[]>(SEED_REELS);
  const [activeReelIndex, setActiveReelIndex] = useState<number>(0);
  const [reelCommentInput, setReelCommentInput] = useState<string>('');
  const [isCommentsOpen, setIsCommentsOpen] = useState<boolean>(false);

  const activeReel = reels[activeReelIndex] || reels[0];

  const handleToggleLikeReel = () => {
    watchHubService.toggleLikeReel(activeReel.id);
    setReels([...watchHubService.getReels()]);
  };

  const handleToggleBookmarkReel = () => {
    const isBookmarked = watchHubService.toggleBookmarkReel(activeReel.id);
    setReels([...watchHubService.getReels()]);
    showToast(isBookmarked ? 'Reel saved to bookmarks' : 'Removed from bookmarks');
  };

  const handleAddReelComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelCommentInput.trim()) return;
    watchHubService.addReelComment(activeReel.id, 'You', reelCommentInput.trim());
    setReelCommentInput('');
    setReels([...watchHubService.getReels()]);
  };

  // ----------------------------------------------------
  // PART 3 (Phase 108): Masterclasses & Docuseries State
  // ----------------------------------------------------
  const [docuseriesList] = useState<MasterclassDocuseries[]>(SEED_MASTERCLASSES);
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>(SEED_MASTERCLASSES[0].id);
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string>(SEED_MASTERCLASSES[0].episodes[0].id);
  const [videoPlaybackSpeed, setVideoPlaybackSpeed] = useState<number>(1);
  const [videoQuality, setVideoQuality] = useState<'4K HDR' | '1080p' | '720p'>('4K HDR');
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const [isEpisodePlaying, setIsEpisodePlaying] = useState<boolean>(false);

  const activeSeries = docuseriesList.find(s => s.id === selectedSeriesId) || docuseriesList[0];
  const activeEpisode = activeSeries.episodes.find(e => e.id === selectedEpisodeId) || activeSeries.episodes[0];

  // ----------------------------------------------------
  // PART 4 (Phase 109): Planetary Live Cams State
  // ----------------------------------------------------
  const [planetaryCams, setPlanetaryCams] = useState<PlanetaryLiveCamera[]>(SEED_PLANETARY_CAMS);
  const [selectedCamId, setSelectedCamId] = useState<string>(SEED_PLANETARY_CAMS[0].id);
  const [isTelemetryHUDVisible, setIsTelemetryHUDVisible] = useState<boolean>(true);

  const activeCam = planetaryCams.find(c => c.id === selectedCamId) || planetaryCams[0];

  const handleCycleCameraFilter = () => {
    const newFilter = watchHubService.toggleCameraFilter(activeCam.id);
    setPlanetaryCams([...watchHubService.getPlanetaryCams()]);
    showToast(`Spectral filter switched to ${newFilter.replace(/_/g, ' ')}`);
  };

  // ----------------------------------------------------
  // PART 5 (Phase 110): Watch Party Rooms State
  // ----------------------------------------------------
  const [partyRoom, setPartyRoom] = useState<WatchPartyRoom>(SEED_WATCH_PARTY_ROOM);
  const [partyChatInput, setPartyChatInput] = useState<string>('');
  const [newDishName, setNewDishName] = useState<string>('');
  const [newDishPrice, setNewDishPrice] = useState<string>('16.00');

  const handleTogglePartyPlayback = () => {
    watchHubService.togglePartyPlayback();
    setPartyRoom({ ...watchHubService.getWatchPartyRoom() });
  };

  const handleSendPartyMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyChatInput.trim()) return;
    watchHubService.sendWatchPartyMessage('You', partyChatInput.trim());
    setPartyChatInput('');
    setPartyRoom({ ...watchHubService.getWatchPartyRoom() });
  };

  const handleAddDishToPartyTray = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDishName.trim()) return;
    const priceNum = parseFloat(newDishPrice) || 12.00;
    watchHubService.addDishToPartyTray('You', newDishName.trim(), priceNum);
    setNewDishName('');
    setPartyRoom({ ...watchHubService.getWatchPartyRoom() });
    showToast(`Added ${newDishName} to group order tray!`);
  };

  const handleOrderAllFromWatchParty = () => {
    // Add all tray dishes to cart
    partyRoom.groupOrderTray.items.forEach(dish => {
      addToCart({
        id: `party_cart_${Date.now()}_${Math.random()}`,
        quantity: 1,
        itemTotal: dish.price,
        itemType: 'FOOD',
        specialInstructions: `Watch Party Group Dish for ${dish.userName}: ${dish.dishName}`
      });
    });
    showToast(`Transferred all ${partyRoom.groupOrderTray.items.length} dishes to checkout cart!`);
    setActiveTab('cart');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-28 selection:bg-rose-500/30">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white font-bold text-sm px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Hearts CSS Keyframes */}
      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) scale(0.8); opacity: 1; }
          100% { transform: translateY(-160px) scale(1.4); opacity: 0; }
        }
        .animate-float-heart {
          animation: floatUp 1.8s ease-out forwards;
        }
      `}</style>

      {/* Top Banner & Header */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 border-b border-rose-900/40 px-4 sm:px-6 py-6 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> EABAY WATCH HUB
              </span>
              <span className="text-xs font-bold text-rose-300">
                Phases 106–110 • Ultra-HD Video & Stream Suite
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight flex items-center gap-2">
              The 5-Part Interactive Watch Page
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Live shoppable broadcasts, short-form reels, 4K docuseries, planetary telemetric feeds & synchronized social watch parties.
            </p>
          </div>

          {/* Quick Cross Navigation */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('home')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700/60 flex items-center gap-1.5 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-400" /> Home & Places
            </button>
            <button
              onClick={() => setActiveTab('cosmos_interstellar')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-purple-950/70 hover:bg-purple-900 text-purple-200 border border-purple-800/60 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Cosmos 105
            </button>
            <button
              onClick={() => setActiveTab('civilization_safeguard')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-800/60 flex items-center gap-1.5 transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-rose-400" /> Safeguard 100
            </button>
            <button
              onClick={() => setActiveTab('omni_frontier')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-950/70 hover:bg-emerald-900 text-emerald-200 border border-emerald-800/60 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Omni-Bio 115
            </button>
            <button
              onClick={() => setActiveTab('quantum_civilization')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-950/70 hover:bg-cyan-900 text-cyan-200 border border-cyan-800/60 flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Quantum 120
            </button>
            <button
              onClick={() => setActiveTab('cart')}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Cart ({cart.length})
            </button>
          </div>
        </div>

        {/* 5-Part Navigation Tabs */}
        <div className="max-w-7xl mx-auto mt-6 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActivePart('live_streams')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-wide whitespace-nowrap flex items-center gap-2 transition-all ${
              activePart === 'live_streams'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Tv className="w-4 h-4 text-rose-400" />
            <span>Part 1: Shoppable Live Broadcasts</span>
            <span className="w-2 h-2 rounded-full bg-red-400 animate-ping"></span>
          </button>

          <button
            onClick={() => setActivePart('video_reels')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-wide whitespace-nowrap flex items-center gap-2 transition-all ${
              activePart === 'video_reels'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Film className="w-4 h-4 text-amber-400" />
            <span>Part 2: Short-Form Reels & Stories</span>
          </button>

          <button
            onClick={() => setActivePart('masterclasses')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-wide whitespace-nowrap flex items-center gap-2 transition-all ${
              activePart === 'masterclasses'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Award className="w-4 h-4 text-cyan-400" />
            <span>Part 3: 4K Masterclasses & Docs</span>
          </button>

          <button
            onClick={() => setActivePart('planetary_cams')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-wide whitespace-nowrap flex items-center gap-2 transition-all ${
              activePart === 'planetary_cams'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Globe className="w-4 h-4 text-blue-400" />
            <span>Part 4: Planetary Telemetry & Cams</span>
          </button>

          <button
            onClick={() => setActivePart('watch_party')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-wide whitespace-nowrap flex items-center gap-2 transition-all ${
              activePart === 'watch_party'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Part 5: Synchronized Watch Party & Co-Order</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* ========================================================================= */}
        {/* PART 1: LIVE INTERACTIVE SHOPPABLE BROADCASTS                             */}
        {/* ========================================================================= */}
        {activePart === 'live_streams' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Stream Selector Bar */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
              {liveStreams.map(stream => (
                <button
                  key={stream.id}
                  onClick={() => setSelectedStreamId(stream.id)}
                  className={`px-4 py-3 rounded-2xl border text-left flex items-center gap-3 transition-all shrink-0 ${
                    stream.id === selectedStreamId
                      ? 'bg-slate-900 border-rose-500 shadow-lg shadow-rose-950/40 ring-1 ring-rose-500'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <img src={stream.streamerAvatarUrl} alt="" className="w-10 h-10 rounded-xl object-cover" />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                      <span className="text-xs font-black text-white">{stream.streamerName}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-[180px]">{stream.title}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Main Broadcast Stage */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Video Player Column */}
              <div className="lg:col-span-8 flex flex-col space-y-4">
                <div className="relative rounded-3xl overflow-hidden bg-black border border-slate-800 shadow-2xl aspect-video group">
                  <img
                    src={activeStream.videoPreviewUrl}
                    alt={activeStream.title}
                    className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Floating hearts container */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {floatingHearts.map(heart => (
                      <div
                        key={heart.id}
                        className="absolute bottom-16 text-rose-500 animate-float-heart"
                        style={{ left: `${heart.left}%` }}
                      >
                        <Heart className="w-7 h-7 fill-rose-500" />
                      </div>
                    ))}
                  </div>

                  {/* Top Live Badges */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                    <div className="flex items-center gap-2 pointer-events-auto">
                      <span className="bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-red-600/40">
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span> LIVE
                      </span>
                      <span className="bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/10 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-rose-400" /> {activeStream.viewerCount.toLocaleString()} viewers
                      </span>
                      <span className="bg-black/60 backdrop-blur-md text-amber-300 text-xs font-bold px-3 py-1 rounded-full border border-white/10">
                        {activeStream.streamQuality}
                      </span>
                    </div>

                    <div className="pointer-events-auto flex items-center gap-2">
                      <button
                        onClick={() => setIsMutedLive(!isMutedLive)}
                        className="p-2.5 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-full text-white border border-white/10 transition-colors"
                      >
                        {isMutedLive ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => setIsPlayingLive(!isPlayingLive)}
                        className="p-2.5 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-full text-white border border-white/10 transition-colors"
                      >
                        {isPlayingLive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-400" />}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Overlay Pinned Promo */}
                  {activeStream.pinnedOffer && (
                    <div className="absolute bottom-4 left-4 right-4 bg-black/75 backdrop-blur-md rounded-2xl p-3.5 border border-rose-500/30 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center shrink-0">
                          <Flame className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-black text-rose-400 uppercase tracking-wider">
                              Flash Broadcast Voucher
                            </span>
                            <span className="bg-rose-500/20 text-rose-300 px-2 py-0.2 rounded text-[10px] font-mono font-bold">
                              CODE: {activeStream.pinnedOffer.code}
                            </span>
                          </div>
                          <p className="text-xs text-white font-medium">{activeStream.pinnedOffer.description}</p>
                        </div>
                      </div>
                      <button
                        onClick={handleLikeStream}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shrink-0 shadow-lg shadow-rose-600/30"
                      >
                        <Heart className="w-4 h-4 fill-white" /> {activeStream.likeCount.toLocaleString()}
                      </button>
                    </div>
                  )}
                </div>

                {/* Streamer Profile & Information */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={activeStream.streamerAvatarUrl}
                      alt={activeStream.streamerName}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-rose-500/50"
                    />
                    <div>
                      <h2 className="text-lg font-black text-white">{activeStream.title}</h2>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-bold text-rose-400">{activeStream.streamerName}</span>
                        <span>•</span>
                        <span>{activeStream.streamerRole}</span>
                        <span>•</span>
                        <span>{activeStream.liveElapsedMinutes}m live</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleLikeStream}
                      className="px-4 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Heart className="w-4 h-4 fill-rose-400" /> Like Stream
                    </button>
                    <button
                      onClick={() => showToast('Live broadcast link copied to clipboard!')}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Share2 className="w-4 h-4" /> Share
                    </button>
                  </div>
                </div>

                {/* Shoppable Products In This Stream */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-emerald-400" />
                      <h3 className="font-black text-white text-base">Live Featured Items (Instant Cart Drop)</h3>
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      {activeStream.featuredProducts.length} items tagged
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {activeStream.featuredProducts.map(product => (
                      <div
                        key={product.id}
                        className="bg-slate-950 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-3 flex flex-col justify-between transition-all group"
                      >
                        <div className="relative rounded-xl overflow-hidden mb-3 aspect-video bg-slate-900">
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {product.discountBadge && (
                            <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                              {product.discountBadge}
                            </span>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{product.category}</span>
                          <h4 className="text-xs font-bold text-white line-clamp-2 mb-2 leading-tight">
                            {product.name}
                          </h4>
                        </div>

                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-black text-emerald-400">${product.price.toFixed(2)}</div>
                            {product.originalPrice && (
                              <div className="text-[10px] text-slate-500 line-through">
                                ${product.originalPrice.toFixed(2)}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => handleBuyStreamProduct(product)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 shadow-md shadow-emerald-600/20 transition-all active:scale-95"
                          >
                            <Plus className="w-3.5 h-3.5" /> Buy Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Chat Column */}
              <div className="lg:col-span-4 flex flex-col h-[700px] bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-rose-400" />
                    <span className="text-sm font-black text-white">Live Stream Chat</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Slow Mode Off
                  </span>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {activeStream.recentChat.map(msg => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-2xl text-xs ${
                        msg.isPinnedAnnouncement
                          ? 'bg-rose-950/60 border border-rose-500/40 text-rose-200'
                          : 'bg-slate-950 border border-slate-800/80 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <img src={msg.avatarUrl} alt="" className="w-5 h-5 rounded-full object-cover" />
                          <span className="font-black text-white">{msg.senderName}</span>
                          {msg.badge && (
                            <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300">
                              {msg.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                      </div>
                      <p className="leading-relaxed pl-6">{msg.text}</p>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendChat} className="p-3 border-t border-slate-800 bg-slate-950">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={liveChatInput}
                      onChange={e => setLiveChatInput(e.target.value)}
                      placeholder="Say something to the streamer..."
                      className="flex-1 bg-slate-900 border border-slate-800 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
                    />
                    <button
                      type="submit"
                      className="p-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl transition-all shadow-md shadow-rose-600/30"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PART 2: SHORT-FORM VIDEO REELS & DYNAMIC STORIES                          */}
        {/* ========================================================================= */}
        {activePart === 'video_reels' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
            {/* Reel Navigation Selector */}
            <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-3xl">
              <div>
                <h3 className="font-black text-white text-base">EABAY Video Reels</h3>
                <p className="text-xs text-slate-400">Snappy 9:16 vertical clips with 1-tap shoppable tags & creator sound</p>
              </div>

              <div className="flex items-center gap-2">
                {reels.map((reel, idx) => (
                  <button
                    key={reel.id}
                    onClick={() => setActiveReelIndex(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                      idx === activeReelIndex
                        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    Reel #{idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Vertical Reel Player Stage */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 flex justify-center">
                <div className="relative w-full max-w-[420px] aspect-[9/16] rounded-3xl overflow-hidden bg-black border border-slate-800 shadow-2xl flex flex-col justify-between p-5">
                  <img
                    src={activeReel.videoUrl}
                    alt={activeReel.caption}
                    className="absolute inset-0 w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40 pointer-events-none"></div>

                  {/* Top Bar */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[11px] font-bold border border-white/10 flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5 text-amber-400" /> {activeReel.category.replace(/_/g, ' ')}
                    </span>
                    <button
                      onClick={handleToggleBookmarkReel}
                      className={`p-2.5 rounded-full backdrop-blur-md transition-colors ${
                        activeReel.isBookmarkedByUser
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-black/60 hover:bg-black/80 text-white'
                      }`}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  {/* Right Action Rail */}
                  <div className="absolute right-4 bottom-24 z-20 flex flex-col items-center gap-4">
                    <button
                      onClick={handleToggleLikeReel}
                      className="flex flex-col items-center gap-1 group"
                    >
                      <div className={`p-3 rounded-full backdrop-blur-md transition-transform active:scale-125 ${
                        activeReel.isLikedByUser ? 'bg-rose-600 text-white' : 'bg-black/60 hover:bg-black/80 text-white'
                      }`}>
                        <Heart className="w-5 h-5 fill-current" />
                      </div>
                      <span className="text-[11px] font-bold text-white drop-shadow">
                        {activeReel.likeCount.toLocaleString()}
                      </span>
                    </button>

                    <button
                      onClick={() => setIsCommentsOpen(!isCommentsOpen)}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="p-3 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-full text-white transition-colors">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold text-white drop-shadow">
                        {activeReel.commentCount}
                      </span>
                    </button>

                    <button
                      onClick={() => showToast('Reel link shared!')}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="p-3 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-full text-white transition-colors">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-bold text-white drop-shadow">
                        {activeReel.shareCount}
                      </span>
                    </button>
                  </div>

                  {/* Bottom Creator Meta & Tagged Product */}
                  <div className="relative z-10 space-y-3">
                    {/* Tagged Shoppable Card */}
                    {activeReel.taggedProduct && (
                      <div className="bg-slate-900/95 backdrop-blur-md border border-emerald-500/40 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-xl">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={activeReel.taggedProduct.imageUrl}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div>
                            <div className="text-[10px] font-black text-emerald-400 uppercase">
                              {activeReel.taggedProduct.discountBadge || 'Tagged Item'}
                            </div>
                            <div className="text-xs font-bold text-white truncate max-w-[170px]">
                              {activeReel.taggedProduct.name}
                            </div>
                            <div className="text-xs font-black text-emerald-400">
                              ${activeReel.taggedProduct.price.toFixed(2)}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleBuyStreamProduct(activeReel.taggedProduct!)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1 shadow-md shadow-emerald-600/30 shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Buy
                        </button>
                      </div>
                    )}

                    {/* Creator Info & Caption */}
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <img
                          src={activeReel.creatorAvatarUrl}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover ring-2 ring-white/30"
                        />
                        <span className="text-xs font-black text-white">{activeReel.creatorName}</span>
                        <span className="text-[11px] text-slate-400">{activeReel.creatorHandle}</span>
                      </div>
                      <p className="text-xs text-white leading-relaxed line-clamp-2 drop-shadow">
                        {activeReel.caption}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-300">
                        <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                        <span className="truncate max-w-[280px]">{activeReel.soundTitle}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comments & Creator Profile Drawer */}
              <div className="md:col-span-5 flex flex-col h-[600px] bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-amber-400" />
                    <h4 className="font-black text-white text-sm">Comments ({activeReel.comments.length})</h4>
                  </div>
                  <span className="text-xs text-slate-500">{activeReel.durationSeconds}s clip</span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {activeReel.comments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 text-center text-slate-500 text-xs">
                      <MessageSquare className="w-8 h-8 text-slate-700 mb-2" />
                      <span>No comments yet. Be the first to leave your reaction!</span>
                    </div>
                  ) : (
                    activeReel.comments.map(c => (
                      <div key={c.id} className="bg-slate-950 p-3 rounded-2xl border border-slate-800/80 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <img src={c.authorAvatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                            <span className="font-bold text-white">{c.authorName}</span>
                          </div>
                          <span className="text-[10px] text-slate-500">{c.timeAgo}</span>
                        </div>
                        <p className="text-slate-300 pl-7 leading-relaxed">{c.content}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddReelComment} className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2">
                  <input
                    type="text"
                    value={reelCommentInput}
                    onChange={e => setReelCommentInput(e.target.value)}
                    placeholder="Add a comment..."
                    className="flex-1 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                  />
                  <button
                    type="submit"
                    className="p-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PART 3: 4K ON-DEMAND MASTERCLASSES & DOCUSERIES                           */}
        {/* ========================================================================= */}
        {activePart === 'masterclasses' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Series Hero Header */}
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-600 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> 4K HDR DOCUSERIES
                  </span>
                  <span className="text-xs font-bold text-cyan-300">
                    ★ {activeSeries.audienceRating} Audience Score
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
                  {activeSeries.seriesTitle}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {activeSeries.synopsis}
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                  <span>Instructor: <strong className="text-white">{activeSeries.leadInstructor}</strong></span>
                  <span>•</span>
                  <span>{activeSeries.totalEpisodes} Episodes ({activeSeries.totalHours} hrs)</span>
                  <span>•</span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                    {activeSeries.difficultyLevel}
                  </span>
                </div>
              </div>

              {/* Series Switcher */}
              <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 flex flex-col gap-2 shrink-0">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Select Masterclass</span>
                {docuseriesList.map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedSeriesId(s.id);
                      setSelectedEpisodeId(s.episodes[0].id);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold text-left transition-all ${
                      s.id === selectedSeriesId
                        ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {s.seriesTitle}
                  </button>
                ))}
              </div>
            </div>

            {/* Video Player & Episode Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Main Player */}
              <div className="lg:col-span-8 space-y-4">
                <div className="relative rounded-3xl overflow-hidden bg-black border border-slate-800 shadow-2xl aspect-video group">
                  <img
                    src={activeEpisode.thumbnailUrl}
                    alt={activeEpisode.title}
                    className="w-full h-full object-cover opacity-85 group-hover:scale-102 transition-transform duration-700"
                  />

                  {/* Play Center Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      onClick={() => setIsEpisodePlaying(!isEpisodePlaying)}
                      className="w-20 h-20 rounded-full bg-cyan-600/90 hover:bg-cyan-500 backdrop-blur-md text-white flex items-center justify-center shadow-2xl shadow-cyan-600/40 transition-all hover:scale-110 active:scale-95"
                    >
                      {isEpisodePlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-white ml-1" />}
                    </button>
                  </div>

                  {/* Player Quality & Controls Bar */}
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-950/80 backdrop-blur-md rounded-2xl p-3 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-white truncate max-w-[240px]">
                        {activeEpisode.title}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {activeEpisode.durationMinutes}:00
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Speed */}
                      <div className="flex items-center gap-1 text-[11px] bg-slate-900 px-2 py-1 rounded-lg border border-slate-800">
                        <span className="text-slate-500">Speed:</span>
                        {[1, 1.25, 1.5].map(spd => (
                          <button
                            key={spd}
                            onClick={() => setVideoPlaybackSpeed(spd)}
                            className={`px-1.5 py-0.5 rounded font-bold ${
                              videoPlaybackSpeed === spd ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>

                      {/* Resolution */}
                      <button
                        onClick={() => {
                          const resolutions: ('4K HDR' | '1080p' | '720p')[] = ['4K HDR', '1080p', '720p'];
                          const nextIdx = (resolutions.indexOf(videoQuality) + 1) % resolutions.length;
                          setVideoQuality(resolutions[nextIdx]);
                          showToast(`Playback resolution set to ${resolutions[nextIdx]}`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-800/80 font-black text-[10px]"
                      >
                        {videoQuality}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Key Takeaways & Episode Info */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-white">{activeEpisode.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">{activeEpisode.synopsis}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-black text-cyan-400 uppercase tracking-wider mb-2">
                      Masterclass Key Takeaways
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeEpisode.keyTakeaways.map((takeaway, i) => (
                        <div key={i} className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{takeaway}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Chapters & Episode List */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" /> Episode Chapters
                  </h4>

                  <div className="space-y-2">
                    {activeEpisode.chapters.map((ch, idx) => (
                      <button
                        key={ch.id}
                        onClick={() => {
                          setActiveChapterIndex(idx);
                          showToast(`Jumped to chapter: ${ch.title}`);
                        }}
                        className={`w-full text-left p-3 rounded-2xl border transition-all ${
                          idx === activeChapterIndex
                            ? 'bg-slate-950 border-cyan-500 shadow-md ring-1 ring-cyan-500'
                            : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-black mb-1">
                          <span className={idx === activeChapterIndex ? 'text-cyan-400' : 'text-white'}>
                            {ch.title}
                          </span>
                          <span className="text-slate-500 font-mono text-[10px]">
                            {Math.floor(ch.timestampSeconds / 60)}:{String(ch.timestampSeconds % 60).padStart(2, '0')}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{ch.description}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Other Episodes in Series */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <h4 className="text-sm font-black text-white">Episodes in This Series</h4>
                  <div className="space-y-2">
                    {activeSeries.episodes.map(ep => (
                      <button
                        key={ep.id}
                        onClick={() => setSelectedEpisodeId(ep.id)}
                        className={`w-full text-left p-2.5 rounded-2xl border flex items-center gap-3 transition-all ${
                          ep.id === selectedEpisodeId
                            ? 'bg-cyan-950/60 border-cyan-500/80 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <img src={ep.thumbnailUrl} alt="" className="w-14 h-10 rounded-xl object-cover shrink-0" />
                        <div className="truncate">
                          <div className="text-xs font-bold truncate text-white">{ep.title}</div>
                          <div className="text-[10px] text-slate-500">{ep.durationMinutes} mins</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PART 4: MULTI-ANGLE PLANETARY & DEEP-SPACE LIVE CAMS                      */}
        {/* ========================================================================= */}
        {activePart === 'planetary_cams' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Camera Switcher Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {planetaryCams.map(cam => (
                <button
                  key={cam.id}
                  onClick={() => setSelectedCamId(cam.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                    cam.id === selectedCamId
                      ? 'bg-slate-900 border-blue-500 ring-1 ring-blue-500 shadow-lg shadow-blue-950/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-blue-300">
                      {cam.feedResolution}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white line-clamp-1">{cam.camName}</h4>
                    <p className="text-[10px] text-slate-400 truncate">{cam.locationLabel}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Main Telemetric Video Feed */}
            <div className="relative rounded-3xl overflow-hidden bg-black border border-slate-800 shadow-2xl aspect-video">
              <img
                src={activeCam.feedUrl}
                alt={activeCam.camName}
                className="w-full h-full object-cover"
              />

              {/* HUD Telemetry Overlay */}
              {isTelemetryHUDVisible && (
                <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between bg-gradient-to-t from-black/80 via-transparent to-black/60">
                  {/* Top HUD */}
                  <div className="flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span> LIVE SENSOR STREAM
                      </span>
                      <span className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono font-bold text-white border border-white/10">
                        FILTER: {activeCam.spectralFilterMode.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCycleCameraFilter}
                        className="px-3 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-bold border border-white/20 transition-colors flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Toggle Spectral Spectrum
                      </button>
                      <button
                        onClick={() => setIsTelemetryHUDVisible(!isTelemetryHUDVisible)}
                        className="p-2 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-xl text-white border border-white/20 transition-colors"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Telemetry HUD Matrix */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pointer-events-auto">
                    <div className="bg-black/70 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Orbital Velocity</span>
                      <span className="text-base font-black text-blue-400 font-mono">
                        {activeCam.orbitalVelocityKmPerSec ? `${activeCam.orbitalVelocityKmPerSec} km/s` : 'STATIONARY / SEABED'}
                      </span>
                    </div>

                    <div className="bg-black/70 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Coordinates / Target</span>
                      <span className="text-xs font-black text-white font-mono truncate block">
                        {activeCam.coordinates.lat.toFixed(2)}°, {activeCam.coordinates.lng.toFixed(2)}°
                      </span>
                    </div>

                    <div className="bg-black/70 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Radiation Flux</span>
                      <span className="text-base font-black text-emerald-400 font-mono">
                        {activeCam.radiationFluxMicroSievertsPerHour} µSv/h
                      </span>
                    </div>

                    <div className="bg-black/70 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Solar Illumination</span>
                      <span className="text-base font-black text-amber-400 font-mono">
                        {activeCam.solarIlluminationPct}%
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Telemetry Log Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono text-blue-400 uppercase">Live Sensor Logbook</span>
                <h3 className="text-base font-black text-white">{activeCam.camName}</h3>
                <p className="text-xs text-slate-300 mt-0.5">{activeCam.telemetryNotes}</p>
              </div>
              <button
                onClick={() => showToast('Planetary telemetry packet exported!')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shrink-0 transition-colors"
              >
                Download Telemetry Data
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PART 5: SYNCHRONIZED SOCIAL WATCH PARTY ROOMS                             */}
        {/* ========================================================================= */}
        {activePart === 'watch_party' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Room Header Info */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> LIVE WATCH PARTY ROOM
                  </span>
                  <span className="font-mono text-xs text-emerald-300 font-bold">
                    CODE: {partyRoom.roomCode}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {partyRoom.roomTitle}
                </h2>
                <p className="text-xs text-slate-400">
                  Host: <strong className="text-white">{partyRoom.hostName}</strong> • Playing: <span className="text-emerald-400">{partyRoom.activeVideoTitle}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleTogglePartyPlayback}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                    partyRoom.isPlaying
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {partyRoom.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                  {partyRoom.isPlaying ? 'Sync Pause Video' : 'Sync Play Video'}
                </button>
                <button
                  onClick={() => showToast(`Invite code ${partyRoom.roomCode} copied to clipboard!`)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-4 h-4" /> Copy Invite Code
                </button>
              </div>
            </div>

            {/* Synchronized Screen & Participants Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Synchronized Screen Column */}
              <div className="lg:col-span-8 space-y-4">
                <div className="relative rounded-3xl overflow-hidden bg-black border border-slate-800 shadow-2xl aspect-video group">
                  <img
                    src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
                    alt="Watch party synchronized stream"
                    className="w-full h-full object-cover opacity-85"
                  />

                  {/* Sync Playback Bar */}
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-950/85 backdrop-blur-md rounded-2xl p-3 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span className="font-bold text-white">Synchronized Timecode:</span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {Math.floor(partyRoom.playbackPositionSeconds / 60)}:{String(partyRoom.playbackPositionSeconds % 60).padStart(2, '0')} / {Math.floor(partyRoom.playbackDurationSeconds / 60)}:00
                      </span>
                    </div>

                    <span className="text-[11px] font-bold text-slate-400">
                      {partyRoom.participants.length} viewers in sync
                    </span>
                  </div>
                </div>

                {/* Integrated "Watch & Dine" Group Food Tray */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-emerald-400" />
                        <h3 className="font-black text-white text-base">Watch & Dine Shared Co-Ordering Tray</h3>
                      </div>
                      <p className="text-xs text-slate-400">
                        Ordering from: <strong className="text-emerald-400">{partyRoom.groupOrderTray.restaurantName}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-slate-400">Tray Subtotal</div>
                      <div className="text-lg font-black text-emerald-400">
                        ${partyRoom.groupOrderTray.subtotal.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* List of items in shared tray */}
                  <div className="space-y-2">
                    {partyRoom.groupOrderTray.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-950 border border-slate-800 p-3 rounded-2xl flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold text-[10px]">
                            {item.userName}
                          </span>
                          <span className="font-bold text-white">{item.dishName}</span>
                        </div>
                        <span className="font-black text-emerald-400">${item.price.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Add item to shared tray form */}
                  <form onSubmit={handleAddDishToPartyTray} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2">
                    <input
                      type="text"
                      value={newDishName}
                      onChange={e => setNewDishName(e.target.value)}
                      placeholder="Add a dish (e.g. Spicy Garlic Edamame, Matcha Cheesecake)..."
                      className="sm:col-span-8 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none"
                    />
                    <input
                      type="number"
                      step="0.5"
                      value={newDishPrice}
                      onChange={e => setNewDishPrice(e.target.value)}
                      className="sm:col-span-2 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black transition-colors"
                    >
                      + Add to Tray
                    </button>
                  </form>

                  <button
                    onClick={handleOrderAllFromWatchParty}
                    className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all active:scale-98"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Checkout Group Tray to EABAY Cart (${partyRoom.groupOrderTray.subtotal.toFixed(2)})
                  </button>
                </div>
              </div>

              {/* Participants & Room Chat */}
              <div className="lg:col-span-4 space-y-4">
                {/* Voice / Participant Tiles */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-3">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                    Room Viewers & Voice ({partyRoom.participants.length})
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {partyRoom.participants.map(p => (
                      <div
                        key={p.id}
                        className={`p-2.5 rounded-2xl border flex items-center gap-2 text-xs ${
                          p.isSpeaking
                            ? 'bg-emerald-950/50 border-emerald-500/80 ring-1 ring-emerald-500'
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      >
                        <div className="relative">
                          <img src={p.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                          {p.isSpeaking && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950 animate-ping"></span>
                          )}
                        </div>
                        <div className="truncate">
                          <div className="font-bold text-white truncate text-[11px]">{p.name}</div>
                          <div className="text-[10px] text-slate-500">
                            {p.selectedDishCount > 0 ? `${p.selectedDishCount} dishes picked` : 'Watching'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Synchronized Room Chat */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-[400px]">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider pb-3 border-b border-slate-800 mb-3">
                    Watch Party Chat
                  </h4>

                  <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                    {partyRoom.roomMessages.map(m => (
                      <div key={m.id} className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800/80 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-white">{m.senderName}</span>
                          <span className="text-[10px] text-slate-500">{m.time}</span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{m.text}</p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendPartyMessage} className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2">
                    <input
                      type="text"
                      value={partyChatInput}
                      onChange={e => setPartyChatInput(e.target.value)}
                      placeholder="Message room..."
                      className="flex-1 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none"
                    />
                    <button
                      type="submit"
                      className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
