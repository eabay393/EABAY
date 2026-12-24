import { create } from 'zustand';
import { 
  UserProfile, LocationData, CustomerAddress, ServiceArea, AppCountryConfig, CartItem, Order, OrderStatus, PackageOrder, 
  PackageStatus, AuditLog, Restaurant, MenuCategory, MenuItem, 
  RestaurantReview, RestaurantPromotion, FoodAvailability,
  Shop, Product, ProductCategory, GroceryCategory, ProductReview, ProductReturn, SellerSettlement,
  ProductStatus, ReturnStatus, SellerStatus, ShopVerificationDoc,
  Hotel, Room, HotelBooking, HotelBookingStatus, HotelPaymentStatus, HotelReview, HotelPromotion, HotelSettlement,
  Job, EmployerProfile, JobApplication, JobAlert, JobSeekerProfile, JobMessage, JobApplicationStatus,
  AdminRole, PaymentRecord, PaymentProvider, LedgerEntry, PlatformFeeConfig,
  SettlementRecord, RiderEarningRecord, RefundRecord, ReconciliationIssue,
  FinancePaymentStatus, SettlementStatus, RefundStatus, BusinessOperationalStatus, BusinessVerificationStatus
} from '../types';
import { 
  DEMO_RESTAURANTS, DEMO_MENU_CATEGORIES, DEMO_MENU_ITEMS, 
  DEMO_REVIEWS, DEMO_PROMOTIONS, DEMO_ORDERS,
  DEMO_SHOPS, DEMO_PRODUCTS, DEMO_PRODUCT_CATEGORIES, DEMO_GROCERY_CATEGORIES,
  DEMO_PRODUCT_REVIEWS, DEMO_PRODUCT_RETURNS, DEMO_SELLER_SETTLEMENTS,
  DEMO_HOTELS, DEMO_ROOMS, DEMO_HOTEL_BOOKINGS, DEMO_HOTEL_REVIEWS, DEMO_HOTEL_PROMOTIONS, DEMO_HOTEL_SETTLEMENTS,
  DEMO_EMPLOYERS, DEMO_JOBS, DEMO_JOB_APPLICATIONS, DEMO_JOB_ALERTS, DEMO_JOB_MESSAGES, DEMO_JOB_SEEKER_PROFILES,
  DEMO_PACKAGES
} from '../data';
import { SUPPORTED_COUNTRIES } from '../data/countries';
import { runReconciliationAudit } from '../utils/financeEngine';
import { courierService } from '../lib/courier';
import { notifyUser } from '../lib/uiFeedback';
import { auth, db, stripUndefinedFields } from '../lib/firebase';
import { collection, deleteDoc, doc, getDocs, limit, query, setDoc, where } from '../lib/firebase';

function isPersistableFirestoreId(id: string): boolean {
  return Boolean(id) && !id.startsWith('demo-') && /^[a-zA-Z0-9_:-]{1,128}$/.test(id);
}

interface AppState {
  language: string;
  setLanguage: (lang: string) => void;
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  
  isAuthModalOpen: boolean;
  setAuthModalOpen: (isOpen: boolean) => void;

  isNotificationsModalOpen: boolean;
  setNotificationsModalOpen: (isOpen: boolean) => void;

  isChatModalOpen: boolean;
  setChatModalOpen: (isOpen: boolean) => void;
  activeChatConversationId: string | null;
  openChat: (conversationId?: string) => void;

  isAiModalOpen: boolean;
  setAiModalOpen: (isOpen: boolean) => void;

  isGiveawayModalOpen: boolean;
  setGiveawayModalOpen: (isOpen: boolean) => void;

  isInstallModalOpen: boolean;
  setInstallModalOpen: (isOpen: boolean) => void;

  currentLocation: LocationData | null;
  setLocation: (loc: LocationData) => void;
  isLocationModalOpen: boolean;
  setLocationModalOpen: (isOpen: boolean) => void;

  customerAddresses: CustomerAddress[];
  addCustomerAddress: (address: CustomerAddress) => void;
  updateCustomerAddress: (id: string, updates: Partial<CustomerAddress>) => void;
  deleteCustomerAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  serviceAreas: ServiceArea[];
  addServiceArea: (area: ServiceArea) => void;
  updateServiceArea: (id: string, updates: Partial<ServiceArea>) => void;
  deleteServiceArea: (id: string) => void;

  countryConfigs: AppCountryConfig[];
  addCountryConfig: (country: AppCountryConfig) => void;
  updateCountryConfig: (code: string, updates: Partial<AppCountryConfig>) => void;
  toggleCountryEnabled: (code: string) => void;
  
  cart: CartItem[];
  cartRestaurantId: string | null;
  cartShopId: string | null;
  addToCart: (item: CartItem) => boolean;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  
  favorites: string[]; // item IDs (food or product)
  toggleFavorite: (id: string) => void;

  isOffline: boolean;
  setIsOffline: (offline: boolean) => void;
  isCachedOnlyMode: boolean;
  setIsCachedOnlyMode: (enabled: boolean) => void;
  toggleCachedOnlyMode: () => void;

  activeTab: string;
  setActiveTab: (tab: string) => void;

  selectedRestaurantId: string | null;
  setSelectedRestaurantId: (id: string | null) => void;
  
  selectedFoodItemId: string | null;
  setSelectedFoodItemId: (id: string | null) => void;
  
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;

  selectedShopId: string | null;
  setSelectedShopId: (id: string | null) => void;

  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;

  // Restaurant System State
  restaurants: Restaurant[];
  addRestaurant: (restaurant: Restaurant, opts?: { skipRemoteWrite?: boolean }) => void;
  updateRestaurant: (id: string, updates: Partial<Restaurant>, opts?: { skipRemoteWrite?: boolean }) => void;
  updateRestaurantStatus: (id: string, status: Restaurant['status'], opts?: { skipRemoteWrite?: boolean; reviewedAt?: number }) => void;
  deleteRestaurant: (id: string) => void;

  menuCategories: MenuCategory[];
  addMenuCategory: (cat: MenuCategory) => void;
  updateMenuCategory: (id: string, updates: Partial<MenuCategory>) => void;
  deleteMenuCategory: (id: string) => void;
  reorderMenuCategories: (categories: MenuCategory[]) => void;

  menuItems: MenuItem[];
  addMenuItem: (item: MenuItem) => void;
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  updateItemStock: (id: string, stock: number) => void;
  updateItemAvailability: (id: string, availability: FoodAvailability) => void;

  reviews: RestaurantReview[];
  addReview: (review: RestaurantReview) => void;
  replyToReview: (reviewId: string, replyComment: string) => void;

  promotions: RestaurantPromotion[];
  addPromotion: (promo: RestaurantPromotion) => void;
  updatePromotion: (id: string, updates: Partial<RestaurantPromotion>) => void;
  deletePromotion: (id: string) => void;

  // P12 Marketplace & Shops State
  shops: Shop[];
  addShop: (shop: Shop, opts?: { skipRemoteWrite?: boolean }) => void;
  updateShop: (id: string, updates: Partial<Shop>, opts?: { skipRemoteWrite?: boolean }) => void;
  updateShopStatus: (id: string, status: SellerStatus, opts?: { skipRemoteWrite?: boolean; reviewedAt?: number }) => void;
  uploadVerificationDocument: (shopId: string, doc: ShopVerificationDoc) => void;
  deleteShop: (id: string) => void;

  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateProductStock: (id: string, stock: number) => void;
  updateProductStatus: (id: string, status: ProductStatus) => void;
  catalogSyncing: boolean;
  lastCatalogSyncAt: number | null;
  syncCatalogFromFirestore: (force?: boolean) => Promise<void>;

  productCategories: ProductCategory[];
  addProductCategory: (category: ProductCategory) => void;
  updateProductCategory: (id: string, updates: Partial<ProductCategory>) => void;
  deleteProductCategory: (id: string) => void;

  groceryCategories: GroceryCategory[];
  addGroceryCategory: (category: GroceryCategory) => void;
  updateGroceryCategory: (id: string, updates: Partial<GroceryCategory>) => void;
  deleteGroceryCategory: (id: string) => void;

  productReviews: ProductReview[];
  addProductReview: (review: ProductReview) => void;
  replyToProductReview: (reviewId: string, replyComment: string) => void;

  productReturns: ProductReturn[];
  addProductReturn: (ret: ProductReturn) => void;
  updateReturnStatus: (id: string, status: ReturnStatus, sellerNotes?: string) => void;
  updateProductReturnStatus: (id: string, status: ReturnStatus, sellerNotes?: string) => void;

  sellerSettlements: SellerSettlement[];
  addSellerSettlement: (settlement: SellerSettlement) => void;

  // Orders State
  orders: Order[];
  addOrder: (order: Order, opts?: { skipRemoteWrite?: boolean }) => void;
  upsertServerOrders: (serverOrders: Order[]) => void;
  updateOrderStatus: (id: string, status: OrderStatus, cancellationReason?: string, cancelledBy?: 'CUSTOMER' | 'RESTAURANT' | 'RIDER' | 'SYSTEM') => void;
  updateOrderPaymentStatus: (id: string, paymentStatus: Order['paymentStatus'], rejectionReason?: string) => void;

  packages: PackageOrder[];
  addPackage: (pkg: PackageOrder) => void;
  updatePackageStatus: (id: string, status: PackageStatus, context?: any) => boolean;

  // Audit Logs
  auditLogs: AuditLog[];
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => void;

  // Hotels & Accommodation State
  hotels: Hotel[];
  selectedHotelId: string | null;
  setSelectedHotelId: (id: string | null) => void;
  addHotel: (hotel: Hotel) => void;
  updateHotel: (id: string, hotel: Partial<Hotel>, opts?: { skipRemoteWrite?: boolean }) => void;

