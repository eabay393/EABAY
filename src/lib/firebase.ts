import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Use the specific custom database ID provisioned in firebase-applet-config.json
const db = (firebaseConfig as any).firestoreDatabaseId
  ? getFirestore(app, (firebaseConfig as any).firestoreDatabaseId)
  : getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };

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
