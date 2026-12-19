import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Image as ImageIcon, CheckCircle2, DollarSign } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { MenuItem } from '../../types';
import { confirmUserAction, notifyUser } from '../../lib/uiFeedback';

export const RestaurantMenuManager: React.FC = () => {
  const { user, restaurants, menuItems, addMenuItem, updateMenuItem, deleteMenuItem } = useAppStore();
  
  // Scope strictly to current user's restaurant
  const currentRestaurant = restaurants.find(r => r.ownerId === user?.uid);
  const restaurantId = currentRestaurant?.id || '';
  const currencySymbol = currentRestaurant?.countryCode === 'ET' ? 'ETB ' : 'R ';

  // Get items for this restaurant
  const items = menuItems.filter(m => m.restaurantId === restaurantId);

  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);

  const handleAddNew = () => {
    setEditingItem({
      restaurantId,
      name: '',
      description: '',
      price: 0,
      category: 'Signature Specials',
      isAvailable: true,
      imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80'
    });
    setIsEditing(true);
  };

  const handleEdit = (item: MenuItem) => {
    setEditingItem({ ...item });
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirmUserAction({
      title: 'Delete Menu Item',
      message: 'Are you sure you want to delete this menu item?',
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (confirmed) {
      deleteMenuItem(id);
    }
  };

  const handleSave = () => {
    if (!editingItem?.name || editingItem.price === undefined) {
      notifyUser('Please provide a name and price.', 'warning');
      return;
    }

    if (editingItem.id) {
      updateMenuItem(editingItem.id, editingItem);
    } else {
      const newItem: MenuItem = {
        ...editingItem,
        id: 'item-' + Date.now().toString(),
        restaurantId,
      } as MenuItem;
      addMenuItem(newItem);
    }
    
    setIsEditing(false);
    setEditingItem(null);
  };

  if (isEditing && editingItem) {
    return (
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 animate-in fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-slate-900 font-display">
            {editingItem.id ? 'Edit Menu Item' : 'New Menu Item'}
          </h2>
          <button 
            onClick={() => setIsEditing(false)}
            className="text-slate-500 hover:text-slate-900 font-bold text-sm cursor-pointer"
          >
            Cancel
          </button>
        </div>

        <div className="space-y-4 max-w-2xl">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Item Name *</label>
            <input 
              type="text" 
              value={editingItem.name || ''}
              onChange={e => setEditingItem({...editingItem, name: e.target.value})}
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-bold text-sm text-slate-900"
              placeholder="e.g. Special Doro Wat Feast or Flame Braai Platter"
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description & Ingredients</label>
            <textarea 
              value={editingItem.description || ''}
              onChange={e => setEditingItem({...editingItem, description: e.target.value})}
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-medium text-sm text-slate-800 h-24 resize-none"
              placeholder="Describe the fresh ingredients, traditional spices, and preparation..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Price ({currencySymbol.trim()}) *</label>
              <input 
                type="number" 
                min="0"
                step="0.01"
                value={editingItem.price || ''}
                onChange={e => setEditingItem({...editingItem, price: parseFloat(e.target.value) || 0})}
                className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-bold text-sm text-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
              <input 
                type="text" 
                value={editingItem.category || ''}
                onChange={e => setEditingItem({...editingItem, category: e.target.value})}
                className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-bold text-sm text-slate-900"
                placeholder="e.g. Signature Specials, Grill, Mains"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Image URL</label>
            <input 
              type="url" 
              value={editingItem.imageUrl || ''}
              onChange={e => setEditingItem({...editingItem, imageUrl: e.target.value})}
              className="w-full p-3 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none font-medium text-xs text-slate-800"
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <label className="flex items-center gap-3 mt-4 cursor-pointer">
            <input 
              type="checkbox" 
              checked={editingItem.isAvailable !== false}
              onChange={e => setEditingItem({...editingItem, isAvailable: e.target.checked})}
              className="w-5 h-5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
            />
            <span className="font-bold text-slate-700 text-sm">Item is available for customer ordering</span>
          </label>

          <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
            <button 
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="button"
              onClick={handleSave}
              className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-black text-sm hover:bg-emerald-700 transition-colors cursor-pointer shadow-sm active:scale-95"
            >
              Save Menu Item
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 animate-in fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 font-display">Menu & Product Options</h2>
          <p className="text-slate-500 font-medium text-xs">
            Manage your store's items, pricing, and signature foods ({items.length} listed)
          </p>
        </div>
        <button 
          onClick={handleAddNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0F172A] text-white rounded-xl font-bold text-xs hover:bg-[#1E293B] transition-colors cursor-pointer shadow-xs active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Item</span>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl p-8">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <ImageIcon className="w-8 h-8" />
          </div>
          <h3 className="text-base font-black text-slate-900 mb-1">No items listed yet</h3>
          <p className="text-slate-500 font-medium text-xs max-w-sm mx-auto mb-4">
            Add your best signature foods or products to start receiving customer orders.
          </p>
          <button 
            onClick={handleAddNew} 
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-xs"
          >
            Add First Item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(item => (
            <div 
              key={item.id} 
              className="flex items-start gap-3.5 p-4 border border-slate-100 rounded-2xl hover:border-emerald-300 hover:shadow-xs transition-all bg-white"
            >
              <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm truncate">{item.name}</h3>
                    <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-0.5">
                      {item.category}
                    </span>
                  </div>
                  <div className="font-black text-slate-900 text-sm whitespace-nowrap">
                    {currencySymbol}{item.price.toFixed(2)}
                  </div>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 font-medium leading-relaxed">
                  {item.description}
                </p>

                <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-100">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    item.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {item.isAvailable ? '● Available' : '○ Out of Stock'}
                  </span>

                  <div className="flex items-center gap-1">
                    <button 
                      onClick={() => handleEdit(item)} 
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Edit Item"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id)} 
                      className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
