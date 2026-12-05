import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  Bike, MapPin, Store, Clock, Compass, Navigation, Radio, 
  RotateCw, Phone, MessageSquare, Maximize2, Minimize2, 
  ZoomIn, ZoomOut, ShieldCheck, CheckCircle2, AlertCircle, 
  Sparkles, ChevronRight, Play, Pause, FastForward, Volume2, 
  VolumeX, Share2, Copy, Check, Zap, Gauge, QrCode, Key,
  Sun, CloudRain, BatteryCharging, ArrowRight, Package, UserCheck
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { useGeolocation } from '../../hooks/useGeolocation';

interface LiveEtaTrackingDashboardProps {
  order: Order;
  allOrders?: Order[];
  onSelectOrder?: (orderId: string) => void;
  onStatusChange?: (newStatus: OrderStatus) => void;
  onOpenChat?: (orderId: string) => void;
  className?: string;
}

// Stage configuration with default time weights (in minutes)
interface DeliveryStageMeta {
  status: OrderStatus;
  label: string;
  stageName: string;
  stageDesc: string;
  stageMins: number;
  progressPercent: number;
  icon: React.ElementType;
}

const DELIVERY_STAGES: DeliveryStageMeta[] = [
  {
    status: 'NEW',
    label: 'Order Placed',
    stageName: 'Store Confirmation',
    stageDesc: 'Transmitting order to merchant kitchen/store register',
    stageMins: 3,
    progressPercent: 8,
    icon: Clock
  },
  {
    status: 'ACCEPTED',
    label: 'Confirmed',
    stageName: 'Merchant Acceptance',
    stageDesc: 'Order acknowledged, queueing for chef & packing',
    stageMins: 5,
    progressPercent: 22,
    icon: Store
  },
  {
    status: 'PREPARING',
    label: 'Kitchen Prep',
    stageName: 'Cooking & Packaging',
    stageDesc: 'Fresh culinary preparation and thermal heat sealing',
    stageMins: 14,
    progressPercent: 44,
    icon: Package
  },
  {
    status: 'READY_FOR_PICKUP',
    label: 'Courier Pickup',
    stageName: 'Rider At Merchant',
    stageDesc: 'Courier inspecting order items & packing into insulated box',
    stageMins: 4,
    progressPercent: 62,
    icon: UserCheck
  },
  {
    status: 'ON_THE_WAY',
    label: 'En Route',
    stageName: 'Live Transit Navigation',
    stageDesc: 'Rider actively traveling to your delivery landmark',
    stageMins: 12,
    progressPercent: 86,
    icon: Bike
  },
  {
    status: 'DELIVERED',
    label: 'Delivered',
    stageName: 'Doorstep Handover',
    stageDesc: 'Order safely delivered and verified with OTP',
    stageMins: 0,
    progressPercent: 100,
    icon: CheckCircle2
  }
];

// Delivery route coordinates for vector map canvas
const ROUTE_POINTS = [
  { x: 140, y: 390, name: 'Store Pickup Depot' },
  { x: 220, y: 360 },
  { x: 300, y: 340, name: 'Bole Express Junction' },
  { x: 380, y: 290 },
  { x: 470, y: 260, name: 'Ring Road Flyover' },
  { x: 560, y: 275 },
  { x: 650, y: 230, name: 'Avenue Roundabout' },
  { x: 740, y: 215 },
  { x: 820, y: 240 },
  { x: 880, y: 185, name: 'Customer Destination' }
];

