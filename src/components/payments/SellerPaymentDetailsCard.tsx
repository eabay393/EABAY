import React, { useState } from 'react';
import { Check, Copy, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  sanitizeSellerWhatsapp,
  type EnabledPaymentMethodEntry,
} from '../../lib/merchantPaymentService';
import { buildSafeWhatsAppUrl } from '../../lib/businessUrls';

interface SellerPaymentDetailsCardProps {
  merchantName: string;
  entry: EnabledPaymentMethodEntry;
  sellerWhatsapp?: string | null;
  whatsappPrefillText?: string;
}

const CopyFieldButton: React.FC<{ value: string; label?: string }> = ({ value, label }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 text-[11px] font-black transition-colors cursor-pointer shrink-0"
      title={`Copy ${label || 'value'}`}
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
};

export const SellerPaymentDetailsCard: React.FC<SellerPaymentDetailsCardProps> = ({
  merchantName,
  entry,
  sellerWhatsapp,
  whatsappPrefillText,
}) => {
  const cleanSellerWa = sanitizeSellerWhatsapp(sellerWhatsapp);
  const waUrl = cleanSellerWa
    ? buildSafeWhatsAppUrl(
        cleanSellerWa,
        whatsappPrefillText || `Hello ${merchantName}, I am paying for my EABAY order via ${entry.label}.`
      )
    : null;

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-emerald-200 shadow-2xs space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 block">
            Pay directly to {merchantName}
          </span>
          <h4 className="text-sm font-black text-slate-900">{entry.label}</h4>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-black">
          <ShieldCheck className="w-3.5 h-3.5" />
          Seller Account
        </span>
      </div>

      {entry.id === 'cash' ? (
        <div className="space-y-1.5 text-slate-700 font-medium">
          <p>
            Available options:{' '}
            <strong className="text-slate-900">
              {[
                entry.allowCollection ? 'Cash on Collection' : null,
                entry.allowDelivery ? 'Cash on Delivery' : null,
              ]
                .filter(Boolean)
                .join(' / ')}
            </strong>
          </p>
          {entry.instructions && (
            <p className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
              {entry.instructions}
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {entry.secondaryValue && (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-black uppercase text-slate-400 block">
                {entry.secondaryLabel || 'Provider'}
              </span>
              <strong className="text-sm font-black text-slate-900">{entry.secondaryValue}</strong>
            </div>
          )}

          {entry.tertiaryValue && (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-black uppercase text-slate-400 block">
                {entry.tertiaryLabel || 'Recipient'}
              </span>
              <strong className="text-sm font-black text-slate-900">{entry.tertiaryValue}</strong>
            </div>
          )}

          {entry.primaryValue && (
            <div className="sm:col-span-2 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase text-emerald-700 block">
                  {entry.primaryLabel || 'Account / Reference'}
                </span>
                <strong className="text-base font-mono font-black text-emerald-950 break-all">
                  {entry.primaryValue}
                </strong>
              </div>
              <CopyFieldButton value={entry.primaryValue} label={entry.primaryLabel} />
            </div>
          )}

          {entry.branchCode && (
            <div className="sm:col-span-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400 block">Branch Code</span>
                <strong className="font-mono font-black text-slate-900">{entry.branchCode}</strong>
              </div>
              <CopyFieldButton value={entry.branchCode} label="branch code" />
            </div>
          )}

          {entry.instructions && (
            <div className="sm:col-span-2 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-950 font-medium">
              <span className="text-[10px] font-black uppercase text-amber-800 block mb-0.5">
                Seller Payment Instructions
              </span>
              <p className="whitespace-pre-wrap">{entry.instructions}</p>
            </div>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        {waUrl ? (
          <>
            <div className="min-w-0">
              <span className="text-[10px] font-black uppercase text-slate-400 block">
                {merchantName} WhatsApp
              </span>
              <span className="font-mono font-bold text-slate-800">{cleanSellerWa}</span>
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white text-xs font-black transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Seller
            </a>
          </>
        ) : (
          <p className="text-[11px] font-medium text-slate-500">
            This seller has not added a WhatsApp number yet. Submit your payment reference below.
          </p>
        )}
      </div>
    </div>
  );
};
