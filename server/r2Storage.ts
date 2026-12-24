import crypto from 'node:crypto';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export const VALID_R2_REGIONS = ['wnam', 'enam', 'weur', 'eeur', 'apac', 'oc', 'auto'] as const;
const VALID_R2_REGION_SET = new Set<string>(VALID_R2_REGIONS);

// Pinned in server code so missing, empty, swapped, or wrong host env values cannot override them.
export const LOCKED_R2_REGION = 'auto';
export const LOCKED_R2_PRIVATE_BUCKET_NAME = 'eabay-private';

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBucketName: string;
  privateBucketName: string;
  publicBaseUrl: string;
  region: string;
  endpoint: string;
  configWarning: string | null;
  configError: string | null;
}

export interface R2StatusSummary {
  configured: boolean;
  missingEnvVars: string[];
  publicBucketName: string | null;
  privateBucketName: string | null;
  effectivePrivateBucket: string | null;
  privateBucketFallbackActive: boolean;
  region: string | null;
  publicUrlConfigured: boolean;
  endpointHost: string | null;
  separatePrivateBucket: boolean;
  configWarning: string | null;
  configError: string | null;
}

export interface R2PrivateRoundTripResult {
  ok: boolean;
  bucket: string;
  key: string;
  writeOk: boolean;
  readOk: boolean;
  hashMatches: boolean;
  deleteOk: boolean;
  error?: string;
  checkedAt: number;
}

export interface R2HealthCheckResult {
  ok: boolean;
  region: string | null;
  publicBucket: string | null;
  privateBucket: string | null;
  effectivePrivateBucket: string | null;
  privateBucketFallbackActive: boolean;
  publicBucketOk: boolean;
  privateBucketOk: boolean;
  privateRoundTrip?: R2PrivateRoundTripResult;
  error?: string;
  warning?: string | null;
  checkedAt: number;
}

export function isMissingBucketError(err: any): boolean {
  const status = err?.$metadata?.httpStatusCode;
  const code = String(err?.Code || err?.code || err?.name || '');
  const msg = String(err?.message || '');
  return (
    status === 404 ||
    code === 'NoSuchBucket' ||
    code === 'NotFound' ||
    /NoSuchBucket|specified bucket does not exist|bucket.*not\s*found/i.test(msg)
  );
}

function cleanEnv(raw?: string): string {
  return String(raw || '').trim();
}

function isValidR2Region(val: string): boolean {
  return VALID_R2_REGION_SET.has(val.trim().toLowerCase());
}

export function loadR2Config(): R2Config {
  const accountId = cleanEnv(process.env.R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID);
  const accessKeyId = cleanEnv(process.env.R2_ACCESS_KEY_ID || process.env.CLOUDFLARE_R2_ACCESS_KEY_ID);
  const secretAccessKey = cleanEnv(process.env.R2_SECRET_ACCESS_KEY || process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY);
  const publicBucketName = cleanEnv(process.env.R2_BUCKET_NAME || process.env.CLOUDFLARE_R2_BUCKET);
  const publicBaseUrl = cleanEnv(process.env.R2_PUBLIC_URL).replace(/\/+$/, '');
  const explicitEndpoint = cleanEnv(process.env.R2_ENDPOINT).replace(/\/+$/, '');
  const endpoint = explicitEndpoint || (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '');

  // Always enforce region "auto" and private bucket "eabay-private" regardless of env values.
  const privateBucketName = LOCKED_R2_PRIVATE_BUCKET_NAME;
  const region = LOCKED_R2_REGION;
  const configWarning: string | null = null;
  const configError: string | null = null;

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    publicBucketName,
    privateBucketName,
    publicBaseUrl,
    region,
    endpoint,
    configWarning,
    configError,
  };
}

