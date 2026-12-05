import { 
  AutonomousFlightMission, 
  GeofencedLandingPad, 
  ColdChainConsignment, 
  LiveEventPass, 
  InSeatConcessionOrder, 
  ReverseLogisticsReturn, 
  CircularTradeInQuote, 
  FranchiseStoreBranch, 
  CentralCommissarySupplyItem 
} from '../../types';

class AdvancedEcosystemService {
  private missions: AutonomousFlightMission[] = [
    {
      id: 'mission_drone_881',
      vehicleId: 'EABAY-OCTO-09',
      vehicleName: 'SkyHawk Autonomous Octocopter',
      vehicleType: 'OCTOCOPTER_DRONE',
      batteryLevelPercent: 88,
      status: 'AIRBORNE',
      currentAltitudeMeters: 64,
      groundSpeedKmh: 42,
      originHubName: 'EABAY SkyHub Sandton Centurion',
      destinationPadId: 'pad_sandton_roof',
      destinationPadLabel: 'SkyPad #3 - Sandton City Tower Rooftop',
      coordinates: { latitude: -26.1076, longitude: 28.0567 },
      payloadWeightKg: 2.4,
      weatherRiskScore: 12,
      etaMinutes: 4,
      safetyLockPin: '8492',
      dispatchedAt: Date.now() - 360000
    },
    {
      id: 'mission_rover_412',
      vehicleId: 'EABAY-ROV-03',
      vehicleName: 'Terrabot Pavement Autonomous Rover',
      vehicleType: 'GROUND_ROVER_ROBOT',
      batteryLevelPercent: 94,
      status: 'DESCENDING_TO_PAD',
      currentAltitudeMeters: 0,
      groundSpeedKmh: 14,
      originHubName: 'Rosebank Distribution Depo',
      destinationPadId: 'pad_rosebank_curb',
      destinationPadLabel: 'Curbside GeoDock A2 - The Zone Rosebank',
      coordinates: { latitude: -26.1462, longitude: 28.0421 },
      payloadWeightKg: 4.8,
      weatherRiskScore: 5,
      etaMinutes: 1,
      safetyLockPin: '3157',
      dispatchedAt: Date.now() - 720000
    }
  ];

  private landingPads: GeofencedLandingPad[] = [
    {
      id: 'pad_sandton_roof',
      name: 'SkyPad #3 - Sandton City Tower Rooftop',
      address: '83 Rivonia Rd, Sandhurst, Sandton',
      isAvailable: true,
      maxPayloadKg: 8.5,
      isRooftop: true,
      clearanceRadiusMeters: 12
    },
    {
      id: 'pad_rosebank_curb',
      name: 'Curbside GeoDock A2 - The Zone Rosebank',
      address: '177 Oxford Rd, Rosebank, Johannesburg',
      isAvailable: true,
      maxPayloadKg: 20.0,
      isRooftop: false,
      clearanceRadiusMeters: 6
    },
    {
      id: 'pad_waterfront_heli',
      name: 'Ocean HeliPort Pad 5 - V&A Cape Town',
      address: 'Breakwater Blvd, Victoria & Alfred Waterfront, Cape Town',
      isAvailable: true,
      maxPayloadKg: 15.0,
      isRooftop: true,
      clearanceRadiusMeters: 25
    }
  ];

  private consignments: ColdChainConsignment[] = [
    {
      id: 'consignment_rx_901',
      prescriptionNumber: 'RX-2026-9941',
      patientName: 'Amara Khumalo',
      prescribingDoctor: 'Dr. Neil Van Der Merwe, MD',
      doctorLicenseNumber: 'HPCSA-MP-089421',
      medicationName: 'Lantus SoloStar Insulin & Humalog Peptides',
      dosage: '100 units/mL Subcutaneous Sol',
      quantityUnits: 5,
      requiredStorage: 'COLD_CHAIN_2_8C',
      currentTempCelsius: 4.2,
      minAllowedTempCelsius: 2.0,
      maxAllowedTempCelsius: 8.0,
      sensorProbeId: 'IOT-TEMP-NORDIC-491',
      tamperSealCode: 'SEAL-BIO-9821X',
      isTamperSealIntact: true,
      temperatureBreachCount: 0,
      status: 'VERIFIED_ACTIVE',
      certifiedPharmaPartner: 'Netcare Medi-Cross Dispensary',
      dispatchedAt: Date.now() - 1800000
    },
    {
      id: 'consignment_rx_902',
      prescriptionNumber: 'RX-2026-5512',
      patientName: 'David Osei',
      prescribingDoctor: 'Dr. Fatima Balthazar, PharmD',
      doctorLicenseNumber: 'HPCSA-MP-043187',
      medicationName: 'mRNA Oncology Targeted Monoclonal Serum',
      dosage: '250mg Infusion Vials',
      quantityUnits: 2,
      requiredStorage: 'DEEP_FROZEN',
      currentTempCelsius: -21.4,
      minAllowedTempCelsius: -28.0,
      maxAllowedTempCelsius: -15.0,
      sensorProbeId: 'IOT-CRYO-ULTRA-110',
      tamperSealCode: 'SEAL-CRYOPRO-441B',
      isTamperSealIntact: true,
      temperatureBreachCount: 0,
      status: 'VERIFIED_ACTIVE',
      certifiedPharmaPartner: 'Lancet BioLogistics Laboratories',
      dispatchedAt: Date.now() - 3600000
    }
  ];

