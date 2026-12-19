import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId: string;
}

export interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
  token_uri?: string;
  project_id?: string;
}

function cleanConfigString(raw?: string): string {
  return String(raw || '')
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

export function loadFirebaseAppletConfig(): FirebaseAppletConfig {
  const envProjectId = cleanConfigString(
    process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID
  );
  const envDatabaseId = cleanConfigString(
    process.env.FIRESTORE_DATABASE_ID || process.env.VITE_FIRESTORE_DATABASE_ID
  );

  let fileProjectId = '';
  let fileDatabaseId = '';

  try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (parsed?.projectId && typeof parsed.projectId === 'string') {
        fileProjectId = parsed.projectId.trim();
      }
      if (parsed?.firestoreDatabaseId && typeof parsed.firestoreDatabaseId === 'string') {
        fileDatabaseId = parsed.firestoreDatabaseId.trim();
      }
    }
  } catch {
    // Keep env fallback
  }

  return {
    projectId: fileProjectId || envProjectId,
    firestoreDatabaseId: fileDatabaseId || envDatabaseId || '(default)',
  };
}

export function loadServiceAccountCredentials(): ServiceAccountCredentials | null {
  const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (inlineJson && inlineJson.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(inlineJson);
      if (parsed?.client_email && parsed?.private_key) {
        return parsed as ServiceAccountCredentials;
      }
    } catch {
      return null;
    }
  }

  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (credPath && fs.existsSync(credPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(credPath, 'utf8'));
      if (parsed?.client_email && parsed?.private_key) {
        return parsed as ServiceAccountCredentials;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export function isFirestoreAdminConfigured(): boolean {
  return Boolean(loadServiceAccountCredentials());
}

const cachedTokens = new Map<string, { token: string; expiresAtMs: number }>();

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export async function getGoogleAccessTokenForScope(
  scope: string,
  options: { fetchImpl?: typeof fetch; allowAdc?: boolean } = {}
): Promise<{ token: string; source: 'service_account' | 'adc' } | null> {
  const fetchImpl = options.fetchImpl || fetch;
  const nowMs = Date.now();
  const cached = cachedTokens.get(scope);
  if (cached && cached.expiresAtMs - 60_000 > nowMs) {
    return { token: cached.token, source: 'service_account' };
  }

  const sa = loadServiceAccountCredentials();
  if (sa) {
    const nowSec = Math.floor(nowMs / 1000);
    const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64Url(
      JSON.stringify({
        iss: sa.client_email,
        scope,
        aud: tokenUri,
        iat: nowSec,
        exp: nowSec + 3600,
      })
    );
    const unsigned = `${header}.${claim}`;
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(unsigned);
    signer.end();
    const signature = base64Url(signer.sign(sa.private_key));
    const assertion = `${unsigned}.${signature}`;

    const res = await fetchImpl(tokenUri, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
    });

    if (!res.ok) {
      throw new Error(`Google OAuth2 token exchange failed (HTTP ${res.status})`);
    }

    const json = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!json.access_token) {
      throw new Error('Google OAuth2 token response missing access_token');
    }

    cachedTokens.set(scope, {
      token: json.access_token,
      expiresAtMs: Date.now() + (Number(json.expires_in) || 3600) * 1000,
    });
    return { token: json.access_token, source: 'service_account' };
  }

  if (options.allowAdc) {
    const adcCached = cachedTokens.get(`adc:${scope}`);
    if (adcCached && adcCached.expiresAtMs - 60_000 > nowMs) {
      return { token: adcCached.token, source: 'adc' };
    }

    try {
      const modName = 'google-auth-library';
      const { GoogleAuth } = await import(/* @vite-ignore */ modName);
      const auth = new GoogleAuth({ scopes: [scope] });
      const client = await auth.getClient();
      const tokenRes = await client.getAccessToken();
      const token = typeof tokenRes === 'string' ? tokenRes : tokenRes?.token;
      if (token) {
        cachedTokens.set(`adc:${scope}`, {
          token,
          expiresAtMs: Date.now() + 300_000,
        });
        return { token, source: 'adc' };
      }
    } catch {
      // ADC unavailable in this runtime
    }
  }

  return null;
}

