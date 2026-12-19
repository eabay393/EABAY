import { 
  EabayNotification, 
  NotificationType, 
  NotificationPreferences, 
  NotificationDeliveryLog,
  NotificationProviderConfig,
  UserRole,
  ChannelDeliveryResult
} from '../../types';
import { 
  NOTIFICATION_TEMPLATES, 
  interpolatePlaceholders 
} from './templates';
import { 
  emailProvider, 
  whatsAppProvider, 
  smsProvider, 
  pushNotificationProvider,
  DEFAULT_PROVIDER_CONFIG,
  buildWhatsAppDirectUrl,
  buildMailtoUrl
} from './providers';
import { auth, db } from '../firebase';
import { collection, doc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, query, where, orderBy, limit, writeBatch } from 'firebase/firestore';

export interface CreateNotificationParams {
  userId: string;
  role?: UserRole;
  type: NotificationType;
  customTitle?: string;
  customMessage?: string;
  placeholders?: Record<string, string | number | undefined>;
  relatedEntityType: EabayNotification['relatedEntityType'];
  relatedEntityId: string;
  actionUrl?: string;
  priority?: EabayNotification['priority'];
  idempotencyKey?: string;
  locationContext?: {
    city?: string;
    countryCode?: string;
    country?: string;
  };
  contactInfo?: {
    email?: string;
    phone?: string;
    whatsapp?: string;
    businessName?: string;
  };
}

// Default initial preferences for any user
export const DEFAULT_PREFERENCES: Omit<NotificationPreferences, 'userId' | 'updatedAt'> = {
  channels: {
    inApp: true,
    email: true,
    whatsapp: true,
    sms: false,
    push: true,
  },
  categories: {
    orders: true,
    packages: true,
    printing: true,
    hotelBookings: true,
    jobAlerts: true,
    serviceUpdates: true,
    paymentUpdates: true,
    promotions: true,
    securityAlerts: true, // Permanent
    systemAlerts: true,   // Permanent
  }
};

// Demo seeded notifications for immediate interactive verification
export const INITIAL_NOTIFICATIONS: EabayNotification[] = [
  {
    id: 'notif-demo-1',
    userId: 'current-user',
    role: 'customer',
    type: 'ORDER_ON_THE_WAY',
    title: 'Order on the Way: #ORD-7892',
    message: 'Your food order from Burger & Co. is currently en route to your location. Rider Sipho is 5 mins away.',
    relatedEntityType: 'ORDER',
    relatedEntityId: 'ORD-7892',
    actionUrl: '/orders/ORD-7892',
    priority: 'HIGH',
    read: false,
    createdAt: Date.now() - 1000 * 60 * 12, // 12 mins ago
    updatedAt: Date.now() - 1000 * 60 * 12,
    locationContext: { city: 'Johannesburg', countryCode: 'ZA' },
    contactActions: {
      businessName: 'Burger & Co.',
      whatsappUrl: 'https://wa.me/27101234567?text=Hi%2C%20regarding%20my%20order%20ORD-7892',
      phoneUrl: 'tel:+27101234567'
    },
    deliveryStatus: {
      inApp: { channel: 'in_app', status: 'SENT', timestamp: Date.now() - 1000 * 60 * 12 },
      whatsapp: { channel: 'whatsapp', status: 'OPEN_WHATSAPP', actionUrl: 'https://wa.me/27101234567?text=Hi', timestamp: Date.now() - 1000 * 60 * 12 },
      email: { channel: 'email', status: 'DEMO_EMAIL', detail: 'Demo Email notification logged.', timestamp: Date.now() - 1000 * 60 * 12 }
    }
  },
  {
    id: 'notif-demo-2',
    userId: 'current-user',
    role: 'customer',
    type: 'PACKAGE_OUT_FOR_DELIVERY',
    title: 'Out for Delivery: PKG-829104',
    message: 'Package PKG-829104 is on the delivery vehicle. Please have your 4-digit security PIN ready for courier verification.',
    relatedEntityType: 'PACKAGE',
    relatedEntityId: 'PKG-829104',
    actionUrl: '/track/package/PKG-829104',
    priority: 'URGENT',
    read: false,
    createdAt: Date.now() - 1000 * 60 * 45, // 45 mins ago
    updatedAt: Date.now() - 1000 * 60 * 45,
    locationContext: { city: 'Cape Town', countryCode: 'ZA' },
    contactActions: {
      businessName: 'EABAY Courier Express',
      supportWhatsappUrl: 'https://wa.me/27109876543?text=Inquiry%20PKG-829104'
    },
    deliveryStatus: {
      inApp: { channel: 'in_app', status: 'SENT', timestamp: Date.now() - 1000 * 60 * 45 },
      sms: { channel: 'sms', status: 'DEMO_SMS', detail: 'Demo SMS: OTP PIN required upon handover.', timestamp: Date.now() - 1000 * 60 * 45 }
    }
  },
  {
    id: 'notif-demo-3',
    userId: 'current-user',
    role: 'customer',
    type: 'PRINTING_READY',
    title: 'Print Order Ready: PR-102',
    message: 'Your documents at QuickPrint City Center have finished printing and binding. Available for collection.',
    relatedEntityType: 'PRINTING',
    relatedEntityId: 'PR-102',
    actionUrl: '/printing/orders/PR-102',
    priority: 'NORMAL',
    read: true,
    createdAt: Date.now() - 1000 * 60 * 180, // 3 hours ago
    updatedAt: Date.now() - 1000 * 60 * 180,
    contactActions: {
      businessName: 'QuickPrint City Center',
      phoneUrl: 'tel:+27115551234'
    },
    deliveryStatus: {
      inApp: { channel: 'in_app', status: 'SENT', timestamp: Date.now() - 1000 * 60 * 180 }
    }
  },
  {
    id: 'notif-demo-4',
    userId: 'current-user',
    role: 'customer',
    type: 'PAYMENT_VERIFIED',
    title: 'Payment Verified: R 345.00',
    message: 'Your electronic payment was matched and confirmed. Merchant receipt issued.',
    relatedEntityType: 'PAYMENT',
    relatedEntityId: 'PAY-4412',
    actionUrl: '/payments/PAY-4412',
    priority: 'NORMAL',
    read: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24, // Yesterday
    updatedAt: Date.now() - 1000 * 60 * 60 * 24,
    deliveryStatus: {
      inApp: { channel: 'in_app', status: 'SENT', timestamp: Date.now() - 1000 * 60 * 60 * 24 }
    }
  }
];

