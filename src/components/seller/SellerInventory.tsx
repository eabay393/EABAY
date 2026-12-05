import React, { useState } from 'react';
import { Boxes, Search, AlertCircle, CheckCircle2, ArrowUpDown, Plus, Minus, Filter } from 'lucide-react';
import { Product } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface SellerInventoryProps {
  shopId: string;
  products: Product[];
  currencySymbol: string;
}

export const SellerInventory: React.FC<SellerInventoryProps> = ({
  shopId,
  products,
  currencySymbol
}) => {
  const { updateProductStock, updateProductStatus } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()));
    const isLow = p.stockQuantity <= (p.lowStockThreshold || 5);
    const matchesLowFilter = showLowStockOnly ? isLow : true;
    return matchesSearch && matchesLowFilter;
  });

  const handleStockChange = (productId: string, newStock: number) => {
    const clamped = Math.max(0, newStock);
    updateProductStock(productId, clamped);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Inventory & Stock Manager</h2>
          <p className="text-xs text-slate-500">
            Real-time stock controls, low-inventory alerts, and instant replenishment.
          </p>
        </div>

        <button
          onClick={() => setShowLowStockOnly(!showLowStockOnly)}
          className={`px-4 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-2 ${
            showLowStockOnly
              ? 'bg-amber-500 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <AlertCircle className="w-4 h-4" />
          <span>{showLowStockOnly ? 'Showing Low Stock Only' : 'Filter Low Stock'}</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search items by name or SKU..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Item & SKU</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Unit Price</th>
                <th className="py-3.5 px-4">Current Stock</th>
                <th className="py-3.5 px-4">Quick Replenish</th>
                <th className="py-3.5 px-4">Inventory Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => {
                const isOutOfStock = product.stockQuantity <= 0 || product.status === 'OUT_OF_STOCK';
                const isLowStock = !isOutOfStock && product.stockQuantity <= (product.lowStockThreshold || 5);

                return (
                  <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Item */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.images?.[0] || 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=100&auto=format&fit=crop'}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0"
                        />
                        <div className="max-w-[200px]">
                          <h4 className="font-bold text-slate-900 truncate">{product.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">
                            SKU: {product.sku || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {product.category}
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4 font-black text-slate-900">
                      {currencySymbol}{product.price.toFixed(2)}
                    </td>

                    {/* Stock stepper & input */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStockChange(product.id, product.stockQuantity - 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          value={product.stockQuantity}
                          onChange={e => handleStockChange(product.id, parseInt(e.target.value, 10) || 0)}
                          className={`w-16 px-2 py-1 text-center font-black rounded-lg border text-xs outline-none ${
                            isOutOfStock ? 'border-red-300 text-red-600 bg-red-50' :
                            isLowStock ? 'border-amber-300 text-amber-700 bg-amber-50' :
                            'border-slate-200 text-slate-900'
                          }`}
                        />
                        <button
                          onClick={() => handleStockChange(product.id, product.stockQuantity + 1)}
                          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Quick replenish buttons */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleStockChange(product.id, product.stockQuantity + 5)}
                          className="px-2 py-1 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 font-bold rounded-lg text-[10px] transition-colors"
                        >
                          +5
                        </button>
                        <button
                          onClick={() => handleStockChange(product.id, product.stockQuantity + 20)}
                          className="px-2 py-1 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 font-bold rounded-lg text-[10px] transition-colors"
                        >
                          +20
                        </button>
                        <button
                          onClick={() => handleStockChange(product.id, product.stockQuantity + 50)}
                          className="px-2 py-1 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-800 text-slate-700 font-bold rounded-lg text-[10px] transition-colors"
                        >
                          +50
                        </button>
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="py-3 px-4">
                      {isOutOfStock ? (
                        <span className="px-2.5 py-1 bg-red-100 text-red-700 rounded-lg text-[10px] font-black">
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-lg text-[10px] font-black flex items-center gap-1 w-max">
                          <AlertCircle className="w-3 h-3" /> Low Stock
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-black">
                          In Stock
                        </span>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
