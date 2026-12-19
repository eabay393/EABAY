import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import express from 'express';
import { createClient } from '@supabase/supabase-js';
import {
  ALL_SUPABASE_BUCKETS,
  createSupabaseStorageService,
  decodeBase64UploadPayload,
  DEFAULT_SUPABASE_PUBLISHABLE_KEY,
  DEFAULT_SUPABASE_URL,
  extractSupabaseLocationFromUrl,
  isPrivateSupabaseBucket,
  normalizeSupabaseBaseUrl,
  normalizeSupabaseBucket,
  PRIVATE_SUPABASE_BUCKETS,
  PUBLIC_SUPABASE_BUCKETS,
  sanitizeStorageFilename,
  sniffMimeTypeFromBuffer,
  StorageValidationError,
} from '../server/storage';
import { loadFirebaseProjectId } from '../server/security';
import { loadFirebaseAppletConfig } from '../server/firestoreServer';

// Valid minimal magic-byte fixtures for supported file formats
const JPEG_BYTES = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9,
]);
const PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const GIF_BYTES = Buffer.from(
  'GIF89a\x01\x00\x01\x00\x00\xff\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;',
  'binary'
);
const WEBP_BYTES = Buffer.concat([
  Buffer.from('RIFF', 'ascii'),
  Buffer.from([0x14, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP', 'ascii'),
  Buffer.from('VP8 ', 'ascii'),
  Buffer.from([0x08, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]),
]);
const PDF_BYTES = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n', 'utf8');

function makeTempDbPath() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eabay-supa-storage-test-'));
  return {
    dir,
    dbPath: path.join(dir, 'storage.sqlite'),
  };
}

function createMockSupabaseFetch(options?: {
  existingBuckets?: string[];
  denyRls?: boolean;
}) {
  const existingBuckets = new Set(options?.existingBuckets || [...ALL_SUPABASE_BUCKETS]);
  const storedObjects = new Map<string, { bytes: Buffer; contentType: string }>();
  const requests: Array<{ method: string; url: string; auth: string | null; apikey: string | null }> = [];
  let uploadCount = 0;

  const fetchImpl: typeof fetch = async (input, init) => {
    const rawUrl = typeof input === 'string' ? input : input instanceof Request ? input.url : input.toString();
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const headersObj: Record<string, string> = {};
    if (init?.headers) {
      if (init.headers instanceof Headers) {
        init.headers.forEach((v, k) => {
          headersObj[k.toLowerCase()] = v;
        });
      } else if (Array.isArray(init.headers)) {
        for (const [k, v] of init.headers) headersObj[k.toLowerCase()] = v;
      } else {
        for (const [k, v] of Object.entries(init.headers)) headersObj[k.toLowerCase()] = String(v);
      }
    }

    requests.push({
      method,
      url: rawUrl,
      auth: headersObj.authorization || null,
      apikey: headersObj.apikey || null,
    });

    const parsed = new URL(rawUrl);
    const p = parsed.pathname;

    // 1. List buckets: GET /storage/v1/bucket
    if (p === '/storage/v1/bucket' && method === 'GET') {
      return new Response(
        JSON.stringify(
          Array.from(existingBuckets).map((id) => ({
            id,
            name: id,
            public: !(PRIVATE_SUPABASE_BUCKETS as readonly string[]).includes(id),
          }))
        ),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. List objects inside bucket: POST /storage/v1/object/list/<bucket>
    const listMatch = p.match(/^\/storage\/v1\/object\/list\/([^/]+)$/);
    if (listMatch && method === 'POST') {
      const bucket = decodeURIComponent(listMatch[1]);
      if (!existingBuckets.has(bucket)) {
        return new Response(JSON.stringify({ statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 3. Create signed URL: POST /storage/v1/object/sign/<bucket>/<path>
    const signMatch = p.match(/^\/storage\/v1\/object\/sign\/([^/]+)\/(.+)$/);
    if (signMatch && method === 'POST') {
      const bucket = decodeURIComponent(signMatch[1]);
      const objPath = decodeURIComponent(signMatch[2]);
      if (!existingBuckets.has(bucket)) {
        return new Response(JSON.stringify({ error: 'Bucket not found', message: 'Bucket not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(
        JSON.stringify({ signedURL: `/object/sign/${bucket}/${objPath}?token=signed-jwt-300s` }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 4. Delete objects: DELETE /storage/v1/object/<bucket>
    const delBucketMatch = p.match(/^\/storage\/v1\/object\/([^/]+)$/);
    if (delBucketMatch && method === 'DELETE') {
      const bucket = decodeURIComponent(delBucketMatch[1]);
      let prefixes: string[] = [];
      try {
        const bodyText = typeof init?.body === 'string' ? init.body : '';
        const parsedBody = bodyText ? JSON.parse(bodyText) : {};
        prefixes = Array.isArray(parsedBody.prefixes) ? parsedBody.prefixes : [];
      } catch {
        prefixes = [];
      }
      const deleted: Array<{ name: string }> = [];
      for (const prefix of prefixes) {
        const key = `${bucket}/${prefix}`;
        storedObjects.delete(key);
        deleted.push({ name: prefix });
      }
      return new Response(JSON.stringify(deleted), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 5. Public object fetch: GET /storage/v1/object/public/<bucket>/<path>
    const publicObjMatch = p.match(/^\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
    if (publicObjMatch && method === 'GET') {
      const bucket = decodeURIComponent(publicObjMatch[1]);
      const objPath = decodeURIComponent(publicObjMatch[2]);
      if (!existingBuckets.has(bucket)) {
        return new Response(
          JSON.stringify({ statusCode: '404', error: 'Bucket not found', message: 'Bucket not found', code: 'NoSuchBucket' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      const found = storedObjects.get(`${bucket}/${objPath}`);
      if (!found) {
        return new Response(
          JSON.stringify({ statusCode: '404', error: 'not_found', message: 'Object not found' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(new Uint8Array(found.bytes), {
        status: 200,
        headers: { 'Content-Type': found.contentType },
      });
    }

    // 6. Upload or Download object: /storage/v1/object/<bucket>/<path>
    const objMatch = p.match(/^\/storage\/v1\/object\/([^/]+)\/(.+)$/);
    if (objMatch) {
      const bucket = decodeURIComponent(objMatch[1]);
      const objPath = decodeURIComponent(objMatch[2]);
      const key = `${bucket}/${objPath}`;

      if (!existingBuckets.has(bucket)) {
        return new Response(JSON.stringify({ statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'POST' || method === 'PUT') {
        if (options?.denyRls) {
          return new Response(
            JSON.stringify({
              statusCode: '403',
              error: 'Unauthorized',
              message: 'new row violates row-level security policy',
            }),
            { status: 403, headers: { 'Content-Type': 'application/json' } }
          );
        }

        let buf: Buffer = Buffer.alloc(0);
        let contentType = headersObj['content-type'] || 'application/octet-stream';
        if (init?.body instanceof Uint8Array || Buffer.isBuffer(init?.body)) {
          buf = Buffer.from(init.body);
        } else if (init?.body && typeof (init.body as any).get === 'function') {
          const entry = (init.body as FormData).get('');
          if (entry && typeof entry !== 'string') {
            buf = Buffer.from(await entry.arrayBuffer());
            contentType = entry.type || contentType;
          }
        } else if (typeof init?.body === 'string') {
          buf = Buffer.from(init.body, 'utf8');
        }

        uploadCount += 1;
        storedObjects.set(key, { bytes: buf, contentType });
        return new Response(JSON.stringify({ Key: key, Id: `obj-${uploadCount}` }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'GET') {
        const found = storedObjects.get(key);
        if (!found) {
          return new Response(JSON.stringify({ statusCode: '404', error: 'not_found', message: 'Object not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(new Uint8Array(found.bytes), {
          status: 200,
          headers: { 'Content-Type': found.contentType },
        });
      }
    }

    return new Response(JSON.stringify({ message: `Unhandled mock path ${method} ${p}` }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  return {
    fetchImpl,
    storedObjects,
    requests,
    getUploadCount: () => uploadCount,
  };
}

test('Supabase URL sanitizer, bucket aliases, magic-byte sniffing, and filename security checks', () => {
  assert.equal(normalizeSupabaseBaseUrl('https://wnqphtuojbiiftxnpnnp.supabase.co/rest/v1/'), DEFAULT_SUPABASE_URL);
  assert.equal(normalizeSupabaseBaseUrl('https://wnqphtuojbiiftxnpnnp.supabase.co/'), DEFAULT_SUPABASE_URL);

  assert.equal(PUBLIC_SUPABASE_BUCKETS.length, 5);
  assert.equal(PRIVATE_SUPABASE_BUCKETS.length, 4);
  assert.equal(isPrivateSupabaseBucket('product-images'), false);
  assert.equal(isPrivateSupabaseBucket('restaurant-images'), false);
  assert.equal(isPrivateSupabaseBucket('business-banners'), false);
  assert.equal(isPrivateSupabaseBucket('profile-images'), false);
  assert.equal(isPrivateSupabaseBucket('application-media'), false);
  assert.equal(isPrivateSupabaseBucket('private-documents'), true);
  assert.equal(isPrivateSupabaseBucket('payment-receipts'), true);
  assert.equal(isPrivateSupabaseBucket('verification-documents'), true);
  assert.equal(isPrivateSupabaseBucket('printing-files'), true);

  assert.equal(normalizeSupabaseBucket('profile_pictures'), 'profile-images');
  assert.equal(normalizeSupabaseBucket('payment_proofs'), 'payment-receipts');
  assert.equal(normalizeSupabaseBucket('custom_cards'), 'printing-files');
  assert.equal(normalizeSupabaseBucket('../etc'), null);
  assert.equal(normalizeSupabaseBucket('unknown-bucket'), null);

  assert.equal(sniffMimeTypeFromBuffer(JPEG_BYTES), 'image/jpeg');
  assert.equal(sniffMimeTypeFromBuffer(PNG_BYTES), 'image/png');
  assert.equal(sniffMimeTypeFromBuffer(GIF_BYTES), 'image/gif');
  assert.equal(sniffMimeTypeFromBuffer(WEBP_BYTES), 'image/webp');
  assert.equal(sniffMimeTypeFromBuffer(PDF_BYTES), 'application/pdf');
  assert.equal(sniffMimeTypeFromBuffer(Buffer.from('<svg onload=alert(1)>', 'utf8')), null);
  assert.equal(sniffMimeTypeFromBuffer(Buffer.from('<script>alert(1)</script>', 'utf8')), null);

  assert.equal(sanitizeStorageFilename('../../etc/passwd.png', 'image/png'), 'passwd.png');
  assert.equal(sanitizeStorageFilename('my photo (final).exe', 'image/jpeg'), 'my_photo__final_.jpg');
  assert.equal(sanitizeStorageFilename('resume', 'application/pdf'), 'resume.pdf');
  assert.throws(
    () => sanitizeStorageFilename('..', 'image/png'),
    (err: unknown) => err instanceof StorageValidationError && err.code === 'INVALID_FILENAME'
  );
});

test('Supabase SDK integration uploads, enforces public vs private signed-URL access, deduplicates, enforces quota, and deletes', async () => {
  const { dir, dbPath } = makeTempDbPath();
  const mock = createMockSupabaseFetch();

  try {
    const svc = createSupabaseStorageService({
      dbPath,
      supabaseUrl: 'https://wnqphtuojbiiftxnpnnp.supabase.co/rest/v1/',
      supabasePublishableKey: DEFAULT_SUPABASE_PUBLISHABLE_KEY,
      userQuotaMb: 1,
      fetchImpl: mock.fetchImpl,
    });

    assert.equal(svc.getSupabaseUrl(), DEFAULT_SUPABASE_URL);

    // 1. Public profile image upload passes Firebase JWT token to Supabase
    const avatar = await svc.uploadFile({
      ownerUid: 'user-owner-1',
      ownerEmail: 'owner@eabay.app',
      firebaseIdToken: 'firebase-jwt-owner-1',
      filename: 'avatar.png',
      mimeType: 'image/png',
      bucket: 'profile-images',
      bytes: PNG_BYTES,
    });

    assert.equal(avatar.provider, 'SUPABASE');
    assert.equal(avatar.bucket, 'profile-images');
    assert.equal(avatar.isPrivate, false);
    assert.match(avatar.publicUrl || '', /^https:\/\/wnqphtuojbiiftxnpnnp\.supabase\.co\/storage\/v1\/object\/public\/profile-images\//);
    assert.equal(mock.getUploadCount(), 1);
    assert.equal(
      mock.requests.some((r) => r.method === 'POST' && r.auth === 'Bearer firebase-jwt-owner-1'),
      true
    );

    // Public file readable without auth
    const anonAvatar = await svc.readFileBytes(avatar.fileId, null);
    assert.equal(anonAvatar.ok, true);
    if (anonAvatar.ok) assert.deepEqual(anonAvatar.bytes, PNG_BYTES);

    // 2. Free-plan SHA-256 deduplication reuses identical active object without re-uploading
    const duplicateAvatar = await svc.uploadFile({
      ownerUid: 'user-owner-1',
      firebaseIdToken: 'firebase-jwt-owner-1',
      filename: 'avatar-copy.png',
      mimeType: 'image/png',
      bucket: 'profile-images',
      bytes: PNG_BYTES,
    });
    assert.equal(duplicateAvatar.deduplicated, true);
    assert.equal(duplicateAvatar.fileId, avatar.fileId);
    assert.equal(mock.getUploadCount(), 1);

    // 3. Private PDF in verification-documents generates expiring signed URL and blocks anon & non-owners
    const pdf = await svc.uploadFile({
      ownerUid: 'user-owner-1',
      firebaseIdToken: 'firebase-jwt-owner-1',
      filename: 'trade-license.pdf',
      mimeType: 'application/pdf',
      bucket: 'verification-documents',
      entityId: 'biz-99',
      bytes: PDF_BYTES,
    });
    assert.equal(pdf.isPrivate, true);
    assert.equal(pdf.publicUrl, undefined);
    assert.match(pdf.signedUrl || '', /token=signed-jwt-300s/);
    assert.equal(pdf.url, `/api/storage/files/${pdf.fileId}`);

    const anonSigned = await svc.getSignedAccessUrl({ fileId: pdf.fileId }, null);
    assert.equal(anonSigned.ok, false);
    if (!anonSigned.ok) assert.equal(anonSigned.httpStatus, 401);

    const intruderSigned = await svc.getSignedAccessUrl({ fileId: pdf.fileId }, { uid: 'attacker-uid', isAdmin: false });
    assert.equal(intruderSigned.ok, false);
    if (!intruderSigned.ok) assert.equal(intruderSigned.httpStatus, 403);

    const ownerSigned = await svc.getSignedAccessUrl(
      { fileId: pdf.fileId, expiresInSeconds: 300 },
      { uid: 'user-owner-1', isAdmin: false, firebaseIdToken: 'firebase-jwt-owner-1' }
    );
    assert.equal(ownerSigned.ok, true);
    if (ownerSigned.ok) assert.match(ownerSigned.signedUrl, /token=signed-jwt-300s/);

    const adminRead = await svc.readFileBytes(pdf.fileId, { uid: 'admin-uid', isAdmin: true });
    assert.equal(adminRead.ok, true);
    if (adminRead.ok) assert.deepEqual(adminRead.bytes, PDF_BYTES);

    // 4. Non-owner cannot delete; owner deletion removes object from Supabase and index
    const intruderDelete = await svc.deleteFile(pdf.fileId, { uid: 'attacker-uid', isAdmin: false });
    assert.equal(intruderDelete.ok, false);
    if (!intruderDelete.ok) assert.equal(intruderDelete.httpStatus, 403);

    const supaKey = `${pdf.bucket}/${pdf.objectPath}`;
    assert.equal(mock.storedObjects.has(supaKey), true);

    const ownerDelete = await svc.deleteFile(pdf.fileId, {
      uid: 'user-owner-1',
      firebaseIdToken: 'firebase-jwt-owner-1',
    });
    assert.equal(ownerDelete.ok, true);
    assert.equal(mock.storedObjects.has(supaKey), false);

    // 5. Replace previous file cleans up old avatar automatically
    const newAvatar = await svc.uploadFile({
      ownerUid: 'user-owner-1',
      firebaseIdToken: 'firebase-jwt-owner-1',
      filename: 'avatar-v2.webp',
      mimeType: 'image/webp',
      bucket: 'profile-images',
      replacePreviousFileId: avatar.fileId,
      bytes: WEBP_BYTES,
    });
    assert.equal(mock.storedObjects.has(`${avatar.bucket}/${avatar.objectPath}`), false);
    assert.equal(mock.storedObjects.has(`${newAvatar.bucket}/${newAvatar.objectPath}`), true);

    // 6. Unused file cleanup preserves referenced files and removes orphans
    const orphan = await svc.uploadFile({
      ownerUid: 'user-owner-1',
      firebaseIdToken: 'firebase-jwt-owner-1',
      filename: 'orphan.gif',
      mimeType: 'image/gif',
      bucket: 'product-images',
      bytes: GIF_BYTES,
    });
    const cleanup = await svc.cleanupUnusedFiles({
      requester: { uid: 'user-owner-1', firebaseIdToken: 'firebase-jwt-owner-1' },
      referencedUrlsOrPaths: [newAvatar.publicUrl!],
    });
    assert.equal(cleanup.deletedCount, 1);
    assert.deepEqual(cleanup.deletedFileIds, [orphan.fileId]);
    assert.equal(svc.getMetadata(newAvatar.fileId)?.status, 'ACTIVE');

    // 7. Quota enforcement blocks uploads exceeding user quota (1 MB)
    await assert.rejects(
      () =>
        svc.uploadFile({
          ownerUid: 'user-owner-1',
          firebaseIdToken: 'firebase-jwt-owner-1',
          filename: 'too-big.jpg',
          mimeType: 'image/jpeg',
          bucket: 'product-images',
          bytes: Buffer.concat([JPEG_BYTES, Buffer.alloc(1024 * 1024)]),
        }),
      (err: unknown) => err instanceof StorageValidationError && err.code === 'QUOTA_EXCEEDED' && err.httpStatus === 413
    );

    svc.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Supabase validation blocks bad MIME types, missing auth, missing buckets (503), and RLS rejections (403)', async () => {
  const { dir, dbPath } = makeTempDbPath();
  try {
    const noBucketMock = createMockSupabaseFetch({ existingBuckets: [] });
    const svcMissingBucket = createSupabaseStorageService({
      dbPath,
      fetchImpl: noBucketMock.fetchImpl,
    });

    await assert.rejects(
      () =>
        svcMissingBucket.uploadFile({
          ownerUid: 'u1',
          firebaseIdToken: 'jwt-1',
          filename: 'doc.pdf',
          mimeType: 'application/pdf',
          bucket: 'profile-images',
          bytes: PDF_BYTES,
        }),
      (err: unknown) => err instanceof StorageValidationError && err.code === 'UNSUPPORTED_BUCKET_MIME'
    );

    await assert.rejects(
      () =>
        svcMissingBucket.uploadFile({
          ownerUid: 'u1',
          filename: 'img.png',
          mimeType: 'image/png',
          bucket: 'product-images',
          bytes: PNG_BYTES,
        }),
      (err: unknown) => err instanceof StorageValidationError && err.code === 'AUTH_REQUIRED' && err.httpStatus === 401
    );

    await assert.rejects(
      () =>
        svcMissingBucket.uploadFile({
          ownerUid: 'u1',
          firebaseIdToken: 'jwt-1',
          filename: 'img.png',
          mimeType: 'image/png',
          bucket: 'product-images',
          bytes: PNG_BYTES,
        }),
      (err: unknown) => err instanceof StorageValidationError && err.code === 'SUPABASE_BUCKET_NOT_FOUND' && err.httpStatus === 503
    );
    svcMissingBucket.close();

    const rlsDenyMock = createMockSupabaseFetch({ denyRls: true });
    const svcRls = createSupabaseStorageService({
      dbPath: path.join(dir, 'rls.sqlite'),
      fetchImpl: rlsDenyMock.fetchImpl,
    });

    await assert.rejects(
      () =>
        svcRls.uploadFile({
          ownerUid: 'u1',
          firebaseIdToken: 'jwt-bad',
          filename: 'receipt.pdf',
          mimeType: 'application/pdf',
          bucket: 'payment-receipts',
          bytes: PDF_BYTES,
        }),
      (err: unknown) => err instanceof StorageValidationError && err.code === 'SUPABASE_RLS_DENIED' && err.httpStatus === 403
    );
    svcRls.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Express HTTP Supabase storage endpoints enforce auth, issue signed URLs, serve downloads, and delete objects', async () => {
  const { dir, dbPath } = makeTempDbPath();
  const mock = createMockSupabaseFetch();
  const storageService = createSupabaseStorageService({
    dbPath,
    supabaseUrl: DEFAULT_SUPABASE_URL,
    supabasePublishableKey: DEFAULT_SUPABASE_PUBLISHABLE_KEY,
    fetchImpl: mock.fetchImpl,
  });

  const app = express();
  app.use(express.json({ limit: '5mb' }));

  const fakeAuth: express.RequestHandler = (req, res, next) => {
    const auth = req.headers.authorization;
    if (auth === 'Bearer uid-alice') {
      req.authUser = { uid: 'alice', email: 'alice@eabay.app', emailVerified: true, claims: {} };
      return next();
    }
    return res.status(401).json({ errorCode: 'AUTH_REQUIRED' });
  };

  app.get('/api/storage/config', async (_req, res) => {
    res.json(await storageService.getPublicConfig(true));
  });

  app.post(
    '/api/storage/upload',
    fakeAuth,
    express.raw({ type: ['multipart/form-data'], limit: '5mb' }),
    async (req, res) => {
      try {
        const webReq = new Request('http://localhost/api/storage/upload', {
          method: 'POST',
          headers: { 'content-type': String(req.headers['content-type']) },
          body: new Uint8Array(req.body as Buffer),
        });
        const formData = await webReq.formData();
        const uploadedEntry = formData.get('file') as File;
        const result = await storageService.uploadFile({
          ownerUid: req.authUser!.uid,
          ownerEmail: req.authUser!.email,
          firebaseIdToken: 'uid-alice',
          filename: String(formData.get('filename') || uploadedEntry.name),
          mimeType: uploadedEntry.type || undefined,
          bucket: String(formData.get('bucket') || 'application-media'),
          bytes: Buffer.from(await uploadedEntry.arrayBuffer()),
        });
        return res.status(201).json(result);
      } catch (err: any) {
        if (err instanceof StorageValidationError) {
          return res.status(err.httpStatus).json({ errorCode: err.code, error: err.message });
        }
        return res.status(500).json({ error: err?.message });
      }
    }
  );

  app.post('/api/storage/signed-url', fakeAuth, async (req, res) => {
    const result = await storageService.getSignedAccessUrl(req.body || {}, {
      uid: req.authUser!.uid,
      firebaseIdToken: 'uid-alice',
    });
    if (result.ok === false) return res.status(result.httpStatus).json({ errorCode: result.code });
    return res.json({ success: true, signedUrl: result.signedUrl, expiresAt: result.expiresAt });
  });

  app.get('/api/storage/files/:fileId', async (req, res) => {
    const requester =
      req.headers.authorization === 'Bearer uid-alice'
        ? { uid: 'alice', isAdmin: false, firebaseIdToken: 'uid-alice' }
        : null;
    const result = await storageService.readFileBytes(req.params.fileId, requester);
    if (result.ok === false) return res.status(result.httpStatus).json({ errorCode: result.code });
    res.setHeader('Content-Type', result.metadata.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.send(result.bytes);
  });

  app.delete('/api/storage/files/:fileId', fakeAuth, async (req, res) => {
    const result = await storageService.deleteFile(req.params.fileId, {
      uid: req.authUser!.uid,
      firebaseIdToken: 'uid-alice',
    });
    if (result.ok === false) return res.status(result.httpStatus).json({ errorCode: result.code });
    return res.json({ success: true, fileId: result.fileId });
  });

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;

  try {
    const cfgRes = await fetch(`${baseUrl}/api/storage/config`);
    assert.equal(cfgRes.status, 200);
    const cfg = (await cfgRes.json()) as any;
    assert.equal(cfg.activeStorageMode, 'supabase');
    assert.equal(cfg.buckets.length, 9);

    const formUnauth = new FormData();
    formUnauth.append('file', new Blob([new Uint8Array(PDF_BYTES)], { type: 'application/pdf' }), 'receipt.pdf');
    const unauthRes = await fetch(`${baseUrl}/api/storage/upload`, { method: 'POST', body: formUnauth });
    assert.equal(unauthRes.status, 401);

    const formAuth = new FormData();
    formAuth.append('file', new Blob([new Uint8Array(PDF_BYTES)], { type: 'application/pdf' }), 'receipt.pdf');
    formAuth.append('bucket', 'payment-receipts');
    const uploadRes = await fetch(`${baseUrl}/api/storage/upload`, {
      method: 'POST',
      headers: { Authorization: 'Bearer uid-alice' },
      body: formAuth,
    });
    assert.equal(uploadRes.status, 201);
    const uploaded = (await uploadRes.json()) as any;
    assert.equal(uploaded.bucket, 'payment-receipts');
    assert.equal(uploaded.isPrivate, true);

    // Anonymous download of private receipt blocked
    const anonDl = await fetch(`${baseUrl}${uploaded.url}`);
    assert.equal(anonDl.status, 401);

    // Owner fetches signed URL
    const signRes = await fetch(`${baseUrl}/api/storage/signed-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer uid-alice',
      },
      body: JSON.stringify({ fileId: uploaded.fileId, expiresInSeconds: 300 }),
    });
    assert.equal(signRes.status, 200);
    const signData = (await signRes.json()) as any;
    assert.match(signData.signedUrl, /token=signed-jwt-300s/);

    // Owner binary download serves exact bytes + nosniff
    const dlRes = await fetch(`${baseUrl}${uploaded.url}`, {
      headers: { Authorization: 'Bearer uid-alice' },
    });
    assert.equal(dlRes.status, 200);
    assert.equal(dlRes.headers.get('x-content-type-options'), 'nosniff');
    assert.deepEqual(Buffer.from(await dlRes.arrayBuffer()), PDF_BYTES);

    // Delete & confirm 404
    const delRes = await fetch(`${baseUrl}${uploaded.url}`, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer uid-alice' },
    });
    assert.equal(delRes.status, 200);
    const postDelDl = await fetch(`${baseUrl}${uploaded.url}`, {
      headers: { Authorization: 'Bearer uid-alice' },
    });
    assert.equal(postDelDl.status, 404);

    const decoded = decodeBase64UploadPayload(`data:image/png;base64,${PNG_BYTES.toString('base64')}`);
    assert.equal(decoded.embeddedMime, 'image/png');
    assert.deepEqual(decoded.buffer, PNG_BYTES);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    storageService.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Live Supabase Storage probe verifies reachability and anonymous upload rejection', async () => {
  const { dir, dbPath } = makeTempDbPath();
  const svc = createSupabaseStorageService({
    dbPath,
    supabaseUrl: DEFAULT_SUPABASE_URL,
    supabasePublishableKey: DEFAULT_SUPABASE_PUBLISHABLE_KEY,
  });

  try {
    const status = await svc.probeSupabaseStorageStatus(true);
    assert.equal(status.supabaseUrl, DEFAULT_SUPABASE_URL);
    assert.equal(status.connected, true);

    // Verify anonymous/unauthenticated SDK upload is strictly rejected by live Supabase
    const anonClient = createClient(DEFAULT_SUPABASE_URL, DEFAULT_SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const anonUpload = await anonClient.storage
      .from('application-media')
      .upload(`anon-test/${Date.now()}.png`, new Uint8Array(PNG_BYTES), { contentType: 'image/png' });
    assert.ok(anonUpload.error, 'Anonymous upload must always be rejected by Supabase');
  } finally {
    svc.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Supabase handles quoted URLs, 100MB quota strings, replacePreviousUrl, deleteByLocation ownership, and Firebase JWT probe diagnostics', async () => {
  const { dir, dbPath } = makeTempDbPath();
  const mock = createMockSupabaseFetch();

  try {
    assert.equal(
      normalizeSupabaseBaseUrl(' "https://ubqfxgdxwxikipjyckpi.supabase.co/rest/v1/", '),
      'https://ubqfxgdxwxikipjyckpi.supabase.co'
    );

    const parsedLoc = extractSupabaseLocationFromUrl(
      'https://ubqfxgdxwxikipjyckpi.supabase.co/storage/v1/object/public/product-images/uid_1/sb_1_item.webp'
    );
    assert.deepEqual(parsedLoc, {
      bucket: 'product-images',
      objectPath: 'uid_1/sb_1_item.webp',
    });

    const svc = createSupabaseStorageService({
      dbPath,
      supabaseUrl: '"https://ubqfxgdxwxikipjyckpi.supabase.co/rest/v1/"',
      supabasePublishableKey: DEFAULT_SUPABASE_PUBLISHABLE_KEY,
      userQuotaMb: '100MB' as any,
      fetchImpl: mock.fetchImpl,
    });
    assert.equal(svc.getUserQuotaMb(), 100);

    // 1. Upload initial product image, then replace via replacePreviousUrl and ensure old object + quota are reclaimed
    const firstImg = await svc.uploadFile({
      ownerUid: 'seller-uid-1',
      firebaseIdToken: 'firebase-jwt-seller-1',
      filename: 'product-v1.png',
      mimeType: 'image/png',
      bucket: 'product-images',
      bytes: PNG_BYTES,
    });
    assert.equal(mock.storedObjects.has(`${firstImg.bucket}/${firstImg.objectPath}`), true);

    const secondImg = await svc.uploadFile({
      ownerUid: 'seller-uid-1',
      firebaseIdToken: 'firebase-jwt-seller-1',
      filename: 'product-v2.webp',
      mimeType: 'image/webp',
      bucket: 'product-images',
      replacePreviousUrl: firstImg.publicUrl,
      bytes: WEBP_BYTES,
    });
    assert.equal(mock.storedObjects.has(`${firstImg.bucket}/${firstImg.objectPath}`), false);
    assert.equal(mock.storedObjects.has(`${secondImg.bucket}/${secondImg.objectPath}`), true);
    assert.equal(svc.getMetadata(firstImg.fileId), null); // REPLACED sets deleted_at

    // 2. Non-owner cannot delete by public URL; owner can
    const forbiddenDel = await svc.deleteByLocation(
      { url: secondImg.publicUrl },
      { uid: 'attacker-uid', isAdmin: false }
    );
    assert.equal(forbiddenDel.ok, false);
    if (!forbiddenDel.ok) assert.equal(forbiddenDel.httpStatus, 403);

    const ownerDel = await svc.deleteByLocation(
      { url: secondImg.publicUrl },
      { uid: 'seller-uid-1', firebaseIdToken: 'firebase-jwt-seller-1' }
    );
    assert.equal(ownerDel.ok, true);
    assert.equal(mock.storedObjects.has(`${secondImg.bucket}/${secondImg.objectPath}`), false);

    // 3. Firebase JWT diagnostic probe reports success against mock and detects alg rejection accurately
    const probeOk = await svc.verifyFirebaseJwtIntegration('firebase-jwt-seller-1', 'seller-uid-1', 'profile-images');
    assert.equal(probeOk.thirdPartyJwtAccepted, true);
    assert.equal(probeOk.rlsWriteReady, true);

    svc.close();

    const algRejectedFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({ statusCode: '403', error: 'Unauthorized', message: '"alg" (Algorithm) Header Parameter value not allowed' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    const svcAlg = createSupabaseStorageService({
      dbPath: path.join(dir, 'alg.sqlite'),
      fetchImpl: algRejectedFetch,
    });
    const probeAlg = await svcAlg.verifyFirebaseJwtIntegration('firebase-jwt-seller-1', 'seller-uid-1', 'profile-images');
    assert.equal(probeAlg.thirdPartyJwtAccepted, false);
    assert.equal(probeAlg.rlsWriteReady, false);
    assert.equal(probeAlg.errorCode, 'SUPABASE_THIRD_PARTY_AUTH_DISABLED');
    svcAlg.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Server Firebase loaders prioritize firebase-applet-config.json over stale corrupted env values', () => {
  const prevViteProj = process.env.VITE_FIREBASE_PROJECT_ID;
  const prevFbProj = process.env.FIREBASE_PROJECT_ID;
  const prevDbId = process.env.FIRESTORE_DATABASE_ID;

  try {
    process.env.VITE_FIREBASE_PROJECT_ID = '"eabay-f4119",';
    process.env.FIREBASE_PROJECT_ID = '"eabay-f4119",';
    process.env.FIRESTORE_DATABASE_ID = '(default)';

    const cfg = loadFirebaseAppletConfig();
    assert.equal(cfg.projectId, 'gen-lang-client-0422452231');
    assert.equal(cfg.firestoreDatabaseId, 'ai-studio-eabay-e4b5bb44-c1af-466e-91df-fd7c2f23b8e7');
    assert.equal(loadFirebaseProjectId(), 'gen-lang-client-0422452231');
  } finally {
    if (prevViteProj === undefined) delete process.env.VITE_FIREBASE_PROJECT_ID;
    else process.env.VITE_FIREBASE_PROJECT_ID = prevViteProj;
    if (prevFbProj === undefined) delete process.env.FIREBASE_PROJECT_ID;
    else process.env.FIREBASE_PROJECT_ID = prevFbProj;
    if (prevDbId === undefined) delete process.env.FIRESTORE_DATABASE_ID;
    else process.env.FIRESTORE_DATABASE_ID = prevDbId;
  }
});

