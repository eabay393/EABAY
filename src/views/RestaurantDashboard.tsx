import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  Store, ShoppingBag, DollarSign, TrendingUp, Package, CreditCard, 
  Menu, MessageSquare, ShieldCheck, MapPin, Clock, Phone, Building2, 
  ExternalLink, CheckCircle2, ChevronRight, Sparkles, AlertCircle, 
  SlidersHorizontal, Check, QrCode
} from 'lucide-react';
import { PaymentSettings } from '../components/restaurant/PaymentSettings';
import { RestaurantMenuManager } from '../components/restaurant/RestaurantMenuManager';
import { Restaurant } from '../types';

export const RestaurantDashboard: React.FC = () => {
  const { user, restaurants, menuItems, setActiveTab: setAppTab, setSelectedRestaurantId } = useAppStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'payment_settings' | 'menu' | 'contact_settings' | 'operations'>('overview');

  // Match the user's registered restaurant
  const currentRestaurant: Restaurant = (restaurants.find(r => r.ownerId === user?.uid) || restaurants[0] || {
    id: 'rest-demo-1',
    ownerId: user?.uid || 'user-1',
    name: user?.businessName || user?.displayName || 'My Restaurant',
    cuisine: ['Traditional', 'Grill'],
    rating: 5.0,
    reviewCount: 1,
    deliveryFee: 25,
    minOrder: 50,
    deliveryRadius: 12,
    deliveryTimeMin: 20,
    deliveryTimeMax: 40,
    isOpen: true,
    countryCode: 'ZA',
    city: 'Johannesburg',
    location: {
      city: 'Johannesburg',
      countryCode: 'ZA',
      address: '12 Market Street'
    },
    openingHours: '08:00 - 22:30',
    whatsapp: '+27 82 555 0192',
    orderWhatsapp: '+27 82 555 0192',
    customerSupportWhatsapp: '+27 82 555 0192',
    status: 'APPROVED',
    hasDelivery: true,
    hasTakeaway: true,
    hasEatIn: true,
    logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    paymentSettings: {
      currency: 'ZAR',
      whatsapp: '+27 82 555 0192',
      acceptCashOnDelivery: true,
      acceptCardOnline: true,
      acceptBankTransfer: true,
      bankTransferDetails: {
        bankName: 'First National Bank (FNB)',
        accountName: 'Store Account Holder',
        accountNumber: '62839401923',
        branch: '250655'
      }
    }
  }) as Restaurant;

  const isEthiopia = currentRestaurant.countryCode === 'ET';
  const currencySymbol = isEthiopia ? 'ETB ' : 'R ';

  // Get items for this restaurant
  const storeMenuItems = menuItems.filter(m => m.restaurantId === currentRestaurant.id);
  const signatureItems = storeMenuItems.slice(0, 3);

  // Bank details
  const bankDetails = currentRestaurant.paymentSettings?.bankTransferDetails || {
    bankName: isEthiopia ? 'Commercial Bank of Ethiopia (CBE)' : 'First National Bank (FNB)',
    accountName: currentRestaurant.name || 'Store Account Holder',
    accountNumber: isEthiopia ? '1000293847192' : '62839401923',
    branch: isEthiopia ? '1002 - Bole Branch' : '250655'
  };

  // WhatsApp numbers
  const orderNumber = currentRestaurant.orderWhatsapp || currentRestaurant.whatsapp || '+27 82 555 0192';
  const slipNumber = currentRestaurant.customerSupportWhatsapp || currentRestaurant.whatsapp || '+27 82 555 0192';

  // 3 Best Payment methods
  const acceptedMethods = currentRestaurant.paymentSettings?.acceptedMethods || [
    {
      name: isEthiopia ? 'Telebirr Instant QR & Mobile' : 'Card Online / Ozow EFT',
      isActive: true,
      instructions: 'Instant automatic payment'
    },
    {
      name: isEthiopia ? 'Commercial Bank of Ethiopia (CBE Birr)' : 'FNB Instant EFT / eWallet',
      isActive: true,
      instructions: `Send deposit slip to WhatsApp: ${slipNumber}`
    },
    {
      name: 'Cash on Delivery / Pickup',
      isActive: true,
      instructions: 'Payment collected upon handover'
    }
  ];

  const handleOpenStorePage = () => {
    setSelectedRestaurantId(currentRestaurant.id);
    setAppTab('restaurant_detail');
  };

  return (
    <div className="min-h-[calc(100vh-130px)] bg-slate-50 p-3 sm:p-6 md:p-8 animate-in fade-in">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Merchant Hero Card */}
        <div className="relative rounded-3xl overflow-hidden shadow-sm border border-slate-200 bg-white">
          <div className="relative h-44 sm:h-56 w-full overflow-hidden bg-slate-900">
            {currentRestaurant.coverUrl ? (
              <img 
                src={currentRestaurant.coverUrl} 
                alt={currentRestaurant.name} 
                className="w-full h-full object-cover opacity-85" 
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500 text-slate-950 flex items-center gap-1.5 shadow-md">
                <ShieldCheck className="w-4 h-4" />
                Verified Partner
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-black bg-white/20 text-white backdrop-blur-md border border-white/20">
                {currentRestaurant.isOpen ? '🟢 Open For Orders' : '🔴 Closed'}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-6 pt-0 relative flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-12 sm:-mt-14">
            <div className="flex items-end gap-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-1 shadow-lg border-2 border-white overflow-hidden shrink-0">
                {currentRestaurant.logoUrl ? (
                  <img src={currentRestaurant.logoUrl} alt="Logo" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <Store className="w-8 h-8" />
                  </div>
                )}
              </div>
              
              <div className="pb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-display">
                    {currentRestaurant.name}
                  </h1>
                  <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {isEthiopia ? '🇪🇹 Ethiopia' : '🇿🇦 South Africa'}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 font-bold mt-1 flex-wrap">
                  <span className="flex items-center gap-1 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {currentRestaurant.city || 'Johannesburg'}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {currentRestaurant.openingHours || '08:00 - 22:30'}
                  </span>
                  <span>•</span>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-black">
                    ★ {currentRestaurant.rating || 5.0} (Verified)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              <button 
                onClick={() => setAppTab('business_setup')}
                className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                title="Open QR Scanner & Setup View"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR Scanner</span>
              </button>
              <button 
                onClick={handleOpenStorePage}
                className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <span>View Public Store</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Navigation Bar */}
          <div className="px-4 sm:px-6 border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview & Hub', icon: TrendingUp },
              { id: 'menu', label: `Menu Items (${storeMenuItems.length})`, icon: Menu },
              { id: 'payment_settings', label: 'Payment Settings', icon: CreditCard },
              { id: 'contact_settings', label: 'WhatsApp & Contact', icon: MessageSquare },
              { id: 'operations', label: 'Store Options', icon: SlidersHorizontal },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3.5 px-3 border-b-2 text-xs font-black flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-emerald-600 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: OVERVIEW & HUB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Quick Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-500 text-[11px] uppercase tracking-wider">Active Orders</span>
                </div>
                <div className="text-2xl font-black text-slate-900">4 In Prep</div>
                <p className="text-[11px] text-emerald-600 font-bold mt-1">Ready for rider dispatch</p>
              </div>
              
              <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-500 text-[11px] uppercase tracking-wider">Today's Revenue</span>
                </div>
                <div className="text-2xl font-black text-slate-900">{currencySymbol}1,840.00</div>
                <p className="text-[11px] text-slate-500 font-bold mt-1">Direct Bank Settlement</p>
              </div>

              <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-500 text-[11px] uppercase tracking-wider">Store Visits</span>
                </div>
                <div className="text-2xl font-black text-slate-900">142 Today</div>
                <p className="text-[11px] text-slate-500 font-bold mt-1">From local discovery</p>
              </div>

              <div className="bg-white p-5 rounded-3xl shadow-xs border border-slate-200">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                    <Package className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-slate-500 text-[11px] uppercase tracking-wider">Listed Items</span>
                </div>
                <div className="text-2xl font-black text-slate-900">{storeMenuItems.length} Active</div>
                <p className="text-[11px] text-slate-500 font-bold mt-1">All available in stock</p>
              </div>
            </div>

            {/* Registered Banking & WhatsApp Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Bank Account Payout Card */}
              <div className="bg-white p-6 rounded-3xl shadow-xs border border-slate-200 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">Registered Bank Payout Account</h3>
                      <p className="text-[11px] text-slate-500 font-medium">Automatic daily revenue settlements</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                    Active Verified
                  </span>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-500">Bank / Institution:</span>
                    <span className="font-black text-slate-900">{bankDetails.bankName || 'CBE / FNB'}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-500">Account Number:</span>
                    <span className="font-black text-slate-900 tracking-wider font-mono">{bankDetails.accountNumber}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-500">Account Holder:</span>
                    <span className="font-bold text-slate-900">{bankDetails.accountName || currentRestaurant.name}</span>
                  </div>
                  {bankDetails.branch && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-500">Branch / Swift:</span>
                      <span className="font-bold text-slate-900">{bankDetails.branch}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setActiveTab('payment_settings')}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black transition-colors cursor-pointer"
                >
                  Manage Payout Bank & P21 Ledger
                </button>
              </div>

              {/* Dual WhatsApp Channels Card */}
              <div className="bg-white p-6 rounded-3xl shadow-xs border border-slate-200 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">WhatsApp Channels</h3>
                      <p className="text-[11px] text-slate-500 font-medium">Orders & customer deposit slips</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                    Connected
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-black text-emerald-950 uppercase tracking-wide">
                        WhatsApp Direct Order Line
                      </div>
                      <div className="text-xs font-mono font-black text-emerald-800">{orderNumber}</div>
                    </div>
                    <a
                      href={`https://wa.me/${orderNumber.replace(/[^0-9]/g, '')}?text=Test%20Order`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      Test Chat
                    </a>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-black text-slate-900 uppercase tracking-wide">
                        WhatsApp Payment Slip Receive Line
                      </div>
                      <div className="text-xs font-mono font-black text-slate-700">{slipNumber}</div>
                    </div>
                    <a
                      href={`https://wa.me/${slipNumber.replace(/[^0-9]/g, '')}?text=Test%20Deposit%20Slip`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                    >
                      Test Slip
                    </a>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('contact_settings')}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-black transition-colors cursor-pointer"
                >
                  Edit WhatsApp Numbers & Greeting
                </button>
              </div>
            </div>

            {/* Three Best Payment Methods Display */}
            <div className="bg-white p-6 rounded-3xl shadow-xs border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-black text-slate-900">Three Best Accepted Payment Methods</h3>
                  <p className="text-xs text-slate-500 font-medium">Displayed prominently on your store checkout</p>
                </div>
                <button
                  onClick={() => setActiveTab('payment_settings')}
                  className="text-xs font-black text-emerald-600 hover:underline cursor-pointer"
                >
                  Configure Providers →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {acceptedMethods.map((method, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black">
                        {idx + 1}
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Active
                      </span>
                    </div>
                    <div className="font-black text-slate-900 text-xs">{method.name}</div>
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                      {method.instructions || 'Verified checkout method'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Three Best Signature Foods Display */}
            <div className="bg-white p-6 rounded-3xl shadow-xs border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-black text-slate-900">Three Signature Menu Foods / Products</h3>
                  <p className="text-xs text-slate-500 font-medium">Your featured items showcased to all marketplace shoppers</p>
                </div>
                <button
                  onClick={() => setActiveTab('menu')}
                  className="text-xs font-black text-emerald-600 hover:underline cursor-pointer"
                >
                  Manage Full Menu ({storeMenuItems.length}) →
                </button>
              </div>

              {signatureItems.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                  <p className="text-xs text-slate-500 font-bold mb-3">No signature foods registered yet.</p>
                  <button
                    onClick={() => setActiveTab('menu')}
                    className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black"
                  >
                    Add Signature Foods
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {signatureItems.map((item, idx) => (
                    <div key={item.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col justify-between">
                      <div>
                        <div className="h-28 rounded-xl bg-slate-200 overflow-hidden mb-3 border border-slate-200">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <Package className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            Signature #{idx + 1}
                          </span>
                          <span className="font-black text-slate-900 text-xs">
                            {currencySymbol}{item.price.toFixed(2)}
                          </span>
                        </div>
                        <h4 className="font-black text-slate-900 text-sm">{item.name}</h4>
                        <p className="text-[11px] text-slate-500 font-medium line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-2 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600" /> In Stock
                        </span>
                        <button
                          onClick={() => setActiveTab('menu')}
                          className="text-[11px] font-black text-slate-700 hover:text-slate-900"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MENU OPTIONS */}
        {activeTab === 'menu' && (
          <RestaurantMenuManager />
        )}

        {/* TAB 3: PAYMENT SETTINGS */}
        {activeTab === 'payment_settings' && (
          <PaymentSettings />
        )}

        {/* TAB 4: WHATSAPP & CONTACT */}
        {activeTab === 'contact_settings' && (
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xs border border-slate-200 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-black text-slate-900 font-display">Contact & WhatsApp Channels</h2>
              <p className="text-xs text-slate-500 font-medium">Manage phone numbers for incoming orders and customer payment deposit slips</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">WhatsApp Direct Order Line</label>
                <input
                  type="text"
                  defaultValue={orderNumber}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">WhatsApp Slip Upload Line</label>
                <input
                  type="text"
                  defaultValue={slipNumber}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 text-sm outline-none font-mono"
                />
              </div>
            </div>

            <button 
              onClick={() => alert("WhatsApp contact details updated successfully.")}
              className="px-6 py-2.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-black transition-colors cursor-pointer"
            >
              Save WhatsApp Contact Information
            </button>
          </div>
        )}

        {/* TAB 5: STORE OPERATIONS */}
        {activeTab === 'operations' && (
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xs border border-slate-200 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-black text-slate-900 font-display">Store Operations & Options</h2>
              <p className="text-xs text-slate-500 font-medium">Operating hours, preparation times, and service modes</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-xs font-black text-slate-700 block mb-1">Opening Hours</span>
                <span className="text-sm font-black text-slate-900">{currentRestaurant.openingHours || '08:00 - 22:30'}</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-xs font-black text-slate-700 block mb-1">Delivery Radius</span>
                <span className="text-sm font-black text-slate-900">{currentRestaurant.deliveryRadius || 12} km</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-xs font-black text-slate-700 block mb-1">Est. Prep Time</span>
                <span className="text-sm font-black text-slate-900">{currentRestaurant.deliveryTimeMin || 20} minutes</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <div className="text-xs font-black text-slate-900">Doorstep Delivery Service</div>
                  <div className="text-[11px] text-slate-500 font-medium">Couriers pick up and deliver to customers</div>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full">
                  {currentRestaurant.hasDelivery !== false ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <div className="text-xs font-black text-slate-900">Takeaway / Counter Pickup</div>
                  <div className="text-[11px] text-slate-500 font-medium">Customer picks up directly from your restaurant</div>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full">
                  {currentRestaurant.hasTakeaway !== false ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <div className="text-xs font-black text-slate-900">Dine-in / In-store Service</div>
                  <div className="text-[11px] text-slate-500 font-medium">Table service and dining</div>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full">
                  {currentRestaurant.hasEatIn !== false ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
