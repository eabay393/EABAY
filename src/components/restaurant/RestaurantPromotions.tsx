import React, { useState } from 'react';
import { Percent, Plus, Trash2, Tag, Calendar, CheckCircle2, XCircle, Megaphone } from 'lucide-react';
import { Promotion, Restaurant } from '../../types';
import { MerchantAdvertisingPanel } from '../merchant/MerchantAdvertisingPanel';
import { confirmUserAction } from '../../lib/uiFeedback';

interface Props {
  restaurant: Restaurant;
  promotions: Promotion[];
  onAddPromotion: (promo: Promotion) => void;
  onUpdatePromotion: (promo: Promotion) => void;
  onDeletePromotion: (promoId: string) => void;
}

export const RestaurantPromotions: React.FC<Props> = ({
  restaurant,
  promotions,
  onAddPromotion,
  onUpdatePromotion,
  onDeletePromotion
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [subTab, setSubTab] = useState<'vouchers' | 'advertising'>('vouchers');
  const [code, setCode] = useState('EABAY20');
  const [title, setTitle] = useState('20% Off Weekend Feast');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('20');
  const [minimumOrderAmount, setMinimumOrderAmount] = useState('25');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedMinOrder = parseFloat(minimumOrderAmount) || 0;
    const newPromo: Promotion = {
      id: 'promo-' + Date.now(),
      restaurantId: restaurant.id,
      code: code.trim().toUpperCase(),
      title: title.trim(),
      discountType,
      discountValue: parseFloat(discountValue) || 0,
      minOrder: parsedMinOrder,
      minimumOrderAmount: parsedMinOrder,
      startDate: Date.now(),
      endDate: Date.now() + 30 * 86400000,
      isActive: true
    };
    onAddPromotion(newPromo);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex bg-slate-200/80 p-1.5 rounded-2xl max-w-md">
        <button
          onClick={() => setSubTab('vouchers')}
          className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            subTab === 'vouchers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Percent className="w-4 h-4 text-emerald-600" />
          Discounts & Vouchers
        </button>
        <button
          onClick={() => setSubTab('advertising')}
          className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            subTab === 'advertising' ? 'bg-[#0F172A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Megaphone className="w-4 h-4 text-amber-400" />
          Sponsored Ads (P29)
        </button>
      </div>

      {subTab === 'advertising' ? (
        <MerchantAdvertisingPanel
          merchantId={restaurant.id}
          merchantName={restaurant.name}
          merchantType="RESTAURANT"
          currencySymbol={restaurant.countryCode === 'ZA' ? 'R' : restaurant.countryCode === 'GB' ? '£' : '$'}
        />
      ) : (
        <>
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Promotions & Vouchers ({promotions.length})</h2>
          <p className="text-xs font-bold text-slate-500">Run discounts to attract new customers and drive repeat orders</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create Voucher
        </button>
      </div>

      {promotions.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
          <Percent className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-black text-slate-800 text-base">No Active Promotions</h3>
          <p className="text-xs text-slate-500 mt-1">Create voucher codes to give customers discounts at checkout.</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Create First Voucher
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promotions.map(promo => (
            <div 
              key={promo.id}
              className="bg-white rounded-3xl border border-slate-100 p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl flex items-center gap-1.5 text-emerald-800 font-mono font-black text-sm">
                    <Tag className="w-3.5 h-3.5" />
                    {promo.code}
                  </div>
                  <button
                    onClick={() => onUpdatePromotion({ ...promo, isActive: !promo.isActive })}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black transition-colors ${
                      promo.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {promo.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>

                <h3 className="font-black text-slate-900 text-sm">{promo.title}</h3>
                <div className="text-xs font-bold text-slate-500 mt-1">
                  Discount: <span className="font-black text-emerald-600">{promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}% OFF` : `$${promo.discountValue.toFixed(2)} OFF`}</span>
                </div>
                {promo.minimumOrderAmount && (
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Min order: ${promo.minimumOrderAmount.toFixed(2)}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-4 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Valid until {new Date(promo.endDate || Date.now()).toLocaleDateString()}
                </span>
                <button
                  onClick={async () => {
                    const confirmed = await confirmUserAction({
                      title: 'Delete Voucher',
                      message: `Delete voucher ${promo.code}?`,
                      confirmLabel: 'Delete',
                      destructive: true,
                    });
                    if (confirmed) {
                      onDeletePromotion(promo.id);
                    }
                  }}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">Create Discount Voucher</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Voucher Code *</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. WELCOME10"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-black uppercase outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Campaign Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 15% Off Your First Order"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Cash ($)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">Value *</label>
                  <input
                    type="number"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Minimum Order Amount ($)</label>
                <input
                  type="number"
                  value={minimumOrderAmount}
                  onChange={(e) => setMinimumOrderAmount(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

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
                  Activate Voucher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
