import {
  auth,
  db,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  runTransaction,
  stripUndefinedFields,
} from './firebase';
import { writeMarketplaceNotification } from './merchantPaymentService';

export const LUCKY_RESERVATION_TTL_MS = 30 * 60 * 1000; // 30-minute temporary hold for unpaid reservations

/**
 * Shared E-DIGITAL Firestore persistence service.
 * All services connect to the user's SINGLE existing Firebase Auth UID (`auth.currentUser.uid`).
 * Private identity fields (such as optional Lucky seller passport numbers/photos) are stored
 * ONLY under `users/{uid}/private/edigital` and NEVER copied to public listings.
 */

export type SchoolRoleType = 'student' | 'teacher' | 'school';
export type LuckyCategory = 'Cars' | 'Laptops' | 'Phones' | 'Electronics' | 'Home & Appliances' | 'Other';
export type NewsCategory =
  | 'Local'
  | 'Community'
  | 'Business'
  | 'Education'
  | 'Tech'
  | 'Jobs'
  | 'Events'
  | 'Announcements';
export type MeetingPrivacy = 'PUBLIC' | 'FOLLOWERS' | 'REQUEST';
export type NearbyCategory =
  | 'Businesses'
  | 'Schools'
  | 'Restaurants'
  | 'Shops'
  | 'Jobs'
  | 'Professional Services'
  | 'Opportunities'
  | 'Community Info';

export interface EDigitalUserProfile {
  uid: string;
  fullName: string;
  email: string;
  whatsapp: string;
  streetAddress: string;
  city: string;
  country: string;
  photoURL: string;
  bio?: string;
  // EABAY School role & details (linked to same Firebase account)
  schoolRole?: SchoolRoleType;
  schoolName?: string;
  subjects?: string;
  gradeOrLevel?: string;
  qualifications?: string;
  // Optional meeting link for EABAY News profile
  meetingUrl?: string;
  meetingPrivacy?: MeetingPrivacy;
  updatedAt: number;
}

export interface LuckyPrivateIdentity {
  ownerId: string;
  fullName: string;
  whatsapp: string;
  streetAddress: string;
  email: string;
  passportNumber?: string;
  passportPhotoUrl?: string;
  updatedAt: number;
}

export interface LuckyNumberSlot {
  value: string;
  status: 'AVAILABLE' | 'RESERVED' | 'SOLD';
  price?: number;
  selectedByUid?: string;
  selectedByName?: string;
  selectedAt?: number;
  reservedUntil?: number;
  inquiryId?: string;
}

export function isLuckySlotEffectivelyAvailable(slot: LuckyNumberSlot, now = Date.now()): boolean {
  if (slot.status === 'AVAILABLE') return true;
  if (slot.status === 'RESERVED' && typeof slot.reservedUntil === 'number' && slot.reservedUntil <= now) {
    return true;
  }
  return false;
}

export function getLuckySlotPrice(listing: Pick<LuckyListing, 'price'>, slot?: LuckyNumberSlot): number {
  if (slot && typeof slot.price === 'number' && Number.isFinite(slot.price) && slot.price >= 0) {
    return slot.price;
  }
  return Number(listing.price) || 0;
}

export function computeLuckySelectionTotal(
  listing: Pick<LuckyListing, 'price' | 'numbers'>,
  selectedValues: string[]
): number {
  const byValue = new Map(listing.numbers.map((s) => [s.value, s]));
  return selectedValues.reduce((sum, val) => sum + getLuckySlotPrice(listing, byValue.get(val)), 0);
}

export interface LuckyListing {
  id: string;
  ownerId: string;
  sellerName: string;
  sellerPhotoURL?: string;
  sellerWhatsapp: string;
  sellerLocation: string;
  city: string;
  country: string;
  title: string;
  description: string;
  termsAndPolicy?: string;
  category: LuckyCategory;
  imageUrl: string;
  galleryImages?: string[];
  price: number;
  currency: string;
  numbers: LuckyNumberSlot[];
  status: 'ACTIVE' | 'PAUSED' | 'CLOSED';
  createdAt: number;
  updatedAt: number;
}

