import React, { useState, useMemo } from 'react';
import { 
  Shield, CheckCircle2, XCircle, AlertTriangle, Clock, Search, 
  Filter, Eye, FileText, Building2, Store, Truck, Bed, Settings, Briefcase, Printer,
  RefreshCw, ShieldAlert, Check
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { TrustBadge } from '../common/TrustBadge';
import { BusinessVerificationRecord } from '../../types';

export const AdminVerificationHub: React.FC = () => {
  const { 
    restaurants = [], 
    updateRestaurantStatus, 
    addAuditLog, 
    user, 
    adminRole 
  } = useAppStore();

  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [actionModal, setActionModal] = useState<{
    isOpen: boolean;
    businessId: string;
    businessName: string;
    businessType: string;
    action: 'APPROVE' | 'REJECT' | 'REQUEST_DOCS' | 'SUSPEND' | 'RESTORE' | null;
  }>({
    isOpen: false,
    businessId: '',
    businessName: '',
    businessType: '',
    action: null
  });
  const [rejectionReason, setRejectionReason] = useState('');
  const [documentDetailsModal, setDocumentDetailsModal] = useState<any | null>(null);

  // Unified list of businesses from store
  const verificationQueue: BusinessVerificationRecord[] = useMemo(() => {
    // Map restaurants
    const restItems: BusinessVerificationRecord[] = (restaurants || []).map(r => ({
      id: `ver-${r.id}`,
      businessId: r.id,
      businessType: 'RESTAURANT',
      businessName: r.name || 'Unnamed Restaurant',
      ownerId: r.ownerId || 'unknown-owner',
      ownerName: 'Licensed Partner',
      phone: r.phone || '+27 11 900 1234',
      email: r.email || `${r.slug || 'partner'}@eabay.business`,
      address: r.location?.address || r.location?.city || 'Central District',
      country: r.country || 'South Africa',
      countryCode: r.countryCode || 'ZA',
      region: r.region || 'Gauteng',
      city: r.location?.city || 'Johannesburg',
      registrationNumber: `REG-2026-${r.id.slice(0, 5).toUpperCase()}`,
      status: (r.status as any) || (r.isOpen ? 'APPROVED' : 'APPLICATION_RECEIVED'),
      submittedAt: Date.now() - 86400000 * 2,
      documents: [
        {
          id: `doc-${r.id}-1`,
          type: 'Commercial Trade License',
          name: `${r.slug || 'business'}_license.pdf`,
          status: (r.status as any) === 'APPROVED' ? 'VERIFIED' : 'PENDING',
          uploadedAt: Date.now() - 86400000 * 2
        },
        {
          id: `doc-${r.id}-2`,
          type: 'Food Hygiene & Health Inspection',
          name: 'health_hygiene_certificate.pdf',
          status: (r.status as any) === 'APPROVED' ? 'VERIFIED' : 'PENDING',
          uploadedAt: Date.now() - 86400000 * 2
        },
        {
          id: `doc-${r.id}-3`,
          type: 'Managing Director Government ID',
          name: 'director_passport_scan.jpg',
          status: (r.status as any) === 'APPROVED' ? 'VERIFIED' : 'PENDING',
          uploadedAt: Date.now() - 86400000 * 2
        }
      ]
    }));

    // Demo entries for Seller, Hotel, Rider to test cross-role verification
    const demoItems: BusinessVerificationRecord[] = [
      {
        id: 'ver-shop-001',
        businessId: 'shop-tech-hub',
        businessType: 'SELLER',
        businessName: 'Addis Smart Electronics',
        ownerId: 'owner-eth-1',
        ownerName: 'Alemayehu Tadesse',
        phone: '+251 91 123 4567',
        email: 'info@addissmart.et',
        address: 'Bole Medhanealem Road',
        country: 'Ethiopia',
        countryCode: 'ET',
        region: 'Addis Ababa',
        city: 'Addis Ababa',
        registrationNumber: 'ETH-TIN-89210492',
        status: 'UNDER_REVIEW',
        submittedAt: Date.now() - 86400000 * 1,
        documents: [
          {
            id: 'doc-shop-1',
            type: 'Federal Trade License',
            name: 'addis_electronics_license.pdf',
            status: 'PENDING',
            uploadedAt: Date.now() - 86400000 * 1
          },
          {
            id: 'doc-shop-2',
            type: 'Tax Registration (TIN Certificate)',
            name: 'tin_certificate_certified.pdf',
            status: 'PENDING',
            uploadedAt: Date.now() - 86400000 * 1
          }
        ]
      },
      {
        id: 'ver-rider-002',
        businessId: 'rider-sipho',
        businessType: 'RIDER',
        businessName: 'Sipho Dlamini (Courier Partner)',
        ownerId: 'rider-002-uid',
        ownerName: 'Sipho Dlamini',
        phone: '+27 82 456 7890',
        email: 'sipho.rider@eabay.co.za',
        address: 'Soweto West, Johannesburg',
        country: 'South Africa',
        countryCode: 'ZA',
        region: 'Gauteng',
        city: 'Johannesburg',
        registrationNumber: 'DL-ZA-9948201',
        status: 'VERIFICATION_REQUIRED',
        rejectionReason: 'Vehicle insurance policy copy was expired. Please supply current 2026 cover note.',
        submittedAt: Date.now() - 86400000 * 3,
        documents: [
          {
            id: 'doc-rider-1',
            type: 'Professional Driver Permit (PrDP)',
            name: 'driver_permit_sipho.jpg',
            status: 'VERIFIED',
            uploadedAt: Date.now() - 86400000 * 3
          },
          {
            id: 'doc-rider-2',
            type: 'Vehicle Roadworthiness Certificate',
            name: 'motorcycle_insurance.pdf',
            status: 'REJECTED',
            uploadedAt: Date.now() - 86400000 * 3
          }
        ]
      }
    ];

    return [...restItems, ...demoItems];
  }, [restaurants]);

  // Filtered Queue
  const filteredQueue = useMemo(() => {
    return verificationQueue.filter(item => {
      const matchesType = selectedType === 'ALL' || item.businessType === selectedType;
      const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus;
      const q = searchTerm.toLowerCase();
      const matchesSearch = 
        item.businessName.toLowerCase().includes(q) ||
        item.ownerName.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        (item.registrationNumber && item.registrationNumber.toLowerCase().includes(q));

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [verificationQueue, selectedType, selectedStatus, searchTerm]);

  // Handle Admin Action Submission
  const handleExecuteAction = () => {
    if (!actionModal.action || !actionModal.businessId) return;

    let newStatus: string = 'UNDER_REVIEW';
    if (actionModal.action === 'APPROVE') newStatus = 'APPROVED';
    if (actionModal.action === 'REJECT') newStatus = 'REJECTED';
    if (actionModal.action === 'REQUEST_DOCS') newStatus = 'VERIFICATION_REQUIRED';
    if (actionModal.action === 'SUSPEND') newStatus = 'SUSPENDED';
    if (actionModal.action === 'RESTORE') newStatus = 'APPROVED';

    // If it's a restaurant, update the store
    if (actionModal.businessType === 'RESTAURANT') {
      updateRestaurantStatus(actionModal.businessId, newStatus as any);
    }

    // Add Audit Log
    addAuditLog({
      action: `VERIFICATION_${actionModal.action}`,
      entityId: actionModal.businessId,
      entityType: actionModal.businessType,
      performedBy: user?.uid || 'ADMIN',
      performedByName: `${user?.displayName || 'Admin'} (${adminRole || 'SUPER_ADMIN'})`,
      details: `Compliance action '${actionModal.action}' applied to ${actionModal.businessName}. Status updated to ${newStatus}.${rejectionReason ? ` Reason: ${rejectionReason}` : ''}`,
      role: adminRole || 'SUPER_ADMIN',
      result: 'SUCCESS',
      metadata: {
        businessId: actionModal.businessId,
        businessName: actionModal.businessName,
        businessType: actionModal.businessType,
        newStatus,
        reason: rejectionReason || undefined
      }
    });

    setActionModal({ isOpen: false, businessId: '', businessName: '', businessType: '', action: null });
    setRejectionReason('');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> APPROVED
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-black flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> UNDER REVIEW
          </span>
        );
      case 'VERIFICATION_REQUIRED':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-black flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> DOCS REQUIRED
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-black flex items-center gap-1">
            <XCircle className="w-3.5 h-3.5" /> REJECTED
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-full text-xs font-black flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" /> SUSPENDED
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-black flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> APPLICATION RECEIVED
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-[#0F172A] rounded-xl flex items-center justify-center text-white shadow-md">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 font-display">
              Business Verification & Trust Desk
            </h1>
          </div>
          <p className="text-sm text-slate-500 font-medium">
            Review submitted legal documentation, manage KYC/AML status, and authorize official public trust badges.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-2xl text-left">
            <span className="block text-[10px] font-black uppercase tracking-wider text-emerald-800">Verification Policy</span>
            <span className="text-xs font-bold text-emerald-900">Zero Auto-Approval • Manual Verification</span>
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by business, owner, or TIN/reg #..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              <option value="RESTAURANT">Restaurants</option>
              <option value="SELLER">Sellers & Retail</option>
              <option value="RIDER">Riders & Couriers</option>
              <option value="HOTEL">Hotels</option>
              <option value="SERVICE">Service Providers</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPLICATION_RECEIVED">Application Received</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="VERIFICATION_REQUIRED">Documents Required</option>
              <option value="APPROVED">Approved & Verified</option>
              <option value="REJECTED">Rejected</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Verification Applications Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-black text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Business Entity</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Documents</th>
                <th className="py-3.5 px-4">Compliance Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {filteredQueue.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-700 shrink-0">
                        {item.businessName.charAt(0)}
                      </div>
                      <div>
                        <span className="block font-black text-sm text-slate-900">{item.businessName}</span>
                        <span className="block text-[11px] text-slate-500 font-medium">
                          Reg: {item.registrationNumber || 'Pending'} • Owner: {item.ownerName}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-4">
                    <span className="inline-block px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg text-[10px] font-black uppercase tracking-wider">
                      {item.businessType}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span className="block text-slate-800 font-bold">{item.city}</span>
                    <span className="block text-[10px] text-slate-400 uppercase">{item.country}</span>
                  </td>

                  <td className="py-4 px-4">
                    <button
                      onClick={() => setDocumentDetailsModal(item)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{item.documents.length} Docs</span>
                    </button>
                  </td>

                  <td className="py-4 px-4">
                    {getStatusBadge(item.status)}
                  </td>

                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {item.status !== 'APPROVED' && (
                        <button
                          onClick={() => setActionModal({
                            isOpen: true,
                            businessId: item.businessId,
                            businessName: item.businessName,
                            businessType: item.businessType,
                            action: 'APPROVE'
                          })}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors"
                          title="Approve Business & Grant Trust Badge"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}

                      {item.status !== 'REJECTED' && item.status !== 'SUSPENDED' && (
                        <button
                          onClick={() => setActionModal({
                            isOpen: true,
                            businessId: item.businessId,
                            businessName: item.businessName,
                            businessType: item.businessType,
                            action: 'REJECT'
                          })}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors"
                          title="Reject Application"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}

                      {item.status === 'APPROVED' && (
                        <button
                          onClick={() => setActionModal({
                            isOpen: true,
                            businessId: item.businessId,
                            businessName: item.businessName,
                            businessType: item.businessType,
                            action: 'SUSPEND'
                          })}
                          className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg transition-colors"
                          title="Suspend Merchant Account"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                      )}

                      {item.status === 'SUSPENDED' && (
                        <button
                          onClick={() => setActionModal({
                            isOpen: true,
                            businessId: item.businessId,
                            businessName: item.businessName,
                            businessType: item.businessType,
                            action: 'RESTORE'
                          })}
                          className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors"
                          title="Restore Active Operations"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Inspection Modal */}
      {documentDetailsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900 font-display">
                  {documentDetailsModal.businessName}
                </h3>
                <p className="text-xs text-slate-500">Submitted Compliance Documentation</p>
              </div>
              <button
                onClick={() => setDocumentDetailsModal(null)}
                className="text-slate-400 hover:text-slate-600 font-black"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              {documentDetailsModal.documents.map((d: any) => (
                <div key={d.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-slate-900">{d.type}</span>
                    <span className="block text-[11px] text-slate-400">{d.name}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                    d.status === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' :
                    d.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {d.status}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setDocumentDetailsModal(null)}
              className="w-full py-2.5 bg-[#0F172A] text-white rounded-xl text-xs font-black uppercase tracking-wider"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}

      {/* Action Confirmation Modal */}
      {actionModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95">
            <h3 className="text-lg font-black text-slate-900 font-display">
              Confirm Action: {actionModal.action}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to <strong>{actionModal.action}</strong> compliance for <strong>{actionModal.businessName}</strong>? This action will generate an immutable audit log and trigger real-time notifications.
            </p>

            {(actionModal.action === 'REJECT' || actionModal.action === 'REQUEST_DOCS') && (
              <div>
                <label className="block text-[11px] font-black uppercase text-slate-400 mb-1">
                  Reason for {actionModal.action} (Communicated to Merchant)
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Health certification expired, please re-upload current 2026 certificate."
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setActionModal({ isOpen: false, businessId: '', businessName: '', businessType: '', action: null })}
                className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-black rounded-xl uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteAction}
                className={`px-5 py-2 text-white text-xs font-black rounded-xl uppercase tracking-wider ${
                  actionModal.action === 'APPROVE' ? 'bg-emerald-600 hover:bg-emerald-700' :
                  actionModal.action === 'SUSPEND' || actionModal.action === 'REJECT' ? 'bg-red-600 hover:bg-red-700' :
                  'bg-[#0F172A] hover:bg-[#1E293B]'
                }`}
              >
                Confirm & Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