  rooms: Room[];
  addRoom: (room: Room) => void;
  updateRoom: (id: string, room: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  toggleRoomBlockedDate: (roomId: string, date: string) => void;

  hotelBookings: HotelBooking[];
  addHotelBooking: (booking: HotelBooking) => void;
  updateHotelBookingStatus: (id: string, status: HotelBookingStatus, reason?: string) => void;
  updateHotelBookingPayment: (id: string, paymentStatus: HotelPaymentStatus, reference?: string) => void;
  cancelHotelBooking: (id: string, reason: string, cancelledBy?: 'CUSTOMER' | 'HOTEL' | 'ADMIN') => boolean;

  hotelReviews: HotelReview[];
  addHotelReview: (review: HotelReview) => void;
  replyHotelReview: (reviewId: string, replyComment: string) => void;

  hotelPromotions: HotelPromotion[];
  addHotelPromotion: (promo: HotelPromotion) => void;
  updateHotelPromotion: (id: string, promo: Partial<HotelPromotion>) => void;
  deleteHotelPromotion: (id: string) => void;

  hotelSettlements: HotelSettlement[];
  addHotelSettlement: (settlement: HotelSettlement) => void;

  hotelFavorites: string[];
  toggleHotelFavorite: (hotelId: string) => void;

  // Hotel Search Filters
  hotelSearchDestination: string;
  setHotelSearchDestination: (dest: string) => void;
  hotelCheckIn: string;
  setHotelCheckIn: (date: string) => void;
  hotelCheckOut: string;
  setHotelCheckOut: (date: string) => void;
  hotelGuests: { adults: number; children: number };
  setHotelGuests: (guests: { adults: number; children: number }) => void;
  hotelRoomsCount: number;
  setHotelRoomsCount: (count: number) => void;

  // Jobs System State & Actions
  jobs: Job[];
  addJob: (job: Job) => void;
  updateJob: (id: string, updates: Partial<Job>) => void;
  deleteJob: (id: string) => void;

  employerProfiles: EmployerProfile[];
  currentEmployer: EmployerProfile | null;
  setCurrentEmployer: (emp: EmployerProfile | null) => void;
  registerEmployer: (profile: EmployerProfile) => void;
  updateEmployerProfile: (id: string, updates: Partial<EmployerProfile>) => void;

  jobApplications: JobApplication[];
  submitJobApplication: (application: JobApplication) => void;
  updateJobApplicationStatus: (id: string, status: JobApplicationStatus, employerNotes?: string) => void;
  withdrawJobApplication: (id: string) => void;

  savedJobIds: string[];
  toggleSaveJob: (jobId: string) => void;

  jobSeekerProfiles: JobSeekerProfile[];
  currentJobSeekerProfile: JobSeekerProfile | null;
  updateJobSeekerProfile: (profile: Partial<JobSeekerProfile>) => void;

  jobAlerts: JobAlert[];
  addJobAlert: (alert: JobAlert) => void;
  deleteJobAlert: (id: string) => void;

  jobMessages: JobMessage[];
  sendJobMessage: (msg: JobMessage) => void;
  markJobMessageRead: (id: string) => void;

  // P21 Finance, Ledger, Settlements, Refunds & Reconciliation
  adminRole: AdminRole;
  setAdminRole: (role: AdminRole) => void;
  isAdminVerified: boolean;
  adminPermissions: Record<string, boolean> | null;
  setAdminVerification: (verified: boolean, role?: AdminRole, permissions?: Record<string, boolean> | null) => void;
  paymentRecords: PaymentRecord[];
  addPaymentRecord: (payment: PaymentRecord) => void;
  updatePaymentStatus: (id: string, status: FinancePaymentStatus, rejectionReason?: string, verifiedBy?: string) => void;
  paymentProviders: PaymentProvider[];
  updatePaymentProvider: (id: string, updates: Partial<PaymentProvider>) => void;
  ledgerEntries: LedgerEntry[];
  addLedgerEntry: (entry: Omit<LedgerEntry, 'id' | 'createdAt'>) => void;
  settlementRecords: SettlementRecord[];
  createSettlement: (settlement: Omit<SettlementRecord, 'id' | 'createdAt' | 'settlementNumber'>) => void;
  updateSettlementStatus: (id: string, status: SettlementStatus, failureReason?: string, referenceNumber?: string) => void;
  riderEarnings: RiderEarningRecord[];
  refundRecords: RefundRecord[];
  requestRefund: (refund: Omit<RefundRecord, 'id' | 'createdAt' | 'refundNumber'>) => void;
  updateRefundStatus: (id: string, status: RefundStatus, rejectionReason?: string, approvedAmount?: number) => void;
  platformFeeConfigs: PlatformFeeConfig[];
  updatePlatformFeeConfig: (id: string, updates: Partial<PlatformFeeConfig>) => void;
  reconciliationIssues: ReconciliationIssue[];
  resolveReconciliationIssue: (id: string, resolutionNotes: string) => void;
  runReconciliation: () => void;
  updateBusinessStatus: (businessType: string, id: string, operationalStatus: BusinessOperationalStatus, verificationStatus: BusinessVerificationStatus) => void;
}

const getSavedLanguage = (): string => {
  try {
    const saved = localStorage.getItem('eabay_language');
    if (saved) return saved;
  } catch (e) {
    // ignore
  }
  return 'en';
};

const LOCATION_STORAGE_KEY = 'eabay_selected_location';

export const getSavedLocation = (): LocationData | null => {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const city = parsed.city || parsed.activeCity || '';
      const countryCode = parsed.countryCode || '';
      const country = parsed.country || parsed.activeCountry || '';
      if (city || country || countryCode) {
        return {
          countryCode: countryCode || undefined,
          country: country || undefined,
          region: parsed.region || parsed.activeRegion || undefined,
          city: city || 'Current Location',
          town: parsed.town || parsed.activeTown || undefined,
          district: parsed.district || parsed.suburb || parsed.activeDistrict || undefined,
          suburb: parsed.suburb || parsed.district || undefined,
          postalCode: parsed.postalCode || parsed.activePostalCode || undefined,
          address: parsed.address || parsed.addressLine1 || undefined,
          addressLine1: parsed.addressLine1 || parsed.address || undefined,
          buildingUnit: parsed.buildingUnit || undefined,
          coordinates: parsed.coordinates || (parsed.latitude && parsed.longitude ? { lat: parsed.latitude, lng: parsed.longitude } : undefined),
          latitude: parsed.latitude ?? parsed.coordinates?.lat,
          longitude: parsed.longitude ?? parsed.coordinates?.lng,
          activeCountry: parsed.activeCountry || country || undefined,
          activeRegion: parsed.activeRegion || parsed.region || undefined,
          activeCity: parsed.activeCity || city || undefined,
          activeDistrict: parsed.activeDistrict || parsed.district || undefined,
          activePostalCode: parsed.activePostalCode || parsed.postalCode || undefined
        };
      }
    }
  } catch (err) {
    console.warn('Failed to parse saved location from storage:', err);
  }
  return {
    countryCode: 'ZA',
    country: 'South Africa',
    region: 'Gauteng',
    city: 'Johannesburg',
    district: 'Sandton Central',
    suburb: 'Sandton',
    address: 'Sandton Central, Johannesburg',
    addressLine1: 'Sandton Central',
    postalCode: '2196',
    activeCountry: 'South Africa',
    activeRegion: 'Gauteng',
    activeCity: 'Johannesburg',
    activeDistrict: 'Sandton Central'
  };
};

const initialLocation = getSavedLocation();