export function getR2MissingEnvVars(cfg: R2Config = loadR2Config()): string[] {
  const missing: string[] = [];
  if (!cfg.endpoint) missing.push('R2_ACCOUNT_ID');
  if (!cfg.accessKeyId) missing.push('R2_ACCESS_KEY_ID');
  if (!cfg.secretAccessKey) missing.push('R2_SECRET_ACCESS_KEY');
  if (!cfg.publicBucketName) missing.push('R2_BUCKET_NAME');
  return missing;
}

export class CloudflareR2Client {
  private client: S3Client | null = null;
  private cachedKey = '';
  private missingPrivateBucketKey = '';

  private privateBucketKeyFor(cfg: R2Config): string {
    return `${cfg.endpoint}|${cfg.privateBucketName}`;
  }

  public isPrivateBucketFallbackActive(cfg: R2Config = loadR2Config()): boolean {
    if (!cfg.privateBucketName || cfg.privateBucketName === cfg.publicBucketName) return false;
    return this.missingPrivateBucketKey === this.privateBucketKeyFor(cfg);
  }

  private markPrivateBucketMissing(cfg: R2Config): void {
    if (cfg.privateBucketName && cfg.privateBucketName !== cfg.publicBucketName) {
      this.missingPrivateBucketKey = this.privateBucketKeyFor(cfg);
      console.warn(
        `[R2] Private bucket "${cfg.privateBucketName}" returned 404/NoSuchBucket. ` +
          `Temporarily storing private uploads inside "${cfg.publicBucketName}" under the authenticated-only "private/" prefix until "${cfg.privateBucketName}" is created.`
      );
    }
  }

  private clearPrivateBucketMissing(cfg: R2Config): void {
    if (this.missingPrivateBucketKey === this.privateBucketKeyFor(cfg)) {
      this.missingPrivateBucketKey = '';
    }
  }

  public getConfig(): R2Config {
    return loadR2Config();
  }

  public isConfigured(): boolean {
    const cfg = loadR2Config();
    return getR2MissingEnvVars(cfg).length === 0 && !cfg.configError;
  }

  public getStatus(): R2StatusSummary {
    const cfg = loadR2Config();
    const missingEnvVars = getR2MissingEnvVars(cfg);
    let endpointHost: string | null = null;
    if (cfg.endpoint) {
      try {
        endpointHost = new URL(cfg.endpoint).host;
      } catch {
        endpointHost = null;
      }
    }
    const fallbackActive = this.isPrivateBucketFallbackActive(cfg);
    const effectivePrivateBucket = fallbackActive
      ? cfg.publicBucketName || null
      : cfg.privateBucketName || cfg.publicBucketName || null;
    const fallbackWarning = fallbackActive
      ? `Private bucket "${cfg.privateBucketName}" was not found (HTTP 404) in Cloudflare R2. Private documents are currently saved securely under the "private/" prefix in "${cfg.publicBucketName}" with no public URL and owner/admin-only access. Create the "${cfg.privateBucketName}" bucket in Cloudflare R2 for full bucket-level isolation.`
      : null;
    const combinedWarning = [cfg.configWarning, fallbackWarning].filter(Boolean).join(' ') || null;

    return {
      configured: missingEnvVars.length === 0 && !cfg.configError,
      missingEnvVars,
      publicBucketName: cfg.publicBucketName || null,
      privateBucketName: cfg.privateBucketName || null,
      effectivePrivateBucket,
      privateBucketFallbackActive: fallbackActive,
      region: isValidR2Region(cfg.region) ? cfg.region : null,
      publicUrlConfigured: Boolean(cfg.publicBaseUrl),
      endpointHost,
      separatePrivateBucket: Boolean(cfg.privateBucketName && cfg.privateBucketName !== cfg.publicBucketName),
      configWarning: combinedWarning,
      configError: cfg.configError,
    };
  }

