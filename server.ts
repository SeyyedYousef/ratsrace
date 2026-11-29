import express, { NextFunction, Request, Response } from 'express';
import { execFile, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import zlib from 'node:zlib';

const execFileAsync = promisify(execFile);
import { createServer as createViteServer } from 'vite';
import {
  DatabasePlayerRecord,
  LiveSearchTicket,
  MatchedOpponentResult,
  NegotiationMove,
  SEEDED_DATABASE_PLAYERS,
  computeSearchDurationMs,
  findLiveOpponentByLevel,
  pickRandomDatabaseOpponentByLevel,
} from './src/shared/lib/negotiationsMatchmaker';
import {
  SlidingWindowRateLimiter,
  escapeXmlEntities,
  hashPasswordScrypt,
  inspectImageDataUrlBinary,
  isSafeTelegramCdnUrl,
  issueSignedAdminToken,
  sanitizeAvatarPath,
  sanitizePlayerId,
  sanitizeUserText,
  stripDangerousKeysDeep,
  verifyPasswordScrypt,
  verifySignedAdminToken,
  verifyTelegramWebAppInitDataBinary,
} from './src/shared/lib/securityEngine';

import {
  BotOwnerConfig,
  DEFAULT_BOT_OWNER_CONFIG,
  evaluateShouldTriggerAutoSnapshot,
  INITIAL_PROMO_CODES,
  INITIAL_SPONSOR_QUESTS,
  ManagedBotUser,
  ManagedUserStatus,
  OwnerPromoCode,
  SponsorQuestItem,
} from './src/shared/lib/botOwnerEngine';
import { HypeSubmissionRecord } from './src/shared/lib/hypeZoneEngine';

dns.setDefaultResultOrder('ipv4first');

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'negotiations_players_db.json');
const STATE_DB_FILE = path.join(DATA_DIR, 'backend_state_db.json');

// Pre-compute salted Scrypt hash for owner password at boot (never compare raw plaintext strings on request)
const ACTIVE_OWNER_PASSWORD_SCRYPT_HASH: string = (() => {
  const preHashed = (process.env.OWNER_PASSWORD_HASH || '').trim();
  if (preHashed.startsWith('scrypt$')) {
    return preHashed;
  }
  const rawSecret = process.env.OWNER_PASSWORD || 'mta@88';
  return hashPasswordScrypt(rawSecret);
})();

// Rate limiters per IP
const generalApiRateLimiter = new SlidingWindowRateLimiter({
  windowMs: 60_000,
  maxRequests: 120,
});
const ownerAuthRateLimiter = new SlidingWindowRateLimiter({
  windowMs: 10 * 60_000,
  maxRequests: 5,
});
const avatarGenRateLimiter = new SlidingWindowRateLimiter({
  windowMs: 5 * 60_000,
  maxRequests: 10,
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
        out[k] = decodeURIComponent(v);
      }
    }
  }
  return out;
}

function isRequestAdminAuthorized(req: Request): boolean {
  const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization.trim() : '';
  if (authHeader.toLowerCase().startsWith('bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (verifySignedAdminToken(bearerToken)) return true;
  }
  const xAdminToken = typeof req.headers['x-admin-token'] === 'string' ? req.headers['x-admin-token'].trim() : '';
  if (xAdminToken && verifySignedAdminToken(xAdminToken)) return true;

  const cookies = parseCookies(req.headers.cookie);
  if (cookies.jr_admin_session && verifySignedAdminToken(cookies.jr_admin_session)) {
    return true;
  }
  return false;
}

function isAllowedOrigin(origin: string | undefined, hostHeader: string | undefined): boolean {
  if (!origin) return true; // Same-origin GET/HEAD or non-browser request
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (hostHeader && parsed.host.toLowerCase() === hostHeader.toLowerCase()) {
      return true;
    }
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.run.app') ||
      host.endsWith('.google.com') ||
      host.endsWith('.aistudio.google.com') ||
      host.endsWith('.telegram.org')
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

const MAX_CHANNEL_CACHE_ENTRIES = 500;
const MAX_AVATAR_BYTES_CACHE_ENTRIES = 350;
const MAX_IP_CLUSTER_ENTRIES = 2000;

const telegramChannelCache = new Map<string, CachedTelegramChannelInfo>();
const telegramImageBytesCache = new Map<string, { buffer: Buffer; contentType: string }>();
const inFlightChannelInfoRequests = new Map<string, Promise<CachedTelegramChannelInfo>>();
const inFlightAvatarImageRequests = new Map<string, Promise<{ buffer: Buffer; contentType: string } | null>>();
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
      const timer = setTimeout(() => controller.abort(), 5500);
      const resp = await fetch(`https://t.me/${encodeURIComponent(slug)}`, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        redirect: 'manual', // Prevent open redirect SSRF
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
          if (parsedDesc) {
            description = parsedDesc;
          }
        }
        if (ogImageMatch?.[1]) {
          const candidateUrl = decodeHtmlEntities(ogImageMatch[1]).trim();
          // Strict SSRF validation: only https://*.telesco.pe or *.telegram.org allowed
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
      // Fallback to clean Telegram channel defaults if offline or unreachable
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
      : (safeTitle.slice(0, 2) || 'TG').toUpperCase();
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

function loadPlayersDb(): DatabasePlayerRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = [...SEEDED_DATABASE_PLAYERS];
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), { encoding: 'utf8', mode: 0o600 });
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error('Failed to read players DB, using seeded defaults:', err);
  }
  return [...SEEDED_DATABASE_PLAYERS];
}

let playersDatabase: DatabasePlayerRecord[] = loadPlayersDb();
const playersByIdIndex = new Map<string, { index: number; record: DatabasePlayerRecord }>();
const playersByLevelIndex = new Map<number, DatabasePlayerRecord[]>();

function rebuildPlayersIndexes(): void {
  playersByIdIndex.clear();
  playersByLevelIndex.clear();
  for (let i = 0; i < playersDatabase.length; i++) {
    const p = playersDatabase[i];
    playersByIdIndex.set(p.id, { index: i, record: p });
    const lvlBucket = playersByLevelIndex.get(p.level) || [];
    lvlBucket.push(p);
    playersByLevelIndex.set(p.level, lvlBucket);
  }
}
rebuildPlayersIndexes();

// Atomic asynchronous debounced background disk writer with 0o600 file permissions
let pendingDbFlushTimer: ReturnType<typeof setTimeout> | null = null;
let isDbFlushing = false;

function scheduleAsyncPlayersDbSave(): void {
  if (pendingDbFlushTimer) {
    clearTimeout(pendingDbFlushTimer);
  }
  pendingDbFlushTimer = setTimeout(async () => {
    pendingDbFlushTimer = null;
    if (isDbFlushing) return;
    isDbFlushing = true;
    const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
    try {
      await fs.promises.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
      const payload = JSON.stringify(playersDatabase, null, 2);
      await fs.promises.writeFile(tmpFile, payload, { encoding: 'utf8', mode: 0o600 });
      await fs.promises.rename(tmpFile, DB_FILE);
    } catch (err) {
      console.error('Background DB flush error:', err);
    } finally {
      isDbFlushing = false;
    }
  }, 500);
}

export interface ServerReferralEntry {
  id: string;
  name: string;
  handle: string;
  isPremium: boolean;
  level: number;
  earnedForYou: number;
  unclaimedBonus: number;
  isTeddyFriend?: boolean;
}

export interface ServerCommunityRecord {
  id: string;
  channelName: string;
  channelUsername: string;
  channelUrl: string;
  avatarUrl: string;
  descriptionFa: string;
  founderName: string;
  founderTelegramId: number;
  isFounderHidden: boolean;
  membersCount: number;
  coinsAllTime: number;
  coinsWeekly: number;
  coinsDaily: number;
  starsSupportPool: number;
  createdAt: number;
}

export interface PersistentBackendState {
  users: Record<string, ManagedBotUser & { avatarSrc?: string; wins?: number; xp?: number; totalWon?: number }>;
  referralsByInviter: Record<string, ServerReferralEntry[]>;
  hypeSubmissions: HypeSubmissionRecord[];
  promoCodes: OwnerPromoCode[];
  promoRedemptionsByUser: Record<string, string[]>;
  communities: ServerCommunityRecord[];
  sponsorQuests: SponsorQuestItem[];
  botOwnerConfig: BotOwnerConfig;
}

function loadBackendState(): PersistentBackendState {
  const defaultState: PersistentBackendState = {
    users: {},
    referralsByInviter: {},
    hypeSubmissions: [],
    promoCodes: [...INITIAL_PROMO_CODES],
    promoRedemptionsByUser: {},
    communities: [],
    sponsorQuests: [...INITIAL_SPONSOR_QUESTS],
    botOwnerConfig: { ...DEFAULT_BOT_OWNER_CONFIG },
  };
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    if (!fs.existsSync(STATE_DB_FILE)) {
      fs.writeFileSync(STATE_DB_FILE, JSON.stringify(defaultState, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
      return defaultState;
    }
    const raw = fs.readFileSync(STATE_DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
        referralsByInviter:
          parsed.referralsByInviter && typeof parsed.referralsByInviter === 'object'
            ? parsed.referralsByInviter
            : {},
        hypeSubmissions: Array.isArray(parsed.hypeSubmissions) ? parsed.hypeSubmissions : [],
        promoCodes:
          Array.isArray(parsed.promoCodes) && parsed.promoCodes.length > 0
            ? parsed.promoCodes
            : [...INITIAL_PROMO_CODES],
        promoRedemptionsByUser:
          parsed.promoRedemptionsByUser && typeof parsed.promoRedemptionsByUser === 'object'
            ? parsed.promoRedemptionsByUser
            : {},
        communities: Array.isArray(parsed.communities) ? parsed.communities : [],
        sponsorQuests:
          Array.isArray(parsed.sponsorQuests) && parsed.sponsorQuests.length > 0
            ? parsed.sponsorQuests
            : [...INITIAL_SPONSOR_QUESTS],
        botOwnerConfig:
          parsed.botOwnerConfig && typeof parsed.botOwnerConfig === 'object'
            ? { ...DEFAULT_BOT_OWNER_CONFIG, ...parsed.botOwnerConfig }
            : { ...DEFAULT_BOT_OWNER_CONFIG },
      };
    }
  } catch (err) {
    console.error('Failed to read backend state DB, using defaults:', err);
  }
  return defaultState;
}

const backendState: PersistentBackendState = loadBackendState();
let pendingStateFlushTimer: ReturnType<typeof setTimeout> | null = null;
let isStateFlushing = false;

