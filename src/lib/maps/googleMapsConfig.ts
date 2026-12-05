// Source: Google Maps Platform Code Assist
// Google Maps Platform Global Configuration & Architecture

export const GOOGLE_MAPS_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
export const DEFAULT_MAP_ID = 'DEMO_MAP_ID';

export const INITIAL_MAP_CENTERS = {
  ZA: { lat: -26.2041, lng: 28.0473 }, // Johannesburg / Sandton Central
  ET: { lat: 9.0320, lng: 38.7483 },   // Addis Ababa / Bole
  KE: { lat: -1.2921, lng: 36.8219 },  // Nairobi
  NG: { lat: 6.5244, lng: 3.3792 }     // Lagos
};

/**
 * Retrieves the client-side Google Maps API key.
 * Prioritizes Vite client env var, then runtime window injection, then backend config.
 */
export function getGoogleMapsApiKey(): string {
  const envKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY;
  if (envKey && typeof envKey === 'string' && envKey.trim().length > 0) {
    return envKey.trim();
  }
  if (typeof window !== 'undefined' && (window as any).__GOOGLE_MAPS_API_KEY__) {
    return (window as any).__GOOGLE_MAPS_API_KEY__;
  }
  return '';
}

/**
 * Asynchronously loads the API key if not already defined in client env.
 */
export async function fetchGoogleMapsApiKey(): Promise<string> {
  const currentKey = getGoogleMapsApiKey();
  if (currentKey) return currentKey;

  try {
    const res = await fetch('/api/maps/config');
    if (res.ok) {
      const data = await res.json();
      if (data.apiKey && typeof window !== 'undefined') {
        (window as any).__GOOGLE_MAPS_API_KEY__ = data.apiKey;
        return data.apiKey;
      }
    }
  } catch (err) {
    console.warn('[GoogleMaps] Could not fetch server maps config:', err);
  }
  return '';
}
