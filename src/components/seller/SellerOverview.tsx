import React from 'react';
import { 
  DollarSign, ShoppingBag, Package, AlertCircle, 
  TrendingUp, Star, Clock, CheckCircle2, ArrowRight, ShieldAlert,
  Plus, Boxes, RotateCcw, Truck
} from 'lucide-react';
import { Shop, Product, Order, ProductReview, ProductReturn } from '../../types';
import { SellerSectionId } from './SellerSidebar';

interface SellerOverviewProps {
  currentShop: Shop;
  products: Product[];
  orders: Order[];
  reviews: ProductReview[];
  returns: ProductReturn[];
  currencySymbol: string;
  onNavigate: (section: SellerSectionId) => void;
  onSelectProduct: (product: Product) => void;
}

export const SellerOverview: React.FC<SellerOverviewProps> = ({
  currentShop,
  products,
  orders,
  reviews,
  returns,
  currencySymbol,
  onNavigate,
  onSelectProduct
}) => {
  // Scoped KPIs
  const totalSales = orders
    .filter(o => o.paymentStatus === 'PAID')
    .reduce((sum, o) => sum + (o.totalAmount || o.total || 0), 0);

  const pendingOrders = orders.filter(o => o.status === 'NEW' || o.status === 'PROCESSING');
  const lowStockProducts = products.filter(p => p.stockQuantity <= (p.lowStockThreshold || 5));
  const pendingReturns = returns.filter(r => r.status === 'UNDER_REVIEW');

  const isApproved = currentShop.status === 'APPROVED';

  return (
    <div className="space-y-6">
      
      {/* Verification Notice Banner if not Approved */}
      {!isApproved && (
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/80 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-black text-amber-900">
                Merchant Application Status: <span className="underline">{currentShop.status}</span>
              </h4>
              <p className="text-xs text-amber-700 mt-0.5 font-medium">
                Your store is currently in compliance review. Products will be visible to buyers in the public marketplace once approved by EABAY Administration.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('verification')}
            className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black shrink-0 transition-colors"
          >
            Check Documents
          </button>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Gross Sales</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 font-display">
              {currencySymbol}{totalSales.toFixed(2)}
            </h3>
            <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" /> Paid & Settled
            </span>
          </div>
        </div>

        {/* Orders */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Orders</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 font-display">
              {orders.length}
            </h3>
            <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1 mt-1">
              <Clock className="w-3 h-3" /> {pendingOrders.length} pending fulfillment
            </span>
          </div>
        </div>

        {/* Catalog Items */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Products</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 font-display">
              {products.length}
            </h3>
            <span className={`text-[11px] font-bold flex items-center gap-1 mt-1 ${lowStockProducts.length > 0 ? 'text-red-500' : 'text-slate-400'}`}>
              <AlertCircle className="w-3 h-3" /> {lowStockProducts.length} low stock alerts
            </span>
          </div>
        </div>

        {/* Rating */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Store Rating</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 font-display">
              {currentShop.rating ? currentShop.rating.toFixed(1) : '5.0'}
            </h3>
            <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-1">
              Based on {reviews.length} product reviews
            </span>
          </div>
        </div>

      </div>

      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => onNavigate('products')}
          className="px-4 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>

        <button
          onClick={() => onNavigate('inventory')}
          className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <Boxes className="w-4 h-4 text-emerald-600" /> Quick Stock Adjust
        </button>

        <button
          onClick={() => onNavigate('returns')}
          className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
        >
          <RotateCcw className="w-4 h-4 text-blue-600" /> Return Requests ({pendingReturns.length})
        </button>
      </div>

      {/* Two Column Layout: Recent Orders & Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Orders (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900 font-display">Recent Store Orders</h3>
              <p className="text-xs text-slate-400">Incoming buyer orders requiring packing or dispatch.</p>
            </div>
            <button
              onClick={() => onNavigate('orders')}
              className="text-xs font-black text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="py-10 text-center text-slate-400">
              <Package className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs font-medium">No orders received yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {orders.slice(0, 5).map(order => (
                <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 font-bold text-xs">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {order.orderNumber || order.id}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          order.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' :
                          order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 block">
                        {order.items?.length || 0} items • {order.deliveryAddress?.city || 'Local Delivery'}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-black text-xs text-slate-900 block">
                      {currencySymbol}{(order.totalAmount || order.total || 0).toFixed(2)}
                    </span>
                    <span className={`text-[10px] font-bold ${
                      order.paymentStatus === 'PAID' ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts & Health (1 Col) */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 font-display">Inventory Alerts</h3>
            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-[10px] font-black rounded-full">
              {lowStockProducts.length} Items
            </span>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
              <p className="text-xs font-bold text-slate-700">Stock Levels Healthy</p>
              <p className="text-[11px] text-slate-400 mt-0.5">All products have adequate inventory.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {lowStockProducts.slice(0, 5).map(prod => (
                <div 
                  key={prod.id} 
                  onClick={() => onSelectProduct(prod)}
                  className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-100 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <img
                      src={prod.images?.[0] || 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=100&auto=format&fit=crop'}
                      alt=""
                      className="w-8 h-8 rounded-lg object-cover shrink-0"
                    />
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{prod.name}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">SKU: {prod.sku || 'N/A'}</span>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black shrink-0 ${
                    prod.stockQuantity === 0 ? 'bg-red-600 text-white' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {prod.stockQuantity === 0 ? 'OUT' : `${prod.stockQuantity} Left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
