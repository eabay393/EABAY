import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Bike, MapPin, Store, Clock, Compass, Navigation, Radio, 
  RotateCw, Phone, MessageSquare, Maximize2, Minimize2, 
  ZoomIn, ZoomOut, ShieldCheck, CheckCircle2, AlertCircle, 
  Sparkles, ChevronRight, Play, Pause, FastForward
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { useGeolocation } from '../../hooks/useGeolocation';

interface RealTimeOrderTrackerProps {
  order: Order;
  onStatusChange?: (newStatus: OrderStatus) => void;
  className?: string;
}

// Milestone stages of delivery
interface JourneyStage {
  status: OrderStatus;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  progressPercent: number;
  estMinutesLeft: number;
  description: string;
}

const JOURNEY_STAGES: JourneyStage[] = [
  { 
    status: 'NEW', 
    label: 'Order Placed', 
    shortLabel: 'Placed',
    icon: Clock, 
    progressPercent: 5, 
    estMinutesLeft: 35,
    description: 'Order received, waiting for store confirmation' 
  },
  { 
    status: 'ACCEPTED', 
    label: 'Store Confirmed', 
    shortLabel: 'Confirmed',
    icon: Store, 
    progressPercent: 20, 
    estMinutesLeft: 30,
    description: 'Merchant has accepted and is preparing order' 
  },
  { 
    status: 'PREPARING', 
    label: 'Preparing Items', 
    shortLabel: 'Preparing',
    icon: Sparkles, 
    progressPercent: 40, 
    estMinutesLeft: 22,
    description: 'Your items are being packed and checked' 
  },
  { 
    status: 'READY_FOR_PICKUP', 
    label: 'Courier Assigned', 
    shortLabel: 'Assigned',
    icon: Bike, 
    progressPercent: 60, 
    estMinutesLeft: 16,
    description: 'Courier has arrived at store for pickup' 
  },
  { 
    status: 'ON_THE_WAY', 
    label: 'Courier En Route', 
    shortLabel: 'En Route',
    icon: Navigation, 
    progressPercent: 85, 
    estMinutesLeft: 8,
    description: 'Courier is speeding towards your delivery address' 
  },
  { 
    status: 'DELIVERED', 
    label: 'Delivered Safely', 
    shortLabel: 'Delivered',
    icon: CheckCircle2, 
    progressPercent: 100, 
    estMinutesLeft: 0,
    description: 'Order handed over successfully. Enjoy!' 
  }
];

// Delivery route coordinates for the vector map canvas (normalized 0 to 1000 coordinate space)
const ROUTE_POINTS = [
  { x: 160, y: 380, name: 'Store Pickup Point' },
  { x: 230, y: 350 },
  { x: 310, y: 340 },
  { x: 390, y: 280, name: 'Main Boulevard Junction' },
  { x: 470, y: 250 },
  { x: 540, y: 270 },
  { x: 620, y: 230, name: 'Market Street Flyover' },
  { x: 710, y: 210 },
  { x: 790, y: 240 },
  { x: 840, y: 190, name: 'Customer Delivery Address' }
];

