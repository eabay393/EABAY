import {
  ShoppableLiveStream,
  LiveStreamProductTag,
  LiveChatMessage,
  WatchVideoReel,
  ReelComment,
  MasterclassDocuseries,
  DocuseriesEpisode,
  PlanetaryLiveCamera,
  WatchPartyRoom,
  WatchPartyParticipant
} from '../../types';

// ==========================================
// PART 1 (Phase 106): Live Shoppable Streams Data
// ==========================================
export const SEED_LIVE_STREAMS: ShoppableLiveStream[] = [
  {
    id: 'live_stream_01',
    title: 'Michelin Ramen Masterclass & Live Artisanal Kit Drop',
    streamerName: 'Chef Kenji Takahashi',
    streamerAvatarUrl: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80',
    streamerRole: 'Executive Chef & Noodle Artisan',
    viewerCount: 18420,
    likeCount: 94230,
    category: 'FOOD_AND_DINING',
    videoPreviewUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=80',
    streamQuality: '4K_60FPS',
    isLive: true,
    liveElapsedMinutes: 42,
    pinnedOffer: {
      code: 'RAMENLIVE25',
      description: 'Instant 25% OFF Artisanal Tonkotsu Kit during live broadcast',
      expiresInSeconds: 1420
    },
    featuredProducts: [
      {
        id: 'p_ramen_kit_01',
        productId: 'prod_ramen_tonkotsu',
        name: '48-Hour Tonkotsu Broth & Handcrafted Wave Noodles (Kit for 2)',
        price: 34.50,
        originalPrice: 46.00,
        imageUrl: 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=400&q=80',
        inStock: true,
        category: 'Artisanal Meal Kits',
        discountBadge: '25% LIVE DROP',
        timesPurchasedDuringStream: 684
      },
      {
        id: 'p_ramen_chashu_02',
        productId: 'prod_chashu_pork',
        name: 'Slow-Braised Kurobuta Chashu Belly Slices (300g Vacuum Pack)',
        price: 18.00,
        originalPrice: 24.00,
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
        inStock: true,
        category: 'Gourmet Ingredients',
        discountBadge: 'POPULAR',
        timesPurchasedDuringStream: 412
      },
      {
        id: 'p_ramen_egg_03',
        productId: 'prod_ajitsuke_tamago',
        name: 'Smoked Shoyu Ajitsuke Soft-Yolk Farm Eggs (Pack of 4)',
        price: 8.50,
        imageUrl: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=400&q=80',
        inStock: true,
        category: 'Fresh Toppings',
        timesPurchasedDuringStream: 289
      }
    ],
    recentChat: [
      {
        id: 'msg_01',
        senderName: 'Sarah Jenkins',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
        badge: 'VIP_VIEWER',
        text: 'The broth color is incredible!! Just ordered 2 kits to Kyoto!',
        timestamp: '1 min ago'
      },
      {
        id: 'msg_02',
        senderName: 'Marcus Vance',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        badge: 'VERIFIED_BUYER',
        text: 'Does the kit come with the black garlic oil drizzle?',
        timestamp: 'Just now'
      },
      {
        id: 'msg_03',
        senderName: 'Chef Kenji (Host)',
        avatarUrl: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=100&q=80',
        badge: 'CHEF_MOD',
        text: 'Yes Marcus! Fresh black garlic mayu is sealed in each kit!',
        timestamp: 'Just now',
        isPinnedAnnouncement: true
      }
    ]
  },
  {
    id: 'live_stream_02',
    title: 'Quantum Sensor & Next-Gen Spatial Audio Unboxing Drop',
    streamerName: 'Elena Rostova & TechLab X',
    streamerAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    streamerRole: 'Hardware Architect & Reviewer',
    viewerCount: 24190,
    likeCount: 153800,
    category: 'TECH_INNOVATION',
    videoPreviewUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
    streamQuality: '4K_60FPS',
    isLive: true,
    liveElapsedMinutes: 19,
    pinnedOffer: {
      code: 'SPATIAL100',
      description: '$100 Instant Instant Credit on First 500 Pre-Orders',
      expiresInSeconds: 840
    },
    featuredProducts: [
      {
        id: 'p_audio_01',
        productId: 'prod_spatial_headphones',
        name: 'EABAY Acoustic Quantum Spatial ANC Headset (Titanium Grey)',
        price: 349.00,
        originalPrice: 449.00,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80',
        inStock: true,
        category: 'Spatial Audio',
        discountBadge: 'PRE-ORDER EXCLUSIVE',
        timesPurchasedDuringStream: 894
      }
    ],
    recentChat: [
      {
        id: 'msg_tech_01',
        senderName: 'David K.',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        badge: 'TECH_GURU',
        text: 'Active noise cancellation at 45dB with graphene drivers is sick.',
        timestamp: '2 mins ago'
      }
    ]
  },
  {
    id: 'live_stream_03',
    title: 'High-Altitude Organic Micro-Roastery: Geisha Harvest & Cupping',
    streamerName: 'Don Alberto & Lucia',
    streamerAvatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    streamerRole: 'Direct-Trade Estate Growers',
    viewerCount: 11200,
    likeCount: 48900,
    category: 'FARM_TO_TABLE',
    videoPreviewUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80',
    streamQuality: '1080P_60FPS',
    isLive: true,
    liveElapsedMinutes: 35,
    featuredProducts: [
      {
        id: 'p_coffee_01',
        productId: 'prod_panama_geisha',
        name: 'Panama Boquete Natural Geisha Whole Bean (250g Tin)',
        price: 42.00,
        originalPrice: 55.00,
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80',
        inStock: true,
        category: 'Single Origin Coffee',
        discountBadge: 'LIMITED HARVEST',
        timesPurchasedDuringStream: 512
      }
    ],
    recentChat: []
  }
];

