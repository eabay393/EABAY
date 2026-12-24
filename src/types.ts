export type UserRole = 'customer' | 'restaurant' | 'seller' | 'rider' | 'hotel' | 'service' | 'employer' | 'printing' | 'admin' | string;
export interface LocationData {
  country?: string;
  countryCode?: string;
  state?: string;
  region?: string;
  city: string;
  town?: string;
  district?: string;
  suburb?: string;
  address?: string;
  addressLine1?: string;
  buildingUnit?: string;
  zipCode?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  instructions?: string;
  coordinates?: { lat: number, lng: number };
  activeCountry?: string;
  activeRegion?: string;
  activeCity?: string;
  activeTown?: string;
  activeDistrict?: string;
  activeAddress?: string;
  activePostalCode?: string;
}

export interface CustomerAddress {
  id: string;
  userId: string;
  label: 'HOME' | 'WORK' | 'OTHER' | string;
  customLabel?: string;
  recipientName: string;
  phone: string;
  country: string;
  countryCode: string;
  region?: string;
  city: string;
  town?: string;
  district?: string;
  suburb?: string;
  street: string;
  buildingUnit?: string;
  postalCode?: string;
  instructions?: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
  createdAt: number;
  updatedAt?: number;
}

export type ServiceAreaType = 'CITY' | 'DISTRICT' | 'POSTAL_CODE' | 'RADIUS' | 'ZONE' | 'NATIONWIDE';

export interface ServiceArea {
  id: string;
  businessId: string;
  businessName?: string;
  businessType: 'RESTAURANT' | 'SHOP' | 'GROCERY' | 'HOTEL' | 'SERVICE' | 'PRINTING' | 'COURIER';
  areaType: ServiceAreaType;
  countryCode: string;
  region?: string;
  city?: string;
  town?: string;
  district?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
  deliveryFee?: number;
  estimatedDeliveryMin?: number;
  minOrderAmount?: number;
  isActive: boolean;
}

export interface AdministrativeHierarchy {
  regionLabel?: string;
  cityLabel?: string;
  townLabel?: string;
  districtLabel?: string;
}

export interface CountryDeliverySettings {
  baseDeliveryFee: number;
  perKmRate: number;
  minDeliveryFee: number;
  freeDeliveryThreshold?: number;
  defaultRadiusKm: number;
  currency: string;
  currencySymbol: string;
}

export interface CountrySupportContact {
  email: string;
  phone: string;
  whatsapp?: string;
  hours?: string;
  isGlobalFallback?: boolean;
}

export interface UserProfile {
  uid: string;
  id?: string;
  email: string;
  displayName: string;
  name?: string;
  username?: string;
  photoURL?: string;
  phone?: string;
  whatsapp?: string;
  country?: string;
  region?: string;
  city?: string;
  address?: string;
  accountType?: 'customer' | 'business' | string;
  role: UserRole;
  activeRole?: UserRole;
  roles?: UserRole[];
  status?: string;
  isVerified?: boolean;
  verificationStatus?: string;
  approvedAt?: number;
  reviewedAt?: number;
  reviewedBy?: string;
  reviewedByName?: string;
  rejectionReason?: string;
  driverVerified?: boolean;
  driverVerificationStatus?: string;
  businessType?: string;
  businessName?: string;
  businessId?: string;
  restaurantId?: string;
  shopId?: string;
  hotelId?: string;
  preferredLanguage?: string;
  profileCompleted?: boolean;
  createdAt: number;
}

export interface BusinessPaymentMethod {
  id?: string;
  name?: string;
  type?: string;
  isEnabled?: boolean;
  requiresProof?: boolean;
  providerId?: string;
  isActive?: boolean;
  accountHolder?: string;
  accountNumber?: string;
  bankName?: string;
  branchCode?: string;
  merchantId?: string;
  merchantKey?: string;
  instructions?: string;
  contactNumber?: string;
  whatsapp?: string;
}

export interface BusinessPaymentSettings {
  currency?: string;
  whatsapp?: string;
  email?: string;
  phone?: string;
  acceptCashOnDelivery?: boolean;
  acceptCardOnline?: boolean;
  acceptBankTransfer?: boolean;
  bankTransferDetails?: {
    bankName?: string;
    accountName?: string;
    accountNumber?: string;
    branch?: string;
  };
  acceptedMethods?: BusinessPaymentMethod[];
}

export interface RestaurantVerificationDoc {
  id: string;
  type: string;
  name: string;
  url?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: number;
}

export interface RestaurantSocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
  website?: string;
}

export interface Restaurant {
  id: string;
  slug?: string;
  ownerId: string;
  ownerName?: string;
  name: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  customerSupportWhatsapp?: string;
  orderWhatsapp?: string;
  website?: string;
  socialLinks?: RestaurantSocialLinks;
  description?: string;
  cuisine: string[];
  logoUrl?: string;
  coverUrl?: string;
  rating?: number;
  reviewCount?: number;
  deliveryFee: number;
  minOrder: number;
  deliveryRadius?: number; // in km
  deliveryTimeMin: number;
  deliveryTimeMax: number;
  isOpen: boolean;
  isPublished?: boolean;
  openingHours?: string;
  location: LocationData;
  country?: string;
  countryCode: string;
  region?: string;
  city?: string;
  paymentSettings?: BusinessPaymentSettings;
  createdAt?: number;
  status: 'APPLICATION_RECEIVED' | 'UNDER_REVIEW' | 'VERIFICATION_REQUIRED' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  hasDelivery?: boolean;
  hasTakeaway?: boolean;
  hasEatIn?: boolean;
  takeawayInstructions?: string;
  takeawayEstimatedPrepTime?: number;
  eatInInstructions?: string;
  eatInMaxGuests?: number;
  verificationDocuments?: RestaurantVerificationDoc[];
  businessCardUrl?: string;
  galleryImages?: string[];
}

export interface MenuOption {
  name: string;
  price: number;
}

export interface MenuOptionGroup {
  name: string;
  required: boolean;
  maxSelections?: number;
  options: MenuOption[];
}

export interface MenuAddon {
  id?: string;
  name: string;
  price: number;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  order: number;
  isHidden?: boolean;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export type FoodAvailability = 'AVAILABLE' | 'UNAVAILABLE' | 'OUT_OF_STOCK' | 'HIDDEN' | 'IN_STOCK';

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  ingredients?: string[];
  price: number;
  salePrice?: number;
  imageUrl?: string;
  category: string;
  categoryId?: string;
  isAvailable: boolean;
  availability?: FoodAvailability;
  stockQuantity?: number;
  lowStockThreshold?: number;
  prepTimeMinutes?: number;
  preparationTimeMinutes?: number;
  specialInstructionsAllowed?: boolean;
  isFeatured?: boolean;
  optionGroups?: MenuOptionGroup[];
  addons?: MenuAddon[];
  options?: any[];
  sku?: string;
  barcode?: string;
  qrCode?: string;
  isInventoryLinked?: boolean;
  lastScannedAt?: number;
}

export interface RestaurantReview {
  id: string;
  restaurantId: string;
  orderId?: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: number;
  reply?: {
    comment: string;
    createdAt: number;
  };
}

export interface RestaurantPromotion {
  id: string;
  restaurantId: string;
  code: string;
  title: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minOrder: number;
  minimumOrderAmount?: number;
  isActive: boolean;
  startDate?: string | number;
  endDate?: string | number;
}

export type Promotion = RestaurantPromotion;

export type SellingMode = 'UNIT' | 'WEIGHT' | 'VOLUME' | 'PACK' | 'PIECE' | 'BUNDLE' | 'BOX';
export type ProductUnit = 'ITEM' | 'G' | 'KG' | 'ML' | 'L' | 'PACK' | 'BOX' | 'OTHER';

export interface CartItemOption {
  groupName: string;
  optionName: string;
  price: number;
}

export interface CartItem {
  id: string; // unique cart item id
  menuItem?: MenuItem;
  product?: Product;
  itemType?: 'FOOD' | 'PRODUCT';
  restaurantId?: string;
  shopId?: string;
  shopName?: string;
  quantity: number;
  unitDisplay?: string;
  options?: CartItemOption[];
  selectedOptions?: { [groupName: string]: string };
  selectedAddons?: ProductAddon[];
  specialInstructions?: string;
  itemTotal: number;
}

// ==========================================
// P12 MARKETPLACE & SHOPS ENTITIES
// ==========================================

export type SellerStatus = 'APPLICATION_RECEIVED' | 'UNDER_REVIEW' | 'VERIFICATION_REQUIRED' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface ShopSocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
  website?: string;
}

export interface ShopVerificationDoc {
  id: string;
  type: string;
  name: string;
  url?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: number;
}

export type VerificationDocument = ShopVerificationDoc;

export interface Shop {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  logoUrl?: string;
  coverUrl?: string;
  galleryImages?: string[];
  email: string;
  phone: string;
  whatsapp?: string;
  website?: string;
  socialLinks?: ShopSocialLinks;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  town?: string;
  district?: string;
  address: string;
  description: string;
  category: string; // e.g., 'Groceries', 'Clothing', 'Coffee', 'Ethiopian Products', etc.
  status: SellerStatus;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  isPublished: boolean;
  openingHours?: string;
  deliveryFee: number;
  deliveryRadius?: number; // in km
  minOrder?: number;
  hasDelivery: boolean;
  hasPickup: boolean;
  pickupInstructions?: string;
  pickupEstimatedPrepTime?: number;
  isGroceryStore?: boolean;
  storeType?: 'GROCERY' | 'RETAIL' | 'SPECIALTY' | 'SUPERMARKET';
  verificationDocuments?: ShopVerificationDoc[];
  paymentSettings?: BusinessPaymentSettings;
  createdAt: number;
}

export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'HIDDEN' | 'OUT_OF_STOCK' | 'ARCHIVED';
export type InventoryStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'HIDDEN';

export interface ProductOptionValue {
  name: string;
  priceDelta?: number;
}

export interface ProductOptionGroup {
  name: string; // e.g. "Size", "Color", "Grind"
  values: ProductOptionValue[];
}

export interface ProductAddon {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  shopId: string;
  shopName: string;
  name: string;
  description: string;
  images: string[];
  category: string;
  price: number;
  salePrice?: number;
  currency?: string;
  stockQuantity: number;
  lowStockThreshold: number;
  sku?: string;
  weight?: string;
  size?: string;
  color?: string;
  sellingMode?: SellingMode;
  unit?: ProductUnit;
  unitValue?: number;
  unitDisplay?: string; // e.g. "1 kg", "500 g", "1 item", "1 L", "Pack of 6"
  isGrocery?: boolean;
  groceryCategory?: string;
  brand?: string;
  deliveryAvailable: boolean;
  pickupAvailable: boolean;
  options?: ProductOptionGroup[];
  addons?: ProductAddon[];
  status: ProductStatus;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  barcode?: string;
  qrCode?: string;
  isInventoryLinked?: boolean;
  lastScannedAt?: number;
  createdAt: number;
  updatedAt?: number;
}

export interface ProductCategory {
  id: string;
  shopId?: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  order: number;
  isActive: boolean;
}

export interface GroceryCategory {
  id: string;
  name: string;
  slug: string;
  iconName?: string;
  description?: string;
  imageUrl?: string;
  order: number;
  isActive: boolean;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName?: string;
  shopId: string;
  orderId: string;
  orderNumber?: string;
  customerId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: number;
  isModerated?: boolean;
  reply?: {
    comment: string;
    createdAt: number;
  };
}

export type ReturnStatus = 'REQUESTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'RETURN_IN_PROGRESS' | 'RETURNED' | 'REFUND_PROCESSING' | 'REFUNDED';

export interface ProductReturn {
  id: string;
  returnNumber: string;
  orderId: string;
  orderNumber: string;
  shopId: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  quantity?: number;
  productName?: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    reason: string;
  }[];
  reason: string;
  detailedReason?: string;
  proofImageUrl?: string;
  status: ReturnStatus;
  refundAmount: number;
  sellerNotes?: string;
  sellerNote?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface SellerSettlement {
  id: string;
  shopId: string;
  shopName?: string;
  amount: number;
  commissionFee?: number;
  netPayout?: number;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    accountHolder?: string;
  };
  periodStart?: number;
  periodEnd?: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REJECTED';
  payoutMethod?: string;
  referenceNumber?: string;
  requestedAt?: number;
  processedAt?: number;
  createdAt?: number;
}

export type OrderType = 'DELIVERY' | 'TAKEAWAY' | 'EAT_IN' | 'PICKUP';

export type OrderStatus = 'NEW' | 'ACCEPTED' | 'PREPARING' | 'PROCESSING' | 'READY_FOR_PICKUP' | 'RIDER_ASSIGNED' | 'PICKED_UP' | 'ON_THE_WAY' | 'DELIVERED' | 'CANCELLED';

export interface Order {
  id: string;
  orderNumber: string; // EAB-2026-000001
  customerId: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  restaurantId?: string;
  restaurantName?: string;
  shopId?: string;
  shopName?: string;
  merchantOwnerId?: string;
  orderCategory?: 'FOOD' | 'GROCERY' | 'MARKETPLACE' | 'SHOP';
  status: OrderStatus;
  orderType: OrderType;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  discount: number;
  totalAmount: number;
  total?: number;
  currency: string;
  deliveryAddress?: LocationData;
  deliveryInstructions?: string;
  pickupTime?: string;
  takeawayInstructions?: string;
  eatInDate?: string;
  eatInTime?: string;
  eatInGuests?: number;
  eatInTableRequest?: string;
  paymentMethod: string;
  paymentStatus:
    | 'PENDING'
    | 'AWAITING_PAYMENT'
    | 'PAYMENT_REQUIRED'
    | 'PENDING_COD'
    | 'PAYMENT_SUBMITTED'
    | 'PAYMENT_REFERENCE_SUBMITTED'
    | 'AWAITING_SELLER_VERIFICATION'
    | 'PAID'
    | 'PAYMENT_CONFIRMED'
    | 'FAILED'
    | 'VERIFIED'
    | 'PAYMENT_VERIFIED'
    | 'PAYMENT_REJECTED'
    | 'REFUND_REQUIRED'
    | 'REFUNDED';
  paymentReference?: string;
  paymentProofUrl?: string;
  rejectionReason?: string;
  cancellationReason?: string;
  cancelledBy?: string;
  cancelledAt?: number;
  returnStatus?: ReturnStatus;
  createdAt: number;
  isScheduled?: boolean;
  courierId?: string;
  courierName?: string;
  courierPhone?: string;
  courierVehicle?: string;
  courierRating?: number;
  courierLocation?: { lat: number; lng: number };
  courierProgress?: number; // 0 - 100
  estimatedArrivalMinutes?: number;
}

export interface AppCountryConfig {
  code: string;
  iso3?: string;
  name: string;
  flag?: string;
  currencyCode: string;
  currencySymbol: string;
  phoneCode: string;
  timezone?: string;
  supportedLanguages?: string[];
  isEnabled?: boolean;
  adminHierarchy?: AdministrativeHierarchy;
  regions: string[];
  majorCities: string[];
  hierarchy?: {
    region: string;
    cities: {
      name: string;
      towns?: string[];
      districts?: string[];
      postalCodes?: string[];
      coordinates?: { lat: number; lng: number };
    }[];
  }[];
  deliverySettings?: CountryDeliverySettings;
  supportContact?: CountrySupportContact;
  paymentMethodIds?: string[];
}

// P7 Entities

// Package Delivery
export type PackageStatus = 'CREATED' | 'PICKUP_SCHEDULED' | 'RIDER_ASSIGNED' | 'PICKED_UP' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED' | 'FAILED';

export interface PackageTrackingEvent {
  id: string;
  packageId: string;
  status: PackageStatus;
  title: string;
  description: string;
  location?: string;
  timestamp: number;
  actorId?: string;
  actorName?: string;
  actorRole?: 'CUSTOMER' | 'RIDER' | 'ADMIN' | 'SYSTEM';
}

export interface DeliveryProof {
  method: 'PIN' | 'OTP' | 'SIGNATURE' | 'PHOTO' | 'CUSTOMER_CONFIRMATION';
  code?: string;
  signatureUrl?: string;
  photoUrl?: string;
  recipientName?: string;
  notes?: string;
  verifiedAt: number;
}

export interface PackageOrder {
  id: string;
  trackingNumber: string;
  customerId: string;
  senderName: string;
  senderPhone: string;
  senderWhatsapp?: string;
  pickupAddress: LocationData;
  recipientName: string;
  recipientPhone: string;
  recipientWhatsapp?: string;
  destinationAddress: LocationData;
  packageType: string;
  description: string;
  weight: string;
  weightKg?: number;
  size: string;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  specialInstructions?: string;
  deliveryType: 'STANDARD' | 'EXPRESS' | 'SAME_DAY' | 'SCHEDULED' | string;
  status: PackageStatus;
  price: number;
  currency: string;
  createdAt: number;
  updatedAt?: number;
  riderId?: string;
  riderName?: string;
  riderPhone?: string;
  vehicleType?: string;
  assignedAt?: number;
  pickedUpAt?: number;
  deliveredAt?: number;
  cancelledAt?: number;
  cancellationReason?: string;
  failedAt?: number;
  failureReason?: string;
  estimatedDelivery?: string;
  proof?: DeliveryProof;
  trackingEvents?: PackageTrackingEvent[];
}

// Hotels
export type HotelStatus = 'APPLICATION_RECEIVED' | 'UNDER_REVIEW' | 'VERIFICATION_REQUIRED' | 'APPROVED' | 'REJECTED' | 'SUSPENDED' | 'PENDING';
export type HotelBookingStatus = 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED';
export type HotelPaymentStatus = 'PAYMENT_REQUIRED' | 'PAYMENT_SUBMITTED' | 'PAYMENT_VERIFIED' | 'PAYMENT_REJECTED' | 'REFUNDED';
export type HotelPaymentMethod = 'CARD' | 'BANK_TRANSFER' | 'PAY_AT_HOTEL' | 'TELEBIRR' | 'CBE_BIRR' | 'PAYFAST' | 'CASH';
export type HotelType = 'Hotel' | 'Resort' | 'Boutique Hotel' | 'Apartment' | 'Villa' | 'Lodge' | 'Guest House' | 'Hostel';
export type RoomType = 'Single' | 'Double' | 'Twin' | 'Family' | 'Suite' | 'Apartment' | 'Deluxe' | 'Villa' | 'Studio';
export type BedType = 'King Bed' | 'Queen Bed' | 'Twin Beds' | 'Single Bed' | 'Bunk Beds' | 'Double Bed';

export interface HotelVerificationDoc {
  id: string;
  type: string;
  name: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: number;
  url?: string;
}

export interface HotelDeal {
  title: string;
  discountPercentage: number;
  validUntil?: string;
  description?: string;
}

export interface Hotel {
  id: string;
  ownerId: string;
  ownerName?: string;
  name: string;
  hotelType?: HotelType | string;
  logoUrl?: string;
  coverUrl?: string;
  photos: string[];
  description: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  location: LocationData;
  countryCode?: string;
  rating: number;
  starRating?: number;
  reviewCount: number;
  amenities: string[];
  checkInTime?: string;
  checkOutTime?: string;
  cancellationPolicy?: string;
  houseRules?: string;
  startingPrice?: number;
  status: HotelStatus;
  verificationDocuments?: HotelVerificationDoc[];
  verificationDocs?: {
    businessReg?: string;
    tourismLicense?: string;
    taxId?: string;
  };
  operatingInfo?: {
    checkInTime?: string;
    checkOutTime?: string;
    reception24h?: boolean;
    quietHours?: string;
    houseRules?: string[];
  };
  contactDetails?: {
    phone?: string;
    email?: string;
    whatsapp?: string;
    website?: string;
  };
  settings?: {
    currency?: string;
    autoConfirmBookings?: boolean;
    defaultCancellationPolicy?: string;
  };
  paymentSettings?: BusinessPaymentSettings;
  deals?: HotelDeal[];
  featured?: boolean;
  createdAt?: number;
}

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  roomType?: RoomType | string;
  price: number;
  currency?: string;
  capacity: number;
  maxGuests?: number;
  numberOfBeds?: number;
  bedType?: BedType | string;
  photos: string[];
  description?: string;
  amenities: string[];
  isAvailable?: boolean;
  totalRooms?: number;
  rules?: string;
  cancellationPolicy?: string;
  cancellationDeadlineHours?: number;
  blockedDates?: string[];
}