  private getClient(): { client: S3Client; config: R2Config } {
    const cfg = loadR2Config();
    const missing = getR2MissingEnvVars(cfg);
    if (missing.length > 0) {
      throw new Error(`Cloudflare R2 is not configured. Missing environment variables: ${missing.join(', ')}`);
    }
    if (cfg.configError) {
      throw new Error(cfg.configError);
    }

    const cacheKey = `${cfg.endpoint}|${cfg.accessKeyId}|${cfg.region}`;
    if (!this.client || this.cachedKey !== cacheKey) {
      this.client = new S3Client({
        region: cfg.region,
        endpoint: cfg.endpoint,
        forcePathStyle: true,
        credentials: {
          accessKeyId: cfg.accessKeyId,
          secretAccessKey: cfg.secretAccessKey,
        },
      });
      this.cachedKey = cacheKey;
    }
    return { client: this.client, config: cfg };
  }

  public resolveBucketAndKey(
    logicalBucket: string,
    objectPath: string,
    isPrivate: boolean
  ): { r2Bucket: string; r2Key: string } {
    const cfg = loadR2Config();
    const cleanRel = String(objectPath || '').replace(/^\/+/, '');
    const useSeparatePrivate = Boolean(
      cfg.privateBucketName &&
        cfg.privateBucketName !== cfg.publicBucketName &&
        !this.isPrivateBucketFallbackActive(cfg)
    );
    if (isPrivate && useSeparatePrivate) {
      return {
        r2Bucket: cfg.privateBucketName,
        r2Key: `private/${logicalBucket}/${cleanRel}`,
      };
    }
    return {
      r2Bucket: cfg.publicBucketName,
      r2Key: `${isPrivate ? 'private' : 'public'}/${logicalBucket}/${cleanRel}`,
    };
  }

  public async ensurePrivateBucketResolved(): Promise<void> {
    const cfg = loadR2Config();
    if (!cfg.privateBucketName || cfg.privateBucketName === cfg.publicBucketName) return;
    if (this.isPrivateBucketFallbackActive(cfg)) return;
    try {
      const { client } = this.getClient();
      await client.send(new HeadBucketCommand({ Bucket: cfg.privateBucketName }));
      this.clearPrivateBucketMissing(cfg);
    } catch (err: any) {
      if (isMissingBucketError(err)) {
        this.markPrivateBucketMissing(cfg);
      }
    }
  }

  public buildPublicUrl(r2Key: string): string | null {
    const cfg = loadR2Config();
    if (!cfg.publicBaseUrl) return null;
    const encodedKey = r2Key.split('/').map(encodeURIComponent).join('/');
    return `${cfg.publicBaseUrl}/${encodedKey}`;
  }

  public async healthCheck(): Promise<R2HealthCheckResult> {
    const cfg = loadR2Config();
    const checkedAt = Date.now();
    let publicBucketOk = false;
    let privateBucketOk = false;
    const errors: string[] = [];

    try {
      const { client, config } = this.getClient();
      const formatErr = (err: any) => {
        const status = err?.$metadata?.httpStatusCode;
        const name = err?.Code || err?.name;
        const msg = err?.message || 'unreachable';
        return [name && name !== 'Error' ? name : null, status ? `HTTP ${status}` : null, msg !== 'UnknownError' ? msg : null]
          .filter(Boolean)
          .join(' — ') || 'unreachable';
      };
      try {
        await client.send(new HeadBucketCommand({ Bucket: config.publicBucketName }));
        publicBucketOk = true;
      } catch (err: any) {
        errors.push(`Public bucket "${config.publicBucketName}": ${formatErr(err)}`);
      }

      if (config.privateBucketName && config.privateBucketName !== config.publicBucketName) {
        try {
          await client.send(new HeadBucketCommand({ Bucket: config.privateBucketName }));
          privateBucketOk = true;
          this.clearPrivateBucketMissing(config);
        } catch (err: any) {
          if (isMissingBucketError(err)) {
            this.markPrivateBucketMissing(config);
          }
          errors.push(`Private bucket "${config.privateBucketName}": ${formatErr(err)}`);
        }
      } else {
        privateBucketOk = publicBucketOk;
      }

      const fallbackActive = this.isPrivateBucketFallbackActive(config);
      const effectivePrivateBucket = fallbackActive
        ? config.publicBucketName || null
        : config.privateBucketName || config.publicBucketName || null;
      const status = this.getStatus();

      return {
        ok: publicBucketOk && (privateBucketOk || fallbackActive),
        region: config.region,
        publicBucket: config.publicBucketName || null,
        privateBucket: config.privateBucketName || null,
        effectivePrivateBucket,
        privateBucketFallbackActive: fallbackActive,
        publicBucketOk,
        privateBucketOk,
        error: errors.length > 0 ? errors.join('; ') : undefined,
        warning: status.configWarning,
        checkedAt,
      };
    } catch (err: any) {
      return {
        ok: false,
        region: isValidR2Region(cfg.region) ? cfg.region : null,
        publicBucket: cfg.publicBucketName || null,
        privateBucket: cfg.privateBucketName || null,
        effectivePrivateBucket: cfg.publicBucketName || null,
        privateBucketFallbackActive: false,
        publicBucketOk,
        privateBucketOk,
        error: err?.message || 'Unable to connect to Cloudflare R2 bucket.',
        warning: cfg.configWarning,
        checkedAt,
      };
    }
  }

