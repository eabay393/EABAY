import type { User } from './firebase';
import { doc, getDoc, writeBatch } from './firebase';
import { auth, db, firebaseProjectId, isFirebaseConfigured } from './firebase';
import type { UserProfile } from '../types';

const ALLOWED_CLIENT_ROLES = new Set([
  'customer',
  'restaurant',
  'restaurant_owner',
  'seller',
  'rider',
  'service',
  'service_provider',
  'employer',
  'hotel',
  'hotel_manager',
  'printing',
  'printer',
]);

export function normalizeClientRole(role: unknown): string {
  if (typeof role !== 'string') return 'customer';
  const normalized = role.trim().toLowerCase();
  if (!normalized || normalized === 'admin') return 'customer';
  return ALLOWED_CLIENT_ROLES.has(normalized) ? normalized : 'customer';
}

export function isTransientNetworkAuthError(err: any): boolean {
  const code = String(err?.code || '').trim();
  return code === 'auth/network-request-failed';
}

export function formatFirebaseAuthError(err: any): string {
  const code = String(err?.code || '').trim();
  const rawMessage = String(err?.message || '').replace(/^Firebase:\s*/i, '').trim();
  const isExpectedLocalDisabled = code === 'auth/operation-not-allowed' && !isFirebaseConfigured;
  const isBenignUserCancellation =
    code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request';

  if ((code || rawMessage) && !isExpectedLocalDisabled && !isBenignUserCancellation) {
    if (isTransientNetworkAuthError(err)) {
      console.warn('Transient auth network error:', { code, message: rawMessage, project: firebaseProjectId });
    } else {
      console.error('Auth/Database error:', { code, message: rawMessage, project: firebaseProjectId });
    }
  }

  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in or reset your password.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 8 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support for assistance.';
    case 'auth/operation-not-allowed':
      return !isFirebaseConfigured
        ? rawMessage || 'Google sign-in is disabled in local mode. Please sign in with email and password.'
        : 'This sign-in option is currently unavailable. Please try another method or contact support.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method. Please sign in with Email & Password first.';
    case 'auth/unauthorized-domain': {
      const host =
        typeof window !== 'undefined' && window.location?.hostname
          ? window.location.hostname
          : 'this website';
      return `Google sign-in is not yet authorized for "${host}". Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains, or sign in with Email & Password.`;
    }
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing sign-in.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again, or use Email & Password.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in request was cancelled. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign back in before completing this action.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/internal-error':
      return 'Google sign-in could not complete in this window. Please open the app directly in a new tab or sign in with Email & Password.';
    case 'permission-denied':
      return 'You do not have permission to perform this action. Please make sure you are signed in.';
    default:
      if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('Missing or insufficient permissions')) {
        return 'Access denied. Please sign in again and retry.';
      }
      if (rawMessage.includes('API key not valid') || rawMessage.includes('auth/invalid-api-key')) {
        return 'Sign-in service is temporarily unavailable. Please try again later.';
      }
      return 'Something went wrong while processing your request. Please try again.';
  }
}

const userProfileQueues = new Map<string, Promise<any>>();

export function upsertFirebaseUserProfile(
  firebaseUser: User,
  overrides: Partial<UserProfile> & Record<string, any> = {}
): Promise<UserProfile> {
  const prev = userProfileQueues.get(firebaseUser.uid) ?? Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(() => runUpsertFirebaseUserProfile(firebaseUser, overrides));
  userProfileQueues.set(firebaseUser.uid, next);
  next.finally(() => {
    if (userProfileQueues.get(firebaseUser.uid) === next) {
      userProfileQueues.delete(firebaseUser.uid);
    }
  });
  return next;
}

