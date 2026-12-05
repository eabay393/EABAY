import React, { useState } from 'react';
import { 
  X, GraduationCap, BookOpen, CheckCircle2, User, Phone, 
  Mail, MapPin, Sparkles, MessageSquare, ShieldCheck, 
  DollarSign, ArrowRight, Languages, Clock, Video, Globe
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth, db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface SchoolRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'TEACHER' | 'STUDENT';
  preSelectedLanguage?: string;
  onSuccess?: (mode: 'TEACHER' | 'STUDENT', name: string) => void;
}

export const SchoolRegistrationModal: React.FC<SchoolRegistrationModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'TEACHER',
  preSelectedLanguage = 'Amharic',
  onSuccess
}) => {
  const { user } = useAppStore();
  const [mode, setMode] = useState<'TEACHER' | 'STUDENT'>(initialMode);

  // Common Fields
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [whatsapp, setWhatsapp] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [city, setCity] = useState('Johannesburg, South Africa');

  // Teacher Specific Fields
  const [nativeLanguage, setNativeLanguage] = useState(preSelectedLanguage || 'Amharic');
  const [languagesTaught, setLanguagesTaught] = useState(preSelectedLanguage || 'Amharic');
  const [rateUSD, setRateUSD] = useState(12);
  const [rateZAR, setRateZAR] = useState(220);
  const [lessonFormat, setLessonFormat] = useState('WhatsApp 1-on-1 Audio/Video Calls & Voice Notes');
  const [teachingExperience, setTeachingExperience] = useState('3+ years teaching native language to diaspora students and professionals.');

  // Student Specific Fields
  const [targetLanguage, setTargetLanguage] = useState(preSelectedLanguage || 'Amharic');
  const [currentLevel, setCurrentLevel] = useState('Complete Beginner');
  const [learningGoal, setLearningGoal] = useState('Family Heritage & Conversational Fluency');
  const [preferredSchedule, setPreferredSchedule] = useState('Weekdays (Evenings)');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!fullName.trim() || !whatsapp.trim()) {
      setFormError('Please fill in your name and WhatsApp number.');
      return;
    }
    if (!auth.currentUser) {
      setFormError('Please sign in with your EABAY account before completing registration.');
      return;
    }

    setIsSubmitting(true);

    try {
      const collectionName = mode === 'TEACHER' ? 'teachers' : 'edigital_school_students';
      await addDoc(collection(db, collectionName), {
        userId: auth.currentUser.uid,
        mode,
        fullName,
        phone,
        whatsapp,
        email,
        city,
        ...(mode === 'TEACHER' ? {
          nativeLanguage,
          languagesTaught: languagesTaught.split(',').map(s => s.trim()),
          rateUSD,
          rateZAR,
          lessonFormat,
          teachingExperience,
          status: 'ACTIVE_TEACHER'
        } : {
          targetLanguage,
          currentLevel,
          learningGoal,
          preferredSchedule,
          status: 'ENROLLED_STUDENT'
        }),
        createdAt: serverTimestamp()
      });
      setIsSuccess(true);
      if (onSuccess) {
        onSuccess(mode, fullName);
      }
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save registration. Please ensure you are signed in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenWhatsAppConfirmation = () => {
    const text = mode === 'TEACHER'
      ? `Hello EABAY E-Digital Language School! 🎓
I have registered as a Language Teacher:
• Name: ${fullName}
• Language Taught: ${languagesTaught} (Native: ${nativeLanguage})
• Rate: R ${rateZAR} / $ ${rateUSD} per hr
• WhatsApp: ${whatsapp}
• Format: ${lessonFormat}
Please verify my tutor profile on E-Digital!`
      : `Hello EABAY E-Digital Language School! 📚
I have registered as a Language Student:
• Name: ${fullName}
• Target Language: ${targetLanguage}
• Current Level: ${currentLevel}
• Goal: ${learningGoal}
• Preferred Schedule: ${preferredSchedule}
• WhatsApp: ${whatsapp}
Please connect me with a verified teacher!`;

    const target = whatsapp.replace(/[^0-9]/g, '') || '27732154120';
    window.open(`https://wa.me/27732154120?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      
      <div className="bg-white rounded-[28px] max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900">
        
        {/* Header */}
        <div className="bg-[#0B0F19] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black font-display tracking-tight text-white flex items-center gap-2">
                Language School Registration
              </h3>
              <p className="text-[11px] text-slate-400">
                Self-Registration for Language Teachers & Students
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
                  {formError}
                </div>
              )}
              
              {/* Role Toggle: Teacher vs Student */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Are you registering as a Teacher or Student?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setMode('TEACHER')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-1.5 ${
                      mode === 'TEACHER'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <GraduationCap className="w-6 h-6 text-emerald-600" />
                    <span className="font-black text-sm">Language Teacher</span>
                    <span className="text-[11px] text-slate-500 leading-tight">
                      Teach your native language, set rates & connect with students on WhatsApp
                    </span>
                  </div>

                  <div
                    onClick={() => setMode('STUDENT')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-1.5 ${
                      mode === 'STUDENT'
                        ? 'border-purple-600 bg-purple-50 text-purple-950 shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <BookOpen className="w-6 h-6 text-purple-600" />
                    <span className="font-black text-sm">Language Student</span>
                    <span className="text-[11px] text-slate-500 leading-tight">
                      Learn Amharic, Zulu, Swahili, French, Oromo or Arabic with 1-on-1 tutors
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-slate-600" />
                  <span>Contact & WhatsApp Details</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Marta Haile"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+27 82 555 0192 or +251 91 123 4567"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="teacher@school.com"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Location / City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Johannesburg, Addis Ababa, Nairobi"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* TEACHER SPECIFIC FIELDS */}
              {mode === 'TEACHER' && (
                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 space-y-3 text-xs animate-in fade-in">
                  <h4 className="font-black text-emerald-950 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                    <span>Teacher Curriculum & Lesson Settings</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-emerald-900 mb-1">Languages Taught</label>
                      <input
                        type="text"
                        value={languagesTaught}
                        onChange={(e) => setLanguagesTaught(e.target.value)}
                        placeholder="e.g. Amharic, Tigrinya, English"
                        className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-emerald-900 mb-1">Native Mother Tongue</label>
                      <input
                        type="text"
                        value={nativeLanguage}
                        onChange={(e) => setNativeLanguage(e.target.value)}
                        placeholder="e.g. Amharic or isiZulu"
                        className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-emerald-900 mb-1">Hourly Rate (ZAR / USD)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={rateZAR}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setRateZAR(val);
                            setRateUSD(Math.round(val / 18.2));
                          }}
                          className="w-1/2 bg-white border border-emerald-200 rounded-xl px-3 py-2 font-bold"
                          placeholder="ZAR (R)"
                        />
                        <span className="text-[11px] font-black text-emerald-800">
                          R {rateZAR} / ${rateUSD} per hr
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-emerald-900 mb-1">Lesson Delivery Channel</label>
                      <select
                        value={lessonFormat}
                        onChange={(e) => setLessonFormat(e.target.value)}
                        className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      >
                        <option value="WhatsApp 1-on-1 Audio/Video Calls & Voice Notes">WhatsApp Audio/Video & Voice Notes</option>
                        <option value="Google Meet / Zoom Virtual Classroom">Google Meet / Zoom Virtual Classroom</option>
                        <option value="Flexible WhatsApp Chat & Audio Drills">Flexible WhatsApp Chat & Audio Drills</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-emerald-900 mb-1">Teacher Bio & Experience</label>
                      <textarea
                        rows={2}
                        value={teachingExperience}
                        onChange={(e) => setTeachingExperience(e.target.value)}
                        placeholder="Tell students about your teaching method, background, and cultural focus..."
                        className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 font-medium resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STUDENT SPECIFIC FIELDS */}
              {mode === 'STUDENT' && (
                <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-200 space-y-3 text-xs animate-in fade-in">
                  <h4 className="font-black text-purple-950 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-purple-600" />
                    <span>Learning Goals & Language Preference</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-purple-900 mb-1">Language to Learn</label>
                      <select
                        value={targetLanguage}
                        onChange={(e) => setTargetLanguage(e.target.value)}
                        className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      >
                        <option value="Amharic">Amharic (አማርኛ)</option>
                        <option value="isiZulu">isiZulu (Zulu)</option>
                        <option value="Kiswahili">Kiswahili (Swahili)</option>
                        <option value="Afaan Oromoo">Afaan Oromoo</option>
                        <option value="isiXhosa">isiXhosa (Xhosa)</option>
                        <option value="Tigrinya">Tigrinya (ትግርኛ)</option>
                        <option value="French">French (Africain)</option>
                        <option value="Arabic">Arabic (العربية)</option>
                        <option value="English">English (Conversational / Business)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-purple-900 mb-1">Current Skill Level</label>
                      <select
                        value={currentLevel}
                        onChange={(e) => setCurrentLevel(e.target.value)}
                        className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      >
                        <option value="Complete Beginner (Zero Knowledge)">Complete Beginner (Zero Knowledge)</option>
                        <option value="Elementary (Know a few words)">Elementary (Know a few words)</option>
                        <option value="Intermediate (Understand some phrases)">Intermediate (Understand some phrases)</option>
                        <option value="Conversational Practice">Conversational Practice</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-purple-900 mb-1">Main Learning Goal</label>
                      <select
                        value={learningGoal}
                        onChange={(e) => setLearningGoal(e.target.value)}
                        className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      >
                        <option value="Family Heritage & Connecting with Relatives">Family Heritage & Relatives</option>
                        <option value="Travel, Tourism & Everyday Life">Travel & Tourism</option>
                        <option value="Work, Trade & Business Negotiations">Work & Business Negotiations</option>
                        <option value="Script Reading (Ge'ez Fidel / Arabic / Qubee)">Script & Reading</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-purple-900 mb-1">Preferred Lesson Schedule</label>
                      <select
                        value={preferredSchedule}
                        onChange={(e) => setPreferredSchedule(e.target.value)}
                        className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      >
                        <option value="Weekdays (Evenings)">Weekdays (Evenings)</option>
                        <option value="Weekends (Flexible)">Weekends (Flexible)</option>
                        <option value="Mornings (Before Work)">Mornings (Before Work)</option>
                        <option value="Self-Paced Voice Notes on WhatsApp">Self-Paced Voice Notes on WhatsApp</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isSubmitting 
                      ? 'Registering...' 
                      : mode === 'TEACHER' 
                      ? 'Register as Verified Language Teacher' 
                      : 'Enroll as Language Student & Connect'}
                  </span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>

            </form>
          ) : (
            <div className="py-8 text-center space-y-5 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 border border-emerald-300 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
                  {mode === 'TEACHER' ? 'Teacher Registered' : 'Student Enrolled'}
                </span>
                <h3 className="text-2xl font-black text-slate-900 font-display mt-2">
                  Welcome to the Language School!
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  {mode === 'TEACHER' 
                    ? `Your teacher profile for ${fullName} is registered. Students can discover your lessons and contact you directly on WhatsApp (${whatsapp}).` 
                    : `Congratulations ${fullName}! Your enrollment for ${targetLanguage} is registered. You can now connect directly with our certified teachers on WhatsApp.`}
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenWhatsAppConfirmation}
                  className="w-full sm:w-auto py-3.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Connect via WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Close & View School
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
