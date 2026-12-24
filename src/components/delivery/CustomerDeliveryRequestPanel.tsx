import React, { useEffect, useState } from 'react';
import {
  Truck, MapPin, Navigation, MessageSquare, CheckCircle2, RefreshCw, AlertCircle
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { auth } from '../../lib/firebase';
import {
  cancelDeliveryRequest,
  createDeliveryRequest,
  listApprovedAvailableDrivers,
  listDeliveryRequestsForCustomer,
  type DeliveryRequest,
  type DriverPublicProfile,
} from '../../lib/deliveryService';
import { DELIVERY_STATUS_META, getVehicleLabel } from '../../lib/deliveryStatus';
import { buildSafeWhatsAppUrl } from '../../lib/businessUrls';

export const CustomerDeliveryRequestPanel: React.FC = () => {
  const { user, currentLocation, setActiveTab } = useAppStore();
  const uid = auth.currentUser?.uid || user?.uid || '';
  const currency =
    currentLocation?.countryCode === 'ZA' ? 'R' : currentLocation?.countryCode === 'GB' ? '£' : '$';

  const [drivers, setDrivers] = useState<DriverPublicProfile[]>([]);
  const [myRequests, setMyRequests] = useState<DeliveryRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [pickupAddress, setPickupAddress] = useState(currentLocation?.address || currentLocation?.city || '');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientWhatsapp, setRecipientWhatsapp] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [estimatedFee, setEstimatedFee] = useState('50');
  const [selectedDriverId, setSelectedDriverId] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [avail, reqs] = await Promise.all([
      listApprovedAvailableDrivers('CUSTOMER'),
      uid ? listDeliveryRequestsForCustomer(uid) : Promise.resolve([]),
    ]);
    setDrivers(avail);
    setMyRequests(reqs);
    setLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, [uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) {
      setFeedback({ type: 'error', text: 'Please sign in to request an EABAY delivery driver.' });
      return;
    }
    setSubmitting(true);
    setFeedback(null);

    const res = await createDeliveryRequest({
      source: 'CUSTOMER',
      requesterName: user?.displayName || auth.currentUser?.displayName || 'Customer',
      requesterWhatsapp: user?.phone || '',
      customerId: uid,
      customerName: user?.displayName || 'Customer',
      customerWhatsapp: user?.phone || '',
      pickupAddress,
      dropoffAddress,
      recipientName,
      recipientWhatsapp,
      itemDescription,
      estimatedFee: Number(estimatedFee) || 0,
      currency,
      preferredDriverId: selectedDriverId || undefined,
    });

    setSubmitting(false);
    if (!res.success || !res.request) {
      setFeedback({ type: 'error', text: res.error || 'Could not submit delivery request.' });
      return;
    }

    setFeedback({
      type: 'success',
      text: `Delivery request #${res.request.requestNumber} submitted! Drivers have been notified.`,
    });
    setDropoffAddress('');
    setRecipientName('');
    setRecipientWhatsapp('');
    setItemDescription('');
    setSelectedDriverId('');
    await loadData();
  };

  return (
    <div className="space-y-6">
      {/* Become a Driver Banner */}
      <div className="bg-white rounded-3xl border border-emerald-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-600" />
            Earn as an EABAY Delivery Partner
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Register with your existing account to deliver for EABAY businesses only, or for all customers. Admin approval required.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('rider_dashboard')}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-black cursor-pointer transition-colors"
        >
          Open Driver Registration &amp; Dashboard
        </button>
      </div>

      {/* Request Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-slate-900">Request an EABAY Delivery Driver</h3>
            <p className="text-xs text-slate-500">Choose an approved available driver or broadcast to all eligible drivers.</p>
          </div>
          <button
            type="button"
            onClick={() => void loadData()}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            title="Refresh drivers and requests"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-bold text-slate-600 block mb-1">Pickup Address *</label>
            <input
              type="text"
              required
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Street address, suburb, city"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Delivery / Dropoff Address *</label>
            <input
              type="text"
              required
              value={dropoffAddress}
              onChange={(e) => setDropoffAddress(e.target.value)}
              placeholder="Destination street address, city"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Recipient Full Name *</label>
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Person receiving the item"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Recipient WhatsApp Number *</label>
            <input
              type="tel"
              required
              value={recipientWhatsapp}
              onChange={(e) => setRecipientWhatsapp(e.target.value)}
              placeholder="e.g. +27 82 000 0000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Item Description *</label>
            <input
              type="text"
              required
              value={itemDescription}
              onChange={(e) => setItemDescription(e.target.value)}
              placeholder="Documents, box, clothing, groceries..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="font-bold text-slate-600 block mb-1">Delivery Fee Offer ({currency}) *</label>
            <input
              type="number"
              min="0"
              step="1"
              required
              value={estimatedFee}
              onChange={(e) => setEstimatedFee(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Driver Picker */}
        <div className="space-y-2 text-xs">
          <label className="font-bold text-slate-600 block">
            Choose an Available Approved Driver ({drivers.length} online)
          </label>
          <select
            value={selectedDriverId}
            onChange={(e) => setSelectedDriverId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-900 outline-none focus:border-emerald-500"
          >
            <option value="">Open request — notify all available approved independent drivers</option>
            {drivers.map((d) => (
              <option key={d.uid} value={d.uid}>
                {d.fullName} — {getVehicleLabel(d.vehicleType)} • {d.city} ({d.completedDeliveries || 0} deliveries)
              </option>
            ))}
          </select>
        </div>

        {feedback && (
          <div
            className={`p-3 rounded-2xl text-xs font-bold flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-sm cursor-pointer transition-colors"
        >
          {submitting ? 'Submitting Delivery Request...' : 'Submit EABAY Delivery Request'}
        </button>
      </form>

      {/* Customer's Active & Past Delivery Requests */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-black text-slate-900">My Delivery Requests ({myRequests.length})</h3>
        {myRequests.length === 0 ? (
          <p className="text-xs text-slate-500 font-medium">No delivery requests submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {myRequests.map((req) => {
              const meta = DELIVERY_STATUS_META[req.status] || DELIVERY_STATUS_META.WAITING_FOR_DRIVER;
              const driverWa = buildSafeWhatsAppUrl(
                req.driverWhatsapp,
                `Hello ${req.driverName || 'Driver'}, regarding my EABAY delivery #${req.requestNumber}.`
              );
              return (
                <div key={req.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-xs text-slate-900">#{req.requestNumber}</span>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black uppercase ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <span className="font-black text-emerald-700 text-sm">
                      {req.currency}{Number(req.estimatedFee || 0).toFixed(2)}
                    </span>
                  </div>

                  {/* Progress bar */}
                  {req.status !== 'CANCELLED' && (
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${meta.progressPct}%` }} />
                    </div>
                  )}

                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-500" /> {req.pickupAddress}</p>
                    <p className="flex items-center gap-1.5"><Navigation className="w-3.5 h-3.5 text-emerald-500" /> {req.dropoffAddress} ({req.recipientName})</p>
                  </div>

                  {req.driverName && (
                    <div className="bg-white rounded-xl p-3 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                          {req.driverPhotoUrl ? (
                            <img src={req.driverPhotoUrl} alt={req.driverName} className="w-full h-full object-cover" />
                          ) : (
                            <Truck className="w-4 h-4 text-emerald-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">{req.driverName}</p>
                          <p className="text-[11px] text-slate-500">
                            {getVehicleLabel(req.driverVehicleType)} {req.driverVehicleReg ? `• ${req.driverVehicleReg}` : ''}
                          </p>
                        </div>
                      </div>
                      {driverWa && (
                        <a
                          href={driverWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-[11px] font-black flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Driver
                        </a>
                      )}
                    </div>
                  )}

                  {req.status === 'WAITING_FOR_DRIVER' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await cancelDeliveryRequest(req.id, 'Cancelled by customer');
                        await loadData();
                      }}
                      className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Cancel Request
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
