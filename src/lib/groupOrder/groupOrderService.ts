import { GroupOrderSession, GroupOrderMember } from '../../types';

const STORAGE_KEY = 'eabay_group_order_session_v1';

const INITIAL_GROUP_SESSION: GroupOrderSession = {
  id: 'grp-session-882',
  shareCode: 'EABAY-FEAST-99',
  hostUserId: 'current-user',
  hostName: 'You (Host)',
  restaurantId: 'rest-1',
  restaurantName: 'Mama Put Kitchen',
  restaurantLogo: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=150',
  status: 'OPEN',
  splitType: 'ITEMIZED',
  spendingLimitPerPerson: 40.00,
  deliveryAddress: 'Sandton City Office Tower, 5th Floor, Suite 502',
  expiresAt: Date.now() + 1000 * 60 * 45, // 45 min countdown
  createdAt: Date.now() - 1000 * 60 * 15,
  members: [
    {
      id: 'mem-1',
      name: 'You (Host)',
      isHost: true,
      hasPaid: true,
      shareAmount: 18.50,
      items: [
        { id: 'item-1', name: 'Smoky Party Jollof & Grilled Chicken', price: 14.50, quantity: 1, options: ['Extra spicy pepper', 'Fried plantains'] },
        { id: 'item-2', name: 'Zobo Hibiscus Iced Cooler', price: 4.00, quantity: 1 }
      ]
    },
    {
      id: 'mem-2',
      name: 'Thabo Mokoena',
      isHost: false,
      hasPaid: true,
      shareAmount: 22.00,
      items: [
        { id: 'item-3', name: 'Egusi Soup with Pounded Yam & Goat Meat', price: 18.00, quantity: 1, options: ['Mild spicy', 'Extra yam'] },
        { id: 'item-4', name: 'Sparkling Mineral Water', price: 4.00, quantity: 1 }
      ]
    },
    {
      id: 'mem-3',
      name: 'Amina Bello',
      isHost: false,
      hasPaid: false,
      shareAmount: 16.00,
      items: [
        { id: 'item-5', name: 'Suya Spiced Beef Skewers (6 pcs)', price: 12.00, quantity: 1, options: ['Yaji pepper on side'] },
        { id: 'item-6', name: 'Fresh Mango & Passion Drink', price: 4.00, quantity: 1 }
      ]
    }
  ]
};

class GroupOrderService {
  private session: GroupOrderSession;

  constructor() {
    this.session = this.load();
  }

  private load(): GroupOrderSession {
    if (typeof window === 'undefined') return { ...INITIAL_GROUP_SESSION };
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      this.save(INITIAL_GROUP_SESSION);
      return { ...INITIAL_GROUP_SESSION };
    } catch {
      return { ...INITIAL_GROUP_SESSION };
    }
  }

  private save(data: GroupOrderSession) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      this.session = data;
    } catch {
      // Ignore
    }
  }

  public getSession(): GroupOrderSession {
    return { ...this.session };
  }

  public addMember(name: string): GroupOrderMember {
    const newMember: GroupOrderMember = {
      id: `mem-${Date.now()}`,
      name: name.trim() || 'New Guest',
      isHost: false,
      hasPaid: false,
      shareAmount: 0,
      items: []
    };

    const updated = {
      ...this.session,
      members: [...this.session.members, newMember]
    };
    this.save(updated);
    return newMember;
  }

  public addItemToMember(memberId: string, item: { name: string; price: number; quantity: number }): GroupOrderSession {
    const updatedMembers = this.session.members.map(m => {
      if (m.id === memberId) {
        const newItems = [...m.items, { id: `item-${Date.now()}`, ...item }];
        const newShare = newItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        return {
          ...m,
          items: newItems,
          shareAmount: Math.round(newShare * 100) / 100
        };
      }
      return m;
    });

    const updated = { ...this.session, members: updatedMembers };
    this.save(updated);
    return updated;
  }

  public markMemberPaid(memberId: string): GroupOrderSession {
    const updatedMembers = this.session.members.map(m => 
      m.id === memberId ? { ...m, hasPaid: true } : m
    );
    const updated = { ...this.session, members: updatedMembers };
    this.save(updated);
    return updated;
  }

  public toggleLockSession(): GroupOrderSession {
    const newStatus = this.session.status === 'OPEN' ? 'LOCKED' : 'OPEN';
    const updated = { ...this.session, status: newStatus as any };
    this.save(updated);
    return updated;
  }

  public lockAndPlaceOrder(): GroupOrderSession {
    const updated = { ...this.session, status: 'PLACED' as const };
    this.save(updated);
    return updated;
  }
}

export const groupOrderService = new GroupOrderService();
