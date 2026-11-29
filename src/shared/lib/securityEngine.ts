import crypto from 'node:crypto';

/**
 * ============================================================================
 * JUSTRATS CRYPTOGRAPHIC & BINARY SECURITY ENGINE (2026-11-07 HARDENED)
 * ============================================================================
 * Covers:
 * 1. Binary-level Telegram WebApp `initData` HMAC-SHA256 verification & replay guard
 * 2. Scrypt password hashing (`crypto.scryptSync`) + constant-time `timingSafeEqual`
 * 3. Binary Magic-Byte inspection for uploaded images (PNG IHDR, JPEG SOI, WEBP RIFF)
 * 4. SSRF URL validator for outbound Telegram CDN requests
 * 5. XSS / XML / Prototype Pollution / Injection input sanitization
 * 6. Sliding-window per-IP Rate Limiter & HMAC-SHA256 Session Token signer
 */

const EPHEMERAL_SERVER_SECRET = crypto.randomBytes(32).toString('hex');

export function getServerHmacSecret(): string {
  return process.env.SESSION_HMAC_SECRET || process.env.TELEGRAM_BOT_TOKEN || EPHEMERAL_SERVER_SECRET;
}

/**
 * 1. BINARY-LEVEL TELEGRAM WEBAPP `initData` HMAC-SHA256 VERIFICATION
 * Per official Telegram Mini Apps specification:
 * - secret_key = HMAC_SHA256(key="WebAppData", data=bot_token) [raw 32-byte binary Buffer]
 * - signature  = HMAC_SHA256(key=secret_key, data=sorted_data_check_string) [raw 32-byte binary Buffer]
 * - Verified via constant-time `crypto.timingSafeEqual` on raw binary Buffers.
 */
export interface TelegramInitDataValidationResult {
  valid: boolean;
  reason?: string;
  user?: {
    id: number;
    username?: string;
    first_name?: string;
    last_name?: string;
    language_code?: string;
    is_premium?: boolean;
  };
  authDateSec?: number;
}

export function verifyTelegramWebAppInitDataBinary(
  rawInitData: string,
  botToken: string,
  options: { maxAgeSeconds?: number; nowUnixSec?: number } = {}
): TelegramInitDataValidationResult {
  if (!rawInitData || typeof rawInitData !== 'string' || rawInitData.length > 4096) {
    return { valid: false, reason: 'missing_or_oversized_init_data' };
  }
  if (!botToken || typeof botToken !== 'string' || botToken.length < 10) {
    return { valid: false, reason: 'missing_bot_token' };
  }

  const params = new URLSearchParams(rawInitData);
  const receivedHashHex = params.get('hash');
  if (!receivedHashHex || !/^[0-9a-f]{64}$/i.test(receivedHashHex)) {
    return { valid: false, reason: 'invalid_hash_format' };
  }

  const authDateRaw = params.get('auth_date');
  const authDateSec = authDateRaw ? Number.parseInt(authDateRaw, 10) : NaN;
  if (!Number.isFinite(authDateSec) || authDateSec <= 0) {
    return { valid: false, reason: 'invalid_auth_date' };
  }

  const nowUnixSec = options.nowUnixSec ?? Math.floor(Date.now() / 1000);
  const maxAgeSeconds = options.maxAgeSeconds ?? 86_400; // 24 hours max replay window
  if (authDateSec > nowUnixSec + 60) {
    return { valid: false, reason: 'future_auth_date_skew' };
  }
  if (nowUnixSec - authDateSec > maxAgeSeconds) {
    return { valid: false, reason: 'expired_init_data' };
  }

  // Build alphabetical data-check-string (excluding 'hash')
  const pairs: string[] = [];
  params.forEach((value, key) => {
    if (key !== 'hash') {
      pairs.push(`${key}=${value}`);
    }
  });
  pairs.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const dataCheckString = pairs.join('\n');

  // Binary HMAC-SHA256 key derivation: HMAC_SHA256("WebAppData", botToken)
  const secretKeyBuffer: Buffer = crypto
    .createHmac('sha256', Buffer.from('WebAppData', 'utf8'))
    .update(Buffer.from(botToken, 'utf8'))
    .digest();

  const expectedHashBuffer: Buffer = crypto
    .createHmac('sha256', secretKeyBuffer)
    .update(Buffer.from(dataCheckString, 'utf8'))
    .digest();

  const receivedHashBuffer = Buffer.from(receivedHashHex, 'hex');
  if (
    expectedHashBuffer.byteLength !== receivedHashBuffer.byteLength ||
    !crypto.timingSafeEqual(expectedHashBuffer, receivedHashBuffer)
  ) {
    return { valid: false, reason: 'signature_mismatch' };
  }

  let parsedUser: TelegramInitDataValidationResult['user'];
  const rawUserJson = params.get('user');
  if (rawUserJson) {
    try {
      const u = JSON.parse(rawUserJson);
      if (u && typeof u.id === 'number' && Number.isSafeInteger(u.id)) {
        parsedUser = {
          id: u.id,
          username: typeof u.username === 'string' ? sanitizeUserText(u.username, 64) : undefined,
          first_name: typeof u.first_name === 'string' ? sanitizeUserText(u.first_name, 64) : undefined,
          last_name: typeof u.last_name === 'string' ? sanitizeUserText(u.last_name, 64) : undefined,
          language_code: typeof u.language_code === 'string' ? sanitizeUserText(u.language_code, 12) : undefined,
          is_premium: Boolean(u.is_premium),
        };
      } else {
        return { valid: false, reason: 'invalid_user_id' };
      }
    } catch {
      return { valid: false, reason: 'malformed_user_json' };
    }
  }

  return {
    valid: true,
    user: parsedUser,
    authDateSec,
  };
}

