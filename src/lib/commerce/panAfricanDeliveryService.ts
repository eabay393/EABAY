import {
  PanAfricanMultiModalCourierFleet,
  USSDOfflineMeshRelayStation,
  CrossBorderEscrowSettlementEngine,
  SolarColdChainLockerHub,
  PrecisionSkyHighwayCorridor
} from '../../types';

// ==========================================
// INITIAL DATA FOR PHASES 126–130
// Powering Pan-African Delivery Superiority (Beyond Uber/Glovo)
// Anchored Directly to Key African Cities & Important Places
// ==========================================

export const INITIAL_AFRICAN_FLEETS: PanAfricanMultiModalCourierFleet[] = [
  {
    id: 'fleet-addis-001',
    fleetHubName: 'Bole-Mercato Hyper-Dispatch SuperHub',
    regionalCountryCorridor: 'Ethiopia (Addis Ababa - Dire Dawa - Hawassa)',
    anchoredImportantPlace: 'Addis Spice (Bole & Mercato)',
    activeTransportModes: ['EV_BODA_BODA', 'SOLAR_BAJAJ_TUKTUK', 'ELECTRIC_CARGO_VAN', 'VTOL_LOGISTICS_DRONE'],
    availableCouriersCount: 480,
    activeDispatchedDeliveriesCount: 312,
    averageDeliveryMinutes: 14.5,
    fuelCarbonSavedKgPerDay: 2850,
    offlineSmsMeshDispatchEnabled: true,
    hubReadinessStatus: 'DISPATCHING_OPTIMAL',
  },
  {
    id: 'fleet-nairobi-002',
    fleetHubName: 'Westlands-Kilimani Pan-African Express Fleet',
    regionalCountryCorridor: 'Kenya (Nairobi - Mombasa - Nakuru Express)',
    anchoredImportantPlace: 'Nairobi Beans (Westlands Hub)',
    activeTransportModes: ['EV_BODA_BODA', 'SOLAR_BAJAJ_TUKTUK', 'VTOL_LOGISTICS_DRONE'],
    availableCouriersCount: 650,
    activeDispatchedDeliveriesCount: 420,
    averageDeliveryMinutes: 12.8,
    fuelCarbonSavedKgPerDay: 3900,
    offlineSmsMeshDispatchEnabled: true,
    hubReadinessStatus: 'HIGH_DEMAND_SURGE',
  },
  {
    id: 'fleet-capetown-003',
    fleetHubName: 'Waterfront & Atlantic Seaboard Precision Fleet',
    regionalCountryCorridor: 'South Africa (Cape Town - Johannesburg - Durban)',
    anchoredImportantPlace: 'Cape Town Grill (V&A Waterfront)',
    activeTransportModes: ['ELECTRIC_CARGO_VAN', 'EV_BODA_BODA', 'VTOL_LOGISTICS_DRONE'],
    availableCouriersCount: 520,
    activeDispatchedDeliveriesCount: 290,
    averageDeliveryMinutes: 16.0,
    fuelCarbonSavedKgPerDay: 4100,
    offlineSmsMeshDispatchEnabled: true,
    hubReadinessStatus: 'DISPATCHING_OPTIMAL',
  }
];

