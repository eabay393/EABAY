import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type VerificationStatus =
  | 'DRAFT'
  | 'PENDING_SUBMISSION'
  | 'PENDING_VERIFICATION'
  | 'APPLICATION_RECEIVED'
  | 'UNDER_REVIEW'
  | 'VERIFICATION_REQUIRED'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type VerificationAction =
  | 'APPROVE'
  | 'REJECT'
  | 'REQUEST_DOCS'
  | 'SUSPEND'
  | 'RESTORE'
  | 'MARK_UNDER_REVIEW'
  | 'MARK_PENDING';

export interface StoredVerificationDoc {
  id: string;
  type: string;
  name: string;
  url?: string;
  fileId?: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  uploadedAt: number;
}

export interface StoredIdentityMetadata {
  idCountryOfIssue?: string;
  idType?: string;
  idNumber?: string;
  taxNumber?: string;
  businessRegistrationNumber?: string;
  supportingNotes?: string;
}

export interface PersistedBusinessVerification {
  businessId: string;
  businessType: string;
  businessName: string;
  ownerId: string;
  ownerName: string;
  email: string;
  phone: string;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  address: string;
  registrationNumber: string;
  identity?: StoredIdentityMetadata;
  status: VerificationStatus;
  isVerified: boolean;
  rejectionReason?: string;
  notes?: string;
  logoUrl?: string;
  coverUrl?: string;
  documents: StoredVerificationDoc[];
  submittedAt: number;
  reviewedAt?: number;
  reviewedBy?: string;
  reviewedByName?: string;
  approvedAt?: number;
  updatedAt: number;
}

export interface PersistedAuditLog {
  id: string;
  timestamp: number;
  action: string;
  entityId: string;
  entityType: string;
  performedBy: string;
  performedByName: string;
  role: string;
  details: string;
  result: string;
  metadata?: Record<string, any>;
}

export interface PersistedNotification {
  id: string;
  userId: string;
  role?: string;
  type: string;
  title: string;
  message: string;
  relatedEntityType: string;
  relatedEntityId: string;
  actionUrl?: string;
  priority: 'NORMAL' | 'HIGH' | 'URGENT';
  read: boolean;
  createdAt: number;
  updatedAt: number;
  metadata?: Record<string, any>;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  supportPhone: string;
  defaultCurrency: string;
  requireManualBusinessApproval: boolean;
  allowNewMerchantRegistrations: boolean;
  maintenanceMode: boolean;
  defaultCommissionPercent: number;
  maxUploadSizeMb: number;
  updatedAt: number;
  updatedBy?: string;
}

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformName: 'EABAY',
  supportEmail: 'support@eabay.com',
  supportPhone: '',
  defaultCurrency: 'ZAR',
  requireManualBusinessApproval: true,
  allowNewMerchantRegistrations: true,
  maintenanceMode: false,
  defaultCommissionPercent: 10,
  maxUploadSizeMb: 10,
  updatedAt: Date.now(),
};

