import {
  TectonicResonanceShieldStation,
  AtmosphericNanotubeWaterHarvester,
  SupercriticalGeothermalWellhead,
  OceanKelpBioRefineryPlatform,
  RelativisticGravitationalChronometer
} from '../../types';

// ==========================================
// INITIAL DATA FOR PHASES 121–125
// Anchored directly to Important Places & Signature Restaurants
// ==========================================

export const INITIAL_TECTONIC_STATIONS: TectonicResonanceShieldStation[] = [
  {
    id: 'tectonic-001',
    stationName: 'East African Rift Valley Harmonic Damping Node 1',
    faultLineZone: 'Main Ethiopian Rift (Afar Triple Junction Buffer)',
    shieldedImportantPlace: 'Addis Spice (Bole & Mercato Quarters)',
    harmonicDampingFrequencyHz: 7.83, // Schumann Resonance fundamental
    piezoElectricAbsorptionEfficiencyPct: 99.4,
    tectonicStressIndex: 0.12, // extremely low / damped
    shieldIntegrityPct: 99.8,
    activeDampingStatus: 'SEISMIC_QUIESCENT',
    dissipatedMegaJoules: 8450000,
    surroundingStabilityRadiusKm: 250,
  },
  {
    id: 'tectonic-002',
    stationName: 'Table Mountain Granitic Bedrock Resonance Array',
    faultLineZone: 'South-Western Cape Micro-Fault Shelf',
    shieldedImportantPlace: 'Cape Town Grill (V&A Waterfront & Peninsula)',
    harmonicDampingFrequencyHz: 14.1,
    piezoElectricAbsorptionEfficiencyPct: 98.9,
    tectonicStressIndex: 0.08,
    shieldIntegrityPct: 100.0,
    activeDampingStatus: 'COUNTER_OSCILLATING',
    dissipatedMegaJoules: 5120000,
    surroundingStabilityRadiusKm: 180,
  },
  {
    id: 'tectonic-003',
    stationName: 'Central Kenya Rift Sub-Crustal Damper Alpha',
    faultLineZone: 'Gregory Rift Volcanic Corridor',
    shieldedImportantPlace: 'Nairobi Beans (Westlands & CBD)',
    harmonicDampingFrequencyHz: 8.25,
    piezoElectricAbsorptionEfficiencyPct: 99.6,
    tectonicStressIndex: 0.15,
    shieldIntegrityPct: 99.7,
    activeDampingStatus: 'SEISMIC_QUIESCENT',
    dissipatedMegaJoules: 9340000,
    surroundingStabilityRadiusKm: 320,
  }
];

export const INITIAL_WATER_HARVESTERS: AtmosphericNanotubeWaterHarvester[] = [
  {
    id: 'water-harvester-001',
    harvesterName: 'Entoto Highland Carbon Nanotube Sky-Condenser',
    deploymentLocation: 'Mount Entoto Forest Apex (Addis Ababa)',
    servicedImportantPlace: 'Addis Spice',
    dailyYieldLiters: 125000,
    mineralizationFormula: 'MINERAL_RICH_TEFF_BREW',
    nanotubeSurfaceAreaSqMeters: 45000,
    humidityCaptureThresholdPct: 18.0, // captures even in ultra-dry seasons
    solarPhotothermalEfficiencyPct: 97.4,
    filtrationPurityPct: 99.9999,
    storageReservoirLevelPct: 88.5,
    dispenseStatus: 'OPTIMAL_HARVESTING',
  },
  {
    id: 'water-harvester-002',
    harvesterName: 'Cape Atlantic Marine Cloud Moisture Harvester',
    deploymentLocation: 'Twelve Apostles Ocean Ridge',
    servicedImportantPlace: 'Cape Town Grill',
    dailyYieldLiters: 210000,
    mineralizationFormula: 'ALPINE_SPRING',
    nanotubeSurfaceAreaSqMeters: 78000,
    humidityCaptureThresholdPct: 15.0,
    solarPhotothermalEfficiencyPct: 98.2,
    filtrationPurityPct: 99.9999,
    storageReservoirLevelPct: 94.0,
    dispenseStatus: 'OPTIMAL_HARVESTING',
  },
  {
    id: 'water-harvester-003',
    harvesterName: 'Nairobi Mist & Cloud Catchment Tower',
    deploymentLocation: 'Ngong Hills Ridge High Tower',
    servicedImportantPlace: 'Nairobi Beans',
    dailyYieldLiters: 165000,
    mineralizationFormula: 'ELECTROLYTE_INFUSED',
    nanotubeSurfaceAreaSqMeters: 55000,
    humidityCaptureThresholdPct: 16.5,
    solarPhotothermalEfficiencyPct: 96.8,
    filtrationPurityPct: 99.9999,
    storageReservoirLevelPct: 91.2,
    dispenseStatus: 'OPTIMAL_HARVESTING',
  }
];

