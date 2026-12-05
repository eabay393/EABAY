import { 
  SkyportTerminal, 
  EvtolFlightBooking, 
  MicrogridProsumerNode, 
  VppGridEvent, 
  CryoBioLogisticsDispatch, 
  DigitalProductPassport, 
  SatelliteIoTPacket 
} from '../../types';

class FrontierDeepTechService {
  private skyportsKey = 'eabay_p71_skyports';
  private bookingsKey = 'eabay_p71_bookings';
  private microgridNodesKey = 'eabay_p72_nodes';
  private vppEventsKey = 'eabay_p72_events';
  private cryoDispatchesKey = 'eabay_p73_dispatches';
  private dppPassportsKey = 'eabay_p74_passports';
  private satPacketsKey = 'eabay_p75_packets';

  private listeners: (() => void)[] = [];

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // 1. Skyports
    if (!localStorage.getItem(this.skyportsKey)) {
      const defaultSkyports: SkyportTerminal[] = [
        {
          id: 'SKYPORT-DOWNTOWN-METRO',
          name: 'Apex Horizon Skyport & Vertiport Tower',
          metroArea: 'Downtown Central Sky Deck',
          cityCode: 'METRO-DXB-01',
          elevatedHelipadCount: 6,
          activeEvtolChargers: 8,
          airspaceClearanceStatus: 'CLEAR_ALL_CORRIDORS',
          elevationMeters: 310,
          weatherConditions: { windKnots: 8, visibilityKm: 15, tempC: 24 }
        },
        {
          id: 'SKYPORT-INTL-AIRPORT',
          name: 'Aerotropolis Gate Alpha Vertiport',
          metroArea: 'International Hub Connector',
          cityCode: 'METRO-JFK-04',
          elevatedHelipadCount: 12,
          activeEvtolChargers: 16,
          airspaceClearanceStatus: 'PRIORITY_CORRIDOR_ACTIVE',
          elevationMeters: 45,
          weatherConditions: { windKnots: 12, visibilityKm: 12, tempC: 22 }
        },
        {
          id: 'SKYPORT-COASTAL-RESORT',
          name: 'Azure Marina Rooftop SkyPad',
          metroArea: 'Coastal Island & Yacht Basin',
          cityCode: 'MARINA-COAST-02',
          elevatedHelipadCount: 4,
          activeEvtolChargers: 4,
          airspaceClearanceStatus: 'CLEAR_ALL_CORRIDORS',
          elevationMeters: 180,
          weatherConditions: { windKnots: 14, visibilityKm: 18, tempC: 26 }
        }
      ];
      localStorage.setItem(this.skyportsKey, JSON.stringify(defaultSkyports));
    }

    // eVTOL Bookings
    if (!localStorage.getItem(this.bookingsKey)) {
      const defaultBookings: EvtolFlightBooking[] = [
        {
          id: 'EVTOL-BK-9021',
          bookingRef: 'EVTOL-CORR-ALPHA',
          passengerName: 'Elena Rostova',
          departureSkyportId: 'SKYPORT-DOWNTOWN-METRO',
          arrivalSkyportId: 'SKYPORT-INTL-AIRPORT',
          departureSkyportName: 'Apex Horizon Skyport',
          arrivalSkyportName: 'Aerotropolis Gate Alpha',
          departureTime: '14:30',
          arrivalTime: '14:42',
          durationMinutes: 12,
          aircraftModel: 'Archer Midnight 5-Seater eVTOL',
          flightCorridorCode: 'SKY-V-CORR-09',
          seatNumber: '02A (Panoramic Window)',
          vertiportGate: 'Pad #3',
          luggageWeightKg: 14.5,
          carbonSavedKgVsHelicopter: 38.4,
          priceUsd: 145,
          status: 'BOARDING',
          qrVerificationToken: 'EVTOL-APEX-TOK-98124'
        },
        {
          id: 'EVTOL-BK-9022',
          bookingRef: 'EVTOL-COAST-FLY',
          passengerName: 'Marcus Vance',
          departureSkyportId: 'SKYPORT-INTL-AIRPORT',
          arrivalSkyportId: 'SKYPORT-COASTAL-RESORT',
          departureSkyportName: 'Aerotropolis Gate Alpha',
          arrivalSkyportName: 'Azure Marina Rooftop',
          departureTime: '15:15',
          arrivalTime: '15:31',
          durationMinutes: 16,
          aircraftModel: 'Joby S4 Tilt-Rotor eVTOL',
          flightCorridorCode: 'SKY-V-CORR-14',
          seatNumber: '01B (Co-Pilot View)',
          vertiportGate: 'Pad #1',
          luggageWeightKg: 18.0,
          carbonSavedKgVsHelicopter: 46.2,
          priceUsd: 185,
          status: 'CONFIRMED',
          qrVerificationToken: 'EVTOL-COAST-TOK-77621'
        }
      ];
      localStorage.setItem(this.bookingsKey, JSON.stringify(defaultBookings));
    }

