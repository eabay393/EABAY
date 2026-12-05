import {
  AfricanLandmarkDispatchNode,
  AfricanMultiModalFleetVehicle,
  InstantDriverPayoutTransaction,
  AfricanLowBandwidthOrderSession,
  PanAfricanFarmCooperativeHub
} from '../../types';

// ==========================================
// INITIAL DATA FOR PHASES 131 - 135
// ==========================================

export const INITIAL_LANDMARK_NODES: AfricanLandmarkDispatchNode[] = [
  {
    id: 'node-addis-bole',
    landmarkName: 'Bole Medhane Alem & Edna Mall Junction',
    city: 'Addis Ababa',
    country: 'Ethiopia',
    what3wordsCode: '///spices.flavour.aroma',
    plusCode: '6GX5+8X Addis Ababa',
    landmarkCategory: 'CIVIC_MONUMENT',
    gatePassRequired: true,
    gatePassSecurityCode: 'GATE-774-ETH',
    landmarkPhotoUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&auto=format&fit=crop',
    audioDirectionsPrompt: 'Turn left at the Total station, pass the blue gated compound, building 3 on right.',
    linkedImportantPlaces: ['Kategna Restaurant (Bole)', 'Habesha 2000 Cultural Dining', 'Tomoca Coffee Heritage'],
    lastDispatchedOrderTime: '2 mins ago'
  },
  {
    id: 'node-nairobi-westlands',
    landmarkName: 'Sarit Centre & Mpaka Road Roundabout',
    city: 'Nairobi',
    country: 'Kenya',
    what3wordsCode: '///sunshine.market.breeze',
    plusCode: 'PR8P+4R Nairobi',
    landmarkCategory: 'ROUNDABOUT_SQUARE',
    gatePassRequired: false,
    landmarkPhotoUrl: 'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=800&auto=format&fit=crop',
    audioDirectionsPrompt: 'Pass the petrol station, right at the security barrier, rider entrance lane 2.',
    linkedImportantPlaces: ['254 Urban Kitchen & Grill', 'Mama Oliech Seafood Sanctuary', 'Carnivore Experience Nairobi'],
    lastDispatchedOrderTime: 'Just now'
  },
  {
    id: 'node-lagos-vi',
    landmarkName: 'Adetokunbo Ademola & Victoria Island Gate Hub',
    city: 'Lagos',
    country: 'Nigeria',
    what3wordsCode: '///lagoon.palms.ocean',
    plusCode: 'CR48+7J Lagos',
    landmarkCategory: 'SECURITY_BARRIER_GATE',
    gatePassRequired: true,
    gatePassSecurityCode: 'VI-ACCESS-902',
    landmarkPhotoUrl: 'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=800&auto=format&fit=crop',
    audioDirectionsPrompt: 'Show digital Eabay gate pass at Estate Gate 4, follow avenue to block C.',
    linkedImportantPlaces: ['The Yellow Chilli Gourmet', 'Nkoyo Heritage African Cuisine', 'Terra Kulture Arts Cafe'],
    lastDispatchedOrderTime: '4 mins ago'
  },
  {
    id: 'node-kigali-kimihurura',
    landmarkName: 'Kigali Convention Centre & Roundabout Corridor',
    city: 'Kigali',
    country: 'Rwanda',
    what3wordsCode: '///clean.hills.horizon',
    plusCode: '43QC+7X Kigali',
    landmarkCategory: 'CIVIC_MONUMENT',
    gatePassRequired: false,
    landmarkPhotoUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&auto=format&fit=crop',
    audioDirectionsPrompt: 'Dedicated EV moto lane near green roundabout, drop-off at reception foyer.',
    linkedImportantPlaces: ['Heaven Restaurant & Boutique', 'Repub Lounge Kigali', 'Inzora Rooftop Bistro'],
    lastDispatchedOrderTime: '1 min ago'
  }
];

