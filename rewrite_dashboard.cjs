const fs = require('fs');

const path = 'src/views/dashboards/RestaurantDashboard.tsx';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(
  `import { OrderStatus } from '../../types';`,
  `import { OrderStatus } from '../../types';\nimport { RestaurantMenuManager } from '../../components/restaurant/RestaurantMenuManager';\nimport { PaymentSettings } from '../../components/restaurant/PaymentSettings';`
);

content = content.replace(
  `const [activeOrderTab, setActiveOrderTab] = useState<'NEW' | 'ACTIVE' | 'HISTORY'>('NEW');`,
  `const [activeMainTab, setActiveMainTab] = useState<'ORDERS' | 'MENU' | 'PAYMENTS'>('ORDERS');\n  const [activeOrderTab, setActiveOrderTab] = useState<'NEW' | 'ACTIVE' | 'HISTORY'>('NEW');`
);

// We need to rewrite the return statement to use activeMainTab
// Find the <nav> block
content = content.replace(
  /<nav className="flex-1 px-4 space-y-2">[\s\S]*?<\/nav>/,
  `<nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => setActiveMainTab('ORDERS')}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors \${activeMainTab === 'ORDERS' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}\`}
          >
            <Receipt className="w-5 h-5" /> Orders
            {newOrders.length > 0 && (
              <span className="ml-auto bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">{newOrders.length}</span>
            )}
          </button>
          <button 
            onClick={() => setActiveMainTab('MENU')}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors \${activeMainTab === 'MENU' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}\`}
          >
            <UtensilsCrossed className="w-5 h-5" /> Menu Manager
          </button>
          <button 
            onClick={() => setActiveMainTab('PAYMENTS')}
            className={\`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-colors \${activeMainTab === 'PAYMENTS' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'}\`}
          >
            <Settings className="w-5 h-5" /> Payments
          </button>
        </nav>`
);

content = content.replace(
  /<div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">[\s\S]*?<\/div>\s*<\/div>\s*<div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">[\s\S]*?<div className="flex border-b border-slate-100">/,
  `{activeMainTab === 'ORDERS' && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                  <Receipt className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-500 mb-1">Total Orders</p>
                <h3 className="text-2xl font-black text-slate-900">{restaurantOrders.length}</h3>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-500 mb-1">Revenue</p>
                <h3 className="text-2xl font-black text-slate-900">\${restaurantOrders.reduce((acc, curr) => acc + curr.subtotal, 0).toFixed(2)}</h3>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-3">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-500 mb-1">Menu Items</p>
                <h3 className="text-2xl font-black text-slate-900">42</h3>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-500 mb-1">Avg Rating</p>
                <h3 className="text-2xl font-black text-slate-900">4.8</h3>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="flex border-b border-slate-100">`
);

content = content.replace(
  /{activeOrderTab === 'HISTORY' && renderOrderList\(historyOrders\)}\s*<\/div>\s*<\/div>/,
  `{activeOrderTab === 'HISTORY' && renderOrderList(historyOrders)}
              </div>
            </div>
          </>
        )}
        
        {activeMainTab === 'MENU' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[600px]">
            <RestaurantMenuManager restaurantId={user?.uid || 'rest-001'} />
          </div>
        )}

        {activeMainTab === 'PAYMENTS' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[600px]">
            <PaymentSettings restaurantId={user?.uid || 'rest-001'} />
          </div>
        )}`
);

// Mobile Tabs
content = content.replace(
  /<div className="lg:hidden flex items-center justify-between mb-6 bg-white p-4 rounded-2xl shadow-sm">[\s\S]*?<\/div>/,
  `<div className="lg:hidden flex items-center justify-between mb-6 bg-white p-4 rounded-2xl shadow-sm">
          <div>
            <h1 className="text-xl font-black text-slate-900">Dashboard</h1>
            <p className="text-sm font-medium text-slate-500">{user?.displayName}</p>
          </div>
          <button onClick={handleLogout} className="p-2 bg-slate-100 rounded-full text-slate-600">
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <div className="lg:hidden flex overflow-x-auto gap-2 mb-6 hide-scrollbar">
           <button 
            onClick={() => setActiveMainTab('ORDERS')}
            className={\`px-4 py-2 rounded-full font-bold text-sm shrink-0 \${activeMainTab === 'ORDERS' ? 'bg-[#0F172A] text-white' : 'bg-white border border-slate-200 text-slate-600'}\`}
          >
            Orders {newOrders.length > 0 && \`(\${newOrders.length})\`}
          </button>
          <button 
            onClick={() => setActiveMainTab('MENU')}
            className={\`px-4 py-2 rounded-full font-bold text-sm shrink-0 \${activeMainTab === 'MENU' ? 'bg-[#0F172A] text-white' : 'bg-white border border-slate-200 text-slate-600'}\`}
          >
            Menu
          </button>
          <button 
            onClick={() => setActiveMainTab('PAYMENTS')}
            className={\`px-4 py-2 rounded-full font-bold text-sm shrink-0 \${activeMainTab === 'PAYMENTS' ? 'bg-[#0F172A] text-white' : 'bg-white border border-slate-200 text-slate-600'}\`}
          >
            Payments
          </button>
        </div>`
);

fs.writeFileSync(path, content);
