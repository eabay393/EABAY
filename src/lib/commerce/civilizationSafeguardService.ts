import {
  NearEarthAsteroidCandidate,
  AsteroidSurveyCraft,
  LunarIsruPlant,
  RegolithSinteringBatch,
  BioregenerativeHabitatDome,
  OxygenHydroponicsLoop,
  DeepSpaceLaserTerminal,
  OpticalMeshTransmissionJob,
  PlanetaryDefenseVector,
  KineticInterceptorMission
} from '../../types';

class CivilizationSafeguardService {
  private asteroids: NearEarthAsteroidCandidate[] = [
    {
      id: 'ast-1986da',
      designation: '1986 DA (Metallic M-Type Platinum-Nickel)',
      spectralType: 'M_METALLIC_PLATINUM_NICKEL',
      estimatedDiameterMeters: 2800,
      deltaVRequirementKmPerSec: 4.1,
      estimatedPlatinumGroupValueUsdTrillions: 11.4,
      waterVolatilesMassMetricTons: 0,
      orbitalPerihelionAu: 1.17,
      orbitalAphelionAu: 3.93,
      prospectingStatus: 'SURFACE_SAMPLING_ACTIVE'
    },
    {
      id: 'ast-4660',
      designation: '4660 Nereus (Apollo Carbonaceous Asteroid)',
      spectralType: 'C_CARBONACEOUS_VOLATILES',
      estimatedDiameterMeters: 510,
      deltaVRequirementKmPerSec: 4.98,
      estimatedPlatinumGroupValueUsdTrillions: 4.6,
      waterVolatilesMassMetricTons: 12500000,
      orbitalPerihelionAu: 0.95,
      orbitalAphelionAu: 2.02,
      prospectingStatus: 'SPECTROMETRIC_SURVEY'
    },
    {
      id: 'ast-2001cc',
      designation: '2001 CC21 (Silicaceous Near-Earth Binary)',
      spectralType: 'S_SILICACEOUS_STONE',
      estimatedDiameterMeters: 700,
      deltaVRequirementKmPerSec: 5.62,
      estimatedPlatinumGroupValueUsdTrillions: 1.8,
      waterVolatilesMassMetricTons: 340000,
      orbitalPerihelionAu: 0.82,
      orbitalAphelionAu: 1.25,
      prospectingStatus: 'RESOURCE_CATALOGED'
    }
  ];

  private surveyCrafts: AsteroidSurveyCraft[] = [
    {
      id: 'craft-hermes-01',
      craftName: 'Hermes Deep Prospector 01',
      targetAsteroidId: 'ast-1986da',
      ionEngineThrustMillinewtons: 320,
      xenonPropellantRemainingKg: 145.2,
      laserSpectrometerSignalToNoise: 94.8,
      autonomousSampleHarvesterArmed: true,
      telemetryLatencyMinutes: 14.2,
      craftState: 'LIDAR_SURFACE_MAPPING'
    },
    {
      id: 'craft-vulcan-02',
      craftName: 'Vulcan Autonomous Recon 02',
      targetAsteroidId: 'ast-4660',
      ionEngineThrustMillinewtons: 410,
      xenonPropellantRemainingKg: 182.5,
      laserSpectrometerSignalToNoise: 88.5,
      autonomousSampleHarvesterArmed: false,
      telemetryLatencyMinutes: 9.6,
      craftState: 'STANDOFF_SURVEY'
    }
  ];

  private lunarPlants: LunarIsruPlant[] = [
    {
      id: 'isru-shackleton-alpha',
      baseLocation: 'Shackleton Crater Rim (South Pole Peaks of Eternal Light)',
      regolithProcessingRateKgPerHour: 450,
      extractedOxygenLitersPerHour: 185,
      sinteredStructuralPaversPerDay: 72,
      waterIceColdTrapPurityPct: 99.4,
      solarTowerConcentratorEfficiencyPct: 92.1,
      hydrogenReductionTempCelsius: 1050,
      systemStatus: 'NOMINAL_OXYGEN_EXTRACTION'
    },
    {
      id: 'isru-aristarchus-beta',
      baseLocation: 'Aristarchus Plateau Pyroclastic Sintering Hub',
      regolithProcessingRateKgPerHour: 620,
      extractedOxygenLitersPerHour: 240,
      sinteredStructuralPaversPerDay: 110,
      waterIceColdTrapPurityPct: 97.8,
      solarTowerConcentratorEfficiencyPct: 89.6,
      hydrogenReductionTempCelsius: 1080,
      systemStatus: 'SOLAR_SINTERING_ACTIVE'
    }
  ];