export const RealTimeOrderTracker: React.FC<RealTimeOrderTrackerProps> = ({
  order,
  onStatusChange,
  className = ''
}) => {
  const { updateOrderStatus, orders, openChat, currentLocation } = useAppStore();

  // Geolocation API hook for real-time accurate customer & courier delivery coordinates
  const {
    coordinates: userCoords,
    isLoading: isGeoLoading,
    isWatching: isGeoWatching,
    startWatching: startGeoWatching,
    stopWatching: stopGeoWatching,
    requestLocation: refreshMyGps,
    error: geoError
  } = useGeolocation({
    enableHighAccuracy: true,
    syncWithStore: true
  });
  
  // Find current synced order from store in case it was updated elsewhere
  const currentOrder = useMemo(() => {
    return orders.find(o => o.id === order.id) || order;
  }, [orders, order]);

  // Polling state
  const [isPolling, setIsPolling] = useState(true);
  const [lastPolledAt, setLastPolledAt] = useState<Date>(new Date());
  const [pollCount, setPollCount] = useState(0);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  // Map view controls
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isExpandedMap, setIsExpandedMap] = useState(false);
  const [showTraffic, setShowTraffic] = useState(true);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  // Simulation controls for testing/preview
  const [isSimulating, setIsSimulating] = useState(false);
  const [smoothCourierProgress, setSmoothCourierProgress] = useState<number>(() => {
    const stage = JOURNEY_STAGES.find(s => s.status === currentOrder.status);
    return stage ? stage.progressPercent : 25;
  });

  // Calculate current stage index
  const currentStageIndex = useMemo(() => {
    const idx = JOURNEY_STAGES.findIndex(s => s.status === currentOrder.status);
    return idx >= 0 ? idx : 0;
  }, [currentOrder.status]);

  const currentStage = JOURNEY_STAGES[currentStageIndex];

  // Sync smooth courier progress when order status changes externally
  useEffect(() => {
    const targetProgress = currentStage.progressPercent;
    if (!isSimulating) {
      setSmoothCourierProgress(targetProgress);
    }
  }, [currentStageIndex, currentStage.progressPercent, isSimulating]);

  // Real-time polling effect (polls store/API every 4 seconds)
  useEffect(() => {
    if (!isPolling) return;

    const interval = setInterval(() => {
      // In a production backend, this would fetch from `/api/orders/:id/tracking` or Firestore
      setLastPolledAt(new Date());
      setPollCount(prev => prev + 1);

      // Micro courier movement simulation when on the way
      if (currentOrder.status === 'ON_THE_WAY' && !isSimulating) {
        setSmoothCourierProgress(prev => {
          if (prev >= 98) return 98;
          return Math.min(98, prev + 0.4);
        });
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isPolling, currentOrder.status, isSimulating]);

  // Simulation runner effect
  useEffect(() => {
    if (!isSimulating) return;

    const simInterval = setInterval(() => {
      setSmoothCourierProgress(prev => {
        if (prev >= 100) {
          setIsSimulating(false);
          updateOrderStatus(currentOrder.id, 'DELIVERED');
          if (onStatusChange) onStatusChange('DELIVERED');
          return 100;
        }
        const next = prev + 2.5;

        // Auto transition status based on progress thresholds
        if (next >= 85 && currentOrder.status !== 'ON_THE_WAY' && currentOrder.status !== 'DELIVERED') {
          updateOrderStatus(currentOrder.id, 'ON_THE_WAY');
          if (onStatusChange) onStatusChange('ON_THE_WAY');
        } else if (next >= 60 && next < 85 && currentOrder.status !== 'READY_FOR_PICKUP') {
          updateOrderStatus(currentOrder.id, 'READY_FOR_PICKUP');
          if (onStatusChange) onStatusChange('READY_FOR_PICKUP');
        } else if (next >= 40 && next < 60 && currentOrder.status !== 'PREPARING') {
          updateOrderStatus(currentOrder.id, 'PREPARING');
          if (onStatusChange) onStatusChange('PREPARING');
        }

        return next;
      });
    }, 400);

    return () => clearInterval(simInterval);
  }, [isSimulating, currentOrder.id, currentOrder.status, updateOrderStatus, onStatusChange]);

  // Handle manual instant refresh
  const handleManualRefresh = () => {
    setIsManualRefreshing(true);
    setTimeout(() => {
      setLastPolledAt(new Date());
      setPollCount(prev => prev + 1);
      setIsManualRefreshing(false);
    }, 600);
  };

  // Interpolate courier point on the route based on percentage (0 to 100)
  const courierCoord = useMemo(() => {
    const p = Math.max(0, Math.min(100, smoothCourierProgress)) / 100;
    const totalSegments = ROUTE_POINTS.length - 1;
    const segmentExact = p * totalSegments;
    const segmentIndex = Math.min(Math.floor(segmentExact), totalSegments - 1);
    const segmentFraction = segmentExact - segmentIndex;

    const p1 = ROUTE_POINTS[segmentIndex];
    const p2 = ROUTE_POINTS[segmentIndex + 1];

    const x = p1.x + (p2.x - p1.x) * segmentFraction;
    const y = p1.y + (p2.y - p1.y) * segmentFraction;

    // Calculate heading angle
    const angleRad = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const angleDeg = (angleRad * 180) / Math.PI;

    return { x, y, angle: angleDeg };
  }, [smoothCourierProgress]);

  // Derived metrics
  const remainingDistanceKm = useMemo(() => {
    const remainingRatio = Math.max(0, (100 - smoothCourierProgress) / 100);
    return Math.round(remainingRatio * 4.2 * 10) / 10;
  }, [smoothCourierProgress]);

  const estimatedMins = useMemo(() => {
    if (currentOrder.status === 'DELIVERED') return 0;
    const remainingRatio = Math.max(0, (100 - smoothCourierProgress) / 100);
    return Math.max(1, Math.round(remainingRatio * currentStage.estMinutesLeft));
  }, [smoothCourierProgress, currentOrder.status, currentStage.estMinutesLeft]);

  const deliveryOtp = currentOrder.orderNumber.replace(/[^0-9]/g, '').slice(0, 4) || '7294';
  const courierName = currentOrder.courierName || 'Sipho Dlamini';
  const courierVehicle = currentOrder.courierVehicle || 'Yamaha 125cc • GP-942';

  return (
    <div className={`space-y-6 ${className}`}>
      
      {/* Real-time Polling Status Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-lg border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="flex flex-wrap items-center justify-between gap-3 relative z-10 mb-4">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-ping absolute"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-400 relative"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 animate-pulse" /> Live Courier GPS
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded-full border border-slate-700">
                  Polled {pollCount > 0 ? `#${pollCount}` : 'Active'}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Updated {Math.round((Date.now() - lastPolledAt.getTime()) / 1000)}s ago
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualRefresh}
              disabled={isManualRefreshing}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
              title="Refresh status now"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isManualRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            
            <button
              onClick={() => setIsPolling(prev => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-colors ${
                isPolling 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}
            >
              {isPolling ? 'Polling: ON' : 'Polling: PAUSED'}
            </button>
          </div>
        </div>

        {/* ETA Highlight and Distance */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 relative z-10 pt-3 border-t border-slate-800">
          <div>
            <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Est. Arrival</span>
            <p className="text-2xl font-black text-emerald-400 font-display">
              {currentOrder.status === 'DELIVERED' ? 'Arrived!' : `${estimatedMins} mins`}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Distance Remaining</span>
            <p className="text-2xl font-black text-white font-display">
              {currentOrder.status === 'DELIVERED' ? '0.0 km' : `${remainingDistanceKm} km`}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">Current Status</span>
            <p className="text-sm font-black text-amber-300 truncate">
              {currentStage.label}
            </p>
          </div>
        </div>

        {/* Live Delivery Geolocation Tracking Sync */}
        <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className={`w-3 h-3 rounded-full flex items-center justify-center ${
              isGeoWatching ? 'bg-emerald-400 animate-ping' : userCoords ? 'bg-emerald-400' : 'bg-slate-500'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isGeoWatching || userCoords ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
            </div>
            <div>
              <p className="text-xs text-white font-bold flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                {isGeoWatching 
                  ? `Live GPS Tracking Active (${userCoords?.latitude.toFixed(4)}, ${userCoords?.longitude.toFixed(4)})` 
                  : userCoords 
                  ? `Delivery GPS Locked (±${Math.round(userCoords.accuracy)}m)` 
                  : 'Delivery GPS Ready'}
              </p>
              <p className="text-[11px] text-slate-400">
                {userCoords 
                  ? `Coordinates synced to app store for accurate delivery routing` 
                  : `Enable GPS to calculate exact live delivery ETA to your device`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (isGeoWatching) {
                  stopGeoWatching();
                } else {
                  startGeoWatching();
                }
              }}
              disabled={isGeoLoading}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                isGeoWatching 
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md' 
                  : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/40'
              }`}
            >
              <Navigation className={`w-3.5 h-3.5 ${isGeoWatching ? 'animate-spin' : ''}`} />
              <span>{isGeoWatching ? 'Stop Live GPS' : 'Sync Live Delivery GPS'}</span>
            </button>
          </div>
        </div>

        {geoError && (
          <div className="mt-3 text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-center justify-between gap-2 relative z-10">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{geoError.message}</span>
            </div>
            <button
              onClick={() => refreshMyGps()}
              className="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] hover:bg-amber-300 transition-colors"
            >
              Retry
            </button>
          </div>
        )}
      </div>

      {/* Visual Progress Bar of Courier Journey */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-black text-slate-900">Courier Journey Progress</h3>
            <p className="text-xs font-medium text-slate-500">
              {currentStage.description}
            </p>
          </div>
          <span className="text-sm font-black px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            {Math.round(smoothCourierProgress)}% Completed
          </span>
        </div>

        {/* Glowing Progress Bar */}
        <div className="relative w-full h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/80">
          <div 
            className="h-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400 rounded-full transition-all duration-700 ease-out shadow-[0_0_12px_rgba(16,185,129,0.4)] relative"
            style={{ width: `${Math.max(4, Math.min(100, smoothCourierProgress))}%` }}
          >
            <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/70 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Multi-stage Milestones */}
        <div className="grid grid-cols-6 gap-1 mt-4">
          {JOURNEY_STAGES.map((stage, idx) => {
            const isCompleted = smoothCourierProgress >= stage.progressPercent;
            const isCurrent = currentStageIndex === idx;
            const Icon = stage.icon;

            return (
              <div key={stage.status} className="flex flex-col items-center text-center">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 ${
                    isCompleted 
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30' 
                      : isCurrent
                        ? 'bg-amber-500 text-white ring-4 ring-amber-100'
                        : 'bg-slate-100 text-slate-400'
                  }`}
                  title={stage.label}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-[10px] mt-1.5 font-bold leading-tight line-clamp-1 ${
                  isCurrent ? 'text-emerald-700 font-black' : isCompleted ? 'text-slate-800' : 'text-slate-400'
                }`}>
                  {stage.shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Visual Map of the Courier's Journey */}
      <div className={`bg-slate-900 rounded-3xl border border-slate-800 shadow-md overflow-hidden relative transition-all duration-500 ${
        isExpandedMap ? 'h-[580px]' : 'h-[380px]'
      }`}>
        
        {/* Map Header Floating Overlay */}
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-700/80 shadow-md pointer-events-auto flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Bike className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-black text-white leading-tight">Live Journey Route</p>
              <p className="text-[10px] font-medium text-slate-400">
                {currentOrder.shopName || currentOrder.restaurantName || 'Merchant'} → {currentOrder.deliveryAddress?.city || 'Customer'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              onClick={() => setShowTraffic(prev => !prev)}
              className={`p-2 rounded-xl text-xs font-bold border transition-colors ${
                showTraffic 
                  ? 'bg-emerald-600 text-white border-emerald-500' 
                  : 'bg-slate-800/90 text-slate-400 border-slate-700'
              }`}
              title="Toggle traffic route glow"
            >
              Traffic
            </button>
            <button
              onClick={() => setZoomLevel(prev => Math.min(prev + 0.25, 2.0))}
              className="p-2 rounded-xl bg-slate-800/90 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoomLevel(prev => Math.max(prev - 0.25, 0.75))}
              className="p-2 rounded-xl bg-slate-800/90 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsExpandedMap(prev => !prev)}
              className="p-2 rounded-xl bg-slate-800/90 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
              title={isExpandedMap ? 'Collapse map' : 'Expand map'}
            >
              {isExpandedMap ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Vector SVG Map Surface */}
        <div 
          className="w-full h-full cursor-grab active:cursor-grabbing relative overflow-hidden select-none bg-[#0B132B]"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', transition: 'transform 0.3s ease' }}
        >
          <svg 
            viewBox="0 0 1000 500" 
            className="w-full h-full object-cover"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              {/* Map background patterns */}
              <pattern id="city-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1C2541" strokeWidth="0.8" opacity="0.6" />
              </pattern>

              {/* Glowing gradient for courier route */}
              <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="50%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>

              {/* Pulse animation for radar */}
              <radialGradient id="radar-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.6" />
                <stop offset="60%" stopColor="#10B981" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* City Ground Texture */}
            <rect width="1000" height="500" fill="#0E172A" />
            <rect width="1000" height="500" fill="url(#city-grid)" />

            {/* City Parks / Green areas */}
            <path d="M 120 100 Q 200 80 240 160 T 140 220 Z" fill="#064E3B" opacity="0.4" />
            <path d="M 650 320 Q 750 300 820 380 T 700 460 Z" fill="#064E3B" opacity="0.4" />

            {/* River / Water Canal */}
            <path 
              d="M 0 460 Q 250 420 500 470 T 1000 430" 
              fill="none" 
              stroke="#0369A1" 
              strokeWidth="24" 
              opacity="0.3"
              strokeLinecap="round"
            />

            {/* Road Network (Background roads) */}
            <g stroke="#1E293B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
              <path d="M 50 180 L 950 180" />
              <path d="M 80 320 L 920 320" />
              <path d="M 280 40 L 280 460" />
              <path d="M 580 40 L 580 460" />
              <path d="M 820 40 L 820 460" />
              <path d="M 100 80 L 450 420" />
              <path d="M 900 80 L 550 420" />
            </g>

            {/* Active Delivery Highway (Thick avenue) */}
            <path
              d={ROUTE_POINTS.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')}
              fill="none"
              stroke="#334155"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Traffic visualization layer */}
            {showTraffic && (
              <path
                d={ROUTE_POINTS.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')}
                fill="none"
                stroke="#10B981"
                strokeWidth="4"
                strokeOpacity="0.4"
                strokeDasharray="8 6"
                className="animate-pulse"
              />
            )}

            {/* Completed Route Traversed Path (Glowing Emerald) */}
            <path
              d={ROUTE_POINTS.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')}
              fill="none"
              stroke="url(#route-gradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1000"
              strokeDashoffset={1000 - (smoothCourierProgress / 100) * 1000}
              className="transition-all duration-700 ease-out"
            />

            {/* Street Names / Landmarks */}
            <text x="180" y="320" fill="#64748B" fontSize="11" fontWeight="bold">Commerce Ave</text>
            <text x="400" y="240" fill="#64748B" fontSize="11" fontWeight="bold">Central Way</text>
            <text x="730" y="170" fill="#64748B" fontSize="11" fontWeight="bold">Residency Blvd</text>

            {/* Origin Pin (Store) */}
            <g transform={`translate(${ROUTE_POINTS[0].x}, ${ROUTE_POINTS[0].y})`}>
              <circle r="22" fill="#059669" opacity="0.2" className="animate-ping" />
              <circle r="14" fill="#047857" stroke="#34D399" strokeWidth="2.5" />
              <foreignObject x="-9" y="-9" width="18" height="18">
                <div className="flex items-center justify-center text-white">
                  <Store className="w-4 h-4" />
                </div>
              </foreignObject>
              <text x="0" y="28" fill="#F1F5F9" fontSize="11" fontWeight="900" textAnchor="middle">
                {currentOrder.shopName || currentOrder.restaurantName || 'Store'}
              </text>
            </g>

            {/* Destination Pin (Customer) */}
            <g transform={`translate(${ROUTE_POINTS[ROUTE_POINTS.length - 1].x}, ${ROUTE_POINTS[ROUTE_POINTS.length - 1].y})`}>
              <circle r="24" fill="#EF4444" opacity="0.25" className="animate-pulse" />
              <circle r="15" fill="#DC2626" stroke="#FCA5A5" strokeWidth="2.5" />
              <foreignObject x="-9" y="-9" width="18" height="18">
                <div className="flex items-center justify-center text-white">
                  <MapPin className="w-4 h-4" />
                </div>
              </foreignObject>
              <text x="0" y="28" fill="#F1F5F9" fontSize="11" fontWeight="900" textAnchor="middle">
                Your Delivery Address
              </text>
            </g>

            {/* Live Courier Marker with Radar Wave */}
            <g 
              transform={`translate(${courierCoord.x}, ${courierCoord.y})`}
              className="transition-transform duration-500 ease-out"
            >
              {/* Radar pulse ripples */}
              <circle r="36" fill="url(#radar-glow)" className="animate-ping" />
              <circle r="20" fill="#10B981" opacity="0.3" />
              
              {/* Courier circle pod */}
              <circle r="16" fill="#065F46" stroke="#6EE7B7" strokeWidth="3" shadow-lg="true" />
              
              {/* Bike Icon rotating with path heading */}
              <g transform={`rotate(${courierCoord.angle})`}>
                <foreignObject x="-10" y="-10" width="20" height="20">
                  <div className="flex items-center justify-center text-white">
                    <Bike className="w-4 h-4" />
                  </div>
                </foreignObject>
              </g>

              {/* Courier floating label */}
              <rect x="-42" y="-34" width="84" height="20" rx="10" fill="#0F172A" stroke="#10B981" strokeWidth="1" />
              <text x="0" y="-20" fill="#34D399" fontSize="10" fontWeight="900" textAnchor="middle">
                {currentOrder.status === 'DELIVERED' ? 'Arrived!' : `${remainingDistanceKm} km left`}
              </text>
            </g>
          </svg>
        </div>

        {/* Floating Courier Profile Card on Map */}
        <div className="absolute bottom-4 left-4 right-4 z-20">
          <div className="bg-slate-900/95 backdrop-blur-md rounded-2xl p-4 border border-slate-700/80 shadow-2xl flex flex-wrap items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-black text-lg shadow-md">
                  {courierName.charAt(0)}
                </div>
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900 absolute -bottom-0.5 -right-0.5"></span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-black text-white">{courierName}</h4>
                  <span className="text-[11px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                    ★ 4.9 Verified Courier
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  {courierVehicle}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => openChat()}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Live Chat
              </button>

              <button
                onClick={() => window.open(`tel:+27110000000`)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black flex items-center gap-2 border border-slate-700 transition-colors active:scale-95"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                Call Courier
              </button>
              
              <button
                onClick={() => {
                  const msg = encodeURIComponent(`Hi ${courierName}, I am the customer for order ${currentOrder.orderNumber}. My delivery PIN is ${deliveryOtp}.`);
                  window.open(`https://wa.me/27110000000?text=${msg}`, '_blank');
                }}
                className="px-4 py-2.5 bg-[#25D366] hover:bg-[#1ebd5a] text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-md shadow-[#25D366]/20 transition-colors active:scale-95"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery PIN Card */}
      <div className="bg-amber-500/10 rounded-3xl border border-amber-500/30 p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-900 flex items-center justify-center font-black">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-black text-amber-950">Secure Delivery PIN</h4>
            <p className="text-xs text-amber-900/80 font-medium">Share this 4-digit PIN with your courier when handing over your order</p>
          </div>
        </div>
        <div className="bg-white px-5 py-2.5 rounded-2xl border-2 border-amber-300 shadow-xs">
          <span className="text-2xl font-black text-amber-600 tracking-[0.25em] font-mono">
            {deliveryOtp}
          </span>
        </div>
      </div>

      {/* Simulator / Test Controls Bar (Collapsible testing helper) */}
      <div className="bg-slate-100 rounded-2xl p-4 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-600 font-bold">
          <Compass className="w-4 h-4 text-emerald-600" />
          <span>Real-Time Demo Controls:</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSimulating(prev => !prev)}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
              isSimulating 
                ? 'bg-amber-600 text-white' 
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {isSimulating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {isSimulating ? 'Pause Journey' : 'Simulate Live Journey'}
          </button>

          <button
            onClick={() => {
              const nextIdx = Math.min(JOURNEY_STAGES.length - 1, currentStageIndex + 1);
              const nextStage = JOURNEY_STAGES[nextIdx];
              updateOrderStatus(currentOrder.id, nextStage.status);
              if (onStatusChange) onStatusChange(nextStage.status);
            }}
            disabled={currentStageIndex >= JOURNEY_STAGES.length - 1}
            className="px-3 py-1.5 rounded-xl font-bold bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 flex items-center gap-1 disabled:opacity-40"
          >
            <FastForward className="w-3 h-3 text-emerald-600" />
            Next Stage
          </button>

          {currentOrder.status === 'DELIVERED' && (
            <button
              onClick={() => {
                updateOrderStatus(currentOrder.id, 'ON_THE_WAY');
                if (onStatusChange) onStatusChange('ON_THE_WAY');
                setSmoothCourierProgress(80);
              }}
              className="px-3 py-1.5 rounded-xl font-bold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Reset to En Route
            </button>
          )}
        </div>
      </div>

    </div>
  );
};
