import { 
  B2bWholesaleProduct, 
  B2bPurchaseOrder, 
  SmartLockerStation, 
  ParcelLockerPickupBooking, 
  SurgePricingZone, 
  GamifiedLoyaltyProfile, 
  ScratchCardReward, 
  MysteryBoxCrate, 
  VoiceOrderTranscript,
  SupportedVoiceDialect 
} from '../../types';

const STORAGE_KEY_WHOLESALE_POS = 'eabay_wholesale_pos_v1';
const STORAGE_KEY_LOCKER_BOOKINGS = 'eabay_locker_bookings_v1';
const STORAGE_KEY_LOYALTY_GAMIFIED = 'eabay_loyalty_gamified_v1';

export class SuperAppEcosystemService {

  // ==========================================
  // P51 - SUPPLIER INVOICING & B2B WHOLESALE
  // ==========================================

  getWholesaleProducts(): B2bWholesaleProduct[] {
    return [
      {
        id: 'wh_prod_1',
        supplierId: 'supp_highland_mills',
        supplierName: 'Highland Grain & Flour Mills',
        supplierVerified: true,
        name: 'Organic Teff & Millet Flour (Commercial)',
        category: 'FARM_PRODUCE',
        unitOfMeasure: '50kg Bulk Sack',
        unitPrice: 850.00,
        currency: 'ZAR',
        minOrderQuantity: 2,
        availableStock: 250,
        leadTimeDays: 1,
        tierDiscounts: [
          { minQty: 5, discountPercent: 8 },
          { minQty: 10, discountPercent: 15 }
        ],
        imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'wh_prod_2',
        supplierId: 'supp_eco_pack',
        supplierName: 'EcoForm Sustainable Packaging Co.',
        supplierVerified: true,
        name: 'Bagasse Heavy-Duty Food Containers',
        category: 'PACKAGING',
        unitOfMeasure: 'Box of 500 Units',
        unitPrice: 420.00,
        currency: 'ZAR',
        minOrderQuantity: 1,
        availableStock: 1200,
        leadTimeDays: 2,
        tierDiscounts: [
          { minQty: 3, discountPercent: 10 },
          { minQty: 8, discountPercent: 20 }
        ],
        imageUrl: 'https://images.unsplash.com/photo-1607344645866-009c320b5ab8?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'wh_prod_3',
        supplierId: 'supp_spice_route',
        supplierName: 'Kalahari Spice & Oil Importers',
        supplierVerified: true,
        name: 'Cold-Pressed Sunflower & Sesame Oil',
        category: 'SPICES_OILS',
        unitOfMeasure: '25L Industrial Drum',
        unitPrice: 620.00,
        currency: 'ZAR',
        minOrderQuantity: 1,
        availableStock: 180,
        leadTimeDays: 1,
        tierDiscounts: [
          { minQty: 4, discountPercent: 12 }
        ],
        imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'wh_prod_4',
        supplierId: 'supp_african_roast',
        supplierName: 'Great Rift Estate Roasters',
        supplierVerified: true,
        name: 'Yirgacheffe Single-Origin Green Coffee Beans',
        category: 'BEVERAGES_BULK',
        unitOfMeasure: '30kg Burlap Sack',
        unitPrice: 1450.00,
        currency: 'ZAR',
        minOrderQuantity: 1,
        availableStock: 80,
        leadTimeDays: 2,
        tierDiscounts: [
          { minQty: 3, discountPercent: 10 }
        ],
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80'
      }
    ];
  }

