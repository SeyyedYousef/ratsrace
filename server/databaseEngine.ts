import { DatabaseSync, StatementSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  AdminAuditLogEntry,
  BotOwnerConfig,
  BroadcastAudienceSegment,
  BroadcastCampaignStatus,
  DEFAULT_BOT_OWNER_CONFIG,
  EducationalVideoItem,
  INITIAL_PROMO_CODES,
  INITIAL_SPONSOR_QUESTS,
  ManagedBotUser,
  ManagedUserStatus,
  OwnerPromoCode,
  ServerSnapshotManifest,
  SponsorQuestConfig,
} from '../src/shared/lib/botOwnerEngine';
import { HypeSubmissionRecord } from '../src/shared/lib/hypeZoneEngine';
import {
  DatabasePlayerRecord,
  MatchedOpponentResult,
  NegotiationMove,
  SEEDED_DATABASE_PLAYERS,
  computeSearchDurationMs,
  pickRandomDatabaseOpponentByLevel,
} from '../src/shared/lib/negotiationsMatchmaker';
import { normalizeLanguageCode } from '../src/shared/i18n/dictionaries';
import {
  SYNTHETIC_GUEST_ID_MIN,
  isSyntheticGuestTelegramId,
} from '../src/shared/lib/tonAndTelegramClientUtils';
import {
  RetentionPlayerSnapshot,
  RetentionStageSpec,
  evaluateDueRetentionStage,
} from '../src/shared/lib/retentionNotificationsEngine';

/**
 * ============================================================================
 * RATSRACE 10M+ SCALE RELATIONAL SQLITE WAL + WRITE-COALESCING ENGINE
 * ============================================================================
 * Replaces O(N) full-file JSON serialization and the 2,000-player cap with:
 * - SQLite 3 in Write-Ahead Logging (WAL) mode + 256MB mmap + 64MB page cache
 * - Pre-compiled StatementSync queries & composite covering B-Tree indexes
 * - Write-behind coalescing batch buffer (up to 1,000 user syncs per single ACID tx)
 * - Read-through TTL caches for Leaderboards & Dashboard Aggregates
 * - Idempotent ACID ledgers for Telegram Stars XTR Orders, Promo Codes & TON TXs
 */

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

export interface PrecomputedDashboardStats {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  vipUsers: number;
  walletsConnectedCount: number;
  totalCoinsInCirculation: number;
  totalProfitPerHour: number;
  totalStarsSpent: number;
  communitiesCount: number;
  verifiedStarsOrdersCount: number;
  verifiedOnchainTxCount: number;
  computedAtIso: string;
}

export interface StarsOrderRecord {
  orderId: string;
  telegramId: number;
  sku: string;
  starsAmount: number;
  rewardsJson: string;
  status: 'pending' | 'paid' | 'claimed';
  telegramPaymentChargeId: string | null;
  createdAtMs: number;
  paidAtMs: number | null;
}

export type StoredUserRecord = ManagedBotUser & {
  avatarSrc?: string;
  wins?: number;
  xp?: number;
  totalWon?: number;
  lifetimeMinedCoins?: number;
  preferredStrategy?: NegotiationMove;
  skills?: DatabasePlayerRecord['skills'];
};

export interface SyncUserPayload {
  telegramId: number;
  username: string;
  displayName: string;
  level: number;
  balanceCoins: number;
  lifetimeMinedCoins: number;
  profitPerHour: number;
  referralsCount: number;
  clientReportedStarsSpent: number;
  allowUnverifiedStarsSync: boolean;
  requestedWalletAddress: string | null;
  daysInBot: number;
  streakDay: number;
  epicItemsCount: number;
  premiumItemsCount: number;
  luckyBoxesOpened: number;
  clientReportedOnchainTxCount: number;
  allowUnverifiedOnchainSync: boolean;
  accountAgeYears: number;
  teddyFriendsBought: number;
  wins: number;
  totalWon: number;
  xp: number;
  avatarSrc: string;
  isPremium: boolean;
  joinedCommunityId: string | null;
  antiCheatRiskDelta: number;
  maxTapsPerSecondObserved: number;
  ipClusterSize: number;
  preferredStrategy?: NegotiationMove;
  skills?: DatabasePlayerRecord['skills'];
  langCode?: string;
  notificationsEnabled?: boolean;
}

export interface RetentionStatsSummary {
  eligibleReachableUsers: number;
  mutedUsersCount: number;
  unreachableBlockedCount: number;
  totalSentCount: number;
  dueRightNowCount: number;
}

export const DEFAULT_GLOBAL_RESET_EPOCH = 2;

export interface PersistentBroadcastCampaignState extends BroadcastCampaignStatus {
  cursorIndex: number;
  targets: Array<{ telegramId: number; displayName: string; langCode: string }>;
  activeWorkerLockUntilMs?: number;
}

export class RatsRaceDatabaseEngine {
  public readonly dbPath: string;
  private readonly db: DatabaseSync;
  private readonly stmts: Record<string, StatementSync> = {};

  // Write-coalescing buffer for high-concurrency /api/users/sync bursts
  private readonly pendingUserSyncs = new Map<number, SyncUserPayload>();
  private flushTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly flushIntervalMs: number;

  // Read-through TTL caches (protects DB under 50k+ RPS leaderboard/config traffic)
  private dashboardCache: { data: PrecomputedDashboardStats; expiresAt: number } | null = null;
  private telemetryCountsCache: {
    data: { realUsersCount: number; totalIndexedPlayers: number; communitiesCount: number };
    expiresAt: number;
  } | null = null;
  private livePulseCache: {
    data: {
      restrictedUsers: number;
      onlineNowCount: number;
      dauCount: number;
      newUsersTodayCount: number;
      highRiskUsersCount: number;
      starsRevenue24h: number;
    };
    expiresAt: number;
  } | null = null;
  private readonly leaderboardCache = new Map<
    string,
    { entries: Array<Record<string, unknown>>; expiresAt: number }
  >();
  private cachedOwnerConfig: BotOwnerConfig | null = null;
  private cachedOwnerConfigAtMs = 0;
  private cachedSponsorQuests: SponsorQuestConfig[] | null = null;
  private cachedSponsorQuestsAtMs = 0;

