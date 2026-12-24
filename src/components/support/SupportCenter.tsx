import React, { useState, useMemo } from 'react';
import { 
  LifeBuoy, Search, HelpCircle, MessageSquare, Plus, FileText, 
  Send, Paperclip, CheckCircle2, Clock, AlertCircle, Phone, 
  ExternalLink, ChevronRight, X, ArrowLeft, Shield, Globe, 
  ChevronDown, RefreshCw, Upload, Lock, Info, Check
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useTranslation } from '../../lib/i18n';
import { 
  SupportCategory, 
  SupportTicket, 
  SupportTicketStatus, 
  SupportContactPreference,
  SupportAttachment,
  FAQArticle
} from '../../types';
import { supportService } from '../../lib/support/supportService';
import { cloudStorageService } from '../../lib/storage/cloudStorageService';
import { auth, db, doc, setDoc, stripUndefinedFields } from '../../lib/firebase';

const OFFICIAL_SUPPORT_EMAIL = 'eabayesa@gmail.com';
const OFFICIAL_SUPPORT_WHATSAPP = '+27732154120';

export interface SupportCenterProps {
  initialTab?: 'help' | 'contact' | 'tickets' | 'create';
  initialCategory?: SupportCategory;
  initialOrderId?: string;
  initialPackageId?: string;
  initialBookingId?: string;
  businessMode?: boolean;
  businessName?: string;
  onClose?: () => void;
}