export async function getFirestoreAdminAccessToken(
  fetchImpl: typeof fetch = fetch
): Promise<string | null> {
  const result = await getGoogleAccessTokenForScope('https://www.googleapis.com/auth/datastore', {
    fetchImpl,
    allowAdc: false,
  });
  return result?.token || null;
}

// =========================================================================
// Firestore REST Value Encoding / Decoding
// =========================================================================

export function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('stringValue' in val) return String(val.stringValue);
  if ('timestampValue' in val) {
    const ms = Date.parse(val.timestampValue);
    return Number.isFinite(ms) ? ms : val.timestampValue;
  }
  if ('arrayValue' in val) {
    const values = val.arrayValue?.values;
    return Array.isArray(values) ? values.map(decodeFirestoreValue) : [];
  }
  if ('mapValue' in val) {
    return decodeFirestoreFields(val.mapValue?.fields);
  }
  return undefined;
}

export function decodeFirestoreFields(fields: Record<string, any> | undefined): Record<string, any> {
  const out: Record<string, any> = {};
  if (!fields || typeof fields !== 'object') return out;
  for (const [key, value] of Object.entries(fields)) {
    out[key] = decodeFirestoreValue(value);
  }
  return out;
}

export function encodeFirestoreValue(val: any): Record<string, any> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { nullValue: null };
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.filter((v) => v !== undefined).map(encodeFirestoreValue),
      },
    };
  }
  if (typeof val === 'object') {
    const fields: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        fields[k] = encodeFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function encodeFirestoreFields(obj: Record<string, any>): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = encodeFirestoreValue(v);
    }
  }
  return fields;
}

export function getFirestoreDocumentResourceName(collectionName: string, docId: string): string {
  const cfg = loadFirebaseAppletConfig();
  return `projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/${collectionName}/${docId}`;
}

export interface StrictFirestoreReadResult {
  ok: true;
  exists: boolean;
  data: Record<string, any> | null;
}

export interface StrictFirestoreReadError {
  ok: false;
  httpStatus: number;
  code: 'UNCONFIGURED' | 'PERMISSION_DENIED' | 'UNAVAILABLE' | 'HTTP_ERROR';
  error: string;
}

export type FirestoreStrictDocResult = StrictFirestoreReadResult | StrictFirestoreReadError;

function resolveFirestoreBaseUrl(cfg: FirebaseAppletConfig): string | null {
  if (!cfg.projectId) return null;
  const host = process.env.FIRESTORE_EMULATOR_HOST?.trim();
  const base = host
    ? (host.startsWith('http://') || host.startsWith('https://') ? host : `http://${host}`)
    : 'https://firestore.googleapis.com';
  return `${base}/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(
    cfg.firestoreDatabaseId
  )}/documents`;
}