export const LiveEtaTrackingDashboard: React.FC<LiveEtaTrackingDashboardProps> = ({
  order,
  allOrders = [],
  onSelectOrder,
  onStatusChange,
  onOpenChat,
  className = ''
}) => {
  const { updateOrderStatus, orders, openChat, currentLocation } = useAppStore();

  // Fresh synced order from state
  const currentOrder = useMemo(() => {
    return orders.find(o => o.id === order.id) || order;
  }, [orders, order]);

  // Current stage meta
  const currentStageIndex = useMemo(() => {
    const idx = DELIVERY_STAGES.findIndex(s => s.status === currentOrder.status);
    return idx >= 0 ? idx : 0;
  }, [currentOrder.status]);

  const currentStage = DELIVERY_STAGES[currentStageIndex];

  // Geolocation tracking hook
  const {
    coordinates: userCoords,
    isLoading: isGeoLoading,
    isWatching: isGeoWatching,
    startWatching: startGeoWatching,
    stopWatching: stopGeoWatching,
    requestLocation: refreshGps
  } = useGeolocation({
    enableHighAccuracy: true,
    syncWithStore: true
  });

  // Derived initial total ETA remaining in seconds based on stage
  const calculateDefaultRemainingSeconds = useCallback((status: OrderStatus) => {
    if (status === 'DELIVERED') return 0;
    const stageIdx = DELIVERY_STAGES.findIndex(s => s.status === status);
    if (stageIdx === -1) return 25 * 60;
    
    // Sum minutes of all remaining stages
    let totalMins = 0;
    for (let i = stageIdx; i < DELIVERY_STAGES.length; i++) {
      totalMins += DELIVERY_STAGES[i].stageMins;
    }
    return Math.max(60, totalMins * 60);
  }, []);

  // State
  const [countdownSeconds, setCountdownSeconds] = useState<number>(() => calculateDefaultRemainingSeconds(currentOrder.status));
  const [isSimulating, setIsSimulating] = useState(false);
  const [simMultiplier, setSimMultiplier] = useState<1 | 2 | 5>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isExpandedMap, setIsExpandedMap] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showTraffic, setShowTraffic] = useState(true);
  const [activeTab, setActiveTab] = useState<'live_hud' | 'breakdown' | 'security'>('live_hud');
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());

  // Dynamic courier telemetry
  const [courierSpeed, setCourierSpeed] = useState<number>(31);
  const [courierBattery, setCourierBattery] = useState<number>(94);
  const [courierProgress, setCourierProgress] = useState<number>(() => currentStage.progressPercent);

  // Sound chime synthesizer
  const playAlertChime = useCallback((type: 'chime' | 'arrival') => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      if (type === 'arrival') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.15); // E5
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.30); // G5
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.65);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.65);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime); // E5
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.12); // A5
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
      }
    } catch (e) {}
  }, [soundEnabled]);

  // Keep countdown in sync when order status changes externally
  useEffect(() => {
    if (currentOrder.status === 'DELIVERED') {
      setCountdownSeconds(0);
      setCourierProgress(100);
      setCourierSpeed(0);
    } else {
      const defaultSecs = calculateDefaultRemainingSeconds(currentOrder.status);
      setCountdownSeconds(defaultSecs);
      setCourierProgress(currentStage.progressPercent);
    }
  }, [currentOrder.status, currentStage.progressPercent, calculateDefaultRemainingSeconds]);

  // Live real-time ticker: counts down every second
  useEffect(() => {
    if (currentOrder.status === 'DELIVERED') return;

    const interval = setInterval(() => {
      setCountdownSeconds(prev => {
        if (prev <= 1) {
          // If simulation is running or reached 0, transition or hold
          return 0;
        }
        return prev - 1;
      });

      // Realistic minor speed fluctuation (26 - 36 km/h)
      if (currentOrder.status === 'ON_THE_WAY') {
        setCourierSpeed(Math.floor(27 + Math.random() * 8));
      } else if (currentOrder.status === 'READY_FOR_PICKUP') {
        setCourierSpeed(Math.floor(8 + Math.random() * 6));
      } else {
        setCourierSpeed(0);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentOrder.status]);

  // Simulation mode loop
  useEffect(() => {
    if (!isSimulating || currentOrder.status === 'DELIVERED') return;

    const simInterval = setInterval(() => {
      setCourierProgress(prev => {
        const next = prev + 1.2 * simMultiplier;
        if (next >= 100) {
          handleAdvanceStatus('DELIVERED');
          setIsSimulating(false);
          playAlertChime('arrival');
          return 100;
        }

        // Auto-advance stages as progress crosses milestones
        if (next >= 85 && currentOrder.status !== 'ON_THE_WAY' && currentOrder.status !== 'DELIVERED') {
          handleAdvanceStatus('ON_THE_WAY');
          playAlertChime('chime');
        } else if (next >= 60 && currentOrder.status !== 'READY_FOR_PICKUP' && currentOrder.status !== 'ON_THE_WAY') {
          handleAdvanceStatus('READY_FOR_PICKUP');
        } else if (next >= 40 && currentOrder.status !== 'PREPARING' && currentOrder.status !== 'READY_FOR_PICKUP') {
          handleAdvanceStatus('PREPARING');
        }

        return next;
      });

      setCountdownSeconds(prev => Math.max(0, prev - (2 * simMultiplier)));
    }, 400);

    return () => clearInterval(simInterval);
  }, [isSimulating, simMultiplier, currentOrder.status, playAlertChime]);

  // Manual refresh handler
  const handleManualRefresh = () => {
    setIsManualRefreshing(true);
    setLastRefreshedAt(new Date());
    setTimeout(() => {
      setIsManualRefreshing(false);
    }, 600);
  };

  // Status advance helper
  const handleAdvanceStatus = (newStatus: OrderStatus) => {
    updateOrderStatus(currentOrder.id, newStatus);
    if (onStatusChange) {
      onStatusChange(newStatus);
    }
  };

  // OTP delivery PIN
  const deliveryOtp = useMemo(() => {
    return currentOrder.orderNumber.replace(/[^0-9]/g, '').slice(0, 4) || '5923';
  }, [currentOrder.orderNumber]);

  // Formatted countdown strings
  const formattedCountdown = useMemo(() => {
    if (currentOrder.status === 'DELIVERED') {
      return { mins: '00', secs: '00', isZero: true };
    }
    const mins = Math.floor(countdownSeconds / 60);
    const secs = countdownSeconds % 60;
    return {
      mins: String(mins).padStart(2, '0'),
      secs: String(secs).padStart(2, '0'),
      totalMins: mins,
      isZero: countdownSeconds === 0
    };
  }, [countdownSeconds, currentOrder.status]);

  // Estimated clock time window
  const arrivalWindow = useMemo(() => {
    const now = new Date();
    const estArrival = new Date(now.getTime() + countdownSeconds * 1000);
    const windowMax = new Date(estArrival.getTime() + 6 * 60 * 1000);

    const formatTime = (d: Date) => {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return {
      start: formatTime(estArrival),
      end: formatTime(windowMax)
    };
  }, [countdownSeconds]);

  // Estimated remaining distance
  const remainingDistanceKm = useMemo(() => {
    if (currentOrder.status === 'DELIVERED') return 0;
    const progressFactor = Math.max(0, 1 - (courierProgress / 100));
    const rawKm = 4.8 * progressFactor;
    return Math.max(0.2, parseFloat(rawKm.toFixed(1)));
  }, [courierProgress, currentOrder.status]);

  // Courier information
  const courier = useMemo(() => {
    return {
      name: currentOrder.courierName || 'Kofi Mensah',
      phone: currentOrder.courierPhone || '+251 91 123 4567',
      vehicle: currentOrder.courierVehicle || 'Express E-Bike • ET-2489-AA',
      rating: 4.94,
      deliveriesCount: 1420,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop'
    };
  }, [currentOrder]);

  // Copy helpers
  const handleCopyOtp = () => {
    navigator.clipboard?.writeText(deliveryOtp);
    setCopiedOtp(true);
    setTimeout(() => setCopiedOtp(false), 2500);
  };

  const handleShareLink = () => {
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Interpolated courier map position
  const currentCourierPoint = useMemo(() => {
    const fraction = Math.max(0, Math.min(1, courierProgress / 100));
    const totalSegments = ROUTE_POINTS.length - 1;
    const segmentIndex = Math.min(Math.floor(fraction * totalSegments), totalSegments - 1);
    const segmentFraction = (fraction * totalSegments) - segmentIndex;

    const p1 = ROUTE_POINTS[segmentIndex];
    const p2 = ROUTE_POINTS[segmentIndex + 1];

    return {
      x: p1.x + (p2.x - p1.x) * segmentFraction,
      y: p1.y + (p2.y - p1.y) * segmentFraction
    };
  }, [courierProgress]);

  // Active orders switcher list
  const activeOrdersList = useMemo(() => {
    return allOrders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  }, [allOrders]);

  return (
    <div className={`space-y-5 text-left font-sans ${className}`}>
      
      {/* =========================================================================
          1. MULTI-ORDER DASHBOARD SWITCHER (If customer has >1 active delivery)
         ========================================================================= */}
      {activeOrdersList.length > 1 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-sm flex items-center justify-between gap-3 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-2 shrink-0">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-slate-300">Active Deliveries ({activeOrdersList.length}):</span>
          </div>
          <div className="flex items-center gap-2">
            {activeOrdersList.map((ord) => {
              const isSelected = ord.id === currentOrder.id;
              return (
                <button
                  key={ord.id}
                  onClick={() => onSelectOrder && onSelectOrder(ord.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-black shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                  }`}
                >
                  <span>{ord.shopName || ord.restaurantName || 'Order'}</span>
                  <span className="opacity-75 text-[10px]">#{ord.orderNumber.slice(-4)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          2. HERO LIVE ETA TELEMETRY PANEL
         ========================================================================= */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-[#041f17] text-white p-6 sm:p-8 border border-emerald-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header Bar */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/30 shrink-0">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                  Mission Control Telemetry
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {currentOrder.status === 'DELIVERED' ? 'Completed' : 'Live Tracking'}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white font-display mt-0.5">
                {currentOrder.shopName || currentOrder.restaurantName || 'Store'} • #{currentOrder.orderNumber}
              </h2>
            </div>
          </div>

          {/* Quick action buttons & sound toggle */}
          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button
              onClick={() => setSoundEnabled(prev => !prev)}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title={soundEnabled ? 'Mute alert chimes' : 'Enable alert chimes'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            <button
              onClick={handleShareLink}
              className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="Share tracking link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>

            <button
              onClick={handleManualRefresh}
              disabled={isManualRefreshing}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors disabled:opacity-50"
              title="Refresh GPS telemetry"
            >
              <RotateCw className={`w-4 h-4 ${isManualRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Giant Countdown Clock & Telemetry Badges */}
        <div className="relative z-10 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Main ETA Hero Block */}
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 font-bold backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Estimated Arrival Window: <strong className="text-white">{arrivalWindow.start} – {arrivalWindow.end}</strong></span>
            </div>

            {/* Huge Ticking Clock */}
            <div className="flex items-baseline gap-2">
              {currentOrder.status === 'DELIVERED' ? (
                <div className="text-4xl sm:text-6xl font-black text-emerald-400 font-display tracking-tight flex items-center gap-3">
                  <CheckCircle2 className="w-12 h-12" /> Arrived Safely
                </div>
              ) : (
                <>
                  <div className="text-5xl sm:text-7xl font-black text-white font-display tracking-tight flex items-baseline">
                    <span className="text-emerald-400">{formattedCountdown.mins}</span>
                    <span className="text-slate-500 text-3xl sm:text-5xl px-1">:</span>
                    <span className="text-white">{formattedCountdown.secs}</span>
                  </div>
                  <span className="text-sm sm:text-base font-bold text-slate-400 uppercase tracking-wider">
                    Minutes Remaining
                  </span>
                </>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed max-w-xl">
              {currentStage.stageDesc}
            </p>

            {/* Road Telemetry Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
              <span className="px-3 py-1 rounded-xl bg-slate-800/80 border border-slate-700/80 text-slate-300 flex items-center gap-1.5 font-medium">
                <Sun className="w-3.5 h-3.5 text-amber-400" /> Clear Roads • 24°C
              </span>
              <span className="px-3 py-1 rounded-xl bg-slate-800/80 border border-slate-700/80 text-emerald-300 flex items-center gap-1.5 font-medium">
                <Zap className="w-3.5 h-3.5 text-emerald-400" /> Fast-Track Route Active
              </span>
              <span className="px-3 py-1 rounded-xl bg-slate-800/80 border border-slate-700/80 text-cyan-300 flex items-center gap-1.5 font-medium">
                <Navigation className="w-3.5 h-3.5 text-cyan-400" /> {remainingDistanceKm} km to door
              </span>
            </div>
          </div>

          {/* Doorstep Handover Security PIN Card */}
          <div className="lg:col-span-5 bg-slate-900/90 rounded-2xl p-5 border border-emerald-500/30 backdrop-blur-md space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5" /> Doorstep Handover PIN
              </span>
              <span className="text-[10px] font-bold text-slate-400">Security Verification</span>
            </div>

            <div className="flex items-center justify-between bg-slate-950/80 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-mono font-black text-xs border border-emerald-500/20">
                  OTP
                </div>
                <div>
                  <p className="font-mono text-2xl font-black text-white tracking-widest">{deliveryOtp}</p>
                  <p className="text-[10px] text-slate-400">Show to courier upon arrival</p>
                </div>
              </div>
              <button
                onClick={handleCopyOtp}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Copy PIN"
              >
                {copiedOtp ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-[11px] text-slate-400 leading-tight">
              Protects your delivery against misplacement. The courier enters this PIN on their device to complete safe handover.
            </p>
          </div>

        </div>

        {/* Live Stage Progress Indicator */}
        <div className="relative z-10 mt-6 pt-6 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-2">
            <span>Delivery Milestone Progress</span>
            <span className="text-emerald-400 font-black">{Math.round(courierProgress)}% Completed</span>
          </div>

          {/* Animated Glow Bar */}
          <div className="relative w-full h-3 bg-slate-800/80 rounded-full overflow-hidden p-0.5 border border-slate-700/80">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_rgba(16,185,129,0.5)]"
              style={{ width: `${Math.max(4, Math.min(100, courierProgress))}%` }}
            />
          </div>

          {/* Stepper Dots */}
          <div className="grid grid-cols-6 gap-1 mt-3">
            {DELIVERY_STAGES.map((st, idx) => {
              const isPast = courierProgress >= st.progressPercent;
              const isCurrent = currentStageIndex === idx;
              const Icon = st.icon;

              return (
                <div key={st.status} className="flex flex-col items-center text-center">
                  <div className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${
                    isPast
                      ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/30'
                      : isCurrent
                      ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300/40 animate-pulse'
                      : 'bg-slate-800 text-slate-500'
                  }`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className={`text-[10px] mt-1 font-bold truncate max-w-full ${
                    isCurrent ? 'text-emerald-300 font-black' : isPast ? 'text-slate-300' : 'text-slate-500'
                  }`}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* =========================================================================
          3. INTERACTIVE LIVE RADAR & VECTOR MAP CANVAS
         ========================================================================= */}
      <div className={`bg-slate-950 rounded-3xl border border-slate-800 shadow-xl overflow-hidden relative transition-all duration-500 ${
        isExpandedMap ? 'h-[540px]' : 'h-[360px]'
      }`}>
        
        {/* Floating Map Controls HUD */}
        <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-700/80 shadow-md pointer-events-auto flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Bike className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-black text-white leading-tight">Live Dispatch Radar</p>
              <p className="text-[10px] text-slate-400">
                Speed: <strong className="text-emerald-400">{courierSpeed} km/h</strong> • {remainingDistanceKm} km left
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              onClick={() => setShowTraffic(prev => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                showTraffic ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-800/90 text-slate-400 border-slate-700'
              }`}
            >
              Traffic Glow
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

        {/* Vector SVG Surface */}
        <div 
          className="w-full h-full relative overflow-hidden select-none bg-[#0B132B]"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', transition: 'transform 0.3s ease' }}
        >
          <svg viewBox="0 0 1000 500" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1E293B" strokeWidth="0.8" opacity="0.4" />
              </pattern>
              <linearGradient id="route-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="50%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#065F46" />
              </linearGradient>
            </defs>

            {/* City Ground */}
            <rect width="1000" height="500" fill="#0A0F1D" />
            <rect width="1000" height="500" fill="url(#grid-pattern)" />

            {/* Parks */}
            <path d="M 120 100 Q 200 80 240 160 T 140 220 Z" fill="#064E3B" opacity="0.3" />
            <path d="M 680 320 Q 770 290 840 370 T 720 460 Z" fill="#064E3B" opacity="0.3" />

            {/* City Rivers */}
            <path d="M 0 460 Q 250 420 500 470 T 1000 430" fill="none" stroke="#0284C7" strokeWidth="22" opacity="0.25" strokeLinecap="round" />

            {/* City Highway Grid */}
            <g stroke="#1E293B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7">
              <path d="M 60 180 L 940 180" />
              <path d="M 80 320 L 920 320" />
              <path d="M 280 40 L 280 460" />
              <path d="M 580 40 L 580 460" />
              <path d="M 800 40 L 800 460" />
            </g>

            {/* Route Baseline Highway */}
            <path
              d={ROUTE_POINTS.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')}
              fill="none"
              stroke="#334155"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Traffic Flow Animation */}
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

            {/* Glowing Active Route */}
            <path
              d={ROUTE_POINTS.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ')}
              fill="none"
              stroke="url(#route-gradient)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Store Origin Pin */}
            <g transform={`translate(${ROUTE_POINTS[0].x}, ${ROUTE_POINTS[0].y})`}>
              <circle r="18" fill="#10B981" opacity="0.2" className="animate-ping" />
              <circle r="12" fill="#10B981" />
              <text x="0" y="4" textAnchor="middle" fill="#0A0F1D" fontSize="10" fontWeight="bold">🏬</text>
              <text x="0" y="-18" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="bold">Merchant</text>
            </g>

            {/* Customer Destination Pin */}
            <g transform={`translate(${ROUTE_POINTS[ROUTE_POINTS.length - 1].x}, ${ROUTE_POINTS[ROUTE_POINTS.length - 1].y})`}>
              <circle r="18" fill="#38BDF8" opacity="0.2" className="animate-ping" />
              <circle r="12" fill="#0284C7" />
              <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">🏠</text>
              <text x="0" y="-18" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="bold">Your Doorstep</text>
            </g>

            {/* Dynamic Moving Courier Pin */}
            <g transform={`translate(${currentCourierPoint.x}, ${currentCourierPoint.y})`}>
              <circle r="26" fill="#10B981" opacity="0.3" className="animate-ping" />
              <circle r="18" fill="#0F172A" stroke="#10B981" strokeWidth="3" />
              <text x="0" y="5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">🚴</text>
              <rect x="-35" y="-32" width="70" height="18" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1" />
              <text x="0" y="-20" textAnchor="middle" fill="#34D399" fontSize="9" fontWeight="bold">
                {currentOrder.status === 'DELIVERED' ? 'Delivered' : `${courierSpeed} km/h`}
              </text>
            </g>
          </svg>
        </div>

        {/* Bottom Map Status Strip */}
        <div className="absolute bottom-3 left-4 right-4 z-20 flex items-center justify-between text-[11px] text-slate-400 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
            <span>Heading North-West towards destination landmark</span>
          </span>
          <span className="text-emerald-400 font-bold">
            GPS Telemetry Synced (±4m)
          </span>
        </div>
      </div>

      {/* =========================================================================
          4. COURIER TELEMETRY HUD & CONTACT CARD
         ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={courier.avatar}
                alt={courier.name}
                className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
              />
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black border-2 border-white">
                ✓
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900">{courier.name}</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-50 text-amber-800 border border-amber-200">
                  ★ {courier.rating} ({courier.deliveriesCount}+)
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{courier.vehicle}</p>
              <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" /> {courierBattery}% Battery
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-emerald-600 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Masked Phone Proxy
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <a
              href={`tel:${courier.phone}`}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 text-emerald-600" />
              <span>Call Courier</span>
            </a>

            <button
              onClick={() => {
                if (onOpenChat) {
                  onOpenChat(currentOrder.id);
                } else {
                  openChat(currentOrder.id);
                }
              }}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>In-App Chat</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          5. STAGE-BY-STAGE TIME ALLOCATION BREAKDOWN
         ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-slate-900">Delivery Time Allocation</h3>
            <p className="text-xs text-slate-500">How your estimated arrival time is computed in real-time</p>
          </div>
          <span className="text-xs font-bold text-slate-400">Total ~35 Mins</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Stage 1</span>
            <p className="text-xs font-black text-slate-900">Store Order Prep</p>
            <p className="text-emerald-600 font-bold text-xs">~14 Mins</p>
            <p className="text-[10px] text-slate-500">Fresh cooking & packaging</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Stage 2</span>
            <p className="text-xs font-black text-slate-900">Courier Pickup</p>
            <p className="text-emerald-600 font-bold text-xs">~4 Mins</p>
            <p className="text-[10px] text-slate-500">Handover & thermal check</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Stage 3</span>
            <p className="text-xs font-black text-slate-900">Street Transit</p>
            <p className="text-emerald-600 font-bold text-xs">~12 Mins</p>
            <p className="text-[10px] text-slate-500">Road navigation with live radar</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Stage 4</span>
            <p className="text-xs font-black text-slate-900">Doorstep OTP</p>
            <p className="text-emerald-600 font-bold text-xs">~3 Mins</p>
            <p className="text-[10px] text-slate-500">Verification & arrival handoff</p>
          </div>
        </div>
      </div>

      {/* =========================================================================
          6. SIMULATION & TESTING CONTROLS (Easily test-drive statuses & driving)
         ========================================================================= */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-black uppercase tracking-wider text-emerald-400">Simulation & Status Tester</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Test driver for demonstration</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            onClick={() => setIsSimulating(prev => !prev)}
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              isSimulating
                ? 'bg-amber-500 text-slate-950 shadow-md animate-pulse'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isSimulating ? 'Pause Drive Sim' : 'Simulate Rider Drive'}</span>
          </button>

          <button
            onClick={() => {
              const nextIndex = (currentStageIndex + 1) % DELIVERY_STAGES.length;
              handleAdvanceStatus(DELIVERY_STAGES[nextIndex].status);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FastForward className="w-3.5 h-3.5 text-emerald-400" />
            <span>Next Stage ({DELIVERY_STAGES[(currentStageIndex + 1) % DELIVERY_STAGES.length].label})</span>
          </button>

          <button
            onClick={() => {
              handleAdvanceStatus('DELIVERED');
              playAlertChime('arrival');
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            Mark Delivered
          </button>

          <button
            onClick={() => {
              handleAdvanceStatus('NEW');
              setCourierProgress(8);
              setCountdownSeconds(35 * 60);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-medium transition-colors cursor-pointer ml-auto"
          >
            Reset to Start
          </button>
        </div>
      </div>

    </div>
  );
};