// ==========================================
// PART 2 (Phase 107): Short-Form Video Reels Data
// ==========================================
export const SEED_REELS: WatchVideoReel[] = [
  {
    id: 'reel_01',
    caption: 'Slicing A5 Miyazaki Wagyu ribeye with liquid gold bone marrow butter glaze ✨🥩 Order live now!',
    creatorName: 'Chef Dario Solis',
    creatorHandle: '@dariosolis_knife',
    creatorAvatarUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    videoUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    soundTitle: 'Original Audio - Sizzling Cast Iron Symphony (48kHz)',
    likeCount: 84920,
    commentCount: 1420,
    shareCount: 6310,
    durationSeconds: 28,
    category: 'CULINARY_CRAFT',
    taggedProduct: {
      id: 'p_wagyu_cut',
      productId: 'wagyu_a5_steak',
      name: 'A5 Miyazaki Wagyu Ribeye Steak (12oz Center Cut)',
      price: 119.00,
      imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=400&q=80',
      inStock: true,
      category: 'Butcher Shop Prime',
      discountBadge: 'FREE NEXT-DAY COLD DELIVERY',
      timesPurchasedDuringStream: 341
    },
    comments: [
      {
        id: 'c_01',
        authorName: 'Alex Mercer',
        authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80',
        content: 'That crust is pure perfection. Does it come with the compound butter recipe?',
        likes: 184,
        timeAgo: '2h ago'
      },
      {
        id: 'c_02',
        authorName: 'Chef Dario (Creator)',
        authorAvatar: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=80&q=80',
        content: 'Yes! The butter puck is sealed inside the insulated package ready to sear!',
        likes: 290,
        timeAgo: '1h ago'
      }
    ]
  },
  {
    id: 'reel_02',
    caption: 'How autonomous drone lockers deliver freshly roasted pizza in under 9 minutes across the bay 🚁🍕',
    creatorName: 'SkyDelivery Tech',
    creatorHandle: '@skydelivery_lab',
    creatorAvatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    videoUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    soundTitle: 'Electric Rotor Drone Whistle & Crisp Crust Crunch',
    likeCount: 124300,
    commentCount: 2890,
    shareCount: 15400,
    durationSeconds: 34,
    category: 'SPEED_DELIVERY',
    taggedProduct: {
      id: 'p_drone_pizza',
      productId: 'woodfired_neapolitan_truffle',
      name: 'Black Truffle & Wild Porcini Neapolitan Pizza',
      price: 26.00,
      imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80',
      inStock: true,
      category: 'Fast Drone Route',
      discountBadge: '9-MIN GUARANTEE',
      timesPurchasedDuringStream: 940
    },
    comments: [
      {
        id: 'c_drone_01',
        authorName: 'Chloe Bennett',
        authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=80&q=80',
        content: 'I received mine still steaming on the rooftop pod! Unreal tech.',
        likes: 421,
        timeAgo: '4h ago'
      }
    ]
  },
  {
    id: 'reel_03',
    caption: 'Exploring Tokyo’s secret 4-seat Yakitori bar hidden 3 levels underground in Omoide Yokocho 🏮🍢',
    creatorName: 'Maya Tanaka',
    creatorHandle: '@mayaintokyo',
    creatorAvatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    videoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    soundTitle: 'Tokyo Rain & Bincho-Tan Charcoal Pops',
    likeCount: 98400,
    commentCount: 1780,
    shareCount: 8900,
    durationSeconds: 45,
    category: 'URBAN_EXPLORE',
    comments: []
  }
];

