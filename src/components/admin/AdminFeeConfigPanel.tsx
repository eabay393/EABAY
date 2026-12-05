import React, { useState } from 'react';
import { 
  Percent, DollarSign, Calculator, Settings, CheckCircle2, 
  Globe, ShieldCheck, Edit3, Save
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PlatformFeeConfig } from '../../types';
import { getAuthHeaders } from '../../lib/authHeaders';

export const AdminFeeConfigPanel: React.FC = () => {
  const { platformFeeConfigs = [], updatePlatformFeeConfig } = useAppStore();

  const [editingConfig, setEditingConfig] = useState<PlatformFeeConfig | null>(null);
  const [formPercentage, setFormPercentage] = useState('');
  const [formFixed, setFormFixed] = useState('');
  const [formDeliveryFee, setFormDeliveryFee] = useState('');
  const [formServiceFee, setFormServiceFee] = useState('');

  // Interactive Backend Calculation Test
  const [testSubtotal, setTestSubtotal] = useState('100.00');
  const [testBusinessType, setTestBusinessType] = useState('RESTAURANT');
  const [testCountry, setTestCountry] = useState('ZA');
  const [calcResult, setCalcResult] = useState<any>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const safeConfigs = platformFeeConfigs || [];

  const handleEdit = (config: PlatformFeeConfig) => {
    setEditingConfig(config);
    setFormPercentage(config.percentageFee.toString());
    setFormFixed(config.fixedFee.toString());
    setFormDeliveryFee((config.deliveryFeeSharePercentage || 80).toString());
    setFormServiceFee((config.serviceFee || 0).toString());
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingConfig) return;

    updatePlatformFeeConfig(editingConfig.id, {
      percentageFee: parseFloat(formPercentage) || 0,
      fixedFee: parseFloat(formFixed) || 0,
      deliveryFeeSharePercentage: parseFloat(formDeliveryFee) || 80,
      serviceFee: parseFloat(formServiceFee) || 0
    });

    setEditingConfig(null);
  };

  const handleTestBackendCalculation = async () => {
    setIsCalculating(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/calculate-fees', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          subtotal: parseFloat(testSubtotal) || 0,
          businessType: testBusinessType,
          countryCode: testCountry,
          currency: testCountry === 'ZA' ? 'ZAR' : (testCountry === 'ET' ? 'ETB' : 'USD'),
          deliveryDistanceKm: 4.5
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCalcResult(data);
      } else {
        const err = await res.json();
        alert(`Server Calculation Error: ${err.error || 'Check permissions'}`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Platform Fee Matrices & Commissions</h2>
          <p className="text-xs text-slate-500 font-medium">
            Configure jurisdiction-specific merchant commission percentages, fixed booking charges, and courier bases
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            {safeConfigs.length} Active Fee Schedules
          </span>
        </div>
      </div>

      {/* Configurations Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {safeConfigs.map((config) => (
          <div key={config.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 tracking-wider">
                  {config.countryCode} • {config.currency}
                </span>

                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  {config.businessType}
                </span>
              </div>

              <h3 className="font-black text-lg text-slate-900 mb-1">{config.businessType} Commission Schedule</h3>
              <p className="text-xs text-slate-400 font-semibold mb-4">Jurisdiction: {config.countryCode} ({config.currency})</p>

              <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-slate-400 font-bold text-[10px] uppercase">Percentage Fee</p>
                  <p className="text-xl font-black text-slate-900 mt-0.5">{config.percentageFee}%</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-slate-400 font-bold text-[10px] uppercase">Fixed Charge</p>
                  <p className="text-xl font-black text-slate-900 mt-0.5">{config.currency} {config.fixedFee.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-slate-400 font-bold text-[10px] uppercase">Rider Delivery Share</p>
                  <p className="text-xl font-black text-slate-900 mt-0.5">{config.deliveryFeeSharePercentage}%</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-slate-400 font-bold text-[10px] uppercase">Service Charge</p>
                  <p className="text-xl font-black text-slate-900 mt-0.5">{config.currency} {(config.serviceFee || 0).toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono">ID: {config.id}</span>
              <button
                onClick={() => handleEdit(config)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Fee Rates
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Server Fee Calculation Simulator */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <Calculator className="w-5 h-5 text-emerald-400" />
          <h3 className="font-black text-lg text-white">Server-Side Fee Execution Test Sandbox</h3>
        </div>
        <p className="text-xs text-slate-400 max-w-xl mb-6">
          Rule requirement: The frontend never trusts client calculations. Verify live endpoint responses from <code className="text-emerald-400 font-mono">/api/admin/calculate-fees</code> with role authorization.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-xs">
          <div>
            <label className="block text-slate-400 font-bold mb-1">Subtotal Amount</label>
            <input
              type="number"
              value={testSubtotal}
              onChange={(e) => setTestSubtotal(e.target.value)}
              className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-bold"
            />
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1">Business Type</label>
            <select
              value={testBusinessType}
              onChange={(e) => setTestBusinessType(e.target.value)}
              className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-bold"
            >
              <option value="RESTAURANT">Restaurant Dining</option>
              <option value="SHOP">Marketplace Merchant</option>
              <option value="GROCERY">Grocery Store</option>
              <option value="HOTEL">Hotel Booking</option>
              <option value="PRINTING">Printing Center</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-bold mb-1">Country</label>
            <select
              value={testCountry}
              onChange={(e) => setTestCountry(e.target.value)}
              className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-bold"
            >
              <option value="ZA">South Africa (ZAR)</option>
              <option value="ET">Ethiopia (ETB)</option>
              <option value="GB">United Kingdom (GBP)</option>
              <option value="US">United States (USD)</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleTestBackendCalculation}
          disabled={isCalculating}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-xl transition-colors shadow disabled:opacity-50"
        >
          {isCalculating ? 'Calling Backend API...' : 'Compute Server-Side Financials'}
        </button>

        {calcResult && (
          <div className="mt-6 p-4 rounded-2xl bg-slate-800/80 border border-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs animate-in fade-in">
            <div>
              <p className="text-slate-400 font-semibold">Gross Order Total</p>
              <p className="text-lg font-black text-white mt-0.5">{calcResult.currency} {calcResult.grossTotal.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-slate-400 font-semibold">Platform Fee ({calcResult.feePercentage}%)</p>
              <p className="text-lg font-black text-emerald-400 mt-0.5">+{calcResult.currency} {calcResult.platformFee.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-slate-400 font-semibold">Merchant Net Payable</p>
              <p className="text-lg font-black text-amber-400 mt-0.5">{calcResult.currency} {calcResult.businessPayable.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-slate-400 font-semibold">Rider Net Earning</p>
              <p className="text-lg font-black text-teal-400 mt-0.5">{calcResult.currency} {calcResult.riderEarning.toFixed(2)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Edit Config Modal */}
      {editingConfig && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-black text-lg text-slate-900">Modify Fee Rates</h3>
              <button onClick={() => setEditingConfig(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Percentage Commission (%)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formPercentage}
                  onChange={(e) => setFormPercentage(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fixed Transaction Fee ({editingConfig.currency})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formFixed}
                  onChange={(e) => setFormFixed(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Rider Delivery Fee Share (%)</label>
                <input
                  type="number"
                  step="1"
                  required
                  value={formDeliveryFee}
                  onChange={(e) => setFormDeliveryFee(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Service / Processing Fee ({editingConfig.currency})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formServiceFee}
                  onChange={(e) => setFormServiceFee(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingConfig(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
