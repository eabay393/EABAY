import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, ShieldCheck, Lock, CreditCard, Wallet, Smartphone, Landmark, Banknote,
  CheckCircle2, ArrowRight, Sparkles, MessageSquare, Phone, User, 
  MapPin, Printer, RefreshCw, Download, ExternalLink, AlertCircle, 
  Check, Gift, Clock, Shield
} from 'lucide-react';
import { auth, db } from '../../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { walletService } from '../../lib/wallet/walletService';
import { notificationService } from '../../lib/notifications/notificationService';
import { useAppStore } from '../../store/useAppStore';
import { getAuthHeaders } from '../../lib/authHeaders';

export type SupportedCurrency = 'USD' | 'ZAR' | 'ETB';

export interface CardCheckoutData {
  category: string;
  templateName: string;
  honoreeName: string;
  customTitle: string;
  customSubtitle: string;
  customMessage: string;
  eventDate: string;
  eventVenue: string;
  senderSignature: string;
  cardType: 'DIGITAL_FREE' | 'PHYSICAL_PRINT';
  needLogoAssistance: boolean;
  printQuantity: number;
  paperFinish: 'SILK_MATTE' | 'GOLD_FOIL' | 'GLOSS_UV';
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  contactWhatsapp: string;
  deliveryAddress: string;
  logoNotes: string;
}

interface DigitalCardCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardData: CardCheckoutData;
  onSuccess?: (orderId: string, trackingCode: string) => void;
}

type PaymentMethodType = 'DIRECT_TRANSFER' | 'COD' | 'WALLET' | 'CARD' | 'EFT' | 'MOBILE_MONEY';

const EXCHANGE_RATE_USD_TO_ZAR = 18.25;
const EXCHANGE_RATE_USD_TO_ETB = 128.5;

