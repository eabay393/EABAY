import React, { useState } from 'react';
import { Menu, Eye, Building, LogOut, CheckCircle2, ChevronRight, Bell, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import { HotelSidebar, HotelSectionId } from '../../components/hotel/HotelSidebar';
import { HotelOverview } from '../../components/hotel/HotelOverview';
import { HotelRooms } from '../../components/hotel/HotelRooms';
import { HotelBookings } from '../../components/hotel/HotelBookings';
import { HotelFinance } from '../../components/hotel/HotelFinance';
import { HotelGuestDirectory } from '../../components/hotel/HotelGuestDirectory';
import { HotelMarketingAndReviews } from '../../components/hotel/HotelMarketingAndReviews';
import { HotelPropertyConfiguration } from '../../components/hotel/HotelPropertyConfiguration';
import { HotelAvailabilityManager } from '../../components/hotel/HotelAvailabilityManager';
import { HotelSupportAndNotifications } from '../../components/hotel/HotelSupportAndNotifications';
import { BusinessApprovalView } from './BusinessApprovalView';
import { TrustBadge } from '../../components/common/TrustBadge';

interface HotelDashboardProps {
  onPreviewPublic?: (hotelId: string) => void;
}

export const HotelDashboard: React.FC<HotelDashboardProps> = ({ onPreviewPublic }) => {
  const {
    user,
    setUser,
    hotels,
    updateHotel,
    rooms,
    addRoom,
    updateRoom,
    deleteRoom,
    toggleRoomBlockedDate,
    hotelBookings,
    updateHotelBookingStatus,
    updateHotelBookingPayment,
    hotelReviews,
    replyHotelReview,
    hotelPromotions,
    addHotelPromotion,
    updateHotelPromotion,
    deleteHotelPromotion,
    hotelSettlements,
    setSelectedHotelId
  } = useAppStore();

  const [activeSection, setActiveSection] = useState<HotelSectionId>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Strict isolation: find only the property belonging to the signed-in user (never fall back to another hotel)
  const currentHotel = hotels.find(
    (h) =>
      (user?.uid && h.ownerId === user.uid) ||
      (user?.hotelId && h.id === user.hotelId)
  );

  if (!currentHotel) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-white text-center">
        <div>
          <Building className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold">No Hotel Property Found</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">
            You do not have an active hotel registered. Contact EABAY partner administration.
          </p>
        </div>
      </div>
    );
  }

  // If hotel status is PENDING, show standard BusinessApprovalView
  if (currentHotel.status === 'PENDING') {
    return <BusinessApprovalView />;
  }

  // Strictly isolated scoped data for current hotel
  const myRooms = rooms.filter(r => r.hotelId === currentHotel.id);
  const myBookings = hotelBookings.filter(b => b.hotelId === currentHotel.id);
  const myReviews = hotelReviews.filter(r => r.hotelId === currentHotel.id);
  const myPromotions = hotelPromotions.filter(p => p.hotelId === currentHotel.id);
  const mySettlements = hotelSettlements.filter(s => s.hotelId === currentHotel.id);

  const pendingBookingsCount = myBookings.filter(b => b.status === 'PENDING').length;
  const pendingPaymentsCount = myBookings.filter(
    b => b.paymentStatus === 'PAYMENT_SUBMITTED' || b.paymentStatus === 'PAYMENT_REQUIRED'
  ).length;

  const handleLogout = async () => {
    try {
      await firebaseSignOutCompletely();
      setUser(null);
    } catch (e) {
      console.error(e);
      setUser(null);
    }
  };

  const handlePreviewGuestView = () => {
    setSelectedHotelId(currentHotel.id);
    if (onPreviewPublic) {
      onPreviewPublic(currentHotel.id);
    }
  };

  return (
    <div className="flex flex-1 min-h-dvh lg:h-[calc(100dvh-42px)] bg-slate-50 overflow-x-clip lg:overflow-hidden font-sans text-slate-900">
      {/* Desktop Left Navigation Sidebar */}
      <div className="hidden lg:flex w-72 shrink-0 h-full">
        <HotelSidebar
          currentHotel={currentHotel}
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          pendingBookingsCount={pendingBookingsCount}
          pendingPaymentsCount={pendingPaymentsCount}
          onLogout={handleLogout}
          onPreviewPublic={handlePreviewGuestView}
        />
      </div>

      {/* Mobile Slide-Out Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full z-10 animate-in slide-in-from-left duration-200">
            <HotelSidebar
              currentHotel={currentHotel}
              activeSection={activeSection}
              setActiveSection={setActiveSection}
              pendingBookingsCount={pendingBookingsCount}
              pendingPaymentsCount={pendingPaymentsCount}
              onLogout={handleLogout}
              onPreviewPublic={handlePreviewGuestView}
              isMobile={true}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 lg:h-full lg:overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
                  {currentHotel.name}
                </span>
                <TrustBadge
                  type="HOTEL"
                  status={currentHotel.status}
                  isVerified={(currentHotel as any).isVerified}
                  size="xs"
                  showUnverified
                />
                <span className="text-xs font-bold text-slate-300 hidden sm:inline">/</span>
                <span className="text-xs font-black text-slate-900 capitalize">
                  {activeSection.replace('-', ' ')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePreviewGuestView}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Guest View</span>
            </button>

            <button
              onClick={() => setActiveSection('notifications')}
              className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {pendingBookingsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600"></span>
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 min-w-0 min-h-0 lg:overflow-y-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Overview Section */}
            {activeSection === 'overview' && (
              <HotelOverview
                hotel={currentHotel}
                rooms={myRooms}
                bookings={myBookings}
                onNavigate={(sec) => setActiveSection(sec)}
                onPreviewPublic={handlePreviewGuestView}
              />
            )}

            {/* Rooms Section */}
            {activeSection === 'rooms' && (
              <HotelRooms
                hotelId={currentHotel.id}
                rooms={myRooms}
                onAddRoom={addRoom}
                onUpdateRoom={updateRoom}
                onDeleteRoom={deleteRoom}
              />
            )}

            {/* Bookings Section */}
            {activeSection === 'bookings' && (
              <HotelBookings
                bookings={myBookings}
                onUpdateStatus={updateHotelBookingStatus}
                onUpdatePayment={updateHotelBookingPayment}
              />
            )}

            {/* Availability & Date Blocking */}
            {activeSection === 'availability' && (
              <HotelAvailabilityManager
                rooms={myRooms}
                bookings={myBookings}
                onToggleBlockedDate={toggleRoomBlockedDate}
              />
            )}

            {/* Guest Directory */}
            {activeSection === 'customers' && (
              <HotelGuestDirectory bookings={myBookings} />
            )}

            {/* Financial Sections (Payments, Earnings, Settlements) */}
            {(activeSection === 'payments' || activeSection === 'earnings' || activeSection === 'settlements') && (
              <HotelFinance
                view={activeSection}
                bookings={myBookings}
                settlements={mySettlements}
                onVerifyPayment={(bId) => updateHotelBookingPayment(bId, 'PAYMENT_VERIFIED')}
                onRejectPayment={(bId, reason) => updateHotelBookingPayment(bId, 'PAYMENT_REJECTED', reason)}
              />
            )}

            {/* Marketing & Reputation (Reviews, Promotions, Analytics) */}
            {(activeSection === 'reviews' || activeSection === 'promotions' || activeSection === 'analytics') && (
              <HotelMarketingAndReviews
                view={activeSection}
                hotelId={currentHotel.id}
                reviews={myReviews}
                promotions={myPromotions}
                bookings={myBookings}
                rooms={myRooms}
                onReplyReview={replyHotelReview}
                onAddPromotion={addHotelPromotion}
                onUpdatePromotion={updateHotelPromotion}
                onDeletePromotion={deleteHotelPromotion}
              />
            )}

            {/* Property Configuration (Profile, Amenities, Operating, Contact, Verification, Settings) */}
            {(activeSection === 'profile' ||
              activeSection === 'amenities' ||
              activeSection === 'operating' ||
              activeSection === 'contact' ||
              activeSection === 'verification' ||
              activeSection === 'settings') && (
              <HotelPropertyConfiguration
                view={activeSection}
                hotel={currentHotel}
                onUpdateHotel={updateHotel}
              />
            )}

            {/* Notifications & Support */}
            {(activeSection === 'notifications' || activeSection === 'support') && (
              <HotelSupportAndNotifications view={activeSection} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