  constructor(
    options:
      | { dataDir?: string; dbFileName?: string; dbFilePath?: string; flushIntervalMs?: number }
      | string = {}
  ) {
    const normalizedOpts =
      typeof options === 'string'
        ? options.endsWith('.sqlite') || options.endsWith('.db')
          ? { dbFilePath: options }
          : { dataDir: options }
        : options;

    const explicitFilePath = (normalizedOpts.dbFilePath || '').trim();
    const envDbPath =
      !normalizedOpts.dbFileName && !normalizedOpts.dataDir && !explicitFilePath
        ? (process.env.RATSRACE_DB_PATH || '').trim()
        : !normalizedOpts.dbFileName &&
            normalizedOpts.dataDir === path.resolve(process.cwd(), process.env.DATA_DIR || 'data') &&
            !explicitFilePath
          ? (process.env.RATSRACE_DB_PATH || '').trim()
          : '';

    const chosenPath = explicitFilePath || envDbPath;
    let resolvedDataDir: string;
    if (chosenPath) {
      const candidatePath = path.resolve(chosenPath);
      const parentDir = path.dirname(candidatePath);
      const legacyProdPath = path.join(parentDir, 'ratsrace_production.sqlite');
      this.dbPath =
        !fs.existsSync(candidatePath) && fs.existsSync(legacyProdPath)
          ? legacyProdPath
          : candidatePath;
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true, mode: 0o700 });
      }
      resolvedDataDir = parentDir;
    } else {
      const dataDir = normalizedOpts.dataDir || path.resolve(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
      }
      this.dbPath = path.join(dataDir, normalizedOpts.dbFileName || 'ratsrace_production.sqlite');
      resolvedDataDir = dataDir;
    }
    this.flushIntervalMs = normalizedOpts.flushIntervalMs ?? 200;

    this.db = new DatabaseSync(this.dbPath);
    this.configurePragmas();
    this.initializeSchema();
    this.prepareStatements();
    this.seedDefaultsAndMigrateLegacyJson(resolvedDataDir);
  }

  public getDbFilePath(): string {
    return this.dbPath;
  }

  private runImmediateTransaction<T>(fn: () => T): T {
    let lastErr: unknown;
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        this.db.exec('BEGIN IMMEDIATE');
        break;
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : '';
        if (attempt < 3 && (msg.includes('SQLITE_BUSY') || msg.includes('locked'))) {
          continue;
        }
        throw err;
      }
    }
    if (!this.db.isTransaction && lastErr) {
      throw lastErr;
    }
    try {
      const result = fn();
      if (this.db.isTransaction) {
        this.db.exec('COMMIT');
      }
      return result;
    } catch (err) {
      if (this.db.isTransaction) {
        try {
          this.db.exec('ROLLBACK');
        } catch {
          // Ignore secondary rollback error
        }
      }
      throw err;
    }
  }

  private configurePragmas(): void {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA temp_store = MEMORY;
      PRAGMA mmap_size = 268435456;
      PRAGMA cache_size = -65536;
      PRAGMA busy_timeout = 8000;
      PRAGMA foreign_keys = ON;
    `);
  }

  private initializeSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        telegram_id INTEGER PRIMARY KEY,
        username TEXT NOT NULL,
        display_name TEXT NOT NULL,
        level INTEGER NOT NULL DEFAULT 1,
        balance_coins INTEGER NOT NULL DEFAULT 0,
        lifetime_mined_coins INTEGER NOT NULL DEFAULT 0,
        profit_per_hour INTEGER NOT NULL DEFAULT 0,
        referrals_count INTEGER NOT NULL DEFAULT 0,
        stars_spent INTEGER NOT NULL DEFAULT 0,
        wallet_address TEXT,
        onchain_tx_count INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active',
        restriction_reason_fa TEXT,
        restricted_until_iso TEXT,
        anti_cheat_risk_score INTEGER NOT NULL DEFAULT 0,
        max_taps_per_sec INTEGER NOT NULL DEFAULT 8,
        ip_cluster_size INTEGER NOT NULL DEFAULT 1,
        joined_date_iso TEXT NOT NULL,
        is_premium INTEGER NOT NULL DEFAULT 0,
        days_in_bot INTEGER NOT NULL DEFAULT 1,
        streak_day INTEGER NOT NULL DEFAULT 1,
        epic_items_count INTEGER NOT NULL DEFAULT 0,
        premium_items_count INTEGER NOT NULL DEFAULT 0,
        lucky_boxes_opened INTEGER NOT NULL DEFAULT 0,
        account_age_years INTEGER NOT NULL DEFAULT 1,
        teddy_friends_bought INTEGER NOT NULL DEFAULT 0,
        avatar_src TEXT NOT NULL DEFAULT '/assets/mice/mouse_lvl1.png',
        wins INTEGER NOT NULL DEFAULT 0,
        xp INTEGER NOT NULL DEFAULT 0,
        total_won INTEGER NOT NULL DEFAULT 0,
        preferred_strategy TEXT NOT NULL DEFAULT 'rock',
        skills_json TEXT NOT NULL DEFAULT '{}',
        joined_community_id TEXT,
        is_seeded_bot INTEGER NOT NULL DEFAULT 0,
        lang_code TEXT NOT NULL DEFAULT 'fa',
        notifications_enabled INTEGER NOT NULL DEFAULT 1,
        bot_dm_reachable INTEGER NOT NULL DEFAULT 1,
        last_notified_stage INTEGER NOT NULL DEFAULT 0,
        last_notified_at_ms INTEGER NOT NULL DEFAULT 0,
        updated_at_ms INTEGER NOT NULL
      );

      CREATE UNIQUE INDEX IF NOT EXISTS idx_users_wallet_unique
        ON users(LOWER(wallet_address))
        WHERE wallet_address IS NOT NULL AND wallet_address != '';

      CREATE INDEX IF NOT EXISTS idx_users_lb_pph
        ON users(status, profit_per_hour DESC, balance_coins DESC);

      CREATE INDEX IF NOT EXISTS idx_users_lb_coins
        ON users(status, balance_coins DESC);

      CREATE INDEX IF NOT EXISTS idx_users_lb_pvp
        ON users(status, total_won DESC, wins DESC);

      CREATE INDEX IF NOT EXISTS idx_users_level_match
        ON users(level, status, updated_at_ms DESC);

      CREATE INDEX IF NOT EXISTS idx_users_admin_stars
        ON users(is_seeded_bot, stars_spent DESC, balance_coins DESC);

      CREATE TABLE IF NOT EXISTS referrals (
        id TEXT PRIMARY KEY,
        inviter_telegram_id INTEGER NOT NULL,
        invitee_telegram_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        handle TEXT NOT NULL,
        is_premium INTEGER NOT NULL DEFAULT 0,
        level INTEGER NOT NULL DEFAULT 1,
        earned_for_you INTEGER NOT NULL DEFAULT 0,
        unclaimed_bonus INTEGER NOT NULL DEFAULT 0,
        is_teddy_friend INTEGER NOT NULL DEFAULT 0,
        created_at_ms INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_referrals_inviter
        ON referrals(inviter_telegram_id, created_at_ms DESC);

      CREATE UNIQUE INDEX IF NOT EXISTS idx_referrals_unique_real_invitee
        ON referrals(invitee_telegram_id)
        WHERE is_teddy_friend = 0 AND invitee_telegram_id > 0;

      CREATE TABLE IF NOT EXISTS communities (
        id TEXT PRIMARY KEY,
        channel_name TEXT NOT NULL,
        channel_username TEXT NOT NULL UNIQUE,
        channel_url TEXT NOT NULL,
        avatar_url TEXT NOT NULL,
        description_fa TEXT NOT NULL,
        founder_name TEXT NOT NULL,
        founder_telegram_id INTEGER NOT NULL DEFAULT 0,
        is_founder_hidden INTEGER NOT NULL DEFAULT 0,
        members_count INTEGER NOT NULL DEFAULT 1,
        coins_all_time INTEGER NOT NULL DEFAULT 0,
        coins_weekly INTEGER NOT NULL DEFAULT 0,
        coins_daily INTEGER NOT NULL DEFAULT 0,
        stars_support_pool INTEGER NOT NULL DEFAULT 0,
        created_at_ms INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_communities_coins
        ON communities(coins_all_time DESC);

      CREATE TABLE IF NOT EXISTS hype_submissions (
        id TEXT PRIMARY KEY,
        telegram_id INTEGER NOT NULL DEFAULT 0,
        username TEXT NOT NULL,
        url TEXT NOT NULL,
        platform TEXT NOT NULL,
        views INTEGER NOT NULL DEFAULT 100,
        tier_id TEXT NOT NULL,
        tier_label_fa TEXT NOT NULL,
        reward_display TEXT NOT NULL,
        reward_coins INTEGER NOT NULL DEFAULT 0,
        verification_code TEXT NOT NULL,
        submitted_at_ms INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending'
      );

      CREATE INDEX IF NOT EXISTS idx_hype_user
        ON hype_submissions(telegram_id, submitted_at_ms DESC);

      CREATE INDEX IF NOT EXISTS idx_hype_time
        ON hype_submissions(submitted_at_ms DESC);

      CREATE TABLE IF NOT EXISTS promo_codes (
        code TEXT PRIMARY KEY,
        id TEXT NOT NULL,
        reward_coins INTEGER NOT NULL DEFAULT 0,
        max_uses INTEGER NOT NULL DEFAULT 1000,
        used_count INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at_iso TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS promo_redemptions (
        code TEXT NOT NULL,
        user_key TEXT NOT NULL,
        redeemed_at_ms INTEGER NOT NULL,
        PRIMARY KEY (code, user_key)
      );

      CREATE TABLE IF NOT EXISTS stars_orders (
        order_id TEXT PRIMARY KEY,
        telegram_id INTEGER NOT NULL,
        sku TEXT NOT NULL,
        stars_amount INTEGER NOT NULL,
        rewards_json TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        telegram_payment_charge_id TEXT UNIQUE,
        created_at_ms INTEGER NOT NULL,
        paid_at_ms INTEGER
      );

      CREATE INDEX IF NOT EXISTS idx_stars_orders_user
        ON stars_orders(telegram_id, status, created_at_ms DESC);

      CREATE TABLE IF NOT EXISTS verified_ton_txs (
        tx_hash TEXT PRIMARY KEY,
        telegram_id INTEGER NOT NULL,
        wallet_address TEXT NOT NULL,
        amount_nanoton INTEGER NOT NULL DEFAULT 0,
        verified_at_ms INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_verified_ton_user
        ON verified_ton_txs(telegram_id, verified_at_ms DESC);

      CREATE TABLE IF NOT EXISTS kv_store (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at_ms INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS admin_audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        actor_label TEXT NOT NULL,
        action TEXT NOT NULL,
        detail TEXT NOT NULL,
        created_at_ms INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_audit_logs_time
        ON admin_audit_logs(created_at_ms DESC);

      CREATE INDEX IF NOT EXISTS idx_users_live_activity
        ON users(is_seeded_bot, updated_at_ms DESC);

      CREATE INDEX IF NOT EXISTS idx_users_high_risk
        ON users(is_seeded_bot, anti_cheat_risk_score DESC, status);

      CREATE TABLE IF NOT EXISTS matchmaking_tickets (
        ticket_id TEXT PRIMARY KEY,
        telegram_id INTEGER NOT NULL DEFAULT 0,
        player_id TEXT NOT NULL,
        name_fa TEXT NOT NULL,
        handle TEXT NOT NULL,
        level INTEGER NOT NULL DEFAULT 1,
        tier_id TEXT NOT NULL,
        contract_amount INTEGER NOT NULL DEFAULT 7500,
        strategy TEXT NOT NULL DEFAULT 'rock',
        skills_json TEXT NOT NULL DEFAULT '{}',
        avatar_src TEXT NOT NULL DEFAULT '/assets/mice/mouse_lvl1.png',
        exclude_opponent_id TEXT,
        target_duration_ms INTEGER NOT NULL DEFAULT 5500,
        status TEXT NOT NULL DEFAULT 'searching',
        matched_opponent_json TEXT,
        created_at_ms INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_matchmaking_pool
        ON matchmaking_tickets(status, tier_id, level, created_at_ms);

      CREATE TABLE IF NOT EXISTS sponsor_quest_completions (
        quest_id TEXT NOT NULL,
        telegram_id INTEGER NOT NULL,
        completed_at_ms INTEGER NOT NULL,
        PRIMARY KEY (quest_id, telegram_id)
      );

      CREATE TABLE IF NOT EXISTS community_members (
        telegram_id INTEGER PRIMARY KEY,
        community_id TEXT NOT NULL,
        joined_at_ms INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_community_members_comm
        ON community_members(community_id);
    `);

    // Idempotent live schema migration for existing production SQLite databases
    const existingCols = new Set(
      (this.db.prepare('PRAGMA table_info(users)').all() as Array<{ name: string }>).map(
        (c) => c.name
      )
    );
    const migrations: Array<[string, string]> = [
      ['lang_code', "ALTER TABLE users ADD COLUMN lang_code TEXT NOT NULL DEFAULT 'fa'"],
      [
        'notifications_enabled',
        'ALTER TABLE users ADD COLUMN notifications_enabled INTEGER NOT NULL DEFAULT 1',
      ],
      [
        'bot_dm_reachable',
        'ALTER TABLE users ADD COLUMN bot_dm_reachable INTEGER NOT NULL DEFAULT 1',
      ],
      [
        'last_notified_stage',
        'ALTER TABLE users ADD COLUMN last_notified_stage INTEGER NOT NULL DEFAULT 0',
      ],
      [
        'last_notified_at_ms',
        'ALTER TABLE users ADD COLUMN last_notified_at_ms INTEGER NOT NULL DEFAULT 0',
      ],
      [
        'state_json',
        "ALTER TABLE users ADD COLUMN state_json TEXT NOT NULL DEFAULT ''",
      ],
      [
        'last_daily_reset_notified_day',
        'ALTER TABLE users ADD COLUMN last_daily_reset_notified_day TEXT DEFAULT NULL',
      ],
    ];
    for (const [colName, ddl] of migrations) {
      if (!existingCols.has(colName)) {
        this.db.exec(ddl);
      }
    }

    // Partial covering indexes for sub-millisecond 100M+ user sweeps & leaderboards (O(log N) LIMIT 100)
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_users_retention_due
        ON users(updated_at_ms ASC, last_notified_stage ASC)
        WHERE is_seeded_bot = 0
          AND notifications_enabled = 1
          AND bot_dm_reachable = 1
          AND status != 'banned'
          AND last_notified_stage < 8;

      CREATE INDEX IF NOT EXISTS idx_users_lb_global_v2
        ON users(profit_per_hour DESC, balance_coins DESC)
        WHERE is_seeded_bot = 0 AND status IN ('active', 'vip_ambassador') AND anti_cheat_risk_score < 85;

      CREATE INDEX IF NOT EXISTS idx_users_lb_league_v2
        ON users(level, profit_per_hour DESC, balance_coins DESC)
        WHERE is_seeded_bot = 0 AND status IN ('active', 'vip_ambassador') AND anti_cheat_risk_score < 85;

      CREATE INDEX IF NOT EXISTS idx_users_lb_coins_v2
        ON users(balance_coins DESC)
        WHERE is_seeded_bot = 0 AND status IN ('active', 'vip_ambassador') AND anti_cheat_risk_score < 85;

      CREATE INDEX IF NOT EXISTS idx_users_lb_pvp_v2
        ON users(total_won DESC, wins DESC)
        WHERE is_seeded_bot = 0 AND status IN ('active', 'vip_ambassador') AND anti_cheat_risk_score < 85;

      CREATE INDEX IF NOT EXISTS idx_users_retention_scan_v2
        ON users(last_notified_at_ms, updated_at_ms)
        WHERE is_seeded_bot = 0 AND status != 'banned' AND notifications_enabled = 1 AND bot_dm_reachable = 1 AND profit_per_hour >= 100;
    `);
  }

  private prepareStatements(): void {
    this.stmts.getUserById = this.db.prepare('SELECT * FROM users WHERE telegram_id = ?');
    this.stmts.findWalletOwner = this.db.prepare(
      "SELECT telegram_id FROM users WHERE LOWER(wallet_address) = LOWER(?) AND telegram_id != ? LIMIT 1"
    );
    this.stmts.upsertUser = this.db.prepare(`
      INSERT INTO users (
        telegram_id, username, display_name, level, balance_coins, lifetime_mined_coins,
        profit_per_hour, referrals_count, stars_spent, wallet_address, onchain_tx_count,
        status, restriction_reason_fa, restricted_until_iso, anti_cheat_risk_score,
        max_taps_per_sec, ip_cluster_size, joined_date_iso, is_premium, days_in_bot,
        streak_day, epic_items_count, premium_items_count, lucky_boxes_opened,
        account_age_years, teddy_friends_bought, avatar_src, wins, xp, total_won,
        preferred_strategy, skills_json, joined_community_id, is_seeded_bot,
        lang_code, notifications_enabled, updated_at_ms
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?
      )
      ON CONFLICT(telegram_id) DO UPDATE SET
        username = excluded.username,
        display_name = excluded.display_name,
        level = excluded.level,
        balance_coins = CASE WHEN users.status = 'banned' THEN 0 ELSE excluded.balance_coins END,
        lifetime_mined_coins = CASE WHEN users.status = 'banned' THEN users.lifetime_mined_coins ELSE MAX(users.lifetime_mined_coins, excluded.lifetime_mined_coins) END,
        profit_per_hour = CASE WHEN users.status = 'banned' THEN 0 ELSE excluded.profit_per_hour END,
        referrals_count = MAX(users.referrals_count, excluded.referrals_count),
        stars_spent = MAX(users.stars_spent, excluded.stars_spent),
        wallet_address = COALESCE(excluded.wallet_address, users.wallet_address),
        onchain_tx_count = MAX(users.onchain_tx_count, excluded.onchain_tx_count),
        anti_cheat_risk_score = MAX(users.anti_cheat_risk_score, excluded.anti_cheat_risk_score),
        max_taps_per_sec = MAX(users.max_taps_per_sec, excluded.max_taps_per_sec),
        ip_cluster_size = MAX(users.ip_cluster_size, excluded.ip_cluster_size),
        is_premium = MAX(users.is_premium, excluded.is_premium),
        days_in_bot = MAX(users.days_in_bot, excluded.days_in_bot),
        streak_day = excluded.streak_day,
        epic_items_count = excluded.epic_items_count,
        premium_items_count = excluded.premium_items_count,
        lucky_boxes_opened = MAX(users.lucky_boxes_opened, excluded.lucky_boxes_opened),
        account_age_years = MAX(users.account_age_years, excluded.account_age_years),
        teddy_friends_bought = MAX(users.teddy_friends_bought, excluded.teddy_friends_bought),
        avatar_src = excluded.avatar_src,
        wins = MAX(users.wins, excluded.wins),
        xp = MAX(users.xp, excluded.xp),
        total_won = MAX(users.total_won, excluded.total_won),
        preferred_strategy = excluded.preferred_strategy,
        skills_json = excluded.skills_json,
        joined_community_id = excluded.joined_community_id,
        is_seeded_bot = 0,
        lang_code = excluded.lang_code,
        notifications_enabled = excluded.notifications_enabled,
        last_notified_stage = 0,
        updated_at_ms = excluded.updated_at_ms
    `);

    this.stmts.updateWalletExplicit = this.db.prepare(
      'UPDATE users SET wallet_address = ?, updated_at_ms = ? WHERE telegram_id = ?'
    );
    this.stmts.getKv = this.db.prepare('SELECT value_json FROM kv_store WHERE key = ?');
    this.stmts.setKv = this.db.prepare(`
      INSERT INTO kv_store (key, value_json, updated_at_ms)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at_ms = excluded.updated_at_ms
    `);

    this.stmts.getReferralsByInviter = this.db.prepare(
      'SELECT * FROM referrals WHERE inviter_telegram_id = ? ORDER BY is_teddy_friend DESC, created_at_ms DESC LIMIT 250'
    );
    this.stmts.upsertReferral = this.db.prepare(`
      INSERT INTO referrals (
        id, inviter_telegram_id, invitee_telegram_id, name, handle,
        is_premium, level, earned_for_you, unclaimed_bonus, is_teddy_friend, created_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        handle = excluded.handle,
        is_premium = MAX(referrals.is_premium, excluded.is_premium),
        level = MAX(referrals.level, excluded.level)
    `);
    this.stmts.countReferralsForInviter = this.db.prepare(
      'SELECT COUNT(*) AS cnt FROM referrals WHERE inviter_telegram_id = ?'
    );
  }

  private seedDefaultsAndMigrateLegacyJson(dataDir: string): void {
    // 1. Ensure bot_owner_config & sponsor_quests exist in kv_store
    if (!this.stmts.getKv.get('bot_owner_config')) {
      this.stmts.setKv.run(
        'bot_owner_config',
        JSON.stringify(DEFAULT_BOT_OWNER_CONFIG),
        Date.now()
      );
    }
    if (!this.stmts.getKv.get('sponsor_quests')) {
      this.stmts.setKv.run(
        'sponsor_quests',
        JSON.stringify(INITIAL_SPONSOR_QUESTS),
        Date.now()
      );
    }

    // 2. Seed initial promo codes if empty
    const promoCountRow = this.db.prepare('SELECT COUNT(*) AS cnt FROM promo_codes').get() as {
      cnt: number;
    };
    if (promoCountRow.cnt === 0 && INITIAL_PROMO_CODES.length > 0) {
      this.replacePromoCodes(INITIAL_PROMO_CODES);
    }

    // 3. Ensure high-level mock bots (> Level 3) are removed so high leagues are strictly real players,
    // and seed low-level starter bots (Levels 1..3 ONLY) when DB has no users yet.
    try {
      this.db.prepare('DELETE FROM users WHERE is_seeded_bot = 1 AND level > 3').run();
    } catch {
      // ignore
    }

    const totalUsersRow = this.db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as {
      cnt: number;
    };
    if (totalUsersRow.cnt === 0) {
      try {
        this.runImmediateTransaction(() => {
          const now = Date.now();
          const todayIso = new Date(now).toISOString().slice(0, 10);
          const lowLevelStarterBots = SEEDED_DATABASE_PLAYERS.filter((p) => p.level <= 3);
          lowLevelStarterBots.forEach((p, idx) => {
            const syntheticTid = 9_000_000_001 + idx;
            const pph = Math.min(25_000, p.level * 4_500 + p.wins * 350);
            const starterCoins = Math.min(450_000, p.level * 65_000 + p.wins * 4_000);
            this.stmts.upsertUser.run(
              syntheticTid,
              `@${p.handle.replace(/^@/, '')}`,
              p.nameFa || p.handle,
              Math.max(1, Math.min(3, p.level)),
              starterCoins,
              starterCoins,
              pph,
              0,
              0,
              null,
              0,
              'active',
              null,
              null,
              0,
              8,
              1,
              todayIso,
              0,
              4,
              2,
              0,
              0,
              1,
              2,
              0,
              p.avatarSrc,
              p.wins,
              p.xp,
              starterCoins,
              p.preferredStrategies[0] || 'rock',
              JSON.stringify(p.skills),
              null,
              1,
              'fa',
              0,
              now
            );
            this.db
              .prepare('UPDATE users SET is_seeded_bot = 1 WHERE telegram_id = ?')
              .run(syntheticTid);
          });
        });
      } catch (err) {
        console.error('Seed opponent players error:', err);
      }
    }

    // 4. One-time idempotent migration: clear corrupted total_won inflated by balance_coins
    if (!this.stmts.getKv.get('migration_fix_pvp_total_won_v1')) {
      try {
        this.db
          .prepare('UPDATE users SET total_won = 0 WHERE is_seeded_bot = 0 AND wins = 0 AND total_won > 0')
          .run();
        this.stmts.setKv.run('migration_fix_pvp_total_won_v1', '1', Date.now());
      } catch {
        // ignore if already clean
      }
    }

    // 5. Migrate legacy backend_state_db.json once if present
    const legacyStatePath = path.join(dataDir, 'backend_state_db.json');
    if (fs.existsSync(legacyStatePath) && !this.stmts.getKv.get('legacy_json_migrated_v1')) {
      try {
        const parsed = JSON.parse(fs.readFileSync(legacyStatePath, 'utf8'));
        if (parsed?.botOwnerConfig && typeof parsed.botOwnerConfig === 'object') {
          this.saveBotOwnerConfig({ ...DEFAULT_BOT_OWNER_CONFIG, ...parsed.botOwnerConfig });
        }
        if (Array.isArray(parsed?.communities)) {
          for (const c of parsed.communities) {
            if (c?.id && c?.channelUsername) {
              this.upsertCommunity(c);
            }
          }
        }
        this.stmts.setKv.run('legacy_json_migrated_v1', 'true', Date.now());
      } catch {
        // Ignore malformed legacy file
      }
    }

    // 6. One-time global season hard-reset migration: clear all prior users & progression
    // atomically across cluster workers so everyone starts fresh from epoch 2.
    this.runImmediateTransaction(() => {
      if (this.stmts.getKv.get('hard_reset_all_users_v2')) return;
      this.executeResetAllUsersStatements(Date.now(), false, true);
      this.stmts.setKv.run('hard_reset_all_users_v2', '1', Date.now());
    });
    this.invalidateReadCaches();
    this.cachedSponsorQuests = null;
    this.cachedSponsorQuestsAtMs = 0;
  }

  private executeResetAllUsersStatements(
    now: number,
    bumpEpoch: boolean,
    resetCommunities: boolean
  ): { deletedUsers: number; resetEpoch: number } {
    this.pendingUserSyncs.clear();
    const delUsers = this.db.prepare('DELETE FROM users WHERE is_seeded_bot = 0').run();
    this.db.prepare('DELETE FROM referrals').run();
    this.db.prepare('DELETE FROM hype_submissions').run();
    this.db.prepare('DELETE FROM promo_redemptions').run();
    this.db.prepare('UPDATE promo_codes SET used_count = 0').run();
    this.db.prepare('DELETE FROM stars_orders').run();
    this.db.prepare('DELETE FROM verified_ton_txs').run();
    this.db.prepare('DELETE FROM matchmaking_tickets').run();
    this.db.prepare('DELETE FROM sponsor_quest_completions').run();
    this.db.prepare('DELETE FROM community_members').run();
    this.db.prepare('DELETE FROM admin_audit_logs').run();

    if (resetCommunities) {
      this.db.prepare('DELETE FROM communities WHERE founder_telegram_id > 0').run();
      this.db
        .prepare(
          'UPDATE communities SET members_count = 1, coins_all_time = 0, coins_weekly = 0, coins_daily = 0, stars_support_pool = 0'
        )
        .run();
    }

    this.stmts.setKv.run('active_broadcast_campaign', 'null', now);

    const questRow = this.stmts.getKv.get('sponsor_quests') as { value_json?: string } | undefined;
    if (questRow?.value_json) {
      try {
        const parsed = JSON.parse(questRow.value_json);
        if (Array.isArray(parsed)) {
          const resetQuests = parsed.map((q) => ({
            ...q,
            currentCompletionsCount: 0,
            isPaused: false,
          }));
          this.stmts.setKv.run('sponsor_quests', JSON.stringify(resetQuests), now);
        }
      } catch {
        // Ignore malformed quests JSON
      }
    }

    const epochRow = this.stmts.getKv.get('global_reset_epoch') as
      | { value_json?: string }
      | undefined;
    const currentEpoch = Math.max(
      DEFAULT_GLOBAL_RESET_EPOCH,
      Math.floor(Number(epochRow?.value_json) || 0)
    );
    const nextEpoch = bumpEpoch ? currentEpoch + 1 : DEFAULT_GLOBAL_RESET_EPOCH;
    this.stmts.setKv.run('global_reset_epoch', String(nextEpoch), now);

    return {
      deletedUsers: Number(delUsers.changes || 0),
      resetEpoch: nextEpoch,
    };
  }

  public getGlobalResetEpoch(): number {
    const row = this.stmts.getKv.get('global_reset_epoch') as { value_json?: string } | undefined;
    const val = Math.floor(Number(row?.value_json) || 0);
    return Math.max(DEFAULT_GLOBAL_RESET_EPOCH, val);
  }

  public resetAllUsersData(options?: {
    bumpEpoch?: boolean;
    resetCommunities?: boolean;
  }): { deletedUsers: number; resetEpoch: number } {
    const out = this.runImmediateTransaction(() =>
      this.executeResetAllUsersStatements(
        Date.now(),
        options?.bumpEpoch !== false,
        options?.resetCommunities !== false
      )
    );
    this.invalidateReadCaches();
    this.cachedSponsorQuests = null;
    this.cachedSponsorQuestsAtMs = 0;
    return out;
  }

  private invalidateReadCaches(): void {
    this.dashboardCache = null;
    this.telemetryCountsCache = null;
    this.livePulseCache = null;
    this.leaderboardCache.clear();
  }

  private mapRowToUser(row: Record<string, unknown>): StoredUserRecord {
    let parsedSkills = SEEDED_DATABASE_PLAYERS[0].skills;
    if (typeof row.skills_json === 'string' && row.skills_json.startsWith('{')) {
      try {
        parsedSkills = { ...parsedSkills, ...JSON.parse(row.skills_json) };
      } catch {
        // Use fallback skills
      }
    }
    const tid = Number(row.telegram_id);
    return {
      id: `usr_${tid}`,
      telegramId: tid,
      username: String(row.username || `@User_${tid}`),
      displayName: String(row.display_name || `User ${tid}`),
      level: Number(row.level) || 1,
      balanceCoins: Number(row.balance_coins) || 0,
      lifetimeMinedCoins: Number(row.lifetime_mined_coins) || 0,
      profitPerHour: Number(row.profit_per_hour) || 0,
      referralsCount: Number(row.referrals_count) || 0,
      starsSpent: Number(row.stars_spent) || 0,
      walletAddress: row.wallet_address ? String(row.wallet_address) : null,
      status: (row.status as ManagedUserStatus) || 'active',
      restrictionReasonFa: row.restriction_reason_fa ? String(row.restriction_reason_fa) : undefined,
      restrictedUntilIso: row.restricted_until_iso ? String(row.restricted_until_iso) : undefined,
      antiCheatRiskScore: Number(row.anti_cheat_risk_score) || 0,
      maxTapsPerSecondObserved: Number(row.max_taps_per_sec) || 8,
      ipClusterSize: Number(row.ip_cluster_size) || 1,
      joinedDateIso: String(row.joined_date_iso || new Date().toISOString().slice(0, 10)),
      lastActiveLabelFa: 'آنلاین',
      isPremium: Boolean(row.is_premium),
      daysInBot: Number(row.days_in_bot) || 1,
      streakDay: Number(row.streak_day) || 1,
      epicItemsCount: Number(row.epic_items_count) || 0,
      premiumItemsCount: Number(row.premium_items_count) || 0,
      luckyBoxesOpened: Number(row.lucky_boxes_opened) || 0,
      onchainTxCount: Number(row.onchain_tx_count) || 0,
      joinedCommunityId: row.joined_community_id ? String(row.joined_community_id) : null,
      accountAgeYears: Number(row.account_age_years) || 1,
      avatarSrc: String(row.avatar_src || '/assets/mice/mouse_lvl1.png'),
      wins: Number(row.wins) || 0,
      xp: Number(row.xp) || 0,
      totalWon: Number(row.total_won) || 0,
      preferredStrategy: (row.preferred_strategy as NegotiationMove) || 'rock',
      skills: parsedSkills,
    };
  }

  public getBotOwnerConfig(): BotOwnerConfig {
    const now = Date.now();
    if (this.cachedOwnerConfig && now - this.cachedOwnerConfigAtMs < 2000) {
      return this.cachedOwnerConfig;
    }
    const row = this.stmts.getKv.get('bot_owner_config') as { value_json?: string } | undefined;
    if (row?.value_json) {
      try {
        const merged: BotOwnerConfig = {
          ...DEFAULT_BOT_OWNER_CONFIG,
          ...JSON.parse(row.value_json),
        };
        this.cachedOwnerConfig = merged;
        this.cachedOwnerConfigAtMs = now;
        return merged;
      } catch {
        // Fallback below
      }
    }
    const fallback: BotOwnerConfig = { ...DEFAULT_BOT_OWNER_CONFIG };
    this.cachedOwnerConfig = fallback;
    this.cachedOwnerConfigAtMs = now;
    return fallback;
  }

  public saveBotOwnerConfig(nextConfig: BotOwnerConfig): BotOwnerConfig {
    const merged = { ...DEFAULT_BOT_OWNER_CONFIG, ...nextConfig };
    const now = Date.now();
    this.cachedOwnerConfig = merged;
    this.cachedOwnerConfigAtMs = now;
    this.stmts.setKv.run('bot_owner_config', JSON.stringify(merged), now);
    return merged;
  }

  public getSponsorQuests(): SponsorQuestConfig[] {
    const now = Date.now();
    if (this.cachedSponsorQuests && now - this.cachedSponsorQuestsAtMs < 2000) {
      return this.cachedSponsorQuests;
    }
    const row = this.stmts.getKv.get('sponsor_quests') as { value_json?: string } | undefined;
    if (row?.value_json) {
      try {
        const parsed = JSON.parse(row.value_json);
        if (Array.isArray(parsed)) {
          this.cachedSponsorQuests = parsed;
          this.cachedSponsorQuestsAtMs = now;
          return parsed;
        }
      } catch {
        // Fallback below
      }
    }
    this.cachedSponsorQuests = [...INITIAL_SPONSOR_QUESTS];
    this.cachedSponsorQuestsAtMs = now;
    return this.cachedSponsorQuests;
  }

  public saveSponsorQuests(quests: SponsorQuestConfig[]): SponsorQuestConfig[] {
    const bounded = quests.slice(0, 250);
    const now = Date.now();
    this.cachedSponsorQuests = bounded;
    this.cachedSponsorQuestsAtMs = now;
    this.stmts.setKv.run('sponsor_quests', JSON.stringify(bounded), now);
    return bounded;
  }

  public getUserByTelegramId(telegramId: number): StoredUserRecord | null {
    if (this.pendingUserSyncs.has(telegramId)) {
      this.flushPendingSyncsNow();
    }
    const row = this.stmts.getUserById.get(telegramId) as Record<string, unknown> | undefined;
    return row ? this.mapRowToUser(row) : null;
  }

  /**
   * Queues a player profile sync into the write-coalescing batch buffer,
   * or flushes immediately if buffer reaches 500 records.
   */
  public queueUserSync(payload: SyncUserPayload): void {
    this.pendingUserSyncs.set(payload.telegramId, payload);
    if (this.pendingUserSyncs.size >= 500) {
      this.flushPendingSyncsNow();
      return;
    }
    if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => {
        this.flushTimer = null;
        this.flushPendingSyncsNow();
      }, this.flushIntervalMs);
    }
  }

  public flushPendingSyncsNow(): number {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }
    if (this.pendingUserSyncs.size === 0) return 0;

    const batch = Array.from(this.pendingUserSyncs.values());
    this.pendingUserSyncs.clear();

    const cfg = this.getBotOwnerConfig();
    const isEndgameLocked = (cfg.airdropPhase || 'mining') !== 'mining';
    const now = Date.now();
    const todayIso = new Date(now).toISOString().slice(0, 10);

    try {
      const processed = this.runImmediateTransaction(() => {
        for (const item of batch) {
          const existingRow = this.stmts.getUserById.get(item.telegramId) as
            | Record<string, unknown>
            | undefined;

          let effectiveWallet: string | null = existingRow?.wallet_address
            ? String(existingRow.wallet_address)
            : null;

          if (!isEndgameLocked && item.requestedWalletAddress) {
            const dup = this.stmts.findWalletOwner.get(
              item.requestedWalletAddress,
              item.telegramId
            ) as { telegram_id: number } | undefined;
            if (!dup) {
              effectiveWallet = item.requestedWalletAddress;
            }
          }

          const existingStars = Number(existingRow?.stars_spent) || 0;
          const effectiveStars = item.allowUnverifiedStarsSync
            ? Math.max(existingStars, item.clientReportedStarsSpent)
            : existingStars;

          const existingOnchain = Number(existingRow?.onchain_tx_count) || 0;
          const effectiveOnchain = item.allowUnverifiedOnchainSync
            ? Math.max(existingOnchain, item.clientReportedOnchainTxCount)
            : existingOnchain;

          const status: ManagedUserStatus = existingRow?.status
            ? (existingRow.status as ManagedUserStatus)
            : effectiveStars >= 500
            ? 'vip_ambassador'
            : 'active';

          const skillsJson = JSON.stringify(item.skills || SEEDED_DATABASE_PLAYERS[0].skills);

          const effectiveLang = item.langCode
            ? normalizeLanguageCode(item.langCode, 'fa')
            : existingRow?.lang_code
            ? normalizeLanguageCode(String(existingRow.lang_code), 'fa')
            : 'fa';
          const effectiveNotifEnabled =
            typeof item.notificationsEnabled === 'boolean'
              ? item.notificationsEnabled
                ? 1
                : 0
              : existingRow?.notifications_enabled !== undefined
              ? Number(existingRow.notifications_enabled) ? 1 : 0
              : 1;

          this.stmts.upsertUser.run(
            item.telegramId,
            item.username,
            item.displayName,
            item.level,
            item.balanceCoins,
            Math.max(item.balanceCoins, item.lifetimeMinedCoins),
            item.profitPerHour,
            Math.max(item.referralsCount, item.teddyFriendsBought),
            effectiveStars,
            effectiveWallet,
            effectiveOnchain,
            status,
            existingRow?.restriction_reason_fa ? String(existingRow.restriction_reason_fa) : null,
            existingRow?.restricted_until_iso ? String(existingRow.restricted_until_iso) : null,
            item.antiCheatRiskDelta,
            item.maxTapsPerSecondObserved,
            item.ipClusterSize,
            existingRow?.joined_date_iso ? String(existingRow.joined_date_iso) : todayIso,
            item.isPremium || effectiveStars > 0 ? 1 : 0,
            item.daysInBot,
            item.streakDay,
            item.epicItemsCount,
            item.premiumItemsCount,
            item.luckyBoxesOpened,
            item.accountAgeYears,
            item.teddyFriendsBought,
            item.avatarSrc,
            item.wins,
            item.xp,
            Math.max(0, item.totalWon),
            item.preferredStrategy || 'rock',
            skillsJson,
            item.joinedCommunityId,
            0,
            effectiveLang,
            effectiveNotifEnabled,
            now
          );

          // Sync Teddy Friends virtual referrals if purchased
          if (item.teddyFriendsBought > 0) {
            const cappedTeddy = Math.min(20, item.teddyFriendsBought);
            for (let i = 1; i <= cappedTeddy; i++) {
              this.stmts.upsertReferral.run(
                `teddy_${item.telegramId}_${i}`,
                item.telegramId,
                0,
                `دوست تدی وفادار #${i}`,
                `@TeddyFriend_${i}`,
                1,
                Math.max(2, Math.min(10, item.level)),
                100_000 * i,
                0,
                1,
                now - i * 1000
              );
            }
          }
        }
        return batch.length;
      });
      this.invalidateReadCaches();
      return processed;
    } catch (err) {
      console.error('SQLite batch user sync error:', err);
      return 0;
    }
  }

  public syncUserImmediately(payload: SyncUserPayload): StoredUserRecord {
    this.queueUserSync(payload);
    this.flushPendingSyncsNow();
    return this.getUserByTelegramId(payload.telegramId)!;
  }

  /**
   * ACID Wallet Binding with O(log N) Unique Index Enforcement & Snapshot Phase Lock
   */
  public bindUserWallet(params: {
    telegramId: number;
    walletAddress: string | null;
  }): { ok: boolean; code?: string; errorFa?: string; walletAddress?: string | null } {
    this.flushPendingSyncsNow();
    const phase = this.getBotOwnerConfig().airdropPhase || 'mining';
    if (phase !== 'mining') {
      return {
        ok: false,
        code: 'WALLET_LOCKED_IN_SNAPSHOT',
        errorFa: 'تغییر یا قطع اتصال کیف‌پول پس از پایان استخراج و شروع اسنپ‌شات قفل شده است.',
      };
    }

    const now = Date.now();
    try {
      const result = this.runImmediateTransaction<{
        ok: boolean;
        code?: string;
        errorFa?: string;
        walletAddress?: string | null;
      }>(() => {
        if (!params.walletAddress) {
          this.stmts.updateWalletExplicit.run(null, now, params.telegramId);
          return { ok: true, walletAddress: null };
        }

        const duplicate = this.stmts.findWalletOwner.get(
          params.walletAddress,
          params.telegramId
        ) as { telegram_id: number } | undefined;

        if (duplicate) {
          return {
            ok: false,
            code: 'DUPLICATE_WALLET_ADDRESS',
            errorFa:
              'این آدرس کیف‌پول TON قبلاً روی یک اکانت دیگر ثبت شده است! هر کیف‌پول فقط برای یک اکانت مجاز است.',
          };
        }

        const existing = this.stmts.getUserById.get(params.telegramId);
        if (existing) {
          this.stmts.updateWalletExplicit.run(params.walletAddress, now, params.telegramId);
        } else {
          const todayIso = new Date(now).toISOString().slice(0, 10);
          this.stmts.upsertUser.run(
            params.telegramId,
            `@User_${params.telegramId}`,
            `Trader ${params.telegramId}`,
            1,
            5000,
            5000,
            0,
            0,
            0,
            params.walletAddress,
            0,
            'active',
            null,
            null,
            0,
            8,
            1,
            todayIso,
            0,
            1,
            1,
            0,
            0,
            0,
            1,
            0,
            '/assets/mice/mouse_lvl1.png',
            0,
            0,
            0,
            'rock',
            JSON.stringify(SEEDED_DATABASE_PLAYERS[0].skills),
            null,
            0,
            'fa',
            1,
            now
          );
        }

        return { ok: true, walletAddress: params.walletAddress };
      });
      if (result.ok) {
        this.invalidateReadCaches();
      }
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('UNIQUE')) {
        return {
          ok: false,
          code: 'DUPLICATE_WALLET_ADDRESS',
          errorFa:
            'این آدرس کیف‌پول TON قبلاً روی یک اکانت دیگر ثبت شده است! هر کیف‌پول فقط برای یک اکانت مجاز است.',
        };
      }
      throw err;
    }
  }

  /**
   * Referrals Management (Anti-Self-Referral & Single-Inviter Unique Constraint)
   */
  public getReferrals(inviterTelegramId: number): ServerReferralEntry[] {
    const rows = this.stmts.getReferralsByInviter.all(inviterTelegramId) as Array<
      Record<string, unknown>
    >;
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      handle: String(r.handle),
      isPremium: Boolean(r.is_premium),
      level: Number(r.level) || 1,
      earnedForYou: Number(r.earned_for_you) || 0,
      unclaimedBonus: Number(r.unclaimed_bonus) || 0,
      isTeddyFriend: Boolean(r.is_teddy_friend),
    }));
  }

  public registerReferral(params: {
    inviterTelegramId: number;
    inviteeTelegramId: number;
    inviteeName: string;
    inviteeHandle: string;
    isPremium: boolean;
    level: number;
  }): { registered: boolean; entry?: ServerReferralEntry; totalCount: number } {
    const recordId = `ref_${params.inviteeTelegramId}`;
    const joinBonus = params.isPremium ? 100_000 : 25_000;
    const now = Date.now();

    try {
      const out = this.runImmediateTransaction<{
        registered: boolean;
        entry?: ServerReferralEntry;
        totalCount: number;
      }>(() => {
        const existing = this.db
          .prepare(
            'SELECT id FROM referrals WHERE id = ? OR (invitee_telegram_id = ? AND is_teddy_friend = 0) LIMIT 1'
          )
          .get(recordId, params.inviteeTelegramId);

        if (existing) {
          const cnt = (
            this.stmts.countReferralsForInviter.get(params.inviterTelegramId) as { cnt: number }
          ).cnt;
          return { registered: false, totalCount: cnt };
        }

        this.db
          .prepare(
            `INSERT INTO referrals (
              id, inviter_telegram_id, invitee_telegram_id, name, handle,
              is_premium, level, earned_for_you, unclaimed_bonus, is_teddy_friend, created_at_ms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 0, ?)`
          )
          .run(
            recordId,
            params.inviterTelegramId,
            params.inviteeTelegramId,
            params.inviteeName,
            params.inviteeHandle,
            params.isPremium ? 1 : 0,
            params.level,
            joinBonus,
            now
          );

        const cnt = (
          this.stmts.countReferralsForInviter.get(params.inviterTelegramId) as { cnt: number }
        ).cnt;

        this.db
          .prepare('UPDATE users SET referrals_count = MAX(referrals_count, ?) WHERE telegram_id = ?')
          .run(cnt, params.inviterTelegramId);

        return {
          registered: true,
          totalCount: cnt,
          entry: {
            id: recordId,
            name: params.inviteeName,
            handle: params.inviteeHandle,
            isPremium: params.isPremium,
            level: params.level,
            earnedForYou: 0,
            unclaimedBonus: joinBonus,
            isTeddyFriend: false,
          },
        };
      });

      if (out.registered) {
        this.invalidateReadCaches();
      }
      return out;
    } catch {
      const cnt = (
        this.stmts.countReferralsForInviter.get(params.inviterTelegramId) as { cnt: number }
      ).cnt;
      return { registered: false, totalCount: cnt };
    }
  }

  public claimReferralBonus(
    inviterTelegramId: number,
    friendId: string
  ): { claimedAmount: number; referrals: ServerReferralEntry[] } {
    const claimedAmount = this.runImmediateTransaction<number>(() => {
      const row = this.db
        .prepare(
          'SELECT unclaimed_bonus FROM referrals WHERE id = ? AND inviter_telegram_id = ?'
        )
        .get(friendId, inviterTelegramId) as { unclaimed_bonus: number } | undefined;

      const amt = Math.max(0, Number(row?.unclaimed_bonus) || 0);
      if (amt > 0) {
        this.db
          .prepare(
            `UPDATE referrals
             SET earned_for_you = earned_for_you + unclaimed_bonus, unclaimed_bonus = 0
             WHERE id = ? AND inviter_telegram_id = ?`
          )
          .run(friendId, inviterTelegramId);

        this.db
          .prepare(
            `UPDATE users
             SET balance_coins = balance_coins + ?, lifetime_mined_coins = lifetime_mined_coins + ?
             WHERE telegram_id = ?`
          )
          .run(amt, amt, inviterTelegramId);
      }
      return amt;
    });
    if (claimedAmount > 0) this.invalidateReadCaches();
    return { claimedAmount, referrals: this.getReferrals(inviterTelegramId) };
  }

  public claimAllReferralBonuses(
    inviterTelegramId: number
  ): { claimedAmount: number; claimedCount: number; referrals: ServerReferralEntry[] } {
    const res = this.runImmediateTransaction<{ claimedAmount: number; claimedCount: number }>(() => {
      const agg = this.db
        .prepare(
          `SELECT COALESCE(SUM(unclaimed_bonus), 0) AS total_unclaimed,
                  COUNT(CASE WHEN unclaimed_bonus > 0 THEN 1 END) AS cnt
           FROM referrals
           WHERE inviter_telegram_id = ?`
        )
        .get(inviterTelegramId) as { total_unclaimed?: number; cnt?: number } | undefined;

      const claimedAmount = Math.max(0, Math.floor(Number(agg?.total_unclaimed) || 0));
      const claimedCount = Math.max(0, Math.floor(Number(agg?.cnt) || 0));

      if (claimedAmount > 0) {
        this.db
          .prepare(
            `UPDATE referrals
             SET earned_for_you = earned_for_you + unclaimed_bonus, unclaimed_bonus = 0
             WHERE inviter_telegram_id = ? AND unclaimed_bonus > 0`
          )
          .run(inviterTelegramId);

        this.db
          .prepare(
            `UPDATE users
             SET balance_coins = balance_coins + ?, lifetime_mined_coins = lifetime_mined_coins + ?
             WHERE telegram_id = ?`
          )
          .run(claimedAmount, claimedAmount, inviterTelegramId);
      }

      return { claimedAmount, claimedCount };
    });

    if (res.claimedAmount > 0) this.invalidateReadCaches();
    return {
      claimedAmount: res.claimedAmount,
      claimedCount: res.claimedCount,
      referrals: this.getReferrals(inviterTelegramId),
    };
  }

  /**
   * Cluster-Shared Live PvP Matchmaking Queue (SQLite WAL — Works Across All Worker Processes!)
   */
  public startOrPairMatchmakingTicket(params: {
    ticketId: string;
    telegramId: number;
    playerId: string;
    nameFa: string;
    handle: string;
    level: number;
    tierId: string;
    contractAmount: number;
    strategy: NegotiationMove;
    skills: DatabasePlayerRecord['skills'];
    avatarSrc: string;
    excludeOpponentId?: string;
  }): {
    ticketId: string;
    targetDurationMs: number;
    createdAt: number;
    status: 'searching' | 'matched';
    matchedOpponent: MatchedOpponentResult | null;
  } {
    const now = Date.now();
    const targetDurationMs = computeSearchDurationMs();
    const skillsJson = JSON.stringify(params.skills || SEEDED_DATABASE_PLAYERS[0].skills);

    return this.runImmediateTransaction(() => {
      // Prune expired matchmaking tickets (> 60s)
      this.db.prepare('DELETE FROM matchmaking_tickets WHERE created_at_ms < ?').run(now - 60_000);

      // Clean any prior open searching ticket for this same player
      if (params.playerId) {
        this.db
          .prepare("DELETE FROM matchmaking_tickets WHERE player_id = ? AND status = 'searching'")
          .run(params.playerId);
      }

      const candidate = this.db
        .prepare(
          `SELECT * FROM matchmaking_tickets
           WHERE status = 'searching'
             AND player_id != ?
             AND tier_id = ?
             AND ABS(level - ?) <= 1
             AND (? = '' OR player_id != ?)
             AND created_at_ms >= ?
           ORDER BY ABS(level - ?) ASC, created_at_ms ASC
           LIMIT 1`
        )
        .get(
          params.playerId,
          params.tierId,
          params.level,
          params.excludeOpponentId || '',
          params.excludeOpponentId || '',
          now - 20_000,
          params.level
        ) as Record<string, unknown> | undefined;

      if (candidate && typeof candidate.ticket_id === 'string') {
        let candidateSkills = SEEDED_DATABASE_PLAYERS[0].skills;
        try {
          candidateSkills = { ...candidateSkills, ...JSON.parse(String(candidate.skills_json || '{}')) };
        } catch {
          // ignore
        }

        const oppForNew: MatchedOpponentResult = {
          id: String(candidate.player_id),
          nameFa: String(candidate.name_fa),
          handle: String(candidate.handle),
          level: Number(candidate.level) || 1,
          avatarSrc: String(candidate.avatar_src || '/assets/mice/mouse_lvl1.png'),
          strategy: (candidate.strategy as NegotiationMove) || 'rock',
          skills: candidateSkills,
          matchSource: 'live_queue',
        };
        const oppForExisting: MatchedOpponentResult = {
          id: params.playerId,
          nameFa: params.nameFa,
          handle: params.handle,
          level: params.level,
          avatarSrc: params.avatarSrc,
          strategy: params.strategy,
          skills: params.skills,
          matchSource: 'live_queue',
        };

        this.db
          .prepare(
            "UPDATE matchmaking_tickets SET status = 'matched', matched_opponent_json = ? WHERE ticket_id = ?"
          )
          .run(JSON.stringify(oppForExisting), candidate.ticket_id);

        this.db
          .prepare(
            `INSERT INTO matchmaking_tickets (
              ticket_id, telegram_id, player_id, name_fa, handle, level, tier_id,
              contract_amount, strategy, skills_json, avatar_src, exclude_opponent_id,
              target_duration_ms, status, matched_opponent_json, created_at_ms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'matched', ?, ?)`
          )
          .run(
            params.ticketId,
            params.telegramId,
            params.playerId,
            params.nameFa,
            params.handle,
            params.level,
            params.tierId,
            params.contractAmount,
            params.strategy,
            skillsJson,
            params.avatarSrc,
            params.excludeOpponentId || null,
            targetDurationMs,
            JSON.stringify(oppForNew),
            now
          );

        return {
          ticketId: params.ticketId,
          targetDurationMs,
          createdAt: now,
          status: 'matched' as const,
          matchedOpponent: oppForNew,
        };
      }

      this.db
        .prepare(
          `INSERT INTO matchmaking_tickets (
            ticket_id, telegram_id, player_id, name_fa, handle, level, tier_id,
            contract_amount, strategy, skills_json, avatar_src, exclude_opponent_id,
            target_duration_ms, status, matched_opponent_json, created_at_ms
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'searching', NULL, ?)`
        )
        .run(
          params.ticketId,
          params.telegramId,
          params.playerId,
          params.nameFa,
          params.handle,
          params.level,
          params.tierId,
          params.contractAmount,
          params.strategy,
          skillsJson,
          params.avatarSrc,
          params.excludeOpponentId || null,
          targetDurationMs,
          now
        );

      return {
        ticketId: params.ticketId,
        targetDurationMs,
        createdAt: now,
        status: 'searching' as const,
        matchedOpponent: null,
      };
    });
  }

  public pollMatchmakingTicketStatus(ticketId: string): {
    found: boolean;
    status: 'searching' | 'matched';
    elapsedMs: number;
    targetDurationMs: number;
    opponent?: MatchedOpponentResult | null;
  } {
    const row = this.db
      .prepare('SELECT * FROM matchmaking_tickets WHERE ticket_id = ?')
      .get(ticketId) as Record<string, unknown> | undefined;

    if (!row) {
      return { found: false, status: 'searching', elapsedMs: 0, targetDurationMs: 5500 };
    }

    const now = Date.now();
    const createdAt = Number(row.created_at_ms) || now;
    const elapsedMs = Math.max(0, now - createdAt);
    const targetDurationMs = Number(row.target_duration_ms) || 5500;

    if (row.status === 'matched' && typeof row.matched_opponent_json === 'string') {
      try {
        const opp = JSON.parse(row.matched_opponent_json) as MatchedOpponentResult;
        if (elapsedMs >= 1500) {
          this.db.prepare('DELETE FROM matchmaking_tickets WHERE ticket_id = ?').run(ticketId);
          return { found: true, status: 'matched', elapsedMs, targetDurationMs, opponent: opp };
        }
        return { found: true, status: 'searching', elapsedMs, targetDurationMs };
      } catch {
        // fallback below
      }
    }

    if (elapsedMs < targetDurationMs) {
      return { found: true, status: 'searching', elapsedMs, targetDurationMs };
    }

    // Search window elapsed: select a fair ±1 league database challenger
    const playerLevel = Number(row.level) || 1;
    let playerSkills = SEEDED_DATABASE_PLAYERS[0].skills;
    try {
      playerSkills = { ...playerSkills, ...JSON.parse(String(row.skills_json || '{}')) };
    } catch {
      // ignore
    }
    const sqlCandidates = this.getMatchmakingCandidatePool(playerLevel, 60);
    const finalOpponent = pickRandomDatabaseOpponentByLevel({
      playerId: String(row.player_id),
      playerLevel,
      playerStrategy: (row.strategy as NegotiationMove) || 'rock',
      playerSkills,
      excludeOpponentId: row.exclude_opponent_id ? String(row.exclude_opponent_id) : undefined,
      dbPlayers: sqlCandidates,
    });

    this.db.prepare('DELETE FROM matchmaking_tickets WHERE ticket_id = ?').run(ticketId);
    return {
      found: true,
      status: 'matched',
      elapsedMs,
      targetDurationMs,
      opponent: finalOpponent,
    };
  }

  public cancelMatchmakingTicket(ticketId: string): void {
    if (!ticketId) return;
    this.db.prepare('DELETE FROM matchmaking_tickets WHERE ticket_id = ?').run(ticketId);
  }

  public getActiveMatchmakingTicketsCount(): number {
    const row = this.db
      .prepare("SELECT COUNT(*) AS cnt FROM matchmaking_tickets WHERE status = 'searching'")
      .get() as { cnt?: number } | undefined;
    return Number(row?.cnt) || 0;
  }

  /**
   * PvP Matchmaking Opponent Selection & Result Recording (Indexed SQL — Unlimited Players!)
   */
  public recordMatchmakingPresence(params: {
    telegramId: number;
    nameFa: string;
    handle: string;
    level: number;
    avatarSrc: string;
    strategy: NegotiationMove;
    skills: DatabasePlayerRecord['skills'];
  }): void {
    const now = Date.now();
    const existing = this.stmts.getUserById.get(params.telegramId);
    if (existing) {
      this.db
        .prepare(
          `UPDATE users
           SET preferred_strategy = ?, skills_json = ?, avatar_src = ?, updated_at_ms = ?
           WHERE telegram_id = ?`
        )
        .run(
          params.strategy,
          JSON.stringify(params.skills),
          params.avatarSrc,
          now,
          params.telegramId
        );
    }
  }

  public getMatchmakingCandidatePool(level: number, limit = 60): DatabasePlayerRecord[] {
    const safeLevel = Math.max(1, Math.min(10, Math.floor(level || 1)));
    const minLvl = Math.max(1, safeLevel - 1);
    const maxLvl = Math.min(10, safeLevel + 1);
    const rows = this.db
      .prepare(
        `SELECT telegram_id, username, display_name, level, avatar_src, preferred_strategy,
                skills_json, wins, xp, total_won, updated_at_ms
         FROM users
         WHERE level BETWEEN ? AND ? AND status != 'banned'
         ORDER BY CASE WHEN level = ? THEN 0 ELSE 1 END ASC, updated_at_ms DESC
         LIMIT ?`
      )
      .all(minLvl, maxLvl, safeLevel, limit) as Array<Record<string, unknown>>;

    if (rows.length === 0) {
      return SEEDED_DATABASE_PLAYERS.filter(
        (p) => p.level >= minLvl && p.level <= maxLvl
      );
    }

    return rows.map((r) => {
      let skills = SEEDED_DATABASE_PLAYERS[0].skills;
      if (typeof r.skills_json === 'string' && r.skills_json.startsWith('{')) {
        try {
          skills = { ...skills, ...JSON.parse(r.skills_json) };
        } catch {
          // fallback
        }
      }
      const tid = Number(r.telegram_id);
      return {
        id: `tg_${tid}`,
        nameFa: String(r.display_name || r.username),
        handle: String(r.username || `Trader_${tid}`).replace(/^@/, ''),
        level: Number(r.level) || 1,
        avatarSrc: String(r.avatar_src || `/assets/mice/mouse_lvl${r.level || 1}.png`),
        preferredStrategies: [(r.preferred_strategy as NegotiationMove) || 'rock'],
        skills,
        wins: Number(r.wins) || 0,
        xp: Number(r.xp) || 100,
        totalWon: Number(r.total_won) || 0,
        lastActiveAt: Number(r.updated_at_ms) || Date.now(),
      };
    });
  }

  public getPaginatedNegotiationPlayers(params: {
    levelFilter: number | null;
    page: number;
    limit: number;
  }): { players: DatabasePlayerRecord[]; total: number } {
    const safeLimit = Math.max(1, Math.min(200, params.limit));
    const offset = Math.max(0, (params.page - 1) * safeLimit);

    let total = 0;
    let rows: Array<Record<string, unknown>> = [];

    if (params.levelFilter !== null && !Number.isNaN(params.levelFilter)) {
      total = (
        this.db
          .prepare("SELECT COUNT(*) AS cnt FROM users WHERE level = ? AND status != 'banned'")
          .get(params.levelFilter) as { cnt: number }
      ).cnt;
      rows = this.db
        .prepare(
          `SELECT * FROM users WHERE level = ? AND status != 'banned'
           ORDER BY updated_at_ms DESC LIMIT ? OFFSET ?`
        )
        .all(params.levelFilter, safeLimit, offset) as Array<Record<string, unknown>>;
    } else {
      total = (
        this.db
          .prepare("SELECT COUNT(*) AS cnt FROM users WHERE status != 'banned'")
          .get() as { cnt: number }
      ).cnt;
      rows = this.db
        .prepare(
          `SELECT * FROM users WHERE status != 'banned'
           ORDER BY updated_at_ms DESC LIMIT ? OFFSET ?`
        )
        .all(safeLimit, offset) as Array<Record<string, unknown>>;
    }

    const players: DatabasePlayerRecord[] = rows.map((r) => {
      const u = this.mapRowToUser(r);
      return {
        id: `tg_${u.telegramId}`,
        nameFa: u.displayName,
        handle: u.username.replace(/^@/, ''),
        level: u.level,
        avatarSrc: u.avatarSrc || `/assets/mice/mouse_lvl${u.level}.png`,
        preferredStrategies: [u.preferredStrategy || 'rock'],
        skills: u.skills || SEEDED_DATABASE_PLAYERS[0].skills,
        wins: u.wins || 0,
        xp: u.xp || 100,
        totalWon: u.totalWon || 0,
        lastActiveAt: Number(r.updated_at_ms) || Date.now(),
      };
    });

    return { players, total };
  }

  public recordNegotiationBattleResult(params: {
    telegramId: number;
    won: boolean;
    netCheeseDelta: number;
    xpGained: number;
    level: number;
  }): void {
    if (params.telegramId <= 0) return;
    this.flushPendingSyncsNow();
    const wonInc = params.won ? 1 : 0;
    const positiveWon = Math.max(0, params.netCheeseDelta);
    this.db
      .prepare(
        `UPDATE users
         SET wins = wins + ?,
             xp = xp + ?,
             total_won = total_won + ?,
             balance_coins = MAX(0, balance_coins + ?),
             level = MAX(level, ?),
             updated_at_ms = ?
         WHERE telegram_id = ?`
      )
      .run(
        wonInc,
        params.xpGained,
        positiveWon,
        params.netCheeseDelta,
        params.level,
        Date.now(),
        params.telegramId
      );
    this.invalidateReadCaches();
  }

  /**
   * High-Scale Cached & Partial-Indexed Leaderboard (3s Read-Through Cache — O(log N) at 100M+ rows)
   */
  public getLeaderboard(params: {
    mode: 'pph' | 'coins' | 'pvp';
    levelFilter: number | null;
    limit?: number;
  }): Array<Record<string, unknown>> {
    const safeLimit = Math.max(1, Math.min(100, params.limit ?? 100));
    const cacheKey = `${params.mode}:${params.levelFilter ?? 'all'}:${safeLimit}`;
    const now = Date.now();
    const cached = this.leaderboardCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.entries;
    }

    const orderBy =
      params.mode === 'pvp'
        ? 'total_won DESC, wins DESC'
        : params.mode === 'coins'
        ? 'balance_coins DESC'
        : 'profit_per_hour DESC, balance_coins DESC';

    // Strict partial index predicate hits idx_users_lb_*_v2 cleanly in O(log N)
    let rows =
      params.levelFilter !== null && !Number.isNaN(params.levelFilter)
        ? (this.db
            .prepare(
              `SELECT telegram_id, username, display_name, level, profit_per_hour,
                      balance_coins, wins, xp, total_won, avatar_src, is_seeded_bot
               FROM users
               WHERE is_seeded_bot = 0
                 AND status IN ('active', 'vip_ambassador')
                 AND anti_cheat_risk_score < 85
                 AND level = ?
               ORDER BY ${orderBy}
               LIMIT ?`
            )
            .all(params.levelFilter, safeLimit) as Array<Record<string, unknown>>)
        : (this.db
            .prepare(
              `SELECT telegram_id, username, display_name, level, profit_per_hour,
                      balance_coins, wins, xp, total_won, avatar_src, is_seeded_bot
               FROM users
               WHERE is_seeded_bot = 0
                 AND status IN ('active', 'vip_ambassador')
                 AND anti_cheat_risk_score < 85
               ORDER BY ${orderBy}
               LIMIT ?`
            )
            .all(safeLimit) as Array<Record<string, unknown>>);

    // Fallback to low-level starter bots ONLY when DB has <10 real users in low leagues
    if (rows.length === 0 && (params.levelFilter === null || params.levelFilter <= 3)) {
      rows =
        params.levelFilter !== null && !Number.isNaN(params.levelFilter)
          ? (this.db
              .prepare(
                `SELECT telegram_id, username, display_name, level, profit_per_hour,
                        balance_coins, wins, xp, total_won, avatar_src, is_seeded_bot
                 FROM users
                 WHERE is_seeded_bot = 1 AND status = 'active' AND level = ? AND level <= 3
                 ORDER BY ${orderBy}
                 LIMIT ?`
              )
              .all(params.levelFilter, safeLimit) as Array<Record<string, unknown>>)
          : (this.db
              .prepare(
                `SELECT telegram_id, username, display_name, level, profit_per_hour,
                        balance_coins, wins, xp, total_won, avatar_src, is_seeded_bot
                 FROM users
                 WHERE is_seeded_bot = 1 AND status = 'active' AND level <= 3
                 ORDER BY ${orderBy}
                 LIMIT ?`
              )
              .all(safeLimit) as Array<Record<string, unknown>>);
    }

    const entries = rows.map((r, idx) => {
      const isSeeded = Boolean(r.is_seeded_bot);
      const tid = Number(r.telegram_id);
      return {
        rank: idx + 1,
        id: `tg_${tid}`,
        telegramId: isSeeded ? 0 : tid,
        name: String(r.display_name || r.username),
        handle: String(r.username),
        level: Number(r.level) || 1,
        pph: Number(r.profit_per_hour) || 0,
        coins: Number(r.balance_coins) || 0,
        wins: Number(r.wins) || 0,
        xp: Number(r.xp) || 150,
        totalWon: Number(r.total_won) || 0,
        avatarUrl: String(r.avatar_src || `/assets/mice/mouse_lvl${r.level || 1}.png`),
        isRealSyncedUser: !isSeeded,
      };
    });

    this.leaderboardCache.set(cacheKey, { entries, expiresAt: now + 3_000 });
    return entries;
  }

  /**
   * Communities Management
   */
  public getCommunities(): ServerCommunityRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM communities ORDER BY stars_support_pool DESC, coins_all_time DESC LIMIT 250')
      .all() as Array<Record<string, unknown>>;

    return rows.map((r) => ({
      id: String(r.id),
      channelName: String(r.channel_name),
      channelUsername: String(r.channel_username),
      channelUrl: String(r.channel_url),
      avatarUrl: String(r.avatar_url),
      descriptionFa: String(r.description_fa),
      founderName: String(r.founder_name),
      founderTelegramId: Number(r.founder_telegram_id) || 0,
      isFounderHidden: Boolean(r.is_founder_hidden),
      membersCount: Number(r.members_count) || 1,
      coinsAllTime: Number(r.coins_all_time) || 0,
      coinsWeekly: Number(r.coins_weekly) || 0,
      coinsDaily: Number(r.coins_daily) || 0,
      starsSupportPool: Number(r.stars_support_pool) || 0,
      createdAt: Number(r.created_at_ms) || Date.now(),
    }));
  }

  public upsertCommunity(
    record: ServerCommunityRecord,
    opts: { allowStarsPoolMutation?: boolean; memberTelegramId?: number } = {}
  ): ServerCommunityRecord[] {
    const cleanStars = opts.allowStarsPoolMutation ? Math.max(0, record.starsSupportPool) : 0;
    this.runImmediateTransaction(() => {
      const existing = this.db
        .prepare('SELECT id FROM communities WHERE LOWER(channel_username) = LOWER(?) LIMIT 1')
        .get(record.channelUsername) as { id: string } | undefined;

      if (!existing) {
        this.db
          .prepare(
            `INSERT INTO communities (
              id, channel_name, channel_username, channel_url, avatar_url,
              description_fa, founder_name, founder_telegram_id, is_founder_hidden,
              members_count, coins_all_time, coins_weekly, coins_daily, stars_support_pool, created_at_ms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .run(
            record.id,
            record.channelName,
            record.channelUsername,
            record.channelUrl,
            record.avatarUrl,
            record.descriptionFa,
            record.founderName,
            record.founderTelegramId,
            record.isFounderHidden ? 1 : 0,
            Math.max(1, record.membersCount),
            Math.max(0, record.coinsAllTime),
            Math.max(0, record.coinsWeekly),
            Math.max(0, record.coinsDaily),
            cleanStars,
            record.createdAt
          );
      } else {
        this.db
          .prepare(
            `UPDATE communities
             SET channel_name = ?,
                 avatar_url = ?,
                 description_fa = ?,
                 is_founder_hidden = ?
             WHERE id = ?`
          )
          .run(
            record.channelName,
            record.avatarUrl,
            record.descriptionFa,
            record.isFounderHidden ? 1 : 0,
            existing.id
          );
      }

      if (opts.memberTelegramId && opts.memberTelegramId > 0) {
        this.joinCommunityMembershipInTx(opts.memberTelegramId, existing?.id || record.id);
      }
    });
    this.invalidateReadCaches();
    return this.getCommunities();
  }

  private joinCommunityMembershipInTx(telegramId: number, communityId: string): void {
    const prev = this.db
      .prepare('SELECT community_id FROM community_members WHERE telegram_id = ?')
      .get(telegramId) as { community_id: string } | undefined;
    if (prev?.community_id === communityId) return;
    if (prev?.community_id) {
      this.db
        .prepare('UPDATE communities SET members_count = MAX(1, members_count - 1) WHERE id = ?')
        .run(prev.community_id);
    }
    this.db
      .prepare(
        `INSERT INTO community_members (telegram_id, community_id, joined_at_ms)
         VALUES (?, ?, ?)
         ON CONFLICT(telegram_id) DO UPDATE SET community_id = excluded.community_id, joined_at_ms = excluded.joined_at_ms`
      )
      .run(telegramId, communityId, Date.now());
    this.db
      .prepare('UPDATE communities SET members_count = members_count + 1 WHERE id = ?')
      .run(communityId);
  }

  public creditCommunityStarsSupport(
    communityId: string,
    starsCost: number,
    scoreAdded: number
  ): ServerCommunityRecord[] {
    const cleanStars = Math.max(1, Math.floor(starsCost));
    const cleanScore = Math.max(0, Math.floor(scoreAdded));
    this.db
      .prepare(
        `UPDATE communities
         SET stars_support_pool = stars_support_pool + ?,
             coins_all_time = coins_all_time + ?,
             coins_weekly = coins_weekly + ?,
             coins_daily = coins_daily + ?
         WHERE id = ?`
      )
      .run(
        cleanStars,
        cleanScore,
        Math.round(cleanScore * 0.6),
        Math.round(cleanScore * 0.35),
        communityId
      );
    this.invalidateReadCaches();
    return this.getCommunities();
  }

  public deleteCommunity(communityId: string, channelUsernameLower?: string): ServerCommunityRecord[] {
    if (channelUsernameLower) {
      this.db
        .prepare('DELETE FROM communities WHERE id = ? OR LOWER(channel_username) = ?')
        .run(communityId, `@${channelUsernameLower.replace(/^@/, '')}`);
    } else {
      this.db.prepare('DELETE FROM communities WHERE id = ?').run(communityId);
    }
    this.invalidateReadCaches();
    return this.getCommunities();
  }

  /**
   * Hype Zone Moderation Queue
   */
  public getHypeSubmissions(telegramId: number | null): HypeSubmissionRecord[] {
    const rows = telegramId
      ? (this.db
          .prepare('SELECT * FROM hype_submissions WHERE telegram_id = ? ORDER BY submitted_at_ms DESC LIMIT 200')
          .all(telegramId) as Array<Record<string, unknown>>)
      : (this.db
          .prepare('SELECT * FROM hype_submissions ORDER BY submitted_at_ms DESC LIMIT 500')
          .all() as Array<Record<string, unknown>>);

    return rows.map((r) => ({
      id: String(r.id),
      telegramId: Number(r.telegram_id) || 0,
      username: String(r.username),
      url: String(r.url),
      platform: (r.platform as 'youtube' | 'instagram' | 'tiktok') || 'youtube',
      views: Number(r.views) || 100,
      tierId: String(r.tier_id),
      tierLabelFa: String(r.tier_label_fa),
      rewardDisplay: String(r.reward_display),
      rewardCoins: Number(r.reward_coins) || 0,
      verificationCode: String(r.verification_code),
      submittedAt: Number(r.submitted_at_ms) || Date.now(),
      status: (r.status as 'pending' | 'approved' | 'rejected') || 'pending',
    }));
  }

  public submitHypeVideo(record: HypeSubmissionRecord): HypeSubmissionRecord[] {
    this.db
      .prepare(
        `INSERT INTO hype_submissions (
          id, telegram_id, username, url, platform, views, tier_id,
          tier_label_fa, reward_display, reward_coins, verification_code, submitted_at_ms, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
        ON CONFLICT(id) DO NOTHING`
      )
      .run(
        record.id,
        record.telegramId || 0,
        record.username || '@RatsRaceTrader',
        record.url,
        record.platform,
        record.views,
        record.tierId,
        record.tierLabelFa,
        record.rewardDisplay,
        record.rewardCoins,
        record.verificationCode,
        record.submittedAt
      );
    return this.getHypeSubmissions(null);
  }

  public moderateHypeSubmission(
    submissionId: string,
    decision: 'approved' | 'rejected'
  ): { moderated: HypeSubmissionRecord | null; submissions: HypeSubmissionRecord[] } {
    const found = this.runImmediateTransaction<boolean>(() => {
      const existing = this.db
        .prepare('SELECT * FROM hype_submissions WHERE id = ?')
        .get(submissionId) as Record<string, unknown> | undefined;

      if (!existing) {
        return false;
      }

      const prevStatus = String(existing.status || 'pending');
      this.db
        .prepare('UPDATE hype_submissions SET status = ? WHERE id = ?')
        .run(decision, submissionId);

      // Credit reward coins ONLY once when transitioning from pending -> approved
      if (prevStatus === 'pending' && decision === 'approved' && Number(existing.telegram_id) > 0) {
        const reward = Math.max(0, Number(existing.reward_coins) || 0);
        this.db
          .prepare(
            `UPDATE users
             SET balance_coins = balance_coins + ?, lifetime_mined_coins = lifetime_mined_coins + ?
             WHERE telegram_id = ?`
          )
          .run(reward, reward, Number(existing.telegram_id));
      }
      return true;
    });

    if (found) this.invalidateReadCaches();
    const all = this.getHypeSubmissions(null);
    return {
      moderated: found ? all.find((x) => x.id === submissionId) || null : null,
      submissions: all,
    };
  }

  /**
   * Atomic Promo Codes Engine (Race-condition immune at 100k concurrent claims)
   */
  public getPromoCodes(): OwnerPromoCode[] {
    const rows = this.db
      .prepare('SELECT * FROM promo_codes ORDER BY created_at_iso DESC')
      .all() as Array<Record<string, unknown>>;

    return rows.map((r) => ({
      id: String(r.id),
      code: String(r.code),
      rewardCoins: Number(r.reward_coins) || 0,
      maxUses: Number(r.max_uses) || 1000,
      usedCount: Number(r.used_count) || 0,
      isActive: Boolean(r.is_active),
      createdAtIso: String(r.created_at_iso),
    }));
  }

  public replacePromoCodes(codes: OwnerPromoCode[]): OwnerPromoCode[] {
    this.runImmediateTransaction(() => {
      const keepCodes = codes.slice(0, 300);
      for (const p of keepCodes) {
        const cleanCode = String(p.code || '')
          .trim()
          .toUpperCase();
        if (!cleanCode) continue;
        this.db
          .prepare(
            `INSERT INTO promo_codes (code, id, reward_coins, max_uses, used_count, is_active, created_at_iso)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(code) DO UPDATE SET
               reward_coins = excluded.reward_coins,
               max_uses = excluded.max_uses,
               is_active = excluded.is_active`
          )
          .run(
            cleanCode,
            p.id || `promo_${cleanCode}`,
            Math.max(0, Math.floor(Number(p.rewardCoins) || 0)),
            Math.max(1, Math.floor(Number(p.maxUses) || 1000)),
            Math.max(0, Math.floor(Number(p.usedCount) || 0)),
            p.isActive ? 1 : 0,
            p.createdAtIso || new Date().toISOString().slice(0, 10)
          );
      }
    });
    return this.getPromoCodes();
  }

  public redeemPromoCodeAtomic(
    rawCode: string,
    userKey: string,
    telegramId?: number
  ): { ok: boolean; status: number; errorFa?: string; promo?: OwnerPromoCode; rewardCheese?: number } {
    const code = rawCode.trim().toUpperCase();
    const out = this.runImmediateTransaction<{
      ok: boolean;
      status: number;
      errorFa?: string;
      promo?: OwnerPromoCode;
      rewardCheese?: number;
    }>(() => {
      const promoRow = this.db
        .prepare('SELECT * FROM promo_codes WHERE code = ?')
        .get(code) as Record<string, unknown> | undefined;

      if (!promoRow || !promoRow.is_active) {
        return { ok: false, status: 404, errorFa: 'کد هدیه نامعتبر یا غیرفعال است.' };
      }

      const alreadyRedeemed = this.db
        .prepare('SELECT 1 FROM promo_redemptions WHERE code = ? AND user_key = ?')
        .get(code, userKey);

      if (alreadyRedeemed) {
        return { ok: false, status: 400, errorFa: 'شما قبلاً از این کد هدیه استفاده کرده‌اید.' };
      }

      const usedCount = Number(promoRow.used_count) || 0;
      const maxUses = Number(promoRow.max_uses) || 0;
      if (usedCount >= maxUses) {
        return { ok: false, status: 400, errorFa: 'ظرفیت استفاده از این کد هدیه تکمیل شده است.' };
      }

      const rewardCoins = Math.max(0, Number(promoRow.reward_coins) || 0);
      this.db
        .prepare('INSERT INTO promo_redemptions (code, user_key, redeemed_at_ms) VALUES (?, ?, ?)')
        .run(code, userKey, Date.now());
      this.db
        .prepare('UPDATE promo_codes SET used_count = used_count + 1 WHERE code = ?')
        .run(code);

      if (telegramId && telegramId > 0 && rewardCoins > 0) {
        this.db
          .prepare(
            `UPDATE users
             SET balance_coins = balance_coins + ?, lifetime_mined_coins = lifetime_mined_coins + ?
             WHERE telegram_id = ?`
          )
          .run(rewardCoins, rewardCoins, telegramId);
      }

      return {
        ok: true,
        status: 200,
        rewardCheese: rewardCoins,
        promo: {
          id: String(promoRow.id),
          code,
          rewardCoins,
          maxUses,
          usedCount: usedCount + 1,
          isActive: true,
          createdAtIso: String(promoRow.created_at_iso),
        },
      };
    });
    if (out.ok) this.invalidateReadCaches();
    return out;
  }

  /**
   * Server-Authoritative Telegram Stars XTR Orders Ledger
   */
  public createStarsOrder(params: {
    orderId: string;
    telegramId: number;
    sku: string;
    starsAmount: number;
    rewards: Record<string, unknown>;
  }): StarsOrderRecord {
    const now = Date.now();
    const rewardsJson = JSON.stringify(params.rewards || {});
    this.db
      .prepare(
        `INSERT INTO stars_orders (
          order_id, telegram_id, sku, stars_amount, rewards_json, status, created_at_ms
        ) VALUES (?, ?, ?, ?, ?, 'pending', ?)`
      )
      .run(params.orderId, params.telegramId, params.sku, params.starsAmount, rewardsJson, now);

    return {
      orderId: params.orderId,
      telegramId: params.telegramId,
      sku: params.sku,
      starsAmount: params.starsAmount,
      rewardsJson,
      status: 'pending',
      telegramPaymentChargeId: null,
      createdAtMs: now,
      paidAtMs: null,
    };
  }

  public markStarsOrderPaidFromWebhook(params: {
    orderId?: string;
    payerTelegramId: number;
    starsPaid: number;
    telegramPaymentChargeId: string;
  }): { credited: boolean; alreadyProcessed: boolean } {
    const now = Date.now();
    const res = this.runImmediateTransaction<{ credited: boolean; alreadyProcessed: boolean }>(() => {
      // Idempotency guard against duplicate Telegram webhook deliveries
      if (params.telegramPaymentChargeId) {
        const dup = this.db
          .prepare('SELECT order_id FROM stars_orders WHERE telegram_payment_charge_id = ?')
          .get(params.telegramPaymentChargeId);
        if (dup) {
          return { credited: false, alreadyProcessed: true };
        }
      }

      if (params.orderId) {
        this.db
          .prepare(
            `UPDATE stars_orders
             SET status = 'paid', telegram_payment_charge_id = ?, paid_at_ms = ?
             WHERE order_id = ? AND status = 'pending'`
          )
          .run(params.telegramPaymentChargeId || null, now, params.orderId);
      } else {
        const syntheticId = `wh_${now}_${params.payerTelegramId}`;
        this.db
          .prepare(
            `INSERT INTO stars_orders (
              order_id, telegram_id, sku, stars_amount, rewards_json,
              status, telegram_payment_charge_id, created_at_ms, paid_at_ms
            ) VALUES (?, ?, 'webhook_direct', ?, '{}', 'paid', ?, ?, ?)`
          )
          .run(
            syntheticId,
            params.payerTelegramId,
            params.starsPaid,
            params.telegramPaymentChargeId || syntheticId,
            now,
            now
          );
      }

      if (params.payerTelegramId > 0 && params.starsPaid > 0) {
        this.db
          .prepare(
            `UPDATE users
             SET stars_spent = stars_spent + ?,
                 is_premium = 1,
                 status = CASE
                   WHEN status = 'active' AND (stars_spent + ?) >= 500 THEN 'vip_ambassador'
                   ELSE status
                 END,
                 updated_at_ms = ?
             WHERE telegram_id = ?`
          )
          .run(params.starsPaid, params.starsPaid, now, params.payerTelegramId);
      }

      return { credited: true, alreadyProcessed: false };
    });
    if (res.credited) this.invalidateReadCaches();
    return res;
  }

  public getStarsOrderStatus(orderId: string): StarsOrderRecord | null {
    const row = this.db
      .prepare('SELECT * FROM stars_orders WHERE order_id = ?')
      .get(orderId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      orderId: String(row.order_id),
      telegramId: Number(row.telegram_id),
      sku: String(row.sku),
      starsAmount: Number(row.stars_amount),
      rewardsJson: String(row.rewards_json || '{}'),
      status: (row.status as 'pending' | 'paid' | 'claimed') || 'pending',
      telegramPaymentChargeId: row.telegram_payment_charge_id
        ? String(row.telegram_payment_charge_id)
        : null,
      createdAtMs: Number(row.created_at_ms),
      paidAtMs: row.paid_at_ms ? Number(row.paid_at_ms) : null,
    };
  }

  public claimStarsOrder(
    orderId: string,
    telegramId: number
  ): { ok: boolean; alreadyClaimed: boolean; order: StarsOrderRecord | null } {
    return this.runImmediateTransaction(() => {
      const row = this.db
        .prepare('SELECT * FROM stars_orders WHERE order_id = ? AND telegram_id = ?')
        .get(orderId, telegramId) as Record<string, unknown> | undefined;
      if (!row) {
        return { ok: false, alreadyClaimed: false, order: null };
      }
      const mapped: StarsOrderRecord = {
        orderId: String(row.order_id),
        telegramId: Number(row.telegram_id),
        sku: String(row.sku),
        starsAmount: Number(row.stars_amount),
        rewardsJson: String(row.rewards_json || '{}'),
        status: (row.status as 'pending' | 'paid' | 'claimed') || 'pending',
        telegramPaymentChargeId: row.telegram_payment_charge_id
          ? String(row.telegram_payment_charge_id)
          : null,
        createdAtMs: Number(row.created_at_ms),
        paidAtMs: row.paid_at_ms ? Number(row.paid_at_ms) : null,
      };
      if (mapped.status === 'claimed') {
        return { ok: false, alreadyClaimed: true, order: mapped };
      }
      if (mapped.status !== 'paid') {
        return { ok: false, alreadyClaimed: false, order: mapped };
      }
      this.db
        .prepare("UPDATE stars_orders SET status = 'claimed' WHERE order_id = ? AND status = 'paid'")
        .run(orderId);
      return { ok: true, alreadyClaimed: false, order: { ...mapped, status: 'claimed' } };
    });
  }

  public getUnclaimedPaidStarsOrders(telegramId: number): StarsOrderRecord[] {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return [];
    const rows = this.db
      .prepare(
        `SELECT * FROM stars_orders
         WHERE telegram_id = ? AND status = 'paid'
         ORDER BY created_at_ms ASC
         LIMIT 25`
      )
      .all(tid) as Array<Record<string, unknown>>;
    return rows.map((row) => ({
      orderId: String(row.order_id),
      telegramId: Number(row.telegram_id),
      sku: String(row.sku),
      starsAmount: Number(row.stars_amount),
      rewardsJson: String(row.rewards_json || '{}'),
      status: 'paid',
      telegramPaymentChargeId: row.telegram_payment_charge_id
        ? String(row.telegram_payment_charge_id)
        : null,
      createdAtMs: Number(row.created_at_ms),
      paidAtMs: row.paid_at_ms ? Number(row.paid_at_ms) : null,
    }));
  }

  /**
   * Real On-Chain TON Transaction Anti-Replay Ledger
   */
  public recordVerifiedTonCheckinTx(params: {
    txHash: string;
    telegramId: number;
    walletAddress: string;
    amountNanoton: number;
    bonusCoins?: number;
  }): { recorded: boolean; alreadyUsed: boolean; onchainTxCount: number } {
    const cleanHash = params.txHash.trim();
    const bonus = params.bonusCoins ?? 150_000;
    const now = Date.now();

    const out = this.runImmediateTransaction<{
      recorded: boolean;
      alreadyUsed: boolean;
      onchainTxCount: number;
    }>(() => {
      const existing = this.db
        .prepare('SELECT tx_hash FROM verified_ton_txs WHERE tx_hash = ?')
        .get(cleanHash);
      if (existing) {
        const usr = this.stmts.getUserById.get(params.telegramId) as
          | Record<string, unknown>
          | undefined;
        return {
          recorded: false,
          alreadyUsed: true,
          onchainTxCount: Number(usr?.onchain_tx_count) || 0,
        };
      }

      this.db
        .prepare(
          `INSERT INTO verified_ton_txs (tx_hash, telegram_id, wallet_address, amount_nanoton, verified_at_ms)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(cleanHash, params.telegramId, params.walletAddress, params.amountNanoton, now);

      this.db
        .prepare(
          `UPDATE users
           SET onchain_tx_count = onchain_tx_count + 1,
               balance_coins = balance_coins + ?,
               lifetime_mined_coins = lifetime_mined_coins + ?,
               updated_at_ms = ?
           WHERE telegram_id = ?`
        )
        .run(bonus, bonus, now, params.telegramId);

      const updated = this.stmts.getUserById.get(params.telegramId) as
        | Record<string, unknown>
        | undefined;
      return {
        recorded: true,
        alreadyUsed: false,
        onchainTxCount: Number(updated?.onchain_tx_count) || 1,
      };
    });
    if (out.recorded) this.invalidateReadCaches();
    return out;
  }

  /**
   * Dashboard Statistics & Admin Users Cursor Pagination (SQL Aggregated — O(1) Memory!)
   */
  public getDashboardStats(): PrecomputedDashboardStats {
    const now = Date.now();
    if (this.dashboardCache && this.dashboardCache.expiresAt > now) {
      return this.dashboardCache.data;
    }

    const agg = this.db
      .prepare(
        `SELECT
           COUNT(*) AS total_users,
           SUM(CASE WHEN status = 'banned' THEN 1 ELSE 0 END) AS banned_users,
           SUM(CASE WHEN status != 'banned' THEN 1 ELSE 0 END) AS active_users,
           SUM(CASE WHEN status = 'vip_ambassador' OR is_premium = 1 THEN 1 ELSE 0 END) AS vip_users,
           SUM(CASE WHEN wallet_address IS NOT NULL AND LENGTH(wallet_address) > 10 THEN 1 ELSE 0 END) AS wallets_count,
           COALESCE(SUM(balance_coins), 0) AS total_coins,
           COALESCE(SUM(profit_per_hour), 0) AS total_pph,
           COALESCE(SUM(stars_spent), 0) AS total_stars
         FROM users
         WHERE is_seeded_bot = 0`
      )
      .get() as Record<string, unknown>;

    const commCnt = (
      this.db.prepare('SELECT COUNT(*) AS cnt FROM communities').get() as { cnt: number }
    ).cnt;
    const paidStarsCnt = (
      this.db
        .prepare("SELECT COUNT(*) AS cnt FROM stars_orders WHERE status IN ('paid', 'claimed')")
        .get() as { cnt: number }
    ).cnt;
    const tonTxCnt = (
      this.db.prepare('SELECT COUNT(*) AS cnt FROM verified_ton_txs').get() as { cnt: number }
    ).cnt;

    const stats: PrecomputedDashboardStats = {
      totalUsers: Number(agg.total_users) || 0,
      activeUsers: Number(agg.active_users) || 0,
      bannedUsers: Number(agg.banned_users) || 0,
      vipUsers: Number(agg.vip_users) || 0,
      walletsConnectedCount: Number(agg.wallets_count) || 0,
      totalCoinsInCirculation: Number(agg.total_coins) || 0,
      totalProfitPerHour: Number(agg.total_pph) || 0,
      totalStarsSpent: Number(agg.total_stars) || 0,
      communitiesCount: commCnt,
      verifiedStarsOrdersCount: paidStarsCnt,
      verifiedOnchainTxCount: tonTxCnt,
      computedAtIso: new Date(now).toISOString(),
    };

    this.dashboardCache = { data: stats, expiresAt: now + 3_000 };
    return stats;
  }

  public getAdminUsersPage(params: {
    searchQuery: string;
    filter?: 'all' | 'top_whales' | 'high_risk' | 'restricted_banned';
    offset: number;
    limit: number;
  }): { users: StoredUserRecord[]; total: number; hasMore: boolean } {
    this.flushPendingSyncsNow();
    const safeLimit = Math.max(1, Math.min(500, params.limit));
    const safeOffset = Math.max(0, params.offset);
    const q = params.searchQuery.trim().toLowerCase();
    const filter = params.filter || 'all';

    let total = 0;
    let rows: Array<Record<string, unknown>> = [];

    if (q) {
      // O(1) direct numeric Telegram ID lookup first (100M+ scale fast path)
      const numericOnly = q.replace(/[^\d]/g, '');
      if (numericOnly.length >= 5 && numericOnly === q.replace(/^#/, '')) {
        const exactRow = this.db
          .prepare('SELECT * FROM users WHERE telegram_id = ? AND is_seeded_bot = 0 LIMIT 1')
          .get(Number(numericOnly)) as Record<string, unknown> | undefined;
        if (exactRow) {
          return {
            users: [this.mapRowToUser(exactRow)],
            total: 1,
            hasMore: false,
          };
        }
      }

      const likePat = `%${q.replace(/[%_]/g, '')}%`;
      total = (
        this.db
          .prepare(
            `SELECT COUNT(*) AS cnt FROM users
             WHERE is_seeded_bot = 0 AND (
               LOWER(username) LIKE ? OR
               LOWER(display_name) LIKE ? OR
               CAST(telegram_id AS TEXT) LIKE ? OR
               LOWER(COALESCE(wallet_address, '')) LIKE ?
             )`
          )
          .get(likePat, likePat, likePat, likePat) as { cnt: number }
      ).cnt;

      rows = this.db
        .prepare(
          `SELECT * FROM users
           WHERE is_seeded_bot = 0 AND (
             LOWER(username) LIKE ? OR
             LOWER(display_name) LIKE ? OR
             CAST(telegram_id AS TEXT) LIKE ? OR
             LOWER(COALESCE(wallet_address, '')) LIKE ?
           )
           ORDER BY stars_spent DESC, balance_coins DESC
           LIMIT ? OFFSET ?`
        )
        .all(likePat, likePat, likePat, likePat, safeLimit, safeOffset) as Array<
        Record<string, unknown>
      >;
    } else if (filter === 'high_risk') {
      total = (
        this.db
          .prepare(
            `SELECT COUNT(*) AS cnt FROM users
             WHERE is_seeded_bot = 0 AND anti_cheat_risk_score >= 50`
          )
          .get() as { cnt: number }
      ).cnt;
      rows = this.db
        .prepare(
          `SELECT * FROM users
           WHERE is_seeded_bot = 0 AND anti_cheat_risk_score >= 50
           ORDER BY anti_cheat_risk_score DESC, updated_at_ms DESC
           LIMIT ? OFFSET ?`
        )
        .all(safeLimit, safeOffset) as Array<Record<string, unknown>>;
    } else if (filter === 'restricted_banned') {
      total = (
        this.db
          .prepare(
            `SELECT COUNT(*) AS cnt FROM users
             WHERE is_seeded_bot = 0 AND status IN ('restricted', 'banned')`
          )
          .get() as { cnt: number }
      ).cnt;
      rows = this.db
        .prepare(
          `SELECT * FROM users
           WHERE is_seeded_bot = 0 AND status IN ('restricted', 'banned')
           ORDER BY updated_at_ms DESC
           LIMIT ? OFFSET ?`
        )
        .all(safeLimit, safeOffset) as Array<Record<string, unknown>>;
    } else {
      total = (
        this.db
          .prepare('SELECT COUNT(*) AS cnt FROM users WHERE is_seeded_bot = 0')
          .get() as { cnt: number }
      ).cnt;

      rows = this.db
        .prepare(
          `SELECT * FROM users
           WHERE is_seeded_bot = 0
           ORDER BY stars_spent DESC, balance_coins DESC
           LIMIT ? OFFSET ?`
        )
        .all(safeLimit, safeOffset) as Array<Record<string, unknown>>;
    }

    return {
      users: rows.map((r) => this.mapRowToUser(r)),
      total,
      hasMore: safeOffset + safeLimit < total,
    };
  }

  public applyAdminUserAction(params: {
    telegramId: number;
    usernameFallback?: string;
    displayNameFallback?: string;
    newStatus?: ManagedUserStatus;
    reasonFa?: string;
    wipeCoins?: boolean;
    addCoins?: number;
    setLevel?: number;
    addPph?: number;
  }): StoredUserRecord {
    this.flushPendingSyncsNow();
    const now = Date.now();
    const existing = this.getUserByTelegramId(params.telegramId);

    if (!existing) {
      const todayIso = new Date(now).toISOString().slice(0, 10);
      this.stmts.upsertUser.run(
        params.telegramId,
        params.usernameFallback || `@User_${String(params.telegramId).slice(-4)}`,
        params.displayNameFallback || `User ${params.telegramId}`,
        1,
        0,
        0,
        1000,
        0,
        0,
        null,
        0,
        'active',
        null,
        null,
        0,
        8,
        1,
        todayIso,
        0,
        1,
        1,
        0,
        0,
        0,
        1,
        0,
        '/assets/mice/mouse_lvl1.png',
        0,
        0,
        0,
        'rock',
        JSON.stringify(SEEDED_DATABASE_PLAYERS[0].skills),
        null,
        0,
        'fa',
        1,
        now
      );
    }

    const current = this.getUserByTelegramId(params.telegramId)!;
    let nextStatus = current.status;
    let nextReason: string | null = current.restrictionReasonFa ?? null;
    let nextUntil: string | null = current.restrictedUntilIso ?? null;

    if (
      params.newStatus === 'active' ||
      params.newStatus === 'restricted' ||
      params.newStatus === 'banned' ||
      params.newStatus === 'vip_ambassador'
    ) {
      nextStatus = params.newStatus;
      nextReason =
        nextStatus === 'active' || nextStatus === 'vip_ambassador'
          ? null
          : params.reasonFa || 'اعمال توسط صاحب بات';
      nextUntil =
        nextStatus === 'banned'
          ? 'دائمی'
          : nextStatus === 'restricted'
          ? 'تا اسنپ‌شات ایردراپ'
          : null;
    }

    let nextBalance = current.balanceCoins;
    if (params.wipeCoins) {
      nextBalance = 0;
    } else if (typeof params.addCoins === 'number' && Number.isFinite(params.addCoins)) {
      nextBalance = Math.max(0, nextBalance + Math.round(params.addCoins));
    }

    const nextLevel =
      typeof params.setLevel === 'number' && Number.isFinite(params.setLevel)
        ? Math.max(1, Math.min(10, Math.round(params.setLevel)))
        : current.level;

    const nextPph =
      typeof params.addPph === 'number' && Number.isFinite(params.addPph)
        ? Math.max(0, current.profitPerHour + Math.round(params.addPph))
        : current.profitPerHour;

    this.db
      .prepare(
        `UPDATE users
         SET status = ?,
             restriction_reason_fa = ?,
             restricted_until_iso = ?,
             balance_coins = ?,
             level = ?,
             profit_per_hour = ?,
             is_seeded_bot = 0,
             updated_at_ms = ?
         WHERE telegram_id = ?`
      )
      .run(
        nextStatus,
        nextReason,
        nextUntil,
        nextBalance,
        nextLevel,
        nextPph,
        now,
        params.telegramId
      );

    this.invalidateReadCaches();
    return this.getUserByTelegramId(params.telegramId)!;
  }

  public getTelemetryCounts(): {
    realUsersCount: number;
    totalIndexedPlayers: number;
    communitiesCount: number;
    pendingBatchSyncs: number;
  } {
    const now = Date.now();
    if (this.telemetryCountsCache && this.telemetryCountsCache.expiresAt > now) {
      return {
        ...this.telemetryCountsCache.data,
        pendingBatchSyncs: this.pendingUserSyncs.size,
      };
    }
    const realUsers = (
      this.db.prepare('SELECT COUNT(*) AS cnt FROM users WHERE is_seeded_bot = 0').get() as {
        cnt: number;
      }
    ).cnt;
    const totalPlayers = (
      this.db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number }
    ).cnt;
    const comms = (
      this.db.prepare('SELECT COUNT(*) AS cnt FROM communities').get() as { cnt: number }
    ).cnt;
    this.telemetryCountsCache = {
      data: {
        realUsersCount: realUsers,
        totalIndexedPlayers: totalPlayers,
        communitiesCount: comms,
      },
      expiresAt: now + 3_000,
    };
    return {
      realUsersCount: realUsers,
      totalIndexedPlayers: totalPlayers,
      communitiesCount: comms,
      pendingBatchSyncs: this.pendingUserSyncs.size,
    };
  }

  // =========================================================================
  // 8-STAGE BOT PV RETENTION & LANGUAGE PERSISTENCE METHODS (10M+ SCALE)
  // =========================================================================

  /**
   * Records or refreshes a real Telegram user's private chat reachability & language
   * when they send `/start` in Bot PV or authenticate via Telegram WebApp `initData`.
   */
  public registerBotPrivateChatContact(params: {
    telegramId: number;
    username?: string;
    displayName?: string;
    langCode?: string;
    isPremium?: boolean;
    nowMs?: number;
  }): void {
    const tid = Math.max(0, Math.floor(Number(params.telegramId) || 0));
    if (!tid) return;
    this.flushPendingSyncsNow();

    const now = params.nowMs ?? Date.now();
    const todayIso = new Date(now).toISOString().slice(0, 10);
    const existing = this.stmts.getUserById.get(tid) as Record<string, unknown> | undefined;
    const normalizedLang = params.langCode
      ? normalizeLanguageCode(params.langCode, 'fa')
      : existing?.lang_code
      ? normalizeLanguageCode(String(existing.lang_code), 'fa')
      : 'fa';

    if (existing) {
      this.db
        .prepare(
          `UPDATE users
           SET lang_code = ?,
               bot_dm_reachable = 1,
               last_notified_stage = 0,
               is_seeded_bot = 0,
               is_premium = MAX(is_premium, ?),
               updated_at_ms = ?
           WHERE telegram_id = ?`
        )
        .run(normalizedLang, params.isPremium ? 1 : 0, now, tid);
      return;
    }

    const cleanHandle = (params.username || `User_${String(tid).slice(-4)}`).replace(/^@/, '');
    this.stmts.upsertUser.run(
      tid,
      `@${cleanHandle}`,
      params.displayName || cleanHandle,
      1,
      25_000,
      25_000,
      5_000,
      0,
      0,
      null,
      0,
      'active',
      null,
      null,
      0,
      8,
      1,
      todayIso,
      params.isPremium ? 1 : 0,
      1,
      1,
      0,
      0,
      0,
      2,
      0,
      '/assets/mice/mouse_lvl1.png',
      0,
      0,
      0,
      'rock',
      JSON.stringify(SEEDED_DATABASE_PLAYERS[0].skills),
      null,
      0,
      normalizedLang,
      1,
      now
    );
  }

  public setUserNotificationsPreference(
    telegramId: number,
    enabled: boolean
  ): { ok: boolean; langCode: string; enabled: boolean } {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return { ok: false, langCode: 'fa', enabled: false };
    this.flushPendingSyncsNow();

    const row = this.stmts.getUserById.get(tid) as Record<string, unknown> | undefined;
    const langCode = row?.lang_code ? normalizeLanguageCode(String(row.lang_code), 'fa') : 'fa';
    if (!row) {
      this.registerBotPrivateChatContact({ telegramId: tid });
    }
    this.db
      .prepare('UPDATE users SET notifications_enabled = ? WHERE telegram_id = ?')
      .run(enabled ? 1 : 0, tid);

    return { ok: true, langCode, enabled };
  }

  public markUserBotDmUnreachable(telegramId: number): void {
    this.markBotDmReachable(telegramId, false);
  }

  public markBotDmReachable(telegramId: number, reachable: boolean): void {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return;
    this.db
      .prepare('UPDATE users SET bot_dm_reachable = ? WHERE telegram_id = ?')
      .run(reachable ? 1 : 0, tid);
  }

  public getUserCurrentLevel(telegramId: number): number | null {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return null;
    const pending = this.pendingUserSyncs.get(tid);
    if (pending) return Math.max(1, Math.min(10, Number(pending.level) || 1));
    const row = this.db
      .prepare('SELECT level FROM users WHERE telegram_id = ?')
      .get(tid) as { level?: number } | undefined;
    if (!row) return null;
    return Math.max(1, Math.min(10, Number(row.level) || 1));
  }

  /**
   * Finds real active-within-7-days users who haven't opened the app since today's 00:00 UTC reset
   * and haven't yet received today's fresh-challenges alert (respecting an 8h anti-spam cooldown).
   */
  public getDueDailyResetCandidates(params: {
    todayUtcKey?: string;
    nowMs?: number;
    limit?: number;
  } = {}): Array<{ telegramId: number; displayName: string; lang: string; streakDay: number }> {
    this.flushPendingSyncsNow();
    const nowMs = params.nowMs ?? Date.now();
    const todayUtcKey = params.todayUtcKey || new Date(nowMs).toISOString().slice(0, 10);
    const todayUtcStartMs = Date.parse(`${todayUtcKey}T00:00:00.000Z`);
    if (!Number.isFinite(todayUtcStartMs)) return [];

    const sevenDaysAgoMs = todayUtcStartMs - 7 * 86_400_000;
    const recentNotifCutoffMs = nowMs - 8 * 3600_000;
    const batchLimit = Math.max(1, Math.min(100, params.limit ?? 20));

    const rows = this.db
      .prepare(
        `SELECT telegram_id, display_name, username, lang_code, streak_day
         FROM users
         WHERE is_seeded_bot = 0
           AND telegram_id > 0
           AND telegram_id < ?
           AND notifications_enabled = 1
           AND bot_dm_reachable = 1
           AND status != 'banned'
           AND updated_at_ms < ?
           AND updated_at_ms >= ?
           AND (last_daily_reset_notified_day IS NULL OR last_daily_reset_notified_day != ?)
           AND (last_notified_at_ms IS NULL OR last_notified_at_ms <= ?)
         ORDER BY updated_at_ms DESC
         LIMIT ?`
      )
      .all(
        SYNTHETIC_GUEST_ID_MIN,
        todayUtcStartMs,
        sevenDaysAgoMs,
        todayUtcKey,
        recentNotifCutoffMs,
        batchLimit
      ) as Array<
      Record<string, unknown>
    >;

    return rows.map((r) => ({
      telegramId: Number(r.telegram_id),
      displayName: String(r.display_name || r.username || 'Racer'),
      lang: normalizeLanguageCode(String(r.lang_code || 'fa'), 'fa'),
      streakDay: Math.max(1, Number(r.streak_day) || 1),
    }));
  }

  public markDailyResetNotified(
    telegramId: number,
    todayUtcKey: string,
    sentAtMs = Date.now()
  ): void {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return;
    this.db
      .prepare(
        `UPDATE users
         SET last_daily_reset_notified_day = ?,
             last_notified_at_ms = ?
         WHERE telegram_id = ?`
      )
      .run(todayUtcKey, sentAtMs, tid);

    const prevRow = this.stmts.getKv.get('daily_reset_notified_total') as
      | { value_json?: string }
      | undefined;
    const prevTotal = Number(prevRow?.value_json || '0') || 0;
    this.stmts.setKv.run('daily_reset_notified_total', String(prevTotal + 1), sentAtMs);
  }

  public getReachableUsersForBroadcast(limit = 5000): Array<{
    telegramId: number;
    displayName: string;
    langCode: string;
  }> {
    this.flushPendingSyncsNow();
    const safeLimit = Math.max(1, Math.min(10_000, Math.floor(limit) || 5000));
    const rows = this.db
      .prepare(
        `SELECT telegram_id, display_name, username, lang_code
         FROM users
         WHERE is_seeded_bot = 0
           AND telegram_id > 0
           AND telegram_id < ?
           AND notifications_enabled = 1
           AND bot_dm_reachable = 1
           AND status != 'banned'
         ORDER BY updated_at_ms DESC
         LIMIT ?`
      )
      .all(SYNTHETIC_GUEST_ID_MIN, safeLimit) as Array<Record<string, unknown>>;

    return rows.map((r) => ({
      telegramId: Number(r.telegram_id),
      displayName: String(r.display_name || r.username || 'Racer'),
      langCode: normalizeLanguageCode(String(r.lang_code || 'fa'), 'fa'),
    }));
  }

  /**
   * Uses the partial covering index `idx_users_retention_due` to fetch due offline players
   * in O(log N) without scanning seeded bots, muted users, blocked chats, or Stage-8 users.
   */
  public getDueRetentionCandidates(params: {
    nowMs?: number;
    limit?: number;
    include3HourStage?: boolean;
  } = {}): Array<{ user: RetentionPlayerSnapshot; stage: RetentionStageSpec }> {
    this.flushPendingSyncsNow();
    const nowMs = params.nowMs ?? Date.now();
    const batchLimit = Math.max(1, Math.min(200, params.limit ?? 25));
    const include3h = params.include3HourStage !== false;
    const minThresholdMs = (include3h ? 3.5 : 24) * 3600 * 1000;
    const cutoffMs = nowMs - minThresholdMs;

    const rows = this.db
      .prepare(
        `SELECT telegram_id, username, display_name, lang_code, level,
                profit_per_hour, balance_coins, streak_day, status,
                notifications_enabled, bot_dm_reachable,
                last_notified_stage, last_notified_at_ms, updated_at_ms
         FROM users
         WHERE is_seeded_bot = 0
           AND notifications_enabled = 1
           AND bot_dm_reachable = 1
           AND status != 'banned'
           AND last_notified_stage < 8
           AND updated_at_ms <= ?
         ORDER BY updated_at_ms ASC, last_notified_stage ASC
         LIMIT ?`
      )
      .all(cutoffMs, batchLimit * 3) as Array<Record<string, unknown>>;

    const out: Array<{ user: RetentionPlayerSnapshot; stage: RetentionStageSpec }> = [];
    for (const r of rows) {
      if (out.length >= batchLimit) break;
      const stage = evaluateDueRetentionStage({
        nowMs,
        lastActiveMs: Number(r.updated_at_ms) || 0,
        lastNotifiedStage: Number(r.last_notified_stage) || 0,
        lastNotifiedAtMs: Number(r.last_notified_at_ms) || 0,
        notificationsEnabled: Boolean(r.notifications_enabled),
        botDmReachable: Boolean(r.bot_dm_reachable),
        status: String(r.status || 'active'),
        include3HourStage: include3h,
      });
      if (!stage) continue;

      out.push({
        user: {
          telegramId: Number(r.telegram_id),
          displayName: String(r.display_name || 'Racer'),
          username: String(r.username || ''),
          lang: normalizeLanguageCode(String(r.lang_code || 'fa'), 'fa'),
          level: Number(r.level) || 1,
          profitPerHour: Number(r.profit_per_hour) || 5_000,
          balanceCoins: Number(r.balance_coins) || 0,
          streakDay: Number(r.streak_day) || 1,
        },
        stage,
      });
    }

    return out;
  }

  /**
   * Marks a retention stage as delivered WITHOUT touching `updated_at_ms`,
   * preserving exact cumulative offline duration for subsequent Day 2..30 stages.
   */
  public markRetentionStageSent(
    telegramId: number,
    stageNumber: number,
    sentAtMs = Date.now()
  ): void {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return;
    this.db
      .prepare(
        `UPDATE users
         SET last_notified_stage = MAX(last_notified_stage, ?),
             last_notified_at_ms = ?
         WHERE telegram_id = ?`
      )
      .run(stageNumber, sentAtMs, tid);

    const prevTotalRow = this.stmts.getKv.get('retention_total_sent_count') as
      | { value_json?: string }
      | undefined;
    const prevTotal = Number(prevTotalRow?.value_json || '0') || 0;
    this.stmts.setKv.run('retention_total_sent_count', String(prevTotal + 1), sentAtMs);
  }

  public getRetentionStatsSummary(nowMs = Date.now()): RetentionStatsSummary {
    const counts = this.db
      .prepare(
        `SELECT
           SUM(CASE WHEN notifications_enabled = 1 AND bot_dm_reachable = 1 AND status != 'banned' THEN 1 ELSE 0 END) AS eligible,
           SUM(CASE WHEN notifications_enabled = 0 THEN 1 ELSE 0 END) AS muted,
           SUM(CASE WHEN bot_dm_reachable = 0 THEN 1 ELSE 0 END) AS blocked
         FROM users
         WHERE is_seeded_bot = 0`
      )
      .get() as { eligible: number | null; muted: number | null; blocked: number | null };

    const totalSentRow = this.stmts.getKv.get('retention_total_sent_count') as
      | { value_json?: string }
      | undefined;
    const cfg = this.getBotOwnerConfig();
    const dueSample = this.getDueRetentionCandidates({
      nowMs,
      limit: 100,
      include3HourStage: cfg.include3HourVaultReminder !== false,
    });

    return {
      eligibleReachableUsers: Number(counts?.eligible) || 0,
      mutedUsersCount: Number(counts?.muted) || 0,
      unreachableBlockedCount: Number(counts?.blocked) || 0,
      totalSentCount: Number(totalSentRow?.value_json || '0') || 0,
      dueRightNowCount: dueSample.length,
    };
  }

  /**
   * Account-Scoped Cloud State Persistence (Multi-Account Telegram Isolation)
   */
  public saveUserCloudState(telegramId: number, stateSnapshot: Record<string, unknown>): void {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid || !stateSnapshot || typeof stateSnapshot !== 'object') return;
    try {
      const serialized = JSON.stringify(stateSnapshot);
      if (serialized.length > 260_000) return;
      this.db
        .prepare('UPDATE users SET state_json = ? WHERE telegram_id = ?')
        .run(serialized, tid);
    } catch {
      // ignore serialization issues
    }
  }

  public getUserCloudState(telegramId: number): Record<string, unknown> | null {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return null;
    try {
      const row = this.db
        .prepare('SELECT state_json FROM users WHERE telegram_id = ?')
        .get(tid) as { state_json?: string } | undefined;
      if (row?.state_json && row.state_json.startsWith('{')) {
        return JSON.parse(row.state_json) as Record<string, unknown>;
      }
    } catch {
      // ignore
    }
    return null;
  }

  /**
   * Returns notification profile & saved language for targeted Telegram Bot DM alerts (referrals, level-ups, etc.)
   */
  public getUserNotificationProfile(telegramId: number): {
    telegramId: number;
    displayName: string;
    username: string;
    langCode: string;
    notificationsEnabled: boolean;
    botDmReachable: boolean;
    level: number;
    referralsCount: number;
  } | null {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (!tid) return null;
    const row = this.db
      .prepare(
        `SELECT telegram_id, display_name, username, lang_code, notifications_enabled,
                bot_dm_reachable, level, referrals_count
         FROM users WHERE telegram_id = ?`
      )
      .get(tid) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      telegramId: Number(row.telegram_id),
      displayName: String(row.display_name || row.username || `Trader ${tid}`),
      username: String(row.username || ''),
      langCode: normalizeLanguageCode(String(row.lang_code || 'fa'), 'fa'),
      notificationsEnabled: Number(row.notifications_enabled ?? 1) === 1,
      botDmReachable: Number(row.bot_dm_reachable ?? 1) === 1,
      level: Number(row.level) || 1,
      referralsCount: Number(row.referrals_count) || 0,
    };
  }

  /**
   * Updates an invitee's referral row when they level up, crediting unclaimed level-up bonus to their inviter.
   * Returns notification metadata if the invitee genuinely progressed to a higher level.
   */
  public syncInviteeLevelUpBonus(params: {
    inviteeId: number;
    newLevel: number;
    inviteeName: string;
  }): { inviterId: number; bonusCoins: number; newLevel: number; inviteeName: string } | null {
    const inviteeId = Math.max(0, Math.floor(Number(params.inviteeId) || 0));
    const newLevel = Math.max(1, Math.min(10, Math.floor(Number(params.newLevel) || 1)));
    if (!inviteeId || newLevel <= 1) return null;

    const refRow = this.db
      .prepare(
        'SELECT id, inviter_telegram_id, level, is_premium FROM referrals WHERE invitee_telegram_id = ? AND is_teddy_friend = 0 LIMIT 1'
      )
      .get(inviteeId) as
      | { id: string; inviter_telegram_id: number; level: number; is_premium: number }
      | undefined;
    if (!refRow || !refRow.inviter_telegram_id || newLevel <= (Number(refRow.level) || 1)) {
      return null;
    }

    const levelDiff = newLevel - Math.max(1, Number(refRow.level) || 1);
    const baseBonus = (refRow.is_premium ? 120_000 : 50_000) * newLevel * levelDiff;
    const bonusCoins = Math.max(25_000, Math.min(25_000_000, baseBonus));

    this.db
      .prepare(
        `UPDATE referrals
         SET level = ?,
             name = COALESCE(NULLIF(?, ''), name),
             unclaimed_bonus = unclaimed_bonus + ?,
             earned_for_you = earned_for_you + ?
         WHERE id = ?`
      )
      .run(newLevel, params.inviteeName.trim(), bonusCoins, bonusCoins, refRow.id);

    return {
      inviterId: Number(refRow.inviter_telegram_id),
      bonusCoins,
      newLevel,
      inviteeName: params.inviteeName.trim() || 'Friend',
    };
  }

  /**
   * Owner-Managed Educational Videos (Default Empty — Managed Exclusively from Owner Panel)
   */
  public getEducationalVideos(): EducationalVideoItem[] {
    const row = this.stmts.getKv.get('educational_videos') as { value_json?: string } | undefined;
    if (row?.value_json) {
      try {
        const parsed = JSON.parse(row.value_json);
        if (Array.isArray(parsed)) {
          return parsed as EducationalVideoItem[];
        }
      } catch {
        // fallback to empty
      }
    }
    return [];
  }

  public saveEducationalVideos(videos: EducationalVideoItem[]): EducationalVideoItem[] {
    const clean = (Array.isArray(videos) ? videos : [])
      .filter((v) => v && typeof v.id === 'string' && typeof v.titleFa === 'string' && typeof v.videoUrl === 'string')
      .slice(0, 100)
      .map((v, idx) => ({
        ...v,
        episodeNumber: Math.max(1, Math.floor(Number(v.episodeNumber) || idx + 1)),
      }));
    this.stmts.setKv.run('educational_videos', JSON.stringify(clean), Date.now());
    return clean;
  }

  // =========================================================================
  // 100M+ SCALE LIVEOPS: TELEMETRY, AUDIT LOG, ANTI-SYBIL, SNAPSHOT & PROMOS
  // =========================================================================

  public recordAuditLog(actorLabel: string, action: string, detail: string): AdminAuditLogEntry {
    const now = Date.now();
    const safeActor = String(actorLabel || 'Owner').slice(0, 64);
    const safeAction = String(action || 'UPDATE').slice(0, 64);
    const safeDetail = String(detail || '').slice(0, 280);
    const info = this.db
      .prepare(
        `INSERT INTO admin_audit_logs (actor_label, action, detail, created_at_ms)
         VALUES (?, ?, ?, ?)`
      )
      .run(safeActor, safeAction, safeDetail, now);
    // Keep audit table bounded to latest 5,000 events in O(1) via PK threshold
    const insertedId = Number(info.lastInsertRowid) || 0;
    if (insertedId > 5000) {
      this.db
        .prepare('DELETE FROM admin_audit_logs WHERE id <= ?')
        .run(insertedId - 5000);
    }
    return {
      id: insertedId,
      actorLabel: safeActor,
      action: safeAction,
      detail: safeDetail,
      createdAtMs: now,
    };
  }

  public getRecentAuditLogs(limit = 40): AdminAuditLogEntry[] {
    const safeLimit = Math.max(1, Math.min(200, Math.floor(limit) || 40));
    const rows = this.db
      .prepare(
        `SELECT id, actor_label, action, detail, created_at_ms
         FROM admin_audit_logs
         ORDER BY id DESC
         LIMIT ?`
      )
      .all(safeLimit) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: Number(r.id) || 0,
      actorLabel: String(r.actor_label || 'Owner'),
      action: String(r.action || ''),
      detail: String(r.detail || ''),
      createdAtMs: Number(r.created_at_ms) || 0,
    }));
  }

  public getLivePulseStats(nowMs = Date.now()): {
    totalUsers: number;
    activeUsers: number;
    bannedUsers: number;
    restrictedUsers: number;
    vipUsers: number;
    walletsConnectedCount: number;
    totalStarsSpent: number;
    starsRevenue24h: number;
    verifiedStarsOrdersCount: number;
    verifiedOnchainTxCount: number;
    onlineNowCount: number;
    dauCount: number;
    newUsersTodayCount: number;
    highRiskUsersCount: number;
    pendingBatchSyncs: number;
  } {
    this.flushPendingSyncsNow();
    const base = this.getDashboardStats();
    if (this.livePulseCache && this.livePulseCache.expiresAt > nowMs) {
      return {
        totalUsers: base.totalUsers,
        activeUsers: base.activeUsers,
        bannedUsers: base.bannedUsers,
        restrictedUsers: this.livePulseCache.data.restrictedUsers,
        vipUsers: base.vipUsers,
        walletsConnectedCount: base.walletsConnectedCount,
        totalStarsSpent: base.totalStarsSpent,
        starsRevenue24h: this.livePulseCache.data.starsRevenue24h,
        verifiedStarsOrdersCount: base.verifiedStarsOrdersCount,
        verifiedOnchainTxCount: base.verifiedOnchainTxCount,
        onlineNowCount: this.livePulseCache.data.onlineNowCount,
        dauCount: this.livePulseCache.data.dauCount,
        newUsersTodayCount: this.livePulseCache.data.newUsersTodayCount,
        highRiskUsersCount: this.livePulseCache.data.highRiskUsersCount,
        pendingBatchSyncs: this.pendingUserSyncs.size,
      };
    }

    const fiveMinAgo = nowMs - 5 * 60_000;
    const oneDayAgo = nowMs - 24 * 3600_000;
    const todayIso = new Date(nowMs).toISOString().slice(0, 10);

    const pulse = this.db
      .prepare(
        `SELECT
           SUM(CASE WHEN updated_at_ms >= ? AND status != 'banned' THEN 1 ELSE 0 END) AS online_now,
           SUM(CASE WHEN updated_at_ms >= ? AND status != 'banned' THEN 1 ELSE 0 END) AS dau_24h,
           SUM(CASE WHEN joined_date_iso = ? THEN 1 ELSE 0 END) AS new_today,
           SUM(CASE WHEN status = 'restricted' THEN 1 ELSE 0 END) AS restricted_cnt,
           SUM(CASE WHEN anti_cheat_risk_score >= 70 AND status NOT IN ('banned', 'restricted') THEN 1 ELSE 0 END) AS high_risk_cnt
         FROM users
         WHERE is_seeded_bot = 0`
      )
      .get(fiveMinAgo, oneDayAgo, todayIso) as Record<string, unknown>;

    const stars24h = (
      this.db
        .prepare(
          `SELECT COALESCE(SUM(stars_amount), 0) AS total_24h
           FROM stars_orders
           WHERE status IN ('paid', 'claimed') AND COALESCE(paid_at_ms, created_at_ms) >= ?`
        )
        .get(oneDayAgo) as { total_24h?: number } | undefined
    )?.total_24h;

    const pulseVals = {
      restrictedUsers: Number(pulse?.restricted_cnt) || 0,
      starsRevenue24h: Number(stars24h) || 0,
      onlineNowCount: Number(pulse?.online_now) || 0,
      dauCount: Number(pulse?.dau_24h) || 0,
      newUsersTodayCount: Number(pulse?.new_today) || 0,
      highRiskUsersCount: Number(pulse?.high_risk_cnt) || 0,
    };
    this.livePulseCache = { data: pulseVals, expiresAt: nowMs + 5_000 };

    return {
      totalUsers: base.totalUsers,
      activeUsers: base.activeUsers,
      bannedUsers: base.bannedUsers,
      restrictedUsers: pulseVals.restrictedUsers,
      vipUsers: base.vipUsers,
      walletsConnectedCount: base.walletsConnectedCount,
      totalStarsSpent: base.totalStarsSpent,
      starsRevenue24h: pulseVals.starsRevenue24h,
      verifiedStarsOrdersCount: base.verifiedStarsOrdersCount,
      verifiedOnchainTxCount: base.verifiedOnchainTxCount,
      onlineNowCount: pulseVals.onlineNowCount,
      dauCount: pulseVals.dauCount,
      newUsersTodayCount: pulseVals.newUsersTodayCount,
      highRiskUsersCount: pulseVals.highRiskUsersCount,
      pendingBatchSyncs: this.pendingUserSyncs.size,
    };
  }

  public bulkAntiSybilAction(params: {
    minRiskScore?: number;
    action: 'shadow_ban' | 'ban';
  }): { affectedCount: number } {
    this.flushPendingSyncsNow();
    const threshold = Math.max(50, Math.min(100, Math.floor(params.minRiskScore ?? 70)));
    const nextStatus: ManagedUserStatus = params.action === 'ban' ? 'banned' : 'restricted';
    const reasonFa =
      params.action === 'ban'
        ? 'مسدودسازی گروهی ضدسیبیل (ریسک بالا)'
        : 'Shadow-Ban: حذف بی‌سروصدا از سهم ایردراپ (ضدسیبیل)';
    const untilLabel = params.action === 'ban' ? 'دائمی' : 'تا اسنپ‌شات ایردراپ';
    const now = Date.now();

    const result = this.db
      .prepare(
        `UPDATE users
         SET status = ?,
             restriction_reason_fa = ?,
             restricted_until_iso = ?,
             updated_at_ms = ?
         WHERE is_seeded_bot = 0
           AND anti_cheat_risk_score >= ?
           AND status NOT IN ('banned', 'restricted')`
      )
      .run(nextStatus, reasonFa, untilLabel, now, threshold);

    this.invalidateReadCaches();
    return { affectedCount: Number(result.changes) || 0 };
  }

  public getSegmentedBroadcastTargets(params: {
    segment: BroadcastAudienceSegment;
    targetLang?: string;
    limit?: number;
    nowMs?: number;
  }): Array<{ telegramId: number; displayName: string; langCode: string }> {
    this.flushPendingSyncsNow();
    const safeLimit = Math.max(1, Math.min(50_000, Math.floor(params.limit || 20_000)));
    const nowMs = params.nowMs ?? Date.now();

    let extraWhere = '';
    const sqlArgs: Array<string | number> = [];

    if (params.segment === 'inactive_3d') {
      extraWhere = 'AND updated_at_ms <= ?';
      sqlArgs.push(nowMs - 3 * 86_400_000);
    } else if (params.segment === 'wallet_connected') {
      extraWhere = "AND wallet_address IS NOT NULL AND LENGTH(wallet_address) > 10";
    } else if (params.segment === 'lang' && params.targetLang) {
      extraWhere = 'AND lang_code = ?';
      sqlArgs.push(normalizeLanguageCode(params.targetLang, 'fa'));
    }

    sqlArgs.push(safeLimit);

    const rows = this.db
      .prepare(
        `SELECT telegram_id, display_name, username, lang_code
         FROM users
         WHERE is_seeded_bot = 0
           AND telegram_id > 0
           AND telegram_id < ?
           AND notifications_enabled = 1
           AND bot_dm_reachable = 1
           AND status != 'banned'
           ${extraWhere}
         ORDER BY updated_at_ms DESC
         LIMIT ?`
      )
      .all(SYNTHETIC_GUEST_ID_MIN, ...sqlArgs) as Array<Record<string, unknown>>;

    return rows.map((r) => ({
      telegramId: Number(r.telegram_id),
      displayName: String(r.display_name || r.username || 'Racer'),
      langCode: normalizeLanguageCode(String(r.lang_code || 'fa'), 'fa'),
    }));
  }

  public runServerSnapshotJob(): ServerSnapshotManifest {
    this.flushPendingSyncsNow();
    const now = Date.now();
    const cfg = this.getBotOwnerConfig();

    const row = this.db
      .prepare(
        `SELECT
           COUNT(*) AS total_real,
           SUM(CASE WHEN status NOT IN ('banned', 'restricted') AND anti_cheat_risk_score < 70 THEN 1 ELSE 0 END) AS eligible_cnt,
           SUM(CASE WHEN status IN ('banned', 'restricted') OR anti_cheat_risk_score >= 70 THEN 1 ELSE 0 END) AS disq_cnt,
           SUM(CASE WHEN wallet_address IS NOT NULL AND LENGTH(wallet_address) > 10 AND status NOT IN ('banned', 'restricted') THEN 1 ELSE 0 END) AS wallets_cnt,
           COALESCE(SUM(CASE WHEN status NOT IN ('banned', 'restricted') THEN stars_spent ELSE 0 END), 0) AS stars_total,
           COALESCE(SUM(CASE WHEN status NOT IN ('banned', 'restricted') THEN balance_coins ELSE 0 END), 0) AS coins_total
         FROM users
         WHERE is_seeded_bot = 0`
      )
      .get() as Record<string, unknown>;

    const totalRealUsers = Number(row?.total_real) || 0;
    const eligibleUsers = Number(row?.eligible_cnt) || 0;
    const disqualifiedOrRiskyUsers = Number(row?.disq_cnt) || 0;
    const walletsConnected = Number(row?.wallets_cnt) || 0;
    const totalStarsSpent = Number(row?.stars_total) || 0;
    const coinsTotal = Number(row?.coins_total) || 0;

    const createdAtIso = new Date(now).toISOString();
    const hashPayload = `${createdAtIso}|${totalRealUsers}|${eligibleUsers}|${disqualifiedOrRiskyUsers}|${walletsConnected}|${totalStarsSpent}|${coinsTotal}`;
    const integrityHashSha256 = crypto.createHash('sha256').update(hashPayload).digest('hex');

    const manifest: ServerSnapshotManifest = {
      id: `snap_${now}`,
      createdAtIso,
      airdropPhase: cfg.airdropPhase || 'mining',
      totalRealUsers,
      eligibleUsers,
      disqualifiedOrRiskyUsers,
      walletsConnected,
      totalStarsSpent,
      integrityHashSha256,
    };

    this.stmts.setKv.run('latest_snapshot_manifest', JSON.stringify(manifest), now);
    return manifest;
  }

  public getLatestSnapshotManifest(): ServerSnapshotManifest | null {
    const row = this.stmts.getKv.get('latest_snapshot_manifest') as
      | { value_json?: string }
      | undefined;
    if (!row?.value_json) return null;
    try {
      return JSON.parse(row.value_json) as ServerSnapshotManifest;
    } catch {
      return null;
    }
  }

  public upsertPromoCode(promo: OwnerPromoCode): OwnerPromoCode[] {
    const cleanCode = String(promo.code || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');
    if (cleanCode.length < 3) return this.getPromoCodes();

    this.db
      .prepare(
        `INSERT INTO promo_codes (code, id, reward_coins, max_uses, used_count, is_active, created_at_iso)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(code) DO UPDATE SET
           reward_coins = excluded.reward_coins,
           max_uses = excluded.max_uses,
           is_active = excluded.is_active`
      )
      .run(
        cleanCode,
        promo.id || `promo_${Date.now()}`,
        Math.max(1_000, Math.floor(Number(promo.rewardCoins) || 250_000)),
        Math.max(1, Math.floor(Number(promo.maxUses) || 1000)),
        Math.max(0, Math.floor(Number(promo.usedCount) || 0)),
        promo.isActive === false ? 0 : 1,
        promo.createdAtIso || new Date().toISOString().slice(0, 10)
      );
    return this.getPromoCodes();
  }

  public deletePromoCode(rawCode: string): OwnerPromoCode[] {
    const cleanCode = String(rawCode || '')
      .trim()
      .toUpperCase();
    if (cleanCode) {
      this.db.prepare('DELETE FROM promo_codes WHERE code = ?').run(cleanCode);
    }
    return this.getPromoCodes();
  }

  public incrementSponsorQuestCompletion(
    questId: string,
    telegramId?: number
  ): { ok: boolean; duplicate?: boolean; quest?: SponsorQuestConfig; capReached?: boolean } {
    this.cachedSponsorQuestsAtMs = 0; // force fresh read across workers
    const list = this.getSponsorQuests();
    const idx = list.findIndex((q) => q && q.id === questId);
    if (idx < 0) return { ok: false };

    const target = list[idx];
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    if (tid > 0 && !isSyntheticGuestTelegramId(tid)) {
      const insertRes = this.db
        .prepare(
          `INSERT OR IGNORE INTO sponsor_quest_completions (quest_id, telegram_id, completed_at_ms)
           VALUES (?, ?, ?)`
        )
        .run(questId, tid, Date.now());
      if (Number(insertRes.changes || 0) === 0) {
        return { ok: true, duplicate: true, quest: target, capReached: false };
      }
    }

    const nextCount = (Number(target.currentCompletionsCount) || 0) + 1;
    const cap = Number(target.maxCompletionsCap) || 0;
    const capReached = cap > 0 && nextCount >= cap;

    const updatedQuest: SponsorQuestConfig = {
      ...target,
      currentCompletionsCount: nextCount,
      isPaused: capReached ? true : target.isPaused,
    };
    const nextList = [...list];
    nextList[idx] = updatedQuest;
    this.saveSponsorQuests(nextList);
    return { ok: true, duplicate: false, quest: updatedQuest, capReached };
  }

  public getBroadcastCampaign(): PersistentBroadcastCampaignState | null {
    const row = this.stmts.getKv.get('active_broadcast_campaign') as
      | { value_json?: string }
      | undefined;
    if (!row?.value_json) return null;
    try {
      return JSON.parse(row.value_json) as PersistentBroadcastCampaignState;
    } catch {
      return null;
    }
  }

  public saveBroadcastCampaign(state: PersistentBroadcastCampaignState | null): void {
    const now = Date.now();
    this.stmts.setKv.run(
      'active_broadcast_campaign',
      state ? JSON.stringify(state) : 'null',
      now
    );
  }

  public creditBroadcastBonusToUser(telegramId: number, bonusCoins: number): boolean {
    const tid = Math.max(0, Math.floor(Number(telegramId) || 0));
    const coins = Math.max(0, Math.floor(Number(bonusCoins) || 0));
    if (!tid || coins <= 0) return false;
    const res = this.db
      .prepare(
        `UPDATE users
         SET balance_coins = balance_coins + ?,
             lifetime_mined_coins = lifetime_mined_coins + ?,
             updated_at_ms = ?
         WHERE telegram_id = ? AND status != 'banned'`
      )
      .run(coins, coins, Date.now(), tid);
    if (Number(res.changes || 0) > 0) {
      this.invalidateReadCaches();
      return true;
    }
    return false;
  }

  public close(): void {
    this.flushPendingSyncsNow();
    try {
      this.db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
      this.db.close();
    } catch {
      // Ignore close error
    }
  }
}