export const DigitalCardCheckoutModal: React.FC<DigitalCardCheckoutModalProps> = ({
  isOpen,
  onClose,
  cardData,
  onSuccess
}) => {
  const { user } = useAppStore();

  // Currency selection
  const [currency, setCurrency] = useState<SupportedCurrency>('ZAR');

  // Customer Contact Fields (Editable inside checkout)
  const [customerName, setCustomerName] = useState(cardData.contactName || user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState(cardData.contactPhone || user?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(cardData.contactEmail || user?.email || '');
  const [customerWhatsapp, setCustomerWhatsapp] = useState(
    cardData.contactWhatsapp || cardData.contactPhone || ''
  );
  const [deliveryAddress, setDeliveryAddress] = useState(cardData.deliveryAddress || '');

  // Payment Selection & Live Server Gateway Availability
  const [serverGateways, setServerGateways] = useState<
    Record<string, { configured: boolean; integrationSupported: boolean; statusDisplay?: string }>
  >({});
  const [gatewaysLoaded, setGatewaysLoaded] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('DIRECT_TRANSFER');
  const [directTransferChannel, setDirectTransferChannel] = useState<'BANK_TRANSFER' | 'MOBILE_MONEY'>('BANK_TRANSFER');
  const [directTransferRef, setDirectTransferRef] = useState('');
  
  // Card Inputs
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardHolder, setCardHolder] = useState(customerName || '');

  // Mobile Money / EFT Inputs
  const [mobileMoneyNetwork, setMobileMoneyNetwork] = useState<'VODACOM_MPESA' | 'MTN_MOMO' | 'TELEBIRR'>('MTN_MOMO');
  const [bankName, setBankName] = useState<'CAPITEC' | 'FNB' | 'STANDARD_BANK' | 'NEDBANK' | 'ABSA' | 'OZOW'>('CAPITEC');

  // Processing & Confirmation State
  const [checkoutStep, setCheckoutStep] = useState<'REVIEW_PAY' | 'PROCESSING' | 'SUCCESS'>('REVIEW_PAY');
  const [processingStatusText, setProcessingStatusText] = useState('Initializing secure payment handshake...');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    trackingCode: string;
    transactionId: string;
    totalAmount: number;
    currency: SupportedCurrency;
    paymentStatus: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch('/api/payments/methods')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.supportedGateways)) return;
        const map: Record<string, { configured: boolean; integrationSupported: boolean; statusDisplay?: string }> = {};
        for (const gw of data.supportedGateways) {
          map[gw.id] = {
            configured: Boolean(gw.configured),
            integrationSupported: gw.integrationSupported !== false,
            statusDisplay: gw.statusDisplay,
          };
        }
        setServerGateways(map);
        setGatewaysLoaded(true);
      })
      .catch(() => {
        if (active) setGatewaysLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  // Fetch live wallet balance
  const wallet = useMemo(() => walletService.getWallet(user?.uid || 'current-user'), [user]);
  const walletBalanceUSD = wallet.balance;
  const walletBalanceZAR = walletBalanceUSD * EXCHANGE_RATE_USD_TO_ZAR;
  const walletBalanceETB = walletBalanceUSD * EXCHANGE_RATE_USD_TO_ETB;

  // Pricing calculations
  const pricing = useMemo(() => {
    let baseUSD = 0;
    let finishUSD = 0;
    let logoUSD = 0;
    let shippingUSD = 0;

    if (cardData.cardType === 'DIGITAL_FREE') {
      baseUSD = 0;
      logoUSD = cardData.needLogoAssistance ? 9.00 : 0.00;
      shippingUSD = 0;
    } else {
      // Physical Print Run
      switch (cardData.printQuantity) {
        case 25: baseUSD = 28.00; break;
        case 50: baseUSD = 48.00; break;
        case 100: baseUSD = 79.00; break;
        case 250: baseUSD = 155.00; break;
        case 500: baseUSD = 275.00; break;
        default: baseUSD = 79.00;
      }

      // Paper finish
      if (cardData.paperFinish === 'GOLD_FOIL') finishUSD = 12.00;
      else if (cardData.paperFinish === 'SILK_MATTE') finishUSD = 6.00;
      else finishUSD = 0.00;

      // Logo assistance
      if (cardData.needLogoAssistance) logoUSD = 15.00;

      // Shipping
      shippingUSD = baseUSD > 100 ? 0.00 : 6.00;
    }

    const subtotalUSD = baseUSD + finishUSD + logoUSD;
    const totalUSD = subtotalUSD + shippingUSD;

    // Convert to ZAR
    const baseZAR = Math.round(baseUSD * EXCHANGE_RATE_USD_TO_ZAR);
    const finishZAR = Math.round(finishUSD * EXCHANGE_RATE_USD_TO_ZAR);
    const logoZAR = Math.round(logoUSD * EXCHANGE_RATE_USD_TO_ZAR);
    const shippingZAR = shippingUSD > 0 ? Math.round(shippingUSD * EXCHANGE_RATE_USD_TO_ZAR) : 0;
    const subtotalZAR = baseZAR + finishZAR + logoZAR;
    const totalZAR = subtotalZAR + shippingZAR;

    // Convert to ETB
    const baseETB = Math.round(baseUSD * EXCHANGE_RATE_USD_TO_ETB);
    const finishETB = Math.round(finishUSD * EXCHANGE_RATE_USD_TO_ETB);
    const logoETB = Math.round(logoUSD * EXCHANGE_RATE_USD_TO_ETB);
    const shippingETB = shippingUSD > 0 ? Math.round(shippingUSD * EXCHANGE_RATE_USD_TO_ETB) : 0;
    const subtotalETB = baseETB + finishETB + logoETB;
    const totalETB = subtotalETB + shippingETB;

    return {
      USD: {
        base: baseUSD,
        finish: finishUSD,
        logo: logoUSD,
        shipping: shippingUSD,
        subtotal: subtotalUSD,
        total: totalUSD,
        symbol: '$'
      },
      ZAR: {
        base: baseZAR,
        finish: finishZAR,
        logo: logoZAR,
        shipping: shippingZAR,
        subtotal: subtotalZAR,
        total: totalZAR,
        symbol: 'R'
      },
      ETB: {
        base: baseETB,
        finish: finishETB,
        logo: logoETB,
        shipping: shippingETB,
        subtotal: subtotalETB,
        total: totalETB,
        symbol: 'Br'
      }
    };
  }, [cardData]);

  const activePricing = pricing[currency];
  const isFreeOrder = activePricing.total === 0;

  // Derive live online gateway availability from /api/payments/methods
  const onlineAvailability = useMemo(() => {
    const chapa = Boolean(serverGateways['chapa']?.configured);
    const paystack = Boolean(serverGateways['paystack']?.configured);
    const flutterwave = Boolean(serverGateways['flutterwave']?.configured);
    const payfast = Boolean(serverGateways['payfast']?.configured);
    const cardOnline = Boolean(serverGateways['card_online']?.configured);
    return {
      cardAvailable: cardOnline || chapa || paystack || flutterwave || payfast,
      eftAvailable: payfast,
      payfastAvailable: payfast,
      ozowAvailable: false,
      mobileMoneyAvailable: chapa || flutterwave,
      chapaAvailable: chapa,
      flutterwaveAvailable: flutterwave,
    };
  }, [serverGateways]);

  useEffect(() => {
    if (!gatewaysLoaded) return;
    if (onlineAvailability.chapaAvailable && !onlineAvailability.flutterwaveAvailable && mobileMoneyNetwork !== 'TELEBIRR') {
      setMobileMoneyNetwork('TELEBIRR');
    }
    if (paymentMethod === 'CARD' && !onlineAvailability.cardAvailable) {
      setPaymentMethod('DIRECT_TRANSFER');
    } else if (paymentMethod === 'EFT' && !onlineAvailability.eftAvailable) {
      setPaymentMethod('DIRECT_TRANSFER');
    } else if (paymentMethod === 'MOBILE_MONEY' && !onlineAvailability.mobileMoneyAvailable) {
      setPaymentMethod('DIRECT_TRANSFER');
    }
  }, [gatewaysLoaded, paymentMethod, onlineAvailability, mobileMoneyNetwork]);

  if (!isOpen) return null;

  // Handle Order Authorization & Payment Processing
  const handleAuthorizePayment = async () => {
    setCheckoutError(null);
    if (!customerName.trim()) {
      setCheckoutError('Please enter your full name for the card order.');
      return;
    }
    if (!customerWhatsapp.trim()) {
      setCheckoutError('Please provide your WhatsApp number for order confirmation & proof delivery.');
      return;
    }
    if (!auth.currentUser) {
      setCheckoutError('Please sign in with your EABAY account before submitting a custom card order.');
      return;
    }

    const trackingCode = `EB-CARD-${Math.floor(100000 + Math.random() * 900000)}`;
    const authenticatedUid = auth.currentUser.uid;
    let transactionId = `TXN-${currency}-${Math.floor(1000000 + Math.random() * 9000000)}`;
    let paymentStatus: 'FREE_PROMO' | 'PENDING_COD' | 'PAYMENT_SUBMITTED' | 'PAYMENT_REQUIRED' = 'PAYMENT_REQUIRED';
    let authorizationUrl: string | undefined;
    let authoritativeTotal = activePricing.total;
    let authoritativeCurrency: SupportedCurrency = currency;

    setCheckoutStep('PROCESSING');
    setProcessingStatusText('Verifying card specifications & server pricing...');

    try {
      const headers = await getAuthHeaders();
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          orderId: trackingCode,
          orderCollection: 'card_orders',
          cardType: cardData.cardType,
          printQuantity: cardData.cardType === 'PHYSICAL_PRINT' ? cardData.printQuantity : 0,
          paperFinish: cardData.cardType === 'PHYSICAL_PRINT' ? cardData.paperFinish : 'N/A',
          needLogoAssistance: cardData.needLogoAssistance,
          currency,
          category: cardData.category,
          templateName: cardData.templateName,
          honoreeName: cardData.honoreeName,
          customTitle: cardData.customTitle,
          customSubtitle: cardData.customSubtitle,
          customMessage: cardData.customMessage,
          eventDate: cardData.eventDate,
          eventVenue: cardData.eventVenue,
          senderSignature: cardData.senderSignature,
          customerName,
          customerPhone,
          customerEmail,
          customerWhatsapp,
          deliveryAddress: cardData.cardType === 'PHYSICAL_PRINT' ? deliveryAddress : 'Digital Delivery',
          logoNotes: cardData.logoNotes,
        }),
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.success) {
        setCheckoutStep('REVIEW_PAY');
        setCheckoutError(orderData.error || orderData.message || 'Unable to verify card order pricing on the server.');
        return;
      }
      authoritativeTotal = Number(orderData.totalAmount ?? authoritativeTotal);
      authoritativeCurrency =
        orderData.currency === 'USD' ? 'USD' : orderData.currency === 'ETB' ? 'ETB' : 'ZAR';
    } catch {
      setCheckoutStep('REVIEW_PAY');
      setCheckoutError('Unable to reach order verification server. Card order was not placed.');
      return;
    }

    if (authoritativeTotal === 0 || isFreeOrder) {
      paymentStatus = 'FREE_PROMO';
    } else if (paymentMethod === 'COD') {
      paymentStatus = 'PENDING_COD';
    } else if (paymentMethod === 'DIRECT_TRANSFER') {
      if (directTransferRef.trim()) {
        transactionId = directTransferRef.trim();
      }
      paymentStatus = 'PAYMENT_SUBMITTED';
    } else if (paymentMethod === 'WALLET') {
      const availableBalance =
        authoritativeCurrency === 'ZAR'
          ? walletBalanceZAR
          : authoritativeCurrency === 'ETB'
          ? walletBalanceETB
          : walletBalanceUSD;
      if (availableBalance < authoritativeTotal) {
        setCheckoutStep('REVIEW_PAY');
        setCheckoutError(
          `Insufficient EABAY Cash Wallet balance (${activePricing.symbol} ${availableBalance.toFixed(2)}). Please top up or select another payment method.`
        );
        return;
      }
      const usdCharge =
        authoritativeCurrency === 'USD'
          ? authoritativeTotal
          : authoritativeCurrency === 'ETB'
          ? authoritativeTotal / EXCHANGE_RATE_USD_TO_ETB
          : authoritativeTotal / EXCHANGE_RATE_USD_TO_ZAR;
      walletService.charge({
        userId: authenticatedUid,
        amount: usdCharge,
        description: `Card Order #${trackingCode} (${cardData.honoreeName})`,
        orderId: trackingCode
      });
      paymentStatus = 'PAYMENT_SUBMITTED';
    } else {
      // Online gateways (CARD, EFT, MOBILE_MONEY) initialize strictly from stored server order
      setProcessingStatusText('Connecting to server-verified payment gateway...');

      const gatewayId =
        paymentMethod === 'CARD'
          ? currency === 'ETB' && onlineAvailability.chapaAvailable
            ? 'chapa'
            : 'card_online'
          : paymentMethod === 'EFT'
          ? bankName === 'OZOW'
            ? 'ozow'
            : 'payfast'
          : mobileMoneyNetwork === 'TELEBIRR'
          ? 'chapa'
          : 'flutterwave';

      try {
        const headers = await getAuthHeaders();
        const callbackUrl =
          typeof window !== 'undefined' ? `${window.location.origin}/checkout/callback` : undefined;
        const initRes = await fetch('/api/payments/initialize', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            gateway: gatewayId,
            orderId: trackingCode,
            orderCollection: 'card_orders',
            customerEmail: customerEmail || auth.currentUser.email,
            customerName,
            customerPhone: customerPhone || customerWhatsapp,
            callbackUrl,
          })
        });
        const initData = await initRes.json().catch(() => ({}));
        if (!initRes.ok) {
          setCheckoutStep('REVIEW_PAY');
          setCheckoutError(
            initData.message ||
              initData.error ||
              'Online payment gateway is not configured on the server yet. Please select Direct Transfer or Cash on Delivery.'
          );
          return;
        }
        authoritativeTotal = Number(initData.amount ?? authoritativeTotal);
        authoritativeCurrency =
          initData.currency === 'USD' ? 'USD' : initData.currency === 'ETB' ? 'ETB' : 'ZAR';
        transactionId = initData.transactionId || initData.reference || transactionId;
        authorizationUrl = initData.authorizationUrl || initData.redirectUrl;
        paymentStatus = 'PAYMENT_REQUIRED';
      } catch {
        setCheckoutStep('REVIEW_PAY');
        setCheckoutError('Unable to reach payment verification server. Order was not placed.');
        return;
      }
    }

    setProcessingStatusText('Recording verified card order...');

    const resolvedPaymentMethodLabel = isFreeOrder
      ? 'FREE_PROMO'
      : paymentMethod === 'DIRECT_TRANSFER'
      ? (directTransferChannel === 'MOBILE_MONEY' ? 'DIRECT_MOBILE_TRANSFER' : 'DIRECT_BANK_TRANSFER')
      : paymentMethod;

    // Record in Firestore with authenticated owner userId
    try {
      await setDoc(doc(db, 'card_orders', trackingCode), {
        userId: authenticatedUid,
        trackingCode,
        transactionId,
        category: cardData.category,
        templateName: cardData.templateName,
        honoreeName: cardData.honoreeName,
        customTitle: cardData.customTitle,
        customSubtitle: cardData.customSubtitle,
        customMessage: cardData.customMessage,
        eventDate: cardData.eventDate,
        eventVenue: cardData.eventVenue,
        senderSignature: cardData.senderSignature,
        cardType: cardData.cardType,
        needLogoAssistance: cardData.needLogoAssistance,
        printQuantity: cardData.cardType === 'PHYSICAL_PRINT' ? cardData.printQuantity : 0,
        paperFinish: cardData.cardType === 'PHYSICAL_PRINT' ? cardData.paperFinish : 'N/A',
        customerName,
        customerPhone,
        customerEmail,
        customerWhatsapp,
        deliveryAddress: cardData.cardType === 'PHYSICAL_PRINT' ? deliveryAddress : 'Digital Delivery',
        logoNotes: cardData.logoNotes,
        currency: authoritativeCurrency,
        totalAmount: authoritativeTotal,
        paymentMethod: resolvedPaymentMethodLabel,
        paymentReference: directTransferRef.trim() || undefined,
        paymentStatus,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn('Persisting card order warning:', err);
    }

    // Dispatch in-app notification
    try {
      await notificationService.createNotification({
        userId: authenticatedUid,
        type: 'PRINTING_ORDER_CREATED',
        customTitle:
          paymentStatus === 'PAYMENT_REQUIRED'
            ? 'Card Order Created — Awaiting Payment Verification'
            : 'Custom Card Order Recorded!',
        customMessage: `Your card for ${cardData.honoreeName} (${trackingCode}) is logged with status ${paymentStatus}.`,
        relatedEntityType: 'ORDER',
        relatedEntityId: trackingCode,
        priority: 'HIGH',
        contactInfo: {
          whatsapp: customerWhatsapp,
          phone: customerPhone,
          email: customerEmail
        }
      });
    } catch (notifErr) {
      console.warn('Notification service error:', notifErr);
    }

    if (authorizationUrl && typeof window !== 'undefined') {
      window.location.assign(authorizationUrl);
      return;
    }

    setConfirmedOrder({
      orderId: trackingCode,
      trackingCode,
      transactionId,
      totalAmount: authoritativeTotal,
      currency: authoritativeCurrency,
      paymentStatus,
    });

    setCheckoutStep('SUCCESS');
    if (onSuccess) {
      onSuccess(trackingCode, trackingCode);
    }
  };

  // Launch WhatsApp with pre-filled receipt
  const handleOpenWhatsAppReceipt = () => {
    if (!confirmedOrder) return;
    const msg = `*EABAY CUSTOM CARD ORDER CONFIRMATION* 🖨️🎉
━━━━━━━━━━━━━━━━━━━━
• *Tracking Code:* ${confirmedOrder.trackingCode}
• *Transaction ID:* ${confirmedOrder.transactionId}
• *Honoree / Recipient:* ${cardData.honoreeName}
• *Card Title:* ${cardData.customTitle}
• *Event Date & Venue:* ${cardData.eventDate} | ${cardData.eventVenue}
• *Format:* ${cardData.cardType === 'DIGITAL_FREE' ? 'Digital E-Card (HD)' : `Physical Print (${cardData.printQuantity} cards, ${cardData.paperFinish})`}
• *Logo Assistance:* ${cardData.needLogoAssistance ? 'YES (Artwork included)' : 'Standard'}
• *Customer Name:* ${customerName}
• *WhatsApp for Proofs:* ${customerWhatsapp}
• *Total Paid:* ${confirmedOrder.currency} ${confirmedOrder.totalAmount.toLocaleString()} (${paymentMethod})
• *Delivery Address:* ${cardData.cardType === 'PHYSICAL_PRINT' ? deliveryAddress : 'WhatsApp Direct Delivery'}
━━━━━━━━━━━━━━━━━━━━
_Please send my high-resolution design preview & PDF proof to this WhatsApp chat!_`;

    const targetNumber = customerWhatsapp.replace(/[^0-9]/g, '') || '27732154120';
    const url = `https://wa.me/${targetNumber}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      
      <div className="bg-white rounded-[28px] max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col text-slate-900">
        
        {/* Top Header Bar */}
        <div className="bg-[#0B0F19] text-white px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black font-display tracking-tight text-white flex items-center gap-2">
                Secure Card Checkout
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  256-Bit SSL
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {cardData.templateName} • {cardData.honoreeName}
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

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* STEP 1: REVIEW & PAY */}
          {checkoutStep === 'REVIEW_PAY' && (
            <>
              {/* Currency Selector Pill Bar */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-700">Billing Currency:</span>
                  <span className="text-[11px] text-slate-500">Live automatic conversion</span>
                </div>

                <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setCurrency('ETB')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      currency === 'ETB'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🇪🇹 ETB (Br)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('ZAR')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      currency === 'ZAR'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🇿🇦 ZAR (R)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      currency === 'USD'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    🇺🇸 USD ($)
                  </button>
                </div>
              </div>

              {/* Order Itemized Summary Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl p-5 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                      Custom Card Production
                    </span>
                    <h4 className="text-base font-black text-white">
                      {cardData.customTitle}
                    </h4>
                    <p className="text-xs text-slate-300">
                      Honoring: <strong className="text-white">{cardData.honoreeName}</strong>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-400 block">Format</span>
                    <span className="text-xs font-black text-emerald-400">
                      {cardData.cardType === 'DIGITAL_FREE' ? 'Digital E-Card' : `${cardData.printQuantity} Printed Cards`}
                    </span>
                  </div>
                </div>

                {/* Line Items */}
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Base Card Design & Generation:</span>
                    <span className="font-bold text-white">
                      {activePricing.base === 0 ? 'FREE' : `${activePricing.symbol} ${activePricing.base.toLocaleString()}`}
                    </span>
                  </div>

                  {cardData.cardType === 'PHYSICAL_PRINT' && (
                    <div className="flex justify-between">
                      <span>Paper Finish ({cardData.paperFinish.replace('_', ' ')}):</span>
                      <span className="font-bold text-white">
                        {activePricing.finish === 0 ? 'Included' : `+${activePricing.symbol} ${activePricing.finish.toLocaleString()}`}
                      </span>
                    </div>
                  )}

                  {cardData.needLogoAssistance && (
                    <div className="flex justify-between">
                      <span>Custom Logo & Artwork Assistance:</span>
                      <span className="font-bold text-amber-400">
                        +{activePricing.symbol} {activePricing.logo.toLocaleString()}
                      </span>
                    </div>
                  )}

                  {cardData.cardType === 'PHYSICAL_PRINT' && (
                    <div className="flex justify-between">
                      <span>Doorstep Express Delivery:</span>
                      <span className="font-bold text-white">
                        {activePricing.shipping === 0 ? 'FREE' : `+${activePricing.symbol} ${activePricing.shipping.toLocaleString()}`}
                      </span>
                    </div>
                  )}
                </div>

                {/* Total Row */}
                <div className="border-t border-white/15 pt-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Total Order Amount
                    </span>
                    <p className="text-[11px] text-emerald-400 font-bold">
                      {isFreeOrder ? 'No payment required • 100% Free' : 'Guaranteed Price • No Hidden Fees'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-amber-400 font-display">
                      {isFreeOrder ? 'FREE' : `${activePricing.symbol} ${activePricing.total.toLocaleString()}`}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">
                      {currency}
                    </span>
                  </div>
                </div>
              </div>

              {/* CRITICAL: WhatsApp Number for Order Confirmation & Proofs */}
              <div className="bg-emerald-50/80 border-2 border-emerald-300/80 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wide">
                      WhatsApp Order & Proof Delivery *
                    </h4>
                    <p className="text-[11px] text-emerald-800 font-medium">
                      Instant order tracking, digital PDF proofs, and delivery updates will be sent directly to this WhatsApp number.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-emerald-950 mb-1">
                      WhatsApp Mobile Number *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        value={customerWhatsapp}
                        onChange={(e) => setCustomerWhatsapp(e.target.value)}
                        placeholder="+27 82 555 0192 or +251 91 123 4567"
                        className="w-full bg-white border border-emerald-300 rounded-xl px-3.5 py-2.5 font-bold text-emerald-950 outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-emerald-950 mb-1">
                      Contact Name for Handover *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Full Name"
                      className="w-full bg-white border border-emerald-300 rounded-xl px-3.5 py-2.5 font-bold text-emerald-950 outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                    />
                  </div>

                  {cardData.cardType === 'PHYSICAL_PRINT' && (
                    <div className="sm:col-span-2">
                      <label className="block font-bold text-emerald-950 mb-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700" /> Physical Delivery Destination
                      </label>
                      <input
                        type="text"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Street Address, Suburb, City, Country"
                        className="w-full bg-white border border-emerald-300 rounded-xl px-3.5 py-2.5 font-medium text-emerald-950 outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* PAYMENT HANDLER SECTION (If order is not completely free) */}
              {!isFreeOrder && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                        Select Secure Payment Handler
                      </h4>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">
                      PCI-DSS Level 1 Encrypted
                    </span>
                  </div>

                  {/* Live Gateway Status Notice */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 font-medium">
                    {onlineAvailability.chapaAvailable
                      ? 'Chapa Ethiopia Online Checkout (Telebirr, CBE Birr & Cards), Direct Transfers, and Cash on Delivery are active.'
                      : onlineAvailability.cardAvailable || onlineAvailability.eftAvailable || onlineAvailability.mobileMoneyAvailable
                      ? 'Configured online payment gateways, Direct Transfers, and Cash on Delivery are active.'
                      : 'Direct Bank / Mobile Money transfers & Cash on Delivery are active. Online gateways activate automatically once server credentials are configured.'}
                  </div>

                  {/* Payment Method Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('DIRECT_TRANSFER')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        paymentMethod === 'DIRECT_TRANSFER'
                          ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-black shadow-xs'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Landmark className="w-4 h-4 text-emerald-600" />
                      <span className="text-[11px]">Direct Transfer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        paymentMethod === 'COD'
                          ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-black shadow-xs'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Banknote className="w-4 h-4 text-emerald-600" />
                      <span className="text-[11px]">Cash on Delivery</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('WALLET')}
                      className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        paymentMethod === 'WALLET'
                          ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-black shadow-xs'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Wallet className="w-4 h-4 text-indigo-600" />
                      <span className="text-[11px]">EABAY Cash</span>
                    </button>

                    {onlineAvailability.cardAvailable && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('CARD')}
                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          paymentMethod === 'CARD'
                            ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-black shadow-xs'
                            : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        <span className="text-[11px]">Credit / Debit Card</span>
                      </button>
                    )}

                    {onlineAvailability.eftAvailable && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('EFT')}
                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          paymentMethod === 'EFT'
                            ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-black shadow-xs'
                            : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Landmark className="w-4 h-4 text-amber-600" />
                        <span className="text-[11px]">Instant EFT</span>
                      </button>
                    )}

                    {onlineAvailability.mobileMoneyAvailable && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('MOBILE_MONEY')}
                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          paymentMethod === 'MOBILE_MONEY'
                            ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-black shadow-xs'
                            : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Smartphone className="w-4 h-4 text-teal-600" />
                        <span className="text-[11px]">Mobile Money</span>
                      </button>
                    )}
                  </div>

                  {/* Sub-form: Direct Transfer (Bank / Mobile Money) */}
                  {paymentMethod === 'DIRECT_TRANSFER' && (
                    <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 text-xs space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <p className="font-black text-emerald-950">Direct Transfer to Print Studio</p>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase">
                          WhatsApp Slip Flow
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDirectTransferChannel('BANK_TRANSFER')}
                          className={`p-2 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                            directTransferChannel === 'BANK_TRANSFER'
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-white border-emerald-200 text-slate-700'
                          }`}
                        >
                          Direct Bank / EFT
                        </button>
                        <button
                          type="button"
                          onClick={() => setDirectTransferChannel('MOBILE_MONEY')}
                          className={`p-2 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                            directTransferChannel === 'MOBILE_MONEY'
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-white border-emerald-200 text-slate-700'
                          }`}
                        >
                          Telebirr / M-Pesa / MoMo
                        </button>
                      </div>
                      <p className="text-[11px] text-emerald-900 leading-relaxed">
                        Send <strong>{activePricing.symbol} {activePricing.total.toLocaleString()} {currency}</strong> directly to the EABAY Print &amp; Design Studio WhatsApp payout line (+27 73 215 4120) and attach your deposit slip right after confirming.
                      </p>
                      <div>
                        <label className="block font-bold text-emerald-950 mb-1">
                          Transfer Reference / Transaction ID (Optional — or send via WhatsApp next)
                        </label>
                        <input
                          type="text"
                          value={directTransferRef}
                          onChange={(e) => setDirectTransferRef(e.target.value)}
                          placeholder="e.g. EFT-883291 or Telebirr Txn ID"
                          className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 font-mono font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Sub-form: Cash on Delivery */}
                  {paymentMethod === 'COD' && (
                    <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 text-xs space-y-1.5 animate-in fade-in">
                      <p className="font-black text-emerald-950">Cash on Delivery Selected</p>
                      <p className="text-[11px] text-emerald-800">
                        Your card order is placed immediately with status <strong>PENDING_COD</strong>. Payment of{' '}
                        <strong>{activePricing.symbol} {activePricing.total.toLocaleString()} {currency}</strong> is collected on delivery or pickup.
                      </p>
                    </div>
                  )}

                  {/* Sub-form: Card Payment */}
                  {paymentMethod === 'CARD' && (
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs animate-in fade-in">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="Name as it appears on card"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                          <span>Card Number (Visa / Mastercard)</span>
                          <span className="text-[10px] text-slate-400 font-normal">3D Secure Protected</span>
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4242 •••• •••• 4242"
                            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 font-mono font-bold"
                          />
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            Expires (MM/YY)
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="12/28"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            Security CVC / CVV
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            placeholder="•••"
                            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 font-bold tracking-widest"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sub-form: Wallet Payment */}
                  {paymentMethod === 'WALLET' && (
                    <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-200 text-xs space-y-2 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-950">EABAY Cash Wallet Balance:</span>
                        <span className="font-black text-indigo-700 text-sm">
                          {currency === 'ZAR'
                            ? `R ${walletBalanceZAR.toFixed(2)}`
                            : currency === 'ETB'
                            ? `Br ${walletBalanceETB.toFixed(2)}`
                            : `$ ${walletBalanceUSD.toFixed(2)}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-indigo-800">
                        Payment of <strong className="font-black">{activePricing.symbol} {activePricing.total.toLocaleString()} {currency}</strong> will be deducted instantly from your verified wallet balance.
                      </p>
                    </div>
                  )}

                  {/* Sub-form: Instant EFT */}
                  {paymentMethod === 'EFT' && (
                    <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 text-xs space-y-3 animate-in fade-in">
                      <label className="block font-bold text-amber-950">
                        Choose Your Bank for Secure Instant EFT Handshake:
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['CAPITEC', 'FNB', 'STANDARD_BANK', 'NEDBANK', 'ABSA', 'OZOW'] as const).map((b) => {
                          const disabled = b === 'OZOW' ? !onlineAvailability.ozowAvailable : !onlineAvailability.payfastAvailable;
                          return (
                            <button
                              key={b}
                              type="button"
                              disabled={disabled}
                              onClick={() => !disabled && setBankName(b)}
                              className={`p-2 rounded-xl text-[11px] font-black border transition-all ${
                                disabled
                                  ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                                  : bankName === b
                                  ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-2xs cursor-pointer'
                                  : 'bg-white border-amber-200 text-slate-700 hover:bg-amber-100/50 cursor-pointer'
                              }`}
                            >
                              {b.replace('_', ' ')}{b === 'OZOW' ? ' (Unsupported)' : ''}
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[10px] text-amber-800">
                        Instant clearance • Automated payment receipt sent to WhatsApp.
                      </p>
                    </div>
                  )}

                  {/* Sub-form: Mobile Money */}
                  {paymentMethod === 'MOBILE_MONEY' && (
                    <div className="p-4 bg-teal-50/70 rounded-2xl border border-teal-200 text-xs space-y-3 animate-in fade-in">
                      <label className="block font-bold text-teal-950">
                        Select Mobile Money Network:
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'TELEBIRR', label: 'Telebirr / CBE (Chapa)', enabled: onlineAvailability.chapaAvailable },
                          { id: 'MTN_MOMO', label: 'MTN MoMo', enabled: onlineAvailability.flutterwaveAvailable },
                          { id: 'VODACOM_MPESA', label: 'Vodacom M-Pesa', enabled: onlineAvailability.flutterwaveAvailable },
                        ].map((net) => (
                          <button
                            key={net.id}
                            type="button"
                            disabled={!net.enabled}
                            onClick={() => net.enabled && setMobileMoneyNetwork(net.id as any)}
                            className={`p-2 rounded-xl text-[11px] font-black border transition-all ${
                              !net.enabled
                                ? 'bg-slate-100 border-slate-200 text-slate-400 opacity-60 cursor-not-allowed'
                                : mobileMoneyNetwork === net.id
                                ? 'bg-teal-600 text-white border-teal-700 shadow-2xs cursor-pointer'
                                : 'bg-white border-teal-200 text-slate-700 hover:bg-teal-100/50 cursor-pointer'
                            }`}
                          >
                            {net.label}
                          </button>
                        ))}
                      </div>
                      <p className="text-[10px] text-teal-800">
                        {mobileMoneyNetwork === 'TELEBIRR'
                          ? 'You will be redirected to Chapa’s official encrypted checkout to pay via Telebirr, CBE Birr, Awash, or card.'
                          : 'You will be redirected to Flutterwave’s official encrypted checkout to complete your payment.'}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {checkoutError && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs font-bold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{checkoutError}</span>
                </div>
              )}

              {/* Action Button: Authorize Checkout */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleAuthorizePayment}
                  className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white rounded-2xl font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isFreeOrder 
                      ? 'Confirm Free Digital Card Order' 
                      : `Authorize & Pay ${activePricing.symbol} ${activePricing.total.toLocaleString()} ${currency}`}
                  </span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </button>
                <div className="flex items-center justify-center gap-4 text-[10px] text-slate-400 mt-2.5">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> 256-Bit Bank Encryption
                  </span>
                  <span>•</span>
                  <span>WhatsApp Verified Delivery</span>
                  <span>•</span>
                  <span>100% Satisfaction Guarantee</span>
                </div>
              </div>
            </>
          )}

          {/* STEP 2: PROCESSING ANIMATION */}
          {checkoutStep === 'PROCESSING' && (
            <div className="py-12 text-center space-y-5 animate-in fade-in">
              <div className="w-16 h-16 rounded-3xl bg-slate-900 text-emerald-400 flex items-center justify-center mx-auto shadow-xl">
                <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-slate-900 font-display">
                  Securing Payment & Registering Order...
                </h4>
                <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">
                  {processingStatusText}
                </p>
              </div>
              <div className="max-w-xs mx-auto bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-emerald-500 h-full animate-pulse w-3/4 rounded-full" />
              </div>
            </div>
          )}

          {/* STEP 3: SUCCESS & WHATSAPP CONFIRMATION */}
          {checkoutStep === 'SUCCESS' && confirmedOrder && (
            <div className="py-4 space-y-6 text-center animate-in zoom-in-95 duration-200">
              
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 border border-emerald-300 flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
                  {confirmedOrder.paymentStatus === 'FREE_PROMO'
                    ? 'Free Order • Placed'
                    : confirmedOrder.paymentStatus === 'PENDING_COD'
                    ? 'Cash on Delivery • Order Placed'
                    : confirmedOrder.paymentStatus === 'PAYMENT_REQUIRED'
                    ? 'Awaiting Payment Verification'
                    : 'Payment Submitted • Order Placed'}
                </span>
                <h3 className="text-2xl font-black text-slate-900 font-display mt-2">
                  Your Card Order Has Been Recorded
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Our graphic designers and print team have logged your milestone card for <strong>{cardData.honoreeName}</strong>.
                </p>
              </div>

              {/* Order Reference Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs max-w-md mx-auto space-y-2 text-left">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-500 font-bold">Order Tracking Code:</span>
                  <span className="font-mono font-black text-slate-900 text-sm">
                    {confirmedOrder.trackingCode}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-500 font-bold">Payment Transaction:</span>
                  <span className="font-mono text-emerald-700 font-bold">
                    {confirmedOrder.transactionId}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-500 font-bold">Total Payable ({confirmedOrder.paymentStatus}):</span>
                  <span className="font-black text-slate-900">
                    {confirmedOrder.currency} {confirmedOrder.totalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">Dispatched to WhatsApp:</span>
                  <span className="font-bold text-emerald-700">
                    {customerWhatsapp}
                  </span>
                </div>
              </div>

              {/* Primary CTA: Launch WhatsApp Confirmation */}
              <div className="space-y-3 max-w-md mx-auto pt-2">
                <button
                  type="button"
                  onClick={handleOpenWhatsAppReceipt}
                  className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white rounded-2xl font-black text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>Open WhatsApp Order Receipt & Preview</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Close & Continue Browsing
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};