export interface LuckyInquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  ownerId: string;
  buyerId: string;
  buyerName: string;
  buyerWhatsapp: string;
  buyerEmail?: string;
  selectedNumbers: string[];
  totalAmount: number;
  currency: string;
  message: string;
  paymentMethod?: string;
  paymentReference?: string;
  paymentProofUrl?: string;
  paymentStatus?: string;
  status: 'NEW' | 'CONTACTED' | 'CLOSED';
  createdAt: number;
  updatedAt?: number;
}

export interface SchoolProfile {
  id: string;
  ownerId: string;
  name: string;
  logoUrl?: string;
  coverUrl?: string;
  description: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  whatsapp: string;
  email: string;
  website?: string;
  curriculum?: string;
  teachers: Array<{ name: string; subject: string; email?: string }>;
  createdAt: number;
  updatedAt: number;
}

export interface SchoolAnnouncement {
  id: string;
  ownerId: string;
  schoolId?: string;
  authorName: string;
  authorRole: SchoolRoleType;
  title: string;
  content: string;
  category: 'Notice' | 'Academic' | 'Event' | 'Resource';
  meetingUrl?: string;
  createdAt: number;
}

export interface NewsPost {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL?: string;
  category: NewsCategory;
  content: string;
  imageUrl?: string;
  city: string;
  country: string;
  meetingUrl?: string;
  meetingPrivacy?: MeetingPrivacy;
  likeCount: number;
  likedBy: string[];
  commentCount: number;
  shareCount: number;
  reportCount: number;
  status: 'ACTIVE' | 'HIDDEN';
  createdAt: number;
  updatedAt: number;
}

export interface NewsComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhotoURL?: string;
  text: string;
  createdAt: number;
}

export interface NewsFollow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: number;
}

export interface NearbyListing {
  id: string;
  ownerId: string;
  category: NearbyCategory;
  title: string;
  description: string;
  city: string;
  country: string;
  address: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  imageUrl?: string;
  status: 'ACTIVE' | 'PAUSED';
  createdAt: number;
  updatedAt: number;
}

// Short in-memory cache so navigating between tabs stays fast without duplicate reads
const cache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL_MS = 45_000;

function readCache<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function writeCache(key: string, data: any) {
  cache.set(key, { data, ts: Date.now() });
}

export function invalidateEDigitalCache(prefix?: string) {
  if (!prefix) {
    cache.clear();
    return;
  }
  for (const k of Array.from(cache.keys())) {
    if (k.startsWith(prefix)) cache.delete(k);
  }
}

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Please sign in with your EABAY account first.');
  return uid;
}

function genId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

// ---------------------------------------------------------------------------
// 1. Unified E-Digital User Profile (1 Firebase Account across all services)
// ---------------------------------------------------------------------------
export async function fetchEDigitalProfile(uid: string): Promise<EDigitalUserProfile | null> {
  if (!uid) return null;
  const cached = readCache<EDigitalUserProfile>(`profile:${uid}`);
  if (cached) return cached;
  const snap = await getDoc(doc(db, 'edigitalProfiles', uid)).catch(() => null);
  if (!snap || !snap.exists()) return null;
  const data = { ...(snap.data() as EDigitalUserProfile), uid: snap.id };
  writeCache(`profile:${uid}`, data);
  return data;
}