  public async putObject(params: {
    r2Bucket: string;
    r2Key: string;
    bytes: Buffer;
    contentType: string;
    isPrivate: boolean;
    sha256: string;
    ownerUid: string;
  }): Promise<{ r2Bucket: string; fallbackUsed: boolean }> {
    const { client, config } = this.getClient();
    const sendToBucket = async (targetBucket: string) => {
      await client.send(
        new PutObjectCommand({
          Bucket: targetBucket,
          Key: params.r2Key,
          Body: params.bytes,
          ContentLength: params.bytes.length,
          ContentType: params.contentType,
          CacheControl: params.isPrivate ? 'private, no-store, max-age=0' : 'public, max-age=31536000, immutable',
          Metadata: {
            sha256: params.sha256,
            'owner-uid': params.ownerUid.slice(0, 128),
          },
        })
      );
    };

    try {
      await sendToBucket(params.r2Bucket);
      if (params.isPrivate && params.r2Bucket === config.privateBucketName) {
        this.clearPrivateBucketMissing(config);
      }
      return { r2Bucket: params.r2Bucket, fallbackUsed: false };
    } catch (err: any) {
      if (
        params.isPrivate &&
        config.publicBucketName &&
        params.r2Bucket !== config.publicBucketName &&
        isMissingBucketError(err)
      ) {
        this.markPrivateBucketMissing(config);
        await sendToBucket(config.publicBucketName);
        return { r2Bucket: config.publicBucketName, fallbackUsed: true };
      }
      throw err;
    }
  }

  public async headObject(r2Bucket: string, r2Key: string): Promise<{ exists: boolean; contentLength?: number; contentType?: string }> {
    try {
      const { client } = this.getClient();
      const head = await client.send(
        new HeadObjectCommand({
          Bucket: r2Bucket,
          Key: r2Key,
        })
      );
      return {
        exists: true,
        contentLength: typeof head.ContentLength === 'number' ? head.ContentLength : undefined,
        contentType: head.ContentType,
      };
    } catch {
      return { exists: false };
    }
  }

  public async getObjectBytes(r2Bucket: string, r2Key: string): Promise<Buffer> {
    const { client } = this.getClient();
    const out = await client.send(
      new GetObjectCommand({
        Bucket: r2Bucket,
        Key: r2Key,
      })
    );
    if (!out.Body) {
      throw new Error('Object body was empty.');
    }
    const byteArray = await out.Body.transformToByteArray();
    return Buffer.from(byteArray);
  }

  public async deleteObject(r2Bucket: string, r2Key: string): Promise<void> {
    const { client } = this.getClient();
    await client.send(
      new DeleteObjectCommand({
        Bucket: r2Bucket,
        Key: r2Key,
      })
    );
  }

