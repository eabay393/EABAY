import React, { useEffect, useState } from 'react';
import { 
  Users, Store, ShoppingBag, Truck, Bed, Settings, Briefcase, Printer, 
  Package, UtensilsCrossed, FileText, CreditCard, RefreshCcw, DollarSign, 
  Map, MapPin, Globe, Heart, Star, Bell, LifeBuoy, BarChart3, Shield, 
  Languages, LayoutDashboard, Menu, X, ChevronRight, LogOut, BookOpen,
  Sliders, ShieldAlert, AlertTriangle, ShieldCheck, HardDrive
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { AdminLogsDashboard } from './AdminLogsDashboard';
import { AdminOverview } from './AdminOverview';
import { AdminVerificationHub } from '../../components/admin/AdminVerificationHub';
import { AdminSellers } from '../../components/admin/AdminSellers';
import { AdminUsersPanel } from '../../components/admin/AdminUsersPanel';
import { AdminSettingsPanel } from '../../components/admin/AdminSettingsPanel';
import { AdminNotificationsPanel } from '../../components/admin/AdminNotificationsPanel';
import { AdminReviewsModerationPanel } from '../../components/admin/AdminReviewsModerationPanel';
import { AdminPromotionsPanel } from '../../components/admin/AdminPromotionsPanel';
import { AdminPaymentsPanel } from '../../components/admin/AdminPaymentsPanel';
import { AdminProvidersPanel } from '../../components/admin/AdminProvidersPanel';
import { AdminSettlementsPanel } from '../../components/admin/AdminSettlementsPanel';
import { AdminRefundsPanel } from '../../components/admin/AdminRefundsPanel';
import { AdminLedgerPanel } from '../../components/admin/AdminLedgerPanel';
import { AdminFeeConfigPanel } from '../../components/admin/AdminFeeConfigPanel';
import { AdminReconciliationPanel } from '../../components/admin/AdminReconciliationPanel';
import { AdminLocationsPanel } from '../../components/admin/AdminLocationsPanel';
import { AdminLanguagesPanel } from '../../components/admin/AdminLanguagesPanel';
import { AdminSupportPanel } from '../../components/admin/AdminSupportPanel';
import { AdminAnalyticsPanel } from '../../components/admin/AdminAnalyticsPanel';
import { AdminReportsPanel } from '../../components/admin/AdminReportsPanel';
import { AdminStoragePanel } from '../../components/admin/AdminStoragePanel';
import { AdminDeliveryVerificationPanel } from '../../components/admin/AdminDeliveryVerificationPanel';
import { AdminMerchantPaymentsPanel } from '../../components/admin/AdminMerchantPaymentsPanel';
import { firebaseSignOutCompletely } from '../../lib/firebaseAuth';
import { executeAdminVerificationAction } from '../../lib/adminVerificationService';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'seller_payment_settings', label: 'Seller Payment Management', icon: ShieldCheck },
  { id: 'providers', label: 'Payment Providers', icon: Settings },
  { id: 'ledger', label: 'Financial Ledger', icon: BookOpen },
  { id: 'settlements', label: 'Settlements', icon: DollarSign },
  { id: 'refunds', label: 'Refunds', icon: RefreshCcw },
  { id: 'fee_config', label: 'Platform Fees', icon: Sliders },
  { id: 'reconciliation', label: 'Reconciliation', icon: ShieldAlert },
  { id: 'all_users', label: 'All Users', icon: Users },
  { id: 'customers', label: 'Customer Management', icon: Users },
  { id: 'riders', label: 'Delivery Driver Management', icon: Truck },
  { id: 'restaurants', label: 'Restaurant Management', icon: Store },
  { id: 'sellers', label: 'Shop Management', icon: ShoppingBag },
  { id: 'hotels', label: 'Hotel Management', icon: Bed },
  { id: 'service_providers', label: 'Service Providers', icon: Settings },
  { id: 'job_posters', label: 'Job Posters', icon: Briefcase },
  { id: 'printing_partners', label: 'Printing Partners', icon: Printer },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'food_menus', label: 'Food Menus', icon: UtensilsCrossed },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'groceries', label: 'Groceries', icon: ShoppingBag },
  { id: 'packages', label: 'Packages', icon: Package },
  { id: 'bookings', label: 'Bookings', icon: Bed },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'applications', label: 'Applications', icon: FileText },
  { id: 'services', label: 'Services', icon: Settings },
  { id: 'printing', label: 'Printing', icon: Printer },
  { id: 'delivery_zones', label: 'Delivery Zones', icon: Map },
  { id: 'countries', label: 'Countries', icon: Globe },
  { id: 'locations', label: 'Locations', icon: MapPin },
  { id: 'promotions', label: 'Promotions', icon: Heart },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'support_tickets', label: 'Support Tickets', icon: LifeBuoy },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'verification', label: 'Document Verification', icon: ShieldCheck },
  { id: 'audit_logs', label: 'Audit Logs', icon: Shield },
  { id: 'storage_management', label: 'File Storage', icon: HardDrive },
  { id: 'languages', label: 'Languages', icon: Languages },
  { id: 'system_settings', label: 'System Settings', icon: Settings },
];