export interface HotelBooking {
  id: string;
  hotelId: string;
  hotelName?: string;
  hotelCoverUrl?: string;
  hotelLocation?: LocationData;
  roomId: string;
  roomName?: string;
  roomType?: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  checkIn: string;
  checkOut: string;
  nights?: number;
  guests: number;
  adults?: number;
  children?: number;
  guestsDetails?: {
    adults: number;
    children: number;
  };
  roomsCount?: number;
  pricePerNight?: number;
  subtotal?: number;
  taxesAndFees?: number;
  discount?: number;
  totalAmount: number;
  currency: string;
  specialRequests?: string;
  cancellationPolicy?: string;
  cancellationDeadline?: number;
  status: HotelBookingStatus;
  paymentStatus?: HotelPaymentStatus;
  paymentMethod?: string;
  paymentReference?: string;
  paymentProofUrl?: string;
  cancellationReason?: string;
  cancelledAt?: number;
  cancelledBy?: 'CUSTOMER' | 'HOTEL' | 'ADMIN';
  rejectionReason?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface HotelReview {
  id: string;
  hotelId: string;
  roomId?: string;
  roomName?: string;
  bookingId?: string;
  customerId?: string;
  customerName?: string;
  userId?: string;
  userName?: string;
  rating: number;
  comment: string;
  stayDate?: string;
  createdAt: number;
  reply?: {
    comment: string;
    createdAt: number;
  };
}

export interface HotelPromotion {
  id: string;
  hotelId: string;
  title: string;
  code: string;
  discountPercentage: number;
  minNights?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface HotelSettlement {
  id: string;
  hotelId: string;
  period: string;
  grossBookings?: number;
  grossRevenue?: number;
  commission?: number;
  platformFee?: number;
  netPayout?: number;
  netAmount?: number;
  currency: string;
  status: 'PAID' | 'PENDING' | 'PROCESSING';
  payoutDate?: string;
  bankReference?: string;
}

// ==========================================
// P15 JOBS & EMPLOYMENT ENTITIES
// ==========================================

export type JobCategory =
  | 'Video Editing'
  | 'Design'
  | 'Technology'
  | 'Marketing'
  | 'Sales'
  | 'Hospitality'
  | 'Restaurant'
  | 'Delivery'
  | 'Driving'
  | 'Construction'
  | 'Cleaning'
  | 'Retail'
  | 'Healthcare'
  | 'Education'
  | 'Finance'
  | 'Administration'
  | 'Remote Work'
  | 'Other';

export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'TEMPORARY' | 'FREELANCE' | 'INTERNSHIP';
export type WorkplaceType = 'ON_SITE' | 'REMOTE' | 'HYBRID';
export type JobStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED';
export type EmployerStatus = 'APPLICATION_RECEIVED' | 'UNDER_REVIEW' | 'VERIFICATION_REQUIRED' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type JobApplicationStatus = 'APPLIED' | 'VIEWED' | 'SHORTLISTED' | 'INTERVIEW' | 'REJECTED' | 'HIRED';

export interface EmployerVerificationDoc {
  id: string;
  type: string;
  name?: string;
  fileName?: string;
  url?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: number;
}

export interface EmployerProfile {
  id: string;
  userId: string;
  contactName?: string;
  contactPerson?: string;
  companyName: string;
  logoUrl?: string;
  description?: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  location: LocationData;
  companySize?: string;
  industry?: string;
  status: EmployerStatus;
  verificationDocuments?: EmployerVerificationDoc[];
  createdAt: number;
  updatedAt?: number;
  featured?: boolean;
}

export interface Job {
  id: string;
  employerId: string;
  companyName: string;
  companyLogo?: string;
  companyDescription?: string;
  title: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  category: JobCategory | string;
  type: JobType;
  workplaceType: WorkplaceType;
  salaryMin?: number;
  salaryMax?: number;
  salaryPeriod?: 'HOUR' | 'MONTH' | 'YEAR';
  salaryRange?: string;
  currency?: string;
  hideSalary?: boolean;
  location: LocationData;
  isRemote?: boolean;
  benefits?: string[];
  applicationMethod?: 'INTERNAL' | 'EMAIL' | 'EXTERNAL_URL';
  contactEmail?: string;
  contactPhone?: string;
  status: JobStatus;
  featured?: boolean;
  closingDate?: string; // YYYY-MM-DD
  viewsCount?: number;
  applicantCount?: number;
  createdAt: number;
  updatedAt?: number;
}

export interface CandidateExperience {
  id: string;
  title: string;
  company: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  period?: string;
  current?: boolean;
  description?: string;
}

export interface CandidateEducation {
  id: string;
  degree: string;
  institution?: string;
  school?: string;
  startYear?: string;
  endYear?: string;
  year?: string;
  fieldOfStudy?: string;
}

export interface CandidateLanguage {
  language: string;
  proficiency: 'Basic' | 'Conversational' | 'Fluent' | 'Native';
}

export interface JobSeekerProfile {
  id: string;
  userId: string;
  fullName: string;
  profilePhoto?: string;
  professionalTitle: string;
  headline?: string;
  bio: string;
  skills: string[];
  experience: CandidateExperience[];
  education: CandidateEducation[];
  languages: CandidateLanguage[];
  location: LocationData;
  phone?: string;
  showPhone?: boolean;
  email: string;
  portfolioUrl?: string;
  linkedInUrl?: string;
  websiteUrl?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  resumeText?: string;
  updatedAt: number;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  employerId: string;
  companyName: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  resumeText?: string;
  coverLetter?: string;
  portfolioUrl?: string;
  additionalInfo?: string;
  status: JobApplicationStatus;
  employerNotes?: string; // Private internal notes, never visible to applicant
  appliedAt: number;
  updatedAt: number;
  interviewDate?: string;
  interviewNotes?: string;
}

export interface JobAlert {
  id: string;
  userId: string;
  title?: string;
  keyword?: string;
  keywords?: string;
  category?: string;
  location?: string;
  isRemote?: boolean;
  jobType?: string;
  frequency: 'INSTANT' | 'DAILY' | 'WEEKLY';
  active?: boolean;
  createdAt: number;
}

export interface JobMessage {
  id: string;
  conversationId?: string;
  jobId?: string;
  applicationId?: string;
  employerId?: string;
  jobSeekerId?: string;
  senderId: string;
  senderName: string;
  receiverId?: string;
  receiverName?: string;
  senderRole?: 'EMPLOYER' | 'JOB_SEEKER';
  content?: string;
  message?: string;
  createdAt?: number;
  timestamp?: number;
  read: boolean;
}

// Services
export interface ServiceProvider {
  id: string;
  ownerId: string;
  name: string;
  category: string;
  description: string;
  location: LocationData;
  rating: number;
  reviewCount: number;
  hourlyRate?: number;
  currency: string;
  status: 'APPROVED' | 'PENDING' | 'SUSPENDED';
}

// Delivery / Rider
export interface DeliveryInfo {
  id: string;
  type: 'ORDER' | 'PACKAGE';
  referenceId: string; // Order ID or Package ID
  pickupAddress: LocationData;
  dropoffAddress: LocationData;
  status: 'PENDING' | 'ACCEPTED' | 'AT_PICKUP' | 'PICKED_UP' | 'AT_DROPOFF' | 'DELIVERED';
  riderId?: string;
  distance?: number;
  payout: number;
  currency: string;
  createdAt: number;
}

// Audit Logs
export type AuditAction = 
  | 'LOGIN'
  | 'LOGOUT'
  | 'FAILED_LOGIN'
  | 'PASSWORD_CHANGE'
  | 'EMAIL_CHANGE'
  | 'PHONE_CHANGE'
  | 'ROLE_CHANGE'
  | 'BUSINESS_REGISTRATION'
  | 'VERIFICATION_SUBMISSION'
  | 'VERIFICATION_APPROVE'
  | 'VERIFICATION_REJECT'
  | 'VERIFICATION_REQUEST_DOCS'
  | 'VERIFICATION_SUSPEND'
  | 'VERIFICATION_RESTORE'
  | 'ACCOUNT_SUSPEND'
  | 'ACCOUNT_RESTORE'
  | 'ACCOUNT_DELETE'
  | 'PAYMENT_VERIFICATION'
  | 'REFUND_APPROVAL'
  | 'SETTLEMENT_CHANGE'
  | 'ADMIN_ACTION'
  | 'SECURITY_EVENT'
  | 'LOGOUT_OTHER_SESSIONS'
  | 'UPDATE_PRIVACY_SETTINGS'
  | 'UPDATE_STATUS' 
  | 'UPDATE_PAYMENT_STATUS' 
  | 'APPROVE_RIDER' 
  | 'REASSIGN_DELIVERY' 
  | 'SYSTEM_ALERT' 
  | 'CREATE' 
  | 'UPDATE' 
  | 'DELETE' 
  | 'ADD_ITEM'
  | string;

export type AuditEntityType = 
  | 'USER' 
  | 'ORDER' 
  | 'PACKAGE' 
  | 'HOTEL' 
  | 'SERVICE' 
  | 'RESTAURANT' 
  | 'PAYMENT' 
  | 'RETURN' 
  | 'SHOP' 
  | 'PRODUCT' 
  | 'NOTIFICATION'
  | 'RIDER'
  | 'SELLER'
  | 'EMPLOYER'
  | 'PRINTING'
  | 'SECURITY'
  | 'SYSTEM'
  | string;

export interface AuditLog {
  id: string;
  action: AuditAction;
  entityId: string;
  entityType: AuditEntityType;
  performedBy: string; // user ID or 'SYSTEM'
  performedByName: string;
  role?: string;
  target?: string;
  result?: 'SUCCESS' | 'FAILURE' | 'DENIED' | 'PENDING' | string;
  details: string;
  metadata?: Record<string, any>;
  timestamp: number;
}

// Business Verification
export interface BusinessVerificationDoc {
  id: string;
  fileId?: string;
  type: string;
  name: string;
  url?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: number;
}

export type OwnerIdType =
  | 'NATIONAL_ID'
  | 'PASSPORT'
  | 'GOV_ID'
  | 'RESIDENCE_PERMIT'
  | 'OTHER_GOV_ID';

export interface BusinessIdentityMetadata {
  idCountryOfIssue?: string;
  idType?: OwnerIdType | string;
  idNumber?: string;
  taxNumber?: string;
  businessRegistrationNumber?: string;
  supportingNotes?: string;
}

export interface BusinessVerificationRecord {
  id: string;
  businessId: string;
  businessType: 'RESTAURANT' | 'SELLER' | 'HOTEL' | 'SERVICE' | 'EMPLOYER' | 'PRINTING' | 'RIDER' | string;
  businessName: string;
  ownerId: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  registrationNumber: string;
  logoUrl?: string;
  coverUrl?: string;
  identity?: BusinessIdentityMetadata;
  status:
    | 'DRAFT'
    | 'PENDING_SUBMISSION'
    | 'PENDING_VERIFICATION'
    | 'APPLICATION_RECEIVED'
    | 'UNDER_REVIEW'
    | 'VERIFICATION_REQUIRED'
    | 'DOCUMENTS_REQUIRED'
    | 'APPROVED'
    | 'REJECTED'
    | 'SUSPENDED';
  rejectionReason?: string;
  notes?: string;
  submittedAt: number;
  reviewedAt?: number;
  reviewedBy?: string;
  reviewedByName?: string;
  approvedAt?: number;
  documents: BusinessVerificationDoc[];
}

// ==========================================
// P19 - EABAY NOTIFICATIONS & COMMUNICATION
// ==========================================

export type NotificationType =
  // Orders
  | 'ORDER_CREATED'
  | 'ORDER_ACCEPTED'
  | 'ORDER_PREPARING'
  | 'ORDER_READY'
  | 'RIDER_ASSIGNED'
  | 'ORDER_PICKED_UP'
  | 'ORDER_ON_THE_WAY'
  | 'ORDER_DELIVERED'
  | 'ORDER_CANCELLED'
  // Packages
  | 'PACKAGE_CREATED'
  | 'PACKAGE_PICKUP_SCHEDULED'
  | 'PACKAGE_RIDER_ASSIGNED'
  | 'PACKAGE_PICKED_UP'
  | 'PACKAGE_IN_TRANSIT'
  | 'PACKAGE_OUT_FOR_DELIVERY'
  | 'PACKAGE_DELIVERED'
  | 'PACKAGE_FAILED'
  | 'PACKAGE_CANCELLED'
  // Printing
  | 'PRINTING_ORDER_CREATED'
  | 'PRINTING_ORDER_ACCEPTED'
  | 'PRINTING_PROCESSING'
  | 'PRINTING_READY'
  | 'PRINTING_RIDER_ASSIGNED'
  | 'PRINTING_DELIVERED'
  | 'PRINTING_CANCELLED'
  // Hotel Bookings
  | 'HOTEL_BOOKING_CREATED'
  | 'HOTEL_BOOKING_CONFIRMED'
  | 'HOTEL_CHECK_IN'
  | 'HOTEL_CHECKED_OUT'
  | 'HOTEL_BOOKING_CANCELLED'
  // Jobs
  | 'JOB_POSTED'
  | 'JOB_APPLICATION_RECEIVED'
  | 'JOB_APPLICATION_VIEWED'
  | 'JOB_SHORTLISTED'
  | 'JOB_INTERVIEW'
  | 'JOB_REJECTED'
  | 'JOB_HIRED'
  // Services
  | 'SERVICE_REQUEST_CREATED'
  | 'SERVICE_REQUEST_ACCEPTED'
  | 'SERVICE_BOOKING_CONFIRMED'
  | 'SERVICE_COMPLETED'
  | 'SERVICE_CANCELLED'
  // Payments
  | 'PAYMENT_REQUIRED'
  | 'PAYMENT_SUBMITTED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_REJECTED'
  | 'REFUND_REQUIRED'
  | 'REFUND_PROCESSED'
  // Account & Security
  | 'ACCOUNT_CREATED'
  | 'ACCOUNT_VERIFIED'
  | 'PASSWORD_CHANGED'
  | 'SECURITY_ALERT'
  | 'LOGIN_ALERT'
  // Business Status
  | 'BUSINESS_APPLICATION_RECEIVED'
  | 'BUSINESS_APPROVED'
  | 'BUSINESS_REJECTED'
  | 'BUSINESS_SUSPENDED'
  | 'VERIFICATION_REQUIRED'
  // General
  | 'PROMOTION'
  | 'SYSTEM'
  | 'SUPPORT'
  | 'SUPPORT_TICKET_CREATED'
  | 'SUPPORT_TICKET_REPLY'
  | 'SUPPORT_TICKET_RESOLVED';

export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export type NotificationChannel = 'in_app' | 'email' | 'whatsapp' | 'sms' | 'push';

export type ChannelDeliveryStatus =
  | 'SENT'
  | 'FAILED'
  | 'DEMO_EMAIL'
  | 'DEMO_WHATSAPP'
  | 'OPEN_WHATSAPP'
  | 'DEMO_SMS'
  | 'DEMO_PUSH'
  | 'NOT_CONFIGURED'
  | 'DISABLED_BY_PREF';

export interface ChannelDeliveryResult {
  channel: NotificationChannel;
  status: ChannelDeliveryStatus;
  detail?: string;
  recipient?: string;
  actionUrl?: string;
  timestamp: number;
}

export interface EabayNotification {
  id: string;
  userId: string; // Target user or 'ALL' / 'ALL_RESTAURANTS' / etc.
  role: UserRole;
  type: NotificationType;
  title: string;
  message: string;
  relatedEntityType: 'ORDER' | 'PACKAGE' | 'PRINTING' | 'HOTEL' | 'JOB' | 'SERVICE' | 'PAYMENT' | 'ACCOUNT' | 'BUSINESS' | 'SYSTEM' | 'SUPPORT';
  relatedEntityId: string;
  actionUrl: string;
  priority: NotificationPriority;
  read: boolean;
  createdAt: number;
  updatedAt: number;
  idempotencyKey?: string;
  locationContext?: {
    city?: string;
    countryCode?: string;
    country?: string;
  };
  contactActions?: {
    whatsappUrl?: string;
    emailUrl?: string;
    phoneUrl?: string;
    businessName?: string;
    supportWhatsappUrl?: string;
  };
  deliveryStatus?: {
    inApp?: ChannelDeliveryResult;
    email?: ChannelDeliveryResult;
    whatsapp?: ChannelDeliveryResult;
    sms?: ChannelDeliveryResult;
    push?: ChannelDeliveryResult;
  };
}

export interface NotificationPreferences {
  userId: string;
  channels: {
    inApp: boolean;
    email: boolean;
    whatsapp: boolean;
    sms: boolean;
    push: boolean;
  };
  categories: {
    orders: boolean;
    packages: boolean;
    printing: boolean;
    hotelBookings: boolean;
    jobAlerts: boolean;
    serviceUpdates: boolean;
    paymentUpdates: boolean;
    promotions: boolean;
    securityAlerts: boolean; // Always enforced true
    systemAlerts: boolean;   // Always enforced true
  };
  updatedAt: number;
}

export interface NotificationTemplate {
  id: string;
  type: NotificationType;
  titleTemplate: string;
  messageTemplate: string;
  emailSubjectTemplate?: string;
  emailBodyTemplate?: string;
  whatsappTemplate?: string;
  smsTemplate?: string;
  pushTemplate?: string;
  category: 'ORDERS' | 'PACKAGES' | 'PRINTING' | 'HOTELS' | 'JOBS' | 'SERVICES' | 'PAYMENTS' | 'SECURITY' | 'SYSTEM' | 'PROMOTIONS';
}

export interface NotificationProviderConfig {
  email: {
    enabled: boolean;
    provider: 'sendgrid' | 'resend' | 'smtp' | 'none';
    fromEmail: string;
    fromName: string;
    configured: boolean;
    status: 'ACTIVE' | 'DEMO' | 'DISABLED';
    demoLabel: 'DEMO EMAIL' | 'OPEN EMAIL';
  };
  whatsapp: {
    enabled: boolean;
    provider: 'meta_cloud_api' | 'twilio' | 'infobip' | 'none';
    supportPhone: string;
    ordersPhone: string;
    configured: boolean;
    status: 'ACTIVE' | 'DEMO' | 'DISABLED';
    demoLabel: 'DEMO WHATSAPP' | 'OPEN WHATSAPP';
  };
  sms: {
    enabled: boolean;
    provider: 'twilio' | 'africastalking' | 'infobip' | 'none';
    senderId: string;
    configured: boolean;
    status: 'ACTIVE' | 'DEMO' | 'DISABLED';
    demoLabel: 'DEMO SMS';
  };
  push: {
    enabled: boolean;
    provider: 'fcm' | 'web_push' | 'apns' | 'none';
    configured: boolean;
    status: 'ACTIVE' | 'DEMO' | 'DISABLED';
    demoLabel: 'DEMO PUSH';
  };
}

export interface NotificationDeliveryLog {
  id: string;
  notificationId: string;
  notificationType: NotificationType;
  userId: string;
  channel: NotificationChannel;
  status: ChannelDeliveryStatus;
  recipient: string;
  attempts: number;
  lastAttemptAt: number;
  errorCode?: string;
  safeErrorMessage?: string;
  canRetry: boolean;
}

// ==========================================
// P20 - REVIEWS, RATINGS, FAVORITES & PROMOTIONS
// ==========================================

export type ReviewTargetType = 
  | 'RESTAURANT'
  | 'FOOD_ITEM'
  | 'SHOP'
  | 'PRODUCT'
  | 'GROCERY'
  | 'HOTEL'
  | 'SERVICE'
  | 'PRINTING';

export type ReviewStatus = 'PENDING' | 'PUBLISHED' | 'HIDDEN' | 'REMOVED' | 'FLAGGED';

export interface CategoryRatings {
  quality?: number;      // food quality, product quality, service quality, print quality
  service?: number;      // customer service, staff friendliness, communication
  delivery?: number;     // delivery speed, driver courtesy, punctuality
  cleanliness?: number;  // hotel cleanliness, store cleanliness
  value?: number;        // value for money, pricing fairness
  accuracy?: number;     // matches description, print accuracy
  [key: string]: number | undefined;
}

export interface ReviewReply {
  id: string;
  authorId: string;
  authorName: string;
  businessRole: string;
  comment: string;
  createdAt: number;
  updatedAt?: number;
}

export interface Review {
  id: string;
  targetType: ReviewTargetType;
  targetId: string;
  targetName: string;
  parentBusinessId?: string;
  orderId: string;
  orderNumber?: string;
  customerId: string;
  customerName: string;
  customerPhoto?: string;
  rating: number; // 1 to 5
  categoryRatings?: CategoryRatings;
  comment: string;
  photos?: string[];
  status: ReviewStatus;
  verifiedPurchase: boolean;
  reply?: ReviewReply;
  reportsCount?: number;
  helpfulCount?: number;
  createdAt: number;
  updatedAt?: number;
}

export type ReviewReportReason = 'SPAM' | 'ABUSIVE' | 'FRAUD' | 'PERSONAL_INFO' | 'IRRELEVANT' | 'OFFENSIVE' | 'OTHER';
export type ReviewReportStatus = 'PENDING' | 'REVIEWED' | 'DISMISSED' | 'ACTION_TAKEN';

export interface ReviewReport {
  id: string;
  reviewId: string;
  reviewTargetType: ReviewTargetType;
  reviewTargetId: string;
  reporterId: string;
  reporterName: string;
  reason: ReviewReportReason;
  details?: string;
  status: ReviewReportStatus;
  adminNotes?: string;
  createdAt: number;
  resolvedAt?: number;
}

export interface ReviewEligibility {
  eligible: boolean;
  reason?: string;
  orderId?: string;
  orderNumber?: string;
  existingReviewId?: string;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  percentages: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  categoryAverages?: Record<string, number>;
}

export type FavoriteTargetType = 
  | 'RESTAURANT'
  | 'PRODUCT'
  | 'FOOD_ITEM'
  | 'SHOP'
  | 'GROCERY'
  | 'HOTEL'
  | 'SERVICE'
  | 'PRINTING'
  | 'JOB';

export interface FavoriteItem {
  id: string;
  userId: string;
  targetType: FavoriteTargetType;
  targetId: string;
  targetName: string;
  targetSubtitle?: string;
  targetImage?: string;
  targetRating?: number;
  targetPrice?: number;
  currency?: string;
  location?: string;
  createdAt: number;
}

export type PromotionDiscountType = 'PERCENTAGE' | 'FIXED' | 'BUY_X_GET_Y' | 'FREE_DELIVERY';

export type PromotionBusinessType = 
  | 'PLATFORM'
  | 'RESTAURANT'
  | 'SHOP'
  | 'GROCERY'
  | 'HOTEL'
  | 'SERVICE'
  | 'PRINTING';

export interface PromotionLocationScope {
  countryCodes?: string[];
  regions?: string[];
  cities?: string[];
}

export interface EabayPromotion {
  id: string;
  businessType: PromotionBusinessType;
  businessId?: string;
  businessName?: string;
  title: string;
  description: string;
  discountType: PromotionDiscountType;
  discountValue: number;
  buyQty?: number;
  getQty?: number;
  minimumOrder: number;
  maximumDiscount?: number;
  eligibleItemIds?: string[];
  eligibleCategories?: string[];
  startDate: number | string;
  endDate: number | string;
  usageLimit?: number;
  timesUsed: number;
  perCustomerLimit?: number;
  isActive: boolean;
  isPlatformPromotion?: boolean;
  canStackWithCoupons?: boolean;
  scope?: PromotionLocationScope;
  bannerUrl?: string;
  createdAt: number;
  updatedAt?: number;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_DELIVERY';
  discountValue: number;
  minimumOrder: number;
  maximumDiscount?: number;
  eligibleBusinessType?: 'ALL' | 'RESTAURANT' | 'SHOP' | 'GROCERY' | 'HOTEL' | 'SERVICE' | 'PRINTING';
  eligibleBusinessId?: string;
  eligibleCategory?: string;
  eligibleProductId?: string;
  startDate: number | string;
  endDate: number | string;
  usageLimit: number;
  timesUsed: number;
  perCustomerLimit: number;
  active: boolean;
  countryCode?: string;
  currency?: string;
  canStack?: boolean;
  createdAt: number;
}

export interface CouponUsageRecord {
  id: string;
  couponId: string;
  couponCode: string;
  userId: string;
  orderId: string;
  discountApplied: number;
  usedAt: number;
}

export interface PromotionUsageRecord {
  id: string;
  promotionId: string;
  userId: string;
  orderId: string;
  discountApplied: number;
  usedAt: number;
}

export interface PromotionAnalytics {
  promotionId: string;
  views: number;
  uses: number;
  orders: number;
  grossRevenue: number;
  totalDiscountGiven: number;
  conversionRate: number;
}

export interface CalculatedDiscounts {
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  promotionDiscount: number;
  couponDiscount: number;
  totalDiscount: number;
  finalTotal: number;
  appliedPromotion?: EabayPromotion;
  appliedCoupon?: Coupon;
  freeDeliveryApplied?: boolean;
  error?: string;
}

// ==========================================
// P21 - EABAY ADMIN, FINANCE & SETTLEMENTS
// ==========================================

export type AdminRole = 
  | 'SUPER_ADMIN' 
  | 'FINANCE_ADMIN' 
  | 'OPERATIONS_ADMIN' 
  | 'SUPPORT_ADMIN' 
  | 'CONTENT_ADMIN'
  | 'VIEWER';

export type BusinessOperationalStatus = 'ACTIVE' | 'SUSPENDED' | 'DISABLED';

export type BusinessVerificationStatus = 
  | 'APPLICATION_RECEIVED' 
  | 'UNDER_REVIEW' 
  | 'VERIFICATION_REQUIRED' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'SUSPENDED';

export type FinancePaymentStatus = 
  | 'PAYMENT_REQUIRED' 
  | 'PAYMENT_SUBMITTED' 
  | 'PAYMENT_VERIFIED' 
  | 'PAYMENT_REJECTED' 
  | 'FAILED' 
  | 'REFUND_REQUIRED' 
  | 'REFUNDED';

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber?: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  businessId?: string;
  businessName?: string;
  businessType: 'RESTAURANT' | 'SHOP' | 'GROCERY' | 'HOTEL' | 'SERVICE' | 'PRINTING' | 'PACKAGE' | 'OTHER';
  providerId: string;
  providerName: string;
  method: 'CARD' | 'CASH' | 'BANK_TRANSFER' | 'PAYFAST' | 'KAZANG' | 'FNB' | 'MOBILE_MONEY' | 'QR' | 'WALLET' | 'MANUAL' | string;
  countryCode: string;
  currency: string;
  amount: number;
  status: FinancePaymentStatus;
  reference: string;
  proofUrl?: string;
  rejectionReason?: string;
  createdAt: number;
  verifiedAt?: number;
  verifiedBy?: string;
}

export interface PaymentProvider {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  currency: string;
  enabled: boolean;
  supportedMethods: string[];
  configurationStatus: 'CONFIGURED' | 'NOT_CONFIGURED';
  isIntegrated: boolean;
  integrationSupported?: boolean;
  statusDisplay: string;
  apiKeySet?: boolean;
  merchantId?: string;
  instructions?: string;
}

export type LedgerEntryType = 
  | 'CUSTOMER_PAYMENT' 
  | 'BUSINESS_SALE' 
  | 'PLATFORM_FEE' 
  | 'DELIVERY_FEE' 
  | 'RIDER_EARNING' 
  | 'REFUND' 
  | 'PAYOUT' 
  | 'SETTLEMENT' 
  | 'ADJUSTMENT';

export interface LedgerEntry {
  id: string;
  transactionId: string;
  entityType: 'ORDER' | 'BOOKING' | 'PACKAGE' | 'PRINTING' | 'PAYOUT' | 'SETTLEMENT' | 'REFUND' | 'ADJUSTMENT';
  currency: string;
  amount: number;
  type: LedgerEntryType;
  status: 'RECORDED' | 'PENDING' | 'CLEARED' | 'REVERSED';
  description: string;
  businessId?: string;
  businessName?: string;
  riderId?: string;
  customerId?: string;
  createdAt: number;
  isReversal?: boolean;
  reversalOfId?: string;
}

export interface PlatformFeeConfig {
  id: string;
  countryCode: string;
  currency: string;
  businessType: 'ALL' | 'RESTAURANT' | 'SHOP' | 'GROCERY' | 'HOTEL' | 'SERVICE' | 'PRINTING' | 'PACKAGE';
  orderType?: string;
  percentageFee: number; // e.g. 10 for 10%
  fixedFee: number;
  deliveryFeeSharePercentage: number; // e.g. 80 for 80% to rider
  serviceFee: number;
  printingFee?: number;
  listingFee?: number;
  isActive: boolean;
  updatedAt: number;
}

export type SettlementStatus = 
  | 'PENDING' 
  | 'PROCESSING' 
  | 'PAID' 
  | 'FAILED' 
  | 'ON_HOLD' 
  | 'CANCELLED';

export interface SettlementRecord {
  id: string;
  settlementNumber: string;
  businessId: string;
  businessName: string;
  businessType: string;
  periodStart: number;
  periodEnd: number;
  currency: string;
  grossSales: number;
  refunds: number;
  platformFees: number;
  otherAdjustments: number;
  netAmount: number;
  payoutMethod: string;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    accountHolder?: string;
    branchCode?: string;
  };
  status: SettlementStatus;
  createdAt: number;
  processedAt?: number;
  processedBy?: string;
  referenceNumber?: string;
  failureReason?: string;
}