class NotificationService {
  private notifications: EabayNotification[] = [...INITIAL_NOTIFICATIONS];
  private preferencesMap: Map<string, NotificationPreferences> = new Map();
  private deliveryLogs: NotificationDeliveryLog[] = [];
  private providerConfig: NotificationProviderConfig = { ...DEFAULT_PROVIDER_CONFIG };
  private processedIdempotencyKeys: Map<string, number> = new Map(); // key -> timestamp

  constructor() {
    this.cleanExpiredIdempotencyKeys();
  }

  private cleanExpiredIdempotencyKeys() {
    const now = Date.now();
    for (const [key, timestamp] of this.processedIdempotencyKeys.entries()) {
      // 10 minute idempotency window
      if (now - timestamp > 10 * 60 * 1000) {
        this.processedIdempotencyKeys.delete(key);
      }
    }
  }

  /**
   * Get user preferences or fallback to default
   */
  public getPreferences(userId: string): NotificationPreferences {
    if (!this.preferencesMap.has(userId)) {
      this.preferencesMap.set(userId, {
        userId,
        channels: { ...DEFAULT_PREFERENCES.channels },
        categories: { ...DEFAULT_PREFERENCES.categories },
        updatedAt: Date.now()
      });
    }
    return this.preferencesMap.get(userId)!;
  }

  /**
   * Update notification preferences
   */
  public async updatePreferences(userId: string, updates: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    const current = this.getPreferences(userId);
    const updated: NotificationPreferences = {
      ...current,
      ...updates,
      channels: {
        ...current.channels,
        ...(updates.channels || {})
      },
      categories: {
        ...current.categories,
        ...(updates.categories || {}),
        // Security and system notifications cannot be disabled
        securityAlerts: true,
        systemAlerts: true
      },
      updatedAt: Date.now()
    };

    this.preferencesMap.set(userId, updated);

    // Persist to Firestore if available
    try {
      if (db) {
        const prefRef = doc(db, 'notificationPreferences', userId);
        await setDoc(prefRef, updated, { merge: true });
      }
    } catch (e) {
      console.warn('Could not persist notification preferences to Firestore', e);
    }

    return updated;
  }

  /**
   * Create and dispatch a notification
   */
  public async createNotification(params: CreateNotificationParams): Promise<EabayNotification | null> {
    return this.dispatchNotification(params);
  }

