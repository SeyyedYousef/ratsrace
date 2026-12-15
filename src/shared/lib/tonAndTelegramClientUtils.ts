/**
 * Pure isomorphic (Browser + Node 22) TON CRC16-XMODEM address validator/converter
 * and Telegram sequential ID epoch account-age estimator.
 * Zero Node-only imports (`node:crypto` / `Buffer`) so client bundles never pull server modules.
 */

export function crc16Xmodem(data: Uint8Array): number {
  let crc = 0x0000;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64ToBytes(stdBase64: string): Uint8Array {
  const padded = stdBase64 + '='.repeat((4 - (stdBase64.length % 4)) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function rawTonAddressToFriendly(rawAddr: string, bounceable = false): string | null {
  const match = String(rawAddr || '')
    .trim()
    .match(/^(-1|0):([0-9a-fA-F]{64})$/);
  if (!match) return null;
  const workchain = Number.parseInt(match[1], 10);
  const hex = match[2];
  const payload = new Uint8Array(36);
  payload[0] = bounceable ? 0x11 : 0x51;
  payload[1] = workchain === -1 ? 0xff : 0x00;
  for (let i = 0; i < 32; i++) {
    payload[2 + i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  const crc = crc16Xmodem(payload.subarray(0, 34));
  payload[34] = (crc >> 8) & 0xff;
  payload[35] = crc & 0xff;
  return bytesToBase64Url(payload);
}

export interface TonAddressValidationResult {
  valid: boolean;
  normalizedFriendly: string;
  checksumVerified: boolean;
  reason?: string;
}

export function validateTonWalletAddress(rawInput: string): TonAddressValidationResult {
  const clean = String(rawInput || '').trim();
  if (!clean) {
    return { valid: false, normalizedFriendly: '', checksumVerified: false, reason: 'empty_address' };
  }

  // Case A: Raw TON Connect address `0:<64hex>` or `-1:<64hex>`
  if (/^(-1|0):[0-9a-fA-F]{64}$/.test(clean)) {
    const friendly = rawTonAddressToFriendly(clean, false);
    if (friendly) {
      return { valid: true, normalizedFriendly: friendly, checksumVerified: true };
    }
  }

  // Case B: Standard 48-char base64 / base64url TON friendly address (`UQ...` or `EQ...`)
  const urlSafe = clean.replace(/\+/g, '-').replace(/\//g, '_');
  if (/^(UQ|EQ)[A-Za-z0-9_-]{46}$/.test(urlSafe)) {
    try {
      const stdBase64 = urlSafe.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = base64ToBytes(stdBase64);
      if (decoded.byteLength === 36) {
        const tag = decoded[0];
        const wc = decoded[1];
        const expectedCrc = crc16Xmodem(decoded.subarray(0, 34));
        const actualCrc = (decoded[34] << 8) | decoded[35];
        const validTag = tag === 0x11 || tag === 0x51 || tag === 0x91 || tag === 0xd1;
        const validWc = wc === 0x00 || wc === 0xff;
        if (validTag && validWc && expectedCrc === actualCrc) {
          return { valid: true, normalizedFriendly: urlSafe, checksumVerified: true };
        }
        if (validTag && validWc && expectedCrc !== actualCrc) {
          return {
            valid: false,
            normalizedFriendly: '',
            checksumVerified: false,
            reason: 'invalid_ton_crc16_checksum',
          };
        }
      }
    } catch {
      // Fall through
    }
  }

  // Backward-compatible structural check for custom test / non-standard length TON strings (46..66 chars)
  if (/^(UQ|EQ)[A-Za-z0-9_-]{44,64}$/.test(urlSafe) && urlSafe.length !== 48) {
    return { valid: true, normalizedFriendly: urlSafe, checksumVerified: false };
  }

  return {
    valid: false,
    normalizedFriendly: '',
    checksumVerified: false,
    reason: 'invalid_ton_address_format',
  };
}

/**
 * Normalizes any valid TON address (raw `0:<64hex>` or friendly `EQ...`/`UQ...`)
 * to canonical lowercase `<workchain>:<64hex>` for reliable on-chain destination comparisons.
 */
export function normalizeTonAddressToAccountIdHex(rawInput: string): string | null {
  const clean = String(rawInput || '').trim();
  const rawMatch = clean.match(/^(-1|0):([0-9a-fA-F]{64})$/);
  if (rawMatch) {
    return `${rawMatch[1]}:${rawMatch[2].toLowerCase()}`;
  }
  const urlSafe = clean.replace(/\+/g, '-').replace(/\//g, '_');
  if (/^(UQ|EQ|kQ|0Q)[A-Za-z0-9_-]{46}$/.test(urlSafe)) {
    try {
      const stdBase64 = urlSafe.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = base64ToBytes(stdBase64);
      if (decoded.byteLength === 36) {
        const expectedCrc = crc16Xmodem(decoded.subarray(0, 34));
        const actualCrc = (decoded[34] << 8) | decoded[35];
        if (expectedCrc !== actualCrc) return null;
        const wc = decoded[1] === 0xff ? -1 : decoded[1] === 0x00 ? 0 : null;
        if (wc === null) return null;
        let hex = '';
        for (let i = 2; i < 34; i++) {
          hex += decoded[i].toString(16).padStart(2, '0');
        }
        return `${wc}:${hex}`;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Synthetic browser-only fallback guest ID floor (`9e14`, safely above 64-bit Telegram user IDs
 * which reached ~7.2B-8.5B+ in 2025-2026 and stay below Number.MAX_SAFE_INTEGER).
 */
export const SYNTHETIC_GUEST_ID_MIN = 900_000_000_000_000;

export function isSyntheticGuestTelegramId(telegramId: number): boolean {
  const id = Math.floor(Number(telegramId) || 0);
  return !Number.isFinite(id) || id <= 0 || id >= SYNTHETIC_GUEST_ID_MIN;
}

/**
 * Shared client helper building authenticated headers (`X-Telegram-Init-Data`, `X-User-Token`, `Authorization`)
 * so every `/api/*` request cleanly carries session proof across cluster workers.
 */
export function buildUserAuthHeaders(includeJsonContentType = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJsonContentType) {
    headers['Content-Type'] = 'application/json';
  }
  if (typeof window === 'undefined') return headers;
  try {
    const tgInitData = (
      window as unknown as { Telegram?: { WebApp?: { initData?: string } } }
    )?.Telegram?.WebApp?.initData;
    if (tgInitData) {
      headers['X-Telegram-Init-Data'] = tgInitData;
    }
    const tok = window.sessionStorage.getItem('ratsrace_user_token');
    if (tok) {
      headers['X-User-Token'] = tok;
      headers.Authorization = `Bearer ${tok}`;
    }
  } catch {
    // Ignore storage/WebApp access errors
  }
  return headers;
}

export interface TelegramAccountAgeProfile {
  years: number;
  cohortBadgeEn: string;
  cohortBadgeFa: string;
  topPercentile: number;
  isOg: boolean;
}

export function estimateTelegramAccountAge(telegramId: number): TelegramAccountAgeProfile {
  const id = Math.max(0, Math.floor(Number(telegramId) || 0));
  if (id <= 0 || id >= SYNTHETIC_GUEST_ID_MIN) {
    return {
      years: 1,
      cohortBadgeEn: 'Guest Explorer',
      cohortBadgeFa: 'کاوشگر مهمان',
      topPercentile: 80,
      isOg: false,
    };
  }
  if (id < 60_000_000) {
    return {
      years: 12,
      cohortBadgeEn: 'Top 1% Genesis Legend',
      cohortBadgeFa: 'افسانه نسل اول (۱٪ برتر تلگرام)',
      topPercentile: 1,
      isOg: true,
    };
  }
  if (id < 180_000_000) {
    return {
      years: 10,
      cohortBadgeEn: 'Top 3% Telegram Pioneer',
      cohortBadgeFa: 'پیشگام قدیمی (۳٪ برتر تلگرام)',
      topPercentile: 3,
      isOg: true,
    };
  }
  if (id < 450_000_000) {
    return {
      years: 8,
      cohortBadgeEn: 'Top 6% OG Veteran',
      cohortBadgeFa: 'کهنه‌سوار OG (۶٪ برتر تلگرام)',
      topPercentile: 6,
      isOg: true,
    };
  }
  if (id < 980_000_000) {
    return {
      years: 6,
      cohortBadgeEn: 'Top 12% Early Adopter',
      cohortBadgeFa: 'کاربر باسابقه (۱۲٪ برتر تلگرام)',
      topPercentile: 12,
      isOg: true,
    };
  }
  if (id < 1_800_000_000) {
    return {
      years: 5,
      cohortBadgeEn: 'Top 20% Diamond Holder',
      cohortBadgeFa: 'نگهدارنده الماسی (۲۰٪ برتر)',
      topPercentile: 20,
      isOg: false,
    };
  }
  if (id < 3_400_000_000) {
    return {
      years: 4,
      cohortBadgeEn: 'Top 35% Seasoned Trader',
      cohortBadgeFa: 'معامله‌گر باتجربه (۳۵٪ برتر)',
      topPercentile: 35,
      isOg: false,
    };
  }
  if (id < 5_400_000_000) {
    return {
      years: 3,
      cohortBadgeEn: 'Top 50% Active Citizen',
      cohortBadgeFa: 'شهروند فعال (۵۰٪ برتر)',
      topPercentile: 50,
      isOg: false,
    };
  }
  if (id < 6_800_000_000) {
    return {
      years: 2,
      cohortBadgeEn: 'Rising Contender',
      cohortBadgeFa: 'تریدر نسل نو',
      topPercentile: 65,
      isOg: false,
    };
  }
  return {
    years: 1,
    cohortBadgeEn: 'New Era Contender',
    cohortBadgeFa: 'ورودی نسل جدید',
    topPercentile: 75,
    isOg: false,
  };
}