export interface RiderEarningRecord {
  id: string;
  riderId: string;
  riderName: string;
  deliveryId: string;
  deliveryType: 'ORDER' | 'PACKAGE';
  currency: string;
  deliveryFeeEarned: number;
  tip: number;
  adjustment: number;
  totalEarned: number;
  status: 'PENDING' | 'AVAILABLE' | 'PAID_OUT';
  createdAt: number;
  paidAt?: number;
}

export type RefundStatus = 
  | 'REQUESTED' 
  | 'UNDER_REVIEW' 
  | 'APPROVED' 
  | 'PROCESSING' 
  | 'REFUNDED' 
  | 'REJECTED' 
  | 'FAILED';

export interface RefundRecord {
  id: string;
  refundNumber: string;
  orderId: string;
  orderNumber?: string;
  paymentId?: string;
  customerId: string;
  customerName: string;
  businessId?: string;
  businessName?: string;
  currency: string;
  eligiblePaidAmount: number;
  requestedAmount: number;
  approvedAmount?: number;
  reason: string;
  status: RefundStatus;
  rejectionReason?: string;
  createdAt: number;
  processedAt?: number;
  processedBy?: string;
  paymentMethod?: string;
  requestedBy?: 'CUSTOMER' | 'ADMIN' | 'SUPPORT';
  notes?: string;
}

export interface ReconciliationIssue {
  id: string;
  issueType: 
    | 'PAYMENT_WITHOUT_ORDER' 
    | 'ORDER_WITHOUT_PAYMENT' 
    | 'DUPLICATE_PAYMENT' 
    | 'AMOUNT_MISMATCH' 
    | 'REFUND_MISMATCH' 
    | 'SETTLEMENT_MISMATCH' 
    | 'PROVIDER_FAILURE';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  entityId: string;
  entityType: string;
  currency: string;
  amountDifference?: number;
  description: string;
  status: 'REQUIRES_REVIEW' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  detectedAt: number;
  resolvedAt?: number;
  resolutionNotes?: string;
}

export interface FinancialSummaryData {
  currency: string;
  currencySymbol: string;
  grossTransactionValue: number;
  platformFees: number;
  businessPayable: number;
  riderEarnings: number;
  refunds: number;
  pendingSettlements: number;
  completedSettlements: number;
  totalOrdersCount: number;
  totalPaymentsCount: number;
}

// ==========================================
// P25 - EABAY CUSTOMER SUPPORT & TICKETING
// ==========================================

export type SupportCategory = 
  | 'ORDER'
  | 'PAYMENT'
  | 'DELIVERY'
  | 'RESTAURANT'
  | 'SHOP'
  | 'HOTEL'
  | 'JOBS'
  | 'SERVICES'
  | 'PACKAGE'
  | 'PRINTING'
  | 'ACCOUNT'
  | 'TECHNICAL'
  | 'REFUND'
  | 'OTHER';

export type SupportTicketStatus = 
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_FOR_CUSTOMER'
  | 'RESOLVED'
  | 'CLOSED';

export type SupportEscalationLevel = 
  | 'LEVEL_1' // Customer Support
  | 'LEVEL_2' // Operations
  | 'LEVEL_3' // Specialist Team
  | 'LEVEL_4'; // Administrator

export type SupportContactPreference = 'IN_APP' | 'WHATSAPP' | 'EMAIL' | 'PHONE';

export interface SupportAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  uploadedAt: number;
  uploadedBy: string;
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderId: string;
  senderName: string;
  senderRole: 'CUSTOMER' | 'BUSINESS' | 'SUPPORT_AGENT' | 'SYSTEM' | 'ADMIN';
  message: string;
  attachments?: SupportAttachment[];
  isInternalNote?: boolean;
  createdAt: number;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string; // e.g. TIK-2026-8941
  userId: string;
  userName: string;
  userEmail?: string;
  userPhone?: string;
  userRole: 'customer' | 'restaurant' | 'seller' | 'rider' | 'hotel' | 'service' | 'employer' | 'printing' | string;
  businessId?: string;
  businessName?: string;
  subject: string;
  category: SupportCategory;
  description: string;
  status: SupportTicketStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  escalationLevel: SupportEscalationLevel;
  assignedAgentId?: string;
  assignedAgentName?: string;
  orderNumber?: string;
  orderId?: string;
  packageNumber?: string;
  packageId?: string;
  bookingNumber?: string;
  bookingId?: string;
  preferredContactMethod: SupportContactPreference;
  countryCode?: string;
  region?: string;
  city?: string;
  attachments?: SupportAttachment[];
  messages: SupportMessage[];
  createdAt: number;
  updatedAt: number;
  resolvedAt?: number;
  closedAt?: number;
}

export interface FAQArticle {
  id: string;
  title: string;
  category: SupportCategory;
  tags: string[];
  content: string;
  isPopular?: boolean;
  order?: number;
}

// ==========================================
// P27 - IN-APP MESSAGING & LIVE CHAT
// ==========================================

export type ChatRole = 'CUSTOMER' | 'MERCHANT' | 'RIDER' | 'SUPPORT_AGENT' | 'SYSTEM';

export interface ChatMessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: ChatRole;
  text: string;
  createdAt: number;
  read: boolean;
  attachmentUrl?: string;
}

export interface ChatConversationItem {
  id: string;
  orderId?: string;
  orderNumber?: string;
  entityType: 'ORDER' | 'PACKAGE' | 'HOTEL' | 'SERVICE' | 'GENERAL';
  title: string;
  participantId: string;
  participantName: string;
  participantRole: ChatRole;
  participantAvatar?: string;
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: number;
  messages: ChatMessageItem[];
}

// ==========================================
// P28 - CUSTOMER WALLET & LOYALTY REWARDS
// ==========================================

export type WalletTxType = 'TOP_UP' | 'ORDER_PAYMENT' | 'REFUND' | 'CASHBACK' | 'LOYALTY_REDEMPTION' | 'TRANSFER';

export interface WalletTransaction {
  id: string;
  userId: string;
  type: WalletTxType;
  amount: number;
  currency: string;
  description: string;
  referenceId?: string;
  createdAt: number;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

export interface WalletAccount {
  userId: string;
  balance: number;
  currency: string;
  loyaltyPoints: number;
  pointsValueCash: number;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  transactions: WalletTransaction[];
}

// ==========================================
// P29 - MERCHANT ADVERTISING & SPONSORED CAMPAIGNS
// ==========================================

export type AdPlacement = 'HOME_BANNER' | 'SEARCH_TOP' | 'CATEGORY_FEATURED' | 'FEED_SPONSORED';
export type AdStatus = 'ACTIVE' | 'PAUSED' | 'SCHEDULED' | 'EXHAUSTED' | 'COMPLETED';

export interface AdCampaign {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantType: 'RESTAURANT' | 'SELLER' | 'HOTEL' | 'SERVICE';
  title: string;
  tagline: string;
  targetPlacement: AdPlacement;
  dailyBudget: number;
  totalBudget: number;
  spendToDate: number;
  costPerClick: number;
  impressions: number;
  clicks: number;
  startDate: number;
  endDate: number;
  status: AdStatus;
  bannerUrl?: string;
  targetUrl?: string;
}

// ==========================================
// P30 - PLATFORM ANALYTICS & INTELLIGENCE
// ==========================================

export interface AnalyticsSummary {
  period: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';
  gmvTotal: number;
  netRevenue: number;
  ordersCount: number;
  activeUsersCount: number;
  activeMerchantsCount: number;
  ridersOnlineCount: number;
  avgOrderValue: number;
  orderFulfillmentRate: number;
  avgDeliveryTimeMinutes: number;
  refundRatePercentage: number;
}

export interface VerticalAnalyticsBreakdown {
  vertical: 'FOOD' | 'SHOP' | 'GROCERY' | 'HOTEL' | 'JOBS' | 'SERVICES' | 'PRINTING' | 'COURIER';
  orders: number;
  revenue: number;
  growthPercentage: number;
}

// ==========================================
// P31 - GROUP ORDERING & SPLIT BILLING
// ==========================================

export interface GroupOrderMember {
  id: string;
  name: string;
  avatar?: string;
  isHost: boolean;
  hasPaid: boolean;
  shareAmount: number;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    options?: string[];
  }>;
}

export interface GroupOrderSession {
  id: string;
  shareCode: string;
  hostUserId: string;
  hostName: string;
  restaurantId: string;
  restaurantName: string;
  restaurantLogo?: string;
  status: 'OPEN' | 'LOCKED' | 'PLACED' | 'CANCELLED';
  members: GroupOrderMember[];
  splitType: 'EVEN' | 'ITEMIZED' | 'HOST_PAYS';
  spendingLimitPerPerson?: number;
  deliveryAddress: string;
  expiresAt: number;
  createdAt: number;
}

// ==========================================
// P32 - FLEET MANAGEMENT & DISPATCH RADAR
// ==========================================

export interface FleetCourierProfile {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  vehicleType: 'MOTORBIKE' | 'BICYCLE' | 'VAN' | 'CAR';
  vehiclePlate: string;
  status: 'AVAILABLE' | 'ON_DELIVERY' | 'BREAK' | 'OFFLINE';
  currentCoordinates: { lat: number; lng: number };
  activeOrderId?: string;
  activeOrderNumber?: string;
  batteryLevel?: number;
  rating: number;
  completedDeliveriesToday: number;
  earningsToday: number;
  complianceVerified: boolean;
  zone: string;
}

export interface DispatchZoneCluster {
  id: string;
  name: string;
  activeOrdersCount: number;
  activeCouriersCount: number;
  surgeMultiplier: number;
  avgWaitTimeMinutes: number;
}

// ==========================================
// P33 - EABAY PASS MEMBERSHIPS & STORE SUBSCRIPTIONS
// ==========================================

export interface MembershipPlan {
  id: string;
  name: string;
  billingCycle: 'MONTHLY' | 'ANNUAL';
  price: number;
  currency: string;
  perks: string[];
  freeDeliveryThreshold: number;
  cashbackMultiplier: number;
  isPopular?: boolean;
}

export interface UserMembershipStatus {
  isActive: boolean;
  planId?: string;
  planName?: string;
  validUntil?: number;
  totalSavedToDate: number;
  freeDeliveriesClaimed: number;
  autoRenew: boolean;
}

export interface MerchantSubscriptionTier {
  id: string;
  name: string;
  monthlyFee: number;
  currency: string;
  commissionRate: number; // e.g. 8% vs standard 15%
  sponsoredCreditsIncluded: number;
  features: string[];
}

// ==========================================
// P34 - DISPUTE ARBITRATION & FRAUD RADAR
// ==========================================

export type DisputeType = 
  | 'ORDER_MISSING_ITEMS' 
  | 'FOOD_QUALITY' 
  | 'DAMAGED_GOODS' 
  | 'UNAUTHORIZED_CHARGE' 
  | 'COURIER_NO_SHOW' 
  | 'CANCEL_REJECTED';

export type DisputeStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED_REFUND' | 'RESOLVED_CREDIT' | 'REJECTED';

export interface DisputeCase {
  id: string;
  caseNumber: string;
  orderNumber: string;
  orderId: string;
  customerId: string;
  customerName: string;
  merchantId: string;
  merchantName: string;
  type: DisputeType;
  claimAmount: number;
  currency: string;
  description: string;
  evidenceUrls: string[];
  status: DisputeStatus;
  resolutionSummary?: string;
  refundApprovedAmount?: number;
  createdAt: number;
  updatedAt: number;
  riskScore: 'LOW' | 'MEDIUM' | 'HIGH';
}

// ==========================================
// P35 - CROSS-BORDER TRADE & JURISDICTIONAL TAX
// ==========================================

export interface CustomsTariffCode {
  hsCode: string;
  category: string;
  dutyRatePercent: number;
  vatRatePercent: number;
  prohibitedCountries?: string[];
}

export interface CrossBorderShipmentDeclaration {
  id: string;
  declarationNumber: string;
  exportCountry: string;
  importCountry: string;
  declaredValue: number;
  currency: string;
  tariffCode: string;
  dutyAmount: number;
  vatAmount: number;
  customsStatus: 'DECLARED' | 'INSPECTION' | 'CLEARED' | 'HELD';
  shipperName: string;
  consigneeName: string;
  filingDate: number;
}

// ==========================================
// P36 - DIGITAL WALLET P2P TRANSFERS & QR PAY
// ==========================================

export interface P2PTransfer {
  id: string;
  senderId: string;
  senderName: string;
  recipientIdentifier: string; // phone, email, or @eabay_tag
  recipientName: string;
  amount: number;
  currency: string;
  note?: string;
  status: 'COMPLETED' | 'PENDING' | 'REJECTED';
  timestamp: number;
  fee: number;
  referenceCode: string;
}

export interface WalletPaymentRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  amount: number;
  currency: string;
  description: string;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  qrPayload: string;
  createdAt: number;
}

// ==========================================
// P37 - MULTI-CURRENCY FX & CROSS-BORDER REMITTANCE
// ==========================================

export interface MultiCurrencyWalletBalance {
  currency: 'ZAR' | 'USD' | 'EUR' | 'GBP' | 'NGN' | 'KES' | 'ETB' | 'AED';
  currencySymbol: string;
  balance: number;
  lockedInEscrow: number;
}

export interface FxExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  spreadPercent: number;
  lastUpdated: number;
}

export interface CrossBorderRemittanceOrder {
  id: string;
  senderId: string;
  senderName: string;
  recipientName: string;
  recipientPhone: string;
  destinationCountry: string;
  payoutCurrency: string;
  sendAmount: number;
  sendCurrency: string;
  payoutAmount: number;
  deliveryMethod: 'MOBILE_MONEY' | 'BANK_DEPOSIT' | 'CASH_PICKUP';
  partnerProvider: string; // e.g., M-Pesa, Chipper, Standard Bank
  status: 'PROCESSING' | 'READY_FOR_PICKUP' | 'COMPLETED' | 'CANCELLED';
  trackingNumber: string;
  createdAt: number;
}

// ==========================================
// P38 - ESCROW VAULT & MILESTONE CONTRACTS
// ==========================================

export interface EscrowMilestone {
  id: string;
  title: string;
  percentage: number;
  amount: number;
  status: 'LOCKED' | 'APPROVED' | 'RELEASED';
  deliverableNotes?: string;
}

export interface EscrowContract {
  id: string;
  contractCode: string;
  title: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  totalAmount: number;
  currency: string;
  vertical: 'RETAIL' | 'SERVICES' | 'PRINTING' | 'CUSTOM';
  status: 'FUNDED' | 'IN_PROGRESS' | 'INSPECTION' | 'RELEASED' | 'DISPUTED';
  inspectionPeriodHours: number;
  autoReleaseAt: number;
  milestones: EscrowMilestone[];
  createdAt: number;
}

// ==========================================
// P39 - MERCHANT POS TERMINAL & IN-STORE CASHLESS PAY
// ==========================================

export interface MerchantPosTerminal {
  terminalId: string;
  merchantId: string;
  merchantName: string;
  currency: string;
  cashierName: string;
  dailyTotalSales: number;
  dailyTransactionsCount: number;
  status: 'ONLINE' | 'OFFLINE';
}

export interface PosPaymentTransaction {
  id: string;
  terminalId: string;
  amount: number;
  currency: string;
  customerId: string;
  customerName: string;
  paymentMethod: 'QR_SCAN' | 'TAP_PAY' | 'WALLET_CODE';
  timestamp: number;
  status: 'APPROVED' | 'DECLINED';
  receiptNumber: string;
}

// ==========================================
// P40 - BNPL FLEX & HIGH-YIELD SAVINGS STASH
// ==========================================

export interface BnplInstallmentPlan {
  id: string;
  orderId: string;
  orderNumber: string;
  merchantName: string;
  totalAmount: number;
  currency: string;
  installmentsTotal: number; // usually 4
  paidInstallments: number;
  installmentAmount: number;
  nextDueDate: number;
  status: 'ACTIVE' | 'SETTLED' | 'OVERDUE';
}

export interface HighYieldSavingsStash {
  balance: number;
  currency: string;
  annualApyPercent: number; // e.g. 6.5%
  autoRoundupEnabled: boolean;
  accruedInterest: number;
  roundupThreshold: number; // e.g. 10 or 50
  lastInterestCompoundedDate: number;
}

// ==========================================
// P41 - SOCIAL GIFTING, E-VOUCHERS & GIFT CARDS
// ==========================================

export type GiftCardTheme = 'BIRTHDAY' | 'THANK_YOU' | 'FESTIVE' | 'DINING' | 'RETAIL' | 'GENERIC';

export interface DigitalGiftCard {
  id: string;
  code: string;
  senderId: string;
  senderName: string;
  recipientEmail: string;
  recipientName: string;
  amount: number;
  balanceRemaining: number;
  currency: string;
  greetingMessage: string;
  theme: GiftCardTheme;
  status: 'ACTIVE' | 'REDEEMED' | 'EXPIRED';
  expiryDate: number;
  createdAt: number;
}

