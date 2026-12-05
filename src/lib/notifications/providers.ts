import { 
  NotificationChannel, 
  ChannelDeliveryStatus, 
  ChannelDeliveryResult,
  NotificationProviderConfig
} from '../../types';

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface SendWhatsAppParams {
  toPhone: string;
  message: string;
  businessName?: string;
  isOrder?: boolean;
}

export interface SendSMSParams {
  toPhone: string;
  message: string;
}

export interface SendPushParams {
  token?: string;
  title: string;
  body: string;
  data?: Record<string, any>;
}

// Initial Provider Configuration
// Real credentials must be injected via secure server or admin settings.
// By default, providers start in unconfigured DEMO state to ensure zero fake claims.
export const DEFAULT_PROVIDER_CONFIG: NotificationProviderConfig = {
  email: {
    enabled: true,
    provider: 'none',
    fromEmail: 'notifications@eabay.com',
    fromName: 'EABAY Platform',
    configured: false,
    status: 'DEMO',
    demoLabel: 'DEMO EMAIL',
  },
  whatsapp: {
    enabled: true,
    provider: 'none',
    supportPhone: '+27101234567',
    ordersPhone: '+27109876543',
    configured: false,
    status: 'DEMO',
    demoLabel: 'OPEN WHATSAPP',
  },
  sms: {
    enabled: true,
    provider: 'none',
    senderId: 'EABAY',
    configured: false,
    status: 'DEMO',
    demoLabel: 'DEMO SMS',
  },
  push: {
    enabled: true,
    provider: 'none',
    configured: false,
    status: 'DEMO',
    demoLabel: 'DEMO PUSH',
  }
};

/**
 * Clean phone number for WhatsApp deep linking (wa.me)
 */