export const useAppStore = create<AppState>((set, get) => ({
  language: getSavedLanguage(),
  setLanguage: (lang) => {
    try {
      localStorage.setItem('eabay_language', lang);
    } catch (e) {
      // ignore
    }
    const currentUser = get().user;
    if (currentUser) {
      set({ 
        language: lang, 
        user: { ...currentUser, preferredLanguage: lang } 
      });
    } else {
      set({ language: lang });
    }
  },
  user: null,
  setUser: (user) => set((state) => ({
    user,
    ...(user === null ? { isAdminVerified: false, adminRole: 'VIEWER' as AdminRole, adminPermissions: null } : {}),
    ...(user && !state.isAdminVerified && user.role === 'admin' ? { user: { ...user, role: 'customer' as const } } : {}),
  })),
  
  isAuthModalOpen: false,
  setAuthModalOpen: (isOpen) => set({ isAuthModalOpen: isOpen }),

  isNotificationsModalOpen: false,
  setNotificationsModalOpen: (isOpen) => set({ isNotificationsModalOpen: isOpen }),

  isChatModalOpen: false,
  setChatModalOpen: (isOpen) => set({ isChatModalOpen: isOpen }),
  activeChatConversationId: null,
  openChat: (conversationId) => set({ 
    isChatModalOpen: true, 
    activeChatConversationId: conversationId || null 
  }),

  isAiModalOpen: false,
  setAiModalOpen: (isOpen) => set({ isAiModalOpen: isOpen }),

  isGiveawayModalOpen: false,
  setGiveawayModalOpen: (isOpen) => set({ isGiveawayModalOpen: isOpen }),

  isInstallModalOpen: false,
  setInstallModalOpen: (isOpen) => set({ isInstallModalOpen: isOpen }),

  isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  setIsOffline: (isOffline) => set({ isOffline }),
  isCachedOnlyMode: false,
  setIsCachedOnlyMode: (isCachedOnlyMode) => set({ isCachedOnlyMode }),
  toggleCachedOnlyMode: () => set((state) => ({ isCachedOnlyMode: !state.isCachedOnlyMode })),

  currentLocation: initialLocation,
  setLocation: (loc: LocationData) => {
    try {
      if (loc && typeof window !== 'undefined') {
        localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
      }
    } catch (e) {
      console.warn('Failed to persist location:', e);
    }

    const countryCode = (loc?.countryCode || '').toUpperCase();
    let autoLang: string | undefined = undefined;
    if (countryCode === 'ET') {
      autoLang = 'am';
    } else if (countryCode === 'EG' || countryCode === 'AE' || countryCode === 'SA') {
      autoLang = 'ar';
    } else if (countryCode === 'FR') {
      autoLang = 'fr';
    } else if (countryCode === 'ZA' || countryCode === 'KE' || countryCode === 'NG' || countryCode === 'GB' || countryCode === 'US' || countryCode === 'UG') {
      autoLang = 'en';
    }

    if (autoLang) {
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('eabay_language', autoLang);
        }
      } catch (e) {}
    }

    const currentUser = get().user;
    set((state) => ({ 
      currentLocation: loc, 
      isLocationModalOpen: false,
      language: autoLang || state.language,
      user: currentUser && autoLang ? { ...currentUser, preferredLanguage: autoLang } : currentUser
    }));
  },
  isLocationModalOpen: false,
  setLocationModalOpen: (isOpen) => set({ isLocationModalOpen: isOpen }),

  customerAddresses: [
    {
      id: 'ADDR-1',
      userId: 'default-user',
      label: 'HOME',
      recipientName: 'Alex Morgan',
      phone: '+27 82 123 4567',
      country: 'South Africa',
      countryCode: 'ZA',
      region: 'Gauteng',
      city: 'Johannesburg',
      district: 'Sandton Central',
      street: '15 Alice Lane, Sandhurst Tower',
      buildingUnit: 'Apartment 4B',
      postalCode: '2196',
      instructions: 'Ring buzzer 402 at main security boom gate',
      isDefault: true,
      createdAt: Date.now() - 86400000 * 10
    },
    {
      id: 'ADDR-2',
      userId: 'default-user',
      label: 'WORK',
      recipientName: 'Alex Morgan',
      phone: '+27 82 123 4567',
      country: 'South Africa',
      countryCode: 'ZA',
      region: 'Gauteng',
      city: 'Johannesburg',
      district: 'Rosebank',
      street: '160 Jan Smuts Avenue',
      buildingUnit: 'Floor 3, Tech Hub',
      postalCode: '2193',
      instructions: 'Drop off at reception desk with security',
      isDefault: false,
      createdAt: Date.now() - 86400000 * 5
    }
  ],
  addCustomerAddress: (address) => set((state) => ({
    customerAddresses: [
      address,
      ...(address.isDefault ? state.customerAddresses.map(a => ({ ...a, isDefault: false })) : state.customerAddresses)
    ]
  })),
  updateCustomerAddress: (id, updates) => set((state) => ({
    customerAddresses: state.customerAddresses.map(a => {
      if (a.id === id) {
        return { ...a, ...updates, updatedAt: Date.now() };
      }
      if (updates.isDefault) {
        return { ...a, isDefault: false };
      }
      return a;
    })
  })),
  deleteCustomerAddress: (id) => set((state) => ({
    customerAddresses: state.customerAddresses.filter(a => a.id !== id)
  })),
  setDefaultAddress: (id) => set((state) => ({
    customerAddresses: state.customerAddresses.map(a => ({
      ...a,
      isDefault: a.id === id
    }))
  })),

  serviceAreas: [
    {
      id: 'SA-1',
      businessId: 'rest-1',
      businessName: 'The Great Grill House',
      businessType: 'RESTAURANT',
      areaType: 'CITY',
      countryCode: 'ZA',
      region: 'Gauteng',
      city: 'Johannesburg',
      deliveryFee: 3.50,
      estimatedDeliveryMin: 35,
      minOrderAmount: 15.00,
      isActive: true
    },
    {
      id: 'SA-2',
      businessId: 'rest-1',
      businessName: 'The Great Grill House',
      businessType: 'RESTAURANT',
      areaType: 'DISTRICT',
      countryCode: 'ZA',
      region: 'Gauteng',
      city: 'Johannesburg',
      district: 'Sandton Central',
      deliveryFee: 2.00,
      estimatedDeliveryMin: 20,
      minOrderAmount: 10.00,
      isActive: true
    },
    {
      id: 'SA-3',
      businessId: 'shop-1',
      businessName: 'Fresh Mart Groceries',
      businessType: 'GROCERY',
      areaType: 'CITY',
      countryCode: 'ZA',
      region: 'Gauteng',
      city: 'Johannesburg',
      deliveryFee: 4.00,
      estimatedDeliveryMin: 45,
      minOrderAmount: 20.00,
      isActive: true
    }
  ],
  addServiceArea: (area) => set((state) => ({ serviceAreas: [area, ...state.serviceAreas] })),
  updateServiceArea: (id, updates) => set((state) => ({
    serviceAreas: state.serviceAreas.map(a => a.id === id ? { ...a, ...updates } : a)
  })),
  deleteServiceArea: (id) => set((state) => ({
    serviceAreas: state.serviceAreas.filter(a => a.id !== id)
  })),

  countryConfigs: SUPPORTED_COUNTRIES,
  addCountryConfig: (country) => set((state) => ({
    countryConfigs: [country, ...state.countryConfigs]
  })),
  updateCountryConfig: (code, updates) => set((state) => ({
    countryConfigs: state.countryConfigs.map(c => c.code === code ? { ...c, ...updates } : c)
  })),
  toggleCountryEnabled: (code) => set((state) => ({
    countryConfigs: state.countryConfigs.map(c => c.code === code ? { ...c, isEnabled: !c.isEnabled } : c)
  })),
  
  cart: [],
  cartRestaurantId: null,
  cartShopId: null,
  
  favorites: [],
  toggleFavorite: (id: string) => set((state) => ({
    favorites: state.favorites.includes(id) 
      ? state.favorites.filter(fId => fId !== id)
      : [...state.favorites, id]
  })),

  addToCart: (item) => {
    const state = get();
    // Case 1: Item is a food restaurant item
    if (item.menuItem) {
      const targetRestaurantId = item.menuItem.restaurantId;
      if (state.cartShopId || (state.cartRestaurantId && state.cartRestaurantId !== targetRestaurantId)) {
        set({ cart: [item], cartRestaurantId: targetRestaurantId, cartShopId: null });
        notifyUser('Started a fresh cart for this restaurant.', 'info');
        return true;
      }
      
      const existingIndex = state.cart.findIndex(
        i => i.menuItem?.id === item.menuItem?.id && 
             JSON.stringify(i.options) === JSON.stringify(item.options) &&
             i.specialInstructions === item.specialInstructions
      );

      if (existingIndex >= 0) {
        const newCart = [...state.cart];
        const newQty = newCart[existingIndex].quantity + item.quantity;
        newCart[existingIndex].quantity = newQty;
        newCart[existingIndex].itemTotal = (newCart[existingIndex].menuItem!.price + (newCart[existingIndex].options?.reduce((a, b) => a + b.price, 0) || 0)) * newQty;
        set({ cart: newCart, cartRestaurantId: targetRestaurantId, cartShopId: null });
        return true;
      }

      set({ cart: [...state.cart, item], cartRestaurantId: targetRestaurantId, cartShopId: null });
      return true;
    }

    // Case 2: Item is a marketplace product
    if (item.product) {
      const targetShopId = item.product.shopId;
      // Multi-seller cart rule: If user has items from a different shop or a restaurant
      if (state.cartRestaurantId || (state.cartShopId && state.cartShopId !== targetShopId)) {
        set({ cart: [item], cartShopId: targetShopId, cartRestaurantId: null });
        notifyUser(`Started a fresh cart for ${item.product.shopName}.`, 'info');
        return true;
      }

      // Check stock limit
      if (item.product.stockQuantity < item.quantity) {
        notifyUser(`Sorry, only ${item.product.stockQuantity} items in stock.`, 'warning');
        return false;
      }

      const existingIndex = state.cart.findIndex(
        i => i.product?.id === item.product?.id &&
             JSON.stringify(i.selectedOptions) === JSON.stringify(item.selectedOptions) &&
             JSON.stringify(i.selectedAddons) === JSON.stringify(item.selectedAddons) &&
             i.specialInstructions === item.specialInstructions
      );

      if (existingIndex >= 0) {
        const newCart = [...state.cart];
        const totalNewQty = newCart[existingIndex].quantity + item.quantity;
        if (totalNewQty > item.product.stockQuantity) {
          notifyUser(`Cannot add more than ${item.product.stockQuantity} available in stock.`, 'warning');
          return false;
        }
        newCart[existingIndex].quantity = totalNewQty;
        const unitPrice = (item.product.salePrice && item.product.salePrice > 0) ? item.product.salePrice : item.product.price;
        const addonsCost = newCart[existingIndex].selectedAddons?.reduce((sum, a) => sum + a.price, 0) || 0;
        newCart[existingIndex].itemTotal = (unitPrice + addonsCost) * totalNewQty;
        set({ cart: newCart, cartShopId: targetShopId, cartRestaurantId: null });
        return true;
      }

      set({ cart: [...state.cart, item], cartShopId: targetShopId, cartRestaurantId: null });
      return true;
    }

    return false;
  },
  
  updateCartItemQuantity: (itemId, quantity) => set((state) => {
    if (quantity <= 0) {
      const newCart = state.cart.filter(i => i.id !== itemId);
      return { 
        cart: newCart, 
        cartRestaurantId: newCart.length === 0 ? null : state.cartRestaurantId,
        cartShopId: newCart.length === 0 ? null : state.cartShopId
      };
    }
    return {
      cart: state.cart.map(i => {
        if (i.id === itemId) {
          if (i.product) {
            // Check stock limit
            const clampedQty = Math.min(quantity, i.product.stockQuantity);
            const unitPrice = (i.product.salePrice && i.product.salePrice > 0) ? i.product.salePrice : i.product.price;
            const addonsCost = i.selectedAddons?.reduce((sum, a) => sum + a.price, 0) || 0;
            const itemTotal = (unitPrice + addonsCost) * clampedQty;
            return { ...i, quantity: clampedQty, itemTotal };
          }
          if (i.menuItem) {
            const itemTotal = (i.menuItem.price + (i.options?.reduce((a, b) => a + b.price, 0) || 0)) * quantity;
            return { ...i, quantity, itemTotal };
          }
        }
        return i;
      })
    };
  }),

  removeFromCart: (itemId) => set((state) => {
    const newCart = state.cart.filter(i => i.id !== itemId);
    return { 
      cart: newCart, 
      cartRestaurantId: newCart.length === 0 ? null : state.cartRestaurantId,
      cartShopId: newCart.length === 0 ? null : state.cartShopId
    };
  }),
  
  clearCart: () => set({ cart: [], cartRestaurantId: null, cartShopId: null }),
  
  activeTab: 'home',
  setActiveTab: (tab) => set({ 
    activeTab: tab, 
    ...(tab !== 'food' && tab !== 'cart' && tab !== 'checkout' && tab !== 'shop' ? {
      selectedRestaurantId: null,
      selectedFoodItemId: null,
      selectedProductId: null,
      selectedShopId: null
    } : {})
  }),

  selectedRestaurantId: null,
  setSelectedRestaurantId: (id) => set({ selectedRestaurantId: id }),
  
  selectedFoodItemId: null,
  setSelectedFoodItemId: (id) => set({ selectedFoodItemId: id }),
  
  selectedProductId: null,
  setSelectedProductId: (id) => set({ selectedProductId: id }),

  selectedShopId: null,
  setSelectedShopId: (id) => set({ selectedShopId: id }),

  selectedOrderId: null,
  setSelectedOrderId: (id) => set({ selectedOrderId: id }),

  // Restaurants
  restaurants: DEMO_RESTAURANTS,
  addRestaurant: (restaurant, opts) => {
    set((state) => {
      const exists = state.restaurants.some(r => r.id === restaurant.id);
      return {
        restaurants: exists
          ? state.restaurants.map(r => r.id === restaurant.id ? { ...r, ...restaurant } : r)
          : [restaurant, ...state.restaurants]
      };
    });
    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(restaurant.id)) {
      setDoc(doc(db, 'restaurants', restaurant.id), stripUndefinedFields({ ...restaurant, ownerId: restaurant.ownerId || auth.currentUser.uid }), { merge: true }).catch(() => {});
    }
  },
  updateRestaurant: (id, updates, opts) => {
    set((state) => ({
      restaurants: state.restaurants.map(r => r.id === id ? { ...r, ...updates } : r)
    }));
    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(id)) {
      const { createdAt: _omitCreated, ownerId: _omitOwner, ...safeUpdates } = updates as any;
      setDoc(doc(db, 'restaurants', id), stripUndefinedFields(safeUpdates), { merge: true }).catch(() => {});
    }
  },
  updateRestaurantStatus: (id, status, opts) => {
    const isApproved = status === 'APPROVED';
    const reviewedAt = opts?.reviewedAt || Date.now();
    set((state) => ({
      restaurants: state.restaurants.map(r =>
        r.id === id
          ? {
              ...r,
              status,
              verificationStatus: status,
              isVerified: isApproved,
              isOpen: isApproved ? r.isOpen : false,
              isPublished: isApproved,
              reviewedAt,
              ...(isApproved ? { approvedAt: reviewedAt } : {}),
            } as any
          : r
      )
    }));
    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(id)) {
      setDoc(
        doc(db, 'restaurants', id),
        {
          status,
          verificationStatus: status,
          isVerified: isApproved,
          isPublished: isApproved,
          reviewedAt,
          ...(isApproved ? { approvedAt: reviewedAt } : { isOpen: false }),
          updatedAt: reviewedAt,
        },
        { merge: true }
      ).catch((err) => {
        console.warn('Could not update restaurant status in Firestore:', err);
      });
    }
  },
  deleteRestaurant: (id) => set((state) => ({
    restaurants: state.restaurants.filter(r => r.id !== id)
  })),

  // Menu Categories
  menuCategories: DEMO_MENU_CATEGORIES,
  addMenuCategory: (cat) => {
    set((state) => ({ menuCategories: [...state.menuCategories, cat] }));
    if (auth.currentUser && isPersistableFirestoreId(cat.id) && isPersistableFirestoreId(cat.restaurantId)) {
      setDoc(doc(db, 'menuCategories', cat.id), stripUndefinedFields({ ...cat, ownerId: auth.currentUser.uid }), { merge: true }).catch(() => {});
    }
  },
  updateMenuCategory: (id, updates) => {
    set((state) => ({
      menuCategories: state.menuCategories.map(c => c.id === id ? { ...c, ...updates } : c)
    }));
    if (auth.currentUser && isPersistableFirestoreId(id)) {
      const { createdAt: _omitCreated, restaurantId: _omitRest, ownerId: _omitOwner, ...safeUpdates } = updates as any;
      setDoc(doc(db, 'menuCategories', id), stripUndefinedFields(safeUpdates), { merge: true }).catch(() => {});
    }
  },
  deleteMenuCategory: (id) => {
    set((state) => ({
      menuCategories: state.menuCategories.filter(c => c.id !== id)
    }));
    if (auth.currentUser && isPersistableFirestoreId(id)) {
      deleteDoc(doc(db, 'menuCategories', id)).catch(() => {});
    }
  },
  reorderMenuCategories: (categories) => set({ menuCategories: categories }),

  // Menu Items
  menuItems: DEMO_MENU_ITEMS,
  addMenuItem: (item) => {
    set((state) => ({ menuItems: [item, ...state.menuItems] }));
    if (auth.currentUser && isPersistableFirestoreId(item.id) && isPersistableFirestoreId(item.restaurantId)) {
      setDoc(doc(db, 'menuItems', item.id), stripUndefinedFields({ ...item, ownerId: auth.currentUser.uid }), { merge: true }).catch(() => {});
    }
  },
  updateMenuItem: (id, updates) => {
    set((state) => ({
      menuItems: state.menuItems.map(m => m.id === id ? { ...m, ...updates } : m)
    }));
    if (auth.currentUser && isPersistableFirestoreId(id)) {
      const { createdAt: _omitCreated, restaurantId: _omitRest, ownerId: _omitOwner, ...safeUpdates } = updates as any;
      setDoc(doc(db, 'menuItems', id), stripUndefinedFields(safeUpdates), { merge: true }).catch(() => {});
    }
  },
  deleteMenuItem: (id) => {
    set((state) => ({
      menuItems: state.menuItems.filter(m => m.id !== id)
    }));
    if (auth.currentUser && isPersistableFirestoreId(id)) {
      deleteDoc(doc(db, 'menuItems', id)).catch(() => {});
    }
  },
  updateItemStock: (id, stock) => set((state) => ({
    menuItems: state.menuItems.map(m => {
      if (m.id === id) {
        const isNowOutOfStock = stock <= 0;
        return {
          ...m,
          stockQuantity: stock,
          isAvailable: isNowOutOfStock ? false : m.isAvailable,
          availability: isNowOutOfStock ? 'OUT_OF_STOCK' : (m.availability === 'OUT_OF_STOCK' ? 'AVAILABLE' : m.availability)
        };
      }
      return m;
    })
  })),
  updateItemAvailability: (id, availability) => set((state) => ({
    menuItems: state.menuItems.map(m => {
      if (m.id === id) {
        const isAvailable = availability === 'AVAILABLE' && (m.stockQuantity === undefined || m.stockQuantity > 0);
        return { ...m, availability, isAvailable };
      }
      return m;
    })
  })),

  // Reviews
  reviews: DEMO_REVIEWS,
  addReview: (review) => set((state) => ({ reviews: [review, ...state.reviews] })),
  replyToReview: (reviewId, replyComment) => set((state) => ({
    reviews: state.reviews.map(r => r.id === reviewId ? {
      ...r,
      reply: {
        comment: replyComment,
        createdAt: Date.now()
      }
    } : r)
  })),

  // Promotions
  promotions: DEMO_PROMOTIONS,
  addPromotion: (promo) => set((state) => ({ promotions: [promo, ...state.promotions] })),
  updatePromotion: (id, updates) => set((state) => ({
    promotions: state.promotions.map(p => p.id === id ? { ...p, ...updates } : p)
  })),
  deletePromotion: (id) => set((state) => ({
    promotions: state.promotions.filter(p => p.id !== id)
  })),

  // P12 Marketplace & Shops
  shops: DEMO_SHOPS,
  addShop: (shop, opts) => {
    set((state) => {
      const exists = state.shops.some(s => s.id === shop.id);
      return {
        shops: exists
          ? state.shops.map(s => s.id === shop.id ? { ...s, ...shop } : s)
          : [shop, ...state.shops]
      };
    });
    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(shop.id)) {
      setDoc(doc(db, 'shops', shop.id), stripUndefinedFields({ ...shop, ownerId: shop.ownerId || auth.currentUser.uid }), { merge: true }).catch((err) => {
        console.warn('Could not save store to database:', err);
      });
    }
  },
  updateShop: (id, updates, opts) => {
    set((state) => ({
      shops: state.shops.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(id)) {
      const { createdAt: _omitCreated, ownerId: _omitOwner, ...safeUpdates } = updates as any;
      setDoc(doc(db, 'shops', id), stripUndefinedFields({ ...safeUpdates, updatedAt: Date.now() }), { merge: true }).catch((err) => {
        console.warn('Could not update store in database:', err);
      });
    }
  },
  updateShopStatus: (id, status, opts) => {
    const isApproved = status === 'APPROVED';
    const reviewedAt = opts?.reviewedAt || Date.now();
    set((state) => ({
      shops: state.shops.map(s =>
        s.id === id
          ? {
              ...s,
              status,
              verificationStatus: status,
              isVerified: isApproved,
              isOpen: isApproved ? s.isOpen : false,
              isPublished: isApproved,
              reviewedAt,
              ...(isApproved ? { approvedAt: reviewedAt } : {}),
            } as any
          : s
      )
    }));
    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(id)) {
      setDoc(
        doc(db, 'shops', id),
        {
          status,
          verificationStatus: status,
          isVerified: isApproved,
          isPublished: isApproved,
          reviewedAt,
          ...(isApproved ? { approvedAt: reviewedAt } : { isOpen: false }),
          updatedAt: reviewedAt,
        },
        { merge: true }
      ).catch((err) => {
        console.warn('Could not update store status:', err);
      });
    }
  },
  uploadVerificationDocument: (shopId, verificationDoc) => {
    set((state) => ({
      shops: state.shops.map(s => s.id === shopId ? {
        ...s,
        verificationDocuments: [...(s.verificationDocuments || []), verificationDoc]
      } : s)
    }));
    if (auth.currentUser && isPersistableFirestoreId(shopId)) {
      const shop = get().shops.find(s => s.id === shopId);
      if (shop) {
        setDoc(doc(db, 'shops', shopId), { verificationDocuments: shop.verificationDocuments || [], updatedAt: Date.now() }, { merge: true }).catch((err) => {
          console.warn('Could not save verification documents on shop record:', err);
        });
      }
    }
  },
  deleteShop: (id) => set((state) => ({
    shops: state.shops.filter(s => s.id !== id)
  })),

  products: DEMO_PRODUCTS,
  addProduct: (product) => {
    set((state) => {
      const exists = state.products.some(p => p.id === product.id);
      return {
        products: exists
          ? state.products.map(p => p.id === product.id ? { ...p, ...product } : p)
          : [product, ...state.products]
      };
    });
    if (auth.currentUser && isPersistableFirestoreId(product.id) && isPersistableFirestoreId(product.shopId)) {
      const uid = auth.currentUser.uid;
      setDoc(doc(db, 'products', product.id), stripUndefinedFields({ ...product, sellerId: uid, ownerId: uid }), { merge: true }).catch((err) => {
        console.warn('Could not save product to database:', err);
      });
    }
  },
  updateProduct: (id, updates) => {
    set((state) => ({
      products: state.products.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
    if (auth.currentUser && isPersistableFirestoreId(id)) {
      const { createdAt: _omitCreated, shopId: _omitShop, sellerId: _omitSeller, ownerId: _omitOwner, ...safeUpdates } = updates as any;
      setDoc(doc(db, 'products', id), stripUndefinedFields({ ...safeUpdates, updatedAt: Date.now() }), { merge: true }).catch((err) => {
        console.warn('Could not update product in database:', err);
      });
    }
  },
  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter(p => p.id !== id)
    }));
    if (auth.currentUser && isPersistableFirestoreId(id)) {
      deleteDoc(doc(db, 'products', id)).catch((err) => {
        console.warn('Could not delete product from database:', err);
      });
    }
  },
  updateProductStock: (id, stock) => {
    let nextStatus: ProductStatus | null = null;
    const clampedStock = Math.max(0, stock);
    const now = Date.now();
    set((state) => ({
      products: state.products.map(p => {
        if (p.id === id) {
          const status: ProductStatus = clampedStock === 0 ? 'OUT_OF_STOCK' : (p.status === 'OUT_OF_STOCK' ? 'PUBLISHED' : p.status);
          nextStatus = status;
          return {
            ...p,
            stockQuantity: clampedStock,
            status,
            updatedAt: now
          };
        }
        return p;
      })
    }));
    if (auth.currentUser && isPersistableFirestoreId(id) && nextStatus) {
      setDoc(doc(db, 'products', id), { stockQuantity: clampedStock, status: nextStatus, updatedAt: now }, { merge: true }).catch(() => {});
    }
  },
  updateProductStatus: (id, status) => {
    const now = Date.now();
    set((state) => ({
      products: state.products.map(p => p.id === id ? { ...p, status, updatedAt: now } : p)
    }));
    if (auth.currentUser && isPersistableFirestoreId(id)) {
      setDoc(doc(db, 'products', id), { status, updatedAt: now }, { merge: true }).catch(() => {});
    }
  },
  catalogSyncing: false,
  lastCatalogSyncAt: null,
  syncCatalogFromFirestore: async (force = false) => {
    const stateNow = get();
    if (stateNow.catalogSyncing) return;
    if (!force && stateNow.lastCatalogSyncAt && Date.now() - stateNow.lastCatalogSyncAt < 60_000) {
      return;
    }

    const mergeById = <T extends { id: string }>(base: T[], remote: T[]): T[] => {
      const map = new Map<string, T>();
      for (const item of base) {
        if (item?.id) map.set(item.id, item);
      }
      for (const item of remote) {
        if (!item?.id) continue;
        const existing = map.get(item.id) as any;
        const incoming = item as any;
        if (!existing) {
          map.set(item.id, item);
          continue;
        }
        const merged: any = { ...existing, ...incoming };
        const localRev = Number(existing?.reviewedAt) || 0;
        const remoteRev = Number(incoming?.reviewedAt) || 0;
        // Never allow an older remote snapshot to revert a strictly newer local verification decision.
        if (localRev > remoteRev && localRev > 0 && existing?.status) {
          for (const field of [
            'status',
            'verificationStatus',
            'isVerified',
            'isPublished',
            'approvedAt',
            'reviewedAt',
            'reviewedBy',
            'reviewedByName',
            'rejectionReason',
          ]) {
            if (existing[field] !== undefined) {
              merged[field] = existing[field];
            }
          }
        }
        map.set(item.id, merged as T);
      }
      const seen = new Set<string>();
      const merged: T[] = [];
      for (const r of remote) {
        if (!r?.id || seen.has(r.id)) continue;
        seen.add(r.id);
        merged.push(map.get(r.id)!);
      }
      for (const b of base) {
        if (!b?.id || seen.has(b.id)) continue;
        seen.add(b.id);
        merged.push(map.get(b.id)!);
      }
      return merged;
    };

    set({ catalogSyncing: true });
    try {
      const uid = auth.currentUser?.uid || null;
      const [shopsSnap, productsSnap, restaurantsSnap, menuItemsSnap, hotelsSnap, roomsSnap, hotelBookingsSnap, ordersSnap, merchantOrdersSnap] = await Promise.all([
        getDocs(query(collection(db, 'shops'), limit(100))).catch(() => null),
        getDocs(query(collection(db, 'products'), limit(100))).catch(() => null),
        getDocs(query(collection(db, 'restaurants'), limit(100))).catch(() => null),
        getDocs(query(collection(db, 'menuItems'), limit(100))).catch(() => null),
        getDocs(query(collection(db, 'hotels'), limit(100))).catch(() => null),
        getDocs(query(collection(db, 'rooms'), limit(100))).catch(() => null),
        uid
          ? getDocs(query(collection(db, 'hotelBookings'), where('customerId', '==', uid), limit(100))).catch(() => null)
          : Promise.resolve(null),
        uid
          ? getDocs(query(collection(db, 'orders'), where('customerId', '==', uid), limit(100))).catch(() => null)
          : Promise.resolve(null),
        uid
          ? getDocs(query(collection(db, 'orders'), where('merchantOwnerId', '==', uid), limit(100))).catch(() => null)
          : Promise.resolve(null),
      ]);

      set((state) => {
        const next: Partial<AppState> = { catalogSyncing: false, lastCatalogSyncAt: Date.now() };
        if (shopsSnap && !shopsSnap.empty) {
          const remoteShops = shopsSnap.docs.map((d: any) => ({ ...(d.data() as Shop), id: d.id }));
          next.shops = mergeById(state.shops, remoteShops);
        }
        if (productsSnap && !productsSnap.empty) {
          const remoteProducts = productsSnap.docs.map((d: any) => ({ ...(d.data() as Product), id: d.id }));
          next.products = mergeById(state.products, remoteProducts);
        }
        if (restaurantsSnap && !restaurantsSnap.empty) {
          const remoteRestaurants = restaurantsSnap.docs.map((d: any) => ({ ...(d.data() as Restaurant), id: d.id }));
          next.restaurants = mergeById(state.restaurants, remoteRestaurants);
        }
        if (menuItemsSnap && !menuItemsSnap.empty) {
          const remoteMenuItems = menuItemsSnap.docs.map((d: any) => ({ ...(d.data() as MenuItem), id: d.id }));
          next.menuItems = mergeById(state.menuItems, remoteMenuItems);
        }
        if (hotelsSnap && !hotelsSnap.empty) {
          const remoteHotels = hotelsSnap.docs.map((d: any) => ({ ...(d.data() as Hotel), id: d.id }));
          next.hotels = mergeById(state.hotels, remoteHotels);
        }
        if (roomsSnap && !roomsSnap.empty) {
          const remoteRooms = roomsSnap.docs.map((d: any) => ({ ...(d.data() as Room), id: d.id }));
          next.rooms = mergeById(state.rooms, remoteRooms);
        }
        if (hotelBookingsSnap && !hotelBookingsSnap.empty) {
          const remoteBookings = hotelBookingsSnap.docs.map((d: any) => ({ ...(d.data() as HotelBooking), id: d.id }));
          next.hotelBookings = mergeById(state.hotelBookings, remoteBookings);
        }
        const combinedRemoteOrders: Order[] = [];
        if (ordersSnap && !ordersSnap.empty) {
          combinedRemoteOrders.push(...ordersSnap.docs.map((d: any) => ({ ...(d.data() as Order), id: d.id })));
        }
        if (merchantOrdersSnap && !merchantOrdersSnap.empty) {
          combinedRemoteOrders.push(...merchantOrdersSnap.docs.map((d: any) => ({ ...(d.data() as Order), id: d.id })));
        }
        if (combinedRemoteOrders.length > 0) {
          next.orders = mergeById(state.orders, combinedRemoteOrders).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        }
        return next;
      });
    } catch (err) {
      set({ catalogSyncing: false });
      console.warn('Could not sync catalog from database:', err);
    }
  },

  productCategories: DEMO_PRODUCT_CATEGORIES,
  addProductCategory: (category) => set((state) => ({ productCategories: [...state.productCategories, category] })),
  updateProductCategory: (id, updates) => set((state) => ({
    productCategories: state.productCategories.map(c => c.id === id ? { ...c, ...updates } : c)
  })),
  deleteProductCategory: (id) => set((state) => ({
    productCategories: state.productCategories.filter(c => c.id !== id)
  })),

  groceryCategories: DEMO_GROCERY_CATEGORIES,
  addGroceryCategory: (category) => set((state) => ({ groceryCategories: [...state.groceryCategories, category] })),
  updateGroceryCategory: (id, updates) => set((state) => ({
    groceryCategories: state.groceryCategories.map(c => c.id === id ? { ...c, ...updates } : c)
  })),
  deleteGroceryCategory: (id) => set((state) => ({
    groceryCategories: state.groceryCategories.filter(c => c.id !== id)
  })),

  productReviews: DEMO_PRODUCT_REVIEWS,
  addProductReview: (review) => set((state) => ({ productReviews: [review, ...state.productReviews] })),
  replyToProductReview: (reviewId, replyComment) => set((state) => ({
    productReviews: state.productReviews.map(r => r.id === reviewId ? {
      ...r,
      reply: {
        comment: replyComment,
        createdAt: Date.now()
      }
    } : r)
  })),

  productReturns: DEMO_PRODUCT_RETURNS,
  addProductReturn: (ret) => set((state) => ({ productReturns: [ret, ...state.productReturns] })),
  updateReturnStatus: (id, status, sellerNotes) => set((state) => {
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_STATUS',
      entityId: id,
      entityType: 'RETURN',
      performedBy: state.user?.uid || 'SYSTEM',
      performedByName: state.user?.displayName || 'System',
      details: `Return status updated to ${status}${sellerNotes ? ` (Notes: ${sellerNotes})` : ''}`,
      timestamp: Date.now()
    };
    return {
      productReturns: state.productReturns.map(r => r.id === id ? {
        ...r,
        status,
        ...(sellerNotes ? { sellerNotes } : {}),
        updatedAt: Date.now()
      } : r),
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),
  updateProductReturnStatus: (id, status, sellerNotes) => get().updateReturnStatus(id, status, sellerNotes),

  sellerSettlements: DEMO_SELLER_SETTLEMENTS,
  addSellerSettlement: (settlement) => set((state) => ({
    sellerSettlements: [settlement, ...state.sellerSettlements]
  })),

  // Orders State
  orders: DEMO_ORDERS,
  addOrder: (order, opts) => set((state) => {
    const isPaid = order.paymentStatus === 'PAID';
    const isSubmitted = order.paymentStatus === 'PAYMENT_SUBMITTED' || isPaid;
    const paymentStatus: FinancePaymentStatus = isPaid ? 'PAYMENT_VERIFIED' : (isSubmitted ? 'PAYMENT_SUBMITTED' : 'PAYMENT_REQUIRED');
    
    const newPayment: PaymentRecord = {
      id: `pay-${order.id}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerId: order.customerId,
      customerName: order.customerName || state.user?.displayName || 'Customer',
      customerPhone: order.customerPhone || (state.user as any)?.phone || undefined,
      customerEmail: state.user?.email || undefined,
      businessId: order.restaurantId || order.shopId,
      businessName: order.restaurantName || order.shopName || 'EABAY Merchant',
      businessType: (order.orderCategory === 'GROCERY' ? 'GROCERY' : (order.restaurantId ? 'RESTAURANT' : 'SHOP')),
      providerId: (order.paymentMethod || '').toLowerCase().includes('cash') ? 'cash_on_delivery' : 'manual_bank_transfer',
      providerName: order.paymentMethod || 'Manual Payment',
      method: (order.paymentMethod || '').toUpperCase().includes('CASH') ? 'CASH' : 'BANK_TRANSFER',
      countryCode: order.deliveryAddress?.countryCode || state.currentLocation?.countryCode || 'ZA',
      currency: order.currency || 'ZAR',
      amount: order.totalAmount,
      status: paymentStatus,
      reference: order.paymentReference || order.orderNumber || `REF-${order.id}`,
      proofUrl: order.paymentProofUrl || undefined,
      createdAt: order.createdAt || Date.now(),
      verifiedAt: isPaid ? (order.createdAt || Date.now()) : undefined,
      verifiedBy: isPaid ? 'System' : undefined
    };

    let newLedgers = [...state.ledgerEntries];
    if (isPaid) {
      const subtotal = order.subtotal || order.totalAmount * 0.85;
      const platformFee = order.platformFee || Number((subtotal * 0.1).toFixed(2));
      const businessPayable = Number((subtotal - platformFee).toFixed(2));
      newLedgers = [
        {
          id: `led-${order.id}-pay`,
          transactionId: order.id,
          entityType: 'ORDER',
          currency: order.currency || 'ZAR',
          amount: order.totalAmount,
          type: 'CUSTOMER_PAYMENT',
          status: 'CLEARED',
          description: `Customer payment received for Order ${order.orderNumber || order.id}`,
          customerId: order.customerId,
          businessId: order.restaurantId || order.shopId,
          businessName: order.restaurantName || order.shopName || 'EABAY Merchant',
          createdAt: order.createdAt || Date.now()
        },
        {
          id: `led-${order.id}-sale`,
          transactionId: order.id,
          entityType: 'ORDER',
          currency: order.currency || 'ZAR',
          amount: -businessPayable,
          type: 'BUSINESS_SALE',
          status: 'CLEARED',
          description: `Net merchant payable for Order ${order.orderNumber || order.id}`,
          businessId: order.restaurantId || order.shopId,
          businessName: order.restaurantName || order.shopName || 'EABAY Merchant',
          createdAt: order.createdAt || Date.now()
        },
        {
          id: `led-${order.id}-fee`,
          transactionId: order.id,
          entityType: 'ORDER',
          currency: order.currency || 'ZAR',
          amount: platformFee,
          type: 'PLATFORM_FEE',
          status: 'CLEARED',
          description: `Platform commission on Order ${order.orderNumber || order.id}`,
          businessId: order.restaurantId || order.shopId,
          businessName: order.restaurantName || order.shopName || 'EABAY Merchant',
          createdAt: order.createdAt || Date.now()
        },
        ...newLedgers
      ];
    }

    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(order.id)) {
      setDoc(
        doc(db, 'orders', order.id),
        stripUndefinedFields({ ...order, customerId: order.customerId || auth.currentUser.uid }),
        { merge: true }
      ).catch(() => {});
    }

    const dedupedOrders = [
      order,
      ...state.orders.filter((o) => o.id !== order.id),
    ];
    const dedupedPayments = [
      newPayment,
      ...state.paymentRecords.filter((p) => p.id !== newPayment.id),
    ];
    const ledgerSeen = new Set<string>();
    const dedupedLedgers = newLedgers.filter((l) => {
      if (ledgerSeen.has(l.id)) return false;
      ledgerSeen.add(l.id);
      return true;
    });

    return {
      orders: dedupedOrders,
      paymentRecords: dedupedPayments,
      ledgerEntries: dedupedLedgers
    };
  }),
  upsertServerOrders: (serverOrders) => set((state) => {
    if (!Array.isArray(serverOrders) || serverOrders.length === 0) return {};
    const existingById = new Map<string, Order>(state.orders.map((o) => [o.id, o]));
    for (const srv of serverOrders) {
      if (!srv?.id) continue;
      const prev = existingById.get(srv.id);
      if (prev) {
        existingById.set(srv.id, {
          ...prev,
          ...srv,
          items: Array.isArray(srv.items) && srv.items.length > 0 ? srv.items : prev.items,
          orderNumber: prev.orderNumber || srv.orderNumber || `EAB-${srv.id.slice(-6).toUpperCase()}`,
          paymentStatus: srv.paymentStatus === 'PAID' || prev.paymentStatus === 'PAID' ? 'PAID' : (srv.paymentStatus || prev.paymentStatus),
        });
      } else {
        existingById.set(srv.id, {
          ...srv,
          orderNumber: srv.orderNumber || `EAB-${srv.id.slice(-6).toUpperCase()}`,
          items: Array.isArray(srv.items) ? srv.items : [],
        });
      }
    }
    const merged = Array.from(existingById.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return { orders: merged };
  }),
  updateOrderStatus: (id, status, cancellationReason, cancelledBy) => set((state) => {
    const isCancelling = status === 'CANCELLED';
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_STATUS',
      entityId: id,
      entityType: 'ORDER',
      performedBy: state.user?.uid || cancelledBy || 'SYSTEM',
      performedByName: state.user?.displayName || 'System',
      details: `Order status updated to ${status}${cancellationReason ? ` (Reason: ${cancellationReason})` : ''}`,
      timestamp: Date.now()
    };
    const patch = {
      status,
      ...(isCancelling ? {
        cancellationReason: cancellationReason || 'Order cancelled by merchant or customer request',
        cancelledBy: cancelledBy || 'SYSTEM',
        cancelledAt: Date.now()
      } : {})
    };
    setDoc(doc(db, 'orders', id), stripUndefinedFields(patch), { merge: true }).catch(() => {});
    return {
      orders: state.orders.map(o => o.id === id ? { 
        ...o, 
        ...patch
      } : o),
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),
  updateOrderPaymentStatus: (id, paymentStatus, rejectionReason) => set((state) => {
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_PAYMENT_STATUS',
      entityId: id,
      entityType: 'PAYMENT',
      performedBy: state.user?.uid || 'SYSTEM',
      performedByName: state.user?.displayName || 'System',
      details: `Order payment status updated to ${paymentStatus}${rejectionReason ? ` (Reason: ${rejectionReason})` : ''}`,
      timestamp: Date.now()
    };

    const financeStatus: FinancePaymentStatus = 
      paymentStatus === 'PAID' ? 'PAYMENT_VERIFIED' :
      paymentStatus === 'PAYMENT_REJECTED' ? 'PAYMENT_REJECTED' :
      paymentStatus === 'PAYMENT_SUBMITTED' ? 'PAYMENT_SUBMITTED' :
      paymentStatus === 'REFUNDED' ? 'REFUNDED' : 'PAYMENT_REQUIRED';

    let updatedLedger = [...state.ledgerEntries];
    if (paymentStatus === 'PAID') {
      const existingOrder = state.orders.find(o => o.id === id);
      if (existingOrder && existingOrder.paymentStatus !== 'PAID') {
        const subtotal = existingOrder.subtotal || existingOrder.totalAmount * 0.85;
        const platformFee = existingOrder.platformFee || Number((subtotal * 0.1).toFixed(2));
        const businessPayable = Number((subtotal - platformFee).toFixed(2));
        updatedLedger = [
          {
            id: `led-${id}-pay`,
            transactionId: id,
            entityType: 'ORDER',
            currency: existingOrder.currency || 'ZAR',
            amount: existingOrder.totalAmount,
            type: 'CUSTOMER_PAYMENT',
            status: 'CLEARED',
            description: `Customer payment confirmed for Order ${existingOrder.orderNumber || existingOrder.id}`,
            customerId: existingOrder.customerId,
            businessId: existingOrder.restaurantId || existingOrder.shopId,
            businessName: existingOrder.restaurantName || existingOrder.shopName || 'EABAY Merchant',
            createdAt: Date.now()
          },
          {
            id: `led-${id}-sale`,
            transactionId: id,
            entityType: 'ORDER',
            currency: existingOrder.currency || 'ZAR',
            amount: -businessPayable,
            type: 'BUSINESS_SALE',
            status: 'CLEARED',
            description: `Net merchant payable for Order ${existingOrder.orderNumber || existingOrder.id}`,
            businessId: existingOrder.restaurantId || existingOrder.shopId,
            businessName: existingOrder.restaurantName || existingOrder.shopName || 'EABAY Merchant',
            createdAt: Date.now()
          },
          {
            id: `led-${id}-fee`,
            transactionId: id,
            entityType: 'ORDER',
            currency: existingOrder.currency || 'ZAR',
            amount: platformFee,
            type: 'PLATFORM_FEE',
            status: 'CLEARED',
            description: `Platform commission on Order ${existingOrder.orderNumber || existingOrder.id}`,
            businessId: existingOrder.restaurantId || existingOrder.shopId,
            businessName: existingOrder.restaurantName || existingOrder.shopName || 'EABAY Merchant',
            createdAt: Date.now()
          },
          ...updatedLedger
        ];
      }
    }

    return {
      orders: state.orders.map(o => o.id === id ? { 
        ...o, 
        paymentStatus,
        ...(rejectionReason ? { rejectionReason } : {})
      } : o),
      paymentRecords: state.paymentRecords.map(p => p.orderId === id ? {
        ...p,
        status: financeStatus,
        ...(rejectionReason ? { rejectionReason } : {}),
        verifiedAt: paymentStatus === 'PAID' ? Date.now() : p.verifiedAt,
        verifiedBy: paymentStatus === 'PAID' ? (state.user?.displayName || 'Admin') : p.verifiedBy
      } : p),
      ledgerEntries: updatedLedger,
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  packages: DEMO_PACKAGES,
  addPackage: (pkg) => set((state) => ({ packages: [pkg, ...state.packages] })),
  updatePackageStatus: (id, status, context) => {
    const state = get();
    const pkg = state.packages.find(p => p.id === id);
    if (!pkg) {
      console.warn(`Package not found: ${id}`);
      return false;
    }

    const actorRole = state.user?.role ? state.user.role.toUpperCase() : 'SYSTEM';
    const transitionResult = courierService.transitionStatus(pkg, status, {
      actorId: state.user?.uid || 'SYSTEM',
      actorName: state.user?.displayName || 'System',
      actorRole,
      riderId: context?.riderId || (actorRole === 'RIDER' ? state.user?.uid : undefined),
      riderName: context?.riderName || (actorRole === 'RIDER' ? state.user?.displayName : undefined),
      ...context
    });

    if (!transitionResult.success) {
      console.warn(`Invalid package transition: ${transitionResult.error}`);
      return false;
    }

    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_STATUS',
      entityId: id,
      entityType: 'PACKAGE',
      performedBy: state.user?.uid || 'SYSTEM',
      performedByName: state.user?.displayName || 'System',
      details: `Package status updated to ${status}. (${transitionResult.event.title})`,
      timestamp: Date.now()
    };

    set({
      packages: state.packages.map(p => p.id === id ? transitionResult.package : p),
      auditLogs: [newLog, ...state.auditLogs]
    });
    return true;
  },

  auditLogs: [
    {
      id: 'AL-1001',
      action: 'APPROVE_RIDER',
      entityId: 'RIDER-4592',
      entityType: 'USER',
      performedBy: 'admin-01',
      performedByName: 'Admin Sarah',
      details: 'Approved rider background check and activated account.',
      timestamp: Date.now() - 3600000 * 2
    },
    {
      id: 'AL-1002',
      action: 'UPDATE_STATUS',
      entityId: 'HOTEL-8821',
      entityType: 'HOTEL',
      performedBy: 'admin-02',
      performedByName: 'Admin Mike',
      details: 'Updated hotel partner status from PENDING to APPROVED.',
      timestamp: Date.now() - 3600000 * 5
    },
    {
      id: 'AL-1003',
      action: 'REASSIGN_DELIVERY',
      entityId: 'PKG-7729',
      entityType: 'PACKAGE',
      performedBy: 'SYSTEM',
      performedByName: 'Auto-Dispatcher',
      details: 'Reassigned delivery due to rider timeout.',
      timestamp: Date.now() - 3600000 * 24
    }
  ],
  addAuditLog: (log) => set((state) => {
    const newLog: AuditLog = {
      ...log,
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: Date.now()
    };
    return { auditLogs: [newLog, ...state.auditLogs] };
  }),

  // ==========================================
  // P14 - HOTELS & ACCOMMODATION STATE
  // ==========================================
  hotels: DEMO_HOTELS,
  selectedHotelId: null,
  setSelectedHotelId: (id) => set({ selectedHotelId: id }),
  addHotel: (hotel) => set((state) => ({ hotels: [hotel, ...state.hotels] })),
  updateHotel: (id, updated, opts) => {
    set((state) => ({
      hotels: state.hotels.map(h => h.id === id ? { ...h, ...updated } : h)
    }));
    if (!opts?.skipRemoteWrite && auth.currentUser && isPersistableFirestoreId(id)) {
      setDoc(doc(db, 'hotels', id), stripUndefinedFields({ ...updated, id, updatedAt: Date.now() }), { merge: true }).catch((err) => {
        console.warn('Could not update hotel in Firestore:', err);
      });
    }
  },

  rooms: DEMO_ROOMS,
  addRoom: (room) => {
    set((state) => ({ rooms: [room, ...state.rooms] }));
    setDoc(doc(db, 'rooms', room.id), stripUndefinedFields({ ...room }), { merge: true }).catch(() => {});
  },
  updateRoom: (id, updated) => {
    set((state) => ({
      rooms: state.rooms.map(r => r.id === id ? { ...r, ...updated } : r)
    }));
    const current = get().rooms.find(r => r.id === id);
    if (current) {
      setDoc(doc(db, 'rooms', id), stripUndefinedFields({ ...current }), { merge: true }).catch(() => {});
    }
  },
  deleteRoom: (id) => {
    set((state) => ({
      rooms: state.rooms.filter(r => r.id !== id)
    }));
    deleteDoc(doc(db, 'rooms', id)).catch(() => {});
  },
  toggleRoomBlockedDate: (roomId, date) => {
    let nextRoom: Room | undefined;
    set((state) => ({
      rooms: state.rooms.map(r => {
        if (r.id !== roomId) return r;
        const currentBlocked = r.blockedDates || [];
        const exists = currentBlocked.includes(date);
        const updatedBlocked = exists
          ? currentBlocked.filter(d => d !== date)
          : [...currentBlocked, date].sort();
        nextRoom = { ...r, blockedDates: updatedBlocked };
        return nextRoom;
      })
    }));
    if (nextRoom) {
      setDoc(doc(db, 'rooms', roomId), stripUndefinedFields({ ...nextRoom }), { merge: true }).catch(() => {});
    }
  },

  hotelBookings: DEMO_HOTEL_BOOKINGS,
  addHotelBooking: (booking) => {
    set((state) => {
      const auditLog: AuditLog = {
        id: `AL-${Date.now()}`,
        action: 'ADD_ITEM',
        entityId: booking.id,
        entityType: 'HOTEL',
        performedBy: booking.customerId,
        performedByName: booking.customerName || 'Customer',
        details: `New hotel booking ${booking.id} created for ${booking.hotelName}. Status: ${booking.status}.`,
        timestamp: Date.now()
      };
      return {
        hotelBookings: [booking, ...state.hotelBookings],
        auditLogs: [auditLog, ...state.auditLogs]
      };
    });
    if (auth.currentUser && isPersistableFirestoreId(booking.id)) {
      setDoc(
        doc(db, 'hotelBookings', booking.id),
        stripUndefinedFields({ ...booking, customerId: booking.customerId || auth.currentUser.uid }),
        { merge: true }
      ).catch(() => {});
    }
  },

  updateHotelBookingStatus: (id, status, reason) => {
    let nextBooking: HotelBooking | undefined;
    set((state) => ({
      hotelBookings: state.hotelBookings.map(b => {
        if (b.id !== id) return b;
        nextBooking = {
          ...b,
          status,
          rejectionReason: reason || b.rejectionReason,
          updatedAt: Date.now()
        };
        return nextBooking;
      })
    }));
    if (nextBooking) {
      setDoc(doc(db, 'hotelBookings', id), stripUndefinedFields({ ...nextBooking }), { merge: true }).catch(() => {});
    }
  },

  updateHotelBookingPayment: (id, paymentStatus, reference) => {
    let nextBooking: HotelBooking | undefined;
    set((state) => ({
      hotelBookings: state.hotelBookings.map(b => {
        if (b.id !== id) return b;
        nextBooking = {
          ...b,
          paymentStatus,
          paymentReference: reference || b.paymentReference,
          updatedAt: Date.now()
        };
        return nextBooking;
      })
    }));
    if (nextBooking) {
      setDoc(doc(db, 'hotelBookings', id), stripUndefinedFields({ ...nextBooking }), { merge: true }).catch(() => {});
    }
  },

  cancelHotelBooking: (id, reason, cancelledBy = 'CUSTOMER') => {
    let success = false;
    let nextBooking: HotelBooking | undefined;
    set((state) => {
      const target = state.hotelBookings.find(b => b.id === id);
      if (!target || target.status === 'CANCELLED' || target.status === 'CHECKED_OUT') {
        return state;
      }
      success = true;
      const updatedBookings = state.hotelBookings.map(b => {
        if (b.id !== id) return b;
        nextBooking = {
          ...b,
          status: 'CANCELLED' as HotelBookingStatus,
          cancellationReason: reason,
          cancelledBy,
          cancelledAt: Date.now(),
          paymentStatus: b.paymentStatus === 'PAYMENT_VERIFIED' ? ('REFUNDED' as HotelPaymentStatus) : b.paymentStatus,
          updatedAt: Date.now()
        };
        return nextBooking;
      });
      return { hotelBookings: updatedBookings };
    });
    if (nextBooking) {
      setDoc(doc(db, 'hotelBookings', id), stripUndefinedFields({ ...nextBooking }), { merge: true }).catch(() => {});
    }
    return success;
  },

  hotelReviews: DEMO_HOTEL_REVIEWS,
  addHotelReview: (review) => set((state) => {
    const updatedReviews = [review, ...state.hotelReviews];
    // Recalculate hotel rating and review count
    const hotelRevs = updatedReviews.filter(r => r.hotelId === review.hotelId);
    const avgRating = Number((hotelRevs.reduce((acc, r) => acc + r.rating, 0) / hotelRevs.length).toFixed(1));
    const updatedHotels = state.hotels.map(h => {
      if (h.id === review.hotelId) {
        return {
          ...h,
          rating: avgRating,
          reviewCount: hotelRevs.length
        };
      }
      return h;
    });
    return {
      hotelReviews: updatedReviews,
      hotels: updatedHotels
    };
  }),

  replyHotelReview: (reviewId, replyComment) => set((state) => ({
    hotelReviews: state.hotelReviews.map(r => {
      if (r.id !== reviewId) return r;
      return {
        ...r,
        reply: {
          comment: replyComment,
          createdAt: Date.now()
        }
      };
    })
  })),

  hotelPromotions: DEMO_HOTEL_PROMOTIONS,
  addHotelPromotion: (promo) => set((state) => ({
    hotelPromotions: [promo, ...state.hotelPromotions]
  })),
  updateHotelPromotion: (id, updated) => set((state) => ({
    hotelPromotions: state.hotelPromotions.map(p => p.id === id ? { ...p, ...updated } : p)
  })),
  deleteHotelPromotion: (id) => set((state) => ({
    hotelPromotions: state.hotelPromotions.filter(p => p.id !== id)
  })),

  hotelSettlements: DEMO_HOTEL_SETTLEMENTS,
  addHotelSettlement: (settlement) => set((state) => ({
    hotelSettlements: [settlement, ...state.hotelSettlements]
  })),

  hotelFavorites: ['htl-001'],
  toggleHotelFavorite: (hotelId) => set((state) => {
    const exists = state.hotelFavorites.includes(hotelId);
    return {
      hotelFavorites: exists
        ? state.hotelFavorites.filter(id => id !== hotelId)
        : [...state.hotelFavorites, hotelId]
    };
  }),

  // Hotel Search Defaults
  hotelSearchDestination: '',
  setHotelSearchDestination: (dest) => set({ hotelSearchDestination: dest }),
  hotelCheckIn: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
  setHotelCheckIn: (date) => set({ hotelCheckIn: date }),
  hotelCheckOut: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
  setHotelCheckOut: (date) => set({ hotelCheckOut: date }),
  hotelGuests: { adults: 2, children: 0 },
  setHotelGuests: (guests) => set({ hotelGuests: guests }),
  hotelRoomsCount: 1,
  setHotelRoomsCount: (count) => set({ hotelRoomsCount: count }),

  // ==========================================
  // JOBS SYSTEM IMPLEMENTATION
  // ==========================================
  jobs: DEMO_JOBS,
  addJob: (job) => set((state) => ({ jobs: [job, ...state.jobs] })),
  updateJob: (id, updates) => set((state) => ({
    jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...updates, updatedAt: Date.now() } : j))
  })),
  deleteJob: (id) => set((state) => ({
    jobs: state.jobs.filter((j) => j.id !== id)
  })),

  employerProfiles: DEMO_EMPLOYERS,
  currentEmployer: DEMO_EMPLOYERS[0], // Default active session as PixelMotion Studios
  setCurrentEmployer: (emp) => set({ currentEmployer: emp }),
  registerEmployer: (profile) => set((state) => ({
    employerProfiles: [...state.employerProfiles, profile],
    currentEmployer: profile
  })),
  updateEmployerProfile: (id, updates) => set((state) => ({
    employerProfiles: state.employerProfiles.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    currentEmployer: state.currentEmployer?.id === id ? { ...state.currentEmployer, ...updates } : state.currentEmployer
  })),

  jobApplications: DEMO_JOB_APPLICATIONS,
  submitJobApplication: (application) => set((state) => ({
    jobApplications: [application, ...state.jobApplications]
  })),
  updateJobApplicationStatus: (id, status, employerNotes) => set((state) => ({
    jobApplications: state.jobApplications.map((app) =>
      app.id === id
        ? {
            ...app,
            status,
            ...(employerNotes !== undefined ? { employerNotes } : {}),
            updatedAt: Date.now()
          }
        : app
    )
  })),
  withdrawJobApplication: (id) => set((state) => ({
    jobApplications: state.jobApplications.filter((a) => a.id !== id)
  })),

  savedJobIds: ['job-001', 'job-003'],
  toggleSaveJob: (jobId) => set((state) => {
    const isSaved = state.savedJobIds.includes(jobId);
    return {
      savedJobIds: isSaved
        ? state.savedJobIds.filter((id) => id !== jobId)
        : [...state.savedJobIds, jobId]
    };
  }),

  jobSeekerProfiles: DEMO_JOB_SEEKER_PROFILES,
  currentJobSeekerProfile: DEMO_JOB_SEEKER_PROFILES[0],
  updateJobSeekerProfile: (updates) => set((state) => {
    const current = state.currentJobSeekerProfile;
    if (!current) return state;
    const updatedProfile = { ...current, ...updates, updatedAt: Date.now() };
    return {
      currentJobSeekerProfile: updatedProfile,
      jobSeekerProfiles: state.jobSeekerProfiles.map((p) => (p.id === current.id ? updatedProfile : p))
    };
  }),

  jobAlerts: DEMO_JOB_ALERTS,
  addJobAlert: (alert) => set((state) => ({
    jobAlerts: [alert, ...state.jobAlerts]
  })),
  deleteJobAlert: (id) => set((state) => ({
    jobAlerts: state.jobAlerts.filter((a) => a.id !== id)
  })),

  jobMessages: DEMO_JOB_MESSAGES,
  sendJobMessage: (msg) => set((state) => ({
    jobMessages: [...state.jobMessages, msg]
  })),
  markJobMessageRead: (id) => set((state) => ({
    jobMessages: state.jobMessages.map((m) => (m.id === id ? { ...m, read: true } : m))
  })),

  // P21 Finance, Ledger, Settlements, Refunds & Reconciliation
  adminRole: 'VIEWER',
  setAdminRole: (role) => set({ adminRole: role }),
  isAdminVerified: false,
  adminPermissions: null,
  setAdminVerification: (verified, role = 'VIEWER', permissions = null) => set((state) => ({
    isAdminVerified: verified,
    adminRole: (verified ? role : 'VIEWER') as AdminRole,
    adminPermissions: verified ? permissions : null,
    user: state.user
      ? (verified
          ? state.user
          : (state.user.role === 'admin' ? { ...state.user, role: 'customer' as const } : state.user))
      : null,
  })),

  paymentRecords: DEMO_ORDERS.map((o) => ({
    id: `pay-${o.id}`,
    orderId: o.id,
    orderNumber: o.orderNumber,
    customerId: o.customerId,
    customerName: o.customerName || 'Customer',
    customerPhone: o.customerPhone,
    businessId: o.restaurantId || (o as any).shopId || 'rest-001',
    businessName: o.restaurantName || (o as any).shopName || 'EABAY Merchant',
    businessType: (o.orderCategory === 'GROCERY' ? 'GROCERY' : (o.restaurantId ? 'RESTAURANT' : 'SHOP')) as any,
    providerId: (o.paymentMethod || '').toLowerCase().includes('cash') ? 'cash_on_delivery' : 'manual_bank_transfer',
    providerName: o.paymentMethod || 'Manual Payment',
    method: (o.paymentMethod || '').toUpperCase().includes('CASH') ? 'CASH' : 'BANK_TRANSFER',
    countryCode: o.deliveryAddress?.countryCode || 'ZA',
    currency: o.currency || 'ZAR',
    amount: o.totalAmount,
    status: o.paymentStatus === 'PAID' ? 'PAYMENT_VERIFIED' : (o.paymentStatus === 'PAYMENT_REJECTED' ? 'PAYMENT_REJECTED' : 'PAYMENT_SUBMITTED'),
    reference: o.paymentReference || o.orderNumber || `REF-${o.id}`,
    proofUrl: o.paymentProofUrl || undefined,
    createdAt: o.createdAt || Date.now(),
    verifiedAt: o.paymentStatus === 'PAID' ? (o.createdAt || Date.now()) : undefined,
    verifiedBy: o.paymentStatus === 'PAID' ? 'System' : undefined
  })),

  addPaymentRecord: (payment) => set((state) => {
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'CREATE',
      entityId: payment.id,
      entityType: 'PAYMENT',
      performedBy: state.user?.uid || 'SYSTEM',
      performedByName: state.user?.displayName || 'System',
      details: `Payment recorded: ${payment.currency} ${payment.amount} via ${payment.method} (${payment.status})`,
      timestamp: Date.now()
    };
    return {
      paymentRecords: [payment, ...state.paymentRecords],
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  updatePaymentStatus: (id, status, rejectionReason, verifiedBy) => set((state) => {
    const payment = state.paymentRecords.find(p => p.id === id);
    if (!payment) return state;

    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_PAYMENT_STATUS',
      entityId: id,
      entityType: 'PAYMENT',
      performedBy: verifiedBy || state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Admin Verifier',
      details: `Payment status changed from ${payment.status} to ${status}${rejectionReason ? ` (Reason: ${rejectionReason})` : ''}`,
      timestamp: Date.now()
    };

    let newLedgers = [...state.ledgerEntries];
    if (status === 'PAYMENT_VERIFIED' && payment.status !== 'PAYMENT_VERIFIED') {
      const matchingOrder = state.orders.find(o => o.id === payment.orderId);
      const subtotal = matchingOrder?.subtotal || payment.amount * 0.85;
      const platformFee = matchingOrder?.platformFee || Number((subtotal * 0.1).toFixed(2));
      const businessPayable = Number((subtotal - platformFee).toFixed(2));

      newLedgers = [
        {
          id: `led-${payment.id}-pay`,
          transactionId: payment.orderId,
          entityType: 'ORDER',
          currency: payment.currency,
          amount: payment.amount,
          type: 'CUSTOMER_PAYMENT',
          status: 'CLEARED',
          description: `Customer payment verified for Order ${payment.orderNumber || payment.orderId}`,
          customerId: payment.customerId,
          businessId: payment.businessId,
          businessName: payment.businessName || 'EABAY Merchant',
          createdAt: Date.now()
        },
        {
          id: `led-${payment.id}-sale`,
          transactionId: payment.orderId,
          entityType: 'ORDER',
          currency: payment.currency,
          amount: -businessPayable,
          type: 'BUSINESS_SALE',
          status: 'CLEARED',
          description: `Net merchant payable for Order ${payment.orderNumber || payment.orderId}`,
          businessId: payment.businessId,
          businessName: payment.businessName || 'EABAY Merchant',
          createdAt: Date.now()
        },
        {
          id: `led-${payment.id}-fee`,
          transactionId: payment.orderId,
          entityType: 'ORDER',
          currency: payment.currency,
          amount: platformFee,
          type: 'PLATFORM_FEE',
          status: 'CLEARED',
          description: `Platform commission (10%) on Order ${payment.orderNumber || payment.orderId}`,
          businessId: payment.businessId,
          businessName: payment.businessName || 'EABAY Merchant',
          createdAt: Date.now()
        },
        ...newLedgers
      ];
    }

    return {
      paymentRecords: state.paymentRecords.map(p => p.id === id ? {
        ...p,
        status,
        ...(rejectionReason ? { rejectionReason } : {}),
        verifiedAt: status === 'PAYMENT_VERIFIED' ? Date.now() : p.verifiedAt,
        verifiedBy: status === 'PAYMENT_VERIFIED' ? (verifiedBy || state.user?.displayName || 'Admin') : p.verifiedBy
      } : p),
      orders: state.orders.map(o => o.id === payment.orderId ? {
        ...o,
        paymentStatus: status === 'PAYMENT_VERIFIED' ? 'PAID' : (status === 'PAYMENT_REJECTED' ? 'PAYMENT_REJECTED' : o.paymentStatus)
      } : o),
      ledgerEntries: newLedgers,
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  paymentProviders: [],
  updatePaymentProvider: (id, updates) => set((state) => {
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE',
      entityId: id,
      entityType: 'PAYMENT',
      performedBy: state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Admin',
      details: `Payment Provider updated: ${id}`,
      timestamp: Date.now()
    };
    return {
      paymentProviders: state.paymentProviders.map(p => p.id === id ? { ...p, ...updates } : p),
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  ledgerEntries: DEMO_ORDERS.filter(o => o.paymentStatus === 'PAID').flatMap((o) => {
    const subtotal = o.subtotal || o.totalAmount * 0.85;
    const platformFee = o.platformFee || Number((subtotal * 0.1).toFixed(2));
    const businessPayable = Number((subtotal - platformFee).toFixed(2));
    const merchantName = o.restaurantName || (o as any).shopName || 'EABAY Merchant';
    return [
      {
        id: `led-${o.id}-pay`,
        transactionId: o.id,
        entityType: 'ORDER' as const,
        currency: o.currency || 'ZAR',
        amount: o.totalAmount,
        type: 'CUSTOMER_PAYMENT' as const,
        status: 'CLEARED' as const,
        description: `Customer payment received for Order ${o.orderNumber || o.id}`,
        customerId: o.customerId,
        businessId: o.restaurantId || (o as any).shopId,
        businessName: merchantName,
        createdAt: o.createdAt || Date.now()
      },
      {
        id: `led-${o.id}-sale`,
        transactionId: o.id,
        entityType: 'ORDER' as const,
        currency: o.currency || 'ZAR',
        amount: -businessPayable,
        type: 'BUSINESS_SALE' as const,
        status: 'CLEARED' as const,
        description: `Net merchant payable for Order ${o.orderNumber || o.id}`,
        businessId: o.restaurantId || (o as any).shopId,
        businessName: merchantName,
        createdAt: o.createdAt || Date.now()
      },
      {
        id: `led-${o.id}-fee`,
        transactionId: o.id,
        entityType: 'ORDER' as const,
        currency: o.currency || 'ZAR',
        amount: platformFee,
        type: 'PLATFORM_FEE' as const,
        status: 'CLEARED' as const,
        description: `Platform commission on Order ${o.orderNumber || o.id}`,
        businessId: o.restaurantId || (o as any).shopId,
        businessName: merchantName,
        createdAt: o.createdAt || Date.now()
      }
    ];
  }),

  addLedgerEntry: (entry) => set((state) => ({
    ledgerEntries: [
      {
        ...entry,
        id: `led-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        createdAt: Date.now()
      },
      ...state.ledgerEntries
    ]
  })),

  settlementRecords: [
    {
      id: 'set-rec-001',
      settlementNumber: 'SET-2026-00001',
      businessId: 'rest-001',
      businessName: 'Addis Spice Kitchen',
      businessType: 'RESTAURANT',
      periodStart: Date.now() - (14 * 24 * 60 * 60 * 1000),
      periodEnd: Date.now() - (7 * 24 * 60 * 60 * 1000),
      currency: 'ZAR',
      grossSales: 1250.00,
      refunds: 0,
      platformFees: 125.00,
      otherAdjustments: 0,
      netAmount: 1125.00,
      payoutMethod: 'BANK_TRANSFER',
      bankDetails: {
        bankName: 'Standard Bank',
        accountNumber: '••••••••4829',
        accountHolder: 'Addis Spice Kitchen (Pty) Ltd',
        branchCode: '051001'
      },
      status: 'PAID',
      createdAt: Date.now() - (7 * 24 * 60 * 60 * 1000),
      processedAt: Date.now() - (6 * 24 * 60 * 60 * 1000),
      processedBy: 'Super Admin',
      referenceNumber: 'PAY-SB-99482'
    },
    {
      id: 'set-rec-002',
      settlementNumber: 'SET-2026-00002',
      businessId: 'shop-001',
      businessName: 'Lalibela Artisan Coffee & Spices',
      businessType: 'SHOP',
      periodStart: Date.now() - (7 * 24 * 60 * 60 * 1000),
      periodEnd: Date.now(),
      currency: 'ZAR',
      grossSales: 890.00,
      refunds: 0,
      platformFees: 71.20,
      otherAdjustments: 0,
      netAmount: 818.80,
      payoutMethod: 'BANK_TRANSFER',
      bankDetails: {
        bankName: 'First National Bank',
        accountNumber: '••••••••1102',
        accountHolder: 'Lalibela Coffee Roasters',
        branchCode: '250655'
      },
      status: 'PENDING',
      createdAt: Date.now() - (1 * 24 * 60 * 60 * 1000)
    }
  ],
  createSettlement: (settlement) => set((state) => {
    const id = `set-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const settlementNumber = `SET-${new Date().getFullYear()}-${String(state.settlementRecords.length + 1).padStart(5, '0')}`;
    const newSettlement: SettlementRecord = {
      ...settlement,
      id,
      settlementNumber,
      createdAt: Date.now()
    };
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'CREATE',
      entityId: id,
      entityType: 'PAYMENT',
      performedBy: state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Finance Admin',
      details: `Settlement created: ${settlementNumber} for ${settlement.businessName} (${settlement.currency} ${settlement.netAmount})`,
      timestamp: Date.now()
    };
    return {
      settlementRecords: [newSettlement, ...state.settlementRecords],
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  updateSettlementStatus: (id, status, failureReason, referenceNumber) => set((state) => {
    const settlement = state.settlementRecords.find(s => s.id === id);
    if (!settlement) return state;

    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_STATUS',
      entityId: id,
      entityType: 'PAYMENT',
      performedBy: state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Finance Admin',
      details: `Settlement ${settlement.settlementNumber} status updated to ${status}${failureReason ? ` (Reason: ${failureReason})` : ''}`,
      timestamp: Date.now()
    };

    let updatedLedger = [...state.ledgerEntries];
    if (status === 'PAID' && settlement.status !== 'PAID') {
      updatedLedger = [
        {
          id: `led-set-${id}`,
          transactionId: id,
          entityType: 'SETTLEMENT',
          currency: settlement.currency,
          amount: settlement.netAmount,
          type: 'SETTLEMENT',
          status: 'CLEARED',
          description: `Settlement payout completed for ${settlement.businessName} (#${settlement.settlementNumber})`,
          businessId: settlement.businessId,
          businessName: settlement.businessName,
          createdAt: Date.now()
        },
        ...updatedLedger
      ];
    }

    return {
      settlementRecords: state.settlementRecords.map(s => s.id === id ? {
        ...s,
        status,
        ...(failureReason ? { failureReason } : {}),
        ...(referenceNumber ? { referenceNumber } : {}),
        processedAt: ['PAID', 'FAILED', 'CANCELLED'].includes(status) ? Date.now() : s.processedAt,
        processedBy: state.user?.displayName || 'Finance Admin'
      } : s),
      ledgerEntries: updatedLedger,
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  riderEarnings: [],

  refundRecords: [
    {
      id: 'ref-001',
      refundNumber: 'RFD-2026-00001',
      orderId: 'ord-m5',
      orderNumber: 'EAB-2026-002910',
      paymentId: 'pay-ord-m5',
      customerId: 'cust-105',
      customerName: 'Ephraim Bekele',
      businessId: 'shop-001',
      businessName: 'Lalibela Artisan Coffee & Spices',
      currency: 'USD',
      eligiblePaidAmount: 29.00,
      requestedAmount: 29.00,
      reason: 'Wrong size ordered - Jebena Coffee Pot',
      status: 'UNDER_REVIEW',
      createdAt: Date.now() - 86400000 * 2
    }
  ],
  requestRefund: (refund) => set((state) => {
    const id = `ref-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    const refundNumber = `RFD-${new Date().getFullYear()}-${String(state.refundRecords.length + 1).padStart(5, '0')}`;
    const newRefund: RefundRecord = {
      ...refund,
      id,
      refundNumber,
      eligiblePaidAmount: refund.eligiblePaidAmount ?? refund.requestedAmount,
      createdAt: Date.now()
    };
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'CREATE',
      entityId: id,
      entityType: 'RETURN',
      performedBy: state.user?.uid || 'CUSTOMER',
      performedByName: state.user?.displayName || refund.customerName,
      details: `Refund requested: ${refundNumber} for Order ${refund.orderId} (${refund.currency} ${refund.requestedAmount})`,
      timestamp: Date.now()
    };
    return {
      refundRecords: [newRefund, ...state.refundRecords],
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  updateRefundStatus: (id, status, rejectionReason, approvedAmount) => set((state) => {
    const refund = state.refundRecords.find(r => r.id === id);
    if (!refund) return state;

    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_STATUS',
      entityId: id,
      entityType: 'RETURN',
      performedBy: state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Finance Admin',
      details: `Refund ${refund.refundNumber} status updated to ${status}${rejectionReason ? ` (Reason: ${rejectionReason})` : ''}`,
      timestamp: Date.now()
    };

    let updatedLedger = [...state.ledgerEntries];
    if (status === 'REFUNDED' && refund.status !== 'REFUNDED') {
      const finalAmount = approvedAmount || refund.requestedAmount;
      updatedLedger = [
        {
          id: `led-ref-${id}`,
          transactionId: refund.orderId,
          entityType: 'REFUND',
          currency: refund.currency,
          amount: -finalAmount,
          type: 'REFUND',
          status: 'CLEARED',
          description: `Customer refund confirmed for Order ${refund.orderId} (#${refund.refundNumber})`,
          customerId: refund.customerId,
          businessId: refund.businessId,
          isReversal: true,
          reversalOfId: refund.paymentId,
          createdAt: Date.now()
        },
        ...updatedLedger
      ];
    }

    return {
      refundRecords: state.refundRecords.map(r => r.id === id ? {
        ...r,
        status,
        ...(rejectionReason ? { rejectionReason } : {}),
        approvedAmount: approvedAmount !== undefined ? approvedAmount : r.approvedAmount,
        processedAt: ['REFUNDED', 'REJECTED', 'FAILED'].includes(status) ? Date.now() : r.processedAt,
        processedBy: state.user?.displayName || 'Finance Admin'
      } : r),
      ledgerEntries: updatedLedger,
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  platformFeeConfigs: [],
  updatePlatformFeeConfig: (id, updates) => set((state) => {
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE',
      entityId: id,
      entityType: 'PAYMENT',
      performedBy: state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Admin',
      details: `Platform fee configuration changed: ${id}`,
      timestamp: Date.now()
    };
    return {
      platformFeeConfigs: state.platformFeeConfigs.map(c => c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c),
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  reconciliationIssues: [],
  resolveReconciliationIssue: (id, resolutionNotes) => set((state) => {
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_STATUS',
      entityId: id,
      entityType: 'PAYMENT',
      performedBy: state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Finance Auditor',
      details: `Reconciliation issue resolved: ${id}. Notes: ${resolutionNotes}`,
      timestamp: Date.now()
    };
    return {
      reconciliationIssues: state.reconciliationIssues.map(issue => issue.id === id ? {
        ...issue,
        status: 'RESOLVED',
        resolutionNotes,
        resolvedAt: Date.now()
      } : issue),
      auditLogs: [newLog, ...state.auditLogs]
    };
  }),

  runReconciliation: () => set((state) => {
    const detectedIssues = runReconciliationAudit(
      state.orders,
      state.paymentRecords,
      state.ledgerEntries,
      state.settlementRecords,
      state.refundRecords
    );
    return { reconciliationIssues: detectedIssues };
  }),

  updateBusinessStatus: (businessType, id, operationalStatus, verificationStatus) => set((state) => {
    const newLog: AuditLog = {
      id: `AL-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      action: 'UPDATE_STATUS',
      entityId: id,
      entityType: businessType === 'restaurant' ? 'RESTAURANT' : 'SHOP',
      performedBy: state.user?.uid || 'ADMIN',
      performedByName: state.user?.displayName || 'Operations Admin',
      details: `Business status updated to ${operationalStatus}, verification: ${verificationStatus}`,
      timestamp: Date.now()
    };
    if (businessType === 'restaurant') {
      return {
        restaurants: state.restaurants.map(r => r.id === id ? {
          ...r,
          status: verificationStatus as any,
          isOpen: operationalStatus === 'ACTIVE'
        } : r),
        auditLogs: [newLog, ...state.auditLogs]
      };
    } else if (businessType === 'shop') {
      return {
        shops: state.shops.map(s => s.id === id ? {
          ...s,
          status: verificationStatus as any,
          isOpen: operationalStatus === 'ACTIVE'
        } : s),
        auditLogs: [newLog, ...state.auditLogs]
      };
    }
    return { auditLogs: [newLog, ...state.auditLogs] };
  })
}));

