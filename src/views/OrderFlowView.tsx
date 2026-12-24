import React, { useState } from 'react';
import { 
  User as UserIcon, ArrowLeft, CheckCircle2, Clock, MapPin, 
  ChefHat, Bike, Package, Phone, MessageSquare, ShieldCheck, 
  Map, Store, Star, LifeBuoy, Activity, Receipt, ListOrdered,
  Sparkles, Radio, Share2
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ReviewFormModal } from '../components/reviews/ReviewFormModal';
import { RealTimeOrderTracker } from '../components/tracking/RealTimeOrderTracker';
import { LiveEtaTrackingDashboard } from '../components/tracking/LiveEtaTrackingDashboard';
import { OrderHelpModal } from '../components/support/OrderHelpModal';
import { whatsAppBusinessService } from '../lib/whatsapp/whatsappService';
import { ProtectedFilePreview } from '../components/common/ProtectedFilePreview';
import { SellerPaymentDetailsCard } from '../components/payments/SellerPaymentDetailsCard';
import {
  fetchMerchantPaymentConfig,
  formatPaymentStatusLabel,
  getEnabledPaymentMethodEntries,
  normalizeMerchantPaymentConfig,
  sanitizeSellerWhatsapp,
  buildOrderPaymentWhatsappMessage,
  writeMarketplaceNotification,
  type MerchantPaymentConfig,
} from '../lib/merchantPaymentService';
import { buildSafeWhatsAppUrl } from '../lib/businessUrls';
import { auth, db, doc, updateDoc } from '../lib/firebase';
import { cloudStorageService } from '../lib/storage/cloudStorageService';
import { fetchDeliveryRequestByOrderId, type DeliveryRequest } from '../lib/deliveryService';
import { DELIVERY_STATUS_META, getVehicleLabel } from '../lib/deliveryStatus';

const STATUS_STEPS = [
  { id: 'NEW', label: 'Order Placed', icon: Clock, desc: 'Waiting for store confirmation' },
  { id: 'ACCEPTED', label: 'Accepted', icon: CheckCircle2, desc: 'Store confirmed order' },
  { id: 'PREPARING', label: 'Packing & Preparing', icon: Package, desc: 'Items being carefully packed' },
  { id: 'READY_FOR_PICKUP', label: 'Ready For Pickup', icon: Package, desc: 'Waiting for courier / collection' },
  { id: 'ON_THE_WAY', label: 'Out For Delivery', icon: Bike, desc: 'Courier is heading your way' },
  { id: 'DELIVERED', label: 'Delivered', icon: MapPin, desc: 'Order completed safely' },
];

