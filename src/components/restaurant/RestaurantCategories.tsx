import React, { useState } from 'react';
import { Plus, Tags, Edit2, Trash2, ArrowUp, ArrowDown, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { MenuCategory, MenuItem, Restaurant } from '../../types';
import { confirmUserAction, notifyUser } from '../../lib/uiFeedback';

interface Props {
  restaurant: Restaurant;
  categories: MenuCategory[];
  menuItems: MenuItem[];
  onAddCategory: (category: MenuCategory) => void;
  onUpdateCategory: (category: MenuCategory) => void;
  onDeleteCategory: (categoryId: string) => void;
}

export const RestaurantCategories: React.FC<Props> = ({
  restaurant,
  categories,
  menuItems,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<MenuCategory | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  const sortedCategories = [...categories].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const handleOpenAdd = () => {
    setEditingCat(null);
    setName('');
    setDescription('');
    setIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: MenuCategory) => {
    setEditingCat(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setIsActive(cat.isActive !== false);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingCat) {
      onUpdateCategory({
        ...editingCat,
        name: name.trim(),
        description: description.trim() || undefined,
        isActive
      });
    } else {
      const newCat: MenuCategory = {
        id: 'cat-' + Date.now(),
        restaurantId: restaurant.id,
        name: name.trim(),
        description: description.trim() || undefined,
        order: categories.length + 1,
        sortOrder: categories.length + 1,
        isActive
      };
      onAddCategory(newCat);
    }
    setIsModalOpen(false);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedCategories.length) return;

    const currentCat = sortedCategories[index];
    const targetCat = sortedCategories[targetIndex];

    onUpdateCategory({ ...currentCat, order: targetIndex + 1, sortOrder: targetIndex + 1 });
    onUpdateCategory({ ...targetCat, order: index + 1, sortOrder: index + 1 });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Menu Categories ({categories.length})</h2>
          <p className="text-xs font-bold text-slate-500">Organize your menu into appetizers, mains, drinks, desserts</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {sortedCategories.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
          <Tags className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-black text-slate-800 text-base">No Categories Yet</h3>
          <p className="text-xs text-slate-500 mt-1">Create categories to structure your dishes for hungry customers.</p>
          <button
            onClick={handleOpenAdd}
            className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Add First Category
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {sortedCategories.map((cat, index) => {
            const count = menuItems.filter(m => m.category === cat.name || m.category === cat.id).length;

            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center justify-between gap-4 hover:border-slate-200 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex flex-col gap-0.5">
                    <button
                      disabled={index === 0}
                      onClick={() => handleMove(index, 'up')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={index === sortedCategories.length - 1}
                      onClick={() => handleMove(index, 'down')}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-20 rounded"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0 font-black text-xs">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-slate-900 text-sm">{cat.name}</h4>
                      <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {count} dishes
                      </span>
                      {cat.isActive === false && (
                        <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                          Hidden
                        </span>
                      )}
                    </div>
                    {cat.description && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">{cat.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onUpdateCategory({ ...cat, isActive: cat.isActive === false ? true : false })}
                    className={`p-2 rounded-xl text-xs font-bold transition-colors ${
                      cat.isActive !== false ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-100'
                    }`}
                    title={cat.isActive !== false ? 'Category is visible' : 'Category is hidden'}
                  >
                    {cat.isActive !== false ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => handleOpenEdit(cat)}
                    className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={async () => {
                      if (count > 0) {
                        notifyUser(`Cannot delete "${cat.name}" because it still has ${count} dishes. Please reassign or delete dishes first.`, 'warning');
                        return;
                      }
                      const confirmed = await confirmUserAction({
                        title: 'Delete Category',
                        message: `Delete category "${cat.name}"?`,
                        confirmLabel: 'Delete',
                        destructive: true,
                      });
                      if (confirmed) {
                        onDeleteCategory(cat.id);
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

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">
                {editingCat ? `Edit ${editingCat.name}` : 'Create Category'}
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
                <label className="block text-xs font-black text-slate-700 mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Traditional Stews, Burgers, Desserts"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief note about dishes in this section"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800">Visible to Customers on Menu</span>
              </label>

              <div className="flex gap-3 pt-2">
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
