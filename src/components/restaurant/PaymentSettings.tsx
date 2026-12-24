import React from 'react';
import { Building2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { MerchantPaymentSettingsPanel } from '../payments/MerchantPaymentSettingsPanel';
import {
  buildPublicPaymentSummary,
  sanitizeSellerWhatsapp,
  type MerchantPaymentConfig,
} from '../../lib/merchantPaymentService';

export const PaymentSettings: React.FC = () => {
  const { currentLocation, user, restaurants, updateRestaurant } = useAppStore();

  // Strictly scope to the active restaurant owner's store (never cross-match a shop ID)
  const currentRestaurant =
    restaurants?.find((r) => user?.uid && r.ownerId === user.uid) ||
    restaurants?.find((r) => user?.restaurantId && r.id === user.restaurantId) ||
    restaurants?.find(
      (r) =>
        user?.businessId &&
        !user?.shopId &&
        !user.businessId.startsWith('shop_') &&
        r.id === user.businessId
    ) ||
    restaurants?.find(
      (r) =>
        user?.email &&
        r.email &&
        r.email.toLowerCase() === user.email.toLowerCase() &&
        !r.ownerId
    );

  if (!currentRestaurant) {
    return (
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 text-center space-y-3">
        <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
        <h3 className="text-base font-black text-slate-900">Register Your Restaurant First</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Complete your restaurant profile so your independent payment methods and WhatsApp number bind strictly to your own store.
        </p>
      </div>
    );
  }

  const handleSaved = (saved: MerchantPaymentConfig) => {
    const publicSummary = buildPublicPaymentSummary(saved);
    const cleanWa = sanitizeSellerWhatsapp(saved.whatsapp);
    updateRestaurant(currentRestaurant.id, {
      whatsapp: cleanWa,
      orderWhatsapp: cleanWa,
      customerSupportWhatsapp: cleanWa,
      paymentSettings: {
        ...currentRestaurant.paymentSettings,
        ...publicSummary,
      },
    });
  };

  return (
    <div className="space-y-4 animate-in fade-in">
      <MerchantPaymentSettingsPanel
        merchantId={currentRestaurant.id}
        merchantType="RESTAURANT"
        merchantName={currentRestaurant.name}
        ownerId={currentRestaurant.ownerId || user?.uid || ''}
        currency={
          currentRestaurant.paymentSettings?.currency ||
          (currentRestaurant.countryCode === 'ET'
            ? 'ETB'
            : (currentRestaurant.countryCode || currentLocation?.countryCode) === 'ZA'
              ? 'ZAR'
              : 'ZAR')
        }
        initialWhatsapp={
          currentRestaurant.orderWhatsapp ||
          currentRestaurant.whatsapp ||
          currentRestaurant.paymentSettings?.whatsapp ||
          ''
        }
        legacyPaymentSettings={currentRestaurant.paymentSettings}
        onSaved={handleSaved}
      />
    </div>
  );
};