export const OrderFlowView: React.FC = () => {
  const { selectedOrderId, orders, restaurants = [], shops = [], setActiveTab, currentLocation, updateOrderStatus, setSelectedOrderId } = useAppStore();
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [activeViewMode, setActiveViewMode] = useState<'eta_dashboard' | 'items' | 'timeline'>('eta_dashboard');
  
  const order = orders.find(o => o.id === selectedOrderId);
  const restaurant = restaurants.find(r => r.id === order?.restaurantId);
  const shop = shops.find(s => s.id === order?.shopId);
  const merchant = restaurant || shop;
  const orderStatusIndex = order ? STATUS_STEPS.findIndex(s => s.id === order.status) : 0;

  const [sellerPaymentConfig, setSellerPaymentConfig] = useState<MerchantPaymentConfig | null>(null);
  const [lateRefInput, setLateRefInput] = useState('');
  const [savingLateProof, setSavingLateProof] = useState(false);
  const [lateProofMessage, setLateProofMessage] = useState<string | null>(null);
  const [uploadingLateProof, setUploadingLateProof] = useState(false);
  const [assignedDelivery, setAssignedDelivery] = useState<DeliveryRequest | null>(null);
  const merchantId = order?.restaurantId || order?.shopId || '';

  React.useEffect(() => {
    let active = true;
    if (!order?.id) {
      setAssignedDelivery(null);
      return;
    }
    fetchDeliveryRequestByOrderId(order.id)
      .then((res) => {
        if (active) setAssignedDelivery(res);
      })
      .catch(() => {
        if (active) setAssignedDelivery(null);
      });
    return () => {
      active = false;
    };
  }, [order?.id]);
  React.useEffect(() => {
    let active = true;
    if (!merchantId) {
      setSellerPaymentConfig(null);
      return;
    }
    fetchMerchantPaymentConfig(merchantId, false)
      .then((remote) => {
        if (!active) return;
        if (remote) {
          setSellerPaymentConfig(remote);
        } else if (merchant?.paymentSettings) {
          setSellerPaymentConfig(
            normalizeMerchantPaymentConfig(merchant.paymentSettings, {
              merchantId,
              merchantType: shop ? 'SHOP' : 'RESTAURANT',
              ownerId: merchant.ownerId || '',
              merchantName: order?.shopName || order?.restaurantName || 'Store',
              currency: order?.currency || 'ZAR',
              whatsapp:
                merchant.paymentSettings?.whatsapp ||
                (merchant as any)?.orderWhatsapp ||
                merchant.whatsapp ||
                '',
            })
          );
        } else {
          setSellerPaymentConfig(null);
        }
      })
      .catch(() => {
        if (active) setSellerPaymentConfig(null);
      });
    return () => {
      active = false;
    };
  }, [merchantId, merchant?.ownerId, shop?.id, order?.shopName, order?.restaurantName, order?.currency]);
  
  if (!selectedOrderId || !order) {
    setActiveTab('home');
    return null;
  }

  const storeTitle = order.shopName || order.restaurantName || 'Store';
  const deliveryOtp = order.orderNumber.replace(/[^0-9]/g, '').slice(0, 4) || '5923';
  const currencySymbol = order.currency || (currentLocation?.countryCode === 'ZA' ? 'R' : '$');
  const isDelivered = order.status === 'DELIVERED';
  const paymentBadge = formatPaymentStatusLabel(order.paymentStatus);
  const sellerEntries = getEnabledPaymentMethodEntries(sellerPaymentConfig);
  const matchingEntry =
    sellerEntries.find((e) => e.id === order.paymentMethod) ||
    sellerEntries.find((e) => e.requiresProof) ||
    sellerEntries[0];
  const sellerWhatsapp = sanitizeSellerWhatsapp(
    sellerPaymentConfig?.whatsapp ||
      merchant?.paymentSettings?.whatsapp ||
      (merchant as any)?.customerSupportWhatsapp ||
      (merchant as any)?.orderWhatsapp ||
      merchant?.whatsapp ||
      merchant?.phone
  );

  return (
    <div className="pb-28 bg-slate-50 min-h-screen animate-in fade-in duration-300">
      
      {/* Top Navigation Bar with Live Status */}
      <div className="bg-white sticky top-0 z-30 border-b border-slate-100 px-4 py-3.5 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setActiveTab(order.orderCategory === 'GROCERY' ? 'groceries' : 'home')} 
              className="p-2 hover:bg-slate-100 rounded-full transition-colors -ml-2 cursor-pointer"
              title="Return"
            >
              <ArrowLeft className="w-5 h-5 text-slate-900" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-slate-900 leading-tight">Live Delivery Monitor</h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  isDelivered 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : 'bg-emerald-500 text-slate-950 animate-pulse'
                }`}>
                  {isDelivered ? 'Delivered' : 'Live ETA'}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <Store className="w-3.5 h-3.5 text-emerald-600" />
                <span>{storeTitle}</span>
                <span>•</span>
                <span className="font-mono text-slate-400">{order.orderNumber}</span>
              </p>
            </div>
          </div>

          {/* Quick Seller WhatsApp & Platform Help */}
          <div className="flex items-center gap-2">
            {sellerWhatsapp && (
              <a
                href={
                  buildSafeWhatsAppUrl(
                    sellerWhatsapp,
                    `Hello ${storeTitle}, regarding my EABAY order #${order.orderNumber} (${currencySymbol}${order.totalAmount.toFixed(2)}).`
                  ) || '#'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer border border-emerald-200"
                title={`Message ${storeTitle} on WhatsApp`}
              >
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline">WhatsApp Seller</span>
              </a>
            )}

            <button
              onClick={() => setHelpModalOpen(true)}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LifeBuoy className="w-4 h-4 text-emerald-600" />
              <span className="hidden sm:inline">Help</span>
            </button>
          </div>
        </div>

        {/* View Mode Segmented Bar */}
        <div className="max-w-4xl mx-auto mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveViewMode('eta_dashboard')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeViewMode === 'eta_dashboard'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span>Live ETA Dashboard</span>
          </button>

          <button
            onClick={() => setActiveViewMode('items')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeViewMode === 'items'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Receipt className="w-3.5 h-3.5 text-emerald-400" />
            <span>Order Items ({order.items.length})</span>
          </button>

          <button
            onClick={() => setActiveViewMode('timeline')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
              activeViewMode === 'timeline'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5 text-emerald-400" />
            <span>Milestone History</span>
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-4 space-y-6 pt-5">
        
        {/* =======================================================
            TAB 1: LIVE ETA TRACKING DASHBOARD (PRIMARY MISSION CONTROL)
           ======================================================= */}
        {activeViewMode === 'eta_dashboard' && (
          <div className="space-y-6">
            <LiveEtaTrackingDashboard 
              order={order} 
              allOrders={orders}
              onSelectOrder={setSelectedOrderId}
            />

            {/* Quick Order Items Summary */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-black text-slate-900">Items Summary ({order.items.length})</h4>
                <button
                  onClick={() => setActiveViewMode('items')}
                  className="text-xs font-bold text-emerald-600 hover:underline"
                >
                  View Full Receipt →
                </button>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {order.items.slice(0, 3).map((it) => (
                  <span key={it.id} className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                    {it.quantity}x {it.product?.name || it.menuItem?.name || 'Item'}
                  </span>
                ))}
                {order.items.length > 3 && (
                  <span className="px-2 py-1 rounded-xl bg-slate-100 text-slate-500 font-bold">
                    +{order.items.length - 3} more
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            TAB 2: ITEMS & RECEIPT
           ======================================================= */}
        {activeViewMode === 'items' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs">
              <h3 className="font-black text-slate-900 text-base mb-4">Items in Order ({order.items.length})</h3>
              <div className="divide-y divide-slate-100">
                {order.items.map((item) => {
                  const name = item.product?.name || item.menuItem?.name || 'Item';
                  const unit = item.unitDisplay || item.product?.unitDisplay;
                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-black flex items-center justify-center">
                          {item.quantity}x
                        </span>
                        <div>
                          <p className="font-black text-slate-900">{name}</p>
                          {unit && <p className="text-xs text-slate-500 font-medium">{unit}</p>}
                        </div>
                      </div>
                      <span className="font-black text-slate-900">{currencySymbol}{item.itemTotal.toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between font-black text-base text-slate-900">
                <span>Total Paid</span>
                <span className="text-emerald-600">{currencySymbol}{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            TAB 3: TIMELINE & MILESTONES
           ======================================================= */}
        {activeViewMode === 'timeline' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-black text-slate-900 mb-6 text-lg">Tracking Timeline</h3>
              
              <div className="relative">
                <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-slate-100" />
                
                <div className="space-y-8 relative">
                  {STATUS_STEPS.map((step, index) => {
                    const isCompleted = index <= orderStatusIndex;
                    const isCurrent = index === orderStatusIndex;
                    const Icon = step.icon;
                    
                    return (
                      <div key={step.id} className="flex gap-4 group">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10 transition-colors duration-500 ${isCompleted ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-slate-100 text-slate-300'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="pt-2">
                          <h4 className={`font-black ${isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>{step.label}</h4>
                          <p className={`text-sm font-medium ${isCurrent ? 'text-emerald-600' : 'text-slate-500'}`}>{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Assigned EABAY Delivery Partner Progress */}
        {assignedDelivery && (
          <div className="bg-white rounded-3xl border border-emerald-200 p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bike className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-slate-900 text-base">Assigned Delivery Partner</h3>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase ${(DELIVERY_STATUS_META[assignedDelivery.status] || DELIVERY_STATUS_META.WAITING_FOR_DRIVER).badgeClass}`}>
                {(DELIVERY_STATUS_META[assignedDelivery.status] || DELIVERY_STATUS_META.WAITING_FOR_DRIVER).label}
              </span>
            </div>
            {assignedDelivery.driverName ? (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-emerald-100 overflow-hidden flex items-center justify-center shrink-0">
                    {assignedDelivery.driverPhotoUrl ? (
                      <img src={assignedDelivery.driverPhotoUrl} alt={assignedDelivery.driverName} className="w-full h-full object-cover" />
                    ) : (
                      <Bike className="w-5 h-5 text-emerald-700" />
                    )}
                  </div>
                  <div className="text-xs">
                    <p className="font-black text-slate-900">{assignedDelivery.driverName}</p>
                    <p className="text-slate-500 font-medium">
                      {getVehicleLabel(assignedDelivery.driverVehicleType)} {assignedDelivery.driverVehicleReg ? `• ${assignedDelivery.driverVehicleReg}` : ''}
                    </p>
                  </div>
                </div>
                {assignedDelivery.driverWhatsapp && (
                  <a
                    href={buildSafeWhatsAppUrl(assignedDelivery.driverWhatsapp, `Hello ${assignedDelivery.driverName}, regarding my EABAY order #${order.orderNumber}.`) || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-[#25D366] text-white text-xs font-black flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-4 h-4" /> WhatsApp Driver
                  </a>
                )}
              </div>
            ) : (
              <p className="text-xs font-medium text-amber-800">
                Request #{assignedDelivery.requestNumber} is waiting for an approved EABAY driver to accept.
              </p>
            )}
          </div>
        )}

        {/* Payment Details & Proof Section (Direct transfer to THIS store/restaurant only) */}
        <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-blue-50 rounded-3xl border border-emerald-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-slate-900 text-lg">Payment Status &amp; {storeTitle} Details</h3>
                <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase ${paymentBadge.badgeClass}`}>
                  {paymentBadge.label}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                Method: <strong className="text-slate-900 uppercase">{(order.paymentMethod || 'direct').replace(/_/g, ' ')}</strong> • Order Total: <strong className="text-emerald-700">{currencySymbol}{order.totalAmount.toFixed(2)}</strong>
              </p>
            </div>
          </div>

          {matchingEntry ? (
            <SellerPaymentDetailsCard
              merchantName={storeTitle}
              entry={matchingEntry}
              sellerWhatsapp={sellerWhatsapp}
              whatsappPrefillText={`Hello ${storeTitle}! I have placed order #${order.orderNumber} on EABAY. Total: ${currencySymbol}${order.totalAmount.toFixed(2)}. Reference: ${order.paymentReference || 'Direct Transfer'}.`}
            />
          ) : (
            <div className="bg-white/90 p-4 rounded-2xl border border-amber-200 text-xs text-amber-950 font-medium">
              {storeTitle} has not published account details for this method yet. EABAY never shows placeholder accounts or platform support details in place of a seller&apos;s payment account.
            </div>
          )}

          {order.paymentReference && (
            <div className="bg-white/90 p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-500 text-[11px]">YOUR SUBMITTED PAYMENT REFERENCE:</p>
                <p className="font-mono font-black text-sm text-slate-900 mt-0.5">{order.paymentReference}</p>
              </div>
              <span className="px-2.5 py-1 bg-slate-100 rounded-xl text-slate-600 font-bold text-[11px]">
                #{order.orderNumber}
              </span>
            </div>
          )}

          {order.paymentProofUrl && (
            <ProtectedFilePreview
              fileUrl={order.paymentProofUrl}
              filename={`Payment-Proof-${order.orderNumber}`}
              label="Uploaded Payment Proof"
              compact
            />
          )}

          {!['PAID', 'PAYMENT_CONFIRMED', 'PAYMENT_VERIFIED', 'VERIFIED'].includes(String(order.paymentStatus || '').toUpperCase()) && (
            <div className="bg-white/95 p-4 rounded-2xl border border-emerald-200/80 space-y-2.5 text-xs">
              <p className="font-black text-slate-900">Submit Payment Reference or Upload Proof</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={lateRefInput}
                  onChange={(e) => setLateRefInput(e.target.value)}
                  placeholder="Enter transaction / voucher / bank reference..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold text-slate-900 outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  disabled={savingLateProof || !lateRefInput.trim()}
                  onClick={async () => {
                    const cleanRef = lateRefInput.trim();
                    if (!cleanRef || !auth.currentUser) return;
                    setSavingLateProof(true);
                    setLateProofMessage(null);
                    try {
                      await updateDoc(doc(db, 'orders', order.id), {
                        paymentReference: cleanRef,
                        paymentStatus: 'PAYMENT_REFERENCE_SUBMITTED',
                        updatedAt: Date.now(),
                      });
                      const ownerTarget = order.merchantOwnerId || sellerPaymentConfig?.ownerId;
                      if (ownerTarget) {
                        void writeMarketplaceNotification({
                          recipientUid: ownerTarget,
                          role: order.shopId ? 'seller' : 'restaurant',
                          type: 'PAYMENT_REFERENCE_SUBMITTED',
                          title: `Payment Reference for #${order.orderNumber}`,
                          message: `${order.customerName} submitted payment reference "${cleanRef}" for ${currencySymbol}${order.totalAmount.toFixed(2)}.`,
                          relatedEntityType: 'ORDER',
                          relatedEntityId: order.id,
                          priority: 'HIGH',
                        });
                      }
                      setLateProofMessage('Payment reference saved. Status: Awaiting Seller Verification.');
                      setLateRefInput('');
                    } catch {
                      setLateProofMessage('Could not update payment reference right now.');
                    } finally {
                      setSavingLateProof(false);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-black cursor-pointer disabled:opacity-50"
                >
                  {savingLateProof ? 'Saving...' : 'Submit Reference'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-bold inline-flex items-center gap-1.5">
                  <span>{uploadingLateProof ? 'Uploading proof...' : 'Upload Payment Slip / Screenshot'}</span>
                  <input
                    type="file"
                    accept=".pdf,image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploadingLateProof}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f || !auth.currentUser) return;
                      setUploadingLateProof(true);
                      setLateProofMessage(null);
                      const res = await cloudStorageService.uploadFile(f, f.name, 'payment-receipts', {
                        entityId: order.id,
                        entityType: 'order_payment_receipt',
                      });
                      setUploadingLateProof(false);
                      if (!res.success || !res.url) {
                        setLateProofMessage(res.error || 'Could not upload payment proof.');
                        return;
                      }
                      await updateDoc(doc(db, 'orders', order.id), {
                        paymentProofUrl: res.url,
                        paymentStatus: 'AWAITING_SELLER_VERIFICATION',
                        updatedAt: Date.now(),
                      }).catch(() => {});
                      const ownerTarget = order.merchantOwnerId || sellerPaymentConfig?.ownerId;
                      if (ownerTarget) {
                        void writeMarketplaceNotification({
                          recipientUid: ownerTarget,
                          role: order.shopId ? 'seller' : 'restaurant',
                          type: 'PAYMENT_PROOF_SUBMITTED',
                          title: `Payment Proof Uploaded #${order.orderNumber}`,
                          message: `${order.customerName} uploaded proof of payment for ${currencySymbol}${order.totalAmount.toFixed(2)}.`,
                          relatedEntityType: 'ORDER',
                          relatedEntityId: order.id,
                          priority: 'HIGH',
                        });
                      }
                      setLateProofMessage('Payment proof uploaded securely. Seller will verify receipt.');
                    }}
                  />
                </label>
                {lateProofMessage && (
                  <span className="text-[11px] font-bold text-emerald-800">{lateProofMessage}</span>
                )}
              </div>
            </div>
          )}

          {sellerWhatsapp ? (
            <div className="space-y-1.5">
              <a
                href={
                  buildSafeWhatsAppUrl(
                    sellerWhatsapp,
                    buildOrderPaymentWhatsappMessage({
                      merchantName: storeTitle,
                      customerName: order.customerName,
                      orderNumber: order.orderNumber,
                      itemSummary: order.items
                        .map((it) => `${it.quantity}x ${it.product?.name || it.menuItem?.name || 'Item'}`)
                        .join(', '),
                      paymentMethodLabel: matchingEntry?.label || (order.paymentMethod || 'Direct Transfer').replace(/_/g, ' '),
                      paymentReference: order.paymentReference || lateRefInput || 'Will attach slip here',
                      orderAmount: `${currencySymbol}${order.totalAmount.toFixed(2)}`,
                    })
                  ) || '#'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] text-white p-4 rounded-2xl font-black text-sm shadow-lg shadow-[#25D366]/20 hover:bg-[#1ebd5a] active:scale-98 transition-all cursor-pointer"
              >
                <MessageSquare className="w-5 h-5" />
                Send Payment Details to WhatsApp ({storeTitle})
              </a>
              <p className="text-[11px] font-medium text-slate-600 text-center">
                Sending a WhatsApp message does not automatically mark your payment as received. {storeTitle} must confirm payment.
              </p>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-slate-100 text-slate-600 text-xs font-bold text-center">
              {storeTitle} has not added a WhatsApp number yet. Your order and reference are recorded inside their dashboard.
            </div>
          )}
        </div>

        {/* Rating & Review Section */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base">Rate Your Experience</h3>
                <p className="text-xs text-slate-500 font-medium">Leave feedback for {storeTitle}</p>
              </div>
            </div>
            {!isDelivered && (
              <button
                onClick={() => updateOrderStatus(order.id, 'DELIVERED')}
                className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                title="Mark delivered for testing"
              >
                Mark Delivered
              </button>
            )}
          </div>

          <p className="text-sm text-slate-600 mb-4 font-medium">
            Your honest rating helps other shoppers in your community find the best food and services on EABAY.
          </p>

          <button
            onClick={() => setReviewModalOpen(true)}
            className="w-full py-3.5 px-4 rounded-2xl bg-slate-900 text-white font-black text-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-sm active:scale-98"
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>Write Verified Review</span>
          </button>
        </div>

        {/* Support & Merchant Actions */}
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {merchant?.phone ? (
              <a 
                href={`tel:${merchant.phone}`}
                className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm font-black text-xs text-slate-800 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-emerald-600" /> Call {storeTitle}
              </a>
            ) : null}

            {((merchant as any)?.orderWhatsapp || merchant?.whatsapp) ? (
              <a 
                href={`https://wa.me/${((merchant as any)?.orderWhatsapp || merchant?.whatsapp)?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${storeTitle}, I have an inquiry about my EABAY order #${order.orderNumber}`)}`}
                target="_blank"
                rel="noreferrer"
                className="p-4 bg-[#25D366] text-white rounded-2xl font-black text-xs hover:bg-[#1ebd5a] transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp {storeTitle}
              </a>
            ) : null}
          </div>

          <button 
            onClick={() => setHelpModalOpen(true)}
            className="w-full p-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs transition-colors flex items-center justify-center gap-2 shadow-md"
          >
            <LifeBuoy className="w-4 h-4 text-emerald-400" /> Get Help with this Order (Missing, Late, Quality)
          </button>
        </div>
      </div>

      {helpModalOpen && (
        <OrderHelpModal
          isOpen={helpModalOpen}
          order={order}
          restaurant={restaurant}
          onClose={() => setHelpModalOpen(false)}
        />
      )}

      {reviewModalOpen && (
        <ReviewFormModal
          isOpen={reviewModalOpen}
          targetType={order.orderCategory === 'FOOD' ? 'RESTAURANT' : 'SHOP'}
          targetId={order.restaurantId || order.shopId || 'store-1'}
          targetName={storeTitle}
          parentBusinessId={order.restaurantId || order.shopId}
          eligibility={{
            eligible: true,
            orderId: order.id,
            orderNumber: order.orderNumber
          }}
          onClose={() => setReviewModalOpen(false)}
          onSuccess={() => setReviewModalOpen(false)}
        />
      )}
    </div>
  );
};