export async function fetchFirestoreDocumentStrict(
  collectionName: string,
  docId: string,
  options: { bearerToken?: string; fetchImpl?: typeof fetch } = {}
): Promise<FirestoreStrictDocResult> {
  const cfg = loadFirebaseAppletConfig();
  const baseUrl = resolveFirestoreBaseUrl(cfg);
  if (!baseUrl || !docId) {
    return {
      ok: false,
      httpStatus: 503,
      code: 'UNCONFIGURED',
      error: 'Firestore project configuration is missing on the server.',
    };
  }

  const fetchFn = options.fetchImpl || fetch;
  let token = await getFirestoreAdminAccessToken(fetchFn).catch(() => null);
  if (!token && options.bearerToken) {
    token = options.bearerToken;
  }

  const url = `${baseUrl}/${encodeURIComponent(collectionName)}/${encodeURIComponent(docId)}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetchFn(url, { method: 'GET', headers });
    if (res.status === 404) {
      return { ok: true, exists: false, data: null };
    }
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        httpStatus: 503,
        code: 'PERMISSION_DENIED',
        error: `Trusted database read denied for ${collectionName}/${docId} (HTTP ${res.status}).`,
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        httpStatus: 503,
        code: 'HTTP_ERROR',
        error: `Trusted database read failed for ${collectionName}/${docId} (HTTP ${res.status}).`,
      };
    }

    const json = (await res.json()) as { name?: string; fields?: Record<string, any> };
    if (!json?.fields) {
      return { ok: true, exists: false, data: null };
    }
    const decoded = decodeFirestoreFields(json.fields);
    if (!decoded.id) {
      decoded.id = docId;
    }
    return { ok: true, exists: true, data: decoded };
  } catch (err: any) {
    return {
      ok: false,
      httpStatus: 503,
      code: 'UNAVAILABLE',
      error: err?.message || `Unable to connect to Firestore while reading ${collectionName}/${docId}.`,
    };
  }
}

export async function fetchFirestoreCollectionStrict(
  collectionName: string,
  options: { bearerToken?: string; fetchImpl?: typeof fetch; pageSize?: number } = {}
): Promise<
  | { ok: true; docs: Array<Record<string, any>> }
  | StrictFirestoreReadError
> {
  const cfg = loadFirebaseAppletConfig();
  const baseUrl = resolveFirestoreBaseUrl(cfg);
  if (!baseUrl) {
    return {
      ok: false,
      httpStatus: 503,
      code: 'UNCONFIGURED',
      error: 'Firestore project configuration is missing on the server.',
    };
  }

  const fetchFn = options.fetchImpl || fetch;
  let token = await getFirestoreAdminAccessToken(fetchFn).catch(() => null);
  if (!token && options.bearerToken) {
    token = options.bearerToken;
  }

  const pageSize = Math.min(200, Math.max(1, options.pageSize || 50));
  const url = `${baseUrl}/${encodeURIComponent(collectionName)}?pageSize=${pageSize}`;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetchFn(url, { method: 'GET', headers });
    if (res.status === 404) {
      return { ok: true, docs: [] };
    }
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        httpStatus: 503,
        code: 'PERMISSION_DENIED',
        error: `Trusted database collection read denied for ${collectionName} (HTTP ${res.status}).`,
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        httpStatus: 503,
        code: 'HTTP_ERROR',
        error: `Trusted database collection read failed for ${collectionName} (HTTP ${res.status}).`,
      };
    }

    const json = (await res.json()) as {
      documents?: Array<{ name?: string; fields?: Record<string, any> }>;
    };
    const docs = (json.documents || [])
      .filter((d) => d?.fields)
      .map((d) => {
        const decoded = decodeFirestoreFields(d.fields);
        const docId = d.name ? d.name.split('/').pop() : undefined;
        if (!decoded.id && docId) decoded.id = docId;
        return decoded;
      });
    return { ok: true, docs };
  } catch (err: any) {
    return {
      ok: false,
      httpStatus: 503,
      code: 'UNAVAILABLE',
      error: err?.message || `Unable to connect to Firestore while reading ${collectionName}.`,
    };
  }
}

export async function fetchFirestoreDocument(
  collectionName: string,
  docId: string,
  options: { bearerToken?: string; fetchImpl?: typeof fetch } = {}
): Promise<Record<string, any> | null> {
  const result = await fetchFirestoreDocumentStrict(collectionName, docId, options);
  if (result.ok) {
    return result.data;
  }
  return null;
}

export interface FirestoreAtomicWriteOp {
  type: 'SET_CREATE_ONLY' | 'UPSERT' | 'PATCH';
  collection: string;
  docId: string;
  data: Record<string, any>;
  updateMaskFields?: string[];
}

/**
 * Executes an atomic Firestore `:commit` batch using Service Account credentials.
 * Returns { committed: false, reason: 'NO_SERVICE_ACCOUNT' } cleanly if no SA key is configured.
 */
export async function commitFirestoreAtomicWrites(
  ops: FirestoreAtomicWriteOp[],
  fetchImpl: typeof fetch = fetch
): Promise<{ committed: boolean; conflict?: boolean; reason?: string }> {
  const cfg = loadFirebaseAppletConfig();
  const baseUrl = resolveFirestoreBaseUrl(cfg);
  const token = await getFirestoreAdminAccessToken(fetchImpl).catch(() => null);
  if (!token || !cfg.projectId || !baseUrl) {
    return { committed: false, reason: 'NO_SERVICE_ACCOUNT' };
  }

  const writes = ops.map((op) => {
    const name = getFirestoreDocumentResourceName(op.collection, op.docId);
    const baseWrite: Record<string, any> = {
      update: {
        name,
        fields: encodeFirestoreFields(op.data),
      },
    };
    if (op.type === 'SET_CREATE_ONLY') {
      baseWrite.currentDocument = { exists: false };
    } else if (op.type === 'PATCH' && op.updateMaskFields && op.updateMaskFields.length > 0) {
      baseWrite.updateMask = { fieldPaths: op.updateMaskFields };
    }
    return baseWrite;
  });

  const commitUrl = baseUrl.replace(/\/documents$/, '/documents:commit');

  try {
    const res = await fetchImpl(commitUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ writes }),
    });

    if (res.status === 409 || res.status === 400) {
      const text = await res.text().catch(() => '');
      if (text.includes('ALREADY_EXISTS') || text.includes('FAILED_PRECONDITION')) {
        return { committed: false, conflict: true, reason: text };
      }
      return { committed: false, reason: `HTTP ${res.status}: ${text}` };
    }

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return { committed: false, reason: `HTTP ${res.status}: ${text}` };
    }

    return { committed: true };
  } catch (err: any) {
    return { committed: false, reason: err?.message || 'Firestore batch commit network error' };
  }
}

const RESERVED_JWT_CLAIMS = new Set([
  'iss',
  'aud',
  'sub',
  'iat',
  'exp',
  'auth_time',
  'user_id',
  'email',
  'email_verified',
  'phone_number',
  'name',
  'picture',
  'firebase',
  'nbf',
  'jti',
]);

export async function ensureFirebaseSupabaseRoleClaim(
  uid: string,
  existingClaims: Record<string, any> = {},
  fetchImpl: typeof fetch = fetch
): Promise<{ updated: boolean; reason?: string }> {
  if (existingClaims.role === 'authenticated') {
    return { updated: false, reason: 'already_present' };
  }

  const saToken = await getGoogleAccessTokenForScope(
    'https://www.googleapis.com/auth/identitytoolkit',
    { fetchImpl, allowAdc: false }
  );
  if (!saToken?.token) {
    return { updated: false, reason: 'service_account_unconfigured' };
  }

  const { projectId } = loadFirebaseAppletConfig();
  if (!projectId) {
    return { updated: false, reason: 'project_id_missing' };
  }

  // Preserve custom claims from existing JWT and Identity Toolkit lookup before calling accounts:update
  const preservedClaims: Record<string, any> = {};
  for (const [k, v] of Object.entries(existingClaims || {})) {
    if (!RESERVED_JWT_CLAIMS.has(k)) {
      preservedClaims[k] = v;
    }
  }

  try {
    const lookupUrl = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/accounts:lookup`;
    const lookupRes = await fetchImpl(lookupUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${saToken.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ localId: [uid] }),
    });
    if (lookupRes.ok) {
      const lookupData: any = await lookupRes.json().catch(() => null);
      const rawAttrs = lookupData?.users?.[0]?.customAttributes;
      if (typeof rawAttrs === 'string' && rawAttrs.trim()) {
        const parsedAttrs = JSON.parse(rawAttrs);
        if (parsedAttrs && typeof parsedAttrs === 'object') {
          Object.assign(preservedClaims, parsedAttrs);
        }
      }
    }
  } catch {
    // Continue with preserved JWT custom claims if lookup fails
  }

  if (preservedClaims.role === 'authenticated') {
    return { updated: false, reason: 'already_present' };
  }

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/accounts:update`;
  const mergedCustomClaims = {
    ...preservedClaims,
    role: 'authenticated',
  };

  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${saToken.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        localId: uid,
        customAttributes: JSON.stringify(mergedCustomClaims),
      }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { updated: false, reason: `HTTP ${res.status}: ${txt.slice(0, 120)}` };
    }
    return { updated: true };
  } catch (err: any) {
    return { updated: false, reason: err?.message || 'Network error' };
  }
}