// ==========================================
// PART 3 (Phase 108): Masterclasses & Docuseries Data
// ==========================================
export const SEED_MASTERCLASSES: MasterclassDocuseries[] = [
  {
    id: 'docu_01',
    seriesTitle: 'The Culinary Alchemist: Molecular Gastronomy & Flavor Physics',
    genre: 'CULINARY_ACADEMY',
    leadInstructor: 'Chef Heston Blumenthal & Dr. Rachel Thorne',
    instructorCredentials: '3-Star Michelin Innovator & MIT Biophysics Sensory Chair',
    totalEpisodes: 6,
    totalHours: 4.5,
    heroBannerUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80',
    synopsis: 'Explore the boundaries between quantum thermodynamic heat transfer, aroma compound volatility, and modern plating artistry in 4K HDR.',
    audienceRating: 4.96,
    difficultyLevel: 'INTERMEDIATE',
    episodes: [
      {
        id: 'ep_01_01',
        seasonNumber: 1,
        episodeNumber: 1,
        title: 'Episode 1: The Maillard Singularity & Cryogenic Searing',
        durationMinutes: 44,
        thumbnailUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
        videoUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
        synopsis: 'Discover why ultra-rapid liquid nitrogen dipping prior to 600°C charcoal searing yields a crust 4x crispier with zero gray-band overcooking.',
        releaseDate: 'October 2026',
        instructorOrHost: 'Chef Heston Blumenthal',
        instructorTitle: 'Culinary Master',
        ratingScore: 4.98,
        keyTakeaways: [
          'Liquid nitrogen crust locking technique',
          'Enzymatic breakdown speeds at 54°C center core',
          'Aroma capture using rotary evaporators'
        ],
        chapters: [
          { id: 'ch_01', timestampSeconds: 0, title: 'Introduction to Surface Thermomechanics', description: 'Why moisture inhibits caramelization.' },
          { id: 'ch_02', timestampSeconds: 780, title: 'Cryogenic Crust Flash Dip', description: 'Safety and precision timing in liquid nitrogen.' },
          { id: 'ch_03', timestampSeconds: 1540, title: 'Charcoal Infrared Radiance', description: 'Direct infrared radiation versus convective roasting.' },
          { id: 'ch_04', timestampSeconds: 2200, title: 'Sensory Tasting & Texture Analysis', description: 'Tensile bite test and flavor longevity.' }
        ]
      },
      {
        id: 'ep_01_02',
        seasonNumber: 1,
        episodeNumber: 2,
        title: 'Episode 2: Emulsions & Hydrocolloid Textures',
        durationMinutes: 38,
        thumbnailUrl: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=600&q=80',
        videoUrl: 'https://images.unsplash.com/photo-1551218808-94e220e084d2?auto=format&fit=crop&w=1200&q=80',
        synopsis: 'Master gellan gum, agar-agar, and methylcellulose to construct hot gels, transparent broths, and oil spheres that melt at body temperature.',
        releaseDate: 'October 2026',
        instructorOrHost: 'Dr. Rachel Thorne',
        instructorTitle: 'Food Physicist',
        ratingScore: 4.94,
        keyTakeaways: [
          'Gellan gum fluid gels with zero syneresis',
          'Transglutaminase meat bonding precision'
        ],
        chapters: [
          { id: 'ch_21', timestampSeconds: 0, title: 'Principles of Dispersion', description: 'Viscosity modification without muting flavor.' },
          { id: 'ch_22', timestampSeconds: 920, title: 'Constructing the Zero-Fat Cream', description: 'High-shear shearing of hydrocolloids.' }
        ]
      }
    ]
  },
  {
    id: 'docu_02',
    seriesTitle: 'Planetary Engineering: Building Human Habitats on Cislunar & Martian Frontiers',
    genre: 'PLANETARY_ENGINEERING',
    leadInstructor: 'Dr. Evelyn Sterling & Aerospace Habitat Consortia',
    instructorCredentials: 'Former Chief Habitat Architect & CELSS Pioneer',
    totalEpisodes: 8,
    totalHours: 6.2,
    heroBannerUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80',
    synopsis: 'A deep architectural expedition into closed-loop life support, regolith sintering, radiation storm shelters, and interplanetary logistics networks.',
    audienceRating: 4.98,
    difficultyLevel: 'ADVANCED_TECHNICAL',
    episodes: [
      {
        id: 'ep_02_01',
        seasonNumber: 1,
        episodeNumber: 1,
        title: 'Episode 1: The First 100 Days of Lunar Sintering',
        durationMinutes: 48,
        thumbnailUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80',
        videoUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
        synopsis: 'How autonomous microwave sintering rovers build pressurized domes from raw ilmenite and basalt at the Lunar South Pole Shackleton Crater.',
        releaseDate: 'September 2026',
        instructorOrHost: 'Dr. Evelyn Sterling',
        instructorTitle: 'Aerospace Architect',
        ratingScore: 4.99,
        keyTakeaways: [
          'Direct microwave coupling of iron nanoparticles in lunar regolith',
          'Vacuum structural integrity at -180°C to +120°C thermal swings'
        ],
        chapters: [
          { id: 'ch_31', timestampSeconds: 0, title: 'The Polar Ice Traps of Shackleton', description: 'Volatile trapping and topography analysis.' },
          { id: 'ch_32', timestampSeconds: 880, title: 'Microwave Sintering Robotics', description: '2.45 GHz resonant cavity consolidation.' }
        ]
      }
    ]
  }
];

