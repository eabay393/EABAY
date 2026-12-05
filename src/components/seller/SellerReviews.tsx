import React, { useState } from 'react';
import { Star, MessageCircle, Store, Send, Check } from 'lucide-react';
import { ProductReview } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface SellerReviewsProps {
  shopId: string;
  shopName: string;
  reviews: ProductReview[];
}

export const SellerReviews: React.FC<SellerReviewsProps> = ({
  shopId,
  shopName,
  reviews
}) => {
  const { replyToProductReview } = useAppStore();

  const [activeReplyReviewId, setActiveReplyReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const shopReviews = reviews.filter(r => r.shopId === shopId);

  const handleSendReply = (reviewId: string) => {
    if (!replyText.trim()) return;
    replyToProductReview(reviewId, replyText.trim());
    setActiveReplyReviewId(null);
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 font-display">Customer Feedback & Reviews</h2>
        <p className="text-xs text-slate-500">
          Build customer trust by responding to product feedback and questions.
        </p>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h3 className="text-sm font-black text-slate-900 font-display">
          Product Reviews ({shopReviews.length})
        </h3>

        {shopReviews.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <Star className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-bold text-slate-700">No Product Reviews Yet</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Reviews submitted by buyers will be displayed here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {shopReviews.map(rev => (
              <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-xs text-slate-900">{rev.customerName}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="text-[11px] text-emerald-800 font-bold block">
                      Product: {rev.productName}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-100">
                  {rev.comment}
                </p>

                {/* Existing Reply */}
                {rev.reply ? (
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs space-y-1">
                    <div className="flex items-center justify-between text-emerald-900 font-bold">
                      <span className="flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5" /> Your Response
                      </span>
                      <span className="text-[10px] text-emerald-600 font-normal">
                        {new Date(rev.reply.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-700">{rev.reply.comment}</p>
                  </div>
                ) : (
                  <div>
                    {activeReplyReviewId === rev.id ? (
                      <div className="space-y-2 pt-1">
                        <textarea
                          value={replyText}
                          onChange={e => setReplyText(e.target.value)}
                          placeholder="Write a polite, professional reply to the customer..."
                          rows={2}
                          className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setActiveReplyReviewId(null)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSendReply(rev.id)}
                            className="px-4 py-1.5 bg-[#0F172A] text-white rounded-lg text-xs font-black hover:bg-emerald-600 flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" /> Reply
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setActiveReplyReviewId(rev.id);
                          setReplyText('');
                        }}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Reply to Review
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