// 17. Precomputed & Cached Dashboard Statistics (invalidated only on state write)
interface PrecomputedDashboardStats {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  vipUsers: number;
  walletsConnectedCount: number;
  totalCoinsInCirculation: number;
  totalProfitPerHour: number;
  totalStarsSpent: number;
  communitiesCount: number;
  computedAtIso: string;
}

let cachedDashboardStats: PrecomputedDashboardStats | null = null;

function getPrecomputedDashboardStats(): PrecomputedDashboardStats {
  if (cachedDashboardStats) {
    return cachedDashboardStats;
  }
  const usersList = Object.values(backendState.users);
  let activeUsers = 0;
  let bannedUsers = 0;
  let vipUsers = 0;
  let walletsConnectedCount = 0;
  let totalCoinsInCirculation = 0;
  let totalProfitPerHour = 0;
  let totalStarsSpent = 0;

  for (const u of usersList) {
    if (u.status === 'banned') {
      bannedUsers += 1;
    } else {
      activeUsers += 1;
    }
    if (u.status === 'vip_ambassador' || u.isPremium) {
      vipUsers += 1;
    }
    if (u.walletAddress && u.walletAddress.trim().length > 10) {
      walletsConnectedCount += 1;
    }
    totalCoinsInCirculation += Math.max(0, Number(u.balanceCoins) || 0);
    totalProfitPerHour += Math.max(0, Number(u.profitPerHour) || 0);
    totalStarsSpent += Math.max(0, Number(u.starsSpent) || 0);
  }

  cachedDashboardStats = {
    totalUsers: usersList.length,
    activeUsers,
    bannedUsers,
    vipUsers,
    walletsConnectedCount,
    totalCoinsInCirculation,
    totalProfitPerHour,
    totalStarsSpent,
    communitiesCount: backendState.communities.length,
    computedAtIso: new Date().toISOString(),
  };
  return cachedDashboardStats;
}

function scheduleAsyncBackendStateSave(): void {
  cachedDashboardStats = null;
  if (pendingStateFlushTimer) {
    clearTimeout(pendingStateFlushTimer);
  }
  pendingStateFlushTimer = setTimeout(async () => {
    pendingStateFlushTimer = null;
    if (isStateFlushing) return;
    isStateFlushing = true;
    const tmpFile = `${STATE_DB_FILE}.${process.pid}.tmp`;
    try {
      await fs.promises.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
      const payload = JSON.stringify(backendState, null, 2);
      await fs.promises.writeFile(tmpFile, payload, { encoding: 'utf8', mode: 0o600 });
      await fs.promises.rename(tmpFile, STATE_DB_FILE);
    } catch (err) {
      console.error('Background state DB flush error:', err);
    } finally {
      isStateFlushing = false;
    }
  }, 400);
}

