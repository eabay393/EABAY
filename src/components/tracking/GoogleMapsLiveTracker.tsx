// Source: Google Maps Platform Code Assist
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Map, 
  AdvancedMarker, 
  Pin, 
  InfoWindow, 
  useMap, 
  useMapsLibrary 
} from '@vis.gl/react-google-maps';
import { 
  Navigation, MapPin, Store, Bike, Sparkles, Layers, 
  Compass, Maximize2, ShieldCheck, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { Order } from '../../types';
import { GOOGLE_MAPS_ATTRIBUTION_ID, DEFAULT_MAP_ID } from '../../lib/maps/googleMapsConfig';

interface GoogleMapsLiveTrackerProps {
  order: Order;
  riderCoords: { lat: number; lng: number };
  storeCoords: { lat: number; lng: number };
  destinationCoords: { lat: number; lng: number };
  riderHeading?: number;
  riderSpeedKmh?: number;
}

// Subcomponent to draw dynamic route polylines onto the Google Map instance
const RoutePolylines: React.FC<{
  storeCoords: { lat: number; lng: number };
  riderCoords: { lat: number; lng: number };
  destinationCoords: { lat: number; lng: number };
}> = ({ storeCoords, riderCoords, destinationCoords }) => {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');

  const traveledPolylineRef = useRef<google.maps.Polyline | null>(null);
  const remainingPolylineRef = useRef<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;

    // Clean up previous polylines
    if (traveledPolylineRef.current) traveledPolylineRef.current.setMap(null);
    if (remainingPolylineRef.current) remainingPolylineRef.current.setMap(null);

    // Traveled line: Store -> Current Rider position (Muted Emerald)
    traveledPolylineRef.current = new google.maps.Polyline({
      path: [storeCoords, riderCoords],
      geodesic: true,
      strokeColor: '#10B981',
      strokeOpacity: 0.8,
      strokeWeight: 5,
      map
    });

    // Remaining line: Current Rider -> Destination (Active Animated Blue-Amber Dash)
    const lineSymbol = {
      path: 'M 0,-1 0,1',
      strokeOpacity: 1,
      scale: 3
    };

    remainingPolylineRef.current = new google.maps.Polyline({
      path: [riderCoords, destinationCoords],
      geodesic: true,
      strokeColor: '#3B82F6',
      strokeOpacity: 0.9,
      strokeWeight: 4,
      icons: [{
        icon: lineSymbol,
        offset: '0',
        repeat: '16px'
      }],
      map
    });

    return () => {
      if (traveledPolylineRef.current) traveledPolylineRef.current.setMap(null);
      if (remainingPolylineRef.current) remainingPolylineRef.current.setMap(null);
    };
  }, [map, mapsLib, storeCoords, riderCoords, destinationCoords]);

  return null;
};

// Subcomponent for Camera fitting
const MapCameraAutoFitter: React.FC<{
  coords: { lat: number; lng: number }[];
}> = ({ coords }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || coords.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    coords.forEach((c) => bounds.extend(c));
    map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
  }, [map, coords]);

  return null;
};