export const INITIAL_USSD_RELAYS: USSDOfflineMeshRelayStation[] = [
  {
    id: 'ussd-001',
    stationName: 'Horn of Africa Offline USSD Mesh Gateway',
    telecomCarriersIntegrated: ['Ethio Telecom 5G/4G', 'Telebirr Core API', 'Safaricom Ethiopia'],
    connectedImportantPlace: 'Addis Spice',
    ussdShortCodeDial: '*998*1# EABAY',
    smsOrderProtocolLatencySeconds: 1.2,
    meshCoverageRadiusKm: 65,
    dailyOfflineOrdersProcessed: 18450,
    zeroInternetSyncSuccessRatePct: 99.98,
    batteryBackupSolarHours: 72,
    stationOperationalStatus: 'ACTIVE_MESH_RELAY',
  },
  {
    id: 'ussd-002',
    stationName: 'East African Cross-Operator M-Pesa Offline Mesh',
    telecomCarriersIntegrated: ['Safaricom M-Pesa', 'Airtel Money', 'MTN Mobile Money'],
    connectedImportantPlace: 'Nairobi Beans',
    ussdShortCodeDial: '*998*2# EABAY',
    smsOrderProtocolLatencySeconds: 0.8,
    meshCoverageRadiusKm: 80,
    dailyOfflineOrdersProcessed: 29800,
    zeroInternetSyncSuccessRatePct: 100.0,
    batteryBackupSolarHours: 96,
    stationOperationalStatus: 'HIGH_USSD_TRAFFIC',
  },
  {
    id: 'ussd-003',
    stationName: 'Southern African Rapid SMS & USSD Clearing Gateway',
    telecomCarriersIntegrated: ['Vodacom SA', 'MTN South Africa', 'Telkom Mobile', 'FNB Pay'],
    connectedImportantPlace: 'Cape Town Grill',
    ussdShortCodeDial: '*134*998# EABAY',
    smsOrderProtocolLatencySeconds: 1.0,
    meshCoverageRadiusKm: 70,
    dailyOfflineOrdersProcessed: 14200,
    zeroInternetSyncSuccessRatePct: 99.94,
    batteryBackupSolarHours: 60,
    stationOperationalStatus: 'ACTIVE_MESH_RELAY',
  }
];

export const INITIAL_CROSS_BORDER_ESCROWS: CrossBorderEscrowSettlementEngine[] = [
  {
    id: 'escrow-001',
    settlementPairId: 'ETB_KES_ZAR_UGX',
    clearingGatewayName: 'Pan-African AfCFTA Real-Time Instant Payment Switch',
    associatedImportantPlace: 'Addis Spice & Bole Merchants',
    supportedCurrencies: ['ETB', 'KES', 'ZAR', 'UGX', 'NGN', 'USD', 'EUR'],
    instantSettlementSpeedSeconds: 1.8,
    escrowDisputeRatePct: 0.02,
    dailyCrossBorderVolumeUsd: 4850000,
    zeroFxSpreadGuarantee: true,
    centralBankAfCFTAComplianceScorePct: 99.9,
    settlementEngineStatus: 'INSTANT_LIQUIDITY_OPEN',
  },
  {
    id: 'escrow-002',
    settlementPairId: 'KES_TZS_RWF_ZAR',
    clearingGatewayName: 'East African Community High-Velocity Commerce Clearing',
    associatedImportantPlace: 'Nairobi Beans & Regional Roasters',
    supportedCurrencies: ['KES', 'TZS', 'RWF', 'UGX', 'ETB', 'USD'],
    instantSettlementSpeedSeconds: 1.2,
    escrowDisputeRatePct: 0.01,
    dailyCrossBorderVolumeUsd: 6200000,
    zeroFxSpreadGuarantee: true,
    centralBankAfCFTAComplianceScorePct: 100.0,
    settlementEngineStatus: 'INSTANT_LIQUIDITY_OPEN',
  },
  {
    id: 'escrow-003',
    settlementPairId: 'ZAR_NAD_BWP_MZN',
    clearingGatewayName: 'SADC Multi-Currency Instant Wholesale Bridge',
    associatedImportantPlace: 'Cape Town Grill & Maritime Provisions',
    supportedCurrencies: ['ZAR', 'BWP', 'NAD', 'USD', 'EUR'],
    instantSettlementSpeedSeconds: 2.1,
    escrowDisputeRatePct: 0.03,
    dailyCrossBorderVolumeUsd: 8400000,
    zeroFxSpreadGuarantee: true,
    centralBankAfCFTAComplianceScorePct: 99.8,
    settlementEngineStatus: 'INSTANT_LIQUIDITY_OPEN',
  }
];