// ==========================================
// P42 - SCHEDULED REPLENISHMENT & SUBSCRIPTIONS
// ==========================================

export interface AutoReplenishItem {
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface AutoReplenishSubscription {
  id: string;
  userId: string;
  planName: string;
  merchantId: string;
  merchantName: string;
  vertical: 'GROCERY' | 'FOOD' | 'SERVICES';
  items: AutoReplenishItem[];
  frequency: 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY';
  deliveryDayOfWeek: string;
  nextDeliveryDate: number;
  status: 'ACTIVE' | 'PAUSED' | 'CANCELLED';
  paymentMethod: 'WALLET' | 'CARD';
  autoDebit: boolean;
  estimatedTotal: number;
}

// ==========================================
// P43 - SUSTAINABILITY & GREEN DELIVERY ENGINE
// ==========================================

export interface EcoDeliveryPreferences {
  isEcoDeliveryDefault: boolean;
  preferredEcoVehicle: 'BICYCLE' | 'E_SCOOTER' | 'GROUPED_ROUTE';
  packagingDepositOptIn: boolean;
  activeReusableContainersCount: number;
  totalCo2SavedKg: number;
  greenDonationsTotal: number;
}

export interface ReusablePackagingDeposit {
  id: string;
  orderNumber: string;
  containerType: string;
  depositAmount: number;
  currency: string;
  status: 'HELD_IN_ESCROW' | 'RETURNED_REFUNDED' | 'FORFEITED';
  issuedDate: number;
}

// ==========================================
// P44 - SOCIAL GROUP BUYING & TEAM DISCOUNTS
// ==========================================

export interface SocialGroupBuyDeal {
  id: string;
  title: string;
  merchantName: string;
  originalPrice: number;
  discountedPrice: number;
  currency: string;
  discountPercent: number;
  minParticipantsRequired: number;
  currentParticipantsCount: number;
  participants: { userId: string; name: string; avatar?: string }[];
  timeRemainingSeconds: number;
  status: 'OPEN' | 'UNLOCKED' | 'EXPIRED';
  vertical: 'GROCERY' | 'FOOD' | 'SHOP';
  imageUrl: string;
}

// ==========================================
// P45 - LIVE VIDEO COMMERCE & STREAM SELLING
// ==========================================

export interface LiveStreamPinnedProduct {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  imageUrl: string;
  stockRemaining: number;
}

export interface LiveStreamChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
  isHost?: boolean;
}

export interface LiveCommerceStream {
  id: string;
  title: string;
  hostName: string;
  hostAvatar: string;
  merchantId: string;
  merchantName: string;
  viewerCount: number;
  isLive: boolean;
  thumbnail: string;
  videoUrl?: string;
  pinnedProduct: LiveStreamPinnedProduct;
  chatMessages: LiveStreamChatMessage[];
}

// ==========================================
// P46 - MICRO-LENDING & MERCHANT WORKING CAPITAL
// ==========================================

export type LoanStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'REPAID' | 'DEFAULTED';
export type LoanType = 'MERCHANT_WORKING_CAPITAL' | 'CONSUMER_EMERGENCY_CASH' | 'EQUIPMENT_FINANCING';

export interface LoanRepaymentSchedule {
  installmentNumber: number;
  dueDate: number;
  amount: number;
  principal: number;
  interest: number;
  isPaid: boolean;
  paidAt?: number;
}

export interface MicroLendingLoan {
  id: string;
  borrowerId: string;
  borrowerName: string;
  borrowerType: 'MERCHANT' | 'CONSUMER' | 'COURIER';
  type: LoanType;
  principalAmount: number;
  interestRateAnnual: number;
  totalRepaymentAmount: number;
  balanceRemaining: number;
  currency: string;
  durationMonths: number;
  status: LoanStatus;
  disbursedAt: number;
  dailyAutoDeductPercent: number; // e.g. 10% of daily incoming sales automatically repays loan
  schedule: LoanRepaymentSchedule[];
}

export interface CreditScoreProfile {
  userId: string;
  score: number; // 300 to 850
  rating: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'BUILDING';
  maxCreditLimit: number;
  currency: string;
  onTimeRepaymentRate: number;
  lastUpdated: number;
}

// ==========================================
// P47 - CRYPTO & STABLECOIN SETTLEMENT GATEWAY
// ==========================================

export type CryptoNetwork = 'POLYGON' | 'ETHEREUM' | 'SOLANA' | 'BINANCE_SMART_CHAIN' | 'BASE';
export type SupportedCryptoSymbol = 'USDC' | 'USDT' | 'SOL' | 'ETH' | 'BTC';

export interface CryptoDepositAddress {
  network: CryptoNetwork;
  tokenSymbol: SupportedCryptoSymbol;
  depositAddress: string;
  qrCodeUrl: string;
  minimumDeposit: number;
  estimatedArrivalMinutes: number;
  networkFeeUsd: number;
}

export interface CryptoSettlementTransaction {
  id: string;
  txHash: string;
  network: CryptoNetwork;
  tokenSymbol: SupportedCryptoSymbol;
  cryptoAmount: number;
  fiatAmountCredited: number;
  fiatCurrency: string;
  exchangeRate: number;
  status: 'CONFIRMED' | 'PENDING' | 'REJECTED';
  timestamp: number;
}

// ==========================================
// P48 - VIRTUAL & PHYSICAL DEBIT CARD VAULT
// ==========================================

export type CardNetwork = 'VISA' | 'MASTERCARD';
export type CardFormFactor = 'VIRTUAL' | 'PHYSICAL_METAL' | 'PHYSICAL_STANDARD';
export type CardLifecycleStatus = 'ACTIVE' | 'FROZEN' | 'CANCELLED' | 'PENDING_DISPATCH';

export interface VirtualDebitCard {
  id: string;
  userId: string;
  cardholderName: string;
  maskedPan: string; // e.g. "4532 •••• •••• 8821"
  rawPanEncrypted: string;
  expiryMonth: number;
  expiryYear: number;
  dynamicCvv: string; // Rotates or hidden by default
  network: CardNetwork;
  formFactor: CardFormFactor;
  status: CardLifecycleStatus;
  currency: string;
  monthlySpendLimit: number;
  monthlySpentToDate: number;
  onlineTransactionsEnabled: boolean;
  contactlessNfcEnabled: boolean;
  internationalSpendEnabled: boolean;
  atmWithdrawalEnabled: boolean;
  colorScheme: 'EMERALD_MIDNIGHT' | 'OBSIDIAN_GOLD' | 'ROYAL_PURPLE' | 'CYBER_SLATE';
  createdAt: number;
}

export interface PhysicalCardDispatchOrder {
  id: string;
  cardId: string;
  recipientName: string;
  deliveryAddress: string;
  shippingCarrier: string;
  trackingNumber: string;
  status: 'MANUFACTURING' | 'DISPATCHED' | 'OUT_FOR_DELIVERY' | 'DELIVERED';
  estimatedDeliveryDate: number;
}

// ==========================================
// P49 - MULTI-PARTY PAYROLL & BULK DISBURSEMENTS
// ==========================================

export interface PayrollRecipient {
  id: string;
  name: string;
  role: 'COURIER' | 'CHEF' | 'MANAGER' | 'STAFF' | 'CONTRACTOR';
  bankOrWalletIdentifier: string;
  payoutMethod: 'EABAY_WALLET' | 'BANK_EFT' | 'M_PESA' | 'AIRTEL_MONEY';
  grossAmount: number;
  taxWithheld: number;
  netPayout: number;
  currency: string;
  paymentStatus: 'PAID' | 'SCHEDULED' | 'FAILED';
}

export interface BulkDisbursementBatch {
  id: string;
  batchCode: string;
  title: string;
  merchantId: string;
  merchantName: string;
  totalGrossAmount: number;
  totalNetPayout: number;
  totalTaxWithheld: number;
  currency: string;
  recipientsCount: number;
  status: 'DRAFT' | 'APPROVED' | 'DISBURSED' | 'PROCESSING';
  scheduledDate: number;
  executedAt?: number;
  recipients: PayrollRecipient[];
}

// ==========================================
// P50 - SMART WEALTH VAULTS & AI BUDGET COPILOT
// ==========================================

export interface SmartWealthVault {
  id: string;
  userId: string;
  title: string; // e.g. "Emergency Fund", "New Kitchen Equipment", "Bali Holiday"
  category: 'EMERGENCY' | 'BUSINESS_EXPANSION' | 'TRAVEL' | 'TAX_PROVISION' | 'INVESTMENT';
  targetAmount: number;
  currentBalance: number;
  currency: string;
  targetDate?: number;
  autoSaveRule?: {
    enabled: boolean;
    ruleType: 'PERCENT_OF_EARNINGS' | 'DAILY_FIXED' | 'ROUNDUP_SURPLUS';
    amountOrPercent: number; // e.g. 5% of income or R20/day
  };
  lockedUntilDate?: number; // Optional lock to prevent impulse spending
  interestEarned: number;
  createdAt: number;
}

export interface AiBudgetInsight {
  id: string;
  severity: 'TIP' | 'ALERT' | 'ACHIEVEMENT';
  title: string;
  message: string;
  actionLabel?: string;
  actionTab?: string;
  timestamp: number;
}

// ==========================================
// P51 - SUPPLIER INVOICING & B2B WHOLESALE
// ==========================================

export interface B2bWholesaleProduct {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierVerified: boolean;
  name: string;
  category: 'FARM_PRODUCE' | 'PACKAGING' | 'MEAT_POULTRY' | 'SPICES_OILS' | 'BEVERAGES_BULK';
  unitOfMeasure: string; // e.g. "50kg Sack", "1000 Units", "20L Drum"
  unitPrice: number;
  currency: string;
  minOrderQuantity: number;
  availableStock: number;
  tierDiscounts: { minQty: number; discountPercent: number }[];
  leadTimeDays: number;
  imageUrl: string;
}

export interface B2bPurchaseOrder {
  id: string;
  poNumber: string;
  buyerMerchantId: string;
  buyerMerchantName: string;
  supplierId: string;
  supplierName: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  totalAmount: number;
  currency: string;
  paymentTerms: 'NET_15' | 'NET_30' | 'NET_60' | 'IMMEDIATE_WALLET';
  status: 'PENDING_APPROVAL' | 'CONFIRMED' | 'DISPATCHED' | 'DELIVERED' | 'PAID';
  dueDate: number;
  createdAt: number;
}

// ==========================================
// P52 - SMART AUTONOMOUS PARCEL LOCKERS
// ==========================================

export interface LockerCompartment {
  compartmentNumber: string;
  size: 'SMALL' | 'MEDIUM' | 'LARGE' | 'COLD_CHAIN';
  isOccupied: boolean;
  packageId?: string;
  temperatureCelsius?: number;
}

export interface SmartLockerStation {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  country: string;
  coordinates: { lat: number; lng: number };
  totalCompartments: number;
  availableCompartments: number;
  supportsColdChain: boolean;
  is24HoursAccessible: boolean;
  compartments: LockerCompartment[];
}

export interface ParcelLockerPickupBooking {
  id: string;
  stationId: string;
  stationName: string;
  orderNumber: string;
  packageDescription: string;
  compartmentNumber: string;
  pickupOtp: string;
  qrPayload: string;
  status: 'AWAITING_DROP_OFF' | 'READY_FOR_PICKUP' | 'COLLECTED' | 'EXPIRED';
  expiresAt: number;
  createdAt: number;
}

// ==========================================
// P53 - DYNAMIC SURGE PRICING & WEATHER DISPATCH
// ==========================================

export interface SurgePricingZone {
  id: string;
  zoneName: string;
  city: string;
  currentMultiplier: number; // e.g. 1.25x or 1.6x
  riderBoostPerTrip: number; // e.g. +R25
  activeOrders: number;
  availableCouriers: number;
  weatherCondition: 'CLEAR' | 'HEAVY_RAIN' | 'THUNDERSTORM' | 'EXTREME_HEAT' | 'NORMAL';
  trafficCongestionLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
  estimatedDeliveryDelayMinutes: number;
}

// ==========================================
// P54 - UNIFIED GAMIFIED LOYALTY & MYSTERY BOXES
// ==========================================

export interface ScratchCardReward {
  id: string;
  title: string;
  code: string;
  revealed: boolean;
  rewardType: 'CASH_CREDIT' | 'FREE_DELIVERY' | 'PERCENT_OFF' | 'VIP_POINTS';
  rewardValue: number;
  currency: string;
  expiresAt: number;
}

export interface MysteryBoxCrate {
  id: string;
  tier: 'SILVER' | 'GOLD' | 'OBSIDIAN_CHEST';
  costInLoyaltyPoints: number;
  isOpen: boolean;
  unlockedPrize?: string;
}

export interface GamifiedLoyaltyProfile {
  userId: string;
  streakDays: number;
  lastDailyCheckIn: number;
  currentLevel: number;
  levelTitle: string; // e.g. "Diamond Sultan", "Gold Epicure"
  levelProgressPercent: number;
  xpPoints: number;
  scratchCards: ScratchCardReward[];
  mysteryCrates: MysteryBoxCrate[];
  unlockedBadges: {
    id: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt: number;
  }[];
}

// ==========================================
// P55 - AI MULTILINGUAL VOICE COMMERCE
// ==========================================

export type SupportedVoiceDialect = 
  | 'EN_ZA' // South African English
  | 'ZU_ZA' // isiZulu
  | 'XH_ZA' // isiXhosa
  | 'SW_KE' // Kiswahili
  | 'YO_NG' // Yoruba
  | 'AM_ET' // Amharic
  | 'AR_AE' // Arabic
  | 'FR_FR'; // French

export interface VoiceOrderTranscript {
  id: string;
  audioDurationSeconds: number;
  dialect: SupportedVoiceDialect;
  rawSpokenText: string;
  detectedIntent: 'ORDER_FOOD' | 'WALLET_TRANSFER' | 'CHECK_STATUS' | 'COURIER_BOOKING';
  extractedEntities: {
    restaurantOrItem?: string;
    quantity?: number;
    amount?: number;
    recipient?: string;
  };
  confidenceScore: number;
  timestamp: number;
}

// ==========================================
// P56 - AUTONOMOUS DRONE & ROBOT LAST-MILE DELIVERY
// ==========================================

export type AutonomousVehicleType = 'OCTOCOPTER_DRONE' | 'GROUND_ROVER_ROBOT' | 'VTOL_LONG_RANGE';
export type FlightMissionStatus = 'IDLE' | 'PRE_FLIGHT_CHECK' | 'AIRBORNE' | 'DESCENDING_TO_PAD' | 'DELIVERED' | 'RETURNING_TO_BASE' | 'ABORTED';

export interface AutonomousFlightMission {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleType: AutonomousVehicleType;
  batteryLevelPercent: number;
  status: FlightMissionStatus;
  currentAltitudeMeters: number;
  groundSpeedKmh: number;
  originHubName: string;
  destinationPadId: string;
  destinationPadLabel: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  payloadWeightKg: number;
  weatherRiskScore: number; // 0-100
  etaMinutes: number;
  safetyLockPin: string;
  dispatchedAt: number;
}

export interface GeofencedLandingPad {
  id: string;
  name: string;
  address: string;
  isAvailable: boolean;
  maxPayloadKg: number;
  isRooftop: boolean;
  clearanceRadiusMeters: number;
}

// ==========================================
// P57 - SMART COLD-CHAIN & PHARMACEUTICAL RX FULFILLMENT
// ==========================================

export type TemperatureStorageClass = 'DEEP_FROZEN' | 'COLD_CHAIN_2_8C' | 'AMBIENT_CONTROLLED';
export type PrescriptionStatus = 'VERIFIED_ACTIVE' | 'PENDING_DOCTOR_SIGNATURE' | 'DISPENSED' | 'EXPIRED';

export interface ColdChainConsignment {
  id: string;
  prescriptionNumber: string;
  patientName: string;
  prescribingDoctor: string;
  doctorLicenseNumber: string;
  medicationName: string;
  dosage: string;
  quantityUnits: number;
  requiredStorage: TemperatureStorageClass;
  currentTempCelsius: number;
  minAllowedTempCelsius: number;
  maxAllowedTempCelsius: number;
  sensorProbeId: string;
  tamperSealCode: string;
  isTamperSealIntact: boolean;
  temperatureBreachCount: number;
  status: PrescriptionStatus;
  certifiedPharmaPartner: string;
  dispatchedAt: number;
}

// ==========================================
// P58 - ON-DEMAND EVENT TICKETING & IN-SEAT CONCESSIONS
// ==========================================

export type EventCategory = 'STADIUM_MATCH' | 'MUSIC_FESTIVAL' | 'TECH_SUMMIT' | 'THEATER_BALLET';
export type TicketTier = 'VIP_FRONT_ROW' | 'CLUB_LEVEL' | 'GENERAL_ADMISSION' | 'PRIVATE_SKYBOX';

export interface LiveEventPass {
  id: string;
  eventTitle: string;
  category: EventCategory;
  venueName: string;
  venueCity: string;
  eventDate: string;
  tier: TicketTier;
  section: string;
  row: string;
  seatNumber: string;
  ticketPrice: number;
  currency: string;
  antiScalpingRotatingToken: string;
  qrRefreshSeconds: number;
  inSeatConcessionEligible: boolean;
  isRedeemed: boolean;
}

export interface InSeatConcessionOrder {
  id: string;
  eventPassId: string;
  seatLocation: string;
  items: {
    itemName: string;
    qty: number;
    price: number;
  }[];
  totalPrice: number;
  currency: string;
  status: 'PREPARING_AT_CONCOURSE' | 'EN_ROUTE_RUNNER' | 'DELIVERED_TO_SEAT';
  runnerName: string;
  orderedAt: number;
}

// ==========================================
// P59 - REVERSE LOGISTICS, WARRANTY & CIRCULAR TRADE-IN
// ==========================================

export type ReturnReason = 'DEFECTIVE_HARDWARE' | 'SIZE_FIT_MISMATCH' | 'NOT_AS_DESCRIBED' | 'E_WASTE_RECYCLING';
export type TradeInDeviceCondition = 'LIKE_NEW_MINT' | 'GOOD_MINOR_SCRATCHES' | 'WORKING_CRACKED_SCREEN' | 'FAULTY_SCRAP';

export interface ReverseLogisticsReturn {
  id: string;
  orderNumber: string;
  itemTitle: string;
  originalPrice: number;
  refundAmount: number;
  currency: string;
  reason: ReturnReason;
  returnPickupDate: string;
  carrierPickupCode: string;
  qrReturnBarcode: string;
  inspectionStatus: 'PENDING_COURIER_PICKUP' | 'IN_TRANSIT_TO_DEPOT' | 'INSPECTED_APPROVED' | 'CREDITED_TO_WALLET';
  greenCarbonOffsetKg: number;
  createdAt: number;
}

export interface CircularTradeInQuote {
  id: string;
  deviceCategory: 'SMARTPHONE' | 'LAPTOP' | 'SMARTWATCH' | 'TABLET' | 'AUDIO_HEADPHONES';
  brandModel: string;
  condition: TradeInDeviceCondition;
  estimatedTradeInValue: number;
  ecoCreditsBonus: number;
  currency: string;
  recyclingPartner: string;
  status: 'VALUATION_ESTIMATED' | 'TRADE_IN_ACCEPTED' | 'E_CREDITS_DEPOSITED';
  createdAt: number;
}

// ==========================================
// P60 - FRANCHISE MULTI-STORE GOVERNANCE & COMMISSARY SYNC
// ==========================================

export interface FranchiseStoreBranch {
  id: string;
  brandName: string;
  branchName: string;
  operatorPartnerName: string;
  city: string;
  dailyGrossRevenue: number;
  orderCountToday: number;
  healthInspectionScore: number; // 0-100
  royaltyRatePercent: number; // e.g. 5.5%
  royaltyDueToday: number;
  complianceStatus: 'FULLY_COMPLIANT' | 'AUDIT_WARNING' | 'COMMISSARY_REORDER_REQUIRED';
}

export interface CentralCommissarySupplyItem {
  id: string;
  ingredientName: string;
  category: 'SAUCE_BASES' | 'MARINATED_PROTEINS' | 'BAKERY_DOUGHS' | 'PACKAGING_BOXES';
  bulkUnit: string;
  stockLevelUnits: number;
  minimumReserveThreshold: number;
  unitCost: number;
  autoReorderEnabled: boolean;
  nextScheduledDelivery: string;
}

// ==========================================
// P61 - INTELLIGENT EV FLEET, BATTERY SWAPPING & GREEN GRID CHARGING
// ==========================================

export interface EVBatterySwapStation {
  id: string;
  name: string;
  locationName: string;
  totalSlots: number;
  availableChargedPacks: number;
  chargingVoltageKW: number;
  waitTimeMinutes: number;
  pricePerSwap: number;
  status: 'OPTIMAL' | 'BUSY' | 'MAINTENANCE';
  reservedByCurrentUser?: boolean;
}

export interface EVCourierTelemetry {
  courierId: string;
  vehiclePlate: string;
  batterySoCPercent: number; // State of Charge (0-100)
  batterySoHPercent: number; // State of Health (0-100)
  rangeRemainingKm: number;
  carbonSavedKg: number;
  swapStatus: 'READY' | 'RESERVED' | 'SWAPPING';
}

// ==========================================
// P62 - DARK STORE MICRO-FULFILLMENT & AUTOMATED PICK-AND-PACK ROBOTICS
// ==========================================

export interface DarkStoreMicroHub {
  id: string;
  name: string;
  zoneName: string;
  targetDeliveryTimeMins: number; // e.g. 10 or 15 mins
  activeAMRRobots: number;
  queueLength: number;
  ordersPackedToday: number;
  pickingAccuracyRate: number; // e.g. 99.8%
}

export interface DarkStoreOrderJob {
  id: string;
  customerName: string;
  itemsCount: number;
  totalWeightKg: number;
  status: 'QUEUED' | 'ROBOT_PICKING' | 'BARCODE_VERIFIED' | 'DISPATCHED_TO_RIDER';
  slaCountdownSec: number;
  assignedRobotId: string;
  basketSummary: string;
}

