-- =============================================================================
-- EABAY — Centralized Supabase Storage Buckets, Firebase Third-Party Auth Helpers,
-- Row Level Security (RLS) Policies, and Free-Plan Quota Functions
-- =============================================================================
-- Run this script once in the Supabase Dashboard -> SQL Editor for project:
--   https://wnqphtuojbiiftxnpnnp.supabase.co
--
-- Prerequisites in Supabase Dashboard:
--   1. Authentication -> Third-Party Auth -> Add Provider -> Firebase
--      Enter Firebase Project ID: gen-lang-client-0422452231
--      (Required so Supabase accepts RS256 Firebase ID tokens instead of returning
--       403 "alg" (Algorithm) Header Parameter value not allowed.)
--   2. Optional: If a Firebase custom claim `"role": "authenticated"` is set (via
--      FIREBASE_SERVICE_ACCOUNT_JSON + /api/auth/supabase-claim), Postgres runs as
--      role `authenticated`. Without a service account, verified Firebase JWTs still
--      carry cryptographically verified `iss`, `aud`, and `sub` claims checked below.
--   3. All object paths in EABAY begin with `<firebase_uid>/<file>` so
--      (storage.foldername(name))[1] strictly equals `(auth.jwt() ->> 'sub')`.
-- =============================================================================

