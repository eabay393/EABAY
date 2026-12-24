import type { User } from './firebase';
import type { AdminRole } from '../types';
import { auth } from './firebase';

export interface ServerAdminVerificationResult {
  authorized: boolean;
  uid?: string;
  email?: string;
  role?: AdminRole;
  source?: string;
  projectId?: string;
  permissions?: Record<string, boolean>;
  error?: string;
}

/**
 * Returns the active session token (sole authentication source).
 * Sent as `Authorization: Bearer <token>` to the backend for
 * verification on protected API and file storage routes.
 */
export async function getFirebaseIdToken(explicitUser?: User | null): Promise<string | null> {
  const current = explicitUser ?? auth.currentUser;
  if (!current) return null;
  try {
    return await current.getIdToken();
  } catch {
    return null;
  }
}

export async function getActiveAccessToken(explicitUser?: User | null): Promise<string | null> {
  return getFirebaseIdToken(explicitUser);
}

export async function getAuthHeaders(
  explicitUser?: User | null,
  extraHeaders: Record<string, string> = {}
): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  const token = await getFirebaseIdToken(explicitUser);
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function verifyServerAdminAccess(
  explicitUser?: User | null
): Promise<ServerAdminVerificationResult> {
  const token = await getFirebaseIdToken(explicitUser);
  if (!token) {
    return { authorized: false, error: 'Authentication required' };
  }

  try {
    const res = await fetch('/api/admin/verify-access', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.authorized) {
      return {
        authorized: false,
        error: data.error || 'Administrator access denied',
      };
    }
    return data as ServerAdminVerificationResult;
  } catch (err: any) {
    return {
      authorized: false,
      error: err?.message || 'Unable to verify administrator privileges',
    };
  }
}
