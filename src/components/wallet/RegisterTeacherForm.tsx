import React, { useState, useRef } from 'react';
import { 
  GraduationCap, CheckCircle2, AlertCircle, Upload, 
  FileText, X, Phone, MessageSquare, Globe, Sparkles, 
  DollarSign, Award, BookOpen, ShieldCheck, ArrowRight,
  ExternalLink, User, Mail, MapPin, Check
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';

interface RegisterTeacherFormProps {
  onSuccess?: (teacherId: string, teacherName: string) => void;
  onCancel?: () => void;
  className?: string;
}

const COMMON_LANGUAGES = [
  'Amharic (አማርኛ)',
  'isiZulu (South Africa)',
  'Swahili (Kiswahili)',
  'Afaan Oromo',
  'Tigrinya (ትግርኛ)',
  'isiXhosa',
  'Yoruba',
  'English (Business/Academic)',
  'French (African Francophone)',
  'Arabic (North Africa / Horn)',
  'Somali (Af-Soomaali)',
  'Hausa'
];

const TEACHING_SPECIALTIES = [
  'Conversational Fluency',
  'Alphabet & Fidel Script',
  'Business & Trade Dialect',
  'Kids & Diaspora Heritage',
  'Pronunciation & Clicks',
  'Grammar & Literature',
  'Medical / Legal Interpretation'
];

export const RegisterTeacherForm: React.FC<RegisterTeacherFormProps> = ({
  onSuccess,
  onCancel,
  className = ''
}) => {
  const { user, currentLocation } = useAppStore();

  // Form inputs
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [phoneCountryCode, setPhoneCountryCode] = useState(
    currentLocation?.countryCode === 'ET' ? '+251' : '+27'
  );
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [bio, setBio] = useState('');
  const [nativeLanguage, setNativeLanguage] = useState('Amharic');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['Amharic (አማርኛ)']);
  const [customLanguage, setCustomLanguage] = useState('');
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([
    'Conversational Fluency',
    'Alphabet & Fidel Script'
  ]);
  const [rateUSD, setRateUSD] = useState('18');
  const [rateZAR, setRateZAR] = useState('320');
  const [lessonFormat, setLessonFormat] = useState('WhatsApp Audio/Video & Google Meet');
  const [city, setCity] = useState(currentLocation?.city || 'Johannesburg');
  const [country, setCountry] = useState(currentLocation?.country || 'South Africa');

  // File Upload State for Credentials
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Submission & Feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTeacher, setSubmittedTeacher] = useState<{
    id: string;
    name: string;
    languages: string[];
    whatsapp: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev => 
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  const handleAddCustomLanguage = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    e.preventDefault();
    const trimmed = customLanguage.trim();
    if (trimmed && !selectedLanguages.includes(trimmed)) {
      setSelectedLanguages(prev => [...prev, trimmed]);
      setCustomLanguage('');
    }
  };

  const toggleSpecialty = (item: string) => {
    setSelectedSpecialties(prev => 
      prev.includes(item) ? prev.filter(s => s !== item) : [...prev, item]
    );
  };

  // Handle local credential file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMessage('Credential document size must be under 15MB.');
        return;
      }
      setSelectedFile(file);
      setErrorMessage(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setErrorMessage('Credential document size must be under 15MB.');
        return;
      }
      setSelectedFile(file);
      setErrorMessage(null);
    }
  };

  // Format full international WhatsApp number
  const fullWhatsApp = whatsappNumber.startsWith('+') 
    ? whatsappNumber.replace(/\s+/g, '') 
    : `${phoneCountryCode}${whatsappNumber.replace(/^0+/, '').replace(/\s+/g, '')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!fullName.trim()) {
      setErrorMessage('Please provide your full legal or professional name.');
      return;
    }
    if (!whatsappNumber.trim()) {
      setErrorMessage('Please provide your active WhatsApp number for student direct lessons.');
      return;
    }
    if (selectedLanguages.length === 0) {
      setErrorMessage('Please select at least one language you are qualified to teach.');
      return;
    }
    if (!bio.trim() || bio.trim().length < 20) {
      setErrorMessage('Please write a biography describing your background and teaching approach (min 20 characters).');
      return;
    }

    if (!auth.currentUser) {
      setErrorMessage('Please sign in with your EABAY account before registering as a teacher.');
      return;
    }

    setIsSubmitting(true);

    try {
      let credentialFileUrl: string | null = null;
      let credentialFileId: string | null = null;
      let credentialStorageMode: string | null = null;
      let uploadedFileSize: number | null = null;
      let uploadedMimeType: string | null = null;

      if (selectedFile) {
        const uploadRes = await cloudStorageService.uploadFile(
          selectedFile,
          selectedFile.name,
          'private-documents',
          auth.currentUser.uid
        );
        if (!uploadRes.success || !uploadRes.url) {
          setErrorMessage(uploadRes.error || 'Failed to upload credential document. Use PDF, PNG, JPG, or WEBP.');
          setIsSubmitting(false);
          return;
        }
        credentialFileUrl = uploadRes.url;
        credentialFileId = uploadRes.fileId || null;
        credentialStorageMode = 'supabase';
        uploadedFileSize = uploadRes.sizeBytes;
        uploadedMimeType = uploadRes.mimeType || selectedFile.type || 'application/pdf';
      }

      const teacherPayload = {
        fullName: fullName.trim(),
        title: title.trim() || `Language Instructor (${selectedLanguages[0] || 'African Languages'})`,
        email: email.trim() || null,
        whatsapp: fullWhatsApp,
        phone: fullWhatsApp,
        bio: bio.trim(),
        expertise: selectedSpecialties,
        languagesTaught: selectedLanguages,
        nativeLanguage: nativeLanguage.trim() || selectedLanguages[0],
        rateUSD: parseFloat(rateUSD) || 18,
        rateZAR: parseFloat(rateZAR) || 320,
        lessonFormat,
        location: `${city.trim()}, ${country.trim()}`,
        credentialFileName: selectedFile?.name || null,
        credentialFileUrl,
        credentialFileId,
        credentialStorageMode,
        credentialFileSize: uploadedFileSize || selectedFile?.size || null,
        credentialFileType: uploadedMimeType || selectedFile?.type || null,
        credentialFileUploaded: Boolean(credentialFileUrl),
        verified: false,
        status: 'PENDING_VERIFICATION',
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'teachers'), teacherPayload);

      setSubmittedTeacher({
        id: docRef.id,
        name: fullName,
        languages: selectedLanguages,
        whatsapp: fullWhatsApp
      });

      if (onSuccess) {
        onSuccess(docRef.id, fullName);
      }
    } catch (err: unknown) {
      console.error('Failed to write to Firestore teachers collection:', err);
      try {
        handleFirestoreError(err, OperationType.CREATE, 'teachers');
      } catch (formattedErr: any) {
        setErrorMessage('Failed to save teacher registration. Please check your connection and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp verification dispatch
  const handleOpenWhatsAppAdmin = () => {
    if (!submittedTeacher) return;
    const msg = encodeURIComponent(
      `Hello EABAY School Administration! 🎓\n\nI have registered as a Language Teacher on the EABAY Digital Wallet School Platform:\n• Name: ${submittedTeacher.name}\n• Languages: ${submittedTeacher.languages.join(', ')}\n• WhatsApp: ${submittedTeacher.whatsapp}\n• Teacher Registration ID: ${submittedTeacher.id}\n\nPlease review my credentials for official badge verification!`
    );
    window.open(`https://wa.me/27710000000?text=${msg}`, '_blank');
  };

  // SUCCESS VIEW
  if (submittedTeacher) {
    return (
      <div className={`p-6 sm:p-8 rounded-3xl bg-slate-900 border border-emerald-500/40 text-white shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-300 ${className}`}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
              Profile Persisted to Firestore
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-display text-white mt-1">
              Teacher Registration Submitted!
            </h2>
            <p className="text-xs text-slate-400">
              Welcome to the EABAY Language School & Tutors Network.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Teacher ID:</span>
            <span className="font-mono text-emerald-400 font-bold">{submittedTeacher.id}</span>
          </div>
          <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Full Name:</span>
            <span className="text-white font-bold">{submittedTeacher.name}</span>
          </div>
          <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">WhatsApp:</span>
            <span className="text-emerald-300 font-bold">{submittedTeacher.whatsapp}</span>
          </div>
          <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2">
            <span className="text-slate-400">Languages Taught:</span>
            <span className="text-amber-300 font-bold">{submittedTeacher.languages.join(', ')}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Credentials:</span>
            <span className="text-cyan-400 font-bold flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              {selectedFile ? selectedFile.name : 'Teaching Qualification Registered'}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-200/90 leading-relaxed flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-white mb-0.5">Direct Student Connect via WhatsApp</p>
            Your profile has been saved to the Firestore <code className="bg-emerald-900/60 px-1 py-0.5 rounded text-emerald-300">teachers</code> collection. Students browsing the Language School in the Digital Wallet can discover your rates and connect with you directly.
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            onClick={handleOpenWhatsAppAdmin}
            className="w-full sm:flex-1 py-3 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Confirm with School Registrar on WhatsApp</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </button>
          
          <button
            onClick={() => {
              setSubmittedTeacher(null);
              setSelectedFile(null);
              setBio('');
              setWhatsappNumber('');
            }}
            className="w-full sm:w-auto py-3 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition-colors"
          >
            Register Another Profile
          </button>
        </div>
      </div>
    );
  }

  // ACTIVE REGISTRATION FORM
  return (
    <form 
      onSubmit={handleSubmit}
      className={`p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-6 ${className}`}
    >
      {/* Header Banner */}
      <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
                School Section
              </span>
              <span className="text-slate-500 text-xs">•</span>
              <span className="text-xs text-slate-400 font-bold">Firestore Persisted</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-display text-white mt-1">
              Register as Language Teacher
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Empower pan-African language learning, set your own rates, and connect directly with students.
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Basic Personal Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-black uppercase text-slate-400 mb-1.5 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-emerald-400" />
            Full Legal / Professional Name <span className="text-emerald-400">*</span>
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Almaz Tesfaye or Sipho Dlamini"
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs outline-none transition-all placeholder:text-slate-600 font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-black uppercase text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            Professional Title / Headline
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Native Amharic Scholar & Fidel Calligrapher"
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs outline-none transition-all placeholder:text-slate-600 font-medium"
          />
        </div>
      </div>

      {/* WhatsApp Number (Required) & Contact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-black uppercase text-slate-400 mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Phone className="w-3.5 h-3.5" />
              WhatsApp Number <span className="text-emerald-400">*</span>
            </span>
            <span className="text-[10px] text-slate-500 font-semibold">For direct lesson bookings</span>
          </label>
          <div className="flex gap-2">
            <select
              value={phoneCountryCode}
              onChange={(e) => setPhoneCountryCode(e.target.value)}
              className="px-3 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 text-white text-xs outline-none font-bold shrink-0"
            >
              <option value="+27">🇿🇦 +27 (South Africa)</option>
              <option value="+251">🇪🇹 +251 (Ethiopia)</option>
              <option value="+254">🇰🇪 +254 (Kenya)</option>
              <option value="+234">🇳🇬 +234 (Nigeria)</option>
              <option value="+255">🇹🇿 +255 (Tanzania)</option>
              <option value="+256">🇺🇬 +256 (Regional)</option>
              <option value="+1">🇺🇸 +1 (USA / Global)</option>
              <option value="+44">🇬🇧 +44 (UK / Europe)</option>
            </select>
            <input
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="e.g., 71 234 5678"
              className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs outline-none transition-all placeholder:text-slate-600 font-mono"
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            Preview WhatsApp link: <span className="text-emerald-400 font-mono">wa.me/{fullWhatsApp || 'your-number'}</span>
          </p>
        </div>

        <div>
          <label className="block text-xs font-black uppercase text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-cyan-400" />
            Email Address (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teacher@school.com"
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs outline-none transition-all placeholder:text-slate-600 font-medium"
          />
        </div>
      </div>

      {/* TEACHER EXPERTISE (LANGUAGES TAUGHT) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-black uppercase text-slate-300 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            Teacher Expertise (Languages Taught) <span className="text-emerald-400">*</span>
          </label>
          <span className="text-[10px] text-slate-400">
            Selected: <strong className="text-emerald-400">{selectedLanguages.length}</strong>
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Tap all the African and international languages you can fluently teach:
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {COMMON_LANGUAGES.map((lang) => {
            const isSelected = selectedLanguages.includes(lang);
            return (
              <button
                type="button"
                key={lang}
                onClick={() => toggleLanguage(lang)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-sm'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {isSelected ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <BookOpen className="w-3 h-3 text-slate-500" />}
                <span>{lang}</span>
              </button>
            );
          })}
        </div>

        {/* Custom Language input */}
        <div className="flex gap-2 pt-2">
          <input
            type="text"
            value={customLanguage}
            onChange={(e) => setCustomLanguage(e.target.value)}
            onKeyDown={handleAddCustomLanguage}
            placeholder="Add another language or regional dialect (e.g., Harari, Wolaytta, Venda)..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 text-white text-xs outline-none placeholder:text-slate-600"
          />
          <button
            type="button"
            onClick={handleAddCustomLanguage}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-black text-slate-200 hover:text-white transition-colors"
          >
            + Add Language
          </button>
        </div>
      </div>

      {/* Teaching Specialties / Focus Areas */}
      <div className="space-y-2">
        <label className="block text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Pedagogical Specialties
        </label>
        <div className="flex flex-wrap gap-2">
          {TEACHING_SPECIALTIES.map((spec) => {
            const isSelected = selectedSpecialties.includes(spec);
            return (
              <button
                type="button"
                key={spec}
                onClick={() => toggleSpecialty(spec)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
              >
                {isSelected && '✓ '}
                {spec}
              </button>
            );
          })}
        </div>
      </div>

      {/* BIOGRAPHY (REQUIRED) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-black uppercase text-slate-300 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
            Teacher Biography & Approach <span className="text-emerald-400">*</span>
          </label>
          <span className="text-[10px] text-slate-500">
            {bio.length} characters (min 20)
          </span>
        </div>
        <textarea
          required
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Share your teaching philosophy, years of experience, heritage background, and how you structure lessons on WhatsApp or Google Meet. (e.g., 'Born in Addis Ababa, I have 6 years of experience teaching Amharic to diaspora youth using audio voice notes, songs, and conversational drills...')"
          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs outline-none transition-all placeholder:text-slate-600 leading-relaxed"
        />
      </div>

      {/* Rates & Format */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
            Hourly Rate (USD $)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-3 text-slate-500 text-xs font-bold">$</span>
            <input
              type="number"
              min="5"
              max="200"
              value={rateUSD}
              onChange={(e) => setRateUSD(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 text-white text-xs font-bold outline-none font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
            Hourly Rate (ZAR R)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-3 text-slate-500 text-xs font-bold">R</span>
            <input
              type="number"
              min="50"
              max="3500"
              value={rateZAR}
              onChange={(e) => setRateZAR(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 text-white text-xs font-bold outline-none font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-black uppercase text-slate-400 mb-1.5">
            Lesson Delivery Format
          </label>
          <select
            value={lessonFormat}
            onChange={(e) => setLessonFormat(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-500 text-white text-xs font-bold outline-none"
          >
            <option value="WhatsApp Audio/Video & Google Meet">WhatsApp Voice Notes & Meet</option>
            <option value="WhatsApp Voice Coaching Only">WhatsApp 1-on-1 Voice Coaching</option>
            <option value="Google Meet / Zoom Virtual Class">Google Meet / Zoom Virtual Class</option>
            <option value="In-Person & Hybrid">In-Person & Hybrid Sessions</option>
          </select>
        </div>
      </div>

      {/* FILE UPLOAD FOR CREDENTIALS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-black uppercase text-slate-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            Credentials & Certifications Upload
          </label>
          <span className="text-[10px] text-slate-500">PDF, PNG, JPG or WEBP (Max 15MB)</span>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".pdf,image/png,image/jpeg,image/webp"
          className="hidden"
        />

        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-6 rounded-2xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center text-center gap-2.5 ${
            selectedFile
              ? 'bg-emerald-950/20 border-emerald-500/50'
              : isDragging
              ? 'bg-slate-800/80 border-emerald-400 scale-[1.01]'
              : 'bg-slate-950/60 border-slate-700 hover:border-slate-500 hover:bg-slate-950'
          }`}
        >
          {selectedFile ? (
            <div className="flex items-center justify-between w-full max-w-md p-3 rounded-xl bg-slate-900 border border-emerald-500/40">
              <div className="flex items-center gap-3 text-left overflow-hidden">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-white truncate">{selectedFile.name}</p>
                  <p className="text-[10px] text-slate-400">
                    {(selectedFile.size / 1024).toFixed(1)} KB • Ready for Firestore credential record
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 ml-2 shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-emerald-400 transition-colors">
                <Upload className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  Click to select or drag & drop teaching credentials
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  University degrees, TEFL certificates, language diplomas, or government accreditation
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-800 text-[10px] font-bold text-slate-300 border border-slate-700">
                Browse Files
              </span>
            </>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-slate-800">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Saving Profile to Firestore...</span>
            </>
          ) : (
            <>
              <GraduationCap className="w-4 h-4" />
              <span>Complete Teacher Registration</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </>
          )}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto py-3.5 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};
