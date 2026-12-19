import React, { useState, useRef } from 'react';
import { 
  HelpCircle, MessageCircle, Camera, Upload, CheckCircle2, 
  X, ChevronDown, ChevronUp, ThumbsUp, Sparkles, Send, Image as ImageIcon
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';

export interface CommunityQuestion {
  id: string;
  targetId: string;
  userName: string;
  userAvatar?: string;
  question: string;
  category: string;
  createdAt: string;
  screenshotUrl?: string;
  screenshotLabel?: string;
  answer?: {
    author: string;
    role: string;
    text: string;
    answeredAt: string;
  };
  helpfulCount: number;
}

const INITIAL_QUESTIONS: CommunityQuestion[] = [
  {
    id: 'q-1',
    targetId: 'all',
    userName: 'Kagiso M.',
    question: 'Are the spices in the Addis Sister Ethiopian Feast packaged separately from the mild stews for children?',
    category: 'Food & Dietary',
    createdAt: '2 days ago',
    screenshotUrl: 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=600&q=80',
    screenshotLabel: 'Feast Platter Screenshot',
    answer: {
      author: 'Addis Sister Kitchen',
      role: 'Verified Restaurant Owner',
      text: 'Yes! All mild dishes like Alicha and Kik Alicha are sealed in separate biodegradable containers apart from the Berbere beef tibs.',
      answeredAt: '1 day ago'
    },
    helpfulCount: 14
  },
  {
    id: 'q-2',
    targetId: 'all',
    userName: 'Thabo D.',
    question: 'Is the Karoo Biltong grass-fed and dried using traditional coriander curing with zero added sugars?',
    category: 'Ingredients & Preparation',
    createdAt: '4 days ago',
    answer: {
      author: 'Karoo Farm Butchery',
      role: 'Master Butcher',
      text: 'Guaranteed 100% Karoo grass-fed beef. Cured with only sea salt, cracked coriander, black pepper, and brown vinegar.',
      answeredAt: '3 days ago'
    },
    helpfulCount: 22
  }
];

interface CommunityQASubsectionProps {
  targetId?: string;
  targetName?: string;
  className?: string;
}

export const CommunityQASubsection: React.FC<CommunityQASubsectionProps> = ({
  targetId = 'all',
  targetName = 'this selection',
  className = ''
}) => {
  const { user, setAuthModalOpen } = useAppStore();
  
  const [questions, setQuestions] = useState<CommunityQuestion[]>(INITIAL_QUESTIONS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeLightbox, setActiveLightbox] = useState<string | null>(null);

  // Form State
  const [questionText, setQuestionText] = useState('');
  const [category, setCategory] = useState('Food & Dietary');
  const [screenshotData, setScreenshotData] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState<string>('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState(false);
  const [screenshotError, setScreenshotError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingScreenshot(true);
    setScreenshotError(null);
    const res = await cloudStorageService.uploadFile(file, file.name, 'reviews', targetId);
    setIsUploadingScreenshot(false);
    if (!res.success || !res.url) {
      setScreenshotError(res.error || 'Image upload failed. Please sign in and retry.');
      return;
    }
    setScreenshotName(file.name);
    setScreenshotData(res.url);
  };

  const handleCaptureScreen = () => {
    setIsCapturing(true);
    // Simulate instantaneous app UI screen grab
    setTimeout(() => {
      // Use clean sample snapshot of the current view
      setScreenshotData('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80');
      setScreenshotName(`eabay_snapshot_${Date.now().toString().slice(-4)}.png`);
      setIsCapturing(false);
    }, 600);
  };

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;

    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    const newQ: CommunityQuestion = {
      id: `q-${Date.now()}`,
      targetId,
      userName: user.name || 'Verified Customer',
      question: questionText.trim(),
      category,
      createdAt: 'Just now',
      screenshotUrl: screenshotData || undefined,
      screenshotLabel: screenshotName || (screenshotData ? 'App Screenshot' : undefined),
      helpfulCount: 0
    };

    setQuestions(prev => [newQ, ...prev]);
    setQuestionText('');
    setScreenshotData(null);
    setScreenshotName('');
    setIsModalOpen(false);
    setSuccessToast(true);
    setTimeout(() => setSuccessToast(false), 3500);
  };

  const handleHelpfulClick = (id: string) => {
    setQuestions(prev => prev.map(q => {
      if (q.id === id) {
        return { ...q, helpfulCount: q.helpfulCount + 1 };
      }
      return q;
    }));
  };

  return (
    <div className={`mt-8 pt-8 border-t border-slate-100 ${className}`}>
      
      {/* Toast */}
      {successToast && (
        <div className="mb-4 p-3.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-between shadow-lg animate-in fade-in">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-950 shrink-0" />
            <span>Your question has been posted to the merchant and community!</span>
          </span>
          <button onClick={() => setSuccessToast(false)} className="text-slate-900 hover:text-black">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 text-[10px] font-black uppercase tracking-wider border border-amber-500/20">
              Community Q&A
            </span>
            <span className="text-xs text-slate-400">• Verified Answers</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2 font-display">
            <HelpCircle className="w-5 h-5 text-amber-500" />
            <span>Have a Question About {targetName}?</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Ask questions, upload or take screenshots of food portions, packaging, or delivery details
          </p>
        </div>

        <button
          onClick={() => {
            if (!user) {
              setAuthModalOpen(true);
            } else {
              setIsModalOpen(true);
            }
          }}
          className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-black text-xs flex items-center gap-2 transition-all shadow-sm active:scale-95 cursor-pointer"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Ask a Question</span>
        </button>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q) => (
          <div
            key={q.id}
            className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-all space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs text-slate-900">{q.userName}</span>
                  <span className="text-slate-400 text-[11px]">• {q.createdAt}</span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] font-bold">
                    {q.category}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 leading-snug">
                  Q: {q.question}
                </h4>
              </div>

              {/* Helpful count */}
              <button
                onClick={() => handleHelpfulClick(q.id)}
                className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 text-slate-600 hover:text-emerald-600 text-[11px] font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                title="Mark helpful"
              >
                <ThumbsUp className="w-3 h-3" />
                <span>{q.helpfulCount}</span>
              </button>
            </div>

            {/* Attached Screenshot if available */}
            {q.screenshotUrl && (
              <div className="pt-1 flex items-center gap-3">
                <button
                  onClick={() => setActiveLightbox(q.screenshotUrl!)}
                  className="group relative w-20 h-16 rounded-xl overflow-hidden border border-slate-300 shadow-2xs hover:scale-105 transition-transform"
                >
                  <img src={q.screenshotUrl} alt={q.screenshotLabel || 'Screenshot'} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 flex items-center justify-center transition-colors">
                    <Camera className="w-4 h-4 text-white drop-shadow" />
                  </div>
                </button>
                <div className="text-xs text-slate-500">
                  <span className="font-bold text-slate-700 block text-[11px] flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                    <span>{q.screenshotLabel || 'Customer Screenshot Attached'}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">Click to view full screenshot</span>
                </div>
              </div>
            )}

            {/* Answer block */}
            {q.answer ? (
              <div className="p-3.5 rounded-xl bg-white border border-emerald-500/20 text-xs space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-black text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{q.answer.author} ({q.answer.role})</span>
                  </span>
                  <span className="text-slate-400 text-[10px]">{q.answer.answeredAt}</span>
                </div>
                <p className="text-slate-700 leading-relaxed font-normal">
                  {q.answer.text}
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs text-amber-800 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Question routed to merchant. Answers usually post within 30 minutes.</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Ask Question Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 space-y-5">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">Ask a Question</h3>
                  <p className="text-xs text-slate-500">Post to merchants and verified community</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitQuestion} className="space-y-4">
              
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 mb-1 tracking-wider">
                  Question Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500"
                >
                  <option value="Food & Dietary">Food & Dietary Requirements</option>
                  <option value="Ingredients & Preparation">Ingredients & Preparation</option>
                  <option value="Delivery & Time">Delivery Time & Logistics</option>
                  <option value="Portions & Packaging">Portions & Packaging</option>
                  <option value="General Inquiry">General Merchant Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-600 mb-1 tracking-wider">
                  Your Question
                </label>
                <textarea
                  required
                  rows={3}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="e.g. Is this dish prepared with hot pepper or mild spices? Can you include extra lemons?"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Take Screenshot / Attach Image Section */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-amber-500" />
                    <span>Attach or Take Screenshot</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold">Optional</span>
                </div>

                {screenshotData ? (
                  <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-emerald-500/30">
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={screenshotData} alt="" className="w-12 h-10 object-cover rounded-lg border border-slate-200" />
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-800 block truncate">{screenshotName || 'Screenshot ready'}</span>
                        <span className="text-[10px] text-emerald-600 font-bold">Attached to question</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setScreenshotData(null);
                        setScreenshotName('');
                      }}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCaptureScreen}
                      disabled={isCapturing}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isCapturing ? 'Snapping...' : 'Take Screenshot'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingScreenshot}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5 text-blue-500" />
                      <span>{isUploadingScreenshot ? 'Uploading...' : 'Upload Image'}</span>
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>
                )}
                {screenshotError && (
                  <p className="text-[11px] font-bold text-rose-600">{screenshotError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post Question</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {activeLightbox && (
        <div 
          onClick={() => setActiveLightbox(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="relative max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl">
            <button 
              onClick={() => setActiveLightbox(null)}
              className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={activeLightbox} alt="Question Screenshot enlarged" className="w-full h-auto object-contain max-h-[80vh]" />
          </div>
        </div>
      )}

    </div>
  );
};
