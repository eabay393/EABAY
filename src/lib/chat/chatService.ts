import { ChatConversationItem, ChatMessageItem, ChatRole } from '../../types';

const STORAGE_KEY = 'eabay_chat_conversations_v1';

const INITIAL_CONVERSATIONS: ChatConversationItem[] = [
  {
    id: 'conv-ord-1',
    orderId: 'ord-101',
    orderNumber: 'ORD-2026-9812',
    entityType: 'ORDER',
    title: 'Mama Put Kitchen (Order #ORD-2026-9812)',
    participantId: 'rest-1',
    participantName: 'Chef Amara • Mama Put Kitchen',
    participantRole: 'MERCHANT',
    participantAvatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=150',
    lastMessage: 'Your Jollof Rice is freshly packed and ready for the courier!',
    lastMessageTime: Date.now() - 1000 * 60 * 12,
    unreadCount: 1,
    messages: [
      {
        id: 'msg-1',
        conversationId: 'conv-ord-1',
        senderId: 'current-user',
        senderName: 'You',
        senderRole: 'CUSTOMER',
        text: 'Hello, please add extra spicy pepper sauce to the side if possible.',
        createdAt: Date.now() - 1000 * 60 * 25,
        read: true
      },
      {
        id: 'msg-2',
        conversationId: 'conv-ord-1',
        senderId: 'rest-1',
        senderName: 'Chef Amara • Mama Put Kitchen',
        senderRole: 'MERCHANT',
        text: 'Sure thing! Extra pepper sauce packed separately. Enjoy your meal!',
        createdAt: Date.now() - 1000 * 60 * 18,
        read: true
      },
      {
        id: 'msg-3',
        conversationId: 'conv-ord-1',
        senderId: 'rest-1',
        senderName: 'Chef Amara • Mama Put Kitchen',
        senderRole: 'MERCHANT',
        text: 'Your Jollof Rice is freshly packed and ready for the courier!',
        createdAt: Date.now() - 1000 * 60 * 12,
        read: false
      }
    ]
  },
  {
    id: 'conv-rdr-1',
    orderId: 'ord-101',
    orderNumber: 'ORD-2026-9812',
    entityType: 'ORDER',
    title: 'Sipho Dlamini (Courier Rider)',
    participantId: 'rider-1',
    participantName: 'Sipho Dlamini',
    participantRole: 'RIDER',
    participantAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    lastMessage: 'I am turning onto your avenue now. See you in 3 mins!',
    lastMessageTime: Date.now() - 1000 * 60 * 4,
    unreadCount: 0,
    messages: [
      {
        id: 'msg-r1',
        conversationId: 'conv-rdr-1',
        senderId: 'rider-1',
        senderName: 'Sipho Dlamini',
        senderRole: 'RIDER',
        text: 'Hello! I picked up your order and am en route.',
        createdAt: Date.now() - 1000 * 60 * 14,
        read: true
      },
      {
        id: 'msg-r2',
        conversationId: 'conv-rdr-1',
        senderId: 'current-user',
        senderName: 'You',
        senderRole: 'CUSTOMER',
        text: 'Great, gate code is #4092 when you arrive.',
        createdAt: Date.now() - 1000 * 60 * 8,
        read: true
      },
      {
        id: 'msg-r3',
        conversationId: 'conv-rdr-1',
        senderId: 'rider-1',
        senderName: 'Sipho Dlamini',
        senderRole: 'RIDER',
        text: 'I am turning onto your avenue now. See you in 3 mins!',
        createdAt: Date.now() - 1000 * 60 * 4,
        read: true
      }
    ]
  }
];

class ChatService {
  private conversations: ChatConversationItem[] = [];

  constructor() {
    this.load();
  }