export async function saveEDigitalProfile(
  patch: Partial<Omit<EDigitalUserProfile, 'uid' | 'updatedAt'>>
): Promise<EDigitalUserProfile> {
  const uid = requireUid();
  const existing = await fetchEDigitalProfile(uid);
  const next: EDigitalUserProfile = {
    uid,
    fullName: (patch.fullName ?? existing?.fullName ?? auth.currentUser?.displayName ?? '').trim().slice(0, 120),
    email: (patch.email ?? existing?.email ?? auth.currentUser?.email ?? '').trim().slice(0, 254),
    whatsapp: (patch.whatsapp ?? existing?.whatsapp ?? '').trim().slice(0, 40),
    streetAddress: (patch.streetAddress ?? existing?.streetAddress ?? '').trim().slice(0, 240),
    city: (patch.city ?? existing?.city ?? '').trim().slice(0, 100),
    country: (patch.country ?? existing?.country ?? '').trim().slice(0, 80),
    photoURL: (patch.photoURL ?? existing?.photoURL ?? auth.currentUser?.photoURL ?? '').trim().slice(0, 999),
    bio: (patch.bio ?? existing?.bio ?? '').trim().slice(0, 500),
    schoolRole: patch.schoolRole ?? existing?.schoolRole,
    schoolName: (patch.schoolName ?? existing?.schoolName ?? '').trim().slice(0, 160),
    subjects: (patch.subjects ?? existing?.subjects ?? '').trim().slice(0, 240),
    gradeOrLevel: (patch.gradeOrLevel ?? existing?.gradeOrLevel ?? '').trim().slice(0, 80),
    qualifications: (patch.qualifications ?? existing?.qualifications ?? '').trim().slice(0, 300),
    meetingUrl: (patch.meetingUrl ?? existing?.meetingUrl ?? '').trim().slice(0, 500),
    meetingPrivacy: patch.meetingPrivacy ?? existing?.meetingPrivacy ?? 'PUBLIC',
    updatedAt: Date.now(),
  };
  await setDoc(doc(db, 'edigitalProfiles', uid), stripUndefinedFields(next), { merge: true });
  writeCache(`profile:${uid}`, next);
  return next;
}

// ---------------------------------------------------------------------------
// 2. EABAY Lucky — Private Seller Identity (Strictly owner/admin only)
// ---------------------------------------------------------------------------
export async function fetchLuckyPrivateIdentity(uid: string): Promise<LuckyPrivateIdentity | null> {
  if (!uid || auth.currentUser?.uid !== uid) return null;
  const snap = await getDoc(doc(db, 'users', uid, 'private', 'edigital')).catch(() => null);
  if (!snap || !snap.exists()) return null;
  return snap.data() as LuckyPrivateIdentity;
}

export async function saveLuckyPrivateIdentity(
  input: Omit<LuckyPrivateIdentity, 'ownerId' | 'updatedAt'>
): Promise<LuckyPrivateIdentity> {
  const uid = requireUid();
  const payload: LuckyPrivateIdentity = {
    ownerId: uid,
    fullName: input.fullName.trim().slice(0, 120),
    whatsapp: input.whatsapp.trim().slice(0, 40),
    streetAddress: input.streetAddress.trim().slice(0, 240),
    email: input.email.trim().slice(0, 254),
    passportNumber: input.passportNumber?.trim().slice(0, 64) || '',
    passportPhotoUrl: input.passportPhotoUrl?.trim().slice(0, 999) || '',
    updatedAt: Date.now(),
  };
  await setDoc(doc(db, 'users', uid, 'private', 'edigital'), stripUndefinedFields(payload), { merge: true });
  return payload;
}

// ---------------------------------------------------------------------------
// 3. EABAY Lucky — Public Listings & Inquiries
// ---------------------------------------------------------------------------
export async function fetchLuckyListings(force = false): Promise<LuckyListing[]> {
  if (!force) {
    const cached = readCache<LuckyListing[]>('lucky:listings');
    if (cached) return cached;
  }
  const snap = await getDocs(query(collection(db, 'luckyListings'), orderBy('createdAt', 'desc'), limit(80))).catch(
    async () => getDocs(query(collection(db, 'luckyListings'), limit(80)))
  );
  const items = snap.docs
    .map((d) => ({ ...(d.data() as LuckyListing), id: d.id }))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  writeCache('lucky:listings', items);
  return items;
}