/**
 * Helper to construct a valid signed Telegram WebApp initData string (for tests & verification).
 */
export function createSignedTelegramInitData(
  payload: Record<string, string>,
  botToken: string
): string {
  const entries = Object.entries(payload).filter(([k]) => k !== 'hash');
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join('\n');

  const secretKeyBuffer = crypto
    .createHmac('sha256', Buffer.from('WebAppData', 'utf8'))
    .update(Buffer.from(botToken, 'utf8'))
    .digest();

  const hashHex = crypto
    .createHmac('sha256', secretKeyBuffer)
    .update(Buffer.from(dataCheckString, 'utf8'))
    .digest('hex');

  const searchParams = new URLSearchParams(payload);
  searchParams.set('hash', hashHex);
  return searchParams.toString();
}

/**
 * 2. PASSWORD HASHING (SCRYPT + TIMING-SAFE COMPARISON)
 */
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 32 * 1024 * 1024 };
const KEY_LENGTH = 64;

export function hashPasswordScrypt(password: string, saltHex?: string): string {
  const salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  const derivedKey = crypto.scryptSync(
    Buffer.from(String(password), 'utf8'),
    salt,
    KEY_LENGTH,
    SCRYPT_PARAMS
  );
  return `scrypt$${salt.toString('hex')}$${derivedKey.toString('hex')}`;
}

export function verifyPasswordScrypt(candidatePassword: string, storedHash: string): boolean {
  if (!candidatePassword || !storedHash || typeof candidatePassword !== 'string') {
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, saltHex, expectedKeyHex] = parts;
  if (!/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(expectedKeyHex)) {
    return false;
  }

  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expectedKeyBuf = Buffer.from(expectedKeyHex, 'hex');
    const candidateKeyBuf = crypto.scryptSync(
      Buffer.from(candidatePassword, 'utf8'),
      salt,
      expectedKeyBuf.byteLength,
      SCRYPT_PARAMS
    );
    if (candidateKeyBuf.byteLength !== expectedKeyBuf.byteLength) {
      return false;
    }
    return crypto.timingSafeEqual(candidateKeyBuf, expectedKeyBuf);
  } catch {
    return false;
  }
}

