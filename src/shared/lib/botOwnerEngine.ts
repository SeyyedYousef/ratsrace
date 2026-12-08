import { TelegramCommunity } from './communitiesEngine';

export type AirdropPhase = 'mining' | 'snapshot' | 'claim';

export const DEFAULT_ENV_OWNER = '';

export type SponsorQuestCategory =
  | 'telegram_channel'
  | 'telegram_group'
  | 'telegram_boost'
  | 'telegram_story'
  | 'telegram_bot_start'
  | 'youtube_video'
  | 'youtube_subscribe'
  | 'instagram_follow'
  | 'x_twitter'
  | 'tiktok_watch'
  | 'discord_join'
  | 'website_visit'
  | 'exchange_signup'
  | 'ton_transaction'
  | 'invite_friends'
  | 'in_app_milestone';

export type QuestBadgeVisualType =
  | 'riddle'
  | 'rebus'
  | 'bybit'
  | 'youtube'
  | 'telegram_boost'
  | 'ton_checkin'
  | 'instagram'
  | 'x_twitter'
  | 'tiktok'
  | 'discord'
  | 'website'
  | 'friends_invite'
  | 'in_app';

export type QuestVerificationType =
  | 'auto_redirect'
  | 'telegram_api_check'
  | 'secret_code'
  | 'timer_delay'
  | 'wallet_required';

export type QuestScheduleStatus = 'active' | 'scheduled' | 'expired' | 'paused' | 'cap_reached';

export interface SponsorQuestCategorySpec {
  id: SponsorQuestCategory;
  labelFa: string;
  shortLabelFa: string;
  groupLabelFa: string;
  badgeType: QuestBadgeVisualType;
  defaultVerification: QuestVerificationType;
  placeholderHandle: string;
  defaultDescFa: (target: string) => string;
}

export const SPONSOR_QUEST_CATEGORIES: SponsorQuestCategorySpec[] = [
  {
    id: 'telegram_channel',
    labelFa: 'عضویت در کانال تلگرام',
    shortLabelFa: 'کانال تلگرام 📢',
    groupLabelFa: 'تلگرام',
    badgeType: 'telegram_boost',
    defaultVerification: 'telegram_api_check',
    placeholderHandle: '@ChannelUsername',
    defaultDescFa: (t) => `در کانال تلگرام ${t} عضو شوید و پاداش سکه خود را دریافت کنید.`,
  },
  {
    id: 'telegram_group',
    labelFa: 'عضویت در سوپرگروه تلگرام',
    shortLabelFa: 'گروه تلگرام 💬',
    groupLabelFa: 'تلگرام',
    badgeType: 'telegram_boost',
    defaultVerification: 'telegram_api_check',
    placeholderHandle: '@GroupUsername',
    defaultDescFa: (t) => `به گروه تلگرامی ${t} بپیوندید و عضویت خود را تایید کنید.`,
  },
  {
    id: 'telegram_boost',
    labelFa: 'بوست کردن کانال تلگرام',
    shortLabelFa: 'بوست تلگرام ⚡',
    groupLabelFa: 'تلگرام',
    badgeType: 'telegram_boost',
    defaultVerification: 'auto_redirect',
    placeholderHandle: 'https://t.me/boost/Channel',
    defaultDescFa: (t) => `کانال ${t} را با اکانت پرمیوم خود بوست کنید و پاداش ویژه بگیرید.`,
  },
  {
    id: 'telegram_story',
    labelFa: 'انتشار استوری تلگرام با لینک دعوت',
    shortLabelFa: 'استوری تلگرام 📲',
    groupLabelFa: 'تلگرام',
    badgeType: 'telegram_boost',
    defaultVerification: 'auto_redirect',
    placeholderHandle: 'https://t.me/RatsRaceBot',
    defaultDescFa: (t) => `پوستر دعوت ربات (${t}) را در استوری تلگرام خود منتشر کنید.`,
  },
  {
    id: 'telegram_bot_start',
    labelFa: 'استارت زدن ربات / مینی‌اپ همکار',
    shortLabelFa: 'ربات همکار 🤖',
    groupLabelFa: 'تلگرام',
    badgeType: 'in_app',
    defaultVerification: 'auto_redirect',
    placeholderHandle: '@PartnerBot',
    defaultDescFa: (t) => `ربات همکار (${t}) را استارت بزنید و پاداش سکه خود را دریافت کنید.`,
  },
  {
    id: 'youtube_video',
    labelFa: 'تماشای ویدیوی یوتیوب + کد مخفی',
    shortLabelFa: 'ویدیوی یوتیوب ▶️',
    groupLabelFa: 'ویدیو و سوشال',
    badgeType: 'youtube',
    defaultVerification: 'secret_code',
    placeholderHandle: 'https://youtube.com/watch?v=...',
    defaultDescFa: (t) => `ویدیوی یوتیوب (${t}) را تماشا کنید و کد مخفی داخل ویدیو را وارد نمایید.`,
  },
  {
    id: 'youtube_subscribe',
    labelFa: 'سابسکرایب کانال یوتیوب',
    shortLabelFa: 'سابسکرایب یوتیوب 🔔',
    groupLabelFa: 'ویدیو و سوشال',
    badgeType: 'youtube',
    defaultVerification: 'timer_delay',
    placeholderHandle: 'https://youtube.com/@Channel',
    defaultDescFa: (t) => `کانال یوتیوب (${t}) را سابسکرایب کرده و زنگوله را فعال کنید.`,
  },
  {
    id: 'instagram_follow',
    labelFa: 'فالو یا تماشای ریلز اینستاگرام',
    shortLabelFa: 'اینستاگرام 📸',
    groupLabelFa: 'ویدیو و سوشال',
    badgeType: 'instagram',
    defaultVerification: 'auto_redirect',
    placeholderHandle: '@InstagramPage',
    defaultDescFa: (t) => `صفحه یا ریلز اینستاگرام ${t} را مشاهده و دنبال کنید.`,
  },
  {
    id: 'x_twitter',
    labelFa: 'فالو، لایک و ریتوییت در X (توییتر)',
    shortLabelFa: 'شبکه X 𝕏',
    groupLabelFa: 'ویدیو و سوشال',
    badgeType: 'x_twitter',
    defaultVerification: 'auto_redirect',
    placeholderHandle: '@XHandle',
    defaultDescFa: (t) => `پست صفحه رسمی ${t} در شبکه X را لایک و ریتوییت کنید.`,
  },
  {
    id: 'tiktok_watch',
    labelFa: 'تماشای ویدیوی تیک‌تاک',
    shortLabelFa: 'تیک‌تاک 🎵',
    groupLabelFa: 'ویدیو و سوشال',
    badgeType: 'tiktok',
    defaultVerification: 'auto_redirect',
    placeholderHandle: '@TikTokCreator',
    defaultDescFa: (t) => `ویدیوی وایرال ${t} در تیک‌تاک را تماشا کنید.`,
  },
  {
    id: 'discord_join',
    labelFa: 'عضویت در سرور دیسکورد',
    shortLabelFa: 'دیسکورد 🎧',
    groupLabelFa: 'ویدیو و سوشال',
    badgeType: 'discord',
    defaultVerification: 'auto_redirect',
    placeholderHandle: 'https://discord.gg/invite',
    defaultDescFa: (t) => `در سرور دیسکورد (${t}) عضو شوید و پاداش خود را دریافت نمایید.`,
  },
  {
    id: 'website_visit',
    labelFa: 'بازدید از وب‌سایت یا مقاله آموزشی',
    shortLabelFa: 'بازدید سایت 🌐',
    groupLabelFa: 'وب۳ و صرافی',
    badgeType: 'website',
    defaultVerification: 'timer_delay',
    placeholderHandle: 'https://partner-site.com',
    defaultDescFa: (t) => `از صفحه وب‌سایت (${t}) بازدید کنید و ۱۵ ثانیه صفحه را مطالعه نمایید.`,
  },
  {
    id: 'exchange_signup',
    labelFa: 'ثبت‌نام در صرافی شریک (Bybit/OKX/Bitget)',
    shortLabelFa: 'صرافی شریک 🏦',
    groupLabelFa: 'وب۳ و صرافی',
    badgeType: 'bybit',
    defaultVerification: 'auto_redirect',
    placeholderHandle: 'https://partner-exchange.com',
    defaultDescFa: (t) => `از طریق لینک اختصاصی (${t}) در صرافی ثبت‌نام کنید و پاداش ویژه بگیرید.`,
  },
  {
    id: 'ton_transaction',
    labelFa: 'اتصال کیف‌پول و تراکنش شبکه TON',
    shortLabelFa: 'شبکه TON 💎',
    groupLabelFa: 'وب۳ و صرافی',
    badgeType: 'ton_checkin',
    defaultVerification: 'wallet_required',
    placeholderHandle: 'TON On-Chain Checkin',
    defaultDescFa: () => 'کیف‌پول TON خود را متصل کرده و ماموریت آن‌چین را تکمیل کنید.',
  },
  {
    id: 'invite_friends',
    labelFa: 'دعوت از دوستان جدید به ربات',
    shortLabelFa: 'دعوت دوستان 👥',
    groupLabelFa: 'چالش داخل بازی',
    badgeType: 'friends_invite',
    defaultVerification: 'auto_redirect',
    placeholderHandle: 'دعوت ۳ دوست فعال',
    defaultDescFa: (t) => `ماموریت دعوت دوستان (${t}) را تکمیل کنید و سکه دریافت نمایید.`,
  },
  {
    id: 'in_app_milestone',
    labelFa: 'چالش داخل بازی (لول / آکادمی / مذاکره)',
    shortLabelFa: 'چالش بازی 🎮',
    groupLabelFa: 'چالش داخل بازی',
    badgeType: 'in_app',
    defaultVerification: 'auto_redirect',
    placeholderHandle: 'رسیدن به سطح ۵ یا ۱۰ کارت آکادمی',
    defaultDescFa: (t) => `چالش ویژه داخل بازی (${t}) را تکمیل کنید و پاداش دریافت نمایید.`,
  },
];

