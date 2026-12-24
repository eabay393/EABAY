import React, { useEffect, useState } from 'react';
import { Truck, MessageSquare, CheckCircle2, RefreshCw } from 'lucide-react';
import type { Order } from '../../types';
import {
  createDeliveryRequest,
  fetchDeliveryRequestByOrderId,
  listApprovedAvailableDrivers,
  type DeliveryRequest,
  type DriverPublicProfile,
} from '../../lib/deliveryService';
import { DELIVERY_STATUS_META, getVehicleLabel } from '../../lib/deliveryStatus';
import { buildSafeWhatsAppUrl } from '../../lib/businessUrls';

interface Props {
  order: Order;
  source: 'RESTAURANT' | 'SHOP';
  merchantId: string;
  merchantOwnerId: string;
  merchantName: string;
  merchantPickupAddress: string;
  merchantWhatsapp?: string;
}

export const MerchantDeliveryDispatchCard: React.FC<Props> = ({
  order,
  source,
  merchantId,
  merchantOwnerId,
  merchantName,
  merchantPickupAddress,
  merchantWhatsapp,
}) => {
  const [request, setRequest] = useState<DeliveryRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [drivers, setDrivers] = useState<DriverPublicProfile[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<'OWN' | 'PARTNER'>('OWN');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadState = async () => {
    setLoading(true);
    const [existing, avail] = await Promise.all([
      fetchDeliveryRequestByOrderId(order.id),
      listApprovedAvailableDrivers(source),
    ]);
    setRequest(existing);
    setDrivers(avail);
    if (existing) setDeliveryMode('PARTNER');
    setLoading(false);
  };

  useEffect(() => {
    void loadState();
  }, [order.id, source]);

  const handleRequestPartner = async () => {
    setBusy(true);
    setMessage(null);
    const dropoff =
      order.deliveryAddress?.address ||
      order.deliveryAddress?.addressLine1 ||
      order.deliveryAddress?.city ||
      'Customer Address';
    const itemDesc =
      order.items?.map((it) => `${it.quantity}x ${it.menuItem?.name || it.product?.name || 'Item'}`).join(', ') ||
      `Order #${order.orderNumber}`;

    const res = await createDeliveryRequest({
      source,
      requesterName: merchantName,
      requesterWhatsapp: merchantWhatsapp,
      customerId: order.customerId,
      customerName: order.customerName,
      customerWhatsapp: order.customerPhone || '',
      merchantId,
      merchantOwnerId,
      merchantName,
      orderId: order.id,
      orderNumber: order.orderNumber,
      pickupAddress: merchantPickupAddress || merchantName,
      dropoffAddress: dropoff,
      recipientName: order.customerName || 'Customer',
      recipientWhatsapp: order.customerPhone || merchantWhatsapp || '',
      itemDescription: itemDesc,
      estimatedFee: Number(order.deliveryFee) || 35,
      currency: order.currency || 'R',
      preferredDriverId: selectedDriverId || undefined,
    });

    setBusy(false);
    if (!res.success || !res.request) {
      setMessage(res.error || 'Could not request delivery partner.');
      return;
    }
    setRequest(res.request);
    setMessage('EABAY Delivery Partner request submitted.');
  };

  if (loading) {
    return (
      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-400 font-bold">
        Checking delivery dispatch status...
      </div>
    );
  }

  if (request) {
    const statusMeta = DELIVERY_STATUS_META[request.status] || DELIVERY_STATUS_META.WAITING_FOR_DRIVER;
    const driverWa = buildSafeWhatsAppUrl(
      request.driverWhatsapp,
      `Hello ${request.driverName || 'Driver'}, regarding ${merchantName} order #${order.orderNumber}.`
    );

    return (
      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-black text-emerald-950 flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-emerald-600" />
            EABAY Delivery Partner Dispatch (#{request.requestNumber})
          </span>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${statusMeta.badgeClass}`}>
              {statusMeta.label}
            </span>
            <button
              type="button"
              onClick={() => void loadState()}
              className="p-1 rounded-lg hover:bg-emerald-100 text-emerald-700 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {request.driverName ? (
          <div className="bg-white rounded-xl p-3 border border-emerald-200/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                {request.driverPhotoUrl ? (
                  <img src={request.driverPhotoUrl} alt={request.driverName} className="w-full h-full object-cover" />
                ) : (
                  <Truck className="w-4 h-4 text-emerald-600" />
                )}
              </div>
              <div>
                <p className="font-black text-slate-900">{request.driverName}</p>
                <p className="text-[11px] text-slate-500">
                  {getVehicleLabel(request.driverVehicleType)} {request.driverVehicleReg ? `• ${request.driverVehicleReg}` : ''}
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
        ) : (
          <p className="text-[11px] font-bold text-amber-800">
            Waiting for an approved EABAY delivery partner to accept this order.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-black text-slate-800 flex items-center gap-1.5">
          <Truck className="w-4 h-4 text-slate-600" />
          Fulfillment Delivery Choice
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setDeliveryMode('OWN')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
              deliveryMode === 'OWN' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Own Delivery
          </button>
          <button
            type="button"
            onClick={() => setDeliveryMode('PARTNER')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer ${
              deliveryMode === 'PARTNER' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            Request EABAY Driver
          </button>
        </div>
      </div>

      {deliveryMode === 'PARTNER' && (
        <div className="space-y-2 pt-1">
          <select
            value={selectedDriverId}
            onChange={(e) => setSelectedDriverId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800"
          >
            <option value="">Broadcast to all available approved drivers ({drivers.length})</option>
            {drivers.map((d) => (
              <option key={d.uid} value={d.uid}>
                {d.fullName} — {getVehicleLabel(d.vehicleType)} ({d.city})
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleRequestPartner()}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-xs cursor-pointer"
          >
            {busy ? 'Dispatching Request...' : 'Request EABAY Delivery Partner'}
          </button>
          {message && (
            <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {message}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