  /**
   * Direct write -> read -> SHA-256 verify -> delete probe against LOCKED_R2_PRIVATE_BUCKET_NAME
   * with no fallback to the public bucket.
   */
  public async privateRoundTripTest(): Promise<R2PrivateRoundTripResult> {
    const checkedAt = Date.now();
    const bucket = LOCKED_R2_PRIVATE_BUCKET_NAME;
    const key = `private/health-check/r2-probe-${checkedAt}-${crypto.randomBytes(4).toString('hex')}.txt`;
    const payload = Buffer.from(`eabay-private-roundtrip-${checkedAt}`, 'utf8');
    const expectedHash = crypto.createHash('sha256').update(payload).digest('hex');

    let writeOk = false;
    let readOk = false;
    let hashMatches = false;
    let deleteOk = false;
    const errors: string[] = [];

    const formatErr = (stage: string, err: any) => {
      const status = err?.$metadata?.httpStatusCode;
      const code = err?.Code || err?.name;
      const msg = err?.message || 'failed';
      return `${stage}: ${[code && code !== 'Error' ? code : null, status ? `HTTP ${status}` : null, msg].filter(Boolean).join(' — ')}`;
    };

    try {
      const { client } = this.getClient();
      try {
        await client.send(
          new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: payload,
            ContentLength: payload.length,
            ContentType: 'text/plain',
            CacheControl: 'private, no-store, max-age=0',
          })
        );
        writeOk = true;
      } catch (err: any) {
        errors.push(formatErr('WRITE', err));
      }

      if (writeOk) {
        try {
          const got = await this.getObjectBytes(bucket, key);
          readOk = true;
          const actualHash = crypto.createHash('sha256').update(got).digest('hex');
          hashMatches = actualHash === expectedHash;
          if (!hashMatches) {
            errors.push('VERIFY: SHA-256 mismatch between uploaded and downloaded bytes');
          }
        } catch (err: any) {
          errors.push(formatErr('READ', err));
        } finally {
          try {
            await this.deleteObject(bucket, key);
            deleteOk = true;
          } catch (err: any) {
            errors.push(formatErr('DELETE', err));
          }
        }
      }
    } catch (err: any) {
      errors.push(formatErr('INIT', err));
    }

    return {
      ok: writeOk && readOk && hashMatches && deleteOk,
      bucket,
      key,
      writeOk,
      readOk,
      hashMatches,
      deleteOk,
      ...(errors.length > 0 ? { error: errors.join('; ') } : {}),
      checkedAt,
    };
  }

  public async createPresignedGetUrl(params: {
    r2Bucket: string;
    r2Key: string;
    expiresInSeconds?: number;
    responseContentDisposition?: string;
  }): Promise<{ signedUrl: string; expiresAt: number }> {
    const { client } = this.getClient();
    const clampedSec = Math.min(Math.max(Number(params.expiresInSeconds) || 300, 30), 3600);
    const command = new GetObjectCommand({
      Bucket: params.r2Bucket,
      Key: params.r2Key,
      ...(params.responseContentDisposition
        ? { ResponseContentDisposition: params.responseContentDisposition }
        : {}),
    });
    const signedUrl = await getSignedUrl(client, command, { expiresIn: clampedSec });
    return {
      signedUrl,
      expiresAt: Date.now() + clampedSec * 1000,
    };
  }

  public async createPresignedPutUrl(params: {
    r2Bucket: string;
    r2Key: string;
    contentType: string;
    contentLength?: number;
    expiresInSeconds?: number;
  }): Promise<{ uploadUrl: string; expiresAt: number }> {
    const { client } = this.getClient();
    const clampedSec = Math.min(Math.max(Number(params.expiresInSeconds) || 300, 30), 900);
    const command = new PutObjectCommand({
      Bucket: params.r2Bucket,
      Key: params.r2Key,
      ContentType: params.contentType,
      ...(params.contentLength ? { ContentLength: params.contentLength } : {}),
    });
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: clampedSec });
    return {
      uploadUrl,
      expiresAt: Date.now() + clampedSec * 1000,
    };
  }
}

export function createCloudflareR2Client(): CloudflareR2Client {
  return new CloudflareR2Client();
}