-- 1. Create / update the 9 centralized buckets (5 Public + 4 Private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  -- Intentionally public catalog & marketing buckets
  ('product-images',         'product-images',         true,  10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  ('restaurant-images',      'restaurant-images',      true,  10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  ('business-banners',       'business-banners',       true,  10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  ('profile-images',         'profile-images',         true,   5242880, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  ('application-media',      'application-media',      true,  10485760, ARRAY['image/jpeg','image/png','image/webp','image/gif']),
  -- Strictly private buckets (accessed only via expiring signed URLs)
  ('private-documents',      'private-documents',      false, 15728640, ARRAY['image/jpeg','image/png','image/webp','image/gif','application/pdf']),
  ('payment-receipts',       'payment-receipts',       false, 15728640, ARRAY['image/jpeg','image/png','image/webp','image/gif','application/pdf']),
  ('verification-documents', 'verification-documents', false, 15728640, ARRAY['image/jpeg','image/png','image/webp','image/gif','application/pdf']),
  ('printing-files',         'printing-files',         false, 15728640, ARRAY['image/jpeg','image/png','image/webp','image/gif','application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Firebase UID, Verified Firebase Auth & Admin helper functions
-- IMPORTANT: Firebase UIDs are alphanumeric strings, never UUIDs.
-- Use (auth.jwt() ->> 'sub') instead of auth.uid() to avoid UUID cast errors.
CREATE OR REPLACE FUNCTION public.eabay_firebase_uid()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE(NULLIF(auth.jwt() ->> 'sub', ''), NULLIF(auth.jwt() ->> 'user_id', ''));
$$;

CREATE OR REPLACE FUNCTION public.eabay_is_verified_firebase_user()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT
    public.eabay_firebase_uid() IS NOT NULL
    AND (auth.jwt() ->> 'iss') = 'https://securetoken.google.com/gen-lang-client-0422452231'
    AND (auth.jwt() ->> 'aud') = 'gen-lang-client-0422452231';
$$;

CREATE OR REPLACE FUNCTION public.eabay_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT
    public.eabay_is_verified_firebase_user()
    AND COALESCE((auth.jwt() ->> 'email_verified')::boolean, false) = true
    AND (
      COALESCE((auth.jwt() ->> 'admin')::boolean, false) = true
      OR lower(COALESCE(auth.jwt() ->> 'email', '')) IN ('psowbma18@gmail.com')
    );
$$;

-- 3. Free-plan per-user quota inspection helper
CREATE OR REPLACE FUNCTION public.eabay_get_user_storage_usage(target_uid text)
RETURNS TABLE (
  total_bytes bigint,
  file_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, storage
AS $$
  SELECT
    COALESCE(SUM(COALESCE((o.metadata ->> 'size')::bigint, 0)), 0)::bigint AS total_bytes,
    COUNT(*)::bigint AS file_count
  FROM storage.objects o
  WHERE (storage.foldername(o.name))[1] = target_uid
    AND (
      (public.eabay_is_verified_firebase_user() AND public.eabay_firebase_uid() = target_uid)
      OR public.eabay_is_admin()
    );
$$;

-- 4. Drop any previous EABAY policies cleanly before recreating
DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname LIKE 'eabay_%'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

-- 5. Public Buckets Policies (Public Read; Verified Firebase Owner Upload/Update/Delete)
-- Anonymous `sb_publishable` requests fail eabay_is_verified_firebase_user() because they lack
-- a verified Firebase iss/aud/sub JWT, while legitimate Firebase Auth users succeed with or
-- without a custom `role: authenticated` claim.
CREATE POLICY "eabay_public_buckets_select"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id IN ('product-images', 'restaurant-images', 'business-banners', 'profile-images', 'application-media')
);

CREATE POLICY "eabay_public_buckets_insert"
ON storage.objects
FOR INSERT
TO authenticated, anon
WITH CHECK (
  bucket_id IN ('product-images', 'restaurant-images', 'business-banners', 'profile-images', 'application-media')
  AND public.eabay_is_verified_firebase_user()
  AND (storage.foldername(name))[1] = public.eabay_firebase_uid()
);

CREATE POLICY "eabay_public_buckets_update"
ON storage.objects
FOR UPDATE
TO authenticated, anon
USING (
  bucket_id IN ('product-images', 'restaurant-images', 'business-banners', 'profile-images', 'application-media')
  AND public.eabay_is_verified_firebase_user()
  AND (storage.foldername(name))[1] = public.eabay_firebase_uid()
)
WITH CHECK (
  bucket_id IN ('product-images', 'restaurant-images', 'business-banners', 'profile-images', 'application-media')
  AND public.eabay_is_verified_firebase_user()
  AND (storage.foldername(name))[1] = public.eabay_firebase_uid()
);

CREATE POLICY "eabay_public_buckets_delete"
ON storage.objects
FOR DELETE
TO authenticated, anon
USING (
  bucket_id IN ('product-images', 'restaurant-images', 'business-banners', 'profile-images', 'application-media')
  AND public.eabay_is_verified_firebase_user()
  AND (
    (storage.foldername(name))[1] = public.eabay_firebase_uid()
    OR public.eabay_is_admin()
  )
);

-- 6. Private Buckets Policies (NO anonymous access; Verified Firebase Owner or Admin only)
-- Covers: private-documents, payment-receipts, verification-documents, printing-files
CREATE POLICY "eabay_private_buckets_select"
ON storage.objects
FOR SELECT
TO authenticated, anon
USING (
  bucket_id IN ('private-documents', 'payment-receipts', 'verification-documents', 'printing-files')
  AND public.eabay_is_verified_firebase_user()
  AND (
    (storage.foldername(name))[1] = public.eabay_firebase_uid()
    OR public.eabay_is_admin()
  )
);

CREATE POLICY "eabay_private_buckets_insert"
ON storage.objects
FOR INSERT
TO authenticated, anon
WITH CHECK (
  bucket_id IN ('private-documents', 'payment-receipts', 'verification-documents', 'printing-files')
  AND public.eabay_is_verified_firebase_user()
  AND (storage.foldername(name))[1] = public.eabay_firebase_uid()
);

CREATE POLICY "eabay_private_buckets_update"
ON storage.objects
FOR UPDATE
TO authenticated, anon
USING (
  bucket_id IN ('private-documents', 'payment-receipts', 'verification-documents', 'printing-files')
  AND public.eabay_is_verified_firebase_user()
  AND (storage.foldername(name))[1] = public.eabay_firebase_uid()
)
WITH CHECK (
  bucket_id IN ('private-documents', 'payment-receipts', 'verification-documents', 'printing-files')
  AND public.eabay_is_verified_firebase_user()
  AND (storage.foldername(name))[1] = public.eabay_firebase_uid()
);

CREATE POLICY "eabay_private_buckets_delete"
ON storage.objects
FOR DELETE
TO authenticated, anon
USING (
  bucket_id IN ('private-documents', 'payment-receipts', 'verification-documents', 'printing-files')
  AND public.eabay_is_verified_firebase_user()
  AND (
    (storage.foldername(name))[1] = public.eabay_firebase_uid()
    OR public.eabay_is_admin()
  )
);
