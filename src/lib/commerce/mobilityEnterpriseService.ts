import { 
  TransitBooking, 
  AgriProduceLot, 
  AgriAuctionBid, 
  AutonomousMobilityVehicle, 
  AutonomousMobilityTrip, 
  CommunityLendingItem, 
  ToolLendingReservation, 
  CommissarySharedFacility, 
  CloudFoodHallVirtualBrand, 
  CommissaryBulkPurchaseOrder 
} from '../../types';

class MobilityAndEnterpriseHubService {
  private transitBookingsKey = 'eabay_p66_transit_bookings';
  private agriProduceKey = 'eabay_p67_agri_produce_lots';
  private agriBidsKey = 'eabay_p67_agri_bids';
  private mobilityFleetKey = 'eabay_p68_mobility_fleet';
  private mobilityTripsKey = 'eabay_p68_mobility_trips';
  private lendingItemsKey = 'eabay_p69_lending_items';
  private lendingReservationsKey = 'eabay_p69_lending_reservations';
  private commissaryFacilitiesKey = 'eabay_p70_commissary_facilities';
  private virtualBrandsKey = 'eabay_p70_virtual_brands';
  private commissaryBulkOrdersKey = 'eabay_p70_bulk_orders';

  constructor() {
    this.seedDefaultsIfEmpty();
  }

