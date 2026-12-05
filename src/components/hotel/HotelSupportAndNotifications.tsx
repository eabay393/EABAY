import React, { useState } from 'react';
import {
  Bell,
  HelpCircle,
  PhoneCall,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  FileQuestion,
  ChevronDown
} from 'lucide-react';
import { BusinessSupportHub } from '../support/BusinessSupportHub';

interface HotelSupportAndNotificationsProps {
  view: 'notifications' | 'support';
}

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  type: 'booking' | 'payment' | 'review' | 'system';
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'New Reservation Received',
    desc: 'Guest Sarah Jenkins booked Presidential Penthouse Suite (Oct 15 - Oct 18).',
    time: '10 minutes ago',
    read: false,
    type: 'booking'
  },
  {
    id: 'notif-2',
    title: 'Bank Transfer Payment Verified',
    desc: 'Payment for booking #HTL-BK-1002 was verified and credited to your earnings.',
    time: '2 hours ago',
    read: false,
    type: 'payment'
  },
  {
    id: 'notif-3',
    title: '5-Star Guest Review Posted',
    desc: 'Michael Zhang posted a 5.0 rating: "Exceptional hospitality and breathtaking views!"',
    time: '1 day ago',
    read: true,
    type: 'review'
  },
  {
    id: 'notif-4',
    title: 'Scheduled Maintenance Reminder',
    desc: 'You have blocked dates for Penthouse maintenance starting Oct 20.',
    time: '2 days ago',
    read: true,
    type: 'system'
  }
];

const FAQS = [
  {
    q: 'How does real-time room availability work on EABAY?',
    a: 'When a traveler selects dates, our real-time engine checks physical room unit capacity minus active reservations and your blocked maintenance dates. Overlapping bookings automatically reduce available room counts to zero to prevent double booking.'
  },
  {
    q: 'When are guest stay payouts settled to our property account?',
    a: 'EABAY operates a standard bi-weekly or monthly automated payout cycle. Once a guest completes their check-in and stay verification, funds are disbursed directly to your registered bank account.'
  },
  {
    q: 'Can we offer special discounts for longer stays?',
    a: 'Yes, navigate to the Promotions & Deals tab in your dashboard to configure promo codes, percentage discounts, and minimum night stay requirements.'
  },
  {
    q: 'What should we do if a guest requests a date modification?',
    a: 'You can review and coordinate modification requests under the Reservations management tab or contact the guest directly via their verified phone or WhatsApp.'
  }
];

export const HotelSupportAndNotifications: React.FC<HotelSupportAndNotificationsProps> = ({ view }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketSubmitted, setTicketSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) return;
    setTicketSubmitted(true);
    setTicketSubject('');
    setTicketMessage('');
    setTimeout(() => setTicketSubmitted(false), 5000);
  };

  return (
    <div className="space-y-6">
      {/* 1. NOTIFICATIONS */}
      {view === 'notifications' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900 font-display">Property Notifications</h2>
              <p className="text-xs text-slate-500 mt-1">
                Stay updated on incoming reservations, guest check-ins, reviews, and system alerts.
              </p>
            </div>
            <button
              onClick={handleMarkAllRead}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 self-start sm:self-auto"
            >
              Mark All as Read
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                  !n.read ? 'bg-blue-50/40' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                      n.type === 'booking'
                        ? 'bg-blue-100 text-blue-600'
                        : n.type === 'payment'
                        ? 'bg-emerald-100 text-emerald-600'
                        : n.type === 'review'
                        ? 'bg-amber-100 text-amber-600'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-slate-900 text-sm">{n.title}</h4>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.desc}</p>
                    <span className="text-[10px] text-slate-400 font-medium mt-1 block">{n.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SUPPORT & HELPDESK */}
      {view === 'support' && (
        <BusinessSupportHub
          businessType="HOTEL"
          businessName="Hotel Partner"
        />
      )}
    </div>
  );
};
