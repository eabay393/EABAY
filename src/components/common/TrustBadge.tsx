import React from 'react';
import { ShieldCheck, Clock, AlertTriangle, XCircle, ShieldAlert } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';

export type TrustEntityType = 
  | 'BUSINESS'
  | 'RESTAURANT'
  | 'SELLER'
  | 'HOTEL'
  | 'SERVICE'
  | 'RIDER'
  | 'EMPLOYER'
  | 'PRINTING';

export type TrustStatus = 
  | 'APPROVED'
  | 'VERIFIED'
  | 'APPLICATION_RECEIVED'
  | 'UNDER_REVIEW'
  | 'VERIFICATION_REQUIRED'
  | 'REJECTED'
  | 'SUSPENDED'
  | string;

interface TrustBadgeProps {
  status?: TrustStatus;
  type?: TrustEntityType;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showUnverified?: boolean;
  className?: string;
}

export const TrustBadge: React.FC<TrustBadgeProps> = ({
  status,
  type = 'BUSINESS',
  size = 'sm',
  showUnverified = false,
  className = ''
}) => {
  const { language } = useAppStore();
  const { t } = useTranslation(language);

  const normalizedStatus = (status || '').toUpperCase();
  const isVerified = normalizedStatus === 'APPROVED' || normalizedStatus === 'VERIFIED';

  const getTypeLabel = (): string => {
    switch (type) {
      case 'RESTAURANT': return t('security.verifiedRestaurant', { fallback: 'VERIFIED RESTAURANT' });
      case 'SELLER': return t('security.verifiedSeller', { fallback: 'VERIFIED SELLER' });
      case 'HOTEL': return t('security.verifiedHotel', { fallback: 'VERIFIED HOTEL' });
      case 'SERVICE': return t('security.verifiedService', { fallback: 'VERIFIED SERVICE PROVIDER' });
      case 'RIDER': return t('security.verifiedRider', { fallback: 'VERIFIED RIDER' });
      default: return t('security.verifiedBusiness', { fallback: 'VERIFIED BUSINESS' });
    }
  };

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[9px] gap-1',
    sm: 'px-2 py-0.5 text-[10px] gap-1.5',
    md: 'px-3 py-1 text-xs gap-2',
    lg: 'px-4 py-1.5 text-sm gap-2'
  };

  const iconSizes = {
    xs: 'w-2.5 h-2.5',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  if (isVerified) {
    return (
      <span
        className={`inline-flex items-center font-black uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs select-none ${sizeClasses[size]} ${className}`}
        title="Verified by EABAY Trust & Compliance Security System"
      >
        <ShieldCheck className={`${iconSizes[size]} text-emerald-600 shrink-0`} />
        <span>{getTypeLabel()}</span>
      </span>
    );
  }

  // If not verified and showUnverified is false, DO NOT DISPLAY fake badge
  if (!showUnverified) {
    return null;
  }

  // Display actual compliance status without claiming to be verified
  if (normalizedStatus === 'UNDER_REVIEW') {
    return (
      <span className={`inline-flex items-center font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-full select-none ${sizeClasses[size]} ${className}`}>
        <Clock className={`${iconSizes[size]} text-blue-500 shrink-0`} />
        <span>{t('security.verificationPending', { fallback: 'UNDER REVIEW' })}</span>
      </span>
    );
  }

  if (normalizedStatus === 'VERIFICATION_REQUIRED') {
    return (
      <span className={`inline-flex items-center font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-full select-none ${sizeClasses[size]} ${className}`}>
        <AlertTriangle className={`${iconSizes[size]} text-amber-500 shrink-0`} />
        <span>{t('security.verificationRequired', { fallback: 'DOCUMENTS REQUIRED' })}</span>
      </span>
    );
  }

  if (normalizedStatus === 'SUSPENDED') {
    return (
      <span className={`inline-flex items-center font-bold text-red-700 bg-red-50 border border-red-200 rounded-full select-none ${sizeClasses[size]} ${className}`}>
        <ShieldAlert className={`${iconSizes[size]} text-red-500 shrink-0`} />
        <span>{t('security.accountSuspended', { fallback: 'SUSPENDED' })}</span>
      </span>
    );
  }

  if (normalizedStatus === 'REJECTED') {
    return (
      <span className={`inline-flex items-center font-bold text-red-700 bg-red-50 border border-red-200 rounded-full select-none ${sizeClasses[size]} ${className}`}>
        <XCircle className={`${iconSizes[size]} text-red-500 shrink-0`} />
        <span>{t('security.verificationRejected', { fallback: 'REJECTED' })}</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center font-bold text-slate-600 bg-slate-100 border border-slate-200 rounded-full select-none ${sizeClasses[size]} ${className}`}>
      <Clock className={`${iconSizes[size]} text-slate-400 shrink-0`} />
      <span>{t('security.verificationPending', { fallback: 'PENDING VERIFICATION' })}</span>
    </span>
  );
};
