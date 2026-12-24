import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, MapPin, Clock, CreditCard, Wallet, Banknote, ShieldCheck, 
  CalendarClock, Upload, CheckCircle2, Store, Tag, Percent, Sparkles, X, 
  AlertTriangle, ChevronDown, Check, Home, Briefcase, Bookmark, PiggyBank,
  MessageSquare, MessageCircle, Navigation, Gift, FileText, Loader2
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_RESTAURANTS } from '../data';
import { Order, CustomerAddress } from '../types';
import { getAvailableProvidersForCountry, PaymentProvider, validatePayment } from '../lib/paymentRegistry';
import { promotionService } from '../lib/promotions/promotionService';
import { verifyBusinessDeliveryAvailability } from '../lib/location/serviceAreaEngine';
import { calculateDeliveryFee } from '../lib/location/deliveryFeeEngine';
import { walletService } from '../lib/wallet/walletService';
import { walletPlusService } from '../lib/wallet/walletPlusService';
import { useTranslation } from '../lib/i18n';
import { auth, db } from '../lib/firebase';
import { doc, setDoc } from '../lib/firebase';
import { useGeolocation } from '../hooks/useGeolocation';
import { whatsAppBusinessService } from '../lib/whatsapp/whatsappService';
import { getAuthHeaders } from '../lib/authHeaders';
import { cloudStorageService } from '../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../components/common/StorageUploadStatus';
import { ProtectedFilePreview } from '../components/common/ProtectedFilePreview';
import { SellerPaymentDetailsCard } from '../components/payments/SellerPaymentDetailsCard';
import {
  fetchMerchantPaymentConfig,
  getEnabledPaymentMethodEntries,
  normalizeMerchantPaymentConfig,
  sanitizeSellerWhatsapp,
  buildOrderPaymentWhatsappMessage,
  writeMarketplaceNotification,
  type EnabledPaymentMethodEntry,
  type MerchantPaymentConfig,
} from '../lib/merchantPaymentService';
import { buildSafeWhatsAppUrl } from '../lib/businessUrls';

