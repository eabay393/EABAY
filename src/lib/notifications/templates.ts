import { NotificationType } from '../../types';

export interface TemplateDefinition {
  title: string;
  message: string;
  category: 'ORDERS' | 'PACKAGES' | 'PRINTING' | 'HOTELS' | 'JOBS' | 'SERVICES' | 'PAYMENTS' | 'SECURITY' | 'SYSTEM' | 'PROMOTIONS';
  emailSubject?: string;
  emailBody?: string;
  whatsappTemplate?: string;
  smsTemplate?: string;
  pushTemplate?: string;
}

export const NOTIFICATION_TEMPLATES: Record<NotificationType, TemplateDefinition> = {
  // Orders
  ORDER_CREATED: {
    title: 'Order Confirmed: #{{orderNumber}}',
    message: 'Your order has been placed with {{businessName}} for {{currency}} {{amount}}. We will alert you when preparation starts.',
    category: 'ORDERS',
    emailSubject: 'EABAY Order #{{orderNumber}} Confirmation',
    whatsappTemplate: 'Hello {{customerName}}, your order #{{orderNumber}} with {{businessName}} has been placed.',
    smsTemplate: 'EABAY: Order #{{orderNumber}} placed with {{businessName}}. Amount: {{currency}} {{amount}}.',
    pushTemplate: 'Order #{{orderNumber}} placed with {{businessName}}'
  },
  ORDER_ACCEPTED: {
    title: 'Order Accepted: #{{orderNumber}}',
    message: '{{businessName}} accepted your order and is reviewing preparation details.',
    category: 'ORDERS',
    pushTemplate: '{{businessName}} accepted order #{{orderNumber}}'
  },
  ORDER_PREPARING: {
    title: 'Kitchen Preparing Order #{{orderNumber}}',
    message: 'The kitchen at {{businessName}} is now preparing your delicious meal.',
    category: 'ORDERS',
    pushTemplate: 'Your meal #{{orderNumber}} is being prepared'
  },
  ORDER_READY: {
    title: 'Order Ready for Pickup: #{{orderNumber}}',
    message: 'Order #{{orderNumber}} is packaged and ready for courier pickup at {{businessName}}.',
    category: 'ORDERS'
  },
  RIDER_ASSIGNED: {
    title: 'Courier Assigned: #{{orderNumber}}',
    message: 'A nearby delivery rider has accepted your order and is heading to {{businessName}}.',
    category: 'ORDERS'
  },
  ORDER_PICKED_UP: {
    title: 'Order Picked Up: #{{orderNumber}}',
    message: 'The rider has picked up your order from {{businessName}}.',
    category: 'ORDERS'
  },
  ORDER_ON_THE_WAY: {
    title: 'Order on the Way: #{{orderNumber}}',
    message: 'Your order is currently en route to your delivery address in {{location}}.',
    category: 'ORDERS'
  },
  ORDER_DELIVERED: {
    title: 'Order Delivered: #{{orderNumber}}',
    message: 'Order #{{orderNumber}} has been delivered. Enjoy your meal and please rate your experience!',
    category: 'ORDERS'
  },
  ORDER_CANCELLED: {
    title: 'Order Cancelled: #{{orderNumber}}',
    message: 'Order #{{orderNumber}} has been cancelled. Any pending charges will be refunded.',
    category: 'ORDERS'
  },

  // Packages
  PACKAGE_CREATED: {
    title: 'Package Created: {{trackingNumber}}',
    message: 'New courier dispatch registered for recipient in {{location}}. Ready for pickup.',
    category: 'PACKAGES'
  },
  PACKAGE_PICKUP_SCHEDULED: {
    title: 'Pickup Scheduled: {{trackingNumber}}',
    message: 'Courier pickup scheduled for package {{trackingNumber}}.',
    category: 'PACKAGES'
  },
  PACKAGE_RIDER_ASSIGNED: {
    title: 'Rider Assigned: {{trackingNumber}}',
    message: 'Rider has accepted dispatch {{trackingNumber}} and is arriving at pickup location.',
    category: 'PACKAGES'
  },
  PACKAGE_PICKED_UP: {
    title: 'Package Picked Up: {{trackingNumber}}',
    message: 'Courier has collected package {{trackingNumber}} and verified sender details.',
    category: 'PACKAGES'
  },
  PACKAGE_IN_TRANSIT: {
    title: 'In Transit: {{trackingNumber}}',
    message: 'Package {{trackingNumber}} is moving through the regional courier network.',
    category: 'PACKAGES'
  },
  PACKAGE_OUT_FOR_DELIVERY: {
    title: 'Out for Delivery: {{trackingNumber}}',
    message: 'Package {{trackingNumber}} is on the final leg for delivery. Have your OTP PIN ready!',
    category: 'PACKAGES'
  },
  PACKAGE_DELIVERED: {
    title: 'Package Delivered: {{trackingNumber}}',
    message: 'Package {{trackingNumber}} successfully handed over and verified via proof of delivery.',
    category: 'PACKAGES'
  },
  PACKAGE_FAILED: {
    title: 'Delivery Attempt Failed: {{trackingNumber}}',
    message: 'Courier was unable to complete delivery for {{trackingNumber}}. Rescheduling in progress.',
    category: 'PACKAGES'
  },
  PACKAGE_CANCELLED: {
    title: 'Package Cancelled: {{trackingNumber}}',
    message: 'Shipment {{trackingNumber}} was cancelled by sender or system.',
    category: 'PACKAGES'
  },

  // Printing
  PRINTING_ORDER_CREATED: {
    title: 'Print Request Received: {{orderNumber}}',
    message: 'Your documents have been submitted to {{businessName}} for review.',
    category: 'PRINTING'
  },
  PRINTING_ORDER_ACCEPTED: {
    title: 'Print Order Accepted: {{orderNumber}}',
    message: '{{businessName}} accepted your printing job and verified document specs.',
    category: 'PRINTING'
  },
  PRINTING_PROCESSING: {
    title: 'Printing in Progress: {{orderNumber}}',
    message: 'Your documents are on the press at {{businessName}}.',
    category: 'PRINTING'
  },
  PRINTING_READY: {
    title: 'Print Order Ready: {{orderNumber}}',
    message: 'Your prints at {{businessName}} are finished and ready for pickup or dispatch.',
    category: 'PRINTING'
  },
  PRINTING_RIDER_ASSIGNED: {
    title: 'Print Courier Assigned: {{orderNumber}}',
    message: 'A rider is en route to collect your printed documents from {{businessName}}.',
    category: 'PRINTING'
  },
  PRINTING_DELIVERED: {
    title: 'Prints Delivered: {{orderNumber}}',
    message: 'Your printed materials have been delivered successfully.',
    category: 'PRINTING'
  },
  PRINTING_CANCELLED: {
    title: 'Print Order Cancelled: {{orderNumber}}',
    message: 'Print job #{{orderNumber}} was cancelled.',
    category: 'PRINTING'
  },

  // Hotel Bookings
  HOTEL_BOOKING_CREATED: {
    title: 'Booking Requested: {{entityId}}',
    message: 'Reservation request at {{businessName}} received for {{date}}.',
    category: 'HOTELS'
  },
  HOTEL_BOOKING_CONFIRMED: {
    title: 'Booking Confirmed: {{businessName}}',
    message: 'Your stay at {{businessName}} has been confirmed. Check-in starts at 14:00.',
    category: 'HOTELS'
  },
  HOTEL_CHECK_IN: {
    title: 'Welcome & Checked-In: {{businessName}}',
    message: 'Check-in completed. Enjoy your stay at {{businessName}}!',
    category: 'HOTELS'
  },
  HOTEL_CHECKED_OUT: {
    title: 'Check-out Complete: {{businessName}}',
    message: 'Thank you for staying at {{businessName}}. Your folio receipt is available.',
    category: 'HOTELS'
  },
  HOTEL_BOOKING_CANCELLED: {
    title: 'Booking Cancelled: {{businessName}}',
    message: 'Reservation #{{entityId}} at {{businessName}} was cancelled.',
    category: 'HOTELS'
  },

  // Jobs
  JOB_POSTED: {
    title: 'New Position: {{jobTitle}}',
    message: 'Your job posting for {{jobTitle}} at {{businessName}} is now live.',
    category: 'JOBS'
  },
  JOB_APPLICATION_RECEIVED: {
    title: 'New Application for {{jobTitle}}',
    message: '{{customerName}} applied for {{jobTitle}} at {{businessName}}.',
    category: 'JOBS'
  },
  JOB_APPLICATION_VIEWED: {
    title: 'Application Viewed: {{jobTitle}}',
    message: '{{businessName}} has reviewed your application for {{jobTitle}}.',
    category: 'JOBS'
  },
  JOB_SHORTLISTED: {
    title: 'You are Shortlisted! {{jobTitle}}',
    message: 'Great news! {{businessName}} shortlisted your profile for {{jobTitle}}.',
    category: 'JOBS'
  },
  JOB_INTERVIEW: {
    title: 'Interview Scheduled: {{jobTitle}}',
    message: '{{businessName}} requested an interview for {{jobTitle}}.',
    category: 'JOBS'
  },
  JOB_REJECTED: {
    title: 'Application Update: {{jobTitle}}',
    message: '{{businessName}} has filled the {{jobTitle}} role. Thank you for applying.',
    category: 'JOBS'
  },
  JOB_HIRED: {
    title: 'Offer Accepted / Hired! {{jobTitle}}',
    message: 'Congratulations! You have been marked as hired for {{jobTitle}} at {{businessName}}.',
    category: 'JOBS'
  },

  // Services
  SERVICE_REQUEST_CREATED: {
    title: 'Service Requested: {{serviceName}}',
    message: 'Your request for {{serviceName}} has been broadcast to certified providers.',
    category: 'SERVICES'
  },
  SERVICE_REQUEST_ACCEPTED: {
    title: 'Provider Accepted: {{serviceName}}',
    message: '{{businessName}} has accepted your service request for {{serviceName}}.',
    category: 'SERVICES'
  },
  SERVICE_BOOKING_CONFIRMED: {
    title: 'Service Confirmed: {{serviceName}}',
    message: 'Booking with {{businessName}} is confirmed for {{date}}.',
    category: 'SERVICES'
  },
  SERVICE_COMPLETED: {
    title: 'Service Completed: {{serviceName}}',
    message: '{{businessName}} marked {{serviceName}} as completed. Please confirm receipt.',
    category: 'SERVICES'
  },
  SERVICE_CANCELLED: {
    title: 'Service Cancelled: {{serviceName}}',
    message: 'The request for {{serviceName}} was cancelled.',
    category: 'SERVICES'
  },

  // Payments
  PAYMENT_REQUIRED: {
    title: 'Payment Required: {{currency}} {{amount}}',
    message: 'Please complete payment of {{currency}} {{amount}} for order #{{orderNumber}} to proceed.',
    category: 'PAYMENTS'
  },
  PAYMENT_SUBMITTED: {
    title: 'Payment Proof Submitted',
    message: 'Payment verification under review for transaction of {{currency}} {{amount}}.',
    category: 'PAYMENTS'
  },
  PAYMENT_VERIFIED: {
    title: 'Payment Verified: {{currency}} {{amount}}',
    message: 'Your payment of {{currency}} {{amount}} was successfully verified and credited.',
    category: 'PAYMENTS'
  },
  PAYMENT_REJECTED: {
    title: 'Payment Verification Issue',
    message: 'The submitted payment proof for {{currency}} {{amount}} could not be verified.',
    category: 'PAYMENTS'
  },
  REFUND_REQUIRED: {
    title: 'Refund Pending Approval',
    message: 'A refund of {{currency}} {{amount}} has been requested for review.',
    category: 'PAYMENTS'
  },
  REFUND_PROCESSED: {
    title: 'Refund Credited: {{currency}} {{amount}}',
    message: 'A refund of {{currency}} {{amount}} was processed to your original payment method.',
    category: 'PAYMENTS'
  },

  // Account & Security
  ACCOUNT_CREATED: {
    title: 'Welcome to EABAY!',
    message: 'Your account has been created. Start exploring food, shops, hotels, and courier services.',
    category: 'SECURITY'
  },
  ACCOUNT_VERIFIED: {
    title: 'Account Identity Verified',
    message: 'Your identity documents have been approved by the EABAY verification desk.',
    category: 'SECURITY'
  },
  PASSWORD_CHANGED: {
    title: 'Security Alert: Password Changed',
    message: 'Your password was recently modified. If this was not you, lock your account immediately.',
    category: 'SECURITY'
  },
  SECURITY_ALERT: {
    title: 'Security Notice',
    message: 'Unusual activity or permission update detected on your account.',
    category: 'SECURITY'
  },
  LOGIN_ALERT: {
    title: 'New Login Detected',
    message: 'A new session was initiated for your profile in {{location}}.',
    category: 'SECURITY'
  },

  // Business Status
  BUSINESS_APPLICATION_RECEIVED: {
    title: 'Business Application Received',
    message: 'We received your merchant application for {{businessName}}. Review is underway.',
    category: 'SYSTEM'
  },
  BUSINESS_APPROVED: {
    title: 'Business Approved: {{businessName}}',
    message: 'Congratulations! {{businessName}} is officially active on EABAY.',
    category: 'SYSTEM'
  },
  BUSINESS_REJECTED: {
    title: 'Business Application Update',
    message: 'Your merchant application for {{businessName}} requires additional compliance documents.',
    category: 'SYSTEM'
  },
  BUSINESS_SUSPENDED: {
    title: 'Account Suspended: {{businessName}}',
    message: 'Trading privileges for {{businessName}} are temporarily paused.',
    category: 'SYSTEM'
  },
  VERIFICATION_REQUIRED: {
    title: 'Compliance Action Required',
    message: 'Please upload updated registration or bank proof to keep your store active.',
    category: 'SYSTEM'
  },

  // General
  PROMOTION: {
    title: 'Exclusive Offer in {{location}}',
    message: 'Special savings and free delivery vouchers are available in your area today.',
    category: 'PROMOTIONS'
  },
  SYSTEM: {
    title: 'EABAY Platform Announcement',
    message: 'System upgrade and operational update from EABAY.',
    category: 'SYSTEM'
  },
  SUPPORT: {
    title: 'Support Ticket Update',
    message: 'Our support team has responded to your inquiry.',
    category: 'SYSTEM'
  },
  SUPPORT_TICKET_CREATED: {
    title: 'Support Ticket Received: #{{ticketNumber}}',
    message: 'Your ticket regarding "{{subject}}" has been received. Our team will respond shortly.',
    category: 'SYSTEM',
    emailSubject: 'EABAY Support: Ticket #{{ticketNumber}} Created',
    whatsappTemplate: 'Hello {{customerName}}, your ticket #{{ticketNumber}} has been logged with EABAY Customer Support.',
    smsTemplate: 'EABAY Support: Ticket #{{ticketNumber}} logged. Reference: {{subject}}.'
  },
  SUPPORT_TICKET_REPLY: {
    title: 'New Reply on Ticket: #{{ticketNumber}}',
    message: 'A support specialist has replied: "{{previewMessage}}"',
    category: 'SYSTEM',
    emailSubject: 'EABAY Support: Reply to Ticket #{{ticketNumber}}',
    whatsappTemplate: 'Hello {{customerName}}, you have a new reply on ticket #{{ticketNumber}}.',
    smsTemplate: 'EABAY: New reply on ticket #{{ticketNumber}}. Please check the Support Center.'
  },
  SUPPORT_TICKET_RESOLVED: {
    title: 'Support Ticket Resolved: #{{ticketNumber}}',
    message: 'Ticket #{{ticketNumber}} has been marked as resolved. Thank you for contacting EABAY Support.',
    category: 'SYSTEM',
    emailSubject: 'EABAY Support: Ticket #{{ticketNumber}} Resolved',
    whatsappTemplate: 'Hello {{customerName}}, ticket #{{ticketNumber}} has been resolved.',
    smsTemplate: 'EABAY Support: Ticket #{{ticketNumber}} has been resolved.'
  }
};

/**
 * Replace placeholders safely in text
 */
export function interpolatePlaceholders(template: string, placeholders: Record<string, string | number | undefined>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (_, key) => {
    const val = placeholders[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val);
    }
    // Clean default fallback for common placeholders
    if (key === 'currency') return '$';
    if (key === 'location') return 'your area';
    if (key === 'customerName') return 'Valued Customer';
    if (key === 'businessName') return 'EABAY Partner';
    return '';
  });
}
