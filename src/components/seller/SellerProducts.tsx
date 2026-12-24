import React, { useState } from 'react';
import { 
  Plus, Search, Edit2, Trash2, CheckCircle2, AlertCircle, 
  Eye, EyeOff, Layers, Image as ImageIcon, X, DollarSign, 
  Boxes, Star, Filter, ArrowUpDown, ChevronDown, Upload
} from 'lucide-react';
import { Product, ProductOptionGroup, ProductAddon, ProductStatus, ProductCategory, SellingMode } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { cloudStorageService, extractStorageFileId } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../common/StorageUploadStatus';
import { confirmUserAction } from '../../lib/uiFeedback';

interface SellerProductsProps {
  shopId: string;
  shopName: string;
  products: Product[];
  categories: ProductCategory[];
  currencySymbol: string;
}

export const SellerProducts: React.FC<SellerProductsProps> = ({
  shopId,
  shopName,
  products,
  categories,
  currencySymbol
}) => {
  const { addProduct, updateProduct, deleteProduct, updateProductStock, updateProductStatus, groceryCategories } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Modal state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(categories[0]?.name || 'Ethiopian Products');
  const [formIsGrocery, setFormIsGrocery] = useState(false);
  const [formGroceryCategory, setFormGroceryCategory] = useState('Vegetables');
  const [formBrand, setFormBrand] = useState('');
  const [formSellingMode, setFormSellingMode] = useState<SellingMode>('PIECE');
  const [formUnitDisplay, setFormUnitDisplay] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPrice, setFormPrice] = useState('10.00');
  const [formSalePrice, setFormSalePrice] = useState('');
  const [formStock, setFormStock] = useState('20');
  const [formLowStockThreshold, setFormLowStockThreshold] = useState('5');
  const [formSku, setFormSku] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [formSize, setFormSize] = useState('');
  const [formColor, setFormColor] = useState('');
  const [formDeliveryAvailable, setFormDeliveryAvailable] = useState(true);
  const [formPickupAvailable, setFormPickupAvailable] = useState(true);
  const [formStatus, setFormStatus] = useState<ProductStatus>('PUBLISHED');
  const [formImages, setFormImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop'
  ]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageUploadProgress, setImageUploadProgress] = useState(0);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [imageUploadSuccess, setImageUploadSuccess] = useState<string | null>(null);

  // Options & Addons state
  const [formOptions, setFormOptions] = useState<ProductOptionGroup[]>([]);
  const [formAddons, setFormAddons] = useState<ProductAddon[]>([]);

  // New option helper
  const [newOptionGroupName, setNewOptionGroupName] = useState('');
  const [newOptionValues, setNewOptionValues] = useState(''); // comma-separated

  // New addon helper
  const [newAddonName, setNewAddonName] = useState('');
  const [newAddonPrice, setNewAddonPrice] = useState('2.00');

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory(categories[0]?.name || 'Ethiopian Products');
    setFormIsGrocery(false);
    setFormGroceryCategory(groceryCategories[0]?.name || 'Vegetables');
    setFormBrand('');
    setFormSellingMode('PIECE');
    setFormUnitDisplay('');
    setFormDescription('');
    setFormPrice('15.00');
    setFormSalePrice('');
    setFormStock('25');
    setFormLowStockThreshold('5');
    setFormSku(`SKU-${Math.floor(1000 + Math.random() * 9000)}`);
    setFormWeight('');
    setFormSize('');
    setFormColor('');
    setFormDeliveryAvailable(true);
    setFormPickupAvailable(true);
    setFormStatus('PUBLISHED');
    setFormImages(['https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop']);
    setFormOptions([]);
    setFormAddons([]);
    setIsFormModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormCategory(product.category);
    setFormIsGrocery(!!product.isGrocery);
    setFormGroceryCategory(product.groceryCategory || groceryCategories[0]?.name || 'Vegetables');
    setFormBrand(product.brand || '');
    setFormSellingMode(product.sellingMode || 'PIECE');
    setFormUnitDisplay(product.unitDisplay || '');
    setFormDescription(product.description);
    setFormPrice(product.price.toString());
    setFormSalePrice(product.salePrice ? product.salePrice.toString() : '');
    setFormStock(product.stockQuantity.toString());
    setFormLowStockThreshold((product.lowStockThreshold || 5).toString());
    setFormSku(product.sku || '');
    setFormWeight(product.weight || '');
    setFormSize(product.size || '');
    setFormColor(product.color || '');
    setFormDeliveryAvailable(product.deliveryAvailable);
    setFormPickupAvailable(product.pickupAvailable);
    setFormStatus(product.status);
    setFormImages(product.images && product.images.length > 0 ? product.images : []);
    setFormOptions(product.options || []);
    setFormAddons(product.addons || []);
    setIsFormModalOpen(true);
  };

  const handleAddImage = () => {
    if (!newImageUrl.trim()) return;
    setFormImages([...formImages, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const handleUploadProductImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploadingImage(true);
    setImageUploadProgress(0);
    setImageUploadError(null);
    setImageUploadSuccess(null);
    const uploadedUrls: string[] = [];
    for (const file of Array.from(files)) {
      const res = await cloudStorageService.uploadFile(file, file.name, 'product-images', {
        entityId: shopId,
        entityType: 'seller_product_image',
        onProgress: setImageUploadProgress,
      });
      if (res.success && res.url) {
        uploadedUrls.push(res.url);
      } else {
        setImageUploadError(res.error || `Failed to upload ${file.name}`);
      }
    }
    const DEFAULT_PLACEHOLDER = 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop';
    if (uploadedUrls.length > 0) {
      setFormImages(prev => {
        const withoutDefaultPlaceholder = prev.filter(url => url !== DEFAULT_PLACEHOLDER);
        return [...withoutDefaultPlaceholder, ...uploadedUrls];
      });
      setImageUploadSuccess(`Uploaded ${uploadedUrls.length} product image${uploadedUrls.length > 1 ? 's' : ''}.`);
    }
    setIsUploadingImage(false);
    e.target.value = '';
  };

  const handleRemoveImage = async (index: number) => {
    const targetUrl = formImages[index];
    setFormImages(formImages.filter((_, idx) => idx !== index));
    if (targetUrl && (extractStorageFileId(targetUrl) || targetUrl.includes('/api/local-files/'))) {
      await cloudStorageService.deleteFile(targetUrl).catch(() => {});
    }
  };

  const handleAddOptionGroup = () => {
    if (!newOptionGroupName.trim() || !newOptionValues.trim()) return;
    const valuesArray = newOptionValues
      .split(',')
      .map(v => v.trim())
      .filter(Boolean)
      .map(name => ({ name }));

    setFormOptions([
      ...formOptions,
      {
        name: newOptionGroupName.trim(),
        values: valuesArray
      }
    ]);

    setNewOptionGroupName('');
    setNewOptionValues('');
  };

  const handleRemoveOptionGroup = (index: number) => {
    setFormOptions(formOptions.filter((_, idx) => idx !== index));
  };

  const handleAddAddon = () => {
    if (!newAddonName.trim()) return;
    setFormAddons([
      ...formAddons,
      {
        id: `pa-${Date.now()}`,
        name: newAddonName.trim(),
        price: parseFloat(newAddonPrice) || 0
      }
    ]);
    setNewAddonName('');
    setNewAddonPrice('2.00');
  };

  const handleRemoveAddon = (id: string) => {
    setFormAddons(formAddons.filter(a => a.id !== id));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    const priceNum = parseFloat(formPrice);
    if (!formName.trim()) {
      setImageUploadError('Please enter a product title.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setImageUploadError('Please enter a valid price greater than zero.');
      return;
    }
    setImageUploadError(null);
    const salePriceNum = formSalePrice ? parseFloat(formSalePrice) : undefined;
    const stockNum = parseInt(formStock, 10) || 0;
    const lowStockNum = parseInt(formLowStockThreshold, 10) || 5;

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: formName,
        category: formCategory,
        isGrocery: formIsGrocery,
        groceryCategory: formIsGrocery ? formGroceryCategory : undefined,
        brand: formBrand || undefined,
        sellingMode: formSellingMode,
        unitDisplay: formUnitDisplay || undefined,
        description: formDescription,
        price: priceNum,
        salePrice: salePriceNum,
        stockQuantity: stockNum,
        lowStockThreshold: lowStockNum,
        sku: formSku,
        weight: formWeight,
        size: formSize,
        color: formColor,
        deliveryAvailable: formDeliveryAvailable,
        pickupAvailable: formPickupAvailable,
        status: stockNum === 0 ? 'OUT_OF_STOCK' : formStatus,
        images: formImages.length > 0 ? formImages : ['https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop'],
        options: formOptions,
        addons: formAddons
      });
    } else {
      const newProd: Product = {
        id: `prod-${Date.now()}`,
        shopId,
        shopName,
        name: formName,
        category: formCategory,
        isGrocery: formIsGrocery,
        groceryCategory: formIsGrocery ? formGroceryCategory : undefined,
        brand: formBrand || undefined,
        sellingMode: formSellingMode,
        unitDisplay: formUnitDisplay || undefined,
        description: formDescription,
        price: priceNum,
        salePrice: salePriceNum,
        stockQuantity: stockNum,
        lowStockThreshold: lowStockNum,
        sku: formSku,
        weight: formWeight,
        size: formSize,
        color: formColor,
        deliveryAvailable: formDeliveryAvailable,
        pickupAvailable: formPickupAvailable,
        status: stockNum === 0 ? 'OUT_OF_STOCK' : formStatus,
        images: formImages.length > 0 ? formImages : ['https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop'],
        options: formOptions,
        addons: formAddons,
        rating: 5.0,
        reviewCount: 0,
        createdAt: Date.now()
      };
      addProduct(newProd);
    }

    setIsFormModalOpen(false);
  };

  const handleDelete = async (product: Product) => {
    const confirmed = await confirmUserAction({
      title: 'Delete Product',
      message: `Are you sure you want to delete "${product.name}"?`,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (confirmed) {
      deleteProduct(product.id);
    }
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || p.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Product Catalog</h2>
          <p className="text-xs text-slate-500">Manage products, variations, inventory, and pricing.</p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-[#0F172A] hover:bg-emerald-600 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by product title or SKU..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto hide-scrollbar">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>
      </div>

      {/* Products Table / Cards */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm">
          <Boxes className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-black text-slate-800">No products found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
            Try adjusting your search filters or create your first product listing.
          </p>
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 bg-[#0F172A] text-white rounded-xl text-xs font-black hover:bg-slate-800"
          >
            Create Product
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Fulfillment</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map(product => {
                  const isOutOfStock = product.stockQuantity <= 0 || product.status === 'OUT_OF_STOCK';
                  const isLowStock = !isOutOfStock && product.stockQuantity <= (product.lowStockThreshold || 5);

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Product Name & Image */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.images?.[0] || 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=100&auto=format&fit=crop'}
                            alt={product.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=100&auto=format&fit=crop';
                            }}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                          />
                          <div className="max-w-[220px]">
                            <h4 className="font-black text-slate-900 truncate leading-snug">{product.name}</h4>
                            <span className="text-[10px] text-slate-400 font-mono block">
                              SKU: {product.sku || 'N/A'} {product.weight ? `• ${product.weight}` : ''}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 text-slate-600 font-semibold">
                        {product.category}
                      </td>

                      {/* Pricing */}
                      <td className="py-3 px-4 font-black text-slate-900">
                        {currencySymbol}{product.price.toFixed(2)}
                        {product.salePrice && product.salePrice > 0 && product.salePrice < product.price && (
                          <span className="text-[10px] text-red-600 font-bold block">
                            Sale: {currencySymbol}{product.salePrice.toFixed(2)}
                          </span>
                        )}
                      </td>

                      {/* Stock Stepper */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateProductStock(product.id, Math.max(0, product.stockQuantity - 1))}
                            className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-black text-xs"
                          >
                            -
                          </button>
                          <span className={`min-w-[28px] text-center font-black ${
                            isOutOfStock ? 'text-red-600' : isLowStock ? 'text-amber-600' : 'text-slate-900'
                          }`}>
                            {product.stockQuantity}
                          </span>
                          <button
                            onClick={() => updateProductStock(product.id, product.stockQuantity + 1)}
                            className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-black text-xs"
                          >
                            +
                          </button>
                        </div>
                        {isLowStock && (
                          <span className="text-[10px] font-bold text-amber-600 block mt-0.5">Low stock alert</span>
                        )}
                      </td>

                      {/* Fulfillment */}
                      <td className="py-3 px-4 text-[11px] text-slate-600">
                        <div className="flex flex-col gap-0.5">
                          {product.deliveryAvailable && <span className="text-emerald-700">✓ Delivery</span>}
                          {product.pickupAvailable && <span className="text-slate-700">✓ Pickup</span>}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <select
                          value={product.status}
                          onChange={e => updateProductStatus(product.id, e.target.value as ProductStatus)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black outline-none border cursor-pointer ${
                            product.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                            product.status === 'OUT_OF_STOCK' ? 'bg-red-50 text-red-800 border-red-200' :
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <option value="PUBLISHED">Published</option>
                          <option value="DRAFT">Draft</option>
                          <option value="OUT_OF_STOCK">Out of Stock</option>
                          <option value="ARCHIVED">Archived</option>
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(product)}
                            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                            title="Edit product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                            title="Delete product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div 
            className="bg-white w-full max-w-3xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal Top Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <h3 className="text-base font-black text-slate-900 font-display">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form id="product-form" onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-5">
              
              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Yirgacheffe Specialty Coffee (500g)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Category *</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Grocery Item Toggle & Details */}
              <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-black text-emerald-950 flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formIsGrocery}
                        onChange={e => setFormIsGrocery(e.target.checked)}
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      Is this a Grocery / Fresh Food Product?
                    </label>
                    <p className="text-[11px] text-emerald-700/80 mt-0.5">
                      Enables weight/unit pricing, cold-chain delivery tags, and displays in EABAY Groceries.
                    </p>
                  </div>
                </div>

                {formIsGrocery && (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-emerald-100 animate-in fade-in">
                    <div>
                      <label className="text-xs font-bold text-emerald-900 mb-1 block">Grocery Category</label>
                      <select
                        value={formGroceryCategory}
                        onChange={e => setFormGroceryCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      >
                        {groceryCategories.map(gc => (
                          <option key={gc.id} value={gc.name}>{gc.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-emerald-900 mb-1 block">Selling Mode</label>
                      <select
                        value={formSellingMode}
                        onChange={e => setFormSellingMode(e.target.value as any)}
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      >
                        <option value="PIECE">By Piece / Each</option>
                        <option value="WEIGHT">By Weight (kg/g)</option>
                        <option value="BUNDLE">Bundle / Bunch</option>
                        <option value="PACK">Pack</option>
                        <option value="BOX">Box / Carton</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-emerald-900 mb-1 block">Unit Display Label</label>
                      <input
                        type="text"
                        value={formUnitDisplay}
                        onChange={e => setFormUnitDisplay(e.target.value)}
                        placeholder="e.g. 1 kg, 500g, 1 bunch"
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-emerald-900 mb-1 block">Brand / Farm Source</label>
                      <input
                        type="text"
                        value={formBrand}
                        onChange={e => setFormBrand(e.target.value)}
                        placeholder="e.g. FreshValley, Clover"
                        className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  placeholder="Detailed description of ingredients, material, craftsmanship..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              {/* Pricing & Stock */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Price ({currencySymbol}) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formPrice}
                    onChange={e => setFormPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Sale Price ({currencySymbol})</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formSalePrice}
                    onChange={e => setFormSalePrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-red-600 focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Stock Count *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formStock}
                    onChange={e => setFormStock(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Low Stock Alert</label>
                  <input
                    type="number"
                    min="1"
                    value={formLowStockThreshold}
                    onChange={e => setFormLowStockThreshold(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* SKU & Physical Attributes */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">SKU Code</label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={e => setFormSku(e.target.value)}
                    placeholder="e.g. COF-ETH-01"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Weight</label>
                  <input
                    type="text"
                    value={formWeight}
                    onChange={e => setFormWeight(e.target.value)}
                    placeholder="e.g. 500g, 1.2kg"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Size</label>
                  <input
                    type="text"
                    value={formSize}
                    onChange={e => setFormSize(e.target.value)}
                    placeholder="e.g. M, L, 6 Cups"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Color</label>
                  <input
                    type="text"
                    value={formColor}
                    onChange={e => setFormColor(e.target.value)}
                    placeholder="e.g. Terracotta Black"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Images Gallery */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Product Images
                </label>
                <div className="flex flex-wrap gap-2">
                  <label className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingImage ? 'Uploading...' : 'Upload Image Files'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      disabled={isUploadingImage}
                      onChange={handleUploadProductImages}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={e => setNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL (https://...)"
                    className="flex-1 min-w-[180px] px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900"
                  >
                    Add URL
                  </button>
                </div>

                <StorageUploadStatus
                  uploading={isUploadingImage}
                  progress={imageUploadProgress}
                  label="Optimizing & uploading product images..."
                  error={imageUploadError}
                  successMessage={imageUploadSuccess}
                />

                {/* Images List */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {formImages.map((img, idx) => (
                    <div key={`${img}-${idx}`} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 group">
                      <img
                        src={img}
                        alt={`Product photo ${idx + 1}`}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=120&auto=format&fit=crop';
                        }}
                        className="w-full h-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-slate-900/80 text-white text-[9px] font-bold rounded">
                          Main
                        </span>
                      )}
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => setFormImages(prev => [prev[idx], ...prev.filter((_, i) => i !== idx)])}
                            className="px-1.5 py-1 bg-white text-slate-900 rounded text-[9px] font-bold cursor-pointer"
                            title="Set as main image"
                          >
                            Main
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="p-1.5 bg-red-600 text-white rounded cursor-pointer"
                          title="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Option Groups (Variations) */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Option Groups / Variations
                  </label>
                </div>

                {/* Existing Option Groups */}
                {formOptions.map((group, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <strong className="text-xs font-black text-slate-900 block">{group.name}</strong>
                      <span className="text-[11px] text-slate-500">
                        Values: {group.values.map(v => v.name).join(', ')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveOptionGroup(idx)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {/* Add Option Group Form */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newOptionGroupName}
                    onChange={e => setNewOptionGroupName(e.target.value)}
                    placeholder="Group Name (e.g. Grind Type, Size)"
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newOptionValues}
                      onChange={e => setNewOptionValues(e.target.value)}
                      placeholder="Values separated by comma (e.g. S, M, L)"
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddOptionGroup}
                      className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold"
                    >
                      + Group
                    </button>
                  </div>
                </div>
              </div>

              {/* Addons Section */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <label className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Addons & Upsells
                </label>

                {formAddons.map(a => (
                  <div key={a.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      {a.name} (+{currencySymbol}{a.price.toFixed(2)})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAddon(a.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAddonName}
                    onChange={e => setNewAddonName(e.target.value)}
                    placeholder="Addon name (e.g. Gift Packaging)"
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={newAddonPrice}
                    onChange={e => setNewAddonPrice(e.target.value)}
                    className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddAddon}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold"
                  >
                    + Addon
                  </button>
                </div>
              </div>

              {/* Toggles */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formDeliveryAvailable}
                    onChange={e => setFormDeliveryAvailable(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800">Available for Delivery</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formPickupAvailable}
                    onChange={e => setFormPickupAvailable(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800">Available for Pickup</span>
                </label>
              </div>

            </form>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="product-form"
                className="px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-emerald-600 text-white text-xs font-black shadow-sm transition-colors"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