// ==========================================
// PART 4 (Phase 109): Planetary Live Cameras Data
// ==========================================
export const SEED_PLANETARY_CAMS: PlanetaryLiveCamera[] = [
  {
    id: 'cam_iss_cupola',
    camName: 'ISS Cupola Ultra-HD Live Earth Horizon Cam',
    locationLabel: 'Low Earth Orbit (421 km Altitude)',
    vesselOrInstallation: 'ISS_ORBITAL_STATION',
    feedResolution: '4K_ULTRA_HD',
    feedUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    aspectRatio: '16:9',
    spectralFilterMode: 'OPTICAL_TRUE_COLOR',
    orbitalVelocityKmPerSec: 7.66,
    altitudeKm: 421.4,
    coordinates: {
      lat: 28.5383,
      lng: -80.6792,
      targetName: 'Orbital Sunset over South Atlantic'
    },
    radiationFluxMicroSievertsPerHour: 24.2,
    solarIlluminationPct: 98.4,
    telemetryNotes: 'Passing through southern daylight terminator into orbital twilight. Atmosphere scattering blue Rayleigh boundary visible.'
  },
  {
    id: 'cam_ocean_abyss',
    camName: 'Mariana Trench Challenger Deep Abyssal Submersible Cam',
    locationLabel: 'Western Pacific (-10,928m Depth)',
    vesselOrInstallation: 'OCEANIC_MARIANA_ABYSS',
    feedResolution: '4K_ULTRA_HD',
    feedUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80',
    aspectRatio: '16:9',
    spectralFilterMode: 'INFRARED_THERMOGRAPHY',
    coordinates: {
      lat: 11.3733,
      lng: 142.5917,
      targetName: 'Hydrothermal Serpentine Vent Chimney'
    },
    radiationFluxMicroSievertsPerHour: 0.08,
    solarIlluminationPct: 0.0,
    telemetryNotes: 'Ambient hydrostatic pressure 1,086 bar (15,750 psi). Bioluminescent ctenophores and superheated fluid plumes detected.'
  },
  {
    id: 'cam_mars_jezero',
    camName: 'Mars Jezero Crater Ancient Delta Panoramic Cam',
    locationLabel: 'Jezero Crater, Mars (225 Million km from Earth)',
    vesselOrInstallation: 'MARS_PERSEVERANCE_ROVER',
    feedResolution: '1080P_ENHANCED_OPTICS',
    feedUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1200&q=80',
    aspectRatio: '16:9',
    spectralFilterMode: 'MULTISPECTRAL_ATMOSPHERE',
    coordinates: {
      lat: 18.38,
      lng: 77.58,
      targetName: 'Kodiak Butte Layered Sediments'
    },
    radiationFluxMicroSievertsPerHour: 280.0,
    solarIlluminationPct: 82.5,
    telemetryNotes: 'Local Sol 1248 afternoon. Surface wind speed 7.2 m/s from NW. Atmospheric dust tau index 0.42.'
  },
  {
    id: 'cam_starbase_launch',
    camName: 'Starbase Mega-Bay & Orbital Launchpad 360 Feed',
    locationLabel: 'Boca Chica Starbase, Gulf Coast',
    vesselOrInstallation: 'STARBASE_ORBITAL_LAUNCHPAD',
    feedResolution: '4K_ULTRA_HD',
    feedUrl: 'https://images.unsplash.com/photo-1517976487502-59828e5c1d68?auto=format&fit=crop&w=1200&q=80',
    aspectRatio: '16:9',
    spectralFilterMode: 'OPTICAL_TRUE_COLOR',
    coordinates: {
      lat: 25.997,
      lng: -97.157,
      targetName: 'Super Heavy Booster Cryogenic Load Tank Farm'
    },
    radiationFluxMicroSievertsPerHour: 0.12,
    solarIlluminationPct: 100.0,
    telemetryNotes: 'Liquid methane and liquid oxygen sub-cooling chillers active. Launch mount acoustic water deluge test armed.'
  }
];

