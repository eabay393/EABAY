import { LocationData } from '../../types';
import { SUPPORTED_COUNTRIES } from '../../data/countries';

export interface GeocodingResult {
  success: boolean;
  location?: LocationData;
  error?: 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'NOT_SUPPORTED' | 'NOT_CONFIGURED';
  message?: string;
}

// Calculate Haversine distance in kilometers
export const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const hasUserDeniedGeolocation = (): boolean => {
  try {
    return localStorage.getItem('eabay_geo_permission_denied') === 'true';
  } catch {
    return false;
  }
};

export const markUserDeniedGeolocation = (denied: boolean): void => {
  try {
    if (denied) {
      localStorage.setItem('eabay_geo_permission_denied', 'true');
    } else {
      localStorage.removeItem('eabay_geo_permission_denied');
    }
  } catch {
    // Ignore storage errors
  }
};

export const getCurrentLocationFromGPS = async (): Promise<GeocodingResult> => {
  if (typeof window === 'undefined' || !navigator.geolocation) {
    return {
      success: false,
      error: 'NOT_SUPPORTED',
      message: 'Geolocation is not supported by your browser.'
    };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        markUserDeniedGeolocation(false);
        const { latitude, longitude } = position.coords;

        // Attempt to match with closest configured city in global database
        let closestCityMatch: {
          countryCode: string;
          countryName: string;
          region?: string;
          city: string;
          district?: string;
          postalCode?: string;
          distanceKm: number;
          lat: number;
          lng: number;
        } | null = null;

        for (const country of SUPPORTED_COUNTRIES) {
          if (!country.hierarchy) continue;
          for (const reg of country.hierarchy) {
            for (const city of reg.cities) {
              if (city.coordinates) {
                const dist = calculateDistanceKm(
                  latitude,
                  longitude,
                  city.coordinates.lat,
                  city.coordinates.lng
                );
                if (!closestCityMatch || dist < closestCityMatch.distanceKm) {
                  closestCityMatch = {
                    countryCode: country.code,
                    countryName: country.name,
                    region: reg.region,
                    city: city.name,
                    district: city.districts?.[0],
                    postalCode: city.postalCodes?.[0],
                    distanceKm: dist,
                    lat: city.coordinates.lat,
                    lng: city.coordinates.lng
                  };
                }
              }
            }
          }
        }

        // If closest known city is within 150km, accurately match
        if (closestCityMatch && closestCityMatch.distanceKm <= 150) {
          const loc: LocationData = {
            country: closestCityMatch.countryName,
            countryCode: closestCityMatch.countryCode,
            region: closestCityMatch.region,
            city: closestCityMatch.city,
            district: closestCityMatch.district,
            suburb: closestCityMatch.district,
            postalCode: closestCityMatch.postalCode,
            latitude,
            longitude,
            coordinates: { lat: latitude, lng: longitude },
            activeCountry: closestCityMatch.countryName,
            activeRegion: closestCityMatch.region,
            activeCity: closestCityMatch.city,
            activeDistrict: closestCityMatch.district,
            activePostalCode: closestCityMatch.postalCode
          };
          resolve({ success: true, location: loc });
        } else {
          // If outside known database and no third-party geocoding configured:
          // Strictly adhere to Requirement 4: Show LOCATION SERVICE NOT CONFIGURED
          // Do NOT invent fake coordinates or guess random cities!
          resolve({
            success: false,
            error: 'NOT_CONFIGURED',
            message: 'LOCATION SERVICE NOT CONFIGURED: No configured service area found near your GPS coordinates. Please choose your city or area manually.'
          });
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          markUserDeniedGeolocation(true);
          resolve({
            success: false,
            error: 'PERMISSION_DENIED',
            message: 'Location access was denied. You can search or choose your location manually.'
          });
        } else if (err.code === err.TIMEOUT) {
          resolve({
            success: false,
            error: 'TIMEOUT',
            message: 'Location request timed out. Please select your location manually.'
          });
        } else {
          resolve({
            success: false,
            error: 'POSITION_UNAVAILABLE',
            message: 'Unable to detect your position. Please select your location manually.'
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  });
};
