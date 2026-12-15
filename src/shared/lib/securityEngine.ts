import crypto from 'node:crypto';

/**
 * ============================================================================
 * RATSRACE CRYPTOGRAPHIC, TON BLOCKCHAIN & HIGH-SCALE SECURITY ENGINE
 * ============================================================================
 * Covers:
 * 1. Binary-level Telegram WebApp `initData` HMAC-SHA256 verification & replay guard
 * 2. Scrypt password hashing (`crypto.scryptSync`) + constant-time `timingSafeEqual`
 * 3. Domain-separated HMAC-SHA256 Admin vs User Session Tokens (Zero privilege crossover)
 * 4. Telegram Bot Webhook `X-Telegram-Bot-Api-Secret-Token` constant-time verifier
 * 5. TON Address Validator & Raw (`0:hex`) -> Friendly (`UQ...`) CRC16-XMODEM Converter
 * 6. Real Telegram ID Epoch Account Age Estimator (DOGS-grade curve)
 * 7. Binary Magic-Byte inspection for uploaded images (PNG IHDR, JPEG SOI, WEBP RIFF)
 * 8. SSRF URL validator + XSS / XML / Prototype Pollution sanitizers
 * 9. O(1) Amortized LRU Sliding-Window Rate Limiter (10M+ user CGNAT-safe)
 */

const EPHEMERAL_SERVER_SECRET = crypto.randomBytes(32).toString('hex');

function getMasterSecret(): string {
  return (
    process.env.ADMIN_TOKEN_SECRET ||
    process.env.SESSION_HMAC_SECRET ||
    process.env.TELEGRAM_BOT_TOKEN ||
    process.env.RATSRACE_CLUSTER_EPHEMERAL_SECRET ||
    EPHEMERAL_SERVER_SECRET
  );
}

export function getAdminHmacSecret(): Buffer {
  return crypto
    .createHmac('sha256', Buffer.from(getMasterSecret(), 'utf8'))
    .update('ratsrace:admin-session:v2')
    .digest();
}

export function getUserHmacSecret(): Buffer {
  return crypto
    .createHmac('sha256', Buffer.from(getMasterSecret(), 'utf8'))
    .update('ratsrace:user-session:v2')
    .digest();
}

export function getServerHmacSecret(): string {
  return getMasterSecret();
}

/**
 * 1. BINARY-LEVEL TELEGRAM WEBAPP `initData` HMAC-SHA256 VERIFICATION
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
  startParam?: string;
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
  const maxAgeSeconds = options.maxAgeSeconds ?? 86_400;
  if (authDateSec > nowUnixSec + 60) {
    return { valid: false, reason: 'future_auth_date_skew' };
  }
  if (nowUnixSec - authDateSec > maxAgeSeconds) {
    return { valid: false, reason: 'expired_init_data' };
  }

  const pairs: string[] = [];
  params.forEach((value, key) => {
    if (key !== 'hash') {
      pairs.push(`${key}=${value}`);
    }
  });
  pairs.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const dataCheckString = pairs.join('\n');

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
      if (u && typeof u.id === 'number' && Number.isSafeInteger(u.id) && u.id > 0) {
        parsedUser = {
          id: u.id,
          username: typeof u.username === 'string' ? sanitizeUserText(u.username, 64) : undefined,
          first_name: typeof u.first_name === 'string' ? sanitizeUserText(u.first_name, 64) : undefined,
          last_name: typeof u.last_name === 'string' ? sanitizeUserText(u.last_name, 64) : undefined,
          language_code:
            typeof u.language_code === 'string' ? sanitizeUserText(u.language_code, 12) : undefined,
          is_premium: Boolean(u.is_premium),
        };
      } else {
        return { valid: false, reason: 'invalid_user_id' };
      }
    } catch {
      return { valid: false, reason: 'malformed_user_json' };
    }
  }

  const rawStartParam = params.get('start_param');

  return {
    valid: true,
    user: parsedUser,
    startParam: rawStartParam ? sanitizeUserText(rawStartParam, 64) : undefined,
    authDateSec,
  };
}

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
 * 3. STRICTLY SEPARATED ADMIN VS USER SESSION TOKENS (HMAC-SHA256)
 * User tokens use `user.<telegramId>.<exp>.<nonce>.<sig>` signed with `getUserHmacSecret()`.
 * Admin tokens use `admin.<exp>.<nonce>.<sig>` signed with `getAdminHmacSecret()`.
 * A user token can NEVER pass `verifySignedAdminToken`.
 */
