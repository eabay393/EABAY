import { 
  EVBatterySwapStation, 
  EVCourierTelemetry, 
  DarkStoreMicroHub, 
  DarkStoreOrderJob, 
  DarkStoreInventoryItem, 
  TelehealthConsultation, 
  DigitalPrescription, 
  VerifiedHomePro, 
  HomeServiceBooking, 
  ZKBiometricCredential, 
  SecurityAccessAuditLog 
} from '../../types';

class GlobalInfraService {
  // P61: EV Fleet & Battery Swapping Stations
  private swapStations: EVBatterySwapStation[] = [
    {
      id: 'swap_station_central',
      name: 'VoltGrid Metro Hub #01',
      locationName: 'Sandton City Central Logistics Terminal',
      totalSlots: 24,
      availableChargedPacks: 19,
      chargingVoltageKW: 120,
      waitTimeMinutes: 2,
      pricePerSwap: 45.0,
      status: 'OPTIMAL',
      reservedByCurrentUser: false
    },
    {
      id: 'swap_station_rosebank',
      name: 'VoltGrid EcoDock #04',
      locationName: 'Rosebank Rapid Transit & Courier Bay',
      totalSlots: 16,
      availableChargedPacks: 11,
      chargingVoltageKW: 90,
      waitTimeMinutes: 3,
      pricePerSwap: 40.0,
      status: 'OPTIMAL',
      reservedByCurrentUser: false
    },
    {
      id: 'swap_station_midrand',
      name: 'VoltGrid Highway SuperNode #09',
      locationName: 'Midrand Distribution Corridor',
      totalSlots: 32,
      availableChargedPacks: 4,
      chargingVoltageKW: 150,
      waitTimeMinutes: 6,
      pricePerSwap: 50.0,
      status: 'BUSY',
      reservedByCurrentUser: false
    }
  ];

  private courierTelemetry: EVCourierTelemetry = {
    courierId: 'rider_ev_884',
    vehiclePlate: 'EABAY-EV-7729',
    batterySoCPercent: 24,
    batterySoHPercent: 98,
    rangeRemainingKm: 28,
    carbonSavedKg: 412.5,
    swapStatus: 'READY'
  };

  // P62: Dark Store Micro-Hubs & Robotics
  private darkStoreHubs: DarkStoreMicroHub[] = [
    {
      id: 'ds_hub_sandton',
      name: 'EABAY Flash Store Alpha',
      zoneName: 'Sandton CBD & Morningside',
      targetDeliveryTimeMins: 10,
      activeAMRRobots: 6,
      queueLength: 3,
      ordersPackedToday: 482,
      pickingAccuracyRate: 99.85
    },
    {
      id: 'ds_hub_rosebank',
      name: 'EABAY Flash Store Beta',
      zoneName: 'Rosebank & Houghton North',
      targetDeliveryTimeMins: 12,
      activeAMRRobots: 4,
      queueLength: 2,
      ordersPackedToday: 329,
      pickingAccuracyRate: 99.72
    }
  ];

  private darkStoreJobs: DarkStoreOrderJob[] = [
    {
      id: 'JOB-9021',
      customerName: 'Sarah Jenkins',
      itemsCount: 5,
      totalWeightKg: 2.4,
      status: 'ROBOT_PICKING',
      slaCountdownSec: 135,
      assignedRobotId: 'AMR-Bot-04',
      basketSummary: 'Fresh Almond Milk, Sourdough, Organic Eggs, Cold Brew (2x)'
    },
    {
      id: 'JOB-9022',
      customerName: 'Kagiso M.',
      itemsCount: 3,
      totalWeightKg: 1.1,
      status: 'QUEUED',
      slaCountdownSec: 240,
      assignedRobotId: 'AMR-Bot-02',
      basketSummary: 'Avocado Bag, Sparkling Water 6pk, Dark Chocolate'
    },
    {
      id: 'JOB-9023',
      customerName: 'Liam Chen',
      itemsCount: 4,
      totalWeightKg: 1.8,
      status: 'BARCODE_VERIFIED',
      slaCountdownSec: 45,
      assignedRobotId: 'AMR-Bot-01',
      basketSummary: 'Baby Spinach, Greek Yoghurt, Honey, Oat Bars'
    }
  ];

