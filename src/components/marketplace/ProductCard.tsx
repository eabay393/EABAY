import React from 'react';
import { Star, MapPin, Truck, Check, Heart, Plus, AlertCircle, ShoppingBag, ShieldCheck } from 'lucide-react';
import { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onShopClick?: (shopId: string, e: React.MouseEvent) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, onShopClick }) => {
  const { currentLocation, addToCart, favorites, toggleFavorite } = useAppStore();

  const isFavorite = favorites.includes(product.id);
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const isOutOfStock = product.stockQuantity <= 0 || product.status === 'OUT_OF_STOCK';
  const isLowStock = !isOutOfStock && product.stockQuantity <= (product.lowStockThreshold || 5);
  const hasDiscount = product.salePrice && product.salePrice > 0 && product.salePrice < product.price;
  const discountPercent = hasDiscount ? Math.round(((product.price - product.salePrice!) / product.price) * 100) : 0;
  const displayPrice = hasDiscount ? product.salePrice! : product.price;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;

    // If the product has required options, open the detail modal instead
    if (product.options && product.options.length > 0) {
      onSelect(product);
      return;
    }

    const unitPrice = (product.salePrice && product.salePrice > 0) ? product.salePrice : product.price;
    addToCart({
      id: `cart-prod-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      itemType: 'PRODUCT',
      shopId: product.shopId,
      shopName: product.shopName,
      product: product,
      quantity: 1,
      itemTotal: unitPrice
    });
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

  const primaryImage = product.images?.[0] || 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=600&auto=format&fit=crop';

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onSelect(product)}
      className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group cursor-pointer relative"
    >
      {/* Product Image Stage */}
      <div className="relative h-44 sm:h-52 bg-slate-100 overflow-hidden">
        <img
          src={primaryImage}
          alt={product.name}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=600&auto=format&fit=crop';
          }}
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
            <span className="px-2 py-0.5 bg-red-600 text-white font-black text-[11px] rounded-lg shadow-sm tracking-tight">
              -{discountPercent}% OFF
            </span>
          )}
          {product.isFeatured && (
            <span className="px-2 py-0.5 bg-[#0F172A] text-emerald-400 font-black text-[10px] rounded-lg shadow-sm">
              FEATURED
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

      {/* Product Information */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-grow">
        {/* Category & Shop */}
        <div className="flex items-center justify-between gap-1 mb-1.5 text-[11px] font-bold text-slate-500">
          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-semibold truncate max-w-[120px]">
            {product.category}
          </span>
          <button
            onClick={handleShopNameClick}
            className="hover:text-emerald-600 transition-colors flex items-center gap-1 truncate max-w-[140px]"
            title={product.shopName}
          >
            <span className="truncate">{product.shopName}</span>
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
          </button>
        </div>

        {/* Product Title */}
        <h3 className="font-black text-sm sm:text-base text-slate-900 leading-snug line-clamp-2 mb-2 group-hover:text-emerald-600 transition-colors">
          {product.name}
        </h3>

        {/* Ratings & Fulfillment details */}
        <div className="flex items-center gap-3 text-xs text-slate-600 mb-3">
          <div className="flex items-center gap-1 font-black text-slate-900">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating ? product.rating.toFixed(1) : '4.8'}</span>
            <span className="text-[10px] font-normal text-slate-400">({product.reviewCount || 0})</span>
          </div>
          {product.deliveryAvailable && (
            <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Truck className="w-3 h-3 text-slate-400" /> Delivery
            </span>
          )}
          {product.pickupAvailable && (
            <span className="text-[11px] font-medium text-emerald-600">
              Pickup
            </span>
          )}
        </div>

        {/* Bottom Bar: Price and Add Button */}
        <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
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
            {product.weight && (
              <span className="text-[10px] font-medium text-slate-400 block -mt-0.5">
                {product.weight}
              </span>
            )}
          </div>

          <button
            id={`quick-add-${product.id}`}
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-black flex items-center gap-1 transition-all ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-[#0F172A] text-white hover:bg-emerald-600 active:scale-95 shadow-sm'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