export interface SponsorQuestConfig {
  id: string;
  titleFa: string;
  descFa: string;
  handleOrUrl: string;
  category: SponsorQuestCategory;
  badgeType: QuestBadgeVisualType;
  rewardMode: 'multiplier' | 'fixed';
  rewardMultiplier: number;
  fixedCoinsReward: number;
  bonusKeys: number;
  bonusTickets: number;
  verificationType: QuestVerificationType;
  timerDelaySeconds?: number;
  secretCode?: string;
  startDateIso: string; // YYYY-MM-DD
  endDateIso: string; // YYYY-MM-DD
  minLevelRequired: number;
  maxCompletionsCap: number; // 0 = unlimited
  currentCompletionsCount: number;
  targetLanguages?: string[]; // empty or ['all'] = global across all 15 languages
  isPinnedVIP: boolean;
  isPaused?: boolean;
}

export type ManagedUserStatus = 'active' | 'restricted' | 'banned' | 'vip_ambassador';

export interface ManagedBotUser {
  id: string;
  telegramId: number;
  username: string;
  displayName: string;
  level: number;
  balanceCoins: number;
  profitPerHour: number;
  referralsCount: number;
  starsSpent: number;
  walletAddress: string | null;
  status: ManagedUserStatus;
  restrictionReasonFa?: string;
  restrictedUntilIso?: string;
  antiCheatRiskScore: number; // 0..100
  maxTapsPerSecondObserved: number;
  ipClusterSize: number;
  joinedDateIso: string;
  lastActiveLabelFa: string;
  isPremium: boolean;
  // Extended multi-factor snapshot fields
  daysInBot?: number; // 1..365
  streakDay?: number;
  epicItemsCount?: number;
  premiumItemsCount?: number;
  luckyBoxesOpened?: number;
  freeLuckyBoxesOpened?: number;
  paidStarsLuckyBoxesOpened?: number;
  pvpWinsCount?: number;
  referredFriendsStarsSpent?: number;
  onchainTxCount?: number;
  joinedCommunityId?: string | null;
  accountAgeYears?: number;
  isCommunityOwner?: boolean;
  ownedCommunityMembersCount?: number;
}

export interface OwnerPromoCode {
  id: string;
  code: string;
  rewardCoins: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAtIso: string;
}

export interface EducationalVideoItem {
  id: string;
  episodeNumber: number;
  titleFa: string;
  descFa: string;
  videoUrl: string;
  durationLabel: string;
  thumbnailUrl?: string;
  categoryLabelFa?: string;
  createdAtIso: string;
}

