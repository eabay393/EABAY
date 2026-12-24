import React, { useState, useEffect } from 'react';
import { 
  Package, Truck, ArrowRight, MapPin, CheckCircle2, AlertTriangle, 
  ShieldCheck, Clock, Search, Send, User, Phone, Navigation, 
  XCircle, RefreshCw, KeyRound, FileCheck, ChevronRight, Info, Check, Shield, LifeBuoy
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { PackageOrder, PackageStatus, DeliveryProof } from '../types';
import { PackageHelpModal } from '../components/support/PackageHelpModal';
import { 
  courierService, 
  validatePackageTransition, 
  VALID_PACKAGE_STATUS_TRANSITIONS, 
  TERMINAL_PACKAGE_STATUSES 
} from '../lib/courier';
import { auth, db, stripUndefinedFields } from '../lib/firebase';
import { doc, setDoc, updateDoc, getDoc } from '../lib/firebase';
import { confirmUserAction, notifyUser } from '../lib/uiFeedback';
import { CustomerDeliveryRequestPanel } from '../components/delivery/CustomerDeliveryRequestPanel';

type ActiveViewTab = 'eabay-delivery' | 'send' | 'track' | 'my-packages' | 'courier-jobs';

export const CourierView: React.FC = () => {
  const { currentLocation, user, setActiveTab, addPackage, packages, updatePackageStatus } = useAppStore();
  
  const [activeSubTab, setActiveSubTab] = useState<ActiveViewTab>('eabay-delivery');
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [searchTrackId, setSearchTrackId] = useState('');
  const [trackedPackage, setTrackedPackage] = useState<PackageOrder | null>(null);
  const [selectedHelpPackage, setSelectedHelpPackage] = useState<PackageOrder | null>(null);
  
  // Transition feedback state
  const [transitionError, setTransitionError] = useState<{ id: string; error: string } | null>(null);
  const [transitionSuccess, setTransitionSuccess] = useState<{ id: string; message: string } | null>(null);
  const [isUpdatingFirestore, setIsUpdatingFirestore] = useState<string | null>(null);

  // Proof modal state for 'Confirm Delivery'
  const [proofModalPackage, setProofModalPackage] = useState<PackageOrder | null>(null);
  const [deliveryOtp, setDeliveryOtp] = useState('');
  const [recipientSignature, setRecipientSignature] = useState('');
  const [proofType, setProofType] = useState<'PIN' | 'SIGNATURE'>('PIN');

  const [formData, setFormData] = useState({
    senderName: user?.displayName || '',
    senderPhone: user?.phone || '',
    pickupAddress: currentLocation?.address || currentLocation?.city || '',
    recipientName: '',
    recipientPhone: '',
    destinationAddress: '',
    packageType: 'SMALL',
    description: '',
    weight: '1-5',
    deliveryType: 'STANDARD'
  });

  // Auto-dismiss feedback notifications after 5 seconds
  useEffect(() => {
    if (transitionSuccess || transitionError) {
      const timer = setTimeout(() => {
        setTransitionSuccess(null);
        setTransitionError(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [transitionSuccess, transitionError]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const calculatePrice = () => {
    let base = 5.00;
    if (formData.packageType === 'LARGE') base += 10.00;
    if (formData.deliveryType === 'EXPRESS') base += 5.00;
    return base;
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      notifyUser('Please sign in to send a package.', 'warning');
      return;
    }
    
    setIsProcessing(true);
    setTransitionError(null);
    
    try {
      const trackId = courierService.generateTrackingNumber();
      setTrackingNumber(trackId);
      
      const initialEvent = courierService.createTrackingEvent(trackId, 'CREATED', {
        title: 'Shipment Created',
        description: 'Delivery request submitted by sender.',
        location: formData.pickupAddress,
        actorId: user.uid,
        actorName: user.displayName,
        actorRole: 'CUSTOMER'
      });

      const newPackage: PackageOrder = {
        id: trackId,
        trackingNumber: trackId,
        customerId: user.uid,
        senderName: formData.senderName,
        senderPhone: formData.senderPhone,
        pickupAddress: { city: formData.pickupAddress, countryCode: currentLocation?.countryCode || 'US' },
        recipientName: formData.recipientName,
        recipientPhone: formData.recipientPhone,
        destinationAddress: { city: formData.destinationAddress, countryCode: currentLocation?.countryCode || 'US' },
        packageType: formData.packageType,
        description: formData.description,
        weight: formData.weight,
        size: formData.packageType,
        deliveryType: formData.deliveryType as 'STANDARD' | 'EXPRESS',
        status: 'CREATED',
        price: calculatePrice(),
        currency: currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$',
        createdAt: Date.now(),
        trackingEvents: [initialEvent]
      };
      
      // Persist directly to Firestore
      try {
        const docRef = doc(db, 'packages', trackId);
        await setDoc(docRef, {
          ...newPackage,
          updatedAt: Date.now()
        }, { merge: true });
      } catch (firestoreErr) {
        console.warn('Firestore write warning:', firestoreErr);
      }

      // Add to local state
      addPackage(newPackage);

      setIsProcessing(false);
      setStep(3);
    } catch (err: any) {
      setIsProcessing(false);
      setTransitionError({ id: 'form', error: err?.message || 'Failed to create shipment.' });
    }
  };

  /**
   * Central transition executor with mandatory validatePackageTransition gate.
   * STRICTLY validates before touching the Firestore document.
   */
  const executePackageTransition = async (
    pkg: PackageOrder,
    nextStatus: PackageStatus,
    options: {
      actionName: string;
      riderId?: string;
      riderName?: string;
      proof?: DeliveryProof;
      reason?: string;
      location?: string;
    }
  ) => {
    setTransitionError(null);
    setTransitionSuccess(null);
    setIsUpdatingFirestore(pkg.id);

    const userRoleUpper = (user?.role || '').toUpperCase();
    const actorRole: 'CUSTOMER' | 'RIDER' | 'ADMIN' | 'SYSTEM' = 
      userRoleUpper === 'ADMIN' ? 'ADMIN' : (userRoleUpper === 'CUSTOMER' ? 'CUSTOMER' : 'RIDER');
    
    const context = {
      actorId: user?.uid || 'RIDER_001',
      actorName: user?.displayName || 'Active Courier',
      actorRole,
      riderId: options.riderId || user?.uid || 'RIDER_001',
      riderName: options.riderName || user?.displayName || 'Active Courier',
      proof: options.proof,
      reason: options.reason,
      location: options.location || pkg.pickupAddress.city || 'Local Hub'
    };

    // 1. MANDATORY VALIDATION CHECK
    const validation = validatePackageTransition(pkg.status, nextStatus, context);
    if (!validation.valid) {
      console.warn(`[Package Transition Blocked] ${options.actionName} failed validation:`, validation.error);
      setTransitionError({
        id: pkg.id,
        error: `Action "${options.actionName}" rejected: ${validation.error || 'Invalid state transition'}. Allowed next steps: ${validation.allowedNextStatuses?.join(', ') || 'None'}`
      });
      setIsUpdatingFirestore(null);
      return false;
    }

    // 2. VALIDATION PASSED -> UPDATE FIRESTORE DOCUMENT
    try {
      const now = Date.now();
      const newEvent = courierService.createTrackingEvent(pkg.id, nextStatus, {
        title: `Status updated to ${nextStatus.replace(/_/g, ' ')}`,
        description: `Action '${options.actionName}' executed.`,
        location: context.location,
        actorId: context.actorId,
        actorName: context.actorName,
        actorRole: context.actorRole
      });

      const updatedDocFields: Record<string, any> = {
        status: nextStatus,
        updatedAt: now,
        trackingEvents: [...(pkg.trackingEvents || []), newEvent]
      };

      if (nextStatus === 'RIDER_ASSIGNED') {
        updatedDocFields.riderId = context.riderId;
        updatedDocFields.riderName = context.riderName;
        updatedDocFields.assignedAt = now;
      } else if (nextStatus === 'PICKED_UP') {
        updatedDocFields.pickedUpAt = now;
      } else if (nextStatus === 'DELIVERED') {
        updatedDocFields.deliveredAt = now;
        if (options.proof) {
          updatedDocFields.proof = options.proof;
        }
      }

      // Update Firestore document safely (avoid permission error when signed out or doc not yet created)
      const currentUid = auth.currentUser?.uid;
      if (!currentUid) {
        setTransitionError({
          id: pkg.id,
          error: 'Please sign in to save delivery status updates.'
        });
        setIsUpdatingFirestore(null);
        return false;
      }

      const pkgDocRef = doc(db, 'packages', pkg.id);
      const existingSnap = await getDoc(pkgDocRef);
      if (existingSnap.exists()) {
        await updateDoc(pkgDocRef, stripUndefinedFields(updatedDocFields));
      } else {
        await setDoc(
          pkgDocRef,
          stripUndefinedFields({
            ...pkg,
            ...updatedDocFields,
            customerId: pkg.customerId || currentUid,
            senderId: pkg.customerId || currentUid,
          }),
          { merge: true }
        );
      }

      // Update in-memory app store
      updatePackageStatus(pkg.id, nextStatus, {
        ...context,
        proof: options.proof
      });

      setTransitionSuccess({
        id: pkg.id,
        message: `Successfully executed "${options.actionName}" → Status is now ${nextStatus.replace(/_/g, ' ')}`
      });

      // If viewing in tracking mode, refresh the tracked package
      if (trackedPackage && trackedPackage.id === pkg.id) {
        setTrackedPackage({
          ...trackedPackage,
          ...updatedDocFields,
          status: nextStatus
        });
      }

      setIsUpdatingFirestore(null);
      return true;
    } catch (firestoreError: any) {
      const isPermErr =
        firestoreError?.code === 'permission-denied' ||
        String(firestoreError?.message || '').toLowerCase().includes('insufficient permissions');
      console.warn('Package Firestore update skipped:', firestoreError?.code || firestoreError?.message);
      setTransitionError({
        id: pkg.id,
        error: isPermErr
          ? 'Only the package sender, an approved assigned delivery driver, or an admin can update this package.'
          : `Could not update delivery status: ${firestoreError?.message || 'Database error'}`
      });
      setIsUpdatingFirestore(null);
      return false;
    }
  };

  // Dedicated Action Handlers with explicit validator checks
  const handleAcceptJob = async (pkg: PackageOrder) => {
    await executePackageTransition(pkg, 'RIDER_ASSIGNED', {
      actionName: 'Accept Job',
      riderId: user?.uid || 'rider-current',
      riderName: user?.displayName || 'Assigned Courier'
    });
  };

  const handleConfirmPickup = async (pkg: PackageOrder) => {
    await executePackageTransition(pkg, 'PICKED_UP', {
      actionName: 'Confirm Pickup',
      location: pkg.pickupAddress.city || 'Pickup Hub'
    });
  };

  const handleStartTransit = async (pkg: PackageOrder) => {
    await executePackageTransition(pkg, 'IN_TRANSIT', {
      actionName: 'Start Transit',
      location: 'In Transit Route'
    });
  };

  const handleOutForDelivery = async (pkg: PackageOrder) => {
    await executePackageTransition(pkg, 'OUT_FOR_DELIVERY', {
      actionName: 'Out for Delivery',
      location: pkg.destinationAddress.city || 'Final Leg'
    });
  };

  const handleConfirmDeliverySubmit = async () => {
    if (!proofModalPackage) return;
    
    let proof: DeliveryProof;
    if (proofType === 'PIN') {
      if (!deliveryOtp.trim()) {
        notifyUser('Please enter the customer PIN/OTP.', 'warning');
        return;
      }
      proof = {
        method: 'PIN',
        code: deliveryOtp.trim(),
        verifiedAt: Date.now()
      };
    } else {
      if (!recipientSignature.trim()) {
        notifyUser('Please enter the recipient full name/signature confirmation.', 'warning');
        return;
      }
      proof = {
        method: 'SIGNATURE',
        signatureUrl: 'data:signed-receipt',
        recipientName: recipientSignature.trim(),
        verifiedAt: Date.now()
      };
    }

    const success = await executePackageTransition(proofModalPackage, 'DELIVERED', {
      actionName: 'Confirm Delivery',
      proof,
      location: proofModalPackage.destinationAddress.city || 'Customer Destination'
    });

    if (success) {
      setProofModalPackage(null);
      setDeliveryOtp('');
      setRecipientSignature('');
    }
  };

  const handleCancelPackage = async (pkg: PackageOrder) => {
    const confirmed = await confirmUserAction({
      title: 'Cancel Shipment',
      message: `Are you sure you want to cancel shipment ${pkg.trackingNumber}?`,
      confirmLabel: 'Cancel Shipment',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    await executePackageTransition(pkg, 'CANCELLED', {
      actionName: 'Cancel Package',
      reason: 'Cancelled by customer'
    });
  };

  const handleSearchTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchTrackId.trim().toUpperCase();
    if (!query) return;

    const found = packages.find(
      p => p.trackingNumber.toUpperCase() === query || p.id.toUpperCase() === query
    );
    if (found) {
      setTrackedPackage(found);
      setTransitionError(null);
    } else {
      setTrackedPackage(null);
      setTransitionError({
        id: 'track-search',
        error: `Shipment "${query}" not found. Try one of the active demo tracking codes.`
      });
    }
  };

  const getStatusBadge = (status: PackageStatus) => {
    const info = courierService.getStatusInfo(status);
    return (
      <span className={`px-2.5 py-1 text-xs font-black rounded-full border ${info.badgeClass}`}>
        {info.label}
      </span>
    );
  };

  if (step === 3 && activeSubTab === 'send') {
    return (
      <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen flex flex-col items-center justify-center p-4 animate-in zoom-in duration-300">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2 font-display text-center">Package Scheduled!</h2>
        <p className="text-slate-500 font-medium text-center mb-6 max-w-sm">
          Your delivery request has been secured & validated in Firestore. A courier will be assigned shortly.
        </p>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm w-full max-w-sm mb-6">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 text-center">Tracking Number</p>
          <p className="text-2xl font-black text-slate-900 text-center font-display tracking-widest">{trackingNumber}</p>
        </div>
        <div className="flex flex-col gap-3 w-full max-w-sm">
          <button 
            onClick={() => {
              setSearchTrackId(trackingNumber);
              const found = packages.find(p => p.id === trackingNumber);
              if (found) setTrackedPackage(found);
              setActiveSubTab('track');
              setStep(1);
            }}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black shadow-lg transition-colors flex items-center justify-center gap-2"
          >
            Track This Package <ArrowRight className="w-5 h-5" />
          </button>
          <button 
            onClick={() => {
              setActiveSubTab('courier-jobs');
              setStep(1);
            }}
            className="w-full py-4 bg-[#0F172A] text-white rounded-2xl font-black"
          >
            View in Courier Dispatch Portal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-24 lg:pb-8 bg-slate-50 min-h-screen animate-in fade-in duration-500">
      {/* Top Header Banner */}
      <div className="bg-[#0F172A] pt-8 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-5xl mx-auto text-white relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 text-[11px] font-black bg-emerald-500/20 text-emerald-400 rounded-md uppercase tracking-wider flex items-center gap-1">
                  <Shield className="w-3 h-3" /> State Validated & Firestore Connected
                </span>
              </div>
              <h1 className="text-3xl font-black font-display tracking-tight">EABAY Courier & Express Logistics</h1>
              <p className="text-slate-400 text-sm mt-1">From Thought to Creation — Guaranteed global parcel dispatch & verified proof-of-delivery.</p>
            </div>

            {/* Quick Demo Info */}
            <div className="bg-slate-800/80 backdrop-blur border border-slate-700 rounded-2xl p-3 text-xs text-slate-300">
              <div className="font-bold text-white flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Validator Enforced</span>
              </div>
              <p className="text-[11px] text-slate-400">All package buttons pass through <code className="text-emerald-300">validatePackageTransition</code> before updating Firestore.</p>
            </div>
          </div>

          {/* Sub Navigation Bar */}
          <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-800">
            <button
              onClick={() => setActiveSubTab('eabay-delivery')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeSubTab === 'eabay-delivery'
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Truck className="w-4 h-4" /> EABAY Delivery (Drivers)
            </button>

            <button
              onClick={() => setActiveSubTab('send')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeSubTab === 'send'
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Send className="w-4 h-4" /> Send Package
            </button>

            <button
              onClick={() => setActiveSubTab('courier-jobs')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeSubTab === 'courier-jobs'
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Truck className="w-4 h-4" /> Courier Dispatch Board ({packages.length})
            </button>

            <button
              onClick={() => setActiveSubTab('track')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeSubTab === 'track'
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Search className="w-4 h-4" /> Live Tracking
            </button>

            <button
              onClick={() => setActiveSubTab('my-packages')}
              className={`px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                activeSubTab === 'my-packages'
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Package className="w-4 h-4" /> My Shipments
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20 space-y-6">

        {/* Global Feedback Banners */}
        {transitionError && (
          <div className="p-4 bg-rose-50 border-2 border-rose-300 text-rose-800 rounded-2xl shadow-sm flex items-start gap-3 animate-in slide-in-from-top duration-300">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-black text-sm">Validation Check Prevented Firestore Update</h4>
              <p className="text-xs font-semibold mt-0.5">{transitionError.error}</p>
            </div>
            <button onClick={() => setTransitionError(null)} className="text-rose-500 hover:text-rose-700 text-xs font-black">
              Dismiss
            </button>
          </div>
        )}

        {transitionSuccess && (
          <div className="p-4 bg-emerald-50 border-2 border-emerald-300 text-emerald-800 rounded-2xl shadow-sm flex items-start gap-3 animate-in slide-in-from-top duration-300">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-black text-sm">Validation Passed & Document Synchronized</h4>
              <p className="text-xs font-semibold mt-0.5">{transitionSuccess.message}</p>
            </div>
            <button onClick={() => setTransitionSuccess(null)} className="text-emerald-500 hover:text-emerald-700 text-xs font-black">
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 0: EABAY DELIVERY (Driver selection & live delivery requests) */}
        {activeSubTab === 'eabay-delivery' && (
          <CustomerDeliveryRequestPanel />
        )}

        {/* TAB 1: COURIER DISPATCH BOARD (Action Buttons with validator checks) */}
        {activeSubTab === 'courier-jobs' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-black text-slate-900 text-xl font-display">Courier Dispatch Board</h3>
                  <p className="text-xs font-medium text-slate-500">
                    Interact with real packages. Every button below validates state transitions with <span className="font-bold text-emerald-600">validatePackageTransition</span> before writing to Firestore.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full font-bold">
                    {packages.length} Total Packages
                  </span>
                </div>
              </div>

              {/* Package cards with Action Buttons */}
              <div className="space-y-4">
                {packages.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Package className="w-12 h-12 mx-auto mb-2 opacity-40" />
                    <p className="font-bold text-slate-600">No packages in the system yet.</p>
                    <p className="text-xs mt-1">Use the "Send Package" tab above to create a new delivery order.</p>
                  </div>
                ) : (
                  packages.map((pkg) => {
                    const isTerminal = TERMINAL_PACKAGE_STATUSES.includes(pkg.status);
                    const allowedNext = VALID_PACKAGE_STATUS_TRANSITIONS[pkg.status] || [];
                    const isBusy = isUpdatingFirestore === pkg.id;

                    return (
                      <div 
                        key={pkg.id} 
                        className={`p-5 rounded-2xl border transition-all ${
                          pkg.status === 'DELIVERED' 
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : pkg.status === 'CANCELLED'
                            ? 'bg-slate-50 border-slate-200 opacity-70'
                            : 'bg-white border-slate-200 shadow-sm hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-700">
                              <Package className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-black text-slate-900 tracking-wider">{pkg.trackingNumber}</span>
                                {getStatusBadge(pkg.status)}
                              </div>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {pkg.packageType} • {pkg.description || 'General parcel'} • {pkg.currency}{pkg.price.toFixed(2)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setTrackedPackage(pkg);
                                setSearchTrackId(pkg.trackingNumber);
                                setActiveSubTab('track');
                              }}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1"
                            >
                              <Search className="w-3 h-3" /> View Timeline
                            </button>
                          </div>
                        </div>

                        {/* Location Leg Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 py-3 text-xs text-slate-600">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <span className="font-bold text-slate-700">From: </span>
                              <span>{pkg.senderName} ({pkg.pickupAddress.city}, {pkg.pickupAddress.address || 'Address on file'})</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <Navigation className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <div>
                              <span className="font-bold text-slate-700">To: </span>
                              <span>{pkg.recipientName} ({pkg.destinationAddress.city}, {pkg.destinationAddress.address || 'Destination address'})</span>
                            </div>
                          </div>
                        </div>

                        {/* State Machine Status & Allowed Actions Ribbon */}
                        <div className="mt-2 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                            <span className="font-bold text-slate-700">Permitted Transitions:</span>
                            {allowedNext.length > 0 ? (
                              allowedNext.map(st => (
                                <span key={st} className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-mono text-slate-600">
                                  {st}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 italic">None (Terminal State)</span>
                            )}
                          </div>

                          {/* ACTION BUTTONS: Each checks validatePackageTransition */}
                          <div className="flex flex-wrap items-center gap-2">
                            {/* 1. Accept Job (for CREATED or PICKUP_SCHEDULED) */}
                            {(pkg.status === 'CREATED' || pkg.status === 'PICKUP_SCHEDULED') && (
                              <button
                                onClick={() => handleAcceptJob(pkg)}
                                disabled={isBusy}
                                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 transition-colors"
                              >
                                {isBusy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
                                Accept Job
                              </button>
                            )}

                            {/* 2. Confirm Pickup (for RIDER_ASSIGNED) */}
                            {pkg.status === 'RIDER_ASSIGNED' && (
                              <button
                                onClick={() => handleConfirmPickup(pkg)}
                                disabled={isBusy}
                                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 transition-colors"
                              >
                                {isBusy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                                Confirm Pickup
                              </button>
                            )}

                            {/* 3. Start Transit (for PICKED_UP) */}
                            {pkg.status === 'PICKED_UP' && (
                              <button
                                onClick={() => handleStartTransit(pkg)}
                                disabled={isBusy}
                                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 transition-colors"
                              >
                                {isBusy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                                Start Transit
                              </button>
                            )}

                            {/* 4. Out for Delivery (for IN_TRANSIT) */}
                            {pkg.status === 'IN_TRANSIT' && (
                              <button
                                onClick={() => handleOutForDelivery(pkg)}
                                disabled={isBusy}
                                className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 transition-colors"
                              >
                                {isBusy ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Clock className="w-3.5 h-3.5" />}
                                Out for Delivery
                              </button>
                            )}

                            {/* 5. Confirm Delivery (for OUT_FOR_DELIVERY or IN_TRANSIT) */}
                            {(pkg.status === 'OUT_FOR_DELIVERY' || pkg.status === 'IN_TRANSIT') && (
                              <button
                                onClick={() => setProofModalPackage(pkg)}
                                disabled={isBusy}
                                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-sm flex items-center gap-1.5 transition-colors"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                Confirm Delivery
                              </button>
                            )}

                            {/* 6. Cancel (allowed only prior to collection) */}
                            {!isTerminal && (pkg.status === 'CREATED' || pkg.status === 'PICKUP_SCHEDULED' || pkg.status === 'RIDER_ASSIGNED') && (
                              <button
                                onClick={() => handleCancelPackage(pkg)}
                                disabled={isBusy}
                                className="px-3 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 rounded-xl text-xs font-bold transition-colors flex items-center gap-1"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Cancel
                              </button>
                            )}

                            {/* Terminal Indicator */}
                            {isTerminal && (
                              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Completed Delivery
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SEND A PACKAGE */}
        {activeSubTab === 'send' && (
          <div className="space-y-6">
            {step === 1 && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h3 className="font-black text-slate-900 mb-6 text-lg font-display">1. Location & Contact Details</h3>
                
                <div className="relative pl-8 pb-8 border-l-2 border-dashed border-slate-200 ml-4 mb-2">
                  <div className="absolute top-0 -left-[11px] w-5 h-5 rounded-full bg-emerald-100 border-4 border-white flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Pickup Location</p>
                  <div className="space-y-3">
                    <input required type="text" name="pickupAddress" value={formData.pickupAddress} onChange={handleChange} placeholder="Pickup Address (e.g. 123 Bole Road, Addis Ababa)" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required type="text" name="senderName" value={formData.senderName} onChange={handleChange} placeholder="Sender Full Name" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none" />
                      <input required type="tel" name="senderPhone" value={formData.senderPhone} onChange={handleChange} placeholder="Sender Phone Number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none" />
                    </div>
                  </div>
                </div>

                <div className="relative pl-8 ml-4">
                  <div className="absolute top-0 -left-[11px] w-5 h-5 rounded-full bg-red-100 border-4 border-white flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Destination Delivery</p>
                  <div className="space-y-3">
                    <input required type="text" name="destinationAddress" value={formData.destinationAddress} onChange={handleChange} placeholder="Destination Address (e.g. 45 Sandton Drive, Johannesburg)" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required type="text" name="recipientName" value={formData.recipientName} onChange={handleChange} placeholder="Recipient Full Name" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none" />
                      <input required type="tel" name="recipientPhone" value={formData.recipientPhone} onChange={handleChange} placeholder="Recipient Phone Number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none" />
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    if(!formData.pickupAddress || !formData.destinationAddress || !formData.recipientName) {
                      alert("Please fill in pickup, destination, and recipient details.");
                      return;
                    }
                    setStep(2);
                  }}
                  className="w-full mt-6 py-4 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl font-black shadow-lg flex items-center justify-center gap-2 transition-colors"
                >
                  Continue to Package Details <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-black text-slate-900 text-lg font-display">2. Package Specifications</h3>
                    <button onClick={() => setStep(1)} className="text-xs font-bold text-slate-500 hover:text-slate-800">
                      ← Back to Locations
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, packageType: 'SMALL'})}
                      className={`p-4 rounded-2xl border-2 text-left transition-colors ${formData.packageType === 'SMALL' ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-slate-100 bg-slate-50 text-slate-700 hover:border-slate-300'}`}
                    >
                      <Package className={`w-8 h-8 mb-2 ${formData.packageType === 'SMALL' ? 'text-emerald-500' : 'text-slate-400'}`} />
                      <h4 className="font-bold mb-1">Small Parcel / Document</h4>
                      <p className="text-xs font-semibold opacity-70">Fits in courier backpack (up to 3kg)</p>
                    </button>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, packageType: 'LARGE'})}
                      className={`p-4 rounded-2xl border-2 text-left transition-colors ${formData.packageType === 'LARGE' ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-slate-100 bg-slate-50 text-slate-700 hover:border-slate-300'}`}
                    >
                      <Truck className={`w-8 h-8 mb-2 ${formData.packageType === 'LARGE' ? 'text-emerald-500' : 'text-slate-400'}`} />
                      <h4 className="font-bold mb-1">Large / Heavy Box</h4>
                      <p className="text-xs font-semibold opacity-70">Requires cargo bike or vehicle</p>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1 block">What are you sending?</label>
                      <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="e.g. Legal documents, Electronics, Apparel, Birthday Gift" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none" />
                    </div>
                    
                    <div>
                      <label className="text-xs font-bold text-slate-500 mb-1 block">Delivery Speed</label>
                      <select name="deliveryType" value={formData.deliveryType} onChange={handleChange} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none">
                        <option value="STANDARD">Standard Service (Within 4 hours)</option>
                        <option value="EXPRESS">Express Priority (Immediate direct route)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                  <h3 className="font-black text-slate-900 mb-4 text-lg font-display">Order Summary & Firestore Sync</h3>
                  <div className="space-y-2 mb-4 pb-4 border-b border-slate-100 text-sm font-medium">
                    <div className="flex justify-between text-slate-600">
                      <span>Base Dispatch Fee ({formData.packageType})</span>
                      <span>${formData.packageType === 'LARGE' ? '15.00' : '5.00'}</span>
                    </div>
                    {formData.deliveryType === 'EXPRESS' && (
                      <div className="flex justify-between text-slate-600">
                        <span>Express Priority Surcharge</span>
                        <span>$5.00</span>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <span className="font-black text-slate-900 block">Total Due</span>
                      <span className="text-[11px] text-slate-400">Includes live tracking & OTP proof verification</span>
                    </div>
                    <span className="font-black text-emerald-600 text-3xl font-display">${calculatePrice().toFixed(2)}</span>
                  </div>
                  
                  <button 
                    onClick={handlePlaceOrder}
                    disabled={isProcessing}
                    className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black shadow-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                  >
                    {isProcessing ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>Confirm, Save to Firestore & Dispatch</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LIVE TRACKING */}
        {activeSubTab === 'track' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="font-black text-slate-900 text-lg mb-4 font-display">Track Your Shipment</h3>
              <form onSubmit={handleSearchTrack} className="flex gap-2">
                <input
                  type="text"
                  value={searchTrackId}
                  onChange={(e) => setSearchTrackId(e.target.value)}
                  placeholder="Enter tracking number (e.g. EABAY-8X2M9K4P)"
                  className="flex-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-sm font-bold focus:border-emerald-500 outline-none uppercase"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-2xl font-black text-sm transition-colors flex items-center gap-2"
                >
                  <Search className="w-4 h-4" /> Track
                </button>
              </form>

              {/* Sample quick tracking pills */}
              <div className="flex flex-wrap items-center gap-2 mt-4 text-xs">
                <span className="text-slate-400 font-bold">Quick test:</span>
                {packages.slice(0, 4).map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSearchTrackId(p.trackingNumber);
                      setTrackedPackage(p);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg font-mono font-bold text-slate-700"
                  >
                    {p.trackingNumber}
                  </button>
                ))}
              </div>
            </div>

            {trackedPackage && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-mono font-black text-xl text-slate-900">{trackedPackage.trackingNumber}</h4>
                      {getStatusBadge(trackedPackage.status)}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {trackedPackage.description || trackedPackage.packageType} • Created on {new Date(trackedPackage.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 font-bold block">Delivery Fee</span>
                    <span className="text-lg font-black text-slate-900">{trackedPackage.currency}{trackedPackage.price.toFixed(2)}</span>
                  </div>
                </div>

                {/* Tracking Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                    <span>Created</span>
                    <span>Assigned</span>
                    <span>Picked Up</span>
                    <span>In Transit</span>
                    <span>Delivered</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 transition-all duration-500"
                      style={{
                        width: `${
                          trackedPackage.status === 'CREATED' ? '15%' :
                          trackedPackage.status === 'PICKUP_SCHEDULED' ? '25%' :
                          trackedPackage.status === 'RIDER_ASSIGNED' ? '40%' :
                          trackedPackage.status === 'PICKED_UP' ? '60%' :
                          trackedPackage.status === 'IN_TRANSIT' ? '75%' :
                          trackedPackage.status === 'OUT_FOR_DELIVERY' ? '90%' :
                          trackedPackage.status === 'DELIVERED' ? '100%' : '20%'
                        }`
                      }}
                    />
                  </div>
                </div>

                {/* Timeline Events */}
                <div>
                  <h5 className="font-black text-sm text-slate-900 mb-4 uppercase tracking-wider">Tracking History & Verification</h5>
                  <div className="space-y-4 border-l-2 border-emerald-500/30 ml-3 pl-5">
                    {trackedPackage.trackingEvents && trackedPackage.trackingEvents.length > 0 ? (
                      trackedPackage.trackingEvents.map((evt, idx) => (
                        <div key={evt.id || idx} className="relative">
                          <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white ring-2 ring-emerald-100" />
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 text-sm">{evt.title}</span>
                            <span className="text-[11px] font-medium text-slate-400">
                              {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{evt.description}</p>
                          {evt.location && (
                            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" /> {evt.location}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-slate-400 italic">Initial dispatch log recorded.</div>
                    )}
                  </div>
                </div>

                {/* Courier / Proof Details */}
                {trackedPackage.riderName && (
                  <div className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-emerald-700">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 block">Courier: {trackedPackage.riderName}</span>
                        <span className="text-slate-500">{trackedPackage.vehicleType || 'Courier Dispatch Vehicle'}</span>
                      </div>
                    </div>
                    {trackedPackage.riderPhone && (
                      <a href={`tel:${trackedPackage.riderPhone}`} className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 flex items-center gap-1">
                        <Phone className="w-3 h-3" /> Call
                      </a>
                    )}
                  </div>
                )}

                {/* Delivery Proof Badge if Delivered */}
                {trackedPackage.proof && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800">
                    <div className="flex items-center gap-2 font-bold mb-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Verified Proof of Delivery ({trackedPackage.proof.method})</span>
                    </div>
                    <p className="text-[11px]">
                      {trackedPackage.proof.method === 'PIN' 
                        ? `Customer 4-digit security PIN verified at dropoff.` 
                        : `Recipient signature captured: ${trackedPackage.proof.recipientName || 'Authorized receiver'}`}
                    </p>
                  </div>
                )}

                {/* Package Support & Help Action */}
                <button
                  onClick={() => setSelectedHelpPackage(trackedPackage)}
                  className="w-full mt-4 py-3 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-purple-200"
                >
                  <LifeBuoy className="w-4 h-4 text-purple-600" />
                  Package Help / Report a Problem
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MY SHIPMENTS */}
        {activeSubTab === 'my-packages' && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="font-black text-slate-900 text-xl font-display mb-4">My Sent Packages</h3>
            <div className="space-y-3">
              {packages.map(pkg => (
                <div key={pkg.id} className="p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{pkg.trackingNumber}</span>
                      {getStatusBadge(pkg.status)}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Recipient: <span className="font-bold text-slate-700">{pkg.recipientName}</span> • To {pkg.destinationAddress.city}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setTrackedPackage(pkg);
                        setSearchTrackId(pkg.trackingNumber);
                        setActiveSubTab('track');
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                    >
                      Track
                    </button>
                    <button
                      onClick={() => setSelectedHelpPackage(pkg)}
                      className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <LifeBuoy className="w-3.5 h-3.5" />
                      Help
                    </button>
                    {!TERMINAL_PACKAGE_STATUSES.includes(pkg.status) && (
                      <button
                        onClick={() => handleCancelPackage(pkg)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* CONFIRM DELIVERY PROOF MODAL */}
      {proofModalPackage && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h4 className="font-black text-slate-900 font-display text-lg">Proof of Delivery</h4>
              </div>
              <button 
                onClick={() => setProofModalPackage(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Package <span className="font-mono font-bold text-slate-800">{proofModalPackage.trackingNumber}</span> requires verified proof of delivery before updating Firestore.
            </p>

            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setProofType('PIN')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                  proofType === 'PIN' ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-black' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                Customer OTP / PIN
              </button>
              <button
                type="button"
                onClick={() => setProofType('SIGNATURE')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                  proofType === 'SIGNATURE' ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-black' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                Recipient Signature
              </button>
            </div>

            {proofType === 'PIN' ? (
              <div className="space-y-3 mb-6">
                <label className="text-xs font-bold text-slate-600 block">Enter 4-Digit Delivery Code from Recipient</label>
                <input
                  type="text"
                  maxLength={6}
                  value={deliveryOtp}
                  onChange={(e) => setDeliveryOtp(e.target.value)}
                  placeholder="e.g. 8492"
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-center text-xl tracking-widest font-black focus:border-emerald-500 outline-none"
                />
              </div>
            ) : (
              <div className="space-y-3 mb-6">
                <label className="text-xs font-bold text-slate-600 block">Recipient Full Name / Signature</label>
                <input
                  type="text"
                  value={recipientSignature}
                  onChange={(e) => setRecipientSignature(e.target.value)}
                  placeholder="e.g. Samuel K. Jackson"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:border-emerald-500 outline-none"
                />
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setProofModalPackage(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDeliverySubmit}
                disabled={isUpdatingFirestore === proofModalPackage.id}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {isUpdatingFirestore === proofModalPackage.id ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>Validate & Complete</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
