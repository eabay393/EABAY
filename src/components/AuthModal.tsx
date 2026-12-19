import React, { useState } from 'react';
import { X, Lock, User as UserIcon, AlertCircle, Store, Truck, Briefcase, Bed, Printer, Settings, ShoppingBag, ArrowLeft, MessageSquare, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { auth } from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile
} from 'firebase/auth';
import { formatFirebaseAuthError, syncSupabaseAuthClaim, upsertFirebaseUserProfile } from '../lib/authHelpers';
import { EabayLogo } from './common/EabayLogo';
import { PartnerRegistrationModal } from './auth/PartnerRegistrationModal';

type AuthMode = 'signin' | 'role_selection' | 'signup' | 'reset';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setAuthModalOpen, setUser, language, setActiveTab } = useAppStore();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);

  // Common fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');

  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [popupBlockedInIframe, setPopupBlockedInIframe] = useState(false);
  const [loading, setLoading] = useState(false);

  const isInIframe = typeof window !== 'undefined' && (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  if (!isAuthModalOpen) return null;

  const roles = [
    { id: 'customer', label: 'Customer', icon: UserIcon, desc: 'Order food, shop, book services...', color: 'text-blue-500', bg: 'bg-blue-100' },
    { id: 'restaurant', label: 'Restaurant', icon: Store, desc: 'Register your restaurant & menu...', color: 'text-red-500', bg: 'bg-red-100' },
    { id: 'seller', label: 'Seller / Shop', icon: ShoppingBag, desc: 'Sell your products in the store...', color: 'text-emerald-500', bg: 'bg-emerald-100' },
    { id: 'rider', label: 'Rider / Courier', icon: Truck, desc: 'Deliver packages and earn...', color: 'text-orange-500', bg: 'bg-orange-100' },
    { id: 'service', label: 'Service Provider', icon: Settings, desc: 'Offer professional services...', color: 'text-purple-600', bg: 'bg-purple-100' },
    { id: 'employer', label: 'Job Poster / Employer', icon: Briefcase, desc: 'Post jobs and find talent...', color: 'text-teal-500', bg: 'bg-teal-100' },
    { id: 'hotel', label: 'Hotel / Accommodation', icon: Bed, desc: 'List your hotel or accommodation...', color: 'text-pink-500', bg: 'bg-pink-100' },
    { id: 'printing', label: 'Printing Partner', icon: Printer, desc: 'Offer printing services...', color: 'text-slate-500', bg: 'bg-slate-200' },
  ];

  const switchMode = (nextMode: AuthMode) => {
    setError('');
    setInfoMessage('');
    setPopupBlockedInIframe(false);
    setMode(nextMode);
  };

  const handleClose = () => {
    setAuthModalOpen(false);
    setTimeout(() => {
      setMode('signin');
      setError('');
      setInfoMessage('');
      setPopupBlockedInIframe(false);
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setName('');
    }, 300);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === 'signup') {
      if (!trimmedName) {
        setError('Please enter your name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(userCredential.user, { displayName: trimmedName });

        const additionalData: Record<string, any> =
          selectedRole !== 'customer'
            ? {
                status: 'APPLICATION_RECEIVED',
                profileCompleted: true,
                businessName: trimmedName,
                isOpen: false,
              }
            : {};

        const savedProfile = await upsertFirebaseUserProfile(userCredential.user, {
          email: trimmedEmail,
          displayName: trimmedName,
          role: selectedRole,
          preferredLanguage: language,
          ...additionalData,
        });

        await sendEmailVerification(userCredential.user).catch((verErr) => {
          console.warn('Email verification dispatch note:', verErr);
        });
        void syncSupabaseAuthClaim(userCredential.user);

        setUser(savedProfile);
        if (savedProfile.role !== 'customer') {
          setActiveTab('business_dashboard');
        }
        handleClose();
      } else if (mode === 'signin') {
        const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        const savedProfile = await upsertFirebaseUserProfile(userCredential.user);
        void syncSupabaseAuthClaim(userCredential.user);
        setUser(savedProfile);
        handleClose();
      } else if (mode === 'reset') {
        await sendPasswordResetEmail(auth, trimmedEmail);
        setInfoMessage(`Password reset link sent to ${trimmedEmail}. Please check your inbox and spam folder.`);
        setMode('signin');
      }
    } catch (err: any) {
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setInfoMessage('');
    setPopupBlockedInIframe(false);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const userCredential = await signInWithPopup(auth, provider);

      const googleRole = mode === 'signup' ? selectedRole : 'customer';
      const overrides: Record<string, any> = {
        role: googleRole,
        preferredLanguage: language,
      };
      if (googleRole !== 'customer') {
        overrides.status = 'APPLICATION_RECEIVED';
        overrides.profileCompleted = true;
        overrides.businessName = userCredential.user.displayName || 'Business Partner';
      }

      const savedProfile = await upsertFirebaseUserProfile(userCredential.user, {
        // Only apply role/business overrides when creating a brand-new user doc; existing users keep their Firestore profile
        ...(mode === 'signup' ? overrides : {}),
      });
      void syncSupabaseAuthClaim(userCredential.user);
      setUser(savedProfile);
      handleClose();
    } catch (err: any) {
      const code = String(err?.code || '');
      if (
        isInIframe &&
        ['auth/popup-blocked', 'auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/internal-error'].includes(code)
      ) {
        setPopupBlockedInIframe(true);
      }
      setError(formatFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full h-full md:h-auto md:max-h-[90vh] md:w-[480px] md:rounded-[40px] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-4 duration-500">
        
        <div className="relative pt-safe bg-white z-10 shrink-0">
          <div className="flex items-center justify-between p-4 border-b border-slate-100">
            {mode !== 'role_selection' ? (
              <button onClick={() => setMode('role_selection')} className="p-2 text-slate-900 hover:bg-slate-100 rounded-full transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </button>
            ) : (
              <div className="w-10"></div>
            )}
            <EabayLogo className="scale-75 origin-center" showSubtext={false} />
            <button onClick={handleClose} className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="px-6 pt-6 pb-2 bg-white">
            <h2 className="text-[28px] font-black text-[#0F172A] mb-1 leading-tight font-display tracking-tight">
              {mode === 'signin' ? 'Welcome Back' 
                : mode === 'signup' ? 'Create Account' 
                : mode === 'reset' ? 'Reset Password' 
                : 'Choose Account Type'}
            </h2>
            <p className="text-[14px] font-bold text-slate-500 tracking-wide mb-3">
              {mode === 'signin' ? 'Sign in to place food & store orders'
                : mode === 'signup' ? `Registering as ${roles.find(r => r.id === selectedRole)?.label || 'Customer'}`
                : mode === 'reset' ? 'We will send you instructions to reset.'
                : 'Select your account type or register as merchant'}
            </p>

            {/* Quick Mode Navigation Tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl mb-2">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className={`flex-1 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
                  mode === 'signin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('customer');
                  switchMode('signup');
                }}
                className={`flex-1 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
                  mode === 'signup' && selectedRole === 'customer' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => switchMode('role_selection')}
                className={`flex-1 py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
                  mode === 'role_selection' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Partners
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-8 bg-white custom-scrollbar">
          
          {/* Quick WhatsApp Order Callout (No account needed) */}
          <div className="mb-4 p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-emerald-950">Fast WhatsApp Store Order</h4>
                <p className="text-[11px] font-medium text-emerald-800">Order from our catalog directly on WhatsApp without registration</p>
              </div>
            </div>
            <a
              href="https://wa.me/27732154120?text=Hello%20EABAY%2C%20I%20would%20like%20to%20order%20directly%20via%20WhatsApp."
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs whitespace-nowrap active:scale-95 transition-transform"
            >
              Order Now
            </a>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-xl space-y-2 text-sm font-bold border border-red-100 shadow-sm">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {popupBlockedInIframe && typeof window !== 'undefined' && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-black transition-colors"
                >
                  Open EABAY in a New Tab for Google Sign-In →
                </a>
              )}
            </div>
          )}

          {infoMessage && (
            <div className="mb-4 p-3 bg-emerald-50 text-emerald-800 rounded-xl flex items-start gap-2 text-sm font-bold border border-emerald-200 shadow-sm">
              <Sparkles className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
              <span>{infoMessage}</span>
            </div>
          )}

          {mode === 'role_selection' ? (
            <div className="space-y-3 pt-2 pb-4"> 
              {/* Comprehensive Merchant Registration CTA */}
              <div className="p-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl shadow-md border border-slate-700">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black tracking-tight">Full Partner / Shop Registration</h3>
                    <p className="text-[11px] text-slate-300">Bank payout, WhatsApp order slip line, & 3 signature items</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRole('restaurant');
                      setIsPartnerModalOpen(true);
                    }}
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-xs transition-all text-center cursor-pointer active:scale-95"
                  >
                    Open Merchant Registration Form →
                  </button>
                </div>
              </div>

              {roles.map(role => (
                <button
                  key={role.id}
                  onClick={() => {
                    setSelectedRole(role.id);
                    if (role.id === 'restaurant' || role.id === 'seller') {
                      setIsPartnerModalOpen(true);
                    } else {
                      setMode('signup');
                    }
                  }}
                  className="w-full flex items-center p-3.5 bg-slate-50 rounded-2xl hover:bg-slate-100 border border-slate-200 transition-all text-left group cursor-pointer"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${role.bg} ${role.color} mr-3.5 group-hover:scale-105 transition-transform shrink-0`}>
                    <role.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">{role.label}</h3>
                      {(role.id === 'restaurant' || role.id === 'seller') && (
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                          Full Onboarding
                        </span>
                      )}
                    </div>
                    <p className="text-slate-500 text-xs font-medium truncate mt-0.5">{role.desc}</p>
                  </div>
                </button>
              ))}
              <div className="mt-8 text-center pb-safe">
                <span className="text-[14px] font-bold text-slate-500">Already have an account? </span>
                <button onClick={() => setMode('signin')} className="text-[14px] font-black text-emerald-600 hover:underline">
                  Sign In
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2">
              <form onSubmit={handleEmailAuth} className="space-y-4">
                {mode === 'signup' && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <UserIcon className="w-5 h-5 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      placeholder={selectedRole === 'employer' ? "Your Name / Company Name" : selectedRole === 'customer' || selectedRole === 'rider' ? "Full Name" : "Owner Name"}
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] outline-none transition-all font-bold text-[#0F172A] placeholder:text-slate-400"
                    />
                  </div>
                )}
                
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-4 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] outline-none transition-all font-bold text-[#0F172A] placeholder:text-slate-400"
                  />
                </div>

                {mode !== 'reset' && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="w-5 h-5 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      placeholder="Password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] outline-none transition-all font-bold text-[#0F172A] placeholder:text-slate-400"
                    />
                  </div>
                )}

                {mode === 'signup' && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="w-5 h-5 text-slate-400" />
                    </div>
                    <input
                      type="password"
                      placeholder="Confirm Password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] outline-none transition-all font-bold text-[#0F172A] placeholder:text-slate-400"
                    />
                  </div>
                )}

                {mode === 'signin' && (
                  <div className="flex justify-end pt-1">
                    <button type="button" onClick={() => setMode('reset')} className="text-[13px] font-black text-[#FBBF24] hover:underline">
                      Forgot Password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 mt-2 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl font-black text-[15px] transition-colors shadow-lg shadow-slate-900/20 flex items-center justify-center"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  ) : mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                </button>
              </form>

              {mode !== 'reset' && (
                <>
                  <div className="relative flex items-center py-8">
                    <div className="flex-grow border-t border-slate-200"></div>
                    <span className="shrink-0 px-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Or continue with</span>
                    <div className="flex-grow border-t border-slate-200"></div>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 hover:border-slate-300 font-black text-xs text-slate-700 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                </>
              )}

              <div className="mt-10 text-center text-[14px] font-bold text-slate-500 pb-safe">
                {mode === 'signin' ? "Don't have an account? " : mode === 'signup' ? "Change account type? " : "Remember your password? "}
                <button 
                  type="button"
                  onClick={() => setMode(mode === 'signin' ? 'role_selection' : mode === 'signup' ? 'role_selection' : 'signin')} 
                  className="font-black text-emerald-600 hover:underline"
                >
                  {mode === 'signin' ? 'Sign Up' : mode === 'signup' ? 'Back' : 'Sign In'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <PartnerRegistrationModal 
        isOpen={isPartnerModalOpen} 
        onClose={() => {
          setIsPartnerModalOpen(false);
          handleClose();
        }} 
        initialRole={selectedRole} 
      />
    </div>
  );
};
