import React, { useState } from 'react';
import { 
  Gift, RefreshCw, Leaf, Users, Video, Sparkles, Check, 
  Send, ShoppingBag, Clock, ShieldCheck, Heart, AlertCircle, 
  Copy, Play, MessageSquare, ArrowRight, Zap, Trophy,
  DollarSign, Package, CheckCircle2, ChevronRight, Share2, Flame, Bike
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { commercePlusService } from '../lib/commerce/commercePlusService';
import { walletService } from '../lib/wallet/walletService';
import { 
  DigitalGiftCard, 
  AutoReplenishSubscription, 
  EcoDeliveryPreferences, 
  ReusablePackagingDeposit, 
  SocialGroupBuyDeal, 
  LiveCommerceStream 
} from '../types';

export const SocialCommerceHubView: React.FC = () => {
  const { user, currentLocation, setActiveTab } = useAppStore();
  const userId = user?.uid || 'current-user';
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  // Navigation module state for Phases 41-45
  const [activeModule, setActiveModule] = useState<
    'gift_cards' | 'auto_subs' | 'eco_green' | 'group_deals' | 'live_stream'
  >('gift_cards');

  // Feedback banner
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // P41 Gift Cards State
  const [giftCards, setGiftCards] = useState<DigitalGiftCard[]>(() => commercePlusService.getGiftCards());
  const [claimCodeInput, setClaimCodeInput] = useState('');
  const [showSendGiftModal, setShowSendGiftModal] = useState(false);
  const [giftRecipientName, setGiftRecipientName] = useState('');
  const [giftRecipientEmail, setGiftRecipientEmail] = useState('');
  const [giftAmount, setGiftAmount] = useState('200');
  const [giftTheme, setGiftTheme] = useState<DigitalGiftCard['theme']>('BIRTHDAY');
  const [giftMessage, setGiftMessage] = useState('Enjoy delicious meals and shopping on EABAY! 🎁');

  // P42 Subscriptions State
  const [subscriptions, setSubscriptions] = useState<AutoReplenishSubscription[]>(() => commercePlusService.getSubscriptions());

  // P43 Eco Green State
  const [ecoPrefs, setEcoPrefs] = useState<EcoDeliveryPreferences>(() => commercePlusService.getEcoPreferences());
  const [reusableDeposits, setReusableDeposits] = useState<ReusablePackagingDeposit[]>(() => commercePlusService.getReusableDeposits());

  // P44 Social Group Deals State
  const [groupDeals, setGroupDeals] = useState<SocialGroupBuyDeal[]>(() => commercePlusService.getGroupDeals());
  const [copiedDealLink, setCopiedDealLink] = useState<string | null>(null);

  // P45 Live Commerce Streams State
  const [liveStreams, setLiveStreams] = useState<LiveCommerceStream[]>(() => commercePlusService.getLiveStreams());
  const [activeStreamId, setActiveStreamId] = useState(liveStreams[0]?.id || 'stream_1');
  const [chatInput, setChatInput] = useState('');

  const currentStream = liveStreams.find(s => s.id === activeStreamId) || liveStreams[0];

  const refreshAll = () => {
    setGiftCards(commercePlusService.getGiftCards());
    setSubscriptions(commercePlusService.getSubscriptions());
    setEcoPrefs(commercePlusService.getEcoPreferences());
    setReusableDeposits(commercePlusService.getReusableDeposits());
    setGroupDeals(commercePlusService.getGroupDeals());
    setLiveStreams(commercePlusService.getLiveStreams());
  };

  // P41 Claim Gift Card
  const handleClaimGiftCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimCodeInput.trim()) return;
    const res = commercePlusService.claimGiftCard(claimCodeInput.trim());
    if (res.success) {
      walletService.topUp({
        userId,
        amount: res.amount,
        method: `Gift Card Claim (${claimCodeInput.trim().toUpperCase()})`
      });
      refreshAll();
      setClaimCodeInput('');
      setFeedbackMsg({ type: 'success', text: res.message });
    } else {
      setFeedbackMsg({ type: 'error', text: res.message });
    }
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P41 Send Gift Card
  const handleSendGiftCard = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(giftAmount);
    if (!giftRecipientName.trim() || !giftRecipientEmail.trim() || isNaN(amt) || amt <= 0) return;

    commercePlusService.purchaseGiftCard({
      recipientName: giftRecipientName.trim(),
      recipientEmail: giftRecipientEmail.trim(),
      amount: amt,
      currency: currencySymbol,
      greetingMessage: giftMessage.trim(),
      theme: giftTheme
    });

    walletService.charge({
      userId,
      amount: amt,
      description: `Gift Card purchase for ${giftRecipientName.trim()}`
    });

    refreshAll();
    setShowSendGiftModal(false);
    setGiftRecipientName('');
    setGiftRecipientEmail('');
    setFeedbackMsg({ type: 'success', text: `Gift Card dispatched! Sent ${currencySymbol}${amt.toFixed(2)} to ${giftRecipientEmail}.` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // P42 Toggle Subscription status
  const handleToggleSub = (subId: string) => {
    const updated = commercePlusService.toggleSubscriptionStatus(subId);
    if (updated) {
      refreshAll();
      setFeedbackMsg({ type: 'success', text: `Subscription is now ${updated.status}.` });
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  // P44 Join Group Deal
  const handleJoinDeal = (dealId: string) => {
    const updated = commercePlusService.joinGroupDeal(dealId, user?.displayName || 'You');
    if (updated) {
      refreshAll();
      if (updated.status === 'UNLOCKED') {
        setFeedbackMsg({ type: 'success', text: `Deal Unlocked! Team size reached — everyone gets 30% off!` });
      } else {
        setFeedbackMsg({ type: 'success', text: `You joined the deal! Just ${updated.minParticipantsRequired - updated.currentParticipantsCount} more buyer(s) needed.` });
      }
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  // P45 Send Stream Chat Message
  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentStream) return;
    commercePlusService.sendChatMessage(currentStream.id, user?.displayName || 'You', chatInput.trim());
    refreshAll();
    setChatInput('');
  };

  // P45 1-Click Buy Pinned Product from Stream
  const handleBuyStreamProduct = (product: LiveCommerceStream['pinnedProduct']) => {
    walletService.charge({
      userId,
      amount: product.price,
      description: `Live Stream 1-Click Purchase: ${product.name}`
    });
    setFeedbackMsg({ type: 'success', text: `Ordered ${product.name} directly from stream! ${currencySymbol}${product.price.toFixed(2)} paid via EABAY Cash.` });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const navRibbon = [
    { id: 'gift_cards', label: 'E-Gift Cards', icon: Gift, sub: "Active" },
    { id: 'auto_subs', label: 'Auto-Replenish', icon: RefreshCw, sub: "Active" },
    { id: 'eco_green', label: 'Green Eco-Delivery', icon: Leaf, sub: "Active" },
    { id: 'group_deals', label: 'Team Group Buy', icon: Users, sub: "Active" },
    { id: 'live_stream', label: 'Live Video Commerce', icon: Video, sub: "Active" },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Hero Header */}
      <div className="bg-[#0F172A] text-white pt-8 pb-20 px-4 relative overflow-hidden shadow-xl border-b border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="max-w-5xl mx-auto space-y-6 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-purple-400 font-black text-xs uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Next-Gen Social Commerce
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs font-bold">Phases 41 to 45 Unified Suite</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
                Social Commerce & Community Hub
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                Digital gift vouchers, recurring grocery replenishment, green low-emission dispatch, neighborhood team discounts & live stream shopping.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="px-3.5 py-1.5 bg-purple-500/20 text-purple-300 rounded-full text-xs font-black uppercase tracking-wider border border-purple-500/40 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" /> Community Tier
              </span>
            </div>
          </div>

          {/* Module Selector Ribbon */}
          <div className="flex overflow-x-auto hide-scrollbar gap-2 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-700/80 -mx-2 px-2 sm:mx-0">
            {navRibbon.map((item) => {
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap shrink-0 ${
                    isActive 
                      ? 'bg-purple-600 text-white shadow-md' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback message banner */}
          {feedbackMsg && (
            <div className={`p-4 rounded-2xl flex items-center gap-3 text-xs font-bold animate-in fade-in ${
              feedbackMsg.type === 'success' 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
            }`}>
              {feedbackMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              {feedbackMsg.text}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-10 relative z-10 space-y-6">

        {/* ==================================================== */}
        {/* PHASE 41: SOCIAL GIFTING & DIGITAL GIFT CARDS */}
        {/* ==================================================== */}
        {activeModule === 'gift_cards' && (
          <div className="space-y-6">
            
            {/* Claim Card & Send Button Bar */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1 w-full">
                <h3 className="font-black text-slate-900 text-base mb-1">Redeem Gift Card Voucher</h3>
                <form onSubmit={handleClaimGiftCard} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Enter claim code (e.g. FEAST-2026-9012)"
                    value={claimCodeInput}
                    onChange={(e) => setClaimCodeInput(e.target.value)}
                    className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black uppercase outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="submit"
                    className="px-5 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black transition-colors shrink-0"
                  >
                    Claim to Wallet
                  </button>
                </form>
              </div>

              <div className="shrink-0 w-full md:w-auto">
                <button
                  onClick={() => setShowSendGiftModal(true)}
                  className="w-full md:w-auto px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Gift className="w-4 h-4" /> Send Gift Card to a Friend
                </button>
              </div>
            </div>

            {/* Gift Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {giftCards.map((card) => {
                const isActive = card.status === 'ACTIVE' && card.balanceRemaining > 0;
                return (
                  <div 
                    key={card.id}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950 text-white p-6 shadow-xl border border-purple-500/30 flex flex-col justify-between space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Gift className="w-5 h-5 text-purple-400" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">
                          {card.theme} CARD
                        </span>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-700 text-slate-400'
                      }`}>
                        {card.status}
                      </span>
                    </div>

                    <div>
                      <div className="text-3xl font-black font-display text-white mb-1">
                        {currencySymbol}{card.balanceRemaining.toFixed(2)}
                      </div>
                      <p className="text-xs text-slate-300 italic mb-3">"{card.greetingMessage}"</p>
                      <span className="text-[11px] text-slate-400 block font-medium">From: <strong className="text-white">{card.senderName}</strong></span>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                      <span className="font-mono text-purple-300 font-bold tracking-wider">{card.code}</span>
                      <span className="text-[10px] text-slate-400">Valid to {new Date(card.expiryDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Send Gift Card Modal */}
            {showSendGiftModal && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
                <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 className="font-black text-slate-900">Purchase Digital Gift Card</h4>
                    <button onClick={() => setShowSendGiftModal(false)} className="text-slate-400 hover:text-slate-600 font-black">✕</button>
                  </div>

                  <form onSubmit={handleSendGiftCard} className="space-y-3">
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Recipient Name</label>
                      <input
                        type="text"
                        required
                        value={giftRecipientName}
                        onChange={(e) => setGiftRecipientName(e.target.value)}
                        placeholder="Friend or colleague name"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Recipient Email / Phone</label>
                      <input
                        type="email"
                        required
                        value={giftRecipientEmail}
                        onChange={(e) => setGiftRecipientEmail(e.target.value)}
                        placeholder="friend@example.com"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Card Amount ({currencySymbol})</label>
                      <div className="grid grid-cols-4 gap-2 mb-2">
                        {['100', '200', '350', '500'].map(val => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setGiftAmount(val)}
                            className={`py-2 rounded-xl text-xs font-black border transition-all ${
                              giftAmount === val ? 'bg-purple-600 text-white border-purple-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {currencySymbol}{val}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        required
                        value={giftAmount}
                        onChange={(e) => setGiftAmount(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Card Occasion Theme</label>
                      <select
                        value={giftTheme}
                        onChange={(e) => setGiftTheme(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                      >
                        <option value="BIRTHDAY">Birthday Celebration 🎂</option>
                        <option value="THANK_YOU">Thank You & Gratitude 🙏</option>
                        <option value="DINING">Gourmet Dinner Feast 🍽️</option>
                        <option value="FESTIVE">Holiday Festive Special ✨</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-black text-slate-700 block mb-1">Personal Greeting</label>
                      <textarea
                        rows={2}
                        value={giftMessage}
                        onChange={(e) => setGiftMessage(e.target.value)}
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black transition-colors shadow-md mt-2"
                    >
                      Pay & Send Digital Gift Card
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 42: AUTO-REPLENISH SUBSCRIPTIONS */}
        {/* ==================================================== */}
        {activeModule === 'auto_subs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  Phase 42 Auto-Ship Logistics
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Scheduled Auto-Replenishment</h3>
                <p className="text-xs text-slate-500">Automated recurring delivery for pantry staples, fresh dairy & daily office meals</p>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200">
                Auto-Debit from EABAY Cash
              </span>
            </div>

            <div className="space-y-4">
              {subscriptions.map((sub) => (
                <div key={sub.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                          {sub.frequency}
                        </span>
                        <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          sub.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {sub.status}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-slate-900 mt-1">{sub.planName}</h4>
                      <p className="text-xs text-slate-500">Store: <strong className="text-slate-800">{sub.merchantName}</strong> • {sub.deliveryDayOfWeek}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-black text-slate-900">{currencySymbol}{sub.estimatedTotal.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-400 block font-bold">Next: {new Date(sub.nextDeliveryDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Itemized List */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-black uppercase text-slate-400 block">Subscribed Products</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {sub.items.map((item) => (
                        <div key={item.itemId} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{item.quantity}x {item.name}</span>
                          <span className="font-black text-slate-900">{currencySymbol}{(item.unitPrice * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => handleToggleSub(sub.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-black transition-colors ${
                        sub.status === 'ACTIVE' 
                          ? 'bg-amber-50 text-amber-800 hover:bg-amber-100' 
                          : 'bg-emerald-500 text-white hover:bg-emerald-600'
                      }`}
                    >
                      {sub.status === 'ACTIVE' ? 'Pause Subscription' : 'Resume Auto-Ship'}
                    </button>
                    <span className="text-xs text-slate-400 font-medium">Free $0 delivery applied via EABAY Pass</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 43: SUSTAINABILITY & GREEN DELIVERY */}
        {/* ==================================================== */}
        {activeModule === 'eco_green' && (
          <div className="space-y-6">
            
            {/* Carbon Savings Header Card */}
            <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-emerald-500/40 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Leaf className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-300">Phase 43 Eco-Delivery Engine</span>
                </div>
                <div className="text-3xl sm:text-4xl font-black font-display mb-1">
                  {ecoPrefs.totalCo2SavedKg.toFixed(1)} <span className="text-lg font-bold text-slate-400">kg CO₂ Saved</span>
                </div>
                <p className="text-xs text-slate-400">
                  Electric courier fleet dispatch and reusable packaging escrow adoption
                </p>
              </div>

              <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/30 text-center">
                <span className="text-[10px] font-black uppercase text-emerald-400 block mb-1">Packaging Escrow Balance</span>
                <span className="text-2xl font-black text-white">{currencySymbol}65.00</span>
                <span className="text-[10px] text-slate-400 block mt-1">Refunded automatically upon return</span>
              </div>
            </div>

            {/* Reusable Packaging Deposits Tracker */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-black text-slate-900 text-sm">Active Reusable Packaging Escrow Deposits</h4>
              <div className="divide-y divide-slate-100">
                {reusableDeposits.map((dep) => (
                  <div key={dep.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-900">{dep.containerType}</span>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          dep.status === 'HELD_IN_ESCROW' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {dep.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Order #{dep.orderNumber} • Driver collects on next dropoff</span>
                    </div>
                    <span className="text-xs font-black text-slate-900">{currencySymbol}{dep.depositAmount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 44: SOCIAL GROUP BUYING & TEAM DEALS */}
        {/* ==================================================== */}
        {activeModule === 'group_deals' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                  Phase 44 Social Team Buying
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">Neighborhood Bulk Discounts</h3>
                <p className="text-xs text-slate-500">Team up with neighbors or friends to unlock up to 30% off orders</p>
              </div>
              <span className="px-3 py-1 bg-rose-50 text-rose-700 text-xs font-bold rounded-xl border border-rose-200">
                Zero Extra Delivery Fees
              </span>
            </div>

            {/* Group Deals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {groupDeals.map((deal) => {
                const isUnlocked = deal.status === 'UNLOCKED';
                const progress = Math.min(100, Math.round((deal.currentParticipantsCount / deal.minParticipantsRequired) * 100));

                return (
                  <div key={deal.id} className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="h-44 relative overflow-hidden bg-slate-900">
                        <img src={deal.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-rose-600 text-white font-black text-[10px] uppercase rounded-full shadow-md flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5" /> Save {deal.discountPercent}%
                        </span>
                      </div>

                      <div className="p-5 space-y-3">
                        <span className="text-[11px] font-bold text-slate-400 uppercase">{deal.merchantName}</span>
                        <h4 className="font-black text-slate-900 text-sm leading-snug">{deal.title}</h4>

                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-black text-slate-900">{currencySymbol}{deal.discountedPrice.toFixed(2)}</span>
                          <span className="text-xs text-slate-400 line-through">{currencySymbol}{deal.originalPrice.toFixed(2)}</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span className="text-slate-600">{deal.currentParticipantsCount} of {deal.minParticipantsRequired} buyers joined</span>
                            <span className="text-rose-600">{progress}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full transition-all ${isUnlocked ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${progress}%` }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      {isUnlocked ? (
                        <button
                          disabled
                          className="w-full py-3 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-default"
                        >
                          <Check className="w-4 h-4" /> Deal Unlocked & Finalized
                        </button>
                      ) : (
                        <button
                          onClick={() => handleJoinDeal(deal.id)}
                          className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black transition-colors shadow-md flex items-center justify-center gap-1.5"
                        >
                          <Users className="w-4 h-4" /> Join Team & Lock Discount
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 45: LIVE VIDEO COMMERCE & STREAM SHOPPING */}
        {/* ==================================================== */}
        {activeModule === 'live_stream' && currentStream && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md flex items-center gap-1 w-fit">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                  Phase 45 Live Video Commerce
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">{currentStream.title}</h3>
                <p className="text-xs text-slate-500">Hosted by {currentStream.hostName} • {currentStream.merchantName}</p>
              </div>
              <span className="px-3.5 py-1.5 bg-rose-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 self-start sm:self-center shadow-xs">
                <Users className="w-3.5 h-3.5" /> {currentStream.viewerCount} Viewers Live
              </span>
            </div>

            {/* Video Broadcast & Interaction Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Main Stream View */}
              <div className="lg:col-span-2 space-y-4">
                <div className="relative rounded-3xl overflow-hidden bg-slate-950 aspect-video shadow-2xl border border-slate-800 flex items-center justify-center">
                  <img src={currentStream.thumbnail} alt="" className="w-full h-full object-cover opacity-60" />
                  
                  {/* Live Badge */}
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 bg-red-600 text-white font-black text-[10px] uppercase rounded-full shadow-lg flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span> LIVE
                    </span>
                    <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md text-white font-bold text-[10px] rounded-full">
                      HD 1080p
                    </span>
                  </div>

                  {/* Play Simulation Button */}
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center border border-white/40 cursor-pointer hover:scale-105 transition-transform">
                    <Play className="w-8 h-8 ml-1 fill-white" />
                  </div>

                  {/* Pinned Product Floating Overlay */}
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl border border-slate-700/80 text-white flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img src={currentStream.pinnedProduct.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <span className="text-[10px] font-black uppercase text-amber-400">Featured Stream Special</span>
                        <h5 className="text-xs font-black text-white">{currentStream.pinnedProduct.name}</h5>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-black text-white">{currencySymbol}{currentStream.pinnedProduct.price.toFixed(2)}</span>
                          <span className="text-[10px] text-slate-400 line-through">{currencySymbol}{currentStream.pinnedProduct.originalPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBuyStreamProduct(currentStream.pinnedProduct)}
                      className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-black transition-colors shadow-md shrink-0 flex items-center gap-1.5 active:scale-95"
                    >
                      <Zap className="w-3.5 h-3.5 fill-slate-950" /> 1-Click Buy
                    </button>
                  </div>
                </div>

                {/* Available Streams Switcher */}
                <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-1">
                  {liveStreams.map((stream) => (
                    <button
                      key={stream.id}
                      onClick={() => setActiveStreamId(stream.id)}
                      className={`p-3 rounded-2xl border text-left flex items-center gap-3 min-w-[240px] transition-all ${
                        activeStreamId === stream.id 
                          ? 'border-purple-600 bg-purple-50/50 shadow-xs' 
                          : 'border-slate-100 bg-white hover:border-slate-200'
                      }`}
                    >
                      <img src={stream.thumbnail} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="text-xs font-black text-slate-900 block truncate">{stream.title}</span>
                        <span className="text-[10px] text-slate-400">{stream.hostName}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Stream Chat Panel */}
              <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between h-[450px]">
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-purple-600" /> Live Stream Chat
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold">Connected</span>
                </div>

                {/* Chat Messages Log */}
                <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 text-xs">
                  {currentStream.chatMessages.map((msg) => (
                    <div key={msg.id} className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-black ${msg.isHost ? 'text-purple-600' : 'text-slate-900'}`}>
                          {msg.sender}
                        </span>
                        {msg.isHost && (
                          <span className="px-1.5 py-0.2 bg-purple-100 text-purple-800 text-[9px] font-black rounded-md">
                            HOST
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 font-medium">{msg.text}</p>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendChat} className="pt-2 border-t border-slate-100 flex gap-2">
                  <input
                    type="text"
                    placeholder="Ask the chef or host..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-1 focus:ring-purple-500"
                  />
                  <button
                    type="submit"
                    className="p-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
