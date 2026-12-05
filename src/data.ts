import { 
  Restaurant, MenuItem, MenuCategory, RestaurantReview, RestaurantPromotion, Order,
  Shop, Product, ProductCategory, GroceryCategory, ProductReview, ProductReturn, SellerSettlement,
  Hotel, Room, HotelBooking, HotelReview, HotelPromotion, HotelSettlement,
  Job, EmployerProfile, JobApplication, JobAlert, JobSeekerProfile, JobMessage,
  PackageOrder
} from './types';

export const DEMO_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest-001',
    ownerId: 'demo-owner-1',
    ownerName: 'Abebe Bikila',
    name: 'Addis Spice',
    email: 'info@addisspice.et',
    phone: '+251 91 123 4567',
    whatsapp: '+251 91 123 4567',
    customerSupportWhatsapp: '+251 91 123 4567',
    orderWhatsapp: '+251 91 765 4321',
    website: 'https://addisspice.et',
    socialLinks: {
      facebook: 'https://facebook.com/addisspice',
      instagram: 'https://instagram.com/addisspice',
      twitter: 'https://twitter.com/addisspice'
    },
    cuisine: ['Ethiopian', 'African', 'Dinner'],
    description: 'Authentic Ethiopian cuisine with a modern twist. Experience the rich flavors of injera and wot, hand-crafted daily with heritage spices.',
    logoUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    rating: 4.8,
    reviewCount: 342,
    deliveryFee: 2.50,
    minOrder: 15.00,
    deliveryRadius: 10,
    deliveryTimeMin: 30,
    deliveryTimeMax: 45,
    isOpen: true,
    isPublished: true,
    openingHours: '10:00 AM - 10:00 PM',
    hasDelivery: true,
    hasTakeaway: true,
    hasEatIn: true,
    takeawayInstructions: 'Collect your freshly packed meal at Counter #1. Please quote your EABAY Order Number.',
    takeawayEstimatedPrepTime: 20,
    eatInInstructions: 'Tables reserved for up to 90 minutes. Traditional coffee ceremony available on weekends.',
    eatInMaxGuests: 8,
    location: {
      country: 'Ethiopia',
      countryCode: 'ET',
      city: 'Addis Ababa',
      address: '123 Bole Road, Olympia Square',
      region: 'Addis Ababa',
      town: 'Bole',
      district: 'Bole Atlas'
    },
    countryCode: 'ET',
    status: 'APPROVED',
    verificationDocuments: [
      { id: 'doc-1', type: 'Business License', name: 'bole_trade_license_2026.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 30 },
      { id: 'doc-2', type: 'Food Hygiene Certificate', name: 'addis_health_hygiene_cert.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 25 },
      { id: 'doc-3', type: 'Tax ID / TIN', name: 'ethiopia_tin_cert.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 20 }
    ],
    paymentSettings: {
      currency: 'ETB',
      acceptedMethods: [
        { id: 'c1', name: 'Cash on Delivery', type: 'CASH', isEnabled: true, requiresProof: false },
        { id: 'c2', name: 'Telebirr SuperApp', type: 'MOBILE_MONEY', isEnabled: true, requiresProof: true, accountNumber: '0911234567', accountHolder: 'Addis Spice Bole' },
        { id: 'c3', name: 'Commercial Bank of Ethiopia (CBE)', type: 'BANK_TRANSFER', isEnabled: true, requiresProof: true, accountNumber: '100023456789', accountHolder: 'Addis Spice PLC' },
        { id: 'c4', name: 'Debit / Credit Card', type: 'CARD', isEnabled: true, requiresProof: false }
      ]
    }
  },
  {
    id: 'rest-002',
    ownerId: 'demo-owner-2',
    ownerName: 'Johan van der Merwe',
    name: 'Cape Town Grill',
    email: 'hello@capetowngrill.co.za',
    phone: '+27 21 555 0192',
    whatsapp: '+27 82 555 0192',
    customerSupportWhatsapp: '+27 82 555 0192',
    orderWhatsapp: '+27 82 555 0193',
    website: 'https://capetowngrill.co.za',
    socialLinks: {
      facebook: 'https://facebook.com/capetowngrill',
      instagram: 'https://instagram.com/capetowngrill'
    },
    cuisine: ['South African', 'Grill', 'Meat'],
    description: 'Premium wood-fired steaks, artisanal boerewors, and traditional South African braai.',
    logoUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    rating: 4.6,
    reviewCount: 128,
    deliveryFee: 3.00,
    minOrder: 20.00,
    deliveryRadius: 15,
    deliveryTimeMin: 40,
    deliveryTimeMax: 60,
    isOpen: true,
    isPublished: true,
    openingHours: '11:00 AM - 11:00 PM',
    hasDelivery: true,
    hasTakeaway: true,
    hasEatIn: true,
    takeawayInstructions: 'Pickup at our Long Street entrance.',
    takeawayEstimatedPrepTime: 25,
    eatInInstructions: 'Outdoor terrace & braai grill viewing tables.',
    eatInMaxGuests: 12,
    location: {
      country: 'South Africa',
      countryCode: 'ZA',
      city: 'Cape Town',
      address: '45 Long Street',
      region: 'Western Cape',
      town: 'Cape Town Central'
    },
    countryCode: 'ZA',
    status: 'APPROVED',
    verificationDocuments: [
      { id: 'doc-za-1', type: 'CIPC Registration', name: 'cipc_company_reg.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 40 }
    ],
    paymentSettings: {
      currency: 'ZAR',
      acceptedMethods: [
        { id: 'p1', name: 'Card / PayFast', type: 'CARD', isEnabled: true, requiresProof: false },
        { id: 'p2', name: 'Cash on Delivery', type: 'CASH', isEnabled: true, requiresProof: false },
        { id: 'p3', name: 'FNB eWallet / Instant EFT', type: 'FNB', isEnabled: true, requiresProof: true, accountNumber: '6284920192', accountHolder: 'Cape Town Grill Pty Ltd' },
        { id: 'p4', name: 'Kazang Voucher', type: 'KAZANG', isEnabled: true, requiresProof: true }
      ]
    }
  },
  {
    id: 'rest-003',
    ownerId: 'demo-owner-3',
    ownerName: 'Wanjiku Kamau',
    name: 'Nairobi Beans',
    email: 'orders@nairobibeans.co.ke',
    phone: '+254 712 345 678',
    whatsapp: '+254 712 345 678',
    customerSupportWhatsapp: '+254 712 345 678',
    orderWhatsapp: '+254 712 345 679',
    website: 'https://nairobibeans.co.ke',
    cuisine: ['Coffee', 'Breakfast', 'Bakery'],
    description: 'Freshly roasted Kenyan AA coffee beans, artisanal sourdough pastries, and energizing healthy breakfasts.',
    logoUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    rating: 4.9,
    reviewCount: 512,
    deliveryFee: 1.50,
    minOrder: 5.00,
    deliveryRadius: 8,
    deliveryTimeMin: 15,
    deliveryTimeMax: 25,
    isOpen: true,
    isPublished: true,
    openingHours: '07:00 AM - 06:00 PM',
    hasDelivery: true,
    hasTakeaway: true,
    hasEatIn: true,
    takeawayInstructions: 'Coffee Bar Express Counter.',
    takeawayEstimatedPrepTime: 10,
    eatInInstructions: 'High-speed Wi-Fi lounge and workspace.',
    eatInMaxGuests: 6,
    location: {
      country: 'Kenya',
      countryCode: 'KE',
      city: 'Nairobi',
      address: '78 Westlands Road',
      region: 'Nairobi County',
      town: 'Westlands'
    },
    countryCode: 'KE',
    status: 'APPROVED',
    paymentSettings: {
      currency: 'KES',
      acceptedMethods: [
        { id: 'm1', name: 'M-PESA Express / Till', type: 'MOBILE_MONEY', isEnabled: true, requiresProof: true, accountNumber: '554433', accountHolder: 'Nairobi Beans Ltd' },
        { id: 'm2', name: 'Credit / Debit Card', type: 'CARD', isEnabled: true, requiresProof: false },
        { id: 'm3', name: 'Cash on Delivery', type: 'CASH', isEnabled: true, requiresProof: false }
      ]
    }
  },
  {
    id: 'rest-004',
    ownerId: 'demo-owner-4',
    ownerName: 'David Kintu',
    name: 'Global Burger',
    email: 'contact@globalburger.ug',
    phone: '+256 701 234 567',
    whatsapp: '+256 701 234 567',
    customerSupportWhatsapp: '+256 701 234 567',
    orderWhatsapp: '+256 701 234 568',
    cuisine: ['Fast Food', 'Burgers', 'American'],
    description: 'The best gourmet smash burgers in town, crafted with 100% grass-fed beef and brioche buns.',
    logoUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
    coverUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    rating: 4.5,
    reviewCount: 890,
    deliveryFee: 0.00,
    minOrder: 10.00,
    deliveryRadius: 12,
    deliveryTimeMin: 20,
    deliveryTimeMax: 35,
    isOpen: true,
    isPublished: true,
    openingHours: '10:00 AM - 02:00 AM',
    hasDelivery: true,
    hasTakeaway: true,
    hasEatIn: false,
    takeawayInstructions: 'Drive-thru or pickup bay #4.',
    takeawayEstimatedPrepTime: 15,
    location: {
      country: 'Uganda',
      countryCode: 'UG',
      city: 'Kampala',
      address: '12 Acacia Mall, Kololo',
      region: 'Central',
      town: 'Kololo'
    },
    countryCode: 'UG',
    status: 'APPROVED',
    paymentSettings: {
      currency: 'UGX',
      acceptedMethods: [
        { id: 'ug1', name: 'MTN Mobile Money', type: 'MOBILE_MONEY', isEnabled: true, requiresProof: true, accountNumber: '0772123456', accountHolder: 'Global Burger Kampala' },
        { id: 'ug2', name: 'Airtel Money', type: 'MOBILE_MONEY', isEnabled: true, requiresProof: true, accountNumber: '0752123456', accountHolder: 'Global Burger Kampala' },
        { id: 'ug3', name: 'Cash on Delivery', type: 'CASH', isEnabled: true, requiresProof: false }
      ]
    }
  }
];

export const DEMO_MENU_CATEGORIES: MenuCategory[] = [
  { id: 'cat-001', restaurantId: 'rest-001', name: 'Popular', order: 1, isHidden: false },
  { id: 'cat-002', restaurantId: 'rest-001', name: 'Main Meals', order: 2, isHidden: false },
  { id: 'cat-003', restaurantId: 'rest-001', name: 'Vegetarian', order: 3, isHidden: false },
  { id: 'cat-004', restaurantId: 'rest-001', name: 'Breakfast', order: 4, isHidden: false },
  { id: 'cat-005', restaurantId: 'rest-001', name: 'Drinks', order: 5, isHidden: false },
  { id: 'cat-006', restaurantId: 'rest-001', name: 'Desserts', order: 6, isHidden: false },
  
  { id: 'cat-101', restaurantId: 'rest-002', name: 'Braai Specialities', order: 1, isHidden: false },
  { id: 'cat-102', restaurantId: 'rest-002', name: 'Steaks & Ribs', order: 2, isHidden: false },
  { id: 'cat-103', restaurantId: 'rest-002', name: 'Sides & Salads', order: 3, isHidden: false },
  { id: 'cat-104', restaurantId: 'rest-002', name: 'Beverages', order: 4, isHidden: false },

  { id: 'cat-201', restaurantId: 'rest-003', name: 'Coffee', order: 1, isHidden: false },
  { id: 'cat-202', restaurantId: 'rest-003', name: 'Breakfast', order: 2, isHidden: false },
  { id: 'cat-203', restaurantId: 'rest-003', name: 'Bakery', order: 3, isHidden: false },

  { id: 'cat-301', restaurantId: 'rest-004', name: 'Burgers', order: 1, isHidden: false },
  { id: 'cat-302', restaurantId: 'rest-004', name: 'Sides', order: 2, isHidden: false },
  { id: 'cat-303', restaurantId: 'rest-004', name: 'Milkshakes', order: 3, isHidden: false },
];

export const DEMO_MENU_ITEMS: MenuItem[] = [
  // Addis Spice (Ethiopian)
  {
    id: 'item-001',
    restaurantId: 'rest-001',
    name: 'Doro Wot',
    description: 'Traditional Ethiopian spicy chicken stew simmered for hours in berbere, served with hard-boiled egg and fresh injera.',
    ingredients: ['Free-range chicken', 'Berbere spice blend', 'Niter kibbeh (spiced clarified butter)', 'Boiled egg', 'Fresh teff injera'],
    price: 18.50,
    salePrice: 16.50,
    imageUrl: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Main Meals',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 45,
    lowStockThreshold: 10,
    prepTimeMinutes: 25,
    specialInstructionsAllowed: true,
    isFeatured: true,
    optionGroups: [
      {
        name: 'Spice Level',
        required: true,
        options: [
          { name: 'Mild', price: 0 },
          { name: 'Medium (Traditional)', price: 0 },
          { name: 'Extra Spicy Fire', price: 0 },
        ]
      }
    ],
    addons: [
      { id: 'a1', name: 'Extra Teff Injera Roll', price: 2.50 },
      { id: 'a2', name: 'Ayib (Fresh Spiced Cottage Cheese)', price: 3.00 },
      { id: 'a3', name: 'Gomen (Braised Collard Greens)', price: 3.50 }
    ]
  },
  {
    id: 'item-002',
    restaurantId: 'rest-001',
    name: 'Shiro Tegabino',
    description: 'Rich slow-cooked chickpea and garlic stew served bubbling hot in an authentic handmade clay pot with injera.',
    ingredients: ['Chickpea flour', 'Garlic', 'Ginger', 'Cardamom', 'Onions', 'Teff injera'],
    price: 14.00,
    imageUrl: 'https://images.unsplash.com/photo-1548943487-a2e4d43b4859?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Vegetarian',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 60,
    lowStockThreshold: 15,
    prepTimeMinutes: 15,
    specialInstructionsAllowed: true,
    isFeatured: true,
    addons: [
      { id: 'a4', name: 'Extra Chili Dip', price: 1.00 },
      { id: 'a5', name: 'Side Salad', price: 2.50 }
    ]
  },
  {
    id: 'item-006',
    restaurantId: 'rest-001',
    name: 'Special Tibs',
    description: 'Tender cubed beef pan-seared with rosemary, sweet onions, jalapenos, and traditional spiced butter.',
    ingredients: ['Prime beef tenderloin', 'Rosemary', 'Red onions', 'Green chili', 'Niter kibbeh'],
    price: 19.50,
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Main Meals',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 30,
    lowStockThreshold: 5,
    prepTimeMinutes: 20,
    specialInstructionsAllowed: true,
    isFeatured: true
  },
  {
    id: 'item-007',
    restaurantId: 'rest-001',
    name: 'Chechebsa (Kita Firfir)',
    description: 'Shredded pan-fried flatbread coated with berbere spiced butter and drizzled with pure highland organic honey.',
    ingredients: ['Flatbread kita', 'Clarified butter', 'Wild honey', 'Natural plain yogurt'],
    price: 9.50,
    imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Breakfast',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 25,
    lowStockThreshold: 5,
    prepTimeMinutes: 15,
    specialInstructionsAllowed: true
  },
  {
    id: 'item-008',
    restaurantId: 'rest-001',
    name: 'Spiced Ethiopian Coffee Pot (Jebena)',
    description: 'Ceremonial fresh-roasted organic Yirgacheffe coffee brewed slowly in a clay Jebena with a hint of cardamom and cloves.',
    ingredients: ['Yirgacheffe coffee beans', 'Cardamom', 'Rue sprig'],
    price: 5.00,
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Drinks',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 100,
    lowStockThreshold: 20,
    prepTimeMinutes: 10,
    specialInstructionsAllowed: true,
    isFeatured: true
  },

  // Cape Town Grill (South African)
  {
    id: 'item-003',
    restaurantId: 'rest-002',
    name: 'Braai Ribs & Boerewors',
    description: 'Half kilo of slow-cooked pork ribs with our signature basting sauce and artisanal beef boerewors.',
    ingredients: ['Pork ribs', 'Beef boerewors', 'Secret BBQ braai basting', 'Spiced sea salt'],
    price: 24.00,
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Steaks & Ribs',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 20,
    lowStockThreshold: 5,
    prepTimeMinutes: 30,
    specialInstructionsAllowed: true,
    isFeatured: true,
    optionGroups: [
      {
        name: 'Side Choice',
        required: true,
        options: [
          { name: 'Rustic Chips', price: 0 },
          { name: 'Pap & Chakalaka', price: 1.50 },
          { name: 'Garden Salad', price: 0 }
        ]
      }
    ]
  },

  // Nairobi Beans (Kenyan)
  {
    id: 'item-004',
    restaurantId: 'rest-003',
    name: 'Kenyan AA Cappuccino',
    description: 'Premium hand-selected Kenyan AA coffee beans roasted to medium-dark perfection with velvety steamed milk.',
    ingredients: ['Kenyan AA single origin espresso', 'Fresh farm milk'],
    price: 4.50,
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Coffee',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 80,
    lowStockThreshold: 10,
    prepTimeMinutes: 5,
    specialInstructionsAllowed: true,
    isFeatured: true,
    optionGroups: [
      {
        name: 'Size',
        required: true,
        options: [
          { name: 'Regular 250ml', price: 0 },
          { name: 'Large 350ml', price: 1.00 }
        ]
      },
      {
        name: 'Milk Choice',
        required: true,
        options: [
          { name: 'Full Cream Milk', price: 0 },
          { name: 'Oat Milk', price: 0.50 },
          { name: 'Almond Milk', price: 0.50 }
        ]
      }
    ]
  },

  // Global Burger (Uganda)
  {
    id: 'item-005',
    restaurantId: 'rest-004',
    name: 'Classic Smash Burger',
    description: 'Double beef patty, aged cheddar cheese, secret house relish, crisp pickles, on a toasted buttered brioche bun.',
    ingredients: ['Two 100g beef patties', 'Cheddar cheese', 'Pickles', 'Smash burger sauce', 'Brioche bun'],
    price: 12.00,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    category: 'Burgers',
    isAvailable: true,
    availability: 'AVAILABLE',
    stockQuantity: 40,
    lowStockThreshold: 10,
    prepTimeMinutes: 12,
    specialInstructionsAllowed: true,
    isFeatured: true,
    addons: [
      { id: 'b1', name: 'Crispy Bacon Strips', price: 2.00 },
      { id: 'b2', name: 'Extra Cheddar Slice', price: 1.00 },
      { id: 'b3', name: 'Grilled Jalapenos', price: 0.75 }
    ]
  }
];

export const DEMO_REVIEWS: RestaurantReview[] = [
  {
    id: 'rev-001',
    restaurantId: 'rest-001',
    orderId: 'EAB-2026-000101',
    customerId: 'cust-101',
    customerName: 'Sara Mengistu',
    rating: 5,
    comment: 'The Doro Wot was exceptional! Injera was warm, spongy, and flavorful. Delivered in 25 minutes.',
    createdAt: Date.now() - 86400000 * 2,
    reply: {
      comment: 'Thank you Sara! We prepare our berbere fresh every morning. Delighted you enjoyed it!',
      createdAt: Date.now() - 86400000 * 1
    }
  },
  {
    id: 'rev-002',
    restaurantId: 'rest-001',
    orderId: 'EAB-2026-000102',
    customerId: 'cust-102',
    customerName: 'Yared Tesfaye',
    rating: 5,
    comment: 'Best Shiro in Addis Ababa! The clay pot keeps it boiling hot even on delivery.',
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: 'rev-003',
    restaurantId: 'rest-001',
    orderId: 'EAB-2026-000103',
    customerId: 'cust-103',
    customerName: 'Eleni Hailu',
    rating: 4,
    comment: 'Great tibs with plenty of rosemary aroma. Portion size is generous.',
    createdAt: Date.now() - 86400000 * 7
  }
];

export const DEMO_PROMOTIONS: RestaurantPromotion[] = [
  {
    id: 'promo-001',
    restaurantId: 'rest-001',
    code: 'WELCOME10',
    title: '10% Off First Feast',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrder: 20,
    isActive: true,
    startDate: '2026-01-01',
    endDate: '2026-12-31'
  },
  {
    id: 'promo-002',
    restaurantId: 'rest-001',
    code: 'ADDISEATS',
    title: '$3 Off Orders Over $25',
    discountType: 'FIXED',
    discountValue: 3.00,
    minOrder: 25,
    isActive: true,
    startDate: '2026-03-01',
    endDate: '2026-06-30'
  }
];

export const DEMO_ORDERS: Order[] = [
  {
    id: 'ord-101',
    orderNumber: 'EAB-2026-004912',
    customerId: 'cust-201',
    customerName: 'Bethlehem T.',
    customerPhone: '+251 92 345 6789',
    customerEmail: 'bethlehem@gmail.com',
    restaurantId: 'rest-001',
    restaurantName: 'Addis Spice',
    status: 'NEW',
    orderType: 'DELIVERY',
    items: [
      {
        id: 'ci-1',
        menuItem: DEMO_MENU_ITEMS[0],
        quantity: 2,
        options: [{ groupName: 'Spice Level', optionName: 'Medium (Traditional)', price: 0 }],
        specialInstructions: 'Please include extra lime wedges.',
        itemTotal: 33.00
      },
      {
        id: 'ci-2',
        menuItem: DEMO_MENU_ITEMS[1],
        quantity: 1,
        itemTotal: 14.00
      }
    ],
    subtotal: 47.00,
    deliveryFee: 2.50,
    platformFee: 1.50,
    discount: 0,
    totalAmount: 51.00,
    currency: '$',
    deliveryAddress: {
      country: 'Ethiopia',
      countryCode: 'ET',
      city: 'Addis Ababa',
      address: 'House #45, Gabon St, Meskel Flower'
    },
    deliveryInstructions: 'Ring doorbell at gate #2.',
    paymentMethod: 'Telebirr SuperApp',
    paymentStatus: 'PAYMENT_SUBMITTED',
    paymentReference: 'TB-9948201',
    createdAt: Date.now() - 1000 * 60 * 12
  },
  {
    id: 'ord-102',
    orderNumber: 'EAB-2026-004890',
    customerId: 'cust-202',
    customerName: 'Daniel Girma',
    customerPhone: '+251 91 222 3344',
    restaurantId: 'rest-001',
    restaurantName: 'Addis Spice',
    status: 'PREPARING',
    orderType: 'TAKEAWAY',
    items: [
      {
        id: 'ci-3',
        menuItem: DEMO_MENU_ITEMS[2],
        quantity: 1,
        itemTotal: 19.50
      },
      {
        id: 'ci-4',
        menuItem: DEMO_MENU_ITEMS[4],
        quantity: 2,
        itemTotal: 10.00
      }
    ],
    subtotal: 29.50,
    deliveryFee: 0,
    platformFee: 1.50,
    discount: 0,
    totalAmount: 31.00,
    currency: '$',
    pickupTime: 'Ready in 15 minutes',
    takeawayInstructions: 'Customer will collect on foot at 12:30 PM',
    paymentMethod: 'Cash on Pickup',
    paymentStatus: 'PENDING',
    createdAt: Date.now() - 1000 * 60 * 25
  },
  {
    id: 'ord-103',
    orderNumber: 'EAB-2026-004781',
    customerId: 'cust-203',
    customerName: 'Hanna Solomon',
    customerPhone: '+251 93 456 7890',
    restaurantId: 'rest-001',
    restaurantName: 'Addis Spice',
    status: 'READY_FOR_PICKUP',
    orderType: 'EAT_IN',
    items: [
      {
        id: 'ci-5',
        menuItem: DEMO_MENU_ITEMS[0],
        quantity: 1,
        itemTotal: 16.50
      }
    ],
    subtotal: 16.50,
    deliveryFee: 0,
    platformFee: 1.50,
    discount: 0,
    totalAmount: 18.00,
    currency: '$',
    eatInDate: '2026-09-18',
    eatInTime: '13:00',
    eatInGuests: 2,
    eatInTableRequest: 'Window table preferred',
    paymentMethod: 'Debit Card',
    paymentStatus: 'PAID',
    createdAt: Date.now() - 1000 * 60 * 40
  },
  {
    id: 'ord-104',
    orderNumber: 'EAB-2026-004655',
    customerId: 'cust-204',
    customerName: 'Marcus Wright',
    customerPhone: '+251 94 987 6543',
    restaurantId: 'rest-001',
    restaurantName: 'Addis Spice',
    status: 'DELIVERED',
    orderType: 'DELIVERY',
    items: [
      {
        id: 'ci-6',
        menuItem: DEMO_MENU_ITEMS[1],
        quantity: 2,
        itemTotal: 28.00
      }
    ],
    subtotal: 28.00,
    deliveryFee: 2.50,
    platformFee: 1.50,
    discount: 3.00,
    totalAmount: 29.00,
    currency: '$',
    deliveryAddress: {
      country: 'Ethiopia',
      countryCode: 'ET',
      city: 'Addis Ababa',
      address: 'Radisson Blu Hotel, Kazanchis'
    },
    paymentMethod: 'Credit Card',
    paymentStatus: 'PAID',
    createdAt: Date.now() - 1000 * 60 * 180
  }
];

// ==========================================
// P12 MARKETPLACE & SHOPS DEMO DATA
// ==========================================

export const DEMO_PRODUCT_CATEGORIES: ProductCategory[] = [
  { id: 'cat-eth', name: 'Ethiopian Products', slug: 'ethiopian-products', description: 'Heritage spices, handwoven textiles, traditional items', order: 1, isActive: true },
  { id: 'cat-afr', name: 'African Products', slug: 'african-products', description: 'Authentic African fashion, arts, and crafts', order: 2, isActive: true },
  { id: 'cat-gro', name: 'Groceries', slug: 'groceries', description: 'Pantry essentials, grains, condiments, and staples', order: 3, isActive: true },
  { id: 'cat-foo', name: 'Food', slug: 'food', description: 'Gourmet delicacies, snacks, and prepared ingredients', order: 4, isActive: true },
  { id: 'cat-cof', name: 'Coffee', slug: 'coffee', description: 'Single-origin beans, roasts, and brewing accessories', order: 5, isActive: true },
  { id: 'cat-clo', name: 'Clothing', slug: 'clothing', description: 'Traditional and contemporary apparel and fashion', order: 6, isActive: true },
  { id: 'cat-ele', name: 'Electronics', slug: 'electronics', description: 'Audio, mobile accessories, power, and smart devices', order: 7, isActive: true },
  { id: 'cat-hou', name: 'Household', slug: 'household', description: 'Kitchenware, home decor, pottery, and daily utilities', order: 8, isActive: true },
  { id: 'cat-bea', name: 'Beauty', slug: 'beauty', description: 'Natural oils, organic shea butter, skincare, and cosmetics', order: 9, isActive: true },
  { id: 'cat-com', name: 'Community Products', slug: 'community-products', description: 'Artisan handcrafted goods supporting local collectives', order: 10, isActive: true },
  { id: 'cat-oth', name: 'Other Approved Products', slug: 'other-approved-products', description: 'Verified specialty marketplace goods', order: 11, isActive: true },
];

export const DEMO_GROCERY_CATEGORIES: GroceryCategory[] = [
  { id: 'gcat-fresh', name: 'Fresh Food', slug: 'fresh-food', iconName: 'Apple', description: 'Fresh daily farm harvest and wholesome foods', order: 1, isActive: true },
  { id: 'gcat-veg', name: 'Vegetables', slug: 'vegetables', iconName: 'Carrot', description: 'Farm-fresh leafy greens, onions, garlic, and root vegetables', order: 2, isActive: true },
  { id: 'gcat-fruit', name: 'Fruit', slug: 'fruit', iconName: 'Citrus', description: 'Sweet tropical, citrus, bananas, and seasonal fruits', order: 3, isActive: true },
  { id: 'gcat-meat', name: 'Meat', slug: 'meat', iconName: 'Beef', description: 'Quality cuts of beef, goat, lamb, and butcher specials', order: 4, isActive: true },
  { id: 'gcat-chick', name: 'Chicken', slug: 'chicken', iconName: 'Drumstick', description: 'Free-range chicken, breasts, drumsticks, and wings', order: 5, isActive: true },
  { id: 'gcat-fish', name: 'Fish', slug: 'fish', iconName: 'Fish', description: 'Whole fresh tilapia, sea fish, fillets, and dried fish', order: 6, isActive: true },
  { id: 'gcat-dairy', name: 'Dairy', slug: 'dairy', iconName: 'Milk', description: 'Fresh milk, yogurt, butter, ayib, and artisanal cheese', order: 7, isActive: true },
  { id: 'gcat-eggs', name: 'Eggs', slug: 'eggs', iconName: 'Egg', description: 'Farm-fresh free-range brown and white eggs', order: 8, isActive: true },
  { id: 'gcat-bread', name: 'Bread & Bakery', slug: 'bread-bakery', iconName: 'Croissant', description: 'Warm loaves, sourdough, dabo, rolls, and pastries', order: 9, isActive: true },
  { id: 'gcat-drinks', name: 'Drinks', slug: 'drinks', iconName: 'Coffee', description: 'Fruit juices, mineral water, soft drinks, and malt drinks', order: 10, isActive: true },
  { id: 'gcat-snacks', name: 'Snacks', slug: 'snacks', iconName: 'Cookie', description: 'Crisps, roasted nuts, dried fruits, biscuits, and sweets', order: 11, isActive: true },
  { id: 'gcat-pantry', name: 'Pantry', slug: 'pantry', iconName: 'UtensilsCrossed', description: 'Cooking oils, sauces, vinegar, salt, and canned staples', order: 12, isActive: true },
  { id: 'gcat-rice', name: 'Rice & Grains', slug: 'rice-grains', iconName: 'Wheat', description: 'Basmati rice, teff, maize, barley, wheat, and sorghum', order: 13, isActive: true },
  { id: 'gcat-pasta', name: 'Pasta', slug: 'pasta', iconName: 'Soup', description: 'Spaghetti, macaroni, noodles, and durum wheat pasta', order: 14, isActive: true },
  { id: 'gcat-spices', name: 'Spices', slug: 'spices', iconName: 'Sparkles', description: 'Berbere, mitmita, korarima, cumin, paprika, and turmeric', order: 15, isActive: true },
  { id: 'gcat-coffee', name: 'Coffee', slug: 'coffee', iconName: 'Coffee', description: 'Roasted and green coffee beans, ground coffee, and tea', order: 16, isActive: true },
  { id: 'gcat-tea', name: 'Tea', slug: 'tea', iconName: 'CupSoda', description: 'Black highland tea, spiced herbal infusions, and chai', order: 17, isActive: true },
  { id: 'gcat-african', name: 'African Groceries', slug: 'african-groceries', iconName: 'Globe', description: 'Authentic staples, fufu, palm oil, plantains, and pulses', order: 18, isActive: true },
  { id: 'gcat-ethiopian', name: 'Ethiopian Groceries', slug: 'ethiopian-groceries', iconName: 'Flame', description: 'Fresh injera, teff flour, shiro powder, and niter kibbeh', order: 19, isActive: true },
  { id: 'gcat-house', name: 'Household', slug: 'household', iconName: 'Home', description: 'Paper towels, foils, storage bags, and kitchen essentials', order: 20, isActive: true },
  { id: 'gcat-clean', name: 'Cleaning', slug: 'cleaning', iconName: 'Sparkles', description: 'Detergents, disinfectants, soaps, and surface cleaners', order: 21, isActive: true },
  { id: 'gcat-care', name: 'Personal Care', slug: 'personal-care', iconName: 'Heart', description: 'Soaps, organic shea butter, shampoos, and hygiene', order: 22, isActive: true },
  { id: 'gcat-other', name: 'Other Approved Groceries', slug: 'other-approved-grocery-categories', iconName: 'Tag', description: 'Verified specialty supermarket and grocery goods', order: 23, isActive: true }
];

export const DEMO_SHOPS: Shop[] = [
  {
    id: 'shop-001',
    ownerId: 'demo-seller-1',
    ownerName: 'Tewodros Kassahun',
    name: 'Addis Heritage & Coffee Roasters',
    logoUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=1200&auto=format&fit=crop',
    email: 'contact@addisheritage.et',
    phone: '+251 91 199 8877',
    whatsapp: '+251 91 199 8877',
    website: 'https://addisheritage.et',
    socialLinks: {
      instagram: 'https://instagram.com/addisheritage',
      facebook: 'https://facebook.com/addisheritage'
    },
    country: 'Ethiopia',
    countryCode: 'ET',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    town: 'Bole',
    district: 'Bole Medhanealem',
    address: 'Bole Medhanealem Square, Heritage Plaza #12',
    description: 'Specialists in certified single-origin Ethiopian coffee beans, artisanal Jebena clay brewing sets, pure organic spices, and handwoven cotton goods.',
    category: 'Coffee',
    status: 'APPROVED',
    rating: 4.9,
    reviewCount: 184,
    isOpen: true,
    isPublished: true,
    openingHours: '08:30 AM - 08:30 PM (Mon-Sat)',
    deliveryFee: 2.00,
    deliveryRadius: 15,
    minOrder: 10.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Visit our roastery counter inside Heritage Plaza #12. Please quote your EABAY Order Number.',
    pickupEstimatedPrepTime: 15,
    verificationDocuments: [
      { id: 'doc-s1', type: 'Commercial Trade License', name: 'addis_trade_license_2026.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 45 },
      { id: 'doc-s2', type: 'Coffee Export & Quality Board Cert', name: 'ecx_coffee_cert.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 30 }
    ],
    paymentSettings: {
      currency: 'ETB',
      acceptedMethods: [
        { id: 'sp-1', name: 'Telebirr SuperApp', type: 'MOBILE_MONEY', isEnabled: true, requiresProof: true, accountNumber: '0911998877', accountHolder: 'Addis Heritage Roasters' },
        { id: 'sp-2', name: 'Commercial Bank of Ethiopia (CBE)', type: 'BANK_TRANSFER', isEnabled: true, requiresProof: true, accountNumber: '100099887766', accountHolder: 'Addis Heritage PLC' },
        { id: 'sp-3', name: 'Debit / Credit Card', type: 'CARD', isEnabled: true, requiresProof: false },
        { id: 'sp-4', name: 'Cash on Delivery', type: 'CASH', isEnabled: true, requiresProof: false }
      ]
    },
    createdAt: Date.now() - 86400000 * 120
  },
  {
    id: 'shop-002',
    ownerId: 'demo-seller-2',
    ownerName: 'Nandi Khumalo',
    name: 'AfroChic Couture & Crafts',
    logoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop',
    email: 'orders@afrochiccouture.co.za',
    phone: '+27 82 444 3322',
    whatsapp: '+27 82 444 3322',
    website: 'https://afrochiccouture.co.za',
    socialLinks: {
      instagram: 'https://instagram.com/afrochiccouture',
      tiktok: 'https://tiktok.com/@afrochic'
    },
    country: 'South Africa',
    countryCode: 'ZA',
    region: 'Western Cape',
    city: 'Cape Town',
    town: 'Cape Town Central',
    district: 'Kloof Street',
    address: '88 Kloof Street, Gardens',
    description: 'Designer African fashion, bespoke Kente and Shweshwe bomber jackets, traditional Habesha dresses, handcrafted beaded jewellery and accessories.',
    category: 'Clothing',
    status: 'APPROVED',
    rating: 4.8,
    reviewCount: 96,
    isOpen: true,
    isPublished: true,
    openingHours: '09:00 AM - 06:00 PM (Mon-Sat)',
    deliveryFee: 3.50,
    deliveryRadius: 20,
    minOrder: 15.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Collect at the boutique fitting studio, 88 Kloof Street.',
    pickupEstimatedPrepTime: 30,
    verificationDocuments: [
      { id: 'doc-s3', type: 'CIPC Certificate of Incorporation', name: 'cipc_afrochic_reg.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 60 }
    ],
    paymentSettings: {
      currency: 'ZAR',
      acceptedMethods: [
        { id: 'sp-5', name: 'PayFast / Instant EFT', type: 'PAYFAST', isEnabled: true, requiresProof: false },
        { id: 'sp-6', name: 'Card Online (Visa / Mastercard)', type: 'CARD', isEnabled: true, requiresProof: false },
        { id: 'sp-7', name: 'Kazang / Cash at Till', type: 'KAZANG', isEnabled: true, requiresProof: true, accountNumber: 'KAZ-88902', accountHolder: 'AfroChic Kloof' },
        { id: 'sp-8', name: 'Cash on Pickup', type: 'CASH', isEnabled: true, requiresProof: false }
      ]
    },
    createdAt: Date.now() - 86400000 * 90
  },
  {
    id: 'shop-003',
    ownerId: 'demo-seller-3',
    ownerName: 'Samuel Mensah',
    name: 'TechPulse Smart Living',
    logoUrl: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop',
    email: 'support@techpulse.store',
    phone: '+27 11 888 2211',
    whatsapp: '+27 11 888 2211',
    country: 'South Africa',
    countryCode: 'ZA',
    region: 'Gauteng',
    city: 'Johannesburg',
    town: 'Sandton',
    district: 'Morningside',
    address: 'Rivonia Rd & 5th Ave, Sandton City Tech Hub',
    description: 'Certified consumer electronics, solar backup solutions, noise-cancelling audio gear, power accessories, and smart appliances.',
    category: 'Electronics',
    status: 'APPROVED',
    rating: 4.7,
    reviewCount: 215,
    isOpen: true,
    isPublished: true,
    openingHours: '09:00 AM - 07:00 PM (Daily)',
    deliveryFee: 4.00,
    deliveryRadius: 25,
    minOrder: 20.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Pick up at Counter B inside Sandton City Tech Hub.',
    pickupEstimatedPrepTime: 20,
    createdAt: Date.now() - 86400000 * 150
  },
  {
    id: 'shop-groc-001',
    ownerId: 'demo-seller-g1',
    ownerName: 'Almaz Wolde',
    name: 'GreenBasket Fresh Market & Groceries',
    logoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=1200&auto=format&fit=crop',
    email: 'hello@greenbasket.et',
    phone: '+251 91 234 5678',
    whatsapp: '+251 91 234 5678',
    website: 'https://greenbasket.et',
    socialLinks: {
      instagram: 'https://instagram.com/greenbasket_et',
      facebook: 'https://facebook.com/greenbasketet'
    },
    country: 'Ethiopia',
    countryCode: 'ET',
    region: 'Addis Ababa',
    city: 'Addis Ababa',
    town: 'Bole',
    district: 'Atlas & Edna Mall Zone',
    address: 'Cameroon St, Green Plaza #101',
    description: 'Your premium neighborhood grocer. Farm-to-table crisp vegetables, organic fruits, tender meat cuts, dairy, fresh injera, and quality pantry staples delivered in under 45 minutes.',
    category: 'Groceries',
    isGroceryStore: true,
    storeType: 'GROCERY',
    status: 'APPROVED',
    rating: 4.9,
    reviewCount: 312,
    isOpen: true,
    isPublished: true,
    openingHours: '07:30 AM - 09:30 PM (Daily)',
    deliveryFee: 1.80,
    deliveryRadius: 12,
    minOrder: 5.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Express Click & Collect Counter at the front entrance of Green Plaza #101.',
    pickupEstimatedPrepTime: 15,
    verificationDocuments: [
      { id: 'doc-g1', type: 'Agricultural Food Safety Cert', name: 'food_safety_cert_2026.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 50 }
    ],
    paymentSettings: {
      currency: 'ETB',
      acceptedMethods: [
        { id: 'gsp-1', name: 'Telebirr SuperApp', type: 'MOBILE_MONEY', isEnabled: true, requiresProof: true, accountNumber: '0912345678', accountHolder: 'GreenBasket Grocers' },
        { id: 'gsp-2', name: 'Commercial Bank of Ethiopia (CBE)', type: 'BANK_TRANSFER', isEnabled: true, requiresProof: true, accountNumber: '100088776655', accountHolder: 'GreenBasket PLC' },
        { id: 'gsp-3', name: 'Debit / Credit Card', type: 'CARD', isEnabled: true, requiresProof: false },
        { id: 'gsp-4', name: 'Cash on Delivery', type: 'CASH', isEnabled: true, requiresProof: false }
      ]
    },
    createdAt: Date.now() - 86400000 * 80
  },
  {
    id: 'shop-groc-002',
    ownerId: 'demo-seller-g2',
    ownerName: 'Pieter van der Merwe',
    name: 'Atlantic Coast Supermarket & Deli',
    logoUrl: 'https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1543083477-4f785aeafaa9?q=80&w=1200&auto=format&fit=crop',
    email: 'orders@atlanticmarket.co.za',
    phone: '+27 21 439 8800',
    whatsapp: '+27 21 439 8800',
    website: 'https://atlanticmarket.co.za',
    country: 'South Africa',
    countryCode: 'ZA',
    region: 'Western Cape',
    city: 'Cape Town',
    town: 'Sea Point',
    district: 'Regent Road Precinct',
    address: '142 Regent Road, Sea Point',
    description: 'Fresh Atlantic seafood, free-range meats, artisanal sourdough breads, Cape dairy, organic produce, imported olive oils, and household essentials.',
    category: 'Groceries',
    isGroceryStore: true,
    storeType: 'SUPERMARKET',
    status: 'APPROVED',
    rating: 4.8,
    reviewCount: 245,
    isOpen: true,
    isPublished: true,
    openingHours: '08:00 AM - 08:00 PM (Daily)',
    deliveryFee: 3.00,
    deliveryRadius: 18,
    minOrder: 15.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Drive-through grocery collection bay 3 behind Atlantic Coast Supermarket.',
    pickupEstimatedPrepTime: 20,
    createdAt: Date.now() - 86400000 * 110
  },
  {
    id: 'shop-groc-003',
    ownerId: 'demo-seller-g3',
    ownerName: 'Sipho Ndlovu',
    name: 'Jozi Harvest & African Pantry',
    logoUrl: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?q=80&w=1200&auto=format&fit=crop',
    email: 'sales@joziharvest.co.za',
    phone: '+27 11 788 4400',
    whatsapp: '+27 11 788 4400',
    country: 'South Africa',
    countryCode: 'ZA',
    region: 'Gauteng',
    city: 'Johannesburg',
    town: 'Rosebank',
    district: 'The Zone Mall',
    address: '177 Oxford Rd, Rosebank',
    description: 'Bulk grains, indigenous African vegetables, teff, plantains, yams, fresh farm eggs, dairy, spices, and cleaning essentials for every household.',
    category: 'Groceries',
    isGroceryStore: true,
    storeType: 'GROCERY',
    status: 'APPROVED',
    rating: 4.9,
    reviewCount: 420,
    isOpen: true,
    isPublished: true,
    openingHours: '08:00 AM - 09:00 PM (Daily)',
    deliveryFee: 2.80,
    deliveryRadius: 20,
    minOrder: 10.00,
    hasDelivery: true,
    hasPickup: true,
    pickupInstructions: 'Collect at the dedicated e-commerce locker wall next to Rosebank Zone P2.',
    pickupEstimatedPrepTime: 25,
    createdAt: Date.now() - 86400000 * 95
  }
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    shopId: 'shop-001',
    shopName: 'Addis Heritage & Coffee Roasters',
    name: 'Yirgacheffe Single-Origin Specialty Roast (500g)',
    description: 'Cultivated in high altitudes of the Gedeo zone. Celebrated worldwide for its distinctive floral aroma, bright citrus bergamot notes, and silky wine-like finish. Medium-roasted in small batches weekly.',
    images: [
      'https://images.unsplash.com/photo-1559525839-b184a4d698c7?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Coffee',
    price: 18.00,
    salePrice: 15.50,
    stockQuantity: 42,
    lowStockThreshold: 10,
    sku: 'ETH-COF-YRG-500',
    weight: '500g',
    deliveryAvailable: true,
    pickupAvailable: true,
    options: [
      {
        name: 'Grind Type',
        values: [
          { name: 'Whole Bean' },
          { name: 'Coarse (French Press)' },
          { name: 'Medium (Pour Over / Drip)' },
          { name: 'Fine (Espresso / Traditional)' }
        ]
      }
    ],
    addons: [
      { id: 'pa-1', name: 'Artisan Burlap Gift Sack', price: 2.50 },
      { id: 'pa-2', name: 'Fresh Cinnamon Bark Stick', price: 1.00 }
    ],
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 54,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 20
  },
  {
    id: 'prod-002',
    shopId: 'shop-001',
    shopName: 'Addis Heritage & Coffee Roasters',
    name: 'Artisanal Clay Jebena Coffee Pot (Handcrafted)',
    description: 'Traditional Ethiopian clay coffee pot with long neck and pouring spout, hand-thrown and pit-fired by master pottery artisans. Ideal for authentic bunna ceremonies.',
    images: [
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Household',
    price: 34.00,
    salePrice: 29.00,
    stockQuantity: 18,
    lowStockThreshold: 5,
    sku: 'ETH-CER-JEB-01',
    weight: '1.2kg',
    size: 'Medium (6 Cups)',
    color: 'Terracotta Black',
    deliveryAvailable: true,
    pickupAvailable: true,
    options: [
      {
        name: 'Size',
        values: [
          { name: 'Medium (6 Cups)', priceDelta: 0 },
          { name: 'Large (10 Cups)', priceDelta: 6.00 }
        ]
      }
    ],
    addons: [
      { id: 'pa-3', name: 'Straw Base Rest (Matat)', price: 3.00 },
      { id: 'pa-4', name: 'Set of 6 Ceramic Cini Cups', price: 12.00 }
    ],
    status: 'PUBLISHED',
    rating: 4.8,
    reviewCount: 32,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 18
  },
  {
    id: 'prod-003',
    shopId: 'shop-001',
    shopName: 'Addis Heritage & Coffee Roasters',
    name: 'Authentic Berbere Spice Heritage Tin (250g)',
    description: 'Hand-blended heritage Ethiopian chili spice blend infused with korarima, rue seed, garlic, ginger, and fenugreek. Sun-dried and stone ground for peak aromatic intensity.',
    images: [
      'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1509358271058-acd22cc93898?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Groceries',
    price: 12.50,
    stockQuantity: 65,
    lowStockThreshold: 15,
    sku: 'ETH-SPI-BER-250',
    weight: '250g',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 78,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 15
  },
  {
    id: 'prod-004',
    shopId: 'shop-002',
    shopName: 'AfroChic Couture & Crafts',
    name: 'Handwoven Ethiopian Habesha Kemis Dress',
    description: 'Exquisite traditional Ethiopian dress woven with 100% organic Shemane cotton with intricate vibrant Tibeb borders on the collar, cuffs, and hem. Accompanied by a matching lightweight Netela shawl.',
    images: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Clothing',
    price: 145.00,
    salePrice: 125.00,
    stockQuantity: 9,
    lowStockThreshold: 3,
    sku: 'AFR-CLO-KEM-01',
    weight: '700g',
    size: 'M',
    color: 'Pure White with Gold Tibeb',
    deliveryAvailable: true,
    pickupAvailable: true,
    options: [
      {
        name: 'Size',
        values: [
          { name: 'Small (S)' },
          { name: 'Medium (M)' },
          { name: 'Large (L)' },
          { name: 'Tailored Custom Fit', priceDelta: 20.00 }
        ]
      }
    ],
    status: 'PUBLISHED',
    rating: 5.0,
    reviewCount: 22,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 12
  },
  {
    id: 'prod-005',
    shopId: 'shop-002',
    shopName: 'AfroChic Couture & Crafts',
    name: 'Kente Pattern Silk-Lined Bomber Jacket',
    description: 'Modern tailored bomber jacket constructed from heavyweight wax print cotton with authentic Ghanaian Kente motifs. Features quilted interior lining, brass zipper, and ribbed collar.',
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'African Products',
    price: 89.00,
    salePrice: 74.50,
    stockQuantity: 14,
    lowStockThreshold: 4,
    sku: 'AFR-CLO-BOM-02',
    weight: '850g',
    size: 'L',
    color: 'Royal Gold & Indigo',
    deliveryAvailable: true,
    pickupAvailable: true,
    options: [
      {
        name: 'Size',
        values: [
          { name: 'Small (S)' },
          { name: 'Medium (M)' },
          { name: 'Large (L)' },
          { name: 'X-Large (XL)' }
        ]
      }
    ],
    status: 'PUBLISHED',
    rating: 4.8,
    reviewCount: 19,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 10
  },
  {
    id: 'prod-006',
    shopId: 'shop-002',
    shopName: 'AfroChic Couture & Crafts',
    name: 'Pure Whipped Nilotica Shea Butter (250ml)',
    description: 'Rare East African Nilotica shea butter harvested sustainably from wild shea trees. Remarkably softer and creamier than standard shea, packed with vitamins A, E, and essential oleic acids.',
    images: [
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1608248597359-57e33501a359?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Beauty',
    price: 22.00,
    stockQuantity: 38,
    lowStockThreshold: 8,
    sku: 'AFR-BEA-SHB-250',
    weight: '250ml',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 45,
    isFeatured: false,
    createdAt: Date.now() - 86400000 * 8
  },
  {
    id: 'prod-007',
    shopId: 'shop-003',
    shopName: 'TechPulse Smart Living',
    name: 'Active Noise Cancelling Wireless Pro Earbuds',
    description: 'High-fidelity Bluetooth 5.3 earbuds featuring 40dB hybrid active noise cancellation, transparency audio mode, 4-mic crystal clear call pickup, and 36-hour total battery life with fast Qi wireless charging case.',
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Electronics',
    price: 79.00,
    salePrice: 59.90,
    stockQuantity: 28,
    lowStockThreshold: 6,
    sku: 'TECH-AUD-EAR-01',
    weight: '180g',
    color: 'Matte Midnight Black',
    deliveryAvailable: true,
    pickupAvailable: true,
    options: [
      {
        name: 'Color',
        values: [
          { name: 'Matte Midnight Black' },
          { name: 'Glacier White' }
        ]
      }
    ],
    status: 'PUBLISHED',
    rating: 4.7,
    reviewCount: 63,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 5
  },
  {
    id: 'prod-008',
    shopId: 'shop-003',
    shopName: 'TechPulse Smart Living',
    name: 'Portable Solar Power Bank 20,000mAh with LED Torch',
    description: 'Heavy-duty rugged external power bank with integrated monocrystalline solar panel charging, dual USB-C Power Delivery 22.5W outputs, and waterproof shock-resistant casing.',
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Electronics',
    price: 48.00,
    stockQuantity: 4, // low stock test
    lowStockThreshold: 5,
    sku: 'TECH-PWR-SOL-20K',
    weight: '450g',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.6,
    reviewCount: 38,
    isFeatured: false,
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: 'prod-009',
    shopId: 'shop-001',
    shopName: 'Addis Heritage & Coffee Roasters',
    name: 'Raw Organic Sidama Green Coffee Beans (1kg)',
    description: 'Unroasted specialty green coffee beans sourced directly from cooperative farms in the Sidama region. Grade 1 washed process with dense moisture content ideal for home and micro roasters.',
    images: [
      'https://images.unsplash.com/photo-1518832553480-cd0e625ed3e6?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Coffee',
    price: 24.00,
    stockQuantity: 0, // out of stock test
    lowStockThreshold: 5,
    sku: 'ETH-COF-SID-GRN',
    weight: '1kg',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'OUT_OF_STOCK',
    rating: 4.7,
    reviewCount: 14,
    createdAt: Date.now() - 86400000 * 3
  },
  {
    id: 'prod-groc-001',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Farm Fresh Vine-Ripened Red Tomatoes',
    description: 'Plump, juicy, and naturally ripened on regional family farms. Perfect for vibrant salads, fresh pasta sauces, and traditional stews.',
    images: [
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546470427-0d4db154ceb7?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Vegetables',
    groceryCategory: 'Vegetables',
    isGrocery: true,
    brand: 'GreenBasket Farm Harvest',
    sellingMode: 'WEIGHT',
    unit: 'KG',
    unitValue: 1,
    unitDisplay: '1 kg',
    price: 2.80,
    stockQuantity: 120,
    lowStockThreshold: 20,
    sku: 'GROC-VEG-TOM-01',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 88,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 10
  },
  {
    id: 'prod-groc-002',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Crisp Baby Spinach & Wild Rocket Leaves',
    description: 'Triple-washed and pre-chilled organic tender baby greens ready to serve. Packed with iron, antioxidants, and crisp flavor.',
    images: [
      'https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Vegetables',
    groceryCategory: 'Vegetables',
    isGrocery: true,
    brand: 'Highland Greens',
    sellingMode: 'PACK',
    unit: 'PACK',
    unitValue: 1,
    unitDisplay: '350 g box',
    price: 2.40,
    salePrice: 1.95,
    stockQuantity: 45,
    lowStockThreshold: 10,
    sku: 'GROC-VEG-SPI-350',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.8,
    reviewCount: 42,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 8
  },
  {
    id: 'prod-groc-003',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Sweet Cavendish Tropical Bananas',
    description: 'Naturally sweetened, potassium-rich golden bananas sourced directly from local tropical smallholder groves.',
    images: [
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Fruit',
    groceryCategory: 'Fruit',
    isGrocery: true,
    brand: 'Rift Valley Tropicals',
    sellingMode: 'WEIGHT',
    unit: 'KG',
    unitValue: 1,
    unitDisplay: '1 kg',
    price: 2.20,
    salePrice: 1.80,
    stockQuantity: 85,
    lowStockThreshold: 15,
    sku: 'GROC-FRU-BAN-1KG',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 64,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 12
  },
  {
    id: 'prod-groc-004',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Creamy Hass Avocados (Selection Pack of 4)',
    description: 'Buttery, rich in healthy fats, hand-sorted for uniform size and optimal ripeness within 1-2 days of delivery.',
    images: [
      'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Fruit',
    groceryCategory: 'Fruit',
    isGrocery: true,
    brand: 'GreenBasket Prime',
    sellingMode: 'PACK',
    unit: 'PACK',
    unitValue: 4,
    unitDisplay: 'Pack of 4',
    price: 3.50,
    stockQuantity: 50,
    lowStockThreshold: 10,
    sku: 'GROC-FRU-AVO-P4',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 95,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 9
  },
  {
    id: 'prod-groc-005',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Prime Tender Beef Cubes (Hand-Trimmed)',
    description: 'Butcher-prepared premium grass-fed beef cut into uniform cubes. Lean, succulent, and ideal for slow stews, tibs, and curries.',
    images: [
      'https://images.unsplash.com/photo-1603048588665-791ca8aea617?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Meat',
    groceryCategory: 'Meat',
    isGrocery: true,
    brand: 'Master Butcher Select',
    sellingMode: 'WEIGHT',
    unit: 'KG',
    unitValue: 1,
    unitDisplay: '1 kg',
    price: 13.50,
    stockQuantity: 30,
    lowStockThreshold: 8,
    sku: 'GROC-MEA-BEEF-1KG',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.8,
    reviewCount: 52,
    createdAt: Date.now() - 86400000 * 5
  },
  {
    id: 'prod-groc-006',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Fresh Skinless Free-Range Chicken Fillets',
    description: 'Lean, tender breast fillets raised on vegetarian grain diets without added hormones. Vacuum sealed for peak freshness.',
    images: [
      'https://images.unsplash.com/photo-1604503468506-a8da13d82791?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Chicken',
    groceryCategory: 'Chicken',
    isGrocery: true,
    brand: 'Pasture Fresh Poultry',
    sellingMode: 'WEIGHT',
    unit: 'G',
    unitValue: 800,
    unitDisplay: '800 g tray',
    price: 8.50,
    salePrice: 7.50,
    stockQuantity: 28,
    lowStockThreshold: 6,
    sku: 'GROC-CHK-FIL-800',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 68,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 6
  },
  {
    id: 'prod-groc-007',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Whole Farm Pasteurized Fresh Milk (2L)',
    description: 'Rich, creamy whole milk gently pasteurized to preserve full natural calcium and rich flavor from pasture-raised dairy cows.',
    images: [
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Dairy',
    groceryCategory: 'Dairy',
    isGrocery: true,
    brand: 'Meadow Gold Dairy',
    sellingMode: 'VOLUME',
    unit: 'L',
    unitValue: 2,
    unitDisplay: '2 L jug',
    price: 3.20,
    stockQuantity: 60,
    lowStockThreshold: 12,
    sku: 'GROC-DAI-MLK-2L',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 110,
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: 'prod-groc-008',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Free-Range Large Farm Eggs (Pack of 12)',
    description: 'Golden yolks from antibiotic-free, free-roaming hens. Graded grade-A large for superior baking and morning breakfasts.',
    images: [
      'https://images.unsplash.com/photo-1506976785307-8732e854ad03?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Eggs',
    groceryCategory: 'Eggs',
    isGrocery: true,
    brand: 'Sunrise Roost',
    sellingMode: 'PACK',
    unit: 'PACK',
    unitValue: 12,
    unitDisplay: 'Pack of 12',
    price: 3.80,
    stockQuantity: 75,
    lowStockThreshold: 15,
    sku: 'GROC-EGG-LRG-12',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 134,
    createdAt: Date.now() - 86400000 * 7
  },
  {
    id: 'prod-groc-009',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Daily Fresh Teff Baked Injera (Pack of 5)',
    description: 'Authentic 100% teff fermented spongy flatbread baked fresh each dawn in clay metad ovens. Pliable, tangy, and naturally gluten-free.',
    images: [
      'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Ethiopian Groceries',
    groceryCategory: 'Ethiopian Groceries',
    isGrocery: true,
    brand: 'Addis Shemane Bakery',
    sellingMode: 'PACK',
    unit: 'PACK',
    unitValue: 5,
    unitDisplay: 'Pack of 5 rolls',
    price: 4.50,
    stockQuantity: 40,
    lowStockThreshold: 10,
    sku: 'GROC-ETH-INJ-P5',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 5.0,
    reviewCount: 180,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 2
  },
  {
    id: 'prod-groc-010',
    shopId: 'shop-groc-001',
    shopName: 'GreenBasket Fresh Market & Groceries',
    name: 'Pure Brown Heritage Teff Flour (2kg)',
    description: 'Milled from high-altitude Ethiopian whole teff grains. Rich in prebiotic fiber, protein, and iron. Ideal for home-fermented injera and wholesome porridge.',
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Rice & Grains',
    groceryCategory: 'Rice & Grains',
    isGrocery: true,
    brand: 'Highland Millers',
    sellingMode: 'WEIGHT',
    unit: 'KG',
    unitValue: 2,
    unitDisplay: '2 kg sack',
    price: 7.50,
    stockQuantity: 55,
    lowStockThreshold: 10,
    sku: 'GROC-GRN-TEF-2KG',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 76,
    createdAt: Date.now() - 86400000 * 14
  },
  {
    id: 'prod-groc-011',
    shopId: 'shop-groc-002',
    shopName: 'Atlantic Coast Supermarket & Deli',
    name: 'Royal Aromatic Long Grain Basmati Rice (5kg)',
    description: 'Aged for over 18 months for exquisite elongation, fluffy texture, and fragrance. Non-sticky and perfect for biryanis and everyday dinners.',
    images: [
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Rice & Grains',
    groceryCategory: 'Rice & Grains',
    isGrocery: true,
    brand: 'Royal Harvest',
    sellingMode: 'WEIGHT',
    unit: 'KG',
    unitValue: 5,
    unitDisplay: '5 kg bag',
    price: 12.90,
    salePrice: 11.50,
    stockQuantity: 60,
    lowStockThreshold: 12,
    sku: 'GROC-RIC-BAS-5KG',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.8,
    reviewCount: 92,
    isFeatured: true,
    createdAt: Date.now() - 86400000 * 16
  },
  {
    id: 'prod-groc-012',
    shopId: 'shop-groc-002',
    shopName: 'Atlantic Coast Supermarket & Deli',
    name: 'Cold-Pressed Extra Virgin Olive Oil (750ml)',
    description: 'First cold extraction of hand-harvested Mediterranean and Cape olives. Peppery finish with delicate grassy and fruity undertones.',
    images: [
      'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Pantry',
    groceryCategory: 'Pantry',
    isGrocery: true,
    brand: 'Cape Olive Estate',
    sellingMode: 'VOLUME',
    unit: 'ML',
    unitValue: 750,
    unitDisplay: '750 ml bottle',
    price: 10.50,
    stockQuantity: 40,
    lowStockThreshold: 8,
    sku: 'GROC-OIL-EVO-750',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 58,
    createdAt: Date.now() - 86400000 * 22
  },
  {
    id: 'prod-groc-013',
    shopId: 'shop-groc-002',
    shopName: 'Atlantic Coast Supermarket & Deli',
    name: 'Fresh Whole Lake Tilapia (Cleaned & Scaled)',
    description: 'Freshly harvested, cleaned, gutted, and scaled by our fishmongers. Sweet, tender white flesh ideal for pan frying, grilling, or steaming.',
    images: [
      'https://images.unsplash.com/photo-1534939561126-855b8675edd7?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Fish',
    groceryCategory: 'Fish',
    isGrocery: true,
    brand: 'Lake Catch Co.',
    sellingMode: 'WEIGHT',
    unit: 'KG',
    unitValue: 1,
    unitDisplay: '1 kg fish',
    price: 8.80,
    stockQuantity: 25,
    lowStockThreshold: 5,
    sku: 'GROC-FSH-TIL-1KG',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.8,
    reviewCount: 39,
    createdAt: Date.now() - 86400000 * 3
  },
  {
    id: 'prod-groc-014',
    shopId: 'shop-groc-002',
    shopName: 'Atlantic Coast Supermarket & Deli',
    name: 'Artisanal Crusty Sourdough Country Loaf',
    description: 'Slow 36-hour natural cold fermentation gives this loaf an open, airy crumb, subtle sour complexity, and golden caramelized crust.',
    images: [
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Bread & Bakery',
    groceryCategory: 'Bread & Bakery',
    isGrocery: true,
    brand: 'Artisan Hearth',
    sellingMode: 'UNIT',
    unit: 'ITEM',
    unitValue: 1,
    unitDisplay: '1 loaf (750g)',
    price: 4.20,
    stockQuantity: 30,
    lowStockThreshold: 6,
    sku: 'GROC-BAK-SRD-750',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 47,
    createdAt: Date.now() - 86400000 * 1
  },
  {
    id: 'prod-groc-015',
    shopId: 'shop-groc-003',
    shopName: 'Jozi Harvest & African Pantry',
    name: 'Raw Organic Wildflower Honey (500g Glass Jar)',
    description: 'Unfiltered, unpasteurized amber honey harvested from forest apiaries. Naturally crystal-rich with floral nectar aromas.',
    images: [
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Pantry',
    groceryCategory: 'Pantry',
    isGrocery: true,
    brand: 'Wild African Honey',
    sellingMode: 'WEIGHT',
    unit: 'G',
    unitValue: 500,
    unitDisplay: '500 g jar',
    price: 6.80,
    stockQuantity: 65,
    lowStockThreshold: 12,
    sku: 'GROC-HON-RAW-500',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.9,
    reviewCount: 81,
    createdAt: Date.now() - 86400000 * 19
  },
  {
    id: 'prod-groc-016',
    shopId: 'shop-groc-003',
    shopName: 'Jozi Harvest & African Pantry',
    name: 'Eco-Fresh Botanical Antibacterial Surface Cleaner (1L)',
    description: 'Plant-derived disinfecting surface spray with eucalyptus and tea tree essential oils. Tough on grease, 99.9% effective against germs.',
    images: [
      'https://images.unsplash.com/photo-1585421514738-01798e348b17?q=80&w=800&auto=format&fit=crop'
    ],
    category: 'Cleaning',
    groceryCategory: 'Cleaning',
    isGrocery: true,
    brand: 'EcoPure Clean',
    sellingMode: 'VOLUME',
    unit: 'L',
    unitValue: 1,
    unitDisplay: '1 L bottle',
    price: 4.20,
    stockQuantity: 40,
    lowStockThreshold: 8,
    sku: 'GROC-CLN-BOT-1L',
    deliveryAvailable: true,
    pickupAvailable: true,
    status: 'PUBLISHED',
    rating: 4.7,
    reviewCount: 29,
    createdAt: Date.now() - 86400000 * 11
  }
];

export const DEMO_PRODUCT_REVIEWS: ProductReview[] = [
  {
    id: 'rev-p1',
    productId: 'prod-001',
    productName: 'Yirgacheffe Single-Origin Specialty Roast (500g)',
    shopId: 'shop-001',
    orderId: 'ord-m1',
    orderNumber: 'EAB-2026-003310',
    customerId: 'cust-101',
    customerName: 'Helen Tesfaye',
    rating: 5,
    comment: 'The bergamot notes and aroma are phenomenal. This is the real deal Ethiopian specialty coffee, roasted perfectly. Shipping was very fast!',
    createdAt: Date.now() - 86400000 * 7,
    reply: {
      comment: 'Thank you Helen! We roast fresh every Tuesday and are thrilled you loved the flavor profile.',
      createdAt: Date.now() - 86400000 * 6
    }
  },
  {
    id: 'rev-p2',
    productId: 'prod-004',
    productName: 'Handwoven Ethiopian Habesha Kemis Dress',
    shopId: 'shop-002',
    orderId: 'ord-m2',
    orderNumber: 'EAB-2026-003190',
    customerId: 'cust-102',
    customerName: 'Samira Abdi',
    rating: 5,
    comment: 'The craftsmanship on the tibeb embroidery is stunning! Fits true to size and arrived with great care. Wore it to a family celebration and received so many compliments.',
    createdAt: Date.now() - 86400000 * 10
  }
];

export const DEMO_PRODUCT_RETURNS: ProductReturn[] = [
  {
    id: 'ret-001',
    returnNumber: 'RET-2026-0041',
    orderId: 'ord-m5',
    orderNumber: 'EAB-2026-002910',
    shopId: 'shop-001',
    customerId: 'cust-105',
    customerName: 'Ephraim Bekele',
    customerPhone: '+251 92 334 5566',
    items: [
      {
        productId: 'prod-002',
        productName: 'Artisanal Clay Jebena Coffee Pot (Handcrafted)',
        quantity: 1,
        price: 29.00,
        reason: 'Ordered wrong size, requested exchange to Large'
      }
    ],
    reason: 'Wrong size ordered',
    detailedReason: 'I intended to purchase the Large 10-cup Jebena for family hosting instead of the Medium 6-cup.',
    status: 'UNDER_REVIEW',
    refundAmount: 29.00,
    createdAt: Date.now() - 86400000 * 2
  }
];

export const DEMO_SELLER_SETTLEMENTS: SellerSettlement[] = [
  {
    id: 'set-001',
    shopId: 'shop-001',
    amount: 342.50,
    commissionFee: 17.13,
    netPayout: 325.37,
    periodStart: Date.now() - 86400000 * 14,
    periodEnd: Date.now() - 86400000 * 7,
    status: 'COMPLETED',
    payoutMethod: 'Telebirr SuperApp (0911998877)',
    referenceNumber: 'SET-TB-992014',
    processedAt: Date.now() - 86400000 * 6,
    createdAt: Date.now() - 86400000 * 7
  },
  {
    id: 'set-002',
    shopId: 'shop-001',
    amount: 489.00,
    commissionFee: 24.45,
    netPayout: 464.55,
    periodStart: Date.now() - 86400000 * 7,
    periodEnd: Date.now(),
    status: 'PENDING',
    payoutMethod: 'Commercial Bank of Ethiopia (100099887766)',
    referenceNumber: 'SET-CBE-PEND-88',
    createdAt: Date.now() - 86400000 * 1
  }
];

// ==========================================
// P14 - EABAY HOTELS & ACCOMMODATION DATA
// ==========================================

export const DEMO_HOTELS: Hotel[] = [
  {
    id: 'htl-001',
    ownerId: 'hotel-owner-1',
    ownerName: 'Eleni Hailu',
    name: 'The Grand Bole Palace & Spa',
    hotelType: 'Hotel',
    logoUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
    photos: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'An oasis of world-class luxury in the heart of Addis Ababa. Featuring panoramic mountain views, signature Ethiopian fine dining, an authentic eucalyptus sauna and spa, state-of-the-art conference facilities, and complimentary airport shuttle service.',
    email: 'reservations@grandbolepalace.et',
    phone: '+251 91 100 2233',
    whatsapp: '+251 91 100 2233',
    website: 'https://grandbolepalace.et',
    location: {
      country: 'Ethiopia',
      countryCode: 'ET',
      region: 'Addis Ababa',
      city: 'Addis Ababa',
      town: 'Bole',
      district: 'Bole Atlas',
      address: 'Cameroon Street, Opposite Edna Mall'
    },
    countryCode: 'ET',
    rating: 4.9,
    reviewCount: 188,
    startingPrice: 120,
    amenities: [
      'Free High-Speed Wi-Fi',
      'Breakfast Included',
      'Swimming Pool',
      'Airport Shuttle',
      'Free Parking',
      'Fine Dining Restaurant',
      'Spa & Wellness Center',
      'Fitness Center / Gym',
      'Air Conditioning',
      'Bar & Lounge',
      '24/7 Front Desk',
      'Room Service'
    ],
    checkInTime: '14:00',
    checkOutTime: '11:00',
    cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in. Cancellations within 48 hours incur 1 night charge.',
    houseRules: 'No smoking in indoor suites. Quiet hours between 23:00 - 07:00. Government-issued photo ID required at check-in.',
    status: 'APPROVED',
    featured: true,
    deals: [
      {
        title: 'Executive Stay Package',
        discountPercentage: 15,
        validUntil: '2026-12-31',
        description: 'Get 15% off deluxe suites when staying 3 nights or more.'
      }
    ],
    verificationDocuments: [
      { id: 'doc-h1-1', type: 'Hospitality Operating License', name: 'ethiopia_tourism_license_bole.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 40 },
      { id: 'doc-h1-2', type: 'Tax Identification TIN', name: 'tin_bole_palace_cert.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 35 }
    ],
    paymentSettings: {
      acceptCashOnDelivery: true,
      acceptCardOnline: true,
      acceptBankTransfer: true,
      bankTransferDetails: {
        bankName: 'Commercial Bank of Ethiopia (CBE)',
        accountName: 'Grand Bole Palace LLC',
        accountNumber: '100022334455',
        branch: 'Bole Medhanealem'
      }
    },
    createdAt: Date.now() - 86400000 * 60
  },
  {
    id: 'htl-002',
    ownerId: 'hotel-owner-2',
    ownerName: 'David Van Der Merwe',
    name: 'Atlantic Horizon Oceanfront Resort',
    hotelType: 'Resort',
    logoUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=1200&auto=format&fit=crop',
    photos: [
      'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Premier seaside luxury nestled beneath the Twelve Apostles on Camps Bay Beach. Experience sunset oceanfront cocktails, heated infinity pools, fresh Atlantic oysters, and bespoke private helicopter excursions.',
    email: 'stay@atlantichorizon.co.za',
    phone: '+27 21 438 1200',
    whatsapp: '+27 72 438 1200',
    website: 'https://atlantichorizon.co.za',
    location: {
      country: 'South Africa',
      countryCode: 'ZA',
      region: 'Western Cape',
      city: 'Cape Town',
      town: 'Camps Bay',
      district: 'Atlantic Seaboard',
      address: '88 Victoria Road, Camps Bay'
    },
    countryCode: 'ZA',
    rating: 4.95,
    reviewCount: 312,
    startingPrice: 180,
    amenities: [
      'Free High-Speed Wi-Fi',
      'Breakfast Included',
      'Swimming Pool',
      'Airport Transfer',
      'Free Parking',
      'Fine Dining Restaurant',
      'Spa & Wellness Center',
      'Air Conditioning',
      'Bar & Lounge',
      '24/7 Front Desk',
      'Ocean / Mountain View'
    ],
    checkInTime: '15:00',
    checkOutTime: '11:00',
    cancellationPolicy: 'Flexible: Free cancellation up to 72 hours before arrival. Within 72 hours, 50% booking fee applies.',
    houseRules: 'Children welcome. Strictly no parties or external event gatherings without prior written management approval.',
    status: 'APPROVED',
    featured: true,
    deals: [
      {
        title: 'Summer Seaside Special',
        discountPercentage: 20,
        validUntil: '2026-11-30',
        description: '20% off all oceanfront suites for stays over 4 nights.'
      }
    ],
    verificationDocuments: [
      { id: 'doc-h2-1', type: 'South African Tourism Council Accreditation', name: 'satc_campsbay_resort.pdf', status: 'VERIFIED', uploadedAt: Date.now() - 86400000 * 50 }
    ],
    paymentSettings: {
      acceptCashOnDelivery: true,
      acceptCardOnline: true,
      acceptBankTransfer: true
    },
    createdAt: Date.now() - 86400000 * 90
  },
  {
    id: 'htl-003',
    ownerId: 'hotel-owner-3',
    ownerName: 'Nandi Khumalo',
    name: 'The Sandton Monarch Boutique Hotel',
    hotelType: 'Boutique Hotel',
    logoUrl: 'https://images.unsplash.com/photo-1542314831-c6a4d1409b1c?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1542314831-c6a4d1409b1c?q=80&w=1200&auto=format&fit=crop',
    photos: [
      'https://images.unsplash.com/photo-1542314831-c6a4d1409b1c?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Sophisticated bespoke living located just 5 minutes from Sandton City and Gautrain station. Tailored for corporate executives and discerning travelers seeking privacy, botanical gardens, and refined gastronomy.',
    email: 'info@sandtonmonarch.co.za',
    phone: '+27 11 884 9000',
    whatsapp: '+27 82 884 9000',
    website: 'https://sandtonmonarch.co.za',
    location: {
      country: 'South Africa',
      countryCode: 'ZA',
      region: 'Gauteng',
      city: 'Johannesburg',
      town: 'Sandton',
      district: 'Morningside',
      address: '42 Rivonia Road, Sandton'
    },
    countryCode: 'ZA',
    rating: 4.8,
    reviewCount: 145,
    startingPrice: 110,
    amenities: [
      'Free High-Speed Wi-Fi',
      'Breakfast Included',
      'Swimming Pool',
      'Airport Transfer',
      'Free Parking',
      'Fine Dining Restaurant',
      'Fitness Center / Gym',
      'Air Conditioning',
      'Conference Facilities'
    ],
    checkInTime: '14:00',
    checkOutTime: '10:00',
    cancellationPolicy: 'Moderate: Free cancellation up to 48 hours prior to arrival.',
    status: 'APPROVED',
    featured: false,
    createdAt: Date.now() - 86400000 * 45
  },
  {
    id: 'htl-004',
    ownerId: 'hotel-owner-4',
    ownerName: 'James Mwangi',
    name: 'Nairobi Hill View Safari Lodge',
    hotelType: 'Lodge',
    logoUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=1200&auto=format&fit=crop',
    photos: [
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1587985064135-0366536eab42?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Immerse in nature while staying within easy reach of Nairobi center. Overlooking Nairobi National Park where you can spot giraffes from the breakfast veranda. Eco-certified solar architecture.',
    email: 'book@nairobihilllodge.co.ke',
    phone: '+254 722 555 666',
    whatsapp: '+254 722 555 666',
    website: 'https://nairobihilllodge.co.ke',
    location: {
      country: 'Kenya',
      countryCode: 'KE',
      region: 'Nairobi County',
      city: 'Nairobi',
      town: 'Langata',
      district: 'Karen / Langata',
      address: '15 Karen Road, Bordering Wildlife Sanctuary'
    },
    countryCode: 'KE',
    rating: 4.88,
    reviewCount: 94,
    startingPrice: 140,
    amenities: [
      'Free High-Speed Wi-Fi',
      'Breakfast Included',
      'Swimming Pool',
      'Airport Shuttle',
      'Free Parking',
      'Fine Dining Restaurant',
      'Bar & Lounge'
    ],
    checkInTime: '13:00',
    checkOutTime: '11:00',
    cancellationPolicy: 'Free cancellation up to 5 days prior to arrival.',
    status: 'APPROVED',
    featured: true,
    createdAt: Date.now() - 86400000 * 30
  },
  {
    id: 'htl-005',
    ownerId: 'hotel-owner-5',
    ownerName: 'Charlotte Sterling',
    name: 'The Mayfair Crown Residence',
    hotelType: 'Apartment',
    logoUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1200&auto=format&fit=crop',
    photos: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Exclusive heritage luxury apartments located directly in Mayfair, London. Fully equipped bespoke kitchens, concierge valet, marble bathrooms, and steps from Bond Street designer shopping.',
    email: 'concierge@mayfaircrown.co.uk',
    phone: '+44 20 7946 0991',
    whatsapp: '+44 77 0090 0991',
    website: 'https://mayfaircrown.co.uk',
    location: {
      country: 'United Kingdom',
      countryCode: 'GB',
      region: 'Greater London',
      city: 'London',
      town: 'Westminster',
      district: 'Mayfair',
      address: '14 Berkeley Square, Mayfair'
    },
    countryCode: 'GB',
    rating: 4.92,
    reviewCount: 220,
    startingPrice: 280,
    amenities: [
      'Free High-Speed Wi-Fi',
      'Airport Transfer',
      'Valet Parking',
      'Air Conditioning',
      '24/7 Front Desk',
      'Full Kitchen',
      'Spa & Wellness Center'
    ],
    checkInTime: '15:00',
    checkOutTime: '11:00',
    cancellationPolicy: 'Moderate: 100% refund up to 7 days before check-in.',
    status: 'APPROVED',
    featured: true,
    createdAt: Date.now() - 86400000 * 120
  },
  {
    id: 'htl-006',
    ownerId: 'hotel-owner-6',
    ownerName: 'Rashid Al-Maktoum',
    name: 'Azure Palm Jumeirah Beach Villas',
    hotelType: 'Villa',
    logoUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=200&auto=format&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200&auto=format&fit=crop',
    photos: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1200&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Ultra-exclusive private beach villas positioned on the Palm Jumeirah crescent. Private plunge pools, dedicated butler service, yacht docking privileges, and uninterrupted skyline views.',
    email: 'vip@azurepalm.ae',
    phone: '+971 4 399 9999',
    whatsapp: '+971 50 399 9999',
    website: 'https://azurepalm.ae',
    location: {
      country: 'United Arab Emirates',
      countryCode: 'AE',
      region: 'Dubai Emirate',
      city: 'Dubai',
      town: 'Jumeirah',
      district: 'Palm Jumeirah',
      address: 'Crescent Road West, Palm Jumeirah'
    },
    countryCode: 'AE',
    rating: 4.97,
    reviewCount: 164,
    startingPrice: 320,
    amenities: [
      'Free High-Speed Wi-Fi',
      'Breakfast Included',
      'Swimming Pool',
      'Airport Transfer',
      'Free Parking',
      'Fine Dining Restaurant',
      'Spa & Wellness Center',
      'Air Conditioning',
      'Ocean / Mountain View'
    ],
    checkInTime: '15:00',
    checkOutTime: '12:00',
    cancellationPolicy: 'Strict: 50% refund up to 14 days before check-in.',
    status: 'APPROVED',
    featured: true,
    createdAt: Date.now() - 86400000 * 80
  }
];

export const DEMO_ROOMS: Room[] = [
  // Rooms for Grand Bole Palace & Spa (htl-001)
  {
    id: 'room-001',
    hotelId: 'htl-001',
    name: 'Deluxe King Suite with Mountain View',
    roomType: 'Suite',
    price: 120,
    currency: 'USD',
    capacity: 2,
    maxGuests: 2,
    numberOfBeds: 1,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Spacious 48m² suite with soundproof windows, luxury marble bathroom with soaking tub, high-speed ergonomic workspace, and breathtaking Entoto mountain vista.',
    amenities: ['Air Conditioning', 'Private Bathroom', 'Balcony', 'Flat-screen TV', 'Mini-bar', 'Safe', 'Coffee Maker', 'Mountain View'],
    isAvailable: true,
    totalRooms: 6,
    rules: 'Non-smoking room. Maximum 2 adult guests.',
    cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
    cancellationDeadlineHours: 48,
    blockedDates: []
  },
  {
    id: 'room-002',
    hotelId: 'htl-001',
    name: 'Executive Diplomatic Presidential Suite',
    roomType: 'Deluxe',
    price: 240,
    currency: 'USD',
    capacity: 4,
    maxGuests: 4,
    numberOfBeds: 2,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Expansive 92m² VIP suite offering separate executive living lounge, private dining room, guest bathroom, rain shower, and butler service on request.',
    amenities: ['Air Conditioning', 'Private Bathroom', 'Living Area', 'Balcony', 'Flat-screen TV', 'Mini-bar', 'Safe', 'Jacuzzi', 'City View'],
    isAvailable: true,
    totalRooms: 2,
    rules: 'No smoking. Formal entertaining permitted until 22:00.',
    cancellationPolicy: 'Free cancellation up to 72 hours before check-in',
    cancellationDeadlineHours: 72,
    blockedDates: []
  },
  {
    id: 'room-003',
    hotelId: 'htl-001',
    name: 'Superior Double / Twin Room',
    roomType: 'Twin',
    price: 95,
    currency: 'USD',
    capacity: 2,
    maxGuests: 2,
    numberOfBeds: 2,
    bedType: 'Twin Beds',
    photos: [
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Comfortable and contemporary 32m² room with twin orthopedic beds, walk-in shower, complimentary mineral water, and premium streaming TV.',
    amenities: ['Air Conditioning', 'Private Bathroom', 'Flat-screen TV', 'Safe', 'Coffee Maker'],
    isAvailable: true,
    totalRooms: 8,
    rules: 'Non-smoking.',
    cancellationPolicy: 'Free cancellation up to 24 hours before check-in',
    cancellationDeadlineHours: 24,
    blockedDates: []
  },

  // Rooms for Atlantic Horizon Oceanfront Resort (htl-002)
  {
    id: 'room-004',
    hotelId: 'htl-002',
    name: 'Atlantic Oceanfront King Villa Suite',
    roomType: 'Suite',
    price: 180,
    currency: 'USD',
    capacity: 2,
    maxGuests: 2,
    numberOfBeds: 1,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Unrivaled sunset views over Camps Bay beach. Features floor-to-ceiling glass sliding doors onto a private timber deck with ocean plunge pool.',
    amenities: ['Air Conditioning', 'Private Deck', 'Ocean View', 'Private Plunge Pool', 'Nespresso Machine', 'Luxury Robes', 'Mini-bar'],
    isAvailable: true,
    totalRooms: 4,
    rules: 'Non-smoking.',
    cancellationPolicy: 'Free cancellation up to 72 hours before check-in',
    cancellationDeadlineHours: 72,
    blockedDates: []
  },
  {
    id: 'room-005',
    hotelId: 'htl-002',
    name: 'Twelve Apostles Panorama Penthouse',
    roomType: 'Deluxe',
    price: 340,
    currency: 'USD',
    capacity: 5,
    maxGuests: 5,
    numberOfBeds: 3,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Grand three-bedroom dual-level penthouse with private rooftop terrace, barbecue pavilion, heated jacuzzi, and 360-degree mountain-and-sea panoramas.',
    amenities: ['Air Conditioning', 'Rooftop Terrace', 'Private Jacuzzi', 'Full Kitchen', 'Butler Service', 'Ocean View'],
    isAvailable: true,
    totalRooms: 1,
    rules: 'No loud music after 22:00.',
    cancellationPolicy: 'Free cancellation up to 7 days before check-in',
    cancellationDeadlineHours: 168,
    blockedDates: []
  },

  // Rooms for Sandton Monarch (htl-003)
  {
    id: 'room-006',
    hotelId: 'htl-003',
    name: 'Executive Garden King Suite',
    roomType: 'Suite',
    price: 110,
    currency: 'USD',
    capacity: 2,
    maxGuests: 2,
    numberOfBeds: 1,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Quiet sanctuary with direct French door access to the lush botanical gardens, walk-in dressing wardrobe, and full high-speed workstation.',
    amenities: ['Air Conditioning', 'Garden Terrace', 'Work Desk', 'Mini-bar', 'Safe'],
    isAvailable: true,
    totalRooms: 5,
    rules: 'Non-smoking room.',
    cancellationPolicy: 'Free cancellation up to 48 hours before check-in',
    cancellationDeadlineHours: 48,
    blockedDates: []
  },

  // Rooms for Nairobi Hill View Lodge (htl-004)
  {
    id: 'room-007',
    hotelId: 'htl-004',
    name: 'Savannah Horizon Luxury Chalet',
    roomType: 'Family',
    price: 140,
    currency: 'USD',
    capacity: 4,
    maxGuests: 4,
    numberOfBeds: 2,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Thatched roof safari chalet built from indigenous cedar wood and stone. Open viewing deck facing the waterhole.',
    amenities: ['Viewing Deck', 'Fireplace', 'En-suite Bathroom', 'Mosquito Netting', 'Solar Power'],
    isAvailable: true,
    totalRooms: 4,
    rules: 'Quiet sanctuary. Observe wildlife safety guidelines.',
    cancellationPolicy: 'Free cancellation up to 5 days before check-in',
    cancellationDeadlineHours: 120,
    blockedDates: []
  },

  // Rooms for Mayfair Crown Residence (htl-005)
  {
    id: 'room-008',
    hotelId: 'htl-005',
    name: 'Mayfair Heritage Studio Apartment',
    roomType: 'Apartment',
    price: 280,
    currency: 'USD',
    capacity: 2,
    maxGuests: 2,
    numberOfBeds: 1,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Elegantly appointed London studio featuring custom British oak joinery, Miele kitchenette, washer/dryer, and Carrara marble bathroom.',
    amenities: ['Air Conditioning', 'Full Kitchen', 'Washer/Dryer', 'High-Speed Wi-Fi', 'Concierge Service'],
    isAvailable: true,
    totalRooms: 3,
    rules: 'No smoking.',
    cancellationPolicy: 'Free cancellation up to 7 days before check-in',
    cancellationDeadlineHours: 168,
    blockedDates: []
  },

  // Rooms for Azure Palm Jumeirah (htl-006)
  {
    id: 'room-009',
    hotelId: 'htl-006',
    name: 'Signature Beachfront Royal Villa',
    roomType: 'Villa',
    price: 320,
    currency: 'USD',
    capacity: 6,
    maxGuests: 6,
    numberOfBeds: 3,
    bedType: 'King Bed',
    photos: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Direct step-out onto white sands of the Arabian Gulf. Private heated swimming pool, rooftop shisha deck, and private chef quarters.',
    amenities: ['Private Beach Access', 'Private Swimming Pool', 'Rooftop Shisha Deck', 'Butler Service', 'Ocean View'],
    isAvailable: true,
    totalRooms: 2,
    rules: 'Strictly verified registered guests only.',
    cancellationPolicy: '50% refund up to 14 days before check-in',
    cancellationDeadlineHours: 336,
    blockedDates: []
  }
];

export const DEMO_HOTEL_BOOKINGS: HotelBooking[] = [
  {
    id: 'EB-HTL-2026-1049',
    hotelId: 'htl-001',
    hotelName: 'The Grand Bole Palace & Spa',
    hotelCoverUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
    hotelLocation: {
      country: 'Ethiopia',
      countryCode: 'ET',
      city: 'Addis Ababa',
      town: 'Bole',
      district: 'Bole Atlas',
      address: 'Cameroon Street, Opposite Edna Mall'
    },
    roomId: 'room-001',
    roomName: 'Deluxe King Suite with Mountain View',
    roomType: 'Suite',
    customerId: 'cust-demo-1',
    customerName: 'Abebe Bikila',
    customerEmail: 'abebe.customer@eabay.com',
    customerPhone: '+251 91 223 3445',
    checkIn: '2026-10-12',
    checkOut: '2026-10-15',
    nights: 3,
    guests: 2,
    guestsDetails: { adults: 2, children: 0 },
    roomsCount: 1,
    pricePerNight: 120,
    subtotal: 360,
    taxesAndFees: 36,
    discount: 0,
    totalAmount: 396,
    currency: 'USD',
    specialRequests: 'Upper floor requested with mountain view. Late arrival around 20:00.',
    status: 'CONFIRMED',
    paymentStatus: 'PAYMENT_VERIFIED',
    paymentMethod: 'CARD',
    paymentReference: 'TXN-CARD-994821',
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 3
  },
  {
    id: 'EB-HTL-2026-2088',
    hotelId: 'htl-001',
    hotelName: 'The Grand Bole Palace & Spa',
    hotelCoverUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
    hotelLocation: {
      country: 'Ethiopia',
      countryCode: 'ET',
      city: 'Addis Ababa',
      town: 'Bole',
      district: 'Bole Atlas',
      address: 'Cameroon Street, Opposite Edna Mall'
    },
    roomId: 'room-002',
    roomName: 'Executive Diplomatic Presidential Suite',
    roomType: 'Deluxe',
    customerId: 'cust-demo-2',
    customerName: 'Sarah Jenkins',
    customerEmail: 'sarah.j@globalconsulting.org',
    customerPhone: '+44 77 1234 5678',
    checkIn: '2026-09-24',
    checkOut: '2026-09-27',
    nights: 3,
    guests: 3,
    guestsDetails: { adults: 3, children: 0 },
    roomsCount: 1,
    pricePerNight: 240,
    subtotal: 720,
    taxesAndFees: 72,
    discount: 72,
    totalAmount: 720,
    currency: 'USD',
    specialRequests: 'Airport pickup requested for Flight ET701 arriving 07:15 AM.',
    status: 'CONFIRMED',
    paymentStatus: 'PAYMENT_VERIFIED',
    paymentMethod: 'BANK_TRANSFER',
    paymentReference: 'CBE-REF-449102',
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 4
  },
  {
    id: 'EB-HTL-2026-3112',
    hotelId: 'htl-001',
    hotelName: 'The Grand Bole Palace & Spa',
    hotelCoverUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
    hotelLocation: {
      country: 'Ethiopia',
      countryCode: 'ET',
      city: 'Addis Ababa',
      town: 'Bole',
      district: 'Bole Atlas',
      address: 'Cameroon Street, Opposite Edna Mall'
    },
    roomId: 'room-003',
    roomName: 'Superior Double / Twin Room',
    roomType: 'Twin',
    customerId: 'cust-demo-3',
    customerName: 'Kwanele Ndlovu',
    customerEmail: 'kwanele.n@travelafrica.co.za',
    customerPhone: '+27 82 555 1234',
    checkIn: '2026-09-20',
    checkOut: '2026-09-22',
    nights: 2,
    guests: 2,
    guestsDetails: { adults: 2, children: 0 },
    roomsCount: 1,
    pricePerNight: 95,
    subtotal: 190,
    taxesAndFees: 19,
    discount: 0,
    totalAmount: 209,
    currency: 'USD',
    specialRequests: 'Twin beds confirmed. Early check-in if available.',
    status: 'CHECKED_IN',
    paymentStatus: 'PAYMENT_VERIFIED',
    paymentMethod: 'CASH',
    createdAt: Date.now() - 86400000 * 8,
    updatedAt: Date.now() - 3600000 * 2
  },
  {
    id: 'EB-HTL-2026-4050',
    hotelId: 'htl-001',
    hotelName: 'The Grand Bole Palace & Spa',
    hotelCoverUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
    hotelLocation: {
      country: 'Ethiopia',
      countryCode: 'ET',
      city: 'Addis Ababa',
      town: 'Bole',
      district: 'Bole Atlas',
      address: 'Cameroon Street, Opposite Edna Mall'
    },
    roomId: 'room-001',
    roomName: 'Deluxe King Suite with Mountain View',
    roomType: 'Suite',
    customerId: 'cust-demo-4',
    customerName: 'Marcus Aurelius Vance',
    customerEmail: 'm.vance@techventures.com',
    customerPhone: '+1 415 555 2671',
    checkIn: '2026-09-10',
    checkOut: '2026-09-14',
    nights: 4,
    guests: 1,
    guestsDetails: { adults: 1, children: 0 },
    roomsCount: 1,
    pricePerNight: 120,
    subtotal: 480,
    taxesAndFees: 48,
    discount: 0,
    totalAmount: 528,
    currency: 'USD',
    status: 'CHECKED_OUT',
    paymentStatus: 'PAYMENT_VERIFIED',
    paymentMethod: 'CARD',
    paymentReference: 'TXN-CARD-773019',
    createdAt: Date.now() - 86400000 * 15,
    updatedAt: Date.now() - 86400000 * 5
  }
];

export const DEMO_HOTEL_REVIEWS: HotelReview[] = [
  {
    id: 'rev-h1-1',
    hotelId: 'htl-001',
    roomId: 'room-001',
    roomName: 'Deluxe King Suite with Mountain View',
    bookingId: 'EB-HTL-2026-4050',
    customerId: 'cust-demo-4',
    customerName: 'Marcus Aurelius Vance',
    rating: 5,
    comment: 'Exceptional stay! The mountain views at sunrise while having traditional Ethiopian coffee in the suite were magical. Staff was polite, attentive, and the airport shuttle was perfectly on time.',
    stayDate: 'September 2026',
    createdAt: Date.now() - 86400000 * 4,
    reply: {
      comment: 'Thank you Marcus! We are delighted that you enjoyed the mountain sunrise and our complimentary morning coffee ceremony. We look forward to welcoming you back to Grand Bole Palace!',
      createdAt: Date.now() - 86400000 * 3
    }
  },
  {
    id: 'rev-h1-2',
    hotelId: 'htl-001',
    roomId: 'room-002',
    roomName: 'Executive Diplomatic Presidential Suite',
    bookingId: 'EB-HTL-2026-2088',
    customerId: 'cust-demo-2',
    customerName: 'Sarah Jenkins',
    rating: 5,
    comment: 'The diplomatic suite exceeded expectations. Pristine cleanliness, marble bath, very fast Wi-Fi for video conferencing, and the spa eucalyptus sauna after travel was phenomenal.',
    stayDate: 'August 2026',
    createdAt: Date.now() - 86400000 * 18
  },
  {
    id: 'rev-h2-1',
    hotelId: 'htl-002',
    roomId: 'room-004',
    roomName: 'Atlantic Oceanfront King Villa Suite',
    customerId: 'cust-demo-5',
    customerName: 'Liam O’Connor',
    rating: 5,
    comment: 'Best oceanfront hotel in Cape Town hands down. Watching the sunset over Camps Bay directly from our private pool deck was unbelievable. Outstanding seafood restaurant downstairs too.',
    stayDate: 'September 2026',
    createdAt: Date.now() - 86400000 * 6,
    reply: {
      comment: 'Thank you Liam! Sunset on Camps Bay is always special. Hope to host you again soon!',
      createdAt: Date.now() - 86400000 * 5
    }
  }
];

export const DEMO_HOTEL_PROMOTIONS: HotelPromotion[] = [
  {
    id: 'promo-h1-1',
    hotelId: 'htl-001',
    title: 'Autumn Mountain Getaway',
    code: 'BOLEAUTUMN15',
    discountPercentage: 15,
    minNights: 2,
    startDate: '2026-09-01',
    endDate: '2026-11-30',
    isActive: true
  },
  {
    id: 'promo-h1-2',
    hotelId: 'htl-001',
    title: 'Executive Extended Stay',
    code: 'EXECBOLE20',
    discountPercentage: 20,
    minNights: 4,
    startDate: '2026-09-15',
    endDate: '2026-12-31',
    isActive: true
  },
  {
    id: 'promo-h2-1',
    hotelId: 'htl-002',
    title: 'Cape Summer Sun Deal',
    code: 'CAPESUN20',
    discountPercentage: 20,
    minNights: 3,
    startDate: '2026-10-01',
    endDate: '2027-02-28',
    isActive: true
  }
];

export const DEMO_HOTEL_SETTLEMENTS: HotelSettlement[] = [
  {
    id: 'set-htl-001',
    hotelId: 'htl-001',
    period: '2026-09-01 to 2026-09-15',
    grossBookings: 1840.00,
    commission: 184.00,
    platformFee: 184.00,
    netPayout: 1656.00,
    netAmount: 1656.00,
    currency: 'USD',
    status: 'PAID',
    payoutDate: '2026-09-16',
    bankReference: 'CBE-STL-99120'
  },
  {
    id: 'set-htl-002',
    hotelId: 'htl-001',
    period: '2026-09-16 to 2026-09-30',
    grossBookings: 1324.00,
    commission: 132.40,
    platformFee: 132.40,
    netPayout: 1191.60,
    netAmount: 1191.60,
    currency: 'USD',
    status: 'PROCESSING',
    payoutDate: '2026-10-01',
    bankReference: 'CBE-STL-PEND-02'
  }
];

// ==========================================
// P15 JOBS & EMPLOYMENT DATA
// ==========================================

export const DEMO_EMPLOYERS: EmployerProfile[] = [
  {
    id: 'emp-001',
    userId: 'demo-employer-1',
    contactName: 'Elena Rostova',
    companyName: 'PixelMotion Studios',
    logoUrl: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?q=80&w=200&auto=format&fit=crop',
    description: 'Premier post-production and visual storytelling agency producing commercials, feature animations, and brand documentaries across global streaming networks.',
    email: 'careers@pixelmotion.studio',
    phone: '+27 21 555 0192',
    whatsapp: '+27 82 555 0192',
    website: 'https://pixelmotion.studio',
    location: {
      address: '74 Bree Street, City Bowl',
      city: 'Cape Town',
      state: 'Western Cape',
      country: 'South Africa',
      zipCode: '8001',
      latitude: -33.9249,
      longitude: 18.4241
    },
    companySize: '25-50 employees',
    industry: 'Film & Media Production',
    status: 'APPROVED',
    createdAt: Date.now() - 86400000 * 90,
    featured: true
  },
  {
    id: 'emp-002',
    userId: 'demo-employer-2',
    contactName: 'Marcus Vance',
    companyName: 'NexaTech Global',
    logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200&auto=format&fit=crop',
    description: 'Enterprise cloud infrastructure, AI orchestration, and fintech software engineering studio building resilient platforms for international commerce.',
    email: 'hiring@nexatech.io',
    phone: '+27 11 884 1000',
    whatsapp: '+27 71 884 1000',
    website: 'https://nexatech.io',
    location: {
      address: '15 Alice Lane, Sandton',
      city: 'Johannesburg',
      state: 'Gauteng',
      country: 'South Africa',
      zipCode: '2196',
      latitude: -26.1076,
      longitude: 28.0567
    },
    companySize: '100-250 employees',
    industry: 'Software Engineering',
    status: 'APPROVED',
    createdAt: Date.now() - 86400000 * 60,
    featured: true
  },
  {
    id: 'emp-003',
    userId: 'demo-employer-3',
    contactName: 'Tewodros Kassaye',
    companyName: 'Abyssinia Grand Hospitality Group',
    logoUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=200&auto=format&fit=crop',
    description: 'Luxury 5-star hospitality chain managing premier boutique hotels, gourmet culinary destinations, and eco-resorts across East Africa.',
    email: 'talent@abyssiniagrand.com',
    phone: '+251 11 661 8899',
    whatsapp: '+251 91 661 8899',
    website: 'https://abyssiniagrand.com',
    location: {
      address: 'Bole Medhanealem Road, Bole',
      city: 'Addis Ababa',
      state: 'Addis Ababa',
      country: 'Ethiopia',
      zipCode: '1000',
      latitude: 8.9950,
      longitude: 38.7890
    },
    companySize: '500+ employees',
    industry: 'Hospitality & Luxury Travel',
    status: 'APPROVED',
    createdAt: Date.now() - 86400000 * 120,
    featured: true
  },
  {
    id: 'emp-004',
    userId: 'demo-employer-4',
    contactName: 'Faith Mwangi',
    companyName: 'SwiftLogistics Express',
    logoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=200&auto=format&fit=crop',
    description: 'Cross-border multi-modal freight forwarding, last-mile courier delivery, and high-velocity fulfillment network operating throughout Sub-Saharan Africa.',
    email: 'jobs@swiftlogistics.ke',
    phone: '+254 20 765 4321',
    website: 'https://swiftlogistics.ke',
    location: {
      address: 'Mombasa Road Logistics Park',
      city: 'Nairobi',
      state: 'Nairobi County',
      country: 'Kenya',
      zipCode: '00100',
      latitude: -1.3192,
      longitude: 36.8524
    },
    companySize: '250-500 employees',
    industry: 'Logistics & Supply Chain',
    status: 'APPROVED',
    createdAt: Date.now() - 86400000 * 45
  },
  {
    id: 'emp-005',
    userId: 'demo-employer-5',
    contactName: 'Dr. Alistair Finch',
    companyName: 'Apex Health Diagnostics',
    logoUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=200&auto=format&fit=crop',
    description: 'Advanced molecular diagnostics laboratories and preventative wellness clinics specializing in genetic analysis and pathology.',
    email: 'careers@apexhealth.co.uk',
    phone: '+44 20 7946 0991',
    website: 'https://apexhealth.co.uk',
    location: {
      address: '42 Harley Street',
      city: 'London',
      state: 'Greater London',
      country: 'United Kingdom',
      zipCode: 'W1G 9PR',
      latitude: 51.5204,
      longitude: -0.1478
    },
    companySize: '50-100 employees',
    industry: 'Healthcare & Biotechnology',
    status: 'VERIFICATION_REQUIRED',
    verificationDocuments: [
      {
        id: 'doc-001',
        type: 'Medical Board License',
        name: 'GMC_Corporate_Practice_License_2026.pdf',
        status: 'PENDING',
        uploadedAt: Date.now() - 86400000 * 3
      }
    ],
    createdAt: Date.now() - 86400000 * 10
  }
];

export const DEMO_JOBS: Job[] = [
  {
    id: 'job-001',
    employerId: 'emp-001',
    companyName: 'PixelMotion Studios',
    companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?q=80&w=200&auto=format&fit=crop',
    companyDescription: 'Premier post-production and visual storytelling agency producing commercials and streaming content.',
    title: 'Senior Commercial Video Editor & Colorist',
    description: 'We are seeking an experienced Senior Video Editor and Colorist to craft broadcast-grade commercials, brand films, and social campaign visual assets. You will collaborate directly with our creative directors to transform raw multi-cam footage into rhythmic, emotive visual journeys.',
    responsibilities: [
      'Assemble rough and fine narrative cuts from raw 4K/6K cinema camera footage',
      'Perform high-end color grading utilizing DaVinci Resolve color managed pipelines (ACES / Rec.709)',
      'Design soundscapes, micro-edits, SFX pacing, and audio ducking for high-impact commercial delivery',
      'Create title typography cards, lower thirds, and subtle 2D transition effects',
      'Export multi-aspect ratio deliverables (16:9 broadcast, 9:16 vertical, 1:1 square) with strict QC'
    ],
    requirements: [
      '5+ years professional experience cutting broadcast commercials, music videos, or high-tier YouTube content',
      'Mastery of Premiere Pro, DaVinci Resolve, and After Effects',
      'Deep understanding of frame rates, color spaces, LUT management, codecs (ProRes, DNxHR, H.265)',
      'Strong musicality, rhythm, and pacing instincts with dialogue and soundtrack pacing',
      'Demonstrated portfolio showcasing broadcast or agency campaign work'
    ],
    skills: ['Video Editing', 'DaVinci Resolve', 'Premiere Pro', 'After Effects', 'Color Grading', 'Sound Design'],
    category: 'Video Editing',
    type: 'FULL_TIME',
    workplaceType: 'HYBRID',
    salaryMin: 4500,
    salaryMax: 6500,
    salaryPeriod: 'MONTH',
    salaryRange: '$4,500 - $6,500 / month',
    currency: 'USD',
    location: {
      address: '74 Bree Street, City Bowl',
      city: 'Cape Town',
      state: 'Western Cape',
      country: 'South Africa',
      zipCode: '8001',
      latitude: -33.9249,
      longitude: 18.4241
    },
    isRemote: false,
    benefits: [
      'Comprehensive Medical & Dental Aid',
      'Annual Equipment & Studio Hardware Allowance ($2,500)',
      'Flexible Work Schedule (2 days remote per week)',
      'Paid Creative Sabbatical after 3 years',
      'Unlimited Cinema & Streaming Subscriptions'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'careers@pixelmotion.studio',
    contactPhone: '+27 21 555 0192',
    status: 'PUBLISHED',
    featured: true,
    closingDate: '2026-11-30',
    viewsCount: 284,
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 2
  },
  {
    id: 'job-002',
    employerId: 'emp-001',
    companyName: 'PixelMotion Studios',
    companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?q=80&w=200&auto=format&fit=crop',
    title: 'Lead Motion Graphics & 3D Animator',
    description: 'Lead the visual identity and motion branding for global streaming clients. Design stunning procedural 2D/3D typography, kinetic infographics, kinetic branding kits, and VFX transitions.',
    responsibilities: [
      'Lead concept development and styleframes for dynamic motion design projects',
      'Build reusable motion graphic templates (MOGRTs) and custom kinetic typography systems',
      'Composite 3D renders, particles, and stylized VFX elements with live-action footage',
      'Mentor junior motion artists and conduct creative quality control'
    ],
    requirements: [
      '4+ years motion graphics experience in a studio or agency setting',
      'Expertise in After Effects, Cinema 4D / Blender, and Octane/Redshift rendering',
      'Strong eye for typography, layout, timing curves, easing, and spatial composition',
      'Outstanding showreel illustrating kinetic design versatility'
    ],
    skills: ['Motion Graphics', 'After Effects', 'Cinema 4D', 'Blender', 'Kinetic Typography', '3D Animation'],
    category: 'Design',
    type: 'FULL_TIME',
    workplaceType: 'REMOTE',
    salaryMin: 5000,
    salaryMax: 7200,
    salaryPeriod: 'MONTH',
    salaryRange: '$5,000 - $7,200 / month',
    currency: 'USD',
    location: {
      address: 'Global Remote',
      city: 'Remote',
      state: 'Global',
      country: 'Worldwide',
      zipCode: '00000',
      latitude: 0,
      longitude: 0
    },
    isRemote: true,
    benefits: [
      '100% Worldwide Remote Setup',
      'Home Studio Stipend ($3,000 one-time)',
      'Health & Wellness Monthly Reimbursement',
      'Co-working Space Pass'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'careers@pixelmotion.studio',
    status: 'PUBLISHED',
    featured: true,
    closingDate: '2026-12-15',
    viewsCount: 412,
    createdAt: Date.now() - 86400000 * 3
  },
  {
    id: 'job-003',
    employerId: 'emp-002',
    companyName: 'NexaTech Global',
    companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200&auto=format&fit=crop',
    title: 'Senior Full-Stack Cloud Engineer (React & Node.js)',
    description: 'Build mission-critical cloud backends and high-velocity reactive user interfaces for our pan-African logistics and financial settlement engines. Work with TypeScript, React, Node, Redis, and Google Cloud Run.',
    responsibilities: [
      'Architect resilient microservices and real-time WebSocket pipelines',
      'Build responsive, accessible frontend experiences with Tailwind CSS and React',
      'Implement distributed database schemas with PostgreSQL, Drizzle ORM, and Firestore',
      'Maintain rigorous CI/CD pipelines with automated testing and zero-downtime deployments'
    ],
    requirements: [
      '5+ years full-stack engineering with modern JavaScript/TypeScript',
      'Production mastery of React, Express/Fastify, Node.js, and SQL/NoSQL databases',
      'Experience with Docker, Kubernetes, or serverless containerized environments (Cloud Run, AWS ECS)',
      'Strong grasp of web security, OAuth2, and RBAC authorization protocols'
    ],
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'REST & GraphQL', 'Tailwind CSS'],
    category: 'Technology',
    type: 'FULL_TIME',
    workplaceType: 'HYBRID',
    salaryMin: 6000,
    salaryMax: 8500,
    salaryPeriod: 'MONTH',
    salaryRange: '$6,000 - $8,500 / month',
    currency: 'USD',
    location: {
      address: '15 Alice Lane, Sandton',
      city: 'Johannesburg',
      state: 'Gauteng',
      country: 'South Africa',
      zipCode: '2196',
      latitude: -26.1076,
      longitude: 28.0567
    },
    isRemote: false,
    benefits: [
      'Top-tier Private Medical Scheme & Gap Cover',
      'Performance-based Annual Equity & Bonus Scheme',
      'Latest M3 Max MacBook Pro + 4K Display kit',
      'Flexible working hours with Friday afternoon research time'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'hiring@nexatech.io',
    status: 'PUBLISHED',
    featured: true,
    closingDate: '2026-11-20',
    viewsCount: 520,
    createdAt: Date.now() - 86400000 * 7
  },
  {
    id: 'job-004',
    employerId: 'emp-002',
    companyName: 'NexaTech Global',
    companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200&auto=format&fit=crop',
    title: 'Growth & Performance Digital Marketing Manager',
    description: 'Drive user acquisition, retention loops, and enterprise inbound pipeline for our B2B SaaS solutions across African and Middle Eastern markets.',
    responsibilities: [
      'Scale paid search, social, and display acquisition channels with rigorous CAC/LTV tracking',
      'Execute technical SEO and content marketing strategy to rank for high-intent search terms',
      'Set up multivariate A/B testing on landing pages, product onboarding, and conversion funnels',
      'Produce comprehensive analytical attribution dashboards and monthly executive reports'
    ],
    requirements: [
      '3+ years growth marketing experience for tech products or digital agencies',
      'Hands-on expertise with Google Ads, Meta Ads Manager, LinkedIn Campaign Manager, GA4',
      'Deep quantitative skills and experience with SQL or data visualization tools'
    ],
    skills: ['Performance Marketing', 'SEO', 'Google Ads', 'Funnel Optimization', 'Analytics', 'Copywriting'],
    category: 'Marketing',
    type: 'FULL_TIME',
    workplaceType: 'REMOTE',
    salaryMin: 3800,
    salaryMax: 5200,
    salaryPeriod: 'MONTH',
    salaryRange: '$3,800 - $5,200 / month',
    currency: 'USD',
    location: {
      address: 'Global Remote',
      city: 'Remote',
      state: 'Global',
      country: 'Worldwide',
      zipCode: '00000',
      latitude: 0,
      longitude: 0
    },
    isRemote: true,
    benefits: [
      'Remote Work Independence',
      'Annual Learning & Conference Budget ($1,500)',
      'Paid Annual Team Offsite Retreat'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'hiring@nexatech.io',
    status: 'PUBLISHED',
    closingDate: '2026-12-01',
    viewsCount: 198,
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: 'job-005',
    employerId: 'emp-003',
    companyName: 'Abyssinia Grand Hospitality Group',
    companyLogo: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=200&auto=format&fit=crop',
    title: 'Executive Front Office & Guest Relations Manager',
    description: 'Direct VIP guest reception, reservations management, and concierge service protocols for our flagship 5-star property in the heart of Addis Ababa.',
    responsibilities: [
      'Supervise 24/7 front desk team, bellhops, airport chauffeurs, and night audit personnel',
      'Ensure flawless check-in/check-out experiences and immediate resolution of guest requests',
      'Manage room allocation, VIP amenities, and corporate delegation itineraries',
      'Maintain peak guest satisfaction scores across global OTA channels'
    ],
    requirements: [
      'Diploma or Degree in Hospitality Management or Hotel Administration',
      '3+ years management experience in 4 or 5-star hotel front office operations',
      'Fluency in English and Amharic; additional international languages (French, Arabic, Mandarin) a major advantage',
      'Exceptional diplomacy, problem-solving, and staff leadership capabilities'
    ],
    skills: ['Guest Relations', 'Front Desk Management', 'Opera PMS', 'Customer Care', 'Leadership', 'Hotel Operations'],
    category: 'Hospitality',
    type: 'FULL_TIME',
    workplaceType: 'ON_SITE',
    salaryMin: 2200,
    salaryMax: 3200,
    salaryPeriod: 'MONTH',
    salaryRange: '$2,200 - $3,200 / month',
    currency: 'USD',
    location: {
      address: 'Bole Medhanealem Road, Bole',
      city: 'Addis Ababa',
      state: 'Addis Ababa',
      country: 'Ethiopia',
      zipCode: '1000',
      latitude: 8.9950,
      longitude: 38.7890
    },
    isRemote: false,
    benefits: [
      'Duty Meals Provided in Staff Dining Room',
      'Complimentary Stays across all Group Hotels worldwide',
      'Comprehensive Medical Insurance',
      'Annual Uniform & Dry-Cleaning Allowance'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'talent@abyssiniagrand.com',
    contactPhone: '+251 11 661 8899',
    status: 'PUBLISHED',
    featured: true,
    closingDate: '2026-11-15',
    viewsCount: 340,
    createdAt: Date.now() - 86400000 * 6
  },
  {
    id: 'job-006',
    employerId: 'emp-003',
    companyName: 'Abyssinia Grand Hospitality Group',
    companyLogo: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=200&auto=format&fit=crop',
    title: 'Sous Chef - Fine Dining African Fusion',
    description: 'Join our culinary team at our rooftop fusion restaurant. Assist the Executive Chef in daily kitchen line management, recipe innovation, plating aesthetics, and health standards.',
    responsibilities: [
      'Oversee kitchen stations during high-volume dinner service',
      'Enforce HACCP food safety, temperature logs, and ingredient rotation standards',
      'Contribute to seasonal tasting menu conceptualization highlighting regional organic produce',
      'Train commis chefs and culinary apprentices in precision cooking techniques'
    ],
    requirements: [
      'Professional Culinary Arts certification or culinary school degree',
      '4+ years culinary experience with at least 2 years in fine dining kitchen',
      'Proven expertise in meat, poultry, seafood butchery and sauce preparation',
      'Calm composure under high pressure'
    ],
    skills: ['Culinary Arts', 'Fine Dining', 'Menu Planning', 'Food Safety & HACCP', 'Kitchen Management'],
    category: 'Restaurant',
    type: 'FULL_TIME',
    workplaceType: 'ON_SITE',
    salaryMin: 1800,
    salaryMax: 2600,
    salaryPeriod: 'MONTH',
    salaryRange: '$1,800 - $2,600 / month',
    currency: 'USD',
    location: {
      address: 'Bole Medhanealem Road, Bole',
      city: 'Addis Ababa',
      state: 'Addis Ababa',
      country: 'Ethiopia',
      zipCode: '1000',
      latitude: 8.9950,
      longitude: 38.7890
    },
    isRemote: false,
    benefits: [
      'Full Medical Coverage',
      'Daily Gourmet Staff Meals',
      'Uniforms Provided',
      'Performance Quarterly Gratuity Pool Share'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'talent@abyssiniagrand.com',
    status: 'PUBLISHED',
    closingDate: '2026-11-25',
    viewsCount: 220,
    createdAt: Date.now() - 86400000 * 8
  },
  {
    id: 'job-007',
    employerId: 'emp-004',
    companyName: 'SwiftLogistics Express',
    companyLogo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=200&auto=format&fit=crop',
    title: 'Fleet Operations Dispatcher & Route Optimizer',
    description: 'Coordinate our regional fleet of delivery vans and trucks across the Nairobi metropolitan corridor. Optimize transit routes, monitor GPS telematics, and troubleshoot shipment delays in real-time.',
    responsibilities: [
      'Assign daily delivery routes and multi-drop manifests to 45+ fleet drivers',
      'Monitor vehicle telematics, fuel consumption, driver duty hours, and speed compliance',
      'Liaise with distribution center warehouse foremen and customer care desks',
      'Coordinate rapid vehicle breakdown recovery and roadside assistance'
    ],
    requirements: [
      '2+ years experience in fleet dispatch, logistics coordination, or transportation management',
      'Familiarity with transport telematics platforms and routing algorithms',
      'Strong geographical knowledge of Nairobi and Kiambu transit arteries',
      'Excellent verbal radio dispatch communication skills'
    ],
    skills: ['Fleet Management', 'Dispatch', 'Route Optimization', 'Logistics', 'GPS Telematics'],
    category: 'Delivery',
    type: 'FULL_TIME',
    workplaceType: 'ON_SITE',
    salaryMin: 1200,
    salaryMax: 1800,
    salaryPeriod: 'MONTH',
    salaryRange: '$1,200 - $1,800 / month',
    currency: 'USD',
    location: {
      address: 'Mombasa Road Logistics Park',
      city: 'Nairobi',
      state: 'Nairobi County',
      country: 'Kenya',
      zipCode: '00100',
      latitude: -1.3192,
      longitude: 36.8524
    },
    isRemote: false,
    benefits: [
      'Medical & Inpatient Scheme',
      'Airtime & Mobile Allowance',
      'Annual Safety Performance Bonus'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'jobs@swiftlogistics.ke',
    status: 'PUBLISHED',
    closingDate: '2026-11-18',
    viewsCount: 164,
    createdAt: Date.now() - 86400000 * 2
  },
  {
    id: 'job-008',
    employerId: 'emp-004',
    companyName: 'SwiftLogistics Express',
    companyLogo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=200&auto=format&fit=crop',
    title: 'Heavy Commercial Vehicle Driver (Long Distance)',
    description: 'Operate articulated commercial haulage trucks on regional transit corridors. Responsible for safe cargo carriage, border customs transit documentation, and vehicle pre-trip inspections.',
    responsibilities: [
      'Safely operate articulated commercial trucks carrying containerized freight',
      'Conduct daily pre-trip vehicle walk-around inspections (tires, brakes, coupling, fluids)',
      'Maintain accurate logbooks and cargo transit documentation',
      'Strictly adhere to national highway safety speed limits and mandatory rest stops'
    ],
    requirements: [
      'Valid Commercial Driver License with articulated vehicle endorsement',
      'Minimum 5 years heavy commercial driving experience with clean road record',
      'Defensive driving certification is an added advantage',
      'Basic mechanical aptitude for minor roadside adjustments'
    ],
    skills: ['Heavy Truck Driving', 'Cargo Safety', 'Defensive Driving', 'Route Navigation', 'Vehicle Inspection'],
    category: 'Driving',
    type: 'CONTRACT',
    workplaceType: 'ON_SITE',
    salaryMin: 1400,
    salaryMax: 2000,
    salaryPeriod: 'MONTH',
    salaryRange: '$1,400 - $2,000 / month',
    currency: 'USD',
    location: {
      address: 'Mombasa Road Logistics Park',
      city: 'Nairobi',
      state: 'Nairobi County',
      country: 'Kenya',
      zipCode: '00100',
      latitude: -1.3192,
      longitude: 36.8524
    },
    isRemote: false,
    benefits: [
      'Overnight Trip Allowances',
      'Comprehensive Personal Accident Insurance',
      'Safe Driving Monthly Bonus'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'jobs@swiftlogistics.ke',
    status: 'PUBLISHED',
    closingDate: '2026-11-28',
    viewsCount: 310,
    createdAt: Date.now() - 86400000 * 5
  },
  {
    id: 'job-009',
    employerId: 'emp-002',
    companyName: 'NexaTech Global',
    companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200&auto=format&fit=crop',
    title: 'Enterprise B2B Technology Sales Executive',
    description: 'Drive high-value enterprise SaaS and cloud infrastructure engagements across financial services, telecom, and government sectors.',
    responsibilities: [
      'Prospect and close multi-year enterprise contracts with C-level stakeholders',
      'Collaborate with solutions architects to deliver technical product demonstrations',
      'Manage end-to-end sales cycle from initial qualification to contract signing',
      'Exceed quarterly revenue quotas and accurately forecast pipeline velocity'
    ],
    requirements: [
      '4+ years enterprise software or B2B tech solution sales experience',
      'Demonstrated track record of achieving or exceeding $1M+ annual quota',
      'Exceptional consultative presentation and negotiation abilities'
    ],
    skills: ['B2B Sales', 'Enterprise Account Management', 'SaaS Solutions', 'Contract Negotiation', 'CRM'],
    category: 'Sales',
    type: 'FULL_TIME',
    workplaceType: 'HYBRID',
    salaryMin: 4500,
    salaryMax: 7000,
    salaryPeriod: 'MONTH',
    salaryRange: '$4,500 - $7,000 / month + Uncapped Commission',
    currency: 'USD',
    location: {
      address: '15 Alice Lane, Sandton',
      city: 'Johannesburg',
      state: 'Gauteng',
      country: 'South Africa',
      zipCode: '2196',
      latitude: -26.1076,
      longitude: 28.0567
    },
    isRemote: false,
    benefits: [
      'Uncapped Sales Commission Structure',
      'Executive Company Car Allowance',
      'Medical Scheme & Retirement Annuity',
      'Global Sales Club President Trip'
    ],
    applicationMethod: 'INTERNAL',
    contactEmail: 'hiring@nexatech.io',
    status: 'PUBLISHED',
    closingDate: '2026-12-10',
    viewsCount: 245,
    createdAt: Date.now() - 86400000 * 9
  },
  {
    id: 'job-010',
    employerId: 'emp-001',
    companyName: 'PixelMotion Studios',
    companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?q=80&w=200&auto=format&fit=crop',
    title: 'Freelance Sound Designer & Foley Artist (Remote)',
    description: 'Craft atmospheric soundscapes, custom foley recordings, and whooshes/impacts for commercial trailers and game cinematic animations.',
    responsibilities: [
      'Design original SFX assets utilizing synthesis and field recording',
      'Mix and balance multi-channel audio stems to -14 LUFS standard',
      'Deliver synchronized stems (WAV 48kHz / 24-bit) under tight turnarounds'
    ],
    requirements: [
      'High-end portfolio of sound design for games, film, or commercials',
      'Expertise with Pro Tools, Logic Pro, or Ableton Live and sound libraries'
    ],
    skills: ['Sound Design', 'Foley', 'Pro Tools', 'Audio Mixing', 'Game Audio'],
    category: 'Remote Work',
    type: 'FREELANCE',
    workplaceType: 'REMOTE',
    salaryMin: 45,
    salaryMax: 75,
    salaryPeriod: 'HOUR',
    salaryRange: '$45 - $75 / hour',
    currency: 'USD',
    location: {
      address: 'Remote Worldwide',
      city: 'Remote',
      state: 'Global',
      country: 'Worldwide',
      zipCode: '00000',
      latitude: 0,
      longitude: 0
    },
    isRemote: true,
    applicationMethod: 'INTERNAL',
    contactEmail: 'careers@pixelmotion.studio',
    status: 'PUBLISHED',
    closingDate: '2026-11-22',
    viewsCount: 180,
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: 'job-011',
    employerId: 'emp-001',
    companyName: 'PixelMotion Studios',
    companyLogo: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?q=80&w=200&auto=format&fit=crop',
    title: 'Junior Production Assistant (Summer 2026)',
    description: 'Draft internal job posting for incoming studio interns. Assisting set production, organizing raw media drives, and transcribing video footage.',
    responsibilities: [
      'Archive footage to LTO tape and redundant NAS drives',
      'Prepare production call sheets and equipment check-out logs'
    ],
    requirements: [
      'Enthusiastic beginner with high attention to detail and love for filmmaking'
    ],
    skills: ['Media Management', 'Production', 'Organization'],
    category: 'Video Editing',
    type: 'INTERNSHIP',
    workplaceType: 'ON_SITE',
    salaryMin: 1200,
    salaryMax: 1500,
    salaryPeriod: 'MONTH',
    currency: 'USD',
    location: {
      address: '74 Bree Street, City Bowl',
      city: 'Cape Town',
      state: 'Western Cape',
      country: 'South Africa',
      zipCode: '8001',
      latitude: -33.9249,
      longitude: 18.4241
    },
    isRemote: false,
    status: 'DRAFT', // Draft job - only visible to employer emp-001
    closingDate: '2026-12-31',
    viewsCount: 12,
    createdAt: Date.now() - 86400000 * 1
  },
  {
    id: 'job-012',
    employerId: 'emp-002',
    companyName: 'NexaTech Global',
    companyLogo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200&auto=format&fit=crop',
    title: 'Senior DevOps & SRE Engineer',
    description: 'Closed job posting - position filled. Infrastructure monitoring and Kubernetes cluster hardening.',
    responsibilities: ['Maintain 99.99% uptime for payment gateways'],
    requirements: ['Kubernetes, Terraform, AWS/GCP certification'],
    skills: ['Kubernetes', 'DevOps', 'Terraform', 'CI/CD'],
    category: 'Technology',
    type: 'FULL_TIME',
    workplaceType: 'REMOTE',
    currency: 'USD',
    location: {
      address: 'Global Remote',
      city: 'Remote',
      state: 'Global',
      country: 'Worldwide',
      zipCode: '00000',
      latitude: 0,
      longitude: 0
    },
    isRemote: true,
    status: 'CLOSED', // Closed job
    closingDate: '2026-09-01',
    viewsCount: 890,
    createdAt: Date.now() - 86400000 * 40
  }
];

export const DEMO_JOB_APPLICATIONS: JobApplication[] = [
  {
    id: 'app-001',
    jobId: 'job-001',
    jobTitle: 'Senior Commercial Video Editor & Colorist',
    employerId: 'emp-001',
    companyName: 'PixelMotion Studios',
    userId: 'demo-user-1',
    applicantName: 'Dawit Mekonnen',
    applicantEmail: 'dawit.m@eabaycreative.com',
    applicantPhone: '+251 91 234 5678',
    resumeUrl: 'https://eabay.com/resumes/dawit_mekonnen_cv.pdf',
    resumeFileName: 'Dawit_Mekonnen_Senior_Editor_CV.pdf',
    resumeText: 'Senior Video Editor with 6+ years experience across commercials, documentaries, and narrative films. Proficient in DaVinci Resolve color grading, Premiere Pro, and Pro Tools sound synchronization.',
    coverLetter: 'Dear Hiring Team at PixelMotion Studios,\n\nI have been following your cinematic commercial releases with great admiration. With over 6 years of experience editing broadcast-grade automotive and lifestyle commercials, I would love to bring my pacing instincts and DaVinci color grading workflow to your studio.',
    portfolioUrl: 'https://vimeo.com/dawitcreative',
    status: 'SHORTLISTED',
    employerNotes: 'Impressive showreel! Color grading on the mountain expedition commercial is top tier. Schedule screening call.',
    appliedAt: Date.now() - 86400000 * 4,
    updatedAt: Date.now() - 86400000 * 2
  },
  {
    id: 'app-002',
    jobId: 'job-002',
    jobTitle: 'Lead Motion Graphics & 3D Animator',
    employerId: 'emp-001',
    companyName: 'PixelMotion Studios',
    userId: 'demo-user-2',
    applicantName: 'Thabo Khumalo',
    applicantEmail: 'thabo.k@designhub.co.za',
    applicantPhone: '+27 83 456 7890',
    resumeFileName: 'Thabo_Khumalo_MotionLead_2026.pdf',
    resumeText: 'Motion Designer with 5 years experience in Cinema 4D, After Effects, and Octane Render.',
    coverLetter: 'Hi Elena,\n\nI am thrilled to submit my portfolio for the Lead Motion Graphics role. Having built kinetic brand systems for high-growth tech platforms, I am passionate about procedural typography and dynamic transitions.',
    portfolioUrl: 'https://behance.net/thabokhumalo',
    status: 'INTERVIEW',
    interviewDate: '2026-10-24 14:00 GMT+2',
    interviewNotes: 'First technical interview scheduled with Elena via Google Meet.',
    employerNotes: 'Strong 3D typography samples. Check availability for November start.',
    appliedAt: Date.now() - 86400000 * 6,
    updatedAt: Date.now() - 86400000 * 1
  },
  {
    id: 'app-003',
    jobId: 'job-003',
    jobTitle: 'Senior Full-Stack Cloud Engineer (React & Node.js)',
    employerId: 'emp-002',
    companyName: 'NexaTech Global',
    userId: 'demo-user-1',
    applicantName: 'Dawit Mekonnen',
    applicantEmail: 'dawit.m@eabaycreative.com',
    applicantPhone: '+251 91 234 5678',
    resumeFileName: 'Dawit_Mekonnen_FullStack_2026.pdf',
    resumeText: 'Full-stack software engineer with deep TypeScript, React, Node, and PostgreSQL experience.',
    coverLetter: 'Dear NexaTech Team,\n\nI am eager to contribute to your enterprise platform scaling efforts. I have built resilient cloud applications handling millions of daily events.',
    portfolioUrl: 'https://github.com/dawit-dev',
    status: 'APPLIED',
    appliedAt: Date.now() - 86400000 * 1,
    updatedAt: Date.now() - 86400000 * 1
  }
];

export const DEMO_JOB_SEEKER_PROFILES: JobSeekerProfile[] = [
  {
    id: 'seeker-001',
    userId: 'demo-user-1',
    fullName: 'Dawit Mekonnen',
    profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    professionalTitle: 'Senior Commercial Editor & Creative Technologist',
    bio: 'Multi-disciplinary creative editor and software developer with 6+ years of experience blending cinematic storytelling with modern web application engineering. Passionate about color grading, sound design, and cloud media pipelines.',
    skills: ['Video Editing', 'Color Grading', 'DaVinci Resolve', 'Premiere Pro', 'React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    experience: [
      {
        id: 'exp-1',
        title: 'Senior Video Editor',
        company: 'Rift Vision Media',
        location: 'Addis Ababa & Remote',
        startDate: '2022-01',
        current: true,
        description: 'Led post-production on 30+ national commercial campaigns, broadcast documentaries, and branded entertainment pieces.'
      },
      {
        id: 'exp-2',
        title: 'Assistant Editor & DIT',
        company: 'Blue Nile Studios',
        location: 'Addis Ababa',
        startDate: '2019-06',
        endDate: '2021-12',
        description: 'Managed raw RED and ARRI media ingestion, checksum backups, proxy generation, and initial assembly cuts.'
      }
    ],
    education: [
      {
        id: 'edu-1',
        degree: 'Bachelor of Science in Computer Science & Digital Media',
        institution: 'Addis Ababa University',
        startYear: '2015',
        endYear: '2019'
      }
    ],
    languages: [
      { language: 'English', proficiency: 'Fluent' },
      { language: 'Amharic', proficiency: 'Native' }
    ],
    location: {
      address: 'Bole Atlas',
      city: 'Addis Ababa',
      state: 'Addis Ababa',
      country: 'Ethiopia',
      zipCode: '1000',
      latitude: 9.0108,
      longitude: 38.7617
    },
    phone: '+251 91 234 5678',
    showPhone: true,
    email: 'dawit.m@eabaycreative.com',
    portfolioUrl: 'https://vimeo.com/dawitcreative',
    linkedInUrl: 'https://linkedin.com/in/dawit-mekonnen-demo',
    websiteUrl: 'https://dawitcreative.io',
    resumeFileName: 'Dawit_Mekonnen_Resume_2026.pdf',
    resumeText: 'Experienced Senior Commercial Editor and Creative Developer with extensive expertise in broadcast video, DaVinci Resolve, and modern web application development.',
    updatedAt: Date.now() - 86400000 * 2
  }
];

export const DEMO_JOB_ALERTS: JobAlert[] = [
  {
    id: 'alert-001',
    userId: 'demo-user-1',
    keyword: 'Video Editor',
    category: 'Video Editing',
    isRemote: true,
    frequency: 'INSTANT',
    createdAt: Date.now() - 86400000 * 15
  },
  {
    id: 'alert-002',
    userId: 'demo-user-1',
    keyword: 'Engineer',
    category: 'Technology',
    frequency: 'DAILY',
    createdAt: Date.now() - 86400000 * 10
  }
];

export const DEMO_JOB_MESSAGES: JobMessage[] = [
  {
    id: 'msg-001',
    conversationId: 'conv-app-001',
    jobId: 'job-001',
    applicationId: 'app-001',
    employerId: 'emp-001',
    jobSeekerId: 'demo-user-1',
    senderId: 'demo-employer-1',
    senderName: 'Elena Rostova (PixelMotion Studios)',
    senderRole: 'EMPLOYER',
    content: 'Hi Dawit! Thank you for applying for the Senior Commercial Video Editor position. We thoroughly reviewed your showreel and were very impressed with your color grading work on the outdoor expedition spot.',
    createdAt: Date.now() - 86400000 * 2,
    read: true
  },
  {
    id: 'msg-002',
    conversationId: 'conv-app-001',
    jobId: 'job-001',
    applicationId: 'app-001',
    employerId: 'emp-001',
    jobSeekerId: 'demo-user-1',
    senderId: 'demo-user-1',
    senderName: 'Dawit Mekonnen',
    senderRole: 'JOB_SEEKER',
    content: 'Thank you Elena! I am very excited about PixelMotion Studios’ projects. I have extensive experience setting up ACES color workflows and would love to chat further.',
    createdAt: Date.now() - 86400000 * 1,
    read: true
  }
];

export const DEMO_PACKAGES: PackageOrder[] = [
  {
    id: 'EABAY-8X2M9K4P',
    trackingNumber: 'EABAY-8X2M9K4P',
    customerId: 'demo-customer-1',
    senderName: 'Amara Diop',
    senderPhone: '+27 82 555 1234',
    senderWhatsapp: '+27 82 555 1234',
    pickupAddress: {
      city: 'Johannesburg',
      address: '45 Rosebank Central, Oxford Rd',
      country: 'South Africa',
      countryCode: 'ZA'
    },
    recipientName: 'Kofi Mensah',
    recipientPhone: '+27 83 777 9876',
    recipientWhatsapp: '+27 83 777 9876',
    destinationAddress: {
      city: 'Sandton',
      address: '12 Sandton Drive, Floor 4',
      country: 'South Africa',
      countryCode: 'ZA'
    },
    packageType: 'Document',
    description: 'Urgent legal notarized agreements & corporate contracts',
    weight: '0.8 kg',
    weightKg: 0.8,
    size: 'SMALL',
    deliveryType: 'EXPRESS',
    status: 'CREATED',
    price: 10.00,
    currency: 'R',
    createdAt: Date.now() - 3600000 * 2,
    trackingEvents: [
      {
        id: 'EVT-001',
        packageId: 'EABAY-8X2M9K4P',
        status: 'CREATED',
        title: 'Shipment Created',
        description: 'Package booked by customer. Ready for courier dispatch.',
        location: 'Rosebank, Johannesburg',
        timestamp: Date.now() - 3600000 * 2,
        actorId: 'demo-customer-1',
        actorName: 'Amara Diop',
        actorRole: 'CUSTOMER'
      }
    ]
  },
  {
    id: 'EABAY-3W7T1L9Q',
    trackingNumber: 'EABAY-3W7T1L9Q',
    customerId: 'demo-customer-2',
    senderName: 'Hiwot Tadesse',
    senderPhone: '+251 91 234 5678',
    senderWhatsapp: '+251 91 234 5678',
    pickupAddress: {
      city: 'Addis Ababa',
      address: 'Bole Medhanealem Commercial Center',
      country: 'Ethiopia',
      countryCode: 'ET'
    },
    recipientName: 'Yonas Gebre',
    recipientPhone: '+251 92 876 5432',
    recipientWhatsapp: '+251 92 876 5432',
    destinationAddress: {
      city: 'Addis Ababa',
      address: 'Kazanchis Business Tower, Suite 302',
      country: 'Ethiopia',
      countryCode: 'ET'
    },
    packageType: 'Electronics',
    description: 'Refurbished iPad Pro & wireless accessories',
    weight: '1.5 kg',
    weightKg: 1.5,
    size: 'MEDIUM',
    deliveryType: 'STANDARD',
    status: 'RIDER_ASSIGNED',
    riderId: 'rider-001',
    riderName: 'Samuel Okoye',
    riderPhone: '+251 93 111 2233',
    vehicleType: 'Motorcycle',
    price: 8.50,
    currency: '$',
    createdAt: Date.now() - 3600000 * 3,
    assignedAt: Date.now() - 3600000 * 1,
    trackingEvents: [
      {
        id: 'EVT-002',
        packageId: 'EABAY-3W7T1L9Q',
        status: 'CREATED',
        title: 'Shipment Created',
        description: 'Electronics package booked for delivery.',
        location: 'Bole, Addis Ababa',
        timestamp: Date.now() - 3600000 * 3,
        actorRole: 'CUSTOMER'
      },
      {
        id: 'EVT-003',
        packageId: 'EABAY-3W7T1L9Q',
        status: 'RIDER_ASSIGNED',
        title: 'Courier Assigned',
        description: 'Samuel Okoye assigned. En route to collect package.',
        location: 'Bole Medhanealem',
        timestamp: Date.now() - 3600000 * 1,
        actorId: 'rider-001',
        actorName: 'Samuel Okoye',
        actorRole: 'RIDER'
      }
    ]
  },
  {
    id: 'EABAY-5V4B8N2D',
    trackingNumber: 'EABAY-5V4B8N2D',
    customerId: 'demo-customer-3',
    senderName: 'Lindiwe Dlamini',
    senderPhone: '+27 71 888 2345',
    pickupAddress: {
      city: 'Cape Town',
      address: 'Camps Bay Promenade, Shop 4',
      country: 'South Africa',
      countryCode: 'ZA'
    },
    recipientName: 'David Van Der Merwe',
    recipientPhone: '+27 72 999 6789',
    destinationAddress: {
      city: 'Cape Town',
      address: 'V&A Waterfront, Silo District',
      country: 'South Africa',
      countryCode: 'ZA'
    },
    packageType: 'Clothing',
    description: 'Designer samples and silk scarves',
    weight: '2.0 kg',
    weightKg: 2.0,
    size: 'MEDIUM',
    deliveryType: 'SAME_DAY',
    status: 'PICKED_UP',
    riderId: 'rider-001',
    riderName: 'Samuel Okoye',
    riderPhone: '+27 73 555 4444',
    vehicleType: 'Scooter',
    price: 11.00,
    currency: 'R',
    createdAt: Date.now() - 3600000 * 4,
    pickedUpAt: Date.now() - 3600000 * 1,
    trackingEvents: [
      {
        id: 'EVT-004',
        packageId: 'EABAY-5V4B8N2D',
        status: 'PICKED_UP',
        title: 'Package Picked Up',
        description: 'Courier picked up package from Camps Bay sender.',
        location: 'Camps Bay, Cape Town',
        timestamp: Date.now() - 3600000 * 1,
        actorId: 'rider-001',
        actorRole: 'RIDER'
      }
    ]
  },
  {
    id: 'EABAY-9J6H4R1S',
    trackingNumber: 'EABAY-9J6H4R1S',
    customerId: 'demo-customer-4',
    senderName: 'Tariq Al-Mansoor',
    senderPhone: '+44 77 1234 5678',
    pickupAddress: {
      city: 'London',
      address: '221B Baker Street',
      country: 'United Kingdom',
      countryCode: 'GB'
    },
    recipientName: 'Sarah Jenkins',
    recipientPhone: '+44 78 8765 4321',
    destinationAddress: {
      city: 'London',
      address: ' Canary Wharf, Heron Tower',
      country: 'United Kingdom',
      countryCode: 'GB'
    },
    packageType: 'Gift',
    description: 'Luxury handcrafted chocolate gift hamper',
    weight: '3.2 kg',
    weightKg: 3.2,
    size: 'LARGE',
    deliveryType: 'EXPRESS',
    status: 'OUT_FOR_DELIVERY',
    riderId: 'rider-002',
    riderName: 'Marcus Sterling',
    vehicleType: 'Car',
    price: 18.50,
    currency: '£',
    createdAt: Date.now() - 3600000 * 5,
    pickedUpAt: Date.now() - 3600000 * 2,
    trackingEvents: [
      {
        id: 'EVT-005',
        packageId: 'EABAY-9J6H4R1S',
        status: 'OUT_FOR_DELIVERY',
        title: 'Out for Delivery',
        description: 'Courier is on the final dropoff leg near Canary Wharf.',
        location: 'Canary Wharf, London',
        timestamp: Date.now() - 1800000,
        actorId: 'rider-002',
        actorRole: 'RIDER'
      }
    ]
  }
];