    // 2. Microgrid Prosumer Nodes
    if (!localStorage.getItem(this.microgridNodesKey)) {
      const defaultNodes: MicrogridProsumerNode[] = [
        {
          id: 'NODE-SOLAR-771',
          nodeName: 'Hilltop Villa Solar array + 40kWh LFP',
          ownerName: 'Sarah Jenkins (Prosumer)',
          nodeType: 'RESIDENTIAL_ROOFTOP',
          batteryCapacityKWh: 40,
          currentChargePercent: 92,
          exportPowerKW: 11.4,
          currentTariffPerKWh: 0.28,
          totalEnergyExportedMonthKWh: 1420,
          monthlyRevenueEarnedUsd: 397.60,
          smartInverterStatus: 'GRID_TIED_OPTIMAL'
        },
        {
          id: 'NODE-CANOPY-992',
          nodeName: 'EABAY Logistics Supercenter 2MW Solar Canopy',
          ownerName: 'EABAY Clean Energy Guild',
          nodeType: 'COMMERCIAL_SOLAR_CANOPY',
          batteryCapacityKWh: 500,
          currentChargePercent: 88,
          exportPowerKW: 340.0,
          currentTariffPerKWh: 0.32,
          totalEnergyExportedMonthKWh: 42100,
          monthlyRevenueEarnedUsd: 13472.00,
          smartInverterStatus: 'PEAK_SHAVING_ACTIVE'
        },
        {
          id: 'NODE-BESS-301',
          nodeName: 'Metro Substation Fast-Response Megapack',
          ownerName: 'Community Distributed Utility',
          nodeType: 'INDUSTRIAL_BATTERY_STORAGE',
          batteryCapacityKWh: 1200,
          currentChargePercent: 96,
          exportPowerKW: 750.0,
          currentTariffPerKWh: 0.36,
          totalEnergyExportedMonthKWh: 98400,
          monthlyRevenueEarnedUsd: 35424.00,
          smartInverterStatus: 'GRID_TIED_OPTIMAL'
        }
      ];
      localStorage.setItem(this.microgridNodesKey, JSON.stringify(defaultNodes));
    }

    // VPP Events
    if (!localStorage.getItem(this.vppEventsKey)) {
      const defaultEvents: VppGridEvent[] = [
        {
          id: 'VPP-EVT-108',
          timestamp: 'Just now',
          eventType: 'PEAK_SHAVING',
          gridFrequencyHz: 49.98,
          dispatchTargetKWh: 450,
          stabilizationPayoutRate: 0.44,
          activeDispatchedNodesCount: 148,
          status: 'ACTIVE_DISPATCH'
        },
        {
          id: 'VPP-EVT-107',
          timestamp: '2 hours ago',
          eventType: 'FREQUENCY_RESPONSE',
          gridFrequencyHz: 50.02,
          dispatchTargetKWh: 280,
          stabilizationPayoutRate: 0.39,
          activeDispatchedNodesCount: 92,
          status: 'RESOLVED_STABLE'
        }
      ];
      localStorage.setItem(this.vppEventsKey, JSON.stringify(defaultEvents));
    }

