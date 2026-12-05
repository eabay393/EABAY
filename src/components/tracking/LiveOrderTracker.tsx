import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { 
  Bike, MapPin, Store, Navigation, Radio, Phone, 
  MessageSquare, RefreshCw, ZoomIn, ZoomOut, Compass, 
  Clock, ShieldCheck, ChevronRight, CheckCircle2, AlertCircle,
  Play, Pause, Eye
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { calculateDistanceKm } from '../../lib/location/geocodingService';
import { GoogleMapsLiveTracker } from './GoogleMapsLiveTracker';

interface LiveOrderTrackerProps {
  order?: Order;
  className?: string;
  onOpenChat?: (orderId: string) => void;
}

const STATUS_STEPS: { id: OrderStatus; label: string; desc: string }[] = [
  { id: 'NEW', label: 'Order Placed', desc: 'Received by store' },
  { id: 'ACCEPTED', label: 'Confirmed', desc: 'Merchant accepted order' },
  { id: 'PREPARING', label: 'Preparing', desc: 'Items being packed' },
  { id: 'READY_FOR_PICKUP', label: 'Rider Assigned', desc: 'Rider arrived at store' },
  { id: 'ON_THE_WAY', label: 'Out for Delivery', desc: 'Rider is en route to you' },
  { id: 'DELIVERED', label: 'Delivered', desc: 'Completed safely' },
];

export const LiveOrderTracker: React.FC<LiveOrderTrackerProps> = ({ 
  order: propOrder, 
  className = '',
  onOpenChat 
}) => {
  const { orders, currentLocation, openChat } = useAppStore();

  // Find the active order to track: prop order > active order in state > latest order > mock fallback
  const activeOrder = useMemo(() => {
    if (propOrder) return propOrder;
    const ongoing = orders.find(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
    if (ongoing) return ongoing;
    if (orders.length > 0) return orders[0];
    
    // Fallback demo order if user has zero orders in state
    return {
      id: 'demo-live-order-1',
      orderNumber: 'EAB-LIVE-8821',
      customerId: 'current-user',
      customerName: 'App Store Customer',
      restaurantName: 'Mama Put Delights',
      shopName: 'Fresh Groceries Mart',
      status: 'ON_THE_WAY' as OrderStatus,
      orderType: 'DELIVERY',
      items: [],
      subtotal: 185.00,
      deliveryFee: 15.00,
      platformFee: 5.00,
      discount: 0,
      totalAmount: 205.00,
      currency: 'R',
      createdAt: Date.now() - 1000 * 60 * 18,
      courierName: 'Sipho Dlamini',
      courierPhone: '+27 82 555 0192',
      courierVehicle: 'Honda Ace 125cc • GP-942-ZT',
      courierRating: 4.9,
      deliveryAddress: currentLocation || {
        city: 'Johannesburg',
        country: 'South Africa',
        countryCode: 'ZA',
        address: '155 West Street, Sandton Central',
        latitude: -26.1076,
        longitude: 28.0567
      }
    } as Order;
  }, [propOrder, orders, currentLocation]);

  // Base coordinates derivation
  const destinationCoords = useMemo(() => {
    if (activeOrder.deliveryAddress?.latitude && activeOrder.deliveryAddress?.longitude) {
      return {
        lat: activeOrder.deliveryAddress.latitude,
        lng: activeOrder.deliveryAddress.longitude
      };
    }
    if (currentLocation?.latitude && currentLocation?.longitude) {
      return {
        lat: currentLocation.latitude,
        lng: currentLocation.longitude
      };
    }
    // Default fallback (Johannesburg, South Africa)
    return { lat: -26.1076, lng: 28.0567 };
  }, [activeOrder, currentLocation]);

  // Store/pickup coordinates offset (~2.2 km away)
  const storeCoords = useMemo(() => {
    return {
      lat: destinationCoords.lat + 0.0165,
      lng: destinationCoords.lng - 0.0142
    };
  }, [destinationCoords]);

  // Waypoints for smooth realistic delivery transit
  const waypoints = useMemo(() => {
    const latDiff = destinationCoords.lat - storeCoords.lat;
    const lngDiff = destinationCoords.lng - storeCoords.lng;
    return [
      { lat: storeCoords.lat, lng: storeCoords.lng },
      { lat: storeCoords.lat + latDiff * 0.25 + 0.002, lng: storeCoords.lng + lngDiff * 0.20 - 0.001 },
      { lat: storeCoords.lat + latDiff * 0.50 - 0.001, lng: storeCoords.lng + lngDiff * 0.45 + 0.002 },
      { lat: storeCoords.lat + latDiff * 0.75 + 0.001, lng: storeCoords.lng + lngDiff * 0.80 },
      { lat: destinationCoords.lat, lng: destinationCoords.lng }
    ];
  }, [storeCoords, destinationCoords]);

  // Live simulation and rider telemetry state
  const [transitProgress, setTransitProgress] = useState<number>(() => {
    if (activeOrder.status === 'DELIVERED') return 1.0;
    if (activeOrder.status === 'ON_THE_WAY') return 0.65;
    if (activeOrder.status === 'READY_FOR_PICKUP') return 0.20;
    return 0.10;
  });

  const [isLiveSimulating, setIsLiveSimulating] = useState<boolean>(true);
  const [speedKmh, setSpeedKmh] = useState<number>(36);
  const [headingDegrees, setHeadingDegrees] = useState<number>(142);
  const [isAutoFollow, setIsAutoFollow] = useState<boolean>(true);

  // Calculate rider's current position along route
  const currentRiderCoords = useMemo(() => {
    const p = Math.max(0, Math.min(1, transitProgress));
    const totalSegments = waypoints.length - 1;
    const segmentExact = p * totalSegments;
    const segmentIndex = Math.min(Math.floor(segmentExact), totalSegments - 1);
    const fraction = segmentExact - segmentIndex;

    const p1 = waypoints[segmentIndex];
    const p2 = waypoints[segmentIndex + 1];

    const currentLat = p1.lat + (p2.lat - p1.lat) * fraction;
    const currentLng = p1.lng + (p2.lng - p1.lng) * fraction;

    return { lat: currentLat, lng: currentLng };
  }, [transitProgress, waypoints]);

  // Distance remaining from rider to destination
  const remainingDistanceKm = useMemo(() => {
    return calculateDistanceKm(
      currentRiderCoords.lat, 
      currentRiderCoords.lng, 
      destinationCoords.lat, 
      destinationCoords.lng
    );
  }, [currentRiderCoords, destinationCoords]);

  const estimatedMins = useMemo(() => {
    if (activeOrder.status === 'DELIVERED' || transitProgress >= 0.99) return 0;
    return Math.max(1, Math.round((remainingDistanceKm / (speedKmh || 30)) * 60) + 2);
  }, [remainingDistanceKm, speedKmh, activeOrder.status, transitProgress]);

  // Live rider movement ticker
  useEffect(() => {
    if (!isLiveSimulating || activeOrder.status === 'DELIVERED') return;

    const interval = setInterval(() => {
      setTransitProgress(prev => {
        if (prev >= 0.99) {
          return 0.99;
        }
        // Advance slightly
        const next = Math.min(0.99, prev + 0.0075);
        return next;
      });

      // Realistic micro-fluctuations in rider telemetry
      setSpeedKmh(30 + Math.floor(Math.sin(Date.now() / 3000) * 12));
      setHeadingDegrees(prev => (prev + Math.floor(Math.random() * 5 - 2) + 360) % 360);
    }, 2500);

    return () => clearInterval(interval);
  }, [isLiveSimulating, activeOrder.status]);

  // Leaflet Map Refs
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const riderMarkerRef = useRef<L.Marker | null>(null);
  const traveledPolylineRef = useRef<L.Polyline | null>(null);
  const remainingPolylineRef = useRef<L.Polyline | null>(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Clean up existing leaflet instance if any
    if ((mapContainerRef.current as any)._leaflet_id) {
      delete (mapContainerRef.current as any)._leaflet_id;
    }

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    // Initialize Leaflet Map
    const map = L.map(mapContainerRef.current, {
      center: [currentRiderCoords.lat, currentRiderCoords.lng],
      zoom: 15,
      zoomControl: false,
      attributionControl: false
    });

    mapInstanceRef.current = map;

    // High quality OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Custom Store Marker Icon
    const storeIcon = L.divIcon({
      className: 'eabay-leaflet-store-marker',
      html: `
        <div style="background: #0F172A; color: white; width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.3); border: 2px solid #F59E0B;">
          <span style="font-size: 16px;">🏬</span>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    // Custom Customer Destination Icon
    const customerIcon = L.divIcon({
      className: 'eabay-leaflet-customer-marker',
      html: `
        <div style="background: #10B981; color: white; width: 36px; height: 36px; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(16,185,129,0.4); border: 2px solid white;">
          <span style="font-size: 18px;">📍</span>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    // Custom Pulsing Rider Icon
    const riderIcon = L.divIcon({
      className: 'eabay-leaflet-rider-marker',
      html: `
        <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; inset: 0; background: rgba(16,185,129,0.35); border-radius: 9999px; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; width: 36px; height: 36px; background: #0F172A; border: 2.5px solid #10B981; border-radius: 9999px; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 16px rgba(0,0,0,0.4);">
            <span style="font-size: 18px;">🛵</span>
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });

    // Add Store Marker
    L.marker([storeCoords.lat, storeCoords.lng], { icon: storeIcon })
      .addTo(map)
      .bindPopup(`<b>Merchant Pickup:</b><br/>${activeOrder.restaurantName || activeOrder.shopName || 'Store'}`);

    // Add Destination Marker
    L.marker([destinationCoords.lat, destinationCoords.lng], { icon: customerIcon })
      .addTo(map)
      .bindPopup(`<b>Delivery Address:</b><br/>${activeOrder.deliveryAddress?.address || 'Customer Location'}`);

    // Add Rider Marker
    const riderMarker = L.marker([currentRiderCoords.lat, currentRiderCoords.lng], { 
      icon: riderIcon,
      zIndexOffset: 1000 
    })
      .addTo(map)
      .bindPopup(`<b>Assigned Rider: ${activeOrder.courierName || 'Sipho Dlamini'}</b><br/>🛵 ${activeOrder.courierVehicle || 'Honda 125cc'}<br/>GPS: ${currentRiderCoords.lat.toFixed(5)}, ${currentRiderCoords.lng.toFixed(5)}`);

    riderMarkerRef.current = riderMarker;

    // Full Route Line (Remaining)
    const remainingLine = L.polyline(
      [[currentRiderCoords.lat, currentRiderCoords.lng], [destinationCoords.lat, destinationCoords.lng]], 
      {
        color: '#3B82F6',
        weight: 4,
        opacity: 0.8,
        dashArray: '6, 8'
      }
    ).addTo(map);
    remainingPolylineRef.current = remainingLine;

    // Traveled Route Line
    const traveledLine = L.polyline(
      [[storeCoords.lat, storeCoords.lng], [currentRiderCoords.lat, currentRiderCoords.lng]], 
      {
        color: '#10B981',
        weight: 5,
        opacity: 0.9
      }
    ).addTo(map);
    traveledPolylineRef.current = traveledLine;

    // Fit map bounds to encompass store, rider, and destination
    const bounds = L.latLngBounds([
      [storeCoords.lat, storeCoords.lng],
      [destinationCoords.lat, destinationCoords.lng],
      [currentRiderCoords.lat, currentRiderCoords.lng]
    ]);
    map.fitBounds(bounds, { padding: [45, 45] });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [storeCoords, destinationCoords]); // Reinit when base coords change

  // Smoothly update marker position and polylines on coordinates change
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const latLng: [number, number] = [currentRiderCoords.lat, currentRiderCoords.lng];

    // Update marker
    if (riderMarkerRef.current) {
      riderMarkerRef.current.setLatLng(latLng);
      riderMarkerRef.current.setPopupContent(
        `<b>Assigned Rider: ${activeOrder.courierName || 'Sipho Dlamini'}</b><br/>🛵 ${activeOrder.courierVehicle || 'Honda 125cc'}<br/>GPS: ${currentRiderCoords.lat.toFixed(5)}, ${currentRiderCoords.lng.toFixed(5)}<br/>Speed: ${speedKmh} km/h`
      );
    }

    // Update lines
    if (traveledPolylineRef.current) {
      traveledPolylineRef.current.setLatLngs([
        [storeCoords.lat, storeCoords.lng],
        latLng
      ]);
    }

    if (remainingPolylineRef.current) {
      remainingPolylineRef.current.setLatLngs([
        latLng,
        [destinationCoords.lat, destinationCoords.lng]
      ]);
    }

    // Center map on rider if auto-follow is active
    if (isAutoFollow && mapInstanceRef.current) {
      mapInstanceRef.current.panTo(latLng, { animate: true, duration: 0.5 });
    }
  }, [currentRiderCoords, storeCoords, destinationCoords, speedKmh, activeOrder, isAutoFollow]);

  const handleCenterOnRider = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([currentRiderCoords.lat, currentRiderCoords.lng], 16, { animate: true });
      setIsAutoFollow(true);
    }
  };

  const handleFitBounds = () => {
    if (mapInstanceRef.current) {
      const bounds = L.latLngBounds([
        [storeCoords.lat, storeCoords.lng],
        [destinationCoords.lat, destinationCoords.lng],
        [currentRiderCoords.lat, currentRiderCoords.lng]
      ]);
      mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40] });
      setIsAutoFollow(false);
    }
  };

  const currentStepIndex = useMemo(() => {
    const idx = STATUS_STEPS.findIndex(s => s.id === activeOrder.status);
    return idx >= 0 ? idx : 4;
  }, [activeOrder.status]);

  return (
    <div className={`bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden ${className}`}>
      
      {/* Top Header: Order & Rider Live Banner */}
      <div className="bg-[#0F172A] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 animate-ping absolute inset-0"></span>
            <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 relative"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                Google Maps Live Order Tracker
              </span>
              <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-full border border-slate-700">
                Order #{activeOrder.orderNumber}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Merchant: <strong className="text-white">{activeOrder.restaurantName || activeOrder.shopName || 'Store'}</strong>
            </p>
          </div>
        </div>

        {/* ETA badge & Mini-Map Controls */}
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 rounded-xl text-right">
            <span className="text-[10px] uppercase font-bold text-emerald-300 block leading-none">Est. Arrival</span>
            <span className="text-sm font-black text-emerald-400 font-display">
              {estimatedMins === 0 ? 'Arrived!' : `${estimatedMins} mins`}
            </span>
          </div>

          <button
            onClick={() => setIsLiveSimulating(prev => !prev)}
            className={`p-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1 ${
              isLiveSimulating 
                ? 'bg-slate-800 text-emerald-400 border-emerald-500/40' 
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
            }`}
            title={isLiveSimulating ? 'Pause simulated GPS updates' : 'Resume live GPS updates'}
          >
            {isLiveSimulating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* --- GOOGLE MAPS PLATFORM LIVE ROUTE & RIDER TRACKER --- */}
      <div className="relative w-full h-80 sm:h-96 bg-slate-100 z-10 overflow-hidden">
        <GoogleMapsLiveTracker
          order={activeOrder}
          riderCoords={currentRiderCoords}
          storeCoords={storeCoords}
          destinationCoords={destinationCoords}
          riderHeading={headingDegrees}
          riderSpeedKmh={28}
        />
      </div>

      {/* --- REAL-TIME LATITUDE / LONGITUDE TELEMETRY WIDGET --- */}
      <div className="bg-slate-900 text-slate-200 px-4 py-3 border-t border-slate-800 text-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-mono text-[11px] font-bold text-white">
              Lat: <span className="text-emerald-400">{currentRiderCoords.lat.toFixed(5)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-bold text-white">
              Lng: <span className="text-emerald-400">{currentRiderCoords.lng.toFixed(5)}</span>
            </span>
          </div>

          <span className="text-slate-500 hidden sm:inline">•</span>

          <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
            <span>Speed:</span>
            <strong className="text-white">{speedKmh} km/h</strong>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
            <span>Distance Left:</span>
            <strong className="text-emerald-400">{remainingDistanceKm.toFixed(2)} km</strong>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-slate-400">
          <Compass className="w-3 h-3 text-emerald-400" />
          <span>Heading: {headingDegrees}°</span>
        </div>
      </div>

      {/* --- ASSIGNED RIDER PROFILE CARD --- */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-xl shadow-sm border border-slate-700">
            🛵
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-black text-slate-900">
                {activeOrder.courierName || 'Sipho Dlamini'}
              </h4>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-black">
                ★ {activeOrder.courierRating || 4.9}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {activeOrder.courierVehicle || 'Honda Ace 125cc • GP-942-ZT'}
            </p>
          </div>
        </div>

        {/* Rider Direct Actions */}
        <div className="flex items-center gap-2">
          {activeOrder.courierPhone && (
            <a
              href={`tel:${activeOrder.courierPhone.replace(/[^0-9+]/g, '')}`}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>Call Rider</span>
            </a>
          )}
          <button
            onClick={() => {
              if (onOpenChat) onOpenChat(activeOrder.id);
              else openChat();
            }}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat</span>
          </button>
        </div>
      </div>

      {/* --- STATUS PROGRESS MILESTONES --- */}
      <div className="p-4 sm:p-5 bg-slate-50/60">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-black uppercase tracking-wider text-slate-500">
            Delivery Lifecycle
          </span>
          <span className="text-xs font-black text-emerald-600">
            Status: {activeOrder.status.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Stepper Dots */}
        <div className="grid grid-cols-5 gap-2 text-center">
          {STATUS_STEPS.slice(1).map((step, idx) => {
            const isCompleted = idx + 1 <= currentStepIndex;
            const isCurrent = idx + 1 === currentStepIndex;

            return (
              <div key={step.id} className="space-y-1.5">
                <div 
                  className={`h-2 rounded-full transition-all ${
                    isCompleted 
                      ? 'bg-emerald-500' 
                      : isCurrent 
                      ? 'bg-emerald-400 animate-pulse' 
                      : 'bg-slate-200'
                  }`} 
                />
                <p className={`text-[10px] font-bold truncate ${
                  isCurrent ? 'text-emerald-700 font-black' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                }`}>
                  {step.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
