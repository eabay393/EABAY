import {
  AfCftaFreightCorridorNode,
  SovereignVaccineColdChainNode,
  CircularBatterySecondLifeNode,
  PanAfricanVoiceDialectSession,
  MerchantCooperativeTreasuryNode
} from '../../types';

export const INITIAL_AFCFTA_CORRIDORS: AfCftaFreightCorridorNode[] = [
  {
    id: 'corridor-et-dj',
    corridorName: 'Ethio-Djibouti Trans-Continental Freight Artery',
    originCity: 'Addis Ababa',
    originCountry: 'Ethiopia',
    destinationCity: 'Djibouti Free Port',
    destinationCountry: 'Djibouti',
    transitDistanceKm: 820,
    customsBorderPost: 'Galafi Single-Window Border Checkpoint',
    activeTrucksEnRoute: 42,
    eSealStatus: 'LOCKED_VERIFIED',
    averageBorderClearanceHours: 1.4,
    tariffSavingsPercent: 42,
    primaryFreightTypes: ['Specialty Sidama Coffee', 'Teff Grain', 'Fresh Horticultural Crops', 'Return Solar Inverters'],
    liveTelemetry: {
      driverName: 'Dawit Mengistu (Truck ET-3841)',
      cargoTonnes: 28.5,
      sealBatteryPercent: 96,
      temperatureCelsius: 16.2,
      eSealQrCode: 'ESEAL-ETH-DJI-2026-98124-ALPHA'
    }
  },
  {
    id: 'corridor-ke-ug-rw',
    corridorName: 'Northern Great Lakes Express Corridor',
    originCity: 'Mombasa Port',
    originCountry: 'Kenya',
    destinationCity: 'Kigali Free Trade Zone',
    destinationCountry: 'Rwanda',
    transitDistanceKm: 1680,
    customsBorderPost: 'Malaba / Gatuna Integrated OSBP',
    activeTrucksEnRoute: 68,
    eSealStatus: 'TRANSIT_APPROVED',
    averageBorderClearanceHours: 2.1,
    tariffSavingsPercent: 38,
    primaryFreightTypes: ['Avocado Crates', 'Fresh Lake Tilapia', 'Specialty Tea', 'Medical Consumables'],
    liveTelemetry: {
      driverName: 'Juma Mwangi (Rig KCB-491P)',
      cargoTonnes: 32.0,
      sealBatteryPercent: 91,
      temperatureCelsius: 4.5,
      eSealQrCode: 'ESEAL-EAC-NRB-KGL-44820-BETA'
    }
  },
  {
    id: 'corridor-ng-gh-ci',
    corridorName: 'West African Coastal Mega-Highway (Lagos-Abidjan)',
    originCity: 'Lagos (Apapa)',
    originCountry: 'Nigeria',
    destinationCity: 'Abidjan (Port Bouët)',
    destinationCountry: "Côte d'Ivoire",
    transitDistanceKm: 1020,
    customsBorderPost: 'Seme-Krake / Noépé Joint Customs Post',
    activeTrucksEnRoute: 54,
    eSealStatus: 'TAMPER_CLEAR',
    averageBorderClearanceHours: 1.8,
    tariffSavingsPercent: 45,
    primaryFreightTypes: ['Packaged Consumer Goods', 'Textiles', 'Cassava Flour', 'Refined Cocoa Butter'],
    liveTelemetry: {
      driverName: 'Babafemi Adeleke (Truck LSR-902-XA)',
      cargoTonnes: 26.8,
      sealBatteryPercent: 94,
      temperatureCelsius: 24.0,
      eSealQrCode: 'ESEAL-ECOWAS-LOS-ABJ-19033-GAMMA'
    }
  },
  {
    id: 'corridor-za-zm',
    corridorName: 'Southern African Development Community (SADC) Spine',
    originCity: 'Durban Harbor',
    originCountry: 'South Africa',
    destinationCity: 'Lusaka Industrial Park',
    destinationCountry: 'Zambia',
    transitDistanceKm: 2150,
    customsBorderPost: 'Beitbridge / Chirundu One-Stop Border Post',
    activeTrucksEnRoute: 76,
    eSealStatus: 'LOCKED_VERIFIED',
    averageBorderClearanceHours: 2.4,
    tariffSavingsPercent: 35,
    primaryFreightTypes: ['Solar Energy Systems', 'Refrigerated Citrus', 'Mining Supplies', 'Grain Sacks'],
    liveTelemetry: {
      driverName: 'Sipho Ndlovu (Rig ND-881-332)',
      cargoTonnes: 34.2,
      sealBatteryPercent: 89,
      temperatureCelsius: 8.0,
      eSealQrCode: 'ESEAL-SADC-DBN-LUS-77312-DELTA'
    }
  }
];