export interface DarkStoreInventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'FRESH_PRODUCE' | 'DAIRY_BEVERAGE' | 'BAKERY_PANTRY' | 'PHARMACY_ESSENTIALS';
  stockLevel: number;
  minAlertLevel: number;
  shelfBinLocation: string;
}

// ==========================================
// P63 - TELEHEALTH, ON-DEMAND VIRTUAL DOCTOR CONSULTS & DIGITAL RX
// ==========================================

export interface TelehealthConsultation {
  id: string;
  patientName: string;
  patientAge: number;
  doctorName: string;
  specialty: 'GENERAL_PRACTICE' | 'PEDIATRICS' | 'DERMATOLOGY' | 'VETERINARY';
  status: 'WAITING_ROOM' | 'IN_CONSULT' | 'COMPLETED';
  symptomsSummary: string;
  urgencyLevel: 'ROUTINE' | 'ELEVATED' | 'URGENT';
  fee: number;
  consultationRoomUrl?: string;
}

export interface DigitalPrescription {
  id: string;
  consultId: string;
  patientName: string;
  doctorLicenseNo: string;
  medicationName: string;
  dosageInstruction: string;
  refillsAllowed: number;
  coldChainRequired: boolean;
  fulfillmentStatus: 'GENERATED' | 'DISPATCHED_TO_PHARMACY' | 'OUT_FOR_DELIVERY';
  createdAt: number;
}

// ==========================================
// P64 - SMART HYPERLOCAL CONCIERGE, CHORES & VERIFIED HOME SERVICES
// ==========================================

export interface VerifiedHomePro {
  id: string;
  name: string;
  trade: 'ELECTRICIAN' | 'PLUMBING' | 'DEEP_CLEANING' | 'AC_HVAC' | 'LOCKSMITH';
  rating: number;
  jobsCompleted: number;
  hourlyRate: number;
  backgroundVerified: boolean;
  responseTimeMins: number;
  badge: string;
  availableNow: boolean;
}

export interface HomeServiceBooking {
  id: string;
  serviceName: string;
  proId: string;
  proName: string;
  trade: string;
  scheduledTime: string;
  status: 'REQUESTED' | 'PRO_EN_ROUTE' | 'WORK_IN_PROGRESS' | 'ESCROW_RELEASE_PENDING' | 'COMPLETED';
  escrowAmount: number;
  guaranteeCovered: boolean;
}

// ==========================================
// P65 - PLATFORM AI EDGE HUB & ZERO-KNOWLEDGE IDENTITY (ZK-KYC) & BIOMETRIC PASSPORT
// ==========================================

export interface ZKBiometricCredential {
  id: string;
  userType: 'COURIER_PARTNER' | 'MERCHANT_PRINCIPAL' | 'VIP_BUYER';
  holderName: string;
  verificationLevel: 'ZK_L3_BIOMETRIC_ENCLAVE';
  livenessCheckScore: number; // 0-100
  didHash: string;
  antiSpoofVerified: boolean;
  fraudRiskScore: number; // Low is safe (e.g. 2-5)
  issuedAt: string;
  status: 'VERIFIED_ACTIVE' | 'AUDIT_FLAGGED';
}

export interface SecurityAccessAuditLog {
  id: string;
  credentialId: string;
  action: 'HIGH_VALUE_ESCROW_RELEASE' | 'RESTRICTED_MED_DISPATCH' | 'COMMISSARY_TREASURY_TRANSFER' | 'BORDER_CUSTOMS_PASS';
  status: 'APPROVED' | 'CHALLENGE_REQUIRED';
  timestamp: string;
  ipGeoLocation: string;
}

// ==========================================
// P66 - SMART MULTI-MODAL TRAVEL, AIRPORT TRANSIT & METRO COMMUTE
// ==========================================

export interface TransitBooking {
  id: string;
  userId: string;
  tripType: 'AIRPORT_EXPRESS' | 'METRO_SMART_QR' | 'INTERCITY_HIGH_SPEED_RAIL' | 'ON_DEMAND_FERRY';
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  carrierName: string;
  ticketClass: 'STANDARD' | 'FIRST_CLASS' | 'VIP_LOUNGE_ACCESS';
  qrGatePass: string;
  platformOrTerminal: string;
  seatAllocation: string;
  price: number;
  currency: string;
  status: 'CONFIRMED' | 'BOARDED' | 'COMPLETED' | 'CANCELLED';
  flightTrackingSync?: {
    flightNumber: string;
    gateDelayMins: number;
    luggageCarousel: string;
  };
}

// ==========================================
// P67 - AGRI-COMMERCE, FARM-TO-FORK AUCTIONS & DIRECT GROWER SOURCING
// ==========================================

export interface AgriProduceLot {
  id: string;
  growerName: string;
  farmLocation: string;
  cropName: string;
  variety: string;
  organicCertified: boolean;
  harvestDate: string;
  totalQuantityKg: number;
  availableKg: number;
  minimumBidPerKg: number;
  currentHighestBidPerKg: number;
  bidCount: number;
  auctionEndsAt: string;
  gradeQuality: 'GRADE_AAA_EXPORT' | 'GRADE_AA_SELECT' | 'GRADE_A_STANDARD';
  moistureIndexPct: number;
  fairTradePremiumFunded: number;
  coldChainPreBooked: boolean;
  status: 'AUCTION_ACTIVE' | 'AUCTION_CLOSED' | 'SHIPPED_TO_COMMISSARY';
}

export interface AgriAuctionBid {
  id: string;
  lotId: string;
  buyerName: string;
  buyerType: 'RESTAURANT_CHAIN' | 'WHOLESALE_BUYER' | 'COMMUNITY_CO_OP';
  bidPerKg: number;
  quantityKg: number;
  totalCommitment: number;
  timestamp: string;
}

// ==========================================
// P68 - AUTONOMOUS ROBO-TAXI, URBAN AIR MOBILITY (eVTOL) & SMART FLEET DISPATCH
// ==========================================

export interface AutonomousMobilityVehicle {
  id: string;
  fleetCode: string;
  vehicleType: 'ROBOTAXI_L4' | 'EVTOL_AIR_SHUTTLE' | 'AUTONOMOUS_DELIVERY_POD';
  modelName: string;
  batterySocPct: number;
  teleopSupervisorName: string;
  sensorHealth: 'CALIBRATED_100%' | 'DEGRADED_INCLEMENT_WEATHER' | 'MAINTENANCE_REQUIRED';
  currentCoordinates: { lat: number; lng: number };
  passengerCapacity: number;
  status: 'IDLE_CHARGING' | 'EN_ROUTE_PICKUP' | 'TRIP_IN_PROGRESS' | 'SAFETY_HALTED';
  currentSpeedKmh: number;
  totalTripsCompleted: number;
  safetyRating: number;
}

export interface AutonomousMobilityTrip {
  id: string;
  vehicleId: string;
  passengerName: string;
  pickupLocation: string;
  dropoffLocation: string;
  vertiportOrBayId: string;
  fare: number;
  etaMins: number;
  safetyEscortAssigned: boolean;
  status: 'DISPATCHING' | 'BOARDING' | 'CRUISING' | 'ARRIVED';
  co2SavedKg: number;
}

// ==========================================
// P69 - NEIGHBORHOOD CIRCULAR SHARING, TOOL LENDING & ZERO-WASTE COMMUNITY VAULTS
// ==========================================

export interface CommunityLendingItem {
  id: string;
  ownerName: string;
  communityHubId: string;
  title: string;
  category: 'POWER_TOOLS' | 'OUTDOOR_CAMPING' | 'HIGH_END_CAMERA' | 'LAWN_CARE' | 'PARTY_EVENT_GEAR';
  dailyFee: number;
  securityDeposit: number;
  condition: 'MINT' | 'EXCELLENT' | 'GOOD';
  availableNow: boolean;
  qrLockCode: string;
  lendingLockerSlot: string;
  borrowCount: number;
  neighborhoodZone: string;
  communityRating: number;
}

export interface ToolLendingReservation {
  id: string;
  itemId: string;
  itemTitle: string;
  borrowerName: string;
  pickupCode: string;
  startTime: string;
  returnDueTime: string;
  depositEscrowed: number;
  totalRentalFee: number;
  status: 'RESERVED' | 'PICKED_UP' | 'RETURNED_INSPECTED' | 'DISPUTED';
}

// ==========================================
// P70 - ENTERPRISE COMMISSARY KITCHENS, CLOUD FOOD HALLS & HYPER-CENTRALIZED PROCUREMENT
// ==========================================

export interface CommissarySharedFacility {
  id: string;
  hubName: string;
  metroArea: string;
  totalBays: number;
  occupiedBays: number;
  haccpCertified: boolean;
  sharedWalkInFreezerTempC: number;
  energyGridSource: '100%_ROOFTOP_SOLAR' | 'GREEN_GRID_MIX';
  activeBrandsOperating: string[];
  monthlyBenchCost: number;
}

export interface CloudFoodHallVirtualBrand {
  id: string;
  brandName: string;
  cuisine: string;
  commissaryHubId: string;
  bayNumber: string;
  dailyOrdersAvg: number;
  avgPreparationTimeMins: number;
  activeStatus: 'OPEN_ACCEPTING_ORDERS' | 'KITCHEN_PEAK_THROTTLED' | 'CLOSED';
  unifiedTicketPrinterOnline: boolean;
  ingredientsDirectSupplyConnected: boolean;
}

export interface CommissaryBulkPurchaseOrder {
  id: string;
  facilityId: string;
  ingredientName: string;
  allocatedGrowerOrLotId: string;
  quantityTons: number;
  totalExpenditure: number;
  distributionDate: string;
  status: 'PENDING_CUSTOMS_CLEARANCE' | 'ARRIVED_COLD_STORAGE' | 'DISTRIBUTED_TO_BAYS';
}

// ==========================================
// PHASE 71: Aerospace & eVTOL Urban Air Mobility (UAM)
// ==========================================
export interface SkyportTerminal {
  id: string;
  name: string;
  metroArea: string;
  cityCode: string;
  elevatedHelipadCount: number;
  activeEvtolChargers: number;
  airspaceClearanceStatus: 'CLEAR_ALL_CORRIDORS' | 'RESTRICTED_WEATHER' | 'PRIORITY_CORRIDOR_ACTIVE';
  elevationMeters: number;
  weatherConditions: {
    windKnots: number;
    visibilityKm: number;
    tempC: number;
  };
}

export interface EvtolFlightBooking {
  id: string;
  bookingRef: string;
  passengerName: string;
  departureSkyportId: string;
  arrivalSkyportId: string;
  departureSkyportName: string;
  arrivalSkyportName: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  aircraftModel: string;
  flightCorridorCode: string;
  seatNumber: string;
  vertiportGate: string;
  luggageWeightKg: number;
  carbonSavedKgVsHelicopter: number;
  priceUsd: number;
  status: 'CONFIRMED' | 'BOARDING' | 'AIRBORNE' | 'ARRIVED';
  qrVerificationToken: string;
}

// ==========================================
// PHASE 72: Decentralized Renewable Microgrid & Peer-to-Peer Virtual Power Plant (VPP)
// ==========================================
export interface MicrogridProsumerNode {
  id: string;
  nodeName: string;
  ownerName: string;
  nodeType: 'RESIDENTIAL_ROOFTOP' | 'COMMERCIAL_SOLAR_CANOPY' | 'INDUSTRIAL_BATTERY_STORAGE';
  batteryCapacityKWh: number;
  currentChargePercent: number;
  exportPowerKW: number;
  currentTariffPerKWh: number;
  totalEnergyExportedMonthKWh: number;
  monthlyRevenueEarnedUsd: number;
  smartInverterStatus: 'GRID_TIED_OPTIMAL' | 'PEAK_SHAVING_ACTIVE' | 'ISLANDED_BACKUP';
}

export interface VppGridEvent {
  id: string;
  timestamp: string;
  eventType: 'FREQUENCY_RESPONSE' | 'PEAK_SHAVING' | 'SURPLUS_ABSORPTION';
  gridFrequencyHz: number;
  dispatchTargetKWh: number;
  stabilizationPayoutRate: number;
  activeDispatchedNodesCount: number;
  status: 'ACTIVE_DISPATCH' | 'RESOLVED_STABLE';
}

// ==========================================
// PHASE 73: Cold-Chain Bio-Logistics & Organ / Plasma Ultra-Cryo Transport
// ==========================================
export interface CryoBioLogisticsDispatch {
  id: string;
  trackingCode: string;
  cargoType: 'DONOR_HEART' | 'BONE_MARROW_STEM_CELLS' | 'RARE_PLASMA_SERUM' | 'CRYO_GENE_THERAPY';
  patientCaseId: string;
  originHospital: string;
  destinationClinic: string;
  targetTemperatureC: number;
  currentTemperatureC: number;
  shockSensorAlert: boolean;
  lidTamperSealStatus: 'SEALED_TAMPER_EVIDENT' | 'VERIFIED_AT_AIRLOCK' | 'DELIVERED_CLEARED';
  transitMethod: 'AMBULANCE_RAPID_LANE' | 'DRONE_DIRECT_MEDIC' | 'EVTOL_EMERGENCY_CORRIDOR';
  priorityLevel: 'CRITICAL_10_MIN_WINDOW' | 'URGENT_1_HOUR' | 'STANDARD_COLD_RUN';
  biometricHandoffPhysician: string;
  dispatchedAt: string;
  eta: string;
}

// ==========================================
// PHASE 74: Circular Textile & Luxury Apparel Digital Product Passport (DPP)
// ==========================================
export interface DigitalProductPassport {
  id: string;
  rfidChipUid: string;
  brandName: string;
  garmentTitle: string;
  category: 'HAUTE_COUTURE' | 'TECHNICAL_OUTERWEAR' | 'CIRCULAR_DENIM';
  fiberComposition: {
    organicCottonPct: number;
    recycledPolymerPct: number;
    traceableMulberrySilkPct: number;
  };
  manufacturingOrigin: string;
  carbonFootprintKg: number;
  waterSavedLiters: number;
  repairWarrantyActive: boolean;
  ownershipHistoryCount: number;
  currentResaleValuationUsd: number;
  authenticitySignatureHash: string;
  dppQrCode: string;
}

// ==========================================
// PHASE 75: Space-Ground Satellite IoT & Remote Oceanic Fleet Telematics
// ==========================================
export interface SatelliteIoTPacket {
  id: string;
  beaconId: string;
  assetName: string;
  vesselOrContainerType: 'CONTAINER_VESSEL' | 'ARCTIC_RESEARCH_BUOY' | 'DESERT_OIL_PIPELINE' | 'OFFSHORE_WIND_TURBINE';
  satelliteConstellation: 'STARLINK_DIRECT_CELL' | 'IRIDIUM_NEXT' | 'ONEWEB_LEO';
  coordinates: {
    lat: number;
    lng: number;
  };
  batteryPercent: number;
  pingTimestamp: string;
  oceanicZone: string;
  signalStrengthDbm: number;
  emergencySosStatus: 'NORMAL_PING' | 'SOS_ACTIVE_RESCUE_NOTIFIED';
  temperatureC: number;
}

// ==========================================
// PHASE 76: Autonomous Maritime Cargo & Port Terminal Yard Operations
// ==========================================
export interface MaritimePortTerminal {
  id: string;
  name: string;
  countryCode: string;
  berthCount: number;
  activeVesselsCount: number;
  ascCraneUtilizationPct: number;
  tideDraftLimitMeters: number;
  customsClearanceStatus: 'CLEAR' | 'CUSTOMS_HOLD' | 'BIOSECURITY_INSPECTION';
  quayCraneAutomatedRatio: number;
  throughputTeuPerDay: number;
}

export interface ContainerVesselBerthAssignment {
  id: string;
  vesselImo: string;
  vesselName: string;
  teusTotal: number;
  teusToDischarge: number;
  assignedBerthId: string;
  assignedBerthName: string;
  arrivalEta: string;
  departureEtd: string;
  gantryCraneIds: string[];
  draftDepthMeters: number;
  customsSealVerified: boolean;
  status: 'EN_ROUTE' | 'MOORED_DISCHARGING' | 'CLEARANCE_COMPLETE' | 'DEPARTED';
}

export interface AutomatedTerminalJob {
  id: string;
  containerNumber: string;
  isoType: '40FT_HIGH_CUBE' | '20FT_STANDARD' | '45FT_REEFER_CONTAINER';
  weightTons: number;
  sourceLocation: string;
  targetYardSlot: string;
  assignedAgvId: string;
  batteryPctAgv: number;
  status: 'QUEUED' | 'IN_TRANSIT' | 'STACKED';
  priorityLevel: 'ROUTINE' | 'EXPEDITED_PERISHABLE' | 'DANGEROUS_GOODS';
}

// ==========================================
// PHASE 77: Quantum-Resistant Cryptography & Post-Quantum Key Distribution (PQC & HSM)
// ==========================================
export interface PqcKeyEnclave {
  id: string;
  enclaveName: string;
  algorithmStandard: 'ML_KEM_768_KYBER' | 'ML_DSA_65_DILITHIUM' | 'SPHINCS_PLUS' | 'FALCON_1024';
  keyBitStrength: number;
  hsmProvider: 'NITRO_ENCLAVE_HSM' | 'CLOUD_KMS_PQC' | 'ON_PREM_FIPS_140_3';
  rotationIntervalDays: number;
  lastRotatedAt: string;
  quantumVulnerabilityRiskScore: number;
  activeKeysCount: number;
  entropySourceStatus: 'QUANTUM_TRUE_RANDOM' | 'HARDWARE_CHAOS_JITTER';
  status: 'OPTIMAL_RESISTANT' | 'ROTATION_REQUIRED' | 'AUDIT_FLAGGED';
}

export interface PqcEncryptedPayloadAudit {
  id: string;
  transactionDigest: string;
  sourceSubsystem: string;
  recipientService: string;
  encryptionAlgorithm: string;
  pqcSignatureVerified: boolean;
  latencyMicros: number;
  timestamp: string;
  latticeSecurityLevel: 'NIST_LEVEL_3' | 'NIST_LEVEL_5';
}

// ==========================================
// PHASE 78: Subterranean Utility & Geothermal Deep-Drilling Grid Intelligence
// ==========================================
export interface GeothermalLoopSite {
  id: string;
  siteName: string;
  region: string;
  depthMeters: number;
  undergroundTempCelsius: number;
  flowRateLitersPerSec: number;
  thermalMWhGeneratedToday: number;
  districtHeatingServedBuildings: number;
  subterraneanPiezometerBar: number;
  seismicActivityIndex: number;
  operationalStatus: 'PEAK_GENERATION' | 'HEAT_RESERVOIR_RECHARGING' | 'CORROSION_INSPECTION';
}

export interface SubterraneanAcousticSensor {
  id: string;
  sensorUid: string;
  utilityType: 'DISTRICT_STEAM' | 'MUNICIPAL_WATER' | 'HIGH_VOLTAGE_CONDUIT' | 'FIBER_BACKBONE';
  depthMeters: number;
  acousticDecibels: number;
  leakProbabilityPct: number;
  vibrationAnomalyDetected: boolean;
  soilMoisturePct: number;
  lastTelemetryPing: string;
}

// ==========================================
// PHASE 79: Biopharmaceutical Clinical Trial Protocol & Decentralized Patient Tele-Consent
// ==========================================
export interface ClinicalTrialProtocol {
  id: string;
  protocolCode: string;
  studyTitle: string;
  phase: 'PHASE_I_SAFETY' | 'PHASE_II_EFFICACY' | 'PHASE_III_MULTICENTER' | 'PHASE_IV_POST_MARKET';
  therapeuticArea: 'ONCOLOGY_IMMUNOTHERAPY' | 'NEURO_REGENERATION' | 'RARE_METABOLIC' | 'CARDIO_GENETICS';
  targetEnrollment: number;
  activeEnrolledPatients: number;
  doubleBlindRandomizationRatio: string;
  fdaPart11Compliant: boolean;
  protocolAmendmentVersion: string;
  investigationalProductBatch: string;
  status: 'RECRUITING' | 'ACTIVE_TREATMENT' | 'DATA_LOCK_ANALYSIS';
}

export interface PatientTeleConsentRecord {
  id: string;
  trialProtocolId: string;
  anonymizedSubjectHash: string;
  cohortName: string;
  consentFormVersion: string;
  biometricSignatureTimestamp: string;
  identityVerifiedZk: boolean;
  adverseEventReportsCount: number;
  dosingCompliancePct: number;
  teleVisitScheduledAt?: string;
  status: 'CONSENTED_ACTIVE' | 'WITHDRAWN' | 'PROTOCOL_COMPLETED';
}

// ==========================================
// PHASE 80: High-Speed Hyperloop & Maglev Pneumatic Tube Dispatch Network
// ==========================================
export interface HyperloopPneumaticCorridor {
  id: string;
  corridorName: string;
  fromStation: string;
  toStation: string;
  distanceKm: number;
  tubePressureMillibar: number;
  maxSpeedKmh: number;
  currentActivePods: number;
  maglevLevitationGapMm: number;
  emergencyAirBrakeInterlock: boolean;
  operationalState: 'VACUUM_STABLE_CRUISING' | 'RE_PRESSURIZING' | 'SCHEDULED_TUBE_FLUSH';
  energyKwhPerPassengerKm: number;
}

export interface HyperloopPodDispatch {
  id: string;
  corridorId: string;
  corridorName: string;
  podCallsign: string;
  podClass: 'PASSENGER_EXECUTIVE' | 'HIGH_PRIORITY_CARGO' | 'ORGAN_TRANSIT_SUBSONIC';
  departureTime: string;
  arrivalTimeEta: string;
  currentSpeedKmh: number;
  gForceTelemetric: number;
  passengerOccupancyPct: number;
  linearInductionMotorKw: number;
  dispatchStatus: 'BOARDING_AIRLOCK' | 'ACCELERATING_IN_TUBE' | 'CRUISING_SUPERSONIC_NEAR' | 'DECELERATING_STATION' | 'SAFELY_DOCKED';
}

