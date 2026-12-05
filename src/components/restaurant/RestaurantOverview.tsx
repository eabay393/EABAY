import React from 'react';
import { 
  DollarSign, ShoppingBag, UtensilsCrossed, Star, TrendingUp, 
  Clock, CheckCircle2, AlertCircle, ArrowUpRight, Plus, Eye,
  Truck, ShoppingCart, Utensils, ShieldCheck
} from 'lucide-react';
import { Restaurant, Order, MenuItem, RestaurantReview } from '../../types';
import { RestaurantSectionId } from './RestaurantSidebar';

interface Props {
  restaurant: Restaurant;
  orders: Order[];
  menuItems: MenuItem[];
  reviews: RestaurantReview[];
  onNavigate: (section: RestaurantSectionId) => void;
  onToggleOpen: () => void;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
}

export const RestaurantOverview: React.FC<Props> = ({
  restaurant,
  orders,
  menuItems,
  reviews,
  onNavigate,
  onToggleOpen,
  onUpdateOrderStatus
}) => {
  const activeOrders = orders.filter(o => ['NEW', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'RIDER_ASSIGNED', 'PICKED_UP', 'ON_THE_WAY'].includes(o.status));
  const newOrders = orders.filter(o => o.status === 'NEW');
  const deliveredOrders = orders.filter(o => o.status === 'DELIVERED');
  
  const totalRevenue = orders
    .filter(o => o.paymentStatus === 'PAID' || o.paymentStatus === 'VERIFIED' || o.paymentStatus === 'PAYMENT_VERIFIED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingVerificationOrders = orders.filter(o => o.paymentStatus === 'PAYMENT_SUBMITTED');
  const lowStockItems = menuItems.filter(m => m.stockQuantity !== undefined && m.stockQuantity <= (m.lowStockThreshold || 5));

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : (restaurant.rating || 5.0).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Store Banner & Open/Pause Toggle */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
            <img 
              src={restaurant.logoUrl || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=120'} 
              alt={restaurant.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 leading-tight">{restaurant.name}</h1>
              <span className={`px-2 py-0.5 rounded-full text-xs font-black ${
                restaurant.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {restaurant.status}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-500 mt-1">
              {restaurant.location.city}, {restaurant.location.country || restaurant.countryCode} • {restaurant.cuisine.join(', ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={onToggleOpen}
            className={`flex-1 md:flex-initial px-5 py-2.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
              restaurant.isOpen 
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                : 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
            {restaurant.isOpen ? 'Store is OPEN' : 'Store is PAUSED'}
          </button>
          <button
            onClick={() => onNavigate('restaurant_profile')}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-colors"
          >
            Edit Profile
          </button>
        </div>
      </div>

      {/* Alert Banners if Action Required */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pendingVerificationOrders.length > 0 && (
          <div 
            onClick={() => onNavigate('payment_verification')}
            className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:bg-amber-100/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-amber-900 text-sm">Payment Verification Pending</h4>
                <p className="text-xs font-medium text-amber-700">{pendingVerificationOrders.length} customer payment proofs awaiting review</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-amber-800" />
          </div>
        )}

        {lowStockItems.length > 0 && (
          <div 
            onClick={() => onNavigate('inventory')}
            className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:bg-rose-100/70 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-rose-900 text-sm">Low Stock Alert</h4>
                <p className="text-xs font-medium text-rose-700">{lowStockItems.length} menu items are running low on inventory</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-rose-800" />
          </div>
        )}
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Total Revenue</span>
            <DollarSign className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">${totalRevenue.toFixed(2)}</div>
          <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> Live confirmed sales
          </span>
        </div>

        <div 
          onClick={() => onNavigate('orders')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm cursor-pointer hover:border-emerald-200 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Active Orders</span>
            <ShoppingBag className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{activeOrders.length}</div>
          <span className="text-[11px] font-bold text-blue-600 flex items-center gap-1 mt-1">
            {newOrders.length} need acceptance
          </span>
        </div>

        <div 
          onClick={() => onNavigate('food_items')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm cursor-pointer hover:border-emerald-200 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Menu Items</span>
            <UtensilsCrossed className="w-5 h-5 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{menuItems.length}</div>
          <span className="text-[11px] font-bold text-indigo-600 flex items-center gap-1 mt-1">
            {menuItems.filter(m => m.isAvailable).length} available now
          </span>
        </div>

        <div 
          onClick={() => onNavigate('reviews')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm cursor-pointer hover:border-emerald-200 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-black uppercase tracking-wider">Rating</span>
            <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">{averageRating} ★</div>
          <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1 mt-1">
            {reviews.length} customer reviews
          </span>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-sm">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 mb-4">Quick Management Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button 
            onClick={() => onNavigate('food_items')}
            className="flex items-center gap-2 p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold text-xs transition-colors"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add New Dish</span>
          </button>
          <button 
            onClick={() => onNavigate('orders')}
            className="flex items-center gap-2 p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold text-xs transition-colors"
          >
            <Clock className="w-4 h-4 text-blue-400" />
            <span>View Orders ({orders.length})</span>
          </button>
          <button 
            onClick={() => onNavigate('payment_verification')}
            className="flex items-center gap-2 p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold text-xs transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Verify Payments</span>
          </button>
          <button 
            onClick={() => onNavigate('promotions')}
            className="flex items-center gap-2 p-3.5 bg-slate-800 hover:bg-slate-700 rounded-2xl font-bold text-xs transition-colors"
          >
            <ArrowUpRight className="w-4 h-4 text-purple-400" />
            <span>Create Discount</span>
          </button>
        </div>
      </div>

      {/* Operational Modes Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${restaurant.hasDelivery ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-black text-sm text-slate-900">Delivery Service</div>
              <div className="text-xs font-bold text-slate-500">Radius: {restaurant.deliveryRadius || 10}km</div>
            </div>
          </div>
          <span className={`text-xs font-black px-2 py-1 rounded-md ${restaurant.hasDelivery ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
            {restaurant.hasDelivery ? 'Active' : 'Disabled'}
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${restaurant.hasTakeaway ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <div className="font-black text-sm text-slate-900">Takeaway / Pickup</div>
              <div className="text-xs font-bold text-slate-500">Prep: ~{restaurant.takeawayEstimatedPrepTime || 20}m</div>
            </div>
          </div>
          <span className={`text-xs font-black px-2 py-1 rounded-md ${restaurant.hasTakeaway ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'}`}>
            {restaurant.hasTakeaway ? 'Active' : 'Disabled'}
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${restaurant.hasEatIn ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <div className="font-black text-sm text-slate-900">Eat-in / Dine-in</div>
              <div className="text-xs font-bold text-slate-500">Max table: {restaurant.eatInMaxGuests || 8} guests</div>
            </div>
          </div>
          <span className={`text-xs font-black px-2 py-1 rounded-md ${restaurant.hasEatIn ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-600'}`}>
            {restaurant.hasEatIn ? 'Active' : 'Disabled'}
          </span>
        </div>
      </div>

      {/* Live Recent Orders List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-black text-slate-900 text-lg">Live Incoming & Active Orders</h3>
            <p className="text-xs font-bold text-slate-500">Directly control orders through preparation and fulfillment</p>
          </div>
          <button 
            onClick={() => onNavigate('orders')}
            className="text-xs font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            All Orders ({orders.length}) <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-600">No customer orders yet.</p>
            <p className="text-xs text-slate-400 mt-0.5">When customers order from your menu, orders will appear here live.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-slate-900">{order.orderNumber}</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      order.status === 'NEW' ? 'bg-blue-100 text-blue-800 animate-pulse' :
                      order.status === 'PREPARING' ? 'bg-amber-100 text-amber-800' :
                      order.status === 'READY_FOR_PICKUP' ? 'bg-indigo-100 text-indigo-800' :
                      order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {order.orderType}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-500 mt-1">
                    Customer: <span className="font-bold text-slate-700">{order.customerName}</span> ({order.customerPhone || 'No phone'}) • {order.items.length} items
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {order.items.map(i => `${i.quantity}x ${i.menuItem.name}`).join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-right">
                    <span className="font-black text-slate-900 text-base">{order.currency}{order.totalAmount.toFixed(2)}</span>
                    <div className="text-[10px] font-bold text-slate-400 capitalize">{order.paymentMethod}</div>
                  </div>

                  {order.status === 'NEW' && (
                    <button
                      onClick={() => onUpdateOrderStatus(order.id, 'ACCEPTED')}
                      className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors"
                    >
                      Accept
                    </button>
                  )}
                  {order.status === 'ACCEPTED' && (
                    <button
                      onClick={() => onUpdateOrderStatus(order.id, 'PREPARING')}
                      className="px-3.5 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-black transition-colors"
                    >
                      Cook
                    </button>
                  )}
                  {order.status === 'PREPARING' && (
                    <button
                      onClick={() => onUpdateOrderStatus(order.id, 'READY_FOR_PICKUP')}
                      className="px-3.5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-black transition-colors"
                    >
                      Ready
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