  private liveEvents: LiveEventPass[] = [
    {
      id: 'pass_afro_fest_2026',
      eventTitle: 'Afrobeats & Amapiano Global Arena Cup',
      category: 'MUSIC_FESTIVAL',
      venueName: 'FNB Stadium / Soccer City Mega Dome',
      venueCity: 'Johannesburg, South Africa',
      eventDate: 'Saturday, Nov 14, 2026 • 19:30',
      tier: 'VIP_FRONT_ROW',
      section: 'Gold Inner Circle V',
      row: 'Row 3',
      seatNumber: 'Seat 14',
      ticketPrice: 850,
      currency: 'R',
      antiScalpingRotatingToken: 'TKN-882194-ROT7',
      qrRefreshSeconds: 15,
      inSeatConcessionEligible: true,
      isRedeemed: false
    },
    {
      id: 'pass_derby_cup',
      eventTitle: 'Soweto Derby Championship Final: Chiefs vs Pirates',
      category: 'STADIUM_MATCH',
      venueName: 'Orlando Stadium',
      venueCity: 'Soweto, Johannesburg',
      eventDate: 'Sunday, Nov 22, 2026 • 15:00',
      tier: 'CLUB_LEVEL',
      section: 'East Grandstand A',
      row: 'Row 12',
      seatNumber: 'Seat 42',
      ticketPrice: 420,
      currency: 'R',
      antiScalpingRotatingToken: 'TKN-114920-ROT3',
      qrRefreshSeconds: 15,
      inSeatConcessionEligible: true,
      isRedeemed: false
    }
  ];

  private concessionOrders: InSeatConcessionOrder[] = [
    {
      id: 'concession_ord_110',
      eventPassId: 'pass_afro_fest_2026',
      seatLocation: 'Gold Inner Circle V - Row 3, Seat 14',
      items: [
        { itemName: 'Flame Grilled Boerewors Roll with Chakalaka', qty: 2, price: 95 },
        { itemName: 'Craft Ice Cider & Chilled Sparkling Water', qty: 2, price: 65 }
      ],
      totalPrice: 320,
      currency: 'R',
      status: 'EN_ROUTE_RUNNER',
      runnerName: 'Thabo M. (Express Concourse Runner #14)',
      orderedAt: Date.now() - 420000
    }
  ];

  private returnOrders: ReverseLogisticsReturn[] = [
    {
      id: 'ret_88912',
      orderNumber: 'EABAY-ORD-77219',
      itemTitle: 'Sony WH-1000XM5 Wireless ANC Headphones (Silver)',
      originalPrice: 6499,
      refundAmount: 6499,
      currency: 'R',
      reason: 'DEFECTIVE_HARDWARE',
      returnPickupDate: 'Tomorrow, between 09:00 - 12:00',
      carrierPickupCode: 'EABAY-REV-99120',
      qrReturnBarcode: '||| 77219-RET-ZA |||',
      inspectionStatus: 'PENDING_COURIER_PICKUP',
      greenCarbonOffsetKg: 3.4,
      createdAt: Date.now() - 86400000
    }
  ];

