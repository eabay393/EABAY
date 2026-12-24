/**
 * Optional cloud database bridge — disabled in local mode.
 *
 * The server runs entirely on local SQLite + local disk storage with zero
 * service accounts or cloud credentials required.
 * When you connect a real cloud database later, implement these helpers.
 */

export interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

export type FirestoreStrictDocResult<T = Record<string, any>> =
  | { ok: true; exists: true; data: T }
  | { ok: true; exists: false; data: null }
  | { ok: false; exists: false; data: null; error: string; status?: number };

export type FirestoreStrictCollectionResult<T = Record<string, any>> =
  | { ok: true; docs: T[] }
  | { ok: false; docs: T[]; error: string; status?: number };

export interface FirestoreAtomicWriteOp {
  type: 'SET' | 'SET_CREATE_ONLY' | 'UPSERT' | 'PATCH' | 'UPDATE' | 'DELETE';
  collection: string;
  docId: string;
  data?: Record<string, any>;
  updateMaskFields?: string[];
}

export interface FirestoreCommitResult {
  committed: boolean;
  conflict?: boolean;
  reason?: string;
}

export function loadFirebaseAppletConfig(): FirebaseAppletConfig {
  return {
    projectId: String(process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
    firestoreDatabaseId: String(process.env.FIRESTORE_DATABASE_ID || process.env.VITE_FIRESTORE_DATABASE_ID || '(default)').trim(),
  };
}

export function isFirestoreAdminConfigured(): boolean {
  return false;
}

export async function getGoogleAccessTokenForScope(
  _scope: string,
  _options?: { fetchImpl?: typeof fetch; allowAdc?: boolean }
): Promise<{ token: string } | null> {
  return null;
}

export async function fetchFirestoreDocumentStrict<T = Record<string, any>>(
  _collectionName: string,
  _docId: string,
  _options?: any
): Promise<FirestoreStrictDocResult<T>> {
  return { ok: false, exists: false, data: null, error: 'Cloud database is not connected in local mode.' };
}

export async function fetchFirestoreCollectionStrict<T = Record<string, any>>(
  _collectionName: string,
  _options?: any
): Promise<FirestoreStrictCollectionResult<T>> {
  return { ok: false, docs: [], error: 'Cloud database is not connected in local mode.' };
}

export async function commitFirestoreAtomicWrites(
  _ops: FirestoreAtomicWriteOp[],
  _options?: any
): Promise<FirestoreCommitResult> {
  return { committed: false, reason: 'Cloud database is not connected in local mode.' };
}
