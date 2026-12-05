import {
  QuantumEntangledCourierTelemetry,
  CryoBiodiversitySeedVault,
  HyperloopPneumaticTransitPod,
  SolarReflectanceBioCanopyDome,
  QuantumHeritageTasteCapsule
} from '../../types';

// ==========================================
// INITIAL DATA FOR PHASES 116–120
// Explicitly linked to Important Places & Signature Restaurants
// ==========================================

export const INITIAL_QUANTUM_COURIERS: QuantumEntangledCourierTelemetry[] = [
  {
    id: 'q-tele-001',
    orderId: 'ORD-ET-78901',
    recipientImportantPlace: 'Addis Spice (Bole Road)',
    dispatchHub: 'Sub-Orbital Stratospheric Port Alpha',
    entangledPairId: 'ENT-PAIR-99824-A',
    quantumStateFidelityPct: 99.98,
    bellStatePolarizationAngleDeg: 45.02,
    transitPhase: 'SPATIAL_COLLAPSE_IN_TRANSIT',
    targetArrivalCountdownSeconds: 24,
    thermalPreservationKelvin: 342.15, // 69 deg C
    zeroDecoherenceVerified: true,
  },
  {
    id: 'q-tele-002',
    orderId: 'ORD-SA-66521',
    recipientImportantPlace: 'Cape Town Grill (V&A Waterfront)',
    dispatchHub: 'Atlantic Abyssal Deep Vault 3',
    entangledPairId: 'ENT-PAIR-77412-B',
    quantumStateFidelityPct: 99.85,
    bellStatePolarizationAngleDeg: 89.94,
    transitPhase: 'LOCAL_CONTAINMENT_LOCKED',
    targetArrivalCountdownSeconds: 8,
    thermalPreservationKelvin: 350.25,
    zeroDecoherenceVerified: true,
  },
  {
    id: 'q-tele-003',
    orderId: 'ORD-KE-33104',
    recipientImportantPlace: 'Nairobi Beans (Westlands Hub)',
    dispatchHub: 'Great Rift Microclimate Biosphere',
    entangledPairId: 'ENT-PAIR-44109-K',
    quantumStateFidelityPct: 99.92,
    bellStatePolarizationAngleDeg: 12.35,
    transitPhase: 'DELIVERY_VERIFIED',
    targetArrivalCountdownSeconds: 0,
    thermalPreservationKelvin: 363.15, // 90 deg C fresh pour
    zeroDecoherenceVerified: true,
  },
  {
    id: 'q-tele-004',
    orderId: 'ORD-GL-11002',
    recipientImportantPlace: 'Global Burger (Downtown Square)',
    dispatchHub: 'Central Urban Pneumatic Accelerator',
    entangledPairId: 'ENT-PAIR-11002-Z',
    quantumStateFidelityPct: 99.79,
    bellStatePolarizationAngleDeg: 180.11,
    transitPhase: 'ENTANGLEMENT_PREP',
    targetArrivalCountdownSeconds: 52,
    thermalPreservationKelvin: 345.5,
    zeroDecoherenceVerified: true,
  }
];

export const INITIAL_CRYO_VAULTS: CryoBiodiversitySeedVault[] = [
  {
    id: 'seed-vault-001',
    facilityName: 'Simien Mountains Sub-Zero Heirloom Enclave',
    geographicalZone: 'Ethiopian Highlands (4,200m ASL)',
    linkedImportantPlace: 'Addis Spice',
    cryoNitrogenTankStatus: 'OPTIMAL',
    vaultTemperatureKelvin: 77.2, // Liquid Nitrogen range
    heirloomSpeciesCount: 4280,
    indigenousCropHeritagePurityPct: 99.97,
    permafrostDepthMeters: 140,
    activeGerminationTrial: {
      cropName: 'Ancient Magna Teff & High-Altitude Berbere Chilis',
      germinationRatePct: 98.4,
      daysInCryoStasis: 7300,
      expectedHarvestYieldKg: 12400
    },
    radiationShieldIntegrityPct: 100.0,
  },
  {
    id: 'seed-vault-002',
    facilityName: 'Table Mountain Cape Floral Cryo-Sanctuary',
    geographicalZone: 'Cape Floral Kingdom Sub-Basement',
    linkedImportantPlace: 'Cape Town Grill',
    cryoNitrogenTankStatus: 'OPTIMAL',
    vaultTemperatureKelvin: 76.8,
    heirloomSpeciesCount: 6890,
    indigenousCropHeritagePurityPct: 99.91,
    permafrostDepthMeters: 85,
    activeGerminationTrial: {
      cropName: 'Heirloom Rooibos & Wild Coastal Protea Seasoning',
      germinationRatePct: 97.2,
      daysInCryoStasis: 5475,
      expectedHarvestYieldKg: 8500
    },
    radiationShieldIntegrityPct: 99.8,
  },
  {
    id: 'seed-vault-003',
    facilityName: 'Mount Kenya Volcanic Heritage Soil & Seed Preserve',
    geographicalZone: 'Equatorial Alpine Permafrost Zone',
    linkedImportantPlace: 'Nairobi Beans',
    cryoNitrogenTankStatus: 'OPTIMAL',
    vaultTemperatureKelvin: 77.0,
    heirloomSpeciesCount: 3740,
    indigenousCropHeritagePurityPct: 99.95,
    permafrostDepthMeters: 110,
    activeGerminationTrial: {
      cropName: 'SL-28 Pre-Industrial Arabica Gene-Line',
      germinationRatePct: 99.1,
      daysInCryoStasis: 10950,
      expectedHarvestYieldKg: 4200
    },
    radiationShieldIntegrityPct: 100.0,
  }
];

