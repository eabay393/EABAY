import { 
  SupportTicket, 
  SupportMessage, 
  SupportCategory, 
  SupportTicketStatus, 
  SupportEscalationLevel, 
  SupportContactPreference,
  SupportAttachment,
  FAQArticle,
  CountrySupportContact
} from '../../types';
import { INITIAL_FAQ_ARTICLES, INITIAL_SUPPORT_TICKETS } from '../../data/supportData';
import { SUPPORTED_COUNTRIES, GLOBAL_SUPPORT_CONTACT } from '../../data/countries';
import { notificationService } from '../notifications/notificationService';

const STORAGE_KEY_TICKETS = 'eabay_support_tickets_v1';

class SupportService {
  private tickets: SupportTicket[] = [];
  private faqArticles: FAQArticle[] = [...INITIAL_FAQ_ARTICLES];

  constructor() {
    this.loadTickets();
  }

  private loadTickets() {
    if (typeof window === 'undefined') {
      this.tickets = [...INITIAL_SUPPORT_TICKETS];
      return;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY_TICKETS);
      if (stored) {
        this.tickets = JSON.parse(stored);
      } else {
        this.tickets = [...INITIAL_SUPPORT_TICKETS];
        this.saveTickets();
      }
    } catch {
      this.tickets = [...INITIAL_SUPPORT_TICKETS];
    }
  }

  private saveTickets() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(this.tickets));
    } catch {
      // LocalStorage fallback
    }
  }

  // Generate human-readable ticket code e.g. TIK-2026-4819
  public generateTicketNumber(): string {
    const random = Math.floor(1000 + Math.random() * 9000);
    return `TIK-2026-${random}`;
  }

  // Get tickets for customer or business user
  public getTicketsForUser(userId: string, role?: string): SupportTicket[] {
    if (!userId) return [];
    // If user is admin/support staff, this shouldn't be called directly for user scope
    return this.tickets.filter(t => t.userId === userId);
  }

  // Get all tickets for authorized staff (Support / Admin)
  public getAllTickets(staffRole?: string): SupportTicket[] {
    return [...this.tickets].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  public getTicketById(ticketId: string): SupportTicket | undefined {
    return this.tickets.find(t => t.id === ticketId || t.ticketNumber === ticketId);
  }

  // Create Ticket
  public createTicket(params: {
    userId: string;
    userName: string;
    userEmail?: string;
    userPhone?: string;
    userRole?: string;
    businessId?: string;
    businessName?: string;
    subject: string;
    category: SupportCategory;
    description: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    orderNumber?: string;
    orderId?: string;
    packageNumber?: string;
    packageId?: string;
    bookingNumber?: string;
    bookingId?: string;
    preferredContactMethod?: SupportContactPreference;
    countryCode?: string;
    region?: string;
    city?: string;
    attachments?: SupportAttachment[];
  }): SupportTicket {
    const ticketId = `tik-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const ticketNumber = this.generateTicketNumber();
    const now = Date.now();

    const initialMessage: SupportMessage = {
      id: `msg-${now}`,
      ticketId,
      senderId: params.userId,
      senderName: params.userName,
      senderRole: (params.userRole?.toUpperCase() === 'CUSTOMER' ? 'CUSTOMER' : 'BUSINESS') as any,
      message: params.description,
      attachments: params.attachments || [],
      createdAt: now
    };

    const newTicket: SupportTicket = {
      id: ticketId,
      ticketNumber,
      userId: params.userId,
      userName: params.userName,
      userEmail: params.userEmail,
      userPhone: params.userPhone,
      userRole: params.userRole || 'customer',
      businessId: params.businessId,
      businessName: params.businessName,
      subject: params.subject,
      category: params.category,
      description: params.description,
      status: 'OPEN',
      priority: params.priority || 'MEDIUM',
      escalationLevel: 'LEVEL_1',
      orderNumber: params.orderNumber,
      orderId: params.orderId,
      packageNumber: params.packageNumber,
      packageId: params.packageId,
      bookingNumber: params.bookingNumber,
      bookingId: params.bookingId,
      preferredContactMethod: params.preferredContactMethod || 'IN_APP',
      countryCode: params.countryCode,
      region: params.region,
      city: params.city,
      attachments: params.attachments || [],
      messages: [initialMessage],
      createdAt: now,
      updatedAt: now
    };

    this.tickets.unshift(newTicket);
    this.saveTickets();

    // Trigger in-app notification
    notificationService.createNotification({
      userId: params.userId,
      role: params.userRole as any,
      type: 'SUPPORT_TICKET_CREATED' as any,
      customTitle: `Support Ticket Received: ${ticketNumber}`,
      customMessage: `Your issue regarding "${params.subject}" has been queued. Our support agents are reviewing it.`,
      relatedEntityType: 'ORDER',
      relatedEntityId: ticketId,
      priority: 'NORMAL'
    });

    return newTicket;
  }

  // Add reply message
  public addReply(params: {
    ticketId: string;
    senderId: string;
    senderName: string;
    senderRole: 'CUSTOMER' | 'BUSINESS' | 'SUPPORT_AGENT' | 'SYSTEM' | 'ADMIN';
    message: string;
    attachments?: SupportAttachment[];
    isInternalNote?: boolean;
  }): { success: boolean; message?: SupportMessage } {
    const ticket = this.getTicketById(params.ticketId);
    if (!ticket) return { success: false };

    const now = Date.now();
    const newMsg: SupportMessage = {
      id: `msg-${now}-${Math.random().toString(36).substring(2, 5)}`,
      ticketId: ticket.id,
      senderId: params.senderId,
      senderName: params.senderName,
      senderRole: params.senderRole,
      message: params.message,
      attachments: params.attachments || [],
      isInternalNote: Boolean(params.isInternalNote),
      createdAt: now
    };

    ticket.messages.push(newMsg);
    ticket.updatedAt = now;

    // Auto-update ticket status based on sender
    if (!params.isInternalNote) {
      if (params.senderRole === 'SUPPORT_AGENT' || params.senderRole === 'ADMIN') {
        ticket.status = 'WAITING_FOR_CUSTOMER';
        
        // Notify the customer of agent reply
        notificationService.createNotification({
          userId: ticket.userId,
          type: 'SUPPORT_TICKET_REPLY' as any,
          customTitle: `Support Reply: ${ticket.ticketNumber}`,
          customMessage: `${params.senderName} has replied: "${params.message.slice(0, 80)}..."`,
          relatedEntityType: 'ORDER',
          relatedEntityId: ticket.id,
          priority: 'HIGH'
        });
      } else {
        ticket.status = 'IN_PROGRESS';
      }
    }

    this.saveTickets();
    return { success: true, message: newMsg };
  }

  // Update Status
  public updateStatus(ticketId: string, status: SupportTicketStatus, staffName?: string): boolean {
    const ticket = this.getTicketById(ticketId);
    if (!ticket) return false;

    ticket.status = status;
    ticket.updatedAt = Date.now();
    if (status === 'RESOLVED') {
      ticket.resolvedAt = Date.now();
      notificationService.createNotification({
        userId: ticket.userId,
        type: 'SUPPORT_TICKET_RESOLVED' as any,
        customTitle: `Ticket Resolved: ${ticket.ticketNumber}`,
        customMessage: `Your issue "${ticket.subject}" has been marked as resolved.`,
        relatedEntityType: 'ORDER',
        relatedEntityId: ticket.id,
        priority: 'NORMAL'
      });
    } else if (status === 'CLOSED') {
      ticket.closedAt = Date.now();
    }

    this.saveTickets();
    return true;
  }

  // Assign ticket to agent
  public assignAgent(ticketId: string, agentId: string, agentName: string): boolean {
    const ticket = this.getTicketById(ticketId);
    if (!ticket) return false;

    ticket.assignedAgentId = agentId;
    ticket.assignedAgentName = agentName;
    if (ticket.status === 'OPEN') {
      ticket.status = 'IN_PROGRESS';
    }
    ticket.updatedAt = Date.now();

    this.saveTickets();
    return true;
  }

  // Escalate ticket
  public escalateTicket(ticketId: string, level: SupportEscalationLevel, reason: string, staffName: string): boolean {
    const ticket = this.getTicketById(ticketId);
    if (!ticket) return false;

    ticket.escalationLevel = level;
    ticket.updatedAt = Date.now();

    // Log escalation as internal note
    this.addReply({
      ticketId: ticket.id,
      senderId: 'SYSTEM',
      senderName: 'System Auditor',
      senderRole: 'SYSTEM',
      message: `Ticket escalated to ${level} by ${staffName}. Reason: ${reason}`,
      isInternalNote: true
    });

    this.saveTickets();
    return true;
  }

  // Location-aware Regional Support Contact Resolver
  public getRegionalSupportContact(countryCode?: string): CountrySupportContact {
    if (!countryCode) return GLOBAL_SUPPORT_CONTACT;

    const country = SUPPORTED_COUNTRIES.find(c => c.code.toUpperCase() === countryCode.toUpperCase());
    if (country && country.supportContact) {
      return country.supportContact;
    }

    return GLOBAL_SUPPORT_CONTACT;
  }

  // Search FAQs
  public searchFAQ(query: string, category?: SupportCategory | 'ALL'): FAQArticle[] {
    const q = (query || '').toLowerCase().trim();
    let results = this.faqArticles;

    if (category && category !== 'ALL') {
      results = results.filter(a => a.category === category);
    }

    if (!q) return results;

    return results.filter(article => {
      const matchTitle = article.title.toLowerCase().includes(q);
      const matchContent = article.content.toLowerCase().includes(q);
      const matchTags = article.tags.some(tag => tag.toLowerCase().includes(q));
      return matchTitle || matchContent || matchTags;
    });
  }

  // Validate File Attachment
  public validateAttachment(file: File): { valid: boolean; error?: string } {
    const maxSizeBytes = 10 * 1024 * 1024; // 10MB
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf'
    ];

    if (!allowedMimeTypes.includes(file.type)) {
      return {
        valid: false,
        error: 'Invalid file type. Please upload a JPEG, PNG, WEBP image or PDF document.'
      };
    }

    if (file.size > maxSizeBytes) {
      return {
        valid: false,
        error: 'File size exceeds maximum permitted limit of 10 MB.'
      };
    }

    return { valid: true };
  }
}

export const supportService = new SupportService();