// ==========================================
// PART 5 (Phase 110): Watch Party Rooms Data
// ==========================================
export const SEED_WATCH_PARTY_ROOM: WatchPartyRoom = {
  id: 'room_squad_99',
  roomCode: 'WATCH-8921-EABAY',
  roomTitle: 'Friday Gourmet Tasting & Planetary Premiere Squad',
  hostName: 'Sarah Jenkins',
  activeVideoTitle: 'The Culinary Alchemist: Episode 1 (4K HDR)',
  playbackPositionSeconds: 842,
  playbackDurationSeconds: 2640,
  isPlaying: true,
  participants: [
    {
      id: 'usr_01',
      name: 'Sarah Jenkins (Host)',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
      isHost: true,
      isSpeaking: true,
      selectedDishCount: 2
    },
    {
      id: 'usr_02',
      name: 'David Vance',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
      isHost: false,
      isSpeaking: false,
      selectedDishCount: 1
    },
    {
      id: 'usr_03',
      name: 'Elena Rostova',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
      isHost: false,
      isSpeaking: false,
      selectedDishCount: 1
    },
    {
      id: 'usr_04',
      name: 'Kenji T.',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
      isHost: false,
      isSpeaking: false,
      selectedDishCount: 0
    }
  ],
  groupOrderTray: {
    restaurantName: 'Kyoto Ramen Craft & Robata Bar',
    items: [
      {
        userId: 'usr_01',
        userName: 'Sarah',
        dishName: 'Smoked Shoyu Tonkotsu Ramen w/ Extra Chashu',
        price: 19.50
      },
      {
        userId: 'usr_01',
        userName: 'Sarah',
        dishName: 'Pan-Fried Wagyu Gyoza (6 pcs)',
        price: 11.00
      },
      {
        userId: 'usr_02',
        userName: 'David',
        dishName: 'Spicy Black Garlic Tan Tan Ramen',
        price: 18.50
      },
      {
        userId: 'usr_03',
        userName: 'Elena',
        dishName: 'Crispy Karaage Chicken Bites w/ Yuzu Mayo',
        price: 12.50
      }
    ],
    subtotal: 61.50,
    isOrderingLocked: false
  },
  roomMessages: [
    {
      id: 'rm_01',
      senderName: 'Sarah',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80',
      text: 'Welcome everyone! I synced our playback to the liquid nitrogen sear segment!',
      time: '8:40 PM'
    },
    {
      id: 'rm_02',
      senderName: 'David',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80',
      text: 'Just added the spicy tan tan ramen to our group tray. Who else wants gyoza?',
      time: '8:41 PM'
    },
    {
      id: 'rm_03',
      senderName: 'Elena',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80',
      text: 'Added karaage! Let’s trigger checkout before the episode ends so delivery arrives during the finale!',
      time: '8:42 PM'
    }
  ]
};

// ==========================================
// Service Operations & Helpers
// ==========================================
export class WatchHubService {
  private static instance: WatchHubService;
  private liveStreams: ShoppableLiveStream[] = [...SEED_LIVE_STREAMS];
  private reels: WatchVideoReel[] = [...SEED_REELS];
  private docuseries: MasterclassDocuseries[] = [...SEED_MASTERCLASSES];
  private planetaryCams: PlanetaryLiveCamera[] = [...SEED_PLANETARY_CAMS];
  private watchPartyRoom: WatchPartyRoom = { ...SEED_WATCH_PARTY_ROOM };