export const INITIAL_VACCINE_NODES: SovereignVaccineColdChainNode[] = [
  {
    id: 'med-01',
    medicalFacilityName: 'Tikur Anbessa (Black Lion) Hospital Central Depot',
    city: 'Addis Ababa',
    country: 'Ethiopia',
    supplyType: 'VACCINES',
    targetTempRangeCelsius: '2.0°C – 8.0°C',
    currentLiveTempCelsius: 3.8,
    potenceIntegrityScore: 99.8,
    coldBoxBatteryHours: 36,
    dispatchCourierType: 'SOLAR_MOTO',
    etaMinutes: 14,
    assignedHospital: "St. Paul's Hospital Millennium Medical College",
    urgentStatus: 'CRITICAL_DISPATCH'
  },
  {
    id: 'med-02',
    medicalFacilityName: 'Kenyatta National Hospital Pharmacy Vault',
    city: 'Nairobi',
    country: 'Kenya',
    supplyType: 'INSULIN',
    targetTempRangeCelsius: '3.0°C – 7.0°C',
    currentLiveTempCelsius: 4.2,
    potenceIntegrityScore: 99.5,
    coldBoxBatteryHours: 42,
    dispatchCourierType: 'SOLAR_MOTO',
    etaMinutes: 18,
    assignedHospital: 'Aga Khan University Hospital Outreach Clinic',
    urgentStatus: 'MONITORED_TRANSIT'
  },
  {
    id: 'med-03',
    medicalFacilityName: 'Lagos University Teaching Hospital (LUTH)',
    city: 'Lagos (Idi-Araba)',
    country: 'Nigeria',
    supplyType: 'BLOOD_UNITS',
    targetTempRangeCelsius: '2.0°C – 6.0°C',
    currentLiveTempCelsius: 3.4,
    potenceIntegrityScore: 100.0,
    coldBoxBatteryHours: 28,
    dispatchCourierType: 'MED_EV',
    etaMinutes: 22,
    assignedHospital: 'Gbagada General Emergency Hospital',
    urgentStatus: 'CRITICAL_DISPATCH'
  },
  {
    id: 'med-04',
    medicalFacilityName: 'King Faisal Hospital Autonomous Medical Hub',
    city: 'Kigali',
    country: 'Rwanda',
    supplyType: 'ANTIVENOM',
    targetTempRangeCelsius: '2.0°C – 5.0°C',
    currentLiveTempCelsius: 3.1,
    potenceIntegrityScore: 99.9,
    coldBoxBatteryHours: 48,
    dispatchCourierType: 'VTOL_DRONE',
    etaMinutes: 11,
    assignedHospital: 'Rwamagana District Emergency Ward',
    urgentStatus: 'DELIVERED_COLD'
  }
];

export const INITIAL_CIRCULAR_BATTERIES: CircularBatterySecondLifeNode[] = [
  {
    id: 'bat-01',
    batteryPackId: 'PACK-BODA-LFP-842',
    previousVehicleType: 'BODA_BODA',
    currentSOHPercent: 74,
    totalDischargeCycles: 1840,
    secondLifeApplication: 'STREET_FOOD_KIOSK',
    microgridPartnerName: 'Bole Sambusa & Fresh Coffee Night Stand',
    locationCity: 'Addis Ababa, Ethiopia',
    carbonOffsetKg: 3240,
    driverTradeInCredits: 4200,
    healthStatus: 'OPTIMAL_SECOND_LIFE'
  },
  {
    id: 'bat-02',
    batteryPackId: 'PACK-BAJAJ-LFP-319',
    previousVehicleType: 'BAJAJ_RICKSHAW',
    currentSOHPercent: 71,
    totalDischargeCycles: 2110,
    secondLifeApplication: 'CLINIC_BACKUP',
    microgridPartnerName: 'Kibera Community Vaccine Refrigerator',
    locationCity: 'Nairobi, Kenya',
    carbonOffsetKg: 4850,
    driverTradeInCredits: 5600,
    healthStatus: 'ACTIVE_STORAGE'
  },
  {
    id: 'bat-03',
    batteryPackId: 'PACK-EV-VAN-089',
    previousVehicleType: 'EV_CARGO_VAN',
    currentSOHPercent: 78,
    totalDischargeCycles: 1420,
    secondLifeApplication: 'FARM_WATER_PUMP',
    microgridPartnerName: 'Rift Valley Solar Hydro-Cooperative',
    locationCity: 'Naivasha, Kenya',
    carbonOffsetKg: 6120,
    driverTradeInCredits: 8200,
    healthStatus: 'OPTIMAL_SECOND_LIFE'
  },
  {
    id: 'bat-04',
    batteryPackId: 'PACK-MOTO-LFP-551',
    previousVehicleType: 'BODA_BODA',
    currentSOHPercent: 73,
    totalDischargeCycles: 1950,
    secondLifeApplication: 'SOLAR_HOME_SYSTEM',
    microgridPartnerName: 'Yaba Tech Market Streetlights Mesh',
    locationCity: 'Lagos, Nigeria',
    carbonOffsetKg: 3890,
    driverTradeInCredits: 4800,
    healthStatus: 'OPTIMAL_SECOND_LIFE'
  }
];

