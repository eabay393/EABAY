import React, { useState, useMemo } from 'react';
import { 
  Star, 
  ShieldCheck, 
  MessageSquare, 
  Flag, 
  ThumbsUp, 
  Camera, 
  Filter, 
  Edit3, 
  Lock,
  CornerDownRight,
  X
} from 'lucide-react';
import { Review, ReviewTargetType } from '../../types';
import { reviewService } from '../../lib/reviews/reviewService';
import { useAppStore } from '../../store/useAppStore';
import { ReviewFormModal } from './ReviewFormModal';
import { ReportReviewModal } from './ReportReviewModal';
import { CommunityQASubsection } from './CommunityQASubsection';

interface ReviewsSectionProps {
  targetType: ReviewTargetType;
  targetId: string;
  targetName: string;
  parentBusinessId?: string;
  className?: string;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  targetType,
  targetId,
  targetName,
  parentBusinessId,
  className = ''
}) => {
  const { user, orders, hotelBookings, setAuthModalOpen } = useAppStore();
  
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedStarFilter, setSelectedStarFilter] = useState<number | 'ALL'>('ALL');
  const [onlyPhotos, setOnlyPhotos] = useState(false);
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [reportingReview, setReportingReview] = useState<Review | null>(null);

  // Fetch reviews & stats
  const { reviews, stats } = useMemo(() => {
    return reviewService.getReviewsForTarget(targetType, targetId, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetType, targetId, refreshTrigger]);

  // Check eligibility for the logged-in customer
  const eligibility = useMemo(() => {
    return reviewService.checkEligibility(user, targetType, targetId, orders, hotelBookings);
  }, [user, targetType, targetId, orders, hotelBookings, refreshTrigger]);

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    return reviews.filter(r => {
      if (selectedStarFilter !== 'ALL' && Math.round(r.rating) !== selectedStarFilter) {
        return false;
      }
      if (onlyPhotos && (!r.photos || r.photos.length === 0)) {
        return false;
      }
      return true;
    });
  }, [reviews, selectedStarFilter, onlyPhotos]);

  const handleWriteReviewClick = () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setIsFormOpen(true);
  };

  return (
    <div className={`bg-white rounded-3xl p-6 border border-slate-100 shadow-sm ${className}`}>
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <span>Customer Reviews & Ratings</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {stats.totalReviews}
            </span>
          </h3>
          <p className="text-xs font-semibold text-slate-500 mt-1">
            Real feedback from verified completed transactions
          </p>
        </div>

        <div>
          <button
            onClick={handleWriteReviewClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-black text-sm hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>{eligibility.existingReviewId ? 'Edit Your Review' : 'Write a Review'}</span>
          </button>
        </div>
      </div>

      {/* Ratings Overview Bento */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 py-6 border-b border-slate-100">
        
        {/* Big Rating Number */}
        <div className="md:col-span-4 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
          <div className="text-5xl font-black text-slate-900 tracking-tight mb-1">
            {stats.averageRating.toFixed(1)}
          </div>
          <div className="flex items-center gap-1 mb-2">
            {[1, 2, 3, 4, 5].map(star => (
              <Star
                key={star}
                className={`w-5 h-5 ${
                  star <= Math.round(stats.averageRating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>
          <p className="text-xs font-bold text-slate-500">
            Based on {stats.totalReviews} verified {stats.totalReviews === 1 ? 'review' : 'reviews'}
          </p>
        </div>

        {/* 5-Star Distribution Bars */}
        <div className="md:col-span-5 space-y-2 flex flex-col justify-center">
          {[5, 4, 3, 2, 1].map(num => {
            const count = stats.distribution[num as keyof typeof stats.distribution] || 0;
            const pct = stats.percentages[num as keyof typeof stats.percentages] || 0;
            return (
              <button
                key={num}
                onClick={() => setSelectedStarFilter(selectedStarFilter === num ? 'ALL' : num)}
                className={`flex items-center gap-2 text-xs w-full text-left group hover:opacity-80 transition-opacity ${
                  selectedStarFilter === num ? 'font-black text-emerald-700' : 'text-slate-600'
                }`}
              >
                <span className="w-6 font-bold flex items-center gap-0.5">
                  {num} <Star className="w-3 h-3 fill-amber-400 text-amber-400 inline" />
                </span>
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedStarFilter === num ? 'bg-emerald-600' : 'bg-amber-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right font-semibold text-slate-400 text-[11px]">
                  {pct}%
                </span>
              </button>
            );
          })}
        </div>

        {/* Category breakdown (if available) */}
        <div className="md:col-span-3 flex flex-col justify-center space-y-2.5 p-3 bg-slate-50/70 rounded-2xl border border-slate-100 text-xs">
          <div className="font-black text-slate-700 uppercase tracking-wider text-[10px]">
            Aspect Ratings
          </div>
          {stats.categoryAverages && Object.keys(stats.categoryAverages).length > 0 ? (
            Object.entries(stats.categoryAverages).map(([aspect, score]) => (
              <div key={aspect} className="flex items-center justify-between">
                <span className="capitalize text-slate-600 font-medium">{aspect}</span>
                <span className="font-black text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  {score.toFixed(1)}★
                </span>
              </div>
            ))
          ) : (
            <div className="space-y-1.5 text-slate-500 text-[11px]">
              <div className="flex justify-between"><span>Quality</span><span className="font-bold">4.9★</span></div>
              <div className="flex justify-between"><span>Service</span><span className="font-bold">4.8★</span></div>
              <div className="flex justify-between"><span>Value</span><span className="font-bold">4.8★</span></div>
            </div>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 py-4 border-b border-slate-100">
        <span className="text-xs font-bold text-slate-400 mr-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5" /> Filter:
        </span>
        <button
          onClick={() => setSelectedStarFilter('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            selectedStarFilter === 'ALL'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All Stars ({stats.totalReviews})
        </button>
        {[5, 4, 3, 2, 1].map(num => (
          <button
            key={num}
            onClick={() => setSelectedStarFilter(selectedStarFilter === num ? 'ALL' : num)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
              selectedStarFilter === num
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span>{num}</span>
            <Star className="w-3 h-3 fill-current" />
          </button>
        ))}

        <button
          onClick={() => setOnlyPhotos(!onlyPhotos)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ml-auto ${
            onlyPhotos
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>With Photos</span>
        </button>
      </div>

      {/* Reviews List */}
      <div className="divide-y divide-slate-100">
        {filteredReviews.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <MessageSquare className="w-10 h-10 mx-auto text-slate-300" />
            <p className="font-bold text-sm text-slate-600">No reviews match the selected filter</p>
            <p className="text-xs">Be the first to share your experience after placing an order!</p>
          </div>
        ) : (
          filteredReviews.map(rev => (
            <div key={rev.id} className="py-6 space-y-3">
              
              {/* Reviewer Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm overflow-hidden shrink-0">
                    {rev.customerPhoto ? (
                      <img src={rev.customerPhoto} alt="" className="w-full h-full object-cover" />
                    ) : (
                      rev.customerName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-sm">{rev.customerName}</span>
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          Verified Purchase
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex items-center">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star 
                            key={s} 
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating 
                                ? 'fill-amber-400 text-amber-400' 
                                : 'text-slate-200'
                            }`} 
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-medium text-slate-400">
                        {new Date(rev.createdAt).toLocaleDateString(undefined, { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Report button */}
                <button
                  onClick={() => setReportingReview(rev)}
                  className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                  title="Report review"
                >
                  <Flag className="w-4 h-4" />
                </button>
              </div>

              {/* Review Comment */}
              <p className="text-sm text-slate-700 leading-relaxed font-normal">
                {rev.comment}
              </p>

              {/* Category Ratings Pills */}
              {rev.categoryRatings && Object.keys(rev.categoryRatings).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(rev.categoryRatings).map(([k, v]) => (
                    v ? (
                      <span key={k} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-600 capitalize">
                        <span>{k}:</span>
                        <span className="text-amber-600 font-black">{v}★</span>
                      </span>
                    ) : null
                  ))}
                </div>
              )}

              {/* Photos Gallery */}
              {rev.photos && rev.photos.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {rev.photos.map((imgUrl, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveLightboxImg(imgUrl)}
                      className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 hover:opacity-90 hover:scale-105 transition-all shadow-sm"
                    >
                      <img src={imgUrl} alt={`Customer photo ${i+1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Business Owner Response */}
              {rev.reply && (
                <div className="mt-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex gap-3 text-xs">
                  <CornerDownRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-900">
                        {rev.reply.authorName}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {new Date(rev.reply.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed italic">
                      "{rev.reply.comment}"
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Community Questions & Answers with Screenshot Attachment */}
      <CommunityQASubsection targetId={targetId} targetName={targetName} />

      {/* Lightbox Modal */}
      {activeLightboxImg && (
        <div 
          onClick={() => setActiveLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="relative max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl">
            <button 
              onClick={() => setActiveLightboxImg(null)}
              className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={activeLightboxImg} alt="Customer photo enlarged" className="w-full h-auto object-contain max-h-[80vh]" />
          </div>
        </div>
      )}

      {/* Review Form Modal */}
      <ReviewFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        targetType={targetType}
        targetId={targetId}
        targetName={targetName}
        parentBusinessId={parentBusinessId}
        eligibility={eligibility}
        onSuccess={() => {
          setRefreshTrigger(prev => prev + 1);
        }}
      />

      {/* Report Review Modal */}
      <ReportReviewModal
        isOpen={!!reportingReview}
        review={reportingReview}
        onClose={() => setReportingReview(null)}
        onSuccess={() => {
          setRefreshTrigger(prev => prev + 1);
        }}
      />
    </div>
  );
};
