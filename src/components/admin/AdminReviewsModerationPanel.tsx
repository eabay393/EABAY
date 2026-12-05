import React, { useState, useMemo } from 'react';
import { 
  ShieldAlert, 
  Check, 
  EyeOff, 
  Trash2, 
  Star, 
  AlertTriangle, 
  MessageSquare,
  ShieldCheck,
  Filter
} from 'lucide-react';
import { reviewService } from '../../lib/reviews/reviewService';
import { Review, ReviewStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';

export const AdminReviewsModerationPanel: React.FC = () => {
  const { user } = useAppStore();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [filterStatus, setFilterStatus] = useState<ReviewStatus | 'ALL'>('ALL');

  const { reviews, reports } = useMemo(() => {
    return reviewService.getModerationQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  const handleAction = (reviewId: string, newStatus: ReviewStatus, notes?: string) => {
    if (!user) return;
    reviewService.moderateReview(reviewId, newStatus, user, notes);
    setRefreshTrigger(prev => prev + 1);
  };

  const filtered = useMemo(() => {
    if (filterStatus === 'ALL') return reviews;
    return reviews.filter(r => r.status === filterStatus);
  }, [reviews, filterStatus]);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-500" />
            <span>Reviews & Content Moderation</span>
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Inspect customer-reported content, flagged language, and enforce platform trust standards
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as any)}
            className="p-2 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-800 outline-none"
          >
            <option value="ALL">All Flagged/Pending ({reviews.length})</option>
            <option value="PENDING">Pending Approval</option>
            <option value="FLAGGED">Flagged (Reported 3+ times)</option>
            <option value="HIDDEN">Hidden</option>
            <option value="PUBLISHED">Published</option>
          </select>
        </div>
      </div>

      {/* Reports Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
          <div className="text-xs font-bold text-amber-800">Pending User Reports</div>
          <div className="text-2xl font-black text-amber-900 mt-1">
            {reports.filter(r => r.status === 'PENDING').length}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-red-50 border border-red-200">
          <div className="text-xs font-bold text-red-800">Flagged Reviews</div>
          <div className="text-2xl font-black text-red-900 mt-1">
            {reviews.filter(r => r.status === 'FLAGGED').length}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-bold text-slate-600">Hidden from Public View</div>
          <div className="text-2xl font-black text-slate-800 mt-1">
            {reviews.filter(r => r.status === 'HIDDEN').length}
          </div>
        </div>
      </div>

      {/* Reviews Queue List */}
      {filtered.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-slate-100 text-center space-y-3">
          <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto" />
          <h4 className="font-black text-slate-900 text-base">Moderation Queue Clear</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are currently no reviews requiring manual intervention or flagged for terms violations.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(rev => {
            const revReports = reports.filter(r => r.reviewId === rev.id);
            return (
              <div 
                key={rev.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-base">{rev.customerName}</span>
                      <span className="text-xs font-black text-slate-400">• {rev.targetName}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        rev.status === 'FLAGGED' ? 'bg-red-100 text-red-800' :
                        rev.status === 'HIDDEN' ? 'bg-slate-200 text-slate-700' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {rev.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <span className="font-bold text-amber-500 flex items-center">
                        <Star className="w-3.5 h-3.5 fill-current mr-0.5" /> {rev.rating}★
                      </span>
                      <span>Order ID: {rev.orderNumber || rev.orderId}</span>
                      <span>• {new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleAction(rev.id, 'PUBLISHED', 'Approved by Admin')}
                      className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>

                    <button
                      onClick={() => handleAction(rev.id, 'HIDDEN', 'Hidden by Admin pending inquiry')}
                      className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </button>

                    <button
                      onClick={() => handleAction(rev.id, 'REMOVED', 'Removed for Terms Violation')}
                      className="flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {/* Review Text */}
                <div className="p-3.5 bg-slate-50 rounded-2xl text-xs text-slate-700 font-medium leading-relaxed">
                  "{rev.comment}"
                </div>

                {/* Reports details if any */}
                {revReports.length > 0 && (
                  <div className="p-3 bg-red-50/50 rounded-2xl border border-red-100 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-black text-red-800">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Customer / Store Reports ({revReports.length})</span>
                    </div>
                    <div className="space-y-1">
                      {revReports.map(rpt => (
                        <div key={rpt.id} className="text-[11px] text-red-700 flex items-center justify-between">
                          <span>
                            <strong>{rpt.reason}</strong>: {rpt.details || 'No additional note'}
                          </span>
                          <span className="text-[10px] text-red-500 font-mono">
                            {new Date(rpt.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
