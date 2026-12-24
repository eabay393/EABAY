import React, { useState } from 'react';
import { 
  X, Star, MapPin, Truck, ShieldCheck, Heart, Minus, Plus, 
  ShoppingBag, Check, AlertCircle, Share2, Store, ArrowRight, RotateCcw
} from 'lucide-react';
import { Product, ProductOptionGroup, ProductAddon, Shop } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { ReviewsSection } from '../reviews/ReviewsSection';
import { favoritesService } from '../../lib/favorites/favoritesService';

interface ProductDetailModalProps {
  product: Product;
  shop?: Shop;
  onClose: () => void;
  onOpenShop?: (shopId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  shop,
  onClose,
  onOpenShop
}) => {
  const { 
    currentLocation, addToCart, favorites, toggleFavorite, 
    productReviews, addProductReview, user, setActiveTab 
  } = useAppStore();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, { name: string; priceDelta?: number }>>(() => {
    const initial: Record<string, { name: string; priceDelta?: number }> = {};
    if (product.options) {
      product.options.forEach(group => {
        if (group.values.length > 0) {
          initial[group.name] = group.values[0];
        }
      });
    }
    return initial;
  });

  const [selectedAddons, setSelectedAddons] = useState<ProductAddon[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setModalTab] = useState<'DETAILS' | 'REVIEWS' | 'SELLER'>('DETAILS');

  // New review state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const isFavorite = favorites.includes(product.id);
  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const isOutOfStock = product.stockQuantity <= 0 || product.status === 'OUT_OF_STOCK';
  const isLowStock = !isOutOfStock && product.stockQuantity <= (product.lowStockThreshold || 5);
  const basePrice = (product.salePrice && product.salePrice > 0) ? product.salePrice : product.price;

  // Options price delta
  const optionsDelta = Object.values(selectedOptions).reduce((sum, opt) => sum + (opt.priceDelta || 0), 0);
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitTotal = basePrice + optionsDelta + addonsTotal;
  const totalPrice = unitTotal * quantity;

  const relevantReviews = productReviews.filter(r => r.productId === product.id);

  const handleToggleAddon = (addon: ProductAddon) => {
    if (selectedAddons.some(a => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter(a => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const handleSelectOption = (groupName: string, value: { name: string; priceDelta?: number }) => {
    setSelectedOptions(prev => ({ ...prev, [groupName]: value }));
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;

    const optionsArray = Object.entries(selectedOptions).map(([group, val]) => ({
      groupName: group,
      optionName: val.name,
      price: val.priceDelta || 0
    }));

    const selectedOptionsMap: { [key: string]: string } = {};
    Object.entries(selectedOptions).forEach(([group, val]) => {
      selectedOptionsMap[group] = val.name;
    });

    const success = addToCart({
      id: `cart-prod-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      itemType: 'PRODUCT',
      shopId: product.shopId,
      shopName: product.shopName,
      product: product,
      quantity: quantity,
      options: optionsArray,
      selectedOptions: selectedOptionsMap,
      selectedAddons: selectedAddons,
      itemTotal: totalPrice
    });

    if (success) {
      onClose();
    }
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setActiveTab('cart');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingReview(true);
    addProductReview({
      id: `rev-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      shopId: product.shopId,
      orderId: 'MKT-ORD-VERIFIED',
      customerId: user?.uid || 'guest-user',
      customerName: user?.displayName || 'Verified Buyer',
      rating: newRating,
      comment: newComment.trim(),
      createdAt: Date.now()
    });

    setNewComment('');
    setIsSubmittingReview(false);
  };

  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Sticky Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white z-10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 text-xs font-black rounded-lg">
              {product.category}
            </span>
            {product.sku && (
              <span className="text-[11px] font-mono text-slate-400">SKU: {product.sku}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                toggleFavorite(product.id);
                if (user) {
                  favoritesService.toggleFavorite(user.uid, {
                    targetType: 'PRODUCT',
                    targetId: product.id,
                    targetName: product.name,
                    targetSubtitle: product.shopName,
                    targetImage: images[0],
                    targetPrice: basePrice,
                    targetRating: product.rating,
                    location: shop?.city || 'Local'
                  });
                }
              }}
              className="p-2 text-slate-400 hover:text-red-500 rounded-full hover:bg-slate-100 transition-colors"
              title="Add to favorites"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            
            {/* Gallery Column */}
            <div className="space-y-3">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/60">
                <img
                  src={images[activeImageIndex]}
                  alt={product.name}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop';
                  }}
                  className="w-full h-full object-cover"
                />

                {isOutOfStock && (
                  <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
                    <span className="bg-white px-4 py-2 rounded-xl font-black text-sm text-red-600 shadow-xl tracking-wider">
                      OUT OF STOCK
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        activeImageIndex === idx ? 'border-emerald-600 scale-95 shadow-sm' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Seller mini pill */}
              <div 
                onClick={() => onOpenShop && onOpenShop(product.shopId)}
                className="p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/70 rounded-2xl flex items-center justify-between cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-sm shrink-0 overflow-hidden">
                    {shop?.logoUrl ? (
                      <img
                        src={shop.logoUrl}
                        alt={product.shopName}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Store className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-slate-900 flex items-center gap-1">
                      {product.shopName}
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">Verified EABAY Seller</p>
                  </div>
                </div>
                <span className="text-xs font-black text-emerald-700 flex items-center gap-0.5">
                  Visit Store <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* Product Details & Selection Column */}
            <div className="space-y-5 flex flex-col">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight mb-2 font-display">
                  {product.name}
                </h1>

                {/* Rating & reviews counter */}
                <div className="flex items-center gap-2 text-sm text-slate-600 mb-3">
                  <div className="flex items-center gap-1 font-black text-slate-900">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>{product.rating ? product.rating.toFixed(1) : '4.9'}</span>
                  </div>
                  <span className="text-slate-300">•</span>
                  <button 
                    onClick={() => setModalTab('REVIEWS')}
                    className="text-slate-600 hover:text-emerald-600 font-semibold underline underline-offset-2"
                  >
                    {relevantReviews.length} Reviews
                  </button>
                  <span className="text-slate-300">•</span>
                  {isOutOfStock ? (
                    <span className="text-red-600 font-bold text-xs">Out of Stock</span>
                  ) : isLowStock ? (
                    <span className="text-amber-600 font-bold text-xs flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Only {product.stockQuantity} remaining
                    </span>
                  ) : (
                    <span className="text-emerald-600 font-bold text-xs">
                      In Stock ({product.stockQuantity} available)
                    </span>
                  )}
                </div>

                {/* Price Display */}
                <div className="flex items-baseline gap-2 py-2 border-y border-slate-100">
                  <span className="text-3xl font-black text-slate-900">
                    {currencySymbol}{unitTotal.toFixed(2)}
                  </span>
                  {product.salePrice && product.salePrice > 0 && product.salePrice < product.price && (
                    <span className="text-base font-bold text-slate-400 line-through">
                      {currencySymbol}{product.price.toFixed(2)}
                    </span>
                  )}
                  {product.weight && (
                    <span className="text-xs font-medium text-slate-500 ml-2">
                      ({product.weight})
                    </span>
                  )}
                </div>
              </div>

              {/* Options Groups (e.g. Grind Type, Size, Color) */}
              {product.options && product.options.map(group => (
                <div key={group.name} className="space-y-2">
                  <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                    {group.name}: <span className="text-emerald-600 normal-case font-bold">{selectedOptions[group.name]?.name}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {group.values.map(val => {
                      const isSelected = selectedOptions[group.name]?.name === val.name;
                      return (
                        <button
                          key={val.name}
                          onClick={() => handleSelectOption(group.name, val)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                            isSelected
                              ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {val.name}
                          {val.priceDelta && val.priceDelta > 0 ? ` (+${currencySymbol}${val.priceDelta.toFixed(2)})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Addons (e.g. Gift Packaging, Accessories) */}
              {product.addons && product.addons.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                    Optional Add-ons & Extras
                  </label>
                  <div className="space-y-2">
                    {product.addons.map(addon => {
                      const isSelected = selectedAddons.some(a => a.id === addon.id);
                      return (
                        <div
                          key={addon.id}
                          onClick={() => handleToggleAddon(addon)}
                          className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-emerald-50/60 border-emerald-500'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                              isSelected ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                            }`}>
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="text-xs font-bold text-slate-800">{addon.name}</span>
                          </div>
                          <span className="text-xs font-black text-slate-900">
                            +{currencySymbol}{addon.price.toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Stepper */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Quantity
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      className="w-8 h-8 rounded-xl bg-white text-slate-700 flex items-center justify-center shadow-sm disabled:opacity-40 hover:bg-slate-50 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-black text-slate-900 text-sm min-w-[24px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))}
                      disabled={quantity >= product.stockQuantity || isOutOfStock}
                      className="w-8 h-8 rounded-xl bg-white text-slate-700 flex items-center justify-center shadow-sm disabled:opacity-40 hover:bg-slate-50 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-xs text-slate-500 font-medium">
                    Total: <strong className="text-slate-900 font-black">{currencySymbol}{totalPrice.toFixed(2)}</strong>
                  </span>
                </div>
              </div>

              {/* Delivery / Fulfillment Highlights */}
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-start gap-2">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900 block">Express Delivery</span>
                    <span className="text-slate-500 text-[11px]">
                      {shop?.deliveryFee ? `${currencySymbol}${shop.deliveryFee.toFixed(2)} Delivery` : 'Available to your area'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-start gap-2">
                  <RotateCcw className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-900 block">7-Day Guarantee</span>
                    <span className="text-slate-500 text-[11px]">Genuine verified goods</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Lower Tabs: Description, Reviews, Policies */}
          <div className="mt-8 border-t border-slate-100 pt-6">
            <div className="flex border-b border-slate-200 gap-6 mb-4">
              <button
                onClick={() => setModalTab('DETAILS')}
                className={`pb-3 text-sm font-black transition-all border-b-2 ${
                  activeTab === 'DETAILS'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                Description & Specs
              </button>
              <button
                onClick={() => setModalTab('REVIEWS')}
                className={`pb-3 text-sm font-black transition-all border-b-2 ${
                  activeTab === 'REVIEWS'
                    ? 'border-[#0F172A] text-[#0F172A]'
                    : 'border-transparent text-slate-400 hover:text-slate-700'
                }`}
              >
                Customer Reviews ({relevantReviews.length})
              </button>
            </div>

            {activeTab === 'DETAILS' && (
              <div className="space-y-4 text-sm text-slate-600 leading-relaxed max-w-3xl">
                <p>{product.description}</p>

                {/* Specs List */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {product.sku && (
                    <div className="p-2.5 bg-slate-50 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">SKU</span>
                      <span className="font-bold text-slate-900">{product.sku}</span>
                    </div>
                  )}
                  {product.weight && (
                    <div className="p-2.5 bg-slate-50 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Weight</span>
                      <span className="font-bold text-slate-900">{product.weight}</span>
                    </div>
                  )}
                  {product.size && (
                    <div className="p-2.5 bg-slate-50 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Size</span>
                      <span className="font-bold text-slate-900">{product.size}</span>
                    </div>
                  )}
                  {product.color && (
                    <div className="p-2.5 bg-slate-50 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Color</span>
                      <span className="font-bold text-slate-900">{product.color}</span>
                    </div>
                  )}
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Category</span>
                    <span className="font-bold text-slate-900">{product.category}</span>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Seller</span>
                    <span className="font-bold text-slate-900">{product.shopName}</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'REVIEWS' && (
              <div className="space-y-6 pt-2">
                <ReviewsSection
                  targetType="PRODUCT"
                  targetId={product.id}
                  targetName={product.name}
                  parentBusinessId={product.shopId}
                />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Fixed Action Bar */}
        <div className="px-5 py-4 border-t border-slate-100 bg-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block uppercase">Subtotal</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              {currencySymbol}{totalPrice.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all ${
                isOutOfStock
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`px-6 py-3 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition-all ${
                isOutOfStock
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-[#0F172A] text-white hover:bg-emerald-600 shadow-md active:scale-95'
              }`}
            >
              <span>Buy Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
