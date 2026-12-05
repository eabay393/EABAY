import React, { useState, useMemo } from 'react';
import { 
  LifeBuoy, Search, Filter, MessageSquare, CheckCircle2, Clock, 
  AlertTriangle, Shield, User, Send, Paperclip, ChevronRight, 
  ExternalLink, ArrowUpRight, Lock, Eye, RefreshCw, X, CornerDownRight
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { 
  SupportTicket, 
  SupportTicketStatus, 
  SupportEscalationLevel, 
  SupportCategory 
} from '../../types';
import { supportService } from '../../lib/support/supportService';

export const AdminSupportPanel: React.FC = () => {
  const { user, adminRole, addAuditLog, orders = [], packages = [] } = useAppStore();

  const [tickets, setTickets] = useState<SupportTicket[]>(() => supportService.getAllTickets());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [escalationFilter, setEscalationFilter] = useState<string>('ALL');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  // Agent reply & internal note state
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Escalation modal state
  const [escalationModalOpen, setEscalationModalOpen] = useState(false);
  const [newEscalationLevel, setNewEscalationLevel] = useState<SupportEscalationLevel>('LEVEL_2');
  const [escalationReason, setEscalationReason] = useState('');

  const refreshTickets = () => {
    setTickets(supportService.getAllTickets());
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      const q = searchTerm.toLowerCase();
      const matchesSearch = !q || 
        t.ticketNumber.toLowerCase().includes(q) ||
        t.userName.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        (t.orderNumber && t.orderNumber.toLowerCase().includes(q)) ||
        (t.packageNumber && t.packageNumber.toLowerCase().includes(q));

      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
      const matchesEscalation = escalationFilter === 'ALL' || t.escalationLevel === escalationFilter;

      return matchesSearch && matchesStatus && matchesCategory && matchesEscalation;
    });
  }, [tickets, searchTerm, statusFilter, categoryFilter, escalationFilter]);

  const activeTicket = useMemo(() => {
    return tickets.find(t => t.id === selectedTicketId) || null;
  }, [tickets, selectedTicketId]);

  // Related order / package info for selected ticket
  const relatedOrder = useMemo(() => {
    if (!activeTicket || !activeTicket.orderNumber) return null;
    return orders.find(o => o.orderNumber === activeTicket.orderNumber || o.id === activeTicket.orderId) || null;
  }, [activeTicket, orders]);

  const relatedPackage = useMemo(() => {
    if (!activeTicket || !activeTicket.packageNumber) return null;
    return packages.find(p => p.trackingNumber === activeTicket.packageNumber || p.id === activeTicket.packageId) || null;
  }, [activeTicket, packages]);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;

    setIsSubmitting(true);
    const agentName = `${user?.displayName || 'Support Agent'} (${adminRole || 'Customer Support'})`;

    supportService.addReply({
      ticketId: activeTicket.id,
      senderId: user?.uid || 'staff-admin',
      senderName: agentName,
      senderRole: 'SUPPORT_AGENT',
      message: replyText.trim(),
      isInternalNote
    });

    addAuditLog({
      action: isInternalNote ? 'ADMIN_ACTION' : 'SUPPORT',
      entityId: activeTicket.ticketNumber,
      entityType: 'NOTIFICATION',
      performedBy: user?.uid || 'staff-admin',
      performedByName: agentName,
      details: `${isInternalNote ? 'Added internal note' : 'Replied to customer'} on ticket ${activeTicket.ticketNumber}`,
      role: adminRole || 'SUPPORT_ADMIN',
      result: 'SUCCESS'
    });

    setReplyText('');
    setIsInternalNote(false);
    setIsSubmitting(false);
    refreshTickets();
  };

  const handleStatusChange = (newStatus: SupportTicketStatus) => {
    if (!activeTicket) return;
    const agentName = `${user?.displayName || 'Support Agent'} (${adminRole || 'Customer Support'})`;

    supportService.updateStatus(activeTicket.id, newStatus, agentName);

    addAuditLog({
      action: 'UPDATE_STATUS',
      entityId: activeTicket.ticketNumber,
      entityType: 'NOTIFICATION',
      performedBy: user?.uid || 'staff-admin',
      performedByName: agentName,
      details: `Updated ticket ${activeTicket.ticketNumber} status to ${newStatus}`,
      role: adminRole || 'SUPPORT_ADMIN',
      result: 'SUCCESS'
    });

    refreshTickets();
  };

  const handleAssignToMe = () => {
    if (!activeTicket) return;
    const agentName = `${user?.displayName || 'Support Agent'} (${adminRole || 'Customer Support'})`;

    supportService.assignAgent(activeTicket.id, user?.uid || 'staff-admin', agentName);

    addAuditLog({
      action: 'ADMIN_ACTION',
      entityId: activeTicket.ticketNumber,
      entityType: 'NOTIFICATION',
      performedBy: user?.uid || 'staff-admin',
      performedByName: agentName,
      details: `Assigned ticket ${activeTicket.ticketNumber} to ${agentName}`,
      role: adminRole || 'SUPPORT_ADMIN',
      result: 'SUCCESS'
    });

    refreshTickets();
  };

  const handleConfirmEscalation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !escalationReason.trim()) return;

    const agentName = `${user?.displayName || 'Support Agent'} (${adminRole || 'Customer Support'})`;
    supportService.escalateTicket(activeTicket.id, newEscalationLevel, escalationReason, agentName);

    addAuditLog({
      action: 'ADMIN_ACTION',
      entityId: activeTicket.ticketNumber,
      entityType: 'NOTIFICATION',
      performedBy: user?.uid || 'staff-admin',
      performedByName: agentName,
      details: `Escalated ticket ${activeTicket.ticketNumber} to ${newEscalationLevel}. Reason: ${escalationReason}`,
      role: adminRole || 'SUPPORT_ADMIN',
      result: 'SUCCESS'
    });

    setEscalationModalOpen(false);
    setEscalationReason('');
    refreshTickets();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-black text-slate-900 font-display">Customer & Partner Support Hub</h2>
            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full">
              LIVE QUEUE
            </span>
          </div>
          <p className="text-xs font-bold text-slate-500">
            Triaging tickets, multi-tier escalation, customer communication, and dispute resolution
          </p>
        </div>

        <button
          onClick={refreshTickets}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors shrink-0"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Tickets
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-100 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ticket #, customer, order..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="WAITING_FOR_CUSTOMER">Waiting For Customer</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          <option value="ORDER">Order</option>
          <option value="PAYMENT">Payment</option>
          <option value="DELIVERY">Delivery</option>
          <option value="RESTAURANT">Restaurant</option>
          <option value="SHOP">Shop</option>
          <option value="PACKAGE">Package</option>
          <option value="REFUND">Refund</option>
          <option value="TECHNICAL">Technical</option>
        </select>

        <select
          value={escalationFilter}
          onChange={(e) => setEscalationFilter(e.target.value)}
          className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
        >
          <option value="ALL">All Escalations</option>
          <option value="LEVEL_1">Level 1 - Frontline Support</option>
          <option value="LEVEL_2">Level 2 - Operations</option>
          <option value="LEVEL_3">Level 3 - Specialist Team</option>
          <option value="LEVEL_4">Level 4 - Administrator</option>
        </select>
      </div>

      {/* Main Grid: Ticket List (Left) + Detail View (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Ticket List */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 p-4 shadow-sm space-y-2 max-h-[750px] overflow-y-auto">
          <div className="p-2 pb-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              Matching Tickets ({filteredTickets.length})
            </span>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <LifeBuoy className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="font-bold text-sm text-slate-600">No support tickets found.</p>
            </div>
          ) : (
            filteredTickets.map(ticket => {
              const isSelected = selectedTicketId === ticket.id;
              return (
                <div
                  key={ticket.id}
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-slate-900 bg-slate-900 text-white shadow-md' 
                      : 'border-slate-100 bg-slate-50/60 hover:bg-slate-100 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className={`font-mono text-xs font-black ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {ticket.ticketNumber}
                    </span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                      ticket.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' :
                      ticket.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-800' :
                      ticket.status === 'WAITING_FOR_CUSTOMER' ? 'bg-purple-100 text-purple-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-xs truncate mb-1">{ticket.subject}</h4>
                  
                  <div className="flex items-center justify-between text-[11px] opacity-70">
                    <span>{ticket.userName} ({ticket.category})</span>
                    <span>{new Date(ticket.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Ticket Details & Action Panel */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between min-h-[500px]">
          {activeTicket ? (
            <div className="space-y-6">
              
              {/* Ticket Meta & Quick Actions */}
              <div className="pb-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black text-slate-400">{activeTicket.ticketNumber}</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-bold">
                      {activeTicket.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-xs font-bold">
                      {activeTicket.escalationLevel}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleAssignToMe}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                    >
                      Assign to Me
                    </button>
                    <button
                      onClick={() => setEscalationModalOpen(true)}
                      className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-xl text-xs font-bold transition-colors"
                    >
                      Escalate
                    </button>
                    <select
                      value={activeTicket.status}
                      onChange={(e) => handleStatusChange(e.target.value as SupportTicketStatus)}
                      className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="OPEN">Mark OPEN</option>
                      <option value="IN_PROGRESS">Mark IN PROGRESS</option>
                      <option value="WAITING_FOR_CUSTOMER">Mark WAITING CUSTOMER</option>
                      <option value="RESOLVED">Mark RESOLVED</option>
                      <option value="CLOSED">Mark CLOSED</option>
                    </select>
                  </div>
                </div>

                <h3 className="text-xl font-black text-slate-900 font-display">
                  {activeTicket.subject}
                </h3>
                
                <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-medium text-slate-500">
                  <span>Customer: <strong className="text-slate-800">{activeTicket.userName}</strong> ({activeTicket.userEmail || 'N/A'})</span>
                  <span>Assigned: <strong className="text-slate-800">{activeTicket.assignedAgentName || 'Unassigned'}</strong></span>
                  {activeTicket.countryCode && <span>Country: <strong className="text-slate-800">{activeTicket.countryCode}</strong></span>}
                </div>
              </div>

              {/* Context Box: Linked Order or Package */}
              {(relatedOrder || relatedPackage) && (
                <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl flex flex-wrap items-center justify-between gap-4 text-xs">
                  {relatedOrder && (
                    <div>
                      <p className="font-bold text-emerald-950">Linked Order #{relatedOrder.orderNumber}</p>
                      <p className="text-emerald-700">Total: {relatedOrder.currency}{relatedOrder.totalAmount?.toFixed(2)} • Status: {relatedOrder.status} • Payment: {relatedOrder.paymentStatus || 'COMPLETED'}</p>
                    </div>
                  )}
                  {relatedPackage && (
                    <div>
                      <p className="font-bold text-purple-950">Linked Package #{relatedPackage.trackingNumber}</p>
                      <p className="text-purple-700">Status: {relatedPackage.status} • Recipient: {relatedPackage.recipientName}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Messages Thread */}
              <div className="space-y-3 max-h-[380px] overflow-y-auto p-4 bg-slate-50 rounded-2xl border border-slate-100">
                {activeTicket.messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`p-3.5 rounded-2xl text-xs space-y-1 ${
                      msg.isInternalNote 
                        ? 'bg-amber-50 border border-amber-200 text-amber-950' 
                        : msg.senderRole === 'SUPPORT_AGENT' || msg.senderRole === 'ADMIN'
                          ? 'bg-white border border-slate-200 text-slate-800 shadow-2xs' 
                          : 'bg-slate-200/70 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="flex items-center gap-1.5">
                        {msg.isInternalNote && <Lock className="w-3.5 h-3.5 text-amber-700" />}
                        <span>{msg.senderName} ({msg.senderRole})</span>
                      </span>
                      <span className="opacity-60">{new Date(msg.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="leading-relaxed">{msg.message}</p>

                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-200 space-y-1">
                        {msg.attachments.map(att => (
                          <a
                            key={att.id}
                            href={att.url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 text-emerald-700 hover:underline"
                          >
                            <Paperclip className="w-3.5 h-3.5" /> {att.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Reply / Internal Note Input */}
              <form onSubmit={handleSendReply} className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="note_type"
                      checked={!isInternalNote}
                      onChange={() => setIsInternalNote(false)}
                      className="accent-slate-900"
                    />
                    <span>Customer Reply (Public)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-amber-800">
                    <input
                      type="radio"
                      name="note_type"
                      checked={isInternalNote}
                      onChange={() => setIsInternalNote(true)}
                      className="accent-amber-600"
                    />
                    <span>Internal Agent Note (Private)</span>
                  </label>
                </div>

                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={isInternalNote ? "Write an internal team note (not visible to customer)..." : "Write response message to customer..."}
                  className={`w-full p-3.5 rounded-2xl text-xs font-medium focus:outline-none border ${
                    isInternalNote 
                      ? 'bg-amber-50/50 border-amber-300 text-amber-950 focus:ring-2 focus:ring-amber-500' 
                      : 'bg-slate-50 border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500'
                  }`}
                />

                <div className="flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={isSubmitting || !replyText.trim()}
                    className={`px-6 py-2.5 rounded-xl text-xs font-black transition-colors flex items-center gap-2 ${
                      isInternalNote 
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-md' 
                        : 'bg-slate-900 hover:bg-slate-800 text-white shadow-md'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isSubmitting ? 'Posting...' : isInternalNote ? 'Save Internal Note' : 'Send Reply to Customer'}
                  </button>
                </div>
              </form>

            </div>
          ) : (
            <div className="text-center py-24 text-slate-400 m-auto">
              <LifeBuoy className="w-14 h-14 mx-auto mb-3 opacity-30 text-slate-400" />
              <h3 className="font-bold text-slate-700 text-base">No Ticket Selected</h3>
              <p className="text-xs text-slate-400 mt-1">Select an active ticket from the left queue to view details, assign, and reply.</p>
            </div>
          )}
        </div>

      </div>

      {/* Escalation Modal */}
      {escalationModalOpen && activeTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="font-black text-slate-900 text-lg font-display">Escalate Support Ticket</h3>
            <p className="text-xs text-slate-500 font-medium">
              Escalate {activeTicket.ticketNumber} to specialized tier for investigation or management override.
            </p>

            <form onSubmit={handleConfirmEscalation} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Escalation Tier</label>
                <select
                  value={newEscalationLevel}
                  onChange={(e) => setNewEscalationLevel(e.target.value as SupportEscalationLevel)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="LEVEL_2">Level 2 - Operations Desk</option>
                  <option value="LEVEL_3">Level 3 - Specialist Investigation Team</option>
                  <option value="LEVEL_4">Level 4 - Executive Administrator</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Escalation Reason *</label>
                <textarea
                  rows={3}
                  required
                  value={escalationReason}
                  onChange={(e) => setEscalationReason(e.target.value)}
                  placeholder="Explain why this requires higher tier intervention..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEscalationModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-black"
                >
                  Confirm Escalation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
