import fs from 'fs';

let content = fs.readFileSync('src/components/RestaurantPortalView.tsx', 'utf-8');

// 1. Add lucide-react imports if not there
if (!content.includes('Layers,')) {
  content = content.replace(/Store,/, "Store, Layers, MapPin, Users,");
}

// 2. Add state for batching
if (!content.includes('isBatchMode')) {
  const stateInsertion = `  const [accountsForm, setAccountsForm] = useState<RestaurantPaymentAccounts>(() => {`;
  const batchState = `  const [isBatchMode, setIsBatchMode] = useState(false);
  const [selectedBatchOrders, setSelectedBatchOrders] = useState<string[]>([]);
  
  const handleToggleBatchOrder = (orderId: string, suburb: string) => {
    setSelectedBatchOrders(prev => {
      if (prev.includes(orderId)) {
        return prev.filter(id => id !== orderId);
      } else {
        // Must ensure the new order matches the suburb of existing batch orders if any exist
        if (prev.length > 0) {
          const firstSelected = restaurantOrders.find(o => o.id === prev[0]);
          if (firstSelected && firstSelected.deliveryAddress?.suburb !== suburb) {
            alert('Batch orders must be assigned to the same neighborhood/suburb for efficiency.');
            return prev;
          }
        }
        return [...prev, orderId];
      }
    });
  };

  const handleAssignBatch = () => {
    if (selectedBatchOrders.length === 0) return;
    
    // Process batch assignment
    selectedBatchOrders.forEach(id => {
      onUpdateOrderStatus(id, 'rider_assigned');
    });
    setIsBatchMode(false);
    setSelectedBatchOrders([]);
  };

`;
  content = content.replace(stateInsertion, batchState + stateInsertion);
}

// 3. Add Batch Button in Queue Tab
const titleArea = `<div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
            <div>
              <h2 className="text-lg font-black text-[#111827]">Live Kitchen Order Queue</h2>
              <p className="text-xs text-[#667085]">Incoming tickets and dispatch status for {restaurant.name}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#00A86B] text-xs font-bold border border-emerald-200">
              Live Stream Connected
            </span>
          </div>`;

const newTitleArea = `<div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E7EB] pb-4 gap-4">
            <div>
              <h2 className="text-lg font-black text-[#111827]">Live Kitchen Order Queue</h2>
              <p className="text-xs text-[#667085]">Incoming tickets and dispatch status for {restaurant.name}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsBatchMode(!isBatchMode);
                  if (isBatchMode) setSelectedBatchOrders([]);
                }}
                className={\`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border \${isBatchMode ? 'bg-[#073B5C] text-white border-[#073B5C]' : 'bg-white text-[#475467] border-[#E5E7EB] hover:bg-neutral-50'}\`}
              >
                <Layers className="w-3.5 h-3.5" />
                {isBatchMode ? 'Cancel Batch' : 'Batch Orders'}
              </button>
              <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-[#00A86B] text-xs font-bold border border-emerald-200 flex items-center">
                <span className="w-1.5 h-1.5 bg-[#00A86B] rounded-full animate-pulse mr-1.5"></span>
                Live Stream Connected
              </span>
            </div>
          </div>
          
          {isBatchMode && (
            <div className="bg-[#073B5C]/5 border border-[#073B5C]/10 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#073B5C]" />
                <span className="text-xs text-[#073B5C] font-semibold">Select multiple orders from the same neighborhood</span>
              </div>
              <button
                onClick={handleAssignBatch}
                disabled={selectedBatchOrders.length < 2}
                className={\`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 \${selectedBatchOrders.length >= 2 ? 'bg-[#073B5C] text-white hover:bg-[#062F4A]' : 'bg-neutral-200 text-neutral-400 cursor-not-allowed'}\`}
              >
                <Users className="w-3.5 h-3.5" />
                Assign {selectedBatchOrders.length} to Single Rider
              </button>
            </div>
          )}`;

content = content.replace(titleArea, newTitleArea);

// 4. Wrap order card to support selection
// Finding the opening div of the order card map
const orderCardStart = `<div
                  key={ord.id}
                  className="bg-[#F7F8FA] border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs"
                >`;

const orderCardReplaced = `<div
                  key={ord.id}
                  onClick={() => isBatchMode && handleToggleBatchOrder(ord.id, ord.deliveryAddress?.suburb || '')}
                  className={\`rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs transition-all \${
                    isBatchMode 
                      ? 'cursor-pointer border-2 hover:border-[#073B5C]/50 ' + (selectedBatchOrders.includes(ord.id) ? 'border-[#073B5C] bg-[#073B5C]/5' : 'border-[#E5E7EB] bg-[#F7F8FA]')
                      : 'bg-[#F7F8FA] border border-[#E5E7EB]'
                  }\`}
                >
                  {isBatchMode && (
                    <div className="flex justify-end -mt-2 -mr-2 mb-2">
                      <div className={\`w-5 h-5 rounded-md border flex items-center justify-center \${selectedBatchOrders.includes(ord.id) ? 'bg-[#073B5C] border-[#073B5C]' : 'bg-white border-[#E5E7EB]'}\`}>
                        {selectedBatchOrders.includes(ord.id) && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </div>
                  )}`;

content = content.replace(orderCardStart, orderCardReplaced);

// 5. Enhance the delivery info in the card to show suburb prominently so they can batch easily
const driverInfo = `<div className="flex justify-between text-[11px] text-[#667085]">
                    <div>Customer: <strong className="text-[#111827]">{ord.customerName}</strong></div>
                    <div>Driver: <strong className="text-[#00A86B]">{ord.rider?.name || 'Assigning'}</strong></div>
                  </div>`;

const newDriverInfo = `<div className="flex justify-between text-[11px] text-[#667085]">
                    <div className="flex flex-col gap-0.5">
                      <span>Customer: <strong className="text-[#111827]">{ord.customerName}</strong></span>
                      <span className="flex items-center gap-1 text-[#073B5C] font-semibold"><MapPin className="w-3 h-3" /> {ord.deliveryAddress?.suburb}, {ord.deliveryAddress?.city}</span>
                    </div>
                    <div className="flex flex-col gap-0.5 text-right">
                      <span>Driver: <strong className="text-[#00A86B]">{ord.rider?.name || 'Assigning'}</strong></span>
                      {selectedBatchOrders.includes(ord.id) && <span className="text-[#073B5C] font-bold">Batched</span>}
                    </div>
                  </div>`;
content = content.replace(driverInfo, newDriverInfo);

fs.writeFileSync('src/components/RestaurantPortalView.tsx', content);
console.log("Implemented batching");