  getPurchaseOrders(): B2bPurchaseOrder[] {
    const raw = localStorage.getItem(STORAGE_KEY_WHOLESALE_POS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: B2bPurchaseOrder[] = [
      {
        id: 'po_991',
        poNumber: 'PO-2026-OCT-8812',
        buyerMerchantId: 'rest_mama_put',
        buyerMerchantName: 'Mama Put African Kitchen',
        supplierId: 'supp_highland_mills',
        supplierName: 'Highland Grain & Flour Mills',
        items: [
          { productId: 'wh_prod_1', productName: 'Organic Teff & Millet Flour', quantity: 4, unitPrice: 850, subtotal: 3400 }
        ],
        totalAmount: 3400.00,
        currency: 'ZAR',
        paymentTerms: 'NET_30',
        status: 'CONFIRMED',
        dueDate: Date.now() + 3600000 * 24 * 28,
        createdAt: Date.now() - 3600000 * 24 * 2
      }
    ];
    this.savePurchaseOrders(initial);
    return initial;
  }

  savePurchaseOrders(orders: B2bPurchaseOrder[]): void {
    localStorage.setItem(STORAGE_KEY_WHOLESALE_POS, JSON.stringify(orders));
  }

  createPurchaseOrder(data: {
    buyerMerchantName: string;
    product: B2bWholesaleProduct;
    quantity: number;
    paymentTerms: B2bPurchaseOrder['paymentTerms'];
  }): B2bPurchaseOrder {
    const orders = this.getPurchaseOrders();
    let discount = 0;
    for (const t of data.product.tierDiscounts) {
      if (data.quantity >= t.minQty) {
        discount = Math.max(discount, t.discountPercent);
      }
    }
    const rawSubtotal = data.product.unitPrice * data.quantity;
    const total = parseFloat((rawSubtotal * (1 - discount / 100)).toFixed(2));

    const newPo: B2bPurchaseOrder = {
      id: `po_${Date.now()}`,
      poNumber: `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      buyerMerchantId: 'current-merchant',
      buyerMerchantName: data.buyerMerchantName,
      supplierId: data.product.supplierId,
      supplierName: data.product.supplierName,
      items: [
        {
          productId: data.product.id,
          productName: data.product.name,
          quantity: data.quantity,
          unitPrice: data.product.unitPrice,
          subtotal: total
        }
      ],
      totalAmount: total,
      currency: data.product.currency,
      paymentTerms: data.paymentTerms,
      status: data.paymentTerms === 'IMMEDIATE_WALLET' ? 'PAID' : 'CONFIRMED',
      dueDate: Date.now() + (data.paymentTerms === 'NET_15' ? 15 : data.paymentTerms === 'NET_60' ? 60 : 30) * 86400000,
      createdAt: Date.now()
    };

    orders.unshift(newPo);
    this.savePurchaseOrders(orders);
    return newPo;
  }

  // ==========================================
  // P52 - SMART AUTONOMOUS PARCEL LOCKERS
  // ==========================================

  getLockerStations(): SmartLockerStation[] {
    return [
      {
        id: 'station_sandton',
        name: 'Sandton City Hub Pod',
        code: 'EAB-LK-01',
        address: '83 Rivonia Rd (Level P2 East Wing)',
        city: 'Johannesburg',
        country: 'South Africa',
        coordinates: { lat: -26.1076, lng: 28.0567 },
        totalCompartments: 24,
        availableCompartments: 9,
        supportsColdChain: true,
        is24HoursAccessible: true,
        compartments: [
          { compartmentNumber: 'A-01', size: 'SMALL', isOccupied: false },
          { compartmentNumber: 'A-02', size: 'MEDIUM', isOccupied: true, packageId: 'PKG-901' },
          { compartmentNumber: 'B-01', size: 'COLD_CHAIN', isOccupied: false, temperatureCelsius: 3.5 },
          { compartmentNumber: 'B-02', size: 'LARGE', isOccupied: false }
        ]
      },
      {
        id: 'station_rosebank',
        name: 'Rosebank Mall Walkway Station',
        code: 'EAB-LK-02',
        address: '50 Bath Ave (Opposite Gautrain Station)',
        city: 'Johannesburg',
        country: 'South Africa',
        coordinates: { lat: -26.1465, lng: 28.0416 },
        totalCompartments: 18,
        availableCompartments: 6,
        supportsColdChain: true,
        is24HoursAccessible: true,
        compartments: [
          { compartmentNumber: 'C-01', size: 'MEDIUM', isOccupied: false },
          { compartmentNumber: 'C-02', size: 'COLD_CHAIN', isOccupied: false, temperatureCelsius: 4.0 }
        ]
      },
      {
        id: 'station_cape_waterfront',
        name: 'V&A Waterfront Marina Locker',
        code: 'EAB-LK-03',
        address: 'Dock Rd (Clocktower Pier)',
        city: 'Cape Town',
        country: 'South Africa',
        coordinates: { lat: -33.9048, lng: 18.4208 },
        totalCompartments: 30,
        availableCompartments: 14,
        supportsColdChain: true,
        is24HoursAccessible: true,
        compartments: [
          { compartmentNumber: 'D-01', size: 'LARGE', isOccupied: false }
        ]
      }
    ];
  }

  getLockerBookings(): ParcelLockerPickupBooking[] {
    const raw = localStorage.getItem(STORAGE_KEY_LOCKER_BOOKINGS);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: ParcelLockerPickupBooking[] = [
      {
        id: 'lb_101',
        stationId: 'station_sandton',
        stationName: 'Sandton City Hub Pod',
        orderNumber: 'ORD-77821',
        packageDescription: 'Premium Wireless Headphones & Charger',
        compartmentNumber: 'B-04',
        pickupOtp: '8942',
        qrPayload: 'https://eabay.com/unlock/sandton/B-04/8942',
        status: 'READY_FOR_PICKUP',
        expiresAt: Date.now() + 3600000 * 36,
        createdAt: Date.now() - 3600000 * 12
      }
    ];
    this.saveLockerBookings(initial);
    return initial;
  }

  saveLockerBookings(bookings: ParcelLockerPickupBooking[]): void {
    localStorage.setItem(STORAGE_KEY_LOCKER_BOOKINGS, JSON.stringify(bookings));
  }

  bookLockerPickup(data: {
    stationId: string;
    stationName: string;
    orderNumber: string;
    description: string;
  }): ParcelLockerPickupBooking {
    const bookings = this.getLockerBookings();
    const bayLetters = ['A', 'B', 'C', 'D'];
    const bay = `${bayLetters[Math.floor(Math.random() * bayLetters.length)]}-0${Math.floor(1 + Math.random() * 8)}`;
    const otp = `${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: ParcelLockerPickupBooking = {
      id: `lb_${Date.now()}`,
      stationId: data.stationId,
      stationName: data.stationName,
      orderNumber: data.orderNumber,
      packageDescription: data.description,
      compartmentNumber: bay,
      pickupOtp: otp,
      qrPayload: `https://eabay.com/unlock/${data.stationId}/${bay}/${otp}`,
      status: 'READY_FOR_PICKUP',
      expiresAt: Date.now() + 3600000 * 48,
      createdAt: Date.now()
    };

    bookings.unshift(newBooking);
    this.saveLockerBookings(bookings);
    return newBooking;
  }

  unlockLocker(bookingId: string): { success: boolean; message: string } {
    const bookings = this.getLockerBookings();
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return { success: false, message: 'Locker booking not found.' };

    booking.status = 'COLLECTED';
    this.saveLockerBookings(bookings);
    return { 
      success: true, 
      message: `Bay ${booking.compartmentNumber} unlatched at ${booking.stationName}! Please collect your package and close the door securely.` 
    };
  }

  // ==========================================
  // P53 - DYNAMIC SURGE PRICING & WEATHER DISPATCH
  // ==========================================

  getSurgeZones(): SurgePricingZone[] {
    return [
      {
        id: 'zone_sandton',
        zoneName: 'Sandton Financial Triangle',
        city: 'Johannesburg',
        currentMultiplier: 1.45,
        riderBoostPerTrip: 35.00,
        activeOrders: 84,
        availableCouriers: 22,
        weatherCondition: 'HEAVY_RAIN',
        trafficCongestionLevel: 'HIGH',
        estimatedDeliveryDelayMinutes: 12
      },
      {
        id: 'zone_rosebank',
        zoneName: 'Rosebank & Parkhurst Hub',
        city: 'Johannesburg',
        currentMultiplier: 1.20,
        riderBoostPerTrip: 20.00,
        activeOrders: 42,
        availableCouriers: 18,
        weatherCondition: 'HEAVY_RAIN',
        trafficCongestionLevel: 'MODERATE',
        estimatedDeliveryDelayMinutes: 5
      },
      {
        id: 'zone_cbd',
        zoneName: 'Johannesburg Downtown CBD',
        city: 'Johannesburg',
        currentMultiplier: 1.10,
        riderBoostPerTrip: 15.00,
        activeOrders: 65,
        availableCouriers: 38,
        weatherCondition: 'CLEAR',
        trafficCongestionLevel: 'MODERATE',
        estimatedDeliveryDelayMinutes: 4
      },
      {
        id: 'zone_camps_bay',
        zoneName: 'Camps Bay & Atlantic Seaboard',
        city: 'Cape Town',
        currentMultiplier: 1.60,
        riderBoostPerTrip: 45.00,
        activeOrders: 51,
        availableCouriers: 11,
        weatherCondition: 'THUNDERSTORM',
        trafficCongestionLevel: 'SEVERE',
        estimatedDeliveryDelayMinutes: 18
      }
    ];
  }

  // ==========================================
  // P54 - UNIFIED GAMIFIED LOYALTY & MYSTERY BOXES
  // ==========================================

  getGamifiedProfile(userId: string = 'current-user'): GamifiedLoyaltyProfile {
    const raw = localStorage.getItem(STORAGE_KEY_LOYALTY_GAMIFIED);
    if (raw) {
      try { return JSON.parse(raw); } catch (e) { /* ignore */ }
    }
    const initial: GamifiedLoyaltyProfile = {
      userId,
      streakDays: 6,
      lastDailyCheckIn: Date.now() - 3600000 * 20,
      currentLevel: 4,
      levelTitle: 'Diamond Sultan',
      levelProgressPercent: 78,
      xpPoints: 3420,
      scratchCards: [
        {
          id: 'sc_1',
          title: 'Weekend Foodie Scratch Card',
          code: 'SCRATCH-GOLD-99',
          revealed: false,
          rewardType: 'CASH_CREDIT',
          rewardValue: 40.00,
          currency: 'ZAR',
          expiresAt: Date.now() + 3600000 * 72
        },
        {
          id: 'sc_2',
          title: 'Express Courier Zero Fee Pass',
          code: 'SCRATCH-FREE-PASS',
          revealed: true,
          rewardType: 'FREE_DELIVERY',
          rewardValue: 1,
          currency: 'FREE',
          expiresAt: Date.now() + 3600000 * 24
        }
      ],
      mysteryCrates: [
        { id: 'mc_1', tier: 'OBSIDIAN_CHEST', costInLoyaltyPoints: 300, isOpen: false },
        { id: 'mc_2', tier: 'GOLD', costInLoyaltyPoints: 150, isOpen: false }
      ],
      unlockedBadges: [
        { id: 'bdg_1', title: 'Flavors of Africa', description: 'Ordered from 5 distinct regional cuisines', icon: '🌍', unlockedAt: Date.now() - 3600000 * 24 * 10 },
        { id: 'bdg_2', title: 'Wholesale Pioneer', description: 'Transacted via B2B supplier financing', icon: '🏛️', unlockedAt: Date.now() - 3600000 * 24 * 5 },
        { id: 'bdg_3', title: 'Green Courier Champion', description: 'Avoided 25kg CO2 with eco-dispatch', icon: '🌱', unlockedAt: Date.now() - 3600000 * 24 * 2 }
      ]
    };
    this.saveGamifiedProfile(initial);
    return initial;
  }

  saveGamifiedProfile(profile: GamifiedLoyaltyProfile): void {
    localStorage.setItem(STORAGE_KEY_LOYALTY_GAMIFIED, JSON.stringify(profile));
  }

  claimDailyCheckIn(userId: string = 'current-user'): { success: boolean; bonusPoints: number; message: string } {
    const profile = this.getGamifiedProfile(userId);
    const oneDay = 86400000;
    const now = Date.now();

    if (now - profile.lastDailyCheckIn < oneDay * 0.75) {
      return { success: false, bonusPoints: 0, message: 'You have already collected today’s check-in bonus! Check back tomorrow.' };
    }

    profile.streakDays += 1;
    profile.lastDailyCheckIn = now;
    profile.xpPoints += 50;
    const bonus = 50 + (profile.streakDays * 10);

    this.saveGamifiedProfile(profile);
    return {
      success: true,
      bonusPoints: bonus,
      message: `Streak Day ${profile.streakDays} Claimed! +${bonus} XP & bonus rewards added to your vault.`
    };
  }

  revealScratchCard(cardId: string): ScratchCardReward | null {
    const profile = this.getGamifiedProfile();
    const card = profile.scratchCards.find(c => c.id === cardId);
    if (!card) return null;
    card.revealed = true;
    this.saveGamifiedProfile(profile);
    return card;
  }

  openMysteryCrate(crateId: string): { success: boolean; prize: string } {
    const profile = this.getGamifiedProfile();
    const crate = profile.mysteryCrates.find(c => c.id === crateId);
    if (!crate) return { success: false, prize: '' };

    crate.isOpen = true;
    const prizes = [
      'R100 EABAY Cash Credit',
      'VIP Free Delivery For 30 Days',
      '500 Bonus Loyalty Gems',
      '20% Off Any B2B Wholesale Order'
    ];
    const prize = prizes[Math.floor(Math.random() * prizes.length)];
    crate.unlockedPrize = prize;

    this.saveGamifiedProfile(profile);
    return { success: true, prize };
  }

  // ==========================================
  // P55 - AI MULTILINGUAL VOICE COMMERCE
  // ==========================================

  simulateVoiceRecognition(speechText: string, dialect: SupportedVoiceDialect = 'EN_ZA'): VoiceOrderTranscript {
    const lower = speechText.toLowerCase();
    let intent: VoiceOrderTranscript['detectedIntent'] = 'ORDER_FOOD';
    const entities: VoiceOrderTranscript['extractedEntities'] = {};

    if (lower.includes('transfer') || lower.includes('send') || lower.includes('thumela') || lower.includes('tuma')) {
      intent = 'WALLET_TRANSFER';
      const matchAmt = lower.match(/\d+/);
      if (matchAmt) entities.amount = parseFloat(matchAmt[0]);
      entities.recipient = 'Mama Put African Kitchen';
    } else if (lower.includes('courier') || lower.includes('package') || lower.includes('parcel')) {
      intent = 'COURIER_BOOKING';
      entities.restaurantOrItem = 'Express Documents & Parcel';
    } else if (lower.includes('track') || lower.includes('where is') || lower.includes('status')) {
      intent = 'CHECK_STATUS';
    } else {
      intent = 'ORDER_FOOD';
      entities.restaurantOrItem = lower.includes('jollof') ? 'Jollof Rice & Suya Platter' : lower.includes('coffee') ? 'Ethiopian Spiced Coffee' : 'Popular Chef Special';
      entities.quantity = 2;
    }

    return {
      id: `vt_${Date.now()}`,
      audioDurationSeconds: 3.4,
      dialect,
      rawSpokenText: speechText,
      detectedIntent: intent,
      extractedEntities: entities,
      confidenceScore: 0.96,
      timestamp: Date.now()
    };
  }

}

export const superAppEcosystemService = new SuperAppEcosystemService();