export const INITIAL_VOICE_DIALECT_SESSIONS: PanAfricanVoiceDialectSession[] = [
  {
    id: 'voice-am-01',
    languageCode: 'am',
    languageName: 'Amharic (አማርኛ)',
    nativeScriptSample: 'ልዩ የበሬ ስጋ ጥብስ ከእንጀራ እና ከአዋዜ ጋር ከካትኛ ምግብ ቤት በፍጥነት አድርሱልኝ። ቦሌ መድኃኔዓለም ጀርባ።',
    recordedAudioDurationSeconds: 4.8,
    transcribedOrderText: 'ልዩ የበሬ ስጋ ጥብስ x2, እንጀራ x4, አዋዜ x1 - መዳረሻ: ቦሌ መድኃኔዓለም',
    translatedEnglishSummary: '2x Special Sautéed Beef Tibs with 4x Injera and spicy Awaze from Kategna Restaurant. Destination: Behind Bole Medhane Alem Church.',
    confidenceScore: 98.4,
    detectedFoodItems: ['ልዩ የበሬ ጥብስ (Special Beef Tibs)', 'እንጀራ (Injera Flatbread)', 'አዋዜ (Awaze Chili Sauce)'],
    targetRestaurantId: 'r1',
    targetRestaurantName: 'Kategna Restaurant (Addis Ababa)',
    deliveryLandmarkNote: 'Turn left behind Bole Medhane Alem Church, green gate with security bell.',
    audioVoicePrompt: 'https://actions.google.com/sounds/v1/human_voices/applause.ogg'
  },
  {
    id: 'voice-om-02',
    languageCode: 'om',
    languageName: 'Afaan Oromoo',
    nativeScriptSample: 'Nyaata aadaa Oromoo foon watii fi marqaa dafee naaf ergaa. Bolee Mikaa\'eel fuuldura.',
    recordedAudioDurationSeconds: 5.2,
    transcribedOrderText: 'Foon Watii x2, Marqaa Oromoo x1 - Bolee Mikaa\'eel',
    translatedEnglishSummary: '2x Roasted Tender Meat & 1x Traditional Oromo Porridge. Landmark: Opposite Bole Michael.',
    confidenceScore: 97.2,
    detectedFoodItems: ['Foon Watii (Tender Roasted Meat)', 'Marqaa Oromoo (Traditional Porridge)'],
    targetRestaurantId: 'r2',
    targetRestaurantName: 'Habesha 2000 Cultural Restaurant (Addis Ababa)',
    deliveryLandmarkNote: 'Opposite Bole Michael church, drop at compound guard kiosk.',
    audioVoicePrompt: 'https://actions.google.com/sounds/v1/human_voices/applause.ogg'
  },
  {
    id: 'voice-sw-03',
    languageCode: 'sw',
    languageName: 'Kiswahili',
    nativeScriptSample: 'Nahitaji samaki mzima wa kukaanga na ugali wa dona kutoka Mama Oliech, kisha ulete haraka Westlands.',
    recordedAudioDurationSeconds: 4.5,
    transcribedOrderText: 'Samaki Mzima wa Kukaanga x1, Ugali wa Dona x2, Sukuma Wiki x1 - Westlands',
    translatedEnglishSummary: '1x Whole Deep-Fried Lake Victoria Tilapia with Brown Ugali & Sukuma Wiki from Mama Oliech Seafood. Destination: Westlands, Nairobi.',
    confidenceScore: 99.1,
    detectedFoodItems: ['Samaki wa Kukaanga (Fried Tilapia)', 'Ugali wa Dona (Brown Cornmeal)', 'Sukuma Wiki (Collard Greens)'],
    targetRestaurantId: 'r4',
    targetRestaurantName: 'Mama Oliech Seafood Restaurant (Nairobi)',
    deliveryLandmarkNote: 'Near Sarit Centre Westlands roundabout, gate 4 blue door.',
    audioVoicePrompt: 'https://actions.google.com/sounds/v1/human_voices/applause.ogg'
  },
  {
    id: 'voice-yo-04',
    languageCode: 'yo',
    languageName: 'Èdè Yorùbá',
    nativeScriptSample: 'Ẹ jọ̀ọ́, ẹ fi àmàlà gbóná àti gbègìrì pẹ̀lú ewédú ránṣẹ́ láti The Yellow Chilli ní Victoria Island.',
    recordedAudioDurationSeconds: 5.6,
    transcribedOrderText: 'Àmàlá Dudu x2, Gbègìrì x1, Ewédú x1, Ogunfe (Goat Meat) x2 - Victoria Island',
    translatedEnglishSummary: '2x Steaming Hot Amala with Gbegiri bean stew, Ewedu and Assorted Goat Meat from The Yellow Chilli, Victoria Island, Lagos.',
    confidenceScore: 98.6,
    detectedFoodItems: ['Àmàlá Dudu (Yam Flour)', 'Gbègìrì Stew', 'Ewédú Leaves', 'Ogunfe (Spiced Goat Meat)'],
    targetRestaurantId: 'r5',
    targetRestaurantName: 'The Yellow Chilli Restaurant & Bar (Lagos)',
    deliveryLandmarkNote: 'Ahmadu Bello Way, opposite Eko Hotel gate, call on arrival.',
    audioVoicePrompt: 'https://actions.google.com/sounds/v1/human_voices/applause.ogg'
  },
  {
    id: 'voice-ti-05',
    languageCode: 'ti',
    languageName: 'Tigrinya (ትግርኛ)',
    nativeScriptSample: 'ዝበለፀ ፅሩይ ስጋ ጥብሲ ምስ ፃዕዳ ኢንጀራ ናብ ሓየሎም መንደር ይለኣኸለይ።',
    recordedAudioDurationSeconds: 4.9,
    transcribedOrderText: 'ፅሩይ ስጋ ጥብሲ x1, ፃዕዳ ኢንጀራ x3, በርበረ x1 - ሓየሎም መንደር',
    translatedEnglishSummary: '1x Prime Meat Tibs with 3x Pure Teff White Injera and fresh Berbere spice. Destination: Hayelom Village.',
    confidenceScore: 96.9,
    detectedFoodItems: ['ፅሩይ ስጋ ጥብሲ (Prime Beef Tibs)', 'ፃዕዳ ኢንጀራ (White Teff Injera)'],
    targetRestaurantId: 'r1',
    targetRestaurantName: 'Kategna Restaurant (Addis Ababa)',
    deliveryLandmarkNote: 'Hayelom junction, near the telecommunications tower.',
    audioVoicePrompt: 'https://actions.google.com/sounds/v1/human_voices/applause.ogg'
  }
];