function resolveDefaultDbPath(): string {
  const configured = process.env.PLATFORM_DB_PATH || process.env.PAYMENT_DB_PATH;
  if (configured && configured.trim()) {
    return configured.trim();
  }
  const baseDir = process.env.LOCAL_DATA_DIR || path.resolve(process.cwd(), '.local-data');
  return path.join(baseDir, 'eabay-platform.sqlite');
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export class PlatformStore {
  private readonly dbPath: string;
  private readonly db: DatabaseSync;

  constructor(options: { dbPath?: string } = {}) {
    this.dbPath = options.dbPath || resolveDefaultDbPath();
    if (this.dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(this.dbPath);
    try {
      this.db.exec('PRAGMA journal_mode = WAL;');
    } catch {
      // Ignore if memory/readonly filesystem
    }
    this.initSchema();
  }

  public getDbPath(): string {
    return this.dbPath;
  }

  public close(): void {
    try {
      this.db.close();
    } catch {
      // ignore close errors
    }
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS business_verifications (
        business_id TEXT PRIMARY KEY,
        business_type TEXT NOT NULL,
        business_name TEXT NOT NULL,
        owner_id TEXT NOT NULL,
        owner_name TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        country TEXT NOT NULL DEFAULT '',
        country_code TEXT NOT NULL DEFAULT '',
        region TEXT NOT NULL DEFAULT '',
        city TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        registration_number TEXT NOT NULL DEFAULT 'PENDING',
        status TEXT NOT NULL DEFAULT 'UNDER_REVIEW',
        is_verified INTEGER NOT NULL DEFAULT 0,
        rejection_reason TEXT,
        notes TEXT,
        logo_url TEXT,
        documents_json TEXT NOT NULL DEFAULT '[]',
        submitted_at INTEGER NOT NULL,
        reviewed_at INTEGER,
        reviewed_by TEXT,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_bv_owner ON business_verifications(owner_id);
      CREATE INDEX IF NOT EXISTS idx_bv_status ON business_verifications(status);
      CREATE INDEX IF NOT EXISTS idx_bv_type ON business_verifications(business_type);

      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        timestamp INTEGER NOT NULL,
        action TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        performed_by TEXT NOT NULL,
        performed_by_name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'USER',
        details TEXT NOT NULL,
        result TEXT NOT NULL DEFAULT 'SUCCESS',
        metadata_json TEXT NOT NULL DEFAULT '{}'
      );
      CREATE INDEX IF NOT EXISTS idx_audit_ts ON audit_logs(timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);

      CREATE TABLE IF NOT EXISTS platform_notifications (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        role TEXT,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        related_entity_type TEXT NOT NULL,
        related_entity_id TEXT NOT NULL,
        action_url TEXT,
        priority TEXT NOT NULL DEFAULT 'NORMAL',
        read INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        metadata_json TEXT NOT NULL DEFAULT '{}'
      );
      CREATE INDEX IF NOT EXISTS idx_pn_user_ts ON platform_notifications(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS platform_settings (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        updated_by TEXT
      );
    `);

    // Idempotent migration for international identification, banner, and approval audit metadata
    const bvCols = this.db.prepare(`PRAGMA table_info(business_verifications)`).all() as Array<{ name: string }>;
    const existingBvCols = new Set(bvCols.map((c) => c.name));
    if (!existingBvCols.has('identity_json')) {
      this.db.exec(`ALTER TABLE business_verifications ADD COLUMN identity_json TEXT NOT NULL DEFAULT '{}'`);
    }
    if (!existingBvCols.has('cover_url')) {
      this.db.exec(`ALTER TABLE business_verifications ADD COLUMN cover_url TEXT`);
    }
    if (!existingBvCols.has('reviewed_by_name')) {
      this.db.exec(`ALTER TABLE business_verifications ADD COLUMN reviewed_by_name TEXT`);
    }
    if (!existingBvCols.has('approved_at')) {
      this.db.exec(`ALTER TABLE business_verifications ADD COLUMN approved_at INTEGER`);
    }
  }

  private mapVerificationRow(row: any): PersistedBusinessVerification {
    const identity = safeJsonParse<StoredIdentityMetadata>(row.identity_json, {});
    return {
      businessId: String(row.business_id),
      businessType: String(row.business_type),
      businessName: String(row.business_name),
      ownerId: String(row.owner_id),
      ownerName: String(row.owner_name || ''),
      email: String(row.email || ''),
      phone: String(row.phone || ''),
      country: String(row.country || ''),
      countryCode: String(row.country_code || ''),
      region: String(row.region || ''),
      city: String(row.city || ''),
      address: String(row.address || ''),
      registrationNumber: String(row.registration_number || 'OPTIONAL / PENDING'),
      identity: Object.keys(identity).length > 0 ? identity : undefined,
      status: (row.status as VerificationStatus) || 'UNDER_REVIEW',
      isVerified: Boolean(row.is_verified),
      rejectionReason: row.rejection_reason || undefined,
      notes: row.notes || undefined,
      logoUrl: row.logo_url || undefined,
      coverUrl: row.cover_url || undefined,
      documents: safeJsonParse<StoredVerificationDoc[]>(row.documents_json, []),
      submittedAt: Number(row.submitted_at),
      reviewedAt: row.reviewed_at ? Number(row.reviewed_at) : undefined,
      reviewedBy: row.reviewed_by || undefined,
      reviewedByName: row.reviewed_by_name || undefined,
      approvedAt: row.approved_at ? Number(row.approved_at) : undefined,
      updatedAt: Number(row.updated_at),
    };
  }

  public getVerification(businessId: string): PersistedBusinessVerification | null {
    const row = this.db
      .prepare('SELECT * FROM business_verifications WHERE business_id = ?')
      .get(businessId);
    return row ? this.mapVerificationRow(row) : null;
  }

  public listVerifications(filters: {
    status?: string;
    businessType?: string;
    search?: string;
    limit?: number;
  } = {}): PersistedBusinessVerification[] {
    const clauses: string[] = [];
    const params: any[] = [];

    if (filters.status && filters.status !== 'ALL') {
      clauses.push('status = ?');
      params.push(filters.status);
    }
    if (filters.businessType && filters.businessType !== 'ALL') {
      clauses.push('business_type = ?');
      params.push(filters.businessType.toUpperCase());
    }
    if (filters.search && filters.search.trim()) {
      const q = `%${filters.search.trim().toLowerCase()}%`;
      clauses.push(
        '(LOWER(business_name) LIKE ? OR LOWER(owner_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(city) LIKE ? OR LOWER(registration_number) LIKE ?)'
      );
      params.push(q, q, q, q, q);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const clampedLimit = Math.min(500, Math.max(1, Number(filters.limit) || 200));
    params.push(clampedLimit);

    const rows = this.db
      .prepare(`SELECT * FROM business_verifications ${where} ORDER BY updated_at DESC LIMIT ?`)
      .all(...params);
    return rows.map((r) => this.mapVerificationRow(r));
  }

  public getVerificationCountsByStatus(): Record<string, number> {
    const rows = this.db
      .prepare('SELECT status, COUNT(*) as cnt FROM business_verifications GROUP BY status')
      .all() as Array<{ status: string; cnt: number }>;
    const counts: Record<string, number> = { TOTAL: 0 };
    for (const r of rows) {
      counts[r.status] = Number(r.cnt);
      counts.TOTAL += Number(r.cnt);
    }
    return counts;
  }

  public submitVerification(input: {
    businessId: string;
    businessType?: string;
    businessName: string;
    ownerId: string;
    ownerName?: string;
    email?: string;
    phone?: string;
    country?: string;
    countryCode?: string;
    region?: string;
    city?: string;
    address?: string;
    registrationNumber?: string;
    idCountryOfIssue?: string;
    idType?: string;
    idNumber?: string;
    taxNumber?: string;
    businessRegistrationNumber?: string;
    supportingNotes?: string;
    logoUrl?: string;
    coverUrl?: string;
    documents?: StoredVerificationDoc[];
  }): PersistedBusinessVerification {
    const now = Date.now();
    const existing = this.getVerification(input.businessId);
    const mergedDocs = Array.isArray(input.documents) && input.documents.length > 0
      ? input.documents.slice(0, 20).map((d, i) => ({
          id: String(d?.id || `doc-${now}-${i}`).slice(0, 128),
          type: String(d?.type || 'DOCUMENT').slice(0, 80),
          name: String(d?.name || 'uploaded-document').slice(0, 200),
          ...(d?.url ? { url: String(d.url).slice(0, 1000) } : {}),
          ...(d?.fileId ? { fileId: String(d.fileId).slice(0, 128) } : {}),
          status: 'PENDING' as const,
          uploadedAt: Number(d?.uploadedAt) || now,
        }))
      : existing?.documents || [];

    const mergedIdentity: StoredIdentityMetadata = {
      ...(existing?.identity || {}),
      ...(input.idCountryOfIssue ? { idCountryOfIssue: String(input.idCountryOfIssue).trim().slice(0, 80) } : {}),
      ...(input.idType ? { idType: String(input.idType).trim().slice(0, 60) } : {}),
      ...(input.idNumber ? { idNumber: String(input.idNumber).trim().slice(0, 80) } : {}),
      ...(input.taxNumber !== undefined && String(input.taxNumber).trim()
        ? { taxNumber: String(input.taxNumber).trim().slice(0, 80) }
        : {}),
      ...(input.businessRegistrationNumber !== undefined && String(input.businessRegistrationNumber).trim()
        ? { businessRegistrationNumber: String(input.businessRegistrationNumber).trim().slice(0, 100) }
        : {}),
      ...(input.supportingNotes !== undefined && String(input.supportingNotes).trim()
        ? { supportingNotes: String(input.supportingNotes).trim().slice(0, 500) }
        : {}),
    };

    const resolvedRegNumber =
      String(input.businessRegistrationNumber || input.registrationNumber || existing?.registrationNumber || '').trim() ||
      'OPTIONAL / NOT PROVIDED';

    // Submitting or resubmitting always forces UNDER_REVIEW — never auto-approved.
    const record: PersistedBusinessVerification = {
      businessId: input.businessId.slice(0, 128),
      businessType: String(input.businessType || existing?.businessType || 'RESTAURANT').toUpperCase().slice(0, 40),
      businessName: input.businessName.trim().slice(0, 160),
      ownerId: input.ownerId.slice(0, 128),
      ownerName: String(input.ownerName || existing?.ownerName || 'Business Owner').slice(0, 120),
      email: String(input.email || existing?.email || '').slice(0, 254),
      phone: String(input.phone || existing?.phone || '').slice(0, 40),
      country: String(input.country || existing?.country || '').slice(0, 80),
      countryCode: String(input.countryCode || existing?.countryCode || '').slice(0, 8),
      region: String(input.region || existing?.region || '').slice(0, 100),
      city: String(input.city || existing?.city || '').slice(0, 100),
      address: String(input.address || existing?.address || '').slice(0, 300),
      registrationNumber: resolvedRegNumber.slice(0, 100),
      identity: Object.keys(mergedIdentity).length > 0 ? mergedIdentity : undefined,
      status: existing?.status === 'APPROVED' ? 'APPROVED' : 'UNDER_REVIEW',
      isVerified: existing?.status === 'APPROVED',
      rejectionReason: undefined,
      notes: existing?.status === 'APPROVED' ? existing.notes : 'Submitted for administrator review.',
      logoUrl: input.logoUrl || existing?.logoUrl,
      coverUrl: input.coverUrl || existing?.coverUrl,
      documents: mergedDocs,
      submittedAt: existing?.submittedAt || now,
      reviewedAt: existing?.status === 'APPROVED' ? existing.reviewedAt : undefined,
      reviewedBy: existing?.status === 'APPROVED' ? existing.reviewedBy : undefined,
      reviewedByName: existing?.status === 'APPROVED' ? existing.reviewedByName : undefined,
      approvedAt: existing?.status === 'APPROVED' ? existing.approvedAt : undefined,
      updatedAt: now,
    };

    this.db
      .prepare(`
        INSERT INTO business_verifications (
          business_id, business_type, business_name, owner_id, owner_name,
          email, phone, country, country_code, region, city, address,
          registration_number, identity_json, status, is_verified, rejection_reason, notes,
          logo_url, cover_url, documents_json, submitted_at, reviewed_at, reviewed_by, reviewed_by_name, approved_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(business_id) DO UPDATE SET
          business_type = excluded.business_type,
          business_name = excluded.business_name,
          owner_name = excluded.owner_name,
          email = excluded.email,
          phone = excluded.phone,
          country = excluded.country,
          country_code = excluded.country_code,
          region = excluded.region,
          city = excluded.city,
          address = excluded.address,
          registration_number = excluded.registration_number,
          identity_json = excluded.identity_json,
          status = excluded.status,
          is_verified = excluded.is_verified,
          rejection_reason = excluded.rejection_reason,
          notes = excluded.notes,
          logo_url = excluded.logo_url,
          cover_url = excluded.cover_url,
          documents_json = excluded.documents_json,
          reviewed_at = excluded.reviewed_at,
          reviewed_by = excluded.reviewed_by,
          reviewed_by_name = excluded.reviewed_by_name,
          approved_at = excluded.approved_at,
          updated_at = excluded.updated_at
      `)
      .run(
        record.businessId,
        record.businessType,
        record.businessName,
        record.ownerId,
        record.ownerName,
        record.email,
        record.phone,
        record.country,
        record.countryCode,
        record.region,
        record.city,
        record.address,
        record.registrationNumber,
        JSON.stringify(record.identity || {}),
        record.status,
        record.isVerified ? 1 : 0,
        record.rejectionReason ?? null,
        record.notes ?? null,
        record.logoUrl ?? null,
        record.coverUrl ?? null,
        JSON.stringify(record.documents),
        record.submittedAt,
        record.reviewedAt ?? null,
        record.reviewedBy ?? null,
        record.reviewedByName ?? null,
        record.approvedAt ?? null,
        record.updatedAt
      );

    return record;
  }

  public applyVerificationAction(input: {
    businessId: string;
    action: VerificationAction;
    reason?: string;
    adminUid: string;
    adminLabel: string;
    adminRole: string;
    businessName?: string;
    businessType?: string;
    ownerId?: string;
    email?: string;
    logoUrl?: string;
    coverUrl?: string;
    verifiedDocuments?: StoredVerificationDoc[];
  }): { record: PersistedBusinessVerification; auditLog: PersistedAuditLog; notification?: PersistedNotification } {
    const now = Date.now();
    const existing = this.getVerification(input.businessId);
    const base: PersistedBusinessVerification = existing || {
      businessId: input.businessId.slice(0, 128),
      businessType: String(input.businessType || 'RESTAURANT').toUpperCase().slice(0, 40),
      businessName: String(input.businessName || input.businessId).slice(0, 160),
      ownerId: String(input.ownerId || '').slice(0, 128),
      ownerName: '',
      email: String(input.email || '').slice(0, 254),
      phone: '',
      country: '',
      countryCode: '',
      region: '',
      city: '',
      address: '',
      registrationNumber: 'PENDING',
      status: 'UNDER_REVIEW',
      isVerified: false,
      documents: [],
      submittedAt: now,
      updatedAt: now,
    };

    const cleanReason = typeof input.reason === 'string' ? input.reason.trim().slice(0, 1000) : '';

    if (input.ownerId && !base.ownerId) {
      base.ownerId = input.ownerId.slice(0, 128);
    }
    if (input.businessName && base.businessName === base.businessId) {
      base.businessName = input.businessName.slice(0, 160);
    }
    if (input.businessType && !existing) {
      base.businessType = input.businessType.toUpperCase().slice(0, 40);
    }
    if (input.email && !base.email) {
      base.email = input.email.slice(0, 254);
    }

    if (input.logoUrl && !base.logoUrl) {
      base.logoUrl = input.logoUrl.slice(0, 1000);
    }
    if (input.coverUrl && !base.coverUrl) {
      base.coverUrl = input.coverUrl.slice(0, 1000);
    }

    if (Array.isArray(input.verifiedDocuments) && input.verifiedDocuments.length > 0) {
      const seen = new Set(base.documents.map((d) => d.fileId || d.id || d.url || `${d.type}-${d.name}`));
      for (const vd of input.verifiedDocuments) {
        const key = vd.fileId || vd.id || vd.url || `${vd.type}-${vd.name}`;
        if (key && !seen.has(key) && (vd.fileId || vd.url)) {
          seen.add(key);
          base.documents.push(vd);
        }
      }
    }

    const validDocCount = base.documents.filter((d) =>
      Boolean((typeof d?.url === 'string' && d.url.trim()) || (typeof d?.fileId === 'string' && d.fileId.trim()))
    ).length;

    if ((input.action === 'APPROVE' || input.action === 'RESTORE') && validDocCount === 0) {
      const err: any = new Error(
        'Cannot approve this application because 0 verification documents are uploaded. Request documents first.'
      );
      err.code = 'NO_DOCUMENTS';
      err.httpStatus = 400;
      throw err;
    }

    if (input.action === 'APPROVE' || input.action === 'RESTORE') {
      base.status = 'APPROVED';
      base.isVerified = true;
      base.rejectionReason = undefined;
      base.notes = cleanReason || 'Approved by EABAY administrator.';
      base.approvedAt = now;
      base.documents = base.documents.map((d) => ({ ...d, status: 'VERIFIED' }));
    } else if (input.action === 'REJECT') {
      base.status = 'REJECTED';
      base.isVerified = false;
      base.rejectionReason = cleanReason || 'Documentation did not meet verification requirements.';
      base.notes = base.rejectionReason;
    } else if (input.action === 'REQUEST_DOCS') {
      base.status = 'VERIFICATION_REQUIRED';
      base.isVerified = false;
      base.notes = cleanReason || 'Additional verification documents requested by administrator.';
    } else if (input.action === 'SUSPEND') {
      base.status = 'SUSPENDED';
      base.isVerified = false;
      base.rejectionReason = cleanReason || 'Account suspended by administrator.';
      base.notes = base.rejectionReason;
    } else if (input.action === 'MARK_UNDER_REVIEW') {
      base.status = 'UNDER_REVIEW';
      base.isVerified = false;
      base.rejectionReason = undefined;
      base.notes = cleanReason || 'Application marked under review.';
    } else if (input.action === 'MARK_PENDING') {
      base.status = 'PENDING_VERIFICATION';
      base.isVerified = false;
      base.rejectionReason = undefined;
      base.notes = cleanReason || 'Reopened for verification resubmission by administrator.';
    }

    base.reviewedAt = now;
    base.reviewedBy = input.adminUid;
    base.reviewedByName = input.adminLabel;
    base.updatedAt = now;

    this.db
      .prepare(`
        INSERT INTO business_verifications (
          business_id, business_type, business_name, owner_id, owner_name,
          email, phone, country, country_code, region, city, address,
          registration_number, status, is_verified, rejection_reason, notes,
          logo_url, cover_url, documents_json, submitted_at, reviewed_at, reviewed_by, reviewed_by_name, approved_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(business_id) DO UPDATE SET
          business_type = excluded.business_type,
          business_name = excluded.business_name,
          owner_id = CASE WHEN excluded.owner_id != '' THEN excluded.owner_id ELSE business_verifications.owner_id END,
          email = CASE WHEN excluded.email != '' THEN excluded.email ELSE business_verifications.email END,
          logo_url = COALESCE(NULLIF(excluded.logo_url, ''), business_verifications.logo_url),
          cover_url = COALESCE(NULLIF(excluded.cover_url, ''), business_verifications.cover_url),
          status = excluded.status,
          is_verified = excluded.is_verified,
          rejection_reason = excluded.rejection_reason,
          notes = excluded.notes,
          documents_json = excluded.documents_json,
          reviewed_at = excluded.reviewed_at,
          reviewed_by = excluded.reviewed_by,
          reviewed_by_name = excluded.reviewed_by_name,
          approved_at = excluded.approved_at,
          updated_at = excluded.updated_at
      `)
      .run(
        base.businessId,
        base.businessType,
        base.businessName,
        base.ownerId,
        base.ownerName,
        base.email,
        base.phone,
        base.country,
        base.countryCode,
        base.region,
        base.city,
        base.address,
        base.registrationNumber,
        base.status,
        base.isVerified ? 1 : 0,
        base.rejectionReason ?? null,
        base.notes ?? null,
        base.logoUrl ?? null,
        base.coverUrl ?? null,
        JSON.stringify(base.documents),
        base.submittedAt,
        base.reviewedAt ?? null,
        base.reviewedBy ?? null,
        base.reviewedByName ?? null,
        base.approvedAt ?? null,
        base.updatedAt
      );

    const auditLog = this.appendAuditLog({
      action: `VERIFICATION_${input.action}`,
      entityId: base.businessId,
      entityType: base.businessType,
      performedBy: input.adminUid,
      performedByName: input.adminLabel,
      role: input.adminRole,
      details: `Compliance ${input.action} applied to ${base.businessName}. Status: ${base.status}.${cleanReason ? ` Reason: ${cleanReason}` : ''}`,
      result: 'SUCCESS',
      metadata: {
        businessId: base.businessId,
        businessType: base.businessType,
        status: base.status,
        reason: cleanReason || undefined,
      },
    });

    let notification: PersistedNotification | undefined;
    if (base.ownerId) {
      const titleMap: Record<VerificationAction, string> = {
        APPROVE: `Application Approved: ${base.businessName}`,
        RESTORE: `Account Restored: ${base.businessName}`,
        REJECT: `Application Rejected: ${base.businessName}`,
        REQUEST_DOCS: `Documents Requested: ${base.businessName}`,
        SUSPEND: `Account Suspended: ${base.businessName}`,
        MARK_UNDER_REVIEW: `Application Under Review: ${base.businessName}`,
        MARK_PENDING: `Resubmission Enabled: ${base.businessName}`,
      };
      const messageMap: Record<VerificationAction, string> = {
        APPROVE: `Congratulations! ${base.businessName} has been verified and approved. Your storefront is now eligible to go live.`,
        RESTORE: `${base.businessName} has been restored to approved status and can resume operations.`,
        REJECT: `Your application for ${base.businessName} was rejected. Reason: ${base.rejectionReason || 'Please review your submitted details and resubmit.'}`,
        REQUEST_DOCS: `Please submit additional verification documents for ${base.businessName}. Note: ${base.notes || 'Upload clear supporting documents.'}`,
        SUSPEND: `${base.businessName} has been temporarily suspended. Reason: ${base.rejectionReason || 'Please contact support.'}`,
        MARK_UNDER_REVIEW: `Your application for ${base.businessName} is now being reviewed by an EABAY administrator.`,
        MARK_PENDING: `Your application for ${base.businessName} has been reopened to pending verification so you can resubmit updated documents.`,
      };
      notification = this.createNotification({
        userId: base.ownerId,
        role: base.businessType.toLowerCase(),
        type: base.status === 'APPROVED' ? 'BUSINESS_APPROVED' : base.status === 'REJECTED' ? 'BUSINESS_REJECTED' : 'SYSTEM',
        title: titleMap[input.action],
        message: messageMap[input.action],
        relatedEntityType: 'BUSINESS',
        relatedEntityId: base.businessId,
        priority: input.action === 'REJECT' || input.action === 'SUSPEND' ? 'HIGH' : 'NORMAL',
      });
    }

    return { record: base, auditLog, notification };
  }

  public appendAuditLog(input: {
    action: string;
    entityId: string;
    entityType: string;
    performedBy: string;
    performedByName: string;
    role?: string;
    details: string;
    result?: string;
    metadata?: Record<string, any>;
  }): PersistedAuditLog {
    const id = `audit-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const timestamp = Date.now();
    const cleanDetails = String(input.details || '')
      .replace(/(password|cvv|secret|token|authorization)\s*[=:]\s*[\w\d._-]+/gi, '$1=[REDACTED]')
      .slice(0, 2000);
    const SENSITIVE_KEY_RE = /(password|passwd|cvv|cvc|secret|token|authorization|apikey|api_key|accesskey|access_key|privatekey|private_key)/i;
    const redactMetadata = (val: any, depth = 0): any => {
      if (depth > 5 || val === null || val === undefined) return val;
      if (Array.isArray(val)) return val.map((item) => redactMetadata(item, depth + 1));
      if (typeof val === 'object') {
        const out: Record<string, any> = {};
        for (const [k, v] of Object.entries(val)) {
          out[k] = SENSITIVE_KEY_RE.test(k) ? '[REDACTED]' : redactMetadata(v, depth + 1);
        }
        return out;
      }
      return val;
    };
    const entry: PersistedAuditLog = {
      id,
      timestamp,
      action: String(input.action || 'EVENT').toUpperCase().slice(0, 80),
      entityId: String(input.entityId || '').slice(0, 128),
      entityType: String(input.entityType || 'SYSTEM').slice(0, 60),
      performedBy: String(input.performedBy || 'SYSTEM').slice(0, 128),
      performedByName: String(input.performedByName || 'System').slice(0, 160),
      role: String(input.role || 'USER').slice(0, 40),
      details: cleanDetails,
      result: String(input.result || 'SUCCESS').slice(0, 40),
      metadata: redactMetadata(input.metadata || {}),
    };

    this.db
      .prepare(`
        INSERT INTO audit_logs (
          id, timestamp, action, entity_id, entity_type,
          performed_by, performed_by_name, role, details, result, metadata_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        entry.id,
        entry.timestamp,
        entry.action,
        entry.entityId,
        entry.entityType,
        entry.performedBy,
        entry.performedByName,
        entry.role,
        entry.details,
        entry.result,
        JSON.stringify(entry.metadata || {})
      );

    return entry;
  }

  public listAuditLogs(filters: {
    action?: string;
    search?: string;
    limit?: number;
  } = {}): PersistedAuditLog[] {
    const clauses: string[] = [];
    const params: any[] = [];

    if (filters.action && filters.action !== 'ALL') {
      clauses.push('action = ?');
      params.push(filters.action);
    }
    if (filters.search && filters.search.trim()) {
      const q = `%${filters.search.trim().toLowerCase()}%`;
      clauses.push(
        '(LOWER(details) LIKE ? OR LOWER(performed_by_name) LIKE ? OR LOWER(entity_id) LIKE ? OR LOWER(action) LIKE ?)'
      );
      params.push(q, q, q, q);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const clampedLimit = Math.min(500, Math.max(1, Number(filters.limit) || 100));
    params.push(clampedLimit);

    const rows = this.db
      .prepare(`SELECT * FROM audit_logs ${where} ORDER BY timestamp DESC LIMIT ?`)
      .all(...params);
    return rows.map((row: any) => ({
      id: String(row.id),
      timestamp: Number(row.timestamp),
      action: String(row.action),
      entityId: String(row.entity_id),
      entityType: String(row.entity_type),
      performedBy: String(row.performed_by),
      performedByName: String(row.performed_by_name),
      role: String(row.role),
      details: String(row.details),
      result: String(row.result),
      metadata: safeJsonParse<Record<string, any>>(row.metadata_json, {}),
    }));
  }

  public createNotification(input: {
    userId: string;
    role?: string;
    type: string;
    title: string;
    message: string;
    relatedEntityType: string;
    relatedEntityId: string;
    actionUrl?: string;
    priority?: 'NORMAL' | 'HIGH' | 'URGENT';
    metadata?: Record<string, any>;
  }): PersistedNotification {
    const now = Date.now();
    const id = `notif-${now}-${crypto.randomBytes(4).toString('hex')}`;
    const record: PersistedNotification = {
      id,
      userId: String(input.userId).slice(0, 128),
      role: input.role ? String(input.role).slice(0, 40) : undefined,
      type: String(input.type || 'SYSTEM').slice(0, 60),
      title: String(input.title || 'Notification').slice(0, 200),
      message: String(input.message || '').slice(0, 1500),
      relatedEntityType: String(input.relatedEntityType || 'SYSTEM').slice(0, 40),
      relatedEntityId: String(input.relatedEntityId || '').slice(0, 128),
      actionUrl: input.actionUrl ? String(input.actionUrl).slice(0, 300) : undefined,
      priority: input.priority || 'NORMAL',
      read: false,
      createdAt: now,
      updatedAt: now,
      metadata: input.metadata || {},
    };

    this.db
      .prepare(`
        INSERT INTO platform_notifications (
          id, user_id, role, type, title, message,
          related_entity_type, related_entity_id, action_url,
          priority, read, created_at, updated_at, metadata_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        record.id,
        record.userId,
        record.role ?? null,
        record.type,
        record.title,
        record.message,
        record.relatedEntityType,
        record.relatedEntityId,
        record.actionUrl ?? null,
        record.priority,
        0,
        record.createdAt,
        record.updatedAt,
        JSON.stringify(record.metadata || {})
      );

    return record;
  }

  public listUserNotifications(userId: string, maxItems = 50): PersistedNotification[] {
    const clamped = Math.min(100, Math.max(1, maxItems));
    const rows = this.db
      .prepare(
        `SELECT * FROM platform_notifications WHERE user_id = ? OR user_id = 'ALL' ORDER BY created_at DESC LIMIT ?`
      )
      .all(userId, clamped);
    return rows.map((row: any) => ({
      id: String(row.id),
      userId: String(row.user_id),
      role: row.role || undefined,
      type: String(row.type),
      title: String(row.title),
      message: String(row.message),
      relatedEntityType: String(row.related_entity_type),
      relatedEntityId: String(row.related_entity_id),
      actionUrl: row.action_url || undefined,
      priority: (row.priority as any) || 'NORMAL',
      read: Boolean(row.read),
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      metadata: safeJsonParse<Record<string, any>>(row.metadata_json, {}),
    }));
  }

  public markNotificationRead(id: string, userId: string): boolean {
    const res = this.db
      .prepare(`UPDATE platform_notifications SET read = 1, updated_at = ? WHERE id = ? AND user_id = ?`)
      .run(Date.now(), id, userId);
    return Number(res.changes || 0) > 0;
  }

  public listAdminNotifications(maxItems = 50): PersistedNotification[] {
    const clamped = Math.min(100, Math.max(1, maxItems));
    const rows = this.db
      .prepare(
        `SELECT * FROM platform_notifications WHERE user_id = 'ADMIN' OR user_id = 'ALL_ADMIN' OR role = 'admin' ORDER BY created_at DESC LIMIT ?`
      )
      .all(clamped);
    return rows.map((row: any) => ({
      id: String(row.id),
      userId: String(row.user_id),
      role: row.role || undefined,
      type: String(row.type),
      title: String(row.title),
      message: String(row.message),
      relatedEntityType: String(row.related_entity_type),
      relatedEntityId: String(row.related_entity_id),
      actionUrl: row.action_url || undefined,
      priority: (row.priority as any) || 'NORMAL',
      read: Boolean(row.read),
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at),
      metadata: safeJsonParse<Record<string, any>>(row.metadata_json, {}),
    }));
  }

  public getPlatformSettings(): PlatformSettings {
    const row = this.db
      .prepare(`SELECT value_json, updated_at, updated_by FROM platform_settings WHERE key = 'global'`)
      .get() as any;
    if (!row) {
      return { ...DEFAULT_PLATFORM_SETTINGS };
    }
    const parsed = safeJsonParse<Partial<PlatformSettings>>(row.value_json, {});
    return {
      ...DEFAULT_PLATFORM_SETTINGS,
      ...parsed,
      updatedAt: Number(row.updated_at) || Date.now(),
      updatedBy: row.updated_by || undefined,
    };
  }

  public updatePlatformSettings(
    patch: Partial<PlatformSettings>,
    updatedBy: string
  ): PlatformSettings {
    const current = this.getPlatformSettings();
    const now = Date.now();
    const next: PlatformSettings = {
      platformName: String(patch.platformName ?? current.platformName).trim().slice(0, 80) || 'EABAY',
      supportEmail: String(patch.supportEmail ?? current.supportEmail).trim().slice(0, 254),
      supportPhone: String(patch.supportPhone ?? current.supportPhone).trim().slice(0, 40),
      defaultCurrency: String(patch.defaultCurrency ?? current.defaultCurrency).trim().slice(0, 8) || 'ZAR',
      requireManualBusinessApproval:
        patch.requireManualBusinessApproval !== undefined
          ? Boolean(patch.requireManualBusinessApproval)
          : current.requireManualBusinessApproval,
      allowNewMerchantRegistrations:
        patch.allowNewMerchantRegistrations !== undefined
          ? Boolean(patch.allowNewMerchantRegistrations)
          : current.allowNewMerchantRegistrations,
      maintenanceMode:
        patch.maintenanceMode !== undefined ? Boolean(patch.maintenanceMode) : current.maintenanceMode,
      defaultCommissionPercent: Math.min(
        50,
        Math.max(0, Number(patch.defaultCommissionPercent ?? current.defaultCommissionPercent) || 0)
      ),
      maxUploadSizeMb: Math.min(50, Math.max(1, Number(patch.maxUploadSizeMb ?? current.maxUploadSizeMb) || 10)),
      updatedAt: now,
      updatedBy,
    };

    this.db
      .prepare(`
        INSERT INTO platform_settings (key, value_json, updated_at, updated_by)
        VALUES ('global', ?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
          value_json = excluded.value_json,
          updated_at = excluded.updated_at,
          updated_by = excluded.updated_by
      `)
      .run(JSON.stringify(next), now, updatedBy);

    return next;
  }
}

export function createPlatformStore(options: { dbPath?: string } = {}): PlatformStore {
  return new PlatformStore(options);
}
