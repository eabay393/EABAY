import React, { useState } from 'react';
import { 
  Megaphone, Plus, TrendingUp, Eye, MousePointer, DollarSign, 
  Sparkles, CheckCircle2, Pause, Play, AlertCircle, Calendar 
} from 'lucide-react';
import { AdCampaign, AdPlacement } from '../../types';
import { adService } from '../../lib/advertising/adService';

interface Props {
  merchantId: string;
  merchantName: string;
  merchantType: 'RESTAURANT' | 'SELLER' | 'HOTEL' | 'SERVICE';
  currencySymbol?: string;
}

export const MerchantAdvertisingPanel: React.FC<Props> = ({
  merchantId,
  merchantName,
  merchantType,
  currencySymbol = '$'
}) => {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(() => 
    adService.getCampaignsForMerchant(merchantId)
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [placement, setPlacement] = useState<AdPlacement>('SEARCH_TOP');
  const [dailyBudget, setDailyBudget] = useState('20');
  const [durationDays, setDurationDays] = useState('7');
  const [feedback, setFeedback] = useState<string | null>(null);

  const refreshCampaigns = () => {
    setCampaigns(adService.getCampaignsForMerchant(merchantId));
  };

  const handleToggle = (id: string) => {
    adService.toggleStatus(id);
    refreshCampaigns();
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const budgetNum = parseFloat(dailyBudget);
    const days = parseInt(durationDays, 10);

    if (!title.trim() || isNaN(budgetNum) || isNaN(days)) return;

    adService.createCampaign({
      merchantId,
      merchantName,
      merchantType,
      title: title.trim(),
      tagline: tagline.trim() || 'Featured Special on EABAY',
      targetPlacement: placement,
      dailyBudget: budgetNum,
      totalBudget: budgetNum * days,
      daysDuration: days
    });

    setTitle('');
    setTagline('');
    setShowCreateModal(false);
    refreshCampaigns();
    setFeedback('Advertising campaign successfully scheduled and launched!');
    setTimeout(() => setFeedback(null), 4000);
  };

  const totalImpressions = campaigns.reduce((sum, c) => sum + c.impressions, 0);
  const totalClicks = campaigns.reduce((sum, c) => sum + c.clicks, 0);
  const totalSpend = campaigns.reduce((sum, c) => sum + c.spendToDate, 0);
  const overallCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 bg-amber-500/20 text-amber-700 rounded-lg">
              <Megaphone className="w-4 h-4" />
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-amber-800">
              EABAY Ads & Featured Placement
            </span>
          </div>
          <h2 className="text-xl font-black text-slate-900 font-display">Promote Your Business</h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Drive high-intent local customer traffic with top-of-search and hero homepage banners.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 text-emerald-400" /> Create Ad Campaign
        </button>
      </div>

      {feedback && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {feedback}
        </div>
      )}

      {/* Campaign Performance Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-slate-400 text-xs font-black uppercase flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-blue-500" /> Total Impressions
          </span>
          <h3 className="text-2xl font-black text-slate-900 mt-2">{totalImpressions.toLocaleString()}</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Views across platform feeds</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-slate-400 text-xs font-black uppercase flex items-center gap-1.5">
            <MousePointer className="w-4 h-4 text-emerald-500" /> Total Clicks
          </span>
          <h3 className="text-2xl font-black text-slate-900 mt-2">{totalClicks.toLocaleString()}</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Direct customer visits</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-slate-400 text-xs font-black uppercase flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-purple-500" /> Average CTR
          </span>
          <h3 className="text-2xl font-black text-slate-900 mt-2">{overallCtr}%</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Click-through conversion rate</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-slate-400 text-xs font-black uppercase flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-amber-500" /> Total Ad Spend
          </span>
          <h3 className="text-2xl font-black text-slate-900 mt-2">{currencySymbol}{totalSpend.toFixed(2)}</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Deducted from settled payouts</p>
        </div>
      </div>

      {/* Campaigns List */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h3 className="font-black text-slate-900 text-base">Your Active & Scheduled Campaigns</h3>

        {campaigns.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs font-bold">
            No active advertising campaigns yet. Click "Create Ad Campaign" to boost your storefront.
          </div>
        ) : (
          <div className="space-y-3">
            {campaigns.map((camp) => (
              <div 
                key={camp.id}
                className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-black text-slate-900">{camp.title}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                      camp.status === 'ACTIVE' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-slate-200 text-slate-600'
                    }`}>
                      {camp.status}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      Placement: {camp.targetPlacement.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">{camp.tagline}</p>
                  <p className="text-[11px] text-slate-400 font-bold mt-1">
                    Daily: {currencySymbol}{camp.dailyBudget.toFixed(2)} • Budget: {currencySymbol}{camp.spendToDate.toFixed(2)} / {currencySymbol}{camp.totalBudget.toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-center">
                  <div className="text-right text-xs">
                    <span className="font-black text-slate-900 block">{camp.clicks} clicks</span>
                    <span className="text-[11px] text-slate-400 font-medium">{camp.impressions} views</span>
                  </div>

                  <button
                    onClick={() => handleToggle(camp.id)}
                    className={`p-2 rounded-xl border text-xs font-black transition-colors flex items-center gap-1 ${
                      camp.status === 'ACTIVE'
                        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    {camp.status === 'ACTIVE' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{camp.status === 'ACTIVE' ? 'Pause' : 'Resume'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-emerald-600" /> New Advertising Campaign
            </h3>

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block font-black text-slate-700 mb-1">Campaign Headline *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 20% Off Weekend Feast Combo"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-black text-slate-700 mb-1">Short Promotional Tagline</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Authentic ingredients made fresh to order"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-slate-700 mb-1">Target Placement</label>
                  <select
                    value={placement}
                    onChange={(e) => setPlacement(e.target.value as any)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="SEARCH_TOP">Top of Search Results</option>
                    <option value="HOME_BANNER">Home Feed Hero Banner</option>
                    <option value="CATEGORY_FEATURED">Category Pinned Listing</option>
                  </select>
                </div>

                <div>
                  <label className="block font-black text-slate-700 mb-1">Daily Budget ({currencySymbol})</label>
                  <input
                    type="number"
                    min="5"
                    step="1"
                    value={dailyBudget}
                    onChange={(e) => setDailyBudget(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-slate-700 mb-1">Campaign Duration (Days)</label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#0F172A] hover:bg-slate-800 text-white font-black rounded-xl shadow-md"
                >
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