export const GoogleMapsLiveTracker: React.FC<GoogleMapsLiveTrackerProps> = ({
  order,
  riderCoords,
  storeCoords,
  destinationCoords,
  riderHeading = 0,
  riderSpeedKmh = 28
}) => {
  const [selectedMarker, setSelectedMarker] = useState<'store' | 'rider' | 'destination' | null>(null);
  const [mapTypeId, setMapTypeId] = useState<string>('roadmap');
  const [trafficEnabled, setTrafficEnabled] = useState<boolean>(true);

  const map = useMap();
  const trafficLayerRef = useRef<google.maps.TrafficLayer | null>(null);

  // Toggle Google Maps live traffic layer
  useEffect(() => {
    if (!map) return;
    if (trafficEnabled) {
      if (!trafficLayerRef.current) {
        trafficLayerRef.current = new google.maps.TrafficLayer();
      }
      trafficLayerRef.current.setMap(map);
    } else {
      if (trafficLayerRef.current) {
        trafficLayerRef.current.setMap(null);
      }
    }
  }, [map, trafficEnabled]);

  const fitAllPoints = () => {
    if (!map) return;
    const bounds = new google.maps.LatLngBounds();
    bounds.extend(storeCoords);
    bounds.extend(riderCoords);
    bounds.extend(destinationCoords);
    map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
  };

  const panToRider = () => {
    if (!map) return;
    map.panTo(riderCoords);
    map.setZoom(16);
  };

  return (
    <div className="relative w-full h-full min-h-[380px] rounded-2xl overflow-hidden shadow-inner border border-slate-200">
      
      {/* GOOGLE MAP CANVAS */}
      <Map
        mapId={DEFAULT_MAP_ID}
        internalUsageAttributionIds={[GOOGLE_MAPS_ATTRIBUTION_ID]}
        defaultCenter={riderCoords}
        defaultZoom={15}
        gestureHandling="greedy"
        disableDefaultUI={true}
        mapTypeId={mapTypeId}
        style={{ width: '100%', height: '100%', minHeight: '380px' }}
      >
        {/* Dynamic Route Polylines */}
        <RoutePolylines
          storeCoords={storeCoords}
          riderCoords={riderCoords}
          destinationCoords={destinationCoords}
        />

        {/* Camera Autofit on mount */}
        <MapCameraAutoFitter coords={[storeCoords, riderCoords, destinationCoords]} />

        {/* 1. STORE PICKUP ADVANCED MARKER */}
        <AdvancedMarker
          position={storeCoords}
          onClick={() => setSelectedMarker('store')}
          title={order.restaurantName || order.shopName || 'Merchant Store'}
        >
          <div className="group cursor-pointer flex flex-col items-center">
            <div className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 text-[10px] font-black uppercase tracking-wider mb-1 shadow-md border border-amber-400/40">
              🏬 Store
            </div>
            <Pin
              background="#0F172A"
              borderColor="#F59E0B"
              glyphColor="#F59E0B"
              scale={1.15}
            />
          </div>
        </AdvancedMarker>

        {/* 2. CUSTOMER DESTINATION ADVANCED MARKER */}
        <AdvancedMarker
          position={destinationCoords}
          onClick={() => setSelectedMarker('destination')}
          title="Delivery Destination"
        >
          <div className="group cursor-pointer flex flex-col items-center">
            <div className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider mb-1 shadow-md border border-white/40">
              📍 You
            </div>
            <Pin
              background="#059669"
              borderColor="#FFFFFF"
              glyphColor="#FFFFFF"
              scale={1.15}
            />
          </div>
        </AdvancedMarker>

        {/* 3. LIVE COURIER RIDER ADVANCED MARKER (ANIMATED PULSING) */}
        <AdvancedMarker
          position={riderCoords}
          onClick={() => setSelectedMarker('rider')}
          title={`Rider: ${order.courierName || 'Live Courier'}`}
          zIndex={100}
        >
          <div className="relative cursor-pointer flex flex-col items-center">
            <div className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider mb-1 shadow-lg border border-emerald-300 flex items-center gap-1 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-950"></span>
              <span>{order.courierName || 'Courier'} ({riderSpeedKmh} km/h)</span>
            </div>

            <div className="relative w-11 h-11 flex items-center justify-center">
              <div className="absolute inset-0 bg-emerald-400/40 rounded-full animate-ping"></div>
              <div 
                className="relative w-9 h-9 rounded-full bg-slate-950 border-2 border-emerald-400 text-white flex items-center justify-center shadow-xl text-base transition-transform duration-300"
                style={{ transform: `rotate(${riderHeading}deg)` }}
              >
                🛵
              </div>
            </div>
          </div>
        </AdvancedMarker>

        {/* INFO WINDOWS */}
        {selectedMarker === 'store' && (
          <InfoWindow
            position={storeCoords}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="p-1 max-w-[200px] text-slate-900">
              <h5 className="font-bold text-xs text-slate-900">{order.restaurantName || order.shopName || 'Store Pickup'}</h5>
              <p className="text-[11px] text-slate-500 mt-0.5">Order prepared & packaged here.</p>
              <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ Order Dispatched</span>
            </div>
          </InfoWindow>
        )}

        {selectedMarker === 'destination' && (
          <InfoWindow
            position={destinationCoords}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="p-1 max-w-[200px] text-slate-900">
              <h5 className="font-bold text-xs text-slate-900">Delivery Destination</h5>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">{order.deliveryAddress?.address || 'Customer Location'}</p>
              <span className="text-[10px] text-blue-600 font-bold block mt-1">Destination Pin</span>
            </div>
          </InfoWindow>
        )}

        {selectedMarker === 'rider' && (
          <InfoWindow
            position={riderCoords}
            onCloseClick={() => setSelectedMarker(null)}
          >
            <div className="p-1 max-w-[210px] text-slate-900">
              <div className="flex items-center justify-between mb-0.5">
                <span className="font-bold text-xs text-emerald-700">Live Rider GPS</span>
                <span className="text-[10px] font-mono text-slate-500">{riderSpeedKmh} km/h</span>
              </div>
              <p className="text-[11px] text-slate-800 font-semibold">{order.courierName || 'Courier Partner'}</p>
              <p className="text-[10px] text-slate-500">{order.courierVehicle || 'Motorcycle Dispatch'}</p>
              <div className="mt-1 pt-1 border-t border-slate-100 text-[10px] text-slate-400 font-mono">
                Lat: {riderCoords.lat.toFixed(4)}, Lng: {riderCoords.lng.toFixed(4)}
              </div>
            </div>
          </InfoWindow>
        )}
      </Map>

      {/* FLOATING CONTROLS: GOOGLE MAPS BRANDING & LAYER SWITCHER */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 flex-wrap">
        <div className="px-2.5 py-1 rounded-xl bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider border border-white/15 flex items-center gap-1.5 shadow-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Google Maps Platform Connected</span>
        </div>

        <button
          onClick={() => setTrafficEnabled(!trafficEnabled)}
          className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider backdrop-blur-md border transition-all cursor-pointer shadow-md flex items-center gap-1 ${
            trafficEnabled 
              ? 'bg-amber-500/90 text-slate-950 border-amber-300' 
              : 'bg-slate-900/70 text-slate-300 border-white/10 hover:bg-slate-900'
          }`}
          title="Toggle Google Maps Live Traffic Layer"
        >
          <Layers className="w-3 h-3" />
          <span>Traffic {trafficEnabled ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* FLOATING CAMERA & MAP TYPE ACTIONS */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => setMapTypeId(mapTypeId === 'roadmap' ? 'hybrid' : 'roadmap')}
          className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white backdrop-blur-md border border-white/15 transition-all shadow-md cursor-pointer text-[10px] font-black"
          title="Toggle Satellite / Roadmap View"
        >
          {mapTypeId === 'roadmap' ? '🛰️ Satellite' : '🗺️ Map'}
        </button>

        <button
          onClick={panToRider}
          className="p-2 rounded-xl bg-slate-900/80 hover:bg-emerald-600 text-white backdrop-blur-md border border-white/15 transition-all shadow-md cursor-pointer"
          title="Center on Live Courier Rider"
        >
          <Bike className="w-4 h-4 text-emerald-400 hover:text-white" />
        </button>

        <button
          onClick={fitAllPoints}
          className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white backdrop-blur-md border border-white/15 transition-all shadow-md cursor-pointer"
          title="Fit All Route Points"
        >
          <Maximize2 className="w-4 h-4 text-slate-300" />
        </button>
      </div>

      {/* BOTTOM SPEED & TELEMETRY OVERLAY */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl bg-slate-950/85 backdrop-blur-md text-white border border-white/15 text-[11px] font-bold flex items-center gap-2 pointer-events-auto shadow-lg">
          <Navigation className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Rider Velocity: <strong className="text-emerald-400 font-mono">{riderSpeedKmh} km/h</strong></span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300 text-[10px]">Turn-by-turn tracking active</span>
        </div>

        <button
          onClick={panToRider}
          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black shadow-lg pointer-events-auto transition-all cursor-pointer flex items-center gap-1 active:scale-95"
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Track</span>
        </button>
      </div>

    </div>
  );
};
