import { 
  SpaceSolarSatellitePlatform, 
  GroundRectennaStation, 
  WildfireResponseSector, 
  AerialFirefightingFleet, 
  StratosphericHapsStation, 
  BiofermentationVessel, 
  CultivatedBiomassBatch, 
  QuantumGravimeterSensorStation 
} from '../../types';

class DeepFrontierCenturyService {
  // P86: Space Solar Power & Microwave Beaming
  private sspSatellites: SpaceSolarSatellitePlatform[] = [
    {
      id: 'SSP-GEO-ALPHA-1',
      name: 'Helios Array Omega-1',
      orbitalSlot: 'GEO 35,786 km (12.5° East Longitude)',
      solarCollectorAreaKm2: 3.2,
      rawSolarPowerGigawatts: 4.8,
      microwaveTransmitterFreqGhz: 5.8,
      conversionEfficiencyPct: 76.4,
      beamPointingAccuracyArcsec: 0.04,
      birdDeflectionRadarActive: true,
      status: 'BEAMING_POWER_ACTIVE',
      targetGroundRectennaId: 'RECTENNA-EU-MOJAVE-01',
    },
    {
      id: 'SSP-GEO-BETA-2',
      name: 'Sol-Centurion Synchronous Array',
      orbitalSlot: 'GEO 35,786 km (140.2° East Longitude)',
      solarCollectorAreaKm2: 2.1,
      rawSolarPowerGigawatts: 2.9,
      microwaveTransmitterFreqGhz: 5.8,
      conversionEfficiencyPct: 74.8,
      beamPointingAccuracyArcsec: 0.05,
      birdDeflectionRadarActive: true,
      status: 'CALIBRATING_PHASED_ARRAY',
      targetGroundRectennaId: 'RECTENNA-APAC-OUTBACK-02',
    },
    {
      id: 'SSP-GEO-GAMMA-3',
      name: 'Aethelgard Solar Beacon',
      orbitalSlot: 'GEO 35,786 km (45.0° West Longitude)',
      solarCollectorAreaKm2: 4.0,
      rawSolarPowerGigawatts: 6.1,
      microwaveTransmitterFreqGhz: 5.8,
      conversionEfficiencyPct: 78.1,
      beamPointingAccuracyArcsec: 0.03,
      birdDeflectionRadarActive: true,
      status: 'BEAMING_POWER_ACTIVE',
      targetGroundRectennaId: 'RECTENNA-NA-ATACAMA-03',
    }
  ];

  private groundRectennas: GroundRectennaStation[] = [
    {
      id: 'RECTENNA-EU-MOJAVE-01',
      name: 'Mojave High-Desert Phased Rectenna Park',
      location: 'Nevada-California Basin',
      country: 'United States',
      footprintDiameterKm: 5.4,
      receivedPowerMegawatts: 1840,
      gridInjectionBusVoltageKv: 500,
      atmosphericAttenuationLossPct: 1.8,
      operationalSafetyInterlock: 'SECURE_ACTIVE',
    },
    {
      id: 'RECTENNA-APAC-OUTBACK-02',
      name: 'Woomera Solar Microwave Capture Facility',
      location: 'South Australian Outback',
      country: 'Australia',
      footprintDiameterKm: 4.8,
      receivedPowerMegawatts: 1220,
      gridInjectionBusVoltageKv: 400,
      atmosphericAttenuationLossPct: 1.5,
      operationalSafetyInterlock: 'PILOT_BEAM_LOCKED',
    },
    {
      id: 'RECTENNA-NA-ATACAMA-03',
      name: 'Atacama Ultra-Dry Sky Power Terminal',
      location: 'Atacama Plateau',
      country: 'Chile',
      footprintDiameterKm: 6.0,
      receivedPowerMegawatts: 2450,
      gridInjectionBusVoltageKv: 500,
      atmosphericAttenuationLossPct: 1.1,
      operationalSafetyInterlock: 'SECURE_ACTIVE',
    }
  ];