  private sinteringBatches: RegolithSinteringBatch[] = [
    {
      id: 'batch-hex-901',
      plantId: 'isru-shackleton-alpha',
      batchCode: 'LUNAR-HEX-901',
      compactionDensityGramsPerCm3: 2.85,
      concentratedSolarThermalKw: 140,
      microwavingFrequencyGhz: 2.45,
      structuralCompressiveStrengthMpa: 88.5,
      batchOutput: 'LANDING_PAD_HEX_TILES',
      qcStatus: 'QC_VERIFIED_STRUCTURAL'
    },
    {
      id: 'batch-rad-902',
      plantId: 'isru-shackleton-alpha',
      batchCode: 'LUNAR-RAD-902',
      compactionDensityGramsPerCm3: 3.1,
      concentratedSolarThermalKw: 185,
      microwavingFrequencyGhz: 5.8,
      structuralCompressiveStrengthMpa: 104.2,
      batchOutput: 'HABITAT_RADIATION_SHIELD_BLOCKS',
      qcStatus: 'SINTERING_CYCLE'
    }
  ];

  private habitatDomes: BioregenerativeHabitatDome[] = [
    {
      id: 'dome-artemis-apex',
      habitatName: 'Artemis Apex Biosphere Alpha (Lunar Haven)',
      atmosphericPressureKpa: 101.3,
      oxygenFractionPct: 21.2,
      carbonDioxidePpm: 415,
      closedLoopWaterRecyclingPct: 99.4,
      algalPhotobioreactorBiomassGramsPerLiter: 18.6,
      cropChamberYieldKgPerMonth: 420,
      artificialGravityRpm: 0,
      systemHealth: 'EQUILIBRIUM_CLOSED_LOOP'
    },
    {
      id: 'dome-cislunar-one',
      habitatName: 'Cislunar Orbital Biosphere One (Centrifugal 1G Ring)',
      atmosphericPressureKpa: 100.8,
      oxygenFractionPct: 20.9,
      carbonDioxidePpm: 430,
      closedLoopWaterRecyclingPct: 98.9,
      algalPhotobioreactorBiomassGramsPerLiter: 22.4,
      cropChamberYieldKgPerMonth: 580,
      artificialGravityRpm: 3.2,
      systemHealth: 'EQUILIBRIUM_CLOSED_LOOP'
    }
  ];

  private hydroponicsLoops: OxygenHydroponicsLoop[] = [
    {
      id: 'loop-spirulina-01',
      domeId: 'dome-artemis-apex',
      zoneCode: 'ZONE-A-ALGAE',
      cropType: 'SPIRULINA_MICROALGAE',
      ledPhotosyntheticPhotonFlux: 650,
      nutrientSolutionPh: 8.8,
      evapotranspirationRecoveryRateLitersPerDay: 180,
      photosyntheticO2GenerationRateLitersPerMin: 14.5,
      loopOperational: true
    },
    {
      id: 'loop-wheat-02',
      domeId: 'dome-artemis-apex',
      zoneCode: 'ZONE-B-CROPS',
      cropType: 'DWARF_WHEAT',
      ledPhotosyntheticPhotonFlux: 800,
      nutrientSolutionPh: 6.2,
      evapotranspirationRecoveryRateLitersPerDay: 320,
      photosyntheticO2GenerationRateLitersPerMin: 22.0,
      loopOperational: true
    }
  ];

