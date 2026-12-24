import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type express from 'express';

export type ServerAdminRole =
  | 'SUPER_ADMIN'
  | 'FINANCE_ADMIN'
  | 'OPERATIONS_ADMIN'
  | 'SUPPORT_ADMIN'
  | 'CONTENT_ADMIN';

export interface VerifiedAuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  claims: Record<string, any>;
}

export interface AdminPermissions {
  canManageFinance: boolean;
  canManageOperations: boolean;
  canManageSupport: boolean;
  canManageContent: boolean;
  canManageUsers: boolean;
  canProcessSettlements: boolean;
  canProcessRefunds: boolean;
  canViewLedger: boolean;
  canConfigureProviders: boolean;
}

export interface TrustedAdminContext {
  uid: string;
  email: string;
  role: ServerAdminRole;
  permissions: AdminPermissions;
  source: 'SERVER_UID_ALLOWLIST' | 'SERVER_VERIFIED_EMAIL_ALLOWLIST';
}

declare global {
  namespace Express {
    interface Request {
      authUser?: VerifiedAuthUser;
      adminContext?: TrustedAdminContext;
      rawBody?: Buffer;
    }
  }
}

const VALID_SERVER_ADMIN_ROLES: ServerAdminRole[] = [
  'SUPER_ADMIN',
  'FINANCE_ADMIN',
  'OPERATIONS_ADMIN',
  'SUPPORT_ADMIN',
  'CONTENT_ADMIN',
];

const GOOGLE_SECURE_TOKEN_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let certCache: CertCache | null = null;

function cleanEnv(raw?: string): string {
  return String(raw || '')
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function readAppletConfigProjectId(): string {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return '';
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
    return cleanEnv(parsed?.projectId);
  } catch {
    return '';
  }
}

export function loadFirebaseProjectId(): string {
  const explicitServer = cleanEnv(process.env.FIREBASE_PROJECT_ID);
  if (explicitServer) return explicitServer;
  const appletProject = readAppletConfigProjectId();
  if (appletProject && appletProject !== 'remixed-project-id') return appletProject;
  return cleanEnv(process.env.VITE_FIREBASE_PROJECT_ID);
}

export const ACTIVE_FIREBASE_PROJECT_ID = loadFirebaseProjectId();

/**
 * Local dev tokens are strictly disabled in production.
 * They are only accepted when ALLOW_LOCAL_AUTH=true AND NODE_ENV !== 'production'.
 */
export function isLocalAuthAllowed(): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  return String(process.env.ALLOW_LOCAL_AUTH || '').trim().toLowerCase() === 'true';
}

function decodeBase64UrlBuffer(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, 'base64');
}

function decodeBase64UrlJson<T = Record<string, any>>(segment: string): T {
  return JSON.parse(decodeBase64UrlBuffer(segment).toString('utf8')) as T;
}

async function fetchGoogleSecureTokenCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && certCache && certCache.expiresAtMs > now) {
    return certCache.certs;
  }

  const res = await fetch(GOOGLE_SECURE_TOKEN_CERTS_URL, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Unable to fetch Google token signing certificates (HTTP ${res.status}).`);
  }

  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;

  certCache = {
    certs,
    expiresAtMs: now + ttlMs,
  };
  return certs;
}

export interface TokenVerificationOptions {
  projectId?: string;
  nowSeconds?: number;
}

/**
 * Cryptographically verifies a Firebase ID Token (RS256 JWT) using Google's
 * public Secure Token Service x509 certificates.
 *
 * Requires NO service account JSON or IAM roles — works safely on any host.
 */
export async function verifyFirebaseIdToken(
  idToken: string,
  options: TokenVerificationOptions = {}
): Promise<VerifiedAuthUser> {
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Missing Firebase ID token.');
  }

  const trimmed = idToken.trim();
  const nowSec = options.nowSeconds ?? Math.floor(Date.now() / 1000);

  // Optional dev-only local token path (never allowed in production)
  if (trimmed.startsWith('eabay-local.')) {
    if (!isLocalAuthAllowed()) {
      throw new Error('Local development sign-in tokens are disabled.');
    }
    const parts = trimmed.split('.');
    if (parts.length < 2) {
      throw new Error('Malformed local sign-in token.');
    }
    const payload = decodeBase64UrlJson(parts[1]);
    if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
      throw new Error('Invalid local user ID.');
    }
    if (typeof payload.exp === 'number' && payload.exp <= nowSec) {
      throw new Error('Session expired. Please sign in again.');
    }
    return {
      uid: payload.sub,
      email: typeof payload.email === 'string' ? payload.email.toLowerCase().trim() : '',
      emailVerified: payload.email_verified === true,
      name: typeof payload.name === 'string' ? payload.name : undefined,
      claims: { ...payload, auth_mode: 'local_dev' },
    };
  }

  const projectId = cleanEnv(options.projectId) || loadFirebaseProjectId();
  if (!projectId) {
    throw new Error('Server Firebase project ID is not configured.');
  }

  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token.');
  }

  let header: { alg?: string; kid?: string; typ?: string };
  let payload: Record<string, any>;
  let signatureBytes: Buffer;
  try {
    header = decodeBase64UrlJson(parts[0]);
    payload = decodeBase64UrlJson(parts[1]);
    signatureBytes = decodeBase64UrlBuffer(parts[2]);
  } catch {
    throw new Error('Invalid Firebase ID token encoding.');
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Unsupported or missing token signing algorithm/key.');
  }

  let certs = await fetchGoogleSecureTokenCerts(false);
  let certPem = certs[header.kid];
  if (!certPem) {
    // Key rotation: retry once with forced refresh
    certs = await fetchGoogleSecureTokenCerts(true);
    certPem = certs[header.kid];
  }
  if (!certPem) {
    throw new Error('Token signing key was not found in Google certificates.');
  }

  const signedContent = `${parts[0]}.${parts[1]}`;
  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(signedContent);
  verifier.end();
  const isSignatureValid = verifier.verify(certPem, signatureBytes);
  if (!isSignatureValid) {
    throw new Error('Firebase ID token signature verification failed.');
  }

  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  if (payload.iss !== expectedIssuer) {
    throw new Error('Firebase ID token issuer mismatch.');
  }
  if (payload.aud !== projectId) {
    throw new Error('Firebase ID token audience mismatch.');
  }
  if (typeof payload.sub !== 'string' || payload.sub.length === 0 || payload.sub.length > 128) {
    throw new Error('Invalid Firebase user UID.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Your session has expired. Please sign in again.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Firebase ID token issued-at time is invalid.');
  }
  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) {
    throw new Error('Firebase ID token auth_time is invalid.');
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email.toLowerCase().trim() : '',
    emailVerified: payload.email_verified === true,
    name: typeof payload.name === 'string' ? payload.name : undefined,
    claims: payload,
  };
}

export function buildPermissionsForAdminRole(role: ServerAdminRole): AdminPermissions {
  return {
    canManageFinance: ['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(role),
    canManageOperations: ['SUPER_ADMIN', 'OPERATIONS_ADMIN'].includes(role),
    canManageSupport: ['SUPER_ADMIN', 'SUPPORT_ADMIN'].includes(role),
    canManageContent: ['SUPER_ADMIN', 'CONTENT_ADMIN'].includes(role),
    canManageUsers: ['SUPER_ADMIN', 'OPERATIONS_ADMIN'].includes(role),
    canProcessSettlements: ['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(role),
    canProcessRefunds: ['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(role),
    canViewLedger: ['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(role),
    canConfigureProviders: ['SUPER_ADMIN', 'FINANCE_ADMIN'].includes(role),
  };
}

function getTrustedAdminEmailSet(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  );
}

function getTrustedAdminUidSet(): Set<string> {
  return new Set(
    (process.env.ADMIN_UIDS || '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)
  );
}

function getServerRoleOverride(uid: string, email: string): ServerAdminRole {
  const rawMap = process.env.ADMIN_ROLE_MAP;
  if (rawMap) {
    try {
      const parsed = JSON.parse(rawMap) as Record<string, string>;
      const candidate = parsed[uid] || parsed[email];
      if (candidate && VALID_SERVER_ADMIN_ROLES.includes(candidate as ServerAdminRole)) {
        return candidate as ServerAdminRole;
      }
    } catch {
      // Ignore malformed env JSON
    }
  }
  return 'SUPER_ADMIN';
}

export function resolveTrustedAdmin(authUser: VerifiedAuthUser | undefined): TrustedAdminContext | null {
  if (!authUser) return null;

  const allowedUids = getTrustedAdminUidSet();
  const allowedEmails = getTrustedAdminEmailSet();

  if (allowedUids.has(authUser.uid)) {
    const role = getServerRoleOverride(authUser.uid, authUser.email);
    return {
      uid: authUser.uid,
      email: authUser.email,
      role,
      permissions: buildPermissionsForAdminRole(role),
      source: 'SERVER_UID_ALLOWLIST',
    };
  }

  // Strictly require verified email before granting allowlist admin access
  if (authUser.email && authUser.emailVerified && allowedEmails.has(authUser.email)) {
    const role = getServerRoleOverride(authUser.uid, authUser.email);
    return {
      uid: authUser.uid,
      email: authUser.email,
      role,
      permissions: buildPermissionsForAdminRole(role),
      source: 'SERVER_VERIFIED_EMAIL_ALLOWLIST',
    };
  }

  return null;
}

export function extractBearerToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export const requireAuth = async (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      error: 'Please sign in to continue.',
      code: 'AUTH_REQUIRED',
    });
  }

  try {
    req.authUser = await verifyFirebaseIdToken(token);
    next();
  } catch (err: any) {
    return res.status(401).json({
      error: err?.message || 'Invalid or expired session.',
      code: 'INVALID_AUTH_TOKEN',
    });
  }
};

export const requireAdmin = async (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      error: 'Please sign in with an administrator account.',
      code: 'AUTH_REQUIRED',
    });
  }

  try {
    const verifiedUser = await verifyFirebaseIdToken(token);
    req.authUser = verifiedUser;

    const adminContext = resolveTrustedAdmin(verifiedUser);
    if (!adminContext) {
      return res.status(403).json({
        authorized: false,
        error: 'Access denied: this account does not have administrator privileges.',
        code: 'ADMIN_UNAUTHORIZED',
      });
    }

    req.adminContext = adminContext;
    next();
  } catch (err: any) {
    return res.status(401).json({
      error: err?.message || 'Invalid or expired session.',
      code: 'INVALID_AUTH_TOKEN',
    });
  }
};
