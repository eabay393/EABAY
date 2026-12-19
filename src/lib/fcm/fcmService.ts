// Firebase Cloud Messaging (FCM) Service for EABAY Super App
import { app, auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { getAuthHeaders } from '../authHeaders';

export interface FCMNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  click_action?: string;
  data?: Record<string, string>;
}

class FCMService {
  private messaging: any = null;
  private isInitialized = false;
  private currentToken: string | null = null;

  public async initialize(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    if (this.isInitialized) return true;

    try {
      const { getMessaging, isSupported } = await import('firebase/messaging');
      const supported = await isSupported();
      if (!supported) {
        console.info('FCM: Web Push messaging is not supported in this browser environment.');
        return false;
      }

      this.messaging = getMessaging(app);
      this.isInitialized = true;
      return true;
    } catch (err) {
      console.warn('FCM Initialization Notice:', err);
      return false;
    }
  }

  public async requestNotificationPermission(userId?: string): Promise<{
    granted: boolean;
    token: string | null;
    status: NotificationPermission | 'unsupported';
  }> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return { granted: false, token: null, status: 'unsupported' };
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        return { granted: false, token: null, status: permission };
      }

      const vapidKey =
        typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_FIREBASE_VAPID_KEY
          ? String((import.meta as any).env.VITE_FIREBASE_VAPID_KEY).trim()
          : '';

      if (!vapidKey) {
        console.info('FCM: VITE_FIREBASE_VAPID_KEY is not configured; Web Push token registration skipped.');
        return { granted: true, token: null, status: 'granted' };
      }

      const isReady = await this.initialize();
      if (!isReady || !this.messaging) {
        return { granted: true, token: null, status: 'granted' };
      }

      const { getToken } = await import('firebase/messaging');
      const token = await getToken(this.messaging, { vapidKey }).catch((err) => {
        console.warn('FCM getToken failed:', err?.message);
        return null;
      });

      if (!token) {
        return { granted: true, token: null, status: 'granted' };
      }

      this.currentToken = token;
      await this.syncTokenWithBackend(token, userId);

      return { granted: true, token, status: 'granted' };
    } catch (error) {
      console.warn('FCM Permission request error:', error);
      return { granted: false, token: null, status: 'unsupported' };
    }
  }

  private async syncTokenWithBackend(token: string, _userId?: string) {
    try {
      if (!auth.currentUser) {
        return;
      }

      const authenticatedUid = auth.currentUser.uid;
      const headers = await getAuthHeaders();

      // 1. Post to backend server endpoint with verified auth token
      await fetch('/api/fcm/register-token', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          token,
          device: navigator.userAgent
        })
      }).catch(() => {});

      // 2. Persist to Firestore user document owned by authenticated user
      if (db) {
        const tokenRef = doc(db, 'user_fcm_tokens', `${authenticatedUid}_${token.slice(-8)}`);
        await setDoc(tokenRef, {
          userId: authenticatedUid,
          token,
          updatedAt: Date.now(),
          platform: 'web',
          active: true
        }, { merge: true }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }

  public async subscribeToForegroundMessages(onMessageCallback: (payload: FCMNotificationPayload) => void) {
    const isReady = await this.initialize();
    if (!isReady || !this.messaging) return () => {};

    try {
      const { onMessage } = await import('firebase/messaging');
      return onMessage(this.messaging, (payload) => {
        if (payload.notification) {
          onMessageCallback({
            title: payload.notification.title || 'EABAY Notification',
            body: payload.notification.body || 'You have a new update.',
            icon: payload.notification.icon,
            data: payload.data
          });
        }
      });
    } catch {
      return () => {};
    }
  }

  public getToken(): string | null {
    return this.currentToken;
  }
}

export const fcmService = new FCMService();