  private laserTerminals: DeepSpaceLaserTerminal[] = [
    {
      id: 'dsoc-haleakala-01',
      terminalName: 'Cislunar Optical Ground Station (Haleakala Telescope Array)',
      wavelengthNanometers: 1550,
      dataTransmissionRateGbps: 1.4,
      transmitterPowerWatts: 25,
      pointingAccuracyMicroRadians: 0.38,
      orbitalDistanceAstronomicalUnits: 0.28,
      atmosphericScintillationCorrectionAdaptiveOpticsPct: 98.6,
      quantumPhotonDetectionEfficiencyPct: 94.2,
      linkStatus: 'CARRIER_LOCKED_GIGABIT'
    },
    {
      id: 'dsoc-lagrange-l2',
      terminalName: 'Sun-Earth Lagrange L2 Interplanetary Mesh Node',
      wavelengthNanometers: 1550,
      dataTransmissionRateGbps: 2.5,
      transmitterPowerWatts: 40,
      pointingAccuracyMicroRadians: 0.22,
      orbitalDistanceAstronomicalUnits: 0.01,
      atmosphericScintillationCorrectionAdaptiveOpticsPct: 100.0,
      quantumPhotonDetectionEfficiencyPct: 96.8,
      linkStatus: 'CARRIER_LOCKED_GIGABIT'
    }
  ];

  private transmissionJobs: OpticalMeshTransmissionJob[] = [
    {
      id: 'job-opt-1001',
      terminalId: 'dsoc-haleakala-01',
      destinationNode: 'Mars Reconnaissance Orbiter & Jezero Haven Base',
      payloadCategory: 'PLANETARY_PROBE_4K_LIDAR',
      dataVolumeGigabytes: 140,
      quantumDecodedBitErrorRate: 1e-10,
      encryptionProtocol: 'LATTICE_POST_QUANTUM_KYBER_1024',
      jobStatus: 'TRANSMITTING'
    },
    {
      id: 'job-opt-1002',
      terminalId: 'dsoc-lagrange-l2',
      destinationNode: 'Lunar South Pole Gateway & Artemis Station',
      payloadCategory: 'HABITAT_HIGH_RES_TELEMETRY',
      dataVolumeGigabytes: 85,
      quantumDecodedBitErrorRate: 1e-11,
      encryptionProtocol: 'LATTICE_POST_QUANTUM_KYBER_1024',
      jobStatus: 'PACKET_CONFIRMED'
    }
  ];

  private defenseVectors: PlanetaryDefenseVector[] = [
    {
      id: 'pdv-2026-xc9',
      threatDesignation: 'Civilization Defense Vector 2026-XC9 (Carbonaceous Chondrite)',
      torinoHazardScale: 1,
      palermoTechnicalScale: -1.45,
      estimatedImpactorMassMetricMegatons: 12.5,
      deflectionDeltaVRequiredMmPerSec: 1.85,
      interceptWindowYears: 8.2,
      defenseArchitecture: 'HYPERVELOCITY_KINETIC_IMPACTOR',
      civilizationShieldReadiness: 'READY_ON_LAUNCHPAD'
    },
    {
      id: 'pdv-apophis-guard',
      threatDesignation: '99942 Apophis Deep Resonant Keyhole Safeguard',
      torinoHazardScale: 0,
      palermoTechnicalScale: -3.2,
      estimatedImpactorMassMetricMegatons: 27.0,
      deflectionDeltaVRequiredMmPerSec: 0.42,
      interceptWindowYears: 12.0,
      defenseArchitecture: 'GRAVITATIONAL_TRACTOR_STANDOFF',
      civilizationShieldReadiness: 'STANDBY_PLANETARY_MONITORING'
    }
  ];

  private interceptorMissions: KineticInterceptorMission[] = [
    {
      id: 'miss-dart-ii-01',
      vectorId: 'pdv-2026-xc9',
      interceptorName: 'Aegis Shield Kinetic Interceptor Alpha',
      impactVelocityKmPerSec: 25.4,
      kineticEnergyGigajoules: 185.0,
      autonomousTerminalGuidanceLocked: true,
      trajectoryDeflectionAchievedMmPerSec: 2.15,
      safeguardConfidencePct: 99.98,
      missionState: 'COAST_PHASE_CRUISE'
    }
  ];