  /**
   * Convenience alias for createNotification
   */
  public async notify(params: CreateNotificationParams): Promise<EabayNotification | null> {
    return this.dispatchNotification(params);
  }

  private async dispatchNotification(params: CreateNotificationParams): Promise<EabayNotification | null> {
    // 1. Idempotency Check
    if (params.idempotencyKey) {
      if (this.processedIdempotencyKeys.has(params.idempotencyKey)) {
        console.log(`[NotificationService] Duplicate event ignored (idempotency key: ${params.idempotencyKey})`);
        return null;
      }
      this.processedIdempotencyKeys.set(params.idempotencyKey, Date.now());
    }

    const template = NOTIFICATION_TEMPLATES[params.type] || NOTIFICATION_TEMPLATES['SYSTEM'];
    const placeholders = params.placeholders || {};

    const title = params.customTitle || interpolatePlaceholders(template.title, placeholders);
    const message = params.customMessage || interpolatePlaceholders(template.message, placeholders);

    // 2. Preferences Check
    const userPrefs = this.getPreferences(params.userId);
    const categoryKeyMap: Record<string, keyof NotificationPreferences['categories']> = {
      ORDERS: 'orders',
      PACKAGES: 'packages',
      PRINTING: 'printing',
      HOTELS: 'hotelBookings',
      JOBS: 'jobAlerts',
      SERVICES: 'serviceUpdates',
      PAYMENTS: 'paymentUpdates',
      SECURITY: 'securityAlerts',
      SYSTEM: 'systemAlerts',
      PROMOTIONS: 'promotions'
    };

    const prefCategoryKey = categoryKeyMap[template.category] || 'systemAlerts';
    if (!userPrefs.categories[prefCategoryKey] && prefCategoryKey !== 'securityAlerts' && prefCategoryKey !== 'systemAlerts') {
      console.log(`[NotificationService] Notification skipped: User opted out of category ${prefCategoryKey}`);
      return null;
    }

    // Default actionUrl based on entity type
    let defaultActionUrl = params.actionUrl;
    if (!defaultActionUrl) {
      switch (params.relatedEntityType) {
        case 'ORDER':
          defaultActionUrl = `/orders/${params.relatedEntityId}`;
          break;
        case 'PACKAGE':
          defaultActionUrl = `/track/package/${params.relatedEntityId}`;
          break;
        case 'PRINTING':
          defaultActionUrl = `/printing/orders/${params.relatedEntityId}`;
          break;
        case 'HOTEL':
          defaultActionUrl = `/bookings/${params.relatedEntityId}`;
          break;
        case 'JOB':
          defaultActionUrl = `/jobs/${params.relatedEntityId}`;
          break;
        case 'SERVICE':
          defaultActionUrl = `/services/requests/${params.relatedEntityId}`;
          break;
        case 'PAYMENT':
          defaultActionUrl = `/payments/${params.relatedEntityId}`;
          break;
        default:
          defaultActionUrl = '/account';
      }
    }

    // Build contact actions
    const contactActions: EabayNotification['contactActions'] = {};
    if (params.contactInfo?.businessName) {
      contactActions.businessName = params.contactInfo.businessName;
    }
    if (params.contactInfo?.whatsapp) {
      contactActions.whatsappUrl = buildWhatsAppDirectUrl(
        params.contactInfo.whatsapp,
        `Hello ${params.contactInfo.businessName || ''}, regarding ${params.relatedEntityType} #${params.relatedEntityId}`
      );
    }
    if (params.contactInfo?.phone) {
      contactActions.phoneUrl = `tel:${params.contactInfo.phone}`;
    }
    if (params.contactInfo?.email) {
      contactActions.emailUrl = buildMailtoUrl(
        params.contactInfo.email,
        `EABAY ${params.relatedEntityType} #${params.relatedEntityId}`,
        `Hello, I have an inquiry regarding ${params.relatedEntityType} #${params.relatedEntityId}.`
      );
    }

    const notificationId = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const now = Date.now();

    // 3. Multi-Channel Dispatch (Real or DEMO without fake claims)
    const deliveryStatus: EabayNotification['deliveryStatus'] = {};

    // A. In-App Channel
    if (userPrefs.channels.inApp) {
      deliveryStatus.inApp = {
        channel: 'in_app',
        status: 'SENT',
        timestamp: now
      };
    }

    // B. Email Channel
    if (userPrefs.channels.email && params.contactInfo?.email) {
      const emailResult = await emailProvider.sendEmail({
        to: params.contactInfo.email,
        subject: interpolatePlaceholders(template.emailSubject || title, placeholders),
        html: `<p>${message}</p>`,
        text: message
      });
      deliveryStatus.email = emailResult;
      this.logDelivery(notificationId, params.type, params.userId, emailResult);
    }

    // C. WhatsApp Channel
    if (userPrefs.channels.whatsapp && (params.contactInfo?.whatsapp || params.contactInfo?.phone)) {
      const targetPhone = params.contactInfo.whatsapp || params.contactInfo.phone!;
      const waResult = await whatsAppProvider.sendWhatsApp({
        toPhone: targetPhone,
        message: interpolatePlaceholders(template.whatsappTemplate || message, placeholders),
        businessName: params.contactInfo?.businessName,
        isOrder: params.relatedEntityType === 'ORDER'
      });
      deliveryStatus.whatsapp = waResult;
      this.logDelivery(notificationId, params.type, params.userId, waResult);
    }

    // D. SMS Channel
    if (userPrefs.channels.sms && params.contactInfo?.phone) {
      const smsResult = await smsProvider.sendSMS({
        toPhone: params.contactInfo.phone,
        message: interpolatePlaceholders(template.smsTemplate || message, placeholders)
      });
      deliveryStatus.sms = smsResult;
      this.logDelivery(notificationId, params.type, params.userId, smsResult);
    }

    // E. Push Notification Channel
    if (userPrefs.channels.push) {
      const pushResult = await pushNotificationProvider.sendPush({
        title,
        body: interpolatePlaceholders(template.pushTemplate || message, placeholders),
        data: { actionUrl: defaultActionUrl, entityId: params.relatedEntityId }
      });
      deliveryStatus.push = pushResult;
      this.logDelivery(notificationId, params.type, params.userId, pushResult);
    }

    const notification: EabayNotification = {
      id: notificationId,
      userId: params.userId,
      role: params.role || 'customer',
      type: params.type,
      title,
      message,
      relatedEntityType: params.relatedEntityType,
      relatedEntityId: params.relatedEntityId,
      actionUrl: defaultActionUrl,
      priority: params.priority || 'NORMAL',
      read: false,
      createdAt: now,
      updatedAt: now,
      idempotencyKey: params.idempotencyKey,
      locationContext: params.locationContext,
      contactActions,
      deliveryStatus
    };

    // Prepend to in-memory list
    this.notifications.unshift(notification);

    // Save to Firestore only when authenticated as the recipient user
    try {
      if (db && auth.currentUser && notification.userId === auth.currentUser.uid) {
        const notifDoc = doc(db, 'notifications', notification.id);
        await setDoc(notifDoc, notification);
      }
    } catch (e) {
      console.warn('Could not persist notification to Firestore', e);
    }

    return notification;
  }

