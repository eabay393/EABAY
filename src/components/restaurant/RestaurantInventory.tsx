import React, { useState } from 'react';
import { Boxes, AlertTriangle, CheckCircle2, XCircle, Search, Plus, Minus, RefreshCcw } from 'lucide-react';
import { MenuItem, Restaurant } from '../../types';

interface Props {
  restaurant: Restaurant;
  menuItems: MenuItem[];
  onUpdateMenuItem: (item: MenuItem) => void;
}

export const RestaurantInventory: React.FC<Props> = ({
  restaurant,
  menuItems,
  onUpdateMenuItem
}) => {
  const [filter, setFilter] = useState<'ALL' | 'LOW' | 'OUT' | 'IN'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = menuItems.filter(item => {
    const stock = item.stockQuantity ?? 0;
    const threshold = item.lowStockThreshold ?? 5;
    const isOut = stock <= 0 || !item.isAvailable;
    const isLow = stock > 0 && stock <= threshold;

    let matchesFilter = true;
    if (filter === 'OUT') matchesFilter = isOut;
    if (filter === 'LOW') matchesFilter = isLow;
    if (filter === 'IN') matchesFilter = !isOut && !isLow;

    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const lowStockCount = menuItems.filter(m => (m.stockQuantity ?? 0) > 0 && (m.stockQuantity ?? 0) <= (m.lowStockThreshold ?? 5)).length;
  const outOfStockCount = menuItems.filter(m => (m.stockQuantity ?? 0) <= 0 || !m.isAvailable).length;

  const handleStockChange = (item: MenuItem, change: number) => {
    const currentStock = item.stockQuantity ?? 0;
    const newStock = Math.max(0, currentStock + change);
    const isNowAvailable = newStock > 0 ? item.isAvailable : false;

    onUpdateMenuItem({
      ...item,
      stockQuantity: newStock,
      isAvailable: isNowAvailable,
      availability: newStock <= 0 ? 'OUT_OF_STOCK' : isNowAvailable ? 'IN_STOCK' : 'UNAVAILABLE'
    });
  };

  const handleSetExactStock = (item: MenuItem, exact: number) => {
    const newStock = Math.max(0, exact);
    const isNowAvailable = newStock > 0 ? item.isAvailable : false;

    onUpdateMenuItem({
      ...item,
      stockQuantity: newStock,
      isAvailable: isNowAvailable,
      availability: newStock <= 0 ? 'OUT_OF_STOCK' : isNowAvailable ? 'IN_STOCK' : 'UNAVAILABLE'
    });
  };

  const handleToggleStockStatus = (item: MenuItem) => {
    const newAvailable = !item.isAvailable;
    onUpdateMenuItem({
      ...item,
      isAvailable: newAvailable,
      availability: !newAvailable ? 'OUT_OF_STOCK' : (item.stockQuantity ?? 0) <= 0 ? 'OUT_OF_STOCK' : 'IN_STOCK'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Inventory & Stock Tracking</h2>
          <p className="text-xs font-bold text-slate-500">Real-time dish portions and automatic out-of-stock management</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dish inventory..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Stock Health Badges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div 
          onClick={() => setFilter('ALL')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            filter === 'ALL' ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white border-slate-100 text-slate-900'
          }`}
        >
          <div className="text-xs font-bold opacity-80 uppercase tracking-wider">Total Tracked Dishes</div>
          <div className="text-2xl font-black mt-1">{menuItems.length}</div>
        </div>

        <div 
          onClick={() => setFilter('LOW')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            filter === 'LOW' ? 'bg-amber-500 text-slate-900 border-amber-500 shadow-md' : 'bg-white border-slate-100 text-amber-600'
          }`}
        >
          <div className="text-xs font-bold opacity-80 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Low Stock Items
          </div>
          <div className="text-2xl font-black mt-1">{lowStockCount}</div>
        </div>

        <div 
          onClick={() => setFilter('OUT')}
          className={`p-4 rounded-2xl border cursor-pointer transition-all ${
            filter === 'OUT' ? 'bg-rose-600 text-white border-rose-600 shadow-md' : 'bg-white border-slate-100 text-rose-600'
          }`}
        >
          <div className="text-xs font-bold opacity-80 uppercase tracking-wider flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> Out of Stock / Paused
          </div>
          <div className="text-2xl font-black mt-1">{outOfStockCount}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 uppercase font-black tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Dish</th>
                <th className="p-4">Price</th>
                <th className="p-4">Current Portions</th>
                <th className="p-4">Low Stock Alert</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Quick Restock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredItems.map(item => {
                const stock = item.stockQuantity ?? 0;
                const threshold = item.lowStockThreshold ?? 5;
                const isOut = stock <= 0 || !item.isAvailable;
                const isLow = stock > 0 && stock <= threshold;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                          <img
                            src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-black text-slate-900 text-xs">{item.name}</div>
                          <div className="text-[10px] text-slate-400">{item.preparationTimeMinutes || 20}m cook time</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-black text-slate-900">
                      ${item.price.toFixed(2)}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStockChange(item, -1)}
                          disabled={stock <= 0}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-black disabled:opacity-30"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={stock}
                          onChange={(e) => handleSetExactStock(item, parseInt(e.target.value, 10) || 0)}
                          className={`w-14 p-1.5 text-center rounded-lg border font-black text-xs outline-none focus:ring-2 focus:ring-emerald-500 ${
                            isOut ? 'border-rose-300 bg-rose-50 text-rose-700' :
                            isLow ? 'border-amber-300 bg-amber-50 text-amber-800' :
                            'border-slate-200 bg-slate-50 text-slate-900'
                          }`}
                        />
                        <button
                          onClick={() => handleStockChange(item, 1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-black"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td className="p-4 text-slate-500 font-bold">
                      ≤ {threshold} portions
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => handleToggleStockStatus(item)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-all ${
                          isOut ? 'bg-rose-100 text-rose-700 hover:bg-rose-200' :
                          isLow ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' :
                          'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        }`}
                      >
                        {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </button>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleStockChange(item, 10)}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-black transition-colors"
                        >
                          +10
                        </button>
                        <button
                          onClick={() => handleStockChange(item, 25)}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-[11px] font-black transition-colors"
                        >
                          +25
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
    </div>
  );
};
