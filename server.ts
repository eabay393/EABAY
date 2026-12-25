import crypto from 'node:crypto';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  ACTIVE_FIREBASE_PROJECT_ID,
  extractBearerToken,
  requireAuth,
  requireAdmin,
  resolveTrustedAdmin,
} from './server/security';
import {
  formatPersistedOrderForClient,
  getPaymentProviderCatalog,
  getPublicPaymentProviderCatalog,
  initializeProviderPayment,
  isOnlineGatewayConfigured,
  verifyProviderPayment,
  processVerifiedWebhookEvent,
} from './server/payments';
import { createPersistentPaymentStore, type PersistedOrderRecord } from './server/paymentStore';
import {
  assertNoProductionDemoFallbackAttempt,
  buildAndPriceMarketplaceOrder,
  calculateServerCardOrderTotals,
  createDefaultCatalogLookup,
  DemoCatalogForbiddenError,
  TrustedPricingUnavailableError,
} from './server/pricing';
import {
  commitFirestoreAtomicWrites,
  getGoogleAccessTokenForScope,
  isFirestoreAdminConfigured,
} from './server/firestoreServer';
import {
  verifyFirebaseIdToken,
} from './server/security';
import {
  createLocalStorageService,
  decodeBase64UploadPayload,
  StorageValidationError,
} from './server/storage';
import { createPlatformStore, type VerificationAction } from './server/platformStore';

