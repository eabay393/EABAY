import React, { useState } from 'react';
import { ShieldCheck, Bell, HelpCircle, Settings, Upload, CheckCircle2, AlertCircle, FileText, Send, MessageCircle } from 'lucide-react';
import { Restaurant } from '../../types';
import { BusinessSupportHub } from '../support/BusinessSupportHub';

interface Props {
  restaurant: Restaurant;
  mode: 'verification' | 'notifications' | 'support' | 'settings';
  onUpdateRestaurant?: (updates: Partial<Restaurant>) => void;
}

export const RestaurantComplianceSupport: React.FC<Props> = ({
  restaurant,
  mode,
  onUpdateRestaurant
}) => {
  // Support state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSent, setTicketSent] = useState(false);

  // Settings state
  const [autoAcceptOrders, setAutoAcceptOrders] = useState(false);
  const [busyMode, setBusyMode] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);

  const handleSendTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setTicketSent(true);
    setTimeout(() => {
      setTicketSubject('');
      setTicketMessage('');
      setTicketSent(false);
      alert("Your support request has been submitted to your EABAY Restaurant Account Manager.");
    }, 1500);
  };

  const verificationDocs = [
    { title: 'Business Registration / Commercial License', status: 'VERIFIED', key: 'businessReg' },
    { title: 'Food Hygiene & Health Safety Certificate', status: 'VERIFIED', key: 'hygiene' },
    { title: 'Owner National ID / Passport', status: 'VERIFIED', key: 'nationalId' },
    { title: 'Proof of Physical Address (Utility Bill / Lease)', status: 'VERIFIED', key: 'addressProof' },
    { title: 'Tax Identification Number (TIN) / VAT Certificate', status: 'VERIFIED', key: 'tin' },
  ];

  return (
    <div className="space-y-6">
      {/* Dynamic Header */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
        <h2 className="text-xl font-black text-slate-900 leading-tight">
          {mode === 'verification' && 'Compliance & Verification Documents'}
          {mode === 'notifications' && 'Notification Preferences'}
          {mode === 'support' && 'Partner Support & Help Center'}
          {mode === 'settings' && 'Store Automation & Kitchen Settings'}
        </h2>
        <p className="text-xs font-bold text-slate-500">
          {mode === 'verification' && 'Official business registration, licenses, and hygiene credentials'}
          {mode === 'notifications' && 'Configure alerts for new orders, customer chats, and payment receipts'}
          {mode === 'support' && 'Get 24/7 dedicated assistance from the EABAY merchant operations desk'}
          {mode === 'settings' && 'Automatic order dispatching, busy mode delays, and general system toggles'}
        </p>
      </div>

      {mode === 'verification' && (
        <div className="space-y-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center gap-3 text-emerald-900">
            <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <h3 className="font-black text-sm">Verified EABAY Restaurant Merchant</h3>
              <p className="text-xs text-emerald-700 font-medium">All essential licenses are active. You are cleared to process food orders across your country.</p>
            </div>
          </div>

          <div className="grid gap-3">
            {verificationDocs.map(doc => (
              <div key={doc.key} className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-xs">{doc.title}</h4>
                    <span className="text-[11px] text-slate-400 font-medium">Updated on platform file</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-black flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Approved
                  </span>
                  <button 
                    onClick={() => alert("Document re-upload opened.")}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                  >
                    Replace
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === 'notifications' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-slate-900">Alert Channels</h3>
          <div className="space-y-3 divide-y divide-slate-100">
            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Loud Audio Kitchen Chime</span>
                <span className="text-[11px] text-slate-500">Play continuous alert sound until incoming order is acknowledged</span>
              </div>
              <input
                type="checkbox"
                checked={soundAlerts}
                onChange={(e) => setSoundAlerts(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">SMS Notifications</span>
                <span className="text-[11px] text-slate-500">Send text message to official phone when new order arrives</span>
              </div>
              <input
                type="checkbox"
                checked={smsAlerts}
                onChange={(e) => setSmsAlerts(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Daily Email Sales Digest</span>
                <span className="text-[11px] text-slate-500">Receive morning summary of orders and revenue</span>
              </div>
              <input
                type="checkbox"
                checked={emailDigest}
                onChange={(e) => setEmailDigest(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>
          </div>
        </div>
      )}

      {mode === 'support' && (
        <BusinessSupportHub
          businessType="RESTAURANT"
          businessName={restaurant.name}
        />
      )}

      {mode === 'settings' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-black text-slate-900">Kitchen Operations Automation</h3>
          <div className="space-y-3 divide-y divide-slate-100">
            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Auto-Accept Orders</span>
                <span className="text-[11px] text-slate-500">Automatically move incoming orders to Accepted status without manual click</span>
              </div>
              <input
                type="checkbox"
                checked={autoAcceptOrders}
                onChange={(e) => setAutoAcceptOrders(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between pt-3 cursor-pointer">
              <div>
                <span className="font-black text-xs text-slate-900 block">Rush / Busy Kitchen Mode (+15 min)</span>
                <span className="text-[11px] text-slate-500">Automatically adds 15 minutes to all customer delivery and pickup estimates</span>
              </div>
              <input
                type="checkbox"
                checked={busyMode}
                onChange={(e) => setBusyMode(e.target.checked)}
                className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