    // 3. Cold-Chain Bio-Logistics Dispatches
    if (!localStorage.getItem(this.cryoDispatchesKey)) {
      const defaultDispatches: CryoBioLogisticsDispatch[] = [
        {
          id: 'CRYO-DISP-001',
          trackingCode: 'CRYO-HEART-TX-901',
          cargoType: 'DONOR_HEART',
          patientCaseId: 'SURGERY-CARDIO-4482',
          originHospital: 'Metro University Cardiac Institute',
          destinationClinic: 'Children & Adult Transplant Pavillion',
          targetTemperatureC: 4.0,
          currentTemperatureC: 4.1,
          shockSensorAlert: false,
          lidTamperSealStatus: 'SEALED_TAMPER_EVIDENT',
          transitMethod: 'EVTOL_EMERGENCY_CORRIDOR',
          priorityLevel: 'CRITICAL_10_MIN_WINDOW',
          biometricHandoffPhysician: 'Dr. Aris Thorne (Chief Surgeon)',
          dispatchedAt: '14:10',
          eta: '14:22 (12 min remaining)'
        },
        {
          id: 'CRYO-DISP-002',
          trackingCode: 'CRYO-STEM-LN2-884',
          cargoType: 'BONE_MARROW_STEM_CELLS',
          patientCaseId: 'ONCOLOGY-ALLOGENEIC-71',
          originHospital: 'National Cryo BioBank',
          destinationClinic: 'Regional Oncology Research Center',
          targetTemperatureC: -196.0,
          currentTemperatureC: -195.8,
          shockSensorAlert: false,
          lidTamperSealStatus: 'SEALED_TAMPER_EVIDENT',
          transitMethod: 'DRONE_DIRECT_MEDIC',
          priorityLevel: 'URGENT_1_HOUR',
          biometricHandoffPhysician: 'Dr. Nadia Chen',
          dispatchedAt: '13:45',
          eta: '14:35 (25 min remaining)'
        },
        {
          id: 'CRYO-DISP-003',
          trackingCode: 'CRYO-PLASMA-RARE-120',
          cargoType: 'RARE_PLASMA_SERUM',
          patientCaseId: 'TRAUMA-EMERGENCY-903',
          originHospital: 'Red Cross Central Bioservices',
          destinationClinic: 'St. Jude Metropolitan ER',
          targetTemperatureC: -20.0,
          currentTemperatureC: -19.9,
          shockSensorAlert: false,
          lidTamperSealStatus: 'VERIFIED_AT_AIRLOCK',
          transitMethod: 'AMBULANCE_RAPID_LANE',
          priorityLevel: 'STANDARD_COLD_RUN',
          biometricHandoffPhysician: 'Dr. Lucas Vance',
          dispatchedAt: '13:00',
          eta: 'Delivered / Cleared'
        }
      ];
      localStorage.setItem(this.cryoDispatchesKey, JSON.stringify(defaultDispatches));
    }

    // 4. Digital Product Passports (DPP)
    if (!localStorage.getItem(this.dppPassportsKey)) {
      const defaultPassports: DigitalProductPassport[] = [
        {
          id: 'DPP-ATELIER-01',
          rfidChipUid: 'NFC-EABAY-DPP-7721849',
          brandName: 'Maison EABAY Circular Atelier',
          garmentTitle: 'Zero-Waste Modular Trench Coat (Weatherproof Alpaca & Recycled Poly)',
          category: 'HAUTE_COUTURE',
          fiberComposition: {
            organicCottonPct: 45,
            recycledPolymerPct: 40,
            traceableMulberrySilkPct: 15
          },
          manufacturingOrigin: 'Biella, Italy (100% Hydro-powered Mill)',
          carbonFootprintKg: 4.8,
          waterSavedLiters: 3200,
          repairWarrantyActive: true,
          ownershipHistoryCount: 1,
          currentResaleValuationUsd: 890,
          authenticitySignatureHash: '0x88f4b23c9a1d94f2910c2834bba7e21',
          dppQrCode: 'DPP-EABAY-HAUTE-01'
        },
        {
          id: 'DPP-DENIM-02',
          rfidChipUid: 'NFC-EABAY-DPP-9034112',
          brandName: 'RegenSelvedge Denim Works',
          garmentTitle: 'Closed-Loop Circular 14oz Raw Denim Jean',
          category: 'CIRCULAR_DENIM',
          fiberComposition: {
            organicCottonPct: 80,
            recycledPolymerPct: 20,
            traceableMulberrySilkPct: 0
          },
          manufacturingOrigin: 'Kojima, Okayama (Rainwater Closed-Loop Dyeing)',
          carbonFootprintKg: 2.1,
          waterSavedLiters: 6500,
          repairWarrantyActive: true,
          ownershipHistoryCount: 2,
          currentResaleValuationUsd: 260,
          authenticitySignatureHash: '0x49c10ef9231aa49210984dd002ef149',
          dppQrCode: 'DPP-EABAY-DENIM-02'
        },
        {
          id: 'DPP-SHELL-03',
          rfidChipUid: 'NFC-EABAY-DPP-5542890',
          brandName: 'ArcticShield Tech Outerwear',
          garmentTitle: 'Graphene-Infused High-Altitude Expedition Parka',
          category: 'TECHNICAL_OUTERWEAR',
          fiberComposition: {
            organicCottonPct: 10,
            recycledPolymerPct: 85,
            traceableMulberrySilkPct: 5
          },
          manufacturingOrigin: 'Vancouver, BC (Certified Fair Wage Workshop)',
          carbonFootprintKg: 6.2,
          waterSavedLiters: 1800,
          repairWarrantyActive: true,
          ownershipHistoryCount: 1,
          currentResaleValuationUsd: 650,
          authenticitySignatureHash: '0xaa32fd90123cb4981109923bbfae890',
          dppQrCode: 'DPP-EABAY-SHELL-03'
        }
      ];
      localStorage.setItem(this.dppPassportsKey, JSON.stringify(defaultPassports));
    }