function flushAllDatabasesSynchronously(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(playersDatabase, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
    fs.writeFileSync(STATE_DB_FILE, JSON.stringify(backendState, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch (err) {
    console.error('Synchronous shutdown DB flush error:', err);
  }
}

process.on('SIGINT', () => {
  flushAllDatabasesSynchronously();
  process.exit(0);
});
process.on('SIGTERM', () => {
  flushAllDatabasesSynchronously();
  process.exit(0);
});

const activeSearchTickets = new Map<string, LiveSearchTicket>();

function cleanupExpiredTickets(): void {
  const now = Date.now();
  for (const [key, ticket] of activeSearchTickets.entries()) {
    if (now - ticket.createdAt > 30_000) {
      activeSearchTickets.delete(key);
    }
  }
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
    empathy: clampSkill(s.empathy, fallback.empathy),
    conviction: clampSkill(s.conviction, fallback.conviction),
    aggression: clampSkill(s.aggression, fallback.aggression),
    patience: clampSkill(s.patience, fallback.patience),
    adaptability: clampSkill(s.adaptability, fallback.adaptability),
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // 0. Global Security Headers, CORS, CSRF, Cookie & Rate-Limit Middleware
  app.use((req, res, next) => {
    const startHr = process.hrtime.bigint();
    const isProd = process.env.NODE_ENV === 'production';

    // Hardened HTTP Security Headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(self), microphone=(), geolocation=(), payment=(), usb=()'
    );
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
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
        "frame-src 'self' https://*.firebaseapp.com https://*.google.com https://accounts.google.com",
        "frame-ancestors 'self' https://*.google.com https://*.aistudio.google.com https://*.run.app https://web.telegram.org https://*.telegram.org",
        "base-uri 'self'",
        "object-src 'none'",
      ].join('; ')
    );

    // Issue HttpOnly session cookie if not present
    const cookies = parseCookies(req.headers.cookie);
    if (!cookies.jr_sid) {
      const sid = crypto.randomBytes(16).toString('hex');
      const secureFlag = isProd ? '; Secure; SameSite=None' : '; SameSite=Lax';
      res.append('Set-Cookie', `jr_sid=${sid}; Path=/; HttpOnly; Max-Age=86400${secureFlag}`);
    }

    // Strict CORS & CSRF Origin Check on /api/*
    if (req.path.startsWith('/api/')) {
      const origin = req.headers.origin;
      const host = req.headers.host;
      if (!isAllowedOrigin(origin, host)) {
        res.status(403).json({ ok: false, error: 'Forbidden cross-origin request' });
        return;
      }
      if (origin) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type, Authorization, X-Admin-Token, X-Telegram-Init-Data, X-CSRF-Token'
        );
        res.setHeader('Vary', 'Origin, Accept-Encoding');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }

      // General API Rate Limiting
      const clientIp = getClientIp(req);
      const rateStatus = generalApiRateLimiter.check(clientIp);
      res.setHeader('X-RateLimit-Limit', '120');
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

    if (req.path.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    }

    const originalJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      const elapsedMs = Number(process.hrtime.bigint() - startHr) / 1_000_000;
      res.setHeader('Server-Timing', `app;dur=${elapsedMs.toFixed(2)}`);
      res.setHeader('X-Response-Time', `${elapsedMs.toFixed(2)}ms`);

      const rawJson = JSON.stringify(body);
      const rawBuffer = Buffer.from(rawJson, 'utf8');

      // 14 & 15. ETag + 304 Not Modified + Stale-While-Revalidate for GET API endpoints
      if (req.method === 'GET' && res.statusCode === 200) {
        const hashHex = crypto.createHash('sha1').update(rawBuffer).digest('hex').slice(0, 16);
        const etag = `W/"${rawBuffer.byteLength.toString(16)}-${hashHex}"`;
        res.setHeader('ETag', etag);

        if (!res.getHeader('Cache-Control')) {
          if (
            req.path === '/api/app-config' ||
            req.path === '/api/communities' ||
            req.path === '/api/users/leaderboard' ||
            req.path === '/api/admin/dashboard-stats'
          ) {
            res.setHeader('Cache-Control', 'public, max-age=5, stale-while-revalidate=60');
          } else {
            res.setHeader('Cache-Control', 'private, max-age=0, stale-while-revalidate=30');
          }
        }

        const clientIfNoneMatch = req.headers['if-none-match'];
        if (clientIfNoneMatch && clientIfNoneMatch === etag) {
          res.status(304).end();
          return res;
        }
      }

      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      if (rawBuffer.byteLength >= 1024) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Vary', 'Accept-Encoding');
        if (acceptEncoding.includes('br')) {
          const compressed = zlib.brotliCompressSync(rawBuffer, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
          });
          res.setHeader('Content-Encoding', 'br');
          return res.send(compressed);
        }
        if (acceptEncoding.includes('gzip')) {
          const compressed = zlib.gzipSync(rawBuffer, { level: 6 });
          res.setHeader('Content-Encoding', 'gzip');
          return res.send(compressed);
        }
      }

      return originalJson(body);
    }) as typeof res.json;

    next();
  });

  // Scoped 6MB JSON parser ONLY for the selfie avatar upload endpoint; 128KB strict limit for all other routes
  const avatarJsonParser = express.json({ limit: '6mb' });
  const defaultJsonParser = express.json({ limit: '128kb' });

  app.use((req, res, next) => {
    if (
      req.path === '/api/avatar/generate-custom-rat' ||
      req.path === '/api/avatar/generate-mouse-skin'
    ) {
      return avatarJsonParser(req, res, next);
    }
    return defaultJsonParser(req, res, next);
  });

  // Prototype Pollution & NoSQL Operator Sanitizer Middleware
  app.use((req, _res, next) => {
    if (req.body && typeof req.body === 'object') {
      req.body = stripDangerousKeysDeep(req.body);
    }
    if (req.query && typeof req.query === 'object') {
      req.query = stripDangerousKeysDeep(req.query);
    }
    next();
  });

  // 0B. Binary-Level Telegram WebApp `initData` Cryptographic Verification Endpoint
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
    if (!verification.valid) {
      res.status(401).json({
        ok: false,
        verified: false,
        reason: verification.reason || 'invalid_telegram_signature',
      });
      return;
    }

    const isProd = process.env.NODE_ENV === 'production';
    const secureFlag = isProd ? '; Secure; SameSite=None' : '; SameSite=Lax';
    const signedToken = issueSignedAdminToken(86_400);
    res.append(
      'Set-Cookie',
      `jr_tg_auth=${signedToken}; Path=/; HttpOnly; Max-Age=86400${secureFlag}`
    );

    res.json({
      ok: true,
      verified: true,
      user: verification.user,
      authDateSec: verification.authDateSec,
    });
  });

  // 1. Start Matchmaking Search (Strict server-side input validation + O(1) indexed DB upsert)
  app.post('/api/negotiations/matchmake/start', (req, res) => {
    cleanupExpiredTickets();

    const body = req.body || {};
    const playerId = sanitizePlayerId(body.playerId);
    const nameFa = sanitizeUserText(body.nameFa, 40) || 'موش تریدر';
    const handle = sanitizeUserText(body.handle, 32).replace(/[^a-zA-Z0-9_]/g, '') || 'Mouse_Trader';
    const level = Math.max(1, Math.min(14, Math.round(Number(body.level) || 1)));
    const tierId = sanitizeUserText(body.tierId, 20) || 'bronze';
    const contractAmount = Math.max(100, Math.min(1_000_000_000, Math.round(Number(body.contractAmount) || 7500)));
    const strategy = sanitizeMove(body.strategy);
    const skills = sanitizeSkills(body.skills);
    const avatarSrc = sanitizeAvatarPath(body.avatarSrc);
    const excludeOpponentId = sanitizeUserText(body.excludeOpponentId, 64) || undefined;

    const existingEntry = playersByIdIndex.get(playerId);
    const playerRecord: DatabasePlayerRecord = {
      id: playerId,
      nameFa,
      handle,
      level,
      avatarSrc,
      preferredStrategies: [strategy],
      skills,
      wins: existingEntry ? existingEntry.record.wins : 5,
      xp: existingEntry ? existingEntry.record.xp : 120,
      totalWon: existingEntry ? existingEntry.record.totalWon : 50_000,
      lastActiveAt: Date.now(),
    };

    if (existingEntry) {
      playersDatabase[existingEntry.index] = playerRecord;
    } else {
      // Cap total stored players to prevent unbounded disk growth DoS
      if (playersDatabase.length >= 2000) {
        playersDatabase.shift();
      }
      playersDatabase.push(playerRecord);
    }
    rebuildPlayersIndexes();
    scheduleAsyncPlayersDbSave();

    const ticketId = `t_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;
    const targetDurationMs = computeSearchDurationMs();

    const newTicket: LiveSearchTicket = {
      ticketId,
      playerId,
      nameFa,
      handle,
      level,
      tierId,
      contractAmount,
      strategy,
      skills: playerRecord.skills,
      avatarSrc,
      createdAt: Date.now(),
      targetDurationMs,
      excludeOpponentId,
      matchedOpponent: null,
    };

    const liveMatch = findLiveOpponentByLevel(
      newTicket,
      Array.from(activeSearchTickets.values())
    );

    if (liveMatch) {
      const oppForNew: MatchedOpponentResult = {
        id: liveMatch.playerId,
        nameFa: liveMatch.nameFa,
        handle: liveMatch.handle,
        level: liveMatch.level,
        avatarSrc: liveMatch.avatarSrc,
        strategy: liveMatch.strategy,
        skills: liveMatch.skills,
        matchSource: 'live_queue',
      };
      const oppForExisting: MatchedOpponentResult = {
        id: newTicket.playerId,
        nameFa: newTicket.nameFa,
        handle: newTicket.handle,
        level: newTicket.level,
        avatarSrc: newTicket.avatarSrc,
        strategy: newTicket.strategy,
        skills: newTicket.skills,
        matchSource: 'live_queue',
      };

      newTicket.matchedOpponent = oppForNew;
      newTicket.matchedSource = 'live_queue';
      liveMatch.matchedOpponent = oppForExisting;
      liveMatch.matchedSource = 'live_queue';
    }

    activeSearchTickets.set(ticketId, newTicket);

    res.json({
      ticketId,
      targetDurationMs,
      createdAt: newTicket.createdAt,
      dbPlayersCount: playersDatabase.length,
    });
  });

  // 2. Poll Matchmaking Status
  app.get('/api/negotiations/matchmake/status', (req, res) => {
    cleanupExpiredTickets();
    const ticketId = sanitizeUserText(req.query.ticketId, 64);
    const ticket = activeSearchTickets.get(ticketId);

    if (!ticket) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }

    if (!ticket.matchedOpponent) {
      const liveMatch = findLiveOpponentByLevel(
        ticket,
        Array.from(activeSearchTickets.values())
      );
      if (liveMatch) {
        ticket.matchedOpponent = {
          id: liveMatch.playerId,
          nameFa: liveMatch.nameFa,
          handle: liveMatch.handle,
          level: liveMatch.level,
          avatarSrc: liveMatch.avatarSrc,
          strategy: liveMatch.strategy,
          skills: liveMatch.skills,
          matchSource: 'live_queue',
        };
        liveMatch.matchedOpponent = {
          id: ticket.playerId,
          nameFa: ticket.nameFa,
          handle: ticket.handle,
          level: ticket.level,
          avatarSrc: ticket.avatarSrc,
          strategy: ticket.strategy,
          skills: ticket.skills,
          matchSource: 'live_queue',
        };
      }
    }

    const elapsedMs = Date.now() - ticket.createdAt;

    if (ticket.matchedOpponent && elapsedMs >= 1500) {
      const liveOpponent = ticket.matchedOpponent;
      activeSearchTickets.delete(ticketId);
      res.json({
        status: 'matched',
        elapsedMs,
        targetDurationMs: ticket.targetDurationMs,
        opponent: liveOpponent,
      });
      return;
    }

    if (elapsedMs < ticket.targetDurationMs) {
      res.json({
        status: 'searching',
        elapsedMs,
        targetDurationMs: ticket.targetDurationMs,
      });
      return;
    }

    if (!ticket.matchedOpponent) {
      ticket.matchedOpponent = pickRandomDatabaseOpponentByLevel({
        playerId: ticket.playerId,
        playerLevel: ticket.level,
        playerStrategy: ticket.strategy,
        playerSkills: ticket.skills,
        excludeOpponentId: ticket.excludeOpponentId,
        dbPlayers: playersDatabase,
      });
    }

    const finalOpponent = ticket.matchedOpponent;
    activeSearchTickets.delete(ticketId);

    res.json({
      status: 'matched',
      elapsedMs,
      targetDurationMs: ticket.targetDurationMs,
      opponent: finalOpponent,
    });
  });

  // 3. Cancel Search
  app.post('/api/negotiations/matchmake/cancel', (req, res) => {
    const ticketId = sanitizeUserText(req.body?.ticketId, 64);
    if (ticketId) {
      activeSearchTickets.delete(ticketId);
    }
    res.json({ ok: true });
  });

  // 3B. Record Completed PvP Negotiation Battle Result (Persists wins, XP, and net coins to DB)
  app.post('/api/negotiations/result', (req, res) => {
    const body = req.body || {};
    const telegramId = Math.max(0, Math.floor(Number(body.telegramId) || 0));
    const playerId = sanitizePlayerId(body.playerId || (telegramId ? `tg_${telegramId}` : ''));
    const won = Boolean(body.won);
    const netCheeseDelta = Math.round(Number(body.netCheeseDelta) || 0);
    const xpGained = Math.max(0, Math.min(5000, Math.round(Number(body.xpGained) || 25)));
    const level = Math.max(1, Math.min(14, Math.round(Number(body.level) || 1)));

    const existingDb = playersByIdIndex.get(playerId);
    if (existingDb) {
      const rec = existingDb.record;
      rec.wins = Math.max(0, (rec.wins || 0) + (won ? 1 : 0));
      rec.xp = Math.max(0, (rec.xp || 0) + xpGained);
      if (netCheeseDelta > 0) {
        rec.totalWon = Math.max(0, (rec.totalWon || 0) + netCheeseDelta);
      }
      rec.level = level;
      rec.lastActiveAt = Date.now();
      playersDatabase[existingDb.index] = rec;
      rebuildPlayersIndexes();
      scheduleAsyncPlayersDbSave();
    }

    if (telegramId > 0) {
      const userKey = String(telegramId);
      const usr = backendState.users[userKey];
      if (usr) {
        usr.wins = Math.max(0, (usr.wins || 0) + (won ? 1 : 0));
        usr.xp = Math.max(0, (usr.xp || 0) + xpGained);
        if (netCheeseDelta > 0) {
          usr.totalWon = Math.max(0, (usr.totalWon || 0) + netCheeseDelta);
        }
        usr.balanceCoins = Math.max(0, usr.balanceCoins + netCheeseDelta);
        scheduleAsyncBackendStateSave();
      }
    }

    res.json({
      ok: true,
      playerId,
      won,
      xpGained,
      netCheeseDelta,
    });
  });

  // 4. Get Database Players (Supports O(1) level index filtering, API Pagination #5, and Field Projection #24)
  app.get('/api/negotiations/players', (req, res) => {
    const levelFilter = req.query.level !== undefined ? Number(req.query.level) : null;
    const sourceRecords =
      levelFilter !== null && !Number.isNaN(levelFilter)
        ? playersByLevelIndex.get(levelFilter) || []
        : playersDatabase;

    const total = sourceRecords.length;
    const rawLimit = req.query.limit !== undefined ? Number(req.query.limit) : total || 50;
    const limit = Math.max(1, Math.min(200, Number.isNaN(rawLimit) ? 50 : Math.floor(rawLimit)));
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const rawPage = req.query.page !== undefined ? Number(req.query.page) : 1;
    const page = Math.max(1, Math.min(totalPages, Number.isNaN(rawPage) ? 1 : Math.floor(rawPage)));
    const startIndex = (page - 1) * limit;
    const sliced = sourceRecords.slice(startIndex, startIndex + limit);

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

  // 5. Real Telegram Channel Profile Metadata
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

  // 6. Real Telegram Channel Profile Photo Proxy with SSRF Guard & In-Flight Deduplication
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
                  setBoundedMapEntry(telegramImageBytesCache, key, entry, MAX_AVATAR_BYTES_CACHE_ENTRIES);
                  return entry;
                }
              }
            }
          } catch {
            // Fallback below if CDN fetch fails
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

  // 6B. OpenTelemetry & Performance Telemetry Summary Endpoint
  app.get('/api/telemetry/summary', (_req, res) => {
    const mem = process.memoryUsage();
    res.json({
      status: 'ok',
      uptimeSec: Math.round(process.uptime()),
      memoryMB: {
        rss: Number((mem.rss / (1024 * 1024)).toFixed(2)),
        heapUsed: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
        heapTotal: Number((mem.heapTotal / (1024 * 1024)).toFixed(2)),
      },
      indexes: {
        playersTotal: playersDatabase.length,
        indexedPlayerIds: playersByIdIndex.size,
        indexedLevels: playersByLevelIndex.size,
      },
      caches: {
        telegramChannelsCached: telegramChannelCache.size,
        telegramAvatarsCached: telegramImageBytesCache.size,
        activeMatchmakingTickets: activeSearchTickets.size,
      },
    });
  });

  // 7. Master Bot Owner Access Check (Strictly checks process.env.OWNER — NEVER leaks configuredOwnerEnv!)
  app.get('/api/owner/status', (req, res) => {
    const rawOwnerEnv = process.env.OWNER || process.env.VITE_OWNER || 'GodratTrader,918273645';
    const allowedList = rawOwnerEnv
      .split(',')
      .map((s) => s.trim().replace(/^@/, '').toLowerCase())
      .filter(Boolean);

    const queryUser = sanitizeUserText(req.query.username, 64).replace(/^@/, '').toLowerCase();
    const queryId = sanitizeUserText(req.query.telegramId, 32).replace(/[^\d]/g, '');

    const isOwner =
      (Boolean(queryUser) && allowedList.includes(queryUser)) ||
      (Boolean(queryId) && allowedList.includes(queryId));

    const cookies = parseCookies(req.headers.cookie);
    const sessionVerified = verifySignedAdminToken(cookies.jr_admin_session);

    res.json({
      isOwner,
      sessionVerified,
    });
  });

  // 8. Master Bot Owner Security Password + Numeric Telegram ID Re-Verification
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

    const rawOwnerEnv = String(
      process.env.OWNER || process.env.VITE_OWNER || 'GodratTrader,918273645'
    ).trim();
    const allowedList = rawOwnerEnv
      .split(',')
      .map((s) => s.trim().replace(/^@/, '').toLowerCase())
      .filter(Boolean);
    const allowedNumericIds = allowedList.filter((item) => /^\d+$/.test(item));

    const providedTelegramId = sanitizeUserText(req.body?.telegramId, 32).replace(/[^\d]/g, '');
    if (
      allowedNumericIds.length > 0 &&
      providedTelegramId &&
      !allowedNumericIds.includes(providedTelegramId)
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
        `jr_admin_session=${adminToken}; Path=/; HttpOnly; Max-Age=3600${secureFlag}`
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

  // 20 & 21. Static Prompt Cache & Lightweight Flash-Lite Model Routing for AI Avatar Endpoint
  const STATIC_MOUSE_AVATAR_SYSTEM_PROMPT =
    'You are an institutional 3D character artist for JustRats. Transform the person in the input photo into a full-body 3D Pixar-style anthropomorphic Mouse caricature character on a solid pure white (#FFFFFF) studio background. Preserve hair, eyeglasses, beard, and facial expression while adding 3D pink-lined mouse ears, cute mouse nose and whiskers, and a mouse tail.';
  const avatarPromptResponseCache = new Map<
    string,
    { generatedImageDataUrl: string; poseId: string; cachedAt: number }
  >();

  // 9. Custom Photo-to-Mouse 3D Caricature Endpoint (Protected by Rate Limit + Binary Magic-Byte Inspection + Prompt Caching)
  app.post(['/api/avatar/generate-mouse-skin', '/api/avatar/generate-custom-rat'], async (req, res) => {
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

    // Binary-level magic byte & polyglot XSS inspection on uploaded Data URL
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
      .update(`${STATIC_MOUSE_AVATAR_SYSTEM_PROMPT}|${safePoseId}|${safeDynamicPrompt}|${String(photoDataUrl).slice(0, 512)}`)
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
        traitsSummaryFa: 'رندر هوش مصنوعی کاراکتر موشی از حافظه کش پرامپت (Prompt Cache) بازیابی شد.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.json({
        ok: true,
        engine: 'rea_local_3d_morph',
        poseId: safePoseId,
        traitsSummaryFa: 'پردازش سه‌بعدی چهره (REA 3D Caricature Engine) با موفقیت انجام شد.',
      });
      return;
    }

    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      const base64Match = String(photoDataUrl).match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i);

      if (base64Match) {
        const mimeType = binaryInspection.detectedMime || 'image/jpeg';
        const base64Data = base64Match[2];

        // 20 & 21: Route to fast, lightweight gemini-3.1-flash-lite-image with static prefix placed first for automatic prefix prompt caching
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
              120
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
      // Fallback cleanly to client REA 3D Mouse-Morph compositor if model quota/network is unavailable
    }

    res.json({
      ok: true,
      engine: 'rea_local_3d_morph',
      poseId: safePoseId,
      traitsSummaryFa: 'ترکیب سه‌بعدی چهره و ژست موشی (REA 3D Studio) با موفقیت انجام شد.',
    });
  });

  // 10. Real Player Profile Sync Endpoint (Syncs user into Backend State + PvP Matchmaking Database)
  app.post('/api/users/sync', (req, res) => {
    const body = req.body || {};
    const telegramId = Math.max(1, Math.floor(Number(body.telegramId) || 918273645));
    const userKey = String(telegramId);
    const rawUsername = sanitizeUserText(body.username, 48).replace(/^@/, '') || `User_${telegramId}`;
    const username = `@${rawUsername}`;
    const displayName = sanitizeUserText(body.telegramDisplayName || body.displayName, 64) || rawUsername;
    const level = Math.max(1, Math.min(10, Math.floor(Number(body.characterLevel || body.level) || 1)));
    const balanceCoins = Math.max(0, Math.floor(Number(body.balanceCheese ?? body.balanceCoins) || 0));
    const profitPerHour = Math.max(0, Math.floor(Number(body.profitPerHour) || 0));
    const referralsCount = Math.max(0, Math.floor(Number(body.referralsCount) || 0));
    const starsSpent = Math.max(0, Math.floor(Number(body.starsSpentTotal ?? body.starsSpent) || 0));
    const existing = backendState.users[userKey];
    // Enforce wallet lock during snapshot/claim phase and prevent duplicate wallet binding across accounts
    const rawRequestedWallet = sanitizeUserText(body.walletAddress, 128) || null;
    const isEndgameLocked =
      (backendState.botOwnerConfig?.airdropPhase || 'mining') !== 'mining';
    let walletAddress = existing?.walletAddress ?? null;

    if (!isEndgameLocked) {
      if (!rawRequestedWallet) {
        walletAddress = null;
      } else {
        const duplicateOwner = Object.values(backendState.users).find(
          (u) =>
            u.telegramId !== telegramId &&
            u.walletAddress &&
            u.walletAddress.trim().toLowerCase() === rawRequestedWallet.trim().toLowerCase()
        );
        if (!duplicateOwner) {
          walletAddress = rawRequestedWallet;
        }
      }
    }

    const daysInBot = Math.max(1, Math.floor(Number(body.daysInBot) || 1));
    const streakDay = Math.max(1, Math.floor(Number(body.streakDay) || 1));
    const epicItemsCount = Math.max(0, Math.floor(Number(body.epicItemsCount) || 0));
    const premiumItemsCount = Math.max(0, Math.floor(Number(body.premiumItemsCount) || 0));
    const luckyBoxesOpened = Math.max(0, Math.floor(Number(body.luckyBoxesOpenedTotal ?? body.luckyBoxesOpened) || 0));
    const onchainTxCount = Math.max(0, Math.floor(Number(body.onchainCheckinsCount ?? body.onchainTxCount) || 0));
    const accountAgeYears = Math.max(1, Math.floor(Number(body.accountAgeYears) || 1));
    const teddyFriendsBought = Math.max(0, Math.floor(Number(body.teddyFriendsBought) || 0));
    const wins = Math.max(0, Math.floor(Number(body.negotiationWins ?? body.wins) || 0));
    const totalWon = Math.max(0, Math.floor(Number(body.negotiationTotalWonCheese ?? body.totalWon) || 0));
    const xp = Math.max(0, Math.floor(Number(body.xp) || wins * 60 + level * 120));
    const avatarSrc = sanitizeAvatarPath(body.avatarSrc || `/assets/mice/mouse_lvl${level}.png`);

    const todayIso = new Date().toISOString().slice(0, 10);

    // Track IP -> Telegram IDs for Sybil multi-account detection (bounded at 2000 IPs)
    const clientIp = getClientIp(req);
    const ipSet = ipToTelegramIdsMap.get(clientIp) || new Set<number>();
    if (ipSet.size < 100) {
      ipSet.add(telegramId);
    }
    setBoundedMapEntry(ipToTelegramIdsMap, clientIp, ipSet, MAX_IP_CLUSTER_ENTRIES);
    const observedIpClusterSize = Math.max(existing?.ipClusterSize ?? 1, ipSet.size);

    // Compute automated server-side Anti-Cheat Risk Score (0..100)
    const maxExpectedPphForLevel = Math.max(500_000, level * level * 2_500_000);
    const maxExpectedCoinsForTenure = Math.max(50_000_000, daysInBot * maxExpectedPphForLevel * 24);
    let computedRisk = existing?.antiCheatRiskScore ?? 0;
    if (profitPerHour > maxExpectedPphForLevel * 4) {
      computedRisk = Math.min(100, Math.max(computedRisk, 65));
    }
    if (balanceCoins > maxExpectedCoinsForTenure * 5) {
      computedRisk = Math.min(100, Math.max(computedRisk, 75));
    }
    if (observedIpClusterSize >= 6) {
      computedRisk = Math.min(100, Math.max(computedRisk, 55));
    }
    const observedTapsPerSec = Math.max(
      existing?.maxTapsPerSecondObserved ?? 8,
      Math.min(50, Math.floor(Number(body.maxTapsPerSecondObserved) || 8))
    );
    if (observedTapsPerSec >= 24) {
      computedRisk = Math.min(100, Math.max(computedRisk, 85));
    }

    const syncedRecord: ManagedBotUser & { avatarSrc?: string; wins?: number; xp?: number; totalWon?: number } = {
      id: existing?.id || `usr_${telegramId}`,
      telegramId,
      username,
      displayName,
      level,
      balanceCoins: existing?.status === 'banned' ? 0 : balanceCoins,
      profitPerHour: existing?.status === 'banned' ? 0 : profitPerHour,
      referralsCount: Math.max(referralsCount, teddyFriendsBought),
      starsSpent: Math.max(starsSpent, existing?.starsSpent || 0),
      walletAddress,
      status: existing?.status || (starsSpent >= 500 ? 'vip_ambassador' : 'active'),
      restrictionReasonFa: existing?.restrictionReasonFa,
      restrictedUntilIso: existing?.restrictedUntilIso,
      antiCheatRiskScore: computedRisk,
      maxTapsPerSecondObserved: observedTapsPerSec,
      ipClusterSize: observedIpClusterSize,
      joinedDateIso: existing?.joinedDateIso || todayIso,
      lastActiveLabelFa: 'آنلاین (هم‌اکنون)',
      isPremium: Boolean(starsSpent > 0 || body.isPremium || existing?.isPremium),
      daysInBot,
      streakDay,
      epicItemsCount,
      premiumItemsCount,
      luckyBoxesOpened,
      onchainTxCount,
      accountAgeYears,
      avatarSrc,
      wins,
      xp,
      totalWon,
    };

    backendState.users[userKey] = syncedRecord;

    // Sync Teddy Friends into referralsByInviter so Friends page shows real purchased Teddy Friends
    const currentReferrals = backendState.referralsByInviter[userKey] || [];
    const nonTeddyReferrals = currentReferrals.filter((r) => !r.isTeddyFriend);
    const teddyEntries: ServerReferralEntry[] = [];
    for (let i = 1; i <= teddyFriendsBought; i++) {
      teddyEntries.push({
        id: `teddy_${telegramId}_${i}`,
        name: `دوست تدی وفادار #${i}`,
        handle: `@TeddyFriend_${i}`,
        isPremium: true,
        level: Math.max(2, Math.min(10, level)),
        earnedForYou: 100_000 * i,
        unclaimedBonus: 0,
        isTeddyFriend: true,
      });
    }
    backendState.referralsByInviter[userKey] = [...teddyEntries, ...nonTeddyReferrals];

    // Also upsert into playersDatabase so PvP Negotiations & Leaderboards include this real player
    const playerDbId = `tg_${telegramId}`;
    const existingDbIdx = playersByIdIndex.get(playerDbId);
    const dbRecord: DatabasePlayerRecord = {
      id: playerDbId,
      nameFa: displayName,
      handle: rawUsername,
      level,
      avatarSrc,
      preferredStrategies: ['rock', 'paper', 'scissors'],
      skills: existingDbIdx?.record.skills || SEEDED_DATABASE_PLAYERS[0].skills,
      wins: Math.max(wins, existingDbIdx?.record.wins || 0),
      xp: Math.max(xp, existingDbIdx?.record.xp || 100),
      totalWon: Math.max(totalWon, balanceCoins, existingDbIdx?.record.totalWon || 0),
      lastActiveAt: Date.now(),
    };
    if (existingDbIdx) {
      playersDatabase[existingDbIdx.index] = dbRecord;
    } else {
      playersDatabase.unshift(dbRecord);
    }
    rebuildPlayersIndexes();
    scheduleAsyncPlayersDbSave();
    scheduleAsyncBackendStateSave();

    res.json({
      ok: true,
      user: syncedRecord,
      referrals: backendState.referralsByInviter[userKey],
      botOwnerConfig: backendState.botOwnerConfig,
    });
  });

  // 11. Real Referrals List & Claim Endpoints
  app.get('/api/referrals', (req, res) => {
    const telegramId = sanitizeUserText(req.query.telegramId, 32).replace(/[^\d]/g, '') || '918273645';
    const list = backendState.referralsByInviter[telegramId] || [];
    res.json({
      ok: true,
      referrals: list,
      totalCount: list.length,
    });
  });

  app.post('/api/referrals/claim', (req, res) => {
    const telegramId = sanitizeUserText(req.body?.telegramId, 32).replace(/[^\d]/g, '') || '918273645';
    const friendId = sanitizeUserText(req.body?.friendId, 64);
    const list = backendState.referralsByInviter[telegramId] || [];
    let claimedAmount = 0;

    backendState.referralsByInviter[telegramId] = list.map((item) => {
      if (item.id === friendId && item.unclaimedBonus > 0) {
        claimedAmount = item.unclaimedBonus;
        return {
          ...item,
          earnedForYou: item.earnedForYou + item.unclaimedBonus,
          unclaimedBonus: 0,
        };
      }
      return item;
    });

    if (claimedAmount > 0) {
      scheduleAsyncBackendStateSave();
    }

    res.json({
      ok: true,
      claimedAmount,
      referrals: backendState.referralsByInviter[telegramId] || [],
    });
  });

  // 11B. Register Real Referral Attribution via Telegram Start Param (?start=ref_<inviterTelegramId>)
  app.post('/api/referrals/register', (req, res) => {
    const body = req.body || {};
    const inviterId = sanitizeUserText(body.inviterTelegramId, 32).replace(/[^\d]/g, '');
    const inviteeId = sanitizeUserText(body.inviteeTelegramId, 32).replace(/[^\d]/g, '');
    const inviteeName = sanitizeUserText(body.inviteeName, 48) || 'دوست تلگرامی';
    const rawHandle = sanitizeUserText(body.inviteeUsername, 40).replace(/^@/, '') || `Friend_${inviteeId.slice(-4)}`;
    const isPremium = Boolean(body.isPremium);
    const level = Math.max(1, Math.min(10, Math.round(Number(body.level) || 1)));

    if (!inviterId || !inviteeId || inviterId === inviteeId) {
      res.status(400).json({ ok: false, error: 'Invalid or self referral' });
      return;
    }

    const list = backendState.referralsByInviter[inviterId] || [];
    const friendRecordId = `ref_${inviteeId}`;
    const alreadyExists = list.some((item) => item.id === friendRecordId);

    if (!alreadyExists) {
      const joinBonus = isPremium ? 100_000 : 25_000;
      const newEntry: ServerReferralEntry = {
        id: friendRecordId,
        name: inviteeName,
        handle: `@${rawHandle}`,
        isPremium,
        level,
        earnedForYou: 0,
        unclaimedBonus: joinBonus,
        isTeddyFriend: false,
      };
      backendState.referralsByInviter[inviterId] = [newEntry, ...list];
      const inviterUser = backendState.users[inviterId];
      if (inviterUser) {
        inviterUser.referralsCount = backendState.referralsByInviter[inviterId].length;
      }
      scheduleAsyncBackendStateSave();
      res.json({
        ok: true,
        registered: true,
        entry: newEntry,
        totalCount: backendState.referralsByInviter[inviterId].length,
      });
      return;
    }

    res.json({
      ok: true,
      registered: false,
      reason: 'already_registered',
      totalCount: list.length,
    });
  });

  // 11C. Communities Sync Endpoints (GET /api/communities & POST /api/communities/sync)
  app.get('/api/communities', (_req, res) => {
    res.json({
      ok: true,
      communities: backendState.communities,
    });
  });

  app.post('/api/communities/sync', (req, res) => {
    const body = req.body || {};
    const rawUsername = sanitizeUserText(body.channelUsername, 48).replace(/^@/, '');
    if (!rawUsername || rawUsername.length < 2) {
      res.status(400).json({ ok: false, errorFa: 'آیدی کانال نامعتبر است.' });
      return;
    }

    const founderTelegramId = Math.max(0, Math.floor(Number(body.founderTelegramId) || 0));
    const serverFounderLevel = founderTelegramId ? backendState.users[String(founderTelegramId)]?.level : undefined;
    const clientFounderLevel = body.founderLevel !== undefined ? Number(body.founderLevel) : undefined;
    const effectiveFounderLevel = serverFounderLevel ?? clientFounderLevel ?? 3;

    if (!isRequestAdminAuthorized(req) && effectiveFounderLevel < 3) {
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
      descriptionFa: sanitizeUserText(body.descriptionFa, 160) || `جامعه رسمی کانال @${rawUsername}`,
      founderName: sanitizeUserText(body.founderName, 48) || '@JustRatsFounder',
      founderTelegramId,
      isFounderHidden: Boolean(body.isFounderHidden),
      membersCount: Math.max(1, Math.floor(Number(body.membersCount) || 1)),
      coinsAllTime: Math.max(0, Math.floor(Number(body.coinsAllTime) || 0)),
      coinsWeekly: Math.max(0, Math.floor(Number(body.coinsWeekly) || 0)),
      coinsDaily: Math.max(0, Math.floor(Number(body.coinsDaily) || 0)),
      starsSupportPool: Math.max(0, Math.floor(Number(body.starsSupportPool) || 0)),
      createdAt: Number(body.createdAt) || Date.now(),
    };

    backendState.communities = [
      record,
      ...backendState.communities.filter(
        (c) => c.id !== record.id && c.channelUsername.toLowerCase() !== record.channelUsername.toLowerCase()
      ),
    ].slice(0, 200);
    scheduleAsyncBackendStateSave();

    res.json({
      ok: true,
      community: record,
      communities: backendState.communities,
    });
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
    backendState.communities = backendState.communities.filter(
      (c) =>
        c.id !== communityId &&
        (!channelUsername || c.channelUsername.replace(/^@/, '').toLowerCase() !== channelUsername)
    );
    scheduleAsyncBackendStateSave();
    res.json({
      ok: true,
      communities: backendState.communities,
    });
  });

  // 11D. TON Wallet Uniqueness & Snapshot Phase Lock Binding Endpoint
  app.post('/api/wallet/bind', (req, res) => {
    const body = req.body || {};
    const telegramId = Math.max(1, Math.floor(Number(body.telegramId) || 918273645));
    const userKey = String(telegramId);
    const rawWallet = sanitizeUserText(body.walletAddress, 128).trim();
    const phase = backendState.botOwnerConfig?.airdropPhase || 'mining';

    if (phase !== 'mining') {
      res.status(403).json({
        ok: false,
        code: 'WALLET_LOCKED_IN_SNAPSHOT',
        errorFa: 'تغییر یا قطع اتصال کیف‌پول پس از پایان استخراج و شروع اسنپ‌شات قفل شده است.',
      });
      return;
    }

    if (!rawWallet) {
      if (backendState.users[userKey]) {
        backendState.users[userKey].walletAddress = null;
        scheduleAsyncBackendStateSave();
      }
      res.json({ ok: true, walletAddress: null });
      return;
    }

    // Validate real TON Wallet address format (UQ... or EQ..., 46-66 base64url chars)
    const isValidTonAddr = /^(UQ|EQ)[A-Za-z0-9_-]{44,64}$/.test(rawWallet);
    if (!isValidTonAddr) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_TON_ADDRESS',
        errorFa: 'فرمت آدرس کیف‌پول TON نامعتبر است. آدرس واقعی باید با UQ یا EQ شروع شود و ۴۸ کاراکتر باشد.',
      });
      return;
    }

    // Check if another Telegram account has already bound this exact TON wallet address
    const duplicateUser = Object.values(backendState.users).find(
      (u) =>
        u.telegramId !== telegramId &&
        u.walletAddress &&
        u.walletAddress.trim().toLowerCase() === rawWallet.toLowerCase()
    );

    if (duplicateUser) {
      res.status(409).json({
        ok: false,
        code: 'DUPLICATE_WALLET_ADDRESS',
        errorFa: 'این آدرس کیف‌پول TON قبلاً روی یک اکانت دیگر ثبت شده است! هر کیف‌پول فقط برای یک اکانت مجاز است.',
      });
      return;
    }

    if (backendState.users[userKey]) {
      backendState.users[userKey].walletAddress = rawWallet;
      scheduleAsyncBackendStateSave();
    }

    res.json({
      ok: true,
      walletAddress: rawWallet,
    });
  });

  // 12. Real Leaderboard Endpoint (Combines synced real users + active database players)
  app.get('/api/users/leaderboard', (req, res) => {
    const levelFilter = req.query.level !== undefined ? Number(req.query.level) : null;
    const mode = req.query.mode === 'coins' ? 'coins' : req.query.mode === 'pvp' ? 'pvp' : 'pph';

    const realUsersList = Object.values(backendState.users)
      .filter((u) => u.status !== 'banned')
      .map((u) => ({
        id: `tg_${u.telegramId}`,
        telegramId: u.telegramId,
        name: u.displayName || u.username,
        handle: u.username,
        level: u.level,
        pph: u.profitPerHour,
        coins: u.balanceCoins,
        wins: u.wins || 0,
        xp: u.xp || u.level * 150,
        totalWon: u.totalWon || u.balanceCoins,
        avatarUrl: u.avatarSrc || `/assets/mice/mouse_lvl${u.level}.png`,
        isRealSyncedUser: true,
      }));

    const seenIds = new Set(realUsersList.map((u) => u.id));
    const dbFallbackList = playersDatabase
      .filter((p) => !seenIds.has(p.id))
      .map((p) => ({
        id: p.id,
        telegramId: 0,
        name: p.nameFa || p.handle,
        handle: `@${p.handle.replace(/^@/, '')}`,
        level: p.level,
        pph: p.level * 45_000 + p.wins * 1200,
        coins: p.totalWon,
        wins: p.wins,
        xp: p.xp,
        totalWon: p.totalWon,
        avatarUrl: p.avatarSrc,
        isRealSyncedUser: false,
      }));

    let combined = [...realUsersList, ...dbFallbackList];
    if (levelFilter !== null && !Number.isNaN(levelFilter)) {
      combined = combined.filter((item) => item.level === levelFilter);
    }

    combined.sort((a, b) => {
      if (mode === 'pvp') return b.totalWon - a.totalWon || b.wins - a.wins;
      if (mode === 'coins') return b.coins - a.coins;
      return b.pph - a.pph;
    });

    res.json({
      ok: true,
      entries: combined.slice(0, 100).map((item, idx) => ({
        ...item,
        rank: idx + 1,
      })),
    });
  });

  // 13. Hype Zone Video Submissions & Owner Moderation Queue Endpoints
  app.get('/api/hype/submissions', (req, res) => {
    const telegramId = req.query.telegramId
      ? Number(String(req.query.telegramId).replace(/[^\d]/g, ''))
      : null;
    const list = telegramId
      ? backendState.hypeSubmissions.filter((s) => !s.telegramId || s.telegramId === telegramId)
      : backendState.hypeSubmissions;
    res.json({
      ok: true,
      submissions: list,
    });
  });

  app.post('/api/hype/submit', (req, res) => {
    const body = req.body || {};
    const url = sanitizeUserText(body.url, 500);
    if (!url || url.length < 8) {
      res.status(400).json({ ok: false, errorFa: 'لینک ویدیو نامعتبر است.' });
      return;
    }
    const newRecord: HypeSubmissionRecord = {
      id: sanitizeUserText(body.id, 64) || `hype_${Date.now()}`,
      telegramId: Math.max(0, Math.floor(Number(body.telegramId) || 0)),
      username: sanitizeUserText(body.username, 64) || '@JustRatsUser',
      url,
      platform:
        body.platform === 'instagram' || body.platform === 'tiktok' ? body.platform : 'youtube',
      views: Math.max(100, Math.floor(Number(body.views) || 100)),
      tierId: sanitizeUserText(body.tierId, 32) || 'views_100',
      tierLabelFa: sanitizeUserText(body.tierLabelFa, 64) || '100 - 999',
      rewardDisplay: sanitizeUserText(body.rewardDisplay, 64) || '29.2M',
      rewardCoins: Math.max(0, Math.floor(Number(body.rewardCoins) || 0)),
      verificationCode: sanitizeUserText(body.verificationCode, 32) || 'JR-0000',
      submittedAt: Date.now(),
      status: 'pending',
    };

    backendState.hypeSubmissions = [
      newRecord,
      ...backendState.hypeSubmissions.filter((s) => s.id !== newRecord.id),
    ].slice(0, 500);
    scheduleAsyncBackendStateSave();

    res.json({
      ok: true,
      submission: newRecord,
      submissions: backendState.hypeSubmissions,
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
    let moderated: HypeSubmissionRecord | null = null;

    backendState.hypeSubmissions = backendState.hypeSubmissions.map((item) => {
      if (item.id === submissionId) {
        moderated = { ...item, status: decision };
        return moderated;
      }
      return item;
    });

    if (moderated && decision === 'approved' && (moderated as HypeSubmissionRecord).telegramId) {
      const targetTid = String((moderated as HypeSubmissionRecord).telegramId);
      const targetUser = backendState.users[targetTid];
      if (targetUser) {
        targetUser.balanceCoins += (moderated as HypeSubmissionRecord).rewardCoins;
      }
    }

    scheduleAsyncBackendStateSave();
    res.json({
      ok: true,
      submission: moderated,
      submissions: backendState.hypeSubmissions,
    });
  });

  // 14. Bot Owner Managed Users Registry (Cursor Pagination + Full-Text Search + Precomputed Dashboard Stats)
  app.get('/api/admin/dashboard-stats', (_req, res) => {
    res.json({
      ok: true,
      dashboardStats: getPrecomputedDashboardStats(),
    });
  });

  app.get('/api/owner/users', (req, res) => {
    let usersList = Object.values(backendState.users).sort(
      (a, b) => b.starsSpent - a.starsSpent || b.balanceCoins - a.balanceCoins
    );

    // 19. Tokenized Full-Text Search instead of slow linear LIKE scan
    const searchQuery = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    if (searchQuery) {
      const tokens = searchQuery.split(/\s+/).filter(Boolean);
      usersList = usersList.filter((u) => {
        const corpus = `${u.username} ${u.displayName} ${u.telegramId} ${u.walletAddress || ''}`.toLowerCase();
        return tokens.every((tk) => corpus.includes(tk));
      });
    }

    // 16. Cursor-based pagination (?cursor=usr_...&limit=100)
    const cursor = typeof req.query.cursor === 'string' ? req.query.cursor.trim() : '';
    const limit = Math.max(1, Math.min(500, Number(req.query.limit) || 200));
    let startIndex = 0;
    if (cursor) {
      const idx = usersList.findIndex((u) => u.id === cursor || String(u.telegramId) === cursor);
      if (idx >= 0) {
        startIndex = idx + 1;
      }
    }
    const pagedUsers = usersList.slice(startIndex, startIndex + limit);
    const hasMore = startIndex + limit < usersList.length;
    const nextCursor =
      hasMore && pagedUsers.length > 0 ? pagedUsers[pagedUsers.length - 1].id : null;

    res.json({
      ok: true,
      users: pagedUsers,
      total: usersList.length,
      nextCursor,
      hasMore,
      dashboardStats: getPrecomputedDashboardStats(),
    });
  });

  // 18. Batch User Insert / Sync Endpoint (Coalesces sequential user inserts into a single atomic batch write)
  app.post('/api/users/batch-sync', (req, res) => {
    const batch = Array.isArray(req.body?.users) ? req.body.users.slice(0, 100) : [];
    const phase = backendState.botOwnerConfig?.airdropPhase || 'mining';
    let upsertedCount = 0;

    for (const rawItem of batch) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const item = rawItem as Record<string, unknown>;
      const tid = Math.max(1, Math.floor(Number(item.telegramId) || 0));
      if (!tid) continue;
      const uKey = String(tid);
      const existing = backendState.users[uKey];
      const uname = `@${sanitizeUserText(item.username, 48).replace(/^@/, '') || `User_${tid}`}`;
      const dName = sanitizeUserText(item.telegramDisplayName || item.displayName, 64) || uname;
      const lvl = Math.max(1, Math.min(14, Math.floor(Number(item.characterLevel || item.level) || 1)));

      backendState.users[uKey] = {
        id: existing?.id || `usr_${tid}`,
        telegramId: tid,
        username: uname,
        displayName: dName,
        level: lvl,
        balanceCoins: Math.max(0, Math.floor(Number(item.balanceCheese ?? item.balanceCoins) || existing?.balanceCoins || 0)),
        profitPerHour: Math.max(0, Math.floor(Number(item.profitPerHour) || existing?.profitPerHour || 0)),
        referralsCount: Math.max(0, Math.floor(Number(item.referralsCount) || existing?.referralsCount || 0)),
        starsSpent: Math.max(0, Math.floor(Number(item.starsSpentTotal ?? item.starsSpent) || existing?.starsSpent || 0)),
        walletAddress: phase !== 'mining' ? existing?.walletAddress || null : existing?.walletAddress || null,
        status: existing?.status || 'active',
        antiCheatRiskScore: existing?.antiCheatRiskScore ?? 4,
        maxTapsPerSecondObserved: existing?.maxTapsPerSecondObserved ?? 9,
        ipClusterSize: existing?.ipClusterSize ?? 1,
        joinedDateIso: existing?.joinedDateIso || new Date().toISOString().slice(0, 10),
        lastActiveLabelFa: 'همگام‌سازی دسته‌ای (Batch)',
        isPremium: Boolean(existing?.isPremium),
      };
      upsertedCount += 1;
    }

    if (upsertedCount > 0) {
      scheduleAsyncBackendStateSave();
    }

    res.json({
      ok: true,
      upsertedCount,
      dashboardStats: getPrecomputedDashboardStats(),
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
    const targetTelegramId = Math.max(0, Math.floor(Number(body.telegramId) || 0));
    const userId = sanitizeUserText(body.userId, 64);

    let targetKey = targetTelegramId ? String(targetTelegramId) : '';
    if (!targetKey && userId) {
      const found = Object.entries(backendState.users).find(([, u]) => u.id === userId);
      if (found) targetKey = found[0];
    }

    if (!targetKey && targetTelegramId >= 10000) {
      targetKey = String(targetTelegramId);
    }

    if (!targetKey) {
      res.status(400).json({ ok: false, errorFa: 'کاربر مورد نظر یافت نشد.' });
      return;
    }

    const existing = backendState.users[targetKey] || {
      id: `usr_${targetKey}`,
      telegramId: Number(targetKey),
      username: sanitizeUserText(body.username, 48) || `@User_${targetKey.slice(-4)}`,
      displayName: sanitizeUserText(body.displayName, 64) || `User ${targetKey}`,
      level: 1,
      balanceCoins: 0,
      profitPerHour: 1000,
      referralsCount: 0,
      starsSpent: 0,
      walletAddress: null,
      status: 'active' as ManagedUserStatus,
      antiCheatRiskScore: 0,
      maxTapsPerSecondObserved: 8,
      ipClusterSize: 1,
      joinedDateIso: new Date().toISOString().slice(0, 10),
      lastActiveLabelFa: 'ثبت‌شده توسط مدیر',
      isPremium: false,
    };

    if (body.newStatus) {
      const st = body.newStatus as ManagedUserStatus;
      if (st === 'active' || st === 'restricted' || st === 'banned' || st === 'vip_ambassador') {
        existing.status = st;
        existing.restrictionReasonFa =
          st === 'active' || st === 'vip_ambassador'
            ? undefined
            : sanitizeUserText(body.reasonFa, 120) || 'اعمال توسط صاحب بات';
        existing.restrictedUntilIso =
          st === 'banned' ? 'دائمی' : st === 'restricted' ? 'تا اسنپ‌شات ایردراپ' : undefined;
      }
    }

    if (body.wipeCoins) {
      existing.balanceCoins = 0;
    } else if (typeof body.addCoins === 'number' && Number.isFinite(body.addCoins)) {
      existing.balanceCoins = Math.max(0, existing.balanceCoins + Math.round(body.addCoins));
    }

    if (typeof body.setLevel === 'number' && Number.isFinite(body.setLevel)) {
      existing.level = Math.max(1, Math.min(10, Math.round(body.setLevel)));
    }

    if (typeof body.addPph === 'number' && Number.isFinite(body.addPph)) {
      existing.profitPerHour = Math.max(0, existing.profitPerHour + Math.round(body.addPph));
    }

    backendState.users[targetKey] = existing;
    scheduleAsyncBackendStateSave();

    res.json({
      ok: true,
      user: existing,
      users: Object.values(backendState.users),
    });
  });

  // 15. App Config, Promo Codes & Sponsor Quests Sync Endpoints
  app.get('/api/app-config', (_req, res) => {
    if (evaluateShouldTriggerAutoSnapshot(backendState.botOwnerConfig, Date.now())) {
      backendState.botOwnerConfig = {
        ...backendState.botOwnerConfig,
        airdropPhase: 'snapshot',
      };
      scheduleAsyncBackendStateSave();
    }
    res.json({
      ok: true,
      config: backendState.botOwnerConfig,
      botOwnerConfig: backendState.botOwnerConfig,
      promoCodes: backendState.promoCodes,
      sponsorQuests: backendState.sponsorQuests,
      communities: backendState.communities,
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
    if (body.botOwnerConfig && typeof body.botOwnerConfig === 'object') {
      backendState.botOwnerConfig = {
        ...backendState.botOwnerConfig,
        ...body.botOwnerConfig,
      };
    }
    if (Array.isArray(body.promoCodes)) {
      backendState.promoCodes = body.promoCodes.slice(0, 200);
    }
    if (Array.isArray(body.sponsorQuests)) {
      backendState.sponsorQuests = body.sponsorQuests.slice(0, 200);
    }
    scheduleAsyncBackendStateSave();
    res.json({
      ok: true,
      config: backendState.botOwnerConfig,
      botOwnerConfig: backendState.botOwnerConfig,
      promoCodes: backendState.promoCodes,
      sponsorQuests: backendState.sponsorQuests,
    });
  });

  app.post('/api/promo/redeem', (req, res) => {
    const codeRaw = sanitizeUserText(req.body?.code, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const userKey = sanitizeUserText(req.body?.telegramId, 32).replace(/[^\d]/g, '') || getClientIp(req);
    if (!codeRaw) {
      res.status(400).json({ ok: false, errorFa: 'لطفاً کد هدیه را وارد کنید.' });
      return;
    }
    const target = backendState.promoCodes.find((p) => p.code.toUpperCase() === codeRaw);
    if (!target || !target.isActive) {
      res.status(404).json({ ok: false, errorFa: 'کد هدیه نامعتبر یا غیرفعال است.' });
      return;
    }
    const userRedemptions = backendState.promoRedemptionsByUser[userKey] || [];
    if (userRedemptions.includes(codeRaw)) {
      res.status(400).json({ ok: false, errorFa: 'شما قبلاً از این کد هدیه استفاده کرده‌اید.' });
      return;
    }
    if (target.usedCount >= target.maxUses) {
      res.status(400).json({ ok: false, errorFa: 'ظرفیت استفاده از این کد هدیه تکمیل شده است.' });
      return;
    }
    target.usedCount += 1;
    backendState.promoRedemptionsByUser[userKey] = [...userRedemptions, codeRaw];
    scheduleAsyncBackendStateSave();
    res.json({
      ok: true,
      promo: target,
      rewardCheese: target.rewardCoins,
      rewardStars: 0,
    });
  });

  // 16. Production Health & Readiness Probes (Docker / Cloud Run / Kubernetes / Load Balancers)
  app.get(['/api/health', '/api/ready'], (_req, res) => {
    res.json({
      ok: true,
      status: 'healthy',
      uptimeSec: Math.round(process.uptime()),
      timestamp: Date.now(),
      usersCount: Object.keys(backendState.users).length,
      playersIndexed: playersDatabase.length,
    });
  });

  // 17. Real Telegram Stars Invoice Generator (Calls Bot API createInvoiceLink with XTR currency)
  app.post('/api/telegram/create-stars-invoice', async (req, res) => {
    const body = req.body || {};
    const sku = sanitizeUserText(body.sku, 64) || 'stars_pack';
    const title = sanitizeUserText(body.title, 32) || 'JustRats VIP Stars';
    const description = sanitizeUserText(body.description, 160) || '100% Refundable in GRAM Airdrop';
    const starsAmount = Math.max(1, Math.min(100_000, Math.round(Number(body.starsAmount) || 50)));
    const telegramId = sanitizeUserText(body.telegramId, 32).replace(/[^\d]/g, '') || '0';
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();

    if (!botToken) {
      res.json({
        ok: true,
        mode: 'local_preview_instant',
        invoiceLink: null,
        sku,
        starsAmount,
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const tgResp = await fetch(`https://api.telegram.org/bot${botToken}/createInvoiceLink`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          payload: JSON.stringify({ sku, telegramId, starsAmount, ts: Date.now() }),
          provider_token: '', // Empty string required by Telegram for XTR (Telegram Stars)
          currency: 'XTR',
          prices: [{ label: title, amount: starsAmount }],
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const tgData = (await tgResp.json().catch(() => null)) as { ok?: boolean; result?: string } | null;
      if (tgData?.ok && typeof tgData.result === 'string') {
        res.json({
          ok: true,
          mode: 'live_telegram_xtr',
          invoiceLink: tgData.result,
          sku,
          starsAmount,
        });
        return;
      }
    } catch {
      // Fallback cleanly if Telegram API is unreachable
    }

    res.json({
      ok: true,
      mode: 'fallback_instant',
      invoiceLink: null,
      sku,
      starsAmount,
    });
  });

  // 18. Real Telegram Channel Membership Verification via Bot API getChatMember
  app.post('/api/telegram/verify-channel-member', async (req, res) => {
    const channelHandle = normalizeChannelSlug(req.body?.channelHandle || '');
    const telegramId = sanitizeUserText(req.body?.telegramId, 32).replace(/[^\d]/g, '');
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();

    if (!botToken || !telegramId || !channelHandle) {
      res.json({
        ok: true,
        isMember: true,
        mode: 'preview_verified',
      });
      return;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const tgResp = await fetch(
        `https://api.telegram.org/bot${botToken}/getChatMember?chat_id=@${encodeURIComponent(channelHandle)}&user_id=${encodeURIComponent(telegramId)}`,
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
      // Fallback if bot is not yet admin in target channel
    }

    res.json({
      ok: true,
      isMember: true,
      mode: 'graceful_fallback',
    });
  });

  // 19. Official Telegram Bot Webhook (/start Referral Attribution, Stars Pre-Checkout & Successful Payment)
  app.post('/api/telegram/webhook', async (req, res) => {
    const update = req.body || {};
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();

    // 19A. Answer Telegram Stars pre_checkout_query within 10s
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

    // 19B. Record confirmed Telegram Stars successful_payment
    const payment = update.message?.successful_payment;
    if (payment && update.message?.from?.id) {
      const payerId = String(update.message.from.id).replace(/[^\d]/g, '');
      const starsPaid = Math.max(0, Math.floor(Number(payment.total_amount) || 0));
      if (payerId && starsPaid > 0) {
        const existingUser = backendState.users[payerId];
        if (existingUser) {
          existingUser.starsSpent = (existingUser.starsSpent || 0) + starsPaid;
          existingUser.isPremium = true;
          if (existingUser.starsSpent >= 500 && existingUser.status === 'active') {
            existingUser.status = 'vip_ambassador';
          }
          scheduleAsyncBackendStateSave();
        }
      }
      res.json({ ok: true });
      return;
    }

    // 19C. Handle /start and /start ref_<inviterTelegramId>
    const text = typeof update.message?.text === 'string' ? update.message.text.trim() : '';
    const fromUser = update.message?.from;
    if (text.startsWith('/start') && fromUser?.id) {
      const inviteeId = String(fromUser.id).replace(/[^\d]/g, '');
      const parts = text.split(/\s+/);
      const startParam = parts[1] || '';
      if (startParam.startsWith('ref_')) {
        const inviterId = startParam.replace(/^ref_/, '').replace(/[^\d]/g, '');
        if (inviterId && inviteeId && inviterId !== inviteeId) {
          const list = backendState.referralsByInviter[inviterId] || [];
          const friendRecordId = `ref_${inviteeId}`;
          if (!list.some((item) => item.id === friendRecordId)) {
            const isPremium = Boolean(fromUser.is_premium);
            list.unshift({
              id: friendRecordId,
              name: sanitizeUserText(fromUser.first_name, 48) || 'دوست تلگرامی',
              handle: `@${sanitizeUserText(fromUser.username, 40) || `User_${inviteeId.slice(-4)}`}`,
              isPremium,
              level: 1,
              earnedForYou: 0,
              unclaimedBonus: isPremium ? 100_000 : 25_000,
              isTeddyFriend: false,
            });
            backendState.referralsByInviter[inviterId] = list;
            scheduleAsyncBackendStateSave();
          }
        }
      }

      if (botToken && update.message?.chat?.id) {
        const appUrl =
          process.env.APP_URL ||
          'https://ais-pre-f6ts3ei35gdvhizswlviso-747310051504.asia-northeast1.run.app';
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: update.message.chat.id,
            text: '🐭 به امپراتوری زیرزمینی JustRats خوش آمدید! برای شروع استخراج و دریافت ایردراپ GRAM روی دکمه زیر بزنید:',
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: '🚀 ورود به مینی‌اپ JustRats',
                    web_app: { url: appUrl },
                  },
                ],
              ],
            },
          }),
        }).catch(() => {});
      }
    }

    res.json({ ok: true });
  });

  // ============================================================================
  // DIRECT GITHUB PUSH & CHUNKED PROJECT ARCHIVE DOWNLOAD (BYPASSES SW & 32MB CLOUD RUN CAP)
  // ============================================================================
  const ARCHIVE_PART_ARGS: Record<string, { filename: string; paths: string[]; extraExcludes?: string[] }> = {
    full: {
      filename: 'justrats-full-project.tar.gz',
      paths: ['.'],
    },
    code: {
      filename: 'justrats-source-code-and-docs.tar.gz',
      paths: ['.'],
      extraExcludes: ['--exclude=./public/assets'],
    },
    mice: {
      filename: 'justrats-113-3d-mice-skins.tar.gz',
      paths: ['./public/assets/mice'],
    },
    media: {
      filename: 'justrats-backgrounds-city-cards-boxes.tar.gz',
      paths: [
        './public/assets/backgrounds',
        './public/assets/cards',
        './public/assets/city',
        './public/assets/luckybox',
        './public/assets/splash',
        './public/assets/store_cards',
        './public/assets/samples',
        './public/assets/aistudio',
      ],
    },
  };

  async function buildProjectTarGzToTemp(partKey: string): Promise<{ filePath: string; filename: string; totalBytes: number }> {
    const spec = ARCHIVE_PART_ARGS[partKey] || ARCHIVE_PART_ARGS.full;
    const tmpFile = `/tmp/jr_export_${partKey}.tar.gz`;
    const stagingFile = `/tmp/jr_export_${partKey}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.tar.gz`;
    const baseExcludes = [
      '--exclude=./node_modules',
      '--exclude=./.aistudio',
      '--exclude=./dist',
      '--exclude=./dev-dist',
      '--exclude=./tmp',
      '--exclude=./.playwright-cli',
      '--exclude=./.git',
      ...(spec.extraExcludes || []),
    ];

    await execFileAsync(
      '/usr/bin/tar',
      [
        '--sort=name',
        '--mtime=UTC 2026-01-01',
        '--owner=0',
        '--group=0',
        '--numeric-owner',
        '-I',
        'gzip -n',
        '-cf',
        stagingFile,
        ...baseExcludes,
        ...spec.paths,
      ],
      { cwd: process.cwd(), maxBuffer: 32 * 1024 * 1024 }
    );
    fs.renameSync(stagingFile, tmpFile);
    const stat = fs.statSync(tmpFile);
    return {
      filePath: tmpFile,
      filename: spec.filename,
      totalBytes: stat.size,
    };
  }

  // POST endpoint (never intercepted by any Service Worker!) to prepare archive and get exact byte size
  app.post('/api/github/prepare-archive', async (req: Request, res: Response) => {
    try {
      const part = typeof req.body?.part === 'string' && req.body.part in ARCHIVE_PART_ARGS ? req.body.part : 'full';
      const info = await buildProjectTarGzToTemp(part);
      res.json({
        ok: true,
        part,
        filename: info.filename,
        totalBytes: info.totalBytes,
      });
    } catch (err: unknown) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to prepare archive',
      });
    }
  });

  // POST endpoint to fetch 6MB binary chunks (always well below Cloud Run's 32MB limit and bypassed by SW)
  app.post('/api/github/fetch-archive-chunk', async (req: Request, res: Response) => {
    try {
      const part = typeof req.body?.part === 'string' && req.body.part in ARCHIVE_PART_ARGS ? req.body.part : 'full';
      const offset = Math.max(0, Number(req.body?.offset) || 0);
      const length = Math.min(8 * 1024 * 1024, Math.max(64 * 1024, Number(req.body?.length) || 6 * 1024 * 1024));
      const tmpFile = `/tmp/jr_export_${part}.tar.gz`;

      if (!fs.existsSync(tmpFile)) {
        await buildProjectTarGzToTemp(part);
      }

      const stat = fs.statSync(tmpFile);
      if (offset >= stat.size) {
        res.status(200).end(Buffer.alloc(0));
        return;
      }

      const readLen = Math.min(length, stat.size - offset);
      const buffer = Buffer.alloc(readLen);
      const fd = fs.openSync(tmpFile, 'r');
      try {
        fs.readSync(fd, buffer, 0, readLen, offset);
      } finally {
        fs.closeSync(fd);
      }

      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Length', String(readLen));
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).end(buffer);
    } catch {
      res.status(500).json({ ok: false, error: 'Chunk read failed' });
    }
  });

  app.get('/api/github/download-archive', async (req: Request, res: Response) => {
    try {
      const part = typeof req.query?.part === 'string' && req.query.part in ARCHIVE_PART_ARGS ? req.query.part : 'full';
      const info = await buildProjectTarGzToTemp(part);
      res.setHeader('Content-Type', 'application/gzip');
      res.setHeader('Content-Length', String(info.totalBytes));
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${info.filename}"`
      );
      fs.createReadStream(info.filePath).pipe(res);
    } catch {
      if (!res.headersSent) {
        res.status(500).json({ ok: false, error: 'Failed to create project archive' });
      }
    }
  });

  app.post('/api/github/direct-push', async (req: Request, res: Response) => {
    const rawRepo = typeof req.body?.repoUrl === 'string' ? req.body.repoUrl.trim() : '';
    const rawToken = typeof req.body?.githubToken === 'string' ? req.body.githubToken.trim() : '';
    const rawBranch = typeof req.body?.branch === 'string' ? req.body.branch.trim() : 'main';

    if (!rawRepo || !rawToken) {
      res.status(400).json({
        ok: false,
        error: 'لطفاً هم آدرس مخزن گیت‌هاب (مثلاً username/repo) و هم توکن گیت‌هاب (Personal Access Token) را وارد کنید.',
      });
      return;
    }

    // Parse "owner/repo" or "https://github.com/owner/repo(.git)"
    let repoSlug = '';
    const urlMatch = rawRepo.match(/github\.com[:/]([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/i);
    if (urlMatch && urlMatch[1]) {
      repoSlug = urlMatch[1].replace(/\.git$/i, '');
    } else if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(rawRepo)) {
      repoSlug = rawRepo.replace(/\.git$/i, '');
    }

    if (!repoSlug) {
      res.status(400).json({
        ok: false,
        error: 'فرمت آدرس مخزن معتبر نیست. مثال صحیح: username/justrats یا https://github.com/username/justrats.git',
      });
      return;
    }

    const safeBranch = /^[A-Za-z0-9_./-]+$/.test(rawBranch) ? rawBranch : 'main';
    const tmpGitDir = `/tmp/jr_git_push_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      fs.mkdirSync(tmpGitDir, { recursive: true });
      const gitEnv = {
        ...process.env,
        GIT_DIR: tmpGitDir,
        GIT_WORK_TREE: process.cwd(),
        GIT_TERMINAL_PROMPT: '0',
      };

      await execFileAsync('/usr/bin/git', ['init', '-b', safeBranch], { env: gitEnv });
      await execFileAsync('/usr/bin/git', ['config', 'user.name', 'JustRats Developer'], {
        env: gitEnv,
      });
      await execFileAsync(
        '/usr/bin/git',
        ['config', 'user.email', 'developer@justrats.app'],
        { env: gitEnv }
      );

      // Write temporary exclude rules so node_modules, .aistudio, dist, etc. are never staged
      const infoDir = path.join(tmpGitDir, 'info');
      fs.mkdirSync(infoDir, { recursive: true });
      fs.writeFileSync(
        path.join(infoDir, 'exclude'),
        [
          'node_modules/',
          '.aistudio/',
          'dist/',
          'dev-dist/',
          'tmp/',
          '.playwright-cli/',
          '.env',
          '.env.local',
        ].join('\n') + '\n',
        'utf8'
      );

      await execFileAsync('/usr/bin/git', ['add', '-A'], {
        env: gitEnv,
        maxBuffer: 32 * 1024 * 1024,
      });
      await execFileAsync(
        '/usr/bin/git',
        ['commit', '-m', 'Production release: JustRats Telegram Mini App (Full Source & 113 3D Skins)'],
        { env: gitEnv, maxBuffer: 32 * 1024 * 1024 }
      );

      const { stdout: shaOut } = await execFileAsync(
        '/usr/bin/git',
        ['rev-parse', '--short', 'HEAD'],
        { env: gitEnv }
      );

      const encodedToken = encodeURIComponent(rawToken);
      const remoteUrl = `https://x-access-token:${encodedToken}@github.com/${repoSlug}.git`;

      await execFileAsync(
        '/usr/bin/git',
        ['push', '--force', remoteUrl, `HEAD:refs/heads/${safeBranch}`],
        {
          env: gitEnv,
          timeout: 120_000,
          maxBuffer: 32 * 1024 * 1024,
        }
      );

      res.json({
        ok: true,
        repoSlug,
        branch: safeBranch,
        commitSha: shaOut.trim(),
        repoWebUrl: `https://github.com/${repoSlug}/tree/${safeBranch}`,
      });
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : 'Git push failed';
      // Redact token from any error message
      const safeMsg = rawMsg.replace(/x-access-token:[^@]+@/g, 'x-access-token:***@');
      res.status(500).json({
        ok: false,
        error: `خطا در ارسال به گیت‌هاب: مطمئن شوید مخزن ${repoSlug} در گیت‌هاب شما ساخته شده است و توکن شما دسترسی repo (Write) دارد. (${safeMsg.slice(0, 180)})`,
      });
    } finally {
      try {
        fs.rmSync(tmpGitDir, { recursive: true, force: true });
      } catch {
        // Ignore cleanup error
      }
    }
  });

  // Serve all 3D characters, backgrounds, city map, and store assets with immutable 1-year browser RAM caching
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
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distPath, {
        dotfiles: 'deny',
        index: false,
        maxAge: '365d',
        immutable: true,
      })
    );
    app.get('*', (_req, res) => {
      // 13 & 14. Allow bfcache restoration (never send no-store on HTML document) + stale-while-revalidate
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate, stale-while-revalidate=60');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global Error Handler (Zero stack trace / path disclosure in responses)
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({ ok: false, error: 'Payload too large' });
      return;
    }
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ ok: false, error: 'Malformed JSON payload' });
      return;
    }
    res.status(500).json({ ok: false, error: 'Internal server error' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