export const INITIAL_COLD_LOCKERS: SolarColdChainLockerHub[] = [
  {
    id: 'locker-001',
    hubName: 'Addis Meskel Square Solar Cold Locker Pod',
    urbanZone: 'Addis Ababa Central Commercial Hub',
    partnerImportantPlace: 'Addis Spice',
    totalTemperatureControlledCompartments: 120,
    occupiedCompartmentsCount: 84,
    compartmentTemperatureRangeCelsius: {
      min: 2.0,
      max: 6.0
    },
    solarBatteryAutonomyHours: 48,
    directFromFarmerBatchActive: {
      produceName: 'Fresh Organic Highlands Spices & Berbere Pods',
      farmerName: 'Debre Zeit Agricultural Cooperative',
      harvestTimeIso: '2026-10-14T05:00:00Z',
      freshnessPurityGrade: 'GRADE_A_ORGANIC',
      availableKilos: 1450
    },
    lockerAccessMethod: 'QR_ONE_TAP',
  },
  {
    id: 'locker-002',
    hubName: 'Nairobi Westlands Fresh Harvest Locker Enclave',
    urbanZone: 'Westlands Commercial Corridor',
    partnerImportantPlace: 'Nairobi Beans',
    totalTemperatureControlledCompartments: 160,
    occupiedCompartmentsCount: 112,
    compartmentTemperatureRangeCelsius: {
      min: 1.5,
      max: 4.5
    },
    solarBatteryAutonomyHours: 64,
    directFromFarmerBatchActive: {
      produceName: 'Direct-Trade Mount Kenya Arabica & Alpine Avocados',
      farmerName: 'Nyeri Smallholder Coffee Society',
      harvestTimeIso: '2026-10-14T04:30:00Z',
      freshnessPurityGrade: 'EXPORT_PREMIUM',
      availableKilos: 2200
    },
    lockerAccessMethod: 'USSD_OTP_PASSCODE',
  },
  {
    id: 'locker-003',
    hubName: 'Cape Town V&A Waterfront Cold Pantry Station',
    urbanZone: 'Atlantic Maritime Hub',
    partnerImportantPlace: 'Cape Town Grill',
    totalTemperatureControlledCompartments: 140,
    occupiedCompartmentsCount: 95,
    compartmentTemperatureRangeCelsius: {
      min: 0.5,
      max: 4.0
    },
    solarBatteryAutonomyHours: 52,
    directFromFarmerBatchActive: {
      produceName: 'Karoo Pasture Farm Cuts & Fresh Atlantic Catch',
      farmerName: 'Overberg Sustainable Farming Union',
      harvestTimeIso: '2026-10-14T06:00:00Z',
      freshnessPurityGrade: 'EXPORT_PREMIUM',
      availableKilos: 1850
    },
    lockerAccessMethod: 'BLE_PROXIMITY',
  }
];

export const INITIAL_SKY_HIGHWAYS: PrecisionSkyHighwayCorridor[] = [
  {
    id: 'skyway-001',
    corridorName: 'Addis High-Altitude Express Sky Corridor Alpha',
    airspaceAltitudeMeters: 120,
    originImportantPlace: 'Addis Spice Dispatch Depot',
    destinationLandingPad: 'Bole SkyPort Rooftop Landing Pad 4',
    activeDronesInFlight: 38,
    maxAirCorridorSpeedKmh: 140,
    windShearResistanceLevel: 9, // gale-force resistant
    realtimeCollisonAvoidanceStatus: 'ACTIVE_RADAR_AI_LOCK',
    parachutedDropAccuracyCentimeters: 4.5,
    completedAutonomousSortiesCount: 42800,
  },
  {
    id: 'skyway-002',
    corridorName: 'Nairobi Tech-Hub High-Speed Drone Artery',
    airspaceAltitudeMeters: 150,
    originImportantPlace: 'Nairobi Beans Dispatch Station',
    destinationLandingPad: 'Kilimani SkyDrop Balcony Receiver 2',
    activeDronesInFlight: 52,
    maxAirCorridorSpeedKmh: 160,
    windShearResistanceLevel: 10,
    realtimeCollisonAvoidanceStatus: 'ACTIVE_RADAR_AI_LOCK',
    parachutedDropAccuracyCentimeters: 3.2,
    completedAutonomousSortiesCount: 61500,
  },
  {
    id: 'skyway-003',
    corridorName: 'Cape Peninsula Coastal Air Delivery Route',
    airspaceAltitudeMeters: 90,
    originImportantPlace: 'Cape Town Grill Kitchen Depot',
    destinationLandingPad: 'Camps Bay Maritime Landing Node',
    activeDronesInFlight: 29,
    maxAirCorridorSpeedKmh: 130,
    windShearResistanceLevel: 10,
    realtimeCollisonAvoidanceStatus: 'SAFE_AIRSPACE_CLEAR',
    parachutedDropAccuracyCentimeters: 5.0,
    completedAutonomousSortiesCount: 38900,
  }
];