  private seedDefaultsIfEmpty() {
    if (!localStorage.getItem(this.transitBookingsKey)) {
      const initialTransit: TransitBooking[] = [
        {
          id: 'TRN-EXP-801',
          userId: 'usr_guest',
          tripType: 'AIRPORT_EXPRESS',
          origin: 'Downtown Central SkyTerminal',
          destination: 'International Airport Gate 4B',
          departureTime: '14:30',
          arrivalTime: '14:52',
          carrierName: 'AeroLink Maglev Express',
          ticketClass: 'VIP_LOUNGE_ACCESS',
          qrGatePass: 'AEROLINK-QR-98214-FASTPASS',
          platformOrTerminal: 'Platform 3 (Express Tier)',
          seatAllocation: 'Coach 02, Seat 14A',
          price: 24.50,
          currency: 'USD',
          status: 'CONFIRMED',
          flightTrackingSync: {
            flightNumber: 'EA-742 to London Heathrow',
            gateDelayMins: 0,
            luggageCarousel: 'Carousel 7'
          }
        },
        {
          id: 'TRN-MET-419',
          userId: 'usr_guest',
          tripType: 'METRO_SMART_QR',
          origin: 'Tech Innovation Park',
          destination: 'Waterfront Financial District',
          departureTime: '15:10',
          arrivalTime: '15:24',
          carrierName: 'HyperUrban Metro Line 1',
          ticketClass: 'STANDARD',
          qrGatePass: 'METRO-NFC-TICKET-6623',
          platformOrTerminal: 'Gate B2 Southbound',
          seatAllocation: 'Open Seating / Tap-to-Exit',
          price: 3.25,
          currency: 'USD',
          status: 'CONFIRMED'
        }
      ];
      localStorage.setItem(this.transitBookingsKey, JSON.stringify(initialTransit));
    }

    if (!localStorage.getItem(this.agriProduceKey)) {
      const initialLots: AgriProduceLot[] = [
        {
          id: 'LOT-AGRI-01',
          growerName: 'Highland Organic Cooperative',
          farmLocation: 'Green Valley Agro-Corridor (Km 42)',
          cropName: 'Heirloom Vine-Ripened Cherry Tomatoes',
          variety: 'Sungold & Sweet Million',
          organicCertified: true,
          harvestDate: 'Today (05:00 AM Dawn Pick)',
          totalQuantityKg: 1200,
          availableKg: 850,
          minimumBidPerKg: 2.40,
          currentHighestBidPerKg: 3.10,
          bidCount: 9,
          auctionEndsAt: 'In 2 hours 15 mins',
          gradeQuality: 'GRADE_AAA_EXPORT',
          moistureIndexPct: 11.4,
          fairTradePremiumFunded: 420.00,
          coldChainPreBooked: true,
          status: 'AUCTION_ACTIVE'
        },
        {
          id: 'LOT-AGRI-02',
          growerName: 'Valley Sun Avocado Orchards',
          farmLocation: 'Sunbelt Hillside Parcel 12',
          cropName: 'Hass Extra-Creamy Avocados',
          variety: 'Export Size 48s',
          organicCertified: true,
          harvestDate: 'Yesterday 17:00',
          totalQuantityKg: 3500,
          availableKg: 3500,
          minimumBidPerKg: 3.80,
          currentHighestBidPerKg: 4.25,
          bidCount: 14,
          auctionEndsAt: 'In 4 hours 40 mins',
          gradeQuality: 'GRADE_AAA_EXPORT',
          moistureIndexPct: 9.8,
          fairTradePremiumFunded: 890.00,
          coldChainPreBooked: true,
          status: 'AUCTION_ACTIVE'
        },
        {
          id: 'LOT-AGRI-03',
          growerName: 'Blue Ridge Hydroponic Greens',
          farmLocation: 'Metro Vertical Micro-Farm Hub',
          cropName: 'Tuscan Baby Kale & Micro-Arugula',
          variety: 'Zero-Pesticide Hydro',
          organicCertified: true,
          harvestDate: '2 hours ago',
          totalQuantityKg: 450,
          availableKg: 200,
          minimumBidPerKg: 5.50,
          currentHighestBidPerKg: 6.20,
          bidCount: 7,
          auctionEndsAt: 'In 1 hour 05 mins',
          gradeQuality: 'GRADE_AAA_EXPORT',
          moistureIndexPct: 14.1,
          fairTradePremiumFunded: 180.00,
          coldChainPreBooked: true,
          status: 'AUCTION_ACTIVE'
        }
      ];
      localStorage.setItem(this.agriProduceKey, JSON.stringify(initialLots));
    }

    if (!localStorage.getItem(this.agriBidsKey)) {
      const initialBids: AgriAuctionBid[] = [
        {
          id: 'BID-901',
          lotId: 'LOT-AGRI-01',
          buyerName: 'Artisan Trattoria Collective',
          buyerType: 'RESTAURANT_CHAIN',
          bidPerKg: 3.10,
          quantityKg: 350,
          totalCommitment: 1085.00,
          timestamp: '10 mins ago'
        },
        {
          id: 'BID-902',
          lotId: 'LOT-AGRI-02',
          buyerName: 'Metro Fresh Supermarket Chain',
          buyerType: 'WHOLESALE_BUYER',
          bidPerKg: 4.25,
          quantityKg: 1000,
          totalCommitment: 4250.00,
          timestamp: '25 mins ago'
        }
      ];
      localStorage.setItem(this.agriBidsKey, JSON.stringify(initialBids));
    }

    if (!localStorage.getItem(this.mobilityFleetKey)) {
      const initialFleet: AutonomousMobilityVehicle[] = [
        {
          id: 'ROBO-L4-01',
          fleetCode: 'CYBER-CAB-108',
          vehicleType: 'ROBOTAXI_L4',
          modelName: 'Waymo-Standard LiDAR Cruiser',
          batterySocPct: 88,
          teleopSupervisorName: 'AI Safety Overseer Unit 4 (Remote Pilot Active)',
          sensorHealth: 'CALIBRATED_100%',
          currentCoordinates: { lat: 37.7749, lng: -122.4194 },
          passengerCapacity: 4,
          status: 'IDLE_CHARGING',
          currentSpeedKmh: 0,
          totalTripsCompleted: 1482,
          safetyRating: 99.98
        },
        {
          id: 'EVTOL-AIR-02',
          fleetCode: 'SKY-ROVER-7',
          vehicleType: 'EVTOL_AIR_SHUTTLE',
          modelName: 'Joby S4 Autonomous Air Shuttle',
          batterySocPct: 94,
          teleopSupervisorName: 'Civil Aviation Enclave Tele-Grid',
          sensorHealth: 'CALIBRATED_100%',
          currentCoordinates: { lat: 37.7833, lng: -122.4167 },
          passengerCapacity: 4,
          status: 'IDLE_CHARGING',
          currentSpeedKmh: 0,
          totalTripsCompleted: 312,
          safetyRating: 100.0
        },
        {
          id: 'POD-AUTO-03',
          fleetCode: 'POD-FLEET-33',
          vehicleType: 'AUTONOMOUS_DELIVERY_POD',
          modelName: 'Nuro R3 Autonomous Sidewalk & Street Pod',
          batterySocPct: 76,
          teleopSupervisorName: 'Hyperlocal Parcel Swarm Pilot',
          sensorHealth: 'CALIBRATED_100%',
          currentCoordinates: { lat: 37.7690, lng: -122.4467 },
          passengerCapacity: 0,
          status: 'TRIP_IN_PROGRESS',
          currentSpeedKmh: 28,
          totalTripsCompleted: 4210,
          safetyRating: 99.95
        }
      ];
      localStorage.setItem(this.mobilityFleetKey, JSON.stringify(initialFleet));
    }

    if (!localStorage.getItem(this.mobilityTripsKey)) {
      const initialTrips: AutonomousMobilityTrip[] = [
        {
          id: 'TRIP-MOB-441',
          vehicleId: 'ROBO-L4-01',
          passengerName: 'Jane Smith (EABAY Gold)',
          pickupLocation: 'Mission Bay Plaza',
          dropoffLocation: 'Civic Center Symphony Hall',
          vertiportOrBayId: 'Autonomous Curbside Bay 12',
          fare: 18.20,
          etaMins: 4,
          safetyEscortAssigned: true,
          status: 'DISPATCHING',
          co2SavedKg: 3.4
        }
      ];
      localStorage.setItem(this.mobilityTripsKey, JSON.stringify(initialTrips));
    }

    if (!localStorage.getItem(this.lendingItemsKey)) {
      const initialLending: CommunityLendingItem[] = [
        {
          id: 'TOOL-01',
          ownerName: 'Marcus Bennett',
          communityHubId: 'HUB-NORTH-PARK-04',
          title: 'DeWalt 20V Cordless Hammer Drill & Driver Combo',
          category: 'POWER_TOOLS',
          dailyFee: 6.00,
          securityDeposit: 50.00,
          condition: 'MINT',
          availableNow: true,
          qrLockCode: 'LOCK-BOX-991',
          lendingLockerSlot: 'Vault Locker 04A',
          borrowCount: 28,
          neighborhoodZone: 'North Green District',
          communityRating: 4.95
        },
        {
          id: 'TOOL-02',
          ownerName: 'Elena Rostova',
          communityHubId: 'HUB-NORTH-PARK-04',
          title: 'Sony Alpha 7 IV Cinema Camera + 24-70mm G-Master Lens',
          category: 'HIGH_END_CAMERA',
          dailyFee: 28.00,
          securityDeposit: 250.00,
          condition: 'MINT',
          availableNow: true,
          qrLockCode: 'LOCK-BOX-882',
          lendingLockerSlot: 'Vault Locker 12B (Climate Regulated)',
          borrowCount: 14,
          neighborhoodZone: 'North Green District',
          communityRating: 5.00
        },
        {
          id: 'TOOL-03',
          ownerName: 'David Kalu',
          communityHubId: 'HUB-DOWNTOWN-01',
          title: 'High-Pressure Outdoor Jet Washer 3200 PSI',
          category: 'LAWN_CARE',
          dailyFee: 12.00,
          securityDeposit: 75.00,
          condition: 'EXCELLENT',
          availableNow: true,
          qrLockCode: 'LOCK-BOX-410',
          lendingLockerSlot: 'Heavy Gear Bay 02',
          borrowCount: 42,
          neighborhoodZone: 'Downtown Core',
          communityRating: 4.88
        }
      ];
      localStorage.setItem(this.lendingItemsKey, JSON.stringify(initialLending));
    }

    if (!localStorage.getItem(this.lendingReservationsKey)) {
      const initialReservations: ToolLendingReservation[] = [
        {
          id: 'RES-TOOL-102',
          itemId: 'TOOL-01',
          itemTitle: 'DeWalt 20V Cordless Hammer Drill & Driver Combo',
          borrowerName: 'Sarah Jenkins',
          pickupCode: 'VAULT-PASS-7714',
          startTime: 'Today 10:00 AM',
          returnDueTime: 'Tomorrow 18:00 PM',
          depositEscrowed: 50.00,
          totalRentalFee: 12.00,
          status: 'PICKED_UP'
        }
      ];
      localStorage.setItem(this.lendingReservationsKey, JSON.stringify(initialReservations));
    }

    if (!localStorage.getItem(this.commissaryFacilitiesKey)) {
      const initialCommissaries: CommissarySharedFacility[] = [
        {
          id: 'COMMISSARY-CENTRAL-01',
          hubName: 'EABAY Mega Commissary & Cloud Culinary Center',
          metroArea: 'Central Metro Hub (Zone 1)',
          totalBays: 24,
          occupiedBays: 22,
          haccpCertified: true,
          sharedWalkInFreezerTempC: -19.4,
          energyGridSource: '100%_ROOFTOP_SOLAR',
          activeBrandsOperating: ['SmashBurger Lab', 'Tokyo Midnight Ramen', 'Tacos Del Sol Ghost Kitchen', 'Poke Bowl Republic'],
          monthlyBenchCost: 1850.00
        },
        {
          id: 'COMMISSARY-EAST-02',
          hubName: 'Eastside Artisan Bakery & Cloud Pastry Hub',
          metroArea: 'East Metro District',
          totalBays: 12,
          occupiedBays: 10,
          haccpCertified: true,
          sharedWalkInFreezerTempC: -18.2,
          energyGridSource: 'GREEN_GRID_MIX',
          activeBrandsOperating: ['Sourdough Collective', 'Churros Express', 'GlutenFree Patisserie'],
          monthlyBenchCost: 1450.00
        }
      ];
      localStorage.setItem(this.commissaryFacilitiesKey, JSON.stringify(initialCommissaries));
    }

    if (!localStorage.getItem(this.virtualBrandsKey)) {
      const initialBrands: CloudFoodHallVirtualBrand[] = [
        {
          id: 'BRAND-VK-01',
          brandName: 'SmashBurger Lab',
          cuisine: 'Gourmet American Burgers',
          commissaryHubId: 'COMMISSARY-CENTRAL-01',
          bayNumber: 'Kitchen Bay #04',
          dailyOrdersAvg: 310,
          avgPreparationTimeMins: 7.2,
          activeStatus: 'OPEN_ACCEPTING_ORDERS',
          unifiedTicketPrinterOnline: true,
          ingredientsDirectSupplyConnected: true
        },
        {
          id: 'BRAND-VK-02',
          brandName: 'Tokyo Midnight Ramen',
          cuisine: 'Japanese Tonkotsu & Tsukemen',
          commissaryHubId: 'COMMISSARY-CENTRAL-01',
          bayNumber: 'Kitchen Bay #09',
          dailyOrdersAvg: 440,
          avgPreparationTimeMins: 6.8,
          activeStatus: 'OPEN_ACCEPTING_ORDERS',
          unifiedTicketPrinterOnline: true,
          ingredientsDirectSupplyConnected: true
        },
        {
          id: 'BRAND-VK-03',
          brandName: 'Poke Bowl Republic',
          cuisine: 'Hawaiian Raw Fish & Superfoods',
          commissaryHubId: 'COMMISSARY-CENTRAL-01',
          bayNumber: 'Kitchen Bay #12',
          dailyOrdersAvg: 225,
          avgPreparationTimeMins: 4.9,
          activeStatus: 'OPEN_ACCEPTING_ORDERS',
          unifiedTicketPrinterOnline: true,
          ingredientsDirectSupplyConnected: true
        }
      ];
      localStorage.setItem(this.virtualBrandsKey, JSON.stringify(initialBrands));
    }

    if (!localStorage.getItem(this.commissaryBulkOrdersKey)) {
      const initialBulkOrders: CommissaryBulkPurchaseOrder[] = [
        {
          id: 'BULK-PO-501',
          facilityId: 'COMMISSARY-CENTRAL-01',
          ingredientName: 'AAA Vine Cherry Tomatoes (from Agri-Auction)',
          allocatedGrowerOrLotId: 'LOT-AGRI-01',
          quantityTons: 1.2,
          totalExpenditure: 3720.00,
          distributionDate: 'Tomorrow 06:00 AM',
          status: 'ARRIVED_COLD_STORAGE'
        },
        {
          id: 'BULK-PO-502',
          facilityId: 'COMMISSARY-CENTRAL-01',
          ingredientName: 'Grade-A Wagyu Ground Beef Blend (20/80)',
          allocatedGrowerOrLotId: 'RANCH-SUPPLY-44',
          quantityTons: 2.5,
          totalExpenditure: 18500.00,
          distributionDate: 'Friday 07:30 AM',
          status: 'DISTRIBUTED_TO_BAYS'
        }
      ];
      localStorage.setItem(this.commissaryBulkOrdersKey, JSON.stringify(initialBulkOrders));
    }
  }

