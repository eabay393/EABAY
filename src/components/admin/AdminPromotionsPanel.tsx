import React, { useState, useMemo } from 'react';
import { 
  Tag, 
  Plus, 
  Check, 
  X, 
  Trash2, 
  BarChart2, 
  Percent, 
  Truck, 
  ShieldCheck,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { promotionService } from '../../lib/promotions/promotionService';
import { Coupon } from '../../types';

export const AdminPromotionsPanel: React.FC = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form State
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED' | 'FREE_DELIVERY'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState<number>(10);
  const [minimumOrder, setMinimumOrder] = useState<number>(15);
  const [maximumDiscount, setMaximumDiscount] = useState<number>(20);
  const [usageLimit, setUsageLimit] = useState<number>(1000);
  const [perCustomerLimit, setPerCustomerLimit] = useState<number>(1);
  const [canStack, setCanStack] = useState<boolean>(false);

  const coupons = useMemo(() => {
    return promotionService.getAllCoupons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !description) return;

    const now = Date.now();
    promotionService.createCoupon({
      code: code.trim().toUpperCase(),
      description,
      discountType,
      discountValue: Number(discountValue),
      minimumOrder: Number(minimumOrder),
      maximumDiscount: discountType === 'PERCENTAGE' ? Number(maximumDiscount) : undefined,
      eligibleBusinessType: 'ALL',
      startDate: now,
      endDate: now + 90 * 86400000,
      usageLimit: Number(usageLimit),
      perCustomerLimit: Number(perCustomerLimit),
      active: true,
      canStack
    });

    setCode('');
    setDescription('');
    setShowCreateModal(false);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleToggle = (coupon: Coupon) => {
    promotionService.toggleCouponStatus(coupon.id, !coupon.active);
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-600" />
            <span>Platform Coupons & Vouchers</span>
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Issue global discount codes, set spending thresholds, and monitor redemptions
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Coupon Code</th>
                <th className="p-4">Type & Benefit</th>
                <th className="p-4">Min Spend</th>
                <th className="p-4">Redemptions</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {coupons.map(coupon => (
                <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4">
                    <span className="font-mono font-black text-emerald-950 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      {coupon.code}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-xs truncate">{coupon.description}</p>
                  </td>
                  <td className="p-4 font-bold">
                    {coupon.discountType === 'PERCENTAGE' && `${coupon.discountValue}% OFF`}
                    {coupon.discountType === 'FIXED' && `$${coupon.discountValue} OFF`}
                    {coupon.discountType === 'FREE_DELIVERY' && 'FREE COURIER'}
                    {coupon.maximumDiscount && (
                      <span className="block text-[10px] text-slate-400 font-normal">Cap: ${coupon.maximumDiscount}</span>
                    )}
                  </td>
                  <td className="p-4">
                    ${coupon.minimumOrder.toFixed(2)}
                  </td>
                  <td className="p-4 font-bold text-slate-900">
                    {coupon.timesUsed} / {coupon.usageLimit}
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      coupon.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {coupon.active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggle(coupon)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        coupon.active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-100'
                      }`}
                      title={coupon.active ? 'Disable Coupon' : 'Enable Coupon'}
                    >
                      {coupon.active ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-slate-100">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="font-black text-slate-900 text-base">New Platform Coupon</h4>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FLASH25"
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase())}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-mono font-bold uppercase outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 25% off all weekend culinary orders"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Discount Type
                  </label>
                  <select
                    value={discountType}
                    onChange={e => setDiscountType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold outline-none bg-white"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount ($)</option>
                    <option value="FREE_DELIVERY">Free Delivery</option>
                  </select>
                </div>

                {discountType !== 'FREE_DELIVERY' && (
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                      Value {discountType === 'PERCENTAGE' ? '(%)' : '($)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={discountValue}
                      onChange={e => setDiscountValue(Number(e.target.value))}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Min Spend ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minimumOrder}
                    onChange={e => setMinimumOrder(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Max Discount ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={maximumDiscount}
                    onChange={e => setMaximumDiscount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Total Uses Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={usageLimit}
                    onChange={e => setUsageLimit(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                    Per User Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={perCustomerLimit}
                    onChange={e => setPerCustomerLimit(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={canStack}
                  onChange={e => setCanStack(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>Allow stacking with active store promotions</span>
              </label>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 text-xs hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-black text-xs hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  Create & Activate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
