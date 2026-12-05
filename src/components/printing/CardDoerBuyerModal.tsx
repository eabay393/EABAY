import React, { useState } from 'react';
import { 
  X, Briefcase, ShoppingBag, CheckCircle2, User, Phone, 
  Mail, MapPin, Sparkles, MessageSquare, ShieldCheck, 
  DollarSign, ArrowRight, Printer, Palette, Upload
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth, db } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface CardDoerBuyerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: 'DOER' | 'BUYER';
  onSuccess?: (role: 'DOER' | 'BUYER', name: string) => void;
}

export const CardDoerBuyerModal: React.FC<CardDoerBuyerModalProps> = ({
  isOpen,
  onClose,
  initialRole = 'DOER',
  onSuccess
}) => {
  const { user } = useAppStore();
  const [role, setRole] = useState<'DOER' | 'BUYER'>(initialRole);

  // Common Fields
  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [whatsapp, setWhatsapp] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [city, setCity] = useState('Johannesburg, South Africa');

  // "Card Doer" (Creator) Specific Fields
  const [designStyle, setDesignStyle] = useState('Gold Foil & Calligraphy');
  const [ratePerCardUSD, setRatePerCardUSD] = useState(15);
  const [ratePerCardZAR, setRatePerCardZAR] = useState(275);
  const [portfolioLink, setPortfolioLink] = useState('https://instagram.com/eabay12');
  const [bioExperience, setBioExperience] = useState('Graphic designer with 4+ years specializing in university graduation laurels and church covenant certificates.');

  // "Card Buyer" Specific Fields
  const [cardProjectType, setCardProjectType] = useState('Wedding Invitation Suite');
  const [estimatedQuantity, setEstimatedQuantity] = useState('100 Cards (Printed & Enveloped)');
  const [budgetUSD, setBudgetUSD] = useState(80);
  const [budgetZAR, setBudgetZAR] = useState(1450);
  const [projectDescription, setProjectDescription] = useState('Looking for an expert designer to create traditional gold foil wedding invitations with custom family monogram.');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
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
      setFormError('Please sign in with your EABAY account before submitting registration.');
      return;
    }

    setIsSubmitting(true);

    try {
      await addDoc(collection(db, 'edigital_registrations'), {
        userId: auth.currentUser.uid,
        role,
        fullName,
        phone,
        whatsapp,
        email,
        city,
        ...(role === 'DOER' ? {
          designStyle,
          ratePerCardUSD,
          ratePerCardZAR,
          portfolioLink,
          bioExperience,
          status: 'ACTIVE_CREATOR'
        } : {
          cardProjectType,
          estimatedQuantity,
          budgetUSD,
          budgetZAR,
          projectDescription,
          status: 'OPEN_REQUEST'
        }),
        createdAt: serverTimestamp()
      });
      setRegisteredSuccess(true);
      if (onSuccess) {
        onSuccess(role, fullName);
      }
    } catch (err: any) {
      setFormError(err?.message || 'Unable to save registration. Please ensure you are signed in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      
      <div className="bg-white rounded-[28px] max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900">
        
        {/* Header */}
        <div className="bg-[#0B0F19] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black font-display tracking-tight text-white flex items-center gap-2">
                E-Digital Marketplace Registration
              </h3>
              <p className="text-[11px] text-slate-400">
                Join as a Card Doer (Creator) or Card Buyer (Client)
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
          
          {!registeredSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-bold">
                  {formError}
                </div>
              )}
              
              {/* Role Selection Toggle */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Select Your E-Digital Role:
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setRole('DOER')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-1.5 ${
                      role === 'DOER'
                        ? 'border-purple-600 bg-purple-50 text-purple-950 shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Palette className="w-6 h-6 text-purple-600" />
                    <span className="font-black text-sm">Card Doer (Creator)</span>
                    <span className="text-[11px] text-slate-500 leading-tight">
                      Design cards, fix artwork, offer templates & earn on WhatsApp
                    </span>
                  </div>

                  <div
                    onClick={() => setRole('BUYER')}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center text-center gap-1.5 ${
                      role === 'BUYER'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <ShoppingBag className="w-6 h-6 text-emerald-600" />
                    <span className="font-black text-sm">Card Buyer (Client)</span>
                    <span className="text-[11px] text-slate-500 leading-tight">
                      Post card job, order custom prints & hire verified creators
                    </span>
                  </div>
                </div>
              </div>

              {/* Common Contact Details */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <h4 className="font-black text-slate-900 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-slate-600" />
                  <span>Contact & Verification Info</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Dawiit Tadesse"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-purple-500"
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
                      placeholder="+27 82 555 0192"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="creator@eabay.com"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Location / City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Johannesburg, Cape Town, Addis Ababa"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* CARD DOER FIELDS */}
              {role === 'DOER' && (
                <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-200 space-y-3 text-xs animate-in fade-in">
                  <h4 className="font-black text-purple-950 flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-purple-600" />
                    <span>Card Doer (Creator & Designer Profile)</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-purple-900 mb-1">Primary Design Specialty</label>
                      <select
                        value={designStyle}
                        onChange={(e) => setDesignStyle(e.target.value)}
                        className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      >
                        <option value="Gold Foil & Calligraphy">Gold Foil & Calligraphy</option>
                        <option value="Wedding & Matrimony Suites">Wedding & Matrimony Suites</option>
                        <option value="University Graduation Laurels">University Graduation Laurels</option>
                        <option value="Church Blessings & Certificates">Church Blessings & Certificates</option>
                        <option value="Milestone Jubilee Birthdays">Milestone Jubilee Birthdays</option>
                        <option value="Memorial & Keepsake Tributes">Memorial & Keepsake Tributes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-purple-900 mb-1">
                        Starting Fee per Card Design:
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={ratePerCardZAR}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setRatePerCardZAR(val);
                            setRatePerCardUSD(Math.round(val / 18.2));
                          }}
                          className="w-1/2 bg-white border border-purple-200 rounded-xl px-3 py-2 font-bold"
                          placeholder="ZAR (R)"
                        />
                        <span className="text-[10px] text-purple-800 font-bold">R / ${ratePerCardUSD}</span>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-purple-900 mb-1">Portfolio or Social Link</label>
                      <input
                        type="url"
                        value={portfolioLink}
                        onChange={(e) => setPortfolioLink(e.target.value)}
                        placeholder="https://instagram.com/eabay12"
                        className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 font-medium"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-purple-900 mb-1">Creator Bio & Experience</label>
                      <textarea
                        rows={2}
                        value={bioExperience}
                        onChange={(e) => setBioExperience(e.target.value)}
                        className="w-full bg-white border border-purple-200 rounded-xl px-3 py-2 font-medium resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* CARD BUYER FIELDS */}
              {role === 'BUYER' && (
                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 space-y-3 text-xs animate-in fade-in">
                  <h4 className="font-black text-emerald-950 flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-emerald-600" />
                    <span>Card Buyer (Client Job Post)</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-emerald-900 mb-1">Card Project Type</label>
                      <select
                        value={cardProjectType}
                        onChange={(e) => setCardProjectType(e.target.value)}
                        className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 font-bold text-slate-900"
                      >
                        <option value="Wedding Invitation Suite">Wedding Invitation Suite</option>
                        <option value="University Graduation Keepsake">University Graduation Keepsake</option>
                        <option value="Church Dedication & Baptism">Church Dedication & Baptism</option>
                        <option value="Golden Jubilee 50th Birthday">Golden Jubilee 50th Birthday</option>
                        <option value="Memorial & Funeral Tribute">Memorial & Funeral Tribute</option>
                        <option value="Custom Corporate Emblem Card">Custom Corporate Emblem Card</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-emerald-900 mb-1">Quantity Needed</label>
                      <input
                        type="text"
                        value={estimatedQuantity}
                        onChange={(e) => setEstimatedQuantity(e.target.value)}
                        placeholder="e.g. 100 printed cards or Digital only"
                        className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 font-bold"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-bold text-emerald-900 mb-1">Project Details & Requirements</label>
                      <textarea
                        rows={2}
                        value={projectDescription}
                        onChange={(e) => setProjectDescription(e.target.value)}
                        className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 font-medium resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Submit CTA */}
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
                      : role === 'DOER' 
                      ? 'Register as Verified Card Doer' 
                      : 'Post Card Job & Connect on WhatsApp'}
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
                  {role === 'DOER' ? 'Creator Registered' : 'Job Posted'}
                </span>
                <h3 className="text-2xl font-black text-slate-900 font-display mt-2">
                  Welcome to the E-Digital Network!
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  {role === 'DOER' 
                    ? `Your Card Doer profile for ${fullName} is active. Customers can view your specialties and reach out directly on WhatsApp (${whatsapp}).` 
                    : `Your card project has been posted. Our verified Card Doers will review your request and connect with you on WhatsApp (${whatsapp}).`}
                </p>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-8 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Done & View Marketplace
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