export const INITIAL_GEOTHERMAL_WELLHEADS: SupercriticalGeothermalWellhead[] = [
  {
    id: 'geo-well-001',
    wellheadName: 'Aluto-Langano Supercritical Magma Well 9',
    riftGeologicalBasin: 'Central Ethiopian Rift Basin',
    poweredImportantPlace: 'Addis Spice',
    wellheadDepthMeters: 4600,
    magmaChamberDistanceKm: 1.8,
    downholePressureBar: 245,
    supercriticalSteamTempCelsius: 485,
    megawattOutputCapacity: 350,
    currentTurbineLoadPct: 82.4,
    zeroEmissionsClosedLoopVerified: true,
    gridInjectionStatus: 'BASELOAD_MAXIMAL',
  },
  {
    id: 'geo-well-002',
    wellheadName: 'Karoo Deep Thermal Cratonic Wellhead',
    riftGeologicalBasin: 'Southern Continental Lithosphere',
    poweredImportantPlace: 'Cape Town Grill',
    wellheadDepthMeters: 5200,
    magmaChamberDistanceKm: 3.2,
    downholePressureBar: 280,
    supercriticalSteamTempCelsius: 440,
    megawattOutputCapacity: 280,
    currentTurbineLoadPct: 76.5,
    zeroEmissionsClosedLoopVerified: true,
    gridInjectionStatus: 'BASELOAD_MAXIMAL',
  },
  {
    id: 'geo-well-003',
    wellheadName: 'Olkaria Super-Well Genesis-4',
    riftGeologicalBasin: 'Hell’s Gate Magmatic Complex',
    poweredImportantPlace: 'Nairobi Beans',
    wellheadDepthMeters: 4200,
    magmaChamberDistanceKm: 1.4,
    downholePressureBar: 260,
    supercriticalSteamTempCelsius: 512,
    megawattOutputCapacity: 450,
    currentTurbineLoadPct: 89.1,
    zeroEmissionsClosedLoopVerified: true,
    gridInjectionStatus: 'PEAK_COMMERCE_BOOST',
  }
];

export const INITIAL_KELP_REFINERIES: OceanKelpBioRefineryPlatform[] = [
  {
    id: 'kelp-001',
    platformName: 'Benguela Current Kelp Forest Bio-Refinery Alpha',
    maritimeZone: 'Atlantic Coastal Benguela Upwelling Shelf',
    supplyingImportantPlace: 'Cape Town Grill',
    seafloorAnchoredDepthMeters: 140,
    kelpCanopyAreaHectares: 1250,
    dailyBioPlasticPackagingYieldKg: 4500, // 100% edible zero-waste packaging for delivery
    microNutrientOmegaYieldLiters: 1200,
    oceanAcidificationBufferingPhDelta: 0.35, // alkalizes ocean
    sequestrationCarbonTonsYear: 18400,
    autonomousHarvesterDronesActive: 16,
    refineryOperationalStatus: 'REFINING_PACKAGING',
  },
  {
    id: 'kelp-002',
    platformName: 'Swahili Coast Deep-Water Bio-Polymers Platform',
    maritimeZone: 'Indian Ocean Equatorial Coral Corridor',
    supplyingImportantPlace: 'Nairobi Beans',
    seafloorAnchoredDepthMeters: 95,
    kelpCanopyAreaHectares: 850,
    dailyBioPlasticPackagingYieldKg: 3200,
    microNutrientOmegaYieldLiters: 850,
    oceanAcidificationBufferingPhDelta: 0.28,
    sequestrationCarbonTonsYear: 12600,
    autonomousHarvesterDronesActive: 12,
    refineryOperationalStatus: 'NUTRIENT_EXTRACTION',
  },
  {
    id: 'kelp-003',
    platformName: 'Red Sea Sub-Surface Blue Carbon Bio-Hub',
    maritimeZone: 'Southern Red Sea Marine Ecosystem',
    supplyingImportantPlace: 'Addis Spice',
    seafloorAnchoredDepthMeters: 110,
    kelpCanopyAreaHectares: 980,
    dailyBioPlasticPackagingYieldKg: 3800,
    microNutrientOmegaYieldLiters: 990,
    oceanAcidificationBufferingPhDelta: 0.31,
    sequestrationCarbonTonsYear: 14200,
    autonomousHarvesterDronesActive: 14,
    refineryOperationalStatus: 'REFINING_PACKAGING',
  }
];

export const INITIAL_GRAVITATIONAL_CHRONOMETERS: RelativisticGravitationalChronometer[] = [
  {
    id: 'chrono-001',
    chronometerNodeId: 'CHRONO-LIGO-ETH-001',
    interplanetaryRelayStation: 'Great Rift Optical Laser Astronomy Node',
    synchronizedImportantPlace: 'Addis Spice',
    gravitationalStrainMetricH: '1.24e-21',
    relativisticTimeDilationDriftPicoSeconds: 0.0004,
    quantumConsensusBlockHeight: 48920114,
    tamperProofProofOfGravityStatus: 'CONTINUOUS_LIGO_LOCK',
    validatedUniversalTransactionsCount: 14285900,
    planetaryCivilizationPurityPct: 99.999,
  },
  {
    id: 'chrono-002',
    chronometerNodeId: 'CHRONO-SALT-SA-002',
    interplanetaryRelayStation: 'Sutherland Southern African Large Telescope Node',
    synchronizedImportantPlace: 'Cape Town Grill',
    gravitationalStrainMetricH: '1.21e-21',
    relativisticTimeDilationDriftPicoSeconds: 0.0002,
    quantumConsensusBlockHeight: 48920115,
    tamperProofProofOfGravityStatus: 'HORIZON_SYNCHRONIZED',
    validatedUniversalTransactionsCount: 12450300,
    planetaryCivilizationPurityPct: 99.999,
  },
  {
    id: 'chrono-003',
    chronometerNodeId: 'CHRONO-SKA-KE-003',
    interplanetaryRelayStation: 'Square Kilometre Array Deep Space Relay',
    synchronizedImportantPlace: 'Nairobi Beans',
    gravitationalStrainMetricH: '1.28e-21',
    relativisticTimeDilationDriftPicoSeconds: 0.0003,
    quantumConsensusBlockHeight: 48920116,
    tamperProofProofOfGravityStatus: 'CONTINUOUS_LIGO_LOCK',
    validatedUniversalTransactionsCount: 15998100,
    planetaryCivilizationPurityPct: 100.0,
  }
];