  // P87: Autonomous Swarm Wildfire Response
  private wildfireSectors: WildfireResponseSector[] = [
    {
      id: 'FIRE-SEC-SIERRA-01',
      incidentName: 'Tahoe Ridge Complex Fire',
      location: 'Sierra Nevada Alpine Ridge',
      perimeterAcres: 14200,
      containmentPct: 41,
      fireBehaviorIndex: 'EXTREME_CROWN_FIRE',
      windSpeedKts: 28,
      windDirectionDeg: 215,
      airQualityAqi: 340,
      evacuationCorridorSafe: true,
      activeAircraftAssigned: 5,
    },
    {
      id: 'FIRE-SEC-VALENCIA-02',
      incidentName: 'Iberian Mediterranean Scrub Blaze',
      location: 'Valencia Hinterlands',
      perimeterAcres: 6800,
      containmentPct: 68,
      fireBehaviorIndex: 'HIGH_SPOTTING',
      windSpeedKts: 16,
      windDirectionDeg: 90,
      airQualityAqi: 185,
      evacuationCorridorSafe: true,
      activeAircraftAssigned: 3,
    }
  ];

  private firefightingFleets: AerialFirefightingFleet[] = [
    {
      id: 'AERO-BOMBER-01',
      tailNumber: 'N-890WB-AUTO',
      unitType: 'AUTONOMOUS_SCOOPER_WATER_BOMBER',
      payloadCapacityGallons: 3200,
      currentPayloadPct: 100,
      altitudeFt: 1800,
      speedKnots: 175,
      flightMode: 'EN_ROUTE_DROP_COORDINATES',
      sectorId: 'FIRE-SEC-SIERRA-01',
    },
    {
      id: 'AERO-RETARDANT-02',
      tailNumber: 'UAV-SWARM-LEAD-4',
      unitType: 'UAV_RETARDANT_SWARM_LEAD',
      payloadCapacityGallons: 1600,
      currentPayloadPct: 85,
      altitudeFt: 850,
      speedKnots: 120,
      flightMode: 'DISCHARGING_RETARDANT',
      sectorId: 'FIRE-SEC-SIERRA-01',
    },
    {
      id: 'AERO-PATHFINDER-03',
      tailNumber: 'IR-SPECTRA-99',
      unitType: 'THERMAL_IR_PATHFINDER_UAV',
      payloadCapacityGallons: 0,
      currentPayloadPct: 0,
      altitudeFt: 5200,
      speedKnots: 95,
      flightMode: 'EN_ROUTE_DROP_COORDINATES',
      sectorId: 'FIRE-SEC-VALENCIA-02',
    }
  ];

  // P88: Stratospheric HAPS Stations
  private hapsStations: StratosphericHapsStation[] = [
    {
      id: 'HAPS-PACIFIC-STRAT-1',
      callsign: 'ZEPHYR-STRATO-OCEANIC',
      platformType: 'SOLAR_ELECTRIC_GLIDER',
      operatingAltitudeKm: 20.8,
      loiterRadiusKm: 18,
      currentFlightDurationDays: 94,
      solarCellEfficiencyPct: 34.2,
      batteryReservePct: 88,
      payloadType: 'DIRECT_TO_DEVICE_6G',
      connectedUserTerminals: 34800,
      coverageDiameterKm: 210,
      status: 'STATION_KEEPING_NOMINAL',
    },
    {
      id: 'HAPS-CARIBBEAN-RADAR-2',
      callsign: 'STRATO-SENTRY-CARIB',
      platformType: 'STRATOSPHERIC_SUPER_PRESSURE_AIRSHIP',
      operatingAltitudeKm: 19.5,
      loiterRadiusKm: 12,
      currentFlightDurationDays: 62,
      solarCellEfficiencyPct: 32.8,
      batteryReservePct: 92,
      payloadType: 'SYNTHETIC_APERTURE_RADAR_MARITIME',
      connectedUserTerminals: 820,
      coverageDiameterKm: 320,
      status: 'STATION_KEEPING_NOMINAL',
    },
    {
      id: 'HAPS-SAHARA-RELAY-3',
      callsign: 'SOLAR-SKY-LINK-07',
      platformType: 'SOLAR_ELECTRIC_GLIDER',
      operatingAltitudeKm: 21.4,
      loiterRadiusKm: 22,
      currentFlightDurationDays: 112,
      solarCellEfficiencyPct: 35.0,
      batteryReservePct: 76,
      payloadType: 'EMERGENCY_DISASTER_MESH',
      connectedUserTerminals: 18500,
      coverageDiameterKm: 240,
      status: 'STRATOSPHERIC_JETSTREAM_MANEUVER',
    }
  ];

