import React, { useState, useEffect } from 'react';
import { 
  Star, X, CheckCircle2, MessageSquare, AlertCircle, 
  Sparkles, ShieldCheck, User, Send, ThumbsUp, Heart,
  BookOpen, Award
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useAppStore } from '../../store/useAppStore';

export interface TeacherReviewItem {
  id: string;
  teacherId: string;
  teacherName: string;
  studentId?: string | null;
  studentName: string;
  studentAvatar?: string | null;
  rating: number;
  comment: string;
  language?: string;
  compliments?: string[];
  createdAt?: any;
}

interface TeacherReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: {
    id: string;
    name: string;
    title?: string;
    avatarUrl?: string;
    languagesTaught?: string[];
    nativeLanguage?: string;
    rating?: number;
    reviewCount?: number;
    lessonsTaught?: number;
    location?: string;
  } | null;
  onReviewSubmitted?: (newRating: number) => void;
}

const QUICK_COMPLIMENTS = [
  'Patient & Kind',
  'Clear Fidel Script',
  'Great Pronunciation',
  'Structured Curriculum',
  'Conversational Fluency',
  'Encouraging Tutor'
];

export const TeacherReviewsModal: React.FC<TeacherReviewsModalProps> = ({
  isOpen,
  onClose,
  teacher,
  onReviewSubmitted
}) => {
  const { user } = useAppStore();

  const [reviews, setReviews] = useState<TeacherReviewItem[]>([]);
  const [reviewsLimit, setReviewsLimit] = useState<number>(20);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Review Form State
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [studentName, setStudentName] = useState<string>('');
  const [languageStudied, setLanguageStudied] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [selectedCompliments, setSelectedCompliments] = useState<string[]>([]);
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);

  // Pre-fill user data when modal opens
  useEffect(() => {
    if (isOpen) {
      setStudentName(user?.displayName || 'Student Learner');
      const defaultLang = teacher?.nativeLanguage || (teacher?.languagesTaught && teacher.languagesTaught[0]) || 'Amharic';
      setLanguageStudied(defaultLang);
      setRating(5);
      setComment('');
      setSelectedCompliments([]);
      setSuccessMsg(null);
      setErrorMsg(null);
    }
  }, [isOpen, user, teacher]);

  useEffect(() => {
    setReviewsLimit(20);
  }, [teacher?.id]);

  // Subscribe to bounded, ordered real-time reviews for this teacher from Firestore
  useEffect(() => {
    if (!isOpen || !teacher?.id) return;

    setIsLoading(true);
    let unsubscribe: () => void = () => {};

    try {
      const q = query(
        collection(db, 'teacher_reviews'),
        where('teacherId', '==', teacher.id),
        orderBy('createdAt', 'desc'),
        limit(reviewsLimit)
      );

      unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list: TeacherReviewItem[] = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...(docSnap.data() as Omit<TeacherReviewItem, 'id'>)
          }));

          // Sort client-side by date descending
          list.sort((a, b) => {
            const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt?.seconds ? a.createdAt.seconds * 1000 : 0);
            const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt?.seconds ? b.createdAt.seconds * 1000 : 0);
            return timeB - timeA;
          });

          setReviews(list);
          setIsLoading(false);
        },
        (error) => {
          console.warn('Teacher reviews listener error:', error);
          setIsLoading(false);
        }
      );
    } catch (err) {
      console.warn('Failed to listen to teacher reviews:', err);
      setIsLoading(false);
    }

    return () => unsubscribe();
  }, [isOpen, teacher?.id, reviewsLimit]);

  if (!isOpen || !teacher) return null;

  // Compute live review stats
  const totalReviewsCount = reviews.length;
  const averageRating = totalReviewsCount > 0 
    ? (reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0) / totalReviewsCount).toFixed(1)
    : (teacher.rating ? teacher.rating.toFixed(1) : '5.0');

  const toggleCompliment = (item: string) => {
    if (selectedCompliments.includes(item)) {
      setSelectedCompliments(selectedCompliments.filter(c => c !== item));
    } else {
      setSelectedCompliments([...selectedCompliments, item]);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher) return;

    if (!auth.currentUser) {
      setErrorMsg('Please sign in with your EABAY account to submit a teacher review.');
      return;
    }

    if (!comment.trim() || comment.trim().length < 5) {
      setErrorMsg('Please write at least a brief comment (min 5 characters) about your learning experience.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const payload = {
      teacherId: teacher.id,
      teacherName: teacher.name,
      studentId: auth.currentUser.uid,
      studentName: studentName.trim() || 'Verified Student',
      studentAvatar: auth.currentUser.photoURL || user?.photoURL || null,
      rating: Number(rating),
      comment: comment.trim(),
      language: languageStudied || 'Language Student',
      compliments: selectedCompliments,
      createdAt: serverTimestamp()
    };

    try {
      await addDoc(collection(db, 'teacher_reviews'), payload);
      setSuccessMsg('Thank you! Your review and rating have been posted to the teacher profile.');
      setComment('');
      setSelectedCompliments([]);
      setShowReviewForm(false);
      if (onReviewSubmitted) {
        onReviewSubmitted(Number(rating));
      }
    } catch (err) {
      console.error('Error adding teacher review:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'teacher_reviews');
      } catch (fErr: any) {
        setErrorMsg('Failed to post review. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white flex items-start justify-between gap-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <img 
              src={teacher.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(teacher.name)}`}
              alt={teacher.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-400/40 bg-emerald-900/50 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-black text-white truncate">{teacher.name}</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                  Certified Instructor
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate">{teacher.title || 'Language Instructor'}</p>
              
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star 
                      key={s} 
                      className={`w-3.5 h-3.5 ${Number(averageRating) >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} 
                    />
                  ))}
                </div>
                <span className="text-xs font-black text-amber-300 font-mono">{averageRating}</span>
                <span className="text-xs text-slate-400">
                  ({totalReviewsCount} {totalReviewsCount === 1 ? 'student review' : 'student reviews'})
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* FEEDBACK BANNERS */}
        {successMsg && (
          <div className="mx-5 mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between gap-2 shrink-0 animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
            <button onClick={() => setSuccessMsg(null)} className="text-emerald-700 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mx-5 mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* MODAL BODY (SCROLLABLE) */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* ACTION BAR: Write a Review Toggle */}
          <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div>
              <h4 className="text-xs sm:text-sm font-black text-slate-900">Studied with {teacher.name.split(' ')[0]}?</h4>
              <p className="text-[11px] text-slate-500">Share your rating and short feedback to guide fellow language students.</p>
            </div>
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className={`px-4 py-2 rounded-xl font-black text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0 ${
                showReviewForm 
                  ? 'bg-slate-200 text-slate-800 hover:bg-slate-300' 
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{showReviewForm ? 'Hide Form' : 'Write a Review'}</span>
            </button>
          </div>

          {/* WRITE A REVIEW FORM */}
          {showReviewForm && (
            <form onSubmit={handleSubmitReview} className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-4 animate-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between border-b border-emerald-200/60 pb-3">
                <span className="text-xs font-black uppercase text-emerald-800 tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Post Student Review & Rating
                </span>
                <span className="text-[11px] text-emerald-700 font-bold">Writes to Firestore</span>
              </div>

              {/* 1-5 Star Picker */}
              <div>
                <label className="text-xs font-black text-slate-700 block mb-1.5">
                  Your Overall Rating: <span className="text-emerald-700 font-bold font-mono">({rating} Stars)</span>
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 rounded-lg hover:bg-white transition-all cursor-pointer focus:outline-none"
                    >
                      <Star 
                        className={`w-7 h-7 transition-colors ${
                          (hoverRating || rating) >= star 
                            ? 'fill-amber-400 text-amber-400 scale-110' 
                            : 'text-slate-300 hover:text-slate-400'
                        }`} 
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-500 ml-2">
                    {rating === 5 ? '🌟 Outstanding' : rating === 4 ? '👍 Very Good' : rating === 3 ? '👌 Good' : rating === 2 ? 'Fair' : 'Needs Improvement'}
                  </span>
                </div>
              </div>

              {/* Name & Language Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Your Name:
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Dawit M. or Sarah K."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Language Studied:
                  </label>
                  <select
                    value={languageStudied}
                    onChange={(e) => setLanguageStudied(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer"
                  >
                    {teacher.languagesTaught && teacher.languagesTaught.length > 0 ? (
                      teacher.languagesTaught.map((lang, idx) => (
                        <option key={idx} value={lang}>{lang}</option>
                      ))
                    ) : (
                      <>
                        <option value="Amharic">Amharic (አማርኛ)</option>
                        <option value="isiZulu">isiZulu</option>
                        <option value="Afaan Oromoo">Afaan Oromoo</option>
                        <option value="Tigrinya">Tigrinya (ትግርኛ)</option>
                        <option value="Kiswahili">Kiswahili</option>
                        <option value="isiXhosa">isiXhosa</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Quick Compliment Badges */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1.5">
                  Highlight Instructor Strengths (Optional):
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_COMPLIMENTS.map((item) => {
                    const isSelected = selectedCompliments.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleCompliment(item)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-emerald-600 text-white shadow-xs' 
                            : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}{item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Short Comment Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Short Review & Comments:
                  </label>
                  <span className={`text-[10px] font-mono ${comment.length > 280 ? 'text-rose-500 font-bold' : 'text-slate-400'}`}>
                    {comment.length}/300
                  </span>
                </div>
                <textarea
                  required
                  maxLength={300}
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe your lesson pace, clarity of explanations, conversational practice, or teaching style..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
                />
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting || !comment.trim()}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white font-black text-xs transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Posting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Post Review</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* REVIEWS LIST */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider">
                Student Feedback ({reviews.length})
              </h4>
              <span className="text-[11px] text-slate-400 font-medium">Real-time Verified Feedback</span>
            </div>

            {isLoading ? (
              <div className="py-8 text-center space-y-2">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-slate-400">Loading teacher reviews...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="py-10 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-xl font-bold">
                  🎓
                </div>
                <div>
                  <h5 className="text-sm font-bold text-slate-800">No Student Reviews Yet</h5>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                    Be the first student to learn with {teacher.name} and share your rating and experience!
                  </p>
                </div>
                <button
                  onClick={() => setShowReviewForm(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black hover:bg-emerald-500 transition-colors shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Be the First to Review</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div 
                    key={rev.id} 
                    className="p-4 rounded-2xl bg-white border border-slate-100 hover:border-slate-200 shadow-2xs space-y-2.5 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 font-black text-xs flex items-center justify-center shrink-0">
                          {rev.studentName ? rev.studentName.charAt(0).toUpperCase() : 'S'}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 text-xs">{rev.studentName}</span>
                            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100 font-semibold flex items-center gap-0.5">
                              <ShieldCheck className="w-2.5 h-2.5 text-emerald-600" />
                              Student
                            </span>
                          </div>
                          {rev.language && (
                            <span className="text-[10px] text-slate-400 block">
                              Course: {rev.language}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center text-amber-400 shrink-0">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            className={`w-3 h-3 ${rev.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed font-normal bg-slate-50/60 p-3 rounded-xl border border-slate-100">
                      "{rev.comment}"
                    </p>

                    {rev.compliments && rev.compliments.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {rev.compliments.map((comp, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[9px] font-bold border border-emerald-100 flex items-center gap-1">
                            <ThumbsUp className="w-2.5 h-2.5 text-emerald-600" />
                            {comp}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                {reviews.length >= reviewsLimit && (
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => setReviewsLimit((prev) => prev + 20)}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Load More Reviews
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

        {/* MODAL FOOTER */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span className="flex items-center gap-1 text-[11px]">
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            EABAY Language School Community
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
