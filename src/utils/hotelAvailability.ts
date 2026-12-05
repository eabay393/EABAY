import { Room, Hotel, HotelBooking } from '../types';

export interface AvailabilityResult {
  available: boolean;
  reason?: string;
  remainingRooms: number;
}

export interface StayPricingResult {
  nights: number;
  subtotal: number;
  discount: number;
  taxesAndFees: number;
  totalAmount: number;
}

/**
 * Calculates number of nights between two YYYY-MM-DD strings.
 */
export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const inDate = new Date(checkIn + 'T00:00:00');
  const outDate = new Date(checkOut + 'T00:00:00');
  const diffTime = outDate.getTime() - inDate.getTime();
  if (diffTime <= 0) return 0;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Checks whether two date ranges [s1, e1) and [s2, e2) overlap.
 */
export function doDateRangesOverlap(
  checkIn1: string,
  checkOut1: string,
  checkIn2: string,
  checkOut2: string
): boolean {
  return checkIn1 < checkOut2 && checkOut1 > checkIn2;
}

/**
 * Generates an array of date strings (YYYY-MM-DD) between checkIn and checkOut (exclusive of checkOut day).
 */
export function getStayDates(checkIn: string, checkOut: string): string[] {
  const dates: string[] = [];
  if (!checkIn || !checkOut || checkOut <= checkIn) return dates;

  const current = new Date(checkIn + 'T00:00:00');
  const end = new Date(checkOut + 'T00:00:00');

  while (current < end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

/**
 * Verifies real room availability against hotel status, room inventory, blocked dates, and confirmed bookings.
 */
export function checkRoomAvailability(
  room: Room,
  hotel: Hotel,
  checkIn: string,
  checkOut: string,
  allBookings: HotelBooking[]
): AvailabilityResult {
  // 1. Hotel approval
  if (hotel.status !== 'APPROVED') {
    return {
      available: false,
      reason: 'Hotel is currently not accepting reservations',
      remainingRooms: 0
    };
  }

  // 2. Room basic status
  if (room.isAvailable === false) {
    return {
      available: false,
      reason: 'Room category is currently disabled by property management',
      remainingRooms: 0
    };
  }

  // 3. Date validity
  const nights = calculateNights(checkIn, checkOut);
  if (nights <= 0) {
    return {
      available: false,
      reason: 'Check-out date must be at least one day after check-in',
      remainingRooms: 0
    };
  }

  // 4. Blocked dates check
  const stayDates = getStayDates(checkIn, checkOut);
  const blockedDates = room.blockedDates || [];
  const hasBlockedDate = stayDates.some(d => blockedDates.includes(d));
  if (hasBlockedDate) {
    return {
      available: false,
      reason: 'Selected dates are blocked for scheduled maintenance',
      remainingRooms: 0
    };
  }

  // 5. Overlapping active bookings check
  // Active bookings are PENDING, CONFIRMED, or CHECKED_IN
  const activeBookings = allBookings.filter(
    b => b.roomId === room.id && ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(b.status)
  );

  const overlappingBookings = activeBookings.filter(b =>
    doDateRangesOverlap(checkIn, checkOut, b.checkIn, b.checkOut)
  );

  const totalCapacity = room.totalRooms ?? 1;
  const remaining = totalCapacity - overlappingBookings.length;

  if (remaining <= 0) {
    return {
      available: false,
      reason: 'Sold out for selected dates',
      remainingRooms: 0
    };
  }

  return {
    available: true,
    remainingRooms: remaining
  };
}

/**
 * Calculates strict, transparent pricing without hidden fees.
 */
export function calculateStayPricing(
  pricePerNight: number,
  nights: number,
  discountPercentage = 0,
  taxRate = 0.10 // 10% standard hotel & local tourism tax
): StayPricingResult {
  const safeNights = Math.max(1, nights);
  const subtotal = Math.round(pricePerNight * safeNights * 100) / 100;
  const discount = discountPercentage > 0 ? Math.round(subtotal * (discountPercentage / 100) * 100) / 100 : 0;
  const discountedSubtotal = subtotal - discount;
  const taxesAndFees = Math.round(discountedSubtotal * taxRate * 100) / 100;
  const totalAmount = Math.round((discountedSubtotal + taxesAndFees) * 100) / 100;

  return {
    nights: safeNights,
    subtotal,
    discount,
    taxesAndFees,
    totalAmount
  };
}