  private darkStoreInventory: DarkStoreInventoryItem[] = [
    {
      id: 'inv_1',
      sku: 'EAB-PRD-01',
      name: 'Hydroponic English Spinach 250g',
      category: 'FRESH_PRODUCE',
      stockLevel: 42,
      minAlertLevel: 15,
      shelfBinLocation: 'BAY-A-03-R2'
    },
    {
      id: 'inv_2',
      sku: 'EAB-DRY-09',
      name: 'Organic Barista Oat Milk 1L',
      category: 'DAIRY_BEVERAGE',
      stockLevel: 18,
      minAlertLevel: 20,
      shelfBinLocation: 'BAY-B-11-R1'
    },
    {
      id: 'inv_3',
      sku: 'EAB-BAK-04',
      name: 'Artisan Stoneground Sourdough',
      category: 'BAKERY_PANTRY',
      stockLevel: 25,
      minAlertLevel: 10,
      shelfBinLocation: 'BAY-C-02-R4'
    },
    {
      id: 'inv_4',
      sku: 'EAB-MED-02',
      name: 'Rapid Electrolyte Hydration Pack',
      category: 'PHARMACY_ESSENTIALS',
      stockLevel: 65,
      minAlertLevel: 25,
      shelfBinLocation: 'BAY-D-01-R1'
    }
  ];

  // P63: Telehealth & Virtual Doctor Consults
  private consults: TelehealthConsultation[] = [
    {
      id: 'MED-771',
      patientName: 'Alex Mercer',
      patientAge: 34,
      doctorName: 'Dr. Thandiwe Khumalo (MBChB, FCFP)',
      specialty: 'GENERAL_PRACTICE',
      status: 'WAITING_ROOM',
      symptomsSummary: 'Persistent dry cough, mild bronchospasm, seasonal pollen allergy triage',
      urgencyLevel: 'ROUTINE',
      fee: 280.0
    },
    {
      id: 'MED-772',
      patientName: 'Liam (Child, 5yo)',
      patientAge: 5,
      doctorName: 'Dr. Jean-Pierre Venter (Pediatric Specialist)',
      specialty: 'PEDIATRICS',
      status: 'IN_CONSULT',
      symptomsSummary: 'Low-grade fever post-earache, appetite check',
      urgencyLevel: 'ELEVATED',
      fee: 350.0
    }
  ];

  private prescriptions: DigitalPrescription[] = [
    {
      id: 'RX-9921',
      consultId: 'MED-771',
      patientName: 'Alex Mercer',
      doctorLicenseNo: 'HPCSA-MP-089421',
      medicationName: 'Budesonide Turbuhaler 200mcg + Levocetirizine 5mg',
      dosageInstruction: '1 inhalation twice daily morning and evening; 1 tablet nightly for 10 days',
      refillsAllowed: 2,
      coldChainRequired: false,
      fulfillmentStatus: 'DISPATCHED_TO_PHARMACY',
      createdAt: Date.now() - 3600000
    },
    {
      id: 'RX-9922',
      consultId: 'MED-770',
      patientName: 'Grace Dube',
      doctorLicenseNo: 'HPCSA-MP-065112',
      medicationName: 'Insulin Glargine SoloStar Pen 100 U/mL (Cold-Chain 2-8°C)',
      dosageInstruction: 'Inject 18 units subcutaneously once daily at bedtime',
      refillsAllowed: 3,
      coldChainRequired: true,
      fulfillmentStatus: 'OUT_FOR_DELIVERY',
      createdAt: Date.now() - 7200000
    }
  ];