export const INITIAL_MULTIMODAL_FLEET: AfricanMultiModalFleetVehicle[] = [
  {
    id: 'fleet-boda-01',
    vehicleType: 'BODA_BODA_MOTORCYCLE',
    plateNumber: 'ETH-AA-3-98214',
    driverName: 'Dawit Mengistu',
    driverPhone: '+251 91 144 8821',
    batterySwapStationNear: 'Meskel Square Solar Swap Station #02',
    currentBatteryPercent: 94,
    activePillionOrdersCount: 2,
    roughTerrainSuspensionRating: 9.6,
    operationalCity: 'Addis Ababa',
    assignedRestaurant: 'Kategna Restaurant (Bole)',
    status: 'EN_ROUTE_PICKUP'
  },
  {
    id: 'fleet-bajaj-02',
    vehicleType: 'BAJAJ_TUK_TUK',
    plateNumber: 'ETH-HW-2-44109',
    driverName: 'Yonas Tadesse',
    driverPhone: '+251 92 881 3302',
    batterySwapStationNear: 'Hawassa Lakeview Swap Hub',
    currentBatteryPercent: 88,
    activePillionOrdersCount: 4,
    roughTerrainSuspensionRating: 9.1,
    operationalCity: 'Hawassa',
    assignedRestaurant: 'Habesha 2000 Cultural Dining',
    status: 'NAVIGATING_UNPAVED_CORRIDOR'
  },
  {
    id: 'fleet-ev-cargo-03',
    vehicleType: 'SOLAR_EV_CARGO_BIKE',
    plateNumber: 'KNY-KDA-772M',
    driverName: 'Brian Otieno',
    driverPhone: '+254 712 990 411',
    batterySwapStationNear: 'Westlands Solar Swap Grid #05',
    currentBatteryPercent: 78,
    activePillionOrdersCount: 3,
    roughTerrainSuspensionRating: 8.8,
    operationalCity: 'Nairobi',
    assignedRestaurant: '254 Urban Kitchen & Grill',
    status: 'AT_RESTAURANT'
  },
  {
    id: 'fleet-van-04',
    vehicleType: 'FOUR_WHEEL_VAN',
    plateNumber: 'NGR-LAG-552-XD',
    driverName: 'Emeka Nwosu',
    driverPhone: '+234 803 551 2290',
    batterySwapStationNear: 'Victoria Island DC Fast Charging Hub',
    currentBatteryPercent: 85,
    activePillionOrdersCount: 8,
    roughTerrainSuspensionRating: 9.4,
    operationalCity: 'Lagos',
    assignedRestaurant: 'The Yellow Chilli Gourmet',
    status: 'DELIVERED_AT_GATE'
  }
];

export const INITIAL_INSTANT_PAYOUTS: InstantDriverPayoutTransaction[] = [
  {
    id: 'payout-tb-991',
    driverId: 'drv-dawit-01',
    driverName: 'Dawit Mengistu',
    provider: 'TELEBIRR',
    amount: 1450.00,
    currency: 'ETB',
    transactionRef: 'TB-INST-20261015-8842',
    instantDisbursalStatus: 'DISBURSED_INSTANTLY',
    disbursementLatencySeconds: 1.4,
    timestampIso: new Date(Date.now() - 1000 * 60 * 3).toISOString()
  },
  {
    id: 'payout-cbe-882',
    driverId: 'drv-yonas-02',
    driverName: 'Yonas Tadesse',
    provider: 'CBE_BIRR',
    amount: 2100.00,
    currency: 'ETB',
    transactionRef: 'CBE-DIRECT-773199',
    instantDisbursalStatus: 'DISBURSED_INSTANTLY',
    disbursementLatencySeconds: 2.1,
    timestampIso: new Date(Date.now() - 1000 * 60 * 12).toISOString()
  },
  {
    id: 'payout-mpesa-774',
    driverId: 'drv-brian-03',
    driverName: 'Brian Otieno',
    provider: 'M_PESA',
    amount: 3850.00,
    currency: 'KES',
    transactionRef: 'QJD88291K-MPESA',
    instantDisbursalStatus: 'DISBURSED_INSTANTLY',
    disbursementLatencySeconds: 0.9,
    timestampIso: new Date(Date.now() - 1000 * 60 * 25).toISOString()
  },
  {
    id: 'payout-momo-552',
    driverId: 'drv-emeka-04',
    driverName: 'Emeka Nwosu',
    provider: 'MTN_MOMO',
    amount: 32000.00,
    currency: 'NGN',
    transactionRef: 'MTN-PAY-55102948',
    instantDisbursalStatus: 'DISBURSED_INSTANTLY',
    disbursementLatencySeconds: 1.8,
    timestampIso: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  }
];