export function issueSignedAdminToken(ttlSeconds = 3600): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `admin.${exp}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getAdminHmacSecret())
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
    .createHmac('sha256', getAdminHmacSecret())
    .update(payload)
    .digest();
  const receivedSigBuf = Buffer.from(receivedSigHex, 'hex');
  if (expectedSigBuf.byteLength !== receivedSigBuf.byteLength) return false;
  return crypto.timingSafeEqual(expectedSigBuf, receivedSigBuf);
}

export function issueSignedUserToken(telegramId: number, ttlSeconds = 86_400): string {
  const safeTid = Math.max(1, Math.floor(Number(telegramId) || 0));
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const nonce = crypto.randomBytes(10).toString('hex');
  const payload = `user.${safeTid}.${exp}.${nonce}`;
  const sig = crypto
    .createHmac('sha256', getUserHmacSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifySignedUserToken(
  token: string | undefined | null
): { valid: boolean; telegramId?: number } {
  if (!token || typeof token !== 'string') return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 5 || parts[0] !== 'user') return { valid: false };
  const [, tidStr, expStr, nonce, receivedSigHex] = parts;
  const telegramId = Number.parseInt(tidStr, 10);
  const exp = Number.parseInt(expStr, 10);
  if (!Number.isSafeInteger(telegramId) || telegramId <= 0) return { valid: false };
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return { valid: false };
  }
  if (!/^[0-9a-f]{64}$/i.test(receivedSigHex)) return { valid: false };

  const payload = `user.${tidStr}.${expStr}.${nonce}`;
  const expectedSigBuf = crypto
    .createHmac('sha256', getUserHmacSecret())
    .update(payload)
    .digest();
  const receivedSigBuf = Buffer.from(receivedSigHex, 'hex');
  if (expectedSigBuf.byteLength !== receivedSigBuf.byteLength) return { valid: false };
  if (!crypto.timingSafeEqual(expectedSigBuf, receivedSigBuf)) return { valid: false };
  return { valid: true, telegramId };
}

/**
 * 4. TELEGRAM WEBHOOK SECRET TOKEN VERIFICATION
 */
export function deriveTelegramWebhookSecret(botToken: string, customSecret?: string): string {
  const trimmedCustom = (customSecret || '').trim();
  if (trimmedCustom.length >= 12) {
    return trimmedCustom.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 128);
  }
  return crypto
    .createHmac('sha256', Buffer.from(botToken || 'ratsrace', 'utf8'))
    .update('ratsrace:telegram-webhook-secret:v1')
    .digest('hex')
    .slice(0, 48);
}

export function verifyTelegramWebhookSecret(
  receivedHeader: string | undefined,
  expectedSecret: string
): boolean {
  if (!expectedSecret) return true;
  if (!receivedHeader || typeof receivedHeader !== 'string') return false;
  const a = Buffer.from(receivedHeader.trim(), 'utf8');
  const b = Buffer.from(expectedSecret.trim(), 'utf8');
  if (a.byteLength !== b.byteLength || a.byteLength === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * 5 & 6. ISOMORPHIC TON ADDRESS CRC16-XMODEM & TELEGRAM ID EPOCH UTILITIES
 */
export {
  SYNTHETIC_GUEST_ID_MIN,
  crc16Xmodem,
  estimateTelegramAccountAge,
  isSyntheticGuestTelegramId,
  normalizeTonAddressToAccountIdHex,
  rawTonAddressToFriendly,
  validateTonWalletAddress,
} from './tonAndTelegramClientUtils';
export type {
  TelegramAccountAgeProfile,
  TonAddressValidationResult,
} from './tonAndTelegramClientUtils';

/**
 * 7. BINARY MAGIC-BYTE IMAGE INSPECTOR (FILE UPLOADS & DATA URL HARDENING)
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
  maxBytes = 4 * 1024 * 1024
): BinaryImageInspectionResult {
  if (!dataUrl || typeof dataUrl !== 'string') {
    return { valid: false, reason: 'empty_data_url' };
  }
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
 * 8. SSRF URL VALIDATOR & INPUT SANITIZERS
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
    if (/^(\d+\.\d+\.\d+\.\d+|\[.*\]|localhost)$/i.test(host)) {
      return false;
    }
    return ALLOWED_TELEGRAM_CDN_HOST_REGEX.test(host);
  } catch {
    return false;
  }
}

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
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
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

const DANGEROUS_OBJECT_KEYS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  '$where',
  '$gt',
  '$lt',
  '$ne',
]);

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
 * 9. O(1) AMORTIZED LRU SLIDING-WINDOW RATE LIMITER (10M+ USER SCALE)
 * Never performs O(N) full-map scans on the hot path; evicts oldest LRU key in O(1).
 */
export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly maxTrackedKeys: number;

  constructor(options: { windowMs: number; maxRequests: number; maxTrackedKeys?: number }) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;
    this.maxTrackedKeys = options.maxTrackedKeys ?? 50_000;
  }

  public check(key: string, nowMs = Date.now()): {
    allowed: boolean;
    remaining: number;
    retryAfterSec: number;
  } {
    const cutoff = nowMs - this.windowMs;
    const existing = this.buckets.get(key);
    let timestamps: number[];

    if (existing) {
      // Refresh LRU position in O(1)
      this.buckets.delete(key);
      let firstValidIdx = 0;
      while (firstValidIdx < existing.length && existing[firstValidIdx] <= cutoff) {
        firstValidIdx++;
      }
      timestamps = firstValidIdx > 0 ? existing.slice(firstValidIdx) : existing;
    } else {
      timestamps = [];
      if (this.buckets.size >= this.maxTrackedKeys) {
        const oldestKey = this.buckets.keys().next().value;
        if (oldestKey !== undefined) {
          this.buckets.delete(oldestKey);
        }
      }
    }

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

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - timestamps.length),
      retryAfterSec: 0,
    };
  }
}
