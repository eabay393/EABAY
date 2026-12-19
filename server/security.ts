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

const SECURE_TOKEN_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const DEFAULT_BOOTSTRAPPED_ADMIN_EMAILS = ['psowbma18@gmail.com'];

const VALID_SERVER_ADMIN_ROLES: ServerAdminRole[] = [
  'SUPER_ADMIN',
  'FINANCE_ADMIN',
  'OPERATIONS_ADMIN',
  'SUPPORT_ADMIN',
  'CONTENT_ADMIN',
];

function cleanFirebaseEnv(raw?: string): string {
  return String(raw || '')
    .trim()
    .replace(/^[,\s]+|[,\s]+$/g, '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

export function loadFirebaseProjectId(): string {
  let fileProjectId = '';
  try {
    const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (parsed?.projectId && typeof parsed.projectId === 'string') {
        fileProjectId = parsed.projectId.trim();
      }
    }
  } catch {
    // Fallback below
  }

  const envProjectId = cleanFirebaseEnv(
    process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID
  );
  if (fileProjectId) {
    return fileProjectId;
  }
  return envProjectId;
}

export const ACTIVE_FIREBASE_PROJECT_ID = loadFirebaseProjectId();

let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

function parseMaxAgeSeconds(cacheControl: string | null): number {
  if (!cacheControl) return 3600;
  const match = cacheControl.match(/max-age=(\d+)/i);
  if (!match) return 3600;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed > 60 ? parsed : 3600;
}

export async function fetchGoogleSecureTokenCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && certsExpiresAt > now && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }

  const response = await fetch(SECURE_TOKEN_CERTS_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (HTTP ${response.status})`);
  }

  const certs = (await response.json()) as Record<string, string>;
  const maxAge = parseMaxAgeSeconds(response.headers.get('cache-control'));
  cachedCerts = certs;
  certsExpiresAt = Date.now() + maxAge * 1000;
  return cachedCerts;
}

function decodeBase64UrlJson<T = Record<string, any>>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const raw = Buffer.from(padded, 'base64').toString('utf8');
  return JSON.parse(raw) as T;
}

export interface TokenVerificationOptions {
  projectId?: string;
  getPublicKeyForKid?: (kid: string) => Promise<string | undefined>;
  nowSeconds?: number;
}

/**
 * Cryptographically verifies a Firebase Auth ID token (RS256 JWT).
 * Checks algorithm, key ID, signature against Google SecureToken X.509 certs,
 * audience, issuer, subject, issued-at, auth_time, and expiration.
 */
export async function verifyFirebaseIdToken(
  idToken: string,
  options: TokenVerificationOptions = {}
): Promise<VerifiedAuthUser> {
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Missing Firebase ID token');
  }

  const parts = idToken.trim().split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed Firebase ID token');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  let header: { alg?: string; kid?: string };
  let payload: Record<string, any>;

  try {
    header = decodeBase64UrlJson(headerB64);
    payload = decodeBase64UrlJson(payloadB64);
  } catch {
    throw new Error('Invalid Firebase ID token encoding');
  }

  if (header.alg !== 'RS256' || !header.kid || typeof header.kid !== 'string') {
    throw new Error('Unsupported or missing token signing algorithm/key ID');
  }

  const projectId = options.projectId || loadFirebaseProjectId();
  if (!projectId) {
    throw new Error('Firebase project ID is not configured on the server');
  }

  const nowSec = options.nowSeconds ?? Math.floor(Date.now() / 1000);

  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Firebase ID token has expired');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Firebase ID token issued-at claim is invalid');
  }
  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) {
    throw new Error('Firebase ID token auth_time claim is invalid');
  }
  if (payload.aud !== projectId) {
    throw new Error('Firebase ID token audience mismatch');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Firebase ID token issuer mismatch');
  }
  if (typeof payload.sub !== 'string' || payload.sub.length === 0 || payload.sub.length > 128) {
    throw new Error('Firebase ID token subject (uid) is invalid');
  }

  let publicKeyPem: string | undefined;
  if (options.getPublicKeyForKid) {
    publicKeyPem = await options.getPublicKeyForKid(header.kid);
  } else {
    let certs = await fetchGoogleSecureTokenCerts(false);
    publicKeyPem = certs[header.kid];
    if (!publicKeyPem) {
      certs = await fetchGoogleSecureTokenCerts(true);
      publicKeyPem = certs[header.kid];
    }
  }

  if (!publicKeyPem) {
    throw new Error('Unknown Firebase signing key ID');
  }

  const signedContent = `${headerB64}.${payloadB64}`;
  const sigNorm = signatureB64.replace(/-/g, '+').replace(/_/g, '/');
  const sigPadded = sigNorm + '='.repeat((4 - (sigNorm.length % 4)) % 4);
  const signatureBytes = Buffer.from(sigPadded, 'base64');

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(signedContent);
  verifier.end();

  const isSignatureValid = verifier.verify(publicKeyPem, signatureBytes);
  if (!isSignatureValid) {
    throw new Error('Invalid Firebase ID token signature');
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
  const configured = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return new Set(configured.length > 0 ? configured : DEFAULT_BOOTSTRAPPED_ADMIN_EMAILS);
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
      // Ignore malformed env JSON and fall back to SUPER_ADMIN for allowlisted admins
    }
  }
  return 'SUPER_ADMIN';
}

/**
 * Resolves administrator authorization ONLY from server-controlled sources
 * (verified Firebase UID allowlist or email_verified Firebase email allowlist).
 * Never trusts client headers (`x-admin-role`), request body roles, or user-editable Firestore profiles.
 */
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
      error: 'Authentication required. Supply a valid Firebase ID token in Authorization: Bearer <token>.',
      code: 'AUTH_REQUIRED',
    });
  }

  try {
    req.authUser = await verifyFirebaseIdToken(token);
    next();
  } catch (err: any) {
    return res.status(401).json({
      error: err?.message || 'Invalid or expired authentication token.',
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
      error: 'Authentication required for administrator resources.',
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
        error: 'Permission denied: Account does not have server-verified administrator privileges.',
        code: 'ADMIN_UNAUTHORIZED',
      });
    }

    req.adminContext = adminContext;
    next();
  } catch (err: any) {
    return res.status(401).json({
      error: err?.message || 'Invalid or expired authentication token.',
      code: 'INVALID_AUTH_TOKEN',
    });
  }
};