  private logDelivery(notificationId: string, type: NotificationType, userId: string, res: ChannelDeliveryResult) {
    const log: NotificationDeliveryLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      notificationId,
      notificationType: type,
      userId,
      channel: res.channel,
      status: res.status,
      recipient: res.recipient || 'unknown',
      attempts: 1,
      lastAttemptAt: res.timestamp,
      safeErrorMessage: res.detail,
      canRetry: res.status === 'FAILED'
    };
    this.deliveryLogs.unshift(log);
  }

  /**
   * Get user notifications with role isolation
   */
  public getNotifications(userId?: string, role?: UserRole, category?: string): EabayNotification[] {
    let filtered = [...this.notifications];

    if (userId) {
      filtered = filtered.filter(n => 
        n.userId === userId || 
        n.userId === 'current-user' || 
        n.userId === 'ALL' ||
        (role && n.userId === `ALL_${role.toUpperCase()}`)
      );
    }

    if (category && category !== 'ALL') {
      filtered = filtered.filter(n => {
        if (category === 'ORDERS') return n.relatedEntityType === 'ORDER';
        if (category === 'PACKAGES') return n.relatedEntityType === 'PACKAGE';
        if (category === 'PRINTING') return n.relatedEntityType === 'PRINTING';
        if (category === 'HOTELS') return n.relatedEntityType === 'HOTEL';
        if (category === 'JOBS') return n.relatedEntityType === 'JOB';
        if (category === 'SERVICES') return n.relatedEntityType === 'SERVICE';
        if (category === 'PAYMENTS') return n.relatedEntityType === 'PAYMENT';
        if (category === 'SYSTEM') return ['SYSTEM', 'SECURITY', 'BUSINESS', 'ACCOUNT'].includes(n.relatedEntityType);
        return true;
      });
    }

    return filtered;
  }

  /**
   * Get total unread count for user
   */
  public getUnreadCount(userId?: string, role?: UserRole): number {
    return this.getNotifications(userId, role).filter(n => !n.read).length;
  }

  /**
   * Mark single notification as read
   */
  public async markAsRead(id: string): Promise<void> {
    const item = this.notifications.find(n => n.id === id);
    if (item) {
      item.read = true;
      item.updatedAt = Date.now();
      try {
        if (db) {
          await updateDoc(doc(db, 'notifications', id), { read: true, updatedAt: item.updatedAt });
        }
      } catch (e) {
        console.warn('Error marking notification read in Firestore', e);
      }
    }
  }

  /**
   * Fetch bounded page of user notifications from Firestore (avoids full collection reads)
   */
  public async loadUserNotifications(userId: string, maxItems = 30): Promise<EabayNotification[]> {
    if (!db || !auth.currentUser || auth.currentUser.uid !== userId) {
      return this.getNotifications(userId);
    }
    try {
      const clampedLimit = Math.min(50, Math.max(1, maxItems));
      const snap = await getDocs(
        query(
          collection(db, 'notifications'),
          where('userId', '==', userId),
          orderBy('createdAt', 'desc'),
          limit(clampedLimit)
        )
      );
      const remote = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as EabayNotification));
      const seen = new Set(remote.map((r) => r.id));
      const merged = [...remote, ...this.notifications.filter((n) => !seen.has(n.id))];
      this.notifications = merged;
      return this.getNotifications(userId);
    } catch {
      return this.getNotifications(userId);
    }
  }

  /**
   * Mark all user notifications as read (batched Firestore writes)
   */
  public async markAllAsRead(userId?: string, role?: UserRole): Promise<void> {
    const userNotifs = this.getNotifications(userId, role);
    const now = Date.now();
    const toSync: string[] = [];
    const uid = auth.currentUser?.uid;

    userNotifs.forEach(n => {
      if (!n.read) {
        n.read = true;
        n.updatedAt = now;
        if (uid && n.userId === uid) {
          toSync.push(n.id);
        }
      }
    });

    if (db && uid && toSync.length > 0) {
      try {
        for (let i = 0; i < toSync.length; i += 450) {
          const chunk = toSync.slice(i, i + 450);
          const batch = writeBatch(db);
          chunk.forEach((id) => {
            batch.update(doc(db, 'notifications', id), { read: true, updatedAt: now });
          });
          await batch.commit();
        }
      } catch (e) {
        console.warn('Error batch marking notifications read in Firestore', e);
      }
    }
  }

  /**
   * Delete single notification
   */
  public async deleteNotification(id: string): Promise<void> {
    this.notifications = this.notifications.filter(n => n.id !== id);
    try {
      if (db) {
        await deleteDoc(doc(db, 'notifications', id));
      }
    } catch (e) {
      console.warn('Error deleting notification from Firestore', e);
    }
  }

  /**
   * Admin / Provider Controls
   */
  public getProviderConfig(): NotificationProviderConfig {
    return this.providerConfig;
  }

  public updateProviderConfig(updates: Partial<NotificationProviderConfig>) {
    this.providerConfig = {
      ...this.providerConfig,
      ...updates
    };
    if (updates.email) emailProvider.updateConfig(updates.email);
    if (updates.whatsapp) whatsAppProvider.updateConfig(updates.whatsapp);
    if (updates.sms) smsProvider.updateConfig(updates.sms);
    if (updates.push) pushNotificationProvider.updateConfig(updates.push);
  }

  public getDeliveryLogs(): NotificationDeliveryLog[] {
    return this.deliveryLogs;
  }

  public async retryDelivery(logId: string): Promise<boolean> {
    const log = this.deliveryLogs.find(l => l.id === logId);
    if (!log) return false;
    log.attempts += 1;
    log.lastAttemptAt = Date.now();
    // Simulate safe retry evaluation without throwing
    log.safeErrorMessage = `Retry attempt #${log.attempts} processed. Status remains DEMO / unconfigured until external API keys provided.`;
    return true;
  }
}

export const notificationService = new NotificationService();
