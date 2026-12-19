import React, { useState } from 'react';
import { 
  Plus, Search, Edit2, Trash2, CheckCircle2, XCircle, AlertCircle, 
  Image as ImageIcon, DollarSign, Clock, Layers, Sparkles, Tag, Eye, EyeOff, Upload, Loader2
} from 'lucide-react';
import { MenuItem, MenuCategory, Restaurant } from '../../types';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import { confirmUserAction } from '../../lib/uiFeedback';

interface Props {
  restaurant: Restaurant;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  onAddMenuItem: (item: MenuItem) => void;
  onUpdateMenuItem: (item: MenuItem) => void;
  onDeleteMenuItem: (itemId: string) => void;
}

export const RestaurantFoodItems: React.FC<Props> = ({
  restaurant,
  categories,
  menuItems,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('0');
  const [salePrice, setSalePrice] = useState('');
  const [preparationTimeMinutes, setPreparationTimeMinutes] = useState('15');
  const [imageUrl, setImageUrl] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [stockQuantity, setStockQuantity] = useState('50');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [specialInstructionsAllowed, setSpecialInstructionsAllowed] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadProgress, setImageUploadProgress] = useState(0);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [imageUploadSuccess, setImageUploadSuccess] = useState<string | null>(null);

  const handleDishImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploadingImage(true);
    setImageUploadProgress(0);
    setImageUploadError(null);
    setImageUploadSuccess(null);
    const res = await cloudStorageService.replaceFile(imageUrl, file, file.name, 'restaurant-images', {
      entityId: restaurant.id,
      entityType: 'restaurant_dish_image',
      onProgress: setImageUploadProgress,
    });
    setIsUploadingImage(false);
    if (!res.success || !res.url) {
      setImageUploadError(res.error || 'Image upload failed.');
      return;
    }
    setImageUrl(res.url);
    setImageUploadSuccess(res.deduplicated ? 'Reused existing dish photo.' : 'Dish image uploaded to Supabase.');
  };

  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.categoryId === selectedCategory || item.category === selectedCategory;
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setCategoryId(categories[0]?.id || '');
    setPrice('12.99');
    setSalePrice('');
    setPreparationTimeMinutes('20');
    setImageUrl('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600');
    setIsAvailable(true);
    setStockQuantity('30');
    setLowStockThreshold('5');
    setSpecialInstructionsAllowed(true);
    setIsFeatured(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setCategoryId(item.categoryId);
    setPrice(item.price.toString());
    setSalePrice(item.salePrice ? item.salePrice.toString() : '');
    setPreparationTimeMinutes((item.preparationTimeMinutes || 20).toString());
    setImageUrl(item.imageUrl || '');
    setIsAvailable(item.isAvailable);
    setStockQuantity((item.stockQuantity !== undefined ? item.stockQuantity : 50).toString());
    setLowStockThreshold((item.lowStockThreshold || 5).toString());
    setSpecialInstructionsAllowed(item.specialInstructionsAllowed !== false);
    setIsFeatured(!!item.isFeatured);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(price) || 0;
    const parsedSale = salePrice ? parseFloat(salePrice) : undefined;
    const parsedStock = parseInt(stockQuantity, 10) || 0;
    const parsedLowStock = parseInt(lowStockThreshold, 10) || 5;
    const parsedPrepTime = parseInt(preparationTimeMinutes, 10) || 15;

    const categoryName = categories.find(c => c.id === categoryId)?.name || 'General';

    if (editingItem) {
      const updated: MenuItem = {
        ...editingItem,
        name,
        description,
        category: categoryName,
        categoryId: categoryId || editingItem.categoryId,
        price: parsedPrice,
        salePrice: parsedSale,
        preparationTimeMinutes: parsedPrepTime,
        prepTimeMinutes: parsedPrepTime,
        imageUrl,
        isAvailable: parsedStock > 0 ? isAvailable : false,
        stockQuantity: parsedStock,
        lowStockThreshold: parsedLowStock,
        availability: parsedStock <= 0 ? 'OUT_OF_STOCK' : isAvailable ? 'IN_STOCK' : 'UNAVAILABLE',
        specialInstructionsAllowed,
        isFeatured
      };
      onUpdateMenuItem(updated);
    } else {
      const newItem: MenuItem = {
        id: 'item-' + Date.now(),
        restaurantId: restaurant.id,
        category: categoryName,
        categoryId: categoryId || categories[0]?.id || 'cat-general',
        name,
        description,
        price: parsedPrice,
        salePrice: parsedSale,
        preparationTimeMinutes: parsedPrepTime,
        prepTimeMinutes: parsedPrepTime,
        imageUrl,
        isAvailable: parsedStock > 0 ? isAvailable : false,
        stockQuantity: parsedStock,
        lowStockThreshold: parsedLowStock,
        availability: parsedStock <= 0 ? 'OUT_OF_STOCK' : isAvailable ? 'IN_STOCK' : 'UNAVAILABLE',
        specialInstructionsAllowed,
        isFeatured,
        options: []
      };
      onAddMenuItem(newItem);
    }

    setIsModalOpen(false);
  };

  const handleToggleAvailability = (item: MenuItem) => {
    onUpdateMenuItem({
      ...item,
      isAvailable: !item.isAvailable,
      availability: !item.isAvailable ? 'IN_STOCK' : 'UNAVAILABLE'
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Food Items ({menuItems.length})</h2>
          <p className="text-xs font-bold text-slate-500">Manage your dishes, pricing, images, and inventory</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
          >
            <option value="ALL">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Food Item
          </button>
        </div>
      </div>

      {/* Grid of Dishes */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
          <Tag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-black text-slate-800 text-base">No Items Found</h3>
          <p className="text-xs text-slate-500 mt-1">Add dishes to your restaurant menu so customers can order.</p>
          <button
            onClick={handleOpenAdd}
            className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add First Dish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map(item => {
            const cat = categories.find(c => c.id === item.categoryId);
            const isLowStock = item.stockQuantity !== undefined && item.stockQuantity <= (item.lowStockThreshold || 5);

            return (
              <div 
                key={item.id}
                className={`bg-white rounded-3xl border p-4 shadow-sm flex flex-col justify-between transition-all ${
                  item.isAvailable ? 'border-slate-100 hover:border-slate-200' : 'border-rose-100 bg-slate-50/50 opacity-80'
                }`}
              >
                <div>
                  <div className="relative h-40 rounded-2xl overflow-hidden bg-slate-100 mb-3 border border-slate-100">
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                      {cat && (
                        <span className="px-2 py-0.5 bg-[#0F172A]/80 backdrop-blur-sm text-white text-[10px] font-black rounded-lg">
                          {cat.name}
                        </span>
                      )}
                      {item.isFeatured && (
                        <span className="px-2 py-0.5 bg-amber-500 text-slate-900 text-[10px] font-black rounded-lg flex items-center gap-0.5">
                          <Sparkles className="w-3 h-3" /> Featured
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleToggleAvailability(item)}
                      className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg text-[10px] font-black backdrop-blur-sm flex items-center gap-1 transition-all ${
                        item.isAvailable 
                          ? 'bg-emerald-500/90 text-white shadow-md' 
                          : 'bg-rose-600/90 text-white'
                      }`}
                    >
                      {item.isAvailable ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {item.isAvailable ? 'Available' : 'Paused'}
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-black text-slate-900 text-sm leading-snug">{item.name}</h3>
                    <div className="text-right shrink-0">
                      {item.salePrice ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-400 line-through">${item.price.toFixed(2)}</span>
                          <span className="font-black text-rose-600 text-sm">${item.salePrice.toFixed(2)}</span>
                        </div>
                      ) : (
                        <span className="font-black text-slate-900 text-sm">${item.price.toFixed(2)}</span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 font-medium line-clamp-2 mt-1">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-3 pt-2 border-t border-slate-100 text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {item.preparationTimeMinutes || 20} min
                    </span>
                    <span>•</span>
                    <span className={`flex items-center gap-1 ${isLowStock ? 'text-rose-600 font-black' : ''}`}>
                      Stock: {item.stockQuantity ?? '∞'} {isLowStock && '(Low)'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={async () => {
                      const confirmed = await confirmUserAction({
                        title: 'Delete Dish',
                        message: `Delete "${item.name}" from your menu?`,
                        confirmLabel: 'Delete',
                        destructive: true,
                      });
                      if (confirmed) {
                        onDeleteMenuItem(item.id);
                      }
                    }}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">
                {editingItem ? `Edit ${editingItem.name}` : 'Add New Food Item'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Dish Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Special Beef Doro Wat"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Category *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Prep Time (minutes)</label>
                  <input
                    type="number"
                    value={preparationTimeMinutes}
                    onChange={(e) => setPreparationTimeMinutes(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Regular Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Sale Price ($ Optional)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    placeholder="Discounted price"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ingredients, flavors, portion size..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Dish Image (Upload or URL)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or upload image"
                    className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <label className="cursor-pointer px-3.5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0">
                    {isUploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{isUploadingImage ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleDishImageUpload}
                      className="hidden"
                      disabled={isUploadingImage}
                    />
                  </label>
                </div>
                <div className="mt-2">
                  <StorageUploadStatus
                    uploading={isUploadingImage}
                    progress={imageUploadProgress}
                    label="Compressing & uploading dish photo..."
                    error={imageUploadError}
                    successMessage={imageUploadSuccess}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Low Stock Alert At</label>
                  <input
                    type="number"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-800">Immediately Available for Ordering</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialInstructionsAllowed}
                    onChange={(e) => setSpecialInstructionsAllowed(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-800">Allow Customer Special Cooking Instructions</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-xs font-bold text-slate-800">Feature at Top of Restaurant Page</span>
                </label>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black transition-colors shadow-lg shadow-emerald-500/20"
                >
                  {editingItem ? 'Save Changes' : 'Add to Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
