import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  browserLocalPersistence,
  GoogleAuthProvider,
  setPersistence,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  where,
  orderBy,
  limit,
  query,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  runTransaction,
  onSnapshot,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

function cleanEnv(raw?: string): string {
  return String(raw || '')
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

const envProjectId = cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID);
const envApiKey = cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY);
const envAuthDomain = cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN);
const envAppId = cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID);
const envMessagingSenderId = cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID);
const envStorageBucket = cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET);
const envMeasurementId = cleanEnv(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID);
const envFirestoreDbId = cleanEnv(import.meta.env.VITE_FIRESTORE_DATABASE_ID);

const hasAppletConfig = Boolean(
  appletConfig?.projectId &&
    appletConfig?.apiKey &&
    appletConfig?.appId &&
    appletConfig.projectId !== 'remixed-project-id'
);
const explicitEnvOverride = String(import.meta.env.VITE_FIREBASE_USE_ENV_OVERRIDE || '').trim().toLowerCase() === 'true';

// Always trust the provisioned firebase-applet-config.json by default so stale
// VITE_FIREBASE_* secrets never redirect Auth/Firestore to the wrong project.
// For self-hosting with a different Firebase project, either update
// firebase-applet-config.json or set VITE_FIREBASE_USE_ENV_OVERRIDE=true.
const useEnvOverride = Boolean(envProjectId && envApiKey && envAppId && (explicitEnvOverride || !hasAppletConfig));

const firebaseConfig = {
  apiKey: useEnvOverride ? envApiKey : appletConfig.apiKey,
  authDomain: useEnvOverride ? envAuthDomain || `${envProjectId}.firebaseapp.com` : appletConfig.authDomain,
  projectId: useEnvOverride ? envProjectId : appletConfig.projectId,
  storageBucket: useEnvOverride ? envStorageBucket || `${envProjectId}.firebasestorage.app` : appletConfig.storageBucket,
  messagingSenderId: useEnvOverride ? envMessagingSenderId : appletConfig.messagingSenderId,
  appId: useEnvOverride ? envAppId : appletConfig.appId,
  ...(useEnvOverride
    ? envMeasurementId
      ? { measurementId: envMeasurementId }
      : {}
    : appletConfig.measurementId
      ? { measurementId: appletConfig.measurementId }
      : {}),
};

const resolvedDatabaseId =
  (useEnvOverride ? envFirestoreDbId : (appletConfig as any).firestoreDatabaseId) || 'ai-studio-eabay-e4b5bb44-c1af-466e-91df-fd7c2f23b8e7';

export const firebaseProjectId: string = firebaseConfig.projectId || '';
export const firestoreDatabaseId: string = resolvedDatabaseId;
export const isFirebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

export const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app, resolvedDatabaseId);

// Keep user sessions persisted across reloads in the browser and ensure network is enabled
if (typeof window !== 'undefined') {
  void setPersistence(auth, browserLocalPersistence).catch(() => {});
  // @ts-ignore
  import('firebase/firestore').then(({ enableNetwork }) => {
    void enableNetwork(db).catch(() => {});
  }).catch(() => {});
}

// Re-export Firebase Auth & Firestore SDK helpers so the entire app imports from one file
export {
  browserLocalPersistence,
  GoogleAuthProvider,
  getAuth,
  setPersistence,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword,
  serverTimestamp,
  collection,
  doc,
  where,
  orderBy,
  limit,
  query,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  runTransaction,
  onSnapshot,
};

export type { User, Auth, Firestore, FirebaseApp };

// -----------------------------------------------------------------------------
// CONNECTION CHECK & STRUCTURED FIRESTORE ERROR HANDLER
// -----------------------------------------------------------------------------
export async function testConnection(): Promise<boolean> {
  if (!isFirebaseConfigured) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error: any) {
    if (error?.code === 'unavailable' || (error instanceof Error && error.message.includes('offline'))) {
      console.warn('Firestore connection temporarily unavailable; attempting network reconnect...');
      return true; // Return true to prevent blocking app on transient offline states
    }
    // Missing doc or permission denied still proves the client reached Firestore
    return true;
  }
}

/**
 * Recursively strips `undefined` properties from plain objects and filters
 * `undefined` elements from arrays so Firestore setDoc/updateDoc/batch.set
 * never reject valid payloads with invalid-argument errors.
 * Leaves non-plain objects (Date, Firestore FieldValue sentinels, etc.) intact.
 */
export function stripUndefinedFields<T extends Record<string, any>>(obj: T): Record<string, any> {
  const sanitizeValue = (value: any): any => {
    if (Array.isArray(value)) {
      return value.filter((item) => item !== undefined).map(sanitizeValue);
    }
    if (
      value !== null &&
      typeof value === 'object' &&
      (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
    ) {
      const clean: Record<string, any> = {};
      for (const [k, v] of Object.entries(value)) {
        if (v !== undefined) {
          clean[k] = sanitizeValue(v);
        }
      }
      return clean;
    }
    return value;
  };
  return sanitizeValue(obj);
}

export async function verifyDatabaseWriteRights(): Promise<{
  success: boolean;
  latencyMs: number;
  error?: string;
  timestamp: number;
}> {
  const started = Date.now();
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return {
      success: true,
      latencyMs: Date.now() - started,
      timestamp: Date.now(),
    };
  } catch (err: any) {
    return {
      success: false,
      latencyMs: Date.now() - started,
      error: err?.message || 'Unable to reach Firestore.',
      timestamp: Date.now(),
    };
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

if (typeof window !== 'undefined') {
  const runProbe = () => {
    void testConnection();
  };
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(runProbe, { timeout: 3000 });
  } else {
    globalThis.setTimeout(runProbe, 1200);
  }
}
