import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadFirebaseProjectId, verifyFirebaseIdToken } from '../server/security';

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function signTestJwt(
  payload: Record<string, any>,
  privateKey: string,
  kid = 'test-key-1'
): string {
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const body = toBase64Url(JSON.stringify(payload));
  const unsigned = `${header}.${body}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const signature = toBase64Url(signer.sign(privateKey));
  return `${unsigned}.${signature}`;
}

test('verifyFirebaseIdToken accepts valid RS256 token for gen-lang-client-0422452231 and rejects wrong audience', async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

  const nowSec = Math.floor(Date.now() / 1000);

  const validToken = signTestJwt(
    {
      iss: 'https://securetoken.google.com/gen-lang-client-0422452231',
      aud: 'gen-lang-client-0422452231',
      sub: 'firebase_uid_real_001',
      email: 'customer@example.com',
      email_verified: true,
      iat: nowSec - 10,
      auth_time: nowSec - 10,
      exp: nowSec + 3600,
    },
    privateKey
  );

  const verified = await verifyFirebaseIdToken(validToken, {
    projectId: 'gen-lang-client-0422452231',
    nowSeconds: nowSec,
    getPublicKeyForKid: async () => publicKey,
  });

  assert.equal(verified.uid, 'firebase_uid_real_001');
  assert.equal(verified.email, 'customer@example.com');
  assert.equal(verified.emailVerified, true);

  const mismatchedProjectToken = signTestJwt(
    {
      iss: 'https://securetoken.google.com/other-wrong-project',
      aud: 'other-wrong-project',
      sub: 'firebase_uid_wrong_proj',
      email: 'customer@example.com',
      email_verified: true,
      iat: nowSec - 10,
      auth_time: nowSec - 10,
      exp: nowSec + 3600,
    },
    privateKey
  );

  await assert.rejects(
    () =>
      verifyFirebaseIdToken(mismatchedProjectToken, {
        projectId: 'gen-lang-client-0422452231',
        nowSeconds: nowSec,
        getPublicKeyForKid: async () => publicKey,
      }),
    /audience mismatch/i
  );
});

test('Active Firebase project config and storage integration target gen-lang-client-0422452231 (no simulated auth or stale project IDs)', () => {
  const root = process.cwd();
  const activeProjectId = loadFirebaseProjectId();
  assert.equal(
    activeProjectId,
    'gen-lang-client-0422452231',
    `Expected active Firebase projectId to be "gen-lang-client-0422452231", got "${activeProjectId}".`
  );

  const filesWithoutStaleId = [
    'server/storage.ts',
    'supabase/storage_setup.sql',
    'src/components/admin/AdminStoragePanel.tsx',
  ];

  for (const relPath of filesWithoutStaleId) {
    const content = fs.readFileSync(path.join(root, relPath), 'utf8');
    assert.equal(
      content.includes('eabay-f4119'),
      false,
      `${relPath} still references old project eabay-f4119`
    );
  }

  const authModal = fs.readFileSync(path.join(root, 'src/components/AuthModal.tsx'), 'utf8');
  assert.equal(authModal.includes('cust-demo-user'), false);
  assert.equal(authModal.includes('partner-demo-user-1'), false);
  assert.equal(authModal.includes('1-Tap Customer Login'), false);

  const bizForm = fs.readFileSync(path.join(root, 'src/components/auth/BusinessRegistrationForm.tsx'), 'utf8');
  assert.equal(/`merchant-\$\{/.test(bizForm), false);

  const sellerModal = fs.readFileSync(path.join(root, 'src/components/marketplace/SellerRegistrationModal.tsx'), 'utf8');
  assert.equal(sellerModal.includes('guest-seller-'), false);

  const securityHub = fs.readFileSync(path.join(root, 'src/components/account/SecurityHub.tsx'), 'utf8');
  assert.equal(securityHub.includes('test mode!'), false);
});
