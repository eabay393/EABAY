import React, { useState } from 'react';
import { 
  Package, X, AlertTriangle, Send, CheckCircle2, Phone, MessageSquare
} from 'lucide-react';
import { PackageOrder, SupportCategory } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { supportService } from '../../lib/support/supportService';

export interface PackageHelpModalProps {
  pkg: PackageOrder;
  isOpen: boolean;
  onClose: () => void;
  onTicketCreated?: (ticketId: string) => void;
}

const PACKAGE_ISSUES: { id: string; label: string; desc: string; category: SupportCategory }[] = [
  { id: 'delayed', label: 'Package delayed / In transit too long', desc: 'Package has not moved or missed scheduled pickup/delivery window', category: 'PACKAGE' },
  { id: 'damaged', label: 'Package damaged during transit', desc: 'Outer box or inner contents arrived compromised', category: 'PACKAGE' },
  { id: 'wrong_destination', label: 'Wrong destination / Incorrect delivery address', desc: 'Address was entered incorrectly or courier delivered to wrong gate', category: 'PACKAGE' },
  { id: 'missing', label: 'Missing package / Cannot locate shipment', desc: 'Marked as delivered or picked up but cannot find package', category: 'PACKAGE' },
  { id: 'courier_issue', label: 'Courier / Rider problem', desc: 'Rider is unreachable or refused collection', category: 'DELIVERY' },
  { id: 'other', label: 'Other shipment problem', desc: 'General courier inquiry or claim', category: 'OTHER' }
];

export const PackageHelpModal: React.FC<PackageHelpModalProps> = ({
  pkg,
  isOpen,
  onClose,
  onTicketCreated
}) => {
  const { user, currentLocation } = useAppStore();
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successTicketNumber, setSuccessTicketNumber] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentIssue = PACKAGE_ISSUES.find(i => i.id === selectedIssue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue || !currentIssue) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const ticket = supportService.createTicket({
        userId: user?.uid || 'current-user',
        userName: user?.displayName || user?.name || 'Customer',
        userEmail: user?.email,
        userPhone: user?.phone,
        userRole: user?.role || 'customer',
        subject: `[Package #${pkg.trackingNumber}] ${currentIssue.label}`,
        category: currentIssue.category,
        description: `Shipment issue: ${currentIssue.label}.\nDetails: ${details || 'No additional details provided.'}\nTracking Code: ${pkg.trackingNumber}\nRecipient: ${pkg.recipientName}`,
        packageNumber: pkg.trackingNumber,
        packageId: pkg.id,
        countryCode: currentLocation?.countryCode,
        priority: selectedIssue === 'missing' || selectedIssue === 'damaged' ? 'HIGH' : 'MEDIUM'
      });

      setIsSubmitting(false);
      setSuccessTicketNumber(ticket.ticketNumber);

      if (onTicketCreated) {
        onTicketCreated(ticket.id);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 shrink-0">
          <div>
            <h3 className="font-black text-slate-900 text-lg font-display">Courier Package Support</h3>
            <p className="text-xs font-mono font-bold text-slate-500">Tracking #{pkg.trackingNumber}</p>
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
              <h4 className="text-xl font-black text-slate-900">Courier Claim Logged</h4>
              <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">
                Your ticket <strong className="text-slate-900 font-mono">{successTicketNumber}</strong> has been assigned to our logistics dispatch desk for Tracking #{pkg.trackingNumber}.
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                  Select Package Problem
                </label>
                <div className="space-y-2">
                  {PACKAGE_ISSUES.map(opt => (
                    <div
                      key={opt.id}
                      onClick={() => setSelectedIssue(opt.id)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                        selectedIssue === opt.id 
                          ? 'border-purple-600 bg-purple-50/60 text-slate-900 shadow-xs' 
                          : 'border-slate-100 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-xs">{opt.label}</p>
                        <p className="text-[11px] text-slate-500 font-medium">{opt.desc}</p>
                      </div>
                      <input 
                        type="radio" 
                        name="pkg_issue" 
                        checked={selectedIssue === opt.id} 
                        onChange={() => setSelectedIssue(opt.id)}
                        className="accent-purple-600"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {selectedIssue && (
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-1.5">
                    Specific Description
                  </label>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Provide details about the issue..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                  {isSubmitting ? 'Submitting...' : 'Submit Package Ticket'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