// ==========================================
// PHASE 81: Autonomous Agricultural Drone Swarm & Precision Soil Spectroscopy
// ==========================================
export interface AgriculturalDroneSwarmField {
  id: string;
  farmName: string;
  cropType: 'ORGANIC_WHEAT' | 'SPECIALTY_AVOCADO' | 'VINEYARD_PINOT_NOIR' | 'HYDROPONIC_SAFFRON';
  hectares: number;
  droneSwarmSize: number;
  averageNdviScore: number; // 0.0 - 1.0 (Vegetation Health Index)
  soilMoisturePct: number;
  nitrogenPpm: number;
  phosphorusPpm: number;
  potassiumPpm: number;
  pestRiskIndex: 'NEGLIGIBLE' | 'MODERATE_MONITORED' | 'HIGH_SPRAY_SCHEDULED';
  irrigationStatus: 'ACTIVE_DRIP_PULSE' | 'OFF_IDLE' | 'RAINFALL_CONSERVED';
}

export interface AgriDroneMissionTask {
  id: string;
  fieldId: string;
  taskType: 'MULTISPECTRAL_NDVI_SCAN' | 'PRECISION_BIO_FERTILIZER_SPRAY' | 'POLLINATION_SURGE' | 'THERMAL_CANOPY_SURVEY';
  droneSwarmIds: string[];
  batteryAvgPct: number;
  payloadLitersRemaining: number;
  coverageHectaresCompleted: number;
  missionStatus: 'PRE_FLIGHT_CALIBRATION' | 'AIRBORNE_EXECUTING' | 'RETURNING_TO_DOCK' | 'MISSION_COMPLETE';
  launchedAt: string;
}

// ==========================================
// PHASE 82: Nuclear Fusion & SMR Clean Microgrid Telemetry
// ==========================================
export interface FusionSmrReactorPlant {
  id: string;
  plantName: string;
  technologyType: 'TOKAMAK_MAGNETIC_CONFINEMENT' | 'STELLARATOR_HIGH_FIELD' | 'PEBBLE_BED_HIGH_TEMP_SMR' | 'MOLTEN_SALT_THORIUM_SMR';
  outputCapacityMWe: number;
  currentPowerOutputMWe: number;
  coreTemperatureKelvinOrKeV: string; // e.g. "120 MK (10.3 keV)" or "950°C"
  magneticFieldTesla: number; // e.g. 13.5 Tesla
  qFactorFusionEnergyGain: number; // e.g. 1.35 (Q > 1 is net energy gain)
  tritiumBreedingRatio: number;
  gridFrequencyHz: number;
  safetyInterlockStatus: 'ALL_PASSIVE_BARRIERS_LOCKED' | 'DIAGNOSTIC_MAINTENANCE' | 'QUENCH_PROTECTION_ENGAGED';
  locationCoordinates: string;
}

export interface FusionPlasmaMagneticDiagnostic {
  id: string;
  plantId: string;
  shotRunNumber: string;
  plasmaConfinementSeconds: number;
  electronDensityM3: string;
  impurityRadiationFractionPct: number;
  thermalEfficiencyPct: number;
  timestamp: string;
  status: 'STABLE_BURNING_PLASMA' | 'RAMP_DOWN_NORMAL';
}

// ==========================================
// PHASE 83: Orbital Debris Tracking & Collision Avoidance Propulsion
// ==========================================
export interface OrbitalDebrisConjunctionAlert {
  id: string;
  debrisNoradCatalogId: string;
  debrisObjectType: 'SPENT_UPPER_STAGE' | 'FRAGMENTATION_SHRAPNEL' | 'DEFUNCT_PAYLOAD';
  targetAssetSatelliteName: string;
  closestApproachTimestamp: string;
  missDistanceMeters: number; // e.g. 142 meters
  collisionProbabilityPct: number; // e.g. 0.048% (high risk threshold)
  relativeVelocityKms: number; // e.g. 14.2 km/s
  radarTrackingStation: 'THULE_EARLY_WARNING_RADAR' | 'CANARY_OPTICAL_TELESCOPE' | 'KWAJALEIN_ALTAIR';
  threatSeverity: 'CRITICAL_COLLISION_WARNING' | 'ELEVATED_WATCH' | 'SAFE_DISPERSED';
}

export interface SatelliteAvoidanceManeuver {
  id: string;
  satelliteName: string;
  conjunctionAlertId: string;
  propulsionEngineType: 'HALL_EFFECT_KRYPTON_ION' | 'COLD_GAS_HYDRAZINE' | 'ELECTROSPRAY_RF';
  deltaVMetersPerSec: number;
  burnDurationSeconds: number;
  postManeuverMissDistanceKm: number;
  fuelMassExpendedKg: number;
  executionStatus: 'PLANNED_BURN_QUEUED' | 'THRUSTERS_FIRING' | 'ORBIT_APOGEE_CONFIRMED' | 'ABORTED';
}

// ==========================================
// PHASE 84: Deep-Sea Hydrothermal Mineral & Autonomous Benthic Exploration
// ==========================================
export interface BenthicAuvExpedition {
  id: string;
  vehicleName: string;
  vehicleType: 'HYBRID_BENTHIC_ROV' | 'DEEP_AUTONOMOUS_AUV' | 'SEABED_CRAWLER_HARVESTER';
  depthMeters: number; // e.g. 5,240m
  ambientPressureAtm: number; // e.g. 524 atm
  oceanBasinLocation: 'CLARION_CLIPPERTON_ZONE' | 'MID_ATLANTIC_RIDGE_CHIMNEYS' | 'MARIANA_TRENCH_ABYSS';
  telemetryBatteryPct: number;
  polymetallicNoduleDensityKgM2: number;
  environmentalBiomassProximityMeters: number; // must maintain > 500m from vents
  harvestBufferZoneEnforced: boolean;
  liveSonarScanStatus: '3D_BATHYMETRIC_MAPPING' | 'OPTICAL_SPECIMEN_GRASPING' | 'RETURNING_TO_SURFACE_SHIP';
}

export interface HydrothermalSeafloorTelemetry {
  id: string;
  siteName: string;
  waterDepthMeters: number;
  hydrothermalFluidTempCelsius: number; // e.g. 364°C
  phAcidityLevel: number; // e.g. 2.8
  dissolvedMethaneNmKg: number;
  endemicChemosyntheticFaunaCount: number;
  ecozoneProtectionClass: 'HIGH_SEAS_MARINE_PROTECTED_AREA' | 'REGULATED_PROSPECTING_CORRIDOR';
  lastTelemetryPing: string;
}

// ==========================================
// PHASE 85: Direct Air Carbon Capture (DAC) & Geological Mineralization Storage
// ==========================================
export interface DirectAirCaptureCollectorSite {
  id: string;
  facilityName: string;
  region: string;
  solidSorbentFanCount: number;
  activeCollectorFans: number;
  currentCo2CaptureRateKgPerHour: number;
  totalMetricTonsPermanentlyMineralized: number;
  desorptionThermalHeatSource: 'GEOTHERMAL_STEAM' | 'INDUSTRIAL_WASTE_HEAT' | 'OFF_GRID_SOLAR_CST';
  geologicalBasaltReservoirDepthMeters: number; // e.g. 1,400m
  carbonDioxidePurityPct: number; // e.g. 99.8%
  cdrCreditVerificationStandard: 'PURO_EARTH_CERTIFIED' | 'GOLD_STANDARD_GEO' | 'VERRA_VM0042';
  facilityStatus: 'ACTIVE_CO2_PUMPING' | 'SORBENT_REGENERATION_CYCLE' | 'DESORPTION_COOLING';
}

export interface GeologicalMineralizationInjection {
  id: string;
  facilityId: string;
  injectionWellId: string;
  supercriticalLiquidCo2Tons: number;
  waterDissolutionRatioLitersPerKg: number;
  reservoirPorePressureBar: number;
  mineralPrecipitationEstimatedDays: number; // ~730 days (2 years to turn into solid calcite)
  microSeismicTriggerDetected: boolean;
  timestamp: string;
  verificationHash: string;
}

// ==========================================
// PHASE 86: Space Solar Power (SSPB) & Orbital Microwave Wireless Power Beaming
// ==========================================
export interface SpaceSolarSatellitePlatform {
  id: string;
  name: string;
  orbitalSlot: string; // e.g. 'GEO 35,786 km (0° Longitude)'
  solarCollectorAreaKm2: number; // e.g. 2.4 km²
  rawSolarPowerGigawatts: number; // e.g. 3.2 GW
  microwaveTransmitterFreqGhz: number; // 5.8 GHz ISM band
  conversionEfficiencyPct: number; // 74.2%
  beamPointingAccuracyArcsec: number; // 0.05 arcseconds
  birdDeflectionRadarActive: boolean;
  status: 'BEAMING_POWER_ACTIVE' | 'CALIBRATING_PHASED_ARRAY' | 'ORBITAL_SHADOW_STANDBY';
  targetGroundRectennaId: string;
}

export interface GroundRectennaStation {
  id: string;
  name: string;
  location: string;
  country: string;
  footprintDiameterKm: number; // e.g. 5.2 km
  receivedPowerMegawatts: number; // e.g. 1,480 MW
  gridInjectionBusVoltageKv: number; // e.g. 400 kV
  atmosphericAttenuationLossPct: number; // e.g. 2.1%
  operationalSafetyInterlock: 'SECURE_ACTIVE' | 'PILOT_BEAM_LOCKED' | 'SCRAM_EMERGENCY_DEFOCUSED';
}

// ==========================================
// PHASE 87: Autonomous Swarm Disaster Response & Wildfire Aviation
// ==========================================
export interface WildfireResponseSector {
  id: string;
  incidentName: string;
  location: string;
  perimeterAcres: number;
  containmentPct: number;
  fireBehaviorIndex: 'EXTREME_CROWN_FIRE' | 'HIGH_SPOTTING' | 'MODERATE_SURFACE';
  windSpeedKts: number;
  windDirectionDeg: number;
  airQualityAqi: number;
  evacuationCorridorSafe: boolean;
  activeAircraftAssigned: number;
}

export interface AerialFirefightingFleet {
  id: string;
  tailNumber: string;
  unitType: 'AUTONOMOUS_SCOOPER_WATER_BOMBER' | 'UAV_RETARDANT_SWARM_LEAD' | 'THERMAL_IR_PATHFINDER_UAV';
  payloadCapacityGallons: number;
  currentPayloadPct: number;
  altitudeFt: number;
  speedKnots: number;
  flightMode: 'EN_ROUTE_DROP_COORDINATES' | 'DISCHARGING_RETARDANT' | 'SCOOPING_LAKE_FILL' | 'BASE_REARM';
  sectorId: string;
}

// ==========================================
// PHASE 88: High-Altitude Pseudo-Satellite (HAPS) Stratospheric Telecommunications
// ==========================================
export interface StratosphericHapsStation {
  id: string;
  callsign: string;
  platformType: 'SOLAR_ELECTRIC_GLIDER' | 'STRATOSPHERIC_SUPER_PRESSURE_AIRSHIP';
  operatingAltitudeKm: number; // 19.5 km - 22.0 km
  loiterRadiusKm: number; // e.g. 15 km
  currentFlightDurationDays: number; // e.g. 78 days continuous
  solarCellEfficiencyPct: number; // 33.5% GaAs
  batteryReservePct: number;
  payloadType: 'DIRECT_TO_DEVICE_6G' | 'EMERGENCY_DISASTER_MESH' | 'SYNTHETIC_APERTURE_RADAR_MARITIME';
  connectedUserTerminals: number;
  coverageDiameterKm: number; // e.g. 200 km ground footprint
  status: 'STATION_KEEPING_NOMINAL' | 'STRATOSPHERIC_JETSTREAM_MANEUVER' | 'DESCENDING_MAINTENANCE';
}

// ==========================================
// PHASE 89: Biomanufacturing Precision Fermentation & Cellular Bio-Vessels
// ==========================================
export interface BiofermentationVessel {
  id: string;
  vesselCode: string;
  facilityLocation: string;
  workingVolumeLiters: number; // e.g. 50,000 L
  targetProteinProduct: 'PRECISION_RECOMBINANT_CASEIN' | 'MYCELIUM_STRUCTURAL_SCAFFOLD' | 'ALGAL_ASTAXANTHIN_ANTIOXIDANT' | 'CULTIVATED_COLLAGEN_HEALING';
  phLevel: number; // 6.82
  dissolvedOxygenPct: number; // 42%
  tempCelsius: number; // 37.0°C
  glucoseFeedRateGramsPerHour: number;
  currentBiomassGramsPerLiter: number;
  incubationHoursElapsed: number;
  sterilityIntegrityPct: number;
  batchStatus: 'EXPONENTIAL_GROWTH' | 'PROTEIN_HARVEST_CENTRIFUGE' | 'CIP_SIP_STERILIZATION' | 'NUTRIENT_INJECTION';
}

export interface CultivatedBiomassBatch {
  id: string;
  vesselId: string;
  productName: string;
  purityYieldPct: number;
  proteinYieldKg: number;
  carbonFootprintReductionVsLivestockPct: number; // e.g. 96.5%
  isoQualityCertificate: string;
  qaPassed: boolean;
}

// ==========================================
// PHASE 90: Quantum Sensor Underground Gravimetry & Subterranean Geophysics
// ==========================================
export interface QuantumGravimeterSensorStation {
  id: string;
  stationName: string;
  region: string;
  sensorMechanism: 'COLD_ATOM_RUBIDIUM_87_INTERFEROMETER' | 'SUPERCONDUCTING_GRAVIMETRIC_NIOBIUM' | 'MEMS_ACCELEROMETER_ARRAY';
  absoluteGravityMicroGals: number; // 980,665,240 µGal
  gradientSensitivityNanoG: number; // 0.03 nG
  targetSubterraneanFeature: 'DEEP_AQUIFER_VOLUME_DRAINAGE' | 'VOLCANIC_MAGMA_CHAMBER_INFLATION' | 'SECRET_UNDERGROUND_VOID_TUNNEL' | 'SEISMIC_FAULT_DENSITY_STRESS';
  anomalyDetectionScoreSigma: number; // e.g. 4.8σ
  estimatedDepthMeters: number;
  monitoringStatus: 'SURVEYING_CONTINUOUS' | 'ANOMALY_CONFIRMED_ALERT' | 'CALIBRATION_LASER_LOCK';
}

// ==========================================
// PHASE 91: Cryogenic Superconducting Maglev Hyper-Grid & Long-Distance DC Supergrid
// ==========================================
export interface SuperconductingHtsCableLink {
  id: string;
  corridorName: string;
  sourceHub: string;
  destinationHub: string;
  lengthKm: number; // e.g. 1,200 km
  capacityGigawatts: number; // e.g. 10.0 GW
  voltageKv: number; // ±320 kV DC
  liquidNitrogenTempKelvin: number; // 68K - 77K
  electricalLossPct: number; // ~0.02% (lossless superconducting core)
  cryocoolerStationCount: number;
  vacuumInsulationPressureTorr: number; // 10^-5 Torr
  status: 'SUPERCONDUCTING_ACTIVE' | 'CRYOGENIC_CHILLING_DOWN' | 'MAINTENANCE_VACUUM_CHECK';
}

export interface CryogenicCoolingStation {
  id: string;
  linkId: string;
  kilometerMarker: number;
  liquidNitrogenFlowLitersPerMin: number;
  compressorPowerKw: number;
  cryogenicPurityPct: number;
  operationalHealth: 'OPTIMAL' | 'DEGRADED' | 'WARNING';
}

// ==========================================
// PHASE 92: Autonomous Orbital In-Space Servicing, Assembly & Manufacturing (ISAM)
// ==========================================
export interface OrbitalIsamServiceCraft {
  id: string;
  callsign: string;
  orbitAltitudeKm: number; // e.g. 650 km LEO or 35,786 km GEO
  propellantRemainingKg: number; // Hydrazine / Xenon ion
  roboticArmDof: number; // 7-DOF dexterous arm
  currentMissionType: 'GEO_SATELLITE_REFUELING' | 'SOLAR_ARRAY_IN_ORBIT_REPLACEMENT' | 'STRUCTURAL_TRUSS_ASSEMBLY' | 'MICROGRAVITY_CRYSTAL_SYNTHESIS';
  targetClientSatelliteName: string;
  dockingAlignmentMm: number; // 1.2 mm
  servicingStatus: 'APPROACH_DOCKING' | 'SERVICING_MANIPULATOR_ACTIVE' | 'ORBITAL_PHASING' | 'TASK_COMPLETED';
}

export interface MicrogravitySynthesisJob {
  id: string;
  craftId: string;
  productType: 'GALLIUM_NITRIDE_CRYSTAL_INGOT' | 'HIGH_PURITY_ZBLAN_FIBER' | 'RETINAL_MACROMOLECULAR_PROTEIN';
  purityPct: number; // 99.9999%
  vacuumQualityTorr: number;
  yieldGrams: number;
  completionPct: number;
}

// ==========================================
// PHASE 93: Atmospheric Desalination Fog Harvesting & Ultra-Pure Nanofiltration
// ==========================================
export interface AtmosphericFogHarvesterSite {
  id: string;
  siteName: string;
  coastalBiome: string;
  collectorMeshAreaM2: number; // e.g. 8,500 m²
  dailyWaterYieldLiters: number; // e.g. 145,000 L
  relativeHumidityPct: number;
  windSpeedMps: number;
  nanofiltrationStages: number; // 4-stage graphene oxide
  mineralRebalancingStatus: 'RE_MINERALIZED_POTABLE' | 'RAW_DEW_CONDENSATE' | 'IRRIGATION_GRADE';
  aquiferInjectionRateLitersHour: number;
  systemState: 'ACTIVE_CONDENSING' | 'ELECTROSTATIC_CLEANSE' | 'OFFLINE_CALM_WINDS';
}

// ==========================================
// PHASE 94: Synthetic Biology DNA Data Storage & Enzymatic Synthesis Enclaves
// ==========================================
export interface DnaStorageArchiveEnclave {
  id: string;
  enclaveCode: string;
  facilityLocation: string;
  storedDataPetabytes: number; // e.g. 240 PB in 1.2 grams DNA
  synthesizedOligoCountBillions: number; // 12.8 Billion
  enzymaticSynthesisThroughputMbPerSec: number;
  storageMediumTempCelsius: number; // -18°C lyophilized
  readRecoveryErrorRatePct: number; // 0.000001% (Reed-Solomon encoded)
  archiveDomain: 'GLOBAL_HUMAN_KNOWLEDGE_VAULT' | 'BIOMEDICAL_GENOMIC_BANK' | 'FINANCIAL_CRYPTOGRAPHIC_LEDGER';
  status: 'COLD_ENCLAVE_IMMUTABLE' | 'DE NOVO_SYNTHESIS_ACTIVE' | 'SEQUENCING_READOUT';
}

export interface MolecularSynthesisBatch {
  id: string;
  enclaveId: string;
  datasetName: string;
  encodedBasePairs: number;
  synthesisCycleSeconds: number;
  polymeraseEnzymePurityPct: number;
  readVerificationCheck: boolean;
}

// ==========================================
// PHASE 95: Polar & Cryosphere Autonomous Ice-Breaker Robotics & Glacial Bed Telemetry
// ==========================================
export interface CryosphereGlacialSensorTether {
  id: string;
  glacierName: string; // e.g. 'Thwaites Glacier (Doomsday Ice Shelf)'
  region: 'ANTARCTICA_AMUNDSEN_SEA' | 'GREENLAND_JAKOBSHAVN' | 'SVALBARD_HIGH_ARCTIC';
  iceShelfThicknessMeters: number; // 850 m
  subIceCavityOceanTempCelsius: number; // +1.1°C (warm circumpolar deep water)
  basalMeltRateMetersPerYear: number; // 18.5 m/yr
  groundingLineRetreatSpeedMetersPerYear: number; // 920 m/yr
  subIceAuvCallsign: string;
  acousticTelemetrySignalDb: number;
  sensorStatus: 'TELEMETRY_STREAMING' | 'SUB_ICE_SURVEY_IN_PROGRESS' | 'THERMAL_DRILL_PROBE';
}

export interface SubIceAuvMission {
  id: string;
  tetherId: string;
  subName: string;
  diveDepthMeters: number;
  seafloorDistanceMeters: number;
  batteryRemainingPct: number;
  missionPhase: 'UNDER_ICE_TRANSECT' | 'GROUNDING_LINE_MAPPING' | 'ASCENDING_DOCKING';
}

// ==========================================
// PHASE 96: Asteroid Resource Prospecting & Near-Earth Object (NEO) Spectrometry Fleet
// ==========================================
export interface NearEarthAsteroidCandidate {
  id: string;
  designation: string; // e.g. '1986 DA (Metallic M-Type)', '4660 Nereus'
  spectralType: 'M_METALLIC_PLATINUM_NICKEL' | 'C_CARBONACEOUS_VOLATILES' | 'S_SILICACEOUS_STONE';
  estimatedDiameterMeters: number;
  deltaVRequirementKmPerSec: number;
  estimatedPlatinumGroupValueUsdTrillions: number;
  waterVolatilesMassMetricTons: number;
  orbitalPerihelionAu: number;
  orbitalAphelionAu: number;
  prospectingStatus: 'SPECTROMETRIC_SURVEY' | 'ION_CRUISING_EN_ROUTE' | 'SURFACE_SAMPLING_ACTIVE' | 'RESOURCE_CATALOGED';
}

export interface AsteroidSurveyCraft {
  id: string;
  craftName: string;
  targetAsteroidId: string;
  ionEngineThrustMillinewtons: number;
  xenonPropellantRemainingKg: number;
  laserSpectrometerSignalToNoise: number;
  autonomousSampleHarvesterArmed: boolean;
  telemetryLatencyMinutes: number;
  craftState: 'ORBITAL_INSERTION' | 'LIDAR_SURFACE_MAPPING' | 'PENETRATOR_PROBE_DEPLOYED' | 'STANDOFF_SURVEY';
}

// ==========================================
// PHASE 97: Lunar Surface In-Situ Resource Utilization (ISRU) & Regolith Sintering Base
// ==========================================
export interface LunarIsruPlant {
  id: string;
  baseLocation: string; // e.g. 'Shackleton Crater Rim (South Pole Peaks of Eternal Light)'
  regolithProcessingRateKgPerHour: number;
  extractedOxygenLitersPerHour: number;
  sinteredStructuralPaversPerDay: number;
  waterIceColdTrapPurityPct: number;
  solarTowerConcentratorEfficiencyPct: number;
  hydrogenReductionTempCelsius: number;
  systemStatus: 'NOMINAL_OXYGEN_EXTRACTION' | 'SOLAR_SINTERING_ACTIVE' | 'COLD_TRAP_SUBLIMATION' | 'MAINTENANCE_DUST_BLOWOFF';
}