export const INITIAL_COOPERATIVE_TREASURIES: MerchantCooperativeTreasuryNode[] = [
  {
    id: 'coop-addis',
    cooperativeHubName: 'Addis Ababa Merchant & Rider Sovereign Cooperative',
    country: 'Ethiopia',
    city: 'Addis Ababa',
    activeMerchantPartnersCount: 480,
    activeRiderMembersCount: 1250,
    totalTreasuryBalanceUsd: 142500,
    totalBirrEquivalent: 16387500,
    memberDividendsDistributedUsd: 28400,
    activeEmergencyLoansCount: 42,
    approvedRepairGrantsCount: 128,
    democraticProposalsCount: 6,
    topProposalTitle: 'Zero-Interest Battery Swap Vouchers for Rainy Season Couriers',
    votingDeadline: 'October 30, 2026',
    cooperativeVotePassedPercent: 88.4
  },
  {
    id: 'coop-nairobi',
    cooperativeHubName: 'Nairobi Boda & Food Artisans Mutual Union',
    country: 'Kenya',
    city: 'Nairobi',
    activeMerchantPartnersCount: 620,
    activeRiderMembersCount: 1890,
    totalTreasuryBalanceUsd: 185000,
    totalBirrEquivalent: 21275000,
    memberDividendsDistributedUsd: 36200,
    activeEmergencyLoansCount: 58,
    approvedRepairGrantsCount: 194,
    democraticProposalsCount: 8,
    topProposalTitle: 'Community Solar Charging Canopy on Ngong Road & Sarit Corridor',
    votingDeadline: 'November 5, 2026',
    cooperativeVotePassedPercent: 92.1
  },
  {
    id: 'coop-lagos',
    cooperativeHubName: 'Lagos Island Mama Put & Dispatch Treasury',
    country: 'Nigeria',
    city: 'Lagos',
    activeMerchantPartnersCount: 810,
    activeRiderMembersCount: 2400,
    totalTreasuryBalanceUsd: 210000,
    totalBirrEquivalent: 24150000,
    memberDividendsDistributedUsd: 48000,
    activeEmergencyLoansCount: 74,
    approvedRepairGrantsCount: 260,
    democraticProposalsCount: 10,
    topProposalTitle: 'Health Care & Fuel Subsidy Solidarity Fund for Rainstorms',
    votingDeadline: 'November 12, 2026',
    cooperativeVotePassedPercent: 94.6
  }
];