export const CheckoutView: React.FC = () => {
  const { 
    cart, 
    cartRestaurantId, 
    cartShopId, 
    shops, 
    restaurants, 
    user, 
    currentLocation, 
    setActiveTab, 
    clearCart, 
    removeFromCart,
    setSelectedOrderId, 
    addOrder,
    countryConfigs,
    customerAddresses,
    serviceAreas,
    setLocation,
    setLocationModalOpen,
    setAuthModalOpen,
    language,
    setGiveawayModalOpen
  } = useAppStore();
  const { t } = useTranslation(language);
  
  const [paymentProviderId, setPaymentProviderId] = useState<string>('cash_on_delivery');
  const [paymentReference, setPaymentReference] = useState('');
  const [sendSlipViaWhatsapp, setSendSlipViaWhatsapp] = useState(false);
  const [paymentProofUrl, setPaymentProofUrl] = useState<string>('');
  const [paymentProofName, setPaymentProofName] = useState<string>('');
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [proofUploadProgress, setProofUploadProgress] = useState(0);
  const [proofUploadError, setProofUploadError] = useState<string | null>(null);
  const [serverPaymentCatalog, setServerPaymentCatalog] = useState<
    Record<string, { kind: string; configured: boolean; integrationSupported: boolean; statusDisplay: string }>
  >({});
  const [sellerPaymentConfig, setSellerPaymentConfig] = useState<MerchantPaymentConfig | null>(null);
  const [sellerPaymentLoading, setSellerPaymentLoading] = useState(false);

  const handlePaymentProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingProof(true);
    setProofUploadProgress(0);
    setProofUploadError(null);
    const res = await cloudStorageService.replaceFile(
      paymentProofUrl || undefined,
      file,
      file.name,
      'payment-receipts',
      {
        entityId: activeMerchant?.id,
        entityType: 'checkout_payment_receipt',
        onProgress: setProofUploadProgress,
      }
    );
    setIsUploadingProof(false);
    if (!res.success || !res.url) {
      setProofUploadError(res.error || 'Failed to upload payment proof.');
      return;
    }
    setPaymentProofUrl(res.url);
    setPaymentProofName(file.name);
  };
  
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [enableRoundup, setEnableRoundup] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  // Coupon State
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isAddressDropdownOpen, setIsAddressDropdownOpen] = useState(false);

  React.useEffect(() => {
    let active = true;
    fetch('/api/payments/methods')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.supportedGateways)) return;
        const map: Record<string, { kind: string; configured: boolean; integrationSupported: boolean; statusDisplay: string }> = {};
        for (const item of data.supportedGateways) {
          map[item.id] = {
            kind: item.kind,
            configured: Boolean(item.configured),
            integrationSupported: item.integrationSupported !== false,
            statusDisplay: item.statusDisplay || '',
          };
        }
        setServerPaymentCatalog(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Geolocation hook for accurate delivery address coordinates
  const {
    requestLocation: requestCheckoutGps,
    isLoading: isCheckoutGpsLoading,
    error: checkoutGpsError
  } = useGeolocation({
    enableHighAccuracy: true,
    syncWithStore: true
  });

  // Detect if cart contains items from multiple distinct sellers so payment details are never mixed
  const distinctSellerIds = useMemo(() => {
    const ids = new Set<string>();
    for (const item of cart) {
      const id = item.restaurantId || item.shopId || item.product?.shopId;
      if (id) ids.add(id);
    }
    return Array.from(ids);
  }, [cart]);
  const hasMultipleSellers = distinctSellerIds.length > 1;
  const [selectedSellerIdForCheckout, setSelectedSellerIdForCheckout] = useState<string>('');
  const effectiveSellerId = hasMultipleSellers
    ? (selectedSellerIdForCheckout && distinctSellerIds.includes(selectedSellerIdForCheckout)
        ? selectedSellerIdForCheckout
        : distinctSellerIds[0])
    : (cartShopId || cartRestaurantId || distinctSellerIds[0] || '');
  const activeSellerCartItems = useMemo(() => {
    if (!hasMultipleSellers || !effectiveSellerId) return cart;
    return cart.filter(
      (i) => (i.restaurantId || i.shopId || i.product?.shopId) === effectiveSellerId
    );
  }, [cart, hasMultipleSellers, effectiveSellerId]);

  const activeRestaurant =
    restaurants.find((r) => r.id === effectiveSellerId) ||
    DEMO_RESTAURANTS.find((r) => r.id === effectiveSellerId) ||
    (!hasMultipleSellers ? restaurants.find((r) => r.id === cartRestaurantId) : undefined);
  const activeShop =
    shops.find((s) => s.id === effectiveSellerId) ||
    (!hasMultipleSellers ? shops.find((s) => s.id === cartShopId) : undefined);
  const isShopOrGrocery = !!activeShop || activeSellerCartItems.some((i) => i.itemType === 'PRODUCT');
  const isGrocery =
    isShopOrGrocery &&
    (activeShop?.isGroceryStore ||
      activeShop?.storeType === 'GROCERY' ||
      activeSellerCartItems.some((i) => i.product?.isGrocery));
  const orderCategory: 'FOOD' | 'GROCERY' | 'SHOP' = isGrocery ? 'GROCERY' : (isShopOrGrocery ? 'SHOP' : 'FOOD');

  const activeMerchant = activeShop || activeRestaurant;
  const storeName = activeShop
    ? activeShop.name
    : activeRestaurant
      ? activeRestaurant.name
      : activeSellerCartItems[0]?.shopName || 'Store';
  const storeDeliveryFee = activeShop ? activeShop.deliveryFee : (activeRestaurant ? activeRestaurant.deliveryFee : 2.50);
  const activeCountry = currentLocation?.countryCode || activeShop?.countryCode || activeRestaurant?.countryCode || 'ZA';

  const activeCountryConfig = countryConfigs.find((c) => c.code === activeCountry) || countryConfigs[0];
  const currencySymbol = activeCountryConfig?.currencySymbol || (activeCountry === 'ZA' ? 'R' : activeCountry === 'GB' ? '£' : '$');

  // Fetch authoritative independent payment configuration for this exact merchant
  React.useEffect(() => {
    let active = true;
    const merchantId = activeMerchant?.id;
    if (!merchantId) {
      setSellerPaymentConfig(null);
      setSellerPaymentLoading(false);
      return;
    }
    setSellerPaymentLoading(true);
    fetchMerchantPaymentConfig(merchantId, true)
      .then((remote) => {
        if (!active) return;
        if (remote) {
          setSellerPaymentConfig(remote);
        } else if ((activeMerchant as any)?.paymentSettings) {
          // Graceful hydration only from THIS merchant's legacy settings (never fake/global accounts)
          setSellerPaymentConfig(
            normalizeMerchantPaymentConfig((activeMerchant as any).paymentSettings, {
              merchantId,
              merchantType: activeShop ? 'SHOP' : 'RESTAURANT',
              ownerId: (activeMerchant as any)?.ownerId || '',
              merchantName: storeName,
              currency: activeCountryConfig?.currencyCode || 'ZAR',
              whatsapp:
                (activeMerchant as any)?.paymentSettings?.whatsapp ||
                (activeMerchant as any)?.orderWhatsapp ||
                (activeMerchant as any)?.whatsapp ||
                '',
            })
          );
        } else {
          setSellerPaymentConfig(null);
        }
      })
      .catch(() => {
        if (active) setSellerPaymentConfig(null);
      })
      .finally(() => {
        if (active) setSellerPaymentLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeMerchant?.id, activeShop, storeName, activeCountryConfig?.currencyCode]);

  const sellerEnabledEntries = useMemo(
    () => getEnabledPaymentMethodEntries(sellerPaymentConfig),
    [sellerPaymentConfig]
  );

  const selectedSellerEntry: EnabledPaymentMethodEntry | undefined = useMemo(
    () => sellerEnabledEntries.find((e) => e.id === paymentProviderId),
    [sellerEnabledEntries, paymentProviderId]
  );

  const verifiedSellerWhatsapp = useMemo(
    () =>
      sanitizeSellerWhatsapp(
        sellerPaymentConfig?.whatsapp ||
          (activeMerchant as any)?.paymentSettings?.whatsapp ||
          (activeMerchant as any)?.orderWhatsapp ||
          (activeMerchant as any)?.whatsapp ||
          (activeMerchant as any)?.phone
      ),
    [sellerPaymentConfig?.whatsapp, activeMerchant]
  );

  const userWallet = useMemo(() => {
    return walletService.getWallet(user?.uid || 'current-user');
  }, [user]);

  if (!cart || cart.length === 0) {
    setActiveTab(isGrocery ? 'groceries' : (isShopOrGrocery ? 'shop' : 'food'));
    return null;
  }

  // Verify delivery availability for current location
  const deliveryAvailability = useMemo(() => {
    if (!activeMerchant) return { isDeliverable: true, canPickup: true, reason: undefined, matchedArea: undefined };

    const merchantServiceAreas = serviceAreas.filter(a => a.businessId === activeMerchant.id);
    return verifyBusinessDeliveryAvailability(
      {
        id: activeMerchant.id,
        name: activeMerchant.name,
        status: 'APPROVED',
        isOpen: true,
        countryCode: activeMerchant.countryCode || activeCountry,
        serviceAreas: merchantServiceAreas,
        location: (activeMerchant as any).location
      },
      currentLocation,
      'DELIVERY'
    );
  }, [activeMerchant, serviceAreas, currentLocation, activeCountry]);

  const rawSubtotal = activeSellerCartItems.reduce((sum, item) => sum + item.itemTotal, 0);

  // Dynamic delivery fee calculation
  const deliveryFeeCalculation = useMemo(() => {
    return calculateDeliveryFee({
      customerLocation: currentLocation,
      businessLocation: (activeMerchant as any)?.location,
      orderType: 'DELIVERY',
      orderSubtotal: rawSubtotal,
      businessDeliveryFee: storeDeliveryFee,
      matchedServiceArea: deliveryAvailability.matchedArea
    });
  }, [currentLocation, activeMerchant, rawSubtotal, storeDeliveryFee, deliveryAvailability]);

  const realDeliveryFee = deliveryFeeCalculation.available ? deliveryFeeCalculation.fee : storeDeliveryFee;

  // Get dynamic payment providers
  const allProvidersForCountry = useMemo(() => {
    return getAvailableProvidersForCountry(activeCountry);
  }, [activeCountry]);
  
  // Filter by what the store/restaurant accepts, ensuring direct transfer & cash remain available
  const acceptedMethods = activeShop?.paymentSettings?.acceptedMethods || activeRestaurant?.paymentSettings?.acceptedMethods;

  // Allow Cash on Delivery, manual merchant transfer proof, and any server-configured online gateway (e.g. Chapa)
  const isProviderSelectable = React.useCallback(
    (provider: PaymentProvider): boolean => {
      if (provider.type === 'CASH' || provider.id === 'cash_on_delivery' || provider.requiresProof) {
        return true;
      }
      return Boolean(serverPaymentCatalog[provider.id]?.configured);
    },
    [serverPaymentCatalog]
  );

  const hasConfiguredOnlineGateway = useMemo(
    () => Object.values(serverPaymentCatalog).some((entry) => entry.kind === 'ONLINE_GATEWAY' && entry.configured),
    [serverPaymentCatalog]
  );
  const isChapaConfigured = Boolean(serverPaymentCatalog['chapa']?.configured);

  // Only server-configured online gateways (merchant direct methods come strictly from sellerEnabledEntries)
  const configuredOnlineProviders = useMemo(() => {
    return allProvidersForCountry.filter(
      (p) =>
        !p.requiresProof &&
        p.type !== 'CASH' &&
        p.id !== 'cash_on_delivery' &&
        Boolean(serverPaymentCatalog[p.id]?.configured)
    );
  }, [allProvidersForCountry, serverPaymentCatalog]);

  const availableProviders = configuredOnlineProviders;

  // Auto-select the seller's first configured method (or configured online gateway) when loaded
  React.useEffect(() => {
    if (paymentProviderId === 'wallet' || paymentProviderId === 'bnpl') return;
    const isSelectedSellerMethod = sellerEnabledEntries.some((e) => e.id === paymentProviderId);
    const isSelectedOnlineGateway = configuredOnlineProviders.some((p) => p.id === paymentProviderId);
    if (isSelectedSellerMethod || isSelectedOnlineGateway) return;

    if (sellerEnabledEntries.length > 0) {
      setPaymentProviderId(sellerEnabledEntries[0].id);
    } else if (configuredOnlineProviders.length > 0) {
      setPaymentProviderId(configuredOnlineProviders[0].id);
    }
  }, [sellerEnabledEntries, configuredOnlineProviders, paymentProviderId]);

  const selectedProvider = configuredOnlineProviders.find(p => p.id === paymentProviderId);
  const selectedConfig = acceptedMethods?.find(m => m.providerId === paymentProviderId);

  // Recalculate order pricing via promotionService (Requirement 20: Backend must recalculate and verify all totals)
  const discountsCalculation = useMemo(() => {
    return promotionService.calculateOrderDiscounts({
      subtotal: rawSubtotal,
      deliveryFee: realDeliveryFee,
      platformFee: 1.50,
      businessType: isGrocery ? 'GROCERY' : (isShopOrGrocery ? 'SHOP' : 'RESTAURANT'),
      businessId: activeShop?.id || activeRestaurant?.id,
      countryCode: activeCountry,
      couponCode: appliedCouponCode || undefined,
      userId: user?.uid
    });
  }, [rawSubtotal, realDeliveryFee, isGrocery, isShopOrGrocery, activeShop, activeRestaurant, activeCountry, appliedCouponCode, user]);

  const handleApplyCoupon = () => {
    setCouponMessage(null);
    if (!couponInput.trim()) return;

    const validation = promotionService.validateCoupon(couponInput, {
      userId: user?.uid,
      subtotal: rawSubtotal,
      businessType: isGrocery ? 'GROCERY' : (isShopOrGrocery ? 'SHOP' : 'RESTAURANT'),
      businessId: activeShop?.id || activeRestaurant?.id,
      countryCode: activeCountry
    });

    if (validation.valid && validation.coupon) {
      setAppliedCouponCode(validation.coupon.code);
      setCouponMessage({ 
        text: `Coupon "${validation.coupon.code}" applied successfully!`, 
        isError: false 
      });
      setCouponInput('');
    } else {
      setCouponMessage({ 
        text: validation.error || 'Invalid coupon code.', 
        isError: true 
      });
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCouponCode(null);
    setCouponMessage(null);
  };

  const handleSelectCustomerAddress = (addr: CustomerAddress) => {
    setLocation({
      countryCode: addr.countryCode,
      country: addr.country,
      region: addr.region,
      city: addr.city,
      district: addr.district || addr.suburb,
      suburb: addr.suburb || addr.district,
      address: addr.street,
      addressLine1: addr.street,
      buildingUnit: addr.buildingUnit,
      postalCode: addr.postalCode,
      instructions: addr.instructions,
      coordinates: addr.latitude && addr.longitude ? { lat: addr.latitude, lng: addr.longitude } : undefined,
      latitude: addr.latitude,
      longitude: addr.longitude,
      activeCountry: addr.country,
      activeRegion: addr.region,
      activeCity: addr.city,
      activeDistrict: addr.district || addr.suburb,
      activePostalCode: addr.postalCode
    });
    setIsAddressDropdownOpen(false);
  };

  const handleWhatsAppOrder = () => {
    const itemsSummary = activeSellerCartItems.map(i => {
      const itemName = i.product ? i.product.name : (i.menuItem ? i.menuItem.name : 'Store Item');
      return `${i.quantity}x ${itemName}`;
    }).join(', ');
    const orderNumber = `WA-${Date.now().toString().slice(-6)}`;
    const dest = currentLocation ? `${currentLocation.address || currentLocation.addressLine1 || ''}, ${currentLocation.city}, ${currentLocation.country || currentLocation.countryCode || ''}` : 'Customer delivery address';
    const message =
      buildOrderPaymentWhatsappMessage({
        merchantName: storeName,
        customerName: user?.displayName || guestName.trim() || 'App Store Customer',
        orderNumber,
        itemSummary: itemsSummary || 'Store Order',
        paymentMethodLabel: selectedSellerEntry?.label || 'Direct WhatsApp Order',
        paymentReference: paymentReference.trim() || 'Will send slip here',
        orderAmount: `${currencySymbol}${discountsCalculation.finalTotal.toFixed(2)}`,
      }) + `\nDelivery Address: ${dest}`;

    if (!verifiedSellerWhatsapp) {
      setErrorMsg(`${storeName} has not added a WhatsApp number yet. Please use one of their saved payment methods below.`);
      return;
    }
    const waUrl = buildSafeWhatsAppUrl(verifiedSellerWhatsapp, message);
    if (!waUrl) {
      setErrorMsg(`${storeName} has not added a valid WhatsApp number yet.`);
      return;
    }

    const orderId = 'ORD-WA-' + Math.random().toString(36).substr(2, 8).toUpperCase();
    const resolvedOwnerId = (activeMerchant as any)?.ownerId || sellerPaymentConfig?.ownerId || undefined;
    const newOrder: Order = {
      id: orderId,
      orderNumber,
      customerId: user?.uid || 'guest-whatsapp',
      customerName: user?.displayName || guestName.trim() || 'WhatsApp Customer',
      customerPhone: user?.phone || guestPhone.trim() || '',
      restaurantId: activeRestaurant?.id,
      restaurantName: activeRestaurant?.name,
      shopId: activeShop?.id,
      shopName: activeShop?.name,
      merchantOwnerId: resolvedOwnerId,
      orderCategory,
      status: 'NEW',
      orderType: 'DELIVERY',
      items: activeSellerCartItems,
      subtotal: discountsCalculation.subtotal,
      deliveryFee: discountsCalculation.deliveryFee,
      platformFee: discountsCalculation.platformFee,
      discount: discountsCalculation.totalDiscount,
      totalAmount: discountsCalculation.finalTotal,
      currency: currencySymbol,
      deliveryAddress: currentLocation || undefined,
      paymentMethod: selectedSellerEntry?.id || 'whatsapp_direct',
      paymentReference: paymentReference.trim() || undefined,
      paymentProofUrl: paymentProofUrl || undefined,
      paymentStatus: 'AWAITING_PAYMENT',
      createdAt: Date.now()
    };
    addOrder(newOrder, { skipRemoteWrite: Boolean(auth.currentUser) });

    if (auth.currentUser) {
      try {
        const orderDocRef = doc(db, 'orders', orderId);
        setDoc(
          orderDocRef,
          { ...newOrder, customerId: auth.currentUser.uid, createdAt: Date.now() },
          { merge: true }
        ).catch(() => {});
        if (resolvedOwnerId) {
          void writeMarketplaceNotification({
            recipientUid: resolvedOwnerId,
            role: activeShop ? 'seller' : 'restaurant',
            type: 'NEW_ORDER',
            title: `New Order #${newOrder.orderNumber}`,
            message: `${newOrder.customerName} placed a ${orderCategory.toLowerCase()} order (${currencySymbol}${newOrder.totalAmount.toFixed(2)}) for ${itemsSummary}.`,
            relatedEntityType: 'ORDER',
            relatedEntityId: orderId,
            priority: 'HIGH',
          });
        }
      } catch (e) {}
    }

    if (hasMultipleSellers) {
      activeSellerCartItems.forEach((it) => removeFromCart(it.id));
    } else {
      clearCart();
    }
    setSelectedOrderId(orderId);
    setActiveTab('order_flow');
  };

  const handlePlaceOrder = async () => {
    setErrorMsg(null);
    let orderCustomer = user;
    if (!orderCustomer) {
      const trimmedName = guestName.trim();
      const trimmedPhone = guestPhone.trim();
      if (!trimmedName || !trimmedPhone) {
        setErrorMsg("Please enter your Contact Name & Phone number below to place your order, or Sign In.");
        return;
      }
      orderCustomer = {
        uid: 'cust-' + Date.now().toString(36),
        email: `${trimmedPhone.replace(/[^0-9]/g, '')}@eabay.customer`,
        displayName: trimmedName,
        phone: trimmedPhone,
        role: 'customer' as any,
        createdAt: Date.now()
      };
    }

    if (!deliveryAvailability.isDeliverable) {
      setErrorMsg(deliveryAvailability.reason || "This merchant does not deliver to your selected location. Please change your delivery address.");
      return;
    }

    if (deliveryAvailability.matchedArea?.minOrderAmount && discountsCalculation.subtotal < deliveryAvailability.matchedArea.minOrderAmount) {
      setErrorMsg(`Minimum order amount for this delivery zone is ${currencySymbol}${deliveryAvailability.matchedArea.minOrderAmount.toFixed(2)}.`);
      return;
    }
    
    if (isScheduled && (!scheduledDate || !scheduledTime)) {
      setErrorMsg("Please select both a date and time for your scheduled order.");
      return;
    }
    
    const trimmedRef = paymentReference.trim();

    if (paymentProviderId === 'wallet') {
      if (userWallet.balance < discountsCalculation.finalTotal) {
        setErrorMsg(`Insufficient EABAY Cash balance (${currencySymbol}${userWallet.balance.toFixed(2)}). Your order total is ${currencySymbol}${discountsCalculation.finalTotal.toFixed(2)}. Please top up or choose another payment method.`);
        return;
      }
    } else if (paymentProviderId === 'bnpl') {
      const firstInstallment = discountsCalculation.finalTotal / 4;
      if (userWallet.balance < firstInstallment) {
        setErrorMsg(`1st installment of ${currencySymbol}${firstInstallment.toFixed(2)} is due today. Insufficient wallet balance (${currencySymbol}${userWallet.balance.toFixed(2)}). Please top up.`);
        return;
      }
    } else if (selectedSellerEntry?.requiresProof && !trimmedRef && !paymentProofUrl && !sendSlipViaWhatsapp) {
      setErrorMsg(`Please enter a payment reference, upload your proof for ${selectedSellerEntry.label}, or tick "Send proof via WhatsApp after placing order".`);
      return;
    } else if (!selectedSellerEntry && !selectedProvider && paymentProviderId !== 'wallet' && paymentProviderId !== 'bnpl') {
      setErrorMsg(`This seller has not configured payment methods yet. Please wait for ${storeName} to complete Payment Settings.`);
      return;
    }

    const currentCurrencyCode = activeCountryConfig?.currencyCode || (activeCountry === 'ET' ? 'ETB' : activeCountry === 'KE' ? 'KES' : activeCountry === 'NG' ? 'NGN' : activeCountry === 'ZA' ? 'ZAR' : 'USD');

    if (selectedProvider && paymentProviderId !== 'wallet' && paymentProviderId !== 'bnpl') {
      const shouldValidateTextRef =
        selectedProvider.requiresProof &&
        !paymentProofUrl &&
        !sendSlipViaWhatsapp &&
        Boolean(trimmedRef);

      if (shouldValidateTextRef) {
        if (selectedProvider.type === 'KAZANG' || selectedProvider.id === '1voucher' || selectedProvider.id === 'flash') {
          const validation = validatePayment(
            selectedProvider.type,
            {
              paymentReference: trimmedRef,
              receiptNumber: trimmedRef,
              voucherPin: /^\d+$/.test(trimmedRef.replace(/[\s-]/g, '')) ? trimmedRef : undefined,
              orderTotal: discountsCalculation.finalTotal,
              currency: currentCurrencyCode
            },
            activeCountry
          );
          if (!validation.isValid) {
            const firstError = Object.values(validation.errors)[0] || validation.message || 'Please check your voucher or payment reference.';
            setErrorMsg(firstError);
            return;
          }
        } else if (trimmedRef.length < 3) {
          setErrorMsg('Please enter a valid transfer reference (at least 3 characters), upload a slip, or choose WhatsApp slip confirmation.');
          return;
        }
      } else if (!selectedProvider.requiresProof) {
        const validation = validatePayment(
          selectedProvider.type,
          {
            paymentReference: trimmedRef,
            orderTotal: discountsCalculation.finalTotal,
            currency: currentCurrencyCode
          },
          activeCountry
        );
        if (!validation.isValid && selectedProvider.type === 'CASH') {
          const firstError = Object.values(validation.errors)[0] || validation.message || 'Please check your cash order details.';
          setErrorMsg(firstError);
          return;
        }
      }
    }

    const isWalletOrBnpl = paymentProviderId === 'wallet' || paymentProviderId === 'bnpl';
    const isCashOnDelivery = paymentProviderId === 'cash' || selectedProvider?.type === 'CASH' || paymentProviderId === 'cash_on_delivery';
    const isManualProof = Boolean(selectedSellerEntry?.requiresProof);
    const isOnlineGateway = !isWalletOrBnpl && !isCashOnDelivery && !isManualProof && Boolean(selectedProvider);

    if (isWalletOrBnpl && !auth.currentUser) {
      setErrorMsg('Please sign in to pay with EABAY Cash Wallet or EABAY Flex.');
      setAuthModalOpen(true);
      return;
    }

    if (isOnlineGateway && !auth.currentUser) {
      setErrorMsg('Please sign in to use an online payment gateway, or select Cash on Delivery / Manual Bank Transfer.');
      setAuthModalOpen(true);
      return;
    }

    setIsProcessing(true);

    try {
      // Backend delivery eligibility verification ping
      const verifyRes = await fetch('/api/delivery/verify-eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: activeMerchant?.id,
          businessLocation: (activeMerchant as any)?.location,
          customerLocation: currentLocation,
          countryCode: activeCountry
        })
      });

      if (verifyRes.ok) {
        const verifyData = await verifyRes.json();
        if (verifyData.success && !verifyData.eligible) {
          setIsProcessing(false);
          setErrorMsg(verifyData.reason || "This merchant does not deliver to your selected location.");
          return;
        }
      }
    } catch (e) {
      console.warn("Backend delivery verification ping:", e);
    }

    const orderId = 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    let authoritativeSubtotal = discountsCalculation.subtotal;
    let authoritativeDeliveryFee = discountsCalculation.deliveryFee;
    let authoritativePlatformFee = discountsCalculation.platformFee;
    let authoritativeDiscount = discountsCalculation.totalDiscount;
    let authoritativeTotal = discountsCalculation.finalTotal;
    let onlineReference: string | undefined;
    let onlineAuthorizationUrl: string | undefined;

    if (auth.currentUser) {
      try {
        const headers = await getAuthHeaders();
        const orderRes = await fetch('/api/orders', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            orderId,
            orderCollection: 'orders',
            restaurantId: activeRestaurant?.id,
            shopId: activeShop?.id,
            orderType: 'DELIVERY',
            orderCategory,
            items: cart,
            deliveryAddress: currentLocation || undefined,
            couponCode: appliedCouponCode || undefined,
          }),
        });
        const orderData = await orderRes.json().catch(() => ({}));
        if (orderRes.ok && orderData.success) {
          authoritativeSubtotal = Number(orderData.subtotal ?? authoritativeSubtotal);
          authoritativeDeliveryFee = Number(orderData.deliveryFee ?? authoritativeDeliveryFee);
          authoritativePlatformFee = Number(orderData.platformFee ?? authoritativePlatformFee);
          authoritativeDiscount = Number(orderData.discount ?? authoritativeDiscount);
          authoritativeTotal = Number(orderData.totalAmount ?? authoritativeTotal);
        } else if (isOnlineGateway) {
          setIsProcessing(false);
          setErrorMsg(
            orderData.error ||
              orderData.message ||
              'Unable to verify order items and pricing on the server. Please refresh and try again.'
          );
          return;
        }
      } catch {
        if (isOnlineGateway) {
          setIsProcessing(false);
          setErrorMsg('Unable to reach order verification server. Order was not placed.');
          return;
        }
      }
    }

    if (isOnlineGateway) {
      try {
        const headers = await getAuthHeaders();
        const callbackUrl =
          typeof window !== 'undefined' ? `${window.location.origin}/checkout/callback` : undefined;
        const initRes = await fetch('/api/payments/initialize', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            gateway: paymentProviderId,
            orderId,
            orderCollection: 'orders',
            couponCode: appliedCouponCode || undefined,
            customerEmail: auth.currentUser?.email || orderCustomer.email,
            customerName: orderCustomer.displayName,
            customerPhone: orderCustomer.phone,
            callbackUrl,
          })
        });
        const initData = await initRes.json().catch(() => ({}));
        if (!initRes.ok) {
          setIsProcessing(false);
          setErrorMsg(
            initData.message ||
              initData.error ||
              `${selectedProvider?.name || 'Selected payment provider'} is not configured yet. Please select Cash on Delivery or Manual Bank Transfer.`
          );
          return;
        }
        if (initData.pricingBreakdown) {
          authoritativeSubtotal = Number(initData.pricingBreakdown.subtotal ?? authoritativeSubtotal);
          authoritativeDeliveryFee = Number(initData.pricingBreakdown.deliveryFee ?? authoritativeDeliveryFee);
          authoritativePlatformFee = Number(initData.pricingBreakdown.platformFee ?? authoritativePlatformFee);
          authoritativeDiscount = Number(initData.pricingBreakdown.discount ?? authoritativeDiscount);
          authoritativeTotal = Number(initData.pricingBreakdown.totalAmount ?? authoritativeTotal);
        }
        onlineReference = initData.reference || initData.transactionId;
        onlineAuthorizationUrl = initData.authorizationUrl || initData.redirectUrl;
      } catch {
        setIsProcessing(false);
        setErrorMsg('Unable to reach payment verification server. Order was not placed.');
        return;
      }
    }

    const derivedPaymentStatus: Order['paymentStatus'] = isCashOnDelivery
      ? 'AWAITING_PAYMENT'
      : isOnlineGateway
      ? 'PAYMENT_REQUIRED'
      : (trimmedRef || paymentProofUrl)
      ? 'PAYMENT_REFERENCE_SUBMITTED'
      : sendSlipViaWhatsapp
      ? 'AWAITING_SELLER_VERIFICATION'
      : 'AWAITING_PAYMENT';

    const newOrder: Order = {
      id: orderId,
      orderNumber: `EAB-2026-${Math.floor(Math.random() * 100000).toString().padStart(6, '0')}`,
      customerId: auth.currentUser?.uid || orderCustomer.uid,
      customerName: orderCustomer.displayName,
      customerPhone: orderCustomer.phone,
      restaurantId: activeRestaurant?.id,
      restaurantName: activeRestaurant?.name,
      shopId: activeShop?.id,
      shopName: activeShop?.name,
      merchantOwnerId: (activeMerchant as any)?.ownerId || sellerPaymentConfig?.ownerId || undefined,
      orderCategory,
      status: 'NEW',
      orderType: 'DELIVERY',
      items: activeSellerCartItems,
      subtotal: authoritativeSubtotal,
      deliveryFee: authoritativeDeliveryFee,
      platformFee: authoritativePlatformFee,
      discount: authoritativeDiscount,
      totalAmount: authoritativeTotal,
      currency: currencySymbol,
      deliveryAddress: currentLocation || undefined,
      paymentMethod: paymentProviderId,
      paymentStatus: derivedPaymentStatus,
      paymentReference: paymentProviderId === 'wallet'
        ? `WALLET-${Date.now().toString().slice(-6)}`
        : paymentProviderId === 'bnpl'
        ? `BNPL-${Date.now().toString().slice(-6)}`
        : (onlineReference || trimmedRef || (sendSlipViaWhatsapp ? 'WHATSAPP-SLIP' : undefined)),
      paymentProofUrl: paymentProofUrl || undefined,
      createdAt: Date.now(),
      isScheduled,
      pickupTime: isScheduled ? `${scheduledDate} ${scheduledTime}` : undefined
    };

    // If paid via EABAY Wallet or BNPL
    if (paymentProviderId === 'wallet' && user) {
      walletService.charge({
        userId: user.uid,
        amount: authoritativeTotal,
        description: `Order payment for ${newOrder.orderNumber} (${storeName})`,
        orderId: newOrder.orderNumber
      });
    } else if (paymentProviderId === 'bnpl' && user) {
      const firstInstallment = Math.round((authoritativeTotal / 4) * 100) / 100;
      walletService.charge({
        userId: user.uid,
        amount: firstInstallment,
        description: `BNPL 1st Installment (1/4) for ${newOrder.orderNumber}`,
        orderId: newOrder.orderNumber
      });
      walletPlusService.createBnplOrder({
        orderNumber: newOrder.orderNumber,
        merchantName: storeName,
        totalAmount: authoritativeTotal,
        currency: currencySymbol
      });
    }

    // If user opted to round up spare change into high-yield stash
    if (enableRoundup) {
      const roundupDiff = Math.max(0, Math.ceil(authoritativeTotal / 10) * 10 - authoritativeTotal);
      if (roundupDiff > 0) {
        walletPlusService.depositToStash(roundupDiff);
      }
    }

    // Record coupon and promotion usage
    promotionService.recordOrderUsage(
      orderId,
      auth.currentUser?.uid || orderCustomer.uid,
      appliedCouponCode || undefined,
      discountsCalculation.appliedPromotion?.id,
      authoritativeDiscount
    );

    addOrder(newOrder, { skipRemoteWrite: Boolean(auth.currentUser) });

    // Trigger authenticated WhatsApp Business notification
    whatsAppBusinessService.sendOrderUpdateNotification(newOrder);

    // Persist order to Firestore database & notify seller in real time (single authoritative write)
    if (auth.currentUser) {
      try {
        const orderDocRef = doc(db, 'orders', orderId);
        await setDoc(orderDocRef, {
          ...newOrder,
          customerId: auth.currentUser.uid,
          createdAt: newOrder.createdAt || Date.now()
        }, { merge: true });
        if (newOrder.merchantOwnerId) {
          const itemNames = activeSellerCartItems
            .map((i) => `${i.quantity}x ${i.product?.name || i.menuItem?.name || 'Item'}`)
            .join(', ');
          void writeMarketplaceNotification({
            recipientUid: newOrder.merchantOwnerId,
            role: activeShop ? 'seller' : 'restaurant',
            type: newOrder.paymentProofUrl || trimmedRef ? 'PAYMENT_PROOF_SUBMITTED' : 'NEW_ORDER',
            title: `New Order #${newOrder.orderNumber}`,
            message: `${newOrder.customerName} ordered ${itemNames} (${currencySymbol}${authoritativeTotal.toFixed(2)}).${trimmedRef ? ` Ref: ${trimmedRef}` : ''}${newOrder.paymentProofUrl ? ' Payment proof attached.' : ''}`,
            relatedEntityType: 'ORDER',
            relatedEntityId: orderId,
            priority: 'HIGH',
          });
        }
      } catch (err) {
        console.warn('Firestore order write warning:', err);
      }
    }

    if (hasMultipleSellers) {
      activeSellerCartItems.forEach((it) => removeFromCart(it.id));
    } else {
      clearCart();
    }
    setSelectedOrderId(orderId);
    setIsProcessing(false);

    if (onlineAuthorizationUrl && typeof window !== 'undefined') {
      try {
        const parsedCheckout = new URL(onlineAuthorizationUrl);
        if (parsedCheckout.protocol === 'https:' || parsedCheckout.protocol === 'http:') {
          window.location.assign(parsedCheckout.toString());
          return;
        }
      } catch {
        // fallback to order tracking screen if URL is malformed
      }
    }

    setGiveawayModalOpen(true);
    setActiveTab('order_flow');
  };

  return (
    <div className="pb-32 bg-slate-50 min-h-screen animate-in slide-in-from-right duration-300">
      <div className="bg-white sticky top-0 z-30 border-b border-slate-100 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveTab('cart')} className="p-2 hover:bg-slate-100 rounded-full transition-colors -ml-2">
            <ArrowLeft className="w-6 h-6 text-slate-900" />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-900 leading-tight">{t('food.checkout')}</h2>
            <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Store className="w-3 h-3 text-emerald-600" />
              {storeName} • {orderCategory}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-4 space-y-6 pt-6">
        
        {/* Customer Contact Details (Allows fast ordering without login barrier) */}
        {!user && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-sm">Delivery Recipient Contact</h3>
                <p className="text-xs text-slate-500 font-medium">For rider communication & delivery confirmation</p>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="text-xs font-black text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors"
              >
                Sign In
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Your Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Samuel Bekele"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Delivery Mobile Phone</label>
                <input
                  type="tel"
                  placeholder={activeCountry === 'ET' ? '091 123 4567' : activeCountry === 'KE' ? '0712 345678' : '082 123 4567'}
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 text-sm font-medium focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Delivery Address Card with Global Location System Integration */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-slate-900">Delivery Address</h3>
                  {currentLocation && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600">
                      {currentLocation.countryCode}
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-slate-700 mt-1">
                  {currentLocation ? (
                    `${currentLocation.addressLine1 || currentLocation.address || ''}${currentLocation.district || currentLocation.suburb ? ', ' + (currentLocation.district || currentLocation.suburb) : ''}, ${currentLocation.city}, ${currentLocation.country || currentLocation.countryCode}`
                  ) : (
                    'No delivery address specified'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={() => requestCheckoutGps()}
                disabled={isCheckoutGpsLoading}
                className="text-xs font-black px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl transition-colors flex items-center gap-1 border border-emerald-200 cursor-pointer disabled:opacity-50"
                title="Detect precise GPS coordinates for delivery"
              >
                <Navigation className={`w-3.5 h-3.5 ${isCheckoutGpsLoading ? 'animate-spin' : ''}`} />
                <span>{isCheckoutGpsLoading ? 'Locating...' : 'Use GPS'}</span>
              </button>
              <button 
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="text-xs font-black px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                Change
              </button>
            </div>
          </div>

          {checkoutGpsError && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{checkoutGpsError.message}</span>
            </div>
          )}

          {/* Saved Address Quick Selector */}
          {customerAddresses.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsAddressDropdownOpen(!isAddressDropdownOpen)}
                  className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Bookmark className="w-3.5 h-3.5 text-slate-400" />
                    Select from {customerAddresses.length} saved addresses
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isAddressDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isAddressDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-20 space-y-1 animate-in fade-in">
                    {customerAddresses.map(addr => {
                      const isSelected = currentLocation?.city === addr.city && 
                        (currentLocation?.district === addr.district || currentLocation?.address === addr.street);
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => handleSelectCustomerAddress(addr)}
                          className={`w-full p-2.5 rounded-xl text-left text-xs font-medium flex items-center justify-between transition-colors ${
                            isSelected ? 'bg-emerald-50 text-emerald-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {addr.label === 'HOME' ? <Home className="w-3.5 h-3.5 text-slate-500" /> : 
                             addr.label === 'WORK' ? <Briefcase className="w-3.5 h-3.5 text-slate-500" /> : 
                             <Bookmark className="w-3.5 h-3.5 text-slate-500" />}
                            <div>
                              <span className="font-bold block">{addr.label} — {addr.recipientName}</span>
                              <span className="text-[11px] text-slate-500">{addr.street}, {addr.city}</span>
                            </div>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Delivery Availability Warning or Confirmation Banner */}
          {!deliveryAvailability.isDeliverable ? (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs font-medium flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Delivery Unavailable to this Location</span>
                <span>{deliveryAvailability.reason || "This store does not deliver to your current destination. Please change your address or choose a store in your area."}</span>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50/60 border border-emerald-200/60 rounded-2xl flex items-center justify-between text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Store delivers to your address ({deliveryFeeCalculation.estimatedMinutes || 35} mins)</span>
              </div>
              {deliveryFeeCalculation.distanceKm && (
                <span className="text-[11px] text-emerald-700 font-medium">
                  ~{deliveryFeeCalculation.distanceKm} km away
                </span>
              )}
            </div>
          )}
        </div>

        {/* Order Schedule Selector */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <CalendarClock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 leading-tight">Schedule For Later</h3>
                <p className="text-xs font-medium text-slate-500">Pick a future delivery window</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={isScheduled} 
                onChange={(e) => setIsScheduled(e.target.checked)} 
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          {isScheduled && (
            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-100 animate-in fade-in">
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1 block">Date</label>
                <input 
                  type="date" 
                  value={scheduledDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-medium"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1 block">Time</label>
                <input 
                  type="time" 
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 font-medium"
                />
              </div>
            </div>
          )}
        </div>

        {/* Payment Methods */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <h3 className="font-black text-slate-900 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-600" />
              Payment Method
            </h3>
            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full self-start sm:self-auto">
              {isChapaConfigured
                ? 'Chapa Instant Pay Active (Telebirr / CBE / Card)'
                : hasConfiguredOnlineGateway
                ? 'Online Gateways & COD Active'
                : 'Direct Merchant Transfer & COD Active'}
            </span>
          </div>
          <div className="mb-4 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 font-medium">
            Pay <strong className="text-slate-900">directly to {storeName}</strong> using only the payment methods configured by this seller. Never send money to another seller&apos;s account.
          </div>

          {hasMultipleSellers && (
            <div className="mb-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-medium space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Your cart has items from <strong>{distinctSellerIds.length} different sellers</strong>. Each seller&apos;s order and payment account is kept completely separate — select which seller to check out now:
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {distinctSellerIds.map((sid) => {
                  const sShop = shops.find((s) => s.id === sid);
                  const sRest = restaurants.find((r) => r.id === sid);
                  const label = sShop?.name || sRest?.name || cart.find((c) => (c.restaurantId || c.shopId || c.product?.shopId) === sid)?.shopName || 'Seller';
                  const count = cart.filter((c) => (c.restaurantId || c.shopId || c.product?.shopId) === sid).length;
                  const active = effectiveSellerId === sid;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => setSelectedSellerIdForCheckout(sid)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-amber-300 hover:border-slate-500'
                      }`}
                    >
                      {label} ({count} item{count === 1 ? '' : 's'})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sellerPaymentLoading ? (
            <div className="mb-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs font-bold text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>Loading {storeName}&apos;s saved payment methods...</span>
            </div>
          ) : sellerEnabledEntries.length === 0 ? (
            <div className="mb-4 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-amber-950 text-xs font-medium space-y-1">
              <p className="font-black">No seller payment methods published yet for {storeName}</p>
              <p>
                {storeName} has not enabled Bank Transfer, Shop2Shop, Kazang, Flash/Voucher, or Cash in their Payment Settings yet. EABAY never displays placeholder accounts or platform support numbers as seller payment info.
              </p>
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              {sellerEnabledEntries.map((entry) => {
                const isSelected = paymentProviderId === entry.id;
                return (
                  <label
                    key={entry.id}
                    className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      className="sr-only"
                      checked={isSelected}
                      onChange={() => setPaymentProviderId(entry.id)}
                    />
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-emerald-600' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-black text-sm ${isSelected ? 'text-emerald-950' : 'text-slate-900'}`}>
                          {entry.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                          {storeName}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {entry.id === 'cash'
                          ? 'Pay directly in cash to the seller / courier'
                          : `${entry.secondaryValue ? `${entry.secondaryValue} • ` : ''}Pay directly to ${storeName} and submit proof/reference below`}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          <div className="space-y-3">
            {/* EABAY Cash Wallet (P28) */}
            <label className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${paymentProviderId === 'wallet' ? 'border-emerald-500 bg-emerald-50/60 shadow-xs' : 'border-slate-100 bg-slate-50 hover:border-slate-300'}`}>
              <input 
                type="radio" 
                name="paymentMethod" 
                className="sr-only" 
                checked={paymentProviderId === 'wallet'}
                onChange={() => setPaymentProviderId('wallet')} 
              />
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${paymentProviderId === 'wallet' ? 'border-emerald-600' : 'border-slate-300'}`}>
                {paymentProviderId === 'wallet' && <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full" />}
              </div>
              <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center shadow-xs shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">EABAY Cash Wallet</span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-800">
                        {userWallet.tier} Tier
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      Balance: <strong className="text-emerald-700 font-bold">{currencySymbol}{userWallet.balance.toFixed(2)}</strong> • Earn {Math.floor(discountsCalculation.finalTotal)} Loyalty Pts
                    </span>
                  </div>
                </div>
                {userWallet.balance >= discountsCalculation.finalTotal ? (
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-xl self-start sm:self-center">
                    Instant 1-Click Pay
                  </span>
                ) : (
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2.5 py-1 rounded-xl self-start sm:self-center">
                    Insufficient Balance
                  </span>
                )}
              </div>
            </label>

            {/* EABAY Flex • Pay in 4 (P40 BNPL) */}
            <label className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${paymentProviderId === 'bnpl' ? 'border-indigo-500 bg-indigo-50/60 shadow-xs' : 'border-slate-100 bg-slate-50 hover:border-slate-300'}`}>
              <input 
                type="radio" 
                name="paymentMethod" 
                className="sr-only" 
                checked={paymentProviderId === 'bnpl'}
                onChange={() => setPaymentProviderId('bnpl')} 
              />
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${paymentProviderId === 'bnpl' ? 'border-indigo-600' : 'border-slate-300'}`}>
                {paymentProviderId === 'bnpl' && <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full" />}
              </div>
              <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-800 text-white flex items-center justify-center shadow-xs shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">EABAY Flex • Pay in 4</span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                        0% Interest
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      4 bi-weekly payments of <strong className="text-indigo-900 font-bold">{currencySymbol}{(discountsCalculation.finalTotal / 4).toFixed(2)}</strong> (1st payment today)
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-indigo-800 bg-indigo-100/80 px-2.5 py-1 rounded-xl self-start sm:self-center">
                  Instant Flex Credit
                </span>
              </div>
            </label>

            {/* High-Yield Savings Stash Spare-Change Roundup (P40) */}
            {(() => {
              const roundupDiff = Math.max(0, Math.ceil(discountsCalculation.finalTotal / 10) * 10 - discountsCalculation.finalTotal);
              if (roundupDiff <= 0) return null;
              return (
                <div className="p-4 bg-gradient-to-r from-indigo-50/80 via-purple-50/50 to-emerald-50/80 rounded-2xl border border-indigo-100/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <PiggyBank className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-black text-slate-900 block">
                        Round up to {currencySymbol}{(Math.ceil(discountsCalculation.finalTotal / 10) * 10).toFixed(2)}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Deposit +{currencySymbol}{roundupDiff.toFixed(2)} spare change into your 6.5% APY High-Yield Savings Stash
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableRoundup}
                    onChange={(e) => setEnableRoundup(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 rounded-lg cursor-pointer"
                  />
                </div>
              );
            })()}

            {availableProviders.map((provider) => {
              const isSelected = paymentProviderId === provider.id;

              return (
                <label
                  key={provider.id}
                  className={`flex items-center gap-4 p-4 rounded-2xl border transition-colors ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/40 cursor-pointer'
                      : 'border-slate-100 bg-slate-50 hover:border-slate-300 cursor-pointer'
                  }`}
                >
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    className="sr-only" 
                    checked={isSelected}
                    onChange={() => setPaymentProviderId(provider.id)} 
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-emerald-600' : 'border-slate-300'}`}>
                    {isSelected && <div className="w-2.5 h-2.5 bg-emerald-600 rounded-full" />}
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    {provider.type === 'CASH' ? (
                      <Banknote className={`w-6 h-6 ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`} />
                    ) : (
                      <div className="w-8 h-8 rounded bg-slate-200 flex items-center justify-center shrink-0">
                        <Wallet className={`w-4 h-4 ${isSelected ? 'text-emerald-600' : 'text-slate-500'}`} />
                      </div>
                    )}
                    <div className="flex flex-col flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-bold ${isSelected ? 'text-emerald-950' : 'text-slate-700'}`}>{provider.name}</span>
                        {provider.id === '1voucher' && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider">
                            1Voucher PIN
                          </span>
                        )}
                        {provider.id === 'kazang' && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider">
                            Kazang Terminal
                          </span>
                        )}
                        {provider.id === 'flash' && (
                          <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-900 text-[10px] font-black uppercase tracking-wider">
                            Flash Trader
                          </span>
                        )}
                        {provider.id === 'shop_to_shop' && (
                          <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-black uppercase tracking-wider">
                            Shop to Shop
                          </span>
                        )}
                        {provider.id === 'fnb' && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider">
                            eWallet &amp; EFT
                          </span>
                        )}
                        {provider.id === 'chapa' && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider">
                            Instant Online • ቴሌብር / CBE / Card
                          </span>
                        )}
                        {provider.id === 'flutterwave' && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-100 text-orange-900 text-[10px] font-black uppercase tracking-wider">
                            Instant Online • Card / MoMo
                          </span>
                        )}
                        {provider.id === 'telebirr' && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 text-[10px] font-black uppercase tracking-wider">
                            ቴሌብር Direct
                          </span>
                        )}
                        {provider.id === 'cbe_birr' && (
                          <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-black uppercase tracking-wider">
                            CBE Mobile
                          </span>
                        )}
                        {provider.id === 'mpesa' && (
                          <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-900 text-[10px] font-black uppercase tracking-wider">
                            Lipa na M-Pesa
                          </span>
                        )}
                      </div>
                      {provider.description && <span className="text-[11px] text-slate-500 mt-0.5">{provider.description}</span>}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Payment Giveaway Qualification Banner */}
          <div className="mt-4 p-3.5 bg-gradient-to-r from-amber-500/10 via-yellow-500/15 to-emerald-500/10 rounded-2xl border border-amber-300/40 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                <Gift className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-black text-slate-900 block">Payment Giveaway Qualified!</span>
                <span className="text-[11px] text-slate-600">Completing this order unlocks an instant spin to win up to R1,000 / 5,000 ETB.</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setGiveawayModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] shrink-0 cursor-pointer shadow-xs transition-all"
            >
              Spin to Win
            </button>
          </div>

          {/* Selected Seller Payment Details (Authoritative from Seller's Saved Config Only) */}
          {selectedSellerEntry && (
            <div className="mt-6 p-5 bg-gradient-to-br from-emerald-50 to-teal-50/60 rounded-2xl border border-emerald-200/80 animate-in fade-in slide-in-from-top-2 space-y-4">
              <SellerPaymentDetailsCard
                merchantName={storeName}
                entry={selectedSellerEntry}
                sellerWhatsapp={verifiedSellerWhatsapp}
                whatsappPrefillText={`Hello ${storeName}, I am placing an EABAY order (${currencySymbol}${discountsCalculation.finalTotal.toFixed(2)}) via ${selectedSellerEntry.label}.`}
              />

              {selectedSellerEntry.requiresProof && (

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-black text-slate-800 mb-1 block">
                    Payment Reference / Deposit Slip Number {paymentProofUrl || sendSlipViaWhatsapp ? '(Optional)' : '*'}
                  </label>
                  <input 
                    type="text" 
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="e.g. Bank Ref, Mobile Money Txn ID, or ATM Slip #"
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono font-bold text-sm"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/95 border border-emerald-200/80 cursor-pointer text-xs text-slate-800">
                  <input
                    type="checkbox"
                    checked={sendSlipViaWhatsapp}
                    onChange={(e) => setSendSlipViaWhatsapp(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-emerald-600 rounded"
                  />
                  <span>
                    <strong className="font-black text-emerald-950 block">Transfer directly &amp; send slip on WhatsApp next</strong>
                    <span className="text-[11px] text-slate-600">Place order now and message your receipt screenshot directly to {storeName}&apos;s WhatsApp line.</span>
                  </span>
                </label>

                <div>
                  <label className="text-xs font-black text-slate-800 mb-1 block">
                    Upload Payment Receipt / Transfer Proof (Optional Image or PDF)
                  </label>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer px-4 py-2.5 bg-white hover:bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2 shadow-2xs transition-colors">
                        {isUploadingProof ? <Loader2 className="w-4 h-4 animate-spin text-emerald-600" /> : <Upload className="w-4 h-4 text-emerald-600" />}
                        <span>{isUploadingProof ? 'Uploading Proof...' : (paymentProofUrl ? 'Replace Proof File' : 'Upload Slip / Screenshot / PDF')}</span>
                        <input
                          type="file"
                          accept=".pdf,image/jpeg,image/png,image/webp"
                          onChange={handlePaymentProofUpload}
                          className="hidden"
                          disabled={isUploadingProof}
                        />
                      </label>
                      {paymentProofUrl && (
                        <button
                          type="button"
                          onClick={async () => {
                            await cloudStorageService.deleteFile(paymentProofUrl);
                            setPaymentProofUrl('');
                            setPaymentProofName('');
                          }}
                          className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-black transition-colors"
                        >
                          Remove Receipt
                        </button>
                      )}
                    </div>
                    <StorageUploadStatus
                      uploading={isUploadingProof}
                      progress={proofUploadProgress}
                      label="Securing payment receipt in private storage..."
                      error={proofUploadError}
                    />
                    {paymentProofUrl && (
                      <ProtectedFilePreview
                        fileUrl={paymentProofUrl}
                        filename={paymentProofName || 'Payment Receipt'}
                        label="Private Payment Receipt"
                        compact
                      />
                    )}
                  </div>
                </div>
                
                <div className="flex items-start gap-2.5 bg-white/95 p-3 rounded-xl border border-emerald-100 text-xs text-emerald-950 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p>
                    After placing your order, you can send your payment slip/screenshot directly to {storeName}&apos;s WhatsApp to confirm and start preparation.
                  </p>
                </div>
              </div>
              )}
            </div>
          )}
        </div>

        {/* Promotions & Coupons Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900 flex items-center gap-2">
              <Tag className="w-5 h-5 text-emerald-600" />
              <span>Offers & Promo Codes</span>
            </h3>
            {appliedCouponCode && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                Coupon Active
              </span>
            )}
          </div>

          {appliedCouponCode ? (
            <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <div>
                  <span className="font-mono font-black text-emerald-950 text-sm">{appliedCouponCode}</span>
                  <span className="text-xs text-emerald-700 block font-semibold">
                    Saved {currencySymbol}{discountsCalculation.couponDiscount.toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                onClick={handleRemoveCoupon}
                className="p-1.5 hover:bg-emerald-100 rounded-full text-emerald-700 transition-colors"
                title="Remove coupon"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code (e.g. EABAY10, WELCOME20)"
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value.toUpperCase())}
                  className="flex-1 p-3 rounded-xl border border-slate-200 uppercase font-mono text-sm font-bold outline-none focus:border-emerald-500"
                />
                <button
                  onClick={handleApplyCoupon}
                  className="px-5 py-3 rounded-xl bg-slate-900 text-white font-black text-xs hover:bg-slate-800 transition-colors"
                >
                  Apply
                </button>
              </div>

              {/* Quick suggestions */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-400 font-semibold">Try:</span>
                {['EABAY10', 'WELCOME20', 'FREESHIP'].map(code => (
                  <button
                    key={code}
                    onClick={() => {
                      setCouponInput(code);
                    }}
                    className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition-colors border border-slate-200"
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          )}

          {couponMessage && (
            <p className={`text-xs font-bold p-2.5 rounded-xl border ${
              couponMessage.isError 
                ? 'bg-red-50 text-red-600 border-red-200' 
                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}>
              {couponMessage.text}
            </p>
          )}

          {discountsCalculation.appliedPromotion && (
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-700 font-bold">
                <Percent className="w-4 h-4 text-emerald-600" />
                <span>Store Promo: {discountsCalculation.appliedPromotion.title}</span>
              </div>
              <span className="font-black text-emerald-600">
                -{currencySymbol}{discountsCalculation.promotionDiscount.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* Order Summary Breakdown Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-3 text-sm">
          <h3 className="font-black text-slate-900 pb-2 border-b border-slate-100">
            Order Summary
          </h3>

          <div className="flex justify-between text-slate-600 font-medium">
            <span>Subtotal ({cart.reduce((c, i) => c + i.quantity, 0)} items)</span>
            <span className="font-bold text-slate-900">{currencySymbol}{discountsCalculation.subtotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between text-slate-600 font-medium">
            <span>Delivery Fee</span>
            {discountsCalculation.freeDeliveryApplied ? (
              <span className="font-bold text-emerald-600 flex items-center gap-1">
                <span className="line-through text-slate-400 font-normal">{currencySymbol}{storeDeliveryFee.toFixed(2)}</span>
                FREE
              </span>
            ) : (
              <span className="font-bold text-slate-900">{currencySymbol}{discountsCalculation.deliveryFee.toFixed(2)}</span>
            )}
          </div>

          <div className="flex justify-between text-slate-600 font-medium">
            <span>Service & Platform Fee</span>
            <span className="font-bold text-slate-900">{currencySymbol}{discountsCalculation.platformFee.toFixed(2)}</span>
          </div>

          {discountsCalculation.promotionDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 font-bold">
              <span>Store Promotion Discount</span>
              <span>-{currencySymbol}{discountsCalculation.promotionDiscount.toFixed(2)}</span>
            </div>
          )}

          {discountsCalculation.couponDiscount > 0 && (
            <div className="flex justify-between text-emerald-600 font-bold">
              <span>Coupon Discount ({appliedCouponCode})</span>
              <span>-{currencySymbol}{discountsCalculation.couponDiscount.toFixed(2)}</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-base font-black text-slate-900">
            <span>Total Payable</span>
            <span className="text-xl text-emerald-600">{currencySymbol}{discountsCalculation.finalTotal.toFixed(2)}</span>
          </div>
        </div>

      </div>

      {/* Floating Place Order Bar */}
      <div className="fixed bottom-[80px] lg:bottom-4 left-0 w-full px-4 z-40">
        <div className="max-w-3xl mx-auto">
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-bold animate-in fade-in slide-in-from-bottom-2 shadow-lg flex items-center justify-between">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="text-red-400 hover:text-red-600 text-lg leading-none">&times;</button>
            </div>
          )}
          <div className="flex flex-col gap-2.5">
            {/* Primary First Option: Standard In-App Ordering */}
            <button 
              id="checkout-place-order-btn"
              onClick={handlePlaceOrder}
              disabled={isProcessing}
              className="w-full flex items-center justify-between p-4 sm:p-4.5 rounded-2xl font-black shadow-xl bg-[#0F172A] hover:bg-slate-800 text-white transition-all disabled:opacity-70 active:scale-98 cursor-pointer border border-slate-700/60"
            >
              <div className="flex items-center gap-2.5">
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="text-base font-black">Placing Order...</span>
                  </>
                ) : (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-base font-black">Place Order • In-App</span>
                  </>
                )}
              </div>
              <span className="text-lg font-black text-emerald-400">{currencySymbol}{discountsCalculation.finalTotal.toFixed(2)}</span>
            </button>

            {/* Secondary Option: Direct WhatsApp Order */}
            <button
              type="button"
              onClick={handleWhatsAppOrder}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-black text-xs sm:text-sm bg-green-500/15 hover:bg-green-500/25 text-green-700 border border-green-500/30 transition-all active:scale-98 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-green-600 shrink-0" />
              <span>Order via WhatsApp directly with {storeName}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
