import {
  HolographicTableReservation,
  VolumetricDiningFeed,
  NeuralSynapseProfile,
  NeuroGastronomyAromaSession,
  GeothermalHydrothermalVault,
  StratosphericAirshipSkyPort,
  MolecularCuisineReplicator
} from '../../types';

// ==========================================
// PHASE 111: Holographic Spatial Table Reservation & Volumetric Dining Feeds (Important Places)
// ==========================================
export const INITIAL_HOLO_RESERVATIONS: HolographicTableReservation[] = [
  {
    id: 'holo-res-101',
    restaurantId: 'rest-001',
    restaurantName: 'Addis Spice (Olympia Square)',
    tableNumber: 'Table T-07 (Atrium Panoramic)',
    seatingZone: 'ATRIUM_WATERFALL',
    guestCapacity: 6,
    selectedGuestCount: 4,
    reservationTimeSlot: 'Tonight, 19:30 - 21:30',
    spatialCoordinates: { x: 14.2, y: 3.5, z: 8.9 },
    volumetricPreviewModelUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    photogrammetryResolutionMm: 0.8,
    holographicHostGreetingEnabled: true,
    arSightlines3DConfirmed: true,
    signatureDishPreOrdered: 'Imperial Doro Wot & 7-Year Tej',
    depositAmountUsd: 45.0,
    status: 'HOLO_RESERVED'
  },
  {
    id: 'holo-res-102',
    restaurantId: 'rest-002',
    restaurantName: 'Bole Culinary Heights',
    tableNumber: 'Chef Counter VIP #02',
    seatingZone: 'CHEF_COUNTER_VIP',
    guestCapacity: 2,
    selectedGuestCount: 2,
    reservationTimeSlot: 'Tomorrow, 20:00 - 22:00',
    spatialCoordinates: { x: 5.1, y: 1.2, z: 4.0 },
    volumetricPreviewModelUrl: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80',
    photogrammetryResolutionMm: 0.4,
    holographicHostGreetingEnabled: true,
    arSightlines3DConfirmed: true,
    signatureDishPreOrdered: 'Aged Tibs with Organic Rosemary Emulsion',
    depositAmountUsd: 60.0,
    status: 'HOLO_RESERVED'
  },
  {
    id: 'holo-res-103',
    restaurantId: 'rest-003',
    restaurantName: 'Kyoto Celestial Pavilion',
    tableNumber: 'Dome Table D-01',
    seatingZone: 'OBSERVATORY_DOME',
    guestCapacity: 4,
    selectedGuestCount: 2,
    reservationTimeSlot: 'Friday, 18:30 - 20:30',
    spatialCoordinates: { x: 22.8, y: 6.0, z: 12.4 },
    volumetricPreviewModelUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    photogrammetryResolutionMm: 0.5,
    holographicHostGreetingEnabled: false,
    arSightlines3DConfirmed: true,
    signatureDishPreOrdered: 'A5 Wagyu & Winter Truffle Chawanmushi',
    depositAmountUsd: 85.0,
    status: 'PENDING_CONFIRMATION'
  }
];

export const INITIAL_VOLUMETRIC_FEEDS: VolumetricDiningFeed[] = [
  {
    id: 'v-feed-1',
    restaurantId: 'rest-001',
    restaurantName: 'Addis Spice (Important Place #1)',
    chefName: 'Master Chef Abebe',
    dishName: 'Volumetric Searing of Heritage Prime Ribeye Tibs',
    cuisineCategory: 'Ethiopian Gourmet',
    photogrammetryModelUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    voxelDensityMillions: 48.6,
    livePlatingDurationSeconds: 184,
    currentViewerCount: 1420,
    instantTableBookAvailable: true,
    priceUsd: 38.50
  },
  {
    id: 'v-feed-2',
    restaurantId: 'rest-002',
    restaurantName: 'Entoto Sky Bistro (Important Place #2)',
    chefName: 'Chef Semira Kidane',
    dishName: 'Sub-Zero Liquid Nitrogen Honey Wine Sorbet Plating',
    cuisineCategory: 'Molecular Afro-Fusion',
    photogrammetryModelUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    voxelDensityMillions: 62.1,
    livePlatingDurationSeconds: 240,
    currentViewerCount: 2890,
    instantTableBookAvailable: true,
    priceUsd: 42.00
  },
  {
    id: 'v-feed-3',
    restaurantId: 'rest-004',
    restaurantName: 'Le Grand Miroir (Paris Sky)',
    chefName: 'Chef Laurent Delacroix',
    dishName: 'Golden Brioche with Foie-Free Cellular Quenelle',
    cuisineCategory: 'Haute Cuisine',
    photogrammetryModelUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    voxelDensityMillions: 75.4,
    livePlatingDurationSeconds: 310,
    currentViewerCount: 3410,
    instantTableBookAvailable: true,
    priceUsd: 65.00
  }
];

