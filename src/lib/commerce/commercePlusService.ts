import { 
  DigitalGiftCard, 
  AutoReplenishSubscription, 
  EcoDeliveryPreferences, 
  ReusablePackagingDeposit, 
  SocialGroupBuyDeal, 
  LiveCommerceStream 
} from '../../types';

const STORAGE_KEY_GIFTCARDS = 'eabay_giftcards_v1';
const STORAGE_KEY_SUBSCRIPTIONS = 'eabay_auto_subs_v1';
const STORAGE_KEY_ECO_PREFS = 'eabay_eco_prefs_v1';
const STORAGE_KEY_REUSABLE_DEPOSITS = 'eabay_reusable_deposits_v1';
const STORAGE_KEY_GROUP_DEALS = 'eabay_group_deals_v1';
const STORAGE_KEY_LIVE_STREAMS = 'eabay_live_streams_v1';

export class CommercePlusService {
  
  // ==========================================
  // P41 - SOCIAL GIFTING & DIGITAL GIFT CARDS
  // ==========================================

  getGiftCards(): DigitalGiftCard[] {
    const raw = localStorage.getItem(STORAGE_KEY_GIFTCARDS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: DigitalGiftCard[] = [
      {
        id: 'gc_1',
        code: 'FEAST-2026-9012',
        senderId: 'usr_david',
        senderName: 'David Kalu',
        recipientEmail: 'current-user@eabay.com',
        recipientName: 'You',
        amount: 300.00,
        balanceRemaining: 300.00,
        currency: 'ZAR',
        greetingMessage: 'Happy Birthday! Treat yourself to a memorable African dinner feast on us! 🎂🍗',
        theme: 'BIRTHDAY',
        status: 'ACTIVE',
        expiryDate: Date.now() + 3600000 * 24 * 90,
        createdAt: Date.now() - 3600000 * 12
      },
      {
        id: 'gc_2',
        code: 'THANK-2026-4401',
        senderId: 'usr_corp',
        senderName: 'Apex Tech Solutions',
        recipientEmail: 'current-user@eabay.com',
        recipientName: 'You',
        amount: 150.00,
        balanceRemaining: 0,
        currency: 'ZAR',
        greetingMessage: 'Thank you for your hard work on the Q3 release! Enjoy lunch!',
        theme: 'THANK_YOU',
        status: 'REDEEMED',
        expiryDate: Date.now() + 3600000 * 24 * 60,
        createdAt: Date.now() - 3600000 * 48
      }
    ];
    this.saveGiftCards(initial);
    return initial;
  }

  saveGiftCards(cards: DigitalGiftCard[]): void {
    localStorage.setItem(STORAGE_KEY_GIFTCARDS, JSON.stringify(cards));
  }

  purchaseGiftCard(data: {
    recipientName: string;
    recipientEmail: string;
    amount: number;
    currency: string;
    greetingMessage: string;
    theme: DigitalGiftCard['theme'];
  }): DigitalGiftCard {
    const cards = this.getGiftCards();
    const newCard: DigitalGiftCard = {
      id: `gc_${Date.now()}`,
      code: `GIFT-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      senderId: 'current-user',
      senderName: 'You',
      recipientName: data.recipientName,
      recipientEmail: data.recipientEmail,
      amount: data.amount,
      balanceRemaining: data.amount,
      currency: data.currency,
      greetingMessage: data.greetingMessage,
      theme: data.theme,
      status: 'ACTIVE',
      expiryDate: Date.now() + 3600000 * 24 * 180,
      createdAt: Date.now()
    };
    cards.unshift(newCard);
    this.saveGiftCards(cards);
    return newCard;
  }

  claimGiftCard(code: string): { success: boolean; amount: number; message: string } {
    const cards = this.getGiftCards();
    const cleanCode = code.trim().toUpperCase();
    const card = cards.find(c => c.code.toUpperCase() === cleanCode);

    if (!card) {
      return { success: false, amount: 0, message: 'Invalid gift card code. Please check and try again.' };
    }
    if (card.status !== 'ACTIVE' || card.balanceRemaining <= 0) {
      return { success: false, amount: 0, message: 'This gift card has already been redeemed or has expired.' };
    }

    const claimedAmt = card.balanceRemaining;
    card.balanceRemaining = 0;
    card.status = 'REDEEMED';
    this.saveGiftCards(cards);

    return { 
      success: true, 
      amount: claimedAmt, 
      message: `Successfully redeemed gift card! ${card.currency}${claimedAmt.toFixed(2)} credited to your wallet balance.` 
    };
  }

  // ==========================================
  // P42 - AUTO-REPLENISH SUBSCRIPTIONS
  // ==========================================

  getSubscriptions(): AutoReplenishSubscription[] {
    const raw = localStorage.getItem(STORAGE_KEY_SUBSCRIPTIONS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: AutoReplenishSubscription[] = [
      {
        id: 'sub_1',
        userId: 'current-user',
        planName: 'Weekly Organic Pantry & Dairy Essentials',
        merchantId: 'merch_groc_01',
        merchantName: 'Fresh Harvest Grocers',
        vertical: 'GROCERY',
        frequency: 'WEEKLY',
        deliveryDayOfWeek: 'Monday Morning',
        nextDeliveryDate: Date.now() + 3600000 * 48,
        status: 'ACTIVE',
        paymentMethod: 'WALLET',
        autoDebit: true,
        estimatedTotal: 285.00,
        items: [
          { itemId: 'i_1', name: 'Farm Fresh Full Cream Milk (2L)', quantity: 2, unitPrice: 38.00 },
          { itemId: 'i_2', name: 'Artisan Sourdough Loaf', quantity: 1, unitPrice: 45.00 },
          { itemId: 'i_3', name: 'Free Range Eggs (Pack of 18)', quantity: 1, unitPrice: 64.00 },
          { itemId: 'i_4', name: 'Organic Hass Avocados (Pack of 4)', quantity: 1, unitPrice: 62.00 },
          { itemId: 'i_5', name: 'Local Arabica Coffee Beans (250g)', quantity: 1, unitPrice: 76.00 }
        ]
      },
      {
        id: 'sub_2',
        userId: 'current-user',
        planName: 'Weekday Healthy Office Lunch Meal Plan',
        merchantId: 'merch_kitchen_01',
        merchantName: 'Green Bowl & Kitchen',
        vertical: 'FOOD',
        frequency: 'WEEKLY',
        deliveryDayOfWeek: 'Mon-Fri 12:30 PM',
        nextDeliveryDate: Date.now() + 3600000 * 24,
        status: 'ACTIVE',
        paymentMethod: 'WALLET',
        autoDebit: true,
        estimatedTotal: 450.00,
        items: [
          { itemId: 'i_lunch_1', name: 'Chef Signature Grain Bowls (x5 Days)', quantity: 5, unitPrice: 90.00 }
        ]
      }
    ];
    this.saveSubscriptions(initial);
    return initial;
  }

  saveSubscriptions(subs: AutoReplenishSubscription[]): void {
    localStorage.setItem(STORAGE_KEY_SUBSCRIPTIONS, JSON.stringify(subs));
  }

  toggleSubscriptionStatus(subId: string): AutoReplenishSubscription | null {
    const subs = this.getSubscriptions();
    const sub = subs.find(s => s.id === subId);
    if (!sub) return null;
    sub.status = sub.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    this.saveSubscriptions(subs);
    return sub;
  }

  // ==========================================
  // P43 - SUSTAINABILITY & GREEN DELIVERY
  // ==========================================

  getEcoPreferences(): EcoDeliveryPreferences {
    const raw = localStorage.getItem(STORAGE_KEY_ECO_PREFS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: EcoDeliveryPreferences = {
      isEcoDeliveryDefault: true,
      preferredEcoVehicle: 'E_SCOOTER',
      packagingDepositOptIn: true,
      activeReusableContainersCount: 3,
      totalCo2SavedKg: 48.6,
      greenDonationsTotal: 35.00
    };
    this.saveEcoPreferences(initial);
    return initial;
  }

  saveEcoPreferences(prefs: EcoDeliveryPreferences): void {
    localStorage.setItem(STORAGE_KEY_ECO_PREFS, JSON.stringify(prefs));
  }

  getReusableDeposits(): ReusablePackagingDeposit[] {
    const raw = localStorage.getItem(STORAGE_KEY_REUSABLE_DEPOSITS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: ReusablePackagingDeposit[] = [
      {
        id: 'dep_1',
        orderNumber: 'EB-889012',
        containerType: 'Insulated Glass Meal Bento (2x)',
        depositAmount: 40.00,
        currency: 'ZAR',
        status: 'HELD_IN_ESCROW',
        issuedDate: Date.now() - 3600000 * 20
      },
      {
        id: 'dep_2',
        orderNumber: 'EB-884210',
        containerType: 'Thermal Cold-Chain Grocery Bag',
        depositAmount: 25.00,
        currency: 'ZAR',
        status: 'RETURNED_REFUNDED',
        issuedDate: Date.now() - 3600000 * 72
      }
    ];
    this.saveReusableDeposits(initial);
    return initial;
  }

  saveReusableDeposits(deposits: ReusablePackagingDeposit[]): void {
    localStorage.setItem(STORAGE_KEY_REUSABLE_DEPOSITS, JSON.stringify(deposits));
  }

  // ==========================================
  // P44 - SOCIAL GROUP BUYING & TEAM DEALS
  // ==========================================

  getGroupDeals(): SocialGroupBuyDeal[] {
    const raw = localStorage.getItem(STORAGE_KEY_GROUP_DEALS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: SocialGroupBuyDeal[] = [
      {
        id: 'deal_1',
        title: 'Fresh Atlantic Salmon Fillet Bundle (1.5kg)',
        merchantName: 'Ocean Catch Seafoods',
        originalPrice: 420.00,
        discountedPrice: 295.00,
        currency: 'ZAR',
        discountPercent: 30,
        minParticipantsRequired: 3,
        currentParticipantsCount: 2,
        participants: [
          { userId: 'u_1', name: 'Thandiwe B.' },
          { userId: 'u_2', name: 'Liam S.' }
        ],
        timeRemainingSeconds: 7200,
        status: 'OPEN',
        vertical: 'GROCERY',
        imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&auto=format&fit=crop&q=60'
      },
      {
        id: 'deal_2',
        title: 'Authentic Nigerian Jollof & Suya Family Feast (Feeds 4-6)',
        merchantName: 'Mama Put Kitchen',
        originalPrice: 380.00,
        discountedPrice: 266.00,
        currency: 'ZAR',
        discountPercent: 30,
        minParticipantsRequired: 4,
        currentParticipantsCount: 4,
        participants: [
          { userId: 'u_3', name: 'You' },
          { userId: 'u_4', name: 'Chinedu O.' },
          { userId: 'u_5', name: 'Sipho Z.' },
          { userId: 'u_6', name: 'Zanele M.' }
        ],
        timeRemainingSeconds: 0,
        status: 'UNLOCKED',
        vertical: 'FOOD',
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&auto=format&fit=crop&q=60'
      },
      {
        id: 'deal_3',
        title: 'Premium Cold Brew Ethiopian Yirgacheffe (Case of 12)',
        merchantName: 'Addis Roast Coffee Co.',
        originalPrice: 360.00,
        discountedPrice: 252.00,
        currency: 'ZAR',
        discountPercent: 30,
        minParticipantsRequired: 3,
        currentParticipantsCount: 1,
        participants: [
          { userId: 'u_7', name: 'Marcus T.' }
        ],
        timeRemainingSeconds: 14400,
        status: 'OPEN',
        vertical: 'GROCERY',
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=60'
      }
    ];
    this.saveGroupDeals(initial);
    return initial;
  }

  saveGroupDeals(deals: SocialGroupBuyDeal[]): void {
    localStorage.setItem(STORAGE_KEY_GROUP_DEALS, JSON.stringify(deals));
  }

  joinGroupDeal(dealId: string, userName: string): SocialGroupBuyDeal | null {
    const deals = this.getGroupDeals();
    const deal = deals.find(d => d.id === dealId);
    if (!deal || deal.status !== 'OPEN') return null;

    deal.participants.push({ userId: `u_${Date.now()}`, name: userName || 'You' });
    deal.currentParticipantsCount += 1;

    if (deal.currentParticipantsCount >= deal.minParticipantsRequired) {
      deal.status = 'UNLOCKED';
    }

    this.saveGroupDeals(deals);
    return deal;
  }

  // ==========================================
  // P45 - LIVE VIDEO COMMERCE & STREAM SELLING
  // ==========================================

  getLiveStreams(): LiveCommerceStream[] {
    const raw = localStorage.getItem(STORAGE_KEY_LIVE_STREAMS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: LiveCommerceStream[] = [
      {
        id: 'stream_1',
        title: '🔥 Live Braai Masterclass: Aged Wagyu & Secret Marinade Tasting',
        hostName: 'Chef Francois & Master Grillers',
        hostAvatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=400&auto=format&fit=crop&q=80',
        merchantId: 'merch_kitchen_01',
        merchantName: 'The Cape Town Smokehouse',
        viewerCount: 384,
        isLive: true,
        thumbnail: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=80',
        pinnedProduct: {
          id: 'prod_smoke_1',
          name: 'Handcrafted Biltong & Dry-Aged Ribeye Box (1.2kg)',
          price: 245.00,
          originalPrice: 350.00,
          imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
          stockRemaining: 18
        },
        chatMessages: [
          { id: 'c1', sender: 'Sipho Zulu', text: 'Does this come pre-seasoned with the herb rub?', timestamp: Date.now() - 45000 },
          { id: 'c2', sender: 'Chef Francois', text: 'Yes! Marinated for 48 hours in rosemary smoked sea salt.', timestamp: Date.now() - 30000, isHost: true },
          { id: 'c3', sender: 'Zanele', text: 'Just ordered 2 boxes via EABAY Cash! Can’t wait.', timestamp: Date.now() - 10000 }
        ]
      },
      {
        id: 'stream_2',
        title: '✨ Handwoven Kente Silk Scarf & Leather Bag Showcase',
        hostName: 'Akosua Mensah (Master Weaver)',
        hostAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        merchantId: 'merch_shop_02',
        merchantName: 'Ashanti Heritage Crafts',
        viewerCount: 192,
        isLive: true,
        thumbnail: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&auto=format&fit=crop&q=80',
        pinnedProduct: {
          id: 'prod_kente_1',
          name: 'Limited Royal Gold Handwoven Silk Kente Stole',
          price: 480.00,
          originalPrice: 650.00,
          imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&auto=format&fit=crop&q=80',
          stockRemaining: 7
        },
        chatMessages: [
          { id: 'c4', sender: 'Kagiso', text: 'Is international shipping covered under Phase 35 customs clearance?', timestamp: Date.now() - 20000 },
          { id: 'c5', sender: 'Akosua Mensah', text: 'Yes, fully cleared with landed duty pre-calculated!', timestamp: Date.now() - 5000, isHost: true }
        ]
      }
    ];
    this.saveLiveStreams(initial);
    return initial;
  }

  saveLiveStreams(streams: LiveCommerceStream[]): void {
    localStorage.setItem(STORAGE_KEY_LIVE_STREAMS, JSON.stringify(streams));
  }

  sendChatMessage(streamId: string, sender: string, text: string): LiveCommerceStream | null {
    const streams = this.getLiveStreams();
    const stream = streams.find(s => s.id === streamId);
    if (!stream) return null;

    stream.chatMessages.push({
      id: `c_${Date.now()}`,
      sender: sender || 'You',
      text,
      timestamp: Date.now()
    });

    this.saveLiveStreams(streams);
    return stream;
  }
}

export const commercePlusService = new CommercePlusService();
