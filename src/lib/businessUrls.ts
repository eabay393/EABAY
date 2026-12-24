/**
 * Shared URL validation and sanitization helpers for business websites,
 * social links, media links, and WhatsApp links.
 * Strictly allows http:/https: only (blocks javascript:, data:, vbscript:, etc.).
 */

const BLOCKED_SCHEMES = /^(javascript|data|vbscript|file|blob):/i;

/**
 * Normalizes a user-entered external URL to a safe http(s) URL string.
 * Returns empty string if input is empty.
 * Returns null if input is unsafe or malformed.
 */
export function normalizeSafeExternalUrl(raw?: string | null): string | null {
  if (raw == null) return '';
  const trimmed = String(raw).trim();
  if (!trimmed) return '';
  if (BLOCKED_SCHEMES.test(trimmed)) return null;

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    // Reject any other explicit URI scheme (e.g., ftp:, mailto:, custom:)
    if (/^[a-z][a-z0-9+.-]*:/i.test(candidate)) return null;
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    // Require a reasonable hostname (either contains a dot or is localhost)
    if (!parsed.hostname || (parsed.hostname !== 'localhost' && !parsed.hostname.includes('.'))) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Returns a safe href for rendering an external link, or null if unsafe/empty.
 */
export function getSafeExternalHref(raw?: string | null): string | null {
  const normalized = normalizeSafeExternalUrl(raw);
  return normalized ? normalized : null;
}

/**
 * Formats a safe URL for concise commercial display (e.g. "www.example.com").
 */
export function formatDisplayHostname(raw?: string | null): string {
  const href = getSafeExternalHref(raw);
  if (!href) return '';
  try {
    return new URL(href).hostname.replace(/^www\./i, '');
  } catch {
    return '';
  }
}

/**
 * Normalizes a social handle or URL into a safe https URL.
 */
export function normalizeSocialUrl(
  raw: string | undefined | null,
  platform: 'instagram' | 'facebook' | 'tiktok' | 'twitter' | 'youtube'
): string | null {
  if (raw == null) return '';
  const trimmed = String(raw).trim();
  if (!trimmed) return '';
  if (BLOCKED_SCHEMES.test(trimmed)) return null;

  if (/^https?:\/\//i.test(trimmed) || /^[a-z0-9-]+(\.[a-z0-9-]+)+\//i.test(trimmed)) {
    return normalizeSafeExternalUrl(trimmed);
  }

  const handle = trimmed.replace(/^@+/, '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (!handle) return '';

  switch (platform) {
    case 'instagram':
      return `https://instagram.com/${handle}`;
    case 'facebook':
      return `https://facebook.com/${handle}`;
    case 'tiktok':
      return `https://tiktok.com/@${handle}`;
    case 'twitter':
      return `https://x.com/${handle}`;
    case 'youtube':
      return `https://youtube.com/@${handle}`;
  }
}

/**
 * Sanitizes a socialLinks map, omitting empty or unsafe URLs.
 */
export function sanitizeSocialLinks(input: {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  twitter?: string;
  youtube?: string;
}): {
  links: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    twitter?: string;
    youtube?: string;
  };
  errors: Record<string, string>;
} {
  const platforms: Array<'instagram' | 'facebook' | 'tiktok' | 'twitter' | 'youtube'> = [
    'instagram',
    'facebook',
    'tiktok',
    'twitter',
    'youtube',
  ];
  const links: Record<string, string> = {};
  const errors: Record<string, string> = {};

  for (const p of platforms) {
    const raw = input[p];
    if (!raw || !raw.trim()) continue;
    const normalized = normalizeSocialUrl(raw, p);
    if (normalized === null) {
      errors[p] = `Enter a valid ${p} URL or handle (https:// only).`;
    } else if (normalized) {
      links[p] = normalized;
    }
  }

  return { links, errors };
}

/**
 * Builds a safe WhatsApp chat URL from a phone number and optional prefilled message.
 */
export function buildSafeWhatsAppUrl(phone?: string | null, message?: string): string | null {
  if (!phone) return null;
  const digits = String(phone).replace(/[^0-9]/g, '');
  if (digits.length < 7 || digits.length > 16) return null;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}

/**
 * Returns true if a URL is a safe image src (https:, http:, relative /, or blob: preview).
 */
export function isSafeImageUrl(raw?: string | null): boolean {
  if (!raw) return false;
  const trimmed = String(raw).trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('blob:')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return true;
  return /^https?:\/\//i.test(trimmed);
}

export interface MeetingUrlValidation {
  valid: boolean;
  url: string;
  provider: 'Zoom' | 'Google Meet' | 'Microsoft Teams' | 'Webex' | 'Jitsi' | 'Meeting Link' | null;
  error?: string;
}

/**
 * Validates optional external meeting links (Zoom, Google Meet, Teams, etc.).
 * Strictly requires https:// (or bare domain normalized to https://) and blocks unsafe schemes.
 */
export function validateMeetingUrl(raw?: string | null): MeetingUrlValidation {
  if (!raw || !String(raw).trim()) {
    return { valid: true, url: '', provider: null };
  }
  const normalized = normalizeSafeExternalUrl(raw);
  if (!normalized || !normalized.startsWith('https://')) {
    return {
      valid: false,
      url: '',
      provider: null,
      error: 'Enter a valid https:// meeting URL (e.g., https://meet.google.com/... or https://zoom.us/j/...).',
    };
  }
  try {
    const host = new URL(normalized).hostname.toLowerCase();
    let provider: MeetingUrlValidation['provider'] = 'Meeting Link';
    if (host.includes('zoom.us') || host.includes('zoom.com')) provider = 'Zoom';
    else if (host.includes('meet.google.com')) provider = 'Google Meet';
    else if (host.includes('teams.microsoft.com') || host.includes('teams.live.com')) provider = 'Microsoft Teams';
    else if (host.includes('webex.com')) provider = 'Webex';
    else if (host.includes('meet.jit.si')) provider = 'Jitsi';
    return { valid: true, url: normalized, provider };
  } catch {
    return { valid: false, url: '', provider: null, error: 'Invalid meeting URL format.' };
  }
}