  // P89: Biomanufacturing & Precision Fermentation Bio-Vessels
  private bioVessels: BiofermentationVessel[] = [
    {
      id: 'BIO-VESSEL-50K-01',
      vesselCode: 'FERMENTOR-KAPPA-01',
      facilityLocation: 'Zurich SynBio Clean Campus',
      workingVolumeLiters: 50000,
      targetProteinProduct: 'PRECISION_RECOMBINANT_CASEIN',
      phLevel: 6.84,
      dissolvedOxygenPct: 44.5,
      tempCelsius: 37.1,
      glucoseFeedRateGramsPerHour: 1850,
      currentBiomassGramsPerLiter: 94.2,
      incubationHoursElapsed: 46,
      sterilityIntegrityPct: 99.98,
      batchStatus: 'EXPONENTIAL_GROWTH',
    },
    {
      id: 'BIO-VESSEL-25K-02',
      vesselCode: 'BIO-MYCEL-REACTOR-02',
      facilityLocation: 'Utrecht Biofab Hub',
      workingVolumeLiters: 25000,
      targetProteinProduct: 'MYCELIUM_STRUCTURAL_SCAFFOLD',
      phLevel: 5.92,
      dissolvedOxygenPct: 38.0,
      tempCelsius: 28.5,
      glucoseFeedRateGramsPerHour: 920,
      currentBiomassGramsPerLiter: 118.0,
      incubationHoursElapsed: 72,
      sterilityIntegrityPct: 100.0,
      batchStatus: 'PROTEIN_HARVEST_CENTRIFUGE',
    },
    {
      id: 'BIO-VESSEL-15K-03',
      vesselCode: 'MICROALGAE-CYLINDER-03',
      facilityLocation: 'Reykjavik Geothermal Bio-Basin',
      workingVolumeLiters: 15000,
      targetProteinProduct: 'ALGAL_ASTAXANTHIN_ANTIOXIDANT',
      phLevel: 7.20,
      dissolvedOxygenPct: 62.1,
      tempCelsius: 24.0,
      glucoseFeedRateGramsPerHour: 450,
      currentBiomassGramsPerLiter: 68.4,
      incubationHoursElapsed: 18,
      sterilityIntegrityPct: 99.95,
      batchStatus: 'NUTRIENT_INJECTION',
    }
  ];

  private cultivatedBatches: CultivatedBiomassBatch[] = [
    {
      id: 'BATCH-CAS-2026-99A',
      vesselId: 'BIO-VESSEL-50K-01',
      productName: 'A2-Beta Recombinant Casein Isolate',
      purityYieldPct: 98.4,
      proteinYieldKg: 4620,
      carbonFootprintReductionVsLivestockPct: 96.8,
      isoQualityCertificate: 'ISO-22000-FS-2026-9081',
      qaPassed: true,
    },
    {
      id: 'BATCH-MYC-2026-44B',
      vesselId: 'BIO-VESSEL-25K-02',
      productName: 'Cellular Mycelium Collagen Fiber',
      purityYieldPct: 99.1,
      proteinYieldKg: 2890,
      carbonFootprintReductionVsLivestockPct: 98.2,
      isoQualityCertificate: 'ISO-13485-BIO-SCAFFOLD',
      qaPassed: true,
    }
  ];

  // P90: Quantum Sensor Underground Gravimetry
  private gravimeterStations: QuantumGravimeterSensorStation[] = [
    {
      id: 'Q-GRAV-ALPINE-01',
      stationName: 'Gotthard Subterranean Cold-Atom Array',
      region: 'Swiss Alps (Central Massif)',
      sensorMechanism: 'COLD_ATOM_RUBIDIUM_87_INTERFEROMETER',
      absoluteGravityMicroGals: 980665242.18,
      gradientSensitivityNanoG: 0.02,
      targetSubterraneanFeature: 'DEEP_AQUIFER_VOLUME_DRAINAGE',
      anomalyDetectionScoreSigma: 4.9,
      estimatedDepthMeters: 620,
      monitoringStatus: 'SURVEYING_CONTINUOUS',
    },
    {
      id: 'Q-GRAV-YELLOWSTONE-02',
      stationName: 'Caldera Caldera Magma Volumetric Station',
      region: 'Yellowstone Plateau',
      sensorMechanism: 'SUPERCONDUCTING_GRAVIMETRIC_NIOBIUM',
      absoluteGravityMicroGals: 980120410.55,
      gradientSensitivityNanoG: 0.01,
      targetSubterraneanFeature: 'VOLCANIC_MAGMA_CHAMBER_INFLATION',
      anomalyDetectionScoreSigma: 5.6,
      estimatedDepthMeters: 4200,
      monitoringStatus: 'ANOMALY_CONFIRMED_ALERT',
    },
    {
      id: 'Q-GRAV-ANATOLIA-03',
      stationName: 'North Anatolian Fault Quantum Strain Line',
      region: 'Marmara Seismic Basin',
      sensorMechanism: 'COLD_ATOM_RUBIDIUM_87_INTERFEROMETER',
      absoluteGravityMicroGals: 980482900.80,
      gradientSensitivityNanoG: 0.03,
      targetSubterraneanFeature: 'SEISMIC_FAULT_DENSITY_STRESS',
      anomalyDetectionScoreSigma: 3.8,
      estimatedDepthMeters: 1800,
      monitoringStatus: 'SURVEYING_CONTINUOUS',
    }
  ];

