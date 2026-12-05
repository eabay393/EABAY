import React, { useState } from 'react';
import { 
  Sparkles, Check, Crown, Zap, ShieldCheck, ArrowRight, 
  Store, TrendingUp, DollarSign, Gift, Star, RefreshCw, BarChart3,
  UtensilsCrossed, ShoppingBag, Truck, Bed, Printer, ArrowUpRight
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { 
  membershipService, 
  CONSUMER_MEMBERSHIP_PLANS, 
  MERCHANT_SUBSCRIPTION_TIERS 
} from '../lib/memberships/membershipService';
import { UserMembershipStatus } from '../types';

export const SubscriptionsPassView: React.FC = () => {
  const { user, currentLocation } = useAppStore();
  const [membership, setMembership] = useState<UserMembershipStatus>(() => membershipService.getStatus());
  const [planType, setPlanType] = useState<'consumer' | 'merchant' | 'analytics'>('consumer');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('pass-annual');
  const [feedback, setFeedback] = useState<string | null>(null);

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const handleSubscribe = (id: string) => {
    const updated = membershipService.subscribe(id);
    setMembership(updated);
    setFeedback('Congratulations! Your EABAY VIP Pass is now active.');
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleCancelAutoRenew = () => {
    const updated = membershipService.cancel();
    setMembership(updated);
    setFeedback('Auto-renew disabled. Benefits remain active until current period expires.');
    setTimeout(() => setFeedback(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in duration-300">
      
      {/* Hero Header */}
      <div className="bg-[#0F172A] text-white pt-10 pb-16 px-4 relative overflow-hidden shadow-xl border-b border-slate-800">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-amber-400 font-black text-xs uppercase tracking-wider flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" /> VIP Memberships
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400 text-xs font-bold">EABAY VIP Pass & Growth</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black font-display text-white">
                Unlock Premium Perks & Savings
              </h1>
              <p className="text-slate-400 text-xs sm:text-sm font-medium max-w-xl">
                Unlimited $0 delivery fees, priority rider dispatch, and enterprise store growth commission discounts.
              </p>
            </div>

            {/* Plan Switcher */}
            <div className="flex bg-slate-800 p-1.5 rounded-2xl border border-slate-700/80 self-start sm:self-center">
              <button
                onClick={() => setPlanType('consumer')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                  planType === 'consumer' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                For Customers
              </button>
              <button
                onClick={() => setPlanType('merchant')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                  planType === 'merchant' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                For Merchants
              </button>
              <button
                onClick={() => setPlanType('analytics')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                  planType === 'analytics' ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-300 hover:text-white'
                }`}
              >
                Platform Intelligence
              </button>
            </div>
          </div>

          {/* Feedback banner */}
          {feedback && (
            <div className="p-4 rounded-2xl bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40 animate-in fade-in">
              {feedback}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-8 space-y-8">
        
        {/* ==================================================== */}
        {/* CONSUMER VIP PASS SECTION */}
        {/* ==================================================== */}
        {planType === 'consumer' && (
          <div className="space-y-6">
            
            {/* Active Status Dashboard Card */}
            {membership.isActive && (
              <div className="bg-white rounded-3xl p-6 border border-amber-200/80 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-10 -mt-10 pointer-events-none"></div>
                
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
                    <Crown className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase text-amber-600 tracking-wider">Active Subscription</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    </div>
                    <h3 className="text-xl font-black text-slate-900">{membership.planName}</h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Renews on: <strong className="text-slate-800">{new Date(membership.validUntil || Date.now()).toLocaleDateString()}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                  <div className="text-center md:text-right">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Total Saved To Date</span>
                    <span className="text-xl font-black text-emerald-600">${membership.totalSavedToDate.toFixed(2)}</span>
                  </div>
                  <div className="text-center md:text-right">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">Free Deliveries</span>
                    <span className="text-xl font-black text-slate-900">{membership.freeDeliveriesClaimed} Orders</span>
                  </div>
                </div>
              </div>
            )}

            {/* Consumer Plans Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CONSUMER_MEMBERSHIP_PLANS.map((plan) => {
                const isCurrent = membership.isActive && membership.planId === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`bg-white rounded-3xl p-7 border transition-all flex flex-col justify-between ${
                      plan.isPopular 
                        ? 'border-amber-400 shadow-lg relative' 
                        : 'border-slate-100 shadow-sm hover:border-slate-200'
                    }`}
                  >
                    {plan.isPopular && (
                      <span className="absolute -top-3 left-6 px-3 py-1 bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider rounded-full shadow-sm">
                        Best Value • Save 25%
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-lg font-black text-slate-900">{plan.name}</h4>
                        <span className="text-xs font-black uppercase text-slate-400">
                          {plan.billingCycle}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1 mb-6">
                        <span className="text-3xl font-black text-slate-900">${plan.price}</span>
                        <span className="text-xs font-bold text-slate-400">/{plan.billingCycle === 'ANNUAL' ? 'year' : 'month'}</span>
                      </div>

                      <div className="space-y-3 mb-8">
                        {plan.perks.map((perk, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs text-slate-600 font-medium">
                            <span className="p-0.5 rounded-full bg-emerald-100 text-emerald-700 shrink-0 mt-0.5">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                            <span>{perk}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      {isCurrent ? (
                        <div className="space-y-2">
                          <button
                            disabled
                            className="w-full py-3.5 bg-emerald-100 text-emerald-800 rounded-2xl text-xs font-black flex items-center justify-center gap-2 cursor-default"
                          >
                            <Check className="w-4 h-4" /> Current Active Plan
                          </button>
                          {membership.autoRenew && (
                            <button
                              onClick={handleCancelAutoRenew}
                              className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                            >
                              Turn off auto-renew
                            </button>
                          )}
                        </div>
                      ) : (
                        <button
                          onClick={() => handleSubscribe(plan.id)}
                          className={`w-full py-3.5 rounded-2xl text-xs font-black transition-all shadow-md active:scale-98 ${
                            plan.isPopular 
                              ? 'bg-amber-400 hover:bg-amber-500 text-slate-950 shadow-amber-400/20'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          Select {plan.name.split('(')[0]}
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
        {/* MERCHANT STORE GROWTH TIERS SECTION */}
        {/* ==================================================== */}
        {planType === 'merchant' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">Partner Store Commission Plans</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Choose a growth tier to cut platform commission from 15% down to 7% while unlocking sponsored ad credits.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase">
                Instant Commission Adjustment
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {MERCHANT_SUBSCRIPTION_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:border-emerald-200 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Merchant Tier</span>
                      <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {tier.commissionRate}% Commission
                      </span>
                    </div>

                    <h4 className="text-lg font-black text-slate-900 mb-1">{tier.name}</h4>
                    <div className="flex items-baseline gap-1 mb-4">
                      <span className="text-2xl font-black text-slate-900">${tier.monthlyFee}</span>
                      <span className="text-xs font-bold text-slate-400">/month</span>
                    </div>

                    {tier.sponsoredCreditsIncluded > 0 && (
                      <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/60 mb-5 text-xs font-bold text-amber-900 flex items-center gap-2">
                        <Gift className="w-4 h-4 text-amber-600 shrink-0" />
                        Includes ${tier.sponsoredCreditsIncluded} Monthly Ad Credit
                      </div>
                    )}

                    <div className="space-y-2.5 mb-6">
                      {tier.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-slate-600 font-medium">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setFeedback(`Selected ${tier.name}. Merchant fee adjustments applied to your store.`);
                      setTimeout(() => setFeedback(null), 4000);
                    }}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-black transition-colors"
                  >
                    Activate {tier.name}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* PHASE 30: PLATFORM INTELLIGENCE & ECOSYSTEM ANALYTICS */}
        {/* ==================================================== */}
        {planType === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                  Enterprise Analytics Engine
                </span>
                <h3 className="text-xl font-black text-slate-900 font-display mt-1">
                  Global Ecosystem Performance
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time operational benchmarks, subscriber growth, and cross-vertical savings telemetry
                </p>
              </div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200">
                100% Operational • Zero Exceptions
              </span>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Subscriber GMV</span>
                <div className="text-2xl font-black text-slate-900 font-display">{currencySymbol}68,490</div>
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                  <ArrowUpRight className="w-3.5 h-3.5" /> +24.8% this month
                </span>
              </div>
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Pass Deliveries Claimed</span>
                <div className="text-2xl font-black text-slate-900 font-display">12,480</div>
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                  <ArrowUpRight className="w-3.5 h-3.5" /> $0 fee rate: 98.2%
                </span>
              </div>
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Avg Fulfillment Time</span>
                <div className="text-2xl font-black text-slate-900 font-display">23.4m</div>
                <span className="text-xs font-bold text-slate-500 block mt-1">Rider dispatched in &lt;90s</span>
              </div>
              <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                <span className="text-[10px] font-black uppercase text-slate-400 block mb-1">Member Retention</span>
                <div className="text-2xl font-black text-emerald-600 font-display">94.6%</div>
                <span className="text-xs font-bold text-slate-500 block mt-1">Annual plan loyalty</span>
              </div>
            </div>

            {/* Vertical Volume Matrix */}
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h4 className="font-black text-slate-900 text-sm">Cross-Vertical Order Throughput</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { name: 'Food & Dining', icon: UtensilsCrossed, orders: '18,400', share: '46%', color: 'text-red-500' },
                  { name: 'Marketplace Retail', icon: ShoppingBag, orders: '9,120', share: '24%', color: 'text-emerald-500' },
                  { name: 'Courier & Freight', icon: Truck, orders: '6,200', share: '18%', color: 'text-blue-500' },
                  { name: 'Hospitality & Stays', icon: Bed, orders: '2,900', share: '12%', color: 'text-amber-500' }
                ].map((v, i) => (
                  <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <v.icon className={`w-5 h-5 ${v.color}`} />
                      <div>
                        <span className="text-xs font-black text-slate-800 block">{v.name}</span>
                        <span className="text-[10px] text-slate-400">{v.orders} orders</span>
                      </div>
                    </div>
                    <span className="text-xs font-black text-slate-900 bg-white px-2 py-1 rounded-lg border border-slate-200">
                      {v.share}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
