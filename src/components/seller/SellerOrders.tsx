import React, { useState } from 'react';
import { 
  Package, Search, Eye, CheckCircle2, Clock, Truck, 
  X, AlertCircle, Phone, MapPin, DollarSign, Calendar, ChevronRight,
  Filter, FileText, ArrowRight
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { confirmUserAction } from '../../lib/uiFeedback';
import { ProtectedFilePreview } from '../common/ProtectedFilePreview';
import { MerchantDeliveryDispatchCard } from '../delivery/MerchantDeliveryDispatchCard';

interface SellerOrdersProps {
  shopId: string;
  shopName: string;
  orders: Order[];
  currencySymbol: string;
}

export const SellerOrders: React.FC<SellerOrdersProps> = ({
  shopId,
  shopName,
  orders,
  currencySymbol
}) => {
  const { updateOrderStatus, addAuditLog, user } = useAppStore();

  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);

  // Filter orders by shop items and status
  const shopOrders = orders.filter(o => {
    const hasItem = o.items?.some(i => i.shopId === shopId || i.restaurantId === shopId);
    return hasItem;
  });

  const filteredOrders = shopOrders.filter(o => {
    const matchesStatus = selectedStatus === 'ALL' || o.status === selectedStatus;
    const matchesSearch = (o.orderNumber && o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (o.customerName && o.customerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          o.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleUpdateStatus = (orderId: string, newStatus: OrderStatus) => {
    updateOrderStatus(orderId, newStatus);
    addAuditLog({
      action: 'UPDATE_STATUS',
      entityId: orderId,
      entityType: 'ORDER',
      performedBy: user?.uid || 'SELLER',
      performedByName: shopName,
      details: `Order status updated to ${newStatus}`
    });

    if (viewingOrder && viewingOrder.id === orderId) {
      setViewingOrder({ ...viewingOrder, status: newStatus });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Customer Orders</h2>
          <p className="text-xs text-slate-500">Track, prepare, and fulfill marketplace orders.</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-slate-100 rounded-xl text-xs font-black text-slate-700">
            {shopOrders.length} Total Orders
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by Order # or Customer Name..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar w-full md:w-auto">
          {['ALL', 'PENDING', 'CONFIRMED', 'PROCESSING', 'READY_FOR_PICKUP', 'DELIVERED', 'CANCELLED'].map(st => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedStatus === st
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-black text-slate-800">No orders matching criteria</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Incoming buyer orders will appear here as soon as orders are placed.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Order Details</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Items</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Fulfillment Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Order Details */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-black text-slate-900 block text-xs">
                        {order.orderNumber || order.id}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block">{order.customerName || 'Customer'}</span>
                      <span className="text-[10px] text-slate-400">{order.customerPhone || 'No phone'}</span>
                    </td>

                    {/* Items summary */}
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-700">{order.items?.length || 0} Products</span>
                      <span className="text-[10px] text-slate-400 block truncate max-w-[150px]">
                        {order.items?.map(i => i.product?.name || i.menuItem?.name).join(', ')}
                      </span>
                    </td>

                    {/* Total */}
                    <td className="py-3.5 px-4 font-black text-slate-900">
                      {currencySymbol}{(order.totalAmount || order.total || 0).toFixed(2)}
                    </td>

                    {/* Payment */}
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        order.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800' :
                        order.paymentStatus === 'FAILED' ? 'bg-red-100 text-red-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {order.paymentStatus}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {order.paymentMethod?.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black inline-block ${
                        order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                        order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                        order.status === 'READY_FOR_PICKUP' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setViewingOrder(order)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-[#0F172A] hover:text-white rounded-xl text-xs font-bold transition-colors"
                      >
                        Manage
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDER DETAILS & ACTION MODAL */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div 
            className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div>
                <h3 className="text-base font-black text-slate-900 font-display">
                  Order #{viewingOrder.orderNumber || viewingOrder.id}
                </h3>
                <span className="text-xs text-slate-400">
                  Placed on {new Date(viewingOrder.createdAt).toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => setViewingOrder(null)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              
              {/* Status Update Quick Bar */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Update Order Status
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Current: <strong className="text-slate-900">{viewingOrder.status}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {viewingOrder.status === 'NEW' && (
                    <button
                      onClick={() => handleUpdateStatus(viewingOrder.id, 'ACCEPTED')}
                      className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold"
                    >
                      Accept Order
                    </button>
                  )}
                  {(viewingOrder.status === 'NEW' || viewingOrder.status === 'ACCEPTED') && (
                    <button
                      onClick={() => handleUpdateStatus(viewingOrder.id, 'PROCESSING')}
                      className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold"
                    >
                      Start Packing / Processing
                    </button>
                  )}
                  {viewingOrder.status === 'PROCESSING' && (
                    <button
                      onClick={() => handleUpdateStatus(viewingOrder.id, 'READY_FOR_PICKUP')}
                      className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold"
                    >
                      Ready for Pickup / Dispatch
                    </button>
                  )}
                  {(viewingOrder.status === 'READY_FOR_PICKUP' || viewingOrder.status === 'PROCESSING') && (
                    <button
                      onClick={() => handleUpdateStatus(viewingOrder.id, 'DELIVERED')}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                    >
                      Mark as Delivered / Completed
                    </button>
                  )}
                  {viewingOrder.status !== 'CANCELLED' && viewingOrder.status !== 'DELIVERED' && (
                    <button
                      onClick={async () => {
                        const confirmed = await confirmUserAction({
                          title: 'Cancel Order',
                          message: 'Are you sure you want to cancel this customer order?',
                          confirmLabel: 'Cancel Order',
                          destructive: true,
                        });
                        if (confirmed) {
                          handleUpdateStatus(viewingOrder.id, 'CANCELLED');
                        }
                      }}
                      className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Customer & Address Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5">
                  <span className="font-black text-slate-900 block uppercase tracking-wider text-[10px] text-slate-400">
                    Customer Information
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm">{viewingOrder.customerName || 'Customer'}</h4>
                  <p className="text-slate-500">{viewingOrder.customerPhone || 'No Phone'}</p>
                  <p className="text-slate-500">{viewingOrder.customerEmail || 'No Email'}</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5">
                  <span className="font-black text-slate-900 block uppercase tracking-wider text-[10px] text-slate-400">
                    Delivery Address
                  </span>
                  <div className="flex items-start gap-1.5 text-slate-700 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      {viewingOrder.deliveryAddress?.address || viewingOrder.deliveryAddress?.addressLine1 || 'Store Pickup'}, {viewingOrder.deliveryAddress?.city || ''}
                    </span>
                  </div>
                  {(viewingOrder.deliveryInstructions || viewingOrder.deliveryAddress?.instructions) && (
                    <p className="text-[11px] text-slate-400 italic">
                      Note: {viewingOrder.deliveryInstructions || viewingOrder.deliveryAddress?.instructions}
                    </p>
                  )}
                </div>
              </div>

              {/* Order Items Table */}
              <div className="space-y-2">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Items Ordered
                </span>
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
                  {viewingOrder.items?.map((item, idx) => (
                    <div key={idx} className="p-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-700 text-xs">
                          {item.quantity}x
                        </span>
                        <div>
                          <h5 className="font-bold text-slate-900">
                            {item.product?.name || item.menuItem?.name}
                          </h5>
                          {/* Options selected */}
                          {item.options && item.options.length > 0 && (
                            <span className="text-[11px] text-slate-500 block">
                              Options: {item.options.map(o => `${o.groupName}: ${o.optionName}`).join(', ')}
                            </span>
                          )}
                          {/* Addons selected */}
                          {item.selectedAddons && item.selectedAddons.length > 0 && (
                            <span className="text-[11px] text-emerald-700 font-medium block">
                              Extras: {item.selectedAddons.map(a => a.name).join(', ')}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="font-black text-slate-900">
                        {currencySymbol}{(item.itemTotal || 0).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Totals */}
              <div className="p-4 bg-slate-50 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span className="font-bold text-slate-900">{currencySymbol}{(viewingOrder.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Delivery Fee:</span>
                  <span className="font-bold text-slate-900">{currencySymbol}{(viewingOrder.deliveryFee || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-black text-sm pt-2 border-t border-slate-200">
                  <span>Total Payable:</span>
                  <span>{currencySymbol}{(viewingOrder.totalAmount || viewingOrder.total || 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Payment Proof & Delivery Partner Dispatch */}
              {viewingOrder.paymentProofUrl && (
                <ProtectedFilePreview
                  fileUrl={viewingOrder.paymentProofUrl}
                  filename={`Payment-Proof-${viewingOrder.orderNumber || viewingOrder.id}`}
                  label="Customer Payment Proof"
                  compact
                />
              )}

              {viewingOrder.paymentReference && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs">
                  <span className="font-bold text-amber-900">Payment Reference: </span>
                  <span className="font-mono font-black text-slate-900">{viewingOrder.paymentReference}</span>
                </div>
              )}

              {viewingOrder.status !== 'CANCELLED' && viewingOrder.status !== 'DELIVERED' && (
                <MerchantDeliveryDispatchCard
                  order={viewingOrder}
                  source="SHOP"
                  merchantId={shopId}
                  merchantOwnerId={viewingOrder.merchantOwnerId || user?.uid || ''}
                  merchantName={shopName}
                  merchantPickupAddress={viewingOrder.deliveryAddress?.city || shopName}
                  merchantWhatsapp={user?.phone || ''}
                />
              )}

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-end">
              <button
                onClick={() => setViewingOrder(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