  // Getters
  public getSspSatellites(): SpaceSolarSatellitePlatform[] {
    return [...this.sspSatellites];
  }

  public getGroundRectennas(): GroundRectennaStation[] {
    return [...this.groundRectennas];
  }

  public getWildfireSectors(): WildfireResponseSector[] {
    return [...this.wildfireSectors];
  }

  public getFirefightingFleets(): AerialFirefightingFleet[] {
    return [...this.firefightingFleets];
  }

  public getHapsStations(): StratosphericHapsStation[] {
    return [...this.hapsStations];
  }

  public getBioVessels(): BiofermentationVessel[] {
    return [...this.bioVessels];
  }

  public getCultivatedBatches(): CultivatedBiomassBatch[] {
    return [...this.cultivatedBatches];
  }

  public getGravimeterStations(): QuantumGravimeterSensorStation[] {
    return [...this.gravimeterStations];
  }

  // Interactive Operations
  // P86 Actions
  public tuneMicrowaveBeamingPhasedArray(satId: string): SpaceSolarSatellitePlatform | null {
    const sat = this.sspSatellites.find(s => s.id === satId);
    if (!sat) return null;
    sat.conversionEfficiencyPct = Math.min(82.5, +(sat.conversionEfficiencyPct + 0.6).toFixed(1));
    sat.beamPointingAccuracyArcsec = Math.max(0.01, +(sat.beamPointingAccuracyArcsec - 0.01).toFixed(2));
    sat.status = 'BEAMING_POWER_ACTIVE';
    return { ...sat };
  }

  public toggleGroundRectennaInterlock(rectennaId: string): GroundRectennaStation | null {
    const rect = this.groundRectennas.find(r => r.id === rectennaId);
    if (!rect) return null;
    rect.operationalSafetyInterlock = rect.operationalSafetyInterlock === 'SECURE_ACTIVE' 
      ? 'PILOT_BEAM_LOCKED' 
      : 'SECURE_ACTIVE';
    return { ...rect };
  }

  public simulateOrbitalEclipseTransition(satId: string): SpaceSolarSatellitePlatform | null {
    const sat = this.sspSatellites.find(s => s.id === satId);
    if (!sat) return null;
    sat.status = sat.status === 'ORBITAL_SHADOW_STANDBY' ? 'BEAMING_POWER_ACTIVE' : 'ORBITAL_SHADOW_STANDBY';
    return { ...sat };
  }

  // P87 Actions
  public deployRetardantDrop(fleetId: string): AerialFirefightingFleet | null {
    const craft = this.firefightingFleets.find(f => f.id === fleetId);
    if (!craft) return null;
    craft.flightMode = 'DISCHARGING_RETARDANT';
    craft.currentPayloadPct = Math.max(0, craft.currentPayloadPct - 50);
    // update related sector
    const sector = this.wildfireSectors.find(s => s.id === craft.sectorId);
    if (sector) {
      sector.containmentPct = Math.min(100, sector.containmentPct + 4);
      if (sector.containmentPct > 75) sector.fireBehaviorIndex = 'MODERATE_SURFACE';
    }
    return { ...craft };
  }

  public dispatchFirefightingAircraft(fleetId: string, sectorId: string): AerialFirefightingFleet | null {
    const craft = this.firefightingFleets.find(f => f.id === fleetId);
    if (!craft) return null;
    craft.sectorId = sectorId;
    craft.flightMode = 'EN_ROUTE_DROP_COORDINATES';
    craft.currentPayloadPct = 100;
    return { ...craft };
  }

