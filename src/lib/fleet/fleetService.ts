import { FleetCourierProfile, DispatchZoneCluster } from '../../types';

const INITIAL_COURIERS: FleetCourierProfile[] = [
  {
    id: 'rider-01',
    name: 'Kofi Mensah',
    phone: '+27 82 491 8820',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    vehicleType: 'MOTORBIKE',
    vehiclePlate: 'GP 882-KOF',
    status: 'ON_DELIVERY',
    currentCoordinates: { lat: -26.107567, lng: 28.056701 },
    activeOrderId: 'ord-101',
    activeOrderNumber: 'EAB-2026-004419',
    batteryLevel: 92,
    rating: 4.95,
    completedDeliveriesToday: 14,
    earningsToday: 58.50,
    complianceVerified: true,
    zone: 'Sandton Central'
  },
  {
    id: 'rider-02',
    name: 'Sipho Zulu',
    phone: '+27 71 883 9102',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    vehicleType: 'MOTORBIKE',
    vehiclePlate: 'GP 319-ZUL',
    status: 'AVAILABLE',
    currentCoordinates: { lat: -26.115400, lng: 28.051200 },
    batteryLevel: 78,
    rating: 4.88,
    completedDeliveriesToday: 11,
    earningsToday: 46.00,
    complianceVerified: true,
    zone: 'Rosebank North'
  },
  {
    id: 'rider-03',
    name: 'Tariq Al-Mansoor',
    phone: '+27 60 771 2291',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    vehicleType: 'VAN',
    vehiclePlate: 'GP 991-TRQ',
    status: 'AVAILABLE',
    currentCoordinates: { lat: -26.098800, lng: 28.064500 },
    batteryLevel: 100,
    rating: 4.92,
    completedDeliveriesToday: 6,
    earningsToday: 74.00,
    complianceVerified: true,
    zone: 'Bryanston Commercial'
  },
  {
    id: 'rider-04',
    name: 'Zinhle Dlamini',
    phone: '+27 83 229 0041',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    vehicleType: 'BICYCLE',
    vehiclePlate: 'CYCLE-04',
    status: 'BREAK',
    currentCoordinates: { lat: -26.109900, lng: 28.058800 },
    batteryLevel: 65,
    rating: 4.79,
    completedDeliveriesToday: 9,
    earningsToday: 32.50,
    complianceVerified: true,
    zone: 'Sandton Central'
  }
];

const INITIAL_ZONES: DispatchZoneCluster[] = [
  { id: 'zone-sandton', name: 'Sandton CBD & Morningside', activeOrdersCount: 28, activeCouriersCount: 16, surgeMultiplier: 1.25, avgWaitTimeMinutes: 18 },
  { id: 'zone-rosebank', name: 'Rosebank & Parkhurst Hub', activeOrdersCount: 19, activeCouriersCount: 12, surgeMultiplier: 1.10, avgWaitTimeMinutes: 22 },
  { id: 'zone-midrand', name: 'Midrand Tech Corridor', activeOrdersCount: 14, activeCouriersCount: 8, surgeMultiplier: 1.0, avgWaitTimeMinutes: 27 },
  { id: 'zone-jhb-south', name: 'Johannesburg South & CBD', activeOrdersCount: 22, activeCouriersCount: 10, surgeMultiplier: 1.15, avgWaitTimeMinutes: 24 }
];

class FleetService {
  private couriers: FleetCourierProfile[] = [...INITIAL_COURIERS];
  private zones: DispatchZoneCluster[] = [...INITIAL_ZONES];

  public getCouriers(): FleetCourierProfile[] {
    return [...this.couriers];
  }

  public getZones(): DispatchZoneCluster[] {
    return [...this.zones];
  }

  public updateCourierStatus(courierId: string, status: FleetCourierProfile['status']): FleetCourierProfile | undefined {
    const courier = this.couriers.find(c => c.id === courierId);
    if (courier) {
      courier.status = status;
    }
    return courier;
  }

  public assignCourierToOrder(courierId: string, orderNumber: string) {
    const courier = this.couriers.find(c => c.id === courierId);
    if (courier) {
      courier.status = 'ON_DELIVERY';
      courier.activeOrderNumber = orderNumber;
    }
  }
}

export const fleetService = new FleetService();