  // P64: Hyperlocal Home Services & Verified Pros
  private verifiedPros: VerifiedHomePro[] = [
    {
      id: 'pro_elec_1',
      name: 'Mandla Sithole',
      trade: 'ELECTRICIAN',
      rating: 4.96,
      jobsCompleted: 342,
      hourlyRate: 380,
      backgroundVerified: true,
      responseTimeMins: 25,
      badge: 'Master Wireman Certified (ECA SA)',
      availableNow: true
    },
    {
      id: 'pro_plumb_2',
      name: 'David Van Der Merwe',
      trade: 'PLUMBING',
      rating: 4.92,
      jobsCompleted: 418,
      hourlyRate: 350,
      backgroundVerified: true,
      responseTimeMins: 30,
      badge: 'IOPSA Licensed Plumber & Leak Specialist',
      availableNow: true
    },
    {
      id: 'pro_clean_3',
      name: 'Nomvula Cleaning Crew',
      trade: 'DEEP_CLEANING',
      rating: 4.98,
      jobsCompleted: 620,
      hourlyRate: 260,
      backgroundVerified: true,
      responseTimeMins: 45,
      badge: 'Eco-Friendly Hospital Grade Sanitization',
      availableNow: true
    },
    {
      id: 'pro_hvac_4',
      name: 'Kabelo HVAC Engineering',
      trade: 'AC_HVAC',
      rating: 4.89,
      jobsCompleted: 215,
      hourlyRate: 420,
      backgroundVerified: true,
      responseTimeMins: 40,
      badge: 'SARACCA Inverter & Heat Pump Specialist',
      availableNow: false
    }
  ];

  private homeBookings: HomeServiceBooking[] = [
    {
      id: 'BOOK-5501',
      serviceName: 'Emergency Breaker & Inverter Bypass Check',
      proId: 'pro_elec_1',
      proName: 'Mandla Sithole',
      trade: 'ELECTRICIAN',
      scheduledTime: 'Today, 14:30',
      status: 'PRO_EN_ROUTE',
      escrowAmount: 450.0,
      guaranteeCovered: true
    },
    {
      id: 'BOOK-5502',
      serviceName: 'High-Pressure Drain Clearing & Valve Sealing',
      proId: 'pro_plumb_2',
      proName: 'David Van Der Merwe',
      trade: 'PLUMBING',
      scheduledTime: 'Tomorrow, 09:00',
      status: 'REQUESTED',
      escrowAmount: 380.0,
      guaranteeCovered: true
    }
  ];

  // P65: Zero-Knowledge Identity & Biometric Passport (ZK-KYC)
  private zkCredentials: ZKBiometricCredential[] = [
    {
      id: 'ZK-CRED-8891',
      userType: 'COURIER_PARTNER',
      holderName: 'Sipho Zulu',
      verificationLevel: 'ZK_L3_BIOMETRIC_ENCLAVE',
      livenessCheckScore: 99.4,
      didHash: 'did:eabay:zk:9a7f3e1b0c848d2e8b61c390fa412',
      antiSpoofVerified: true,
      fraudRiskScore: 2.1,
      issuedAt: new Date(Date.now() - 86400000 * 12).toLocaleDateString(),
      status: 'VERIFIED_ACTIVE'
    },
    {
      id: 'ZK-CRED-8892',
      userType: 'MERCHANT_PRINCIPAL',
      holderName: 'Elena Rostova (Gourmet Deli Group)',
      verificationLevel: 'ZK_L3_BIOMETRIC_ENCLAVE',
      livenessCheckScore: 98.9,
      didHash: 'did:eabay:zk:4f1a9c3d7e5200b651f89bc21389e',
      antiSpoofVerified: true,
      fraudRiskScore: 1.8,
      issuedAt: new Date(Date.now() - 86400000 * 25).toLocaleDateString(),
      status: 'VERIFIED_ACTIVE'
    }
  ];

  private auditLogs: SecurityAccessAuditLog[] = [
    {
      id: 'LOG-7701',
      credentialId: 'ZK-CRED-8891',
      action: 'RESTRICTED_MED_DISPATCH',
      status: 'APPROVED',
      timestamp: '10 mins ago',
      ipGeoLocation: 'Sandton SkyHub Node (-26.107, 28.056)'
    },
    {
      id: 'LOG-7702',
      credentialId: 'ZK-CRED-8892',
      action: 'HIGH_VALUE_ESCROW_RELEASE',
      status: 'APPROVED',
      timestamp: '42 mins ago',
      ipGeoLocation: 'Rosebank Merchant Vault Node (-26.146, 28.043)'
    }
  ];

