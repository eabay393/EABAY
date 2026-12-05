import React, { useState } from 'react';
import { X, Flag, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Review, ReviewReportReason } from '../../types';
import { reviewService } from '../../lib/reviews/reviewService';
import { useAppStore } from '../../store/useAppStore';

interface ReportReviewModalProps {
  review: Review | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const REPORT_REASONS: { value: ReviewReportReason; label: string; desc: string }[] = [
  { value: 'SPAM', label: 'Spam or Promotional', desc: 'Commercial advertising, repetitive text, or meaningless content' },
  { value: 'ABUSIVE', label: 'Harassment or Abusive', desc: 'Profanity, threats, hate speech, or personal attacks' },
  { value: 'FRAUD', label: 'Fake or Fraudulent', desc: 'Suspicious review not reflecting a genuine transaction experience' },
  { value: 'PERSONAL_INFO', label: 'Contains Private Info', desc: 'Displays phone numbers, home addresses, or private personal data' },
  { value: 'IRRELEVANT', label: 'Irrelevant to Business', desc: 'Review does not discuss the food, goods, or services received' },
  { value: 'OTHER', label: 'Other Issue', desc: 'Other violation of EABAY community standards' }
];

export const ReportReviewModal: React.FC<ReportReviewModalProps> = ({
  review,
  isOpen,
  onClose,
  onSuccess
}) => {
  const { user } = useAppStore();
  const [reason, setReason] = useState<ReviewReportReason>('SPAM');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !review) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be logged in to report a review.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = reviewService.reportReview(review.id, user, reason, details);
    setIsSubmitting(false);

    if (result.success) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onSuccess();
        onClose();
      }, 1500);
    } else {
      setError(result.error || 'Failed to submit report.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2 text-red-600">
            <Flag className="w-5 h-5" />
            <h3 className="font-black text-slate-900 text-lg">Report Review</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-black text-slate-900">Report Submitted</h4>
            <p className="text-sm text-slate-600">
              Thank you for keeping EABAY safe. Our trust & safety team has received your report and will review it promptly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                Reporting a review flags it for moderation. False or malicious reports violate our platform terms.
              </p>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
                Reason for Report
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {REPORT_REASONS.map(r => (
                  <label 
                    key={r.value}
                    className={`flex items-start gap-3 p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      reason === r.value 
                        ? 'border-red-500 bg-red-50/50 text-slate-900 font-bold' 
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="reportReason"
                      value={r.value}
                      checked={reason === r.value}
                      onChange={() => setReason(r.value)}
                      className="mt-1 text-red-600 focus:ring-red-500"
                    />
                    <div>
                      <span className="text-sm block leading-tight font-black">{r.label}</span>
                      <span className="text-xs text-slate-500 block mt-0.5">{r.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                Additional Details (Optional)
              </label>
              <textarea
                value={details}
                onChange={e => setDetails(e.target.value)}
                placeholder="Provide any context that helps our moderation team..."
                rows={3}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                {error}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl border border-slate-200 font-bold text-slate-700 hover:bg-slate-50 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 px-4 rounded-xl bg-red-600 text-white font-black hover:bg-red-700 transition-colors text-sm shadow-md shadow-red-600/20 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
