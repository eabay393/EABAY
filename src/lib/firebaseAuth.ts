import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from './firebase';
import { doc, getDoc, setDoc } from './firebase';
import { auth, db, isFirebaseConfigured } from './firebase';
import { formatFirebaseAuthError, isTransientNetworkAuthError, upsertFirebaseUserProfile } from './authHelpers';
import { cloudStorageService } from './storage/cloudStorageService';
import { submitBusinessVerificationToServer } from './adminVerificationService';
import {
  buildIndependentBusinessId,
  getBusinessCollectionForRole,
  inferBusinessRoleFromCategory,
  mergeRolesArray,
} from './accountRoles';
import { isRecordVerified } from './verificationStatus';
import type { UserProfile } from '../types';

export type AccountRole = 'customer' | 'business' | 'admin';
export type BusinessVerificationState = 'pending' | 'under_review' | 'verified' | 'rejected' | 'suspended';

export interface EabayBusinessProfile {
  id: string;
  businessId?: string;
  businessType?: string;
  ownerId: string;
  businessName: string;
  category: string;
  description: string;
  region?: string;
  address?: string;
  logoUrl?: string;
  coverUrl?: string;
  galleryImages?: string[];
  website?: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    tiktok?: string;
    youtube?: string;
  };
  openingHours?: string;
  location: string;
  country: string;
  countryCode: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  verificationStatus: BusinessVerificationState;
  isVerified?: boolean;
  approvedAt?: number;
  reviewedAt?: number;
  reviewedBy?: string;
  reviewedByName?: string;
  rejectionReason?: string | null;
  requestedDocumentsNote?: string | null;
  publishingEnabled: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CustomerSignupInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
  phone: string;
  whatsapp: string;
  country: string;
  countryCode?: string;
  avatarFile?: File | null;
}

export interface BusinessSignupInput extends CustomerSignupInput {
  businessName: string;
  businessCategory: string;
  businessDescription: string;
  businessLocation: string;
  businessLogoFile?: File | null;
}

export interface AuthActionResult {
  ok: boolean;
  user?: UserProfile;
  business?: EabayBusinessProfile | null;
  needsEmailVerification?: boolean;
  cancelled?: boolean;
  warning?: string;
  error?: string;
}

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;

export function validateUsername(username: string): string | null {
  const clean = username.trim();
  if (clean.length < 3 || clean.length > 32) {
    return 'Username must be between 3 and 32 characters.';
  }
  if (!USERNAME_REGEX.test(clean)) {
    return 'Username may only contain letters, numbers, dots, underscores, and hyphens.';
  }
  return null;
}

