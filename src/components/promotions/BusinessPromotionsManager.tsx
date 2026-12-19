import React, { useState, useMemo } from 'react';
import { 
  Percent, 
  Plus, 
  Trash2, 
  BarChart3, 
  MessageSquare, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  DollarSign,
  Users,
  Reply,
  Send,
  Star
} from 'lucide-react';
import { 
  EabayPromotion, 
  PromotionBusinessType, 
  PromotionDiscountType, 
  Review 
} from '../../types';
import { promotionService } from '../../lib/promotions/promotionService';
import { reviewService } from '../../lib/reviews/reviewService';
import { useAppStore } from '../../store/useAppStore';
import { confirmUserAction } from '../../lib/uiFeedback';

interface BusinessPromotionsManagerProps {
  businessType: PromotionBusinessType;
  businessId: string;
  businessName: string;
}

export const BusinessPromotionsManager: React.FC<BusinessPromotionsManagerProps> = ({
  businessType,
  businessId,
  businessName
}) => {
  const { user } = useAppStore();
  const [activeTab, setActiveTab] = useState<'PROMOTIONS' | 'CREATE' | 'REVIEWS' | 'ANALYTICS'>('PROMOTIONS');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<PromotionDiscountType>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState<number>(15);
  const [minimumOrder, setMinimumOrder] = useState<number>(20);
  const [maximumDiscount, setMaximumDiscount] = useState<number>(10);
  const [durationDays, setDurationDays] = useState<number>(14);
  const [perCustomerLimit, setPerCustomerLimit] = useState<number>(2);
  const [canStack, setCanStack] = useState<boolean>(false);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Reply State
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Active Promotions
  const promotions = useMemo(() => {
    return promotionService.getPromotionsForBusiness(businessId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId, refreshTrigger]);

  // Reviews for this business
  const businessReviews = useMemo(() => {
    return reviewService.getReviewsForBusiness(businessId, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId, refreshTrigger]);

  // Selected Analytics
  const [selectedPromoId, setSelectedPromoId] = useState<string>(promotions[0]?.id || '');
  const analytics = useMemo(() => {
    if (!selectedPromoId) return null;
    return promotionService.getPromotionAnalytics(selectedPromoId);
  }, [selectedPromoId, refreshTrigger]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const now = Date.now();
    promotionService.createPromotion({
      businessType,
      businessId,
      businessName,
      title,
      description,
      discountType,
      discountValue: Number(discountValue),
      minimumOrder: Number(minimumOrder),
      maximumDiscount: discountType === 'PERCENTAGE' ? Number(maximumDiscount) : undefined,
      startDate: now,
      endDate: now + durationDays * 86400000,
      usageLimit: 500,
      perCustomerLimit: Number(perCustomerLimit),
      isActive: true,
      isPlatformPromotion: false,
      canStackWithCoupons: canStack
    });

    setFormSuccess('Promotion published successfully!');
    setTitle('');
    setDescription('');
    setRefreshTrigger(prev => prev + 1);
    setTimeout(() => {
      setFormSuccess(null);
      setActiveTab('PROMOTIONS');
    }, 1200);
  };

  const handleToggleStatus = (promo: EabayPromotion) => {
    promotionService.updatePromotion(promo.id, { isActive: !promo.isActive });
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDelete = async (promoId: string) => {
    const confirmed = await confirmUserAction({
      title: 'Remove Promotion',
      message: 'Are you sure you want to remove this promotion?',
      confirmLabel: 'Remove',
      destructive: true,
    });
    if (confirmed) {
      promotionService.deletePromotion(promoId);
      setRefreshTrigger(prev => prev + 1);
    }
  };

  const handlePostReply = (reviewId: string) => {
    if (!user || !replyText.trim()) return;
    reviewService.replyToReview(
      reviewId, 
      user, 
      replyText.trim(), 
      `${businessName} Management`
    );
    setReplyText('');
    setReplyingReviewId(null);
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      
      {/* Sub-navigation Header */}
      <div className="flex items-center gap-2 p-4 bg-slate-50 border-b border-slate-100 overflow-x-auto">
        <button
          onClick={() => setActiveTab('PROMOTIONS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'PROMOTIONS' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-200/60'
          }`}
        >
          <Percent className="w-3.5 h-3.5" />
          <span>Active Offers ({promotions.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('CREATE')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'CREATE' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-200/60'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Promotion</span>
        </button>

        <button
          onClick={() => setActiveTab('REVIEWS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'REVIEWS' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-200/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Customer Reviews ({businessReviews.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ANALYTICS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${
            activeTab === 'ANALYTICS' 
              ? 'bg-emerald-600 text-white shadow-sm' 
              : 'text-slate-600 hover:bg-slate-200/60'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Promotion Analytics</span>
        </button>
      </div>

      <div className="p-6">
        
        {/* TAB 1: ACTIVE PROMOTIONS */}
        {activeTab === 'PROMOTIONS' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-black text-slate-900 text-base">Store Promotions</h4>
                <p className="text-xs text-slate-500 font-medium">
                  Discounts automatically applied to eligible customer orders at checkout
                </p>
              </div>
              <button
                onClick={() => setActiveTab('CREATE')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Promotion</span>
              </button>
            </div>

            {promotions.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl space-y-3">
                <Percent className="w-10 h-10 text-slate-300 mx-auto" />
                <h5 className="font-black text-slate-800 text-sm">No Active Promotions</h5>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Create seasonal discounts or free delivery offers to boost your order volume and attract repeat diners!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {promotions.map(promo => (
                  <div 
                    key={promo.id}
                    className="p-5 rounded-2xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          promo.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {promo.isActive ? 'Active' : 'Paused'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleStatus(promo)}
                            className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors underline"
                          >
                            {promo.isActive ? 'Pause' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDelete(promo.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors p-1"
                            title="Delete offer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <h5 className="font-black text-slate-900 text-base mt-2">{promo.title}</h5>
                      <p className="text-xs text-slate-600 mt-1 font-normal leading-relaxed">{promo.description}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500 font-semibold">
                      <span>Redeemed {promo.timesUsed || 0} times</span>
                      <span>Min Order: ${promo.minimumOrder}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CREATE PROMOTION */}
        {activeTab === 'CREATE' && (
          <form onSubmit={handleCreate} className="max-w-xl space-y-5">
            <div>
              <h4 className="font-black text-slate-900 text-base">Launch a Promotion</h4>
              <p className="text-xs text-slate-500 font-medium">Set terms, duration, and discount thresholds</p>
            </div>

            {formSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                Promotion Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Weekend Feast 20% OFF"
                className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                Description for Customers *
              </label>
              <textarea
                required
                rows={2}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="e.g. Enjoy 20% discount on all family platters over $20."
                className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Discount Type
                </label>
                <select
                  value={discountType}
                  onChange={e => setDiscountType(e.target.value as PromotionDiscountType)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-white outline-none font-bold text-slate-800"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount ($)</option>
                  <option value="FREE_DELIVERY">Free Delivery</option>
                </select>
              </div>

              {discountType !== 'FREE_DELIVERY' && (
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Value {discountType === 'PERCENTAGE' ? '(%)' : '($)'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={discountType === 'PERCENTAGE' ? 90 : 500}
                    value={discountValue}
                    onChange={e => setDiscountValue(Number(e.target.value))}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Minimum Order Spend ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={minimumOrder}
                  onChange={e => setMinimumOrder(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 font-bold"
                />
              </div>

              {discountType === 'PERCENTAGE' && (
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Max Discount Cap ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maximumDiscount}
                    onChange={e => setMaximumDiscount(Number(e.target.value))}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 font-bold"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={durationDays}
                  onChange={e => setDurationDays(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Uses Per Customer
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={perCustomerLimit}
                  onChange={e => setPerCustomerLimit(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500 font-bold"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={canStack}
                onChange={e => setCanStack(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>Allow customer to stack this offer with platform coupons</span>
            </label>

            <button
              type="submit"
              className="py-3.5 px-6 rounded-2xl bg-emerald-600 text-white font-black text-sm hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all"
            >
              Publish Promotion
            </button>
          </form>
        )}

        {/* TAB 3: CUSTOMER REVIEWS & REPLIES */}
        {activeTab === 'REVIEWS' && (
          <div className="space-y-4">
            <div>
              <h4 className="font-black text-slate-900 text-base">Customer Feedback</h4>
              <p className="text-xs text-slate-500 font-medium">
                Post official responses to customer reviews. Verified buyers receive an instant notification.
              </p>
            </div>

            {businessReviews.length === 0 ? (
              <div className="text-center py-12 border border-slate-100 rounded-3xl text-slate-400">
                <MessageSquare className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-sm font-bold text-slate-600">No reviews yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {businessReviews.map(rev => (
                  <div key={rev.id} className="py-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 text-sm">{rev.customerName}</span>
                          <span className="text-xs font-black text-amber-500 flex items-center gap-0.5">
                            <Star className="w-3.5 h-3.5 fill-current" /> {rev.rating}★
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400">Order: {rev.orderNumber || rev.orderId}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed font-normal">{rev.comment}</p>

                    {/* Owner reply existing */}
                    {rev.reply ? (
                      <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-2xl text-xs space-y-1">
                        <span className="font-black text-emerald-900 block">{rev.reply.authorName}</span>
                        <p className="text-slate-600 italic">"{rev.reply.comment}"</p>
                      </div>
                    ) : (
                      <div>
                        {replyingReviewId === rev.id ? (
                          <div className="space-y-2 pt-2">
                            <textarea
                              rows={2}
                              value={replyText}
                              onChange={e => setReplyText(e.target.value)}
                              placeholder="Write a courteous response to the customer..."
                              className="w-full p-3 rounded-xl border border-slate-200 text-xs outline-none focus:border-emerald-500"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handlePostReply(rev.id)}
                                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 hover:bg-emerald-700"
                              >
                                <Send className="w-3 h-3" />
                                <span>Send Reply</span>
                              </button>
                              <button
                                onClick={() => setReplyingReviewId(null)}
                                className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setReplyingReviewId(rev.id);
                              setReplyText('');
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-600 hover:text-emerald-800"
                          >
                            <Reply className="w-3.5 h-3.5" />
                            <span>Reply as Owner</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ANALYTICS */}
        {activeTab === 'ANALYTICS' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-black text-slate-900 text-base">Performance Metrics</h4>
                <p className="text-xs text-slate-500 font-medium">Track redemption rates and revenue driven</p>
              </div>

              {promotions.length > 0 && (
                <select
                  value={selectedPromoId}
                  onChange={e => setSelectedPromoId(e.target.value)}
                  className="p-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-800 outline-none"
                >
                  {promotions.map(p => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              )}
            </div>

            {analytics ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Eye className="w-4 h-4" />
                    <span className="text-xs font-bold">Impression Views</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">{analytics.views}</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <Users className="w-4 h-4" />
                    <span className="text-xs font-bold">Orders Placed</span>
                  </div>
                  <div className="text-2xl font-black text-emerald-600">{analytics.orders}</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <DollarSign className="w-4 h-4" />
                    <span className="text-xs font-bold">Gross Revenue</span>
                  </div>
                  <div className="text-2xl font-black text-slate-900">${analytics.grossRevenue}</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2 text-slate-400 mb-1">
                    <BarChart3 className="w-4 h-4" />
                    <span className="text-xs font-bold">Conversion Rate</span>
                  </div>
                  <div className="text-2xl font-black text-blue-600">{analytics.conversionRate}%</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs font-bold">
                Select an active promotion to see detailed analytics.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