export const AdminDashboard: React.FC = () => {
  const { 
    user, 
    adminRole,
    isAdminVerified,
    setActiveTab, 
    restaurants = [], 
    orders = [], 
    packages = [], 
    hotels = [], 
    hotelBookings = [], 
    jobs = [], 
    products = [],
    menuItems = [],
    jobApplications = [],
    syncCatalogFromFirestore,
    updateRestaurantStatus,
    updateHotel,
    currentLocation 
  } = useAppStore();

  const [activeSection, setActiveSection] = useState('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tableSearch, setTableSearch] = useState('');
  const [quickActionNote, setQuickActionNote] = useState('');
  const [quickActionError, setQuickActionError] = useState('');

  useEffect(() => {
    if (isAdminVerified) {
      syncCatalogFromFirestore().catch(() => {});
    }
  }, [isAdminVerified]);

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safeRestaurants = restaurants || [];
  const safeOrders = orders || [];
  const safePackages = packages || [];
  const safeHotels = hotels || [];
  const safeBookings = hotelBookings || [];
  const safeJobs = jobs || [];
  const safeProducts = products || [];
  const safeMenuItems = menuItems || [];
  const safeJobApplications = jobApplications || [];

  const handleLogout = async () => {
    await firebaseSignOutCompletely();
    setActiveTab('home');
  };

  if (!isAdminVerified) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 border border-rose-200 shadow-sm text-center max-w-md space-y-4">
          <ShieldAlert className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="text-xl font-black text-slate-900">Unauthorized Administrator Access</h2>
          <p className="text-xs text-slate-600">
            Access to the EABAY Administration Console is verified exclusively on the server using your Firebase ID token.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-black cursor-pointer"
          >
            Return to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const renderGenericTable = (
    title: string,
    subtitle: string,
    headers: string[],
    rows: (string | React.ReactNode)[][]
  ) => {
    const q = (tableSearch || '').toLowerCase();
    const filteredRows = rows.filter(row => 
      row.some(cell => typeof cell === 'string' && cell.toLowerCase().includes(q))
    );

    return (
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-black text-slate-900 font-display">{title}</h2>
            <p className="text-sm text-slate-500 font-medium">{subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder={`Search ${title.toLowerCase()}...`}
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 w-full sm:w-64"
            />
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-40 text-slate-400" />
            <p className="font-bold text-base text-slate-700">No data available yet.</p>
            <p className="text-xs text-slate-400 mt-1">New entries will appear in real time.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-black text-slate-400 uppercase tracking-wider">
                  {headers.map((h, i) => (
                    <th key={i} className="py-3 px-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm font-semibold text-slate-700">
                {filteredRows.map((row, rIndex) => (
                  <tr key={rIndex} className="hover:bg-slate-50/70 transition-colors">
                    {row.map((cell, cIndex) => (
                      <td key={cIndex} className="py-3.5 px-4">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    if (activeSection === 'overview') return <AdminOverview />;
    if (activeSection === 'payments') {
      return (
        <div className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black text-emerald-900">Need to inspect seller bank/voucher configurations?</p>
              <p className="text-[11px] text-emerald-700">View Bank Transfer, Shop2Shop, Kazang, Flash Voucher, Cash status and config errors for every restaurant and shop.</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('seller_payment_settings')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer shrink-0"
            >
              Open Seller Payment Management →
            </button>
          </div>
          <AdminPaymentsPanel />
        </div>
      );
    }
    if (activeSection === 'seller_payment_settings') return <AdminMerchantPaymentsPanel />;
    if (activeSection === 'providers') return <AdminProvidersPanel />;
    if (activeSection === 'ledger') return <AdminLedgerPanel />;
    if (activeSection === 'settlements') return <AdminSettlementsPanel />;
    if (activeSection === 'refunds') return <AdminRefundsPanel />;
    if (activeSection === 'fee_config') return <AdminFeeConfigPanel />;
    if (activeSection === 'reconciliation') return <AdminReconciliationPanel />;
    if (activeSection === 'sellers') return <AdminSellers />;
    if (activeSection === 'verification') {
      return <AdminVerificationHub />;
    }
    if (activeSection === 'audit_logs') {
      return <AdminLogsDashboard />;
    }
    if (activeSection === 'notifications') {
      return <AdminNotificationsPanel />;
    }
    if (activeSection === 'reviews') {
      return <AdminReviewsModerationPanel />;
    }
    if (activeSection === 'promotions') {
      return <AdminPromotionsPanel />;
    }

    if (activeSection === 'all_users') {
      return (
        <AdminUsersPanel
          title="All Users"
          subtitle="Complete user directory across all profiles synced from Firebase Firestore"
        />
      );
    }

    if (activeSection === 'customers') {
      return (
        <AdminUsersPanel
          title="Customer Management"
          subtitle="Customer profiles synced from Firebase Firestore with verification controls"
          roleFilter={['customer']}
          emptyMessage="No customer accounts found in Firestore yet."
        />
      );
    }

    if (activeSection === 'riders') {
      return (
        <div className="space-y-8">
          <AdminDeliveryVerificationPanel />
          <AdminUsersPanel
            title="Registered Rider User Accounts"
            subtitle="All user accounts with the rider role in Firebase Firestore"
            roleFilter={['rider']}
            emptyMessage="No rider accounts registered yet."
          />
        </div>
      );
    }

    if (activeSection === 'service_providers' || activeSection === 'services') {
      return (
        <AdminUsersPanel
          title="Service Providers"
          subtitle="Registered digital & field service partners"
          roleFilter={['service', 'service_provider']}
          emptyMessage="No service provider accounts registered yet."
        />
      );
    }

    if (activeSection === 'job_posters') {
      return (
        <AdminUsersPanel
          title="Job Posters & Employers"
          subtitle="Registered employer accounts posting opportunities"
          roleFilter={['employer']}
          emptyMessage="No employer accounts registered yet."
        />
      );
    }

    if (activeSection === 'printing_partners' || activeSection === 'printing') {
      return (
        <AdminUsersPanel
          title="Printing Partners"
          subtitle="Registered printing & publishing service partners"
          roleFilter={['printing', 'printer']}
          emptyMessage="No printing partner accounts registered yet."
        />
      );
    }

    if (activeSection === 'restaurants') {
      const handleQuickRestaurantAction = async (r: any, action: 'APPROVE' | 'REJECT' | 'SUSPEND') => {
        setQuickActionNote('');
        setQuickActionError('');
        const reason =
          action === 'REJECT'
            ? 'Application rejected during admin review. Please resubmit clear documents.'
            : action === 'SUSPEND'
              ? 'Restaurant suspended by administrator.'
              : 'Approved by administrator.';
        const res = await executeAdminVerificationAction({
          businessId: r.id,
          businessType: 'RESTAURANT',
          businessName: r.name || r.id,
          ownerId: r.ownerId,
          email: r.email,
          documents: Array.isArray(r.verificationDocuments) ? r.verificationDocuments : undefined,
          action,
          reason,
          adminUid: user?.uid,
        });
        if (res.ok) {
          updateRestaurantStatus(r.id, res.status as any, {
            skipRemoteWrite: res.firestoreSaved,
            reviewedAt: res.reviewedAt,
          });
          setQuickActionNote(`${r.name} → ${res.status}${res.warning ? ` (${res.warning})` : ''}`);
        } else {
          setQuickActionError(res.error || 'Could not update restaurant.');
        }
      };

      return (
        <div className="space-y-4">
          {quickActionError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800">
              {quickActionError}
            </div>
          )}
          {quickActionNote && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800">
              {quickActionNote}
            </div>
          )}
          {renderGenericTable(
            'Registered Restaurants',
            `Managing ${safeRestaurants.length} dining partners with live approval controls`,
            ['Restaurant Name', 'Owner / Email', 'City', 'Approval Status', 'Store', 'Actions'],
            safeRestaurants.map(r => {
              const status = String(r.status || (r.isOpen ? 'APPROVED' : 'UNDER_REVIEW'));
              return [
                r.name || 'Unnamed Restaurant',
                (r as any).ownerName || r.email || '—',
                r.city || r.location?.city || '—',
                <span
                  key={`st-${r.id}`}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : status === 'REJECTED' || status === 'SUSPENDED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {status.replace(/_/g, ' ')}
                </span>,
                <span key={`op-${r.id}`} className="text-xs font-bold text-slate-600">
                  {r.isOpen ? 'OPEN' : 'CLOSED'}
                </span>,
                <div key={`act-${r.id}`} className="flex items-center gap-1.5">
                  {status !== 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => handleQuickRestaurantAction(r, 'APPROVE')}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {status !== 'REJECTED' && status !== 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => handleQuickRestaurantAction(r, 'REJECT')}
                      className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                  {status === 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => handleQuickRestaurantAction(r, 'SUSPEND')}
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Suspend
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveSection('verification')}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold cursor-pointer"
                  >
                    Review
                  </button>
                </div>
              ];
            })
          )}
        </div>
      );
    }

    if (activeSection === 'orders') {
      return renderGenericTable(
        'Platform Orders',
        `Tracking ${safeOrders.length} total orders across dining and retail`,
        ['Order ID', 'Customer', 'Items', 'Total', 'Order Status', 'Payment'],
        safeOrders.map(o => [
          o.orderNumber || o.id,
          o.customerName || 'Customer',
          `${o.items?.length || 0} item(s)`,
          `${currencySymbol}${(o.totalAmount || o.total || 0).toFixed(2)}`,
          <span key={o.id} className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
            {o.status || 'PENDING'}
          </span>,
          <span key={`p-${o.id}`} className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
            {o.paymentStatus || 'UNPAID'}
          </span>
        ])
      );
    }

    if (activeSection === 'packages') {
      return renderGenericTable(
        'Courier Package Shipments',
        `Tracking ${safePackages.length} package deliveries with live status`,
        ['Tracking #', 'Sender', 'Receiver', 'Type', 'Status'],
        safePackages.map(p => [
          p.trackingNumber || p.id,
          p.senderName || 'Sender',
          p.recipientName || 'Recipient',
          p.packageType || p.size || 'STANDARD',
          <span key={p.id} className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
            {p.status || 'CREATED'}
          </span>
        ])
      );
    }

    if (activeSection === 'hotels') {
      const handleQuickHotelAction = async (h: any, action: 'APPROVE' | 'REJECT' | 'SUSPEND') => {
        setQuickActionNote('');
        setQuickActionError('');
        const reason =
          action === 'REJECT'
            ? 'Hotel application rejected during admin review.'
            : action === 'SUSPEND'
              ? 'Hotel suspended by administrator.'
              : 'Approved by administrator.';
        const res = await executeAdminVerificationAction({
          businessId: h.id,
          businessType: 'HOTEL',
          businessName: h.name || h.id,
          ownerId: h.ownerId,
          email: h.email,
          documents: Array.isArray(h.verificationDocuments) ? h.verificationDocuments : undefined,
          action,
          reason,
          adminUid: user?.uid,
        });
        if (res.ok) {
          updateHotel(
            h.id,
            {
              status: res.status as any,
              isVerified: res.isVerified,
              isPublished: res.isVerified,
              reviewedAt: res.reviewedAt,
              ...(res.status === 'APPROVED' && res.reviewedAt ? { approvedAt: res.reviewedAt } : {}),
            } as any,
            { skipRemoteWrite: res.firestoreSaved }
          );
          setQuickActionNote(`${h.name} → ${res.status}${res.warning ? ` (${res.warning})` : ''}`);
        } else {
          setQuickActionError(res.error || 'Could not update hotel.');
        }
      };

      return (
        <div className="space-y-4">
          {quickActionError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800">
              {quickActionError}
            </div>
          )}
          {quickActionNote && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800">
              {quickActionNote}
            </div>
          )}
          {renderGenericTable(
            'Hotel Management',
            `Managing ${safeHotels.length} stays & hospitality properties`,
            ['Hotel Name', 'City', 'Stars', 'Status', 'Actions'],
            safeHotels.map(h => {
              const status = String(h.status || 'PENDING').toUpperCase();
              const isApproved = status === 'APPROVED' || status === 'VERIFIED';
              return [
                h.name || 'Unnamed Property',
                h.location?.city || '—',
                `${'★'.repeat(Math.min(5, Math.max(1, h.starRating || 3)))}`,
                <span
                  key={`hst-${h.id}`}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                    isApproved
                      ? 'bg-emerald-100 text-emerald-800'
                      : status === 'REJECTED' || status === 'SUSPENDED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {status.replace(/_/g, ' ')}
                </span>,
                <div key={`hact-${h.id}`} className="flex items-center gap-1.5">
                  {!isApproved && (
                    <button
                      type="button"
                      onClick={() => void handleQuickHotelAction(h, 'APPROVE')}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {!isApproved && status !== 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => void handleQuickHotelAction(h, 'REJECT')}
                      className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                  {isApproved && (
                    <button
                      type="button"
                      onClick={() => void handleQuickHotelAction(h, 'SUSPEND')}
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg text-[10px] font-black cursor-pointer"
                    >
                      Suspend
                    </button>
                  )}
                </div>,
              ];
            })
          )}
        </div>
      );
    }

    if (activeSection === 'bookings') {
      return renderGenericTable(
        'Hotel Bookings',
        `Managing ${safeBookings.length} guest reservations`,
        ['Booking Ref', 'Guest Name', 'Dates', 'Rooms', 'Total', 'Status'],
        safeBookings.map(b => [
          b.id,
          b.customerName || 'Guest',
          `${b.checkIn || 'TBD'} to ${b.checkOut || 'TBD'}`,
          `${b.roomsCount || 1} Room(s)`,
          `${currencySymbol}${(b.totalAmount || 0).toFixed(2)}`,
          <span key={b.id} className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            {b.status || 'PENDING'}
          </span>
        ])
      );
    }

    if (activeSection === 'jobs') {
      return renderGenericTable(
        'Job Listings',
        `Managing ${safeJobs.length} active opportunities`,
        ['Job Title', 'Company', 'Location', 'Type', 'Status'],
        safeJobs.map(j => [
          j.title || 'Job Listing',
          j.companyName || 'Company',
          j.location?.city || j.location?.address || 'Remote',
          j.type || 'Full-time',
          <span key={j.id} className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
            {j.status || 'ACTIVE'}
          </span>
        ])
      );
    }

    if (activeSection === 'food_menus') {
      return renderGenericTable(
        'Restaurant Food Menus',
        `Viewing ${safeMenuItems.length} menu items across registered restaurants`,
        ['Item Name', 'Category', 'Price', 'Restaurant ID', 'Availability'],
        safeMenuItems.map(m => [
          m.name || 'Menu Item',
          m.category || 'General',
          `${currencySymbol}${(m.price || 0).toFixed(2)}`,
          m.restaurantId || '—',
          <span key={m.id} className={`px-2.5 py-1 rounded-full text-xs font-bold ${m.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
            {m.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
          </span>
        ])
      );
    }

    if (activeSection === 'groceries') {
      const groceryItems = safeProducts.filter(p => String(p.category || '').toLowerCase().includes('grocer'));
      return renderGenericTable(
        'Grocery Products',
        `Viewing ${groceryItems.length} grocery catalog listings`,
        ['Product Name', 'Price', 'Stock', 'Shop ID', 'Status'],
        groceryItems.map(p => [
          p.name || 'Grocery Item',
          `${currencySymbol}${(p.salePrice || p.price || 0).toFixed(2)}`,
          `${p.stockQuantity ?? 0} in stock`,
          p.shopId || '—',
          <span key={p.id} className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            {p.status || 'ACTIVE'}
          </span>
        ])
      );
    }

    if (activeSection === 'applications') {
      return <AdminVerificationHub />;
    }

    if (activeSection === 'products') {
      return renderGenericTable(
        'Marketplace Inventory',
        `Browsing ${safeProducts.length} live product listings`,
        ['Product Title', 'Price', 'Stock', 'SKU', 'Status'],
        safeProducts.map(p => [
          p.name || 'Product',
          `${currencySymbol}${(p.salePrice || p.price || 0).toFixed(2)}`,
          `${p.stockQuantity ?? 0} in stock`,
          p.sku || p.id,
          <span key={p.id} className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            {p.status || 'ACTIVE'}
          </span>
        ])
      );
    }

    if (activeSection === 'countries') {
      return <AdminLocationsPanel initialSubTab="countries" />;
    }

    if (activeSection === 'locations') {
      return <AdminLocationsPanel initialSubTab="hierarchy" />;
    }

    if (activeSection === 'delivery_zones') {
      return <AdminLocationsPanel initialSubTab="zones" />;
    }

    if (activeSection === 'languages') {
      return <AdminLanguagesPanel />;
    }

    if (activeSection === 'support_tickets') {
      return <AdminSupportPanel />;
    }

    if (activeSection === 'analytics') {
      return <AdminAnalyticsPanel />;
    }

    if (activeSection === 'reports') {
      return <AdminReportsPanel />;
    }

    if (activeSection === 'storage_management') {
      return <AdminStoragePanel />;
    }

    if (activeSection === 'system_settings') {
      return <AdminSettingsPanel />;
    }

    return <AdminOverview />;
  };

  return (
    <div className="flex flex-1 min-h-dvh lg:h-[calc(100dvh-42px)] bg-slate-50 overflow-x-clip lg:overflow-hidden font-sans">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 h-dvh lg:h-full bg-[#0F172A] text-white flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black font-display tracking-tight text-white">EABAY Admin</h1>
            <p className="text-emerald-400 font-bold text-xs">Global Control Center</p>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveSection(item.id);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-colors ${
                activeSection === item.id 
                  ? 'bg-emerald-500 text-white shadow-md' 
                  : 'text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/10">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-colors">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 lg:h-full lg:overflow-hidden">
        <header className="bg-white border-b border-slate-200 p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl">
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-xl font-black text-slate-900 font-display hidden sm:block">
              {SIDEBAR_ITEMS.find(i => i.id === activeSection)?.label || 'Administration'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-[11px] font-black text-emerald-900 uppercase tracking-wider">
                {adminRole} (Server Verified)
              </span>
            </div>

            <div className="flex items-center gap-3 text-right">
              <div className="hidden md:block">
                <p className="text-sm font-bold text-slate-900">{user?.displayName || 'Admin'}</p>
                <p className="text-xs font-bold text-emerald-600">
                  {adminRole === 'SUPER_ADMIN' ? 'Super Administrator' : adminRole.replace('_', ' ')}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-white font-black text-xs">
                {adminRole.slice(0, 2)}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 min-w-0 min-h-0 lg:overflow-y-auto bg-slate-50 p-4 md:p-6 lg:p-8 pb-24 lg:pb-8">
          {renderContent()}
        </main>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background-color: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};
