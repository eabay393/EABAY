import type { User } from 'firebase/auth';
import { doc, getDoc, writeBatch } from 'firebase/firestore';
import { auth, db, firebaseProjectId } from './firebase';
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

export function formatFirebaseAuthError(err: any): string {
  const code = String(err?.code || '').trim();
  const rawMessage = String(err?.message || '').replace(/^Firebase:\s*/i, '').trim();
  const activeProject = firebaseProjectId || 'gen-lang-client-0422452231';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in or reset your password.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled in Firebase Authentication.';
    case 'auth/operation-not-allowed':
      return `This sign-in provider is not enabled for Firebase project "${activeProject}". Enable Email/Password and Google Sign-In in Firebase Console -> Authentication -> Sign-in method.`;
    case 'auth/unauthorized-domain':
      return `This host domain is not authorized for Firebase project "${activeProject}". Add this domain under Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before signing in.';
    case 'auth/popup-blocked':
      return 'Google sign-in popup was blocked by your browser. Please allow popups and try again.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in request was cancelled. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign back in before completing this action.';
    case 'auth/network-request-failed':
      return 'Network error contacting Firebase Authentication. Please check your connection and try again.';
    case 'auth/internal-error':
      return 'Browser blocked the Google sign-in window or third-party storage inside this embedded preview. Open EABAY in a new tab or sign in with Email & Password.';
    case 'permission-denied':
      return `Firestore denied access for project "${activeProject}". Ensure Firestore security rules are deployed and your account is signed in.`;
    default:
      if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('Missing or insufficient permissions')) {
        return `Firestore denied permission for project "${activeProject}". Ensure Firestore rules are deployed.`;
      }
      if (rawMessage.includes('API key not valid') || rawMessage.includes('auth/invalid-api-key')) {
        return `Firebase Web SDK API key configuration for "${activeProject}" is invalid or incomplete.`;
      }
      return rawMessage || 'Authentication request failed. Please try again.';
  }
}

export async function syncSupabaseAuthClaim(explicitUser?: User | null): Promise<void> {
  const current = explicitUser ?? auth.currentUser;
  if (!current) return;
  try {
    const token = await current.getIdToken();
    const res = await fetch('/api/auth/supabase-claim', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json().catch(() => ({}));
    if (json?.updated && auth.currentUser?.uid === current.uid) {
      await current.getIdToken(true).catch(() => {});
    }
  } catch {
    // Non-fatal if Supabase claim helper endpoint is unavailable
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

    const patch: Record<string, any> = {};
    if (firebaseUser.email && existingData.email !== firebaseUser.email) {
      patch.email = firebaseUser.email;
    }
    if (overrides.displayName !== undefined) patch.displayName = overrides.displayName;
    if (overrides.name !== undefined) patch.name = overrides.name;
    if (overrides.phone !== undefined) patch.phone = overrides.phone;
    if (overrides.role !== undefined) patch.role = nextRole;
    if (overrides.status !== undefined) patch.status = overrides.status;
    if (overrides.profileCompleted !== undefined) patch.profileCompleted = overrides.profileCompleted;
    if (overrides.businessName !== undefined) patch.businessName = overrides.businessName;
    if (overrides.businessType !== undefined) patch.businessType = overrides.businessType;
    if (overrides.businessId !== undefined) patch.businessId = overrides.businessId;
    if (overrides.isOpen !== undefined) patch.isOpen = overrides.isOpen;
    if (overrides.photoURL !== undefined) patch.photoURL = overrides.photoURL;
    if (overrides.preferredLanguage !== undefined) patch.preferredLanguage = overrides.preferredLanguage;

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
  const initialRole = normalizeClientRole(overrides.role || 'customer');
  const initialProfile: Record<string, any> = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || overrides.email || '',
    displayName: (overrides.displayName || firebaseUser.displayName || 'Customer').trim(),
    role: initialRole,
    createdAt: now,
  };

  if (overrides.name) initialProfile.name = overrides.name;
  if (overrides.phone) initialProfile.phone = overrides.phone;
  if (overrides.status) initialProfile.status = overrides.status;
  if (overrides.profileCompleted !== undefined) initialProfile.profileCompleted = overrides.profileCompleted;
  if (overrides.businessName) initialProfile.businessName = overrides.businessName;
  if (overrides.businessType) initialProfile.businessType = overrides.businessType;
  if (overrides.businessId) initialProfile.businessId = overrides.businessId;
  if (overrides.isOpen !== undefined) initialProfile.isOpen = overrides.isOpen;
  if (overrides.photoURL || firebaseUser.photoURL) {
    initialProfile.photoURL = overrides.photoURL || firebaseUser.photoURL;
  }
  if (overrides.preferredLanguage) initialProfile.preferredLanguage = overrides.preferredLanguage;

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
