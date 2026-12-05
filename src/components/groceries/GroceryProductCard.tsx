import React from 'react';
import { Star, Truck, Heart, Plus, Minus, AlertCircle, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface GroceryProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onShopClick?: (shopId: string, e: React.MouseEvent) => void;
}

export const GroceryProductCard: React.FC<GroceryProductCardProps> = ({
  product,
  onSelect,
  onShopClick
}) => {
  const { 
    currentLocation, 
    cart, 
    addToCart, 
    updateCartItemQuantity, 
    removeFromCart, 
    favorites, 
    toggleFavorite 
  } = useAppStore();

  const isFavorite = favorites.includes(product.id);
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const isOutOfStock = product.stockQuantity <= 0 || product.status === 'OUT_OF_STOCK';
  const isLowStock = !isOutOfStock && product.stockQuantity <= (product.lowStockThreshold || 5);
  const hasDiscount = !!(product.salePrice && product.salePrice > 0 && product.salePrice < product.price);
  const discountPercent = hasDiscount ? Math.round(((product.price - product.salePrice!) / product.price) * 100) : 0;
  const displayPrice = hasDiscount ? product.salePrice! : product.price;

  // Find if already in cart
  const cartItem = cart.find(item => item.product?.id === product.id);
  const currentQuantity = cartItem ? cartItem.quantity : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    if (currentQuantity === 0) {
      addToCart({
        id: `cart-groc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        itemType: 'PRODUCT',
        shopId: product.shopId,
        shopName: product.shopName,
        product: product,
        quantity: 1,
        unitDisplay: product.unitDisplay || product.weight || '1 item',
        itemTotal: displayPrice
      });
    } else {
      if (currentQuantity < product.stockQuantity) {
        updateCartItemQuantity(cartItem!.id, currentQuantity + 1);
      }
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!cartItem) return;
    if (currentQuantity <= 1) {
      removeFromCart(cartItem.id);
    } else {
      updateCartItemQuantity(cartItem.id, currentQuantity - 1);
    }
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  const handleShopNameClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onShopClick) {
      onShopClick(product.shopId, e);
    }
  };

  const primaryImage = product.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop';
  const unitLabel = product.unitDisplay || product.weight || (product.unit ? `1 ${product.unit.toLowerCase()}` : '1 item');

  return (
    <div
      id={`grocery-card-${product.id}`}
      onClick={() => onSelect(product)}
      className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all duration-300 flex flex-col group cursor-pointer relative"
    >
      {/* Product Image Stage */}
      <div className="relative h-44 sm:h-48 bg-slate-100 overflow-hidden">
        <img
          src={primaryImage}
          alt={product.name}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
          loading="lazy"
        />

        {/* Favorite Button */}
        <button
          id={`fav-btn-${product.id}`}
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className="absolute top-2.5 right-2.5 p-2 bg-white/90 backdrop-blur-md rounded-full text-slate-400 hover:text-red-500 hover:bg-white transition-all shadow-sm z-10"
        >
          <Heart className={`w-4 h-4 transition-colors ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          {hasDiscount && (
            <span className="px-2 py-0.5 bg-emerald-600 text-white font-black text-[11px] rounded-lg shadow-sm tracking-tight">
              SAVE {discountPercent}%
            </span>
          )}
          {product.brand && (
            <span className="px-2 py-0.5 bg-slate-900/80 backdrop-blur-sm text-white font-bold text-[10px] rounded-lg shadow-sm">
              {product.brand}
            </span>
          )}
        </div>

        {/* Stock Status Pill on Image */}
        {isOutOfStock ? (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center z-10">
            <span className="bg-white px-3 py-1 rounded-lg font-black text-xs text-red-600 shadow-lg tracking-wider">
              OUT OF STOCK
            </span>
          </div>
        ) : isLowStock ? (
          <div className="absolute bottom-2 left-2 z-10">
            <span className="px-2 py-0.5 bg-amber-500 text-white font-bold text-[10px] rounded-md shadow-sm flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Only {product.stockQuantity} left
            </span>
          </div>
        ) : null}
      </div>

      {/* Product Details */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-grow">
        {/* Store & Category */}
        <div className="flex items-center justify-between gap-1 mb-1.5 text-[11px] font-bold text-slate-500">
          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold truncate max-w-[110px]">
            {product.groceryCategory || product.category}
          </span>
          <button
            onClick={handleShopNameClick}
            className="hover:text-emerald-600 transition-colors flex items-center gap-1 truncate max-w-[130px]"
            title={product.shopName}
          >
            <span className="truncate">{product.shopName}</span>
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
          </button>
        </div>

        {/* Title */}
        <h3 className="font-black text-sm text-slate-900 leading-snug line-clamp-2 mb-1.5 group-hover:text-emerald-600 transition-colors">
          {product.name}
        </h3>

        {/* Unit & Rating */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
          <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
            {unitLabel}
          </span>
          <div className="flex items-center gap-1 font-bold text-slate-800">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating ? product.rating.toFixed(1) : '4.9'}</span>
          </div>
        </div>

        {/* Price & Quantity Controls */}
        <div className="mt-auto pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-black text-base sm:text-lg text-slate-900">
                {currencySymbol}{displayPrice.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="text-xs font-semibold text-slate-400 line-through">
                  {currencySymbol}{product.price.toFixed(2)}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium text-slate-400 block -mt-0.5">
              per {unitLabel}
            </span>
          </div>

          {/* Add to Cart or Quantity Stepper */}
          {currentQuantity > 0 ? (
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="flex items-center bg-emerald-50 border border-emerald-200 rounded-xl p-0.5 shadow-sm"
            >
              <button
                id={`decr-${product.id}`}
                onClick={handleDecrement}
                className="w-7 h-7 rounded-lg bg-white text-emerald-700 hover:bg-emerald-100 flex items-center justify-center font-black transition-colors shadow-xs"
                title="Decrease"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-black text-emerald-800 min-w-[20px] text-center">
                {currentQuantity}
              </span>
              <button
                id={`incr-${product.id}`}
                onClick={handleQuickAdd}
                disabled={currentQuantity >= product.stockQuantity}
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-black transition-colors shadow-xs ${
                  currentQuantity >= product.stockQuantity
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
                title="Increase"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              id={`quick-add-${product.id}`}
              onClick={handleQuickAdd}
              disabled={isOutOfStock}
              className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 shadow-sm'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