  private tradeInQuotes: CircularTradeInQuote[] = [
    {
      id: 'trade_9941',
      deviceCategory: 'SMARTPHONE',
      brandModel: 'Apple iPhone 14 Pro Max (256GB Deep Purple)',
      condition: 'GOOD_MINOR_SCRATCHES',
      estimatedTradeInValue: 11500,
      ecoCreditsBonus: 500,
      currency: 'R',
      recyclingPartner: 'CircularTech Africa Refurbishment Hub',
      status: 'VALUATION_ESTIMATED',
      createdAt: Date.now() - 172800000
    }
  ];

  private franchiseBranches: FranchiseStoreBranch[] = [
    {
      id: 'branch_sandton_01',
      brandName: 'Mama Put African Soul Kitchen',
      branchName: 'Sandton City Flagship #01',
      operatorPartnerName: 'Kofi & Nia Ventures (Pty) Ltd',
      city: 'Johannesburg, ZA',
      dailyGrossRevenue: 48950,
      orderCountToday: 312,
      healthInspectionScore: 98,
      royaltyRatePercent: 5.5,
      royaltyDueToday: 2692.25,
      complianceStatus: 'FULLY_COMPLIANT'
    },
    {
      id: 'branch_rosebank_02',
      brandName: 'Mama Put African Soul Kitchen',
      branchName: 'Rosebank Mall Bistro #02',
      operatorPartnerName: 'Sipho Zulu Franchises',
      city: 'Johannesburg, ZA',
      dailyGrossRevenue: 34200,
      orderCountToday: 228,
      healthInspectionScore: 94,
      royaltyRatePercent: 5.5,
      royaltyDueToday: 1881.00,
      complianceStatus: 'COMMISSARY_REORDER_REQUIRED'
    },
    {
      id: 'branch_capetown_03',
      brandName: 'Mama Put African Soul Kitchen',
      branchName: 'V&A Waterfront Seafront #03',
      operatorPartnerName: 'Cape Peninsula Culinary Group',
      city: 'Cape Town, ZA',
      dailyGrossRevenue: 62400,
      orderCountToday: 419,
      healthInspectionScore: 99,
      royaltyRatePercent: 5.5,
      royaltyDueToday: 3432.00,
      complianceStatus: 'FULLY_COMPLIANT'
    }
  ];

  private commissaryItems: CentralCommissarySupplyItem[] = [
    {
      id: 'comm_sauce_jollof',
      ingredientName: 'Signature Mama Put Jollof Reduction Paste (20L Pail)',
      category: 'SAUCE_BASES',
      bulkUnit: '20L Tub',
      stockLevelUnits: 45,
      minimumReserveThreshold: 20,
      unitCost: 850,
      autoReorderEnabled: true,
      nextScheduledDelivery: 'Wednesday 06:00'
    },
    {
      id: 'comm_protein_suya',
      ingredientName: 'Prime Spiced Beef Suya Skewer Packs (50 Strips)',
      category: 'MARINATED_PROTEINS',
      bulkUnit: 'Box of 50',
      stockLevelUnits: 12,
      minimumReserveThreshold: 25,
      unitCost: 1100,
      autoReorderEnabled: true,
      nextScheduledDelivery: 'Tomorrow 05:30'
    },
    {
      id: 'comm_eco_pack',
      ingredientName: '100% Sugarcane Biodegradable Clamshells (Case of 500)',
      category: 'PACKAGING_BOXES',
      bulkUnit: 'Case 500',
      stockLevelUnits: 88,
      minimumReserveThreshold: 30,
      unitCost: 650,
      autoReorderEnabled: true,
      nextScheduledDelivery: 'Friday 08:00'
    }
  ];

  // ================= P56 Methods =================
  getFlightMissions(): AutonomousFlightMission[] {
    return [...this.missions];
  }

  getLandingPads(): GeofencedLandingPad[] {
    return [...this.landingPads];
  }

