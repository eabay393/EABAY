import { LocationData, ServiceArea } from '../../types';
import { calculateDistanceKm } from './geocodingService';

export interface BusinessLocationProfile {
  id: string;
  name?: string;
  businessType?: string;
  status?: string;
  isOpen?: boolean;
  openingHours?: {
    open?: string;
    close?: string;
    days?: number[];
  };
  location?: LocationData;
  countryCode?: string;
  serviceAreas?: ServiceArea[];
  deliveryRadiusKm?: number;
}

export interface ServiceAreaCheckResult {
  isDeliverable: boolean;
  canPickup: boolean;
  distanceKm?: number;
  reason?: string;
  matchedArea?: ServiceArea;
  serviceAreaLabel?: string;
}

/**
 * Normalizes text for insensitive comparison
 */
const norm = (str?: string): string => {
  return (str || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
};

/**
 * Checks if a given customer location is served by a business
 */
export const verifyBusinessDeliveryAvailability = (
  business: BusinessLocationProfile,
  customerLocation: LocationData | null,
  orderType: 'DELIVERY' | 'PICKUP' | 'EAT_IN' = 'DELIVERY'
): ServiceAreaCheckResult => {
  // 1. If no customer location set
  if (!customerLocation) {
    return {
      isDeliverable: false,
      canPickup: false,
      reason: 'Please specify your delivery address'
    };
  }

  // 2. Check Business Status
  if (business.status && business.status !== 'APPROVED' && business.status !== 'ACTIVE') {
    return {
      isDeliverable: false,
      canPickup: false,
      reason: 'Business is currently not accepting orders'
    };
  }

  // 3. Check Opening Hours
  if (business.isOpen === false) {
    return {
      isDeliverable: false,
      canPickup: false,
      reason: 'Business is currently closed'
    };
  }

  const bCountry = (business.location?.countryCode || business.countryCode || '').toUpperCase();
  const cCountry = (customerLocation.countryCode || '').toUpperCase();

  // If business country is defined and doesn't match customer country
  if (bCountry && cCountry && bCountry !== cCountry) {
    return {
      isDeliverable: false,
      canPickup: false,
      reason: 'Business does not operate in your country'
    };
  }

  // Calculate distance if both have GPS coordinates
  let distanceKm: number | undefined;
  const bCoords = business.location?.coordinates || (business.location?.latitude && business.location?.longitude ? { lat: business.location.latitude, lng: business.location.longitude } : undefined);
  const cCoords = customerLocation.coordinates || (customerLocation.latitude && customerLocation.longitude ? { lat: customerLocation.latitude, lng: customerLocation.longitude } : undefined);

  if (bCoords && cCoords) {
    distanceKm = calculateDistanceKm(bCoords.lat, bCoords.lng, cCoords.lat, cCoords.lng);
  }

  // 4. If order type is PICKUP or EAT_IN, delivery zone restriction is not required
  if (orderType === 'PICKUP' || orderType === 'EAT_IN') {
    // If distance is exceedingly far (e.g. > 100km), warn or prevent impossible pickups
    if (distanceKm && distanceKm > 150) {
      return {
        isDeliverable: false,
        canPickup: false,
        distanceKm,
        reason: 'Business location is too far for in-person pickup'
      };
    }
    return {
      isDeliverable: true,
      canPickup: true,
      distanceKm,
      serviceAreaLabel: 'In-Store Pickup Available'
    };
  }

  // 5. DELIVERY VERIFICATION
  const serviceAreas = business.serviceAreas?.filter(a => a.isActive !== false) || [];

  // If explicit service areas are configured:
  if (serviceAreas.length > 0) {
    for (const area of serviceAreas) {
      // Area type: NATIONWIDE
      if (area.areaType === 'NATIONWIDE') {
        if (!area.countryCode || area.countryCode.toUpperCase() === cCountry) {
          return {
            isDeliverable: true,
            canPickup: true,
            distanceKm,
            matchedArea: area,
            serviceAreaLabel: 'Nationwide Delivery'
          };
        }
      }

      // Area type: CITY
      if (area.areaType === 'CITY' && area.city) {
        if (norm(area.city) === norm(customerLocation.city)) {
          return {
            isDeliverable: true,
            canPickup: true,
            distanceKm,
            matchedArea: area,
            serviceAreaLabel: `City Delivery (${area.city})`
          };
        }
      }

      // Area type: DISTRICT / SUBURB
      if (area.areaType === 'DISTRICT' && area.district) {
        const cDist = norm(customerLocation.district || customerLocation.suburb);
        if (cDist && cDist.includes(norm(area.district))) {
          return {
            isDeliverable: true,
            canPickup: true,
            distanceKm,
            matchedArea: area,
            serviceAreaLabel: `District Delivery (${area.district})`
          };
        }
      }

      // Area type: POSTAL_CODE
      if (area.areaType === 'POSTAL_CODE' && area.postalCode) {
        const cPostal = norm(customerLocation.postalCode || customerLocation.zipCode);
        if (cPostal && cPostal === norm(area.postalCode)) {
          return {
            isDeliverable: true,
            canPickup: true,
            distanceKm,
            matchedArea: area,
            serviceAreaLabel: `Postal Code Delivery (${area.postalCode})`
          };
        }
      }

      // Area type: RADIUS
      if (area.areaType === 'RADIUS' && area.radiusKm) {
        const centerLat = area.latitude || bCoords?.lat;
        const centerLng = area.longitude || bCoords?.lng;

        if (centerLat && centerLng && cCoords) {
          const d = calculateDistanceKm(centerLat, centerLng, cCoords.lat, cCoords.lng);
          if (d <= area.radiusKm) {
            return {
              isDeliverable: true,
              canPickup: true,
              distanceKm: d,
              matchedArea: area,
              serviceAreaLabel: `Within ${area.radiusKm} km radius`
            };
          }
        }
      }

      // Area type: ZONE
      if (area.areaType === 'ZONE') {
        if (
          (area.city && norm(area.city) === norm(customerLocation.city)) ||
          (area.district && norm(customerLocation.district).includes(norm(area.district)))
        ) {
          return {
            isDeliverable: true,
            canPickup: true,
            distanceKm,
            matchedArea: area,
            serviceAreaLabel: 'Custom Delivery Zone'
          };
        }
      }
    }

    // Configured areas did not match
    return {
      isDeliverable: false,
      canPickup: true,
      distanceKm,
      reason: 'Business does not deliver to this specific area'
    };
  }

  // 6. DEFAULT FALLBACK LOGIC (when business has no explicit service areas array)
  // Check default radius if coordinates exist
  const maxRadiusKm = business.deliveryRadiusKm || 30;
  if (distanceKm !== undefined) {
    if (distanceKm <= maxRadiusKm) {
      return {
        isDeliverable: true,
        canPickup: true,
        distanceKm,
        serviceAreaLabel: `Within ${Math.round(distanceKm)} km`
      };
    } else {
      return {
        isDeliverable: false,
        canPickup: true,
        distanceKm,
        reason: `Business is outside the delivery area (${Math.round(distanceKm)} km away, max delivery radius is ${maxRadiusKm} km)`
      };
    }
  }

  // If no GPS coordinates, check city match
  const bCity = norm(business.location?.city);
  const cCity = norm(customerLocation.city);

  if (bCity && cCity && bCity === cCity) {
    return {
      isDeliverable: true,
      canPickup: true,
      serviceAreaLabel: `City Delivery (${customerLocation.city})`
    };
  }

  // If cities differ and no other match
  if (bCity && cCity && bCity !== cCity) {
    return {
      isDeliverable: false,
      canPickup: false,
      reason: `Business is located in ${business.location?.city || 'another city'} and does not deliver to ${customerLocation.city}`
    };
  }

  // If neither country nor city explicitly conflict, allow
  return {
    isDeliverable: true,
    canPickup: true,
    serviceAreaLabel: 'Standard Delivery'
  };
};