export interface RegolithSinteringBatch {
  id: string;
  plantId: string;
  batchCode: string;
  compactionDensityGramsPerCm3: number;
  concentratedSolarThermalKw: number;
  microwavingFrequencyGhz: number;
  structuralCompressiveStrengthMpa: number; // e.g. 85 MPa
  batchOutput: 'LANDING_PAD_HEX_TILES' | 'HABITAT_RADIATION_SHIELD_BLOCKS' | 'PRESSURIZED_TUNNEL_LUNETTE';
  qcStatus: 'SINTERING_CYCLE' | 'THERMAL_STABILIZATION' | 'QC_VERIFIED_STRUCTURAL';
}

// ==========================================
// PHASE 98: Closed-Loop Bioregenerative Life Support (CELSS) & Space Habitat Biospheres
// ==========================================
export interface BioregenerativeHabitatDome {
  id: string;
  habitatName: string; // e.g. 'Artemis Apex Biosphere Alpha', 'Cislunar Haven 1'
  atmosphericPressureKpa: number; // e.g. 101.3 kPa
  oxygenFractionPct: number; // 21.0%
  carbonDioxidePpm: number; // 420 ppm
  closedLoopWaterRecyclingPct: number; // 99.2%
  algalPhotobioreactorBiomassGramsPerLiter: number;
  cropChamberYieldKgPerMonth: number;
  artificialGravityRpm: number; // 0 for lunar/martian surface or tethered spin
  systemHealth: 'EQUILIBRIUM_CLOSED_LOOP' | 'ALGAL_BLOOM_HARVESTING' | 'HUMIDITY_SCRUBBING' | 'PARAMETRIC_TRIM';
}

export interface OxygenHydroponicsLoop {
  id: string;
  domeId: string;
  zoneCode: string;
  cropType: 'DWARF_WHEAT' | 'SPIRULINA_MICROALGAE' | 'SWEET_POTATO' | 'SOYBEAN';
  ledPhotosyntheticPhotonFlux: number; // umol/m2/s
  nutrientSolutionPh: number;
  evapotranspirationRecoveryRateLitersPerDay: number;
  photosyntheticO2GenerationRateLitersPerMin: number;
  loopOperational: boolean;
}

// ==========================================
// PHASE 99: Deep-Space Optical Laser Communications (DSOC) & Interplanetary Mesh Relay
// ==========================================
export interface DeepSpaceLaserTerminal {
  id: string;
  terminalName: string; // e.g. 'Cislunar Optical Ground Station (Haleakala)', 'Lagrange L2 Relay Alpha'
  wavelengthNanometers: number; // e.g. 1550 nm (near-IR)
  dataTransmissionRateGbps: number; // 1.2 Gbps deep space
  transmitterPowerWatts: number;
  pointingAccuracyMicroRadians: number; // e.g. 0.45 urad
  orbitalDistanceAstronomicalUnits: number; // e.g. 0.28 AU (Mars distance)
  atmosphericScintillationCorrectionAdaptiveOpticsPct: number;
  quantumPhotonDetectionEfficiencyPct: number;
  linkStatus: 'CARRIER_LOCKED_GIGABIT' | 'ADAPTIVE_OPTICS_CALIBRATING' | 'ACQUISITION_BEACON_SEARCH' | 'LINK_STANDBY';
}

export interface OpticalMeshTransmissionJob {
  id: string;
  terminalId: string;
  destinationNode: string;
  payloadCategory: 'DEEP_SPACE_TELESCOPE_RAW_HYPERSPECTRAL' | 'HABITAT_HIGH_RES_TELEMETRY' | 'PLANETARY_PROBE_4K_LIDAR' | 'ENCRYPTED_COMMAND_KEY';
  dataVolumeGigabytes: number;
  quantumDecodedBitErrorRate: number; // 1e-9
  encryptionProtocol: 'LATTICE_POST_QUANTUM_KYBER_1024';
  jobStatus: 'TRANSMITTING' | 'PACKET_CONFIRMED' | 'BUFFER_QUEUED';
}

// ==========================================
// PHASE 100: Planetary Defense Kinetic Deflection & Gravitational Tractor Civilization Safeguard
// ==========================================
export interface PlanetaryDefenseVector {
  id: string;
  threatDesignation: string; // e.g. 'Civilization Defense Target 2026-XC9', 'Apophis Hazard Vector'
  torinoHazardScale: number; // 0 to 10
  palermoTechnicalScale: number; // -1.2
  estimatedImpactorMassMetricMegatons: number;
  deflectionDeltaVRequiredMmPerSec: number; // 1.8 mm/s
  interceptWindowYears: number; // 8.4 years
  defenseArchitecture: 'HYPERVELOCITY_KINETIC_IMPACTOR' | 'GRAVITATIONAL_TRACTOR_STANDOFF' | 'SOLAR_CONCENTRATOR_ABLATION';
  civilizationShieldReadiness: 'READY_ON_LAUNCHPAD' | 'INTERCEPT_TRAJECTORY_SIMULATED' | 'STANDBY_PLANETARY_MONITORING';
}

export interface KineticInterceptorMission {
  id: string;
  vectorId: string;
  interceptorName: string;
  impactVelocityKmPerSec: number; // 24.2 km/s
  kineticEnergyGigajoules: number;
  autonomousTerminalGuidanceLocked: boolean;
  trajectoryDeflectionAchievedMmPerSec: number;
  safeguardConfidencePct: number; // 99.98%
  missionState: 'COAST_PHASE_CRUISE' | 'TERMINAL_OPTICAL_GUIDANCE' | 'IMPACT_CONFIRMED_DEFLECTED' | 'MONITORING_RECOVERY';
}

// ==========================================
// PHASE 101: Interstellar Solar Sail Propulsion & Directed-Energy Beaming Arrays
// ==========================================
export interface InterstellarSolarSailProbe {
  id: string;
  probeName: string; // e.g. 'Starlight Alpha Voyager', 'Proxima Centauri Pathfinder'
  sailMaterial: 'SILICON_NITRIDE_REFLECTIVE' | 'GRAPHENE_METASTRUCTURE' | 'DIELECTRIC_MULTILAYER';
  sailAreaSquareMeters: number; // e.g. 16 m2
  totalMassGrams: number; // e.g. 5.2 grams (gram-scale nanocraft)
  targetStarSystem: string; // e.g. 'Alpha Centauri AB / Proxima (4.24 ly)'
  relativisticVelocityPctC: number; // e.g. 20.4% speed of light (~61,200 km/s)
  projectedTransitTimeYears: number; // e.g. 21.8 years
  currentDistanceAu: number;
  propulsionStatus: 'PHASED_LASER_ACCELERATION' | 'INTERSTELLAR_CRUISE' | 'DATA_BEAMBACK' | 'PRE_LAUNCH_OPTICAL_ALIGNMENT';
}

export interface DirectedEnergyLaserArray {
  id: string;
  stationName: string; // e.g. 'Atacama 100GW Phased Optical Beaming Core', 'Lunar Far-Side Phased Emitter'
  totalLaserPowerGigawatts: number; // 100 GW phased array
  opticalApertureDiameterMeters: number; // 1000 m synthetic aperture
  wavelengthNanometers: number; // 1064 nm
  interferometricPhaseCoherencePct: number; // 99.94%
  beamingEfficiencyPct: number; // 88.6%
  stationStatus: 'STANDBY_EMITTER_TUNING' | 'TARGET_SAIL_ILLUMINATION' | 'COOLING_CYCLE_NOMINAL';
}

// ==========================================
// PHASE 102: Subsurface Ocean Cryo-Drilling & Europa / Enceladus Hydrothermal Exploration
// ==========================================
export interface SubsurfaceOceanCryobotProbe {
  id: string;
  probeName: string; // e.g. 'Europa Ice-Diver Prometheus', 'Enceladus Tiger-Stripe Sub-Surface Cryobot'
  destinationBody: 'EUROPA_OCEAN' | 'ENCELADUS_SOUTH_POLE' | 'TITAN_KRAKEN_MARE' | 'GANYMEDE_HIGH_PRESSURE_ICE';
  iceShellDepthPenetratedMeters: number; // e.g. 4,250 m
  totalIceShellThicknessMeters: number; // e.g. 15,000 m
  thermalDrillPowerThermalKw: number; // 25 kW thermal (fission-decay or laser-powered tether)
  waterSamplingSpectrometryBioSignatureScore: number; // 0.0 to 1.0 (e.g. 0.88 - chiral amino acid signatures detected)
  subOceanSonarReachMeters: number;
  missionStatus: 'MELTING_THROUGH_CRYO_SHELL' | 'OCEAN_INTERFACE_BREAKTHROUGH' | 'HYDROTHERMAL_VENT_SAMPLING' | 'ICE_STRATA_ANALYSIS';
}

export interface ExtraterrestrialHydrothermalVent {
  id: string;
  oceanLocation: string;
  ventWaterTempCelsius: number; // e.g. +64°C
  oceanSalinityPsu: number; // 35 PSU
  methaneConcentrationPpm: number;
  hydrogenSulfidePpm: number;
  potentialChemosyntheticEnergyWattsPerM2: number;
  organicBiosignatureFlag: boolean;
}

// ==========================================
// PHASE 103: Quantum Entanglement Hyper-Secure Synchronization & Interplanetary Atomic Clock Grid
// ==========================================
export interface OpticalLatticeAtomicClockNode {
  id: string;
  nodeName: string; // e.g. 'Strontium Optical Lattice Core - Earth Prime', 'Deep Space L4 Relativistic Clock'
  atomSpecies: 'STRONTIUM_87' | 'YTTERBIUM_171' | 'ALUMINUM_ION';
  clockFrequencyHertz: number; // 429228004229873.0 Hz
  fractionalFrequencyUncertainty: number; // 1.2e-19
  gravitationalRedshiftCorrectionPicoSeconds: number;
  operationalStatus: 'LATTICE_TRAP_INTERROGATION' | 'FREQUENCY_COMB_SYNCHRONIZED' | 'GRAVITATIONAL_FIELD_MAPPING';
}

export interface QuantumEntanglementSyncLink {
  id: string;
  nodeA: string;
  nodeB: string;
  entangledPhotonPairRatePerSec: number; // 50,000,000 pairs/sec
  quantumStateFidelityPct: number; // 99.85%
  interplanetaryTimeDriftSubFemtoseconds: number; // 0.04 fs
  syncProtocolState: 'CONTINUOUS_QUANTUM_LOCK' | 'PHASE_DRIFT_COMPENSATION' | 'DECOHERENCE_RECOVERY';
}

// ==========================================
// PHASE 104: Magnetospheric Magnetic Shielding & Cislunar Space Weather Defense Ring
// ==========================================
export interface MagnetosphericDeflectionShieldArray {
  id: string;
  shieldPlatformName: string; // e.g. 'Cislunar Aegis Magnetic Toroid Alpha', 'Gateway Magnetospheric Ring'
  magneticFieldStrengthTesla: number; // e.g. 3.5 Tesla
  superconductingCoilCurrentKiloAmps: number; // 45 kA
  solarCosmicRayDeflectionEfficiencyPct: number; // 98.4%
  plasmaShieldDiameterKilometers: number; // 120 km artificial protective bubble
  shieldPowerDemandMegawatts: number;
  shieldStatus: 'SHIELD_FULL_POWER' | 'CME_SURGE_DEFLECTION_ACTIVE' | 'STANDBY_TRICKLE_CHARGE';
}

export interface SolarCmeEventForecast {
  id: string;
  cmeClass: 'X_CLASS_SUPERFLARE' | 'M_CLASS_MAJOR' | 'CORONAL_HOLE_HIGH_SPEED_STREAM';
  solarWindSpeedKmPerSec: number; // 1,450 km/s
  estimatedEarthArrivalTimeHours: number; // 18.5 hours
  geomagneticStormKpIndex: number; // 8.5
  defenseShieldReadinessLevel: 'DEFENSE_TOROID_ACTIVATED' | 'ASTRONAUT_STORM_SHELTER_LOCKED' | 'SURVEILLANCE_MONITORING';
}

// ==========================================
// PHASE 105: Planetary Artificial Magnetosphere & Martian Atmosphere Restoration Terra-Engineering
// ==========================================
export interface LagrangeArtificialDipolePlatform {
  id: string;
  platformName: string; // e.g. 'Mars L1 Artificial Dipole Superconducting Beacon', 'Planetary Magnetotail Anchor'
  dipoleMagneticMomentTeslaM3: number; // 1.2e16 T*m3 (deflects solar wind around entire planet)
  orbitalStation: 'SUN_MARS_LAGRANGE_L1' | 'CISLUNAR_L2_STABILIZER' | 'VENUS_HIGH_ORBIT';
  solarWindStrippingMitigationPct: number; // 97.2% reduction in atmospheric ion escape
  atmosphericRegolithDegassingGramsPerSec: number;
  platformHealth: 'DIPOLE_FIELD_ACTIVE' | 'PLASMA_SHEATH_OPTIMIZATION' | 'COIL_CRYOGENIC_STABILIZED';
}

export interface TerraEngineeringAtmosphereMetric {
  id: string;
  targetPlanet: 'MARS' | 'VENUS_UPPER_ATMOSPHERE' | 'LUNAR_EXOSPHERE';
  surfaceAtmosphericPressureMbar: number; // e.g. 7.4 mbar (rising baseline)
  surfaceMeanTempCelsius: number; // -58.2°C
  greenhouseGasSupplementationTonsPerDay: number; // perfluorocarbons / CO2 sublimation
  annualIonAtmosphericLossTons: number; // dropped from 10,000 to 280 tons/year
  terraformingProgressDecadeTargetPct: number; // 12.8% of Century 1 milestone
}

// ==========================================
// PHASE 106: Shoppable Live Stream Broadcast Studio & Real-time Viewership (Watch Part 1)
// ==========================================
export interface LiveStreamProductTag {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  inStock: boolean;
  category: string;
  discountBadge?: string;
  timesPurchasedDuringStream: number;
}

export interface LiveChatMessage {
  id: string;
  senderName: string;
  avatarUrl: string;
  badge?: 'VIP_VIEWER' | 'TOP_FAN' | 'CHEF_MOD' | 'TECH_GURU' | 'VERIFIED_BUYER';
  text: string;
  timestamp: string;
  isPinnedAnnouncement?: boolean;
}

export interface ShoppableLiveStream {
  id: string;
  title: string;
  streamerName: string;
  streamerAvatarUrl: string;
  streamerRole: string;
  viewerCount: number;
  likeCount: number;
  category: 'FOOD_AND_DINING' | 'TECH_INNOVATION' | 'FARM_TO_TABLE' | 'AEROSPACE_EXPEDITIONS';
  videoPreviewUrl: string;
  streamQuality: '4K_60FPS' | '1080P_60FPS' | '720P_ULTRA_LOW_LATENCY';
  isLive: boolean;
  liveElapsedMinutes: number;
  featuredProducts: LiveStreamProductTag[];
  recentChat: LiveChatMessage[];
  pinnedOffer?: {
    code: string;
    description: string;
    expiresInSeconds: number;
  };
}

// ==========================================
// PHASE 107: Ultra-HD Short-Form Video Reels & Dynamic Creator Stories (Watch Part 2)
// ==========================================
export interface ReelComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  likes: number;
  timeAgo: string;
}

export interface WatchVideoReel {
  id: string;
  caption: string;
  creatorName: string;
  creatorHandle: string;
  creatorAvatarUrl: string;
  isVerified: boolean;
  videoUrl: string;
  thumbnailUrl: string;
  soundTitle: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  isLikedByUser?: boolean;
  isBookmarkedByUser?: boolean;
  durationSeconds: number;
  category: 'CULINARY_CRAFT' | 'DEEP_TECH' | 'URBAN_EXPLORE' | 'SPEED_DELIVERY' | 'EARTH_OBSERVE';
  taggedProduct?: LiveStreamProductTag;
  comments: ReelComment[];
}

// ==========================================
// PHASE 108: On-Demand Masterclasses, Curated Docuseries & Chapter Playback (Watch Part 3)
// ==========================================
export interface EpisodeChapter {
  id: string;
  timestampSeconds: number;
  title: string;
  description: string;
}

export interface DocuseriesEpisode {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  durationMinutes: number;
  thumbnailUrl: string;
  videoUrl: string;
  synopsis: string;
  releaseDate: string;
  chapters: EpisodeChapter[];
  instructorOrHost: string;
  instructorTitle: string;
  ratingScore: number;
  keyTakeaways: string[];
}

export interface MasterclassDocuseries {
  id: string;
  seriesTitle: string;
  genre: 'CULINARY_ACADEMY' | 'PLANETARY_ENGINEERING' | 'LOGISTICS_REVOLUTION' | 'DEEP_TECH_FRONTIER';
  leadInstructor: string;
  instructorCredentials: string;
  totalEpisodes: number;
  totalHours: number;
  heroBannerUrl: string;
  synopsis: string;
  episodes: DocuseriesEpisode[];
  audienceRating: number;
  difficultyLevel: 'ALL_LEVELS' | 'INTERMEDIATE' | 'ADVANCED_TECHNICAL';
}

// ==========================================
// PHASE 109: Multi-Angle Planetary Telemetry & Deep-Space Live Cam Feeds (Watch Part 4)
// ==========================================
export interface PlanetaryLiveCamera {
  id: string;
  camName: string;
  locationLabel: string;
  vesselOrInstallation: 'ISS_ORBITAL_STATION' | 'OCEANIC_MARIANA_ABYSS' | 'MARS_PERSEVERANCE_ROVER' | 'STARBASE_ORBITAL_LAUNCHPAD' | 'CHILE_ATACAMA_OBSERVATORY';
  feedResolution: '4K_ULTRA_HD' | '1080P_ENHANCED_OPTICS' | 'INFRARED_SPECTRUM_THERMAL';
  feedUrl: string;
  aspectRatio: string;
  spectralFilterMode: 'OPTICAL_TRUE_COLOR' | 'INFRARED_THERMOGRAPHY' | 'MULTISPECTRAL_ATMOSPHERE';
  orbitalVelocityKmPerSec?: number;
  altitudeKm?: number;
  coordinates: {
    lat: number;
    lng: number;
    targetName?: string;
  };
  radiationFluxMicroSievertsPerHour?: number;
  solarIlluminationPct: number;
  telemetryNotes: string;
}

// ==========================================
// PHASE 110: Synchronized Social Watch Party Rooms & Group Co-Ordering Tray (Watch Part 5)
// ==========================================
export interface WatchPartyParticipant {
  id: string;
  name: string;
  avatarUrl: string;
  isHost: boolean;
  isSpeaking: boolean;
  selectedDishCount: number;
}

export interface WatchPartyRoom {
  id: string;
  roomCode: string;
  roomTitle: string;
  hostName: string;
  activeVideoTitle: string;
  playbackPositionSeconds: number;
  playbackDurationSeconds: number;
  isPlaying: boolean;
  participants: WatchPartyParticipant[];
  groupOrderTray: {
    restaurantName: string;
    items: {
      userId: string;
      userName: string;
      dishName: string;
      price: number;
    }[];
    subtotal: number;
    isOrderingLocked: boolean;
  };
  roomMessages: {
    id: string;
    senderName: string;
    avatarUrl: string;
    text: string;
    time: string;
  }[];
}

// ==========================================
// PHASE 111: Holographic Spatial Table Reservation & Volumetric Dining Feeds (Important Places)
// ==========================================
export interface HolographicTableReservation {
  id: string;
  restaurantId: string;
  restaurantName: string;
  tableNumber: string;
  seatingZone: 'PANORAMIC_TERRACE' | 'CHEF_COUNTER_VIP' | 'ATRIUM_WATERFALL' | 'OBSERVATORY_DOME';
  guestCapacity: number;
  selectedGuestCount: number;
  reservationTimeSlot: string;
  spatialCoordinates: { x: number; y: number; z: number };
  volumetricPreviewModelUrl: string;
  photogrammetryResolutionMm: number;
  holographicHostGreetingEnabled: boolean;
  arSightlines3DConfirmed: boolean;
  signatureDishPreOrdered?: string;
  depositAmountUsd: number;
  status: 'PENDING_CONFIRMATION' | 'HOLO_RESERVED' | 'SEATED';
}

export interface VolumetricDiningFeed {
  id: string;
  restaurantId: string;
  restaurantName: string;
  chefName: string;
  dishName: string;
  cuisineCategory: string;
  photogrammetryModelUrl: string;
  voxelDensityMillions: number;
  livePlatingDurationSeconds: number;
  currentViewerCount: number;
  instantTableBookAvailable: boolean;
  priceUsd: number;
}

// ==========================================
// PHASE 112: Neural & Biometric Sensory Synapse Flavor Synthesizer
// ==========================================
export interface NeuralSynapseProfile {
  id: string;
  userId: string;
  eegBandAlphaRelaxation: number; // 0-100%
  eegBandBetaFocus: number; // 0-100%
  eegBandThetaDeepCalm: number; // 0-100%
  umamiAffinityPct: number;
  sweetnessSensitivityPct: number;
  acidCrispnessPreferencePct: number;
  spicyThresholdScoville: number;
  circadianDigestivePacingActive: boolean;
  bloodGlucoseTargetWindowMgDl: { min: number; max: number };
  synapseScoreNormalized: number;
  recommendedImportantDish: string;
  recommendedPlaceName: string;
  recommendedPlaceId: string;
}

export interface NeuroGastronomyAromaSession {
  sessionId: string;
  targetSensoryMood: 'CALM_ZEN' | 'METABOLIC_ENERGY' | 'DEEP_FOCUS' | 'CULINARY_EUPHORIA';
  diffusedAromaCompound: string;
  neuralSyncConfidencePct: number;
  activeBioHarmonicFrequencyHz: number;
  ambientBinauralPacing: boolean;
}