// ==========================================
// PHASE 112: Neural & Biometric Sensory Synapse Flavor Synthesizer
// ==========================================
export const INITIAL_NEURAL_PROFILE: NeuralSynapseProfile = {
  id: 'neuro-usr-001',
  userId: 'usr-vip-99',
  eegBandAlphaRelaxation: 68,
  eegBandBetaFocus: 42,
  eegBandThetaDeepCalm: 74,
  umamiAffinityPct: 88,
  sweetnessSensitivityPct: 35,
  acidCrispnessPreferencePct: 62,
  spicyThresholdScoville: 45000,
  circadianDigestivePacingActive: true,
  bloodGlucoseTargetWindowMgDl: { min: 85, max: 120 },
  synapseScoreNormalized: 94.6,
  recommendedImportantDish: 'Spiced Slow-Braised Lamb with Fermented Teff Crisp',
  recommendedPlaceName: 'Addis Spice (Olympia Square)',
  recommendedPlaceId: 'rest-001'
};

export const INITIAL_AROMA_SESSION: NeuroGastronomyAromaSession = {
  sessionId: 'aroma-sess-88',
  targetSensoryMood: 'CULINARY_EUPHORIA',
  diffusedAromaCompound: 'Beta-Caryophyllene & Wild Cardamom Terpene Blend',
  neuralSyncConfidencePct: 97.4,
  activeBioHarmonicFrequencyHz: 432.0,
  ambientBinauralPacing: true
};

// ==========================================
// PHASE 113: Deep Earth Geothermal & Sub-Oceanic Hydrothermal Food Vaults
// ==========================================
export const INITIAL_FOOD_VAULTS: GeothermalHydrothermalVault[] = [
  {
    id: 'vault-geo-01',
    vaultCode: 'GEO-RIFT-09',
    facilityName: 'Great Rift Sub-Crustal Mineral Food Vault',
    locationRegion: 'Afar Depression Geothermal Field (Ethiopian Rift)',
    depthMeters: 2450,
    thermalGradientCelsius: 168.4,
    mineralEnrichmentIndex: 9.8,
    storedHeirloomCropsCount: 14200,
    heritageCellularStockCount: 3840,
    hydrothermalTurbinePowerKw: 4200,
    geothermalHeatPumpCop: 5.8,
    preservationStatus: 'ACTIVE_GEOCULTURE',
    associatedImportantPlaces: ['Addis Spice', 'Bole Grill', 'Rift Harvest Cooperative']
  },
  {
    id: 'vault-ocean-02',
    vaultCode: 'HYDRO-MARIANA-04',
    facilityName: 'Sub-Oceanic Mariana Hydrothermal Chimney Bioreactor',
    locationRegion: 'Challenger Deep Hydrothermal Ridge',
    depthMeters: 6200,
    thermalGradientCelsius: 320.0,
    mineralEnrichmentIndex: 12.4,
    storedHeirloomCropsCount: 8900,
    heritageCellularStockCount: 5600,
    hydrothermalTurbinePowerKw: 8400,
    geothermalHeatPumpCop: 6.4,
    preservationStatus: 'CRYO_STABILIZED',
    associatedImportantPlaces: ['Kyoto Celestial Pavilion', 'Oceanic Umami Labs']
  },
  {
    id: 'vault-nordic-03',
    vaultCode: 'GEO-ICELAND-12',
    facilityName: 'Reykjanes Basalt Deep Vault & Heritage Seed Sanctuary',
    locationRegion: 'Reykjanes Volcanic Peninsula',
    depthMeters: 1800,
    thermalGradientCelsius: 142.2,
    mineralEnrichmentIndex: 8.9,
    storedHeirloomCropsCount: 22500,
    heritageCellularStockCount: 7100,
    hydrothermalTurbinePowerKw: 3100,
    geothermalHeatPumpCop: 5.2,
    preservationStatus: 'VAULT_SECURE',
    associatedImportantPlaces: ['Reykjavik Arctic Kitchen', 'Global Heritage Grain Vault']
  }
];