  // P66 Multi-Modal Travel
  getTransitBookings(): TransitBooking[] {
    return JSON.parse(localStorage.getItem(this.transitBookingsKey) || '[]');
  }

  bookTransitTicket(data: Omit<TransitBooking, 'id' | 'qrGatePass' | 'status'>): TransitBooking {
    const list = this.getTransitBookings();
    const newBooking: TransitBooking = {
      ...data,
      id: `TRN-${Date.now().toString().slice(-6)}`,
      qrGatePass: `EABAY-GATEPASS-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      status: 'CONFIRMED'
    };
    list.unshift(newBooking);
    localStorage.setItem(this.transitBookingsKey, JSON.stringify(list));
    return newBooking;
  }

  // P67 Agri-Commerce & Farm-to-Fork
  getAgriLots(): AgriProduceLot[] {
    return JSON.parse(localStorage.getItem(this.agriProduceKey) || '[]');
  }

  getAgriBids(): AgriAuctionBid[] {
    return JSON.parse(localStorage.getItem(this.agriBidsKey) || '[]');
  }

  placeAgriBid(lotId: string, buyerName: string, buyerType: AgriAuctionBid['buyerType'], bidPerKg: number, quantityKg: number): AgriAuctionBid {
    const lots = this.getAgriLots();
    const bids = this.getAgriBids();
    const target = lots.find(l => l.id === lotId);

    if (target) {
      if (bidPerKg > target.currentHighestBidPerKg) {
        target.currentHighestBidPerKg = bidPerKg;
      }
      target.bidCount += 1;
      localStorage.setItem(this.agriProduceKey, JSON.stringify(lots));
    }

    const newBid: AgriAuctionBid = {
      id: `BID-${Date.now().toString().slice(-5)}`,
      lotId,
      buyerName,
      buyerType,
      bidPerKg,
      quantityKg,
      totalCommitment: Number((bidPerKg * quantityKg).toFixed(2)),
      timestamp: 'Just now'
    };
    bids.unshift(newBid);
    localStorage.setItem(this.agriBidsKey, JSON.stringify(bids));
    return newBid;
  }

  // P68 RoboTaxi & Urban Air Mobility
  getMobilityFleet(): AutonomousMobilityVehicle[] {
    return JSON.parse(localStorage.getItem(this.mobilityFleetKey) || '[]');
  }

  getMobilityTrips(): AutonomousMobilityTrip[] {
    return JSON.parse(localStorage.getItem(this.mobilityTripsKey) || '[]');
  }

  dispatchAutonomousTrip(vehicleId: string, passengerName: string, pickup: string, dropoff: string, fare: number): AutonomousMobilityTrip {
    const fleet = this.getMobilityFleet();
    const trips = this.getMobilityTrips();
    const veh = fleet.find(v => v.id === vehicleId);

    if (veh) {
      veh.status = 'EN_ROUTE_PICKUP';
      veh.batterySocPct = Math.max(10, veh.batterySocPct - 4);
      veh.totalTripsCompleted += 1;
      localStorage.setItem(this.mobilityFleetKey, JSON.stringify(fleet));
    }

    const newTrip: AutonomousMobilityTrip = {
      id: `TRIP-MOB-${Date.now().toString().slice(-4)}`,
      vehicleId,
      passengerName,
      pickupLocation: pickup,
      dropoffLocation: dropoff,
      vertiportOrBayId: `Vertiport / Bay ${Math.floor(Math.random() * 16) + 1}`,
      fare,
      etaMins: 3,
      safetyEscortAssigned: true,
      status: 'DISPATCHING',
      co2SavedKg: Number((Math.random() * 4 + 2).toFixed(1))
    };

    trips.unshift(newTrip);
    localStorage.setItem(this.mobilityTripsKey, JSON.stringify(trips));
    return newTrip;
  }

  // P69 Tool Lending & Circular Vaults
  getLendingItems(): CommunityLendingItem[] {
    return JSON.parse(localStorage.getItem(this.lendingItemsKey) || '[]');
  }

  getLendingReservations(): ToolLendingReservation[] {
    return JSON.parse(localStorage.getItem(this.lendingReservationsKey) || '[]');
  }

  borrowCommunityItem(itemId: string, borrowerName: string, days: number): ToolLendingReservation {
    const items = this.getLendingItems();
    const reservations = this.getLendingReservations();
    const it = items.find(i => i.id === itemId);

    if (it) {
      it.availableNow = false;
      it.borrowCount += 1;
      localStorage.setItem(this.lendingItemsKey, JSON.stringify(items));
    }

    const newRes: ToolLendingReservation = {
      id: `RES-${Date.now().toString().slice(-5)}`,
      itemId,
      itemTitle: it?.title || 'Shared Community Item',
      borrowerName,
      pickupCode: `VAULT-KEY-${Math.floor(1000 + Math.random() * 9000)}`,
      startTime: 'Immediate (Locker Unlocked)',
      returnDueTime: `In ${days} day(s)`,
      depositEscrowed: it?.securityDeposit || 50,
      totalRentalFee: (it?.dailyFee || 5) * days,
      status: 'PICKED_UP'
    };

    reservations.unshift(newRes);
    localStorage.setItem(this.lendingReservationsKey, JSON.stringify(reservations));
    return newRes;
  }

  returnCommunityItem(reservationId: string) {
    const reservations = this.getLendingReservations();
    const res = reservations.find(r => r.id === reservationId);
    if (res) {
      res.status = 'RETURNED_INSPECTED';
      localStorage.setItem(this.lendingReservationsKey, JSON.stringify(reservations));

      const items = this.getLendingItems();
      const item = items.find(i => i.id === res.itemId);
      if (item) {
        item.availableNow = true;
        localStorage.setItem(this.lendingItemsKey, JSON.stringify(items));
      }
    }
  }

  // P70 Commissary Kitchens & Cloud Food Halls
  getCommissaryFacilities(): CommissarySharedFacility[] {
    return JSON.parse(localStorage.getItem(this.commissaryFacilitiesKey) || '[]');
  }

  getVirtualBrands(): CloudFoodHallVirtualBrand[] {
    return JSON.parse(localStorage.getItem(this.virtualBrandsKey) || '[]');
  }

  getBulkOrders(): CommissaryBulkPurchaseOrder[] {
    return JSON.parse(localStorage.getItem(this.commissaryBulkOrdersKey) || '[]');
  }

  createBulkCommissaryOrder(data: Omit<CommissaryBulkPurchaseOrder, 'id' | 'status'>): CommissaryBulkPurchaseOrder {
    const list = this.getBulkOrders();
    const newOrder: CommissaryBulkPurchaseOrder = {
      ...data,
      id: `BULK-PO-${Date.now().toString().slice(-5)}`,
      status: 'ARRIVED_COLD_STORAGE'
    };
    list.unshift(newOrder);
    localStorage.setItem(this.commissaryBulkOrdersKey, JSON.stringify(list));
    return newOrder;
  }
}

export const mobilityEnterpriseService = new MobilityAndEnterpriseHubService();
