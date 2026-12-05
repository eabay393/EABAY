import React, { useState } from 'react';
import { 
  AlertCircle, X, Clock, HelpCircle, Phone, MessageSquare, 
  Send, ExternalLink, Globe, ChevronRight, CheckCircle2, Shield
} from 'lucide-react';
import { Order, Restaurant, SupportCategory } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { supportService } from '../../lib/support/supportService';

export interface OrderHelpModalProps {
  order: Order;
  restaurant?: Restaurant;
  isOpen: boolean;
  onClose: () => void;
  onOpenTicketCreated?: (ticketId: string) => void;
}

const ORDER_ISSUE_OPTIONS: { id: string; label: string; category: SupportCategory; desc: string }[] = [
  { id: 'late', label: 'Order is late', category: 'DELIVERY', desc: 'Estimated delivery window has passed' },
  { id: 'wrong_item', label: 'Wrong item received', category: 'ORDER', desc: 'Received items different from your receipt' },
  { id: 'missing_item', label: 'Missing item', category: 'ORDER', desc: 'One or more items are missing from packaging' },
  { id: 'quality', label: 'Food quality or packaging issue', category: 'RESTAURANT', desc: 'Food arrived damaged, spilled, or spoiled' },
  { id: 'payment', label: 'Payment or billing problem', category: 'PAYMENT', desc: 'Double debit, incorrect total, or pending verification' },
  { id: 'delivery_rider', label: 'Delivery / Courier problem', category: 'DELIVERY', desc: 'Issue locating courier or gate drop-off' },
  { id: 'restaurant_contact', label: 'Restaurant / Merchant problem', category: 'RESTAURANT', desc: 'Merchant is unreachable or unresponsive' },
  { id: 'cancel_request', label: 'Request order cancellation', category: 'ORDER', desc: 'Request cancellation before food packaging' },
  { id: 'other', label: 'Other issue', category: 'OTHER', desc: 'Speak to a dedicated customer support specialist' }
];

export const OrderHelpModal: React.FC<OrderHelpModalProps> = ({
  order,
  restaurant,
  isOpen,
  onClose,
  onOpenTicketCreated
}) => {
  const { user, currentLocation } = useAppStore();

  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successTicketNumber, setSuccessTicketNumber] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentIssueObj = ORDER_ISSUE_OPTIONS.find(i => i.id === selectedIssue);

  // Restaurant configured contacts
  const storeTitle = restaurant?.name || order.shopName || order.restaurantName || 'Store';
  const hasPhone = Boolean(restaurant?.phone);
  const hasOrderWhatsApp = Boolean(restaurant?.orderWhatsapp);
  const hasGeneralWhatsApp = Boolean(restaurant?.whatsapp);
  const hasWebsite = Boolean(restaurant?.website);

  const cleanOrderWa = restaurant?.orderWhatsapp?.replace(/[^0-9]/g, '');
  const cleanGeneralWa = restaurant?.whatsapp?.replace(/[^0-9]/g, '');
  const effectiveWaNumber = cleanOrderWa || cleanGeneralWa;

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue || !currentIssueObj) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const ticket = supportService.createTicket({
        userId: user?.uid || 'current-user',
        userName: user?.displayName || user?.name || 'Customer',
        userEmail: user?.email,
        userPhone: user?.phone,
        userRole: user?.role || 'customer',
        subject: `[Order #${order.orderNumber}] ${currentIssueObj.label}`,
        category: currentIssueObj.category,
        description: `Issue: ${currentIssueObj.label}.\nDetails: ${details || 'No additional details provided.'}\nOrder ID: ${order.orderNumber}\nMerchant: ${storeTitle}`,
        orderNumber: order.orderNumber,
        orderId: order.id,
        countryCode: currentLocation?.countryCode,
        preferredContactMethod: 'IN_APP',
        priority: selectedIssue === 'cancel_request' || selectedIssue === 'late' ? 'HIGH' : 'MEDIUM'
      });

      setIsSubmitting(false);
      setSuccessTicketNumber(ticket.ticketNumber);

      if (onOpenTicketCreated) {
        onOpenTicketCreated(ticket.id);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 shrink-0">
          <div>
            <h3 className="font-black text-slate-900 text-lg font-display">Get Help with Order</h3>
            <p className="text-xs font-bold text-slate-500">#{order.orderNumber} • {storeTitle}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          
          {successTicketNumber ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-black text-slate-900">Support Request Logged</h4>
              <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">
                Your ticket <strong className="text-slate-900 font-mono">{successTicketNumber}</strong> is connected to Order #{order.orderNumber}. Our team will review the issue and contact you.
              </p>
              <div className="pt-4">
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Direct Restaurant Contact Options (Only Configured) */}
              {(hasPhone || effectiveWaNumber || hasWebsite) && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-3">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Direct Merchant Contact
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {hasPhone && (
                      <a
                        href={`tel:${restaurant?.phone}`}
                        className="p-3 bg-white rounded-xl border border-slate-200 text-xs font-bold text-slate-800 flex items-center justify-center gap-2 hover:bg-slate-50 shadow-2xs"
                      >
                        <Phone className="w-4 h-4 text-emerald-600" />
                        Call Merchant
                      </a>
                    )}
                    {effectiveWaNumber && (
                      <a
                        href={`https://wa.me/${effectiveWaNumber}?text=${encodeURIComponent(`Hi ${storeTitle}, I have an inquiry about my EABAY order #${order.orderNumber}.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 bg-[#25D366] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#1ebd5a] shadow-2xs"
                      >
                        <MessageSquare className="w-4 h-4" />
                        WhatsApp Merchant
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Issue Selector */}
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                    What can we help you with?
                  </label>
                  <div className="space-y-2">
                    {ORDER_ISSUE_OPTIONS.map(opt => (
                      <div
                        key={opt.id}
                        onClick={() => setSelectedIssue(opt.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                          selectedIssue === opt.id 
                            ? 'border-emerald-600 bg-emerald-50/60 text-slate-900 shadow-xs' 
                            : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-xs">{opt.label}</p>
                          <p className="text-[11px] text-slate-500 font-medium">{opt.desc}</p>
                        </div>
                        <input 
                          type="radio" 
                          name="order_issue" 
                          checked={selectedIssue === opt.id} 
                          onChange={() => setSelectedIssue(opt.id)}
                          className="accent-emerald-600"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {selectedIssue && (
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1.5">
                      Additional details (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Provide any additional specifics (e.g. which item was missing)..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!selectedIssue || isSubmitting}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-black transition-colors flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isSubmitting ? 'Submitting...' : 'Submit Support Request'}
                  </button>
                </div>
              </form>
            </>
          )}

        </div>
      </div>
    </div>
  );
};