async function runUpsertFirebaseUserProfile(
  firebaseUser: User,
  overrides: Partial<UserProfile> & Record<string, any> = {}
): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const existingSnap = await getDoc(userRef);

  if (existingSnap.exists()) {
    const existingData = existingSnap.data() as Record<string, any>;
    const existingRole = normalizeClientRole(existingData.role);
    const nextRole = overrides.role ? normalizeClientRole(overrides.role) : existingRole;

    const clamp = (val: unknown, max: number) => String(val ?? '').trim().slice(0, max);
    const patch: Record<string, any> = {};
    if (firebaseUser.email && existingData.email !== firebaseUser.email) {
      patch.email = clamp(firebaseUser.email, 254);
    }
    if (overrides.displayName !== undefined) patch.displayName = clamp(overrides.displayName, 120);
    if (overrides.name !== undefined) patch.name = clamp(overrides.name, 120);
    if (overrides.phone !== undefined) patch.phone = clamp(overrides.phone, 40);
    if (overrides.role !== undefined) patch.role = nextRole;
    if (overrides.status !== undefined) patch.status = clamp(overrides.status, 40);
    if (overrides.profileCompleted !== undefined) patch.profileCompleted = Boolean(overrides.profileCompleted);
    if (overrides.businessName !== undefined) patch.businessName = clamp(overrides.businessName, 120);
    if (overrides.businessType !== undefined) patch.businessType = clamp(overrides.businessType, 80);
    if (overrides.businessId !== undefined) patch.businessId = clamp(overrides.businessId, 128);
    if (overrides.isOpen !== undefined) patch.isOpen = Boolean(overrides.isOpen);
    if (overrides.photoURL !== undefined) patch.photoURL = clamp(overrides.photoURL, 999);
    if (overrides.preferredLanguage !== undefined) patch.preferredLanguage = clamp(overrides.preferredLanguage, 16);

    const privatePiiPatch: Record<string, any> = {};
    if (patch.email !== undefined) privatePiiPatch.email = patch.email;
    if (patch.phone !== undefined) privatePiiPatch.phone = patch.phone;
    if (overrides.whatsapp !== undefined) privatePiiPatch.whatsapp = overrides.whatsapp;
    if (overrides.address !== undefined) privatePiiPatch.address = overrides.address;

    if (Object.keys(patch).length > 0 || Object.keys(privatePiiPatch).length > 0) {
      const batch = writeBatch(db);
      if (Object.keys(patch).length > 0) {
        batch.set(userRef, patch, { merge: true });
      }
      if (Object.keys(privatePiiPatch).length > 0) {
        batch.set(doc(db, 'users', firebaseUser.uid, 'private', 'info'), privatePiiPatch, { merge: true });
      }
      await batch.commit();
    }

    const merged = { ...existingData, ...patch };
    return {
      uid: firebaseUser.uid,
      email: merged.email || firebaseUser.email || '',
      displayName: merged.displayName || firebaseUser.displayName || 'Customer',
      name: merged.name,
      phone: merged.phone,
      role: normalizeClientRole(merged.role),
      status: merged.status,
      profileCompleted: merged.profileCompleted,
      businessName: merged.businessName,
      businessType: merged.businessType,
      businessId: merged.businessId,
      photoURL: merged.photoURL || firebaseUser.photoURL || undefined,
      preferredLanguage: merged.preferredLanguage,
      createdAt:
        typeof merged.createdAt?.toMillis === 'function'
          ? merged.createdAt.toMillis()
          : Number(merged.createdAt) || Date.now(),
    };
  }

  const now = Date.now();
  const clamp = (val: unknown, max: number) => String(val ?? '').trim().slice(0, max);
  const initialRole = normalizeClientRole(overrides.role || 'customer');
  const initialProfile: Record<string, any> = {
    uid: firebaseUser.uid,
    email: clamp(firebaseUser.email || overrides.email || '', 254),
    displayName: clamp(overrides.displayName || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Customer', 120),
    role: initialRole,
    createdAt: now,
  };

  if (overrides.name) initialProfile.name = clamp(overrides.name, 120);
  if (overrides.phone) initialProfile.phone = clamp(overrides.phone, 40);
  if (overrides.status) initialProfile.status = clamp(overrides.status, 40);
  if (overrides.profileCompleted !== undefined) initialProfile.profileCompleted = Boolean(overrides.profileCompleted);
  if (overrides.businessName) initialProfile.businessName = clamp(overrides.businessName, 120);
  if (overrides.businessType) initialProfile.businessType = clamp(overrides.businessType, 80);
  if (overrides.businessId) initialProfile.businessId = clamp(overrides.businessId, 128);
  if (overrides.isOpen !== undefined) initialProfile.isOpen = Boolean(overrides.isOpen);
  if (overrides.photoURL || firebaseUser.photoURL) {
    initialProfile.photoURL = clamp(overrides.photoURL || firebaseUser.photoURL, 999);
  }
  if (overrides.preferredLanguage) initialProfile.preferredLanguage = clamp(overrides.preferredLanguage, 16);

  const privatePii: Record<string, any> = {
    email: initialProfile.email,
    updatedAt: now,
  };
  if (initialProfile.phone) privatePii.phone = initialProfile.phone;
  if (overrides.whatsapp) privatePii.whatsapp = overrides.whatsapp;
  if (overrides.address) privatePii.address = overrides.address;

  const batch = writeBatch(db);
  batch.set(userRef, initialProfile);
  batch.set(doc(db, 'users', firebaseUser.uid, 'private', 'info'), privatePii, { merge: true });
  await batch.commit();

  return {
    uid: firebaseUser.uid,
    email: initialProfile.email,
    displayName: initialProfile.displayName,
    name: initialProfile.name,
    phone: initialProfile.phone,
    role: initialProfile.role,
    status: initialProfile.status,
    profileCompleted: initialProfile.profileCompleted,
    businessName: initialProfile.businessName,
    businessType: initialProfile.businessType,
    businessId: initialProfile.businessId,
    photoURL: initialProfile.photoURL,
    preferredLanguage: initialProfile.preferredLanguage,
    createdAt: now,
  };
}
