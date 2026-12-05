import React, { useState } from 'react';
import { Clock, Truck, ShoppingCart, Utensils, Save, Check } from 'lucide-react';
import { Restaurant } from '../../types';

interface Props {
  restaurant: Restaurant;
  onUpdateRestaurant: (updates: Partial<Restaurant>) => void;
  initialMode?: 'opening_hours' | 'delivery' | 'takeaway' | 'eat_in';
}

export const RestaurantOperationsSettings: React.FC<Props> = ({
  restaurant,
  onUpdateRestaurant,
  initialMode = 'delivery'
}) => {
  const [openingHours, setOpeningHours] = useState(restaurant.openingHours || 'Mon-Sun: 08:00 AM - 10:00 PM');
  
  // Delivery
  const [hasDelivery, setHasDelivery] = useState(restaurant.hasDelivery);
  const [deliveryRadius, setDeliveryRadius] = useState((restaurant.deliveryRadius || 10).toString());
  const [deliveryFee, setDeliveryFee] = useState((restaurant.deliveryFee || 2.5).toString());
  const [deliveryTimeMin, setDeliveryTimeMin] = useState((restaurant.deliveryTimeMin || 25).toString());
  const [deliveryTimeMax, setDeliveryTimeMax] = useState((restaurant.deliveryTimeMax || 45).toString());
  const [minOrder, setMinOrder] = useState((restaurant.minOrder || 10).toString());

  // Takeaway
  const [hasTakeaway, setHasTakeaway] = useState(restaurant.hasTakeaway);
  const [takeawayPrepTime, setTakeawayPrepTime] = useState((restaurant.takeawayEstimatedPrepTime || 20).toString());
  const [takeawayInstructions, setTakeawayInstructions] = useState(restaurant.takeawayInstructions || 'Please collect your order at the front counter by showing your order number.');

  // Eat-In
  const [hasEatIn, setHasEatIn] = useState(restaurant.hasEatIn);
  const [eatInMaxGuests, setEatInMaxGuests] = useState((restaurant.eatInMaxGuests || 8).toString());
  const [eatInInstructions, setEatInInstructions] = useState(restaurant.eatInInstructions || 'Please present your name and reservation reference to our restaurant host upon arrival.');

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRestaurant({
      openingHours,
      hasDelivery,
      deliveryRadius: parseFloat(deliveryRadius) || 10,
      deliveryFee: parseFloat(deliveryFee) || 0,
      deliveryTimeMin: parseInt(deliveryTimeMin, 10) || 20,
      deliveryTimeMax: parseInt(deliveryTimeMax, 10) || 45,
      minOrder: parseFloat(minOrder) || 0,
      hasTakeaway,
      takeawayEstimatedPrepTime: parseInt(takeawayPrepTime, 10) || 20,
      takeawayInstructions,
      hasEatIn,
      eatInMaxGuests: parseInt(eatInMaxGuests, 10) || 8,
      eatInInstructions,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 leading-tight">Operations & Service Modes</h2>
          <p className="text-xs font-bold text-slate-500">Configure opening hours, delivery boundaries, takeaway pickup, and table reservations</p>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-emerald-500/20"
        >
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved!' : 'Save Operations Settings'}
        </button>
      </div>

      {/* Opening Hours */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-500" /> Opening Hours Schedule
        </h3>
        <div>
          <label className="block text-xs font-black text-slate-700 mb-1">Operating Hours</label>
          <input
            type="text"
            value={openingHours}
            onChange={(e) => setOpeningHours(e.target.value)}
            placeholder="e.g. Mon-Sat: 08:00 AM - 11:00 PM, Sun: 10:00 AM - 09:00 PM"
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Delivery Settings */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Truck className="w-4 h-4 text-emerald-500" /> Delivery Settings
          </h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasDelivery}
              onChange={(e) => setHasDelivery(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs font-black text-slate-800">Enable Delivery Service</span>
          </label>
        </div>

        {hasDelivery && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Delivery Radius (km)</label>
              <input
                type="number"
                value={deliveryRadius}
                onChange={(e) => setDeliveryRadius(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Base Delivery Fee ($)</label>
              <input
                type="number"
                step="0.1"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Estimated Delivery (Min - Max mins)</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={deliveryTimeMin}
                  onChange={(e) => setDeliveryTimeMin(e.target.value)}
                  className="w-1/2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                  placeholder="20"
                />
                <span className="text-slate-400 font-bold">-</span>
                <input
                  type="number"
                  value={deliveryTimeMax}
                  onChange={(e) => setDeliveryTimeMax(e.target.value)}
                  className="w-1/2 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
                  placeholder="45"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Minimum Order ($)</label>
              <input
                type="number"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Takeaway Settings */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-emerald-500" /> Takeaway & Customer Pickup
          </h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasTakeaway}
              onChange={(e) => setHasTakeaway(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs font-black text-slate-800">Enable Takeaway / Pickup</span>
          </label>
        </div>

        {hasTakeaway && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Estimated Preparation Time (Minutes)</label>
              <input
                type="number"
                value={takeawayPrepTime}
                onChange={(e) => setTakeawayPrepTime(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black text-slate-700 mb-1">Pickup Instructions for Customers</label>
              <textarea
                rows={2}
                value={takeawayInstructions}
                onChange={(e) => setTakeawayInstructions(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Eat-in Settings */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Utensils className="w-4 h-4 text-emerald-500" /> Eat-In / Table Reservations
          </h3>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasEatIn}
              onChange={(e) => setHasEatIn(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs font-black text-slate-800">Enable Eat-In / Dine-In</span>
          </label>
        </div>

        {hasEatIn && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Max Table Party Size</label>
              <input
                type="number"
                value={eatInMaxGuests}
                onChange={(e) => setEatInMaxGuests(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black text-slate-700 mb-1">Dine-in Arrival & Host Instructions</label>
              <textarea
                rows={2}
                value={eatInInstructions}
                onChange={(e) => setEatInInstructions(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </form>
  );
};