export function createEducationalVideoItem(params: {
  titleFa: string;
  descFa?: string;
  videoUrl: string;
  durationLabel?: string;
  thumbnailUrl?: string;
  categoryLabelFa?: string;
  episodeNumber?: number;
}): EducationalVideoItem | null {
  const cleanTitle = (params.titleFa || '').trim();
  const rawUrl = (params.videoUrl || '').trim();
  if (!cleanTitle || !rawUrl) return null;

  const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  try {
    const parsed = new URL(normalizedUrl);
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
  } catch {
    return null;
  }

  const rawThumb = (params.thumbnailUrl || '').trim();
  const normalizedThumb = rawThumb
    ? /^https?:\/\//i.test(rawThumb)
      ? rawThumb
      : `https://${rawThumb}`
    : undefined;

  return {
    id: `edu_vid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    episodeNumber: Math.max(1, Math.floor(Number(params.episodeNumber) || 1)),
    titleFa: cleanTitle,
    descFa: (params.descFa || '').trim() || 'ویدیوی آموزشی رسمی منتشرشده توسط مدیریت RatsRace',
    videoUrl: normalizedUrl,
    durationLabel: (params.durationLabel || '').trim() || '۰۳:۰۰',
    thumbnailUrl: normalizedThumb,
    categoryLabelFa: (params.categoryLabelFa || '').trim() || 'آموزش رسمی',
    createdAtIso: new Date().toISOString().slice(0, 10),
  };
}

export interface BroadcastHistoryItem {
  id: string;
  message: string;
  bonusCoins: number;
  bonusKeys?: number;
  sentAtIso: string;
}

export type AdminTeamRole = 'sponsor_manager' | 'moderator';

export interface AdminTeamMember {
  id: string;
  telegramId: number;
  label: string;
  role: AdminTeamRole;
  addedAtIso: string;
}

export interface AdminAuditLogEntry {
  id: number;
  actorLabel: string;
  action: string;
  detail: string;
  createdAtMs: number;
}

export type BroadcastAudienceSegment = 'all' | 'inactive_3d' | 'wallet_connected' | 'lang';

export interface BroadcastCampaignStatus {
  id: string;
  status: 'running' | 'paused' | 'completed' | 'cancelled';
  segment: BroadcastAudienceSegment;
  targetLang?: string;
  message: string;
  bonusCoins: number;
  totalTargets: number;
  sentCount: number;
  failedCount: number;
  startedAtMs: number;
  updatedAtMs: number;
}

export interface ServerSnapshotManifest {
  id: string;
  createdAtIso: string;
  airdropPhase: AirdropPhase;
  totalRealUsers: number;
  eligibleUsers: number;
  disqualifiedOrRiskyUsers: number;
  walletsConnected: number;
  totalStarsSpent: number;
  integrityHashSha256: string;
}

export interface BotOwnerConfig {
  envOwnerHandle: string;
  botUsername: string;
  officialChannelHandle: string;
  supportAdminHandle?: string;
  affiliatePartnerHandle?: string;
  tonTreasuryWallet: string;
  airdropPhase: AirdropPhase;
  globalMiningMultiplier: number;
  maintenanceMode: boolean;
  estimatedTokenListingPriceUsd: number;
  dailyMorseWord: string;
  dailyYoutubeCode: string;
  dailyComboRoiPercent: number;
  dailyStockComboOverrideIds?: string[];
  // Extended anti-cheat & module kill switches (100M+ LiveOps)
  antiCheatAutoBanEnabled?: boolean;
  maxAllowedTapsPerSec?: number;
  blockMultiAccountIp?: boolean;
  pvpArenaEnabled?: boolean;
  stockExchangeEnabled?: boolean;
  luckyBoxesEnabled?: boolean;
  starsStoreEnabled?: boolean;
  walletConnectEnabled?: boolean;
  sponsorQuestsEnabled?: boolean;
  referralsEnabled?: boolean;
  excludeOwnerFromLeaderboard?: boolean;
  adminTeamMembers?: AdminTeamMember[];
  revealFinalEligibilityRules?: boolean;
  airdropWeightPphPercent?: number;
  airdropWeightLevelPercent?: number;
  airdropWeightFriendsPercent?: number;
  airdropWeightActivityPercent?: number;
  // End-of-Game Auto-Snapshot Timer & Owner Approval State
  miningEndDateIso?: string;
  snapshotApprovedByOwner?: boolean;
  approvedSnapshotAtIso?: string;
  approvedSnapshotAllocations?: Record<string, ApprovedUserAirdropAllocation>;
  // Automated 8-Stage Bot PV Retention Notification System
  retentionNotificationsEnabled?: boolean;
  include3HourVaultReminder?: boolean;
}

export interface ApprovedUserAirdropAllocation {
  telegramId: number;
  username: string;
  displayName: string;
  walletAddress: string | null;
  isEligible: boolean;
  ineligibleReasonFa?: string;
  totalAllocatedGram: number;
  totalAllocatedTonEquivalent: number;
  totalAllocatedUsdValue: number;
  guaranteedStarsRefundGram: number;
  surplusActivityShareGram: number;
  communityFounderBonusGram: number;
}

export interface BotCompletionModule {
  id: string;
  titleFa: string;
  progressPercent: number;
  statusLabelFa: string;
  isComplete: boolean;
}

export interface ProductionLaunchStep {
  id: string;
  stepNumber: number;
  titleFa: string;
  descFa: string;
  envKey: string;
  isReadyInCode: boolean;
}

export const DEFAULT_BOT_OWNER_CONFIG: BotOwnerConfig = {
  envOwnerHandle: DEFAULT_ENV_OWNER,
  botUsername: '@RatsRaceBot',
  officialChannelHandle: '@RatsRace_Channel',
  supportAdminHandle: '@RatsRace_Support',
  affiliatePartnerHandle: '@RatsRace_Partner',
  tonTreasuryWallet: 'UQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqEBI',
  airdropPhase: 'mining',
  globalMiningMultiplier: 1,
  maintenanceMode: false,
  estimatedTokenListingPriceUsd: 0.015,
  dailyMorseWord: 'AUTO',
  dailyYoutubeCode: 'RATSRACE',
  dailyComboRoiPercent: 280,
  dailyStockComboOverrideIds: [],
  antiCheatAutoBanEnabled: true,
  maxAllowedTapsPerSec: 22,
  blockMultiAccountIp: true,
  pvpArenaEnabled: true,
  stockExchangeEnabled: true,
  luckyBoxesEnabled: true,
  starsStoreEnabled: true,
  walletConnectEnabled: true,
  sponsorQuestsEnabled: true,
  referralsEnabled: true,
  excludeOwnerFromLeaderboard: true,
  adminTeamMembers: [],
  revealFinalEligibilityRules: false,
  airdropWeightPphPercent: 45,
  airdropWeightLevelPercent: 25,
  airdropWeightFriendsPercent: 15,
  airdropWeightActivityPercent: 15,
  miningEndDateIso: '',
  snapshotApprovedByOwner: false,
  approvedSnapshotAtIso: '',
  approvedSnapshotAllocations: {},
  retentionNotificationsEnabled: true,
  include3HourVaultReminder: true,
};

/**
 * Checks if the mining phase should automatically transition to 'snapshot' based on miningEndDateIso.
 */
export function evaluateShouldTriggerAutoSnapshot(
  config: Pick<BotOwnerConfig, 'airdropPhase' | 'miningEndDateIso'>,
  nowMs = Date.now()
): boolean {
  if (config.airdropPhase !== 'mining') return false;
  const rawDate = (config.miningEndDateIso || '').trim();
  if (!rawDate) return false;
  const parsedMs = Date.parse(rawDate.length === 10 ? `${rawDate}T23:59:59Z` : rawDate);
  if (Number.isNaN(parsedMs)) return false;
  return nowMs >= parsedMs;
}

export const INITIAL_MANAGED_USERS: ManagedBotUser[] = [];

export const INITIAL_PROMO_CODES: OwnerPromoCode[] = [];

/**
 * Checks whether the current user matches the `owner` defined in environment (`OWNER` / `VITE_OWNER`).
 * Supports comma-separated @usernames or numeric Telegram IDs.
 */
export function isAuthorizedBotOwner(params: {
  username: string;
  telegramId: number;
  envOwnerRaw?: string;
}): boolean {
  const raw = (params.envOwnerRaw ?? DEFAULT_ENV_OWNER).trim();
  if (!raw) return false;

  const allowedEntries = raw
    .split(',')
    .map((item) => item.trim().replace(/^@/, '').toLowerCase())
    .filter(Boolean);

  if (allowedEntries.length === 0) return false;

  const cleanUsername = String(params.username || '')
    .trim()
    .replace(/^@/, '')
    .toLowerCase();
  const cleanId = String(params.telegramId || '').trim();

  return (
    (Boolean(cleanUsername) && allowedEntries.includes(cleanUsername)) ||
    (Boolean(cleanId) && allowedEntries.includes(cleanId))
  );
}

/**
 * Strictly checks whether a numeric Telegram ID matches the authorized numeric ID(s) in `env.OWNER`.
 */
export function isAuthorizedNumericOwnerId(
  telegramId: number | string,
  envOwnerRaw?: string
): boolean {
  const raw = (envOwnerRaw ?? DEFAULT_ENV_OWNER).trim();
  if (!raw) return false;

  const cleanId = String(telegramId ?? '').replace(/[^\d]/g, '').trim();
  if (!cleanId) return false;

  const allowedEntries = raw
    .split(',')
    .map((item) => item.trim().replace(/^@/, '').toLowerCase())
    .filter(Boolean);

  const numericEntries = allowedEntries.filter((entry) => /^\d+$/.test(entry));
  if (numericEntries.length > 0) {
    return numericEntries.includes(cleanId);
  }
  return allowedEntries.includes(cleanId);
}

// In-memory Admin Session Bearer Token (never persisted to localStorage or sessionStorage)
let inMemoryAdminSessionToken: string | null = null;

export function setInMemoryAdminToken(token: string | null): void {
  inMemoryAdminSessionToken = token ? String(token).trim() : null;
}

export function getInMemoryAdminToken(): string | null {
  return inMemoryAdminSessionToken;
}

export function buildAdminAuthHeaders(
  extraHeaders: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'RatsRaceAdmin',
    ...extraHeaders,
  };
  if (inMemoryAdminSessionToken) {
    headers['Authorization'] = `Bearer ${inMemoryAdminSessionToken}`;
    headers['X-Admin-Token'] = inMemoryAdminSessionToken;
  }
  return headers;
}

/**
 * Verifies a candidate owner password against an explicit expected password (never hardcoded in client bundle).
 */
export function verifyOwnerSecurityPassword(
  inputPassword: string,
  expectedPassword: string
): boolean {
  if (!expectedPassword) return false;
  return String(inputPassword || '').trim() === expectedPassword;
}

/**
 * Two-factor verification helper (used by server/tests with explicit expectedPassword):
 * 1) Verifies the security password against explicit expectedPassword
 * 2) Re-verifies the owner's numeric Telegram ID (`telegramId`) against `env.OWNER`
 */
export function verifyOwnerFullGate(params: {
  password: string;
  expectedPassword: string;
  telegramId: number | string;
  username?: string;
  envOwnerRaw?: string;
}): { ok: boolean; verifiedNumericId: string; errorFa?: string } {
  const cleanId = String(params.telegramId ?? '').replace(/[^\d]/g, '').trim();

  if (!isAuthorizedNumericOwnerId(cleanId, params.envOwnerRaw)) {
    return {
      ok: false,
      verifiedNumericId: '',
      errorFa: 'آیدی عددی تلگرام شما با آیدی عددی صاحب بات مطابقت ندارد! دسترسی مسدود شد.',
    };
  }

  if (!verifyOwnerSecurityPassword(params.password, params.expectedPassword)) {
    return {
      ok: false,
      verifiedNumericId: '',
      errorFa: 'رمز امنیتی واردشده اشتباه است! دسترسی رد شد.',
    };
  }

  return {
    ok: true,
    verifiedNumericId: cleanId,
  };
}

/**
 * Evaluates whether a scheduled quest is active, upcoming (scheduled), expired, paused, or cap_reached.
 */
export function getQuestScheduleStatus(
  quest: Pick<
    SponsorQuestConfig,
    'startDateIso' | 'endDateIso' | 'isPaused' | 'maxCompletionsCap' | 'currentCompletionsCount'
  >,
  referenceDateIso?: string
): QuestScheduleStatus {
  if (quest.isPaused) return 'paused';
  if (
    quest.maxCompletionsCap > 0 &&
    quest.currentCompletionsCount >= quest.maxCompletionsCap
  ) {
    return 'cap_reached';
  }

  const today = (referenceDateIso || new Date().toISOString().slice(0, 10)).trim();
  const start = (quest.startDateIso || '').trim();
  const end = (quest.endDateIso || '').trim();

  if (start && today < start) {
    return 'scheduled';
  }
  if (end && today > end) {
    return 'expired';
  }
  return 'active';
}

export const INITIAL_SPONSOR_QUESTS: SponsorQuestConfig[] = [];

export const BOT_COMPLETION_MODULES: BotCompletionModule[] = [
  {
    id: 'core_mining_levels',
    titleFa: 'استیج استخراج، ۱۰ لول کاراکتر و بوست‌ها',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
  {
    id: 'academy_100_cards',
    titleFa: 'آکادمی ترید (۱۰۰ کارت گام‌به‌گام + آزمون)',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
  {
    id: 'city_districts',
    titleFa: 'شهر امپراتوری (بورس، نبرد PvP، جعبه شانس، فروشگاه)',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
  {
    id: 'minimal_communities',
    titleFa: 'جوامع تلگرامی (واکشی زنده پروفایل کانال + تبلیغات استارز)',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
  {
    id: 'quests_riddles_charts',
    titleFa: 'سیستم ماموریت‌های زمان‌دار (۱۶ نوع)، معمای روز و چارت کندل',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
  {
    id: 'friends_affiliate_leagues',
    titleFa: 'دوستان، لیگ‌های رتبه‌بندی و سیستم همکاری سفیران',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
  {
    id: 'airdrop_wallet_cex',
    titleFa: 'ایردراپ بزرگ در بلاکچین تون، اتصال کیف‌پول و ثبت صرافی',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
  {
    id: 'master_owner_panel',
    titleFa: 'پنل صاحب کل بات (مدیریت اعضا، بن/رفع بن، تسک‌ساز و ضدتقلب)',
    progressPercent: 100,
    statusLabelFa: 'تکمیل ۱۰۰٪',
    isComplete: true,
  },
];

export const PRODUCTION_LAUNCH_STEPS: ProductionLaunchStep[] = [
  {
    id: 'step_owner_env',
    stepNumber: 1,
    titleFa: 'معرفی آیدی عددی صاحب کل بات در فایل .env',
    descFa: 'فقط اکانتی که شناسه عددی آن در متغیر OWNER قرار دارد گزینه پنل صاحب بات را می‌بیند.',
    envKey: 'OWNER',
    isReadyInCode: true,
  },
  {
    id: 'step_bot_token',
    stepNumber: 2,
    titleFa: 'قرار دادن توکن ربات تلگرام (BotFather)',
    descFa: 'برای بررسی واقعی عضویت کاربران در کانال‌ها (getChatMember) و صدور فاکتور واقعی استارز (createInvoiceLink).',
    envKey: 'TELEGRAM_BOT_TOKEN',
    isReadyInCode: true,
  },
  {
    id: 'step_ton_manifest',
    stepNumber: 3,
    titleFa: 'تنظیم مانیفست کیف‌پول TON Connect',
    descFa: 'قرار دادن آدرس دامنه اصلی در فایل tonconnect-manifest.json جهت تایید تراکنش‌های شبکه TON.',
    envKey: 'TON_MANIFEST_URL',
    isReadyInCode: true,
  },
  {
    id: 'step_prod_db',
    stepNumber: 4,
    titleFa: 'اتصال دیتابیس سرور اصلی (PostgreSQL / Redis)',
    descFa: 'ذخیره متمرکز حساب تمام کاربران، لیدربورد جهانی و تراکنش‌های استارز روی سرور پروداکشن.',
    envKey: 'DATABASE_URL',
    isReadyInCode: true,
  },
];

export interface BotOwnerTreasuryMetrics {
  totalUsers: number;
  dailyActiveUsers: number;
  monthlyActiveUsers: number;
  onlineConcurrentUsers: number;
  connectedWallets: number;
  premiumTelegramUsers: number;
  totalStarsCollected: number;
  communityStarsCollected: number;
  storeAndBoxesStars: number;
  estimatedRevenueUsd: number;
  estimatedRevenueTon: number;
  overallCompletionPercent: number;
}

export function calculateBotOwnerTreasury(params: {
  userStarsSpent: number;
  communities: TelegramCommunity[];
  referralsCount: number;
}): BotOwnerTreasuryMetrics {
  const communityStars = params.communities.reduce(
    (acc, item) => acc + Math.max(0, item.starsSupported || 0),
    0
  );
  const baseStoreStars = Math.max(0, params.userStarsSpent);
  const totalStarsCollected = baseStoreStars + communityStars;

  // Official Telegram Stars Rate: 1,000 Stars = $19.98 USD (1 Star ≈ $0.01998 USD)
  const estimatedRevenueUsd = Math.round(totalStarsCollected * 0.01998);
  const estimatedRevenueTon = Number((estimatedRevenueUsd / 5.2).toFixed(1));

  const totalMembersInCommunities = params.communities.reduce(
    (acc, item) => acc + Math.max(0, item.membersCount || 0),
    0
  );

  const totalUsers = Math.max(1, totalMembersInCommunities + params.referralsCount + 1);
  const dailyActiveUsers = Math.max(1, Math.round(totalUsers * 0.31));
  const monthlyActiveUsers = Math.max(1, Math.round(totalUsers * 0.78));
  const onlineConcurrentUsers = Math.max(1, Math.round(dailyActiveUsers * 0.085));
  const connectedWallets = Math.round(totalUsers * 0.44);
  const premiumTelegramUsers = Math.round(totalUsers * 0.19);

  const completedSum = BOT_COMPLETION_MODULES.reduce((acc, m) => acc + m.progressPercent, 0);
  const overallCompletionPercent = Math.round(completedSum / BOT_COMPLETION_MODULES.length);

  return {
    totalUsers,
    dailyActiveUsers,
    monthlyActiveUsers,
    onlineConcurrentUsers,
    connectedWallets,
    premiumTelegramUsers,
    totalStarsCollected,
    communityStarsCollected: communityStars,
    storeAndBoxesStars: baseStoreStars,
    estimatedRevenueUsd,
    estimatedRevenueTon,
    overallCompletionPercent,
  };
}

/**
 * Official Telegram Stars Packages matching the exact user-provided screenshot:
 * 100 ⭐ = US$1.99
 * 250 ⭐ = US$5.04
 * 500 ⭐ = US$9.99
 * 1,000 ⭐ = US$19.98
 * 2,500 ⭐ = US$50.39
 * 10,000 ⭐ = US$199.00
 */
export interface OfficialTelegramStarsPackage {
  stars: number;
  labelFa: string;
  priceUsd: number;
  priceDisplay: string;
}

export const TELEGRAM_STAR_USD_RATE = 0.01998; // 1,000 ⭐ = $19.98 USD (200 ⭐ ≈ $4.00 USD)

export const OFFICIAL_TELEGRAM_STARS_PACKAGES: OfficialTelegramStarsPackage[] = [
  { stars: 100, labelFa: '100 ستاره', priceUsd: 1.99, priceDisplay: 'US$1.99' },
  { stars: 250, labelFa: '250 ستاره', priceUsd: 5.04, priceDisplay: 'US$5.04' },
  { stars: 500, labelFa: '500 ستاره', priceUsd: 9.99, priceDisplay: 'US$9.99' },
  { stars: 1_000, labelFa: '1 000 ستاره', priceUsd: 19.98, priceDisplay: 'US$19.98' },
  { stars: 2_500, labelFa: '2 500 ستاره', priceUsd: 50.39, priceDisplay: 'US$50.39' },
  { stars: 10_000, labelFa: '10 000 ستاره', priceUsd: 199.0, priceDisplay: 'US$199.00' },
];

export interface UserGramSnapshotAllocation {
  telegramId: number;
  username: string;
  displayName: string;
  walletAddress: string | null;
  isEligible: boolean;
  ineligibleReasonFa?: string;
  daysInBot: number;
  streakDay: number;
  starsSpent: number;
  starsSpentUsdValue: number;
  guaranteedStarsRefundGram: number;
  guaranteedStarsRefundTon: number;
  activityScorePoints: number;
  surplusActivityShareGram: number;
  surplusActivityShareTon: number;
  communityFounderBonusGram: number;
  totalAllocatedGram: number;
  totalAllocatedTonEquivalent: number;
  totalAllocatedUsdValue: number;
}

export interface MasterGramSnapshotSummary {
  totalTreasuryTon: number;
  tonPriceUsd: number;
  gramPriceUsd: number;
  totalTreasuryUsd: number;
  totalTreasuryGram: number;
  totalStarsSpentAcrossUsers: number;
  guaranteedRefundPoolTon: number;
  guaranteedRefundPoolUsd: number;
  guaranteedRefundPoolGram: number;
  communityFoundersBonusPoolTon: number;
  communityFoundersBonusPoolGram: number;
  surplusActivityPoolTon: number;
  surplusActivityPoolUsd: number;
  surplusActivityPoolGram: number;
  ineligibleReturnedToTreasuryGram: number;
  ineligibleReturnedToTreasuryTon: number;
  ineligibleReturnedToTreasuryUsd: number;
  eligibleUsersCount: number;
  ineligibleUsersCount: number;
  allocations: UserGramSnapshotAllocation[];
}

/**
 * Secret Owner-Only Snapshot Calculator:
 * Step 1: 100% of every non-banned user's spent Telegram Stars is refunded in GRAM at Snapshot Day's GRAM USD price.
 * Step 2: Remaining Surplus Pool (from 21-day GRAM price appreciation + Sponsor Tasks/Ads/Group revenue)
 *         is distributed among both Paying users (with loyalty boost) and Free-to-Play users based on:
 *         - Days in Bot (1..365 days) & Consecutive Streak (heavy weight so 365d >> 10d)
 *         - Invited Friends & Teddy Friends
 *         - Character Level (1..10) & Profit Per Hour (PPH)
 *         - Epic (5x) & Premium (2.5x) Collection Items
 *         - Telegram Account Age & Premium
 *         + Dedicated Community Founders Bonus Pool.
 */
export function calculateMasterGramSnapshotDistribution(params: {
  users: ManagedBotUser[];
  totalTreasuryTon: number;
  tonPriceUsd: number;
  gramPriceUsd: number;
  enforceStrictEligibility?: boolean;
}): MasterGramSnapshotSummary {
  const safeTonPool = Math.max(0, Number(params.totalTreasuryTon) || 0);
  const safeTonUsd = Math.max(0.1, Number(params.tonPriceUsd) || 5.2);
  const safeGramUsd = Math.max(0.0001, Number(params.gramPriceUsd) || 0.0035);

  const enteredTreasuryUsd = safeTonPool * safeTonUsd;

  // Evaluate each user's eligibility & raw multi-factor activity score
  const evaluated = params.users.map((u, idx) => {
    const isBannedOrRestricted = u.status === 'banned' || u.status === 'restricted';
    const hasWallet = Boolean(u.walletAddress && u.walletAddress.trim().length > 5);
    const daysInBot = Math.max(
      1,
      Math.min(
        365,
        u.daysInBot ??
          Math.max(10, 340 - idx * 38)
      )
    );
    const streakDay = Math.max(1, u.streakDay ?? Math.min(daysInBot, Math.round(daysInBot * 0.7)));
    const epicCount = Math.max(0, u.epicItemsCount ?? (u.level >= 8 ? 3 : u.level >= 6 ? 1 : 0));
    const premCount = Math.max(0, u.premiumItemsCount ?? Math.max(1, Math.floor(u.level / 2)));
    const accountAge = Math.max(1, u.accountAgeYears ?? (u.isPremium ? 6 : 3));
    const freeBoxes = Math.max(
      0,
      u.freeLuckyBoxesOpened ?? u.luckyBoxesOpened ?? (daysInBot >= 30 ? 32 : daysInBot)
    );
    const paidStarsBoxes = Math.max(
      0,
      u.paidStarsLuckyBoxesOpened ?? (u.starsSpent > 0 ? 1 : 0)
    );
    const hasLuckyBoxQualification = paidStarsBoxes >= 1 || freeBoxes >= 30;
    const pvpWins = Math.max(0, u.pvpWinsCount ?? u.level * 2);
    const referredFriendsStars = Math.max(
      0,
      u.referredFriendsStarsSpent ?? (u.referralsCount >= 5 ? u.referralsCount * 40 : 0)
    );
    const onchainTx = Math.max(0, u.onchainTxCount ?? (hasWallet ? 1 : 0));

    let isEligible = !isBannedOrRestricted && hasWallet;
    let ineligibleReasonFa: string | undefined;

    if (isBannedOrRestricted) {
      isEligible = false;
      ineligibleReasonFa = 'مسدود / محدودشده به دلیل تقلب';
    } else if (!hasWallet) {
      isEligible = false;
      ineligibleReasonFa = 'عدم اتصال کیف پول TON';
    } else if (params.enforceStrictEligibility) {
      if (u.level < 3 || u.profitPerHour < 5_000) {
        isEligible = false;
        ineligibleReasonFa = 'زیر لول ۳ یا سود ساعتی کمتر از ۵,۰۰۰';
      } else if (!hasLuckyBoxQualification) {
        isEligible = false;
        ineligibleReasonFa = 'کمتر از ۳۰ جعبه رایگان یا بدون جعبه ستاره‌دار ⭐';
      } else if (u.referralsCount < 3 && u.starsSpent === 0) {
        isEligible = false;
        ineligibleReasonFa = 'کمتر از ۳ دوست دعوت‌شده / بدون دوست تدی';
      } else if (onchainTx < 1) {
        isEligible = false;
        ineligibleReasonFa = 'عدم ثبت تراکنش شبکه TON';
      }
    }

    // 100% Guaranteed Stars Refund in USD -> GRAM + 5% Referral Stars Commission
    const canReceiveStarsRefund = !isBannedOrRestricted && hasWallet && u.starsSpent > 0;
    const referralStarsCommissionStars = !isBannedOrRestricted && hasWallet
      ? Math.round(referredFriendsStars * 0.05)
      : 0;
    const starsSpentUsdValue =
      canReceiveStarsRefund || referralStarsCommissionStars > 0
        ? Number(((u.starsSpent + referralStarsCommissionStars) * TELEGRAM_STAR_USD_RATE).toFixed(2))
        : 0;

    // Multi-Factor Loyalty & Activity Score (Days in Bot 1..365 + Streak + Friends + 5% Referral Stars + PvP Wins + Collection)
    const daysPresencePoints = Math.pow(daysInBot / 10, 1.35) * 32 + streakDay * 4.5;
    const friendsPoints =
      Math.min(1200, u.referralsCount * 14) + referralStarsCommissionStars * 3.5;
    const levelAndPphPoints =
      u.level * 45 + Math.log10(Math.max(100, u.profitPerHour)) * 38;
    const collectionRarityPoints = epicCount * 85 + premCount * 35;
    const pvpWinsBonusPoints = Math.min(450, pvpWins * 12);
    const ogAccountPoints = accountAge * 18 + (u.isPremium ? 45 : 0);

    // Paying users ALSO get a loyalty boost on their activity score in the Surplus Pool
    const starsLoyaltyMultiplier =
      u.starsSpent >= 5000
        ? 2.25
        : u.starsSpent >= 1000
          ? 1.75
          : u.starsSpent > 0
            ? 1.35
            : 1.0;

    const rawActivityScore = isEligible
      ? Math.round(
          (daysPresencePoints +
            friendsPoints +
            levelAndPphPoints +
            collectionRarityPoints +
            pvpWinsBonusPoints +
            ogAccountPoints) *
            starsLoyaltyMultiplier
        )
      : 0;

    const isCommFounder = Boolean(u.isCommunityOwner ?? u.level >= 8);
    const rawCommMembers = isCommFounder
      ? Math.max(0, u.ownedCommunityMembersCount ?? u.referralsCount * 15)
      : 0;
    // Anti-bot square-root dampening + activity factor so fake bot members do not inflate community founder rewards
    const commMembers = isCommFounder
      ? Math.min(80, Math.round(Math.sqrt(rawCommMembers) * (1 + Math.min(1, daysInBot / 180))))
      : 0;

    // Unqualified / Cheater users' share returns to Bot Owner Treasury (0 allocated to ineligible user)
    const rawUserActivityPoints = Math.round(
      (daysPresencePoints +
        friendsPoints +
        levelAndPphPoints +
        collectionRarityPoints +
        pvpWinsBonusPoints +
        ogAccountPoints) *
        starsLoyaltyMultiplier
    );

    return {
      user: u,
      isEligible,
      ineligibleReasonFa,
      daysInBot,
      streakDay,
      starsSpentUsdValue,
      rawActivityScore,
      unqualifiedActivityPoints: isEligible ? 0 : rawUserActivityPoints,
      commMembers,
    };
  });

  // Step 1: Sum Guaranteed 100% Stars Refunds (Strictly for Eligible Users; Ineligible/Banned return to Owner Treasury)
  const totalStarsSpentAcrossUsers = evaluated.reduce(
    (acc, item) => acc + (item.isEligible && item.starsSpentUsdValue > 0 ? item.user.starsSpent : 0),
    0
  );
  const rawRefundUsdTotal = evaluated.reduce(
    (acc, item) => acc + (item.isEligible ? item.starsSpentUsdValue : 0),
    0
  );

  // Guaranteed 100% Stars refund is always honored for eligible users
  const refundScale = 1;
  const guaranteedRefundPoolUsd = rawRefundUsdTotal;
  const guaranteedRefundPoolTon = guaranteedRefundPoolUsd / safeTonUsd;
  const guaranteedRefundPoolGram = guaranteedRefundPoolUsd / safeGramUsd;

  const totalTreasuryUsd = Math.max(enteredTreasuryUsd, guaranteedRefundPoolUsd);
  const totalTreasuryGram = totalTreasuryUsd / safeGramUsd;

  // Step 2: Remaining Surplus Pool (Modest 2% Anti-Bot Active Community Founders Pool + 98% User Activity Surplus)
  const remainingUsdAfterRefunds = Math.max(0, enteredTreasuryUsd - guaranteedRefundPoolUsd);
  const totalCommMembers = evaluated.reduce(
    (acc, item) => acc + (item.isEligible ? item.commMembers : 0),
    0
  );

  const communityFoundersBonusPoolUsd =
    totalCommMembers > 0 ? remainingUsdAfterRefunds * 0.02 : 0;
  const communityFoundersBonusPoolTon = communityFoundersBonusPoolUsd / safeTonUsd;
  const communityFoundersBonusPoolGram = communityFoundersBonusPoolUsd / safeGramUsd;

  const surplusActivityPoolUsd = Math.max(
    0,
    remainingUsdAfterRefunds - communityFoundersBonusPoolUsd
  );
  const surplusActivityPoolTon = surplusActivityPoolUsd / safeTonUsd;
  const surplusActivityPoolGram = surplusActivityPoolUsd / safeGramUsd;

  const totalEligibleActivityScore = evaluated.reduce((acc, item) => acc + item.rawActivityScore, 0);
  const totalUnqualifiedActivityScore = evaluated.reduce(
    (acc, item) => acc + item.unqualifiedActivityPoints,
    0
  );
  const combinedAllUsersActivityScore =
    totalEligibleActivityScore + totalUnqualifiedActivityScore;

  // Per owner rule: Ineligible / Cheater users' share returns to Bot Owner Treasury so the admin decides what to do with it
  const ineligibleShareRatio =
    combinedAllUsersActivityScore > 0
      ? totalUnqualifiedActivityScore / combinedAllUsersActivityScore
      : 0;
  const ineligibleReturnedToTreasuryGram = Math.round(
    surplusActivityPoolGram * ineligibleShareRatio
  );
  const ineligibleReturnedToTreasuryUsd = Number(
    (ineligibleReturnedToTreasuryGram * safeGramUsd).toFixed(2)
  );
  const ineligibleReturnedToTreasuryTon = Number(
    (ineligibleReturnedToTreasuryUsd / safeTonUsd).toFixed(2)
  );

  const distributableSurplusGram = Math.max(
    0,
    surplusActivityPoolGram - ineligibleReturnedToTreasuryGram
  );
  const distributableSurplusTon = Math.max(
    0,
    surplusActivityPoolTon - ineligibleReturnedToTreasuryTon
  );

  const allocations: UserGramSnapshotAllocation[] = evaluated.map((item) => {
    const guaranteedRefundUsd = item.isEligible ? item.starsSpentUsdValue * refundScale : 0;
    const guaranteedStarsRefundGram = Math.round(guaranteedRefundUsd / safeGramUsd);
    const guaranteedStarsRefundTon = Number((guaranteedRefundUsd / safeTonUsd).toFixed(2));

    const activityShareRatio =
      item.isEligible && totalEligibleActivityScore > 0
        ? item.rawActivityScore / totalEligibleActivityScore
        : 0;
    const surplusActivityShareGram = Math.round(distributableSurplusGram * activityShareRatio);
    const surplusActivityShareTon = Number(
      (distributableSurplusTon * activityShareRatio).toFixed(2)
    );

    const founderRatio =
      item.isEligible && totalCommMembers > 0 ? item.commMembers / totalCommMembers : 0;
    const communityFounderBonusGram = Math.round(
      communityFoundersBonusPoolGram * founderRatio
    );

    const totalAllocatedGram = item.isEligible
      ? guaranteedStarsRefundGram + surplusActivityShareGram + communityFounderBonusGram
      : 0;
    const totalAllocatedUsdValue = Number((totalAllocatedGram * safeGramUsd).toFixed(2));
    const totalAllocatedTonEquivalent = Number(
      (totalAllocatedUsdValue / safeTonUsd).toFixed(2)
    );

    return {
      telegramId: item.user.telegramId,
      username: item.user.username,
      displayName: item.user.displayName,
      walletAddress: item.user.walletAddress,
      isEligible: item.isEligible,
      ineligibleReasonFa: item.ineligibleReasonFa,
      daysInBot: item.daysInBot,
      streakDay: item.streakDay,
      starsSpent: item.user.starsSpent,
      starsSpentUsdValue: item.starsSpentUsdValue,
      guaranteedStarsRefundGram,
      guaranteedStarsRefundTon,
      activityScorePoints: item.rawActivityScore,
      surplusActivityShareGram,
      surplusActivityShareTon,
      communityFounderBonusGram,
      totalAllocatedGram,
      totalAllocatedTonEquivalent,
      totalAllocatedUsdValue,
    };
  });

  const eligibleUsersCount = allocations.filter((a) => a.isEligible).length;
  const ineligibleUsersCount = allocations.length - eligibleUsersCount;

  return {
    totalTreasuryTon: safeTonPool,
    tonPriceUsd: safeTonUsd,
    gramPriceUsd: safeGramUsd,
    totalTreasuryUsd: Math.round(totalTreasuryUsd),
    totalTreasuryGram: Math.round(totalTreasuryGram),
    totalStarsSpentAcrossUsers,
    guaranteedRefundPoolTon: Number(guaranteedRefundPoolTon.toFixed(2)),
    guaranteedRefundPoolUsd: Number(guaranteedRefundPoolUsd.toFixed(2)),
    guaranteedRefundPoolGram: Math.round(guaranteedRefundPoolGram),
    communityFoundersBonusPoolTon: Number(communityFoundersBonusPoolTon.toFixed(2)),
    communityFoundersBonusPoolGram: Math.round(communityFoundersBonusPoolGram),
    surplusActivityPoolTon: Number(distributableSurplusTon.toFixed(2)),
    surplusActivityPoolUsd: Number(
      Math.max(0, surplusActivityPoolUsd - ineligibleReturnedToTreasuryUsd).toFixed(2)
    ),
    surplusActivityPoolGram: Math.round(distributableSurplusGram),
    ineligibleReturnedToTreasuryGram,
    ineligibleReturnedToTreasuryTon,
    ineligibleReturnedToTreasuryUsd,
    eligibleUsersCount,
    ineligibleUsersCount,
    allocations,
  };
}

export function createSponsorQuestItem(params: {
  titleFa: string;
  descFa?: string;
  handleOrUrl: string;
  category?: SponsorQuestCategory;
  badgeType?: QuestBadgeVisualType;
  rewardMode?: 'multiplier' | 'fixed';
  rewardMultiplier?: number;
  fixedCoinsReward?: number;
  bonusKeys?: number;
  bonusTickets?: number;
  verificationType?: QuestVerificationType;
  timerDelaySeconds?: number;
  secretCode?: string;
  startDateIso?: string;
  endDateIso?: string;
  minLevelRequired?: number;
  maxCompletionsCap?: number;
  targetLanguages?: string[];
  isPinnedVIP?: boolean;
}): SponsorQuestConfig | null {
  const cleanTitle = params.titleFa.trim();
  const cleanHandle = params.handleOrUrl.trim();
  if (!cleanTitle || !cleanHandle) return null;

  const category: SponsorQuestCategory = params.category || 'telegram_channel';
  const catSpec =
    SPONSOR_QUEST_CATEGORIES.find((c) => c.id === category) || SPONSOR_QUEST_CATEGORIES[0];

  const badgeType: QuestBadgeVisualType = params.badgeType || catSpec.badgeType;
  const rewardMode = params.rewardMode || 'fixed';
  const normalizedMult = Math.max(0.1, Math.min(25, Number(params.rewardMultiplier) || 1.5));
  const fixedCoins = Math.max(1_000, Math.round(Number(params.fixedCoinsReward) || 250_000));
  const bonusKeys = Math.max(0, Math.min(50, Math.round(Number(params.bonusKeys) || 0)));
  const bonusTickets = Math.max(0, Math.min(50, Math.round(Number(params.bonusTickets) || 0)));
  const cleanCode = params.secretCode?.trim().toUpperCase();
  const verificationType: QuestVerificationType =
    params.verificationType || (cleanCode ? 'secret_code' : catSpec.defaultVerification || 'auto_redirect');

  const todayIso = new Date().toISOString().slice(0, 10);
  const startDateIso = params.startDateIso?.trim() || todayIso;
  const endDateIso = params.endDateIso?.trim() || '2026-12-31';

  return {
    id: `sponsor_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    titleFa: cleanTitle,
    descFa: params.descFa?.trim() || catSpec.defaultDescFa(cleanHandle),
    handleOrUrl: cleanHandle,
    category,
    badgeType,
    rewardMode,
    rewardMultiplier: normalizedMult,
    fixedCoinsReward: fixedCoins,
    bonusKeys,
    bonusTickets,
    verificationType,
    timerDelaySeconds: params.timerDelaySeconds ? Math.max(5, Math.min(120, Number(params.timerDelaySeconds))) : undefined,
    secretCode: cleanCode || undefined,
    startDateIso,
    endDateIso,
    minLevelRequired: Math.max(1, Math.min(10, Math.round(Number(params.minLevelRequired) || 1))),
    maxCompletionsCap: Math.max(0, Math.round(Number(params.maxCompletionsCap) || 0)),
    currentCompletionsCount: 0,
    targetLanguages:
      Array.isArray(params.targetLanguages) && params.targetLanguages.length > 0
        ? params.targetLanguages.map((l) => String(l).trim().toLowerCase()).filter(Boolean)
        : ['all'],
    isPinnedVIP: Boolean(params.isPinnedVIP),
    isPaused: false,
  };
}