  public rerouteEvacuationCorridor(sectorId: string): WildfireResponseSector | null {
    const sector = this.wildfireSectors.find(s => s.id === sectorId);
    if (!sector) return null;
    sector.evacuationCorridorSafe = !sector.evacuationCorridorSafe;
    return { ...sector };
  }

  // P88 Actions
  public maneuverHapsJetstream(hapsId: string): StratosphericHapsStation | null {
    const haps = this.hapsStations.find(h => h.id === hapsId);
    if (!haps) return null;
    haps.operatingAltitudeKm = +(haps.operatingAltitudeKm + (haps.operatingAltitudeKm > 21 ? -0.8 : 0.6)).toFixed(1);
    haps.status = 'STATION_KEEPING_NOMINAL';
    return { ...haps };
  }

  public switchHapsPayloadMode(hapsId: string, mode: StratosphericHapsStation['payloadType']): StratosphericHapsStation | null {
    const haps = this.hapsStations.find(h => h.id === hapsId);
    if (!haps) return null;
    haps.payloadType = mode;
    return { ...haps };
  }

  // P89 Actions
  public harvestProteinCentrifuge(vesselId: string): BiofermentationVessel | null {
    const vessel = this.bioVessels.find(v => v.id === vesselId);
    if (!vessel) return null;
    vessel.batchStatus = 'PROTEIN_HARVEST_CENTRIFUGE';
    // Create new batch record
    const newBatch: CultivatedBiomassBatch = {
      id: `BATCH-${Date.now().toString().slice(-4)}`,
      vesselId: vessel.id,
      productName: `${vessel.targetProteinProduct.replace(/_/g, ' ')} Yield`,
      purityYieldPct: +(98.0 + Math.random() * 1.5).toFixed(1),
      proteinYieldKg: Math.round(vessel.workingVolumeLiters * (vessel.currentBiomassGramsPerLiter / 1000) * 0.85),
      carbonFootprintReductionVsLivestockPct: 97.4,
      isoQualityCertificate: `ISO-22000-FS-${Math.floor(1000 + Math.random() * 9000)}`,
      qaPassed: true,
    };
    this.cultivatedBatches.unshift(newBatch);
    return { ...vessel };
  }

  public injectGlucoseNutrientFeed(vesselId: string): BiofermentationVessel | null {
    const vessel = this.bioVessels.find(v => v.id === vesselId);
    if (!vessel) return null;
    vessel.currentBiomassGramsPerLiter = +(vessel.currentBiomassGramsPerLiter + 6.2).toFixed(1);
    vessel.dissolvedOxygenPct = Math.max(30, +(vessel.dissolvedOxygenPct - 2.5).toFixed(1));
    vessel.batchStatus = 'EXPONENTIAL_GROWTH';
    return { ...vessel };
  }

  public runCipSipSterilization(vesselId: string): BiofermentationVessel | null {
    const vessel = this.bioVessels.find(v => v.id === vesselId);
    if (!vessel) return null;
    vessel.batchStatus = 'CIP_SIP_STERILIZATION';
    vessel.sterilityIntegrityPct = 100.0;
    vessel.currentBiomassGramsPerLiter = 0.5;
    vessel.incubationHoursElapsed = 0;
    return { ...vessel };
  }

  // P90 Actions
  public calibrateQuantumLaserLock(stationId: string): QuantumGravimeterSensorStation | null {
    const station = this.gravimeterStations.find(s => s.id === stationId);
    if (!station) return null;
    station.monitoringStatus = 'CALIBRATION_LASER_LOCK';
    station.gradientSensitivityNanoG = +(station.gradientSensitivityNanoG * 0.9).toFixed(3);
    setTimeout(() => {
      station.monitoringStatus = 'SURVEYING_CONTINUOUS';
    }, 1500);
    return { ...station };
  }

  public triggerSubterraneanDepthScan(stationId: string): QuantumGravimeterSensorStation | null {
    const station = this.gravimeterStations.find(s => s.id === stationId);
    if (!station) return null;
    station.anomalyDetectionScoreSigma = +(station.anomalyDetectionScoreSigma + 0.3).toFixed(1);
    if (station.anomalyDetectionScoreSigma >= 5.0) {
      station.monitoringStatus = 'ANOMALY_CONFIRMED_ALERT';
    }
    return { ...station };
  }
}

export const deepFrontierCenturyService = new DeepFrontierCenturyService();