  private load() {
    if (typeof window === 'undefined') {
      this.conversations = [...INITIAL_CONVERSATIONS];
      return;
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.conversations = JSON.parse(stored);
      } else {
        this.conversations = [...INITIAL_CONVERSATIONS];
        this.save();
      }
    } catch {
      this.conversations = [...INITIAL_CONVERSATIONS];
    }
  }

  private save() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.conversations));
    } catch {
      // Ignore storage errors
    }
  }

  public getConversations(userId: string): ChatConversationItem[] {
    return [...this.conversations].sort((a, b) => b.lastMessageTime - a.lastMessageTime);
  }

  public getConversationById(id: string): ChatConversationItem | undefined {
    return this.conversations.find(c => c.id === id);
  }

  public getOrCreateConversation(params: {
    participantId: string;
    participantName: string;
    participantRole: ChatRole;
    title: string;
    orderId?: string;
    orderNumber?: string;
    entityType?: 'ORDER' | 'PACKAGE' | 'HOTEL' | 'SERVICE' | 'GENERAL';
    participantAvatar?: string;
  }): ChatConversationItem {
    let existing = this.conversations.find(
      c => c.participantId === params.participantId && (!params.orderId || c.orderId === params.orderId)
    );

    if (existing) {
      return existing;
    }

    const newConv: ChatConversationItem = {
      id: `conv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      orderId: params.orderId,
      orderNumber: params.orderNumber,
      entityType: params.entityType || 'GENERAL',
      title: params.title,
      participantId: params.participantId,
      participantName: params.participantName,
      participantRole: params.participantRole,
      participantAvatar: params.participantAvatar,
      lastMessage: 'Conversation opened',
      lastMessageTime: Date.now(),
      unreadCount: 0,
      messages: []
    };

    this.conversations.unshift(newConv);
    this.save();
    return newConv;
  }

  public sendMessage(params: {
    conversationId: string;
    senderId: string;
    senderName: string;
    senderRole: ChatRole;
    text: string;
  }): ChatMessageItem {
    const conv = this.getConversationById(params.conversationId);
    if (!conv) {
      throw new Error('Conversation not found');
    }

    const newMsg: ChatMessageItem = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      conversationId: params.conversationId,
      senderId: params.senderId,
      senderName: params.senderName,
      senderRole: params.senderRole,
      text: params.text,
      createdAt: Date.now(),
      read: true
    };

    conv.messages.push(newMsg);
    conv.lastMessage = params.text;
    conv.lastMessageTime = newMsg.createdAt;
    this.save();

    // Automated intelligent simulation reply if customer sends to merchant or rider
    if (params.senderRole === 'CUSTOMER') {
      setTimeout(() => {
        let replyText = 'Thanks for your message! We will attend to it right away.';
        const q = params.text.toLowerCase();
        if (q.includes('where') || q.includes('time') || q.includes('eta') || q.includes('late')) {
          replyText = conv.participantRole === 'RIDER' 
            ? 'I am en route with your delivery and navigating around current traffic. Expect me shortly!'
            : 'Your order is currently being prepared with fresh ingredients. It will be dispatched on schedule.';
        } else if (q.includes('gate') || q.includes('code') || q.includes('door') || q.includes('leave')) {
          replyText = 'Noted! I will follow your delivery instructions carefully.';
        } else if (q.includes('sauce') || q.includes('allergy') || q.includes('extra') || q.includes('spicy')) {
          replyText = 'Understood! We have noted your special request with the kitchen team.';
        }

        const autoReply: ChatMessageItem = {
          id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          conversationId: conv.id,
          senderId: conv.participantId,
          senderName: conv.participantName,
          senderRole: conv.participantRole,
          text: replyText,
          createdAt: Date.now(),
          read: false
        };

        conv.messages.push(autoReply);
        conv.lastMessage = replyText;
        conv.lastMessageTime = autoReply.createdAt;
        conv.unreadCount += 1;
        this.save();
      }, 1400);
    }

    return newMsg;
  }

  public markAsRead(conversationId: string) {
    const conv = this.getConversationById(conversationId);
    if (!conv) return;

    conv.unreadCount = 0;
    conv.messages.forEach(m => {
      m.read = true;
    });
    this.save();
  }

  public getUnreadCount(userId: string): number {
    return this.conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  }
}

export const chatService = new ChatService();