  private constructor() {}

  public static getInstance(): WatchHubService {
    if (!WatchHubService.instance) {
      WatchHubService.instance = new WatchHubService();
    }
    return WatchHubService.instance;
  }

  // --- Part 1 Operations ---
  public getLiveStreams(): ShoppableLiveStream[] {
    return this.liveStreams;
  }

  public sendLiveStreamChat(streamId: string, senderName: string, text: string): LiveChatMessage {
    const stream = this.liveStreams.find(s => s.id === streamId);
    const newMsg: LiveChatMessage = {
      id: `chat_${Date.now()}`,
      senderName,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
      badge: 'VERIFIED_BUYER',
      text,
      timestamp: 'Just now'
    };
    if (stream) {
      stream.recentChat.push(newMsg);
      stream.likeCount += 12;
    }
    return newMsg;
  }

  public likeLiveStream(streamId: string): number {
    const stream = this.liveStreams.find(s => s.id === streamId);
    if (stream) {
      stream.likeCount += 1;
      return stream.likeCount;
    }
    return 0;
  }

  // --- Part 2 Operations ---
  public getReels(): WatchVideoReel[] {
    return this.reels;
  }

  public toggleLikeReel(reelId: string): { isLiked: boolean; count: number } {
    const reel = this.reels.find(r => r.id === reelId);
    if (!reel) return { isLiked: false, count: 0 };
    reel.isLikedByUser = !reel.isLikedByUser;
    reel.likeCount += reel.isLikedByUser ? 1 : -1;
    return { isLiked: !!reel.isLikedByUser, count: reel.likeCount };
  }

  public toggleBookmarkReel(reelId: string): boolean {
    const reel = this.reels.find(r => r.id === reelId);
    if (!reel) return false;
    reel.isBookmarkedByUser = !reel.isBookmarkedByUser;
    return !!reel.isBookmarkedByUser;
  }

  public addReelComment(reelId: string, authorName: string, content: string): ReelComment {
    const reel = this.reels.find(r => r.id === reelId);
    const comment: ReelComment = {
      id: `rc_${Date.now()}`,
      authorName,
      authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80',
      content,
      likes: 1,
      timeAgo: 'Just now'
    };
    if (reel) {
      reel.comments.unshift(comment);
      reel.commentCount += 1;
    }
    return comment;
  }

  // --- Part 3 Operations ---
  public getDocuseries(): MasterclassDocuseries[] {
    return this.docuseries;
  }

  // --- Part 4 Operations ---
  public getPlanetaryCams(): PlanetaryLiveCamera[] {
    return this.planetaryCams;
  }

  public toggleCameraFilter(camId: string): string {
    const cam = this.planetaryCams.find(c => c.id === camId);
    if (!cam) return 'OPTICAL_TRUE_COLOR';
    const modes: PlanetaryLiveCamera['spectralFilterMode'][] = [
      'OPTICAL_TRUE_COLOR',
      'INFRARED_THERMOGRAPHY',
      'MULTISPECTRAL_ATMOSPHERE'
    ];
    const currentIndex = modes.indexOf(cam.spectralFilterMode);
    cam.spectralFilterMode = modes[(currentIndex + 1) % modes.length];
    return cam.spectralFilterMode;
  }

  // --- Part 5 Operations ---
  public getWatchPartyRoom(): WatchPartyRoom {
    return this.watchPartyRoom;
  }

  public togglePartyPlayback(): boolean {
    this.watchPartyRoom.isPlaying = !this.watchPartyRoom.isPlaying;
    return this.watchPartyRoom.isPlaying;
  }

  public addDishToPartyTray(userName: string, dishName: string, price: number): void {
    this.watchPartyRoom.groupOrderTray.items.push({
      userId: `usr_${Date.now()}`,
      userName,
      dishName,
      price
    });
    this.watchPartyRoom.groupOrderTray.subtotal = +(
      this.watchPartyRoom.groupOrderTray.subtotal + price
    ).toFixed(2);
  }

  public sendWatchPartyMessage(senderName: string, text: string): void {
    this.watchPartyRoom.roomMessages.push({
      id: `rm_${Date.now()}`,
      senderName,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  }
}

export const watchHubService = WatchHubService.getInstance();
