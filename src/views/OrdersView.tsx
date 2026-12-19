import React, { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw, ShoppingBag, Clock, LifeBuoy, MessageSquare, Navigation, Radio, MapPin } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { OrderHelpModal } from '../components/support/OrderHelpModal';
import { LiveOrderTracker } from '../components/tracking/LiveOrderTracker';
import { Order } from '../types';
import { confirmUserAction } from '../lib/uiFeedback';
import { auth } from '../lib/firebase';
import { getAuthHeaders } from '../lib/authHeaders';

export const OrdersView: React.FC = () => {
  const { orders, restaurants, user, setActiveTab, addToCart, clearCart, setSelectedOrderId, upsertServerOrders, cartRestaurantId, language, openChat } = useAppStore();
  const { t } = useTranslation(language);
  const [helpOrder, setHelpOrder] = useState<Order | null>(null);
  const [selectedTrackOrderId, setSelectedTrackOrderId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncServerOrders = async () => {
      if (!auth.currentUser) return;
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/orders/my', { headers });
        if (!res.ok || !active) return;
        const data = await res.json().catch(() => ({}));
        if (active && Array.isArray(data.orders) && data.orders.length > 0) {
          upsertServerOrders(data.orders);
        }
      } catch {
        // Keep cached orders if offline
      }
    };
    void syncServerOrders();
    return () => {
      active = false;
    };
  }, [user?.uid, upsertServerOrders]);

  // Filter user orders, with safe fallback to demo orders if user has none yet
  const myOrders = orders.filter(o => !user?.uid || o.customerId === user?.uid || o.customerId === 'default-user' || o.customerId === 'current-user');
  const displayOrders = myOrders.length > 0 ? myOrders : orders.slice(0, 5);

  const activeTrackingOrder = displayOrders.find(o => o.id === selectedTrackOrderId) || 
    displayOrders.find(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED') || 
    displayOrders[0];

  const handleReorder = async (order: typeof orders[0]) => {
    if (cartRestaurantId && cartRestaurantId !== order.restaurantId) {
      const confirmed = await confirmUserAction({
        title: 'Replace Current Cart?',
        message: 'Reordering from this restaurant will replace items currently in your cart.',
        confirmLabel: 'Replace Cart',
      });
      if (!confirmed) return;
      clearCart();
    }
    
    // Add all items from the previous order to the cart
    order.items.forEach(item => {
      addToCart({ ...item, id: Math.random().toString(36).substring(7) }); // Gen new cart item IDs
    });
    
    setActiveTab('cart');
  };

  const handleTrack = (orderId: string) => {
    setSelectedOrderId(orderId);
    setActiveTab('order_flow');
  };

  const handleSelectLiveTrack = (orderId: string) => {
    setSelectedTrackOrderId(orderId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-24 bg-slate-50 min-h-screen animate-in fade-in duration-500">
      <div className="bg-white sticky top-0 z-30 border-b border-slate-100 px-4 py-4 flex items-center gap-4">
        <button onClick={() => setActiveTab('account')} className="p-2 hover:bg-slate-100 rounded-full transition-colors -ml-2">
          <ArrowLeft className="w-6 h-6 text-slate-900" />
        </button>
        <h2 className="text-xl font-black text-slate-900 leading-tight">{t('orders.title')}</h2>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        
        {/* --- LIVE LEAFLET ORDER TRACKER COMPONENT --- */}
        {activeTrackingOrder && (
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                Live Rider GPS Telemetry
              </span>
              {displayOrders.length > 1 && (
                <span className="text-[11px] font-bold text-slate-400">
                  Tracking Order #{activeTrackingOrder.orderNumber}
                </span>
              )}
            </div>

            <LiveOrderTracker 
              order={activeTrackingOrder}
              onOpenChat={(orderId) => openChat(orderId)}
            />
          </div>
        )}

        {/* Orders List Section */}
        <div className="flex items-center justify-between pt-2">
          <h3 className="text-lg font-black text-slate-900 font-display">
            Your Order History ({displayOrders.length})
          </h3>
        </div>

        {displayOrders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-black text-slate-900 mb-2">{t('orders.noOrders')}</h3>
            <p className="text-slate-500 font-medium mb-6">{t('orders.noOrdersDesc')}</p>
            <button 
              onClick={() => setActiveTab('food')}
              className="px-6 py-3 bg-[#0F172A] text-white rounded-xl font-bold hover:bg-slate-800 transition-colors"
            >
              {t('orders.startOrdering')}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {displayOrders.map(order => {
              const isDelivered = order.status === 'DELIVERED';
              const isCurrentlyTracking = activeTrackingOrder?.id === order.id;
              
              return (
                <div 
                  key={order.id} 
                  className={`bg-white p-5 rounded-3xl border transition-all ${
                    isCurrentlyTracking 
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' 
                      : 'border-slate-100 shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4 pb-4 border-b border-slate-50">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-black text-slate-900 mb-0.5">{order.restaurantName || order.shopName || 'Store'}</h3>
                        {isCurrentlyTracking && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center gap-1">
                            <Radio className="w-2.5 h-2.5 animate-pulse text-emerald-600" /> Live on Map
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(order.createdAt).toLocaleDateString()} • #{order.orderNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-slate-900 block">{order.currency}{order.totalAmount.toFixed(2)}</span>
                      <div className="flex items-center justify-end gap-1.5 mt-1">
                        {order.paymentStatus && (
                          <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md inline-block ${
                            order.paymentStatus === 'PAID'
                              ? 'bg-emerald-100 text-emerald-700'
                              : order.paymentStatus === 'PAYMENT_REJECTED' || order.paymentStatus === 'FAILED'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {order.paymentStatus.replace(/_/g, ' ')}
                          </span>
                        )}
                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md inline-block ${isDelivered ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-sm font-medium text-slate-600 mb-4 line-clamp-2">
                    {order.items.map(i => `${i.quantity}x ${i.product?.name || i.menuItem?.name || 'Item'}`).join(', ')}
                  </div>
                  
                  <div className="flex flex-wrap gap-2.5">
                    {/* Live Leaflet GPS Map Button */}
                    <button 
                      onClick={() => handleSelectLiveTrack(order.id)}
                      className={`flex-1 min-w-[130px] py-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all text-xs cursor-pointer ${
                        isCurrentlyTracking
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      <Navigation className={`w-3.5 h-3.5 ${isCurrentlyTracking ? 'animate-pulse' : ''}`} />
                      <span>{isCurrentlyTracking ? 'Viewing on Map' : 'Live GPS Map'}</span>
                    </button>

                    {!isDelivered && order.status !== 'CANCELLED' && (
                      <button 
                        onClick={() => handleTrack(order.id)}
                        className="flex-1 min-w-[110px] py-3 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors text-xs"
                      >
                        {t('orders.trackOrder')}
                      </button>
                    )}

                    <button 
                      onClick={() => handleReorder(order)}
                      className="px-3.5 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-1.5 hover:bg-slate-200 transition-colors text-xs"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t('orders.orderAgain')}</span>
                    </button>

                    <button 
                      onClick={() => openChat(order.id)}
                      className="px-3.5 py-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors text-xs shrink-0"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                      Chat
                    </button>

                    <button 
                      onClick={() => setHelpOrder(order)}
                      className="px-3.5 py-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors text-xs shrink-0"
                    >
                      <LifeBuoy className="w-3.5 h-3.5 text-emerald-600" />
                      Help
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {helpOrder && (
        <OrderHelpModal
          isOpen={Boolean(helpOrder)}
          order={helpOrder}
          restaurant={(restaurants || []).find(r => r.id === helpOrder.restaurantId)}
          onClose={() => setHelpOrder(null)}
        />
      )}
    </div>
  );
};