// ==========================================
// PHASE 113: Deep Earth Geothermal & Sub-Oceanic Hydrothermal Food Vaults
// ==========================================
export interface GeothermalHydrothermalVault {
  id: string;
  vaultCode: string;
  facilityName: string;
  locationRegion: string;
  depthMeters: number;
  thermalGradientCelsius: number;
  mineralEnrichmentIndex: number;
  storedHeirloomCropsCount: number;
  heritageCellularStockCount: number;
  hydrothermalTurbinePowerKw: number;
  geothermalHeatPumpCop: number;
  preservationStatus: 'CRYO_STABILIZED' | 'ACTIVE_GEOCULTURE' | 'VAULT_SECURE';
  associatedImportantPlaces: string[];
}

// ==========================================
// PHASE 114: Stratospheric High-Altitude Solar Airship Sky-Ports & Sub-Orbital Drop Pods
// ==========================================
export interface StratosphericAirshipSkyPort {
  id: string;
  airshipCallsign: string;
  currentAltitudeKm: number;
  solarArrayOutputKw: number;
  stratosphericWindKmh: number;
  dockingPayloadCapacityKg: number;
  subOrbitalGlidePodsReady: number;
  activeGlobalDeliveryCorridors: {
    originCity: string;
    destinationCity: string;
    flightMinutes: number;
    machVelocity: number;
  }[];
  temperatureControlledReentryShield: boolean;
  dockingStatus: 'STATION_KEEPING' | 'DISPATCHING_POD' | 'RECEIVING_PAYLOAD';
}

// ==========================================
// PHASE 115: Universal Bio-Synthetic Molecular Cuisine Synthesizer & Nanoscale Replicator
// ==========================================
export interface MolecularCuisineReplicator {
  id: string;
  replicatorModel: string;
  peptideBioMatrixLevelPct: number;
  atomicResolutionNanometers: number;
  activeSynthesizingRecipe?: {
    recipeName: string;
    historicOriginYear: number;
    originImportantPlace: string;
    progressPct: number;
    etaSeconds: number;
    nutritionalPurityPct: number;
    zeroCellWasteVerified: boolean;
  };
  aminoAcidCartridges: {
    compound: string;
    fillPct: number;
    status: 'OPTIMAL' | 'REPLENISH_SOON';
  }[];
  totalSynthesizedDishes: number;
  systemPowerEfficiencyKwPerKg: number;
}

// ==========================================
// PHASE 116: Quantum Entangled Hyper-Logistics & Instantaneous Courier Telemetry
// ==========================================
export interface QuantumEntangledCourierTelemetry {
  id: string;
  orderId: string;
  recipientImportantPlace: string;
  dispatchHub: string;
  entangledPairId: string;
  quantumStateFidelityPct: number;
  bellStatePolarizationAngleDeg: number;
  transitPhase: 'ENTANGLEMENT_PREP' | 'SPATIAL_COLLAPSE_IN_TRANSIT' | 'LOCAL_CONTAINMENT_LOCKED' | 'DELIVERY_VERIFIED';
  targetArrivalCountdownSeconds: number;
  thermalPreservationKelvin: number;
  zeroDecoherenceVerified: boolean;
}

// ==========================================
// PHASE 117: Sub-Micron Cryo-Preserved Seed & Heirloom Biodiversity Vaults
// ==========================================
export interface CryoBiodiversitySeedVault {
  id: string;
  facilityName: string;
  geographicalZone: string;
  linkedImportantPlace: string;
  cryoNitrogenTankStatus: 'OPTIMAL' | 'REPLENISHING' | 'SEALED';
  vaultTemperatureKelvin: number;
  heirloomSpeciesCount: number;
  indigenousCropHeritagePurityPct: number;
  permafrostDepthMeters: number;
  activeGerminationTrial?: {
    cropName: string;
    germinationRatePct: number;
    daysInCryoStasis: number;
    expectedHarvestYieldKg: number;
  };
  radiationShieldIntegrityPct: number;
}

// ==========================================
// PHASE 118: Magnetically Levitated Hyper-Loop Pneumatic Dining Tube
// ==========================================
export interface HyperloopPneumaticTransitPod {
  id: string;
  tubeRouteName: string;
  originHub: string;
  destinationImportantPlace: string;
  currentVelocityKmh: number;
  maxVelocityKmh: number;
  tubeVacuumPressureMillibar: number;
  magneticLevitationGapMm: number;
  activeDishesInTransit: {
    dishName: string;
    portionCount: number;
    inertialDampenerStabilizationPct: number;
    servingTemperatureCelsius: number;
  }[];
  capsuleIntegrityStatus: 'LEVITATING_CRUISE' | 'ACCELERATING' | 'DECELERATING_DOCK' | 'MAINTENANCE_BAY';
}

// ==========================================
// PHASE 119: Planetary Atmosphere Solar-Reflectance & Thermal Bio-Canopy Agro-Forestry
// ==========================================
export interface SolarReflectanceBioCanopyDome {
  id: string;
  canopyLocation: string;
  associatedImportantPlace: string;
  totalCanopyAreaSqKm: number;
  albedoReflectanceCoefficient: number;
  microclimateTempDeltaCelsius: number;
  soilMoistureRetentionPct: number;
  activeBioShieldModes: ('SOLAR_DIFFUSION' | 'DROUGHT_SHIELD' | 'POLLINATOR_CORRIDOR' | 'NATIVE_HABITAT_LOCK')[];
  photosyntheticEfficiencyPct: number;
  netNegativeCarbonTonsPerDay: number;
  communityHarvestAvailableKg: number;
}

// ==========================================
// PHASE 120: Inter-Civilization Autonomous Heritage Recipe Archivist & Quantum Taste Capsule
// ==========================================
export interface QuantumHeritageTasteCapsule {
  id: string;
  recipeName: string;
  culturalOriginRegion: string;
  curatorImportantPlace: string;
  quantumTasteSignatureHash: string;
  molecularScentCompoundsCount: number;
  archivedDateIso: string;
  preservationFidelityPct: number;
  audioSensoryOralHistoryUrl?: string;
  timelessTasteVector: {
    umami: number;
    sweetness: number;
    acidity: number;
    salinity: number;
    spiciness: number;
    aromaVolatiles: number;
  };
  restorationStatus: 'ARCHIVED_PERPETUAL' | 'SYNTHESIS_VERIFIED' | 'COMMUNITY_SHARED';
}

// ==========================================
// PHASE 121: Planetary Geo-Resonance Seismic Damping & Infrastructure Tectonic Shield
// ==========================================
export interface TectonicResonanceShieldStation {
  id: string;
  stationName: string;
  faultLineZone: string;
  shieldedImportantPlace: string;
  harmonicDampingFrequencyHz: number;
  piezoElectricAbsorptionEfficiencyPct: number;
  tectonicStressIndex: number;
  shieldIntegrityPct: number;
  activeDampingStatus: 'COUNTER_OSCILLATING' | 'SEISMIC_QUIESCENT' | 'HIGH_MAGNITUDE_ABSORBING';
  dissipatedMegaJoules: number;
  surroundingStabilityRadiusKm: number;
}

// ==========================================
// PHASE 122: Atmospheric Atmospheric-Water Nanotube Condensation & Solar Desalination Harvesters
// ==========================================
export interface AtmosphericNanotubeWaterHarvester {
  id: string;
  harvesterName: string;
  deploymentLocation: string;
  servicedImportantPlace: string;
  dailyYieldLiters: number;
  mineralizationFormula: 'ALPINE_SPRING' | 'MINERAL_RICH_TEFF_BREW' | 'ELECTROLYTE_INFUSED';
  nanotubeSurfaceAreaSqMeters: number;
  humidityCaptureThresholdPct: number;
  solarPhotothermalEfficiencyPct: number;
  filtrationPurityPct: number;
  storageReservoirLevelPct: number;
  dispenseStatus: 'OPTIMAL_HARVESTING' | 'RESERVOIR_FULL' | 'THERMAL_DESALINATING';
}

// ==========================================
// PHASE 123: Sub-Crustal Magma Geothermal Power Tap & Supercritical Energy Wellheads
// ==========================================
export interface SupercriticalGeothermalWellhead {
  id: string;
  wellheadName: string;
  riftGeologicalBasin: string;
  poweredImportantPlace: string;
  wellheadDepthMeters: number;
  magmaChamberDistanceKm: number;
  downholePressureBar: number;
  supercriticalSteamTempCelsius: number;
  megawattOutputCapacity: number;
  currentTurbineLoadPct: number;
  zeroEmissionsClosedLoopVerified: boolean;
  gridInjectionStatus: 'BASELOAD_MAXIMAL' | 'PEAK_COMMERCE_BOOST' | 'THERMAL_BALANCING';
}

// ==========================================
// PHASE 124: Autonomous Regenerative Ocean Kelp Bio-Refinery & Blue Carbon Sinks
// ==========================================
export interface OceanKelpBioRefineryPlatform {
  id: string;
  platformName: string;
  maritimeZone: string;
  supplyingImportantPlace: string;
  seafloorAnchoredDepthMeters: number;
  kelpCanopyAreaHectares: number;
  dailyBioPlasticPackagingYieldKg: number;
  microNutrientOmegaYieldLiters: number;
  oceanAcidificationBufferingPhDelta: number;
  sequestrationCarbonTonsYear: number;
  autonomousHarvesterDronesActive: number;
  refineryOperationalStatus: 'REFINING_PACKAGING' | 'NUTRIENT_EXTRACTION' | 'CANOPY_GROWTH_CYCLE';
}

// ==========================================
// PHASE 125: Galactic Horizon Gravitational Wave Chronometer & Relativistic Order Ledger
// ==========================================
export interface RelativisticGravitationalChronometer {
  id: string;
  chronometerNodeId: string;
  interplanetaryRelayStation: string;
  synchronizedImportantPlace: string;
  gravitationalStrainMetricH: string; // e.g. "1.24e-21"
  relativisticTimeDilationDriftPicoSeconds: number;
  quantumConsensusBlockHeight: number;
  tamperProofProofOfGravityStatus: 'CONTINUOUS_LIGO_LOCK' | 'WARP_COMPENSATION' | 'HORIZON_SYNCHRONIZED';
  validatedUniversalTransactionsCount: number;
  planetaryCivilizationPurityPct: number;
}

// ==========================================
// PHASE 126: Pan-African Multi-Modal Dispatch & Unified Cross-Border Delivery Fleet
// ==========================================
export interface PanAfricanMultiModalCourierFleet {
  id: string;
  fleetHubName: string;
  regionalCountryCorridor: string; // e.g. "Ethiopia - Kenya - South Africa Express"
  anchoredImportantPlace: string;
  activeTransportModes: ('EV_BODA_BODA' | 'SOLAR_BAJAJ_TUKTUK' | 'ELECTRIC_CARGO_VAN' | 'VTOL_LOGISTICS_DRONE')[];
  availableCouriersCount: number;
  activeDispatchedDeliveriesCount: number;
  averageDeliveryMinutes: number;
  fuelCarbonSavedKgPerDay: number;
  offlineSmsMeshDispatchEnabled: boolean;
  hubReadinessStatus: 'DISPATCHING_OPTIMAL' | 'HIGH_DEMAND_SURGE' | 'CROSS_BORDER_CLEARING';
}

// ==========================================
// PHASE 127: Offline-First USSD, SMS Mesh & Rural Last-Mile Telecommunication Hub
// ==========================================
export interface USSDOfflineMeshRelayStation {
  id: string;
  stationName: string;
  telecomCarriersIntegrated: string[]; // e.g. ["Ethio Telecom", "Safaricom M-Pesa", "MTN", "Airtel"]
  connectedImportantPlace: string;
  ussdShortCodeDial: string; // e.g. "*998# EABAY"
  smsOrderProtocolLatencySeconds: number;
  meshCoverageRadiusKm: number;
  dailyOfflineOrdersProcessed: number;
  zeroInternetSyncSuccessRatePct: number;
  batteryBackupSolarHours: number;
  stationOperationalStatus: 'ACTIVE_MESH_RELAY' | 'HIGH_USSD_TRAFFIC' | 'LOCAL_CACHE_SYNCING';
}

// ==========================================
// PHASE 128: Intra-African Borderless Digital Escrow & Instant Multi-Currency Settlement Grid
// ==========================================
export interface CrossBorderEscrowSettlementEngine {
  id: string;
  settlementPairId: string; // e.g. "ETB_KES_ZAR_UGX"
  clearingGatewayName: string;
  associatedImportantPlace: string;
  supportedCurrencies: string[]; // ETB, KES, ZAR, UGX, NGN, USD, EUR
  instantSettlementSpeedSeconds: number;
  escrowDisputeRatePct: number;
  dailyCrossBorderVolumeUsd: number;
  zeroFxSpreadGuarantee: boolean;
  centralBankAfCFTAComplianceScorePct: number;
  settlementEngineStatus: 'INSTANT_LIQUIDITY_OPEN' | 'CLEARING_BATCH' | 'AUDIT_VERIFIED';
}

// ==========================================
// PHASE 129: Solar Cold-Chain Hyper-Local Refrigerated Lockers & Farmer-Direct Hub
// ==========================================
export interface SolarColdChainLockerHub {
  id: string;
  hubName: string;
  urbanZone: string;
  partnerImportantPlace: string;
  totalTemperatureControlledCompartments: number;
  occupiedCompartmentsCount: number;
  compartmentTemperatureRangeCelsius: {
    min: number;
    max: number;
  };
  solarBatteryAutonomyHours: number;
  directFromFarmerBatchActive: {
    produceName: string;
    farmerName: string;
    harvestTimeIso: string;
    freshnessPurityGrade: 'GRADE_A_ORGANIC' | 'EXPORT_PREMIUM';
    availableKilos: number;
  };
  lockerAccessMethod: 'QR_ONE_TAP' | 'USSD_OTP_PASSCODE' | 'BLE_PROXIMITY';
}

// ==========================================
// PHASE 130: Autonomous Precision Drone Delivery Corridor & Sky-Highway Traffic Controller
// ==========================================
export interface PrecisionSkyHighwayCorridor {
  id: string;
  corridorName: string;
  airspaceAltitudeMeters: number;
  originImportantPlace: string;
  destinationLandingPad: string;
  activeDronesInFlight: number;
  maxAirCorridorSpeedKmh: number;
  windShearResistanceLevel: number;
  realtimeCollisonAvoidanceStatus: 'ACTIVE_RADAR_AI_LOCK' | 'SAFE_AIRSPACE_CLEAR' | 'WEATHER_DIVERSION';
  parachutedDropAccuracyCentimeters: number;
  completedAutonomousSortiesCount: number;
}

// ==========================================
// PHASE 131: Hyper-Local African Landmark Geocoding & Photo-Verified Gate Dispatch
// ==========================================
export interface AfricanLandmarkDispatchNode {
  id: string;
  landmarkName: string;
  city: string;
  country: string;
  what3wordsCode: string;
  plusCode: string;
  landmarkCategory: 'PETROL_STATION' | 'ROUNDABOUT_SQUARE' | 'FAMOUS_MARKET' | 'SECURITY_BARRIER_GATE' | 'CIVIC_MONUMENT';
  gatePassRequired: boolean;
  gatePassSecurityCode?: string;
  landmarkPhotoUrl: string;
  audioDirectionsPrompt: string;
  linkedImportantPlaces: string[];
  lastDispatchedOrderTime: string;
}

// ==========================================
// PHASE 132: Multi-Modal Boda-Boda, Bajaj, Tuk-Tuk & EV Swap Fleet Dispatch
// ==========================================
export interface AfricanMultiModalFleetVehicle {
  id: string;
  vehicleType: 'BODA_BODA_MOTORCYCLE' | 'BAJAJ_TUK_TUK' | 'SOLAR_EV_CARGO_BIKE' | 'FOUR_WHEEL_VAN';
  plateNumber: string;
  driverName: string;
  driverPhone: string;
  batterySwapStationNear: string;
  currentBatteryPercent: number;
  activePillionOrdersCount: number;
  roughTerrainSuspensionRating: number;
  operationalCity: string;
  assignedRestaurant: string;
  status: 'EN_ROUTE_PICKUP' | 'AT_RESTAURANT' | 'NAVIGATING_UNPAVED_CORRIDOR' | 'DELIVERED_AT_GATE';
}

// ==========================================
// PHASE 133: Pan-African Instant Driver Cash-Out & Zero-Fee Mobile Money Grid
// ==========================================
export interface InstantDriverPayoutTransaction {
  id: string;
  driverId: string;
  driverName: string;
  provider: 'TELEBIRR' | 'CBE_BIRR' | 'M_PESA' | 'MTN_MOMO' | 'AIRTEL_MONEY' | 'CHAPA_ESCROW';
  amount: number;
  currency: 'ETB' | 'KES' | 'NGN' | 'UGX' | 'RWF' | 'GHS' | 'USD';
  transactionRef: string;
  instantDisbursalStatus: 'DISBURSED_INSTANTLY' | 'ESCROW_SETTLED';
  disbursementLatencySeconds: number;
  timestampIso: string;
}

// ==========================================
// PHASE 134: Ultra-Low Bandwidth Lite Mode & Voice-Assisted Order Dispatch
// ==========================================
export interface AfricanLowBandwidthOrderSession {
  id: string;
  clientMode: 'LITE_2G_PACKET' | 'VOICE_ASSISTED_AMHARIC' | 'VOICE_ASSISTED_SWAHILI' | 'OFFLINE_SMS_BACKED';
  compressedPayloadKb: number;
  voiceTranscript?: string;
  resolvedMenuDish: string;
  selectedRestaurantName: string;
  networkLatencyMs: number;
  batteryOptimizationLevel: string;
  orderStatus: 'QUEUED_LOW_DATA' | 'CONFIRMED_VOICE_AI' | 'DISPATCHED_TO_BODA';
}

// ==========================================
// PHASE 135: Pan-African Cold-Chain Agro-Hub & Cooperative Farm-to-Table Dispatch
// ==========================================
export interface PanAfricanFarmCooperativeHub {
  id: string;
  cooperativeName: string;
  country: string;
  farmingRegion: string;
  primaryProduce: string;
  solarRefrigeratedTransitTempCelsius: number;
  destinationCity: string;
  directRestaurantPartners: string[];
  certifiedOrganicStandard: boolean;
  bulkAvailableMetricTons: number;
  fairTradeDirectPayoutPercent: number;
  activeDispatchVansCount: number;
}




// ==========================================
// PHASE 136: Pan-African Cross-Border Freight & AfCFTA Corridor Clearance
// ==========================================
export interface AfCftaFreightCorridorNode {
  id: string;
  corridorName: string;
  originCity: string;
  originCountry: string;
  destinationCity: string;
  destinationCountry: string;
  transitDistanceKm: number;
  customsBorderPost: string;
  activeTrucksEnRoute: number;
  eSealStatus: 'LOCKED_VERIFIED' | 'TAMPER_CLEAR' | 'TRANSIT_APPROVED';
  averageBorderClearanceHours: number;
  tariffSavingsPercent: number;
  primaryFreightTypes: string[];
  liveTelemetry: {
    driverName: string;
    cargoTonnes: number;
    sealBatteryPercent: number;
    temperatureCelsius: number;
    eSealQrCode: string;
  };
}

// ==========================================
// PHASE 137: Sovereign African Vaccine & Cold-Chain Medical Supply Grid (LifeLine Express)
// ==========================================
export interface SovereignVaccineColdChainNode {
  id: string;
  medicalFacilityName: string;
  city: string;
  country: string;
  supplyType: 'VACCINES' | 'INSULIN' | 'BLOOD_UNITS' | 'ANTIVENOM' | 'EMERGENCY_SURGICAL';
  targetTempRangeCelsius: string;
  currentLiveTempCelsius: number;
  potenceIntegrityScore: number;
  coldBoxBatteryHours: number;
  dispatchCourierType: 'SOLAR_MOTO' | 'MED_EV' | 'VTOL_DRONE';
  etaMinutes: number;
  assignedHospital: string;
  urgentStatus: 'CRITICAL_DISPATCH' | 'MONITORED_TRANSIT' | 'DELIVERED_COLD';
}

// ==========================================
// PHASE 138: Pan-African Circular Economy & EV Battery Second-Life Mesh
// ==========================================
export interface CircularBatterySecondLifeNode {
  id: string;
  batteryPackId: string;
  previousVehicleType: 'BODA_BODA' | 'BAJAJ_RICKSHAW' | 'EV_CARGO_VAN';
  currentSOHPercent: number;
  totalDischargeCycles: number;
  secondLifeApplication: 'STREET_FOOD_KIOSK' | 'SOLAR_HOME_SYSTEM' | 'CLINIC_BACKUP' | 'FARM_WATER_PUMP';
  microgridPartnerName: string;
  locationCity: string;
  carbonOffsetKg: number;
  driverTradeInCredits: number;
  healthStatus: 'OPTIMAL_SECOND_LIFE' | 'ACTIVE_STORAGE' | 'READY_REPAIR';
}

// ==========================================
// PHASE 139: Multi-Lingual African Voice AI & Dialect Dispatch Hub
// ==========================================
export interface PanAfricanVoiceDialectSession {
  id: string;
  languageCode: 'am' | 'om' | 'ti' | 'sw' | 'yo' | 'ha' | 'ig' | 'zu';
  languageName: string;
  nativeScriptSample: string;
  recordedAudioDurationSeconds: number;
  transcribedOrderText: string;
  translatedEnglishSummary: string;
  confidenceScore: number;
  detectedFoodItems: string[];
  targetRestaurantId: string;
  targetRestaurantName: string;
  deliveryLandmarkNote: string;
  audioVoicePrompt: string;
}

// ==========================================
// PHASE 140: Pan-African Merchant Micro-Equity & Cooperative Community Treasury
// ==========================================
export interface MerchantCooperativeTreasuryNode {
  id: string;
  cooperativeHubName: string;
  country: string;
  city: string;
  activeMerchantPartnersCount: number;
  activeRiderMembersCount: number;
  totalTreasuryBalanceUsd: number;
  totalBirrEquivalent: number;
  memberDividendsDistributedUsd: number;
  activeEmergencyLoansCount: number;
  approvedRepairGrantsCount: number;
  democraticProposalsCount: number;
  topProposalTitle: string;
  votingDeadline: string;
  cooperativeVotePassedPercent: number;
}