  // Queries
  getAsteroids(): NearEarthAsteroidCandidate[] { return [...this.asteroids]; }
  getSurveyCrafts(): AsteroidSurveyCraft[] { return [...this.surveyCrafts]; }
  getLunarPlants(): LunarIsruPlant[] { return [...this.lunarPlants]; }
  getSinteringBatches(): RegolithSinteringBatch[] { return [...this.sinteringBatches]; }
  getHabitatDomes(): BioregenerativeHabitatDome[] { return [...this.habitatDomes]; }
  getHydroponicsLoops(): OxygenHydroponicsLoop[] { return [...this.hydroponicsLoops]; }
  getLaserTerminals(): DeepSpaceLaserTerminal[] { return [...this.laserTerminals]; }
  getTransmissionJobs(): OpticalMeshTransmissionJob[] { return [...this.transmissionJobs]; }
  getDefenseVectors(): PlanetaryDefenseVector[] { return [...this.defenseVectors]; }
  getInterceptorMissions(): KineticInterceptorMission[] { return [...this.interceptorMissions]; }

  // Interactive Actions
  fireSpectrometerPulse(craftId: string): AsteroidSurveyCraft | null {
    const craft = this.surveyCrafts.find(c => c.id === craftId);
    if (!craft) return null;
    craft.laserSpectrometerSignalToNoise = Math.min(99.9, craft.laserSpectrometerSignalToNoise + 2.5);
    craft.craftState = 'LIDAR_SURFACE_MAPPING';
    return { ...craft };
  }

  deploySurfaceSamplingPenetrator(craftId: string): AsteroidSurveyCraft | null {
    const craft = this.surveyCrafts.find(c => c.id === craftId);
    if (!craft) return null;
    craft.autonomousSampleHarvesterArmed = true;
    craft.craftState = 'PENETRATOR_PROBE_DEPLOYED';
    const target = this.asteroids.find(a => a.id === craft.targetAsteroidId);
    if (target) {
      target.prospectingStatus = 'SURFACE_SAMPLING_ACTIVE';
    }
    return { ...craft };
  }

  runConcentratedSolarSinter(plantId: string, outputType: 'LANDING_PAD_HEX_TILES' | 'HABITAT_RADIATION_SHIELD_BLOCKS' | 'PRESSURIZED_TUNNEL_LUNETTE'): RegolithSinteringBatch | null {
    const plant = this.lunarPlants.find(p => p.id === plantId);
    if (!plant) return null;
    plant.sinteredStructuralPaversPerDay += 8;
    plant.systemStatus = 'SOLAR_SINTERING_ACTIVE';

    const newBatch: RegolithSinteringBatch = {
      id: `batch-${Date.now().toString(36)}`,
      plantId,
      batchCode: `LUNAR-SINT-${Math.floor(Math.random() * 900 + 100)}`,
      compactionDensityGramsPerCm3: +(2.8 + Math.random() * 0.4).toFixed(2),
      concentratedSolarThermalKw: Math.floor(150 + Math.random() * 50),
      microwavingFrequencyGhz: 2.45,
      structuralCompressiveStrengthMpa: +(85 + Math.random() * 25).toFixed(1),
      batchOutput: outputType,
      qcStatus: 'QC_VERIFIED_STRUCTURAL'
    };
    this.sinteringBatches.unshift(newBatch);
    return newBatch;
  }

  boostHydrogenReductionOxygenYield(plantId: string): LunarIsruPlant | null {
    const plant = this.lunarPlants.find(p => p.id === plantId);
    if (!plant) return null;
    plant.extractedOxygenLitersPerHour += 25;
    plant.regolithProcessingRateKgPerHour += 40;
    plant.systemStatus = 'NOMINAL_OXYGEN_EXTRACTION';
    return { ...plant };
  }

  balanceAtmosphericEquilibrium(domeId: string): BioregenerativeHabitatDome | null {
    const dome = this.habitatDomes.find(d => d.id === domeId);
    if (!dome) return null;
    dome.oxygenFractionPct = 21.0;
    dome.carbonDioxidePpm = 410;
    dome.closedLoopWaterRecyclingPct = Math.min(99.8, dome.closedLoopWaterRecyclingPct + 0.3);
    dome.systemHealth = 'EQUILIBRIUM_CLOSED_LOOP';
    return { ...dome };
  }