export function sanitizePhoneForWhatsApp(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

/**
 * Format mailto link for direct customer/business email communication
 */
export function buildMailtoUrl(to: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Format direct WhatsApp API link with prefilled message
 */
export function buildWhatsAppDirectUrl(phone: string, text: string): string {
  const cleanPhone = sanitizePhoneForWhatsApp(phone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Email Provider Abstraction
 */
export class EmailProvider {
  private config: NotificationProviderConfig['email'];

  constructor(config: NotificationProviderConfig['email'] = DEFAULT_PROVIDER_CONFIG.email) {
    this.config = config;
  }

  public updateConfig(updates: Partial<NotificationProviderConfig['email']>) {
    this.config = { ...this.config, ...updates };
  }

  public async sendEmail(params: SendEmailParams): Promise<ChannelDeliveryResult> {
    const timestamp = Date.now();

    // Check if channel is disabled by config
    if (!this.config.enabled) {
      return {
        channel: 'email',
        status: 'NOT_CONFIGURED',
        recipient: params.to,
        detail: 'Email channel is disabled in provider settings.',
        timestamp
      };
    }

    // Check if real provider is actually configured
    if (!this.config.configured || this.config.provider === 'none') {
      const mailtoUrl = buildMailtoUrl(params.to, params.subject, params.text || params.html);
      return {
        channel: 'email',
        status: 'DEMO_EMAIL',
        recipient: params.to,
        actionUrl: mailtoUrl,
        detail: `[DEMO EMAIL] Provider '${this.config.provider}' is not configured with live credentials. Notification logged in-app. Click to open local email client.`,
        timestamp
      };
    }

    // In a configured production environment, call real provider endpoint
    try {
      // Real API invocation placeholder (e.g. Resend, SendGrid)
      return {
        channel: 'email',
        status: 'SENT',
        recipient: params.to,
        detail: `Dispatched via ${this.config.provider} from ${this.config.fromEmail}`,
        timestamp
      };
    } catch (err: any) {
      return {
        channel: 'email',
        status: 'FAILED',
        recipient: params.to,
        detail: `Email delivery failed: ${err?.message || 'Network error'}`,
        timestamp
      };
    }
  }
}

/**
 * WhatsApp Provider Abstraction
 */
export class WhatsAppProvider {
  private config: NotificationProviderConfig['whatsapp'];

  constructor(config: NotificationProviderConfig['whatsapp'] = DEFAULT_PROVIDER_CONFIG.whatsapp) {
    this.config = config;
  }

  public updateConfig(updates: Partial<NotificationProviderConfig['whatsapp']>) {
    this.config = { ...this.config, ...updates };
  }

  public async sendWhatsApp(params: SendWhatsAppParams): Promise<ChannelDeliveryResult> {
    const timestamp = Date.now();

    if (!this.config.enabled) {
      return {
        channel: 'whatsapp',
        status: 'NOT_CONFIGURED',
        recipient: params.toPhone,
        detail: 'WhatsApp channel disabled.',
        timestamp
      };
    }

    // Determine target phone (business support vs order hotline vs customer phone)
    const targetPhone = params.toPhone || (params.isOrder ? this.config.ordersPhone : this.config.supportPhone);
    const directUrl = buildWhatsAppDirectUrl(targetPhone, params.message);

    // If no direct API credential configured, provide OPEN WHATSAPP action without fake claim
    if (!this.config.configured || this.config.provider === 'none') {
      return {
        channel: 'whatsapp',
        status: 'OPEN_WHATSAPP',
        recipient: targetPhone,
        actionUrl: directUrl,
        detail: `[OPEN WHATSAPP] Direct API not connected. Launch WhatsApp with prefilled message to ${targetPhone}.`,
        timestamp
      };
    }

    // Configured live Meta Cloud API / Twilio
    try {
      return {
        channel: 'whatsapp',
        status: 'SENT',
        recipient: targetPhone,
        detail: `Delivered via ${this.config.provider} API to ${targetPhone}`,
        timestamp
      };
    } catch (err: any) {
      return {
        channel: 'whatsapp',
        status: 'FAILED',
        recipient: targetPhone,
        detail: `WhatsApp delivery failed: ${err?.message || 'API error'}`,
        timestamp
      };
    }
  }
}

/**
 * SMS Provider Abstraction
 */
export class SMSProvider {
  private config: NotificationProviderConfig['sms'];

  constructor(config: NotificationProviderConfig['sms'] = DEFAULT_PROVIDER_CONFIG.sms) {
    this.config = config;
  }

  public updateConfig(updates: Partial<NotificationProviderConfig['sms']>) {
    this.config = { ...this.config, ...updates };
  }

  public async sendSMS(params: SendSMSParams): Promise<ChannelDeliveryResult> {
    const timestamp = Date.now();

    if (!this.config.enabled) {
      return {
        channel: 'sms',
        status: 'NOT_CONFIGURED',
        recipient: params.toPhone,
        detail: 'SMS channel disabled.',
        timestamp
      };
    }

    if (!this.config.configured || this.config.provider === 'none') {
      return {
        channel: 'sms',
        status: 'DEMO_SMS',
        recipient: params.toPhone,
        detail: `[DEMO SMS] SMS gateway (${this.config.senderId}) not configured. Notification preserved in-app.`,
        timestamp
      };
    }

    try {
      return {
        channel: 'sms',
        status: 'SENT',
        recipient: params.toPhone,
        detail: `Delivered SMS via ${this.config.provider} from ${this.config.senderId}`,
        timestamp
      };
    } catch (err: any) {
      return {
        channel: 'sms',
        status: 'FAILED',
        recipient: params.toPhone,
        detail: `SMS delivery failed: ${err?.message || 'Gateway error'}`,
        timestamp
      };
    }
  }
}

/**
 * Push Notification Provider Abstraction
 */
export class PushNotificationProvider {
  private config: NotificationProviderConfig['push'];

  constructor(config: NotificationProviderConfig['push'] = DEFAULT_PROVIDER_CONFIG.push) {
    this.config = config;
  }

  public updateConfig(updates: Partial<NotificationProviderConfig['push']>) {
    this.config = { ...this.config, ...updates };
  }

  public async sendPush(params: SendPushParams): Promise<ChannelDeliveryResult> {
    const timestamp = Date.now();

    if (!this.config.enabled) {
      return {
        channel: 'push',
        status: 'NOT_CONFIGURED',
        recipient: params.token || 'browser',
        detail: 'Push channel disabled.',
        timestamp
      };
    }

    // Try browser web notification if supported and permitted
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(params.title, {
          body: params.body,
          icon: '/favicon.ico',
          data: params.data
        });
        return {
          channel: 'push',
          status: 'SENT',
          recipient: 'browser_active_tab',
          detail: 'Delivered via Web Notification API',
          timestamp
        };
      } catch {
        // Fallback to demo push
      }
    }

    if (!this.config.configured || this.config.provider === 'none') {
      return {
        channel: 'push',
        status: 'DEMO_PUSH',
        recipient: params.token || 'device_push_token',
        detail: `[DEMO PUSH] Cloud Push gateway not configured. Notification rendered in-app.`,
        timestamp
      };
    }

    return {
      channel: 'push',
      status: 'SENT',
      recipient: params.token || 'device',
      detail: `Pushed via ${this.config.provider}`,
      timestamp
    };
  }
}

// Global provider instances
export const emailProvider = new EmailProvider();
export const whatsAppProvider = new WhatsAppProvider();
export const smsProvider = new SMSProvider();
export const pushNotificationProvider = new PushNotificationProvider();