export const INITIAL_LOW_BANDWIDTH_SESSIONS: AfricanLowBandwidthOrderSession[] = [
  {
    id: 'session-amharic-voice-01',
    clientMode: 'VOICE_ASSISTED_AMHARIC',
    compressedPayloadKb: 14.2,
    voiceTranscript: 'ሁለት ልዩ የክብረ በዓል ጥብስ ከእንጀራ እና ተጨማሪ አዋዜ ጋር ይላኩልኝ',
    resolvedMenuDish: 'Special Feast Tibs with Fresh Injera & Extra Awaze',
    selectedRestaurantName: 'Kategna Restaurant (Bole)',
    networkLatencyMs: 42,
    batteryOptimizationLevel: 'MAXIMUM_SAVER_MODE',
    orderStatus: 'CONFIRMED_VOICE_AI'
  },
  {
    id: 'session-lite-2g-02',
    clientMode: 'LITE_2G_PACKET',
    compressedPayloadKb: 9.8,
    resolvedMenuDish: 'Whole Grilled Tilapia Fish with Ugali & Kachumbari',
    selectedRestaurantName: 'Mama Oliech Seafood Sanctuary',
    networkLatencyMs: 85,
    batteryOptimizationLevel: 'AGGRESSIVE_BACKGROUND_HIBERNATION',
    orderStatus: 'DISPATCHED_TO_BODA'
  },
  {
    id: 'session-swahili-voice-03',
    clientMode: 'VOICE_ASSISTED_SWAHILI',
    compressedPayloadKb: 16.5,
    voiceTranscript: 'Nataka biryani ya kuku mara mbili na chapati nne za moto',
    resolvedMenuDish: 'Swahili Spiced Chicken Biryani with Fresh Chapati',
    selectedRestaurantName: '254 Urban Kitchen & Grill',
    networkLatencyMs: 50,
    batteryOptimizationLevel: 'MAXIMUM_SAVER_MODE',
    orderStatus: 'CONFIRMED_VOICE_AI'
  }
];

export const INITIAL_FARM_COOPERATIVES: PanAfricanFarmCooperativeHub[] = [
  {
    id: 'coop-oromia-coffee-teff',
    cooperativeName: 'Oromia Highland Heirloom Teff & Organic Coffee Union',
    country: 'Ethiopia',
    farmingRegion: 'Bishoftu & Jimma Agro-Corridor',
    primaryProduce: 'White Magna Teff, Yirgacheffe Grade-1 Green Beans & Organic Honey',
    solarRefrigeratedTransitTempCelsius: 4.0,
    destinationCity: 'Addis Ababa',
    directRestaurantPartners: ['Kategna Restaurant (Bole)', 'Habesha 2000 Cultural Dining', 'Tomoca Coffee Heritage'],
    certifiedOrganicStandard: true,
    bulkAvailableMetricTons: 18.5,
    fairTradeDirectPayoutPercent: 91.5,
    activeDispatchVansCount: 6
  },
  {
    id: 'coop-riftvalley-greens',
    cooperativeName: 'Great Rift Valley Smallholder Vegetable Alliance',
    country: 'Kenya',
    farmingRegion: 'Naivasha & Nakuru Fertile Plains',
    primaryProduce: 'Crisp Sukuma Wiki, Sweet Hass Avocados & Highland Potatoes',
    solarRefrigeratedTransitTempCelsius: 3.5,
    destinationCity: 'Nairobi',
    directRestaurantPartners: ['254 Urban Kitchen & Grill', 'Mama Oliech Seafood Sanctuary'],
    certifiedOrganicStandard: true,
    bulkAvailableMetricTons: 24.0,
    fairTradeDirectPayoutPercent: 89.0,
    activeDispatchVansCount: 8
  },
  {
    id: 'coop-kigali-horticulture',
    cooperativeName: 'Kigali Thousand Hills Cooperative',
    country: 'Rwanda',
    farmingRegion: 'Musanze Volcanic Slopes',
    primaryProduce: 'Volcanic Grown Tree Tomatoes, Organic Plantains & Passionfruit',
    solarRefrigeratedTransitTempCelsius: 4.5,
    destinationCity: 'Kigali',
    directRestaurantPartners: ['Heaven Restaurant & Boutique', 'Repub Lounge Kigali'],
    certifiedOrganicStandard: true,
    bulkAvailableMetricTons: 12.2,
    fairTradeDirectPayoutPercent: 93.0,
    activeDispatchVansCount: 4
  }
];