  harvestAlgalPhotobioreactor(domeId: string): BioregenerativeHabitatDome | null {
    const dome = this.habitatDomes.find(d => d.id === domeId);
    if (!dome) return null;
    dome.algalPhotobioreactorBiomassGramsPerLiter = 12.0;
    dome.cropChamberYieldKgPerMonth += 35;
    dome.systemHealth = 'ALGAL_BLOOM_HARVESTING';
    return { ...dome };
  }

  lockAdaptiveOpticsBeam(terminalId: string): DeepSpaceLaserTerminal | null {
    const terminal = this.laserTerminals.find(t => t.id === terminalId);
    if (!terminal) return null;
    terminal.atmosphericScintillationCorrectionAdaptiveOpticsPct = 99.8;
    terminal.quantumPhotonDetectionEfficiencyPct = 97.4;
    terminal.dataTransmissionRateGbps = +(terminal.dataTransmissionRateGbps + 0.3).toFixed(1);
    terminal.linkStatus = 'CARRIER_LOCKED_GIGABIT';
    return { ...terminal };
  }

  transmitOpticalMeshPacket(terminalId: string, payloadCategory: 'DEEP_SPACE_TELESCOPE_RAW_HYPERSPECTRAL' | 'HABITAT_HIGH_RES_TELEMETRY' | 'PLANETARY_PROBE_4K_LIDAR' | 'ENCRYPTED_COMMAND_KEY'): OpticalMeshTransmissionJob | null {
    const terminal = this.laserTerminals.find(t => t.id === terminalId);
    if (!terminal) return null;
    const newJob: OpticalMeshTransmissionJob = {
      id: `job-opt-${Date.now().toString(36)}`,
      terminalId,
      destinationNode: 'Deep Space Cislunar Network & Mars Fleet',
      payloadCategory,
      dataVolumeGigabytes: Math.floor(50 + Math.random() * 120),
      quantumDecodedBitErrorRate: 1e-11,
      encryptionProtocol: 'LATTICE_POST_QUANTUM_KYBER_1024',
      jobStatus: 'TRANSMITTING'
    };
    this.transmissionJobs.unshift(newJob);
    return newJob;
  }

  armCivilizationSafeguardInterceptor(vectorId: string): KineticInterceptorMission | null {
    const vector = this.defenseVectors.find(v => v.id === vectorId);
    if (!vector) return null;
    vector.civilizationShieldReadiness = 'INTERCEPT_TRAJECTORY_SIMULATED';

    const mission: KineticInterceptorMission = {
      id: `miss-aegis-${Date.now().toString(36)}`,
      vectorId,
      interceptorName: `Aegis Sentinel Kinetic Craft ${Math.floor(Math.random() * 80 + 20)}`,
      impactVelocityKmPerSec: 26.8,
      kineticEnergyGigajoules: 215.0,
      autonomousTerminalGuidanceLocked: true,
      trajectoryDeflectionAchievedMmPerSec: +(vector.deflectionDeltaVRequiredMmPerSec + 0.4).toFixed(2),
      safeguardConfidencePct: 99.99,
      missionState: 'COAST_PHASE_CRUISE'
    };
    this.interceptorMissions.unshift(mission);
    return mission;
  }

  simulateKineticDeflectionImpact(vectorId: string): { success: boolean; deflectionMmPerSec: number; confidencePct: number } {
    const vector = this.defenseVectors.find(v => v.id === vectorId);
    if (!vector) return { success: false, deflectionMmPerSec: 0, confidencePct: 0 };
    const mission = this.interceptorMissions.find(m => m.vectorId === vectorId);
    if (mission) {
      mission.missionState = 'IMPACT_CONFIRMED_DEFLECTED';
    }
    vector.torinoHazardScale = 0;
    vector.palermoTechnicalScale = -4.5;
    vector.civilizationShieldReadiness = 'STANDBY_PLANETARY_MONITORING';
    return {
      success: true,
      deflectionMmPerSec: vector.deflectionDeltaVRequiredMmPerSec + 0.65,
      confidencePct: 99.999
    };
  }
}

export const civilizationSafeguardService = new CivilizationSafeguardService();
