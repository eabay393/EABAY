import React, { useEffect, useState } from 'react';
import {
  MapPin, Package, LogOut, TrendingUp, Navigation, AlertTriangle,
  Camera, ShieldCheck, Upload, Trash2, CheckCircle2, FileText
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth, db } from '../../lib/firebase';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { BusinessSupportHub } from '../../components/support/BusinessSupportHub';
import { cloudStorageService, type StorageFileListItem } from '../../lib/storage/cloudStorageService';
import { StorageUploadStatus } from '../../components/common/StorageUploadStatus';
import { ProtectedFilePreview } from '../../components/common/ProtectedFilePreview';

export const RiderDashboard: React.FC = () => {
  const { user, setActiveTab, orders, packages, updateOrderStatus, updatePackageStatus } = useAppStore();
  const [isOnline, setIsOnline] = useState(true);
  const [activeOrderTab, setActiveOrderTab] = useState<'AVAILABLE' | 'ACTIVE' | 'HISTORY' | 'DOCUMENTS' | 'SUPPORT'>('AVAILABLE');

  // Proof of delivery photo state (keyed by orderId or packageId)
  const [deliveryProofs, setDeliveryProofs] = useState<Record<string, string>>({});
  const [proofUploadTarget, setProofUploadTarget] = useState<string | null>(null);
  const [proofUploadProgress, setProofUploadProgress] = useState(0);
  const [proofUploadError, setProofUploadError] = useState<string | null>(null);

  // Driver compliance & KYC documents in private verification-documents bucket
  const [driverDocs, setDriverDocs] = useState<StorageFileListItem[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploadingDocType, setUploadingDocType] = useState<string | null>(null);
  const [docUploadProgress, setDocUploadProgress] = useState(0);
  const [docUploadError, setDocUploadError] = useState<string | null>(null);
  const [docUploadSuccess, setDocUploadSuccess] = useState<string | null>(null);

  const loadDriverDocuments = async () => {
    if (!auth.currentUser) return;
    setLoadingDocs(true);
    const res = await cloudStorageService.listUserFiles({ bucket: 'verification-documents' });
    setLoadingDocs(false);
    if (!res.error) {
      setDriverDocs(res.files || []);
    }
  };

  useEffect(() => {
    if (activeOrderTab === 'DOCUMENTS') {
      loadDriverDocuments();
    }
  }, [activeOrderTab]);

  const handleLogout = () => {
    signOut(auth);
    setActiveTab('home');
  };

  const handleUploadDeliveryProof = async (targetId: string, kind: 'order' | 'package', file: File) => {
    setProofUploadTarget(targetId);
    setProofUploadProgress(0);
    setProofUploadError(null);

    const res = await cloudStorageService.replaceFile(
      deliveryProofs[targetId],
      file,
      file.name,
      'application-media',
      {
        entityId: targetId,
        entityType: `${kind}_delivery_proof`,
        onProgress: setProofUploadProgress,
      }
    );

    setProofUploadTarget(null);
    if (!res.success || !res.url) {
      setProofUploadError(res.error || 'Failed to upload delivery proof photo.');
      return;
    }

    setDeliveryProofs(prev => ({ ...prev, [targetId]: res.url }));
    if (auth.currentUser) {
      const col = kind === 'order' ? 'orders' : 'packages';
      updateDoc(doc(db, col, targetId), { deliveryProofUrl: res.url }).catch(() => {});
    }
  };

  const handleUploadDriverDoc = async (docTypeLabel: string, file: File) => {
    setUploadingDocType(docTypeLabel);
    setDocUploadProgress(0);
    setDocUploadError(null);
    setDocUploadSuccess(null);

    const existing = driverDocs.find(d => d.entityType === docTypeLabel);
    const res = await cloudStorageService.replaceFile(
      existing?.url,
      file,
      file.name,
      'verification-documents',
      {
        entityId: user?.uid || auth.currentUser?.uid || 'rider',
        entityType: docTypeLabel,
        onProgress: setDocUploadProgress,
      }
    );

    setUploadingDocType(null);
    if (!res.success) {
      setDocUploadError(res.error || 'Unable to upload driver verification document.');
      return;
    }
    setDocUploadSuccess(`${docTypeLabel.replace(/_/g, ' ')} saved to private verification storage.`);
    await loadDriverDocuments();
  };

  const handleDeleteDriverDoc = async (fileId: string) => {
    const res = await cloudStorageService.deleteFile(fileId);
    if (res.success) {
      setDriverDocs(prev => prev.filter(f => f.fileId !== fileId));
    } else {
      setDocUploadError(res.error || 'Failed to delete document.');
    }
  };

  // Get unassigned jobs
  const safeOrders = orders || [];
  const safePackages = packages || [];

  const availableOrders = safeOrders.filter(o => o.status === 'READY_FOR_PICKUP');
  const availablePackages = safePackages.filter(p => p.status === 'CREATED' || p.status === 'PICKUP_SCHEDULED');

  // Get active jobs
  const activeOrders = safeOrders.filter(o => o.status === 'RIDER_ASSIGNED' || o.status === 'PICKED_UP' || o.status === 'ON_THE_WAY');
  const activePackages = safePackages.filter(p => p.status === 'RIDER_ASSIGNED' || p.status === 'PICKED_UP' || p.status === 'IN_TRANSIT' || p.status === 'OUT_FOR_DELIVERY');

  // Get history
  const historyOrders = safeOrders.filter(o => o.status === 'DELIVERED');
  const historyPackages = safePackages.filter(p => p.status === 'DELIVERED');

  const acceptOrder = (id: string) => updateOrderStatus(id, 'RIDER_ASSIGNED');
  const acceptPackage = (id: string) => updatePackageStatus(id, 'RIDER_ASSIGNED');

  const DRIVER_KYC_SLOTS = [
    { key: 'driver_license', title: "Driver's License (Front & Back PDF/Photo)" },
    { key: 'driver_national_id', title: 'Government ID / Passport' },
    { key: 'vehicle_registration', title: 'Vehicle Registration & Insurance' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20 lg:pb-0">
      <div className="bg-[#0F172A] pt-12 pb-24 px-6 text-white relative">
         <div className="max-w-5xl mx-auto flex items-center justify-between relative z-10">
           <div>
             <h1 className="text-2xl font-black font-display mb-1">{user?.displayName || 'Courier'} (Rider)</h1>
             <p className={`font-bold text-sm flex items-center gap-2 ${isOnline ? 'text-emerald-400' : 'text-slate-400'}`}>
               <span className={`w-2 h-2 rounded-full animate-pulse ${isOnline ? 'bg-emerald-400' : 'bg-slate-400'}`}></span>
               {isOnline ? 'Online and accepting deliveries' : 'Offline'}
             </p>
           </div>
           
           <div className="flex items-center gap-4">
             <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input type="checkbox" className="sr-only" checked={isOnline} onChange={() => setIsOnline(!isOnline)} />
                  <div className={`block w-14 h-8 rounded-full transition-colors ${isOnline ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
                  <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${isOnline ? 'transform translate-x-6' : ''}`}></div>
                </div>
             </label>
             <button onClick={handleLogout} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
               <LogOut className="w-5 h-5" />
             </button>
           </div>
         </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-16 relative z-20">
        
        {/* Warning about demo tracking */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 flex gap-3 shadow-sm items-start">
          <AlertTriangle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-blue-900 text-sm">DEMO TRACKING ENABLED</h3>
            <p className="text-blue-700 text-xs font-medium mt-1">
              Live GPS navigation requires a connected map provider. Currently running in demo mode.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Package className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-500 mb-1">Today's Deliveries</p>
            <h3 className="text-2xl font-black text-slate-900">{historyOrders.length + historyPackages.length}</h3>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-500 mb-1">Earnings</p>
            <h3 className="text-2xl font-black text-slate-900">
              ${(historyOrders.reduce((acc, curr) => acc + curr.deliveryFee, 0) + historyPackages.reduce((acc, curr) => acc + curr.price, 0)).toFixed(2)}
            </h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          
          <div className="flex border-b border-slate-100 overflow-x-auto">
            {[
              { id: 'AVAILABLE', label: `Available (${availableOrders.length + availablePackages.length})` },
              { id: 'ACTIVE', label: `Active (${activeOrders.length + activePackages.length})` },
              { id: 'HISTORY', label: `History (${historyOrders.length + historyPackages.length})` },
              { id: 'DOCUMENTS', label: 'Driver KYC & Docs' },
              { id: 'SUPPORT', label: 'Support & Help' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveOrderTab(tab.id as any)}
                className={`flex-1 min-w-[120px] py-4 px-3 font-black text-xs sm:text-sm transition-colors ${activeOrderTab === tab.id ? 'bg-[#0F172A] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 bg-slate-50">
            {activeOrderTab === 'AVAILABLE' && (
              <div className="space-y-4">
                {availableOrders.length === 0 && availablePackages.length === 0 && (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">No available jobs.</p>
                  </div>
                )}
                {availableOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Food Delivery</span>
                      <h4 className="font-bold text-slate-900">{order.restaurantName}</h4>
                      <p className="text-xs text-slate-500">{order.deliveryAddress?.address || order.deliveryAddress?.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600 mb-2">{order.currency}{order.deliveryFee.toFixed(2)}</p>
                      <button onClick={() => acceptOrder(order.id)} className="px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-colors">Accept</button>
                    </div>
                  </div>
                ))}
                {availablePackages.map(pkg => (
                  <div key={pkg.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-black bg-purple-100 text-purple-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Package • {pkg.packageType}</span>
                      <h4 className="font-bold text-slate-900">Pickup: {pkg.pickupAddress.city}</h4>
                      <p className="text-xs text-slate-500">Dropoff: {pkg.destinationAddress.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600 mb-2">{pkg.currency}{pkg.price.toFixed(2)}</p>
                      <button onClick={() => acceptPackage(pkg.id)} className="px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-colors">Accept</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeOrderTab === 'ACTIVE' && (
              <div className="space-y-4">
                {activeOrders.length === 0 && activePackages.length === 0 && (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">No active deliveries.</p>
                  </div>
                )}
                {/* Active Orders List */}
                {activeOrders.map(order => {
                  const proofUrl = deliveryProofs[order.id];
                  return (
                    <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Food Delivery • {order.status}</span>
                          <h4 className="font-bold text-slate-900">{order.restaurantName}</h4>
                        </div>
                        <span className="font-black text-emerald-600">{order.currency}{order.deliveryFee.toFixed(2)}</span>
                      </div>
                      
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex gap-3 items-start mb-4">
                          <MapPin className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Pickup</p>
                            <p className="font-medium text-slate-700">{order.restaurantName}</p>
                          </div>
                        </div>
                        <div className="flex gap-3 items-start">
                          <Navigation className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Dropoff</p>
                            <p className="font-medium text-slate-700">{order.customerName}</p>
                            <p className="text-sm text-slate-500">{order.deliveryAddress?.address || order.deliveryAddress?.city}</p>
                          </div>
                        </div>
                      </div>

                      {order.status === 'ON_THE_WAY' && (
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                              <Camera className="w-4 h-4 text-emerald-600" />
                              Proof of Delivery Photo
                            </span>
                            <label className="cursor-pointer px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{proofUrl ? 'Replace Proof' : 'Upload Photo'}</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  if (f) handleUploadDeliveryProof(order.id, 'order', f);
                                }}
                              />
                            </label>
                          </div>
                          {proofUploadTarget === order.id && (
                            <StorageUploadStatus
                              uploading
                              progress={proofUploadProgress}
                              label="Uploading delivery proof photo..."
                              error={proofUploadError}
                            />
                          )}
                          {proofUrl && (
                            <div className="flex items-center gap-3 pt-1">
                              <img src={proofUrl} alt="Delivery proof" className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" /> Proof photo attached
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        {order.status === 'RIDER_ASSIGNED' && <button onClick={() => updateOrderStatus(order.id, 'ON_THE_WAY')} className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-bold">Picked Up</button>}
                        {order.status === 'ON_THE_WAY' && <button onClick={() => updateOrderStatus(order.id, 'DELIVERED')} className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold">Mark Delivered (Proof)</button>}
                      </div>
                    </div>
                  );
                })}

                {/* Active Packages List */}
                {activePackages.map(pkg => {
                  const proofUrl = deliveryProofs[pkg.id];
                  return (
                    <div key={pkg.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-black bg-purple-100 text-purple-700 px-2 py-1 rounded-md uppercase mb-2 inline-block">Package • {pkg.status}</span>
                          <h4 className="font-bold text-slate-900">Tracking: {pkg.trackingNumber}</h4>
                        </div>
                        <span className="font-black text-emerald-600">{pkg.currency}{pkg.price.toFixed(2)}</span>
                      </div>
                      
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex gap-3 items-start mb-4">
                          <MapPin className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Pickup: {pkg.senderName}</p>
                            <p className="font-medium text-slate-700">{pkg.pickupAddress.city}</p>
                          </div>
                        </div>
                        <div className="flex gap-3 items-start">
                          <Navigation className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Dropoff: {pkg.recipientName}</p>
                            <p className="font-medium text-slate-700">{pkg.destinationAddress.city}</p>
                          </div>
                        </div>
                      </div>

                      {pkg.status === 'OUT_FOR_DELIVERY' && (
                        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                              <Camera className="w-4 h-4 text-emerald-600" />
                              Package Handover Photo
                            </span>
                            <label className="cursor-pointer px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5" />
                              <span>{proofUrl ? 'Replace Proof' : 'Upload Photo'}</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  if (f) handleUploadDeliveryProof(pkg.id, 'package', f);
                                }}
                              />
                            </label>
                          </div>
                          {proofUploadTarget === pkg.id && (
                            <StorageUploadStatus
                              uploading
                              progress={proofUploadProgress}
                              label="Uploading package delivery photo..."
                              error={proofUploadError}
                            />
                          )}
                          {proofUrl && (
                            <div className="flex items-center gap-3 pt-1">
                              <img src={proofUrl} alt="Package delivery proof" className="w-12 h-12 rounded-lg object-cover border border-slate-200" />
                              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" /> Proof photo attached
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="flex gap-2">
                        {pkg.status === 'RIDER_ASSIGNED' && <button onClick={() => updatePackageStatus(pkg.id, 'IN_TRANSIT')} className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-bold">Picked Up</button>}
                        {pkg.status === 'IN_TRANSIT' && <button onClick={() => updatePackageStatus(pkg.id, 'OUT_FOR_DELIVERY')} className="flex-1 py-3 bg-amber-500 text-white rounded-xl font-bold">Out For Delivery</button>}
                        {pkg.status === 'OUT_FOR_DELIVERY' && <button onClick={() => updatePackageStatus(pkg.id, 'DELIVERED')} className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold">Mark Delivered (Proof)</button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeOrderTab === 'HISTORY' && (
              <div className="space-y-4">
                {historyOrders.length === 0 && historyPackages.length === 0 && (
                  <div className="text-center py-10 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">No delivery history.</p>
                  </div>
                )}
                {historyOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center opacity-70">
                    <div>
                      <h4 className="font-bold text-slate-900">{order.restaurantName}</h4>
                      <p className="text-xs text-emerald-600 font-bold mt-1">Delivered</p>
                    </div>
                    <p className="font-black text-slate-900">{order.currency}{order.deliveryFee.toFixed(2)}</p>
                  </div>
                ))}
                {historyPackages.map(pkg => (
                  <div key={pkg.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex justify-between items-center opacity-70">
                    <div>
                      <h4 className="font-bold text-slate-900">Package ({pkg.trackingNumber})</h4>
                      <p className="text-xs text-emerald-600 font-bold mt-1">Delivered</p>
                    </div>
                    <p className="font-black text-slate-900">{pkg.currency}{pkg.price.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}

            {activeOrderTab === 'DOCUMENTS' && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        Driver Verification & Vehicle Documents
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Stored securely in private Supabase Storage (`verification-documents`) with expiring signed URLs.
                      </p>
                    </div>
                    {loadingDocs && (
                      <span className="text-xs font-bold text-slate-400">Syncing...</span>
                    )}
                  </div>

                  <StorageUploadStatus
                    uploading={Boolean(uploadingDocType)}
                    progress={docUploadProgress}
                    label="Uploading private verification document..."
                    error={docUploadError}
                    successMessage={docUploadSuccess}
                  />

                  <div className="space-y-3">
                    {DRIVER_KYC_SLOTS.map(slot => {
                      const stored = driverDocs.find(d => d.entityType === slot.key);
                      const isBusy = uploadingDocType === slot.key;
                      return (
                        <div key={slot.key} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                              <div>
                                <p className="text-xs font-black text-slate-900">{slot.title}</p>
                                <p className="text-[11px] text-slate-500">
                                  {stored ? `${stored.filename} • ${(stored.sizeBytes / 1024).toFixed(1)} KB` : 'Not uploaded yet'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <label className="cursor-pointer px-3.5 py-2 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors">
                                <Upload className="w-3.5 h-3.5" />
                                <span>{isBusy ? 'Uploading...' : (stored ? 'Replace' : 'Upload')}</span>
                                <input
                                  type="file"
                                  accept=".pdf,image/jpeg,image/png,image/webp"
                                  disabled={isBusy}
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    e.target.value = '';
                                    if (f) handleUploadDriverDoc(slot.key, f);
                                  }}
                                />
                              </label>
                              {stored && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDriverDoc(stored.fileId)}
                                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                                  title="Delete document"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>

                          {stored && (
                            <ProtectedFilePreview
                              fileUrl={stored.url}
                              filename={stored.filename}
                              label={slot.title}
                              compact
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeOrderTab === 'SUPPORT' && (
              <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <BusinessSupportHub
                  businessType="RIDER"
                  businessName={user?.displayName || 'Courier Partner'}
                />
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
};