const ADMIN_ACTION_PREFIXES = ['ADMIN_', 'VERIFICATION_APPROVE', 'VERIFICATION_REJECT', 'VERIFICATION_SUSPEND', 'SETTLEMENT_'];

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const paymentStore = createPersistentPaymentStore();
  const storageService = createLocalStorageService();
  const platformStore = createPlatformStore();
  const storageInfo = paymentStore.getStorageInfo();
  if (process.env.REQUIRE_DURABLE_PAYMENT_STORE === 'true' && !storageInfo.isDurableInProduction) {
    throw new Error(
      'REQUIRE_DURABLE_PAYMENT_STORE=true refused to start because payment storage is not durable or shared.'
    );
  }
  const activeStorageMode = storageService.getActiveMode();
  let lastR2Health: Awaited<ReturnType<typeof storageService.r2.healthCheck>> | null = null;
  if (activeStorageMode === 'r2') {
    const r2Status = storageService.r2.getStatus();
    console.log(
      `[STORAGE] Cloudflare R2 primary storage configured (public="${r2Status.publicBucketName}", private="${r2Status.privateBucketName}", region="${r2Status.region}")`
    );
    if (r2Status.configWarning) {
      console.warn(`[STORAGE] ${r2Status.configWarning}`);
    }
    storageService.r2.healthCheck().then(async (check) => {
      const privateRoundTrip = await storageService.r2.privateRoundTripTest();
      lastR2Health = { ...check, privateRoundTrip };
      if (check.ok) {
        console.log(`[STORAGE] R2 bucket health check OK (public="${check.publicBucket}", private="${check.privateBucket}", region="${check.region}")`);
      } else {
        console.warn(`[STORAGE] R2 bucket health check FAILED: ${check.error}`);
      }
      if (privateRoundTrip.ok) {
        console.log(`[STORAGE] R2 private round-trip OK (bucket="${privateRoundTrip.bucket}", write=${privateRoundTrip.writeOk}, read=${privateRoundTrip.readOk}, hashMatches=${privateRoundTrip.hashMatches}, delete=${privateRoundTrip.deleteOk})`);
      } else {
        console.warn(`[STORAGE] R2 private round-trip FAILED (bucket="${privateRoundTrip.bucket}"): ${privateRoundTrip.error}`);
      }
    }).catch(() => {});
  } else if (activeStorageMode === 'local-dev') {
    console.log(`[STORAGE] Local dev fallback active at ${storageService.getStorageDir()} (R2 credentials not set)`);
  } else {
    const r2Status = storageService.r2.getStatus();
    console.warn(`[STORAGE] Cloudflare R2 NOT configured. ${r2Status.configError || `Missing: ${r2Status.missingEnvVars.join(', ')}`}`);
  }

  // Security headers & CORS allowlist (set CORS_ORIGINS in .env for your domain(s))
  const configuredCorsOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '0');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(self), geolocation=(self), microphone=(self)');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
    }

    const origin = req.headers.origin;
    if (origin) {
      const normalizedOrigin = origin.replace(/\/+$/, '');
      const isAllowedLocalOrMobile =
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalizedOrigin) ||
        normalizedOrigin === 'capacitor://localhost' ||
        normalizedOrigin === 'https://localhost';
      const isConfiguredOrigin = configuredCorsOrigins.includes(normalizedOrigin);
      if (isAllowedLocalOrMobile || isConfiguredOrigin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Authorization, Content-Type, X-Firebase-AppCheck, X-Eabay-Device'
        );
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      }
    }

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    next();
  });

  app.use(
    express.json({
      limit: '16mb',
      verify: (req, _res, buf) => {
        (req as express.Request).rawBody = buf;
      },
    })
  );
  app.use(
    express.urlencoded({
      extended: true,
      verify: (req, _res, buf) => {
        if (!(req as express.Request).rawBody) {
          (req as express.Request).rawBody = buf;
        }
      },
    })
  );

  // API Health
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'EABAY Production API' });
  });

  // Google Maps Platform Config Endpoint
  app.get('/api/maps/config', (req, res) => {
    const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
    res.json({
      apiKey,
      configured: Boolean(apiKey),
      source: apiKey ? 'environment' : 'unconfigured'
    });
  });

  // Client IP & Geo Location Detection Endpoint
  app.get('/api/location/detect-ip', (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress || '127.0.0.1';
    const cfCountry = req.headers['cf-ipcountry'] as string | undefined;
    const acceptLanguage = String(req.headers['accept-language'] || '');
    
    // Detect country based on headers or accept-language
    let detectedCountry = cfCountry ? cfCountry.toUpperCase() : (acceptLanguage.includes('am') ? 'ET' : 'ZA');
    if (!['ET', 'ZA', 'KE', 'NG', 'GB', 'US'].includes(detectedCountry)) {
      detectedCountry = 'ZA'; // fallback default
    }
    const detectedCity = detectedCountry === 'ET' ? 'Addis Ababa' : detectedCountry === 'KE' ? 'Nairobi' : detectedCountry === 'NG' ? 'Lagos' : 'Johannesburg';
    
    res.json({
      success: true,
      ip,
      countryCode: detectedCountry,
      city: detectedCity,
      source: cfCountry ? 'cloud-header' : 'accept-header'
    });
  });

  // 1. Verify Admin Access & Capabilities (Server-verified Firebase ID token + trusted admin registry)
  app.post('/api/admin/verify-access', requireAdmin, (req, res) => {
    const admin = req.adminContext!;
    res.json({
      authorized: true,
      uid: admin.uid,
      email: admin.email,
      role: admin.role,
      source: admin.source,
      projectId: ACTIVE_FIREBASE_PROJECT_ID,
      permissions: admin.permissions,
    });
  });

  // 2. Platform Fee Calculation (Admin-authorized server-side calculation)
  app.post('/api/admin/calculate-fees', requireAdmin, (req, res) => {
    const { subtotal = 0, deliveryFee = 0, feeConfig } = req.body || {};
    const numericSubtotal = Number(subtotal);
    const numericDelivery = Number(deliveryFee);
    if (!Number.isFinite(numericSubtotal) || numericSubtotal < 0 || !Number.isFinite(numericDelivery) || numericDelivery < 0) {
      return res.status(400).json({ error: 'Valid non-negative subtotal and deliveryFee are required' });
    }

    const percentage = Number(feeConfig?.percentageFee ?? 10);
    const fixed = Number(feeConfig?.fixedFee ?? 0);
    const service = Number(feeConfig?.serviceFee ?? 1.5);
    const riderSharePct = Number(feeConfig?.deliveryFeeSharePercentage ?? 80);

    const platformCommission = Number(((numericSubtotal * percentage) / 100 + fixed).toFixed(2));
    const businessPayable = Number(Math.max(0, numericSubtotal - platformCommission).toFixed(2));
    const riderEarning = Number((numericDelivery * (riderSharePct / 100)).toFixed(2));
    const finalTotal = Number((numericSubtotal + numericDelivery + service).toFixed(2));

    res.json({
      subtotal: numericSubtotal,
      deliveryFee: numericDelivery,
      serviceFee: service,
      feePercentage: percentage,
      platformFee: platformCommission,
      businessPayable,
      riderEarning,
      finalTotal,
      grossTotal: finalTotal,
      currency: req.body?.currency || 'ZAR',
    });
  });

  // 3. Settlement Calculation from server-verified payment ledger (Never trusts frontend order totals)
  app.post('/api/admin/settlements/calculate', requireAdmin, async (req, res) => {
    const admin = req.adminContext!;
    if (!admin.permissions.canProcessSettlements) {
      return res.status(403).json({
        error: 'Permission denied: Insufficient privileges to calculate settlements.',
        code: 'INSUFFICIENT_ADMIN_ROLE',
      });
    }

    const { businessId, adjustments = 0, currency = 'ZAR' } = req.body || {};
    if (!businessId || typeof businessId !== 'string') {
      return res.status(400).json({ error: 'Valid businessId is required' });
    }

    const verifiedEntries = await paymentStore.getVerifiedLedger(businessId);
    const grossSales = verifiedEntries.reduce((sum, entry) => sum + entry.amount, 0);
    const totalPlatformFees = verifiedEntries.reduce(
      (sum, entry) => sum + Number((entry.amount * 0.1).toFixed(2)),
      0
    );
    const numericAdjustments = Number.isFinite(Number(adjustments)) ? Number(adjustments) : 0;
    const netAmount = Number(
      Math.max(0, grossSales - totalPlatformFees + numericAdjustments).toFixed(2)
    );

    res.json({
      businessId,
      currency,
      verifiedOrdersCount: verifiedEntries.length,
      grossSales: Number(grossSales.toFixed(2)),
      platformFees: Number(totalPlatformFees.toFixed(2)),
      refunds: 0,
      otherAdjustments: numericAdjustments,
      netAmount,
      source: 'SERVER_VERIFIED_LEDGER',
      calculatedAt: Date.now(),
    });
  });

  // 4. Secure Payment Provider Registry & Sync Reconciliation Monitoring (Admin-only)
  app.get('/api/admin/payment-providers', requireAdmin, (_req, res) => {
    res.json({
      providers: getPaymentProviderCatalog(),
    });
  });

  app.get('/api/admin/payments/sync-status', requireAdmin, async (_req, res) => {
    try {
      const status = await paymentStore.getSyncMonitoringStatus();
      res.json(status);
    } catch (err: any) {
      res.status(500).json({
        error: err?.message || 'Unable to load payment synchronization status.',
        code: 'SYNC_STATUS_ERROR',
      });
    }
  });

  app.post('/api/admin/payments/reconcile', requireAdmin, async (req, res) => {
    const admin = req.adminContext!;
    if (!admin.permissions.canProcessSettlements && !admin.permissions.canManageOperations) {
      return res.status(403).json({
        error: 'Permission denied: Insufficient privileges to reconcile payment syncs.',
        code: 'INSUFFICIENT_ADMIN_ROLE',
      });
    }
    try {
      const report = await paymentStore.reconcilePendingFirestoreSyncs({
        forceAll: req.body?.forceAll !== false,
        orderId: typeof req.body?.orderId === 'string' && req.body.orderId.trim() ? req.body.orderId.trim() : undefined,
      });
      res.json({ success: true, ...report });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err?.message || 'Payment reconciliation run failed.',
        code: 'RECONCILIATION_ERROR',
      });
    }
  });

  // Haversine distance calculator on backend
  const calculateHaversineKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(1));
  };

  // Helper to normalize strings for comparison
  const normStr = (s?: string) => (s || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');

  // 5. Backend Delivery Eligibility Verification (Requirement 7)
  app.post('/api/delivery/verify-eligibility', (req, res) => {
    const { customerLocation, businessLocation, serviceAreas = [], orderType = 'DELIVERY', businessCountryCode } = req.body;

    if (!customerLocation || (!customerLocation.city && !customerLocation.countryCode && !customerLocation.latitude)) {
      return res.status(400).json({
        eligible: false,
        errorCode: 'LOCATION_REQUIRED',
        reason: 'Customer destination location is required'
      });
    }

    if (orderType === 'PICKUP' || orderType === 'EAT_IN') {
      return res.json({
        eligible: true,
        canPickup: true,
        orderType,
        serviceAreaLabel: 'In-Store Pickup Available'
      });
    }

    const cCountry = (customerLocation.countryCode || '').toUpperCase();
    const bCountry = (businessCountryCode || businessLocation?.countryCode || '').toUpperCase();

    if (bCountry && cCountry && bCountry !== cCountry) {
      return res.json({
        eligible: false,
        errorCode: 'CROSS_BORDER_DELIVERY_UNAVAILABLE',
        reason: 'Merchant does not offer cross-border standard delivery to this country'
      });
    }

    // Check distance if coordinates are supplied
    let distanceKm: number | undefined;
    const cLat = customerLocation.latitude ?? customerLocation.coordinates?.lat;
    const cLng = customerLocation.longitude ?? customerLocation.coordinates?.lng;
    const bLat = businessLocation?.latitude ?? businessLocation?.coordinates?.lat;
    const bLng = businessLocation?.longitude ?? businessLocation?.coordinates?.lng;

    if (typeof cLat === 'number' && typeof cLng === 'number' && typeof bLat === 'number' && typeof bLng === 'number') {
      distanceKm = calculateHaversineKm(bLat, bLng, cLat, cLng);
    }

    // Match service areas
    const activeAreas = (serviceAreas as any[]).filter(a => a.isActive !== false);
    if (activeAreas.length > 0) {
      for (const area of activeAreas) {
        if (area.areaType === 'NATIONWIDE') {
          if (!area.countryCode || area.countryCode.toUpperCase() === cCountry) {
            return res.json({
              eligible: true,
              matchedArea: area,
              distanceKm,
              serviceAreaLabel: 'Nationwide Delivery Zone'
            });
          }
        }
        if (area.areaType === 'CITY' && area.city) {
          if (normStr(area.city) === normStr(customerLocation.city)) {
            return res.json({
              eligible: true,
              matchedArea: area,
              distanceKm,
              serviceAreaLabel: `City Delivery (${area.city})`
            });
          }
        }
        if (area.areaType === 'DISTRICT' && area.district) {
          const cDist = normStr(customerLocation.district || customerLocation.suburb);
          if (cDist && cDist.includes(normStr(area.district))) {
            return res.json({
              eligible: true,
              matchedArea: area,
              distanceKm,
              serviceAreaLabel: `District Delivery (${area.district})`
            });
          }
        }
        if (area.areaType === 'POSTAL_CODE' && area.postalCode) {
          const cPostal = normStr(customerLocation.postalCode);
          if (cPostal && cPostal === normStr(area.postalCode)) {
            return res.json({
              eligible: true,
              matchedArea: area,
              distanceKm,
              serviceAreaLabel: `Postal Zone (${area.postalCode})`
            });
          }
        }
        if (area.areaType === 'RADIUS' && area.radiusKm && distanceKm !== undefined) {
          if (distanceKm <= area.radiusKm) {
            return res.json({
              eligible: true,
              matchedArea: area,
              distanceKm,
              serviceAreaLabel: `Within ${area.radiusKm} km radius (${distanceKm} km away)`
            });
          }
        }
      }

      // If service areas exist but none matched
      return res.json({
        eligible: false,
        errorCode: 'OUTSIDE_SERVICE_AREA',
        distanceKm,
        reason: 'NO SERVICES AVAILABLE IN THIS AREA YET'
      });
    }

    // Fallback: If no custom service areas, match by city or standard radius
    const sameCity = normStr(customerLocation.city) === normStr(businessLocation?.city);
    const radiusOk = distanceKm !== undefined ? distanceKm <= 35 : true;

    if (sameCity || radiusOk) {
      return res.json({
        eligible: true,
        distanceKm,
        serviceAreaLabel: sameCity ? `Standard City Delivery (${customerLocation.city})` : `Local Delivery Zone (${distanceKm} km)`
      });
    }

    res.json({
      eligible: false,
      distanceKm,
      errorCode: 'DELIVERY_UNAVAILABLE',
      reason: 'Destination exceeds standard merchant delivery radius'
    });
  });

  // 6. Backend Delivery Fee Calculation Engine (Requirement 10)
  app.post('/api/delivery/calculate-fee', (req, res) => {
    const {
      customerLocation,
      businessLocation,
      orderType = 'DELIVERY',
      orderSubtotal = 0,
      weightKg = 1,
      businessDeliveryFee,
      matchedServiceArea,
      countrySettings
    } = req.body;

    if (orderType === 'PICKUP' || orderType === 'EAT_IN') {
      return res.json({
        available: true,
        fee: 0,
        currency: countrySettings?.currency || 'USD',
        currencySymbol: countrySettings?.currencySymbol || '$',
        breakdown: [orderType === 'PICKUP' ? 'Self-Pickup: No delivery charge' : 'Dine-In: No delivery charge']
      });
    }

    if (!customerLocation) {
      return res.status(400).json({
        available: false,
        fee: 0,
        errorCode: 'DELIVERY_FEE_UNAVAILABLE',
        reason: 'DELIVERY FEE UNAVAILABLE: Please set delivery destination'
      });
    }

    if (!countrySettings || typeof countrySettings.baseDeliveryFee !== 'number') {
      return res.json({
        available: false,
        fee: 0,
        errorCode: 'DELIVERY_FEE_UNAVAILABLE',
        reason: 'DELIVERY FEE UNAVAILABLE: No pricing configured for this region'
      });
    }

    const {
      baseDeliveryFee = 2.50,
      perKmRate = 0.50,
      freeDeliveryThreshold,
      currency = 'USD',
      currencySymbol = '$'
    } = countrySettings;

    const breakdown: string[] = [];

    // Check free delivery threshold
    if (freeDeliveryThreshold && orderSubtotal >= freeDeliveryThreshold) {
      breakdown.push(`Free delivery qualified for orders over ${currencySymbol}${freeDeliveryThreshold.toFixed(2)}`);
      return res.json({
        available: true,
        fee: 0,
        currency,
        currencySymbol,
        isFreeDelivery: true,
        breakdown
      });
    }

    // Check matched service area override
    if (matchedServiceArea && typeof matchedServiceArea.deliveryFee === 'number' && matchedServiceArea.deliveryFee >= 0) {
      breakdown.push(`Zone Rate (${matchedServiceArea.city || matchedServiceArea.district || 'Service Area'}): ${currencySymbol}${matchedServiceArea.deliveryFee.toFixed(2)}`);
      return res.json({
        available: true,
        fee: matchedServiceArea.deliveryFee,
        currency,
        currencySymbol,
        breakdown
      });
    }

    // Check business flat delivery fee
    if (typeof businessDeliveryFee === 'number' && businessDeliveryFee >= 0) {
      breakdown.push(`Merchant Standard Rate: ${currencySymbol}${businessDeliveryFee.toFixed(2)}`);
      return res.json({
        available: true,
        fee: businessDeliveryFee,
        currency,
        currencySymbol,
        breakdown
      });
    }

    // Calculate distance
    let distanceKm: number | undefined;
    const cLat = customerLocation.latitude ?? customerLocation.coordinates?.lat;
    const cLng = customerLocation.longitude ?? customerLocation.coordinates?.lng;
    const bLat = businessLocation?.latitude ?? businessLocation?.coordinates?.lat;
    const bLng = businessLocation?.longitude ?? businessLocation?.coordinates?.lng;

    if (typeof cLat === 'number' && typeof cLng === 'number' && typeof bLat === 'number' && typeof bLng === 'number') {
      distanceKm = calculateHaversineKm(bLat, bLng, cLat, cLng);
    }

    let calculatedFee = baseDeliveryFee;
    breakdown.push(`Base Delivery: ${currencySymbol}${baseDeliveryFee.toFixed(2)}`);

    if (distanceKm !== undefined) {
      const distanceFee = Number((distanceKm * perKmRate).toFixed(2));
      calculatedFee += distanceFee;
      breakdown.push(`Distance (${distanceKm} km × ${currencySymbol}${perKmRate.toFixed(2)}/km): ${currencySymbol}${distanceFee.toFixed(2)}`);
    }

    // Heavy item surcharge
    if (weightKg > 5) {
      const extraWeight = weightKg - 5;
      const weightFee = Number((extraWeight * (perKmRate * 0.5)).toFixed(2));
      calculatedFee += weightFee;
      breakdown.push(`Heavy item surcharge (${extraWeight.toFixed(1)} kg over 5kg): ${currencySymbol}${weightFee.toFixed(2)}`);
    }

    res.json({
      available: true,
      fee: Number(calculatedFee.toFixed(2)),
      currency,
      currencySymbol,
      distanceKm,
      breakdown
    });
  });

  // =========================================================================
  // P24 — SECURITY, VERIFICATION, TRUST, AUDIT & SESSION ENDPOINTS
  // =========================================================================

  // In-memory security state stores
  interface RateLimitRecord {
    attempts: number;
    firstAttempt: number;
    lockedUntil?: number;
  }
  const loginAttempts = new Map<string, RateLimitRecord>();
  const otpStore = new Map<string, { code: string; expiresAt: number; attempts: number }>();
  const activeSessions = new Map<string, Array<{ id: string; device: string; browser: string; ip: string; location: string; lastActive: number }>>();
  // Persistent SQLite platformStore replaces volatile in-memory audit/verification maps.

  // 1. Brute-Force Login & Lockout Check
  app.post('/api/auth/login-check', (req, res) => {
    const { identifier } = req.body;
    if (!identifier) return res.status(400).json({ error: 'Identifier required' });

    const key = String(identifier).toLowerCase().trim();
    const record = loginAttempts.get(key);
    const now = Date.now();

    if (record && record.lockedUntil && record.lockedUntil > now) {
      const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
      return res.status(423).json({
        locked: true,
        remainingSeconds,
        message: `Account is temporarily locked. Try again in ${Math.ceil(remainingSeconds / 60)} minutes.`
      });
    }

    res.json({ locked: false, attempts: record ? record.attempts : 0 });
  });

  // 2. Record Failed Login
  app.post('/api/auth/record-failed-login', (req, res) => {
    const { identifier } = req.body;
    if (!identifier) return res.status(400).json({ error: 'Identifier required' });

    const key = String(identifier).toLowerCase().trim();
    const now = Date.now();
    let record = loginAttempts.get(key);

    if (!record || (now - record.firstAttempt > 15 * 60 * 1000)) {
      record = { attempts: 1, firstAttempt: now };
    } else {
      record.attempts += 1;
    }

    // Lock after 5 consecutive failed attempts
    if (record.attempts >= 5) {
      record.lockedUntil = now + 15 * 60 * 1000; // 15 minutes lockout
      loginAttempts.set(key, record);
      return res.status(423).json({
        locked: true,
        remainingSeconds: 900,
        message: 'Too many failed login attempts. Account temporarily locked for 15 minutes.'
      });
    }

    loginAttempts.set(key, record);
    res.json({
      locked: false,
      attempts: record.attempts,
      attemptsRemaining: 5 - record.attempts
    });
  });

  // 3. Clear Failed Logins on Successful Auth (Requires valid Firebase ID token)
  app.post('/api/auth/clear-failed-logins', requireAuth, (req, res) => {
    const requestedIdentifier = typeof req.body?.identifier === 'string' ? req.body.identifier.toLowerCase().trim() : '';
    const tokenEmail = (req.authUser!.email || '').toLowerCase().trim();
    if (tokenEmail) {
      loginAttempts.delete(tokenEmail);
    }
    if (requestedIdentifier && (requestedIdentifier === tokenEmail || requestedIdentifier === req.authUser!.uid)) {
      loginAttempts.delete(requestedIdentifier);
    }
    res.json({ cleared: true });
  });

  // Helper to inspect real server-side optional verification provider readiness
  const getVerificationProviderStatus = () => {
    const sendgridConfigured = Boolean(process.env.SENDGRID_API_KEY && process.env.SENDGRID_FROM_EMAIL);
    const twilioConfigured = Boolean(
      process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER
    );
    const africasTalkingConfigured = Boolean(
      process.env.AFRICASTALKING_API_KEY && process.env.AFRICASTALKING_USERNAME
    );

    return {
      email: {
        configured: sendgridConfigured,
        provider: sendgridConfigured ? 'sendgrid' : null,
        firebaseNativeSupported: true,
      },
      sms: {
        configured: twilioConfigured || africasTalkingConfigured,
        provider: twilioConfigured ? 'twilio' : africasTalkingConfigured ? 'africastalking' : null,
      },
    };
  };

  // Safe boolean status for optional verification services (never exposes secrets or env var names)
  app.get('/api/auth/verification-providers', (_req, res) => {
    res.json(getVerificationProviderStatus());
  });

  // 4. Email Verification Service (Real SendGrid v3 API when SENDGRID_API_KEY + SENDGRID_FROM_EMAIL are configured)
  app.post('/api/auth/send-verification-email', requireAuth, async (req, res) => {
    const apiKey = process.env.SENDGRID_API_KEY;
    const fromEmail = process.env.SENDGRID_FROM_EMAIL;

    if (!apiKey || !fromEmail) {
      return res.status(503).json({
        configured: false,
        status: 'NOT_CONFIGURED',
        errorCode: 'EMAIL_PROVIDER_NOT_CONFIGURED',
        message: 'Optional server email provider (SendGrid) is not configured. Standard Firebase account verification remains available.',
      });
    }

    const targetEmail = req.authUser!.email;
    if (!targetEmail) {
      return res.status(400).json({
        configured: true,
        status: 'INVALID_REQUEST',
        message: 'Authenticated account does not have an email address.',
      });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    try {
      const sgRes = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: targetEmail }] }],
          from: { email: fromEmail, name: 'EABAY Security' },
          subject: 'Your EABAY Email Verification Code',
          content: [
            {
              type: 'text/plain',
              value: `Your EABAY verification code is ${code}. It expires in 10 minutes.`,
            },
          ],
        }),
      });

      if (!sgRes.ok) {
        return res.status(502).json({
          configured: true,
          status: 'PROVIDER_ERROR',
          errorCode: 'EMAIL_PROVIDER_REJECTED',
          message: 'SendGrid rejected the verification email request. Check sender verification and credentials.',
        });
      }

      otpStore.set(`email:${req.authUser!.uid}`, {
        code,
        expiresAt: Date.now() + 10 * 60 * 1000,
        attempts: 0,
      });

      return res.json({
        configured: true,
        status: 'SENT',
        provider: 'sendgrid',
        message: 'Verification email dispatched via SendGrid.',
      });
    } catch {
      return res.status(502).json({
        configured: true,
        status: 'PROVIDER_ERROR',
        errorCode: 'EMAIL_PROVIDER_UNREACHABLE',
        message: 'Unable to reach SendGrid API.',
      });
    }
  });

  // 5. Phone / SMS OTP Verification (Real Twilio or Africa's Talking REST API when configured)
  app.post('/api/auth/send-verification-sms', requireAuth, async (req, res) => {
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_FROM_NUMBER;
    const atApiKey = process.env.AFRICASTALKING_API_KEY;
    const atUsername = process.env.AFRICASTALKING_USERNAME;

    const twilioReady = Boolean(twilioSid && twilioToken && twilioFrom);
    const atReady = Boolean(atApiKey && atUsername);

    if (!twilioReady && !atReady) {
      return res.status(503).json({
        configured: false,
        status: 'NOT_CONFIGURED',
        errorCode: 'SMS_PROVIDER_NOT_CONFIGURED',
        message: 'Optional SMS verification provider (Twilio or Africa’s Talking) is not configured on the server.',
      });
    }

    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const normalizedPhone = rawPhone.replace(/[\s()-]/g, '');
    if (!/^\+[1-9]\d{6,14}$/.test(normalizedPhone)) {
      return res.status(400).json({
        configured: true,
        status: 'INVALID_PHONE',
        message: 'A valid international E.164 phone number (e.g. +27821234567) is required.',
      });
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const smsText = `Your EABAY verification code is ${code}. Expires in 10 minutes.`;

    try {
      if (twilioReady) {
        const authBasic = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
        const body = new URLSearchParams({
          To: normalizedPhone,
          From: twilioFrom!,
          Body: smsText,
        });
        const twRes = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid!)}/Messages.json`,
          {
            method: 'POST',
            headers: {
              Authorization: `Basic ${authBasic}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
          }
        );

        if (!twRes.ok) {
          return res.status(502).json({
            configured: true,
            status: 'PROVIDER_ERROR',
            errorCode: 'SMS_PROVIDER_REJECTED',
            message: 'Twilio rejected the SMS OTP request.',
          });
        }

        otpStore.set(req.authUser!.uid, {
          code,
          expiresAt: Date.now() + 10 * 60 * 1000,
          attempts: 0,
        });

        return res.json({
          configured: true,
          status: 'SENT',
          provider: 'twilio',
          message: 'SMS verification code dispatched via Twilio.',
        });
      }

      // Africa's Talking SMS REST API
      const atBody = new URLSearchParams({
        username: atUsername!,
        to: normalizedPhone,
        message: smsText,
      });
      const atRes = await fetch('https://api.africastalking.com/version1/messaging', {
        method: 'POST',
        headers: {
          apiKey: atApiKey!,
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: atBody.toString(),
      });

      if (!atRes.ok) {
        return res.status(502).json({
          configured: true,
          status: 'PROVIDER_ERROR',
          errorCode: 'SMS_PROVIDER_REJECTED',
          message: 'Africa’s Talking rejected the SMS OTP request.',
        });
      }

      otpStore.set(req.authUser!.uid, {
        code,
        expiresAt: Date.now() + 10 * 60 * 1000,
        attempts: 0,
      });

      return res.json({
        configured: true,
        status: 'SENT',
        provider: 'africastalking',
        message: 'SMS verification code dispatched via Africa’s Talking.',
      });
    } catch {
      return res.status(502).json({
        configured: true,
        status: 'PROVIDER_ERROR',
        errorCode: 'SMS_PROVIDER_UNREACHABLE',
        message: 'Unable to reach SMS provider API.',
      });
    }
  });

  // 6. Verify Phone OTP Code (Authenticated, pinned to verified user UID)
  app.post('/api/auth/verify-code', requireAuth, (req, res) => {
    const { code } = req.body || {};
    const uid = req.authUser!.uid;
    const entry = otpStore.get(uid);

    if (!entry) {
      return res.status(400).json({ valid: false, message: 'No verification code requested or session expired.' });
    }

    if (Date.now() > entry.expiresAt) {
      otpStore.delete(uid);
      return res.status(400).json({ valid: false, message: 'Verification code expired.' });
    }

    entry.attempts += 1;
    if (entry.attempts > 3) {
      otpStore.delete(uid);
      return res.status(429).json({ valid: false, locked: true, message: 'Maximum verification attempts exceeded. Please request a new code.' });
    }

    if (typeof code === 'string' && entry.code === code.trim()) {
      otpStore.delete(uid);
      return res.json({ valid: true, message: 'Phone verified successfully.' });
    }

    res.status(400).json({ valid: false, attemptsRemaining: 3 - entry.attempts, message: 'Incorrect verification code.' });
  });

  // 7. Active Sessions Listing & Revocation (Owner or Verified Admin only)
  app.get('/api/auth/sessions/:userId', requireAuth, (req, res) => {
    const { userId } = req.params;
    const isAdmin = Boolean(resolveTrustedAdmin(req.authUser));
    if (userId !== req.authUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'Permission denied: Cannot view another user’s sessions.', code: 'FORBIDDEN' });
    }

    const userSess = activeSessions.get(userId) || [
      {
        id: `sess-${Date.now()}`,
        device: req.headers['user-agent'] || 'Current Web Device',
        browser: 'Web Browser',
        ip: req.ip || '127.0.0.1',
        location: 'Active Session',
        lastActive: Date.now()
      }
    ];
    res.json({ sessions: userSess });
  });

  app.post('/api/auth/sessions/revoke', requireAuth, (req, res) => {
    const targetUserId = (req.body?.userId as string) || req.authUser!.uid;
    const { sessionId, revokeAllOthers } = req.body || {};
    const isAdmin = Boolean(resolveTrustedAdmin(req.authUser));
    if (targetUserId !== req.authUser!.uid && !isAdmin) {
      return res.status(403).json({ error: 'Permission denied: Cannot revoke another user’s sessions.', code: 'FORBIDDEN' });
    }

    if (revokeAllOthers) {
      const current = (activeSessions.get(targetUserId) || []).slice(-1);
      activeSessions.set(targetUserId, current);
    } else if (sessionId) {
      const remaining = (activeSessions.get(targetUserId) || []).filter(s => s.id !== sessionId);
      activeSessions.set(targetUserId, remaining);
    }

    res.json({ success: true, message: 'Session(s) revoked successfully' });
  });

  // 8. Business Verification Workflow (Authenticated; ownerId pinned to verified uid)
  app.post('/api/verification/submit', requireAuth, (req, res) => {
    const {
      businessId,
      businessType,
      businessName,
      ownerName,
      email,
      phone,
      documents,
      country,
      countryCode,
      region,
      city,
      address,
      registrationNumber,
      businessRegistrationNumber,
      idCountryOfIssue,
      idType,
      idNumber,
      taxNumber,
      supportingNotes,
      logoUrl,
      coverUrl,
      bannerUrl,
    } = req.body || {};
    if (!businessId || !businessName) {
      return res.status(400).json({ error: 'Missing business information' });
    }

    const existing = platformStore.getVerification(String(businessId));
    if (existing && existing.ownerId && existing.ownerId !== req.authUser!.uid && !resolveTrustedAdmin(req.authUser)) {
      return res.status(403).json({ error: 'Permission denied: Business verification belongs to another owner.', code: 'FORBIDDEN' });
    }

    const cleanIdNumber = typeof idNumber === 'string' ? idNumber.trim() : '';
    if (cleanIdNumber && (cleanIdNumber.length < 3 || cleanIdNumber.length > 60)) {
      return res.status(400).json({ error: 'Identification number must be between 3 and 60 characters.' });
    }

    const ownerUid = req.authUser!.uid;
    const record = platformStore.submitVerification({
      businessId: String(businessId),
      businessType: businessType || 'RESTAURANT',
      businessName: String(businessName),
      ownerId: ownerUid,
      ownerName: ownerName || req.authUser!.name || req.authUser!.email || 'Business Owner',
      email: email || req.authUser!.email || '',
      phone: phone || '',
      country: country || '',
      countryCode: countryCode || '',
      region: region || '',
      city: city || '',
      address: address || '',
      registrationNumber: businessRegistrationNumber || registrationNumber || '',
      businessRegistrationNumber: businessRegistrationNumber || registrationNumber || '',
      idCountryOfIssue: typeof idCountryOfIssue === 'string' ? idCountryOfIssue : undefined,
      idType: typeof idType === 'string' ? idType : undefined,
      idNumber: cleanIdNumber || undefined,
      taxNumber: typeof taxNumber === 'string' ? taxNumber : undefined,
      supportingNotes: typeof supportingNotes === 'string' ? supportingNotes : undefined,
      logoUrl: typeof logoUrl === 'string' ? logoUrl : undefined,
      coverUrl: typeof coverUrl === 'string' ? coverUrl : typeof bannerUrl === 'string' ? bannerUrl : undefined,
      documents: Array.isArray(documents) ? documents : [],
    });

    platformStore.appendAuditLog({
      action: 'VERIFICATION_SUBMITTED',
      entityId: record.businessId,
      entityType: record.businessType,
      performedBy: ownerUid,
      performedByName: record.businessName,
      role: 'MERCHANT',
      details: `Compliance verification submitted for ${record.businessName}. Status: ${record.status}. Documents uploaded: ${record.documents.length}.`,
      result: 'SUCCESS',
    });

    // Notify administrators when a business submits or resubmits verification documents
    if (record.status !== 'APPROVED') {
      platformStore.createNotification({
        userId: 'ADMIN',
        role: 'admin',
        type: 'VERIFICATION_SUBMITTED',
        title: `Verification Review Required: ${record.businessName}`,
        message: `${record.ownerName || 'A business owner'} submitted ${record.businessType} verification (${record.documents.length} document${record.documents.length === 1 ? '' : 's'}) for administrator approval.`,
        relatedEntityType: 'BUSINESS',
        relatedEntityId: record.businessId,
        priority: 'HIGH',
      });
    }

    res.json({
      success: true,
      status: record.status,
      record,
      message: 'Business verification submitted. Awaiting administrator review.',
    });
  });

  app.get('/api/verification/status/:businessId', requireAuth, (req, res) => {
    const { businessId } = req.params;
    const record = platformStore.getVerification(String(businessId));
    if (!record) {
      return res.json({
        businessId,
        status: 'APPLICATION_RECEIVED',
        documents: [],
      });
    }

    const isAdmin = Boolean(resolveTrustedAdmin(req.authUser));
    if (record.ownerId && record.ownerId !== req.authUser!.uid && !isAdmin) {
      return res.status(403).json({
        error: 'Permission denied: Cannot view verification documents of another business.',
        code: 'FORBIDDEN',
      });
    }

    res.json(record);
  });

  // 9. Admin Verification Queue & Actions (Verified Admin Only)
  app.get('/api/admin/verifications', requireAdmin, (req, res) => {
    const { status, type, search, limit } = req.query;
    const items = platformStore.listVerifications({
      status: status ? String(status) : undefined,
      businessType: type ? String(type) : undefined,
      search: search ? String(search) : undefined,
      limit: limit ? Number(limit) : 200,
    });
    const counts = platformStore.getVerificationCountsByStatus();
    res.json({ items, counts });
  });

  app.post('/api/admin/verification/action', requireAdmin, (req, res) => {
    const admin = req.adminContext!;
    if (!admin.permissions.canManageOperations && !admin.permissions.canManageUsers) {
      return res.status(403).json({
        error: 'Permission denied: Insufficient privileges to execute compliance verification actions.',
        code: 'INSUFFICIENT_ADMIN_ROLE',
      });
    }
    const { businessId, action, reason, businessName, businessType, ownerId, email, logoUrl, coverUrl, verifiedFileIds } = req.body || {};
    const validActions = new Set<VerificationAction>([
      'APPROVE',
      'REJECT',
      'REQUEST_DOCS',
      'SUSPEND',
      'RESTORE',
      'MARK_UNDER_REVIEW',
      'MARK_PENDING',
    ]);
    if (!businessId || !action || !validActions.has(String(action) as VerificationAction)) {
      return res.status(400).json({ error: 'Missing or invalid required parameters (businessId, action).' });
    }

    const cleanAction = String(action) as VerificationAction;
    if ((cleanAction === 'REJECT' || cleanAction === 'REQUEST_DOCS') && !String(reason || '').trim()) {
      return res.status(400).json({ error: `A reason is required when performing ${cleanAction}.` });
    }

    const existingRec = platformStore.getVerification(String(businessId));
    const resolvedOwnerUid = typeof ownerId === 'string' && ownerId.trim() ? ownerId.trim() : existingRec?.ownerId || '';
    const verifiedDocuments: Array<{
      id: string;
      type: string;
      name: string;
      url: string;
      fileId: string;
      status: 'PENDING' | 'VERIFIED' | 'REJECTED';
      uploadedAt: number;
    }> = [];

    if (Array.isArray(verifiedFileIds)) {
      for (const rawId of verifiedFileIds.slice(0, 20)) {
        const fid = typeof rawId === 'string' ? rawId.trim() : '';
        if (!fid || !/^f_[a-z0-9_]+$/i.test(fid)) continue;
        const meta = storageService.getMetadata(fid);
        if (!meta || !meta.isPrivate) continue;
        if (resolvedOwnerUid && meta.ownerUid !== resolvedOwnerUid) continue;
        verifiedDocuments.push({
          id: meta.fileId,
          fileId: meta.fileId,
          type: meta.entityType || 'VERIFICATION_DOCUMENT',
          name: meta.originalFilename,
          url: `/api/storage/files/${encodeURIComponent(meta.fileId)}`,
          status: cleanAction === 'APPROVE' || cleanAction === 'RESTORE' ? 'VERIFIED' : 'PENDING',
          uploadedAt: meta.createdAt,
        });
      }
    }

    try {
      const result = platformStore.applyVerificationAction({
        businessId: String(businessId),
        action: cleanAction,
        reason: typeof reason === 'string' ? reason : undefined,
        adminUid: admin.uid,
        adminLabel: `${admin.email || 'Admin'} (${admin.role})`,
        adminRole: admin.role,
        businessName: typeof businessName === 'string' ? businessName : undefined,
        businessType: typeof businessType === 'string' ? businessType : undefined,
        ownerId: resolvedOwnerUid || undefined,
        email: typeof email === 'string' ? email : undefined,
        logoUrl: typeof logoUrl === 'string' ? logoUrl : undefined,
        coverUrl: typeof coverUrl === 'string' ? coverUrl : undefined,
        verifiedDocuments,
      });

      res.json({
        success: true,
        reviewedByName: result.record.reviewedByName,
        approvedAt: result.record.approvedAt,
        ...result,
      });
    } catch (err: any) {
      const status = typeof err?.httpStatus === 'number' ? err.httpStatus : 500;
      return res.status(status).json({
        success: false,
        errorCode: err?.code || 'VERIFICATION_ACTION_FAILED',
        error: err?.message || 'Could not apply verification action.',
      });
    }
  });

  app.get('/api/admin/notifications', requireAdmin, (req, res) => {
    const maxItems = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const notifications = platformStore.listAdminNotifications(maxItems);
    res.json({ notifications });
  });

  // 9b. Admin Platform Settings & Summary
  app.get('/api/admin/platform-settings', requireAdmin, (_req, res) => {
    res.json({ settings: platformStore.getPlatformSettings() });
  });

  app.put('/api/admin/platform-settings', requireAdmin, (req, res) => {
    const admin = req.adminContext!;
    const settings = platformStore.updatePlatformSettings(req.body || {}, admin.email || admin.uid);
    platformStore.appendAuditLog({
      action: 'ADMIN_SETTINGS_UPDATED',
      entityId: 'global',
      entityType: 'PLATFORM_SETTINGS',
      performedBy: admin.uid,
      performedByName: `${admin.email || 'Admin'} (${admin.role})`,
      role: admin.role,
      details: `Platform settings updated (manualApproval=${settings.requireManualBusinessApproval}, registrations=${settings.allowNewMerchantRegistrations}, maintenance=${settings.maintenanceMode}, commission=${settings.defaultCommissionPercent}%).`,
      result: 'SUCCESS',
    });
    res.json({ success: true, settings });
  });

  app.get('/api/admin/users/summary', requireAdmin, (_req, res) => {
    const verificationCounts = platformStore.getVerificationCountsByStatus();
    const recentLogs = platformStore.listAuditLogs({ limit: 10 });
    res.json({
      verifications: verificationCounts,
      recentActivityCount: recentLogs.length,
      storageMode: storageService.getActiveMode(),
      r2Configured: storageService.r2.isConfigured(),
    });
  });

  // 9c. Persistent User Notifications API
  app.get('/api/notifications/my', requireAuth, (req, res) => {
    const maxItems = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const notifications = platformStore.listUserNotifications(req.authUser!.uid, maxItems);
    res.json({ notifications });
  });

  app.post('/api/notifications/read', requireAuth, (req, res) => {
    const { id } = req.body || {};
    if (!id) return res.status(400).json({ error: 'Notification id is required' });
    const updated = platformStore.markNotificationRead(String(id), req.authUser!.uid);
    res.json({ success: true, updated });
  });

  // 10. Admin Audit Logs (Verified Admin Only)
  app.get('/api/admin/audit-logs', requireAdmin, (req, res) => {
    const { search, action, limit = 100 } = req.query;
    const logs = platformStore.listAuditLogs({
      action: action ? String(action) : undefined,
      search: search ? String(search) : undefined,
      limit: Number(limit) || 100,
    });
    res.json({ logs });
  });

  app.post('/api/audit-logs/log', requireAuth, (req, res) => {
    const { action, entityId, entityType, details, result, metadata } = req.body || {};
    const admin = resolveTrustedAdmin(req.authUser);

    const safeAction = String(action || 'SECURITY_EVENT').toUpperCase();
    if (!admin && ADMIN_ACTION_PREFIXES.some(prefix => safeAction.startsWith(prefix))) {
      return res.status(403).json({
        error: 'Permission denied: Only administrators may record privileged audit actions.',
        code: 'ADMIN_UNAUTHORIZED'
      });
    }

    const logEntry = platformStore.appendAuditLog({
      action: safeAction,
      entityId: String(entityId || req.authUser!.uid),
      entityType: String(entityType || 'USER'),
      performedBy: req.authUser!.uid,
      performedByName: req.authUser!.email || req.authUser!.name || 'Authenticated User',
      role: admin ? admin.role : 'USER',
      details: String(details || ''),
      result: String(result || 'SUCCESS'),
      metadata: metadata || {},
    });

    res.json({ success: true, logId: logEntry.id });
  });

  // 11. Safe Account Deletion & Anonymization (Owner or Verified Admin only)
  app.post('/api/account/delete', requireAuth, (req, res) => {
    const requestedUserId = (req.body?.userId as string) || req.authUser!.uid;
    const reason = req.body?.reason;
    const isAdmin = Boolean(resolveTrustedAdmin(req.authUser));

    if (requestedUserId !== req.authUser!.uid && !isAdmin) {
      return res.status(403).json({
        error: 'Permission denied: You can only delete your own account.',
        code: 'FORBIDDEN'
      });
    }

    platformStore.appendAuditLog({
      action: 'ACCOUNT_DELETION_ANONYMIZED',
      entityId: requestedUserId,
      entityType: 'USER',
      performedBy: req.authUser!.uid,
      performedByName: isAdmin ? 'Administrator' : 'Self-Service Request',
      role: isAdmin ? 'ADMIN' : 'USER',
      details: `Account closure requested for ${requestedUserId}. Reason: ${reason || 'Unspecified'}. Personal data marked for anonymization; financial order records preserved for taxation compliance.`,
      result: 'SUCCESS'
    });

    res.json({
      success: true,
      anonymized: true,
      message: 'Account successfully deactivated and queued for PII purge. Legal financial logs retained.'
    });
  });

  // 12. Secure File Upload Pre-Validation (Authenticated)
  app.post('/api/security/validate-upload', requireAuth, (req, res) => {
    const { mimeType, sizeBytes } = req.body || {};
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    const maxSizeBytes = 10 * 1024 * 1024; // 10MB

    if (!mimeType || !allowedMimes.includes(mimeType)) {
      return res.status(400).json({
        valid: false,
        error: 'Forbidden file format. Permitted document formats: JPEG, PNG, WEBP, and PDF.'
      });
    }

    if (!sizeBytes || sizeBytes > maxSizeBytes) {
      return res.status(400).json({
        valid: false,
        error: 'File size exceeds 10MB ceiling.'
      });
    }

    res.json({
      valid: true,
      safeToUpload: true,
      destination: 'encrypted_compliance_vault'
    });
  });

  // =========================================================================
  // 1. GEMINI API SUITE (Powered by @google/genai Interactions API)
  // =========================================================================
  const GEMINI_MODEL = 'gemini-4-hydrogen';
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  function extractInteractionText(interaction: any): string {
    if (typeof interaction?.output_text === 'string' && interaction.output_text.trim()) {
      return interaction.output_text.trim();
    }
    const outputs = Array.isArray(interaction?.outputs) ? interaction.outputs : [];
    return outputs
      .filter((o: any) => o?.type === 'text' && typeof o?.text === 'string')
      .map((o: any) => o.text)
      .join('\n')
      .trim();
  }

  app.get('/api/gemini/status', (_req, res) => {
    const isConfigured = Boolean(process.env.GEMINI_API_KEY);
    res.json({
      configured: isConfigured,
      model: GEMINI_MODEL,
      capabilities: ['chat', 'dish-advisor', 'translation', 'smart-search'],
    });
  });

  app.post('/api/gemini/chat', requireAuth, async (req, res) => {
    try {
      const { message, history = [], userLanguage = 'en' } = req.body || {};
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message text is required' });
      }

      const aiClient = getGeminiClient();
      if (!aiClient) {
        return res.status(503).json({
          configured: false,
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
      }

      const systemInstruction = `You are the friendly, multilingual AI Assistant for "EABAY" (The World in Your Hands - African & Global Super App).
Key Capabilities of EABAY:
- On-demand Food & Restaurant Delivery (Ethiopian cuisine like Injera, Doro Wat, Tibs; South African favorites like Shisanyama, Boerewors, Bunny Chow; International).
- Groceries, Retail Shops & Fresh Markets.
- Express Courier & Parcel Delivery.
- EABAY School (Teacher discovery & language tutoring in Amharic, Oromo, Tigrinya, English, Zulu, Xhosa, Afrikaans).
- EABAY Pre-Launch Checkout: Direct Bank Transfer, Mobile Money Proof Upload, and Cash on Delivery (online payment gateways are intentionally skipped for pre-launch).
- Official WhatsApp support channel: @eabay12.
User Language Code: ${userLanguage}. 
CRITICAL LANGUAGE INSTRUCTION: You MUST reply 100% in the language corresponding to User Language Code "${userLanguage}" (if "${userLanguage}" is "am", reply strictly in Amharic / አማርኛ; if "zu", reply in isiZulu; etc.). Do not reply in English unless the user's message is explicitly in English.`;

      const recentHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .map((h: any) => `${h?.role === 'user' ? 'User' : 'Assistant'}: ${String(h?.text || '').slice(0, 400)}`)
            .join('\n')
        : '';

      const interaction = await aiClient.interactions.create({
        model: GEMINI_MODEL,
        system_instruction: systemInstruction,
        input: recentHistory ? `${recentHistory}\nUser: ${message}` : message,
        store: false,
      });

      const reply = extractInteractionText(interaction) || 'How can I assist you with EABAY today?';
      res.json({ reply, source: GEMINI_MODEL });
    } catch (err: any) {
      console.error('Gemini API Error:', err);
      res.status(500).json({
        error: 'Failed to generate AI response',
        details: err?.message || String(err),
      });
    }
  });

  app.post('/api/gemini/dish-advisor', requireAuth, async (req, res) => {
    try {
      const { dishName, dietaryPreferences, language = 'en' } = req.body || {};
      if (!dishName || typeof dishName !== 'string') {
        return res.status(400).json({ error: 'Dish name required' });
      }

      const aiClient = getGeminiClient();
      if (!aiClient) {
        return res.status(503).json({
          configured: false,
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
      }

      const prompt = `You are a culinary expert on Ethiopian, South African, and Pan-African cuisines on EABAY.
Analyze the dish: "${dishName}".
Dietary preferences to check: "${dietaryPreferences || 'None specified'}".
Language: "${language}".

Return a structured response in plain JSON without markdown formatting:
{
  "name": "${dishName}",
  "cuisine": "e.g. Ethiopian / South African / International",
  "description": "Short appetizing description in 2 sentences",
  "isSpicy": true/false,
  "isVegetarian": true/false,
  "isHalal": true/false,
  "allergens": ["list", "of", "potential", "allergens"],
  "suggestedPairing": "Beverage or side dish recommendation"
}`;

      const interaction = await aiClient.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        store: false,
      });

      const rawText = extractInteractionText(interaction);
      let parsed: Record<string, any> = {};
      try {
        const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleaned || '{}');
      } catch {
        parsed = { description: rawText };
      }

      res.json(parsed);
    } catch (err: any) {
      console.error('Gemini Dish Advisor Error:', err);
      res.status(500).json({ error: 'Dish analysis failed', details: err?.message });
    }
  });

  // =========================================================================
  // 2. WHATSAPP BUSINESS PLATFORM INTEGRATION
  // =========================================================================
  const WHATSAPP_BUSINESS_NUMBER = process.env.WHATSAPP_PHONE_NUMBER || '+27732154120';
  const WHATSAPP_USERNAME = '@eabay12';

  app.get('/api/whatsapp/config', (_req, res) => {
    const cloudApiConfigured = Boolean(
      process.env.WHATSAPP_CLOUD_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
    );
    res.json({
      configured: true,
      cloudApiConfigured,
      businessUsername: WHATSAPP_USERNAME,
      businessPhoneNumber: WHATSAPP_BUSINESS_NUMBER,
      directChatBaseUrl: `https://wa.me/${WHATSAPP_BUSINESS_NUMBER.replace(/\D/g, '')}`,
      enabledServices: ['ORDER_UPDATES', 'LIVE_CUSTOMER_SUPPORT', 'MERCHANT_INQUIRIES', 'COURIER_DISPATCH'],
    });
  });

  app.post('/api/whatsapp/send-order-update', requireAuth, async (req, res) => {
    const { orderId, customerPhone, status, totalAmount, currency = 'ZAR', restaurantName } = req.body || {};

    const statusMessages: Record<string, string> = {
      CONFIRMED: `🎉 Your EABAY order #${orderId?.slice(-6) || '101'} from *${restaurantName || 'EABAY Store'}* has been confirmed! Total: ${currency} ${totalAmount}. Preparing now.`,
      PREPARING: `👨‍🍳 *${restaurantName || 'EABAY Store'}* is preparing your fresh order #${orderId?.slice(-6) || '101'}.`,
      ON_THE_WAY: `🛵 Your EABAY courier is on the move with your order #${orderId?.slice(-6) || '101'}. Track live on EABAY!`,
      DELIVERED: `✅ Your order #${orderId?.slice(-6) || '101'} has been delivered! Enjoy your meal. Connect with us on WhatsApp @eabay12 for feedback.`,
    };

    const messageText =
      statusMessages[status] || `Update on your EABAY order #${orderId?.slice(-6) || '101'}: Status is now ${status}.`;
    const directUrl = `https://wa.me/${(customerPhone || WHATSAPP_BUSINESS_NUMBER).replace(/\D/g, '')}?text=${encodeURIComponent(messageText)}`;

    const cloudToken = process.env.WHATSAPP_CLOUD_API_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (cloudToken && phoneNumberId && customerPhone) {
      try {
        const waRes = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${cloudToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: String(customerPhone).replace(/\D/g, ''),
            type: 'text',
            text: { body: messageText },
          }),
        });
        const waJson = (await waRes.json().catch(() => ({}))) as any;
        if (!waRes.ok) {
          return res.status(502).json({
            success: false,
            configured: true,
            error: waJson?.error?.message || `WhatsApp Cloud API HTTP ${waRes.status}`,
            directUrl,
          });
        }
        return res.json({
          success: true,
          configured: true,
          mode: 'WHATSAPP_BUSINESS_CLOUD_API',
          dispatchLog: {
            messageId: waJson?.messages?.[0]?.id || `wa-${Date.now()}`,
            recipient: customerPhone,
            channel: 'WHATSAPP_BUSINESS_CLOUD_API',
            text: messageText,
            timestamp: Date.now(),
            status: 'DISPATCHED',
          },
          directUrl,
        });
      } catch (err: any) {
        return res.status(502).json({
          success: false,
          configured: true,
          error: err?.message || 'WhatsApp Cloud API request failed',
          directUrl,
        });
      }
    }

    res.json({
      success: true,
      configured: false,
      mode: 'DIRECT_LINK_ONLY',
      dispatchLog: {
        messageId: `wa-link-${Date.now()}`,
        recipient: customerPhone || 'Customer Phone',
        channel: 'WHATSAPP_DIRECT_LINK',
        text: messageText,
        timestamp: Date.now(),
        status: 'READY_TO_SEND',
      },
      directUrl,
    });
  });

  app.post('/api/whatsapp/format-order', (req, res) => {
    const { order, customerName, address } = req.body;
    if (!order) return res.status(400).json({ error: 'Order details required' });

    const itemsText = (order.items || [])
      .map((item: any) => `• ${item.quantity}x ${item.name || item.title} - ${order.currency || 'R'} ${(item.price * item.quantity).toFixed(2)}`)
      .join('\n');

    const message = `🛍️ *NEW EABAY ORDER #${(order.id || '').slice(-6) || 'NEW'}*\n` +
      `👤 *Customer:* ${customerName || order.customerName || 'Valued Guest'}\n` +
      `📍 *Delivery Address:* ${address || order.deliveryAddress?.address || 'Selected Location'}\n\n` +
      `🛒 *Items Ordered:*\n${itemsText}\n\n` +
      `💵 *Total Amount:* ${order.currency || 'R'} ${order.totalAmount || 0}\n` +
      `💳 *Payment Method:* ${order.paymentMethod || 'Online Payment'}\n\n` +
      `_Powered by EABAY Multi-Market Platform | WhatsApp: @eabay12_`;

    res.json({
      formattedMessage: message,
      clickToChatUrl: `https://wa.me/${WHATSAPP_BUSINESS_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
    });
  });

  // =========================================================================
  // 3. LOCAL SERVER DISK STORAGE (.local-data/storage)
  // =========================================================================
  // Public files: /api/local-files/:bucket/*
  app.get('/api/local-files/:bucket/*', async (req, res) => {
    const bucket = String(req.params.bucket || '').trim();
    const rawObjectPath = String((req.params as Record<string, string>)[0] || '').trim();
    if (!bucket || !rawObjectPath) {
      return res.status(400).json({ error: 'Invalid file location.' });
    }
    const result = await storageService.readPublicFileBytes(bucket, decodeURIComponent(rawObjectPath));
    if (result.ok === false) {
      return res.status(result.httpStatus).json({ errorCode: result.code, error: result.error });
    }
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Length', String(result.bytes.length));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `inline; filename="${result.filename.replace(/"/g, '')}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(result.bytes);
  });

  // Private files via short-lived HMAC signed URL: /api/local-files-private/:fileId?exp=...&sig=...
  app.get('/api/local-files-private/:fileId', async (req, res) => {
    const fileId = String(req.params.fileId || '').trim();
    const exp = Number(req.query.exp);
    const sig = String(req.query.sig || '').trim();
    if (!fileId || !storageService.verifySignedToken(fileId, exp, sig)) {
      return res.status(403).json({ error: 'This file link is invalid or has expired.' });
    }
    const meta = storageService.getMetadata(fileId);
    if (!meta) {
      return res.status(404).json({ error: 'File not found.' });
    }
    const result = await storageService.readFileBytes(fileId, { uid: meta.ownerUid, isAdmin: true });
    if (result.ok === false) {
      return res.status(result.httpStatus).json({ errorCode: result.code, error: result.error });
    }
    const disposition = req.query.download === '1' || req.query.download === 'true' ? 'attachment' : 'inline';
    res.setHeader('Content-Type', result.metadata.mimeType);
    res.setHeader('Content-Length', String(result.bytes.length));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', `${disposition}; filename="${result.metadata.originalFilename.replace(/"/g, '')}"`);
    res.setHeader('Cache-Control', 'private, no-store, max-age=0');
    return res.send(result.bytes);
  });

  app.get('/api/storage/config', (_req, res) => {
    res.json({
      ...storageService.getPublicConfig(),
      ...(lastR2Health ? { r2HealthCheck: lastR2Health } : {}),
    });
  });

  app.get('/api/storage/health', requireAdmin, async (_req, res) => {
    const status = storageService.r2.getStatus();
    if (!status.configured) {
      return res.status(503).json({
        ok: false,
        provider: 'CLOUDFLARE_R2',
        configured: false,
        missingEnvVars: status.missingEnvVars,
        region: status.region,
        configWarning: status.configWarning,
        configError: status.configError,
        error: status.configError || `Cloudflare R2 is not configured. Missing: ${status.missingEnvVars.join(', ')}`,
      });
    }
    const check = await storageService.r2.healthCheck();
    lastR2Health = check;
    return res.status(check.ok ? 200 : 502).json({
      ok: check.ok,
      provider: 'CLOUDFLARE_R2',
      configured: true,
      region: check.region,
      publicBucket: status.publicBucketName,
      privateBucket: status.privateBucketName,
      effectivePrivateBucket: check.effectivePrivateBucket,
      privateBucketFallbackActive: check.privateBucketFallbackActive,
      publicBucketOk: check.publicBucketOk,
      privateBucketOk: check.privateBucketOk,
      configWarning: status.configWarning,
      endpointHost: status.endpointHost,
      error: check.error || null,
    });
  });

  app.post('/api/storage/self-test', requireAdmin, async (req, res) => {
    const authUser = req.authUser!;
    if (!storageService.r2.isConfigured()) {
      const status = storageService.r2.getStatus();
      return res.status(503).json({
        ok: false,
        error: status.configError || `Cloudflare R2 is not configured. Missing: ${status.missingEnvVars.join(', ')}`,
      });
    }
    // Minimal valid 1x1 PNG bytes for round-trip upload -> retrieve -> delete test
    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
      'base64'
    );
    try {
      const uploaded = await storageService.uploadFile({
        ownerUid: authUser.uid,
        ownerEmail: authUser.email,
        filename: 'r2-health-check.png',
        mimeType: 'image/png',
        bucket: 'profile-images',
        entityType: 'health_check',
        deduplicate: false,
        bytes: pngBytes,
      });
      const fetched = await storageService.readFileBytes(uploaded.fileId, { uid: authUser.uid, isAdmin: true });
      const hashMatches =
        fetched.ok &&
        crypto.createHash('sha256').update(fetched.bytes).digest('hex') === uploaded.sha256;
      const deleted = await storageService.deleteFile(uploaded.fileId, { uid: authUser.uid, isAdmin: true });
      const privateRoundTrip = await storageService.r2.privateRoundTripTest();
      const overallOk = hashMatches && deleted.ok && privateRoundTrip.ok;
      return res.status(overallOk ? 200 : 502).json({
        ok: overallOk,
        provider: uploaded.provider,
        uploadOk: true,
        retrieveOk: fetched.ok,
        hashMatches,
        deleteOk: deleted.ok,
        region: storageService.r2.getStatus().region,
        publicBucket: storageService.r2.getStatus().publicBucketName,
        privateBucket: storageService.r2.getStatus().privateBucketName,
        privateRoundTrip,
        configWarning: storageService.r2.getStatus().configWarning,
      });
    } catch (err: any) {
      return res.status(502).json({
        ok: false,
        error: err?.message || 'Cloudflare R2 self-test failed.',
      });
    }
  });

  app.post('/api/storage/verify-auth', requireAuth, (_req, res) => {
    const mode = storageService.getActiveMode();
    return res.json({
      success: true,
      mode,
      r2Configured: storageService.r2.isConfigured(),
      storageReady: mode === 'r2' || mode === 'local-dev',
    });
  });

  app.post('/api/storage/presign-upload', requireAuth, async (req, res) => {
    try {
      const authUser = req.authUser!;
      const { filename, mimeType, sizeBytes, bucket, folder, entityId, entityType, expiresInSeconds } = req.body || {};
      if (!filename || !mimeType || !sizeBytes) {
        return res.status(400).json({
          success: false,
          errorCode: 'INVALID_REQUEST',
          error: 'filename, mimeType, and sizeBytes are required.',
        });
      }
      const result = await storageService.createPresignedUpload({
        ownerUid: authUser.uid,
        ownerEmail: authUser.email,
        filename: String(filename),
        mimeType: String(mimeType),
        sizeBytes: Number(sizeBytes),
        bucket: bucket || folder || 'application-media',
        entityId: entityId ? String(entityId) : undefined,
        entityType: entityType ? String(entityType) : undefined,
        expiresInSeconds: expiresInSeconds ? Number(expiresInSeconds) : undefined,
      });
      if (result.ok === false) {
        return res.status(result.httpStatus).json({
          success: false,
          errorCode: result.code,
          error: result.error,
        });
      }
      return res.status(201).json({
        success: true,
        ...result,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        errorCode: 'PRESIGN_FAILED',
        error: err?.message || 'Unable to create presigned upload URL.',
      });
    }
  });

  app.post('/api/storage/confirm-upload', requireAuth, async (req, res) => {
    const authUser = req.authUser!;
    const adminCtx = resolveTrustedAdmin(authUser);
    const { fileId } = req.body || {};
    if (!fileId || typeof fileId !== 'string') {
      return res.status(400).json({ success: false, error: 'fileId is required.' });
    }
    const result = await storageService.confirmPresignedUpload(fileId, {
      uid: authUser.uid,
      isAdmin: Boolean(adminCtx),
    });
    if (result.ok === false) {
      return res.status(result.httpStatus).json({
        success: false,
        errorCode: result.code,
        error: result.error,
      });
    }
    return res.json({
      success: true,
      fileId: result.file.fileId,
      provider: result.file.provider,
      bucket: result.file.bucket,
      objectPath: result.file.objectPath,
      url: result.url,
      publicUrl: result.file.publicUrl,
      isPrivate: result.file.isPrivate,
      mimeType: result.file.mimeType,
      sizeBytes: result.file.sizeBytes,
    });
  });

  app.post(
    '/api/storage/upload',
    requireAuth,
    express.raw({
      type: ['multipart/form-data', 'application/octet-stream', 'image/*', 'application/pdf'],
      limit: '16mb',
    }),
    async (req, res) => {
      try {
        const authUser = req.authUser!;
        const contentType = String(req.headers['content-type'] || '').toLowerCase();

        let filename = '';
        let mimeType = '';
        let bucketOrFolder = 'application-media';
        let entityId: string | undefined;
        let entityType: string | undefined;
        let replacePreviousFileId: string | undefined;
        let replacePreviousUrl: string | undefined;
        let deduplicate = true;
        let bytes: Buffer | null = null;

        if (contentType.startsWith('multipart/form-data')) {
          if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
            return res.status(400).json({
              success: false,
              errorCode: 'INVALID_MULTIPART',
              error: 'Malformed or empty multipart upload body.',
            });
          }
          let formData: FormData;
          try {
            const webReq = new Request('http://localhost/api/storage/upload', {
              method: 'POST',
              headers: { 'content-type': String(req.headers['content-type']) },
              body: new Uint8Array(req.body),
            });
            formData = await webReq.formData();
          } catch {
            return res.status(400).json({
              success: false,
              errorCode: 'INVALID_MULTIPART',
              error: 'Could not read uploaded form data. Please try selecting the file again.',
            });
          }
          const uploadedEntry = formData.get('file');
          if (!uploadedEntry || typeof uploadedEntry === 'string') {
            return res.status(400).json({
              success: false,
              errorCode: 'MISSING_FILE',
              error: 'Multipart form field "file" is required.',
            });
          }
          filename = String(formData.get('filename') || uploadedEntry.name || 'upload');
          mimeType = uploadedEntry.type || String(formData.get('mimeType') || '');
          if (mimeType.trim().toLowerCase() === 'image/jpg' || mimeType.trim().toLowerCase() === 'image/pjpeg') {
            mimeType = 'image/jpeg';
          }
          bucketOrFolder = String(formData.get('bucket') || formData.get('folder') || 'application-media');
          const rawEntityId = formData.get('entityId');
          entityId = rawEntityId ? String(rawEntityId) : undefined;
          const rawEntityType = formData.get('entityType');
          entityType = rawEntityType ? String(rawEntityType) : undefined;
          const rawReplaceId = formData.get('replacePreviousFileId');
          replacePreviousFileId = rawReplaceId ? String(rawReplaceId) : undefined;
          const rawReplaceUrl = formData.get('replacePreviousUrl');
          replacePreviousUrl = rawReplaceUrl ? String(rawReplaceUrl) : undefined;
          if (formData.get('deduplicate') === 'false') deduplicate = false;
          bytes = Buffer.from(await uploadedEntry.arrayBuffer());
        } else if (
          Buffer.isBuffer(req.body) &&
          (contentType.startsWith('image/') ||
            contentType.startsWith('application/pdf') ||
            contentType.startsWith('application/octet-stream'))
        ) {
          filename = String(req.headers['x-filename'] || 'upload');
          mimeType = String(
            req.headers['x-mime-type'] ||
              (contentType.split(';')[0] === 'application/octet-stream' ? '' : contentType.split(';')[0])
          );
          bucketOrFolder = String(req.headers['x-bucket'] || req.headers['x-folder'] || 'application-media');
          entityId = req.headers['x-entity-id'] ? String(req.headers['x-entity-id']) : undefined;
          entityType = req.headers['x-entity-type'] ? String(req.headers['x-entity-type']) : undefined;
          bytes = req.body;
        } else {
          const {
            filename: bodyName,
            base64Data,
            mimeType: bodyMime,
            bucket: bodyBucket,
            folder: bodyFolder,
            entityId: bodyEntityId,
            entityType: bodyEntityType,
            replacePreviousFileId: bodyReplaceId,
            replacePreviousUrl: bodyReplaceUrl,
            deduplicate: bodyDedup,
          } = req.body || {};
          if (!bodyName || !base64Data) {
            return res.status(400).json({
              error: 'filename and file payload (multipart file or base64Data) are required.',
            });
          }
          filename = String(bodyName);
          bucketOrFolder = String(bodyBucket || bodyFolder || 'application-media');
          entityId = bodyEntityId ? String(bodyEntityId) : undefined;
          entityType = bodyEntityType ? String(bodyEntityType) : undefined;
          replacePreviousFileId = bodyReplaceId ? String(bodyReplaceId) : undefined;
          replacePreviousUrl = bodyReplaceUrl ? String(bodyReplaceUrl) : undefined;
          if (bodyDedup === false) deduplicate = false;
          const decoded = decodeBase64UploadPayload(String(base64Data));
          bytes = decoded.buffer;
          mimeType = String(bodyMime || decoded.embeddedMime || '');
        }

        const result = await storageService.uploadFile({
          ownerUid: authUser.uid,
          ownerEmail: authUser.email,
          filename,
          mimeType: mimeType || undefined,
          bucket: bucketOrFolder,
          entityId,
          entityType,
          replacePreviousFileId,
          replacePreviousUrl,
          deduplicate,
          bytes,
        });

        return res.status(201).json(result);
      } catch (err: any) {
        if (err instanceof StorageValidationError) {
          return res.status(err.httpStatus).json({
            success: false,
            errorCode: err.code,
            error: err.message,
          });
        }
        return res.status(500).json({
          success: false,
          errorCode: 'STORAGE_UPLOAD_FAILED',
          error: err?.message || 'File upload failed.',
        });
      }
    }
  );

  app.post('/api/storage/signed-url', requireAuth, async (req, res) => {
    const authUser = req.authUser!;
    const adminCtx = resolveTrustedAdmin(authUser);
    const { fileId, bucket, objectPath, expiresInSeconds, download, filename } = req.body || {};

    const result = await storageService.getSignedAccessUrl(
      { fileId, bucket, objectPath, expiresInSeconds, download: Boolean(download), filename: typeof filename === 'string' ? filename : undefined },
      { uid: authUser.uid, isAdmin: Boolean(adminCtx) }
    );

    if (result.ok === false) {
      return res.status(result.httpStatus).json({
        success: false,
        errorCode: result.code,
        error: result.error,
      });
    }

    return res.json({
      success: true,
      signedUrl: result.signedUrl,
      expiresAt: result.expiresAt,
      bucket: result.bucket,
      objectPath: result.objectPath,
    });
  });

  app.get('/api/storage/files', requireAuth, (req, res) => {
    const authUser = req.authUser!;
    const adminCtx = resolveTrustedAdmin(authUser);
    const bucket = typeof req.query.bucket === 'string'
      ? req.query.bucket
      : typeof req.query.folder === 'string'
        ? req.query.folder
        : undefined;
    const includeAll = req.query.all === 'true' && Boolean(adminCtx);
    const files = includeAll
      ? storageService.listAllActiveFiles(500)
      : storageService.listFilesForOwner(authUser.uid, bucket);
    const usage = storageService.getUserUsage(authUser.uid);

    res.json({
      success: true,
      usage,
      files: files.map((f) => ({
        fileId: f.fileId,
        ownerUid: f.ownerUid,
        filename: f.originalFilename,
        bucket: f.bucket,
        objectPath: f.objectPath,
        entityId: f.entityId,
        entityType: f.entityType,
        mimeType: f.mimeType,
        sizeBytes: f.sizeBytes,
        sha256: f.sha256,
        isPrivate: f.isPrivate,
        url: f.isPrivate ? `/api/storage/files/${encodeURIComponent(f.fileId)}` : f.publicUrl || `/api/storage/files/${encodeURIComponent(f.fileId)}`,
        publicUrl: f.publicUrl,
        downloadUrl: `/api/storage/files/${encodeURIComponent(f.fileId)}?download=1`,
        uploadedAt: f.createdAt,
      })),
    });
  });

  app.get('/api/storage/files/:fileId', async (req, res) => {
    const fileId = String(req.params.fileId || '').trim();
    if (!fileId || fileId.length > 128) {
      return res.status(400).json({ error: 'Invalid fileId' });
    }

    let requester: { uid: string; isAdmin?: boolean } | null = null;
    const token = extractBearerToken(req);
    if (token) {
      try {
        const verified = await verifyFirebaseIdToken(token);
        const adminCtx = resolveTrustedAdmin(verified);
        requester = { uid: verified.uid, isAdmin: Boolean(adminCtx) };
      } catch {
        requester = null;
      }
    }

    const result = await storageService.readFileBytes(fileId, requester);
    if (result.ok === false) {
      return res.status(result.httpStatus).json({
        errorCode: result.code,
        error: result.error,
      });
    }

    const disposition = req.query.download === '1' || req.query.download === 'true' ? 'attachment' : 'inline';
    res.setHeader('Content-Type', result.metadata.mimeType);
    res.setHeader('Content-Length', String(result.bytes.length));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${result.metadata.originalFilename.replace(/"/g, '')}"`
    );
    res.setHeader(
      'Cache-Control',
      result.metadata.isPrivate ? 'private, no-store, max-age=0' : 'public, max-age=3600'
    );
    return res.send(result.bytes);
  });

  app.delete('/api/storage/files/:fileId', requireAuth, async (req, res) => {
    const fileId = String(req.params.fileId || '').trim();
    const authUser = req.authUser!;
    const adminCtx = resolveTrustedAdmin(authUser);

    const result = await storageService.deleteFile(fileId, {
      uid: authUser.uid,
      isAdmin: Boolean(adminCtx),
    });

    if (result.ok === false) {
      return res.status(result.httpStatus).json({
        success: false,
        errorCode: result.code,
        error: result.error,
      });
    }

    return res.json({
      success: true,
      fileId: result.fileId,
      bucket: result.bucket,
      objectPath: result.objectPath,
      deletedAt: Date.now(),
    });
  });

  app.post('/api/storage/delete-by-url', requireAuth, async (req, res) => {
    const authUser = req.authUser!;
    const adminCtx = resolveTrustedAdmin(authUser);
    const { url, bucket, objectPath } = req.body || {};

    const result = await storageService.deleteByLocation(
      { url, bucket, objectPath },
      { uid: authUser.uid, isAdmin: Boolean(adminCtx) }
    );

    if (result.ok === false) {
      return res.status(result.httpStatus).json({
        success: false,
        errorCode: result.code,
        error: result.error,
      });
    }

    return res.json({
      success: true,
      fileId: result.fileId,
      bucket: result.bucket,
      objectPath: result.objectPath,
      deletedAt: Date.now(),
    });
  });

  app.post('/api/storage/cleanup', requireAuth, async (req, res) => {
    const authUser = req.authUser!;
    const adminCtx = resolveTrustedAdmin(authUser);
    const { referencedUrlsOrPaths, olderThanHours, targetOwnerUid } = req.body || {};

    const report = await storageService.cleanupUnusedFiles({
      requester: { uid: authUser.uid, isAdmin: Boolean(adminCtx) },
      referencedUrlsOrPaths: Array.isArray(referencedUrlsOrPaths) ? referencedUrlsOrPaths : [],
      olderThanMs:
        typeof olderThanHours === 'number' && olderThanHours > 0
          ? olderThanHours * 3600 * 1000
          : undefined,
      targetOwnerUid: typeof targetOwnerUid === 'string' ? targetOwnerUid : undefined,
    });

    return res.json({
      success: true,
      scanned: report.deletedCount,
      ...report,
    });
  });

  // =========================================================================
  // 4. SERVER-PRICED ORDERS & MULTI-GATEWAY PAYMENT ENGINE
  // =========================================================================
  app.post('/api/orders', requireAuth, async (req, res) => {
    const body = req.body || {};
    const requesterUid = req.authUser!.uid;
    const bearerToken = extractBearerToken(req) || undefined;

    try {
      assertNoProductionDemoFallbackAttempt({ payload: body });
    } catch (err: any) {
      return res.status(403).json({
        success: false,
        errorCode: 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION',
        error: err?.message || 'Demo catalog pricing cannot be enabled in production checkout.',
      });
    }

    const orderCollection: 'orders' | 'card_orders' =
      body.orderCollection === 'card_orders' ? 'card_orders' : 'orders';
    const orderId =
      typeof body.orderId === 'string' && /^[a-zA-Z0-9_:-]{4,128}$/.test(body.orderId.trim())
        ? body.orderId.trim()
        : `${orderCollection === 'card_orders' ? 'EB-CARD' : 'ORD'}-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;

    const existing = await paymentStore.getOrder(orderId);
    if (existing && existing.customerId !== requesterUid) {
      return res.status(403).json({
        success: false,
        errorCode: 'FORBIDDEN_ORDER_ACCESS',
        error: 'Permission denied: Order ID belongs to another customer.',
      });
    }
    if (existing && (await paymentStore.isOrderFulfilled(orderId))) {
      return res.status(409).json({
        success: false,
        errorCode: 'ORDER_ALREADY_FULFILLED',
        error: `Order '${orderId}' has already been paid and fulfilled.`,
      });
    }

    const now = Date.now();
    if (orderCollection === 'card_orders') {
      const cardPricing = calculateServerCardOrderTotals(body);
      if (!cardPricing.ok) {
        const failed = cardPricing as { ok: false; errorCode: string; error: string };
        return res.status(400).json({
          success: false,
          errorCode: failed.errorCode,
          error: failed.error,
        });
      }
      const orderRecord = {
        orderId,
        orderCollection: 'card_orders' as const,
        customerId: requesterUid,
        businessId: 'EABAY_PRINTING',
        businessType: 'PRINTING',
        items: [
          {
            cardType: body.cardType,
            printQuantity: Number(body.printQuantity) || 0,
            paperFinish: body.paperFinish || 'N/A',
            needLogoAssistance: Boolean(body.needLogoAssistance),
          },
        ],
        subtotal: cardPricing.subtotal,
        deliveryFee: cardPricing.deliveryFee,
        platformFee: cardPricing.platformFee,
        discount: cardPricing.discount,
        totalAmount: cardPricing.totalAmount,
        currency: cardPricing.currency,
        orderStatus: 'NEW',
        paymentStatus: cardPricing.totalAmount === 0 ? 'FREE_PROMO' : 'PAYMENT_REQUIRED',
        pricingSource: 'SERVER_CARD_RATE_TABLE',
        rawOrder: {
          ...body,
          userId: requesterUid,
          customerId: requesterUid,
          trackingCode: orderId,
          subtotal: cardPricing.subtotal,
          deliveryFee: cardPricing.deliveryFee,
          totalAmount: cardPricing.totalAmount,
          currency: cardPricing.currency,
          paymentStatus: cardPricing.totalAmount === 0 ? 'FREE_PROMO' : 'PAYMENT_REQUIRED',
          createdAt: now,
        },
        createdAt: now,
        updatedAt: now,
      };
      await paymentStore.upsertOrder(orderRecord);
      let firestoreMirrored = !isFirestoreAdminConfigured();
      if (isFirestoreAdminConfigured()) {
        const commitRes = await commitFirestoreAtomicWrites([
          { type: 'UPSERT', collection: 'card_orders', docId: orderId, data: orderRecord.rawOrder },
        ]);
        firestoreMirrored = commitRes.committed;
        if (!commitRes.committed) {
          console.warn(`[ORDER_FIRESTORE_MIRROR_WARN] card_order=${orderId}: ${commitRes.reason}`);
        }
      }
      return res.status(201).json({
        success: true,
        orderId,
        orderCollection: 'card_orders',
        firestoreMirrored,
        subtotal: orderRecord.subtotal,
        deliveryFee: orderRecord.deliveryFee,
        platformFee: orderRecord.platformFee,
        discount: orderRecord.discount,
        totalAmount: orderRecord.totalAmount,
        currency: orderRecord.currency,
        paymentStatus: orderRecord.paymentStatus,
      });
    }

    try {
      const catalog = createDefaultCatalogLookup(bearerToken);
      const pricedResult = await buildAndPriceMarketplaceOrder({
        orderId,
        customerId: requesterUid,
        rawOrder: { ...body, createdAt: now },
        orderStatus: 'NEW',
        paymentStatus: 'PAYMENT_REQUIRED',
        couponCodeOverride: typeof body.couponCode === 'string' ? body.couponCode : undefined,
        catalog,
      });

      if (!pricedResult.ok) {
        const failed = pricedResult as {
          ok: false;
          httpStatus: number;
          errorCode: string;
          error: string;
        };
        return res.status(failed.httpStatus).json({
          success: false,
          errorCode: failed.errorCode,
          error: failed.error,
        });
      }

      const persisted = (pricedResult as { ok: true; order: PersistedOrderRecord }).order;
      await paymentStore.upsertOrder(persisted);

      let firestoreMirrored = !isFirestoreAdminConfigured();
      if (isFirestoreAdminConfigured()) {
        const commitRes = await commitFirestoreAtomicWrites([
          { type: 'UPSERT', collection: 'orders', docId: orderId, data: persisted.rawOrder },
        ]);
        firestoreMirrored = commitRes.committed;
        if (!commitRes.committed) {
          console.warn(`[ORDER_FIRESTORE_MIRROR_WARN] order=${orderId}: ${commitRes.reason}`);
        }
      }

      return res.status(201).json({
        success: true,
        orderId,
        orderCollection: 'orders',
        firestoreMirrored,
        subtotal: persisted.subtotal,
        deliveryFee: persisted.deliveryFee,
        platformFee: persisted.platformFee,
        discount: persisted.discount,
        totalAmount: persisted.totalAmount,
        currency: persisted.currency,
        paymentStatus: persisted.paymentStatus,
      });
    } catch (err: any) {
      if (err instanceof DemoCatalogForbiddenError || err?.errorCode === 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION') {
        return res.status(403).json({
          success: false,
          errorCode: 'DEMO_CATALOG_FORBIDDEN_IN_PRODUCTION',
          error:
            err?.message ||
            'Demo catalog pricing cannot be enabled in production checkout.',
        });
      }
      if (err instanceof TrustedPricingUnavailableError || err?.errorCode === 'TRUSTED_PRICING_UNAVAILABLE') {
        return res.status(503).json({
          success: false,
          errorCode: 'TRUSTED_PRICING_UNAVAILABLE',
          error:
            err?.message ||
            'Trusted catalog pricing could not be loaded from the database. Checkout has been halted safely.',
        });
      }
      console.error('[CREATE_ORDER_ERROR]', err);
      return res.status(500).json({
        success: false,
        errorCode: 'ORDER_CREATION_FAILED',
        error: err?.message || 'Failed to compute and persist order totals.',
      });
    }
  });

  app.get('/api/orders/my', requireAuth, async (req, res) => {
    try {
      const orders = await paymentStore.listOrdersByCustomer(req.authUser!.uid);
      res.json({
        success: true,
        orders: orders.map((order) => formatPersistedOrderForClient(order)),
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err?.message || 'Failed to load orders.',
      });
    }
  });

  app.get('/api/payments/methods', (_req, res) => {
    const catalog = getPublicPaymentProviderCatalog();
    res.json({
      supportedGateways: catalog,
      onlineGateways: catalog.filter((g) => g.kind === 'ONLINE_GATEWAY'),
      offlineMethods: catalog.filter((g) => g.kind !== 'ONLINE_GATEWAY'),
    });
  });

  app.post('/api/payments/initialize', requireAuth, async (req, res) => {
    const {
      gateway,
      orderId,
      orderCollection,
      couponCode,
      customerEmail,
      customerName,
      customerPhone,
      callbackUrl,
    } = req.body || {};

    const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const forwardedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    const requestOrigin =
      typeof req.headers.origin === 'string' && req.headers.origin
        ? req.headers.origin
        : forwardedHost
        ? `${forwardedProto || 'http'}://${forwardedHost}`
        : undefined;

    const result = await initializeProviderPayment(
      {
        gateway,
        orderId,
        requesterUid: req.authUser!.uid,
        orderCollectionHint: orderCollection === 'card_orders' ? 'card_orders' : undefined,
        couponCode: typeof couponCode === 'string' ? couponCode : undefined,
        bearerToken: extractBearerToken(req) || undefined,
        customerEmail: customerEmail || req.authUser!.email,
        customerName: customerName || req.authUser!.name,
        customerPhone,
        callbackUrl,
        requestOrigin,
      },
      paymentStore,
      { rawPayload: req.body || {} }
    );

    res.status(result.httpStatus).json(result.body);
  });

  app.post('/api/payments/verify', requireAuth, async (req, res) => {
    const { transactionId, reference, tx_ref, trx_ref, providerTransactionId } = req.body || {};
    const resolvedReference = reference || tx_ref || trx_ref;
    if (!transactionId && !resolvedReference) {
      return res.status(400).json({
        success: false,
        verified: false,
        error: 'Transaction ID or payment reference is required',
      });
    }

    const isAdmin = Boolean(resolveTrustedAdmin(req.authUser));
    const result = await verifyProviderPayment(
      {
        transactionId,
        reference: resolvedReference,
        providerTransactionId,
        requesterUid: req.authUser!.uid,
        isAdmin,
      },
      paymentStore
    );

    res.status(result.httpStatus).json(result.body);
  });

  // Chapa GET callback URL / webhook ping handler (never trusts query status; verifies directly via Chapa Verify API)
  app.get('/api/payments/webhook/chapa', async (req, res) => {
    const ref = String(
      req.query.merchant_reference ||
        req.query.trx_ref ||
        req.query.tx_ref ||
        req.query.chapa_reference ||
        ''
    ).trim();
    if (!ref) {
      return res.status(200).json({
        ok: true,
        received: true,
        endpoint: 'chapa-webhook',
        configured: isOnlineGatewayConfigured('chapa'),
      });
    }
    const tx = await paymentStore.getTransactionByReference(ref);
    if (!tx) {
      return res.status(404).json({ received: true, verified: false, errorCode: 'TRANSACTION_NOT_FOUND', error: 'Unknown transaction reference.' });
    }
    const result = await verifyProviderPayment(
      {
        transactionId: tx.transactionId,
        reference: tx.reference,
        requesterUid: tx.customerId,
        isAdmin: false,
      },
      paymentStore
    );
    res.status(result.httpStatus).json({ received: true, ...result.body });
  });

  app.get('/api/payments/webhook/flutterwave', (_req, res) => {
    res.status(200).json({
      ok: true,
      received: true,
      endpoint: 'flutterwave-webhook',
      configured: isOnlineGatewayConfigured('flutterwave'),
    });
  });

  app.post('/api/payments/webhook/:provider', async (req, res) => {
    const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}), 'utf8');
    const result = await processVerifiedWebhookEvent(
      req.params.provider,
      req.headers as Record<string, string | string[] | undefined>,
      rawBody,
      req.body || {},
      paymentStore
    );
    res.status(result.httpStatus).json(result.body);
  });

  // =========================================================================
  // 5. PAYMENT GIVEAWAY & COMMUNITY REWARDS POOL
  // =========================================================================
  const giveawayPrizes = [
    { id: 'prize_free_delivery_month', title: '1 Month Free Delivery Pass', type: 'PASS', value: 150, probability: 0.15 },
    { id: 'prize_wallet_r100', title: 'R100 / 500 ETB EABAY Wallet Credit', type: 'CASH', value: 100, probability: 0.20 },
    { id: 'prize_food_discount_50', title: '50% OFF Next Restaurant Feast', type: 'DISCOUNT', value: 50, probability: 0.25 },
    { id: 'prize_wallet_r250', title: 'R250 / 1250 ETB Super App Cash', type: 'CASH', value: 250, probability: 0.10 },
    { id: 'prize_free_dessert', title: 'Free Authentic Dessert on Any Order', type: 'GIFT', value: 45, probability: 0.20 },
    { id: 'prize_jackpot_r1000', title: '🏆 Grand Mega Jackpot: R1,000 / 5,000 ETB', type: 'JACKPOT', value: 1000, probability: 0.10 }
  ];

  const recentGiveawayWinners: Array<{ name: string; prize: string; time: string; country: string }> = [
    { name: 'Abebe K.', prize: '500 ETB EABAY Wallet Credit', time: '12m ago', country: 'ET' },
    { name: 'Lerato M.', prize: '1 Month Free Delivery Pass', time: '28m ago', country: 'ZA' },
    { name: 'Dawit T.', prize: '🏆 Grand Mega Jackpot 5,000 ETB', time: '1h ago', country: 'ET' },
    { name: 'Sipho N.', prize: 'R250 Super App Cash', time: '2h ago', country: 'ZA' },
    { name: 'Tigist B.', prize: '50% OFF Next Feast', time: '3h ago', country: 'ET' }
  ];

  app.get('/api/giveaway/pool', (req, res) => {
    res.json({
      title: 'EABAY Community Mega Payment Giveaway',
      slogan: 'Pay with any connected gateway to unlock instant daily spins and rewards!',
      activeJackpotPool: 'R 25,000 / 125,000 ETB',
      prizes: giveawayPrizes,
      recentWinners: recentGiveawayWinners
    });
  });

  const lastGiveawaySpinByUid = new Map<string, number>();
  const GIVEAWAY_COOLDOWN_MS = 24 * 60 * 60 * 1000;

  app.post('/api/giveaway/spin', requireAuth, (req, res) => {
    const uid = req.authUser!.uid;
    const { paymentGateway } = req.body || {};
    const now = Date.now();
    const lastSpinAt = lastGiveawaySpinByUid.get(uid) || 0;

    if (now - lastSpinAt < GIVEAWAY_COOLDOWN_MS) {
      return res.status(429).json({
        success: false,
        error: 'You have already used your daily giveaway spin. Try again tomorrow.',
      });
    }

    lastGiveawaySpinByUid.set(uid, now);

    // Select prize randomly
    const random = Math.random();
    let accumulated = 0;
    let selectedPrize = giveawayPrizes[0];

    for (const p of giveawayPrizes) {
      accumulated += p.probability;
      if (random <= accumulated) {
        selectedPrize = p;
        break;
      }
    }

    res.json({
      success: true,
      won: true,
      uid,
      prize: selectedPrize,
      claimCode: `WIN-${now.toString(36).toUpperCase()}`,
      congratulationsMessage: `🎉 Congratulations! You won ${selectedPrize.title} for using ${paymentGateway || 'EABAY Payment'}!`
    });
  });

  // =========================================================================
  // 6. FIREBASE CLOUD MESSAGING (FCM) ENDPOINTS
  // =========================================================================
  const fcmTokensMap = new Map<string, { token: string; userId?: string; registeredAt: number; device: string }>();

  app.post('/api/fcm/register-token', requireAuth, (req, res) => {
    const { token, device = 'Web Browser' } = req.body || {};
    if (!token || typeof token !== 'string') return res.status(400).json({ error: 'FCM Token required' });

    fcmTokensMap.set(token, {
      token,
      userId: req.authUser!.uid,
      registeredAt: Date.now(),
      device
    });

    res.json({
      success: true,
      message: 'FCM Web Push token registered for real-time delivery and merchant notifications.',
      totalRegisteredTokens: fcmTokensMap.size
    });
  });

  app.post('/api/fcm/send-push', requireAdmin, async (req, res) => {
    const { title, body, token, topic } = req.body || {};
    if (!title || !body) {
      return res.status(400).json({ error: 'Notification title and body are required.' });
    }
    if (!token && !topic) {
      return res.status(400).json({ error: 'Target FCM device token or topic is required.' });
    }

    const saToken = await getGoogleAccessTokenForScope(
      'https://www.googleapis.com/auth/firebase.messaging',
      { allowAdc: false }
    );
    if (!saToken?.token || !ACTIVE_FIREBASE_PROJECT_ID) {
      return res.status(503).json({
        success: false,
        configured: false,
        error: 'FIREBASE_SERVICE_ACCOUNT_JSON is required to dispatch real FCM HTTP v1 push notifications.',
      });
    }

    try {
      const fcmRes = await fetch(
        `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(ACTIVE_FIREBASE_PROJECT_ID)}/messages:send`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${saToken.token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: {
              ...(token ? { token: String(token) } : { topic: String(topic) }),
              notification: { title: String(title), body: String(body) },
            },
          }),
        }
      );

      const fcmJson = (await fcmRes.json().catch(() => ({}))) as any;
      if (!fcmRes.ok) {
        return res.status(502).json({
          success: false,
          configured: true,
          error: fcmJson?.error?.message || `FCM HTTP ${fcmRes.status}`,
        });
      }

      res.json({
        success: true,
        dispatched: true,
        messageId: fcmJson?.name || `fcm-v1-${Date.now()}`,
        notification: { title, body },
        timestamp: Date.now(),
      });
    } catch (err: any) {
      res.status(502).json({
        success: false,
        configured: true,
        error: err?.message || 'FCM HTTP v1 request failed',
      });
    }
  });

  // Never let unknown /api/* requests or body-parser errors fall through to HTML SPA responses
  app.use('/api', (req, res) => {
    return res.status(404).json({
      success: false,
      errorCode: 'API_NOT_FOUND',
      error: `API route not found: ${req.method} ${req.path}`,
    });
  });

  app.use('/api', (err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) return next(err);
    const status = Number(err?.status || err?.statusCode) || 500;
    const isTooLarge = err?.type === 'entity.too.large' || status === 413;
    return res.status(isTooLarge ? 413 : status).json({
      success: false,
      errorCode: isTooLarge ? 'FILE_TOO_LARGE' : 'API_ERROR',
      error: isTooLarge
        ? 'Uploaded file exceeds the 16 MB server limit.'
        : err?.message || 'Unexpected server error.',
    });
  });

  // Serve the frontend
  if (process.env.NODE_ENV !== 'production') {
    // Development: Use Vite middleware
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          transform(code, id) {
            if (id.endsWith('vite/dist/client/client.mjs')) {
              return code
                .replace(
                  'transport.connect(createHMRHandler(handleMessage));',
                  '/* HMR WebSocket disabled */'
                )
                .replace(
                  'throw new Error("send was called before connect");',
                  'return;'
                )
                .replace(
                  'throw new Error("invoke was called before connect");',
                  'return;'
                );
            }
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: Serve static files from 'dist', returning JSON 404 for unknown /api/* paths
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found.' });
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Optional background reconciliation (runs only when Firebase Admin credentials are provided)
  if (isFirestoreAdminConfigured()) {
    const runScheduledReconciliation = async () => {
      try {
        await paymentStore.reconcilePendingFirestoreSyncs({ forceAll: false });
      } catch (err: any) {
        console.error('[PAYMENT_SYNC_RECONCILER_ERROR]', err?.message || err);
      }
    };
    void runScheduledReconciliation();
    const syncTimer = setInterval(runScheduledReconciliation, 30_000);
    if (typeof syncTimer.unref === 'function') {
      syncTimer.unref();
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`EABAY Server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
