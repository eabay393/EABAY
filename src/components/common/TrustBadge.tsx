import React from 'react';
import { ShieldCheck, BadgeCheck, Clock, AlertTriangle, XCircle, ShieldAlert } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';
import { isRecordVerified } from '../../lib/verificationStatus';

export type TrustEntityType = 
  | 'CUSTOMER'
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
  | 'DOCUMENTS_REQUIRED'
  | 'PENDING_VERIFICATION'
  | 'REJECTED'
  | 'SUSPENDED'
  | string;

interface TrustBadgeProps {
  status?: TrustStatus;
  isVerified?: boolean;
  type?: TrustEntityType;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showUnverified?: boolean;
  iconOnly?: boolean;
  className?: string;
}

export const TrustBadge: React.FC<TrustBadgeProps> = ({
  status,
  isVerified: isVerifiedProp,
  type = 'BUSINESS',
  size = 'sm',
  showUnverified = false,
  iconOnly = false,
  className = ''
}) => {
  const { language } = useAppStore();
  const { t } = useTranslation(language);

  const normalizedStatus = (status || '').toUpperCase();
  const isVerified = isRecordVerified(normalizedStatus, isVerifiedProp);

  const getTypeLabel = (): string => {
    switch (type) {
      case 'CUSTOMER': return t('security.verifiedAccount', { fallback: 'VERIFIED' });
      case 'RESTAURANT': return t('security.verifiedRestaurant', { fallback: 'VERIFIED RESTAURANT' });
      case 'SELLER': return t('security.verifiedSeller', { fallback: 'VERIFIED SELLER' });
      case 'HOTEL': return t('security.verifiedHotel', { fallback: 'VERIFIED HOTEL' });
      case 'SERVICE': return t('security.verifiedService', { fallback: 'VERIFIED SERVICE PROVIDER' });
      case 'RIDER': return t('security.verifiedRider', { fallback: 'VERIFIED DRIVER' });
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
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  if (isVerified) {
    if (iconOnly) {
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
          title={getTypeLabel()}
          aria-label={getTypeLabel()}
        >
          <BadgeCheck className={`${iconSizes[size]} text-emerald-500 fill-emerald-500/15`} />
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center font-black uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-xs select-none ${sizeClasses[size]} ${className}`}
        title="Verified by EABAY Trust & Compliance Security System"
      >
        {type === 'CUSTOMER' || type === 'RIDER' ? (
          <BadgeCheck className={`${iconSizes[size]} text-emerald-600 shrink-0`} />
        ) : (
          <ShieldCheck className={`${iconSizes[size]} text-emerald-600 shrink-0`} />
        )}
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