  dispatchDroneMission(params: {
    vehicleType: AutonomousFlightMission['vehicleType'];
    destinationPadId: string;
    payloadWeightKg: number;
  }): AutonomousFlightMission {
    const pad = this.landingPads.find(p => p.id === params.destinationPadId) || this.landingPads[0];
    const newMission: AutonomousFlightMission = {
      id: `mission_${Date.now()}`,
      vehicleId: params.vehicleType === 'OCTOCOPTER_DRONE' ? 'EABAY-OCTO-14' : params.vehicleType === 'GROUND_ROVER_ROBOT' ? 'EABAY-ROV-08' : 'EABAY-VTOL-02',
      vehicleName: params.vehicleType === 'OCTOCOPTER_DRONE' ? 'Falcon-X Heavy Lift Drone' : params.vehicleType === 'GROUND_ROVER_ROBOT' ? 'Urban Scout Rover' : 'Aerolink VTOL Intercity Express',
      vehicleType: params.vehicleType,
      batteryLevelPercent: 100,
      status: 'AIRBORNE',
      currentAltitudeMeters: params.vehicleType === 'GROUND_ROVER_ROBOT' ? 0 : 85,
      groundSpeedKmh: params.vehicleType === 'GROUND_ROVER_ROBOT' ? 18 : 65,
      originHubName: 'EABAY Central Aerodrome & Depo',
      destinationPadId: pad.id,
      destinationPadLabel: pad.name,
      coordinates: { latitude: -26.1150, longitude: 28.0500 },
      payloadWeightKg: params.payloadWeightKg,
      weatherRiskScore: 8,
      etaMinutes: 6,
      safetyLockPin: Math.floor(1000 + Math.random() * 9000).toString(),
      dispatchedAt: Date.now()
    };
    this.missions.unshift(newMission);
    return newMission;
  }

  abortFlightMission(id: string): AutonomousFlightMission | undefined {
    const mission = this.missions.find(m => m.id === id);
    if (mission) {
      mission.status = 'ABORTED';
      mission.groundSpeedKmh = 0;
      mission.currentAltitudeMeters = 0;
    }
    return mission;
  }

  // ================= P57 Methods =================
  getColdChainConsignments(): ColdChainConsignment[] {
    return [...this.consignments];
  }

  verifyPrescription(consignmentId: string, doctorLicenseNumber: string): ColdChainConsignment | undefined {
    const c = this.consignments.find(item => item.id === consignmentId);
    if (c) {
      c.status = 'VERIFIED_ACTIVE';
      c.doctorLicenseNumber = doctorLicenseNumber;
    }
    return c;
  }

  logTemperatureReading(consignmentId: string, newTempCelsius: number): ColdChainConsignment | undefined {
    const c = this.consignments.find(item => item.id === consignmentId);
    if (c) {
      c.currentTempCelsius = newTempCelsius;
      if (newTempCelsius < c.minAllowedTempCelsius || newTempCelsius > c.maxAllowedTempCelsius) {
        c.temperatureBreachCount += 1;
      }
    }
    return c;
  }

  breakTamperSealAndDeliver(consignmentId: string): boolean {
    const c = this.consignments.find(item => item.id === consignmentId);
    if (c) {
      c.isTamperSealIntact = false;
      c.status = 'DISPENSED';
      return true;
    }
    return false;
  }

  // ================= P58 Methods =================
  getAvailableEvents(): LiveEventPass[] {
    return [...this.liveEvents];
  }

  bookEventPass(params: {
    eventTitle: string;
    category: LiveEventPass['category'];
    venueName: string;
    venueCity: string;
    eventDate: string;
    tier: LiveEventPass['tier'];
    section: string;
    row: string;
    seatNumber: string;
    ticketPrice: number;
    currency: string;
  }): LiveEventPass {
    const newPass: LiveEventPass = {
      id: `pass_${Date.now()}`,
      eventTitle: params.eventTitle,
      category: params.category,
      venueName: params.venueName,
      venueCity: params.venueCity,
      eventDate: params.eventDate,
      tier: params.tier,
      section: params.section,
      row: params.row,
      seatNumber: params.seatNumber,
      ticketPrice: params.ticketPrice,
      currency: params.currency,
      antiScalpingRotatingToken: `TKN-${Math.floor(100000 + Math.random() * 900000)}-ROT9`,
      qrRefreshSeconds: 15,
      inSeatConcessionEligible: true,
      isRedeemed: false
    };
    this.liveEvents.unshift(newPass);
    return newPass;
  }

  getConcessionOrders(): InSeatConcessionOrder[] {
    return [...this.concessionOrders];
  }

  orderInSeatConcession(params: {
    eventPassId: string;
    seatLocation: string;
    items: { itemName: string; qty: number; price: number }[];
    totalPrice: number;
    currency: string;
  }): InSeatConcessionOrder {
    const order: InSeatConcessionOrder = {
      id: `concession_${Date.now()}`,
      eventPassId: params.eventPassId,
      seatLocation: params.seatLocation,
      items: params.items,
      totalPrice: params.totalPrice,
      currency: params.currency,
      status: 'PREPARING_AT_CONCOURSE',
      runnerName: 'Mandla K. (In-Seat VIP Concourse Expediter)',
      orderedAt: Date.now()
    };
    this.concessionOrders.unshift(order);
    return order;
  }

