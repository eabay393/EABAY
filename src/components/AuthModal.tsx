import React, { useState } from 'react';
import {
  X,
  Lock,
  User as UserIcon,
  AlertCircle,
  CheckCircle2,
  Building2,
  Upload,
  Mail,
  Phone,
  Globe,
  MapPin,
  FileText,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { EabayLogo } from './common/EabayLogo';
import {
  registerBusinessAccount,
  registerCustomerAccount,
  resendVerificationEmail,
  sendPasswordRecoveryEmail,
  signInWithEmailPassword,
  signInWithGoogleFirebase,
} from '../lib/firebaseAuth';
import { isFirebaseConfigured } from '../lib/firebase';
import { verifyServerAdminAccess } from '../lib/authHeaders';
import { SUPPORTED_COUNTRIES } from '../data/countries';
import { getDashboardTabForRole, resolvePostRegistrationTab } from '../lib/accountRoles';

type AuthMode = 'signin' | 'signup_customer' | 'signup_business' | 'reset';

const BUSINESS_CATEGORIES = [
  'Retail & E-Commerce',
  'Digital Services & Design',
  'Software & Technology',
  'Printing & Publishing',
  'Food & Catering',
  'Groceries & Essentials',
  'Hospitality & Hotels',
  'Logistics & Courier',
  'Education & Training',
  'Other',
];

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setAuthModalOpen, setUser, setActiveTab, setAdminVerification } = useAppStore();
  const [mode, setMode] = useState<AuthMode>('signin');

  // Shared credentials
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Personal fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [countryCode, setCountryCode] = useState('ZA');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  // Business fields
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState(BUSINESS_CATEGORIES[0]);
  const [businessDescription, setBusinessDescription] = useState('');
  const [businessLocation, setBusinessLocation] = useState('');
  const [businessLogoFile, setBusinessLogoFile] = useState<File | null>(null);

  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (!isAuthModalOpen) return null;

  const GoogleIcon = () => (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
      <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z" />
      <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );

  const selectedCountry = SUPPORTED_COUNTRIES.find((c) => c.code === countryCode) || SUPPORTED_COUNTRIES[0];

  const resetMessages = () => {
    setError('');
    setInfoMessage('');
  };

  const handleClose = () => {
    setAuthModalOpen(false);
    resetMessages();
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const result = await signInWithEmailPassword(identifier, password);
      if (!result.ok || !result.user) {
        setError(result.error || 'Could not sign in.');
        return;
      }

      setUser(result.user);
      const targetTab = result.business
        ? getDashboardTabForRole(result.user.activeRole || result.user.role)
        : 'home';
      setActiveTab(targetTab);
      handleClose();

      // Run server admin verification non-blockingly so login feels instant
      void verifyServerAdminAccess()
        .then((adminCheck) => {
          setAdminVerification(
            Boolean(adminCheck.authorized),
            adminCheck.role || 'VIEWER',
            adminCheck.permissions || null
          );
          if (adminCheck.authorized) {
            setActiveTab('admin');
          }
        })
        .catch(() => {
          setAdminVerification(false, 'VIEWER', null);
        });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    resetMessages();
    if (!isFirebaseConfigured) {
      setInfoMessage('Google sign-in is disabled in local mode. Please sign in with email and password.');
      return;
    }
    setLoading(true);
    try {
      const result = await signInWithGoogleFirebase();
      if (!result.ok || !result.user) {
        if (result.cancelled) {
          setInfoMessage(result.error || 'Google sign-in was cancelled. Click Continue with Google to try again.');
        } else {
          setError(result.error || 'Google sign-in failed.');
        }
        return;
      }
      setUser(result.user);
      const targetTab = result.business
        ? getDashboardTabForRole(result.user.activeRole || result.user.role)
        : 'home';
      setActiveTab(targetTab);
      handleClose();

      void verifyServerAdminAccess()
        .then((adminCheck) => {
          setAdminVerification(
            Boolean(adminCheck.authorized),
            adminCheck.role || 'VIEWER',
            adminCheck.permissions || null
          );
          if (adminCheck.authorized) {
            setActiveTab('admin');
          }
        })
        .catch(() => {
          setAdminVerification(false, 'VIEWER', null);
        });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const base = {
        fullName,
        username,
        email,
        password,
        phone,
        whatsapp: whatsapp || phone,
        country: selectedCountry.name,
        countryCode: selectedCountry.code,
        avatarFile,
      };

      const result =
        mode === 'signup_business'
          ? await registerBusinessAccount({
              ...base,
              businessName,
              businessCategory,
              businessDescription,
              businessLocation,
              businessLogoFile,
            })
          : await registerCustomerAccount(base);

      if (!result.ok) {
        setError(result.error || 'Registration failed.');
        return;
      }

      if (result.needsEmailVerification) {
        setInfoMessage(
          `Account created! We sent a verification link to ${email.trim().toLowerCase()}. Verify your email, then sign in.${
            result.warning ? ` (${result.warning})` : ''
          }`
        );
        setMode('signin');
        setIdentifier(email.trim().toLowerCase());
        return;
      }

      if (result.user) {
        setUser(result.user);
      }

      if (result.warning) {
        setInfoMessage(result.warning);
      }

      if (mode === 'signup_business') {
        const resolved = resolvePostRegistrationTab({
          accountType: 'business',
          role: result.user?.activeRole || result.user?.role,
          businessCategory,
        });
        setActiveTab(resolved.tab);
      } else {
        setActiveTab('home');
      }
      handleClose();
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await sendPasswordRecoveryEmail(email);
      if (!res.ok) {
        setError(res.error || 'Could not send reset email.');
        return;
      }
      setInfoMessage(`Password reset instructions sent to ${email.trim().toLowerCase()}. Check your inbox and spam folder.`);
      setMode('signin');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    resetMessages();
    setLoading(true);
    try {
      const res = await resendVerificationEmail();
      if (!res.ok) setError(res.error || 'Could not resend verification email.');
      else setInfoMessage('Verification link sent to your email address.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="bg-white w-full h-full md:h-auto md:max-h-[92vh] md:w-[540px] md:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          {mode !== 'signin' ? (
            <button
              type="button"
              onClick={() => {
                resetMessages();
                setMode('signin');
              }}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              aria-label="Back to sign in"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-9" />
          )}
          <div className="flex items-center justify-center">
            <EabayLogo size="sm" showSubtext={false} />
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Close authentication modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-5 pb-3 shrink-0">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight font-display">
            {mode === 'signin'
              ? 'Sign in to EABAY'
              : mode === 'signup_customer'
                ? 'Customer Registration'
                : mode === 'signup_business'
                  ? 'Business Owner Registration'
                  : 'Reset Password'}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'signin'
              ? 'One account for Marketplace, Food, Hotels, Jobs & Services.'
              : mode === 'signup_customer'
                ? 'Create your personal EABAY account to access every section.'
                : mode === 'signup_business'
                  ? 'Your personal profile activates immediately while your business is set up.'
                  : 'Enter your email to receive a password reset link.'}
          </p>

          {mode !== 'reset' && (
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl mt-4">
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('signin');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  mode === 'signin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('signup_customer');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  mode === 'signup_customer' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('signup_business');
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  mode === 'signup_business' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Business
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="px-6 pb-6 overflow-y-auto flex-1 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{infoMessage}</span>
            </div>
          )}

          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setEmail(identifier.includes('@') ? identifier : email);
                      setMode('reset');
                    }}
                    className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                disabled={loading}
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white rounded-xl text-sm font-black transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              </button>

              {isFirebaseConfigured ? (
                <>
                  <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <span className="h-px bg-slate-200 flex-1" />
                    <span>or</span>
                    <span className="h-px bg-slate-200 flex-1" />
                  </div>
                  <button
                    disabled={loading}
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-60 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2.5 shadow-2xs"
                  >
                    <GoogleIcon />
                    <span>Continue with Google</span>
                  </button>
                </>
              ) : (
                <p className="text-[11px] text-slate-500 text-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  Local mode: register or sign in with your email and password.
                </p>
              )}

              <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="font-semibold hover:text-slate-900 underline cursor-pointer"
                >
                  Resend verification email
                </button>
                <span>Secured account access</span>
              </div>
            </form>
          )}

          {(mode === 'signup_customer' || mode === 'signup_business') && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              {isFirebaseConfigured && (
                <div className="space-y-3 pb-1">
                  <button
                    disabled={loading}
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-60 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2.5 shadow-2xs"
                  >
                    <GoogleIcon />
                    <span>
                      {mode === 'signup_business' ? 'Quick Register with Google' : 'Sign up with Google'}
                    </span>
                  </button>
                  <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <span className="h-px bg-slate-200 flex-1" />
                    <span>or with email</span>
                    <span className="h-px bg-slate-200 flex-1" />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Abebe Kebede"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username *</label>
                  <input
                    required
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="abebe_user"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Password * (min 8 chars)</label>
                  <input
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password *</label>
                  <input
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Show passwords</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    <Phone className="w-3 h-3 inline mr-1" />Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+27 73 000 0000"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Number *</label>
                  <input
                    required
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+27 73 000 0000"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    <Globe className="w-3 h-3 inline mr-1" />Country *
                  </label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    {SUPPORTED_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Profile Picture</label>
                  <label className="w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 flex items-center gap-2 cursor-pointer truncate">
                    <Upload className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate">{avatarFile ? avatarFile.name : 'Choose image (optional)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {mode === 'signup_business' && (
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    <span>Business Verification Details</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Business Name *</label>
                      <input
                        required
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Habesha Digital Studio"
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                      <select
                        value={businessCategory}
                        onChange={(e) => setBusinessCategory(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                      >
                        {BUSINESS_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      <MapPin className="w-3 h-3 inline mr-1" />Business Location *
                    </label>
                    <input
                      required
                      type="text"
                      value={businessLocation}
                      onChange={(e) => setBusinessLocation(e.target.value)}
                      placeholder="Johannesburg, South Africa / Bole, Addis Ababa"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      <FileText className="w-3 h-3 inline mr-1" />Business Description *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={businessDescription}
                      onChange={(e) => setBusinessDescription(e.target.value)}
                      placeholder="Tell customers what products or digital services you provide."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Business Logo</label>
                    <label className="w-full px-3 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 flex items-center gap-2 cursor-pointer truncate">
                      <Upload className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">{businessLogoFile ? businessLogoFile.name : 'Upload business logo (optional)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => setBusinessLogoFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}

              <button
                disabled={loading}
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-sm font-black transition-colors cursor-pointer"
              >
                {loading
                  ? 'Creating account...'
                  : mode === 'signup_business'
                    ? 'Register & Submit Business for Verification'
                    : 'Create Customer Account'}
              </button>
              <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1">
                <UserIcon className="w-3.5 h-3.5" />
                Administrator accounts can only be assigned by the platform server.
              </p>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Account Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
              <button
                disabled={loading}
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white rounded-xl text-sm font-black transition-colors cursor-pointer"
              >
                {loading ? 'Sending link...' : 'Send Password Recovery Link'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