export const INITIAL_HYPERLOOP_PODS: HyperloopPneumaticTransitPod[] = [
  {
    id: 'loop-pod-001',
    tubeRouteName: 'Great Rift Vacuum Arterial Loop A',
    originHub: 'Sub-Orbital Stratospheric Port',
    destinationImportantPlace: 'Addis Spice (Terminal 1)',
    currentVelocityKmh: 1120,
    maxVelocityKmh: 1250,
    tubeVacuumPressureMillibar: 0.12,
    magneticLevitationGapMm: 18.5,
    activeDishesInTransit: [
      {
        dishName: 'Doro Wot with 7-Grain Injera',
        portionCount: 4,
        inertialDampenerStabilizationPct: 99.99,
        servingTemperatureCelsius: 72.5
      },
      {
        dishName: 'Kitfo Special with Kocho',
        portionCount: 2,
        inertialDampenerStabilizationPct: 100.0,
        servingTemperatureCelsius: 64.0
      }
    ],
    capsuleIntegrityStatus: 'LEVITATING_CRUISE',
  },
  {
    id: 'loop-pod-002',
    tubeRouteName: 'Southern Ocean Trans-Coastal Hyper-Tube',
    originHub: 'Deep Sea Geothermal Vault 4',
    destinationImportantPlace: 'Cape Town Grill (Waterfront Station)',
    currentVelocityKmh: 980,
    maxVelocityKmh: 1200,
    tubeVacuumPressureMillibar: 0.18,
    magneticLevitationGapMm: 17.2,
    activeDishesInTransit: [
      {
        dishName: 'Karoo Lamb Chops Braai Style',
        portionCount: 3,
        inertialDampenerStabilizationPct: 99.95,
        servingTemperatureCelsius: 75.0
      }
    ],
    capsuleIntegrityStatus: 'ACCELERATING',
  },
  {
    id: 'loop-pod-003',
    tubeRouteName: 'Equatorial Express Pneumatic Corridor',
    originHub: 'Mount Kenya Highland Greenhouses',
    destinationImportantPlace: 'Nairobi Beans (Express Tube Gate)',
    currentVelocityKmh: 340,
    maxVelocityKmh: 1050,
    tubeVacuumPressureMillibar: 0.22,
    magneticLevitationGapMm: 16.8,
    activeDishesInTransit: [
      {
        dishName: 'Fresh Peaberry Micro-Batch Pour',
        portionCount: 6,
        inertialDampenerStabilizationPct: 99.99,
        servingTemperatureCelsius: 88.5
      }
    ],
    capsuleIntegrityStatus: 'DECELERATING_DOCK',
  }
];

