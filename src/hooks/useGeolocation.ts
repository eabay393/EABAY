import { useState, useEffect, useCallback, useRef } from 'react';
import { LocationData } from '../types';
import { useAppStore } from '../store/useAppStore';
import { SUPPORTED_COUNTRIES } from '../data/countries';
import { calculateDistanceKm } from '../lib/location/geocodingService';

export interface GeolocationCoordinatesState {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number | null;
  altitudeAccuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export type GeolocationErrorCode = 
  | 'NOT_SUPPORTED'
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | 'UNKNOWN_ERROR';

export interface GeolocationErrorState {
  code: GeolocationErrorCode;
  message: string;
  details?: string;
  nativeCode?: number;
}

export type GeolocationPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

export interface UseGeolocationOptions {
  /**
   * Request higher accuracy (GPS rather than IP/WiFi triangulation)
   * Essential for accurate delivery tracking
   * @default true
   */
  enableHighAccuracy?: boolean;
  /**
   * Timeout in milliseconds
   * @default 12000
   */
  timeout?: number;
  /**
   * Maximum age of cached position in milliseconds
   * @default 10000
   */
  maximumAge?: number;
  /**
   * Whether to automatically request position on hook mount
   * @default false
   */
  autoRequest?: boolean;
  /**
   * Enable continuous GPS tracking (e.g. for live courier / delivery order movement)
   * @default false
   */
  watch?: boolean;
  /**
   * Whether to save the resolved coordinates and location to the app store's currentLocation state
   * @default true
   */
  syncWithStore?: boolean;
  /**
   * Callback fired on successful location retrieval
   */
  onSuccess?: (coords: GeolocationCoordinatesState, location: LocationData) => void;
  /**
   * Callback fired on location error
   */
  onError?: (error: GeolocationErrorState) => void;
}

export interface UseGeolocationReturn {
  coordinates: GeolocationCoordinatesState | null;
  location: LocationData | null;
  isLoading: boolean;
  error: GeolocationErrorState | null;
  permissionStatus: GeolocationPermissionState;
  isWatching: boolean;
  requestLocation: () => Promise<LocationData | null>;
  startWatching: () => void;
  stopWatching: () => void;
  clearError: () => void;
  calculateDistanceTo: (targetLat: number, targetLng: number) => number | null;
}

/**
 * Custom hook to interact with the browser's Geolocation API.
 * Requests user permission, handles errors gracefully, and saves accurate GPS coordinates
 * to the app store's 'currentLocation' state for delivery tracking and distance calculations.
 */
export function useGeolocation(options: UseGeolocationOptions = {}): UseGeolocationReturn {
  const {
    enableHighAccuracy = true,
    timeout = 12000,
    maximumAge = 10000,
    autoRequest = false,
    watch = false,
    syncWithStore = true,
    onSuccess,
    onError
  } = options;

  const { currentLocation, setLocation } = useAppStore();

  const [coordinates, setCoordinates] = useState<GeolocationCoordinatesState | null>(() => {
    if (currentLocation?.latitude && currentLocation?.longitude) {
      return {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        accuracy: 10,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
        timestamp: Date.now()
      };
    }
    return null;
  });

  const [location, setHookLocation] = useState<LocationData | null>(currentLocation || null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<GeolocationErrorState | null>(null);
  const [isWatching, setIsWatching] = useState<boolean>(false);
  const [permissionStatus, setPermissionStatus] = useState<GeolocationPermissionState>('prompt');

  const watchIdRef = useRef<number | null>(null);
  const isMountedRef = useRef<boolean>(true);

  // Monitor browser permission status if supported
  useEffect(() => {
    isMountedRef.current = true;

    if (typeof window === 'undefined' || !navigator.geolocation) {
      setPermissionStatus('unsupported');
      return;
    }

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((permissionDesc) => {
          if (!isMountedRef.current) return;
          setPermissionStatus(permissionDesc.state as GeolocationPermissionState);

          permissionDesc.onchange = () => {
            if (!isMountedRef.current) return;
            setPermissionStatus(permissionDesc.state as GeolocationPermissionState);
            if (permissionDesc.state === 'granted') {
              setError(null);
            }
          };
        })
        .catch(() => {
          // Permissions API query not supported for geolocation in some browsers
        });
    }

    return () => {
      isMountedRef.current = false;
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  /**
   * Enrich raw coordinates with closest city in database or fallback reverse geocoding
   */
  const resolveLocationFromCoords = useCallback(async (
    lat: number,
    lng: number,
    accuracy: number
  ): Promise<LocationData> => {
    let closestCityMatch: {
      countryCode: string;
      countryName: string;
      region?: string;
      city: string;
      district?: string;
      postalCode?: string;
      distanceKm: number;
    } | null = null;

    // Search closest city from offline catalog
    for (const country of SUPPORTED_COUNTRIES) {
      if (!country.hierarchy) continue;
      for (const reg of country.hierarchy) {
        for (const city of reg.cities) {
          if (city.coordinates) {
            const dist = calculateDistanceKm(lat, lng, city.coordinates.lat, city.coordinates.lng);
            if (!closestCityMatch || dist < closestCityMatch.distanceKm) {
              closestCityMatch = {
                countryCode: country.code,
                countryName: country.name,
                region: reg.region,
                city: city.name,
                district: city.districts?.[0],
                postalCode: city.postalCodes?.[0],
                distanceKm: dist
              };
            }
          }
        }
      }
    }

    // If within 150km of a known hub, use matched metadata
    if (closestCityMatch && closestCityMatch.distanceKm <= 150) {
      return {
        country: closestCityMatch.countryName,
        countryCode: closestCityMatch.countryCode,
        region: closestCityMatch.region,
        city: closestCityMatch.city,
        district: closestCityMatch.district,
        suburb: closestCityMatch.district,
        postalCode: closestCityMatch.postalCode,
        latitude: lat,
        longitude: lng,
        coordinates: { lat, lng },
        address: `${closestCityMatch.city}, ${closestCityMatch.countryName} (GPS Accurate within ${Math.round(accuracy)}m)`,
        addressLine1: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        activeCountry: closestCityMatch.countryName,
        activeRegion: closestCityMatch.region,
        activeCity: closestCityMatch.city,
        activeDistrict: closestCityMatch.district,
        activePostalCode: closestCityMatch.postalCode
      };
    }

    // If outside catalog, retain current city if valid, else provide precise detected GPS label
    const fallbackCity = currentLocation?.city || 'Detected Location';
    const fallbackCountry = currentLocation?.country || 'Current Area';
    const fallbackCountryCode = currentLocation?.countryCode || 'ZA';

    return {
      country: fallbackCountry,
      countryCode: fallbackCountryCode,
      region: currentLocation?.region,
      city: fallbackCity,
      district: currentLocation?.district,
      suburb: currentLocation?.suburb,
      postalCode: currentLocation?.postalCode,
      latitude: lat,
      longitude: lng,
      coordinates: { lat, lng },
      address: `Current GPS Coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
      addressLine1: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      activeCountry: fallbackCountry,
      activeRegion: currentLocation?.region,
      activeCity: fallbackCity,
      activeDistrict: currentLocation?.district,
      activePostalCode: currentLocation?.postalCode
    };
  }, [currentLocation]);

  /**
   * Handle raw browser position success
   */
  const handlePositionSuccess = useCallback(async (position: GeolocationPosition): Promise<LocationData> => {
    const { latitude, longitude, accuracy, altitude, altitudeAccuracy, heading, speed } = position.coords;
    
    const coordsState: GeolocationCoordinatesState = {
      latitude,
      longitude,
      accuracy,
      altitude,
      altitudeAccuracy,
      heading,
      speed,
      timestamp: position.timestamp
    };

    if (isMountedRef.current) {
      setCoordinates(coordsState);
      setError(null);
      setPermissionStatus('granted');
    }

    const resolvedLocation = await resolveLocationFromCoords(latitude, longitude, accuracy);

    if (isMountedRef.current) {
      setHookLocation(resolvedLocation);
    }

    if (syncWithStore) {
      setLocation(resolvedLocation);
    }

    if (onSuccess) {
      onSuccess(coordsState, resolvedLocation);
    }

    return resolvedLocation;
  }, [resolveLocationFromCoords, syncWithStore, setLocation, onSuccess]);

  /**
   * Handle browser position error gracefully
   */
  const handlePositionError = useCallback((err: GeolocationPositionError) => {
    let errorCode: GeolocationErrorCode = 'UNKNOWN_ERROR';
    let errorMessage = 'An unexpected error occurred while accessing location.';

    switch (err.code) {
      case err.PERMISSION_DENIED:
        errorCode = 'PERMISSION_DENIED';
        errorMessage = 'Location access was denied. Please enable location permissions in your browser or select your location manually.';
        if (isMountedRef.current) setPermissionStatus('denied');
        break;
      case err.POSITION_UNAVAILABLE:
        errorCode = 'POSITION_UNAVAILABLE';
        errorMessage = 'GPS position is currently unavailable. Please verify your device GPS is active or choose your city manually.';
        break;
      case err.TIMEOUT:
        errorCode = 'TIMEOUT';
        errorMessage = 'Location request timed out. Please try again or select your location manually.';
        break;
      default:
        errorCode = 'UNKNOWN_ERROR';
        errorMessage = err.message || 'Unable to detect position.';
    }

    const errorState: GeolocationErrorState = {
      code: errorCode,
      message: errorMessage,
      details: err.message,
      nativeCode: err.code
    };

    if (isMountedRef.current) {
      setError(errorState);
      setIsLoading(false);
    }

    if (onError) {
      onError(errorState);
    }
  }, [onError]);

  /**
   * Trigger a one-shot location request
   */
  const requestLocation = useCallback((): Promise<LocationData | null> => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      const unsupportedError: GeolocationErrorState = {
        code: 'NOT_SUPPORTED',
        message: 'Geolocation is not supported by your browser or environment.'
      };
      setError(unsupportedError);
      setPermissionStatus('unsupported');
      if (onError) onError(unsupportedError);
      return Promise.resolve(null);
    }

    setIsLoading(true);
    setError(null);

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const loc = await handlePositionSuccess(position);
            if (isMountedRef.current) setIsLoading(false);
            resolve(loc);
          } catch (e: any) {
            if (isMountedRef.current) setIsLoading(false);
            resolve(null);
          }
        },
        (err) => {
          handlePositionError(err);
          if (isMountedRef.current) setIsLoading(false);
          resolve(null);
        },
        {
          enableHighAccuracy,
          timeout,
          maximumAge
        }
      );
    });
  }, [enableHighAccuracy, timeout, maximumAge, handlePositionSuccess, handlePositionError, onError]);

  /**
   * Start watching user position continuously (for real-time delivery tracking)
   */
  const startWatching = useCallback(() => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setError({
        code: 'NOT_SUPPORTED',
        message: 'Geolocation is not supported by your browser.'
      });
      return;
    }

    if (watchIdRef.current !== null) {
      return; // Already watching
    }

    setIsWatching(true);
    setError(null);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        handlePositionSuccess(position);
      },
      (err) => {
        handlePositionError(err);
      },
      {
        enableHighAccuracy,
        timeout,
        maximumAge
      }
    );
  }, [enableHighAccuracy, timeout, maximumAge, handlePositionSuccess, handlePositionError]);

  /**
   * Stop watching user position
   */
  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (isMountedRef.current) {
      setIsWatching(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Calculate distance from user's current GPS coordinates to a destination
   */
  const calculateDistanceTo = useCallback((targetLat: number, targetLng: number): number | null => {
    const lat = coordinates?.latitude || currentLocation?.latitude;
    const lng = coordinates?.longitude || currentLocation?.longitude;
    if (typeof lat !== 'number' || typeof lng !== 'number') {
      return null;
    }
    return calculateDistanceKm(lat, lng, targetLat, targetLng);
  }, [coordinates, currentLocation]);

  // Handle autoRequest or watch on mount
  useEffect(() => {
    if (watch) {
      startWatching();
      return () => {
        stopWatching();
      };
    } else if (autoRequest) {
      requestLocation();
    }
  }, [watch, autoRequest, startWatching, stopWatching, requestLocation]);

  return {
    coordinates,
    location,
    isLoading,
    error,
    permissionStatus,
    isWatching,
    requestLocation,
    startWatching,
    stopWatching,
    clearError,
    calculateDistanceTo
  };
}
