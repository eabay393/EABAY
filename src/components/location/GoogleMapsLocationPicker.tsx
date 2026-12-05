// Source: Google Maps Platform Code Assist
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Map, 
  AdvancedMarker, 
  Pin, 
  useMap, 
  MapMouseEvent 
} from '@vis.gl/react-google-maps';
import { 
  MapPin, Navigation, CheckCircle2, Globe, Sparkles, 
  Layers, Compass, Search, Loader2 
} from 'lucide-react';
import { LocationData } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { GOOGLE_MAPS_ATTRIBUTION_ID, DEFAULT_MAP_ID, INITIAL_MAP_CENTERS } from '../../lib/maps/googleMapsConfig';

interface GoogleMapsLocationPickerProps {
  onLocationSelected?: (location: LocationData) => void;
  className?: string;
  initialCoords?: { lat: number; lng: number };
}

export const GoogleMapsLocationPicker: React.FC<GoogleMapsLocationPickerProps> = ({
  onLocationSelected,
  className = '',
  initialCoords
}) => {
  const { currentLocation, setLocation, setLocationModalOpen } = useAppStore();

  const activeCountryCode = (currentLocation?.countryCode || 'ZA').toUpperCase();
  const defaultCenter = initialCoords || 
    (currentLocation?.coordinates?.lat ? currentLocation.coordinates : 
      (INITIAL_MAP_CENTERS[activeCountryCode as keyof typeof INITIAL_MAP_CENTERS] || INITIAL_MAP_CENTERS.ZA));

  const [markerPosition, setMarkerPosition] = useState<{ lat: number; lng: number }>(defaultCenter);
  const [mapTypeId, setMapTypeId] = useState<string>('roadmap');
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('Click anywhere on the map to set your delivery pin.');

  const map = useMap();

  // Keep marker position synchronized if initialCoords changes
  useEffect(() => {
    if (initialCoords) {
      setMarkerPosition(initialCoords);
      if (map) {
        map.panTo(initialCoords);
      }
    }
  }, [initialCoords, map]);

  // Handle click on map to move marker
  const handleMapClick = useCallback((e: MapMouseEvent) => {
    if (e.detail?.latLng) {
      const newPos = {
        lat: e.detail.latLng.lat,
        lng: e.detail.latLng.lng
      };
      setMarkerPosition(newPos);
      setStatusMessage(`Selected GPS Pin: ${newPos.lat.toFixed(4)}, ${newPos.lng.toFixed(4)}`);
    }
  }, []);

  // Use Browser GPS to locate user on Google Maps
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setStatusMessage('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setStatusMessage('Acquiring precise GPS coordinates...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        setMarkerPosition(coords);
        if (map) {
          map.panTo(coords);
          map.setZoom(17);
        }
        setIsLocating(false);
        setStatusMessage(`Located at: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)} (±${Math.round(pos.coords.accuracy)}m)`);
      },
      (err) => {
        setIsLocating(false);
        setStatusMessage('Could not retrieve GPS coordinates. Please select manually on map.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Quick preset jump
  const jumpToCity = (country: 'ZA' | 'ET') => {
    const center = INITIAL_MAP_CENTERS[country];
    setMarkerPosition(center);
    if (map) {
      map.panTo(center);
      map.setZoom(15);
    }
    setStatusMessage(`Centered on ${country === 'ET' ? 'Addis Ababa (Bole)' : 'Johannesburg (Sandton)'}`);
  };

  const handleConfirmLocation = () => {
    const isEthiopia = markerPosition.lat > 3.0 && markerPosition.lat < 15.0 && markerPosition.lng > 32.0 && markerPosition.lng < 48.0;

    const loc: LocationData = {
      countryCode: isEthiopia ? 'ET' : 'ZA',
      country: isEthiopia ? 'Ethiopia' : 'South Africa',
      region: isEthiopia ? 'Addis Ababa' : 'Gauteng',
      city: isEthiopia ? 'Addis Ababa' : 'Johannesburg',
      district: isEthiopia ? 'Bole Sub-city' : 'Sandton Central',
      address: `Selected Map Pin (${markerPosition.lat.toFixed(4)}, ${markerPosition.lng.toFixed(4)})`,
      coordinates: markerPosition,
      latitude: markerPosition.lat,
      longitude: markerPosition.lng
    };

    setLocation(loc);
    if (onLocationSelected) {
      onLocationSelected(loc);
    }
    setLocationModalOpen(false);
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* MAP HEADER ACTION BAR */}
      <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-[10px] font-black uppercase tracking-wider border border-emerald-200 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Google Maps Platform
          </span>
          <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">
            Interactive Pin Dropper
          </span>
        </div>

        {/* Quick Regional Shortcuts */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => jumpToCity('ZA')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[10px] transition-colors cursor-pointer"
          >
            🇿🇦 Sandton
          </button>
          <button
            type="button"
            onClick={() => jumpToCity('ET')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[10px] transition-colors cursor-pointer"
          >
            🇪🇹 Addis Ababa
          </button>
          <button
            type="button"
            onClick={() => setMapTypeId(mapTypeId === 'roadmap' ? 'hybrid' : 'roadmap')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[10px] transition-colors cursor-pointer"
          >
            {mapTypeId === 'roadmap' ? '🛰️ Satellite' : '🗺️ Map'}
          </button>
        </div>
      </div>

      {/* MAP CANVAS CONTAINER */}
      <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
        <Map
          mapId={DEFAULT_MAP_ID}
          internalUsageAttributionIds={[GOOGLE_MAPS_ATTRIBUTION_ID]}
          defaultCenter={markerPosition}
          defaultZoom={15}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapTypeId={mapTypeId}
          onClick={handleMapClick}
          style={{ width: '100%', height: '100%', minHeight: '280px' }}
        >
          {/* ADVANCED PIN MARKER */}
          <AdvancedMarker
            position={markerPosition}
            title="Your Selected Delivery Location"
          >
            <div className="flex flex-col items-center cursor-pointer">
              <div className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider mb-1 shadow-md border border-white/50">
                📍 Delivery Location
              </div>
              <Pin
                background="#059669"
                borderColor="#FFFFFF"
                glyphColor="#FFFFFF"
                scale={1.2}
              />
            </div>
          </AdvancedMarker>
        </Map>

        {/* GPS LOCATE ME BUTTON OVERLAY */}
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocating}
          className="absolute bottom-3 right-3 z-10 px-3 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-900 shadow-lg border border-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
        >
          {isLocating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              <span>Locating...</span>
            </>
          ) : (
            <>
              <Navigation className="w-3.5 h-3.5 text-emerald-600" />
              <span>Locate Me</span>
            </>
          )}
        </button>
      </div>

      {/* STATUS & CONFIRMATION FOOTER */}
      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-700 truncate">{statusMessage}</p>
          <span className="text-[10px] text-slate-400 font-mono">
            Lat: {markerPosition.lat.toFixed(5)}, Lng: {markerPosition.lng.toFixed(5)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleConfirmLocation}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-colors shadow-xs cursor-pointer shrink-0 flex items-center gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Confirm Pin</span>
        </button>
      </div>
    </div>
  );
};
