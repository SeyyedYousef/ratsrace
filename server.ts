import 'dotenv/config';
import cluster from 'node:cluster';
import crypto from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import zlib from 'node:zlib';
import express, { NextFunction, Request, Response } from 'express';

import {
  DatabasePlayerRecord,
  NegotiationMove,
  SEEDED_DATABASE_PLAYERS,
} from './src/shared/lib/negotiationsMatchmaker';
import {
  SYNTHETIC_GUEST_ID_MIN,
  SlidingWindowRateLimiter,
  escapeXmlEntities,
  estimateTelegramAccountAge,
  hashPasswordScrypt,
  inspectImageDataUrlBinary,
  isSafeTelegramCdnUrl,
  isSyntheticGuestTelegramId,
  issueSignedAdminToken,
  issueSignedUserToken,
  normalizeTonAddressToAccountIdHex,
  sanitizeAvatarPath,
  sanitizePlayerId,
  sanitizeUserText,
  stripDangerousKeysDeep,
  validateTonWalletAddress,
  verifyPasswordScrypt,
  verifySignedAdminToken,
  verifySignedUserToken,
  verifyTelegramWebAppInitDataBinary,
  verifyTelegramWebhookSecret,
} from './src/shared/lib/securityEngine';
import {
  BroadcastAudienceSegment,
  evaluateShouldTriggerAutoSnapshot,
  isAuthorizedNumericOwnerId,
  ManagedUserStatus,
} from './src/shared/lib/botOwnerEngine';
import {
  calculateHypeTierReward,
  HypeSubmissionRecord,
  HYPE_VIEW_TIERS,
} from './src/shared/lib/hypeZoneEngine';
import {
  RETENTION_STAGES,
  RetentionStageId,
  buildLocalizedDailyResetPayload,
  buildLocalizedLevelUpCongratsPayload,
  buildLocalizedNotificationSettingsPayload,
  buildLocalizedOwnerBroadcastPayload,
  buildLocalizedReferralJoinedPayload,
  buildLocalizedReferralLevelUpPayload,
  buildLocalizedWelcomeStartPayload,
  buildRetentionTelegramMessagePayload,
  getRetentionCallbackFeedback,
} from './src/shared/lib/retentionNotificationsEngine';
import { RatsRaceDatabaseEngine, ServerCommunityRecord } from './server/databaseEngine';

const brotliCompressAsync = promisify(zlib.brotliCompress);
const gzipAsync = promisify(zlib.gzip);

dns.setDefaultResultOrder('ipv4first');

const PORT = Math.max(1, Number(process.env.PORT) || 3000);
const DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || 'data');

// Pre-compute salted Scrypt hash for owner password at boot
const ACTIVE_OWNER_PASSWORD_SCRYPT_HASH: string | null = (() => {
  const preHashed = (process.env.OWNER_PASSWORD_HASH || '').trim();
  if (preHashed.startsWith('scrypt$')) {
    return preHashed;
  }
  const rawSecret = (process.env.OWNER_PASSWORD || '').trim();
  if (rawSecret) {
    return hashPasswordScrypt(rawSecret);
  }
  // Safe local dev fallback ONLY when NODE_ENV !== 'production'
  if (process.env.NODE_ENV !== 'production') {
    return hashPasswordScrypt('ratsrace@admin');
  }
  return null;
})();

// O(1) LRU Sliding-Window Rate Limiters (CGNAT-safe: keyed by verified tg:<id> or IP)
const generalApiRateLimiter = new SlidingWindowRateLimiter({
  windowMs: 60_000,
  maxRequests: 240,
  maxTrackedKeys: 100_000,
});
const ownerAuthRateLimiter = new SlidingWindowRateLimiter({
  windowMs: 10 * 60_000,
  maxRequests: 6,
  maxTrackedKeys: 20_000,
});
const avatarGenRateLimiter = new SlidingWindowRateLimiter({
  windowMs: 5 * 60_000,
  maxRequests: 10,
  maxTrackedKeys: 30_000,
});

function getClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || '127.0.0.1').slice(0, 64);
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      if (k && !k.startsWith('__')) {
        try {
          out[k] = decodeURIComponent(v);
        } catch {
          out[k] = v;
        }
      }
    }
  }
  return out;
}

function isRequestAdminAuthorized(req: Request): boolean {
  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization.trim() : '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (verifySignedAdminToken(bearerToken)) return true;
  }
  const xAdminToken =
    typeof req.headers['x-admin-token'] === 'string' ? req.headers['x-admin-token'].trim() : '';
  if (xAdminToken && verifySignedAdminToken(xAdminToken)) return true;

  const cookies = parseCookies(req.headers.cookie);
  if (cookies.rr_admin_session && verifySignedAdminToken(cookies.rr_admin_session)) {
    return true;
  }
  if (cookies.jr_admin_session && verifySignedAdminToken(cookies.jr_admin_session)) {
    return true;
  }
  return false;
}

function getVerifiedTelegramUserIdFromRequest(req: Request): number | null {
  // 1. Fresh signed Telegram WebApp initData header ALWAYS takes highest priority
  //    so switching between multiple accounts in the same Telegram client never uses a stale cookie!
  const rawInitData =
    typeof req.headers['x-telegram-init-data'] === 'string'
      ? req.headers['x-telegram-init-data'].trim()
      : '';
  const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (rawInitData && botToken) {
    const v = verifyTelegramWebAppInitDataBinary(rawInitData, botToken);
    if (v.valid && v.user?.id) return v.user.id;
  }

  // 2. Explicit per-session signed user token header (X-User-Token or Authorization: Bearer)
  const xUserToken =
    typeof req.headers['x-user-token'] === 'string' ? req.headers['x-user-token'].trim() : '';
  if (xUserToken) {
    const check = verifySignedUserToken(xUserToken);
    if (check.valid && check.telegramId) return check.telegramId;
  }

  const authHeader =
    typeof req.headers.authorization === 'string' ? req.headers.authorization.trim() : '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) {
      const check = verifySignedUserToken(bearerToken);
      if (check.valid && check.telegramId) return check.telegramId;
    }
  }

  // 3. Fallback to HttpOnly cookie only when neither header is provided
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies.rr_tg_auth || cookies.jr_tg_auth;
  if (cookieToken) {
    const check = verifySignedUserToken(cookieToken);
    if (check.valid && check.telegramId) return check.telegramId;
  }

  return null;
}

function resolveAuthorizedUserFromRequest(
  req: Request,
  requestedTidRaw: unknown
): { ok: true; telegramId: number; verified: boolean } | { ok: false; status: number; code: string; errorFa: string } {
  const verifiedTid = getVerifiedTelegramUserIdFromRequest(req);
  const requestedTid = Math.max(
    0,
    Math.floor(Number(String(requestedTidRaw ?? '').replace(/[^\d]/g, '')) || 0)
  );

  if (verifiedTid !== null) {
    if (requestedTid > 0 && requestedTid !== verifiedTid) {
      return {
        ok: false,
        status: 403,
        code: 'ACCOUNT_MISMATCH',
        errorFa: 'شناسه حساب تلگرام با نشست احراز هویت‌شده مطابقت ندارد.',
      };
    }
    return { ok: true, telegramId: verifiedTid, verified: true };
  }

  const isProd = process.env.NODE_ENV === 'production';
  const hasBotToken = Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim());
  if (isProd && hasBotToken && !isSyntheticGuestTelegramId(requestedTid)) {
    return {
      ok: false,
      status: 401,
      code: 'TELEGRAM_AUTH_REQUIRED',
      errorFa: 'نشست معتبر تلگرام برای این عملیات الزامی است. لطفاً برنامه را مجدداً باز کنید.',
    };
  }

  return { ok: true, telegramId: requestedTid, verified: false };
}

function resolveStartBannerFilePath(): string | null {
  const candidates = [
    path.join(process.cwd(), 'public', 'assets', 'bot', 'start_welcome_banner.jpg'),
    path.join(process.cwd(), 'dist', 'assets', 'bot', 'start_welcome_banner.jpg'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function sendTelegramWelcomePhotoOrText(params: {
  botToken: string;
  chatId: number;
  captionHtml: string;
  replyMarkup?: Record<string, unknown>;
}): Promise<void> {
  const bannerPath = resolveStartBannerFilePath();
  if (bannerPath) {
    try {
      const fileBytes = fs.readFileSync(bannerPath);
      const form = new FormData();
      form.append('chat_id', String(params.chatId));
      form.append('caption', params.captionHtml.slice(0, 1020));
      form.append('parse_mode', 'HTML');
      if (params.replyMarkup) {
        form.append('reply_markup', JSON.stringify(params.replyMarkup));
      }
      form.append('photo', new Blob([fileBytes], { type: 'image/jpeg' }), 'ratsrace_welcome.jpg');

      const photoResp = await fetch(`https://api.telegram.org/bot${params.botToken}/sendPhoto`, {
        method: 'POST',
        body: form,
      });
      const photoJson = (await photoResp.json().catch(() => null)) as { ok?: boolean } | null;
      if (photoResp.ok && photoJson?.ok) {
        return;
      }
    } catch {
      // Fallback cleanly to sendMessage below
    }
  }

  await fetch(`https://api.telegram.org/bot${params.botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: params.chatId,
      text: params.captionHtml,
      parse_mode: 'HTML',
      ...(params.replyMarkup ? { reply_markup: params.replyMarkup } : {}),
    }),
  }).catch(() => {});
}

function isAllowedOrigin(origin: string | undefined, hostHeader: string | undefined): boolean {
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (hostHeader && parsed.host.toLowerCase() === hostHeader.toLowerCase()) {
      return true;
    }
    const configuredUrls = [
      process.env.PUBLIC_APP_URL || '',
      process.env.APP_URL || '',
      ...(process.env.ALLOWED_ORIGINS || '').split(','),
    ]
      .map((s) => s.trim())
      .filter(Boolean);
    for (const rawUrl of configuredUrls) {
      try {
        const appHost = new URL(rawUrl).host.toLowerCase();
        if (parsed.host.toLowerCase() === appHost) return true;
      } catch {
        // ignore invalid URL
      }
    }
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.pages.dev') ||
      host.endsWith('.sslip.io') ||
      host.endsWith('.run.app') ||
      host.endsWith('.telegram.org') ||
      host.endsWith('.t.me')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

interface CachedTelegramChannelInfo {
  slug: string;
  handle: string;
  channelUrl: string;
  title: string;
  description: string;
  subscribersCount: number;
  isVerified: boolean;
  cdnImageUrl: string | null;
  fetchedAt: number;
}

const MAX_CHANNEL_CACHE_ENTRIES = 1_000;
const MAX_AVATAR_BYTES_CACHE_ENTRIES = 500;
const MAX_IP_CLUSTER_ENTRIES = 25_000;

const telegramChannelCache = new Map<string, CachedTelegramChannelInfo>();
const telegramImageBytesCache = new Map<string, { buffer: Buffer; contentType: string }>();
const inFlightChannelInfoRequests = new Map<string, Promise<CachedTelegramChannelInfo>>();
const inFlightAvatarImageRequests = new Map<
  string,
  Promise<{ buffer: Buffer; contentType: string } | null>
>();
const ipToTelegramIdsMap = new Map<string, Set<number>>();

function setBoundedMapEntry<K, V>(map: Map<K, V>, key: K, value: V, maxEntries: number): void {
  if (map.has(key)) {
    map.delete(key);
  } else if (map.size >= maxEntries) {
    const oldestKey = map.keys().next().value;
    if (oldestKey !== undefined) {
      map.delete(oldestKey);
    }
  }
  map.set(key, value);
}

function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function normalizeChannelSlug(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?(t\.me|telegram\.me)\/(s\/)?/i, '')
    .replace(/^(t\.me|telegram\.me)\/(s\/)?/i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0]
    .replace(/[^a-zA-Z0-9_]/g, '')
    .slice(0, 32)
    .trim();
  return cleaned || 'telegram';
}

async function fetchTelegramChannelInfo(rawHandle: string): Promise<CachedTelegramChannelInfo> {
  const slug = normalizeChannelSlug(rawHandle);
  const key = slug.toLowerCase();
  const cached = telegramChannelCache.get(key);
  if (cached && cached.cdnImageUrl && Date.now() - cached.fetchedAt < 30 * 60 * 1000) {
    return cached;
  }

  const existingInFlight = inFlightChannelInfoRequests.get(key);
  if (existingInFlight) {
    return existingInFlight;
  }

  const fetchTask = (async (): Promise<CachedTelegramChannelInfo> => {
    let title = sanitizeUserText(slug.replace(/_/g, ' '), 64) || 'Telegram Channel';
    let description = `جامعه رسمی کانال تلگرام @${slug}`;
    let subscribersCount = 1;
    let isVerified = false;
    let cdnImageUrl: string | null = null;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const resp = await fetch(`https://t.me/${encodeURIComponent(slug)}`, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        redirect: 'manual',
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (resp.ok) {
        const html = (await resp.text()).slice(0, 250_000);
        const ogTitleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i);
        const ogImageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
        const ogDescMatch = html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i);
        const extraMatch = html.match(/<div\s+class="tgme_page_extra">\s*([^<]+?)\s*<\/div>/i);

        if (ogTitleMatch?.[1]) {
          const parsedTitle = sanitizeUserText(decodeHtmlEntities(ogTitleMatch[1]), 64);
          if (parsedTitle && !/^Telegram:\s*(Contact|View)\s*@/i.test(parsedTitle)) {
            title = parsedTitle;
          }
        }
        if (ogDescMatch?.[1]) {
          const parsedDesc = sanitizeUserText(decodeHtmlEntities(ogDescMatch[1]), 180);
          if (parsedDesc) description = parsedDesc;
        }
        if (ogImageMatch?.[1]) {
          const candidateUrl = decodeHtmlEntities(ogImageMatch[1]).trim();
          if (isSafeTelegramCdnUrl(candidateUrl) && candidateUrl.includes('telesco.pe')) {
            cdnImageUrl = candidateUrl;
          }
        }
        if (extraMatch?.[1]) {
          const digitsOnly = extraMatch[1].replace(/[^\d]/g, '');
          const parsedSubs = Number.parseInt(digitsOnly, 10);
          if (!Number.isNaN(parsedSubs) && parsedSubs > 0 && parsedSubs <= 1_000_000_000) {
            subscribersCount = parsedSubs;
          }
        }
        isVerified = html.includes('verified-icon');
      }
    } catch {
      // Fallback cleanly if t.me is unreachable
    }

    const info: CachedTelegramChannelInfo = {
      slug,
      handle: `@${slug}`,
      channelUrl: `https://t.me/${slug}`,
      title,
      description,
      subscribersCount,
      isVerified,
      cdnImageUrl,
      fetchedAt: Date.now(),
    };
    if (cdnImageUrl) {
      setBoundedMapEntry(telegramChannelCache, key, info, MAX_CHANNEL_CACHE_ENTRIES);
    }
    return info;
  })();

  inFlightChannelInfoRequests.set(key, fetchTask);
  try {
    return await fetchTask;
  } finally {
    inFlightChannelInfoRequests.delete(key);
  }
}