/**
 * 3. SIGNED ADMIN SESSION TOKENS (HMAC-SHA256)
 */
export function issueSignedAdminToken(ttlSeconds = 3600): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `admin.${exp}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getServerHmacSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifySignedAdminToken(token: string | undefined | null): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'admin') return false;
  const [, expStr, nonce, receivedSigHex] = parts;
  const exp = Number.parseInt(expStr, 10);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  if (!/^[0-9a-f]{64}$/i.test(receivedSigHex)) return false;

  const payload = `admin.${expStr}.${nonce}`;
  const expectedSigBuf = crypto
    .createHmac('sha256', getServerHmacSecret())
    .update(payload)
    .digest();
  const receivedSigBuf = Buffer.from(receivedSigHex, 'hex');
  if (expectedSigBuf.byteLength !== receivedSigBuf.byteLength) return false;
  return crypto.timingSafeEqual(expectedSigBuf, receivedSigBuf);
}

/**
 * 4. BINARY MAGIC-BYTE IMAGE INSPECTOR (FILE UPLOADS & DATA URL HARDENING)
 * Inspects raw binary headers for PNG, JPEG, and WEBP, validates PNG IHDR dimensions,
 * and scans for polyglot XSS payloads (`<script`, `javascript:`, `onload=`, `<svg`).
 */
export interface BinaryImageInspectionResult {
  valid: boolean;
  detectedMime?: 'image/png' | 'image/jpeg' | 'image/webp';
  byteLength?: number;
  width?: number;
  height?: number;
  reason?: string;
}

export function inspectImageDataUrlBinary(
  dataUrl: string,
  maxBytes = 4 * 1024 * 1024 // 4 MB max decoded binary size
): BinaryImageInspectionResult {
  if (!dataUrl || typeof dataUrl !== 'string') {
    return { valid: false, reason: 'empty_data_url' };
  }
  // Max base64 string length check before allocating buffer
  if (dataUrl.length > Math.ceil(maxBytes * 1.45)) {
    return { valid: false, reason: 'payload_exceeds_max_bytes' };
  }

  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) {
    return { valid: false, reason: 'disallowed_mime_or_malformed_data_url' };
  }

  const declaredMime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const base64Clean = match[2].replace(/\s+/g, '');
  const buf = Buffer.from(base64Clean, 'base64');

  if (buf.byteLength < 16) {
    return { valid: false, reason: 'truncated_binary_header' };
  }
  if (buf.byteLength > maxBytes) {
    return { valid: false, reason: 'decoded_buffer_too_large' };
  }

  // Polyglot XSS / HTML / SVG script signature scan inside binary payload
  const asciiSample = buf.subarray(0, Math.min(buf.byteLength, 8192)).toString('latin1').toLowerCase();
  if (
    asciiSample.includes('<script') ||
    asciiSample.includes('javascript:') ||
    asciiSample.includes('<svg') ||
    asciiSample.includes('onerror=') ||
    asciiSample.includes('onload=')
  ) {
    return { valid: false, reason: 'polyglot_xss_signature_detected' };
  }

  // Check PNG Magic Bytes: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a;

  if (isPng) {
    if (declaredMime !== 'image/png') {
      return { valid: false, reason: 'mime_spoofing_detected' };
    }
    if (buf.byteLength < 24) {
      return { valid: false, reason: 'truncated_png_ihdr' };
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width === 0 || height === 0 || width > 4096 || height > 4096) {
      return { valid: false, reason: 'invalid_png_dimensions' };
    }
    return {
      valid: true,
      detectedMime: 'image/png',
      byteLength: buf.byteLength,
      width,
      height,
    };
  }

  // Check JPEG Magic Bytes: FF D8 FF
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (isJpeg) {
    if (declaredMime !== 'image/jpeg') {
      return { valid: false, reason: 'mime_spoofing_detected' };
    }
    return {
      valid: true,
      detectedMime: 'image/jpeg',
      byteLength: buf.byteLength,
    };
  }

  // Check WEBP Magic Bytes: "RIFF" (52 49 46 46) at 0..4 and "WEBP" (57 45 42 50) at 8..12
  const isWebp =
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50;

  if (isWebp) {
    if (declaredMime !== 'image/webp') {
      return { valid: false, reason: 'mime_spoofing_detected' };
    }
    return {
      valid: true,
      detectedMime: 'image/webp',
      byteLength: buf.byteLength,
    };
  }

  return { valid: false, reason: 'unrecognized_binary_magic_bytes' };
}

/**
 * 5. SSRF URL VALIDATOR FOR TELEGRAM CDN FETCHES
 */
const ALLOWED_TELEGRAM_CDN_HOST_REGEX = /^([a-z0-9-]+\.)*(telesco\.pe|telegram\.org|t\.me)$/i;

export function isSafeTelegramCdnUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== 'string' || rawUrl.length > 1024) {
    return false;
  }
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    if (parsed.port && parsed.port !== '443') return false;
    const host = parsed.hostname.toLowerCase();
    // Block IP literals and localhost
    if (/^(\d+\.\d+\.\d+\.\d+|\[.*\]|localhost)$/i.test(host)) {
      return false;
    }
    return ALLOWED_TELEGRAM_CDN_HOST_REGEX.test(host);
  } catch {
    return false;
  }
}

/**
 * 6. XSS, XML, PROTOTYPE POLLUTION & INJECTION SANITIZERS
 */
export function escapeXmlEntities(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeUserText(raw: unknown, maxLength = 80): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '') // Strip binary control chars
    .replace(/<[^>]*>/g, '') // Strip HTML/XML tags
    .replace(/javascript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .replace(/on[a-z]+\s*=/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizePlayerId(raw: unknown): string {
  if (typeof raw !== 'string') return `player_${Date.now()}`;
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || `player_${Date.now()}`;
}

export function sanitizeAvatarPath(raw: unknown): string {
  if (typeof raw !== 'string') return '/assets/mice/mouse_lvl1.png';
  const trimmed = raw.trim();
  if (/^\/assets\/(mice|city|backgrounds)\/[a-zA-Z0-9_.-]+(\?v=\d+)?$/.test(trimmed)) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed) && trimmed.length < 512_000) {
    return trimmed;
  }
  return '/assets/mice/mouse_lvl1.png';
}

const DANGEROUS_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype', '$where', '$gt', '$lt', '$ne']);

export function stripDangerousKeysDeep<T>(input: T, depth = 0): T {
  if (depth > 8 || input === null || typeof input !== 'object') {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousKeysDeep(item, depth + 1)) as unknown as T;
  }
  const cleanObj: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (DANGEROUS_OBJECT_KEYS.has(key) || key.startsWith('$')) {
      continue;
    }
    cleanObj[key] = stripDangerousKeysDeep(value, depth + 1);
  }
  return cleanObj as T;
}

/**
 * 7. SLIDING-WINDOW RATE LIMITER
 */
export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly maxRequests: number;

  constructor(options: { windowMs: number; maxRequests: number }) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;
  }

  public check(key: string, nowMs = Date.now()): {
    allowed: boolean;
    remaining: number;
    retryAfterSec: number;
  } {
    const cutoff = nowMs - this.windowMs;
    const timestamps = (this.buckets.get(key) || []).filter((t) => t > cutoff);

    if (timestamps.length >= this.maxRequests) {
      const oldest = timestamps[0] || nowMs;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - nowMs) / 1000));
      this.buckets.set(key, timestamps);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec,
      };
    }

    timestamps.push(nowMs);
    this.buckets.set(key, timestamps);
    if (this.buckets.size > 5000) {
      // Periodic cleanup of stale IP keys
      for (const [k, list] of this.buckets.entries()) {
        if (list.every((t) => t <= cutoff)) {
          this.buckets.delete(k);
        }
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - timestamps.length),
      retryAfterSec: 0,
    };
  }
}
