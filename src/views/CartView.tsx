import React, { useState } from 'react';
import { ArrowLeft, Trash2, Minus, Plus, ShoppingBag, Clock, Bike, Truck, Store } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useTranslation } from '../lib/i18n';
import { DEMO_RESTAURANTS } from '../data';

export const CartView: React.FC = () => {
  const { 
    cart, 
    cartRestaurantId, 
    cartShopId, 
    shops, 
    restaurants, 
    removeFromCart, 
    updateCartItemQuantity, 
    setActiveTab, 
    currentLocation, 
    clearCart,
    language 
  } = useAppStore();
  const { t } = useTranslation(language);

  const [orderType, setOrderType] = useState<'DELIVERY' | 'TAKEAWAY' | 'EAT_IN'>('DELIVERY');

  const activeRestaurant = restaurants.find(r => r.id === cartRestaurantId) || DEMO_RESTAURANTS.find(r => r.id === cartRestaurantId);
  const activeShop = shops.find(s => s.id === cartShopId);
  const isShopOrGrocery = !!activeShop || cart.some(i => i.itemType === 'PRODUCT');
  const isGrocery = isShopOrGrocery && (activeShop?.isGroceryStore || activeShop?.storeType === 'GROCERY' || cart.some(i => i.product?.isGrocery));

  const storeName = activeShop ? activeShop.name : (activeRestaurant ? activeRestaurant.name : (cart[0]?.shopName || 'Store'));
  const minOrder = activeShop ? (activeShop.minOrder || 0) : (activeRestaurant ? activeRestaurant.minOrder : 0);
  const storeDeliveryFee = activeShop ? activeShop.deliveryFee : (activeRestaurant ? activeRestaurant.deliveryFee : 2.50);

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center pb-24 animate-in fade-in">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-slate-300" />
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2">{t('market.basketEmpty')}</h2>
        <p className="text-slate-500 font-medium mb-8 max-w-sm">
          {t('market.basketEmptyDesc')}
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <button 
            onClick={() => setActiveTab('groceries')}
            className="px-6 py-3.5 bg-emerald-600 text-white rounded-2xl font-black shadow-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            {t('market.browseGroceries')}
          </button>
          <button 
            onClick={() => setActiveTab('food')}
            className="px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-black shadow-lg hover:bg-slate-800 transition-colors"
          >
            {t('food.browseRestaurants')}
          </button>
        </div>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + item.itemTotal, 0);
  const deliveryFee = orderType === 'DELIVERY' ? storeDeliveryFee : 0;
  const platformFee = 1.50; // simple static fee
  const discount = 0;
  const total = subtotal + deliveryFee + platformFee - discount;

  const handleCheckout = () => {
    setActiveTab('checkout');
  };

  const handleBackNavigation = () => {
    if (isGrocery) {
      setActiveTab('groceries');
    } else if (isShopOrGrocery) {
      setActiveTab('shop');
    } else {
      setActiveTab('food');
    }
  };

  const availableOrderTypes: Array<'DELIVERY' | 'TAKEAWAY' | 'EAT_IN'> = isShopOrGrocery 
    ? ['DELIVERY', 'TAKEAWAY'] 
    : ['DELIVERY', 'TAKEAWAY', 'EAT_IN'];

  return (
    <div className="pb-32 bg-slate-50 min-h-screen animate-in fade-in duration-300">
      {/* Top bar */}
      <div className="bg-white sticky top-0 z-30 border-b border-slate-100 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={handleBackNavigation} 
            className="p-2 hover:bg-slate-100 rounded-full transition-colors -ml-2"
          >
            <ArrowLeft className="w-6 h-6 text-slate-900" />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-900 leading-tight">Your Cart</h2>
            <p className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <Store className="w-3 h-3 text-emerald-600" />
              {storeName}
            </p>
          </div>
        </div>

        <button
          onClick={clearCart}
          className="text-xs font-bold text-red-600 hover:text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="max-w-3xl mx-auto p-4 space-y-6">
        
        {/* Order Type Toggle */}
        <div className="bg-white p-1.5 rounded-2xl border border-slate-200 flex shadow-xs">
          {availableOrderTypes.map((type) => (
            <button
              key={type}
              onClick={() => setOrderType(type)}
              className={`flex-1 py-2.5 text-xs sm:text-sm font-black rounded-xl transition-all ${
                orderType === type 
                  ? 'bg-[#0F172A] text-white shadow-md' 
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {type === 'TAKEAWAY' ? (isShopOrGrocery ? 'STORE PICKUP' : 'TAKEAWAY') : type.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Cart Items List */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {cart.map((item, index) => {
            const itemName = item.product ? item.product.name : (item.menuItem ? item.menuItem.name : 'Item');
            const itemImg = item.product ? (item.product.images?.[0] || '') : (item.menuItem?.imageUrl || '');
            const itemUnit = item.unitDisplay || item.product?.unitDisplay || item.product?.weight;

            return (
              <div key={item.id} className={`p-4 flex gap-4 ${index !== cart.length - 1 ? 'border-b border-slate-100' : ''}`}>
                <div className="w-16 h-16 rounded-xl bg-slate-100 shrink-0 overflow-hidden border border-slate-200">
                  {itemImg ? (
                    <img src={itemImg} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h3 className="font-black text-slate-900 text-sm sm:text-base leading-snug">
                        {itemName}
                      </h3>
                      {itemUnit && (
                        <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                          {itemUnit}
                        </span>
                      )}
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)} 
                      className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Options List for Food or Variations */}
                  {item.options && item.options.length > 0 && (
                    <ul className="text-xs font-medium text-slate-500 my-1.5">
                      {item.options.map((opt, i) => (
                        <li key={i}>• {opt.optionName} {opt.price > 0 ? `(+${currencySymbol}${opt.price.toFixed(2)})` : ''}</li>
                      ))}
                    </ul>
                  )}
                  
                  {item.specialInstructions && (
                    <p className="text-xs font-medium text-amber-600 mb-2 bg-amber-50 p-2 rounded-lg border border-amber-100">
                      Note: {item.specialInstructions}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <span className="font-black text-slate-900 text-base">
                      {currencySymbol}{item.itemTotal.toFixed(2)}
                    </span>
                    
                    <div className="flex items-center gap-3 bg-slate-50 p-1 rounded-full border border-slate-200">
                      <button 
                        onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-full bg-white text-slate-600 flex items-center justify-center shadow-xs hover:text-slate-900"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-black text-slate-900 text-xs sm:text-sm min-w-[14px] text-center">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => {
                          const maxStock = item.product?.stockQuantity || 99;
                          if (item.quantity < maxStock) {
                            updateCartItemQuantity(item.id, item.quantity + 1);
                          }
                        }}
                        className="w-7 h-7 rounded-full bg-white text-slate-600 flex items-center justify-center shadow-xs hover:text-slate-900"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-center">
            <button 
              onClick={handleBackNavigation}
              className="text-xs sm:text-sm font-black text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              + Add more items from {storeName}
            </button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <h3 className="font-black text-slate-900 mb-4">{t('common.details')}</h3>
          <div className="space-y-3 text-sm font-medium text-slate-600 mb-4 pb-4 border-b border-slate-100">
            <div className="flex justify-between">
              <span>{t('food.subtotal')}</span>
              <span className="font-black text-slate-900">{currencySymbol}{subtotal.toFixed(2)}</span>
            </div>
            {orderType === 'DELIVERY' && (
              <div className="flex justify-between">
                <span>{t('food.deliveryFee')}</span>
                <span className="font-black text-slate-900">
                  {deliveryFee === 0 ? 'Free' : `${currencySymbol}${deliveryFee.toFixed(2)}`}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span>{t('food.platformFee')}</span>
              <span className="font-black text-slate-900">{currencySymbol}{platformFee.toFixed(2)}</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-black text-slate-900 text-lg">{t('food.total')}</span>
            <span className="font-black text-emerald-600 text-2xl">{currencySymbol}{total.toFixed(2)}</span>
          </div>
        </div>

      </div>

      {/* Floating Checkout Bar */}
      <div className="fixed bottom-[80px] lg:bottom-4 left-0 w-full px-4 z-40">
        <div className="max-w-3xl mx-auto">
          <button 
            id="cart-checkout-btn"
            onClick={handleCheckout}
            disabled={subtotal < minOrder}
            className={`w-full flex items-center justify-between p-4 rounded-2xl font-black shadow-lg transition-colors ${
              subtotal < minOrder 
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20 active:scale-98'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
              <span>{t('food.checkout')} • {orderType.replace('_', ' ')}</span>
            </div>
            <div className="flex items-center gap-3">
              {subtotal < minOrder ? (
                <span className="text-xs">{t('food.minOrder')} {currencySymbol}{minOrder.toFixed(2)}</span>
              ) : (
                <span className="text-lg">{currencySymbol}{total.toFixed(2)}</span>
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
