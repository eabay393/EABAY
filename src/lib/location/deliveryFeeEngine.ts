import { LocationData, ServiceArea } from '../../types';
import { getCountryByCode } from '../../data/countries';
import { calculateDistanceKm } from './geocodingService';

export interface DeliveryFeeParams {
  businessLocation?: LocationData;
  customerLocation: LocationData | null;
  orderType?: 'DELIVERY' | 'PICKUP' | 'EAT_IN';
  orderSubtotal?: number;
  weightKg?: number;
  businessDeliveryFee?: number;
  matchedServiceArea?: ServiceArea;
}

export interface DeliveryFeeResult {
  available: boolean;
  fee: number;
  currency: string;
  currencySymbol: string;
  distanceKm?: number;
  estimatedMinutes?: number;
  isFreeDelivery?: boolean;
  breakdown: string[];
  reason?: string;
}

export const calculateDeliveryFee = (params: DeliveryFeeParams): DeliveryFeeResult => {
  const {
    businessLocation,
    customerLocation,
    orderType = 'DELIVERY',
    orderSubtotal = 0,
    weightKg = 1,
    businessDeliveryFee,
    matchedServiceArea
  } = params;

  // 1. Pickup & Eat-in orders incur zero delivery fee
  if (orderType === 'PICKUP' || orderType === 'EAT_IN') {
    const country = getCountryByCode(customerLocation?.countryCode || businessLocation?.countryCode);
    return {
      available: true,
      fee: 0,
      currency: country?.currencyCode || 'USD',
      currencySymbol: country?.currencySymbol || '$',
      breakdown: [orderType === 'PICKUP' ? 'Self-Pickup: No delivery charge' : 'Dine-In: No delivery charge']
    };
  }

  // 2. Validate customer location presence
  if (!customerLocation) {
    return {
      available: false,
      fee: 0,
      currency: 'USD',
      currencySymbol: '$',
      breakdown: [],
      reason: 'DELIVERY FEE UNAVAILABLE: Please set delivery destination'
    };
  }

  // 3. Resolve Country & Settings
  const countryCode = customerLocation.countryCode || businessLocation?.countryCode;
  const country = getCountryByCode(countryCode);

  if (!country || !country.deliverySettings) {
    // If no fee configuration exists, strictly state UNAVAILABLE per Section 14
    return {
      available: false,
      fee: 0,
      currency: 'USD',
      currencySymbol: '$',
      breakdown: [],
      reason: 'DELIVERY FEE UNAVAILABLE'
    };
  }

  const {
    baseDeliveryFee,
    perKmRate,
    minDeliveryFee,
    freeDeliveryThreshold,
    currency,
    currencySymbol
  } = country.deliverySettings;

  const breakdown: string[] = [];

  // 4. Check Free Delivery Threshold
  if (freeDeliveryThreshold && orderSubtotal >= freeDeliveryThreshold) {
    breakdown.push(`Free delivery qualified for orders over ${currencySymbol}${freeDeliveryThreshold.toFixed(2)}`);
    return {
      available: true,
      fee: 0,
      currency,
      currencySymbol,
      isFreeDelivery: true,
      breakdown
    };
  }

  // 5. Check Matched Service Area Fee Override
  if (matchedServiceArea && typeof matchedServiceArea.deliveryFee === 'number' && matchedServiceArea.deliveryFee >= 0) {
    breakdown.push(`Zone Rate (${matchedServiceArea.city || matchedServiceArea.district || 'Service Area'}): ${currencySymbol}${matchedServiceArea.deliveryFee.toFixed(2)}`);
    return {
      available: true,
      fee: matchedServiceArea.deliveryFee,
      currency,
      currencySymbol,
      breakdown
    };
  }

  // 6. Check Business Custom Flat Delivery Fee
  if (typeof businessDeliveryFee === 'number' && businessDeliveryFee >= 0) {
    breakdown.push(`Merchant Standard Delivery Rate: ${currencySymbol}${businessDeliveryFee.toFixed(2)}`);
    return {
      available: true,
      fee: businessDeliveryFee,
      currency,
      currencySymbol,
      breakdown
    };
  }

  // 7. Distance-based calculation if coordinates are available
  let distanceKm: number | undefined;
  const bCoords = businessLocation?.coordinates || (businessLocation?.latitude && businessLocation?.longitude ? { lat: businessLocation.latitude, lng: businessLocation.longitude } : undefined);
  const cCoords = customerLocation.coordinates || (customerLocation.latitude && customerLocation.longitude ? { lat: customerLocation.latitude, lng: customerLocation.longitude } : undefined);

  if (bCoords && cCoords) {
    distanceKm = calculateDistanceKm(bCoords.lat, bCoords.lng, cCoords.lat, cCoords.lng);
  }

  let calculatedFee = baseDeliveryFee;
  breakdown.push(`Base Delivery: ${currencySymbol}${baseDeliveryFee.toFixed(2)}`);

  if (distanceKm !== undefined) {
    const roundedDist = Math.round(distanceKm * 10) / 10;
    const distanceFee = roundedDist * perKmRate;
    calculatedFee += distanceFee;
    breakdown.push(`Distance (${roundedDist} km × ${currencySymbol}${perKmRate.toFixed(2)}/km): ${currencySymbol}${distanceFee.toFixed(2)}`);
  }

  // 8. Package weight surcharge (for heavy items > 5kg)
  if (weightKg > 5) {
    const extraWeight = weightKg - 5;
    const weightFee = extraWeight * (perKmRate * 0.5);
    calculatedFee += weightFee;
    breakdown.push(`Heavy item surcharge (${extraWeight.toFixed(1)} kg over 5kg): ${currencySymbol}${weightFee.toFixed(2)}`);
  }

  // Enforce minimum fee
  if (calculatedFee < minDeliveryFee) {
    calculatedFee = minDeliveryFee;
    breakdown.push(`Minimum Delivery Fee adjustment: ${currencySymbol}${minDeliveryFee.toFixed(2)}`);
  }

  const finalFee = Math.round(calculatedFee * 100) / 100;

  const estimatedMinutes = matchedServiceArea?.estimatedDeliveryMin || 
    (distanceKm !== undefined ? Math.max(20, Math.round(15 + distanceKm * 2.5)) : 30);

  return {
    available: true,
    fee: finalFee,
    currency,
    currencySymbol,
    distanceKm,
    estimatedMinutes,
    breakdown
  };
};