  // ================= P59 Methods =================
  getReverseLogisticsReturns(): ReverseLogisticsReturn[] {
    return [...this.returnOrders];
  }

  scheduleReturnPickup(params: {
    orderNumber: string;
    itemTitle: string;
    originalPrice: number;
    reason: ReverseLogisticsReturn['reason'];
    returnPickupDate: string;
    currency?: string;
  }): ReverseLogisticsReturn {
    const newReturn: ReverseLogisticsReturn = {
      id: `ret_${Date.now()}`,
      orderNumber: params.orderNumber,
      itemTitle: params.itemTitle,
      originalPrice: params.originalPrice,
      refundAmount: params.originalPrice,
      currency: params.currency || 'R',
      reason: params.reason,
      returnPickupDate: params.returnPickupDate,
      carrierPickupCode: `EABAY-REV-${Math.floor(10000 + Math.random() * 90000)}`,
      qrReturnBarcode: `||| ${params.orderNumber}-AUTO-RET |||`,
      inspectionStatus: 'PENDING_COURIER_PICKUP',
      greenCarbonOffsetKg: 2.8,
      createdAt: Date.now()
    };
    this.returnOrders.unshift(newReturn);
    return newReturn;
  }

  getTradeInQuotes(): CircularTradeInQuote[] {
    return [...this.tradeInQuotes];
  }

  requestTradeInValuation(params: {
    deviceCategory: CircularTradeInQuote['deviceCategory'];
    brandModel: string;
    condition: CircularTradeInQuote['condition'];
    currency?: string;
  }): CircularTradeInQuote {
    let baseValuation = 5000;
    if (params.deviceCategory === 'SMARTPHONE') baseValuation = 7500;
    if (params.deviceCategory === 'LAPTOP') baseValuation = 12000;
    if (params.deviceCategory === 'SMARTWATCH') baseValuation = 3200;
    if (params.deviceCategory === 'TABLET') baseValuation = 6000;
    if (params.deviceCategory === 'AUDIO_HEADPHONES') baseValuation = 2400;

    let multiplier = 1.0;
    if (params.condition === 'LIKE_NEW_MINT') multiplier = 1.25;
    if (params.condition === 'GOOD_MINOR_SCRATCHES') multiplier = 1.0;
    if (params.condition === 'WORKING_CRACKED_SCREEN') multiplier = 0.55;
    if (params.condition === 'FAULTY_SCRAP') multiplier = 0.25;

    const estimatedValue = Math.round(baseValuation * multiplier);
    const quote: CircularTradeInQuote = {
      id: `trade_${Date.now()}`,
      deviceCategory: params.deviceCategory,
      brandModel: params.brandModel,
      condition: params.condition,
      estimatedTradeInValue: estimatedValue,
      ecoCreditsBonus: Math.round(estimatedValue * 0.08),
      currency: params.currency || 'R',
      recyclingPartner: 'CircularTech Africa Refurbishment Hub',
      status: 'VALUATION_ESTIMATED',
      createdAt: Date.now()
    };
    this.tradeInQuotes.unshift(quote);
    return quote;
  }

  acceptTradeInAndCreditWallet(quoteId: string): CircularTradeInQuote | undefined {
    const q = this.tradeInQuotes.find(item => item.id === quoteId);
    if (q) {
      q.status = 'E_CREDITS_DEPOSITED';
    }
    return q;
  }

  // ================= P60 Methods =================
  getFranchiseBranches(): FranchiseStoreBranch[] {
    return [...this.franchiseBranches];
  }

  settleRoyaltyPayout(branchId: string): FranchiseStoreBranch | undefined {
    const b = this.franchiseBranches.find(item => item.id === branchId);
    if (b) {
      b.royaltyDueToday = 0;
      b.complianceStatus = 'FULLY_COMPLIANT';
    }
    return b;
  }

  getCommissaryItems(): CentralCommissarySupplyItem[] {
    return [...this.commissaryItems];
  }

  triggerCommissaryReorder(itemId: string, additionalUnits: number): CentralCommissarySupplyItem | undefined {
    const item = this.commissaryItems.find(i => i.id === itemId);
    if (item) {
      item.stockLevelUnits += additionalUnits;
    }
    return item;
  }
}

export const advancedEcosystemService = new AdvancedEcosystemService();