  // ==========================================
  // P61 METHODS
  // ==========================================
  getSwapStations(): EVBatterySwapStation[] {
    return [...this.swapStations];
  }

  getCourierTelemetry(): EVCourierTelemetry {
    return { ...this.courierTelemetry };
  }

  reserveSwapSlot(stationId: string): boolean {
    const station = this.swapStations.find(s => s.id === stationId);
    if (!station || station.availableChargedPacks <= 0) return false;
    station.reservedByCurrentUser = true;
    station.availableChargedPacks -= 1;
    this.courierTelemetry.swapStatus = 'RESERVED';
    return true;
  }

  executeQuickBatterySwap(stationId: string): { success: boolean; newSoC: number } {
    const station = this.swapStations.find(s => s.id === stationId);
    if (!station) return { success: false, newSoC: this.courierTelemetry.batterySoCPercent };
    this.courierTelemetry.batterySoCPercent = 100;
    this.courierTelemetry.rangeRemainingKm = 145;
    this.courierTelemetry.swapStatus = 'READY';
    station.reservedByCurrentUser = false;
    this.courierTelemetry.carbonSavedKg = +(this.courierTelemetry.carbonSavedKg + 8.4).toFixed(1);
    return { success: true, newSoC: 100 };
  }

  // ==========================================
  // P62 METHODS
  // ==========================================
  getDarkStoreHubs(): DarkStoreMicroHub[] {
    return [...this.darkStoreHubs];
  }

  getDarkStoreJobs(): DarkStoreOrderJob[] {
    return [...this.darkStoreJobs];
  }

  getDarkStoreInventory(): DarkStoreInventoryItem[] {
    return [...this.darkStoreInventory];
  }

  advanceJobStatus(jobId: string): DarkStoreOrderJob | null {
    const job = this.darkStoreJobs.find(j => j.id === jobId);
    if (!job) return null;
    if (job.status === 'QUEUED') {
      job.status = 'ROBOT_PICKING';
      job.slaCountdownSec = 120;
    } else if (job.status === 'ROBOT_PICKING') {
      job.status = 'BARCODE_VERIFIED';
      job.slaCountdownSec = 40;
    } else if (job.status === 'BARCODE_VERIFIED') {
      job.status = 'DISPATCHED_TO_RIDER';
      job.slaCountdownSec = 0;
    }
    return { ...job };
  }

  restockDarkStoreItem(itemId: string, addQty: number = 25): boolean {
    const item = this.darkStoreInventory.find(i => i.id === itemId);
    if (!item) return false;
    item.stockLevel += addQty;
    return true;
  }

  // ==========================================
  // P63 METHODS
  // ==========================================
  getConsultations(): TelehealthConsultation[] {
    return [...this.consults];
  }

  getPrescriptions(): DigitalPrescription[] {
    return [...this.prescriptions];
  }

  bookConsultation(patientName: string, specialty: TelehealthConsultation['specialty'], symptoms: string): TelehealthConsultation {
    const newConsult: TelehealthConsultation = {
      id: `MED-${Math.floor(100 + Math.random() * 900)}`,
      patientName,
      patientAge: 32,
      doctorName: specialty === 'PEDIATRICS' ? 'Dr. J.P. Venter (Pediatrics)' : specialty === 'DERMATOLOGY' ? 'Dr. Priya Naidoo (Derm)' : specialty === 'VETERINARY' ? 'Dr. Johan Botha (DVM)' : 'Dr. Thandiwe Khumalo (GP)',
      specialty,
      status: 'WAITING_ROOM',
      symptomsSummary: symptoms,
      urgencyLevel: 'ROUTINE',
      fee: specialty === 'PEDIATRICS' ? 350 : 280,
      consultationRoomUrl: 'https://telehealth.eabay.internal/room/' + Math.random().toString(36).substring(7)
    };
    this.consults.unshift(newConsult);
    return newConsult;
  }

