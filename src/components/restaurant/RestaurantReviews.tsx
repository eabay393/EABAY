import React, { useState } from 'react';
import { Star, MessageSquare, CornerDownRight, Check, Send } from 'lucide-react';
import { RestaurantReview, Restaurant } from '../../types';

interface Props {
  restaurant: Restaurant;
  reviews: RestaurantReview[];
  onReplyToReview: (reviewId: string, reply: string) => void;
}

export const RestaurantReviews: React.FC<Props> = ({
  restaurant,
  reviews,
  onReplyToReview
}) => {
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [activeReplyBox, setActiveReplyBox] = useState<string | null>(null);

  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / totalReviews).toFixed(1)
    : (restaurant.rating || 5.0).toFixed(1);

  const ratingCounts = [5, 4, 3, 2, 1].map(stars => ({
    stars,
    count: reviews.filter(r => Math.round(r.rating) === stars).length,
    percentage: totalReviews > 0 ? (reviews.filter(r => Math.round(r.rating) === stars).length / totalReviews) * 100 : 0
  }));

  const handleSendReply = (reviewId: string) => {
    const text = replyText[reviewId]?.trim();
    if (!text) return;
    onReplyToReview(reviewId, text);
    setReplyText(prev => ({ ...prev, [reviewId]: '' }));
    setActiveReplyBox(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Customer Reviews & Ratings</h2>
          <p className="text-xs font-bold text-slate-500">Listen to customer feedback and build restaurant reputation</p>
        </div>
      </div>

      {/* Ratings Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-center gap-8">
        <div className="text-center md:border-r border-slate-100 md:pr-8">
          <div className="text-5xl font-black text-slate-900 font-display">{avgRating}</div>
          <div className="flex items-center justify-center gap-1 my-2 text-amber-500">
            {[1, 2, 3, 4, 5].map(i => (
              <Star 
                key={i} 
                className={`w-5 h-5 ${i <= Math.round(parseFloat(avgRating)) ? 'fill-amber-500' : 'text-slate-200'}`} 
              />
            ))}
          </div>
          <p className="text-xs font-bold text-slate-400">Based on {totalReviews} reviews</p>
        </div>

        <div className="flex-1 w-full space-y-2">
          {ratingCounts.map(item => (
            <div key={item.stars} className="flex items-center gap-3 text-xs font-bold text-slate-600">
              <span className="w-10 text-right">{item.stars} stars</span>
              <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-amber-500 rounded-full" 
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <span className="w-8 text-slate-400">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
            <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-black text-slate-800 text-base">No Customer Reviews Yet</h3>
            <p className="text-xs text-slate-500 mt-1">Once customers complete orders and leave reviews, they will appear here.</p>
          </div>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-black text-slate-900 text-sm">{review.customerName}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex text-amber-500">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-amber-500' : 'text-slate-200'}`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-bold text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-700 font-medium leading-relaxed">
                "{review.comment}"
              </p>

              {/* Existing Restaurant Reply */}
              {review.reply ? (
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex items-start gap-2.5 text-xs text-slate-700 mt-3">
                  <CornerDownRight className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-black text-slate-900 block text-[11px]">Restaurant Response:</span>
                    <p className="font-medium mt-0.5">
                      {typeof review.reply === 'string' ? review.reply : review.reply.comment}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="pt-2">
                  {activeReplyBox === review.id ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        placeholder="Write a polite response to this customer..."
                        value={replyText[review.id] || ''}
                        onChange={(e) => setReplyText({ ...replyText, [review.id]: e.target.value })}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => setActiveReplyBox(null)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSendReply(review.id)}
                          className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-1 shadow-sm"
                        >
                          <Send className="w-3.5 h-3.5" /> Post Reply
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setActiveReplyBox(review.id)}
                      className="text-xs font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Reply to Customer
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
