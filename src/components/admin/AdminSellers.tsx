import React, { useState } from 'react';
import { 
  ShoppingBag, Search, Filter, ShieldCheck, CheckCircle2, 
  XCircle, AlertTriangle, Clock, Eye, FileText, MapPin, 
  Phone, Mail, Globe, Check, Power
} from 'lucide-react';
import { Shop, SellerStatus } from '../../types';
import { useAppStore } from '../../store/useAppStore';

export const AdminSellers: React.FC = () => {
  const { shops, updateShopStatus, updateShop, addAuditLog, user, currentLocation } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [inspectingShop, setInspectingShop] = useState<Shop | null>(null);
  const [adminNote, setAdminNote] = useState('');

  const currencySymbol = currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const safeShops = shops || [];

  const filteredShops = safeShops.filter(shop => {
    if (!shop) return false;
    const matchesStatus = selectedStatus === 'ALL' || shop.status === selectedStatus;
    const q = (searchQuery || '').toLowerCase();
    const matchesSearch = (shop.name || '').toLowerCase().includes(q) ||
                          (shop.ownerName || '').toLowerCase().includes(q) ||
                          (shop.email || '').toLowerCase().includes(q) ||
                          (shop.city || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = (shopId: string, newStatus: SellerStatus) => {
    updateShopStatus(shopId, newStatus);
    addAuditLog({
      action: 'UPDATE_STATUS',
      entityId: shopId,
      entityType: 'SHOP',
      performedBy: user?.uid || 'ADMIN',
      performedByName: user?.displayName || 'EABAY Compliance Admin',
      details: `Seller "${inspectingShop?.name || shopId}" status changed to ${newStatus}. Note: ${adminNote || 'Compliance review completed'}`
    });

    if (inspectingShop && inspectingShop.id === shopId) {
      setInspectingShop({ ...inspectingShop, status: newStatus });
    }
  };

  const handleToggleStoreOpen = (shop: Shop) => {
    const newOpenState = !shop.isOpen;
    updateShop(shop.id, { isOpen: newOpenState });
    addAuditLog({
      action: 'UPDATE',
      entityId: shop.id,
      entityType: 'SHOP',
      performedBy: user?.uid || 'ADMIN',
      performedByName: user?.displayName || 'EABAY Admin',
      details: `Store "${shop.name}" status toggled to ${newOpenState ? 'OPEN' : 'PAUSED'}.`
    });

    if (inspectingShop && inspectingShop.id === shop.id) {
      setInspectingShop({ ...inspectingShop, isOpen: newOpenState });
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 font-display">Merchant & Seller Management</h2>
          <p className="text-xs text-slate-500">
            Review merchant registrations, inspect trade licenses, and enforce marketplace compliance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 bg-slate-100 rounded-xl text-xs font-black text-slate-800">
            {shops.length} Total Stores
          </span>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search stores by name, owner, city, or email..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={e => setSelectedStatus(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none w-full md:w-auto"
        >
          <option value="ALL">All Application Statuses</option>
          <option value="APPLICATION_RECEIVED">Application Received</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="VERIFICATION_REQUIRED">Verification Required</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      {/* Stores Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3.5 px-4">Store & Logo</th>
                <th className="py-3.5 px-4">Owner</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Compliance Documents</th>
                <th className="py-3.5 px-4">Merchant Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredShops.map(shop => {
                const docsCount = shop.verificationDocuments?.length || 0;
                return (
                  <tr key={shop.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Store & Logo */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={shop.logoUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=100&auto=format&fit=crop'}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover border border-slate-100 shrink-0"
                        />
                        <div className="max-w-[200px]">
                          <h4 className="font-bold text-slate-900 truncate">{shop.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">ID: {shop.id}</span>
                        </div>
                      </div>
                    </td>

                    {/* Owner */}
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 block">{shop.ownerName}</span>
                      <span className="text-[10px] text-slate-400">{shop.email}</span>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-slate-700 font-semibold">
                      {shop.category}
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4 text-slate-600">
                      <span className="block font-medium">{shop.city}, {shop.country}</span>
                      <span className="text-[10px] text-slate-400">{shop.town || shop.district}</span>
                    </td>

                    {/* Docs */}
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-[11px] font-bold inline-flex items-center gap-1">
                        <FileText className="w-3 h-3 text-slate-400" />
                        {docsCount} File{docsCount !== 1 ? 's' : ''}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black inline-flex items-center gap-1 ${
                        shop.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                        shop.status === 'REJECTED' || shop.status === 'SUSPENDED' ? 'bg-red-100 text-red-800' :
                        shop.status === 'UNDER_REVIEW' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {shop.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setInspectingShop(shop)}
                        className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors"
                      >
                        Inspect & Review
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECTION MODAL */}
      {inspectingShop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div 
            className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-100"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src={inspectingShop.logoUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=100&auto=format&fit=crop'}
                  alt=""
                  className="w-10 h-10 rounded-xl object-cover"
                />
                <div>
                  <h3 className="text-base font-black text-slate-900 font-display leading-tight">
                    {inspectingShop.name}
                  </h3>
                  <span className="text-xs text-slate-400">
                    Owner: {inspectingShop.ownerName} • {inspectingShop.email}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setInspectingShop(null)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              
              {/* Status Decision Bar */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Application Decision
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Current: <strong className="text-slate-900">{inspectingShop.status}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleStatusChange(inspectingShop.id, 'APPROVED')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve Seller
                  </button>

                  <button
                    onClick={() => handleStatusChange(inspectingShop.id, 'UNDER_REVIEW')}
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Clock className="w-3.5 h-3.5" /> Mark Under Review
                  </button>

                  <button
                    onClick={() => handleStatusChange(inspectingShop.id, 'VERIFICATION_REQUIRED')}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" /> Request More Docs
                  </button>

                  <button
                    onClick={() => handleStatusChange(inspectingShop.id, 'REJECTED')}
                    className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject Application
                  </button>

                  <button
                    onClick={() => handleStatusChange(inspectingShop.id, 'SUSPENDED')}
                    className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold"
                  >
                    Suspend Store
                  </button>
                </div>
              </div>

              {/* Compliance Documents Inspection */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Verification Documents Submitted ({inspectingShop.verificationDocuments?.length || 0})
                </h4>

                {(!inspectingShop.verificationDocuments || inspectingShop.verificationDocuments.length === 0) ? (
                  <p className="text-xs text-slate-400 italic">No legal documents submitted yet.</p>
                ) : (
                  <div className="space-y-2">
                    {inspectingShop.verificationDocuments.map(doc => (
                      <div key={doc.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-slate-900 block">{doc.type}</span>
                            <span className="text-[11px] font-mono text-slate-500">{doc.name}</span>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-700">
                          Status: {doc.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Store Information Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Contact Details</span>
                  <p><strong>Phone:</strong> {inspectingShop.phone || 'N/A'}</p>
                  <p><strong>WhatsApp:</strong> {inspectingShop.whatsapp || 'N/A'}</p>
                  <p><strong>Email:</strong> {inspectingShop.email}</p>
                  <p><strong>Website:</strong> {inspectingShop.website || 'N/A'}</p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Physical Address</span>
                  <p><strong>Address:</strong> {inspectingShop.address}</p>
                  <p><strong>Town/City:</strong> {inspectingShop.town}, {inspectingShop.city}</p>
                  <p><strong>Region/Country:</strong> {inspectingShop.region}, {inspectingShop.country}</p>
                  <p><strong>Hours:</strong> {inspectingShop.openingHours || 'N/A'}</p>
                </div>
              </div>

              {/* Description */}
              <div className="p-3.5 bg-slate-50 rounded-xl text-xs space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Business Description</span>
                <p className="text-slate-700 leading-relaxed">{inspectingShop.description}</p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-between items-center shrink-0">
              <button
                onClick={() => handleToggleStoreOpen(inspectingShop)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                  inspectingShop.isOpen
                    ? 'bg-red-50 text-red-700 hover:bg-red-100'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {inspectingShop.isOpen ? 'Pause Store' : 'Open Store'}
              </button>

              <button
                onClick={() => setInspectingShop(null)}
                className="px-5 py-2 bg-[#0F172A] text-white rounded-xl text-xs font-black"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