export async function saveLuckyListing(
  input: Omit<LuckyListing, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<LuckyListing> {
  const uid = requireUid();
  const id = input.id || genId('lucky');
  const now = Date.now();
  const existingSnap = input.id ? await getDoc(doc(db, 'luckyListings', id)).catch(() => null) : null;
  const createdAt = existingSnap?.exists() ? Number((existingSnap.data() as any).createdAt) || now : now;
  const record: LuckyListing = {
    ...input,
    id,
    ownerId: uid,
    createdAt,
    updatedAt: now,
  };
  await setDoc(doc(db, 'luckyListings', id), stripUndefinedFields(record), { merge: true });
  invalidateEDigitalCache('lucky:');
  return record;
}

export async function deleteLuckyListing(listingId: string): Promise<void> {
  requireUid();
  await deleteDoc(doc(db, 'luckyListings', listingId));
  invalidateEDigitalCache('lucky:');
}

export async function reserveLuckyNumbers(params: {
  listing: LuckyListing;
  selectedNumbers: string[];
  buyerName: string;
  buyerWhatsapp: string;
  message: string;
  paymentMethod?: string;
  paymentReference?: string;
  paymentProofUrl?: string;
  paymentStatus?: string;
}): Promise<LuckyInquiry> {
  const uid = requireUid();
  if (!params.selectedNumbers.length) {
    throw new Error('Select at least one available lucky number.');
  }
  const uniqueNumbers = Array.from(new Set(params.selectedNumbers));
  const now = Date.now();
  const reservedUntil = now + LUCKY_RESERVATION_TTL_MS;
  const inquiryId = genId('linq');
  const trimmedRef = (params.paymentReference || '').trim().slice(0, 120);
  const resolvedPaymentStatus =
    params.paymentStatus ||
    (trimmedRef || params.paymentProofUrl ? 'PAYMENT_REFERENCE_SUBMITTED' : 'AWAITING_PAYMENT');

  const listingRef = doc(db, 'luckyListings', params.listing.id);
  const inquiryRef = doc(db, 'luckyInquiries', inquiryId);

  const createdInquiry = await runTransaction(db, async (tx) => {
    const freshSnap = await tx.get(listingRef);
    if (!freshSnap.exists()) {
      throw new Error('This Lucky listing is no longer available.');
    }
    const freshListing = { ...(freshSnap.data() as LuckyListing), id: freshSnap.id };
    if (freshListing.status !== 'ACTIVE') {
      throw new Error('This Lucky listing is currently paused or closed.');
    }

    const slotByVal = new Map<string, LuckyNumberSlot>(
      (freshListing.numbers || []).map((s) => [s.value, s])
    );

    for (const num of uniqueNumbers) {
      const slot = slotByVal.get(num);
      if (!slot) {
        throw new Error(`Number ${num} does not exist on this listing.`);
      }
      if (slot.status === 'SOLD') {
        throw new Error(`Number ${num} has already been confirmed and sold.`);
      }
      const isExpiredHold =
        slot.status === 'RESERVED' &&
        typeof slot.reservedUntil === 'number' &&
        slot.reservedUntil <= now;
      if (slot.status === 'RESERVED' && !isExpiredHold && slot.selectedByUid !== uid) {
        throw new Error(`Number ${num} is currently reserved by another customer. Please choose another number.`);
      }
    }

    const updatedNumbers: LuckyNumberSlot[] = (freshListing.numbers || []).map((slot) => {
      if (uniqueNumbers.includes(slot.value)) {
        return {
          ...slot,
          status: 'RESERVED' as const,
          selectedByUid: uid,
          selectedByName: params.buyerName.trim().slice(0, 120),
          selectedAt: now,
          reservedUntil,
          inquiryId,
        };
      }
      // Auto-release expired unpaid reservations in the same atomic transaction
      if (
        slot.status === 'RESERVED' &&
        typeof slot.reservedUntil === 'number' &&
        slot.reservedUntil <= now
      ) {
        return {
          value: slot.value,
          ...(typeof slot.price === 'number' ? { price: slot.price } : {}),
          status: 'AVAILABLE' as const,
        };
      }
      return slot;
    });

    const totalAmount = computeLuckySelectionTotal(freshListing, uniqueNumbers);
    const inquiry: LuckyInquiry = {
      id: inquiryId,
      listingId: freshListing.id,
      listingTitle: freshListing.title,
      ownerId: freshListing.ownerId,
      buyerId: uid,
      buyerName: params.buyerName.trim().slice(0, 120),
      buyerWhatsapp: params.buyerWhatsapp.trim().slice(0, 40),
      buyerEmail: auth.currentUser?.email || '',
      selectedNumbers: uniqueNumbers,
      totalAmount,
      currency: freshListing.currency,
      message: params.message.trim().slice(0, 600),
      paymentMethod: params.paymentMethod || undefined,
      paymentReference: trimmedRef || undefined,
      paymentProofUrl: params.paymentProofUrl || undefined,
      paymentStatus: resolvedPaymentStatus,
      status: 'NEW',
      createdAt: now,
      updatedAt: now,
    };

    tx.update(listingRef, stripUndefinedFields({ numbers: updatedNumbers, updatedAt: now }));
    tx.set(inquiryRef, stripUndefinedFields(inquiry));
    return inquiry;
  });

  invalidateEDigitalCache('lucky:');

  // Real Firestore notifications to both Seller and Buyer
  void writeMarketplaceNotification({
    recipientUid: createdInquiry.ownerId,
    role: 'seller',
    type: trimmedRef || params.paymentProofUrl ? 'PAYMENT_PROOF_SUBMITTED' : 'LUCKY_NUMBER_RESERVED',
    title: `Lucky #${uniqueNumbers.join(', ')} Reserved`,
    message: `${createdInquiry.buyerName} reserved [${uniqueNumbers.join(', ')}] on "${createdInquiry.listingTitle}" (${createdInquiry.currency} ${createdInquiry.totalAmount.toLocaleString()}).${trimmedRef ? ` Ref: ${trimmedRef}` : ''}${params.paymentProofUrl ? ' Proof attached.' : ''}`,
    relatedEntityType: 'LUCKY_INQUIRY',
    relatedEntityId: createdInquiry.id,
    priority: 'HIGH',
  });
  void writeMarketplaceNotification({
    recipientUid: uid,
    role: 'customer',
    type: 'LUCKY_NUMBER_RESERVED',
    title: `Lucky #${uniqueNumbers.join(', ')} Reserved (30 min hold)`,
    message: `Your numbers [${uniqueNumbers.join(', ')}] on "${createdInquiry.listingTitle}" are reserved. Complete payment and send your reference to the seller to confirm.`,
    relatedEntityType: 'LUCKY_INQUIRY',
    relatedEntityId: createdInquiry.id,
    priority: 'NORMAL',
  });

  return createdInquiry;
}

export async function fetchLuckyInquiriesForOwner(uid: string): Promise<LuckyInquiry[]> {
  if (!uid) return [];
  const snap = await getDocs(
    query(collection(db, 'luckyInquiries'), where('ownerId', '==', uid), limit(60))
  ).catch(() => null);
  if (!snap) return [];
  return snap.docs
    .map((d) => ({ ...(d.data() as LuckyInquiry), id: d.id }))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function fetchLuckyInquiriesForBuyer(uid: string): Promise<LuckyInquiry[]> {
  if (!uid) return [];
  const snap = await getDocs(
    query(collection(db, 'luckyInquiries'), where('buyerId', '==', uid), limit(60))
  ).catch(() => null);
  if (!snap) return [];
  return snap.docs
    .map((d) => ({ ...(d.data() as LuckyInquiry), id: d.id }))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function updateLuckyInquiryStatus(
  id: string,
  status: LuckyInquiry['status'],
  paymentStatus?: string,
  inquiryMeta?: Pick<LuckyInquiry, 'listingId' | 'buyerId' | 'selectedNumbers' | 'listingTitle'>
): Promise<void> {
  requireUid();
  const now = Date.now();
  const upperPay = String(paymentStatus || '').toUpperCase();
  const inquiryRef = doc(db, 'luckyInquiries', id);

  if (inquiryMeta?.listingId && (upperPay === 'PAYMENT_CONFIRMED' || upperPay === 'PAYMENT_REJECTED')) {
    const listingRef = doc(db, 'luckyListings', inquiryMeta.listingId);
    await runTransaction(db, async (tx) => {
      const lSnap = await tx.get(listingRef);
      tx.set(
        inquiryRef,
        stripUndefinedFields({ status, paymentStatus, updatedAt: now }),
        { merge: true }
      );
      if (lSnap.exists()) {
        const lData = lSnap.data() as LuckyListing;
        const targetSet = new Set(inquiryMeta.selectedNumbers || []);
        const nextNumbers: LuckyNumberSlot[] = (lData.numbers || []).map((slot) => {
          if (!targetSet.has(slot.value)) return slot;
          if (upperPay === 'PAYMENT_CONFIRMED') {
            return {
              ...slot,
              status: 'SOLD' as const,
              inquiryId: id,
            };
          }
          // PAYMENT_REJECTED -> release back to AVAILABLE only if held by this inquiry/buyer
          if (slot.status === 'RESERVED' && (!slot.inquiryId || slot.inquiryId === id || slot.selectedByUid === inquiryMeta.buyerId)) {
            return {
              value: slot.value,
              ...(typeof slot.price === 'number' ? { price: slot.price } : {}),
              status: 'AVAILABLE' as const,
            };
          }
          return slot;
        });
        tx.update(listingRef, stripUndefinedFields({ numbers: nextNumbers, updatedAt: now }));
      }
    });
    invalidateEDigitalCache('lucky:');
  } else {
    await setDoc(
      inquiryRef,
      stripUndefinedFields({ status, paymentStatus, updatedAt: now }),
      { merge: true }
    );
  }

  if (inquiryMeta?.buyerId && (upperPay === 'PAYMENT_CONFIRMED' || upperPay === 'PAYMENT_REJECTED')) {
    const confirmed = upperPay === 'PAYMENT_CONFIRMED';
    void writeMarketplaceNotification({
      recipientUid: inquiryMeta.buyerId,
      role: 'customer',
      type: confirmed ? 'PAYMENT_CONFIRMED' : 'PAYMENT_REJECTED',
      title: confirmed
        ? `Lucky Payment Confirmed — #${(inquiryMeta.selectedNumbers || []).join(', ')}`
        : `Lucky Payment Rejected — #${(inquiryMeta.selectedNumbers || []).join(', ')}`,
      message: confirmed
        ? `The seller confirmed payment for your numbers [${(inquiryMeta.selectedNumbers || []).join(', ')}] on "${inquiryMeta.listingTitle}". Your selection is locked and completed.`
        : `The seller could not verify payment for [${(inquiryMeta.selectedNumbers || []).join(', ')}] on "${inquiryMeta.listingTitle}". Those numbers have been released.`,
      relatedEntityType: 'LUCKY_INQUIRY',
      relatedEntityId: id,
      priority: 'HIGH',
    });
  }
}

export async function updateLuckyInquiryPayment(
  id: string,
  patch: { paymentReference?: string; paymentProofUrl?: string; paymentStatus?: string; paymentMethod?: string },
  notify?: { ownerId?: string; listingTitle?: string; selectedNumbers?: string[] }
): Promise<void> {
  requireUid();
  await setDoc(
    doc(db, 'luckyInquiries', id),
    stripUndefinedFields({ ...patch, updatedAt: Date.now() }),
    { merge: true }
  );
  if (notify?.ownerId) {
    void writeMarketplaceNotification({
      recipientUid: notify.ownerId,
      role: 'seller',
      type: patch.paymentProofUrl ? 'PAYMENT_PROOF_SUBMITTED' : 'PAYMENT_REFERENCE_SUBMITTED',
      title: `Payment Update for Lucky #${(notify.selectedNumbers || []).join(', ')}`,
      message: `A buyer updated payment details for "${notify.listingTitle || 'Lucky Listing'}"${patch.paymentReference ? ` (Ref: ${patch.paymentReference})` : ''}${patch.paymentProofUrl ? ' and attached proof.' : '.'}`,
      relatedEntityType: 'LUCKY_INQUIRY',
      relatedEntityId: id,
      priority: 'HIGH',
    });
  }
}

// ---------------------------------------------------------------------------
// 4. EABAY School — Institutional Profiles & Announcements
// ---------------------------------------------------------------------------
export async function fetchSchoolProfiles(force = false): Promise<SchoolProfile[]> {
  if (!force) {
    const cached = readCache<SchoolProfile[]>('school:profiles');
    if (cached) return cached;
  }
  const snap = await getDocs(query(collection(db, 'schoolProfiles'), limit(80))).catch(() => null);
  const items = snap
    ? snap.docs
        .map((d) => ({ ...(d.data() as SchoolProfile), id: d.id }))
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    : [];
  writeCache('school:profiles', items);
  return items;
}

export async function saveSchoolProfile(
  input: Omit<SchoolProfile, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<SchoolProfile> {
  const uid = requireUid();
  const id = input.id || `school_${uid}`;
  const now = Date.now();
  const existing = await getDoc(doc(db, 'schoolProfiles', id)).catch(() => null);
  const createdAt = existing?.exists() ? Number((existing.data() as any).createdAt) || now : now;
  const record: SchoolProfile = {
    ...input,
    id,
    ownerId: uid,
    createdAt,
    updatedAt: now,
  };
  await setDoc(doc(db, 'schoolProfiles', id), stripUndefinedFields(record), { merge: true });
  invalidateEDigitalCache('school:');
  return record;
}

export async function fetchSchoolAnnouncements(force = false): Promise<SchoolAnnouncement[]> {
  if (!force) {
    const cached = readCache<SchoolAnnouncement[]>('school:announcements');
    if (cached) return cached;
  }
  const snap = await getDocs(query(collection(db, 'schoolAnnouncements'), limit(60))).catch(() => null);
  const items = snap
    ? snap.docs
        .map((d) => ({ ...(d.data() as SchoolAnnouncement), id: d.id }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    : [];
  writeCache('school:announcements', items);
  return items;
}

export async function createSchoolAnnouncement(
  input: Omit<SchoolAnnouncement, 'id' | 'ownerId' | 'createdAt'>
): Promise<SchoolAnnouncement> {
  const uid = requireUid();
  const id = genId('sann');
  const record: SchoolAnnouncement = {
    ...input,
    id,
    ownerId: uid,
    createdAt: Date.now(),
  };
  await setDoc(doc(db, 'schoolAnnouncements', id), stripUndefinedFields(record));
  invalidateEDigitalCache('school:');
  return record;
}

export async function deleteSchoolAnnouncement(id: string): Promise<void> {
  requireUid();
  await deleteDoc(doc(db, 'schoolAnnouncements', id));
  invalidateEDigitalCache('school:');
}

// ---------------------------------------------------------------------------
// 5. EABAY News — Posts, Comments, Follows, Reports
// ---------------------------------------------------------------------------
export async function fetchNewsPosts(force = false): Promise<NewsPost[]> {
  if (!force) {
    const cached = readCache<NewsPost[]>('news:posts');
    if (cached) return cached;
  }
  const snap = await getDocs(query(collection(db, 'newsPosts'), limit(80))).catch(() => null);
  const items = snap
    ? snap.docs
        .map((d) => ({ ...(d.data() as NewsPost), id: d.id }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    : [];
  writeCache('news:posts', items);
  return items;
}

export async function createNewsPost(
  input: Omit<
    NewsPost,
    'id' | 'authorId' | 'likeCount' | 'likedBy' | 'commentCount' | 'shareCount' | 'reportCount' | 'status' | 'createdAt' | 'updatedAt'
  >
): Promise<NewsPost> {
  const uid = requireUid();
  const id = genId('news');
  const now = Date.now();
  const record: NewsPost = {
    ...input,
    id,
    authorId: uid,
    likeCount: 0,
    likedBy: [],
    commentCount: 0,
    shareCount: 0,
    reportCount: 0,
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(doc(db, 'newsPosts', id), stripUndefinedFields(record));
  invalidateEDigitalCache('news:');
  return record;
}

export async function toggleLikeNewsPost(post: NewsPost): Promise<NewsPost> {
  const uid = requireUid();
  const alreadyLiked = post.likedBy.includes(uid);
  const nextLikedBy = alreadyLiked ? post.likedBy.filter((id) => id !== uid) : [...post.likedBy, uid];
  const nextLikeCount = nextLikedBy.length;
  await setDoc(
    doc(db, 'newsPosts', post.id),
    { likedBy: nextLikedBy, likeCount: nextLikeCount, updatedAt: Date.now() },
    { merge: true }
  );
  invalidateEDigitalCache('news:');
  return { ...post, likedBy: nextLikedBy, likeCount: nextLikeCount };
}

export async function fetchNewsComments(postId: string): Promise<NewsComment[]> {
  const snap = await getDocs(
    query(collection(db, 'newsPosts', postId, 'comments'), limit(100))
  ).catch(() => null);
  if (!snap) return [];
  return snap.docs
    .map((d) => ({ ...(d.data() as NewsComment), id: d.id }))
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export async function addNewsComment(params: {
  post: NewsPost;
  authorName: string;
  authorPhotoURL?: string;
  text: string;
}): Promise<NewsComment> {
  const uid = requireUid();
  const id = genId('ncmt');
  const comment: NewsComment = {
    id,
    postId: params.post.id,
    authorId: uid,
    authorName: params.authorName.trim().slice(0, 120),
    authorPhotoURL: params.authorPhotoURL || '',
    text: params.text.trim().slice(0, 800),
    createdAt: Date.now(),
  };
  await setDoc(doc(db, 'newsPosts', params.post.id, 'comments', id), stripUndefinedFields(comment));
  await setDoc(
    doc(db, 'newsPosts', params.post.id),
    { commentCount: (params.post.commentCount || 0) + 1, updatedAt: Date.now() },
    { merge: true }
  ).catch(() => {});
  invalidateEDigitalCache('news:');
  return comment;
}

export async function reportNewsPost(postId: string, reason: string): Promise<void> {
  const uid = requireUid();
  const id = genId('nrep');
  await setDoc(doc(db, 'newsReports', id), {
    id,
    postId,
    reporterId: uid,
    reason: reason.trim().slice(0, 400),
    status: 'OPEN',
    createdAt: Date.now(),
  });
}

export async function updateNewsPostModeration(postId: string, status: 'ACTIVE' | 'HIDDEN'): Promise<void> {
  requireUid();
  await setDoc(doc(db, 'newsPosts', postId), { status, updatedAt: Date.now() }, { merge: true });
  invalidateEDigitalCache('news:');
}

export async function deleteNewsPost(postId: string): Promise<void> {
  requireUid();
  await deleteDoc(doc(db, 'newsPosts', postId));
  invalidateEDigitalCache('news:');
}

export async function fetchMyFollows(uid: string): Promise<string[]> {
  if (!uid) return [];
  const snap = await getDocs(
    query(collection(db, 'newsFollows'), where('followerId', '==', uid), limit(200))
  ).catch(() => null);
  if (!snap) return [];
  return snap.docs.map((d) => String((d.data() as any).followingId || '')).filter(Boolean);
}

export async function toggleFollowUser(targetUid: string, isCurrentlyFollowing: boolean): Promise<boolean> {
  const uid = requireUid();
  const id = `${uid}_${targetUid}`;
  if (isCurrentlyFollowing) {
    await deleteDoc(doc(db, 'newsFollows', id));
    return false;
  }
  await setDoc(doc(db, 'newsFollows', id), {
    id,
    followerId: uid,
    followingId: targetUid,
    createdAt: Date.now(),
  });
  return true;
}

// ---------------------------------------------------------------------------
// 6. Nearby Services Listings (Zero fake data — only real submitted records)
// ---------------------------------------------------------------------------
export async function fetchNearbyListings(force = false): Promise<NearbyListing[]> {
  if (!force) {
    const cached = readCache<NearbyListing[]>('nearby:listings');
    if (cached) return cached;
  }
  const snap = await getDocs(query(collection(db, 'nearbyListings'), limit(100))).catch(() => null);
  const items = snap
    ? snap.docs
        .map((d) => ({ ...(d.data() as NearbyListing), id: d.id }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    : [];
  writeCache('nearby:listings', items);
  return items;
}

export async function createNearbyListing(
  input: Omit<NearbyListing, 'id' | 'ownerId' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<NearbyListing> {
  const uid = requireUid();
  const id = genId('nby');
  const now = Date.now();
  const record: NearbyListing = {
    ...input,
    id,
    ownerId: uid,
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  };
  await setDoc(doc(db, 'nearbyListings', id), stripUndefinedFields(record));
  invalidateEDigitalCache('nearby:');
  return record;
}

export async function deleteNearbyListing(id: string): Promise<void> {
  requireUid();
  await deleteDoc(doc(db, 'nearbyListings', id));
  invalidateEDigitalCache('nearby:');
}