export function slugifyText(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'business'}-${Date.now().toString(36)}`;
}

async function ensureLocalPersistence(): Promise<void> {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch {
    // Browser may restrict persistence inside private iframe; Firebase falls back gracefully
  }
}

/**
 * Uploads a user image through our authenticated backend to server file storage.
 * User ID controls ownership; the server stores the binary file.
 */
async function uploadImageViaBackend(
  file: File,
  bucket: 'profile-images' | 'business-banners',
  previousUrl?: string,
  options?: { onProgress?: (percent: number) => void; entityId?: string }
): Promise<{ url?: string; fileId?: string; error?: string }> {
  const result = await cloudStorageService.uploadFile(file, file.name, bucket, {
    previousUrl,
    entityId: options?.entityId,
    entityType: bucket === 'profile-images' ? 'profile_avatar' : 'business_logo',
    onProgress: options?.onProgress,
  });
  if (!result.success || !result.url) {
    return { error: result.error || 'Could not upload image. Please try again.' };
  }
  return { url: result.publicUrl || result.url, fileId: result.fileId };
}

export async function fetchFirebaseUserProfile(uid: string): Promise<UserProfile | null> {
  if (!uid) return null;
  try {
    const [snap, privateSnap] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDoc(doc(db, 'users', uid, 'private', 'info')).catch(() => null),
    ]);
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, any>;
    const pii = privateSnap?.exists() ? (privateSnap.data() as Record<string, any>) : {};

    const rawRole = data.role || 'customer';
    const rawActiveRole = data.activeRole || rawRole;
    const rawRoles = Array.isArray(data.roles)
      ? data.roles.map((r: unknown) => String(r))
      : undefined;

    return {
      uid,
      email: data.email || pii.email || auth.currentUser?.email || '',
      displayName: data.displayName || data.name || auth.currentUser?.displayName || 'Customer',
      name: data.name || data.displayName,
      username: data.username || pii.username,
      phone: data.phone || pii.phone,
      whatsapp: data.whatsapp || pii.whatsapp,
      country: data.country || pii.country,
      region: data.region || pii.region,
      city: data.city || pii.city,
      address: data.address || pii.address,
      accountType: data.accountType || (rawRole === 'customer' ? 'customer' : 'business'),
      role: rawRole,
      activeRole: rawActiveRole,
      roles: rawRoles,
      status: data.status,
      isVerified: isRecordVerified(data.verificationStatus || data.status, data.isVerified),
      verificationStatus: data.verificationStatus ? String(data.verificationStatus) : undefined,
      approvedAt:
        typeof data.approvedAt?.toMillis === 'function'
          ? data.approvedAt.toMillis()
          : Number(data.approvedAt) || undefined,
      reviewedAt:
        typeof data.reviewedAt?.toMillis === 'function'
          ? data.reviewedAt.toMillis()
          : Number(data.reviewedAt) || undefined,
      reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
      reviewedByName: data.reviewedByName ? String(data.reviewedByName) : undefined,
      rejectionReason: data.rejectionReason ? String(data.rejectionReason) : undefined,
      driverVerified: data.driverVerified === true,
      driverVerificationStatus: data.driverVerificationStatus ? String(data.driverVerificationStatus) : undefined,
      profileCompleted: data.profileCompleted,
      businessName: data.businessName,
      businessType: data.businessType,
      businessId: data.businessId,
      restaurantId: data.restaurantId,
      shopId: data.shopId,
      hotelId: data.hotelId,
      photoURL: Object.prototype.hasOwnProperty.call(data, 'photoURL')
        ? (data.photoURL || undefined)
        : (auth.currentUser?.photoURL || undefined),
      preferredLanguage: data.preferredLanguage,
      createdAt:
        typeof data.createdAt?.toMillis === 'function'
          ? data.createdAt.toMillis()
          : Number(data.createdAt) || Date.now(),
    } as UserProfile;
  } catch {
    return null;
  }
}

export async function fetchOwnBusinessProfile(firebaseUid: string): Promise<EabayBusinessProfile | null> {
  if (!firebaseUid) return null;
  try {
    const snap = await getDoc(doc(db, 'users', firebaseUid, 'private', 'business'));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, any>;
    return {
      id: String(d.businessId || d.id || `biz_${firebaseUid}`),
      businessId: String(d.businessId || d.id || `biz_${firebaseUid}`),
      businessType: d.businessType ? String(d.businessType) : undefined,
      ownerId: firebaseUid,
      businessName: String(d.businessName || ''),
      category: String(d.category || 'Other'),
      description: String(d.description || ''),
      region: d.region ? String(d.region) : undefined,
      address: d.address ? String(d.address) : undefined,
      logoUrl: d.logoUrl || undefined,
      coverUrl: d.coverUrl || undefined,
      galleryImages: Array.isArray(d.galleryImages) ? d.galleryImages : undefined,
      website: d.website || undefined,
      socialLinks: d.socialLinks && typeof d.socialLinks === 'object' ? d.socialLinks : undefined,
      openingHours: d.openingHours || undefined,
      location: String(d.location || ''),
      country: String(d.country || ''),
      countryCode: String(d.countryCode || 'ZA'),
      phone: d.phone,
      whatsapp: d.whatsapp,
      email: d.email,
      verificationStatus: (d.verificationStatus || 'pending') as BusinessVerificationState,
      isVerified: isRecordVerified(d.verificationStatus, d.isVerified),
      approvedAt:
        typeof d.approvedAt?.toMillis === 'function'
          ? d.approvedAt.toMillis()
          : Number(d.approvedAt) || undefined,
      reviewedAt:
        typeof d.reviewedAt?.toMillis === 'function'
          ? d.reviewedAt.toMillis()
          : Number(d.reviewedAt) || undefined,
      reviewedBy: d.reviewedBy ? String(d.reviewedBy) : undefined,
      reviewedByName: d.reviewedByName ? String(d.reviewedByName) : undefined,
      rejectionReason: d.rejectionReason || null,
      requestedDocumentsNote: d.requestedDocumentsNote || null,
      publishingEnabled: Boolean(d.publishingEnabled),
      createdAt: Number(d.createdAt || Date.now()),
      updatedAt: Number(d.updatedAt || Date.now()),
    };
  } catch {
    return null;
  }
}

export async function saveOwnBusinessProfile(
  firebaseUid: string,
  input: {
    businessName: string;
    category: string;
    description: string;
    location: string;
    country?: string;
    countryCode?: string;
    email?: string;
    phone?: string;
    whatsapp?: string;
    logoFile?: File | null;
    existingLogoUrl?: string;
    explicitBusinessType?: string;
    existingBusinessId?: string;
    existingRoles?: string[];
  }
): Promise<{ ok: boolean; business?: EabayBusinessProfile; error?: string }> {
  if (!auth.currentUser || auth.currentUser.uid !== firebaseUid) {
    return { ok: false, error: 'You must be signed in as the business owner.' };
  }

  let logoUrl = input.existingLogoUrl;
  if (input.logoFile) {
    const up = await uploadImageViaBackend(input.logoFile, 'business-banners', input.existingLogoUrl);
    if (up.error) return { ok: false, error: up.error };
    logoUrl = up.url;
  }

  const inferredRole = inferBusinessRoleFromCategory(input.category, input.explicitBusinessType);
  const collectionName = getBusinessCollectionForRole(inferredRole);
  const businessTypeCode =
    inferredRole === 'restaurant'
      ? 'RESTAURANT'
      : inferredRole === 'hotel'
        ? 'HOTEL'
        : inferredRole === 'rider'
          ? 'RIDER'
          : 'SELLER';

  const now = Date.now();
  const businessId = buildIndependentBusinessId(inferredRole, firebaseUid, input.existingBusinessId);
  const business: EabayBusinessProfile = {
    id: businessId,
    businessId,
    businessType: businessTypeCode,
    ownerId: firebaseUid,
    businessName: input.businessName.trim().slice(0, 150),
    category: input.category.trim().slice(0, 100),
    description: input.description.trim().slice(0, 290),
    ...(logoUrl ? { logoUrl } : {}),
    location: input.location.trim().slice(0, 120),
    country: (input.country || '').trim().slice(0, 100),
    countryCode: (input.countryCode || 'ZA').trim().slice(0, 8),
    ...(input.phone ? { phone: input.phone.trim().slice(0, 40) } : {}),
    ...(input.whatsapp ? { whatsapp: input.whatsapp.trim().slice(0, 40) } : {}),
    ...(input.email ? { email: input.email.trim().slice(0, 254) } : {}),
    verificationStatus: 'pending',
    publishingEnabled: false,
    createdAt: now,
    updatedAt: now,
  };

  try {
    // Allowed by Firestore rules: /users/{uid}/private/{docId} validated with isValidUserPII
    await setDoc(
      doc(db, 'users', firebaseUid, 'private', 'business'),
      {
        email: business.email || auth.currentUser.email || '',
        phone: business.phone || '',
        whatsapp: business.whatsapp || '',
        country: business.country,
        city: business.location,
        address: business.description,
        id: business.id,
        businessId: business.id,
        businessType: businessTypeCode,
        businessName: business.businessName,
        category: business.category,
        description: business.description,
        ...(logoUrl ? { logoUrl } : {}),
        location: business.location,
        countryCode: business.countryCode,
        verificationStatus: business.verificationStatus,
        publishingEnabled: business.publishingEnabled,
        createdAt: business.createdAt,
        updatedAt: business.updatedAt,
      },
      { merge: true }
    );

    const updatedRoles = mergeRolesArray(input.existingRoles, inferredRole);
    const roleSpecificIdPatch =
      inferredRole === 'restaurant'
        ? { restaurantId: business.id }
        : inferredRole === 'seller'
          ? { shopId: business.id }
          : inferredRole === 'hotel'
            ? { hotelId: business.id }
            : {};

    await setDoc(
      doc(db, 'users', firebaseUid),
      {
        role: inferredRole,
        activeRole: inferredRole,
        roles: updatedRoles,
        businessId: business.id,
        businessName: business.businessName,
        businessType: business.category,
        accountType: 'business',
        status: 'UNDER_REVIEW',
        ...roleSpecificIdPatch,
      },
      { merge: true }
    );

    // Write strictly to the matching public collection — never put a restaurant in shops!
    if (collectionName === 'restaurants') {
      await setDoc(
        doc(db, 'restaurants', business.id),
        {
          id: business.id,
          ownerId: firebaseUid,
          ownerName: auth.currentUser.displayName || business.businessName,
          name: business.businessName,
          cuisine: [business.category || 'Restaurant'],
          description: business.description,
          ...(logoUrl ? { logoUrl } : {}),
          email: business.email || auth.currentUser.email || '',
          phone: business.phone || '',
          whatsapp: business.whatsapp || business.phone || '',
          country: business.country || '',
          countryCode: business.countryCode || 'ZA',
          city: business.location || '',
          location: {
            city: business.location || '',
            country: business.country || '',
            countryCode: business.countryCode || 'ZA',
            address: business.location || '',
          },
          status: 'UNDER_REVIEW',
          rating: 5.0,
          reviewCount: 0,
          isOpen: false,
          isPublished: false,
          hasDelivery: true,
          hasTakeaway: true,
          hasEatIn: false,
          deliveryFee: 0,
          deliveryRadius: 15,
          deliveryTimeMin: 20,
          deliveryTimeMax: 45,
          minOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
        { merge: true }
      ).catch((restErr) => {
        console.warn('Could not sync restaurant storefront record:', restErr);
      });
    } else if (collectionName === 'shops') {
      await setDoc(
        doc(db, 'shops', business.id),
        {
          id: business.id,
          ownerId: firebaseUid,
          ownerName: auth.currentUser.displayName || business.businessName,
          name: business.businessName,
          category: business.category,
          description: business.description,
          ...(logoUrl ? { logoUrl } : {}),
          email: business.email || auth.currentUser.email || '',
          phone: business.phone || '',
          whatsapp: business.whatsapp || business.phone || '',
          country: business.country || '',
          countryCode: business.countryCode || 'ZA',
          city: business.location || '',
          address: business.location || '',
          status: 'UNDER_REVIEW',
          rating: 5.0,
          reviewCount: 0,
          isOpen: false,
          isPublished: false,
          hasDelivery: true,
          hasPickup: true,
          deliveryFee: 0,
          deliveryRadius: 15,
          minOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
        { merge: true }
      ).catch((shopErr) => {
        console.warn('Could not sync business storefront record:', shopErr);
      });
    }

    // Submit to backend persistent verification queue (status forced to UNDER_REVIEW)
    await submitBusinessVerificationToServer({
      businessId: business.id,
      businessType: businessTypeCode === 'RESTAURANT' ? 'RESTAURANT' : 'SELLER',
      businessName: business.businessName,
      ownerName: auth.currentUser.displayName || business.businessName,
      email: business.email || auth.currentUser.email || '',
      phone: business.phone || '',
      country: business.country || '',
      countryCode: business.countryCode || 'ZA',
      city: business.location || '',
      address: business.location || '',
      logoUrl: business.logoUrl,
    }).catch(() => {});

    return { ok: true, business };
  } catch (err: any) {
    return { ok: false, error: formatFirebaseAuthError(err) };
  }
}

export async function registerCustomerAccount(input: CustomerSignupInput): Promise<AuthActionResult> {
  const usernameErr = validateUsername(input.username);
  if (usernameErr) return { ok: false, error: usernameErr };
  if (input.password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }

  try {
    await ensureLocalPersistence();
    const cred = await createUserWithEmailAndPassword(auth, input.email.trim().toLowerCase(), input.password);
    const fbUser = cred.user;

    await updateProfile(fbUser, { displayName: input.fullName.trim() }).catch(() => {});

    let avatarUrl: string | undefined;
    let warning: string | undefined;
    if (input.avatarFile) {
      const up = await uploadImageViaBackend(input.avatarFile, 'profile-images');
      if (up.url) {
        avatarUrl = up.url;
        await updateProfile(fbUser, { photoURL: avatarUrl }).catch(() => {});
      } else if (up.error) {
        warning = `Account created, but profile picture upload failed: ${up.error}`;
      }
    }

    const profile = await upsertFirebaseUserProfile(fbUser, {
      displayName: input.fullName.trim(),
      name: input.fullName.trim(),
      phone: input.phone.trim(),
      whatsapp: (input.whatsapp || input.phone).trim(),
      country: input.country.trim(),
      role: 'customer',
      profileCompleted: true,
      ...(avatarUrl ? { photoURL: avatarUrl } : {}),
    });

    // Save non-sensitive username + country fields on profile
    await setDoc(
      doc(db, 'users', fbUser.uid),
      {
        username: input.username.trim().toLowerCase(),
        country: input.country.trim(),
        accountType: 'customer',
      },
      { merge: true }
    ).catch(() => {});

    await sendEmailVerification(fbUser).catch(() => {});

    return {
      ok: true,
      user: {
        ...profile,
        username: input.username.trim().toLowerCase(),
        country: input.country.trim(),
        whatsapp: (input.whatsapp || input.phone).trim(),
        accountType: 'customer',
      } as UserProfile,
      warning,
    };
  } catch (err: any) {
    return { ok: false, error: formatFirebaseAuthError(err) };
  }
}

export async function registerBusinessAccount(input: BusinessSignupInput): Promise<AuthActionResult> {
  const usernameErr = validateUsername(input.username);
  if (usernameErr) return { ok: false, error: usernameErr };
  if (input.password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }
  if (!input.businessName.trim() || !input.businessDescription.trim() || !input.businessLocation.trim()) {
    return { ok: false, error: 'Please complete all required business fields.' };
  }

  try {
    await ensureLocalPersistence();
    const cred = await createUserWithEmailAndPassword(auth, input.email.trim().toLowerCase(), input.password);
    const fbUser = cred.user;

    await updateProfile(fbUser, { displayName: input.fullName.trim() }).catch(() => {});

    const warnings: string[] = [];
    let avatarUrl: string | undefined;
    if (input.avatarFile) {
      const up = await uploadImageViaBackend(input.avatarFile, 'profile-images');
      if (up.url) {
        avatarUrl = up.url;
        await updateProfile(fbUser, { photoURL: avatarUrl }).catch(() => {});
      } else if (up.error) {
        warnings.push(`Profile photo: ${up.error}`);
      }
    }

    const inferredRole = inferBusinessRoleFromCategory(input.businessCategory);
    const initialRoles = mergeRolesArray(['customer'], inferredRole);

    const profile = await upsertFirebaseUserProfile(fbUser, {
      displayName: input.fullName.trim(),
      name: input.fullName.trim(),
      phone: input.phone.trim(),
      whatsapp: (input.whatsapp || input.phone).trim(),
      country: input.country.trim(),
      role: inferredRole,
      status: 'UNDER_REVIEW',
      businessName: input.businessName.trim(),
      businessType: input.businessCategory.trim(),
      profileCompleted: true,
      ...(avatarUrl ? { photoURL: avatarUrl } : {}),
    });

    await setDoc(
      doc(db, 'users', fbUser.uid),
      {
        username: input.username.trim().toLowerCase(),
        country: input.country.trim(),
        accountType: 'business',
        role: inferredRole,
        activeRole: inferredRole,
        roles: initialRoles,
      },
      { merge: true }
    ).catch(() => {});

    const bizRes = await saveOwnBusinessProfile(fbUser.uid, {
      businessName: input.businessName,
      category: input.businessCategory,
      description: input.businessDescription,
      location: input.businessLocation,
      country: input.country,
      countryCode: input.countryCode,
      email: input.email,
      phone: input.phone,
      whatsapp: input.whatsapp || input.phone,
      logoFile: input.businessLogoFile,
      existingRoles: initialRoles,
    });
    if (!bizRes.ok && bizRes.error) {
      warnings.push(`Business profile: ${bizRes.error}`);
    }

    await sendEmailVerification(fbUser).catch(() => {});

    const roleIdField =
      inferredRole === 'restaurant'
        ? { restaurantId: bizRes.business?.id }
        : inferredRole === 'seller'
          ? { shopId: bizRes.business?.id }
          : inferredRole === 'hotel'
            ? { hotelId: bizRes.business?.id }
            : {};

    return {
      ok: true,
      user: {
        ...profile,
        role: inferredRole,
        activeRole: inferredRole,
        roles: initialRoles,
        username: input.username.trim().toLowerCase(),
        country: input.country.trim(),
        whatsapp: (input.whatsapp || input.phone).trim(),
        accountType: 'business',
        businessId: bizRes.business?.id,
        businessName: input.businessName.trim(),
        businessType: input.businessCategory.trim(),
        ...roleIdField,
      } as UserProfile,
      business: bizRes.business || null,
      warning: warnings.length > 0 ? warnings.join(' | ') : undefined,
    };
  } catch (err: any) {
    return { ok: false, error: formatFirebaseAuthError(err) };
  }
}

export async function signInWithEmailPassword(email: string, password: string): Promise<AuthActionResult> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please sign in using your registered email address.' };
  }
  if (!password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  try {
    await ensureLocalPersistence();
    let cred;
    try {
      cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    } catch (firstErr: any) {
      if (!isTransientNetworkAuthError(firstErr)) throw firstErr;
      await new Promise((r) => setTimeout(r, 400));
      cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    }
    const fbUser = cred.user;
    const [profile, business] = await Promise.all([
      fetchFirebaseUserProfile(fbUser.uid),
      fetchOwnBusinessProfile(fbUser.uid),
    ]);

    const resolved =
      profile || (await upsertFirebaseUserProfile(fbUser));

    return {
      ok: true,
      user: resolved,
      business,
    };
  } catch (err: any) {
    return { ok: false, error: formatFirebaseAuthError(err) };
  }
}

let googlePopupInFlight = false;

export async function signInWithGoogleFirebase(): Promise<AuthActionResult> {
  if (!isFirebaseConfigured) {
    return {
      ok: false,
      error: 'Google sign-in is disabled in local mode. Please sign in with email and password.',
    };
  }
  if (googlePopupInFlight) {
    return {
      ok: false,
      cancelled: true,
      error: 'Google sign-in window is already open. Please finish signing in or try again.',
    };
  }

  // Call signInWithPopup synchronously inside the click gesture (browserLocalPersistence
  // is already initialized in firebase.ts) so browsers do not block or cancel the popup.
  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');
  provider.setCustomParameters({ prompt: 'select_account' });

  googlePopupInFlight = true;
  try {
    const cred = await signInWithPopup(auth, provider);
    const fbUser = cred.user;
    const [existing, business] = await Promise.all([
      fetchFirebaseUserProfile(fbUser.uid),
      fetchOwnBusinessProfile(fbUser.uid),
    ]);
    const resolved =
      existing ||
      (await upsertFirebaseUserProfile(fbUser).catch(() => ({
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
        photoURL: fbUser.photoURL || undefined,
        role: 'customer',
        createdAt: Date.now(),
      })));
    return {
      ok: true,
      user: resolved,
      business,
    };
  } catch (err: any) {
    const code = String(err?.code || '').trim();
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        ok: false,
        cancelled: true,
        error: 'Google sign-in window was closed before completing sign-in.',
      };
    }
    return { ok: false, error: formatFirebaseAuthError(err) };
  } finally {
    googlePopupInFlight = false;
  }
}

export async function sendPasswordRecoveryEmail(email: string): Promise<{ ok: boolean; error?: string }> {
  const clean = email.trim().toLowerCase();
  if (!clean || !clean.includes('@')) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  try {
    try {
      await sendPasswordResetEmail(auth, clean);
    } catch (firstErr: any) {
      if (!isTransientNetworkAuthError(firstErr)) throw firstErr;
      await new Promise((r) => setTimeout(r, 400));
      await sendPasswordResetEmail(auth, clean);
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: formatFirebaseAuthError(err) };
  }
}

export async function resendVerificationEmail(
  explicitUser?: User | null
): Promise<{ ok: boolean; error?: string }> {
  const current = explicitUser ?? auth.currentUser;
  if (!current) {
    return { ok: false, error: 'Sign in first to resend your email verification link.' };
  }
  try {
    await sendEmailVerification(current);
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: formatFirebaseAuthError(err) };
  }
}

export async function firebaseSignOutCompletely(): Promise<void> {
  try {
    await signOut(auth);
  } catch {
    // Ensure local sensitive cache is still wiped
  }

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key === 'eabay_active_user') {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  } catch {
    // Ignore storage access errors in restricted iframes
  }
}

export async function updateOwnFirebaseProfile(
  uid: string,
  input: {
    fullName?: string;
    username?: string;
    phone?: string;
    whatsapp?: string;
    country?: string;
    region?: string;
    city?: string;
    address?: string;
    avatarFile?: File | null;
    removeAvatar?: boolean;
    previousPhotoUrl?: string;
    onUploadProgress?: (percent: number) => void;
  }
): Promise<{ ok: boolean; profile?: Partial<UserProfile>; error?: string }> {
  const fbUser = auth.currentUser;
  if (!fbUser || fbUser.uid !== uid) {
    return { ok: false, error: 'You can only update your own profile.' };
  }

  let nextPhotoUrl: string | undefined = input.removeAvatar ? '' : input.previousPhotoUrl;
  if (input.avatarFile) {
    const up = await uploadImageViaBackend(input.avatarFile, 'profile-images', input.previousPhotoUrl, {
      onProgress: input.onUploadProgress,
      entityId: uid,
    });
    if (up.error) return { ok: false, error: up.error };
    nextPhotoUrl = up.url;
  } else if (input.removeAvatar && input.previousPhotoUrl) {
    await cloudStorageService.deleteByLocation(input.previousPhotoUrl).catch(() => {});
  }

  const cleanUsername =
    input.username !== undefined
      ? input.username
          .trim()
          .replace(/^@+/, '')
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, '')
          .slice(0, 64)
      : undefined;

  if (cleanUsername !== undefined && cleanUsername.length > 0 && cleanUsername.length < 3) {
    return { ok: false, error: 'Username must be at least 3 characters (letters, numbers, dots, underscores, or hyphens).' };
  }

  try {
    const cleanName = input.fullName !== undefined ? input.fullName.trim().slice(0, 120) : undefined;
    if (cleanName !== undefined || nextPhotoUrl !== undefined) {
      await updateProfile(fbUser, {
        ...(cleanName !== undefined ? { displayName: cleanName } : {}),
        ...(nextPhotoUrl !== undefined ? { photoURL: nextPhotoUrl || '' } : {}),
      }).catch(() => {});
    }

    const userDocPatch: Record<string, any> = {
      updatedAt: Date.now(),
      ...(cleanName !== undefined ? { displayName: cleanName, name: cleanName } : {}),
      ...(cleanUsername !== undefined ? { username: cleanUsername } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim().slice(0, 40) } : {}),
      ...(input.whatsapp !== undefined ? { whatsapp: input.whatsapp.trim().slice(0, 40) } : {}),
      ...(input.country !== undefined ? { country: input.country.trim().slice(0, 80) } : {}),
      ...(input.region !== undefined ? { region: input.region.trim().slice(0, 120) } : {}),
      ...(input.city !== undefined ? { city: input.city.trim().slice(0, 120) } : {}),
      ...(input.address !== undefined ? { address: input.address.trim().slice(0, 300) } : {}),
      ...(nextPhotoUrl !== undefined ? { photoURL: nextPhotoUrl || '' } : {}),
    };

    const updated = await upsertFirebaseUserProfile(fbUser, {
      ...(cleanName !== undefined ? { displayName: cleanName, name: cleanName } : {}),
      ...(cleanUsername !== undefined ? { username: cleanUsername } : {}),
      ...(input.phone !== undefined ? { phone: input.phone.trim().slice(0, 40) } : {}),
      ...(input.whatsapp !== undefined ? { whatsapp: input.whatsapp.trim().slice(0, 40) } : {}),
      ...(input.address !== undefined ? { address: input.address.trim().slice(0, 300) } : {}),
      ...(nextPhotoUrl !== undefined ? { photoURL: nextPhotoUrl || '' } : {}),
    });

    await Promise.all([
      setDoc(doc(db, 'users', uid), userDocPatch, { merge: true }),
      setDoc(
        doc(db, 'users', uid, 'private', 'info'),
        {
          ownerId: uid,
          updatedAt: Date.now(),
          ...(cleanUsername !== undefined ? { username: cleanUsername } : {}),
          ...(input.phone !== undefined ? { phone: input.phone.trim().slice(0, 40) } : {}),
          ...(input.whatsapp !== undefined ? { whatsapp: input.whatsapp.trim().slice(0, 40) } : {}),
          ...(input.country !== undefined ? { country: input.country.trim().slice(0, 80) } : {}),
          ...(input.region !== undefined ? { region: input.region.trim().slice(0, 120) } : {}),
          ...(input.city !== undefined ? { city: input.city.trim().slice(0, 120) } : {}),
          ...(input.address !== undefined ? { address: input.address.trim().slice(0, 300) } : {}),
        },
        { merge: true }
      ).catch(() => {}),
    ]);

    return {
      ok: true,
      profile: {
        ...updated,
        ...(cleanName !== undefined ? { displayName: cleanName, name: cleanName } : {}),
        ...(cleanUsername !== undefined ? { username: cleanUsername } : {}),
        ...(input.phone !== undefined ? { phone: input.phone.trim() } : {}),
        ...(input.whatsapp !== undefined ? { whatsapp: input.whatsapp.trim() } : {}),
        ...(input.country !== undefined ? { country: input.country.trim() } : {}),
        ...(input.region !== undefined ? { region: input.region.trim() } : {}),
        ...(input.city !== undefined ? { city: input.city.trim() } : {}),
        ...(input.address !== undefined ? { address: input.address.trim() } : {}),
        ...(nextPhotoUrl !== undefined ? { photoURL: nextPhotoUrl || undefined } : {}),
      } as Partial<UserProfile>,
    };
  } catch (err: any) {
    return { ok: false, error: formatFirebaseAuthError(err) };
  }
}