export const INITIAL_BIO_CANOPY_DOMES: SolarReflectanceBioCanopyDome[] = [
  {
    id: 'canopy-001',
    canopyLocation: 'Entoto Ridge Bio-Canopy',
    associatedImportantPlace: 'Addis Spice',
    totalCanopyAreaSqKm: 142.5,
    albedoReflectanceCoefficient: 0.88,
    microclimateTempDeltaCelsius: -4.8,
    soilMoistureRetentionPct: 94.2,
    activeBioShieldModes: ['SOLAR_DIFFUSION', 'DROUGHT_SHIELD', 'POLLINATOR_CORRIDOR'],
    photosyntheticEfficiencyPct: 96.5,
    netNegativeCarbonTonsPerDay: 480.2,
    communityHarvestAvailableKg: 18500,
  },
  {
    id: 'canopy-002',
    canopyLocation: 'Table Mountain Biosphere Membrane',
    associatedImportantPlace: 'Cape Town Grill',
    totalCanopyAreaSqKm: 98.4,
    albedoReflectanceCoefficient: 0.84,
    microclimateTempDeltaCelsius: -3.5,
    soilMoistureRetentionPct: 91.8,
    activeBioShieldModes: ['SOLAR_DIFFUSION', 'NATIVE_HABITAT_LOCK'],
    photosyntheticEfficiencyPct: 94.8,
    netNegativeCarbonTonsPerDay: 320.0,
    communityHarvestAvailableKg: 14200,
  },
  {
    id: 'canopy-003',
    canopyLocation: 'Karura Microclimate Canopy',
    associatedImportantPlace: 'Nairobi Beans',
    totalCanopyAreaSqKm: 115.0,
    albedoReflectanceCoefficient: 0.91,
    microclimateTempDeltaCelsius: -5.2,
    soilMoistureRetentionPct: 97.4,
    activeBioShieldModes: ['SOLAR_DIFFUSION', 'DROUGHT_SHIELD', 'POLLINATOR_CORRIDOR', 'NATIVE_HABITAT_LOCK'],
    photosyntheticEfficiencyPct: 98.1,
    netNegativeCarbonTonsPerDay: 540.8,
    communityHarvestAvailableKg: 22100,
  }
];

export const INITIAL_TASTE_CAPSULES: QuantumHeritageTasteCapsule[] = [
  {
    id: 'capsule-001',
    recipeName: 'Royal Emperor Tibs & Fermented Honey Tej Blend',
    culturalOriginRegion: 'Horn of Africa (12th Century Dynasty)',
    curatorImportantPlace: 'Addis Spice',
    quantumTasteSignatureHash: '0x99F4A7BC001EABAY',
    molecularScentCompoundsCount: 840,
    archivedDateIso: '2026-10-14T08:00:00Z',
    preservationFidelityPct: 99.99,
    audioSensoryOralHistoryUrl: 'oral-history-addis.mp3',
    timelessTasteVector: {
      umami: 96,
      sweetness: 42,
      acidity: 55,
      salinity: 60,
      spiciness: 88,
      aromaVolatiles: 98
    },
    restorationStatus: 'COMMUNITY_SHARED',
  },
  {
    id: 'capsule-002',
    recipeName: 'Heritage Cape Dutch Bobotie with Sweet Geelrys',
    culturalOriginRegion: 'Cape Peninsula (17th Century Maritime)',
    curatorImportantPlace: 'Cape Town Grill',
    quantumTasteSignatureHash: '0x88B2C4DE002EABAY',
    molecularScentCompoundsCount: 720,
    archivedDateIso: '2026-10-14T08:00:00Z',
    preservationFidelityPct: 99.95,
    audioSensoryOralHistoryUrl: 'oral-history-capetown.mp3',
    timelessTasteVector: {
      umami: 88,
      sweetness: 65,
      acidity: 48,
      salinity: 58,
      spiciness: 52,
      aromaVolatiles: 91
    },
    restorationStatus: 'SYNTHESIS_VERIFIED',
  },
  {
    id: 'capsule-003',
    recipeName: 'Pre-Colonial Mount Kenya Spiced Arrowroot & Roasted Grain Brew',
    culturalOriginRegion: 'Central Rift Highlands (Pre-1800)',
    curatorImportantPlace: 'Nairobi Beans',
    quantumTasteSignatureHash: '0x77D1E9FA003EABAY',
    molecularScentCompoundsCount: 650,
    archivedDateIso: '2026-10-14T08:00:00Z',
    preservationFidelityPct: 99.98,
    audioSensoryOralHistoryUrl: 'oral-history-nairobi.mp3',
    timelessTasteVector: {
      umami: 75,
      sweetness: 50,
      acidity: 62,
      salinity: 40,
      spiciness: 45,
      aromaVolatiles: 94
    },
    restorationStatus: 'COMMUNITY_SHARED',
  }
];