    // 5. Space-Ground Satellite IoT Packets
    if (!localStorage.getItem(this.satPacketsKey)) {
      const defaultPackets: SatelliteIoTPacket[] = [
        {
          id: 'SAT-IOT-001',
          beaconId: 'LEO-BCN-STAR-99',
          assetName: 'Oceanic Container Ship "Maersk Arcturus"',
          vesselOrContainerType: 'CONTAINER_VESSEL',
          satelliteConstellation: 'STARLINK_DIRECT_CELL',
          coordinates: { lat: 24.512, lng: -45.182 },
          batteryPercent: 98,
          pingTimestamp: 'Just now (4 sec ago)',
          oceanicZone: 'Mid-Atlantic Trade Corridor (Zone 4)',
          signalStrengthDbm: -68,
          emergencySosStatus: 'NORMAL_PING',
          temperatureC: 18.2
        },
        {
          id: 'SAT-IOT-002',
          beaconId: 'LEO-BCN-IRID-42',
          assetName: 'Svalbard Arctic Cryo-Telemetry Buoy #7',
          vesselOrContainerType: 'ARCTIC_RESEARCH_BUOY',
          satelliteConstellation: 'IRIDIUM_NEXT',
          coordinates: { lat: 78.223, lng: 15.646 },
          batteryPercent: 84,
          pingTimestamp: '2 min ago',
          oceanicZone: 'Arctic Ocean Drift Ice Sector',
          signalStrengthDbm: -74,
          emergencySosStatus: 'NORMAL_PING',
          temperatureC: -16.4
        },
        {
          id: 'SAT-IOT-003',
          beaconId: 'LEO-BCN-ONEW-15',
          assetName: 'North Sea Offshore Wind Turbine Array B-04',
          vesselOrContainerType: 'OFFSHORE_WIND_TURBINE',
          satelliteConstellation: 'ONEWEB_LEO',
          coordinates: { lat: 55.819, lng: 3.201 },
          batteryPercent: 100,
          pingTimestamp: '1 min ago',
          oceanicZone: 'Dogger Bank Offshore Grid',
          signalStrengthDbm: -62,
          emergencySosStatus: 'NORMAL_PING',
          temperatureC: 11.5
        }
      ];
      localStorage.setItem(this.satPacketsKey, JSON.stringify(defaultPackets));
    }
  }

  public subscribe(callback: () => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  // --- 1. eVTOL / UAM ---
  public getSkyports(): SkyportTerminal[] {
    return JSON.parse(localStorage.getItem(this.skyportsKey) || '[]');
  }

  public getEvtolBookings(): EvtolFlightBooking[] {
    return JSON.parse(localStorage.getItem(this.bookingsKey) || '[]');
  }

  public bookEvtolFlight(data: {
    passengerName: string;
    departureSkyportId: string;
    arrivalSkyportId: string;
    luggageWeightKg: number;
    priceUsd: number;
  }): EvtolFlightBooking {
    const skyports = this.getSkyports();
    const fromSkyport = skyports.find(s => s.id === data.departureSkyportId) || skyports[0];
    const toSkyport = skyports.find(s => s.id === data.arrivalSkyportId) || skyports[1];

    const newBooking: EvtolFlightBooking = {
      id: `EVTOL-${Date.now().toString().slice(-6)}`,
      bookingRef: `UAM-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      passengerName: data.passengerName || 'Verified Traveler',
      departureSkyportId: fromSkyport.id,
      arrivalSkyportId: toSkyport.id,
      departureSkyportName: fromSkyport.name,
      arrivalSkyportName: toSkyport.name,
      departureTime: new Date(Date.now() + 20 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      arrivalTime: new Date(Date.now() + 34 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      durationMinutes: 14,
      aircraftModel: 'Midnight Quiet-Acoustic 5-Passenger eVTOL',
      flightCorridorCode: `SKY-CORR-${Math.floor(10 + Math.random() * 80)}`,
      seatNumber: `0${Math.floor(1 + Math.random() * 4)}A (Panoramic Window)`,
      vertiportGate: `Pad #${Math.floor(1 + Math.random() * 4)}`,
      luggageWeightKg: data.luggageWeightKg || 12.0,
      carbonSavedKgVsHelicopter: +(30 + Math.random() * 20).toFixed(1),
      priceUsd: data.priceUsd,
      status: 'CONFIRMED',
      qrVerificationToken: `EVTOL-TOKEN-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
    };

    const bookings = this.getEvtolBookings();
    bookings.unshift(newBooking);
    localStorage.setItem(this.bookingsKey, JSON.stringify(bookings));
    this.notify();
    return newBooking;
  }

  // --- 2. Microgrid & VPP ---
  public getMicrogridNodes(): MicrogridProsumerNode[] {
    return JSON.parse(localStorage.getItem(this.microgridNodesKey) || '[]');
  }

  public getVppEvents(): VppGridEvent[] {
    return JSON.parse(localStorage.getItem(this.vppEventsKey) || '[]');
  }

  public triggerVppStabilizationEvent(targetKWh: number = 350): VppGridEvent {
    const newEvent: VppGridEvent = {
      id: `VPP-EVT-${Date.now().toString().slice(-4)}`,
      timestamp: 'Just now',
      eventType: 'PEAK_SHAVING',
      gridFrequencyHz: +(49.95 + Math.random() * 0.08).toFixed(2),
      dispatchTargetKWh: targetKWh,
      stabilizationPayoutRate: +(0.40 + Math.random() * 0.15).toFixed(2),
      activeDispatchedNodesCount: Math.floor(120 + Math.random() * 50),
      status: 'ACTIVE_DISPATCH'
    };

    const events = this.getVppEvents();
    events.unshift(newEvent);
    localStorage.setItem(this.vppEventsKey, JSON.stringify(events));

    // Also simulate node exports increment
    const nodes = this.getMicrogridNodes();
    nodes.forEach(n => {
      n.exportPowerKW = +(n.exportPowerKW * 1.15).toFixed(1);
      n.monthlyRevenueEarnedUsd = +(n.monthlyRevenueEarnedUsd + 12.5).toFixed(2);
    });
    localStorage.setItem(this.microgridNodesKey, JSON.stringify(nodes));

    this.notify();
    return newEvent;
  }

  // --- 3. Cold-Chain Bio-Logistics ---
  public getCryoDispatches(): CryoBioLogisticsDispatch[] {
    return JSON.parse(localStorage.getItem(this.cryoDispatchesKey) || '[]');
  }

  public dispatchBioSpecimen(data: {
    cargoType: 'DONOR_HEART' | 'BONE_MARROW_STEM_CELLS' | 'RARE_PLASMA_SERUM' | 'CRYO_GENE_THERAPY';
    targetTemp: number;
    destinationClinic: string;
    transitMethod: 'AMBULANCE_RAPID_LANE' | 'DRONE_DIRECT_MEDIC' | 'EVTOL_EMERGENCY_CORRIDOR';
  }): CryoBioLogisticsDispatch {
    const newDispatch: CryoBioLogisticsDispatch = {
      id: `CRYO-${Date.now().toString().slice(-6)}`,
      trackingCode: `BIO-CRYO-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
      cargoType: data.cargoType,
      patientCaseId: `CASE-TX-${Math.floor(1000 + Math.random() * 9000)}`,
      originHospital: 'Metropolitan Central Medical Research Hospital',
      destinationClinic: data.destinationClinic || 'University Heart & Organ Center',
      targetTemperatureC: data.targetTemp,
      currentTemperatureC: data.targetTemp + (Math.random() > 0.5 ? 0.1 : -0.1),
      shockSensorAlert: false,
      lidTamperSealStatus: 'SEALED_TAMPER_EVIDENT',
      transitMethod: data.transitMethod,
      priorityLevel: 'CRITICAL_10_MIN_WINDOW',
      biometricHandoffPhysician: 'Dr. Katherine Sterling, MD',
      dispatchedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      eta: 'In Flight - 11 mins remaining'
    };

    const dispatches = this.getCryoDispatches();
    dispatches.unshift(newDispatch);
    localStorage.setItem(this.cryoDispatchesKey, JSON.stringify(dispatches));
    this.notify();
    return newDispatch;
  }

  public verifyAirlockTamperSeal(id: string) {
    const dispatches = this.getCryoDispatches();
    const item = dispatches.find(d => d.id === id);
    if (item) {
      item.lidTamperSealStatus = 'VERIFIED_AT_AIRLOCK';
      localStorage.setItem(this.cryoDispatchesKey, JSON.stringify(dispatches));
      this.notify();
    }
  }

  // --- 4. Digital Product Passport (DPP) ---
  public getDppPassports(): DigitalProductPassport[] {
    return JSON.parse(localStorage.getItem(this.dppPassportsKey) || '[]');
  }

  public registerDppGarment(data: {
    brandName: string;
    garmentTitle: string;
    category: 'HAUTE_COUTURE' | 'TECHNICAL_OUTERWEAR' | 'CIRCULAR_DENIM';
    organicCottonPct: number;
    recycledPolyPct: number;
    origin: string;
    resaleValuation: number;
  }): DigitalProductPassport {
    const newPassport: DigitalProductPassport = {
      id: `DPP-${Date.now().toString().slice(-6)}`,
      rfidChipUid: `NFC-EABAY-${Math.floor(1000000 + Math.random() * 9000000)}`,
      brandName: data.brandName,
      garmentTitle: data.garmentTitle,
      category: data.category,
      fiberComposition: {
        organicCottonPct: data.organicCottonPct,
        recycledPolymerPct: data.recycledPolyPct,
        traceableMulberrySilkPct: Math.max(0, 100 - (data.organicCottonPct + data.recycledPolyPct))
      },
      manufacturingOrigin: data.origin,
      carbonFootprintKg: +(2.5 + Math.random() * 4).toFixed(1),
      waterSavedLiters: Math.floor(2000 + Math.random() * 5000),
      repairWarrantyActive: true,
      ownershipHistoryCount: 1,
      currentResaleValuationUsd: data.resaleValuation,
      authenticitySignatureHash: `0x${Math.random().toString(16).substring(2, 34)}`,
      dppQrCode: `DPP-QR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
    };

    const passports = this.getDppPassports();
    passports.unshift(newPassport);
    localStorage.setItem(this.dppPassportsKey, JSON.stringify(passports));
    this.notify();
    return newPassport;
  }

  // --- 5. Satellite IoT ---
  public getSatellitePackets(): SatelliteIoTPacket[] {
    return JSON.parse(localStorage.getItem(this.satPacketsKey) || '[]');
  }

  public sendSatelliteEmergencySos(id: string) {
    const packets = this.getSatellitePackets();
    const target = packets.find(p => p.id === id);
    if (target) {
      target.emergencySosStatus = target.emergencySosStatus === 'SOS_ACTIVE_RESCUE_NOTIFIED' 
        ? 'NORMAL_PING' 
        : 'SOS_ACTIVE_RESCUE_NOTIFIED';
      target.pingTimestamp = 'Emergency Packet Uplinked Just Now';
      localStorage.setItem(this.satPacketsKey, JSON.stringify(packets));
      this.notify();
    }
  }

  public triggerSatelliteUplinkPing(): SatelliteIoTPacket {
    const packets = this.getSatellitePackets();
    const newPacket: SatelliteIoTPacket = {
      id: `SAT-IOT-${Date.now().toString().slice(-4)}`,
      beaconId: `LEO-BCN-STAR-${Math.floor(10 + Math.random() * 90)}`,
      assetName: 'Solar Autonomous Surface Drone "Proteus-02"',
      vesselOrContainerType: 'OFFSHORE_WIND_TURBINE',
      satelliteConstellation: 'STARLINK_DIRECT_CELL',
      coordinates: { 
        lat: +(10 + Math.random() * 60).toFixed(3), 
        lng: +(-120 + Math.random() * 180).toFixed(3) 
      },
      batteryPercent: 99,
      pingTimestamp: 'Just now (direct to LEO satellite)',
      oceanicZone: 'Pacific Equatorial Transect',
      signalStrengthDbm: -64,
      emergencySosStatus: 'NORMAL_PING',
      temperatureC: 21.4
    };

    packets.unshift(newPacket);
    localStorage.setItem(this.satPacketsKey, JSON.stringify(packets));
    this.notify();
    return newPacket;
  }
}

export const frontierDeepTechService = new FrontierDeepTechService();