// ==========================================
// PHASE 114: Stratospheric High-Altitude Solar Airship Sky-Ports & Sub-Orbital Drop Pods
// ==========================================
export const INITIAL_AIRSHIP_SKYPORTS: StratosphericAirshipSkyPort[] = [
  {
    id: 'airship-sky-01',
    airshipCallsign: 'STRATO-CARAVAN-ALPHA',
    currentAltitudeKm: 21.4,
    solarArrayOutputKw: 680,
    stratosphericWindKmh: 42,
    dockingPayloadCapacityKg: 12500,
    subOrbitalGlidePodsReady: 18,
    activeGlobalDeliveryCorridors: [
      { originCity: 'Addis Ababa (Bole Hub)', destinationCity: 'Dubai Creek Port', flightMinutes: 28, machVelocity: 4.8 },
      { originCity: 'Addis Ababa (Bole Hub)', destinationCity: 'Nairobi Aeropark', flightMinutes: 14, machVelocity: 3.9 },
      { originCity: 'Addis Ababa (Bole Hub)', destinationCity: 'London St. Pancras Sky', flightMinutes: 44, machVelocity: 5.2 }
    ],
    temperatureControlledReentryShield: true,
    dockingStatus: 'STATION_KEEPING'
  },
  {
    id: 'airship-sky-02',
    airshipCallsign: 'AERO-TITAN-PACIFIC',
    currentAltitudeKm: 23.8,
    solarArrayOutputKw: 920,
    stratosphericWindKmh: 36,
    dockingPayloadCapacityKg: 18000,
    subOrbitalGlidePodsReady: 24,
    activeGlobalDeliveryCorridors: [
      { originCity: 'Tokyo Bay Stratoport', destinationCity: 'San Francisco Embarcadero', flightMinutes: 52, machVelocity: 5.6 },
      { originCity: 'Singapore Marina Port', destinationCity: 'Sydney Darling Sky', flightMinutes: 38, machVelocity: 4.9 }
    ],
    temperatureControlledReentryShield: true,
    dockingStatus: 'DISPATCHING_POD'
  }
];

// ==========================================
// PHASE 115: Universal Bio-Synthetic Molecular Cuisine Synthesizer & Nanoscale Replicator
// ==========================================
export const INITIAL_MOLECULAR_REPLICATOR: MolecularCuisineReplicator = {
  id: 'nano-rep-alpha-7',
  replicatorModel: 'EABAY Quantum Molecular Food Synthesizer Q-9000',
  peptideBioMatrixLevelPct: 91.5,
  atomicResolutionNanometers: 0.28,
  activeSynthesizingRecipe: {
    recipeName: '1888 Addis Imperial Banquet Kitfo & Fermented Kocho Tart',
    historicOriginYear: 1888,
    originImportantPlace: 'Addis Spice Heritage Kitchen',
    progressPct: 78,
    etaSeconds: 42,
    nutritionalPurityPct: 99.94,
    zeroCellWasteVerified: true
  },
  aminoAcidCartridges: [
    { compound: 'L-Glutamate (Pure Umami Bio-Matrix)', fillPct: 94, status: 'OPTIMAL' },
    { compound: 'Myoglobin & Heme Iron Complex', fillPct: 88, status: 'OPTIMAL' },
    { compound: 'Omega-3 DHA Lipids (Micro-Algae)', fillPct: 76, status: 'OPTIMAL' },
    { compound: 'Prebiotic Arabinogalactan Fiber', fillPct: 92, status: 'OPTIMAL' },
    { compound: 'Volatile Terpene Aroma Micro-Capsules', fillPct: 64, status: 'OPTIMAL' },
    { compound: 'Golden Peptide Crisp Binder', fillPct: 85, status: 'OPTIMAL' }
  ],
  totalSynthesizedDishes: 18450,
  systemPowerEfficiencyKwPerKg: 1.14
};
