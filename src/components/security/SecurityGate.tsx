import React from 'react';
import { 
  ShieldAlert, Lock, AlertTriangle, RefreshCw, Home, LogIn, ArrowLeft, CheckCircle2 
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';

export type SecurityState = 
  | 'AUTHENTICATED'
  | 'UNAUTHENTICATED'
  | 'UNAUTHORIZED'
  | 'VERIFICATION_REQUIRED'
  | 'VERIFICATION_PENDING'
  | 'SUSPENDED'
  | 'LOCKED'
  | 'DEACTIVATED'
  | 'LOADING'
  | 'ERROR';

interface SecurityGateProps {
  requiredRole?: string[];
  currentSecurityState?: SecurityState;
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onRetry?: () => void;
}

export const SecurityGate: React.FC<SecurityGateProps> = ({
  requiredRole,
  currentSecurityState,
  children,
  fallbackTitle,
  fallbackMessage,
  onRetry
}) => {
  const { user, setActiveTab, setAuthModalOpen, language } = useAppStore();
  const { t } = useTranslation(language);

  // Determine state
  let computedState: SecurityState = currentSecurityState || 'AUTHENTICATED';

  if (!currentSecurityState) {
    if (!user) {
      computedState = requiredRole ? 'UNAUTHENTICATED' : 'AUTHENTICATED';
    } else {
      // Check role authorization
      if (requiredRole && requiredRole.length > 0) {
        const isAuthorized = requiredRole.some(r => r.toLowerCase() === user.role.toLowerCase());
        if (!isAuthorized) {
          computedState = 'UNAUTHORIZED';
        }
      }

      // Check user security flags
      const userStatus = (user.status || '').toUpperCase();
      if (userStatus === 'SUSPENDED') {
        computedState = 'SUSPENDED';
      } else if (userStatus === 'VERIFICATION_REQUIRED') {
        computedState = 'VERIFICATION_REQUIRED';
      } else if (userStatus === 'PENDING' || userStatus === 'UNDER_REVIEW') {
        computedState = 'VERIFICATION_PENDING';
      } else if (userStatus === 'DEACTIVATED') {
        computedState = 'DEACTIVATED';
      }
    }
  }

  // Render authorized children
  if (computedState === 'AUTHENTICATED') {
    return <>{children}</>;
  }

  const handleReturnHome = () => {
    setActiveTab('home');
  };

  const handleSignOut = async () => {
    await firebaseSignOutCompletely();
    setActiveTab('home');
  };

  const handleSignIn = () => {
    setAuthModalOpen(true);
  };

  // Safe predictable screens for every single security state (ZERO white screen)
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 sm:p-6 text-center animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-xl p-8 space-y-6">
        
        {/* State Icons */}
        {computedState === 'LOADING' && (
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        )}

        {computedState === 'UNAUTHENTICATED' && (
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 text-slate-700" />
          </div>
        )}

        {computedState === 'UNAUTHORIZED' && (
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <ShieldAlert className="w-8 h-8" />
          </div>
        )}

        {computedState === 'SUSPENDED' && (
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-200">
            <ShieldAlert className="w-8 h-8" />
          </div>
        )}

        {computedState === 'VERIFICATION_REQUIRED' && (
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-200">
            <AlertTriangle className="w-8 h-8" />
          </div>
        )}

        {computedState === 'VERIFICATION_PENDING' && (
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
        )}

        {computedState === 'LOCKED' && (
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-200">
            <Lock className="w-8 h-8" />
          </div>
        )}

        {computedState === 'DEACTIVATED' && (
          <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
        )}

        {computedState === 'ERROR' && (
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-200">
            <AlertTriangle className="w-8 h-8" />
          </div>
        )}

        {/* Title & Description */}
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-slate-900 font-display">
            {fallbackTitle || (
              computedState === 'UNAUTHENTICATED' ? 'Authentication Required' :
              computedState === 'UNAUTHORIZED' ? t('security.accessDenied', { fallback: 'Access Denied' }) :
              computedState === 'SUSPENDED' ? t('security.accountSuspended', { fallback: 'Account Suspended' }) :
              computedState === 'VERIFICATION_REQUIRED' ? t('security.verificationRequired', { fallback: 'Verification Required' }) :
              computedState === 'VERIFICATION_PENDING' ? t('security.verificationPending', { fallback: 'Verification Under Review' }) :
              computedState === 'LOCKED' ? t('security.tooManyAttempts', { fallback: 'Account Locked' }) :
              computedState === 'DEACTIVATED' ? 'Account Deactivated' :
              computedState === 'LOADING' ? 'Verifying Credentials...' : 'Security Notice'
            )}
          </h2>

          <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-sm mx-auto">
            {fallbackMessage || (
              computedState === 'UNAUTHENTICATED' ? 'Please sign in to access your orders, account settings, or partner operations.' :
              computedState === 'UNAUTHORIZED' ? t('security.accessDeniedDesc', { fallback: 'You do not have authorization to access this account or administrative area.' }) :
              computedState === 'SUSPENDED' ? 'This merchant account is temporarily suspended. Please contact EABAY Compliance.' :
              computedState === 'VERIFICATION_REQUIRED' ? 'Please submit your official compliance documents in the Verification Center.' :
              computedState === 'VERIFICATION_PENDING' ? 'Your business application is being manually reviewed by our compliance team.' :
              computedState === 'LOCKED' ? 'Too many consecutive failed login attempts. Please wait 15 minutes or reset your password.' :
              computedState === 'DEACTIVATED' ? 'This account has been closed. Please contact support if you need assistance.' :
              computedState === 'LOADING' ? 'Checking cryptographic tokens and session validity...' :
              'An unexpected security state was encountered. You can return home safely.'
            )}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          {computedState === 'UNAUTHENTICATED' && (
            <button
              onClick={handleSignIn}
              className="w-full py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign In to Continue
            </button>
          )}

          {computedState === 'UNAUTHORIZED' && (
            <>
              <button
                onClick={handleSignIn}
                className="w-full py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Switch Account
              </button>
              <button
                onClick={handleSignOut}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
              >
                Sign Out
              </button>
            </>
          )}

          {onRetry && (
            <button
              onClick={onRetry}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Verification
            </button>
          )}

          <button
            onClick={handleReturnHome}
            className="w-full py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            {t('security.returnHome', { fallback: 'Return to Homepage' })}
          </button>
        </div>

      </div>
    </div>
  );
};
