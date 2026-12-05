import React, { useState } from 'react';
import { 
  X, Heart, Star, Truck, MapPin, Plus, Minus, ShoppingBag, 
  MessageSquare, Phone, ShieldCheck, Check, AlertCircle, Sparkles, Share2 
} from 'lucide-react';
import { Product, Shop } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface GroceryProductDetailModalProps {
  product: Product;
  shop?: Shop;
  onClose: () => void;
  onShopClick?: (shopId: string) => void;
}

export const GroceryProductDetailModal: React.FC<GroceryProductDetailModalProps> = ({
  product,
  shop,
  onClose,
  onShopClick
}) => {
  const { 
    currentLocation, 
    cart, 
    addToCart, 
    updateCartItemQuantity, 
    favorites, 
    toggleFavorite, 
    setActiveTab,
    productReviews
  } = useAppStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  const isFavorite = favorites.includes(product.id);
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const isOutOfStock = product.stockQuantity <= 0 || product.status === 'OUT_OF_STOCK';
  const isLowStock = !isOutOfStock && product.stockQuantity <= (product.lowStockThreshold || 5);
  const hasDiscount = !!(product.salePrice && product.salePrice > 0 && product.salePrice < product.price);
  const discountPercent = hasDiscount ? Math.round(((product.price - product.salePrice!) / product.price) * 100) : 0;
  const unitPrice = hasDiscount ? product.salePrice! : product.price;
  const totalPrice = unitPrice * quantity;

  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=800&auto=format&fit=crop'];

  const unitLabel = product.unitDisplay || product.weight || (product.unit ? `1 ${product.unit.toLowerCase()}` : '1 item');

  // Filter reviews for this product
  const reviews = productReviews.filter(r => r.productId === product.id);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    
    // Check if product already in cart
    const existingIndex = cart.findIndex(item => item.product?.id === product.id);
    if (existingIndex > -1) {
      const existingItem = cart[existingIndex];
      const newQty = Math.min(product.stockQuantity, existingItem.quantity + quantity);
      updateCartItemQuantity(existingItem.id, newQty);
    } else {
      addToCart({
        id: `cart-groc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        itemType: 'PRODUCT',
        shopId: product.shopId,
        shopName: product.shopName,
        product: product,
        quantity: quantity,
        unitDisplay: unitLabel,
        itemTotal: unitPrice * quantity
      });
    }
    onClose();
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    handleAddToCart();
    setActiveTab('checkout');
  };

  const handleWhatsApp = () => {
    const storePhone = shop?.phone || '+27110000000';
    const cleanPhone = storePhone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(
      `Hello ${product.shopName}, I would like to inquire about "${product.name}" (${unitLabel}) priced at ${currencySymbol}${unitPrice.toFixed(2)} on EABAY Groceries. Is it available for delivery?`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  const handleCall = () => {
    const storePhone = shop?.phone || '+27110000000';
    window.location.href = `tel:${storePhone}`;
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Check out ${product.name} on EABAY Groceries!`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-slate-100 my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              {product.groceryCategory || product.category}
            </span>
            {product.brand && (
              <span className="text-xs font-semibold text-slate-500">
                {product.brand}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleShare}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative"
              title="Share product"
            >
              <Share2 className="w-5 h-5" />
              {copiedLink && (
                <span className="absolute -bottom-7 right-0 text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded shadow">
                  Copied!
                </span>
              )}
            </button>
            <button
              onClick={() => toggleFavorite(product.id)}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-slate-100 rounded-full transition-colors"
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-grow">
          {/* Main Image and Gallery */}
          <div className="space-y-3">
            <div className="relative h-64 sm:h-80 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200/70">
              <img
                src={images[activeImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <div className="absolute top-3 left-3 bg-emerald-600 text-white text-xs font-black px-3 py-1 rounded-xl shadow-md">
                  SAVE {discountPercent}% OFF
                </div>
              )}
              {isOutOfStock && (
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
                  <span className="bg-white text-red-600 font-black text-sm px-4 py-2 rounded-xl shadow-lg">
                    CURRENTLY OUT OF STOCK
                  </span>
                </div>
              )}
            </div>

            {/* Gallery Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      activeImageIndex === idx ? 'border-emerald-600 scale-105 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight mb-2">
              {product.name}
            </h1>

            {/* Price Row */}
            <div className="flex items-baseline gap-3 mb-3">
              <span className="text-2xl sm:text-3xl font-black text-emerald-700">
                {currencySymbol}{unitPrice.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="text-base font-bold text-slate-400 line-through">
                  {currencySymbol}{product.price.toFixed(2)}
                </span>
              )}
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                per {unitLabel}
              </span>
            </div>

            {/* Stock and Ratings Bar */}
            <div className="flex flex-wrap items-center gap-3 py-3 border-y border-slate-100 text-xs">
              <div className="flex items-center gap-1 font-bold text-slate-800">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-black">{product.rating ? product.rating.toFixed(1) : '4.9'}</span>
                <span className="text-slate-400">({reviews.length || product.reviewCount || 12} reviews)</span>
              </div>

              <span className="text-slate-300">•</span>

              {isOutOfStock ? (
                <span className="font-bold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="font-bold text-amber-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Low Stock: Only {product.stockQuantity} remaining
                </span>
              ) : (
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <Check className="w-4 h-4" /> In Stock ({product.stockQuantity} units available)
                </span>
              )}
            </div>
          </div>

          {/* Store Card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-slate-400 font-bold">
                {shop?.logoUrl ? (
                  <img src={shop.logoUrl} alt={product.shopName} className="w-full h-full object-cover" />
                ) : (
                  <ShoppingBag className="w-6 h-6 text-emerald-600" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-black text-sm text-slate-900">{product.shopName}</h4>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  {shop?.city ? `${shop.address ? shop.address + ', ' : ''}${shop.city}` : 'Local Grocery Market'}
                </p>
              </div>
            </div>

            {onShopClick && (
              <button
                onClick={() => onShopClick(product.shopId)}
                className="px-3 py-1.5 bg-white border border-slate-200 hover:border-emerald-500 text-emerald-700 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0"
              >
                View Store
              </button>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Description</h3>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              {product.description}
            </p>
          </div>

          {/* Delivery & Fulfillment info */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Local Delivery</p>
                <p className="text-slate-500 mt-0.5">
                  {product.deliveryAvailable ? 'Available same-day directly to your door' : 'Delivery unavailable'}
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Store Pickup</p>
                <p className="text-slate-500 mt-0.5">
                  {product.pickupAvailable ? 'Ready for quick in-store collection' : 'Pickup unavailable'}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Seller Direct Actions */}
          <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
            <h4 className="text-xs font-black text-emerald-900 mb-2">Direct Seller Contact</h4>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleWhatsApp}
                className="py-2.5 px-3 bg-[#25D366] text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 hover:bg-[#20bd5a] transition-colors shadow-xs"
              >
                <MessageSquare className="w-4 h-4" />
                WhatsApp Seller
              </button>
              <button
                onClick={handleCall}
                className="py-2.5 px-3 bg-slate-900 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 hover:bg-slate-800 transition-colors shadow-xs"
              >
                <Phone className="w-4 h-4" />
                Call Store
              </button>
            </div>
          </div>
        </div>

        {/* Modal Bottom Bar with Quantity & Order Actions */}
        <div className="p-4 border-t border-slate-100 bg-white sticky bottom-0 z-20 space-y-3">
          <div className="flex items-center justify-between gap-4">
            {/* Quantity Stepper */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500">Quantity:</span>
              <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || isOutOfStock}
                  className="w-8 h-8 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center font-black transition-colors shadow-xs"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center font-black text-slate-900 text-sm">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))}
                  disabled={quantity >= product.stockQuantity || isOutOfStock}
                  className="w-8 h-8 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center font-black transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Live Total */}
            <div className="text-right">
              <span className="text-xs text-slate-400 block font-medium">Subtotal</span>
              <span className="text-xl font-black text-slate-900">
                {currencySymbol}{totalPrice.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Action Buttons: Add to Cart & Buy Now */}
          <div className="grid grid-cols-2 gap-3">
            <button
              id="grocery-modal-add-cart"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`py-3.5 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-98'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>
            <button
              id="grocery-modal-buy-now"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`py-3.5 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
                isOutOfStock
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-98 shadow-emerald-600/20'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