  issuePrescriptionFromConsult(consultId: string, medicationName: string, dosageInstruction: string, coldChain: boolean): DigitalPrescription {
    const consult = this.consults.find(c => c.id === consultId);
    if (consult) consult.status = 'COMPLETED';
    const newRx: DigitalPrescription = {
      id: `RX-${Math.floor(1000 + Math.random() * 9000)}`,
      consultId,
      patientName: consult?.patientName || 'Patient',
      doctorLicenseNo: 'HPCSA-MP-089421',
      medicationName,
      dosageInstruction,
      refillsAllowed: 2,
      coldChainRequired: coldChain,
      fulfillmentStatus: 'GENERATED',
      createdAt: Date.now()
    };
    this.prescriptions.unshift(newRx);
    return newRx;
  }

  dispatchRxToPharmacy(rxId: string): boolean {
    const rx = this.prescriptions.find(r => r.id === rxId);
    if (!rx) return false;
    rx.fulfillmentStatus = 'OUT_FOR_DELIVERY';
    return true;
  }

  // ==========================================
  // P64 METHODS
  // ==========================================
  getVerifiedPros(): VerifiedHomePro[] {
    return [...this.verifiedPros];
  }

  getBookings(): HomeServiceBooking[] {
    return [...this.homeBookings];
  }

  bookHomeService(proId: string, serviceTitle: string, escrowAmount: number): HomeServiceBooking {
    const pro = this.verifiedPros.find(p => p.id === proId);
    const newBooking: HomeServiceBooking = {
      id: `BOOK-${Math.floor(5000 + Math.random() * 5000)}`,
      serviceName: serviceTitle,
      proId,
      proName: pro ? pro.name : 'Verified Pro',
      trade: pro ? pro.trade : 'GENERAL_REPAIR',
      scheduledTime: 'Immediate Dispatch (30m ETA)',
      status: 'PRO_EN_ROUTE',
      escrowAmount,
      guaranteeCovered: true
    };
    this.homeBookings.unshift(newBooking);
    return newBooking;
  }

  releaseBookingEscrow(bookingId: string): boolean {
    const b = this.homeBookings.find(x => x.id === bookingId);
    if (!b) return false;
    b.status = 'COMPLETED';
    return true;
  }

  // ==========================================
  // P65 METHODS
  // ==========================================
  getZKCredentials(): ZKBiometricCredential[] {
    return [...this.zkCredentials];
  }

  getSecurityAuditLogs(): SecurityAccessAuditLog[] {
    return [...this.auditLogs];
  }

  performZKBiometricScan(holderName: string, role: ZKBiometricCredential['userType']): ZKBiometricCredential {
    const newCred: ZKBiometricCredential = {
      id: `ZK-CRED-${Math.floor(1000 + Math.random() * 9000)}`,
      userType: role,
      holderName,
      verificationLevel: 'ZK_L3_BIOMETRIC_ENCLAVE',
      livenessCheckScore: +(98.5 + Math.random() * 1.4).toFixed(1),
      didHash: `did:eabay:zk:${Math.random().toString(36).substring(2, 14)}${Math.random().toString(36).substring(2, 14)}`,
      antiSpoofVerified: true,
      fraudRiskScore: +(1.2 + Math.random() * 1.5).toFixed(1),
      issuedAt: 'Just Now',
      status: 'VERIFIED_ACTIVE'
    };
    this.zkCredentials.unshift(newCred);

    this.auditLogs.unshift({
      id: `LOG-${Math.floor(7000 + Math.random() * 3000)}`,
      credentialId: newCred.id,
      action: 'HIGH_VALUE_ESCROW_RELEASE',
      status: 'APPROVED',
      timestamp: 'Just now',
      ipGeoLocation: 'Enclave Hardware Key 0x48f2a'
    });

    return newCred;
  }
}

export const globalInfraService = new GlobalInfraService();
