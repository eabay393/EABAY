import React, { useState } from 'react';
import { X, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { DEMO_MENU_ITEMS } from '../data';
import { CartItemOption } from '../types';

interface Props {
  itemId: string;
  onClose: () => void;
  currencySymbol: string;
}

export const FoodItemModal: React.FC<Props> = ({ itemId, onClose, currencySymbol }) => {
  const { addToCart, menuItems: storeMenuItems } = useAppStore();
  const allItems = [...storeMenuItems, ...DEMO_MENU_ITEMS.filter(demo => !storeMenuItems.some(sm => sm.id === demo.id))];
  const item = allItems.find(m => m.id === itemId);
  
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<CartItemOption[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  if (!item) return null;

  const handleOptionToggle = (groupName: string, optionName: string, price: number, isRadio: boolean) => {
    setSelectedOptions(prev => {
      if (isRadio) {
        // Remove existing from this group
        const filtered = prev.filter(o => o.groupName !== groupName);
        return [...filtered, { groupName, optionName, price }];
      } else {
        // Toggle checkbox
        const exists = prev.find(o => o.groupName === groupName && o.optionName === optionName);
        if (exists) {
          return prev.filter(o => !(o.groupName === groupName && o.optionName === optionName));
        } else {
          return [...prev, { groupName, optionName, price }];
        }
      }
    });
  };

  const optionsTotal = selectedOptions.reduce((sum, opt) => sum + opt.price, 0);
  const itemTotal = (item.price + optionsTotal) * quantity;

  const handleAddToCart = () => {
    // Basic validation for required options could go here
    addToCart({
      id: Math.random().toString(36).substring(7),
      menuItem: item,
      quantity,
      options: selectedOptions,
      specialInstructions,
      itemTotal
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-[2rem] rounded-t-[2rem] overflow-hidden flex flex-col max-h-[90vh] animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-8">
        
        <div className="relative h-64 shrink-0 bg-slate-100">
          {item.imageUrl && (
            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
          )}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur rounded-full text-slate-900 shadow-sm hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <h2 className="text-2xl font-black text-slate-900 mb-2">{item.name}</h2>
          <p className="text-slate-500 font-medium mb-6 leading-relaxed">{item.description}</p>
          
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
            <span className="text-xl font-black text-slate-900">{currencySymbol}{item.price.toFixed(2)}</span>
            
            <div className="flex items-center gap-4 bg-slate-50 p-1.5 rounded-full border border-slate-100">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full bg-white text-slate-600 flex items-center justify-center shadow-sm hover:text-slate-900"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-black text-slate-900 min-w-[20px] text-center">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-full bg-white text-slate-600 flex items-center justify-center shadow-sm hover:text-slate-900"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {item.optionGroups?.map(group => (
            <div key={group.name} className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black text-slate-900">{group.name}</h3>
                {group.required && <span className="text-[10px] font-black tracking-wider uppercase bg-amber-100 text-amber-700 px-2 py-1 rounded-md">Required</span>}
              </div>
              <div className="space-y-3">
                {group.options.map(opt => {
                  const isRadio = group.required; // simple heuristic for demo
                  const isSelected = selectedOptions.some(o => o.groupName === group.name && o.optionName === opt.name);
                  
                  return (
                    <label key={opt.name} className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 bg-slate-50 cursor-pointer hover:border-emerald-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-${isRadio ? 'full' : 'md'} border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}`}>
                          {isSelected && !isRadio && <div className="w-2 h-2 bg-white rounded-sm" />}
                          {isSelected && isRadio && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                        <span className="font-bold text-slate-700">{opt.name}</span>
                      </div>
                      {opt.price > 0 && <span className="font-bold text-slate-500">+{currencySymbol}{opt.price.toFixed(2)}</span>}
                      <input 
                        type={isRadio ? "radio" : "checkbox"} 
                        className="hidden" 
                        checked={isSelected}
                        onChange={() => handleOptionToggle(group.name, opt.name, opt.price, isRadio)}
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <h3 className="font-black text-slate-900 mb-3">Special Instructions</h3>
            <textarea
              placeholder="E.g. No onions, extra spicy..."
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 min-h-[100px] outline-none focus:ring-2 focus:ring-[#0F172A]/10 focus:border-[#0F172A] font-medium text-slate-700 resize-none transition-all"
            />
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 bg-white shrink-0">
          <button 
            onClick={handleAddToCart}
            className="w-full flex items-center justify-between p-4 bg-emerald-500 text-white rounded-2xl font-black hover:bg-emerald-600 transition-colors"
          >
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              <span>Add to Cart</span>
            </div>
            <span>{currencySymbol}{itemTotal.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