export const SupportCenter: React.FC<SupportCenterProps> = ({
  initialTab = 'help',
  initialCategory = 'ORDER',
  initialOrderId,
  initialPackageId,
  initialBookingId,
  businessMode = false,
  businessName,
  onClose
}) => {
  const { user, currentLocation, language, addAuditLog } = useAppStore();
  const { t, isRtl } = useTranslation(language);

  const [activeTab, setActiveTab] = useState<'help' | 'contact' | 'tickets' | 'create'>(
    initialOrderId || initialPackageId ? 'create' : initialTab
  );

  // Search & FAQ state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<SupportCategory | 'ALL'>('ALL');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);

  // Ticket listing state
  const [tickets, setTickets] = useState<SupportTicket[]>(() => 
    supportService.getTicketsForUser(user?.uid || 'current-user')
  );
  const [ticketStatusFilter, setTicketStatusFilter] = useState<string>('ALL');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  // Ticket creation form state
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportCategory>(initialCategory);
  const [description, setDescription] = useState('');
  const [orderNumber, setOrderNumber] = useState(initialOrderId || '');
  const [packageNumber, setPackageNumber] = useState(initialPackageId || '');
  const [bookingNumber, setBookingNumber] = useState(initialBookingId || '');
  const [preferredContact, setPreferredContact] = useState<SupportContactPreference>('IN_APP');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdSuccessTicket, setCreatedSuccessTicket] = useState<SupportTicket | null>(null);

  // Ticket reply form state
  const [replyMessage, setReplyMessage] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [isSendingReply, setIsSendingReply] = useState(false);

  // Regional support contact
  const regionalSupport = useMemo(() => {
    return supportService.getRegionalSupportContact(currentLocation?.countryCode);
  }, [currentLocation?.countryCode]);

  // Filtered FAQ articles
  const filteredFaqs = useMemo(() => {
    return supportService.searchFAQ(searchQuery, selectedFaqCategory);
  }, [searchQuery, selectedFaqCategory]);

  // Filtered user tickets
  const filteredTickets = useMemo(() => {
    if (ticketStatusFilter === 'ALL') return tickets;
    return tickets.filter(t => t.status === ticketStatusFilter);
  }, [tickets, ticketStatusFilter]);

  const refreshTickets = () => {
    const list = supportService.getTicketsForUser(user?.uid || 'current-user');
    setTickets(list);
    if (selectedTicket) {
      const refreshed = list.find(t => t.id === selectedTicket.id);
      if (refreshed) setSelectedTicket(refreshed);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isReply: boolean = false) => {
    if (isReply) setReplyError(null);
    else setUploadError(null);

    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const validation = supportService.validateAttachment(file);

    if (!validation.valid) {
      if (isReply) setReplyError(validation.error || 'Invalid file');
      else setUploadError(validation.error || 'Invalid file');
      return;
    }

    if (isReply) setReplyFile(file);
    else setUploadFile(file);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;

    setIsSubmitting(true);
    setUploadError(null);

    const attachments: SupportAttachment[] = [];
    if (uploadFile) {
      const uploadRes = await cloudStorageService.uploadFile(
        uploadFile,
        uploadFile.name,
        'support_attachments'
      );
      if (!uploadRes.success || !uploadRes.url) {
        setIsSubmitting(false);
        setUploadError(uploadRes.error || 'Attachment upload failed. Please sign in and use JPG, PNG, WEBP, or PDF.');
        return;
      }
      attachments.push({
        id: uploadRes.fileId || `att-${Date.now()}`,
        name: uploadFile.name,
        size: uploadRes.sizeBytes,
        type: uploadRes.mimeType || uploadFile.type,
        url: uploadRes.url,
        uploadedAt: Date.now(),
        uploadedBy: user?.uid || 'current-user'
      });
    }

    const newTicket = supportService.createTicket({
      userId: user?.uid || 'current-user',
      userName: user?.displayName || user?.name || (businessMode ? businessName || 'Partner' : 'Customer'),
      userEmail: user?.email,
      userPhone: user?.phone,
      userRole: user?.role || (businessMode ? 'merchant' : 'customer'),
      businessId: businessMode ? user?.uid : undefined,
      businessName: businessMode ? businessName || user?.businessName : undefined,
      subject: subject.trim(),
      category,
      description: description.trim(),
      orderNumber: orderNumber.trim() || undefined,
      packageNumber: packageNumber.trim() || undefined,
      bookingNumber: bookingNumber.trim() || undefined,
      preferredContactMethod: preferredContact,
      countryCode: currentLocation?.countryCode,
      region: currentLocation?.region,
      city: currentLocation?.city,
      attachments
    });

    if (auth.currentUser?.uid) {
      await setDoc(
        doc(db, 'supportTickets', newTicket.id),
        stripUndefinedFields({
          ...newTicket,
          userId: auth.currentUser.uid,
          updatedAt: Date.now(),
        })
      ).catch(() => {});
    }

    addAuditLog({
      action: 'CREATE',
      entityId: newTicket.ticketNumber,
      entityType: 'NOTIFICATION',
      performedBy: user?.uid || 'current-user',
      performedByName: user?.displayName || 'Customer',
      details: `Created Support Ticket ${newTicket.ticketNumber} [Category: ${category}]`,
      role: user?.role || 'customer',
      result: 'SUCCESS'
    });

    setIsSubmitting(false);
    setCreatedSuccessTicket(newTicket);
    refreshTickets();
    // Reset form
    setSubject('');
    setDescription('');
    setUploadFile(null);
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim()) return;

    setIsSendingReply(true);
    setReplyError(null);

    const attachments: SupportAttachment[] = [];
    if (replyFile) {
      const uploadRes = await cloudStorageService.uploadFile(
        replyFile,
        replyFile.name,
        'support_attachments',
        selectedTicket.id
      );
      if (!uploadRes.success || !uploadRes.url) {
        setIsSendingReply(false);
        setReplyError(uploadRes.error || 'Attachment upload failed. Please sign in and retry.');
        return;
      }
      attachments.push({
        id: uploadRes.fileId || `att-${Date.now()}`,
        name: replyFile.name,
        size: uploadRes.sizeBytes,
        type: uploadRes.mimeType || replyFile.type,
        url: uploadRes.url,
        uploadedAt: Date.now(),
        uploadedBy: user?.uid || 'current-user'
      });
    }

    supportService.addReply({
      ticketId: selectedTicket.id,
      senderId: user?.uid || 'current-user',
      senderName: user?.displayName || (businessMode ? businessName || 'Partner' : 'Customer'),
      senderRole: businessMode ? 'BUSINESS' : 'CUSTOMER',
      message: replyMessage.trim(),
      attachments
    });

    setIsSendingReply(false);
    setReplyMessage('');
    setReplyFile(null);
    refreshTickets();
  };

  const categoriesList: { id: SupportCategory; label: string }[] = [
    { id: 'ORDER', label: 'Order Help' },
    { id: 'PAYMENT', label: 'Payment & Wallet' },
    { id: 'DELIVERY', label: 'Delivery & Courier' },
    { id: 'RESTAURANT', label: 'Restaurant & Food' },
    { id: 'SHOP', label: 'Shops & Products' },
    { id: 'HOTEL', label: 'Hotels & Stays' },
    { id: 'JOBS', label: 'Jobs & Applications' },
    { id: 'SERVICES', label: 'Services Help' },
    { id: 'PACKAGE', label: 'Package Courier' },
    { id: 'PRINTING', label: 'Printing Services' },
    { id: 'REFUND', label: 'Refunds & Returns' },
    { id: 'ACCOUNT', label: 'Account & Security' },
    { id: 'TECHNICAL', label: 'Technical Issue' },
    { id: 'OTHER', label: 'Other Inquiries' }
  ];

  const getStatusBadge = (status: SupportTicketStatus) => {
    switch (status) {
      case 'OPEN':
        return <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-black rounded-lg border border-blue-200">OPEN</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-1 bg-amber-50 text-amber-700 text-xs font-black rounded-lg border border-amber-200">IN PROGRESS</span>;
      case 'WAITING_FOR_CUSTOMER':
        return <span className="px-2.5 py-1 bg-purple-50 text-purple-700 text-xs font-black rounded-lg border border-purple-200">WAITING FOR YOU</span>;
      case 'RESOLVED':
        return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-black rounded-lg border border-emerald-200">RESOLVED</span>;
      case 'CLOSED':
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-black rounded-lg border border-slate-200">CLOSED</span>;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      
      {/* Top Banner Card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <LifeBuoy className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 font-display">
                {businessMode ? 'Business Partner Support Desk' : 'EABAY Support & Help Center'}
              </h1>
              <p className="text-xs font-bold text-slate-500 mt-1">
                {currentLocation?.country ? `${currentLocation.country} Regional Desk` : 'Global Support Desk'} • Fast 24/7 Human Assistance
              </p>
            </div>
          </div>

          {onClose && (
            <button 
              onClick={onClose}
              className="self-start sm:self-center p-2 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X className="w-6 h-6 text-slate-500" />
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pt-6 scrollbar-none">
          <button
            onClick={() => { setActiveTab('help'); setSelectedTicket(null); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'help' ? 'bg-[#0F172A] text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> {t('support.helpCenter') || 'Help Center'}
          </button>

          <button
            onClick={() => { setActiveTab('contact'); setSelectedTicket(null); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'contact' ? 'bg-[#0F172A] text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Phone className="w-4 h-4" /> {t('support.contactSupport') || 'Contact Support'}
          </button>

          <button
            onClick={() => { setActiveTab('tickets'); setSelectedTicket(null); refreshTickets(); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'tickets' ? 'bg-[#0F172A] text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <MessageSquare className="w-4 h-4" /> {t('support.myTickets') || 'My Support Tickets'} ({tickets.length})
          </button>

          <button
            onClick={() => { setActiveTab('create'); setSelectedTicket(null); setCreatedSuccessTicket(null); }}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'create' ? 'bg-[#0F172A] text-white shadow-md' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <Plus className="w-4 h-4" /> {t('support.createTicket') || 'Create Support Ticket'}
          </button>
        </div>
      </div>

      {/* TAB 1: FAQ & Help Center */}
      {activeTab === 'help' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Search Box */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
            <div className="relative mb-6">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search solutions e.g. 'order refund', 'track courier', 'bank payment'..."
                className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Category Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                onClick={() => setSelectedFaqCategory('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                  selectedFaqCategory === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All Topics
              </button>
              {categoriesList.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedFaqCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors ${
                    selectedFaqCategory === cat.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-3">
            <h3 className="text-lg font-black text-slate-900 font-display mb-4">
              Frequently Answered Questions ({filteredFaqs.length})
            </h3>

            {filteredFaqs.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-bold text-slate-600">No matching help articles found.</p>
                <p className="text-xs text-slate-400 mt-1 mb-4">Try searching for different terms or create a direct support ticket.</p>
                <button
                  onClick={() => setActiveTab('create')}
                  className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
                >
                  Open Support Ticket
                </button>
              </div>
            ) : (
              filteredFaqs.map(article => {
                const isExpanded = expandedFaqId === article.id;
                return (
                  <div 
                    key={article.id} 
                    className="border border-slate-100 rounded-2xl overflow-hidden transition-all"
                  >
                    <button
                      onClick={() => setExpandedFaqId(isExpanded ? null : article.id)}
                      className="w-full p-4 text-left flex items-center justify-between gap-4 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                        <span className="font-bold text-slate-900 text-sm">{article.title}</span>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    {isExpanded && (
                      <div className="p-4 bg-white border-t border-slate-100 text-xs font-medium text-slate-600 leading-relaxed">
                        <p>{article.content}</p>
                        <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400">
                          <span>Category: <strong className="text-slate-600">{article.category}</strong></span>
                          <button
                            onClick={() => {
                              setCategory(article.category);
                              setSubject(`Assistance regarding: ${article.title}`);
                              setActiveTab('create');
                            }}
                            className="text-emerald-600 font-bold hover:underline"
                          >
                            Still need help with this? ➔
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Regional Contact & WhatsApp Directory */}
      {activeTab === 'contact' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 font-display mb-2">
              Regional Support Contacts for {currentLocation?.country || 'Your Region'}
            </h3>
            <p className="text-xs font-bold text-slate-500 mb-8">
              EABAY connects you to certified local support operators stationed in your country or region.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* WhatsApp Card */}
              {(() => {
                const whatsappNumber = regionalSupport.whatsapp || OFFICIAL_SUPPORT_WHATSAPP;
                const supportEmail = regionalSupport.email || OFFICIAL_SUPPORT_EMAIL;
                const supportPhone = regionalSupport.phone || OFFICIAL_SUPPORT_WHATSAPP;
                return (
                  <>
                    <div className="p-6 rounded-3xl bg-emerald-50/80 border border-emerald-200 flex flex-col justify-between">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-bold mb-4 shadow-md shadow-emerald-500/20">
                          WA
                        </div>
                        <h4 className="text-lg font-black text-emerald-950 font-display">Official WhatsApp Desk</h4>
                        <p className="text-xs text-emerald-700 font-medium mt-1 mb-4">
                          Chat directly with EABAY support for quick order questions, account help, or business verification.
                        </p>
                        <p className="font-mono font-black text-emerald-900 text-sm mb-4">
                          {whatsappNumber}
                        </p>
                      </div>
                      <a
                        href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello EABAY Support, I need assistance with my account.')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-[#25D366] hover:bg-[#1ebd5a] text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/20 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" /> Open WhatsApp Chat
                      </a>
                    </div>

                    {/* Phone & Email Card */}
                    <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-bold mb-4 shadow-md">
                          <Phone className="w-5 h-5 text-emerald-400" />
                        </div>
                        <h4 className="text-lg font-black text-slate-900 font-display">Direct Phone & Email</h4>
                        <p className="text-xs text-slate-500 font-medium mt-1 mb-4">
                          Hours: {regionalSupport.hours || '24/7 Support Desk'}
                        </p>
                        <div className="space-y-2 mb-4 text-xs font-bold text-slate-700">
                          <p className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-slate-400" />
                            <a href={`tel:${supportPhone}`} className="hover:text-emerald-600 transition-colors">
                              {supportPhone}
                            </a>
                          </p>
                          <p className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-slate-400" />
                            <a href={`mailto:${supportEmail}`} className="hover:text-emerald-600 transition-colors">
                              {supportEmail}
                            </a>
                          </p>
                          {supportEmail.toLowerCase() !== OFFICIAL_SUPPORT_EMAIL.toLowerCase() && (
                            <p className="flex items-center gap-2 text-[11px] text-slate-500">
                              <Globe className="w-3.5 h-3.5 text-slate-400" />
                              <a href={`mailto:${OFFICIAL_SUPPORT_EMAIL}`} className="hover:text-emerald-600 transition-colors">
                                Global Desk: {OFFICIAL_SUPPORT_EMAIL}
                              </a>
                            </p>
                          )}
                        </div>
                      </div>
                      <a
                        href={`mailto:${supportEmail}`}
                        className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-colors"
                      >
                        <Send className="w-4 h-4" /> Email EABAY Support
                      </a>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: My Support Tickets */}
      {activeTab === 'tickets' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {selectedTicket ? (
            /* TICKET DETAIL & REPLY THREAD */
            <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="flex items-center gap-2 text-xs font-black text-slate-600 hover:text-slate-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Tickets
                </button>
                <div className="flex items-center gap-2">
                  {getStatusBadge(selectedTicket.status)}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1">
                  <span>{selectedTicket.ticketNumber}</span>
                  <span>•</span>
                  <span>{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                  <span>•</span>
                  <span className="text-slate-700">{selectedTicket.category}</span>
                </div>
                <h2 className="text-xl font-black text-slate-900 font-display">
                  {selectedTicket.subject}
                </h2>
                {selectedTicket.orderNumber && (
                  <p className="text-xs font-bold text-emerald-600 mt-1">
                    Related Order: #{selectedTicket.orderNumber}
                  </p>
                )}
                {selectedTicket.packageNumber && (
                  <p className="text-xs font-bold text-purple-600 mt-1">
                    Related Package: #{selectedTicket.packageNumber}
                  </p>
                )}
              </div>

              {/* Messages Feed */}
              <div className="space-y-4 max-h-[500px] overflow-y-auto p-4 bg-slate-50/60 rounded-3xl border border-slate-100">
                {selectedTicket.messages.filter(m => !m.isInternalNote).map((msg) => {
                  const isMe = msg.senderRole === 'CUSTOMER' || msg.senderRole === 'BUSINESS';
                  return (
                    <div 
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-[11px] font-black text-slate-700">{msg.senderName}</span>
                        <span className="text-[10px] text-slate-400">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div 
                        className={`max-w-md p-4 rounded-3xl text-xs font-medium leading-relaxed ${
                          isMe 
                            ? 'bg-[#0F172A] text-white rounded-tr-xs' 
                            : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs'
                        }`}
                      >
                        <p>{msg.message}</p>

                        {/* Attachments */}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-white/10 space-y-1">
                            {msg.attachments.map(att => (
                              <button
                                key={att.id}
                                type="button"
                                onClick={() => cloudStorageService.openOrDownloadProtectedFile(att.url, att.name, false)}
                                className="flex items-center gap-2 text-[11px] text-emerald-400 hover:underline text-left"
                              >
                                <Paperclip className="w-3.5 h-3.5" /> {att.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Form (only if ticket is not closed) */}
              {selectedTicket.status !== 'CLOSED' ? (
                <form onSubmit={handleSendReply} className="space-y-3 pt-2">
                  <div className="relative">
                    <textarea
                      rows={3}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Type your response to support agent..."
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  {replyFile && (
                    <div className="flex items-center justify-between p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                      <span className="truncate">{replyFile.name}</span>
                      <button type="button" onClick={() => setReplyFile(null)} className="text-red-500 font-bold ml-2">Remove</button>
                    </div>
                  )}

                  {replyError && (
                    <p className="text-xs font-bold text-red-600">{replyError}</p>
                  )}

                  <div className="flex items-center justify-between gap-4">
                    <label className="cursor-pointer flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors">
                      <Paperclip className="w-4 h-4" />
                      <span>{replyFile ? 'Change Attachment' : 'Attach File (Max 10MB)'}</span>
                      <input 
                        type="file" 
                        onChange={(e) => handleFileUpload(e, true)}
                        className="hidden"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={isSendingReply || !replyMessage.trim()}
                      className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl text-xs font-black flex items-center gap-2 transition-colors shadow-md"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {isSendingReply ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 bg-slate-100 rounded-2xl text-center text-xs font-bold text-slate-500">
                  This support ticket is closed. If you need additional assistance, please open a new ticket.
                </div>
              )}
            </div>
          ) : (
            /* TICKET LIST */
            <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-black text-slate-900 font-display">My Submitted Tickets</h3>
                  <p className="text-xs font-bold text-slate-500">Track and respond to active support inquiries</p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={ticketStatusFilter}
                    onChange={(e) => setTicketStatusFilter(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="WAITING_FOR_CUSTOMER">Waiting For You</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>

                  <button
                    onClick={refreshTickets}
                    className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 transition-colors"
                    title="Refresh tickets"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {filteredTickets.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="font-bold text-slate-700">No support tickets found.</p>
                  <p className="text-xs text-slate-400 mt-1 mb-6">Have an issue with an order, payment, or delivery? We are here to help.</p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="px-6 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl text-xs font-black shadow-md transition-all"
                  >
                    Open New Ticket
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredTickets.map(ticket => (
                    <div 
                      key={ticket.id}
                      onClick={() => setSelectedTicket(ticket)}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/80 px-2 rounded-2xl transition-colors group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-black text-slate-400">{ticket.ticketNumber}</span>
                          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">{ticket.category}</span>
                          {getStatusBadge(ticket.status)}
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-600 transition-colors">
                          {ticket.subject}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium line-clamp-1">
                          {ticket.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                        <span className="text-[11px] font-bold text-slate-400">
                          {new Date(ticket.updatedAt).toLocaleDateString()}
                        </span>
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Create Support Ticket */}
      {activeTab === 'create' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6 animate-in fade-in duration-300">
          
          {createdSuccessTicket ? (
            /* SUCCESS STATE */
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 font-display">Support Ticket Created</h3>
              <p className="text-xs text-slate-500 font-medium max-w-md mx-auto">
                Your ticket <strong className="text-slate-900 font-mono">{createdSuccessTicket.ticketNumber}</strong> has been logged in our queue. A human support agent will review your inquiry.
              </p>

              <div className="pt-4 flex justify-center gap-3">
                <button
                  onClick={() => {
                    setSelectedTicket(createdSuccessTicket);
                    setActiveTab('tickets');
                  }}
                  className="px-6 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl text-xs font-black shadow-md transition-all"
                >
                  View Ticket & Updates
                </button>
                <button
                  onClick={() => {
                    setCreatedSuccessTicket(null);
                    setSubject('');
                    setDescription('');
                  }}
                  className="px-5 py-3 bg-slate-100 text-slate-700 rounded-2xl text-xs font-bold hover:bg-slate-200 transition-colors"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            /* TICKET FORM */
            <form onSubmit={handleCreateTicket} className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="text-xl font-black text-slate-900 font-display">
                  {businessMode ? 'Open Partner Support Request' : 'Submit a Customer Support Ticket'}
                </h3>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  Provide detailed information so our operations and support specialists can resolve your problem swiftly.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportCategory)}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {categoriesList.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Preferred Response Channel</label>
                  <select
                    value={preferredContact}
                    onChange={(e) => setPreferredContact(e.target.value as SupportContactPreference)}
                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="IN_APP">In-App Notification Feed</option>
                    <option value="WHATSAPP">WhatsApp Direct Contact</option>
                    <option value="EMAIL">Email Address</option>
                    <option value="PHONE">Direct Telephone Call</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Subject / Summary *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Missing beverage from order #ORD-7892"
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Optional Reference Numbers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Order # (Optional)</label>
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="e.g. ORD-7892"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Package # (Optional)</label>
                  <input
                    type="text"
                    value={packageNumber}
                    onChange={(e) => setPackageNumber(e.target.value)}
                    placeholder="e.g. PKG-4982"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Booking # (Optional)</label>
                  <input
                    type="text"
                    value={bookingNumber}
                    onChange={(e) => setBookingNumber(e.target.value)}
                    placeholder="e.g. BKG-1049"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Description / Problem Details *</label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what happened, what resolution you expect, and any pertinent details..."
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Secure Attachment Box */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Supporting Attachment (Optional)</label>
                <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl text-center bg-slate-50/50">
                  {uploadFile ? (
                    <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                      <div className="flex items-center gap-2 truncate">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold truncate">{uploadFile.name} ({(uploadFile.size / 1024).toFixed(1)} KB)</span>
                      </div>
                      <button type="button" onClick={() => setUploadFile(null)} className="text-red-500 font-bold ml-2">Remove</button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-700">Attach screenshot, photo of damaged item, or receipt</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">JPEG, PNG, WEBP, or PDF up to 10 MB</p>
                      <label className="mt-3 inline-block cursor-pointer px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 hover:bg-slate-50 shadow-xs">
                        Browse Files
                        <input
                          type="file"
                          onChange={(e) => handleFileUpload(e, false)}
                          className="hidden"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                        />
                      </label>
                    </div>
                  )}
                  {uploadError && <p className="text-xs font-bold text-red-600 mt-2">{uploadError}</p>}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveTab('help')}
                  className="px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-2xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl text-xs font-black shadow-lg transition-all flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {isSubmitting ? 'Submitting Ticket...' : 'Submit Support Ticket'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

    </div>
  );
};
