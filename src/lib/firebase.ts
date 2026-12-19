import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import rawFirebaseConfig from '../../firebase-applet-config.json';

const env = (typeof import.meta !== 'undefined' && (import.meta as any).env) || {};

function cleanFirebaseEnvValue(raw: unknown): string {
  return String(raw ?? '')
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

const configProjectId = cleanFirebaseEnvValue((rawFirebaseConfig as any).projectId);
const envProjectId = cleanFirebaseEnvValue(env.VITE_FIREBASE_PROJECT_ID);
const allowEnvOverrides = !configProjectId || !envProjectId || envProjectId === configProjectId;

const envOverrides = allowEnvOverrides
  ? {
      ...(cleanFirebaseEnvValue(env.VITE_FIREBASE_API_KEY)
        ? { apiKey: cleanFirebaseEnvValue(env.VITE_FIREBASE_API_KEY) }
        : {}),
      ...(cleanFirebaseEnvValue(env.VITE_FIREBASE_AUTH_DOMAIN)
        ? { authDomain: cleanFirebaseEnvValue(env.VITE_FIREBASE_AUTH_DOMAIN) }
        : {}),
      ...(envProjectId ? { projectId: envProjectId } : {}),
      ...(cleanFirebaseEnvValue(env.VITE_FIREBASE_APP_ID)
        ? { appId: cleanFirebaseEnvValue(env.VITE_FIREBASE_APP_ID) }
        : {}),
      ...(cleanFirebaseEnvValue(env.VITE_FIREBASE_STORAGE_BUCKET)
        ? { storageBucket: cleanFirebaseEnvValue(env.VITE_FIREBASE_STORAGE_BUCKET) }
        : {}),
      ...(cleanFirebaseEnvValue(env.VITE_FIREBASE_MESSAGING_SENDER_ID)
        ? { messagingSenderId: cleanFirebaseEnvValue(env.VITE_FIREBASE_MESSAGING_SENDER_ID) }
        : {}),
      ...(cleanFirebaseEnvValue(env.VITE_FIRESTORE_DATABASE_ID)
        ? { firestoreDatabaseId: cleanFirebaseEnvValue(env.VITE_FIRESTORE_DATABASE_ID) }
        : {}),
    }
  : {};

const firebaseConfig = {
  ...rawFirebaseConfig,
  ...envOverrides,
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Use the custom database ID provisioned in config/env when present
const rawDbId = String((firebaseConfig as any).firestoreDatabaseId || '').trim();
const db = rawDbId && rawDbId !== '(default)'
  ? getFirestore(app, rawDbId)
  : getFirestore(app);

export const firebaseProjectId: string = String((firebaseConfig as any).projectId || '').trim();

export { app, auth, db };

import { doc, getDocFromServer, setDoc, deleteDoc } from 'firebase/firestore';

/**
 * Validate connection to Firestore as mandated by Firebase Skill
 */
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or connecting...');
      return false;
    }
    // Document not existing is normal and still confirms network connectivity
    return true;
  }
}

/**
 * Verify that the right to write (write permissions) is functional in the database
 */
export async function verifyDatabaseWriteRights(): Promise<{
  success: boolean;
  latencyMs: number;
  error?: string;
  timestamp: number;
}> {
  const start = performance.now();
  const testId = `write_check_${Date.now()}`;
  try {
    const testDoc = doc(db, 'system_health', testId);
    await setDoc(testDoc, {
      testId,
      timestamp: Date.now(),
      probe: 'WRITE_PERMISSION_VERIFICATION',
      status: 'OPERATIONAL'
    });
    const latencyMs = Math.round(performance.now() - start);
    
    // Clean up
    deleteDoc(testDoc).catch(() => {});

    return {
      success: true,
      latencyMs,
      timestamp: Date.now()
    };
  } catch (err: any) {
    return {
      success: false,
      latencyMs: Math.round(performance.now() - start),
      error: err?.message || 'Write permission denied or network error',
      timestamp: Date.now()
    };
  }
}

// Initial boot connection test
testConnection();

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
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
