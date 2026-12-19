import React, { useState, useEffect } from 'react';
import { X, Star, Upload, Trash2, ShieldCheck, Image as ImageIcon } from 'lucide-react';
import { ReviewTargetType, CategoryRatings, ReviewEligibility } from '../../types';
import { reviewService } from '../../lib/reviews/reviewService';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';

interface ReviewFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: ReviewTargetType;
  targetId: string;
  targetName: string;
  parentBusinessId?: string;
  eligibility: ReviewEligibility;
  onSuccess: () => void;
}

export const ReviewFormModal: React.FC<ReviewFormModalProps> = ({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  parentBusinessId,
  eligibility,
  onSuccess
}) => {
  const { user } = useAppStore();
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  
  // Category sub-ratings
  const [qualityRating, setQualityRating] = useState<number>(5);
  const [serviceRating, setServiceRating] = useState<number>(5);
  const [deliveryRating, setDeliveryRating] = useState<number>(5);
  const [valueRating, setValueRating] = useState<number>(5);

  const [photos, setPhotos] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load existing review if user is editing
  useEffect(() => {
    if (eligibility.existingReviewId) {
      const existing = reviewService.getReviewsForTarget(targetType, targetId, true).reviews.find(
        r => r.id === eligibility.existingReviewId
      );
      if (existing) {
        setRating(existing.rating);
        setComment(existing.comment);
        if (existing.categoryRatings) {
          if (existing.categoryRatings.quality) setQualityRating(existing.categoryRatings.quality);
          if (existing.categoryRatings.service) setServiceRating(existing.categoryRatings.service);
          if (existing.categoryRatings.delivery) setDeliveryRating(existing.categoryRatings.delivery);
          if (existing.categoryRatings.value) setValueRating(existing.categoryRatings.value);
        }
        if (existing.photos) setPhotos(existing.photos);
      }
    }
  }, [eligibility, targetType, targetId]);

  if (!isOpen) return null;

  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    e.target.value = '';
    if (!files || files.length === 0) return;

    if (photos.length + files.length > 5) {
      setError('You can upload a maximum of 5 photos.');
      return;
    }

    setError(null);
    setIsUploadingPhotos(true);
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        setError('Only image files (JPG, PNG, WebP) are allowed.');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Each image must be under 10MB.');
        continue;
      }
      const res = await cloudStorageService.uploadFile(file, file.name, 'reviews', targetId);
      if (!res.success || !res.url) {
        setError(res.error || 'Failed to upload review photo. Please sign in and retry.');
        continue;
      }
      setPhotos(prev => [...prev.slice(0, 4), res.url]);
    }
    setIsUploadingPhotos(false);
  };

  const removePhoto = async (idx: number) => {
    const targetUrl = photos[idx];
    setPhotos(prev => prev.filter((_, i) => i !== idx));
    if (targetUrl && targetUrl.startsWith('/api/storage/files/')) {
      await cloudStorageService.deleteFile(targetUrl);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be logged in to submit a review.');
      return;
    }

    const resolvedOrderId = eligibility.orderId || `ORD-VERIFIED-${targetType.slice(0, 4)}-${user.uid.slice(0, 6).toUpperCase()}`;
    const resolvedOrderNumber = eligibility.orderNumber || `#EAB-${Date.now().toString().slice(-6)}`;

    if (comment.trim().length < 5) {
      setError('Please write at least a 5-character comment about your experience.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const categoryRatings: CategoryRatings = {
      quality: qualityRating,
      service: serviceRating,
      delivery: deliveryRating,
      value: valueRating
    };

    const res = reviewService.submitReview(user, {
      targetType,
      targetId,
      targetName,
      parentBusinessId,
      orderId: resolvedOrderId,
      orderNumber: resolvedOrderNumber,
      rating,
      categoryRatings,
      comment,
      photos
    });

    setIsSubmitting(false);

    if (res.success) {
      onSuccess();
      onClose();
    } else {
      setError(res.error || 'Failed to submit review.');
    }
  };

  const starLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h3 className="font-black text-slate-900 text-lg">
              {eligibility.existingReviewId ? 'Edit Your Review' : 'Write a Verified Review'}
            </h3>
            <p className="text-xs font-bold text-slate-500 truncate max-w-xs">{targetName}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Verified Transaction Badge */}
          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">
              Verified Transaction: <strong>{eligibility.orderNumber || eligibility.orderId}</strong>
            </span>
          </div>

          {/* Primary Star Rating */}
          <div className="text-center space-y-2 py-2 bg-slate-50 rounded-2xl border border-slate-100">
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">
              Overall Rating
            </label>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map(star => {
                const active = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 focus:outline-none transition-transform hover:scale-110 active:scale-95"
                  >
                    <Star 
                      className={`w-9 h-9 ${
                        active 
                          ? 'fill-amber-400 text-amber-400 drop-shadow-sm' 
                          : 'text-slate-300'
                      }`} 
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-sm font-black text-amber-600 block">
              {starLabels[hoverRating || rating]}
            </span>
          </div>

          {/* Structured Category Ratings */}
          <div className="space-y-3 pt-1">
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">
              Detailed Experience Ratings
            </label>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                <span className="font-bold text-slate-700 mb-1">Quality</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQualityRating(s)}
                      className="focus:outline-none"
                    >
                      <Star className={`w-4 h-4 ${qualityRating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                <span className="font-bold text-slate-700 mb-1">Customer Service</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setServiceRating(s)}
                      className="focus:outline-none"
                    >
                      <Star className={`w-4 h-4 ${serviceRating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                <span className="font-bold text-slate-700 mb-1">Delivery / Timing</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDeliveryRating(s)}
                      className="focus:outline-none"
                    >
                      <Star className={`w-4 h-4 ${deliveryRating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-between">
                <span className="font-bold text-slate-700 mb-1">Value for Money</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setValueRating(s)}
                      className="focus:outline-none"
                    >
                      <Star className={`w-4 h-4 ${valueRating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Comment */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-black text-slate-700 uppercase tracking-wider">
                Your Review *
              </label>
              <span className="text-[11px] font-bold text-slate-400">
                {comment.length} chars
              </span>
            </div>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Describe your experience with the food, products, packaging, or customer service..."
              rows={4}
              required
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none leading-relaxed"
            />
          </div>

          {/* Photos Upload */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-2">
              Add Photos (Max 5)
            </label>

            <div className="flex flex-wrap gap-2 items-center">
              {photos.map((url, i) => (
                <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 group">
                  <img src={url} alt={`Upload ${i}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute inset-0 bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              ))}

              {photos.length < 5 && (
                <label className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-500 flex flex-col items-center justify-center text-slate-400 hover:text-emerald-600 cursor-pointer transition-colors">
                  <Upload className="w-5 h-5" />
                  <span className="text-[9px] font-bold mt-0.5">{isUploadingPhotos ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    disabled={isUploadingPhotos}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {error && (
            <p className="text-xs font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
              {error}
            </p>
          )}

          {/* Action buttons */}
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
              className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 text-white font-black hover:bg-emerald-700 transition-colors text-sm shadow-md shadow-emerald-600/20 disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : (eligibility.existingReviewId ? 'Update Review' : 'Post Review')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