function buildTelegramInitialsAvatarSvg(title: string, slug: string): string {
  const palettes = [
    ['#38BDF8', '#0284C7'],
    ['#60A5FA', '#2563EB'],
    ['#A78BFA', '#7C3AED'],
    ['#34D399', '#059669'],
    ['#FBBF24', '#D97706'],
    ['#F472B6', '#DB2777'],
  ];
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) % palettes.length;
  }
  const [c1, c2] = palettes[Math.abs(hash) % palettes.length];
  const safeTitle = sanitizeUserText(title, 32);
  const words = safeTitle.split(/\s+/).filter(Boolean);
  const rawInitials =
    words.length >= 2
      ? `${words[0][0] || ''}${words[1][0] || ''}`.toUpperCase()
      : (safeTitle.slice(0, 2) || 'RR').toUpperCase();
  const safeInitials = escapeXmlEntities(rawInitials);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="tgGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="60" fill="url(#tgGrad)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-weight="800" font-size="44">${safeInitials}</text>
  </svg>`;
}

const VALID_MOVES = new Set<NegotiationMove>(['rock', 'paper', 'scissors']);

function sanitizeMove(raw: unknown): NegotiationMove {
  return typeof raw === 'string' && VALID_MOVES.has(raw as NegotiationMove)
    ? (raw as NegotiationMove)
    : 'rock';
}

function sanitizeSkills(raw: unknown): DatabasePlayerRecord['skills'] {
  const fallback = SEEDED_DATABASE_PLAYERS[0].skills;
  if (!raw || typeof raw !== 'object') return fallback;
  const s = raw as Record<string, unknown>;
  const clampSkill = (val: unknown, def: number) => {
    const n = Number(val);
    return Number.isFinite(n) ? Math.max(1, Math.min(100, Math.round(n))) : def;
  };
  return {
    negotiation: clampSkill(s.negotiation, fallback.negotiation),
    ethicsRisk: clampSkill(s.ethicsRisk, fallback.ethicsRisk),
    strategy: clampSkill(s.strategy, fallback.strategy),
    leadership: clampSkill(s.leadership, fallback.leadership),
    intelligence: clampSkill(s.intelligence, fallback.intelligence),
    totalCardLevels: Math.max(
      0,
      Math.min(5000, Math.round(Number(s.totalCardLevels) || fallback.totalCardLevels))
    ),
    experience: clampSkill(s.experience, fallback.experience),
  };
}

async function startWorkerServer(): Promise<void> {
  const dbEngine = new RatsRaceDatabaseEngine({ dataDir: DATA_DIR });

  const shutdownGracefully = () => {
    dbEngine.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdownGracefully);
  process.on('SIGTERM', shutdownGracefully);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Rolling LiveOps Server Health Telemetry (O(1) memory)
  const serverHealthMetrics = {
    totalApiRequests: 0,
    error5xxCount: 0,
    latencyRingMs: [] as number[],
  };

  const getPrimaryNumericOwnerId = (): number | null => {
    const raw = String(
      process.env.OWNER || process.env.VITE_OWNER || process.env.VITE_OWNER_TELEGRAM_ID || ''
    ).trim();
    const parts = raw
      .split(',')
      .map((s) => s.trim().replace(/[^\d]/g, ''))
      .filter((s) => s.length >= 5);
    return parts.length > 0 ? Number(parts[0]) : null;
  };

  const notifyOwnerSecurityAlert = (title: string, detail: string): void => {
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    const ownerId = getPrimaryNumericOwnerId();
    if (!botToken || !ownerId) return;
    const text = `🛡️ <b>RatsRace Security Alert</b>\n\n<b>${title}</b>\n${detail}\n\n🕒 <code>${new Date().toISOString()}</code>`;
    void fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: ownerId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    }).catch(() => {});
  };

  // Cluster-Shared Background Broadcast Campaign Queue (SQLite Persisted: Pause / Resume / Cancel)
  let localBroadcastWorkerActive = false;

  const pumpBroadcastQueueWorker = async (): Promise<void> => {
    if (localBroadcastWorkerActive) return;
    localBroadcastWorkerActive = true;
    try {
      const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
      const publicAppUrl = (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim();

      while (true) {
        const campaign = dbEngine.getBroadcastCampaign();
        if (!campaign || campaign.status !== 'running') break;

        if (campaign.cursorIndex >= campaign.targets.length) {
          campaign.status = 'completed';
          campaign.updatedAtMs = Date.now();
          dbEngine.saveBroadcastCampaign(campaign);
          dbEngine.recordAuditLog(
            'Owner',
            'BROADCAST_COMPLETED',
            `ارسال کامل شد: ${campaign.sentCount} موفق / ${campaign.failedCount} ناموفق`
          );
          break;
        }

        const target = campaign.targets[campaign.cursorIndex];
        campaign.cursorIndex += 1;
        if (!botToken || !target) {
          campaign.failedCount += 1;
          campaign.updatedAtMs = Date.now();
          dbEngine.saveBroadcastCampaign(campaign);
          continue;
        }

        const cfg = dbEngine.getBotOwnerConfig();
        const payload = buildLocalizedOwnerBroadcastPayload({
          lang: target.langCode,
          message: campaign.message,
          bonusCoins: campaign.bonusCoins,
          appUrl: publicAppUrl,
          botUsername: cfg.botUsername,
        });

        try {
          let resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: target.telegramId, ...payload }),
          });

          if (resp.status === 429) {
            const errJson = (await resp.json().catch(() => null)) as {
              parameters?: { retry_after?: number };
            } | null;
            const retryMs = Math.min(
              10_000,
              Math.max(1500, (Number(errJson?.parameters?.retry_after) || 2) * 1000)
            );
            await new Promise((r) => setTimeout(r, retryMs));
            const recheck = dbEngine.getBroadcastCampaign();
            if (!recheck || recheck.status !== 'running') break;
            resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ chat_id: target.telegramId, ...payload }),
            });
          }

          if (resp.ok) {
            campaign.sentCount += 1;
            if (campaign.bonusCoins > 0) {
              dbEngine.creditBroadcastBonusToUser(target.telegramId, campaign.bonusCoins);
            }
          } else {
            campaign.failedCount += 1;
            if (resp.status === 403 || resp.status === 400) {
              dbEngine.markBotDmReachable(target.telegramId, false);
            }
          }
        } catch {
          campaign.failedCount += 1;
        }

        const latest = dbEngine.getBroadcastCampaign();
        if (latest && (latest.status === 'paused' || latest.status === 'cancelled')) {
          latest.sentCount = campaign.sentCount;
          latest.failedCount = campaign.failedCount;
          latest.cursorIndex = campaign.cursorIndex;
          latest.updatedAtMs = Date.now();
          dbEngine.saveBroadcastCampaign(latest);
          break;
        }
        campaign.updatedAtMs = Date.now();
        dbEngine.saveBroadcastCampaign(campaign);
        // ~24 msg/sec pacing under Telegram's 30 msg/sec broadcast limit
        await new Promise((r) => setTimeout(r, 42));
      }
    } finally {
      localBroadcastWorkerActive = false;
    }
  };

  // 0. Dynamic TON Connect 2.0 Manifest (Works on ANY domain automatically + Permissive Wallet Bridge CORS)
  app.get('/tonconnect-manifest.json', (req, res) => {
    const proto =
      req.headers['x-forwarded-proto'] === 'https' || req.secure || process.env.NODE_ENV === 'production'
        ? 'https'
        : 'http';
    const host = sanitizeUserText(req.headers.host || `localhost:${PORT}`, 128);
    const baseUrl = (process.env.APP_URL || `${proto}://${host}`).replace(/\/+$/, '');

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({
      url: baseUrl,
      name: 'RatsRace',
      iconUrl: `${baseUrl}/pwa-192x192.png`,
      termsOfUseUrl: `${baseUrl}/`,
      privacyPolicyUrl: `${baseUrl}/`,
    });
  });

  // 0A. Global Security Headers, CORS, Session Cookie, CGNAT-Safe Rate Limiter & Async Compression
  app.use((req, res, next) => {
    const startHr = process.hrtime.bigint();
    const isProd = process.env.NODE_ENV === 'production';

    if (req.path.startsWith('/api/')) {
      res.on('finish', () => {
        const elapsedMs = Number(process.hrtime.bigint() - startHr) / 1_000_000;
        serverHealthMetrics.totalApiRequests += 1;
        if (res.statusCode >= 500) {
          serverHealthMetrics.error5xxCount += 1;
        }
        serverHealthMetrics.latencyRingMs.push(elapsedMs);
        if (serverHealthMetrics.latencyRingMs.length > 200) {
          serverHealthMetrics.latencyRingMs.shift();
        }
      });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(self), microphone=(), geolocation=(), payment=(), usb=()'
    );
    if (isProd) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://telegram.org https://apis.google.com https://*.firebaseapp.com https://*.google.com https://*.gstatic.com",
        "worker-src 'self' blob:",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob: https:",
        "connect-src 'self' ws: wss: https:",
        "frame-src 'self' https://*.telegram.org https://connect.tonhubx.com https://*.ton.org https://*.firebaseapp.com https://*.google.com",
        "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org https://*.t.me",
        "base-uri 'self'",
        "object-src 'none'",
      ].join('; ')
    );

    const cookies = parseCookies(req.headers.cookie);
    if (!cookies.rr_sid) {
      const sid = crypto.randomBytes(16).toString('hex');
      const secureFlag = isProd ? '; Secure; SameSite=None' : '; SameSite=Lax';
      res.append('Set-Cookie', `rr_sid=${sid}; Path=/; HttpOnly; Max-Age=86400${secureFlag}`);
    }

    if (req.path.startsWith('/api/')) {
      const origin = req.headers.origin;
      const host = req.headers.host;
      // Telegram webhook comes from Telegram servers without browser Origin
      if (req.path !== '/api/telegram/webhook' && !isAllowedOrigin(origin, host)) {
        res.status(403).json({ ok: false, error: 'Forbidden cross-origin request' });
        return;
      }
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, X-Admin-Token, X-User-Token, X-Telegram-Init-Data, X-Requested-With'
        );
        res.setHeader('Vary', 'Origin, Accept-Encoding');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }

      // CGNAT-safe rate-limit key: per-Telegram-user when verified, otherwise per-IP
      if (req.path !== '/api/telegram/webhook' && req.path !== '/api/health' && req.path !== '/api/ready') {
        const verifiedTid = getVerifiedTelegramUserIdFromRequest(req);
        const rateKey = verifiedTid ? `tg:${verifiedTid}` : `ip:${getClientIp(req)}`;
        const rateStatus = generalApiRateLimiter.check(rateKey);
        res.setHeader('X-RateLimit-Limit', '240');
        res.setHeader('X-RateLimit-Remaining', String(rateStatus.remaining));
        if (!rateStatus.allowed) {
          res.setHeader('Retry-After', String(rateStatus.retryAfterSec));
          res.status(429).json({
            ok: false,
            error: 'Too many requests. Please slow down.',
            retryAfterSec: rateStatus.retryAfterSec,
          });
          return;
        }
      }
    }

    if (req.path.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }

    // Non-blocking ETag + Async libuv Brotli/Gzip JSON responder
    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      const elapsedMs = Number(process.hrtime.bigint() - startHr) / 1_000_000;
      res.setHeader('Server-Timing', `app;dur=${elapsedMs.toFixed(2)}`);
      res.setHeader('X-Response-Time', `${elapsedMs.toFixed(2)}ms`);

      const rawJson = JSON.stringify(body);
      const rawBuffer = Buffer.from(rawJson, 'utf8');

      if (req.method === 'GET' && res.statusCode === 200) {
        const hashHex = crypto.createHash('sha1').update(rawBuffer).digest('hex').slice(0, 16);
        const etag = `W/"${rawBuffer.byteLength.toString(16)}-${hashHex}"`;
        res.setHeader('ETag', etag);

        if (!res.getHeader('Cache-Control')) {
          if (
            req.path === '/api/app-config' ||
            req.path === '/api/communities' ||
            req.path === '/api/users/leaderboard'
          ) {
            res.setHeader('Cache-Control', 'public, max-age=3, stale-while-revalidate=30');
          } else {
            res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
          }
        }

        if (req.headers['if-none-match'] === etag) {
          res.status(304).end();
          return res;
        }
      }

      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      if (rawBuffer.byteLength >= 1536) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Vary', 'Accept-Encoding');
        if (acceptEncoding.includes('br')) {
          void brotliCompressAsync(rawBuffer, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
          })
            .then((compressed) => {
              res.setHeader('Content-Encoding', 'br');
              res.send(compressed);
            })
            .catch(() => originalJson(body));
          return res;
        }
        if (acceptEncoding.includes('gzip')) {
          void gzipAsync(rawBuffer, { level: 5 })
            .then((compressed) => {
              res.setHeader('Content-Encoding', 'gzip');
              res.send(compressed);
            })
            .catch(() => originalJson(body));
          return res;
        }
      }

      return originalJson(body);
    }) as typeof res.json;

    next();
  });

  const avatarJsonParser = express.json({ limit: '6mb' });
  const defaultJsonParser = express.json({ limit: '384kb' });

  app.use((req, res, next) => {
    if (
      req.path === '/api/avatar/generate-custom-rat' ||
      req.path === '/api/avatar/generate-mouse-skin'
    ) {
      return avatarJsonParser(req, res, next);
    }
    return defaultJsonParser(req, res, next);
  });

  app.use((req, _res, next) => {
    if (req.body && typeof req.body === 'object') {
      req.body = stripDangerousKeysDeep(req.body);
    }
    if (req.query && typeof req.query === 'object') {
      req.query = stripDangerousKeysDeep(req.query);
    }
    next();
  });

  // 0B. Binary-Level Telegram WebApp `initData` Verification (Issues USER Token — NEVER Admin Token!)
  app.post('/api/auth/telegram-webapp', (req, res) => {
    const rawInitData = String(
      req.body?.initData || req.headers['x-telegram-init-data'] || ''
    ).trim();
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();

    if (!botToken) {
      res.status(200).json({
        ok: true,
        verified: false,
        mode: 'local_preview_no_bot_token',
      });
      return;
    }

    const verification = verifyTelegramWebAppInitDataBinary(rawInitData, botToken);
    if (!verification.valid || !verification.user?.id) {
      res.status(401).json({
        ok: false,
        verified: false,
        reason: verification.reason || 'invalid_telegram_signature',
      });
      return;
    }

    const isProd = process.env.NODE_ENV === 'production';
    const secureFlag = isProd ? '; Secure; SameSite=None' : '; SameSite=Lax';
    const userToken = issueSignedUserToken(verification.user.id, 86_400);
    res.append(
      'Set-Cookie',
      `rr_tg_auth=${userToken}; Path=/; HttpOnly; Max-Age=86400${secureFlag}`
    );

    const ageProfile = estimateTelegramAccountAge(verification.user.id);
    dbEngine.registerBotPrivateChatContact({
      telegramId: verification.user.id,
      username: verification.user.username,
      displayName: [verification.user.first_name, verification.user.last_name]
        .filter(Boolean)
        .join(' ')
        .trim(),
      langCode: verification.user.language_code,
      isPremium: Boolean(verification.user.is_premium),
    });

    const ownerEnvRaw =
      (process.env.OWNER || process.env.VITE_OWNER || dbEngine.getBotOwnerConfig().envOwnerHandle || '').trim();
    const isOwner = isAuthorizedNumericOwnerId(verification.user.id, ownerEnvRaw);
    const cloudState = dbEngine.getUserCloudState(verification.user.id);
    const referrals = dbEngine.getReferrals(verification.user.id);
    const storedUser = dbEngine.getUserByTelegramId(verification.user.id);

    res.json({
      ok: true,
      verified: true,
      userToken,
      user: verification.user,
      accountAge: ageProfile,
      startParam: verification.startParam,
      authDateSec: verification.authDateSec,
      isOwner,
      resetEpoch: dbEngine.getGlobalResetEpoch(),
      cloudState,
      referrals,
      storedProfile: storedUser
        ? {
            level: storedUser.level,
            balanceCoins: storedUser.balanceCoins,
            lifetimeMinedCoins: storedUser.lifetimeMinedCoins,
            profitPerHour: storedUser.profitPerHour,
            starsSpent: storedUser.starsSpent,
            walletAddress: storedUser.walletAddress,
            referralsCount: storedUser.referralsCount,
            streakDay: storedUser.streakDay,
          }
        : null,
    });
  });

  // 0B. Verified Current Account Snapshot & Owner Status Check (Multi-Account Isolation + Owner Free Avatar)
  app.get('/api/users/me', (req, res) => {
    const verifiedTid = getVerifiedTelegramUserIdFromRequest(req);
    const queryTid = Math.max(0, Math.floor(Number(req.query.telegramId) || 0));
    const hasBotToken = Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim());
    const isProd = process.env.NODE_ENV === 'production';
    const telegramId = verifiedTid || (!isProd || !hasBotToken ? queryTid : 0);

    if (!telegramId) {
      res.status(401).json({ ok: false, error: 'Unauthorized' });
      return;
    }

    const ownerEnvRaw =
      (process.env.OWNER || process.env.VITE_OWNER || dbEngine.getBotOwnerConfig().envOwnerHandle || '').trim();
    const isOwner = isAuthorizedNumericOwnerId(telegramId, ownerEnvRaw);
    const cloudState = dbEngine.getUserCloudState(telegramId);
    const referrals = dbEngine.getReferrals(telegramId);
    const storedUser = dbEngine.getUserByTelegramId(telegramId);

    res.json({
      ok: true,
      telegramId,
      isOwner,
      resetEpoch: dbEngine.getGlobalResetEpoch(),
      cloudState,
      referrals,
      storedProfile: storedUser
        ? {
            level: storedUser.level,
            balanceCoins: storedUser.balanceCoins,
            lifetimeMinedCoins: storedUser.lifetimeMinedCoins,
            profitPerHour: storedUser.profitPerHour,
            starsSpent: storedUser.starsSpent,
            walletAddress: storedUser.walletAddress,
            referralsCount: storedUser.referralsCount,
            streakDay: storedUser.streakDay,
          }
        : null,
    });
  });

  // 1. Start PvP Matchmaking Search (Cluster-Shared SQLite Queue)
  app.post('/api/negotiations/matchmake/start', (req, res) => {
    const body = req.body || {};
    const telegramId = Math.max(0, Math.floor(Number(body.telegramId) || 0));
    const playerId = sanitizePlayerId(body.playerId || (telegramId ? `tg_${telegramId}` : ''));
    const nameFa = sanitizeUserText(body.nameFa, 40) || 'موش تریدر';
    const handle = sanitizeUserText(body.handle, 32).replace(/[^a-zA-Z0-9_]/g, '') || 'RatsRace_Trader';
    const level = Math.max(1, Math.min(10, Math.round(Number(body.level) || 1)));
    const tierId = sanitizeUserText(body.tierId, 20) || 'bronze';
    const contractAmount = Math.max(
      100,
      Math.min(100_000_000_000, Math.round(Number(body.contractAmount) || 7500))
    );
    const strategy = sanitizeMove(body.strategy);
    const skills = sanitizeSkills(body.skills);
    const avatarSrc = sanitizeAvatarPath(body.avatarSrc);
    const excludeOpponentId = sanitizeUserText(body.excludeOpponentId, 64) || undefined;

    if (telegramId > 0) {
      dbEngine.recordMatchmakingPresence({
        telegramId,
        nameFa,
        handle,
        level,
        avatarSrc,
        strategy,
        skills,
      });
    }

    const ticketId = `t_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const result = dbEngine.startOrPairMatchmakingTicket({
      ticketId,
      telegramId,
      playerId,
      nameFa,
      handle,
      level,
      tierId,
      contractAmount,
      strategy,
      skills,
      avatarSrc,
      excludeOpponentId,
    });

    res.json({
      ticketId: result.ticketId,
      targetDurationMs: result.targetDurationMs,
      createdAt: result.createdAt,
      dbPlayersCount: dbEngine.getTelemetryCounts().totalIndexedPlayers,
    });
  });

  // 2. Poll Matchmaking Status (Cluster-Shared SQLite Queue — Zero Cross-Worker 404s)
  app.get('/api/negotiations/matchmake/status', (req, res) => {
    const ticketId = sanitizeUserText(req.query.ticketId, 64);
    const poll = dbEngine.pollMatchmakingTicketStatus(ticketId);

    if (!poll.found) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }

    if (poll.status === 'matched' && poll.opponent) {
      res.json({
        status: 'matched',
        elapsedMs: poll.elapsedMs,
        targetDurationMs: poll.targetDurationMs,
        opponent: poll.opponent,
      });
      return;
    }

    res.json({
      status: 'searching',
      elapsedMs: poll.elapsedMs,
      targetDurationMs: poll.targetDurationMs,
    });
  });

  // 3. Cancel Search
  app.post('/api/negotiations/matchmake/cancel', (req, res) => {
    const ticketId = sanitizeUserText(req.body?.ticketId, 64);
    if (ticketId) dbEngine.cancelMatchmakingTicket(ticketId);
    res.json({ ok: true });
  });

  // 3B. Record Completed PvP Negotiation Battle Result
  app.post('/api/negotiations/result', (req, res) => {
    const body = req.body || {};
    const auth = resolveAuthorizedUserFromRequest(req, body.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const telegramId = auth.telegramId;
    const playerId = sanitizePlayerId(body.playerId || (telegramId ? `tg_${telegramId}` : ''));
    const won = Boolean(body.won);
    const netCheeseDelta = Math.max(
      -100_000_000,
      Math.min(100_000_000, Math.round(Number(body.netCheeseDelta) || 0))
    );
    const xpGained = Math.max(0, Math.min(5000, Math.round(Number(body.xpGained) || 25)));
    const level = Math.max(1, Math.min(10, Math.round(Number(body.level) || 1)));

    if (telegramId > 0) {
      dbEngine.recordNegotiationBattleResult({
        telegramId,
        won,
        netCheeseDelta,
        xpGained,
        level,
      });
    }

    res.json({
      ok: true,
      playerId,
      won,
      xpGained,
      netCheeseDelta,
    });
  });

  // 4. Get Database Players (SQL Indexed Pagination + Projection)
  app.get('/api/negotiations/players', (req, res) => {
    const levelFilter = req.query.level !== undefined ? Number(req.query.level) : null;
    const rawLimit = req.query.limit !== undefined ? Number(req.query.limit) : 50;
    const limit = Math.max(1, Math.min(200, Number.isNaN(rawLimit) ? 50 : Math.floor(rawLimit)));
    const rawPage = req.query.page !== undefined ? Number(req.query.page) : 1;
    const page = Math.max(1, Number.isNaN(rawPage) ? 1 : Math.floor(rawPage));

    const { players: sliced, total } = dbEngine.getPaginatedNegotiationPlayers({
      levelFilter,
      page,
      limit,
    });
    const totalPages = Math.max(1, Math.ceil(total / limit));

    const fieldsParam = typeof req.query.fields === 'string' ? req.query.fields.trim() : '';
    const ALLOWED_PROJECTION_FIELDS = new Set([
      'id',
      'nameFa',
      'handle',
      'level',
      'avatarSrc',
      'preferredStrategies',
      'skills',
      'wins',
      'xp',
      'totalWon',
      'lastActiveAt',
    ]);
    const requestedFields = fieldsParam
      ? fieldsParam
          .split(',')
          .map((f) => f.trim())
          .filter((f) => ALLOWED_PROJECTION_FIELDS.has(f))
      : [];

    const players =
      requestedFields.length > 0
        ? sliced.map((record) => {
            const projected: Record<string, unknown> = {};
            for (const key of requestedFields) {
              if (key in record) {
                projected[key] = record[key as keyof DatabasePlayerRecord];
              }
            }
            return projected;
          })
        : sliced;

    res.json({
      players,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
      },
    });
  });

  // 5 & 6. Real Telegram Channel Profile & Avatar Proxy with SSRF Protection
  app.get('/api/telegram/channel-profile', async (req, res) => {
    const rawHandle = sanitizeUserText(req.query.handle, 64);
    const info = await fetchTelegramChannelInfo(rawHandle);
    res.json({
      slug: info.slug,
      handle: info.handle,
      channelUrl: info.channelUrl,
      title: info.title,
      description: info.description,
      subscribersCount: info.subscribersCount,
      isVerified: info.isVerified,
      avatarUrl: `/api/telegram/channel-avatar?handle=${encodeURIComponent(info.slug)}`,
      hasRealTelegramPhoto: Boolean(info.cdnImageUrl),
    });
  });

  app.get('/api/telegram/channel-avatar', async (req, res) => {
    const rawHandle = sanitizeUserText(req.query.handle, 64);
    const info = await fetchTelegramChannelInfo(rawHandle);
    const key = info.slug.toLowerCase();

    const cachedImg = telegramImageBytesCache.get(key);
    if (cachedImg) {
      res.setHeader('Content-Type', cachedImg.contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('Content-Security-Policy', "default-src 'none'");
      res.send(cachedImg.buffer);
      return;
    }

    if (info.cdnImageUrl && isSafeTelegramCdnUrl(info.cdnImageUrl)) {
      let inFlightAvatar = inFlightAvatarImageRequests.get(key);
      if (!inFlightAvatar) {
        const cdnUrl = info.cdnImageUrl;
        inFlightAvatar = (async () => {
          try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 6000);
            const imgResp = await fetch(cdnUrl, {
              headers: { 'User-Agent': 'Mozilla/5.0' },
              redirect: 'manual',
              signal: controller.signal,
            });
            clearTimeout(timer);
            if (imgResp.ok) {
              const contentType = (imgResp.headers.get('content-type') || '').toLowerCase();
              if (
                contentType.startsWith('image/jpeg') ||
                contentType.startsWith('image/png') ||
                contentType.startsWith('image/webp')
              ) {
                const arrBuf = await imgResp.arrayBuffer();
                if (arrBuf.byteLength > 0 && arrBuf.byteLength <= 2 * 1024 * 1024) {
                  const buffer = Buffer.from(arrBuf);
                  const entry = { buffer, contentType };
                  setBoundedMapEntry(
                    telegramImageBytesCache,
                    key,
                    entry,
                    MAX_AVATAR_BYTES_CACHE_ENTRIES
                  );
                  return entry;
                }
              }
            }
          } catch {
            // Fallback below
          }
          return null;
        })();
        inFlightAvatarImageRequests.set(key, inFlightAvatar);
      }

      try {
        const resolvedImg = await inFlightAvatar;
        if (resolvedImg) {
          res.setHeader('Content-Type', resolvedImg.contentType);
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.setHeader('Content-Security-Policy', "default-src 'none'");
          res.send(resolvedImg.buffer);
          return;
        }
      } finally {
        inFlightAvatarImageRequests.delete(key);
      }
    }

    const svg = buildTelegramInitialsAvatarSvg(info.title, info.slug);
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
    res.send(svg);
  });

  // 6B. Telemetry Summary Endpoint
  app.get('/api/telemetry/summary', (_req, res) => {
    const mem = process.memoryUsage();
    const counts = dbEngine.getTelemetryCounts();
    res.json({
      status: 'ok',
      engine: 'sqlite_wal_write_coalesced',
      workerPid: process.pid,
      uptimeSec: Math.round(process.uptime()),
      memoryMB: {
        rss: Number((mem.rss / (1024 * 1024)).toFixed(2)),
        heapUsed: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
        heapTotal: Number((mem.heapTotal / (1024 * 1024)).toFixed(2)),
      },
      database: counts,
      caches: {
        telegramChannelsCached: telegramChannelCache.size,
        telegramAvatarsCached: telegramImageBytesCache.size,
        activeMatchmakingTickets: dbEngine.getActiveMatchmakingTicketsCount(),
      },
    });
  });

  // 7 & 8. Master Bot Owner Status & Scrypt Two-Factor Authentication
  app.get('/api/owner/status', (req, res) => {
    const rawOwnerEnv = String(
      process.env.OWNER || process.env.VITE_OWNER || process.env.VITE_OWNER_TELEGRAM_ID || ''
    ).trim();
    const allowedList = rawOwnerEnv
      .split(',')
      .map((s) => s.trim().replace(/^@/, '').toLowerCase())
      .filter(Boolean);

    const queryUser = sanitizeUserText(req.query.username, 64).replace(/^@/, '').toLowerCase();
    const queryId = sanitizeUserText(req.query.telegramId, 32).replace(/[^\d]/g, '');

    const isOwner =
      allowedList.length > 0 &&
      ((Boolean(queryUser) && allowedList.includes(queryUser)) ||
        (Boolean(queryId) && allowedList.includes(queryId)));

    res.json({
      isOwner,
      sessionVerified: isRequestAdminAuthorized(req),
    });
  });

  app.post('/api/owner/verify-password', (req, res) => {
    const clientIp = getClientIp(req);
    const rateCheck = ownerAuthRateLimiter.check(clientIp);
    res.setHeader('X-RateLimit-Remaining', String(rateCheck.remaining));

    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
      res.status(429).json({
        ok: false,
        errorFa: `تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً ${rateCheck.retryAfterSec} ثانیه دیگر تلاش کنید.`,
        retryAfterSec: rateCheck.retryAfterSec,
      });
      return;
    }

    if (!ACTIVE_OWNER_PASSWORD_SCRYPT_HASH) {
      res.status(503).json({
        ok: false,
        errorFa:
          'متغیر امنیتی OWNER_PASSWORD یا OWNER_PASSWORD_HASH روی سرور پروداکشن تنظیم نشده است.',
      });
      return;
    }

    const rawOwnerEnv = String(
      process.env.OWNER || process.env.VITE_OWNER || process.env.VITE_OWNER_TELEGRAM_ID || ''
    ).trim();
    const allowedList = rawOwnerEnv
      .split(',')
      .map((s) => s.trim().replace(/^@/, '').toLowerCase())
      .filter(Boolean);
    const allowedNumericIds = allowedList.filter((item) => /^\d+$/.test(item));

    const providedTelegramId = sanitizeUserText(req.body?.telegramId, 32).replace(/[^\d]/g, '');
    const verifiedSessionTid = getVerifiedTelegramUserIdFromRequest(req);
    if (
      verifiedSessionTid !== null &&
      providedTelegramId &&
      String(verifiedSessionTid) !== providedTelegramId
    ) {
      res.status(403).json({
        ok: false,
        errorFa: 'آیدی عددی ارسالی با نشست تلگرام مطابقت ندارد! دسترسی مسدود شد.',
      });
      return;
    }
    const effectiveOwnerTid = providedTelegramId || (verifiedSessionTid ? String(verifiedSessionTid) : '');
    if (
      allowedNumericIds.length > 0 &&
      (!effectiveOwnerTid || !allowedNumericIds.includes(effectiveOwnerTid))
    ) {
      res.status(403).json({
        ok: false,
        errorFa: 'آیدی عددی تلگرام شما با آیدی عددی صاحب بات مطابقت ندارد! دسترسی مسدود شد.',
      });
      return;
    }

    const provided = String(req.body?.password || '').trim();
    if (verifyPasswordScrypt(provided, ACTIVE_OWNER_PASSWORD_SCRYPT_HASH)) {
      const adminToken = issueSignedAdminToken(3600);
      const isProd = process.env.NODE_ENV === 'production';
      const secureFlag = isProd ? '; Secure; SameSite=None' : '; SameSite=Lax';
      res.append(
        'Set-Cookie',
        `rr_admin_session=${adminToken}; Path=/; HttpOnly; Max-Age=3600${secureFlag}`
      );
      res.json({
        ok: true,
        adminToken,
        verifiedNumericId: providedTelegramId || allowedNumericIds[0] || '',
      });
      return;
    }

    res.status(401).json({
      ok: false,
      errorFa: 'رمز امنیتی صاحب کل بات نادرست است.',
    });
  });

  // 9. Custom Photo-to-Mouse 3D Caricature Endpoint
  const STATIC_MOUSE_AVATAR_SYSTEM_PROMPT =
    'You are an institutional 3D character artist for RatsRace. Transform the person in the input photo into a full-body 3D Pixar-style anthropomorphic Mouse caricature character on a solid pure white (#FFFFFF) studio background. Preserve hair, eyeglasses, beard, and facial expression while adding 3D pink-lined mouse ears, cute mouse nose and whiskers, and a mouse tail.';
  const avatarPromptResponseCache = new Map<
    string,
    { generatedImageDataUrl: string; poseId: string; cachedAt: number }
  >();

  app.post(
    ['/api/avatar/generate-mouse-skin', '/api/avatar/generate-custom-rat'],
    async (req, res) => {
      const clientIp = getClientIp(req);
      const rateCheck = avatarGenRateLimiter.check(clientIp);
      if (!rateCheck.allowed) {
        res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
        res.status(429).json({
          ok: false,
          errorFa: 'تعداد درخواست‌های ساخت کاراکتر بیش از حد مجاز است. کمی صبر کنید.',
        });
        return;
      }

      const { photoDataUrl, prompt, poseId } = req.body || {};
      const safePoseId = sanitizeUserText(poseId, 48) || 'pose_bodybuilder_flex';

      const binaryInspection = inspectImageDataUrlBinary(photoDataUrl, 4 * 1024 * 1024);
      if (!binaryInspection.valid) {
        res.status(400).json({
          ok: false,
          errorFa: 'فرمت باینری تصویر نامعتبر است (فقط PNG، JPEG یا WEBP معتبر مجاز است).',
          reason: binaryInspection.reason,
        });
        return;
      }

      const safeDynamicPrompt = sanitizeUserText(prompt, 600) || `Pose: ${safePoseId}`;
      const promptCacheKey = crypto
        .createHash('sha256')
        .update(
          `${STATIC_MOUSE_AVATAR_SYSTEM_PROMPT}|${safePoseId}|${safeDynamicPrompt}|${String(
            photoDataUrl
          ).slice(0, 512)}`
        )
        .digest('hex');

      const cachedAvatar = avatarPromptResponseCache.get(promptCacheKey);
      if (cachedAvatar) {
        res.setHeader('X-Prompt-Cache', 'HIT');
        res.json({
          ok: true,
          engine: 'gemini_3_1_flash_lite_image',
          poseId: cachedAvatar.poseId,
          generatedImageDataUrl: cachedAvatar.generatedImageDataUrl,
          promptCached: true,
          traitsSummaryFa:
            'رندر هوش مصنوعی کاراکتر موشی از حافظه کش پرامپت (Prompt Cache) بازیابی شد.',
        });
        return;
      }

      const apiKey = (process.env.GEMINI_API_KEY || '').trim();
      if (!apiKey) {
        res.json({
          ok: true,
          engine: 'rea_local_3d_morph',
          poseId: safePoseId,
          traitsSummaryFa: 'پردازش سه‌بعدی چهره در استودیوی RatsRace با موفقیت انجام شد.',
        });
        return;
      }

      try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({ apiKey });
        const base64Match = String(photoDataUrl).match(
          /^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i
        );

        if (base64Match) {
          const mimeType = binaryInspection.detectedMime || 'image/jpeg';
          const base64Data = base64Match[2];

          const response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite-image',
            config: {
              systemInstruction: STATIC_MOUSE_AVATAR_SYSTEM_PROMPT,
            },
            contents: {
              parts: [
                {
                  text: `${STATIC_MOUSE_AVATAR_SYSTEM_PROMPT}\n\nPose & Style Directives: ${safeDynamicPrompt}`,
                },
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          });

          const parts = response.candidates?.[0]?.content?.parts || [];
          for (const part of parts) {
            if (part.inlineData?.data) {
              const outMime = part.inlineData.mimeType || 'image/png';
              const generatedImageDataUrl = `data:${outMime};base64,${part.inlineData.data}`;
              setBoundedMapEntry(
                avatarPromptResponseCache,
                promptCacheKey,
                { generatedImageDataUrl, poseId: safePoseId, cachedAt: Date.now() },
                150
              );
              res.setHeader('X-Prompt-Cache', 'MISS');
              res.json({
                ok: true,
                engine: 'gemini_3_1_flash_lite_image',
                poseId: safePoseId,
                generatedImageDataUrl,
                promptCached: false,
                traitsSummaryFa: 'رندر هوش مصنوعی کاراکتر موشی با حفظ دقیق جزئیات چهره تکمیل شد.',
              });
              return;
            }
          }
        }
      } catch {
        // Fallback cleanly to client 3D compositor if API quota/network is unavailable
      }

      res.json({
        ok: true,
        engine: 'rea_local_3d_morph',
        poseId: safePoseId,
        traitsSummaryFa: 'ترکیب سه‌بعدی چهره و ژست موشی (RatsRace 3D Studio) با موفقیت انجام شد.',
      });
    }
  );

  // 10. High-Scale Batched Player Profile Sync Endpoint (Anti-Spoofing + Anti-Cheat Plausibility Bounds)
  app.post('/api/users/sync', (req, res) => {
    const body = req.body || {};
    const hasBotToken = Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim());
    const isProd = process.env.NODE_ENV === 'production';
    const verifiedTid = getVerifiedTelegramUserIdFromRequest(req);

    // In production when TELEGRAM_BOT_TOKEN is active, enforce verified identity if token present
    // and NEVER let Account A's stale client payload overwrite Account B's row!
    const requestedTid = Math.max(0, Math.floor(Number(body.telegramId) || 0));
    if (verifiedTid && requestedTid > 0 && requestedTid !== verifiedTid) {
      res.status(409).json({
        ok: false,
        code: 'ACCOUNT_MISMATCH',
        verifiedTelegramId: verifiedTid,
        error: 'Active Telegram account changed; reload account bucket before syncing.',
      });
      return;
    }
    const telegramId = verifiedTid || requestedTid;

    if (!telegramId) {
      res.status(400).json({ ok: false, error: 'Missing valid telegramId' });
      return;
    }

    if (isProd && hasBotToken && !verifiedTid && !isSyntheticGuestTelegramId(telegramId)) {
      res.status(401).json({
        ok: false,
        code: 'TELEGRAM_AUTH_REQUIRED',
        error: 'Verified Telegram WebApp session required in production.',
      });
      return;
    }

    const serverResetEpoch = dbEngine.getGlobalResetEpoch();
    const clientResetEpoch = Math.max(0, Math.floor(Number(body.resetEpoch) || 0));
    if (clientResetEpoch < serverResetEpoch) {
      res.status(409).json({
        ok: false,
        code: 'GLOBAL_RESET_REQUIRED',
        resetEpoch: serverResetEpoch,
        error: 'Global season reset occurred; clear stale local progress and start fresh.',
      });
      return;
    }

    const rawUsername =
      sanitizeUserText(body.username, 48).replace(/^@/, '') || `Trader_${telegramId}`;
    const username = `@${rawUsername}`;
    const displayName =
      sanitizeUserText(body.telegramDisplayName || body.displayName, 64) || rawUsername;
    const level = Math.max(1, Math.min(10, Math.floor(Number(body.characterLevel || body.level) || 1)));
    const rawBalanceCoins = Math.max(0, Math.floor(Number(body.balanceCheese ?? body.balanceCoins) || 0));
    const rawLifetimeCoins = Math.max(
      rawBalanceCoins,
      Math.floor(Number(body.lifetimeMinedCheese ?? body.lifetimeMinedCoins) || rawBalanceCoins)
    );
    const rawProfitPerHour = Math.max(0, Math.floor(Number(body.profitPerHour) || 0));
    const referralsCount = Math.max(0, Math.floor(Number(body.referralsCount) || 0));
    const clientStars = Math.max(0, Math.floor(Number(body.starsSpentTotal ?? body.starsSpent) || 0));
    const rawWallet = sanitizeUserText(body.walletAddress, 128).trim();
    const validatedWallet = rawWallet ? validateTonWalletAddress(rawWallet) : null;
    const requestedWalletAddress = validatedWallet?.valid
      ? validatedWallet.normalizedFriendly
      : null;

    const daysInBot = Math.max(1, Math.min(3650, Math.floor(Number(body.daysInBot) || 1)));
    const streakDay = Math.max(1, Math.min(3650, Math.floor(Number(body.streakDay) || 1)));
    const epicItemsCount = Math.max(0, Math.min(500, Math.floor(Number(body.epicItemsCount) || 0)));
    const premiumItemsCount = Math.max(
      0,
      Math.min(500, Math.floor(Number(body.premiumItemsCount) || 0))
    );
    const luckyBoxesOpened = Math.max(
      0,
      Math.floor(Number(body.luckyBoxesOpenedTotal ?? body.luckyBoxesOpened) || 0)
    );
    const clientOnchainTx = Math.max(
      0,
      Math.floor(Number(body.onchainCheckinsCount ?? body.onchainTxCount) || 0)
    );
    const estimatedAge = estimateTelegramAccountAge(telegramId);
    const accountAgeYears = Math.max(
      estimatedAge.years,
      Math.min(14, Math.floor(Number(body.accountAgeYears) || estimatedAge.years))
    );
    const teddyFriendsBought = Math.max(
      0,
      Math.min(50, Math.floor(Number(body.teddyFriendsBought) || 0))
    );
    const wins = Math.max(0, Math.floor(Number(body.negotiationWins ?? body.wins) || 0));
    const totalWon = Math.max(
      0,
      Math.floor(Number(body.negotiationTotalWonCheese ?? body.totalWon) || 0)
    );
    const xp = Math.max(0, Math.floor(Number(body.xp) || wins * 60 + level * 120));
    const avatarSrc = sanitizeAvatarPath(body.avatarSrc || `/assets/mice/mouse_lvl${level}.png`);
    const joinedCommunityId = sanitizeUserText(body.joinedCommunityId, 64) || null;

    // Sybil IP Cluster & Anti-Cheat Risk Scoring
    const clientIp = getClientIp(req);
    const ipSet = ipToTelegramIdsMap.get(clientIp) || new Set<number>();
    if (ipSet.size < 100) ipSet.add(telegramId);
    setBoundedMapEntry(ipToTelegramIdsMap, clientIp, ipSet, MAX_IP_CLUSTER_ENTRIES);

    const maxExpectedPphForLevel = Math.max(500_000, Math.pow(level, 3) * 15_000_000);
    const maxExpectedCoinsForTenure = Math.max(
      100_000_000,
      daysInBot * maxExpectedPphForLevel * 24
    );
    let computedRisk = 0;
    if (rawProfitPerHour > maxExpectedPphForLevel * 4) computedRisk = Math.max(computedRisk, 65);
    if (rawBalanceCoins > maxExpectedCoinsForTenure * 5) computedRisk = Math.max(computedRisk, 75);
    if (ipSet.size >= 8) computedRisk = Math.max(computedRisk, 55);

    const observedTapsPerSec = Math.min(
      50,
      Math.max(8, Math.floor(Number(body.maxTapsPerSecondObserved) || 8))
    );
    if (observedTapsPerSec >= 24) computedRisk = Math.max(computedRisk, 85);

    // Clamp impossible billionaire overflow attacks
    const safeBalanceCoins = Math.min(rawBalanceCoins, 500_000_000_000_000);
    const safeProfitPerHour = Math.min(rawProfitPerHour, 5_000_000_000_000);

    // Capture prior level BEFORE queueing sync so we can celebrate genuine level-ups via Bot DM
    const previousKnownLevel = dbEngine.getUserCurrentLevel(telegramId);

    // Queue into SQLite WAL 200ms write-coalescing batch buffer!
    dbEngine.queueUserSync({
      telegramId,
      username,
      displayName,
      level,
      balanceCoins: safeBalanceCoins,
      lifetimeMinedCoins: Math.min(rawLifetimeCoins, 500_000_000_000_000),
      profitPerHour: safeProfitPerHour,
      referralsCount,
      clientReportedStarsSpent: clientStars,
      allowUnverifiedStarsSync: !hasBotToken && !isProd,
      requestedWalletAddress,
      daysInBot,
      streakDay,
      epicItemsCount,
      premiumItemsCount,
      luckyBoxesOpened,
      clientReportedOnchainTxCount: clientOnchainTx,
      allowUnverifiedOnchainSync: !isProd,
      accountAgeYears,
      teddyFriendsBought,
      wins,
      totalWon,
      xp,
      avatarSrc,
      isPremium: Boolean(body.isTelegramPremium ?? body.isPremium),
      joinedCommunityId,
      antiCheatRiskDelta: computedRisk,
      maxTapsPerSecondObserved: observedTapsPerSec,
      ipClusterSize: ipSet.size,
      langCode: typeof body.lang === 'string' ? sanitizeUserText(body.lang, 12) : undefined,
      notificationsEnabled:
        typeof body.botNotificationsEnabled === 'boolean'
          ? body.botNotificationsEnabled
          : undefined,
    });

    // Save compact cloud progress snapshot for instant multi-account restore
    if (body.stateSnapshot && typeof body.stateSnapshot === 'object' && !Array.isArray(body.stateSnapshot)) {
      dbEngine.flushPendingSyncsNow();
      dbEngine.saveUserCloudState(telegramId, body.stateSnapshot as Record<string, unknown>);
    }

    // Celebrate player's own Level-Up in Bot PV (localized to their language, respects mute/block)
    if (
      previousKnownLevel !== null &&
      level > previousKnownLevel &&
      level >= 2 &&
      !isSyntheticGuestTelegramId(telegramId)
    ) {
      const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
      const playerProfile = dbEngine.getUserNotificationProfile(telegramId);
      if (
        botToken &&
        playerProfile &&
        playerProfile.notificationsEnabled &&
        playerProfile.botDmReachable
      ) {
        const appUrl = (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim();
        const cfg = dbEngine.getBotOwnerConfig();
        const congratsPayload = buildLocalizedLevelUpCongratsPayload({
          lang:
            typeof body.lang === 'string' && body.lang.trim()
              ? body.lang.trim()
              : playerProfile.langCode,
          displayName,
          newLevel: level,
          appUrl,
          botUsername: cfg.botUsername,
        });
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: telegramId,
            ...congratsPayload,
          }),
        })
          .then((r) => {
            if (r.status === 403) dbEngine.markBotDmReachable(telegramId, false);
          })
          .catch(() => {});
      }
    }

    // Credit inviter if this invitee reached a higher level and send localized DM notification
    const levelUpRefEvent = dbEngine.syncInviteeLevelUpBonus({
      inviteeId: telegramId,
      newLevel: level,
      inviteeName: displayName,
    });
    if (levelUpRefEvent) {
      const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
      const inviterProfile = dbEngine.getUserNotificationProfile(levelUpRefEvent.inviterId);
      if (
        botToken &&
        inviterProfile &&
        inviterProfile.notificationsEnabled &&
        inviterProfile.botDmReachable &&
        !isSyntheticGuestTelegramId(levelUpRefEvent.inviterId)
      ) {
        const appUrl = (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim();
        const cfg = dbEngine.getBotOwnerConfig();
        const lvPayload = buildLocalizedReferralLevelUpPayload({
          inviterLang: inviterProfile.langCode,
          friendName: levelUpRefEvent.inviteeName,
          newLevel: levelUpRefEvent.newLevel,
          bonusCoins: levelUpRefEvent.bonusCoins,
          appUrl,
          botUsername: cfg.botUsername,
        });
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: levelUpRefEvent.inviterId,
            ...lvPayload,
          }),
        })
          .then((r) => {
            if (r.status === 403) dbEngine.markBotDmReachable(levelUpRefEvent.inviterId, false);
          })
          .catch(() => {});
      }
    }

    res.json({
      ok: true,
      queued: true,
      accountAge: estimatedAge,
      referrals: dbEngine.getReferrals(telegramId),
      botOwnerConfig: dbEngine.getBotOwnerConfig(),
    });
  });

  // 10B. Player Bot PV Notifications Preference Toggle
  app.post('/api/users/notifications-preference', (req, res) => {
    const auth = resolveAuthorizedUserFromRequest(req, req.body?.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const telegramId = auth.telegramId;
    if (!telegramId) {
      res.status(400).json({ ok: false, error: 'Missing valid telegramId' });
      return;
    }
    const enabled = Boolean(req.body?.enabled);
    const result = dbEngine.setUserNotificationsPreference(telegramId, enabled);
    res.json({ ok: result.ok, enabled: result.enabled });
  });

  // 10C. Owner Bot PV Retention Stats & Live Test-Send Endpoints
  app.get('/api/owner/retention/stats', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    res.json({
      ok: true,
      botTokenConfigured: Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim()),
      stats: dbEngine.getRetentionStatsSummary(),
      stages: RETENTION_STAGES,
    });
  });

  app.post('/api/owner/retention/test-send', async (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'ابتدا وارد پنل صاحب بات شوید.',
      });
      return;
    }

    const body = req.body || {};
    const targetChatId = Math.max(0, Math.floor(Number(body.telegramId) || 0));
    const rawStageId = sanitizeUserText(body.stageId, 24) as RetentionStageId;
    const validStage =
      RETENTION_STAGES.find((s) => s.id === rawStageId) || RETENTION_STAGES[1];
    const previewLang = sanitizeUserText(body.lang, 12) || 'fa';
    const cfg = dbEngine.getBotOwnerConfig();
    const publicAppUrl = (
      process.env.PUBLIC_APP_URL ||
      process.env.APP_URL ||
      ''
    ).trim();

    const storedTarget = targetChatId ? dbEngine.getUserByTelegramId(targetChatId) : null;
    const msgPayload = buildRetentionTelegramMessagePayload({
      player: {
        telegramId: targetChatId || 1,
        displayName: storedTarget?.displayName || sanitizeUserText(body.displayName, 48) || 'Racer',
        username: storedTarget?.username || '',
        lang: previewLang,
        level: storedTarget?.level || 6,
        profitPerHour: storedTarget?.profitPerHour || 285_000,
        balanceCoins: storedTarget?.balanceCoins || 8_400_000,
        streakDay: storedTarget?.streakDay || 7,
      },
      stageId: validStage.id,
      appUrl: publicAppUrl,
      officialChannelHandle: cfg.officialChannelHandle,
      botUsername: cfg.botUsername,
    });

    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    if (!botToken || !targetChatId || isSyntheticGuestTelegramId(targetChatId)) {
      res.json({
        ok: true,
        sentToTelegram: false,
        mode: !botToken ? 'preview_no_bot_token' : 'preview_synthetic_guest_id',
        stageId: validStage.id,
        previewHtml: msgPayload.text,
      });
      return;
    }

    try {
      const tgResp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: targetChatId,
          ...msgPayload,
        }),
      });
      const tgJson = (await tgResp.json().catch(() => null)) as {
        ok?: boolean;
        description?: string;
      } | null;

      if (!tgResp.ok || !tgJson?.ok) {
        res.status(400).json({
          ok: false,
          sentToTelegram: false,
          previewHtml: msgPayload.text,
          errorFa:
            tgJson?.description ||
            'ارسال به تلگرام موفق نبود (مطمئن شوید ابتدا ربات را /start کرده‌اید).',
        });
        return;
      }

      res.json({
        ok: true,
        sentToTelegram: true,
        stageId: validStage.id,
        previewHtml: msgPayload.text,
      });
    } catch {
      res.status(502).json({
        ok: false,
        sentToTelegram: false,
        previewHtml: msgPayload.text,
        errorFa: 'خطا در ارتباط با API تلگرام.',
      });
    }
  });

  // 10D. Real Owner Telegram Bot DM Broadcast (Rate-Limited, Localized Header & 1-Tap Mute)
  app.post('/api/owner/broadcast', async (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'ابتدا وارد پنل صاحب بات شوید.',
      });
      return;
    }

    const body = req.body || {};
    const rawMessage = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';
    const bonusCoins = Math.max(0, Math.min(500_000_000, Math.floor(Number(body.bonusCoins) || 0)));
    if (!rawMessage) {
      res.status(400).json({ ok: false, errorFa: 'متن پیام همگانی نمی‌تواند خالی باشد.' });
      return;
    }

    const targets = dbEngine.getReachableUsersForBroadcast(2000);
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    if (!botToken) {
      res.json({
        ok: true,
        botTokenConfigured: false,
        sentCount: 0,
        failedCount: 0,
        totalTargets: targets.length,
      });
      return;
    }

    const cfg = dbEngine.getBotOwnerConfig();
    const publicAppUrl = (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim();
    let sentCount = 0;
    let failedCount = 0;

    for (const target of targets) {
      const payload = buildLocalizedOwnerBroadcastPayload({
        lang: target.langCode,
        message: rawMessage,
        bonusCoins,
        appUrl: publicAppUrl,
        botUsername: cfg.botUsername,
      });

      try {
        let resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: target.telegramId, ...payload }),
        });

        if (resp.status === 429) {
          const errJson = (await resp.json().catch(() => null)) as {
            parameters?: { retry_after?: number };
          } | null;
          const retryMs = Math.min(10_000, Math.max(1500, (Number(errJson?.parameters?.retry_after) || 2) * 1000));
          await new Promise((r) => setTimeout(r, retryMs));
          resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: target.telegramId, ...payload }),
          });
        }

        if (resp.ok) {
          sentCount += 1;
          if (bonusCoins > 0) {
            dbEngine.creditBroadcastBonusToUser(target.telegramId, bonusCoins);
          }
        } else {
          failedCount += 1;
          if (resp.status === 403 || resp.status === 400) {
            dbEngine.markBotDmReachable(target.telegramId, false);
          }
        }
      } catch {
        failedCount += 1;
      }

      // Safe ~22 msg/sec pacing under Telegram's 30 msg/sec global broadcast cap
      await new Promise((r) => setTimeout(r, 45));
    }

    res.json({
      ok: true,
      botTokenConfigured: true,
      sentCount,
      failedCount,
      totalTargets: targets.length,
    });
  });

  // 10E. 100M+ Scale Cluster-Shared Broadcast Queue (Segmented + Test Preview + Pause/Resume/Cancel)
  const sanitizeCampaignForResponse = (
    c: ReturnType<typeof dbEngine.getBroadcastCampaign>
  ) => {
    if (!c) return null;
    const { targets: _t, cursorIndex: _ci, activeWorkerLockUntilMs: _l, ...pub } = c;
    return pub;
  };

  app.get('/api/owner/broadcast/status', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    res.json({
      ok: true,
      campaign: sanitizeCampaignForResponse(dbEngine.getBroadcastCampaign()),
      botTokenConfigured: Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim()),
    });
  });

  app.post('/api/owner/broadcast/test', async (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 2000) : '';
    const bonusCoins = Math.max(0, Math.min(500_000_000, Math.floor(Number(req.body?.bonusCoins) || 0)));
    const langCode = sanitizeUserText(req.body?.lang || 'fa', 10) || 'fa';
    const ownerTid =
      Number(sanitizeUserText(req.body?.telegramId, 32).replace(/[^\d]/g, '') || '0') ||
      getPrimaryNumericOwnerId() ||
      0;

    if (!rawMessage) {
      res.status(400).json({ ok: false, errorFa: 'متن پیام برای تست خالی است.' });
      return;
    }
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    if (!botToken || !ownerTid) {
      res.status(400).json({ ok: false, errorFa: 'توکن بات یا آیدی عددی مالک در سرور تنظیم نشده است.' });
      return;
    }
    const cfg = dbEngine.getBotOwnerConfig();
    const publicAppUrl = (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim();
    const payload = buildLocalizedOwnerBroadcastPayload({
      lang: langCode,
      message: `[پیش‌نمایش تست]\n${rawMessage}`,
      bonusCoins,
      appUrl: publicAppUrl,
      botUsername: cfg.botUsername,
    });
    try {
      const resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: ownerTid, ...payload }),
      });
      if (!resp.ok) {
        res.status(400).json({ ok: false, errorFa: 'ارسال نشد؛ ابتدا ربات را در پی‌وی تلگرام /start کنید.' });
        return;
      }
      if (bonusCoins > 0) {
        dbEngine.creditBroadcastBonusToUser(ownerTid, bonusCoins);
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, errorFa: 'خطا در اتصال به API تلگرام.' });
    }
  });

  app.post('/api/owner/broadcast/start', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const existingCampaign = dbEngine.getBroadcastCampaign();
    if (existingCampaign && existingCampaign.status === 'running') {
      res.status(409).json({
        ok: false,
        errorFa: 'یک کمپین همگانی همین الان در حال ارسال است؛ ابتدا آن را متوقف یا لغو کنید.',
        campaign: sanitizeCampaignForResponse(existingCampaign),
      });
      return;
    }
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 2000) : '';
    const bonusCoins = Math.max(0, Math.min(500_000_000, Math.floor(Number(req.body?.bonusCoins) || 0)));
    const rawSeg = String(req.body?.segment || 'all');
    const segment: BroadcastAudienceSegment =
      rawSeg === 'inactive_3d' || rawSeg === 'wallet_connected' || rawSeg === 'lang' ? rawSeg : 'all';
    const targetLang = segment === 'lang' ? sanitizeUserText(req.body?.targetLang || 'fa', 10) : undefined;

    if (!rawMessage) {
      res.status(400).json({ ok: false, errorFa: 'متن پیام همگانی نمی‌تواند خالی باشد.' });
      return;
    }

    const targets = dbEngine.getSegmentedBroadcastTargets({
      segment,
      targetLang,
      limit: 50_000,
    });

    const now = Date.now();
    const nextCampaign = {
      id: `bcast_${now}`,
      status: (targets.length > 0 ? 'running' : 'completed') as 'running' | 'completed',
      segment,
      targetLang,
      message: rawMessage,
      bonusCoins,
      totalTargets: targets.length,
      sentCount: 0,
      failedCount: 0,
      startedAtMs: now,
      updatedAtMs: now,
      cursorIndex: 0,
      targets,
    };
    dbEngine.saveBroadcastCampaign(nextCampaign);

    const segLabel =
      segment === 'all'
        ? 'همه کاربران'
        : segment === 'inactive_3d'
          ? 'غیرفعال +۳ روز'
          : segment === 'wallet_connected'
            ? 'کیف‌پول متصل'
            : `زبان ${targetLang}`;

    dbEngine.recordAuditLog(
      'Owner',
      'BROADCAST_START',
      `شروع کمپین (${segLabel} · ${targets.length} مخاطب): ${rawMessage.slice(0, 80)}`
    );
    notifyOwnerSecurityAlert('شروع پیام همگانی', `بخش: ${segLabel}\nتعداد مخاطب: ${targets.length}`);

    if (targets.length > 0) {
      void pumpBroadcastQueueWorker();
    }

    res.json({
      ok: true,
      campaign: sanitizeCampaignForResponse(nextCampaign),
      botTokenConfigured: Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim()),
    });
  });

  app.post('/api/owner/broadcast/control', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const action = String(req.body?.action || '');
    const currentCampaign = dbEngine.getBroadcastCampaign();
    if (!currentCampaign) {
      res.status(404).json({ ok: false, errorFa: 'کمپین فعالی وجود ندارد.' });
      return;
    }
    if (action === 'pause' && currentCampaign.status === 'running') {
      currentCampaign.status = 'paused';
      currentCampaign.updatedAtMs = Date.now();
      dbEngine.saveBroadcastCampaign(currentCampaign);
      dbEngine.recordAuditLog('Owner', 'BROADCAST_PAUSE', `توقف موقت در ${currentCampaign.sentCount}/${currentCampaign.totalTargets}`);
    } else if (action === 'resume' && currentCampaign.status === 'paused') {
      currentCampaign.status = 'running';
      currentCampaign.updatedAtMs = Date.now();
      dbEngine.saveBroadcastCampaign(currentCampaign);
      dbEngine.recordAuditLog('Owner', 'BROADCAST_RESUME', `ادامه ارسال از ${currentCampaign.sentCount}/${currentCampaign.totalTargets}`);
      void pumpBroadcastQueueWorker();
    } else if (action === 'cancel') {
      currentCampaign.status = 'cancelled';
      currentCampaign.updatedAtMs = Date.now();
      currentCampaign.targets = [];
      dbEngine.saveBroadcastCampaign(currentCampaign);
      dbEngine.recordAuditLog('Owner', 'BROADCAST_CANCEL', `لغو اضطراری در ${currentCampaign.sentCount}/${currentCampaign.totalTargets}`);
    }
    res.json({ ok: true, campaign: sanitizeCampaignForResponse(currentCampaign) });
  });

  // 10F. LiveOps Pulse Telemetry, Anti-Sybil Bulk Action, Server Snapshot & Server-Authoritative Promos
  app.get('/api/owner/telemetry', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const mem = process.memoryUsage();
    const samples = serverHealthMetrics.latencyRingMs;
    const avgLatencyMs =
      samples.length > 0
        ? Number((samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(1))
        : 0;
    const errorRatePct =
      serverHealthMetrics.totalApiRequests > 0
        ? Number(
            ((serverHealthMetrics.error5xxCount / serverHealthMetrics.totalApiRequests) * 100).toFixed(2)
          )
        : 0;

    res.json({
      ok: true,
      pulse: dbEngine.getLivePulseStats(),
      serverHealth: {
        uptimeSec: Math.round(process.uptime()),
        rssMb: Math.round(mem.rss / (1024 * 1024)),
        avgLatencyMs,
        errorRatePct,
        totalApiRequests: serverHealthMetrics.totalApiRequests,
        botTokenConfigured: Boolean((process.env.TELEGRAM_BOT_TOKEN || '').trim()),
        treasuryWalletLocked: Boolean((process.env.TON_TREASURY_WALLET || '').trim()),
      },
      retention: dbEngine.getRetentionStatsSummary(),
      broadcast: sanitizeCampaignForResponse(dbEngine.getBroadcastCampaign()),
      latestSnapshot: dbEngine.getLatestSnapshotManifest(),
      auditLogs: dbEngine.getRecentAuditLogs(30),
    });
  });

  app.post('/api/owner/anti-sybil/bulk-action', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const action = req.body?.action === 'ban' ? 'ban' : 'shadow_ban';
    const minRiskScore = Math.max(50, Math.min(99, Math.floor(Number(req.body?.minRiskScore) || 70)));
    const result = dbEngine.bulkAntiSybilAction({ minRiskScore, action });
    dbEngine.recordAuditLog(
      'Owner',
      'BULK_ANTI_SYBIL',
      `${action === 'ban' ? 'مسدودسازی' : 'Shadow-Ban'} گروهی ریسک >= ${minRiskScore}: ${result.affectedCount} اکانت`
    );
    notifyOwnerSecurityAlert(
      'عملیات گروهی ضدسیبیل',
      `نوع: ${action}\nآستانه ریسک: ${minRiskScore}+\nتعداد اکانت‌های اعمال‌شده: ${result.affectedCount}`
    );
    res.json({ ok: true, affectedCount: result.affectedCount, pulse: dbEngine.getLivePulseStats() });
  });

  app.post('/api/owner/snapshot/run', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const manifest = dbEngine.runServerSnapshotJob();
    dbEngine.recordAuditLog(
      'Owner',
      'SNAPSHOT_RUN',
      `اسنپ‌شات سرور ثبت شد: ${manifest.eligibleUsers} واجد شرایط / ${manifest.disqualifiedOrRiskyUsers} حذف‌شده`
    );
    notifyOwnerSecurityAlert(
      'اسنپ‌شات رسمی سرور اجرا شد',
      `واجد شرایط: ${manifest.eligibleUsers}\nکیف‌پول متصل: ${manifest.walletsConnected}\nSHA256: ${manifest.integrityHashSha256.slice(0, 16)}...`
    );
    res.json({ ok: true, manifest });
  });

  app.get('/api/owner/promos', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    res.json({ ok: true, promoCodes: dbEngine.getPromoCodes() });
  });

  app.post('/api/owner/promos', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const code = sanitizeUserText(req.body?.code, 32)
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    if (code.length < 3) {
      res.status(400).json({ ok: false, errorFa: 'کد باید حداقل ۳ کاراکتر انگلیسی/عددی باشد.' });
      return;
    }
    const rewardCoins = Math.max(10_000, Math.min(500_000_000, Math.floor(Number(req.body?.rewardCoins) || 500_000)));
    const maxUses = Math.max(1, Math.min(50_000_000, Math.floor(Number(req.body?.maxUses) || 1000)));
    const promoCodes = dbEngine.upsertPromoCode({
      id: `promo_${Date.now()}`,
      code,
      rewardCoins,
      maxUses,
      usedCount: 0,
      isActive: true,
      createdAtIso: new Date().toISOString().slice(0, 10),
    });
    dbEngine.recordAuditLog('Owner', 'PROMO_CREATE', `ساخت پروموکد ${code} (+${rewardCoins.toLocaleString('en-US')} · سقف ${maxUses})`);
    res.json({ ok: true, promoCodes });
  });

  app.post('/api/owner/promos/delete', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const code = sanitizeUserText(req.body?.code, 32).toUpperCase();
    const promoCodes = dbEngine.deletePromoCode(code);
    dbEngine.recordAuditLog('Owner', 'PROMO_DELETE', `حذف پروموکد ${code}`);
    res.json({ ok: true, promoCodes });
  });

  app.post('/api/quests/sponsor-complete', (req, res) => {
    const auth = resolveAuthorizedUserFromRequest(req, req.body?.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const questId = sanitizeUserText(req.body?.questId, 80);
    if (!questId) {
      res.status(400).json({ ok: false });
      return;
    }
    const result = dbEngine.incrementSponsorQuestCompletion(questId, auth.telegramId || undefined);
    res.json({
      ok: result.ok,
      duplicate: Boolean(result.duplicate),
      quest: result.quest,
      capReached: result.capReached,
    });
  });

  // 11. Referrals List, Claim & Registration
  app.get('/api/referrals', (req, res) => {
    const verifiedTid = getVerifiedTelegramUserIdFromRequest(req);
    const queryTid = Number(
      sanitizeUserText(req.query.telegramId, 32).replace(/[^\d]/g, '') || '0'
    );
    const telegramId = verifiedTid || queryTid;
    const list = telegramId > 0 ? dbEngine.getReferrals(telegramId) : [];
    res.json({
      ok: true,
      referrals: list,
      totalCount: list.length,
    });
  });

  app.post('/api/referrals/claim', (req, res) => {
    const auth = resolveAuthorizedUserFromRequest(req, req.body?.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa, claimedAmount: 0, referrals: [] });
      return;
    }
    const telegramId = auth.telegramId;
    const friendId = sanitizeUserText(req.body?.friendId, 64);
    if (!telegramId || !friendId) {
      res.status(400).json({ ok: false, claimedAmount: 0, referrals: [] });
      return;
    }
    const result = dbEngine.claimReferralBonus(telegramId, friendId);
    res.json({
      ok: true,
      claimedAmount: result.claimedAmount,
      referrals: result.referrals,
    });
  });

  app.post('/api/referrals/claim-all', (req, res) => {
    const auth = resolveAuthorizedUserFromRequest(req, req.body?.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa, claimedAmount: 0, referrals: [] });
      return;
    }
    const telegramId = auth.telegramId;
    if (!telegramId) {
      res.status(400).json({ ok: false, claimedAmount: 0, claimedCount: 0, referrals: [] });
      return;
    }
    const result = dbEngine.claimAllReferralBonuses(telegramId);
    res.json({
      ok: true,
      claimedAmount: result.claimedAmount,
      claimedCount: result.claimedCount,
      referrals: result.referrals,
    });
  });

  app.post('/api/referrals/register', (req, res) => {
    if (dbEngine.getBotOwnerConfig().referralsEnabled === false) {
      res.status(503).json({
        ok: false,
        code: 'REFERRALS_PAUSED',
        errorFa: 'ثبت رفرال جدید موقتاً برای محافظت از سرور متوقف شده است.',
      });
      return;
    }
    const body = req.body || {};
    const auth = resolveAuthorizedUserFromRequest(req, body.inviteeTelegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const inviterId = Number(
      sanitizeUserText(body.inviterTelegramId, 32).replace(/[^\d]/g, '') || '0'
    );
    const inviteeId = auth.telegramId;
    const inviteeName = sanitizeUserText(body.inviteeName, 48) || 'دوست تلگرامی';
    const rawHandle =
      sanitizeUserText(body.inviteeUsername, 40).replace(/^@/, '') ||
      `Friend_${String(inviteeId).slice(-4)}`;
    const isPremium = Boolean(body.isPremium);
    const level = Math.max(1, Math.min(10, Math.round(Number(body.level) || 1)));

    if (!inviterId || !inviteeId || inviterId === inviteeId) {
      res.status(400).json({ ok: false, error: 'Invalid or self referral' });
      return;
    }

    const out = dbEngine.registerReferral({
      inviterTelegramId: inviterId,
      inviteeTelegramId: inviteeId,
      inviteeName,
      inviteeHandle: `@${rawHandle}`,
      isPremium,
      level,
    });

    // Notify inviter in Telegram Bot PV in the inviter's saved language!
    if (out.registered) {
      const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
      const inviterProfile = dbEngine.getUserNotificationProfile(inviterId);
      if (
        botToken &&
        !isSyntheticGuestTelegramId(inviterId) &&
        (!inviterProfile || (inviterProfile.notificationsEnabled && inviterProfile.botDmReachable))
      ) {
        const appUrl = (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim();
        const cfg = dbEngine.getBotOwnerConfig();
        const refPayload = buildLocalizedReferralJoinedPayload({
          inviterLang: inviterProfile?.langCode || 'fa',
          inviterName: inviterProfile?.displayName || 'Boss',
          friendName: inviteeName,
          friendUsername: rawHandle,
          isFriendPremium: isPremium,
          immediateBonusCoins: out.entry?.unclaimedBonus || (isPremium ? 100_000 : 25_000),
          totalReferralsCount: out.totalCount,
          appUrl,
          botUsername: cfg.botUsername,
        });
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: inviterId,
            ...refPayload,
          }),
        })
          .then(async (r) => {
            if (r.status === 403) dbEngine.markBotDmReachable(inviterId, false);
          })
          .catch(() => {});
      }
    }

    res.json({
      ok: true,
      registered: out.registered,
      entry: out.entry,
      reason: out.registered ? undefined : 'already_registered',
      totalCount: out.totalCount,
    });
  });

  // 11C. Communities Sync & Admin Delete Endpoints
  app.get('/api/communities', (_req, res) => {
    res.json({
      ok: true,
      communities: dbEngine.getCommunities(),
    });
  });

  app.post('/api/communities/sync', (req, res) => {
    const body = req.body || {};
    const rawUsername = sanitizeUserText(body.channelUsername, 48).replace(/^@/, '');
    if (!rawUsername || rawUsername.length < 2) {
      res.status(400).json({ ok: false, errorFa: 'آیدی کانال نامعتبر است.' });
      return;
    }

    const isAdmin = isRequestAdminAuthorized(req);
    const auth = isAdmin
      ? ({ ok: true, telegramId: Math.max(0, Math.floor(Number(body.founderTelegramId) || 0)), verified: true } as const)
      : resolveAuthorizedUserFromRequest(req, body.founderTelegramId || body.memberTelegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }

    const founderTelegramId = auth.telegramId;
    const serverFounder = founderTelegramId ? dbEngine.getUserByTelegramId(founderTelegramId) : null;
    const clientFounderLevel =
      body.founderLevel !== undefined ? Number(body.founderLevel) : undefined;
    const effectiveFounderLevel = serverFounder?.level ?? clientFounderLevel ?? 1;

    const isJoiningOnly = Boolean(body.joinOnly);
    if (!isAdmin && !isJoiningOnly && effectiveFounderLevel < 3) {
      res.status(403).json({
        ok: false,
        code: 'MIN_LEVEL_3_REQUIRED',
        errorFa: 'برای ثبت جامعه و کانال جدید باید حداقل به سطح ۳ (Lv.3) رسیده باشید.',
      });
      return;
    }

    const id = sanitizeUserText(body.id, 64) || `comm_${rawUsername.toLowerCase()}`;
    const record: ServerCommunityRecord = {
      id,
      channelName: sanitizeUserText(body.channelName, 80) || rawUsername,
      channelUsername: `@${rawUsername}`,
      channelUrl: `https://t.me/${rawUsername}`,
      avatarUrl: `/api/telegram/channel-avatar?handle=${encodeURIComponent(rawUsername)}`,
      descriptionFa:
        sanitizeUserText(body.descriptionFa, 160) || `جامعه رسمی کانال @${rawUsername}`,
      founderName: sanitizeUserText(body.founderName, 48) || '@RatsRaceFounder',
      founderTelegramId,
      isFounderHidden: Boolean(body.isFounderHidden),
      membersCount: 1,
      coinsAllTime: Math.max(0, Math.min(100_000_000, Math.floor(Number(serverFounder?.lifetimeMinedCoins || body.coinsAllTime) || 0))),
      coinsWeekly: 0,
      coinsDaily: 0,
      starsSupportPool: isAdmin ? Math.max(0, Math.floor(Number(body.starsSupportPool) || 0)) : 0,
      createdAt: Number(body.createdAt) || Date.now(),
    };

    const communities = dbEngine.upsertCommunity(record, {
      allowStarsPoolMutation: isAdmin,
      memberTelegramId: founderTelegramId > 0 ? founderTelegramId : undefined,
    });
    res.json({
      ok: true,
      community: communities.find((c) => c.id === record.id) || record,
      communities,
    });
  });

  app.post('/api/communities/support-stars', (req, res) => {
    const auth = resolveAuthorizedUserFromRequest(req, req.body?.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const orderId = sanitizeUserText(req.body?.orderId, 64);
    const communityId = sanitizeUserText(req.body?.communityId, 64);
    if (!orderId || !communityId) {
      res.status(400).json({ ok: false, errorFa: 'شناسه سفارش استارز یا جامعه نامعتبر است.' });
      return;
    }
    const order = dbEngine.getStarsOrderStatus(orderId);
    if (!order || order.telegramId !== auth.telegramId || (order.status !== 'paid' && order.status !== 'claimed')) {
      res.status(403).json({ ok: false, errorFa: 'پرداخت استارز این سفارش تایید نشده است.' });
      return;
    }
    let scoreAdded = order.starsAmount * 50_000;
    try {
      const rw = JSON.parse(order.rewardsJson || '{}') as { scoreAdded?: number; communityId?: string };
      if (typeof rw.scoreAdded === 'number' && rw.scoreAdded > 0) {
        scoreAdded = Math.min(500_000_000, Math.floor(rw.scoreAdded));
      }
    } catch {
      // fallback
    }
    const communities = dbEngine.creditCommunityStarsSupport(communityId, order.starsAmount, scoreAdded);
    res.json({ ok: true, communities });
  });

  app.post('/api/communities/delete', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'فقط صاحب بات پس از احراز هویت رمز امنیتی مجاز به حذف جامعه است.',
      });
      return;
    }
    const communityId = sanitizeUserText(req.body?.communityId, 64);
    const channelUsername = sanitizeUserText(req.body?.channelUsername, 48)
      .replace(/^@/, '')
      .toLowerCase();
    const communities = dbEngine.deleteCommunity(communityId, channelUsername || undefined);
    res.json({
      ok: true,
      communities,
    });
  });

  // 11D. TON Wallet Uniqueness, CRC16 Checksum Validation & Snapshot Phase Lock
  app.post('/api/wallet/bind', (req, res) => {
    if (dbEngine.getBotOwnerConfig().walletConnectEnabled === false) {
      res.status(503).json({
        ok: false,
        code: 'WALLET_CONNECT_PAUSED',
        errorFa: 'اتصال یا تغییر کیف‌پول TON موقتاً توسط مدیریت متوقف شده است.',
      });
      return;
    }
    const body = req.body || {};
    const auth = resolveAuthorizedUserFromRequest(req, body.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const telegramId = auth.telegramId;
    if (!telegramId) {
      res.status(400).json({ ok: false, errorFa: 'شناسه کاربر نامعتبر است.' });
      return;
    }

    const rawWallet = sanitizeUserText(body.walletAddress, 128).trim();
    if (!rawWallet) {
      const unbindRes = dbEngine.bindUserWallet({ telegramId, walletAddress: null });
      if (!unbindRes.ok) {
        res.status(403).json(unbindRes);
        return;
      }
      res.json({ ok: true, walletAddress: null });
      return;
    }

    const addrCheck = validateTonWalletAddress(rawWallet);
    if (!addrCheck.valid) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_TON_ADDRESS',
        errorFa:
          'فرمت یا چک‌سام آدرس کیف‌پول TON نامعتبر است. لطفاً با دکمه TON Connect متصل شوید یا آدرس ۴۸ کاراکتری معتبر (UQ... / EQ...) وارد کنید.',
      });
      return;
    }

    const bindRes = dbEngine.bindUserWallet({
      telegramId,
      walletAddress: addrCheck.normalizedFriendly,
    });

    if (!bindRes.ok) {
      const status = bindRes.code === 'WALLET_LOCKED_IN_SNAPSHOT' ? 403 : 409;
      res.status(status).json(bindRes);
      return;
    }

    res.json({
      ok: true,
      walletAddress: bindRes.walletAddress,
      checksumVerified: addrCheck.checksumVerified,
    });
  });

  // 11E. Real On-Chain TON Check-in Transaction Verification Endpoint
  app.post('/api/ton/verify-checkin', async (req, res) => {
    const body = req.body || {};
    const auth = resolveAuthorizedUserFromRequest(req, body.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const telegramId = auth.telegramId;
    const rawWallet = sanitizeUserText(body.walletAddress, 128).trim();
    const signedBoc = typeof body.boc === 'string' ? body.boc.trim() : '';

    const addrCheck = validateTonWalletAddress(rawWallet);
    if (!telegramId || !addrCheck.valid) {
      res.status(400).json({
        ok: false,
        errorFa: 'ابتدا کیف‌پول معتبر شبکه TON خود را متصل کنید.',
      });
      return;
    }

    const friendlyWallet = addrCheck.normalizedFriendly;
    const cfg = dbEngine.getBotOwnerConfig();
    const expectedTreasuryRaw =
      (process.env.TON_TREASURY_WALLET || cfg.tonTreasuryWallet || '').trim();
    const expectedTreasuryHex = expectedTreasuryRaw
      ? normalizeTonAddressToAccountIdHex(expectedTreasuryRaw)
      : null;

    // Dev-only offline BOC mode ONLY when explicitly enabled in non-production
    const allowDevMockBoc =
      process.env.NODE_ENV !== 'production' &&
      process.env.ALLOW_DEV_MOCK_TON_BOC === 'true';

    if (allowDevMockBoc && signedBoc.length >= 32 && signedBoc.length <= 65_536) {
      try {
        const bocBuf = Buffer.from(signedBoc, 'base64');
        const isTonBocMagic =
          bocBuf.byteLength >= 16 &&
          bocBuf[0] === 0xb5 &&
          bocBuf[1] === 0xee &&
          bocBuf[2] === 0x9c &&
          bocBuf[3] === 0x72;
        if (isTonBocMagic) {
          const bocHash = crypto.createHash('sha256').update(bocBuf).digest('hex');
          const recorded = dbEngine.recordVerifiedTonCheckinTx({
            txHash: `boc_${bocHash}`,
            telegramId,
            walletAddress: friendlyWallet,
            amountNanoton: Math.max(0, Math.floor(Number(body.amountNanoton) || 20_000_000)),
          });
          res.json({
            ok: true,
            verified: true,
            mode: 'dev_mock_boc',
            alreadyUsed: recorded.alreadyUsed,
            onchainTxCount: recorded.onchainTxCount,
          });
          return;
        }
      } catch {
        // Fall through
      }
    }

    // Query TON Mainnet Indexer (toncenter.com API v2) with brief retry after wallet broadcast
    const maxAttempts = signedBoc.length >= 32 ? 3 : 1;
    const nowSec = Math.floor(Date.now() / 1000);
    const minUtimeSec = nowSec - 86_400; // Must have settled within the last 24h UTC window

    try {
      const apiKey = (process.env.TONCENTER_API_KEY || '').trim();
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (apiKey) headers['X-API-Key'] = apiKey;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (attempt > 0) {
          await new Promise((r) => setTimeout(r, 1500));
        }
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        const rpcResp = await fetch(
          `https://toncenter.com/api/v2/getTransactions?address=${encodeURIComponent(
            friendlyWallet
          )}&limit=15`,
          { headers, signal: controller.signal }
        );
        clearTimeout(timer);

        const rpcData = (await rpcResp.json().catch(() => null)) as {
          ok?: boolean;
          result?: Array<{
            transaction_id?: { hash?: string; lt?: string };
            utime?: number;
            out_msgs?: Array<{ destination?: string; value?: string }>;
          }>;
        } | null;

        if (rpcData?.ok && Array.isArray(rpcData.result) && rpcData.result.length > 0) {
          for (const tx of rpcData.result) {
            const txHash = tx?.transaction_id?.hash;
            if (!txHash || !Array.isArray(tx.out_msgs) || tx.out_msgs.length === 0) continue;
            if ((Number(tx.utime) || 0) < minUtimeSec) continue;

            const matchingOutMsg = tx.out_msgs.find((msg) => {
              const valNanoton = Number(msg?.value || 0);
              if (valNanoton < 15_000_000) return false; // Must transfer at least 0.015 TON
              if (!expectedTreasuryHex) return true;
              const destHex = msg?.destination
                ? normalizeTonAddressToAccountIdHex(String(msg.destination))
                : null;
              return destHex === expectedTreasuryHex;
            });

            if (matchingOutMsg) {
              const outVal = Number(matchingOutMsg.value || 20_000_000);
              const recorded = dbEngine.recordVerifiedTonCheckinTx({
                txHash,
                telegramId,
                walletAddress: friendlyWallet,
                amountNanoton: outVal,
              });
              if (recorded.alreadyUsed) {
                continue; // Try an even newer unrecorded tx if any
              }
              res.json({
                ok: true,
                verified: true,
                mode: 'toncenter_mainnet_rpc',
                alreadyUsed: false,
                onchainTxCount: recorded.onchainTxCount,
              });
              return;
            }
          }
        }
      }

      res.status(400).json({
        ok: false,
        code: 'NO_RECENT_TON_TX_FOUND',
        errorFa:
          'تراکنش تاییدشده‌ای به مقصد خزانه رسمی RatsRace از این کیف‌پول در شبکه TON یافت نشد. اگر هم‌اکنون تراکنش را ارسال کرده‌اید، ۵ ثانیه صبر کرده و دوباره تایید کنید.',
      });
      return;
    } catch {
      res.status(503).json({
        ok: false,
        code: 'TON_RPC_UNAVAILABLE',
        errorFa: 'ارتباط با نود بلاکچین TON موقتاً برقرار نشد. لطفاً چند لحظه دیگر تلاش کنید.',
      });
    }
  });

  // 12. Cached & Indexed Leaderboard Endpoint
  app.get('/api/users/leaderboard', (req, res) => {
    const levelFilter = req.query.level !== undefined ? Number(req.query.level) : null;
    const mode = req.query.mode === 'coins' ? 'coins' : req.query.mode === 'pvp' ? 'pvp' : 'pph';
    let entries = dbEngine.getLeaderboard({ mode, levelFilter, limit: 100 });
    const cfg = dbEngine.getBotOwnerConfig();
    if (cfg.excludeOwnerFromLeaderboard !== false) {
      const rawOwner = String(
        process.env.OWNER || process.env.VITE_OWNER || cfg.envOwnerHandle || ''
      ).trim();
      if (rawOwner) {
        entries = entries.filter(
          (e) => !isAuthorizedNumericOwnerId(Number(e.telegramId || 0), rawOwner)
        );
      }
    }
    res.json({
      ok: true,
      entries,
    });
  });

  // 13. Hype Zone Submissions & Admin Moderation Queue
  app.get('/api/hype/submissions', (req, res) => {
    const isAdmin = isRequestAdminAuthorized(req);
    const verifiedTid = getVerifiedTelegramUserIdFromRequest(req);
    const rawQueryTid = req.query.telegramId
      ? Number(String(req.query.telegramId).replace(/[^\d]/g, ''))
      : null;

    if (isAdmin && !rawQueryTid) {
      res.json({ ok: true, submissions: dbEngine.getHypeSubmissions(null) });
      return;
    }

    const effectiveTid = verifiedTid || (process.env.NODE_ENV !== 'production' ? rawQueryTid : null);
    if (!effectiveTid) {
      res.json({ ok: true, submissions: [] });
      return;
    }

    res.json({
      ok: true,
      submissions: dbEngine.getHypeSubmissions(effectiveTid),
    });
  });

  app.post('/api/hype/submit', (req, res) => {
    const body = req.body || {};
    const auth = resolveAuthorizedUserFromRequest(req, body.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const url = sanitizeUserText(body.url, 500);
    if (!url || url.length < 8) {
      res.status(400).json({ ok: false, errorFa: 'لینک ویدیو نامعتبر است.' });
      return;
    }

    // Server-side reward ceiling computation from HYPE_VIEW_TIERS + stored player level/PPH
    const requestedTierId = sanitizeUserText(body.tierId, 32) || 'tier_100';
    const matchedTier =
      HYPE_VIEW_TIERS.find((t) => t.id === requestedTierId) || HYPE_VIEW_TIERS[0];
    const storedPlayer = auth.telegramId ? dbEngine.getUserByTelegramId(auth.telegramId) : null;
    const { rewardCoins: serverComputedReward } = calculateHypeTierReward(
      matchedTier.minViews,
      storedPlayer?.level || 1,
      storedPlayer?.profitPerHour || 0
    );

    const newRecord: HypeSubmissionRecord = {
      id: sanitizeUserText(body.id, 64) || `hype_${Date.now()}`,
      telegramId: auth.telegramId || 0,
      username:
        storedPlayer?.username || sanitizeUserText(body.username, 64) || '@RatsRaceTrader',
      url,
      platform:
        body.platform === 'instagram' || body.platform === 'tiktok' ? body.platform : 'youtube',
      views: Math.max(matchedTier.minViews, Math.floor(Number(body.views) || matchedTier.minViews)),
      tierId: matchedTier.id,
      tierLabelFa: matchedTier.labelFa,
      rewardDisplay: matchedTier.rewardDisplay,
      rewardCoins: serverComputedReward,
      verificationCode: sanitizeUserText(body.verificationCode, 32) || 'RR-0000',
      submittedAt: Date.now(),
      status: 'pending',
    };

    dbEngine.submitHypeVideo(newRecord);
    res.json({
      ok: true,
      submission: newRecord,
      submissions: dbEngine.getHypeSubmissions(newRecord.telegramId || null),
    });
  });

  app.post('/api/hype/moderate', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'دسترسی غیرمجاز! لطفاً ابتدا وارد پنل مدیریت صاحب بات شوید.',
      });
      return;
    }
    const submissionId = sanitizeUserText(req.body?.submissionId, 64);
    const decision = req.body?.decision === 'approved' ? 'approved' : 'rejected';
    const { moderated, submissions } = dbEngine.moderateHypeSubmission(submissionId, decision);
    res.json({
      ok: true,
      submission: moderated,
      submissions,
    });
  });

  // 14. Admin Protected Dashboard Stats & Paginated Users Registry
  app.get('/api/admin/dashboard-stats', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    res.json({
      ok: true,
      dashboardStats: dbEngine.getDashboardStats(),
    });
  });

  app.get('/api/owner/users', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'مشاهده لیست کامل کاربران فقط پس از احراز هویت رمز صاحب بات مجاز است.',
      });
      return;
    }

    const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const rawFilter = typeof req.query.filter === 'string' ? req.query.filter.trim() : 'all';
    const filter: 'all' | 'top_whales' | 'high_risk' | 'restricted_banned' =
      rawFilter === 'high_risk' || rawFilter === 'restricted_banned' || rawFilter === 'top_whales'
        ? rawFilter
        : 'all';
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 25));
    const offset = Math.max(0, Number(req.query.offset) || 0);

    const page = dbEngine.getAdminUsersPage({ searchQuery, filter, offset, limit });
    res.json({
      ok: true,
      users: page.users,
      total: page.total,
      nextOffset: page.hasMore ? offset + limit : null,
      hasMore: page.hasMore,
      dashboardStats: dbEngine.getDashboardStats(),
    });
  });

  app.post('/api/users/batch-sync', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({ ok: false, code: 'ADMIN_AUTH_REQUIRED' });
      return;
    }
    const batch = Array.isArray(req.body?.users) ? req.body.users.slice(0, 200) : [];
    let upsertedCount = 0;

    for (const rawItem of batch) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = rawItem as Record<string, unknown>;
      const tid = Math.max(1, Math.floor(Number(item.telegramId) || 0));
      if (!tid) continue;
      const uname = `@${sanitizeUserText(item.username, 48).replace(/^@/, '') || `User_${tid}`}`;
      const dName = sanitizeUserText(item.telegramDisplayName || item.displayName, 64) || uname;
      const lvl = Math.max(1, Math.min(10, Math.floor(Number(item.characterLevel || item.level) || 1)));

      dbEngine.queueUserSync({
        telegramId: tid,
        username: uname,
        displayName: dName,
        level: lvl,
        balanceCoins: Math.max(0, Math.floor(Number(item.balanceCheese ?? item.balanceCoins) || 0)),
        lifetimeMinedCoins: Math.max(0, Math.floor(Number(item.balanceCheese ?? item.balanceCoins) || 0)),
        profitPerHour: Math.max(0, Math.floor(Number(item.profitPerHour) || 0)),
        referralsCount: Math.max(0, Math.floor(Number(item.referralsCount) || 0)),
        clientReportedStarsSpent: Math.max(
          0,
          Math.floor(Number(item.starsSpentTotal ?? item.starsSpent) || 0)
        ),
        allowUnverifiedStarsSync: true,
        requestedWalletAddress: null,
        daysInBot: 1,
        streakDay: 1,
        epicItemsCount: 0,
        premiumItemsCount: 0,
        luckyBoxesOpened: 0,
        clientReportedOnchainTxCount: 0,
        allowUnverifiedOnchainSync: false,
        accountAgeYears: estimateTelegramAccountAge(tid).years,
        teddyFriendsBought: 0,
        wins: 0,
        totalWon: 0,
        xp: lvl * 120,
        avatarSrc: `/assets/mice/mouse_lvl${lvl}.png`,
        isPremium: false,
        joinedCommunityId: null,
        antiCheatRiskDelta: 0,
        maxTapsPerSecondObserved: 8,
        ipClusterSize: 1,
      });
      upsertedCount += 1;
    }

    dbEngine.flushPendingSyncsNow();
    res.json({
      ok: true,
      upsertedCount,
      dashboardStats: dbEngine.getDashboardStats(),
    });
  });

  app.post('/api/owner/users/action', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'دسترسی غیرمجاز! تغییر وضعیت یا موجودی کاربران فقط برای صاحب بات مجاز است.',
      });
      return;
    }
    const body = req.body || {};
    let targetTelegramId = Math.max(0, Math.floor(Number(body.telegramId) || 0));
    const userId = sanitizeUserText(body.userId, 64);
    if (!targetTelegramId && userId.startsWith('usr_')) {
      targetTelegramId = Math.max(0, Math.floor(Number(userId.slice(4)) || 0));
    }

    if (!targetTelegramId) {
      res.status(400).json({ ok: false, errorFa: 'کاربر مورد نظر یافت نشد.' });
      return;
    }

    const updated = dbEngine.applyAdminUserAction({
      telegramId: targetTelegramId,
      usernameFallback: sanitizeUserText(body.username, 48) || undefined,
      displayNameFallback: sanitizeUserText(body.displayName, 64) || undefined,
      newStatus: body.newStatus as ManagedUserStatus | undefined,
      reasonFa: sanitizeUserText(body.reasonFa, 120) || undefined,
      wipeCoins: Boolean(body.wipeCoins),
      addCoins: typeof body.addCoins === 'number' ? body.addCoins : undefined,
      setLevel: typeof body.setLevel === 'number' ? body.setLevel : undefined,
      addPph: typeof body.addPph === 'number' ? body.addPph : undefined,
    });

    const actionNotes: string[] = [];
    if (body.newStatus) actionNotes.push(`وضعیت=${body.newStatus}`);
    if (typeof body.addCoins === 'number' && body.addCoins !== 0) {
      actionNotes.push(`سکه=${body.addCoins > 0 ? '+' : ''}${body.addCoins.toLocaleString('en-US')}`);
    }
    if (body.wipeCoins) actionNotes.push('صفر کردن سکه');
    if (typeof body.setLevel === 'number') actionNotes.push(`لول=${body.setLevel}`);
    dbEngine.recordAuditLog(
      'Owner',
      'USER_ACTION',
      `کاربر ${targetTelegramId} (${updated.username}): ${actionNotes.join(' · ') || 'بروزرسانی'}`
    );

    const page = dbEngine.getAdminUsersPage({ searchQuery: '', offset: 0, limit: 25 });
    res.json({
      ok: true,
      user: updated,
      users: page.users,
    });
  });

  // 15. Global App Config, Promo Codes & Sponsor Quests Sync
  app.get('/api/app-config', (_req, res) => {
    let config = dbEngine.getBotOwnerConfig();
    if (evaluateShouldTriggerAutoSnapshot(config, Date.now())) {
      config = dbEngine.saveBotOwnerConfig({
        ...config,
        airdropPhase: 'snapshot',
      });
    }
    const envOwner = (process.env.OWNER || process.env.VITE_OWNER || '').trim();
    const publicConfig = {
      ...config,
      envOwnerHandle: config.envOwnerHandle || envOwner,
      approvedSnapshotAllocations: config.snapshotApprovedByOwner
        ? config.approvedSnapshotAllocations
        : {},
    };

    res.json({
      ok: true,
      resetEpoch: dbEngine.getGlobalResetEpoch(),
      config: publicConfig,
      botOwnerConfig: publicConfig,
      sponsorQuests: dbEngine.getSponsorQuests(),
      communities: dbEngine.getCommunities(),
      educationalVideos: dbEngine.getEducationalVideos(),
    });
  });

  app.post('/api/owner/reset-all-users', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'دسترسی غیرمجاز! ریست سراسری فقط برای صاحب بات مجاز است.',
      });
      return;
    }
    const result = dbEngine.resetAllUsersData({ bumpEpoch: true, resetCommunities: true });
    res.json({
      ok: true,
      deletedUsers: result.deletedUsers,
      resetEpoch: result.resetEpoch,
    });
  });

  app.post('/api/owner/app-config', (req, res) => {
    if (!isRequestAdminAuthorized(req)) {
      res.status(401).json({
        ok: false,
        code: 'ADMIN_AUTH_REQUIRED',
        errorFa: 'دسترسی غیرمجاز! تغییر تنظیمات سراسری بات فقط برای صاحب بات مجاز است.',
      });
      return;
    }
    const body = req.body || {};
    const prevConfig = dbEngine.getBotOwnerConfig();
    let config = prevConfig;
    const lockedEnvTreasury = (process.env.TON_TREASURY_WALLET || '').trim();
    if (body.botOwnerConfig && typeof body.botOwnerConfig === 'object') {
      const incoming = { ...body.botOwnerConfig };
      // Treasury Lock: when TON_TREASURY_WALLET is defined in server .env, UI cannot tamper with it
      if (lockedEnvTreasury) {
        incoming.tonTreasuryWallet = lockedEnvTreasury;
      }
      config = dbEngine.saveBotOwnerConfig({
        ...config,
        ...incoming,
      });

      if (prevConfig.airdropPhase !== config.airdropPhase) {
        dbEngine.recordAuditLog('Owner', 'AIRDROP_PHASE', `تغییر فاز ایردراپ: ${prevConfig.airdropPhase} -> ${config.airdropPhase}`);
        notifyOwnerSecurityAlert('تغییر فاز ایردراپ', `${prevConfig.airdropPhase} ➔ ${config.airdropPhase}`);
      } else if (prevConfig.maintenanceMode !== config.maintenanceMode) {
        dbEngine.recordAuditLog('Owner', 'MAINTENANCE_MODE', `حالت تعمیرات: ${config.maintenanceMode ? 'فعال' : 'غیرفعال'}`);
        notifyOwnerSecurityAlert('تغییر حالت تعمیرات', config.maintenanceMode ? 'بات وارد حالت تعمیرات شد' : 'حالت تعمیرات خاموش شد');
      } else {
        dbEngine.recordAuditLog('Owner', 'CONFIG_UPDATE', 'تنظیمات/کلیدهای کنترلی سرور بروزرسانی شد');
      }
    }
    const promoCodes = Array.isArray(body.promoCodes)
      ? dbEngine.replacePromoCodes(body.promoCodes)
      : dbEngine.getPromoCodes();
    const sponsorQuests = Array.isArray(body.sponsorQuests)
      ? dbEngine.saveSponsorQuests(body.sponsorQuests)
      : dbEngine.getSponsorQuests();
    if (Array.isArray(body.sponsorQuests)) {
      dbEngine.recordAuditLog('Owner', 'SPONSOR_QUESTS', `لیست ماموریت‌های اسپانسری بروزرسانی شد (${sponsorQuests.length} مورد)`);
    }
    const educationalVideos = Array.isArray(body.educationalVideos)
      ? dbEngine.saveEducationalVideos(body.educationalVideos)
      : dbEngine.getEducationalVideos();
    if (Array.isArray(body.educationalVideos)) {
      dbEngine.recordAuditLog('Owner', 'EDU_VIDEOS', `ویدیوهای آموزشی بروزرسانی شد (${educationalVideos.length} ویدیو)`);
    }

    res.json({
      ok: true,
      config,
      botOwnerConfig: config,
      promoCodes,
      sponsorQuests,
      educationalVideos,
    });
  });

  app.post('/api/promo/redeem', (req, res) => {
    const codeRaw = sanitizeUserText(req.body?.code, 32)
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    const auth = resolveAuthorizedUserFromRequest(req, req.body?.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const effectiveTid = auth.telegramId;
    const userKey = effectiveTid > 0 ? String(effectiveTid) : getClientIp(req);

    if (!codeRaw) {
      res.status(400).json({ ok: false, errorFa: 'لطفاً کد هدیه را وارد کنید.' });
      return;
    }

    const result = dbEngine.redeemPromoCodeAtomic(
      codeRaw,
      userKey,
      effectiveTid > 0 ? effectiveTid : undefined
    );
    if (!result.ok) {
      res.status(result.status).json({ ok: false, errorFa: result.errorFa });
      return;
    }

    res.json({
      ok: true,
      promo: result.promo,
      rewardCheese: result.rewardCheese,
      rewardStars: 0,
    });
  });

  // 16. Production Health & Readiness Probes
  app.get(['/api/health', '/api/ready'], (_req, res) => {
    const counts = dbEngine.getTelemetryCounts();
    res.json({
      ok: true,
      status: 'healthy',
      app: 'RatsRace',
      workerPid: process.pid,
      uptimeSec: Math.round(process.uptime()),
      timestamp: Date.now(),
      usersCount: counts.realUsersCount,
      playersIndexed: counts.totalIndexedPlayers,
    });
  });

  // 17. Server-Authoritative Telegram Stars XTR Invoice Generator & Order Confirmation
  app.post('/api/telegram/create-stars-invoice', async (req, res) => {
    const body = req.body || {};
    const sku = sanitizeUserText(body.sku, 64) || 'stars_pack';
    const title = sanitizeUserText(body.title, 32) || 'RatsRace VIP Stars';
    const description =
      sanitizeUserText(body.description, 160) || '100% Refundable in GRAM Airdrop';
    const starsAmount = Math.max(1, Math.min(100_000, Math.round(Number(body.starsAmount) || 50)));
    const auth = resolveAuthorizedUserFromRequest(req, body.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const telegramId = auth.telegramId;
    const rewards =
      body.rewards && typeof body.rewards === 'object'
        ? (body.rewards as Record<string, unknown>)
        : {};
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    const isProd = process.env.NODE_ENV === 'production';

    const orderId = `ord_${Date.now()}_${crypto.randomBytes(5).toString('hex')}`;
    if (telegramId > 0) {
      dbEngine.createStarsOrder({
        orderId,
        telegramId,
        sku,
        starsAmount,
        rewards,
      });
    }

    if (!botToken) {
      if (isProd) {
        res.status(503).json({
          ok: false,
          mode: 'bot_token_missing_in_production',
          errorFa: 'توکن ربات تلگرام روی سرور تنظیم نشده است؛ امکان صدور فاکتور واقعی استارز وجود ندارد.',
        });
        return;
      }
      // Local non-production preview only
      res.json({
        ok: true,
        mode: 'local_preview_instant',
        invoiceLink: null,
        orderId,
        sku,
        starsAmount,
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6500);
      const tgResp = await fetch(`https://api.telegram.org/bot${botToken}/createInvoiceLink`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          payload: JSON.stringify({ orderId, sku, telegramId, starsAmount }),
          provider_token: '',
          currency: 'XTR',
          prices: [{ label: title, amount: starsAmount }],
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const tgData = (await tgResp.json().catch(() => null)) as {
        ok?: boolean;
        result?: string;
      } | null;

      if (tgData?.ok && typeof tgData.result === 'string') {
        res.json({
          ok: true,
          mode: 'live_telegram_xtr',
          invoiceLink: tgData.result,
          orderId,
          sku,
          starsAmount,
        });
        return;
      }
    } catch {
      // Handle network error cleanly below
    }

    res.status(502).json({
      ok: false,
      mode: 'telegram_invoice_unavailable',
      errorFa: 'ارتباط با درگاه پرداخت استارز تلگرام برقرار نشد. لطفاً مجدداً تلاش کنید.',
    });
  });

  app.get('/api/telegram/stars-order-status', (req, res) => {
    const orderId = sanitizeUserText(req.query.orderId, 64);
    if (!orderId) {
      res.status(400).json({ ok: false, paid: false });
      return;
    }
    const order = dbEngine.getStarsOrderStatus(orderId);
    if (!order) {
      res.status(404).json({ ok: false, paid: false });
      return;
    }
    res.json({
      ok: true,
      orderId: order.orderId,
      status: order.status,
      paid: order.status === 'paid' || order.status === 'claimed',
      starsAmount: order.starsAmount,
    });
  });

  app.post('/api/telegram/claim-stars-order', (req, res) => {
    const auth = resolveAuthorizedUserFromRequest(req, req.body?.telegramId);
    if (!auth.ok) {
      res.status(auth.status).json({ ok: false, code: auth.code, errorFa: auth.errorFa });
      return;
    }
    const orderId = sanitizeUserText(req.body?.orderId, 64);
    if (!orderId || !auth.telegramId) {
      res.status(400).json({ ok: false, errorFa: 'شناسه سفارش یا کاربر نامعتبر است.' });
      return;
    }
    const claim = dbEngine.claimStarsOrder(orderId, auth.telegramId);
    if (!claim.ok) {
      res.status(claim.alreadyClaimed ? 409 : 400).json({
        ok: false,
        alreadyClaimed: claim.alreadyClaimed,
        order: claim.order,
      });
      return;
    }
    res.json({
      ok: true,
      alreadyClaimed: false,
      order: claim.order,
    });
  });

  app.get('/api/telegram/unclaimed-stars-orders', (req, res) => {
    const auth = resolveAuthorizedUserFromRequest(req, req.query.telegramId);
    if (!auth.ok || !auth.telegramId) {
      res.status(auth.ok ? 400 : auth.status).json({ ok: false, orders: [] });
      return;
    }
    res.json({
      ok: true,
      orders: dbEngine.getUnclaimedPaidStarsOrders(auth.telegramId),
    });
  });

  // 18. Real Telegram Channel Membership Verification (Strict in Production)
  app.post('/api/telegram/verify-channel-member', async (req, res) => {
    const channelHandle = normalizeChannelSlug(req.body?.channelHandle || '');
    const verifiedTid = getVerifiedTelegramUserIdFromRequest(req);
    const telegramId =
      verifiedTid ||
      Number(sanitizeUserText(req.body?.telegramId, 32).replace(/[^\d]/g, '') || '0');
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    const isProd = process.env.NODE_ENV === 'production';

    if (!botToken || !telegramId || !channelHandle) {
      res.json({
        ok: true,
        isMember: !isProd,
        mode: isProd ? 'unverified_missing_bot_token' : 'preview_verified',
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const tgResp = await fetch(
        `https://api.telegram.org/bot${botToken}/getChatMember?chat_id=@${encodeURIComponent(
          channelHandle
        )}&user_id=${encodeURIComponent(String(telegramId))}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      const data = (await tgResp.json().catch(() => null)) as {
        ok?: boolean;
        result?: { status?: string };
      } | null;

      if (data?.ok && data.result?.status) {
        const st = data.result.status;
        const isMember =
          st === 'creator' || st === 'administrator' || st === 'member' || st === 'restricted';
        res.json({
          ok: true,
          isMember,
          memberStatus: st,
          mode: 'live_bot_api',
        });
        return;
      }
    } catch {
      // Handle below
    }

    res.json({
      ok: true,
      isMember: !isProd,
      mode: isProd ? 'bot_not_channel_admin' : 'dev_fallback',
    });
  });

  // 19. Official Telegram Bot Webhook (Secret-Token Verified + Idempotent XTR Ledger)
  app.post('/api/telegram/webhook', async (req, res) => {
    const configuredSecret = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
    if (configuredSecret) {
      const receivedSecret =
        typeof req.headers['x-telegram-bot-api-secret-token'] === 'string'
          ? req.headers['x-telegram-bot-api-secret-token']
          : undefined;
      if (!verifyTelegramWebhookSecret(receivedSecret, configuredSecret)) {
        res.status(401).json({ ok: false, error: 'Invalid webhook secret token' });
        return;
      }
    }

    const update = req.body || {};
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();

    if (update.pre_checkout_query?.id && botToken) {
      fetch(`https://api.telegram.org/bot${botToken}/answerPreCheckoutQuery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pre_checkout_query_id: String(update.pre_checkout_query.id),
          ok: true,
        }),
      }).catch(() => {});
      res.json({ ok: true });
      return;
    }

    const payment = update.message?.successful_payment;
    if (payment && update.message?.from?.id) {
      const payerId = Math.max(0, Math.floor(Number(update.message.from.id) || 0));
      const starsPaid = Math.max(0, Math.floor(Number(payment.total_amount) || 0));
      const chargeId = String(payment.telegram_payment_charge_id || '').trim();
      let orderId: string | undefined;
      if (typeof payment.invoice_payload === 'string') {
        try {
          const parsedPayload = JSON.parse(payment.invoice_payload);
          if (typeof parsedPayload?.orderId === 'string') {
            orderId = parsedPayload.orderId;
          }
        } catch {
          // ignore non-json payload
        }
      }

      if (payerId > 0 && starsPaid > 0) {
        dbEngine.markStarsOrderPaidFromWebhook({
          orderId,
          payerTelegramId: payerId,
          starsPaid,
          telegramPaymentChargeId: chargeId,
        });
      }
      res.json({ ok: true });
      return;
    }

    // Track user blocking / unblocking the bot in private chat (`my_chat_member`)
    const chatMemberUpdate = update.my_chat_member;
    if (chatMemberUpdate?.chat?.type === 'private' && chatMemberUpdate?.from?.id) {
      const uid = Math.max(0, Math.floor(Number(chatMemberUpdate.from.id) || 0));
      const newStatus = String(chatMemberUpdate.new_chat_member?.status || '');
      if (uid > 0) {
        if (newStatus === 'kicked' || newStatus === 'left') {
          dbEngine.markUserBotDmUnreachable(uid);
        } else if (newStatus === 'member') {
          dbEngine.registerBotPrivateChatContact({
            telegramId: uid,
            username: chatMemberUpdate.from.username,
            displayName: chatMemberUpdate.from.first_name,
            langCode: chatMemberUpdate.from.language_code,
            isPremium: Boolean(chatMemberUpdate.from.is_premium),
          });
        }
      }
      res.json({ ok: true });
      return;
    }

    // Handle 1-Tap Mute / Unmute Inline Callback Buttons inside Bot PV Retention Messages
    const cbQuery = update.callback_query;
    if (
      cbQuery?.id &&
      cbQuery?.from?.id &&
      (cbQuery.data === 'retention_mute' || cbQuery.data === 'retention_unmute')
    ) {
      const uid = Math.max(0, Math.floor(Number(cbQuery.from.id) || 0));
      const enableNow = cbQuery.data === 'retention_unmute';
      const prefRes = dbEngine.setUserNotificationsPreference(uid, enableNow);
      const feedback = getRetentionCallbackFeedback(
        prefRes.langCode || cbQuery.from.language_code,
        enableNow ? 'unmute' : 'mute'
      );

      if (botToken) {
        fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            callback_query_id: String(cbQuery.id),
            text: feedback.text,
            show_alert: false,
          }),
        }).catch(() => {});

        if (cbQuery.message?.chat?.id && cbQuery.message?.message_id) {
          const publicAppUrl = (
            process.env.PUBLIC_APP_URL ||
            process.env.APP_URL ||
            ''
          ).trim();
          const updatedKeyboard: Array<Array<Record<string, unknown>>> = [];
          if (publicAppUrl && /^https:\/\//i.test(publicAppUrl)) {
            updatedKeyboard.push([
              {
                text: feedback.playButtonLabel,
                web_app: { url: publicAppUrl },
              },
            ]);
          }
          updatedKeyboard.push([
            {
              text: feedback.toggleButtonLabel,
              callback_data: feedback.toggleCallbackData,
            },
          ]);

          fetch(`https://api.telegram.org/bot${botToken}/editMessageReplyMarkup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: cbQuery.message.chat.id,
              message_id: cbQuery.message.message_id,
              reply_markup: { inline_keyboard: updatedKeyboard },
            }),
          }).catch(() => {});
        }
      }

      res.json({ ok: true });
      return;
    }

    const text = typeof update.message?.text === 'string' ? update.message.text.trim() : '';
    const normalizedCommand = text.split(/\s+/)[0]?.split('@')[0]?.toLowerCase() || '';
    const fromUser = update.message?.from;

    // Support /notify, /notifications, /settings, /help interactive notification status & toggle panel
    if (
      (normalizedCommand === '/notify' ||
        normalizedCommand === '/notifications' ||
        normalizedCommand === '/settings' ||
        normalizedCommand === '/help') &&
      fromUser?.id
    ) {
      const uid = Math.max(0, Math.floor(Number(fromUser.id) || 0));
      const existingProfile = dbEngine.getUserNotificationProfile(uid);
      if (!existingProfile) {
        dbEngine.registerBotPrivateChatContact({
          telegramId: uid,
          username: fromUser.username,
          displayName: sanitizeUserText(fromUser.first_name, 48) || 'Racer',
          langCode: fromUser.language_code,
          isPremium: Boolean(fromUser.is_premium),
        });
      }
      const profile = dbEngine.getUserNotificationProfile(uid);
      const appUrl = (process.env.PUBLIC_APP_URL || process.env.APP_URL || '').trim();
      const cfg = dbEngine.getBotOwnerConfig();
      const settingsPayload = buildLocalizedNotificationSettingsPayload({
        lang: profile?.langCode || fromUser.language_code,
        displayName: sanitizeUserText(fromUser.first_name, 40) || profile?.displayName || 'Racer',
        enabled: profile ? profile.notificationsEnabled : true,
        appUrl,
        botUsername: cfg.botUsername,
      });
      if (botToken && update.message?.chat?.id) {
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: update.message.chat.id,
            ...settingsPayload,
          }),
        }).catch(() => {});
      }
      res.json({ ok: true });
      return;
    }

    // Support /mute and /unmute text commands in Bot PV
    if ((normalizedCommand === '/mute' || normalizedCommand === '/unmute') && fromUser?.id) {
      const uid = Math.max(0, Math.floor(Number(fromUser.id) || 0));
      const enableNow = normalizedCommand === '/unmute';
      const prefRes = dbEngine.setUserNotificationsPreference(uid, enableNow);
      const feedback = getRetentionCallbackFeedback(
        prefRes.langCode || fromUser.language_code,
        enableNow ? 'unmute' : 'mute'
      );
      if (botToken && update.message?.chat?.id) {
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: update.message.chat.id,
            text: feedback.text,
          }),
        }).catch(() => {});
      }
      res.json({ ok: true });
      return;
    }

    if (text.startsWith('/start') && fromUser?.id) {
      const inviteeId = Math.max(0, Math.floor(Number(fromUser.id) || 0));
      const userFullName = [fromUser.first_name, fromUser.last_name]
        .filter(Boolean)
        .join(' ')
        .trim();

      // Register PV reachability & native Telegram language so 8-stage retention works in their language
      dbEngine.registerBotPrivateChatContact({
        telegramId: inviteeId,
        username: fromUser.username,
        displayName: sanitizeUserText(userFullName, 48) || 'Racer',
        langCode: fromUser.language_code,
        isPremium: Boolean(fromUser.is_premium),
      });

      const parts = text.split(/\s+/);
      const startParam = parts[1] || '';
      const appUrl = (
        process.env.PUBLIC_APP_URL ||
        process.env.APP_URL ||
        ''
      ).trim();
      const cfg = dbEngine.getBotOwnerConfig();

      if (startParam.startsWith('ref_') || startParam.includes('_ref_')) {
        const refPart = startParam.includes('_ref_')
          ? startParam.split('_ref_')[1]
          : startParam.replace(/^ref_/, '');
        const inviterId = Number((refPart || '').replace(/[^\d]/g, '') || '0');
        if (inviterId && inviteeId && inviterId !== inviteeId) {
          const friendCleanName = sanitizeUserText(userFullName || fromUser.first_name, 48) || 'دوست تلگرامی';
          const friendCleanHandle =
            sanitizeUserText(fromUser.username, 40) || `User_${String(inviteeId).slice(-4)}`;
          const regOut = dbEngine.registerReferral({
            inviterTelegramId: inviterId,
            inviteeTelegramId: inviteeId,
            inviteeName: friendCleanName,
            inviteeHandle: `@${friendCleanHandle}`,
            isPremium: Boolean(fromUser.is_premium),
            level: 1,
          });

          if (regOut.registered && botToken && !isSyntheticGuestTelegramId(inviterId)) {
            const inviterProfile = dbEngine.getUserNotificationProfile(inviterId);
            if (!inviterProfile || (inviterProfile.notificationsEnabled && inviterProfile.botDmReachable)) {
              const refMsgPayload = buildLocalizedReferralJoinedPayload({
                inviterLang: inviterProfile?.langCode || 'fa',
                inviterName: inviterProfile?.displayName || 'Boss',
                friendName: friendCleanName,
                friendUsername: friendCleanHandle,
                isFriendPremium: Boolean(fromUser.is_premium),
                immediateBonusCoins:
                  regOut.entry?.unclaimedBonus || (fromUser.is_premium ? 100_000 : 25_000),
                totalReferralsCount: regOut.totalCount,
                appUrl,
                botUsername: cfg.botUsername,
              });
              fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  chat_id: inviterId,
                  ...refMsgPayload,
                }),
              })
                .then((r) => {
                  if (r.status === 403) dbEngine.markBotDmReachable(inviterId, false);
                })
                .catch(() => {});
            }
          }
        }
      }

      if (botToken && update.message?.chat?.id) {
        const welcomePayload = buildLocalizedWelcomeStartPayload({
          displayName: sanitizeUserText(fromUser.first_name, 40) || 'Racer',
          lang: fromUser.language_code,
          appUrl,
          officialChannelHandle: cfg.officialChannelHandle,
        });

        void sendTelegramWelcomePhotoOrText({
          botToken,
          chatId: Number(update.message.chat.id),
          captionHtml: welcomePayload.text,
          replyMarkup: welcomePayload.reply_markup,
        });
      }
    }

    res.json({ ok: true });
  });

  // Static Assets with 1-Year Immutable Browser & CDN Caching
  const publicAssetsPath = path.join(process.cwd(), 'public', 'assets');
  if (fs.existsSync(publicAssetsPath)) {
    app.use(
      '/assets',
      express.static(publicAssetsPath, {
        dotfiles: 'deny',
        maxAge: '365d',
        immutable: true,
        etag: true,
      })
    );
  }

  const distPath = path.join(process.cwd(), 'dist');
  if (process.env.NODE_ENV !== 'production' || !fs.existsSync(path.join(distPath, 'index.html'))) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Never cache Service Worker or WebApp manifests as immutable so 10M+ users receive instant updates
    app.get(
      ['/sw.js', '/registerSW.js', '/manifest.json', '/manifest.webmanifest', '/tonconnect-manifest.json'],
      (req, res, next) => {
      const filePath = path.join(distPath, req.path.replace(/^\/+/, ''));
      if (!fs.existsSync(filePath)) {
        next();
        return;
      }
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(filePath);
    });

    app.use(
      express.static(distPath, {
        dotfiles: 'deny',
        index: false,
        maxAge: '365d',
        immutable: true,
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader(
        'Cache-Control',
        'public, max-age=0, must-revalidate, stale-while-revalidate=60'
      );
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Zero-Leakage Global Error Handler
  app.use(
    (
      err: Error & { status?: number; type?: string },
      _req: Request,
      res: Response,
      _next: NextFunction
    ) => {
      if (err?.type === 'entity.too.large' || err?.status === 413) {
        res.status(413).json({ ok: false, error: 'Payload too large' });
        return;
      }
      if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({ ok: false, error: 'Malformed JSON payload' });
        return;
      }
      res.status(500).json({ ok: false, error: 'Internal server error' });
    }
  );

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[RatsRace Worker ${process.pid}] Running on http://localhost:${PORT} (SQLite WAL Ready)`
    );

    // Run automated 8-stage Bot PV Retention + Daily Reset Dispatcher on ONLY 1 designated worker
    const isDesignatedRetentionScheduler = !cluster.isWorker || cluster.worker?.id === 1;
    if (isDesignatedRetentionScheduler) {
      // Register clean Telegram bot slash commands once on boot
      const bootBotToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
      if (bootBotToken) {
        fetch(`https://api.telegram.org/bot${bootBotToken}/setMyCommands`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            commands: [
              { command: 'start', description: 'شروع بازی RatsRace • Launch RatsRace' },
              { command: 'notify', description: 'تنظیمات اعلان‌های هوشمند • Alert Settings' },
              { command: 'mute', description: 'بی‌صدا کردن یادآورها • Mute reminders' },
              { command: 'unmute', description: 'فعال‌سازی مجدد یادآورها • Enable reminders' },
            ],
          }),
        }).catch(() => {});
      }

      let dispatchInProgress = false;
      let rateLimitBackoffUntilMs = 0;
      const sweepIntervalMs = Math.max(
        15_000,
        (Number(process.env.RETENTION_SWEEP_INTERVAL_SEC) || 45) * 1000
      );

      const runRetentionSweep = async () => {
        if (dispatchInProgress || Date.now() < rateLimitBackoffUntilMs) return;
        const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
        if (!botToken) return;

        const cfg = dbEngine.getBotOwnerConfig();
        if (cfg.retentionNotificationsEnabled === false || cfg.maintenanceMode) return;

        dispatchInProgress = true;
        try {
          const publicAppUrl = (
            process.env.PUBLIC_APP_URL ||
            process.env.APP_URL ||
            ''
          ).trim();

          // 1. Progressive 8-Stage Offline Retention Alerts
          const candidates = dbEngine.getDueRetentionCandidates({
            limit: 25,
            include3HourStage: cfg.include3HourVaultReminder !== false,
          });

          for (const { user, stage } of candidates) {
            if (!user.telegramId || isSyntheticGuestTelegramId(user.telegramId)) {
              dbEngine.markUserBotDmUnreachable(user.telegramId);
              continue;
            }

            const payload = buildRetentionTelegramMessagePayload({
              player: user,
              stageId: stage.id,
              appUrl: publicAppUrl,
              officialChannelHandle: cfg.officialChannelHandle,
              botUsername: cfg.botUsername,
            });

            try {
              const resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  chat_id: user.telegramId,
                  ...payload,
                }),
              });

              if (resp.ok) {
                dbEngine.markRetentionStageSent(user.telegramId, stage.stageNumber);
              } else if (resp.status === 403 || resp.status === 400) {
                // User blocked bot, deactivated Telegram account, or never started chat
                dbEngine.markUserBotDmUnreachable(user.telegramId);
              } else if (resp.status === 429) {
                const errJson = (await resp.json().catch(() => null)) as {
                  parameters?: { retry_after?: number };
                } | null;
                const retrySec = Math.max(5, Number(errJson?.parameters?.retry_after) || 15);
                rateLimitBackoffUntilMs = Date.now() + retrySec * 1000;
                break;
              }
            } catch {
              // Network hiccup — retry on next sweep
              break;
            }

            // Token-bucket pacing: 45ms gap (~22 msgs/sec), safely below Telegram's 30 msgs/sec cap
            await new Promise((r) => setTimeout(r, 45));
          }

          // 2. Daily Fresh Challenges Reset Alert (sent once/day after 04:00 UTC to active players who haven't opened today)
          const nowDate = new Date();
          if (Date.now() >= rateLimitBackoffUntilMs && nowDate.getUTCHours() >= 4) {
            const todayUtcKey = nowDate.toISOString().slice(0, 10);
            const resetTargets = dbEngine.getDueDailyResetCandidates({
              todayUtcKey,
              nowMs: nowDate.getTime(),
              limit: 20,
            });

            for (const target of resetTargets) {
              const resetPayload = buildLocalizedDailyResetPayload({
                lang: target.lang,
                displayName: target.displayName,
                streakDay: target.streakDay,
                appUrl: publicAppUrl,
                botUsername: cfg.botUsername,
              });

              try {
                const resp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    chat_id: target.telegramId,
                    ...resetPayload,
                  }),
                });

                if (resp.ok) {
                  dbEngine.markDailyResetNotified(target.telegramId, todayUtcKey);
                } else if (resp.status === 403 || resp.status === 400) {
                  dbEngine.markBotDmReachable(target.telegramId, false);
                } else if (resp.status === 429) {
                  const errJson = (await resp.json().catch(() => null)) as {
                    parameters?: { retry_after?: number };
                  } | null;
                  const retrySec = Math.max(5, Number(errJson?.parameters?.retry_after) || 15);
                  rateLimitBackoffUntilMs = Date.now() + retrySec * 1000;
                  break;
                }
              } catch {
                break;
              }

              await new Promise((r) => setTimeout(r, 45));
            }
          }
        } finally {
          dispatchInProgress = false;
        }
      };

      const retentionTimer = setInterval(() => {
        void runRetentionSweep();
      }, sweepIntervalMs);
      retentionTimer.unref?.();
    }
  });
}

// Horizontal Multi-Core Node Cluster Supervisor (enable with CLUSTER_WORKERS=auto or N > 1)
const rawClusterWorkers = (process.env.CLUSTER_WORKERS || '1').trim().toLowerCase();
const targetWorkers =
  rawClusterWorkers === 'auto'
    ? Math.max(1, Math.min(16, os.availableParallelism()))
    : Math.max(1, Math.min(32, Number.parseInt(rawClusterWorkers, 10) || 1));

if (targetWorkers > 1 && cluster.isPrimary) {
  if (!process.env.SESSION_HMAC_SECRET && !process.env.RATSRACE_CLUSTER_EPHEMERAL_SECRET) {
    process.env.RATSRACE_CLUSTER_EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');
  }
  console.log(
    `[RatsRace Primary ${process.pid}] Spawning ${targetWorkers} high-throughput worker processes...`
  );
  for (let i = 0; i < targetWorkers; i++) {
    cluster.fork();
  }
  cluster.on('exit', (worker, code, signal) => {
    console.warn(
      `[RatsRace Primary] Worker ${worker.process.pid} exited (${signal || code}). Respawning in 500ms...`
    );
    setTimeout(() => cluster.fork(), 500);
  });
} else {
  void startWorkerServer();
}
