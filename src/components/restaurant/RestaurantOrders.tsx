import React, { useState } from 'react';
import { 
  ShoppingBag, Search, Filter, Clock, CheckCircle2, ChefHat, 
  Package, Bike, MapPin, XCircle, Eye, Printer, Phone, CalendarClock,
  ArrowRight, ShieldCheck, AlertTriangle
} from 'lucide-react';
import { Order, OrderStatus, Restaurant } from '../../types';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';
import { MerchantDeliveryDispatchCard } from '../delivery/MerchantDeliveryDispatchCard';

interface Props {
  restaurant?: Restaurant;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdatePaymentStatus?: (orderId: string, status: Order['paymentStatus']) => void;
}

const ORDER_STATUS_TABS: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'All Orders', value: 'ALL' },
  { label: 'New', value: 'NEW' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Preparing', value: 'PREPARING' },
  { label: 'Ready', value: 'READY_FOR_PICKUP' },
  { label: 'Rider Assigned', value: 'RIDER_ASSIGNED' },
  { label: 'Picked Up', value: 'PICKED_UP' },
  { label: 'On The Way', value: 'ON_THE_WAY' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export const RestaurantOrders: React.FC<Props> = ({
  restaurant,
  orders,
  onUpdateOrderStatus,
  onUpdatePaymentStatus
}) => {
  const [selectedTab, setSelectedTab] = useState<OrderStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Out of ingredients');

  const filteredOrders = orders.filter(order => {
    const matchesTab = selectedTab === 'ALL' || order.status === selectedTab;
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.customerPhone && order.customerPhone.includes(searchQuery));
    return matchesTab && matchesSearch;
  });

  const getNextStatusAction = (status: OrderStatus) => {
    switch (status) {
      case 'NEW':
        return { label: 'Accept Order', nextStatus: 'ACCEPTED' as OrderStatus, color: 'bg-emerald-500 hover:bg-emerald-600', icon: CheckCircle2 };
      case 'ACCEPTED':
        return { label: 'Start Preparing', nextStatus: 'PREPARING' as OrderStatus, color: 'bg-blue-500 hover:bg-blue-600', icon: ChefHat };
      case 'PREPARING':
        return { label: 'Mark Ready for Pickup', nextStatus: 'READY_FOR_PICKUP' as OrderStatus, color: 'bg-indigo-500 hover:bg-indigo-600', icon: Package };
      case 'READY_FOR_PICKUP':
        return { label: 'Assign Rider / Pickup', nextStatus: 'RIDER_ASSIGNED' as OrderStatus, color: 'bg-amber-500 hover:bg-amber-600', icon: Bike };
      case 'RIDER_ASSIGNED':
        return { label: 'Handover to Rider', nextStatus: 'PICKED_UP' as OrderStatus, color: 'bg-purple-500 hover:bg-purple-600', icon: Bike };
      case 'PICKED_UP':
        return { label: 'Confirm En Route', nextStatus: 'ON_THE_WAY' as OrderStatus, color: 'bg-teal-500 hover:bg-teal-600', icon: Bike };
      case 'ON_THE_WAY':
        return { label: 'Confirm Delivered', nextStatus: 'DELIVERED' as OrderStatus, color: 'bg-emerald-600 hover:bg-emerald-700', icon: CheckCircle2 };
      default:
        return null;
    }
  };

  const handlePrint = (order: Order) => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Order Management</h2>
          <p className="text-xs font-bold text-slate-500">Track and advance customer orders in real time</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by # or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {ORDER_STATUS_TABS.map(tab => {
          const count = tab.value === 'ALL' 
            ? orders.length 
            : orders.filter(o => o.status === tab.value).length;

          return (
            <button
              key={tab.value}
              onClick={() => setSelectedTab(tab.value)}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedTab === tab.value
                  ? 'bg-[#0F172A] text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                selectedTab === tab.value ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-black text-slate-800 text-base">No Orders Found</h3>
          <p className="text-xs text-slate-500 mt-1">There are no orders matching this filter or search query.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredOrders.map(order => {
            const nextAction = getNextStatusAction(order.status);

            return (
              <div 
                key={order.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 hover:border-slate-200 transition-all"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-black text-base text-slate-900">{order.orderNumber}</span>
                    <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      order.status === 'NEW' ? 'bg-blue-100 text-blue-800 animate-pulse' :
                      order.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-800' :
                      order.status === 'PREPARING' ? 'bg-amber-100 text-amber-800' :
                      order.status === 'READY_FOR_PICKUP' ? 'bg-indigo-100 text-indigo-800' :
                      order.status === 'RIDER_ASSIGNED' ? 'bg-purple-100 text-purple-800' :
                      order.status === 'PICKED_UP' ? 'bg-teal-100 text-teal-800' :
                      order.status === 'ON_THE_WAY' ? 'bg-cyan-100 text-cyan-800' :
                      order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                      {order.orderType}
                    </span>
                    {order.isScheduled && (
                      <span className="text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <CalendarClock className="w-3 h-3" /> Scheduled: {order.pickupTime}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-600 font-medium">
                    Customer: <strong className="text-slate-900">{order.customerName}</strong>
                    {order.customerPhone && <span className="ml-2 text-slate-500">({order.customerPhone})</span>}
                  </div>

                  {order.deliveryAddress && (
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{order.deliveryAddress.address || `${order.deliveryAddress.city}, ${order.deliveryAddress.countryCode}`}</span>
                    </div>
                  )}

                  {/* Items summary */}
                  <div className="mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-700 space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between font-medium">
                        <span>
                          <strong className="text-slate-900">{item.quantity}x</strong> {item.menuItem.name}
                          {item.options && item.options.length > 0 && (
                            <span className="text-slate-500 ml-1">
                              ({item.options.map(o => o.optionName).join(', ')})
                            </span>
                          )}
                        </span>
                        <span className="font-bold text-slate-800">{order.currency}{item.itemTotal.toFixed(2)}</span>
                      </div>
                    ))}
                    {order.deliveryInstructions && (
                      <div className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg mt-1">
                        Note: {order.deliveryInstructions}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-[11px] font-bold text-slate-400">
                    <span>Placed: {new Date(order.createdAt).toLocaleTimeString()}</span>
                    <span>•</span>
                    <span className="capitalize">Method: {order.paymentMethod}</span>
                    <span>•</span>
                    <span className={`font-black ${
                      order.paymentStatus === 'PAID' || order.paymentStatus === 'PAYMENT_VERIFIED' ? 'text-emerald-600' :
                      order.paymentStatus === 'PAYMENT_SUBMITTED' ? 'text-amber-600' : 'text-slate-500'
                    }`}>
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>

                {/* Total & Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-end gap-3 w-full lg:w-auto shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0">
                  <div className="text-right">
                    <div className="text-xl font-black text-slate-900">{order.currency}{order.totalAmount.toFixed(2)}</div>
                    <div className="text-[11px] font-bold text-slate-400">Subtotal: {order.currency}{order.subtotal.toFixed(2)}</div>
                  </div>

                  <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>

                    {nextAction && (
                      <button
                        onClick={() => onUpdateOrderStatus(order.id, nextAction.nextStatus)}
                        className={`px-4 py-2 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm ${nextAction.color}`}
                      >
                        <nextAction.icon className="w-3.5 h-3.5" />
                        {nextAction.label}
                      </button>
                    )}

                    {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowCancelModal(true);
                        }}
                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-black transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && !showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900">{selectedOrder.orderNumber}</h3>
                <p className="text-xs font-bold text-slate-500">Order Details & Receipt</p>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Customer & Delivery */}
            <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-100 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Customer:</span>
                <span className="font-black text-slate-900">{selectedOrder.customerName}</span>
              </div>
              {selectedOrder.customerPhone && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Phone:</span>
                  <span className="font-black text-slate-900">{selectedOrder.customerPhone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Order Type:</span>
                <span className="font-black text-slate-900 uppercase">{selectedOrder.orderType}</span>
              </div>
              {selectedOrder.deliveryAddress && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-bold">Delivery Address:</span>
                  <span className="font-bold text-slate-800 text-right max-w-[200px]">
                    {selectedOrder.deliveryAddress.address || selectedOrder.deliveryAddress.city}
                  </span>
                </div>
              )}
            </div>

            {/* Items */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Ordered Items</h4>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl p-3">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="py-2.5 flex justify-between items-start text-xs">
                    <div>
                      <div className="font-black text-slate-900">{item.quantity}x {item.menuItem.name}</div>
                      {item.options && item.options.length > 0 && (
                        <div className="text-slate-500 text-[11px] mt-0.5">
                          {item.options.map(o => o.optionName).join(', ')}
                        </div>
                      )}
                      {item.specialInstructions && (
                        <div className="text-amber-700 text-[11px] mt-0.5 italic">
                          "{item.specialInstructions}"
                        </div>
                      )}
                    </div>
                    <div className="font-black text-slate-900">{selectedOrder.currency}{item.itemTotal.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment & Totals */}
            <div className="bg-slate-50 rounded-2xl p-4 space-y-2 text-xs border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Subtotal:</span>
                <span className="font-black text-slate-900">{selectedOrder.currency}{selectedOrder.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Delivery Fee:</span>
                <span className="font-black text-slate-900">{selectedOrder.currency}{selectedOrder.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Platform Fee:</span>
                <span className="font-black text-slate-900">{selectedOrder.currency}{selectedOrder.platformFee.toFixed(2)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount:</span>
                  <span>-{selectedOrder.currency}{selectedOrder.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm">
                <span className="font-black text-slate-900">Total Amount:</span>
                <span className="font-black text-emerald-600">{selectedOrder.currency}{selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Proof & Delivery Partner Dispatch */}
            {selectedOrder.paymentProofUrl && (
              <ProtectedFilePreview
                fileUrl={selectedOrder.paymentProofUrl}
                filename={`Payment-Proof-${selectedOrder.orderNumber}`}
                label="Customer Payment Proof"
                compact
              />
            )}

            {selectedOrder.paymentReference && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs">
                <span className="font-bold text-amber-900">Payment Reference: </span>
                <span className="font-mono font-black text-slate-900">{selectedOrder.paymentReference}</span>
              </div>
            )}

            {selectedOrder.status !== 'CANCELLED' && selectedOrder.status !== 'DELIVERED' && (
              <MerchantDeliveryDispatchCard
                order={selectedOrder}
                source="RESTAURANT"
                merchantId={selectedOrder.restaurantId || restaurant?.id || ''}
                merchantOwnerId={selectedOrder.merchantOwnerId || restaurant?.ownerId || ''}
                merchantName={selectedOrder.restaurantName || restaurant?.name || 'Restaurant'}
                merchantPickupAddress={restaurant?.location?.address || restaurant?.location?.city || (restaurant as any)?.address || (restaurant as any)?.city || ''}
                merchantWhatsapp={restaurant?.whatsapp || restaurant?.phone || ''}
              />
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => handlePrint(selectedOrder)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-black text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4" /> Print Kitchen Ticket
              </button>
              <button
                onClick={() => setSelectedOrder(null)}
                className="flex-1 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl font-black text-xs transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {selectedOrder && showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-black text-lg text-slate-900">Cancel Order {selectedOrder.orderNumber}?</h3>
            </div>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Cancelling will immediately notify the customer. Please specify the reason for cancellation:
            </p>

            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="Out of ingredients">Out of ingredients</option>
              <option value="Restaurant is too busy / over capacity">Restaurant is too busy / over capacity</option>
              <option value="Kitchen is closing early">Kitchen is closing early</option>
              <option value="Item pricing or details incorrect">Item pricing or details incorrect</option>
              <option value="Unable to deliver to customer location">Unable to deliver to customer location</option>
            </select>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black text-xs transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => {
                  onUpdateOrderStatus(selectedOrder.id, 'CANCELLED');
                  setShowCancelModal(false);
                  setSelectedOrder(null);
                }}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-black text-xs transition-colors shadow-lg shadow-rose-600/20"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
