import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import { LEVEL_SPECS } from '../../../shared/config/gameData';
import {
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
} from '../../../shared/config/traderAvatarsCatalog';
import { AVATAR_FRAMES_CATALOG } from '../../../shared/config/avatarFramesCatalog';
import {
  LanguageCode,
  getTranslation,
  normalizeLanguageCode,
} from '../../../shared/i18n/dictionaries';
import { getGamificationI18n } from '../../../shared/i18n/gamificationI18n';
import { playSoundAndHaptic } from '../../../shared/audio/soundAndHaptics';
import {
  buildUserAuthHeaders,
  isSyntheticGuestTelegramId,
  SYNTHETIC_GUEST_ID_MIN,
} from '../../../shared/lib/tonAndTelegramClientUtils';
import {
  calculateDynamicScaledReward,
  calculateInactivityAssetBurn,
  calculateOfflineMiningReward,
  calculateRebirthMultiplier,
  evaluateCardMaintenanceStatus,
  evaluateCharacterLevelProgression,
  evaluateFlashHappyHourState,
  calculateVaultInsuranceCost,
  evaluateWeeklySyndicateWarState,
  calculateFriendPingReward,
  calculateFriendVaultHeist,
  rollGoldenMeteorReward,
  spinStreakMultiplierWheel,
  evaluateEquippedSynergySetBonus,
  evaluateStakingPosition,
  STAKING_VAULT_PLANS,
  StakingVaultPosition,
} from '../../../shared/lib/economyEngine';

import {
  DEFAULT_LUCKY_BOX_INVENTORY,
  LuckyBoxId,
  LuckyBoxLootItem,
  scaleLuckyBoxLootItemForUser,
} from '../../../shared/lib/luckyBoxEngine';
import { getUtcDateKey } from '../../../shared/lib/daily365CalendarEngine';
import {
  INITIAL_COMMUNITIES_CATALOG,
  LEGACY_MOCK_COMMUNITY_IDS,
  stripLegacyMockCommunities,
  TelegramCommunity,
} from '../../../shared/lib/communitiesEngine';
import {
  BotOwnerConfig,
  BroadcastHistoryItem,
  buildAdminAuthHeaders,
  DEFAULT_BOT_OWNER_CONFIG,
  EducationalVideoItem,
  evaluateShouldTriggerAutoSnapshot,
  getInMemoryAdminToken,
  INITIAL_PROMO_CODES,
  INITIAL_SPONSOR_QUESTS,
  OwnerPromoCode,
  SponsorQuestConfig,
} from '../../../shared/lib/botOwnerEngine';

export type NavTab =
  | 'mining'
  | 'improve'
  | 'city'
  | 'friends'
  | 'quests'
  | 'airdrop'
  | 'leaderboard'
  | 'affiliate'
  | 'profile';
export type MainTab = NavTab;
export type CitySubScreen =
  | 'hub'
  | 'investments'
  | 'pvp'
  | 'hype'
  | 'lucky_box'
  | 'communities'
  | 'riddles'
  | 'wheel'
  | 'skins'
  | 'cheese_drop'
  | 'binary_candle';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'stars' | 'levelup';
}

export interface CustomLevelVisual {
  ratImage?: string;
  bgImage?: string;
  titleFa?: string;
}

export interface CustomStoreSkinItem {
  id: string;
  titleFa: string;
  titleEn?: string;
  tier?: string;
  descFa?: string;
  bonusFa?: string;
  ratImage: string;
  bgImage: string;
  starsPrice?: number;
  priceStars?: number;
  priceCheese?: number;
}

export interface GameState {
  // User Identity & Settings
  telegramId: number;
  clientResetEpoch: number;
  username: string;
  telegramDisplayName: string;
  botStartedAtTimestamp: number;
  isTelegramPremium: boolean;
  lang: LanguageCode;
  initialStartLang: string;
  manualSelectedLang: string | null;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  botNotificationsEnabled: boolean;
  walletAddress: string | null;

  // Core Economy
  balanceCheese: number;
  lifetimeMinedCheese: number;
  lifetimeTappedCheese: number;
  lifetimePassiveCardCheese: number;
  lifetimeSpentCheese: number;
  totalTapsLifetime: number;
  profitPerHour: number;
  characterLevel: number;
  energyCurrent: number;
  energyMax: number;
  energyRegenRate: number;
  tapBonusPower: number;

  // Boosters & Daily Limits (24h UTC Synchronized)
  lastDailyResetDateUtc: string;
  lastFreeDailyBoxClaimDate: string | null;
  freeRefillsRemaining: number;
  turboBoostsRemaining: number;
  turboActiveUntil: number;
  lastActiveTimestamp: number;
  pendingOfflineCheese: number;
  pendingOfflineSeconds: number;
  pendingLevelUpModal: number | null;
  lifetimeBurnedInactivityCheese: number;
  pendingInactivityBurnReport: {
    burnedCheese: number;
    daysOffline: number;
    burnPercent: number;
  } | null;

  // Endless Progression & Retention
  goldenKeys: number;
  wheelTickets: number;
  luckyBoxInventory: Record<LuckyBoxId, number>;
  streakDay: number;
  lastStreakClaimDate: string | null;
  equippedSkin: string;
  ownedSkins: string[];
  equippedBackground: string;
  ownedBackgrounds: string[];
  equippedFrame: string;
  ownedFrames: string[];
  previewLevelOverride: number | null;
  customLevelVisuals: Record<number, CustomLevelVisual>;
  customStoreSkins: CustomStoreSkinItem[];
  morseModeActive: boolean;
  morseWordsCompletedToday: string[];
  morseAttemptsUsedToday: number;
  candlePuzzleSolvedToday: boolean;
  riddleSolvedToday: boolean;
  riddleAttemptsUsedToday: number;
  rebusSolvedToday: boolean;
  rebusAttemptsUsedToday: number;

  // Prestige Rebirth Engine (Endless Loop)
  rebirthCount: number;
  badges: string[];

  // Daily Quests Progress
  tapsToday: number;
  upgradesToday: number;
  pvpBattlesToday: number;
  negotiationXp: number;
  negotiationWins: number;
  negotiationBattlesTotal: number;
  negotiationTotalWonCheese: number;
  claimedTaskIds: string[];

  // Cards Ownership (cardId -> level)
  cardLevels: Record<string, number>;

  // City Investments (date -> fundIds)
  investedFundsToday: string[];

  // Syndicate, Communities & Referrals
  syndicateName: string | null;
  syndicatePool: number;
  syndicateStarVotes: number;
  communitiesList: TelegramCommunity[];
  joinedCommunityId: string | null;
  subscribedChannelHandles: string[];
  referralsCount: number;
  teddyFriendsCount: number;
  unclaimedReferralCheese: number;

  // Telegram Stars Monetization & 365-Day Seasonal Airdrop State
  starsSpentTotal: number;
  starsPurchasesCount: number;
  luckyBoxesOpenedTotal: number;
  freeDailyBoxesOpenedTotal: number;
  paidStarsBoxesOpenedTotal: number;
  referredFriendsStarsSpentTotal: number;
  joinDayOfYear: number;
  accountAgeYears: number;
  accountAgeScanned: boolean;
  onchainCheckinsCount: number;
  lastOnchainCheckinDateUtc?: string | null;
  stakedCheeseLaunchpool: number;
  cexPreclaimExchange: string;
  cexPreclaimUid: string;
  pvpLossShields: number;
  autoBotExpiresAt: number;
  autoBotMaxHours: number;
  syndicateBoosterUntil: number;
  redeemedPromoCodes: string[];

  // 10-Point Octalysis Gamification State
  lastAcademyMaintenanceTimestamp: number;
  flashHappyHourUntil: number;
  lastFlashFlareDateUtc: string | null;
  vaultInsuranceExpiresAt: number;
  syndicateWarScore: number;
  syndicateWarClaimedWeek: number;
  pingedFriendsTimestamps: Record<string, number>;
  heistsUsedToday: number;
  meteorsCaughtLifetime: number;
  lastWheelSpinDateKey: string | null;
  wheelSpinsLifetime: number;
  activeStakingPositions: StakingVaultPosition[];

  // Navigation & UI
  activeTab: NavTab;
  citySubScreen: CitySubScreen;
  pendingLuckyBoxHighlightId: LuckyBoxId | null;
  toasts: ToastNotification[];

  // Multi-Account & Verified Owner State
  isServerVerifiedOwner: boolean;

  // Daily 4-Task Grand Reward & Friends Notification Red Dot
  lastGrandDailyBonusClaimDate: string | null;
  hasUnreadFriendsActivity: boolean;
  lastSeenReferralsSignature: string;

  // Master Bot Owner Panel State
  botOwnerConfig: BotOwnerConfig;
  customSponsorQuests: SponsorQuestConfig[];
  educationalVideos: EducationalVideoItem[];
  ownerBroadcastHistory: BroadcastHistoryItem[];

  // Actions
  setTab: (tab: NavTab) => void;
  setCitySubScreen: (sub: CitySubScreen) => void;
  setPendingLuckyBoxHighlightId: (boxId: LuckyBoxId | null) => void;
  switchActiveTelegramAccount: (params: {
    telegramId: number;
    serverResetEpoch?: number;
    username?: string;
    displayName?: string;
    isPremium?: boolean;
    accountAgeYears?: number;
    langCode?: string;
    isOwner?: boolean;
    cloudState?: Record<string, unknown> | null;
    storedProfile?: {
      level?: number;
      balanceCoins?: number;
      lifetimeMinedCoins?: number;
      profitPerHour?: number;
      starsSpent?: number;
      walletAddress?: string | null;
      referralsCount?: number;
      streakDay?: number;
    } | null;
  }) => void;
  enforceServerResetEpoch: (serverEpoch: number) => boolean;
  claimGrandDailyBonus: () => { coins: number; keys: number; luckyBoxAwarded: boolean } | null;
  syncReferralsFromServer: (
    referrals: Array<{
      id: string;
      level?: number;
      unclaimedBonus?: number;
      isTeddyFriend?: boolean;
    }>
  ) => void;
  markFriendsTabViewed: () => void;
  ownerSaveEducationalVideos: (videos: EducationalVideoItem[]) => void;
  setPreviewLevelOverride: (lvl: number | null) => void;
  setCustomLevelVisual: (level: number, visual: CustomLevelVisual) => void;
  resetCustomLevelVisual: (level: number) => void;
  addCustomStoreSkin: (skin: Omit<CustomStoreSkinItem, 'id'>) => string;
  removeCustomStoreSkin: (id: string) => void;
  buyOrEquipCustomStoreSkin: (id: string) => void;
  toggleMorseMode: () => void;
  setLang: (lang: LanguageCode) => void;
  syncLanguageOnTelegramStart: (startLangCode?: string) => void;
  selectMenuLanguagePlaceholder: (langCode: string) => void;
  updateTelegramProfileIdentity: (params: {
    telegramDisplayName?: string;
    username?: string;
    telegramId?: number;
  }) => void;
  toggleSound: () => void;
  toggleHaptics: () => void;
  toggleBotNotifications: () => void;
  connectWallet: (addr: string | null) => void;
  addToast: (title: string, message: string, type?: ToastNotification['type']) => void;
  dismissToast: (id: string) => void;
  dismissOfflineModal: (doubleWithStars?: boolean) => void;
  openOfflineBonusModal: () => void;
  dismissLevelUpModal: () => void;
  dismissInactivityBurnModal: () => void;

  // Gameplay Actions
  syncDaily24HourReset: () => void;
  tapRat: () => { added: number; isTurbo: boolean } | null;
  tickPassiveIncome: () => void;
  evaluateOfflineEarningsOnBoot: () => void;
  upgradeCardWithQuiz: (
    cardId: string,
    cost: number,
    pphAdded: number,
    bonusCheese?: number
  ) => boolean;
  useFreeRefill: () => boolean;
  activateTurbo: () => boolean;
  upgradeMultitap: (cost: number) => boolean;
  upgradeEnergyCap: (cost: number) => boolean;
  claimMorseReward: (word: string, rewardCheese: number, rewardKeys: number) => boolean;
  recordMorseFailedAttempt: () => { attemptsUsed: number; remaining: number; exhausted: boolean };
  solveCandlePuzzle: (rewardCheese: number) => boolean;
  investInDailyFund: (fundId: string, amount: number, roiPercent: number) => { netDelta: number } | null;
  playPvPBattle: (bet: number, won: boolean) => { delta: number; shieldUsed: boolean };
  settleNegotiationBattle: (
    deltaCheese: number,
    won: boolean,
    xpGained: number,
    shieldConsumed: boolean
  ) => void;
  submitHypeVideo: (viewsEstimate: number) => number;
  solveRiddle: (reward: number) => boolean;
  recordRiddleFailedAttempt: () => { attemptsUsed: number; remaining: number; exhausted: boolean };
  solveRebus: (reward: number) => boolean;
  recordRebusFailedAttempt: () => { attemptsUsed: number; remaining: number; exhausted: boolean };
  spinLuckyWheel: () => { label_fa: string; label_en: string; cheese: number; keys: number } | null;
  buyLuckyBoxPack: (boxId: LuckyBoxId, quantity: 1 | 5 | 10, starsCost: number) => Promise<boolean>;
  openLuckyBoxAndApplyReward: (boxId: LuckyBoxId, item: LuckyBoxLootItem, fallbackStarCost: number) => boolean;
  buyOrEquipSkin: (skinId: string, priceCheese: number, priceKeys: number) => boolean;
  equipSkin: (skinId: string) => void;
  equipBackground: (bgId: string) => void;
  equipFrame: (frameId: string) => void;
  claimTaskReward: (
    taskId: string,
    rewardCheese: number,
    rewardKeys: number,
    rewardTickets?: number
  ) => boolean;
  claimDailyStreak: () => number;
  claimReferralCommission: () => number;
  applyServerReferralClaim: (claimedCoins: number) => void;
  joinOrCreateSyndicate: (name: string) => void;
  markChannelSubscribed: (channelUsername: string) => void;
  joinCommunityAfterChannelVerify: (communityId: string) => boolean;
  leaveCommunity: () => void;
  registerTelegramChannelCommunity: (params: {
    channelName: string;
    channelUsername: string;
    channelUrl: string;
    avatarUrl: string;
    descriptionFa: string;
    isFounderHidden: boolean;
    membersCount?: number;
  }) => string;
  updateCommunityFounderSettings: (
    communityId: string,
    params: {
      name?: string;
      descriptionFa?: string;
      avatarUrl?: string;
      isFounderHidden?: boolean;
    }
  ) => void;
  supportCommunityWithStars: (
    communityId: string,
    starsCost: number,
    scoreAdded: number,
    rewardKeys: number,
    rewardShields: number
  ) => void;
  triggerPrestigeRebirth: () => boolean;

  // Stars & Airdrop Actions
  buyWithTelegramStars: (
    sku: string,
    starsCost: number,
    rewards: {
      cheese?: number;
      keys?: number;
      tickets?: number;
      shields?: number;
      botHours?: number;
      syndicateHours?: number;
      skinId?: string;
    }
  ) => Promise<boolean>;
  buyStoreCardWithStars: (productId: string, starsPrice: number) => Promise<boolean>;
  bypassCardQuizWithStars: (
    cardId: string,
    starsCost: number,
    pphAdded: number,
    bonusCheese?: number
  ) => Promise<boolean>;
  recoverUnclaimedStarsOrdersOnBoot: () => Promise<number>;
  voteSyndicateWithStars: (starsAmount: number) => void;
  stakeInLaunchpool: (amountCheese: number) => boolean;
  unstakeFromLaunchpool: () => number;
  saveCexPreclaim: (exchange: string, uid: string) => void;
  performOnchainCheckin: () => number;
  claimAccountAgeReward: () => boolean;
  setSimulatorJoinDay: (day: number) => void;
  setSimulatorStarsSpent: (stars: number) => void;

  // Master Bot Owner Panel Actions
  updateBotOwnerConfig: (patch: Partial<BotOwnerConfig>) => void;
  ownerAddSponsorQuest: (quest: SponsorQuestConfig) => void;
  ownerRemoveSponsorQuest: (questId: string) => void;
  ownerToggleSponsorQuestPause: (questId: string) => void;
  ownerToggleSponsorQuestPin: (questId: string) => void;
  ownerIncrementSponsorQuestCompletion: (questId: string) => void;
  ownerSendBroadcast: (message: string, bonusCoins?: number, bonusKeys?: number) => void;
  ownerAdjustPlayerEconomy: (params: {
    addCheese?: number;
    addPph?: number;
    setLevel?: number;
    addKeys?: number;
    addShields?: number;
    addTickets?: number;
    refillEnergyAndBoosts?: boolean;
  }) => void;
  ownerResetDailyLimits: () => void;
  ownerBoostCommunity: (communityId: string, addStars: number, addMembers: number) => void;
  ownerRemoveCommunity: (communityId: string) => void;
  redeemPromoCode: (rawCode: string) => { ok: boolean; messageFa: string; rewardCoins?: number };

  // 10-Point Octalysis Gamification Actions
  serviceAcademyCardsMaintenance: () => { restoredPercent: number; bonusCheese: number };
  activateFlashHappyHourFlare: () => boolean;
  purchaseVaultInsurance: (durationDays: 3 | 7) => boolean;
  contributeToSyndicateWar: (amountCheese: number) => boolean;
  claimSyndicateWarWeeklyReward: () => boolean;
  pingInactiveFriend: (friendId: string) => { ok: boolean; rewardCheese: number };
  executeFriendVaultHeist: (
    targetId: string,
    protectedByShield?: boolean
  ) => { ok: boolean; stolenCheese: number; summaryFa: string };
  catchGoldenMeteor: () => {
    coinsAwarded: number;
    boxKeysAwarded: number;
    energyRefilled: boolean;
    labelFa: string;
  };
  spinDailyStreakWheel: () => {
    sliceTitleFa: string;
    streakMultiplier: number;
    coinsWon: number;
    boxKeysWon: number;
    freeRefillsWon: number;
  } | null;
  createCheeseStakingVault: (
    planId: 'stake_3d' | 'stake_7d' | 'stake_14d',
    amountCheese: number
  ) => boolean;
  claimCheeseStakingVault: (positionId: string) => number;
}

export const BASE_PERSIST_STORAGE_KEY = 'ratsrace-empire-v1-prod';
export const CLIENT_HARD_RESET_EPOCH = 2;

export function purgeClientGameStorageForReset(): void {
  if (typeof window === 'undefined') return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k) continue;
      if (
        k.startsWith(BASE_PERSIST_STORAGE_KEY) ||
        k.startsWith('ratsrace_stock_') ||
        k.startsWith('jr_hype_zone_submissions') ||
        k.startsWith('ratsrace_pvp_player_id')
      ) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // ignore storage access issues
  }
  try {
    const tg = (
      window as unknown as {
        Telegram?: { WebApp?: { CloudStorage?: { removeItem?: (key: string) => void } } };
      }
    ).Telegram?.WebApp;
    tg?.CloudStorage?.removeItem?.('ratsrace_backup_v1');
  } catch {
    // ignore Telegram CloudStorage errors
  }
}

/**
 * Synchronously resolves the currently open Telegram WebApp user's numeric ID
 * from initDataUnsafe, raw initData, or URL hash/query tgWebAppData BEFORE Zustand hydrates.
 * Prevents Account A's cached state from ever loading when opening the bot in Account B!
 */
export function resolveActiveTelegramUserIdSync(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const tgWebApp = (
      window as unknown as {
        Telegram?: {
          WebApp?: {
            initData?: string;
            initDataUnsafe?: { user?: { id?: number } };
          };
        };
      }
    ).Telegram?.WebApp;

    const directId = tgWebApp?.initDataUnsafe?.user?.id;
    if (typeof directId === 'number' && Number.isFinite(directId) && directId > 0) {
      return Math.floor(directId);
    }

    const parseUserIdFromInitDataStr = (raw: string | null | undefined): number => {
      if (!raw) return 0;
      const params = new URLSearchParams(raw);
      const userJson = params.get('user');
      if (!userJson) return 0;
      const parsed = JSON.parse(userJson) as { id?: number };
      if (typeof parsed?.id === 'number' && Number.isFinite(parsed.id) && parsed.id > 0) {
        return Math.floor(parsed.id);
      }
      return 0;
    };

    const fromInitData = parseUserIdFromInitDataStr(tgWebApp?.initData);
    if (fromInitData > 0) return fromInitData;

    const hashStr = (window.location.hash || '').replace(/^#/, '');
    if (hashStr) {
      const hashParams = new URLSearchParams(hashStr);
      const fromHash = parseUserIdFromInitDataStr(hashParams.get('tgWebAppData'));
      if (fromHash > 0) return fromHash;
    }

    const searchParams = new URLSearchParams(window.location.search || '');
    const fromSearch = parseUserIdFromInitDataStr(searchParams.get('tgWebAppData'));
    if (fromSearch > 0) return fromSearch;
  } catch {
    // Ignore malformed WebApp data
  }
  return 0;
}

let activePersistAccountId: number = resolveActiveTelegramUserIdSync();

export function getAccountScopedStorageKey(baseKey: string, telegramId?: number): string {
  const effectiveId =
    typeof telegramId === 'number' && telegramId > 0 ? Math.floor(telegramId) : activePersistAccountId;
  return effectiveId > 0 ? `${baseKey}::tg_${effectiveId}` : `${baseKey}::guest`;
}

function readAccountScopedRawRecord(name: string, targetUid: number): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const scopedKey = targetUid > 0 ? `${name}::tg_${targetUid}` : `${name}::guest`;
    const scopedRaw = window.localStorage.getItem(scopedKey);
    if (scopedRaw) return scopedRaw;

    // One-time safe migration from legacy single-key storage ONLY if telegramId strictly matches!
    const legacyRaw = window.localStorage.getItem(name);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as { state?: { telegramId?: number } };
      const legacyTid = Number(parsed?.state?.telegramId || 0);
      if (targetUid > 0 && legacyTid === targetUid) {
        window.localStorage.setItem(scopedKey, legacyRaw);
        return legacyRaw;
      }
      if (targetUid === 0 && isSyntheticGuestTelegramId(legacyTid)) {
        window.localStorage.setItem(scopedKey, legacyRaw);
        return legacyRaw;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

const accountScopedStorage: StateStorage = {
  getItem: (name) => {
    const liveUid = resolveActiveTelegramUserIdSync();
    if (liveUid > 0) {
      activePersistAccountId = liveUid;
    }
    return readAccountScopedRawRecord(name, activePersistAccountId);
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      const liveUid = resolveActiveTelegramUserIdSync();
      if (liveUid > 0) {
        activePersistAccountId = liveUid;
      }
      const scopedKey =
        activePersistAccountId > 0
          ? `${name}::tg_${activePersistAccountId}`
          : `${name}::guest`;
      window.localStorage.setItem(scopedKey, value);
    } catch {
      // Ignore storage quota errors
    }
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      const scopedKey =
        activePersistAccountId > 0
          ? `${name}::tg_${activePersistAccountId}`
          : `${name}::guest`;
      window.localStorage.removeItem(scopedKey);
    } catch {
      // Ignore
    }
  },
};

/**
 * Builds a compact, safe JSON snapshot of the user's progress for server-side cloud sync
 * so switching Telegram accounts or devices restores full account progress accurately.
 */
export function sanitizeLegacySkinId(skinId: string | undefined | null): string {
  if (!skinId || skinId === 'epic_golden_armor_mogul') {
    return skinId === 'epic_golden_armor_mogul' ? 'epic_gold_titan' : 'default_rat';
  }
  return skinId;
}

export function sanitizeLegacyBackgroundId(bgId: string | undefined | null): string {
  if (!bgId) return 'bg_lvl1_bronze_vault';
  if (bgId === 'bg_epic_gram_palace') return 'bg_epic_gram_temple';
  return bgId;
}

export function evaluateEquippedCosmeticBonuses(params: {
  equippedSkin: string;
  equippedBackground: string;
  equippedFrame: string;
  customStoreSkins?: Array<{ id: string; tier?: string }>;
}): { tapMultiplier: number; pphMultiplier: number; totalTapPct: number; totalPphPct: number } {
  const skinId = sanitizeLegacySkinId(params.equippedSkin);
  const bgId = sanitizeLegacyBackgroundId(params.equippedBackground);
  let totalTapPct = 0;
  let totalPphPct = 0;

  const skinSpec = TRADER_AVATARS_CATALOG.find((a) => a.id === skinId);
  if (skinSpec) {
    totalTapPct += Math.max(0, Number(skinSpec.tapBonusPct) || 0);
    totalPphPct += Math.max(0, Number(skinSpec.pphBonusPct) || 0);
  } else if (skinId !== 'default_rat') {
    const customSkin = params.customStoreSkins?.find((c) => c.id === skinId);
    if (customSkin) {
      const tier = customSkin.tier || 'epic';
      totalTapPct += tier === 'epic' ? 25 : tier === 'premium' ? 12 : 5;
      totalPphPct += tier === 'epic' ? 35 : tier === 'premium' ? 18 : 8;
    }
  }

  const bgSpec = TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === bgId);
  if (bgSpec) {
    totalPphPct += Math.max(0, Number(bgSpec.pphBonusPct) || 0);
  }

  const frameSpec = AVATAR_FRAMES_CATALOG.find((f) => f.id === params.equippedFrame);
  if (frameSpec) {
    totalTapPct += Math.max(0, Number(frameSpec.tapBonusPct) || 0);
    totalPphPct += Math.max(0, Number(frameSpec.pphBonusPct) || 0);
  }

  return {
    totalTapPct,
    totalPphPct,
    tapMultiplier: 1 + totalTapPct / 100,
    pphMultiplier: 1 + totalPphPct / 100,
  };
}

export function buildCompactCloudStateSnapshot(s: GameState): Record<string, unknown> {
  return {
    telegramId: s.telegramId,
    resetEpoch: s.clientResetEpoch || CLIENT_HARD_RESET_EPOCH,
    lang: s.lang,
    manualSelectedLang: s.manualSelectedLang,
    walletAddress: s.walletAddress,
    balanceCheese: Math.floor(s.balanceCheese),
    lifetimeMinedCheese: Math.floor(s.lifetimeMinedCheese),
    lifetimeTappedCheese: Math.floor(s.lifetimeTappedCheese || 0),
    lifetimePassiveCardCheese: Math.floor(s.lifetimePassiveCardCheese || 0),
    lifetimeSpentCheese: Math.floor(s.lifetimeSpentCheese || 0),
    totalTapsLifetime: Math.floor(s.totalTapsLifetime || 0),
    profitPerHour: Math.floor(s.profitPerHour),
    characterLevel: s.characterLevel,
    energyMax: s.energyMax,
    tapBonusPower: s.tapBonusPower,
    goldenKeys: s.goldenKeys,
    wheelTickets: s.wheelTickets,
    luckyBoxInventory: s.luckyBoxInventory,
    streakDay: s.streakDay,
    lastStreakClaimDate: s.lastStreakClaimDate,
    lastGrandDailyBonusClaimDate: s.lastGrandDailyBonusClaimDate,
    lastFreeDailyBoxClaimDate: s.lastFreeDailyBoxClaimDate,
    equippedSkin: sanitizeLegacySkinId(s.equippedSkin),
    ownedSkins: s.ownedSkins.map((id) => sanitizeLegacySkinId(id)),
    equippedBackground: sanitizeLegacyBackgroundId(s.equippedBackground),
    ownedBackgrounds: s.ownedBackgrounds.map((id) => sanitizeLegacyBackgroundId(id)),
    equippedFrame: s.equippedFrame,
    ownedFrames: s.ownedFrames,
    rebirthCount: s.rebirthCount,
    badges: s.badges,
    negotiationXp: s.negotiationXp,
    negotiationWins: s.negotiationWins,
    negotiationBattlesTotal: s.negotiationBattlesTotal,
    negotiationTotalWonCheese: s.negotiationTotalWonCheese,
    claimedTaskIds: s.claimedTaskIds,
    redeemedPromoCodes: s.redeemedPromoCodes,
    cardLevels: s.cardLevels,
    activeStakingPositions: s.activeStakingPositions,
    vaultInsuranceExpiresAt: s.vaultInsuranceExpiresAt,
    lastAcademyMaintenanceTimestamp: s.lastAcademyMaintenanceTimestamp,
    flashHappyHourUntil: s.flashHappyHourUntil,
    joinedCommunityId: s.joinedCommunityId,
    referralsCount: s.referralsCount,
    teddyFriendsCount: s.teddyFriendsCount,
    unclaimedReferralCheese: s.unclaimedReferralCheese,
    accountAgeScanned: s.accountAgeScanned,
    starsSpentTotal: s.starsSpentTotal,
    starsPurchasesCount: s.starsPurchasesCount,
    luckyBoxesOpenedTotal: s.luckyBoxesOpenedTotal,
    freeDailyBoxesOpenedTotal: s.freeDailyBoxesOpenedTotal,
    paidStarsBoxesOpenedTotal: s.paidStarsBoxesOpenedTotal,
    onchainCheckinsCount: s.onchainCheckinsCount,
    pvpLossShields: s.pvpLossShields,
    autoBotExpiresAt: s.autoBotExpiresAt,
    autoBotMaxHours: s.autoBotMaxHours,
    botStartedAtTimestamp: s.botStartedAtTimestamp,
    updatedAt: Date.now(),
  };
}

function createFreshAccountDataDefaults(telegramId: number) {
  const now = Date.now();
  return {
    telegramId,
    clientResetEpoch: CLIENT_HARD_RESET_EPOCH,
    username: 'RatsRace_Trader',
    telegramDisplayName: 'موش تریدر | RatsRace',
    botStartedAtTimestamp: now,
    isTelegramPremium: false,
    lang: 'fa' as LanguageCode,
    initialStartLang: 'fa',
    manualSelectedLang: null as LanguageCode | null,
    soundEnabled: true,
    hapticsEnabled: true,
    botNotificationsEnabled: true,
    walletAddress: null as string | null,
    balanceCheese: 1000,
    lifetimeMinedCheese: 1000,
    lifetimeTappedCheese: 0,
    lifetimePassiveCardCheese: 0,
    lifetimeSpentCheese: 0,
    totalTapsLifetime: 0,
    profitPerHour: 0,
    characterLevel: 1,
    energyCurrent: 1000,
    energyMax: 1000,
    energyRegenRate: 3,
    tapBonusPower: 0,
    lastDailyResetDateUtc: getUtcDateKey(),
    lastFreeDailyBoxClaimDate: null as string | null,
    lastGrandDailyBonusClaimDate: null as string | null,
    freeRefillsRemaining: 3,
    turboBoostsRemaining: 3,
    turboActiveUntil: 0,
    lastActiveTimestamp: now,
    pendingOfflineCheese: 0,
    pendingOfflineSeconds: 0,
    pendingLevelUpModal: null as number | null,
    lifetimeBurnedInactivityCheese: 0,
    pendingInactivityBurnReport: null,
    goldenKeys: 1,
    wheelTickets: 1,
    luckyBoxInventory: { ...DEFAULT_LUCKY_BOX_INVENTORY },
    streakDay: 1,
    lastStreakClaimDate: null as string | null,
    equippedSkin: 'default_rat',
    ownedSkins: ['default_rat'],
    equippedBackground: 'level_default',
    ownedBackgrounds: ['bg_lvl1_bronze_vault'],
    equippedFrame: 'frame_basic_starter_bronze',
    ownedFrames: ['frame_basic_starter_bronze'],
    previewLevelOverride: null as number | null,
    customLevelVisuals: {},
    customStoreSkins: [],
    morseModeActive: false,
    morseWordsCompletedToday: [],
    morseAttemptsUsedToday: 0,
    candlePuzzleSolvedToday: false,
    riddleSolvedToday: false,
    riddleAttemptsUsedToday: 0,
    rebusSolvedToday: false,
    rebusAttemptsUsedToday: 0,
    rebirthCount: 0,
    badges: ['EARLY_ADOPTER_S1'],
    tapsToday: 0,
    upgradesToday: 0,
    pvpBattlesToday: 0,
    negotiationXp: 0,
    negotiationWins: 0,
    negotiationBattlesTotal: 0,
    negotiationTotalWonCheese: 0,
    claimedTaskIds: [],
    cardLevels: {},
    investedFundsToday: [],
    syndicateName: null as string | null,
    syndicatePool: 0,
    syndicateStarVotes: 0,
    joinedCommunityId: null as string | null,
    subscribedChannelHandles: [],
    referralsCount: 0,
    teddyFriendsCount: 0,
    unclaimedReferralCheese: 0,
    hasUnreadFriendsActivity: false,
    lastSeenReferralsSignature: '',
    starsSpentTotal: 0,
    starsPurchasesCount: 0,
    luckyBoxesOpenedTotal: 0,
    freeDailyBoxesOpenedTotal: 0,
    paidStarsBoxesOpenedTotal: 0,
    referredFriendsStarsSpentTotal: 0,
    accountAgeYears: estimateClientAccountAgeYears(telegramId),
    accountAgeScanned: false,
    onchainCheckinsCount: 0,
    lastOnchainCheckinDateUtc: null as string | null,
    stakedCheeseLaunchpool: 0,
    cexPreclaimExchange: '',
    cexPreclaimUid: '',
    pvpLossShields: 1,
    autoBotExpiresAt: 0,
    autoBotMaxHours: 3,
    syndicateBoosterUntil: 0,
    redeemedPromoCodes: [],
    lastAcademyMaintenanceTimestamp: now - 30 * 3600 * 1000,
    flashHappyHourUntil: 0,
    lastFlashFlareDateUtc: null as string | null,
    vaultInsuranceExpiresAt: 0,
    syndicateWarScore: 0,
    syndicateWarClaimedWeek: 0,
    pingedFriendsTimestamps: {},
    heistsUsedToday: 0,
    meteorsCaughtLifetime: 0,
    lastWheelSpinDateKey: null as string | null,
    wheelSpinsLifetime: 0,
    activeStakingPositions: [],
    isServerVerifiedOwner: false,
  };
}

function createInitialGuestTelegramId(): number {
  const realTgUid = resolveActiveTelegramUserIdSync();
  if (realTgUid > 0) {
    return realTgUid;
  }
  try {
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return SYNTHETIC_GUEST_ID_MIN + (arr[0] % 900_000_000);
    }
  } catch {
    // Fallback below
  }
  return SYNTHETIC_GUEST_ID_MIN + Math.floor(Math.random() * 900_000_000);
}

function estimateClientAccountAgeYears(telegramId: number): number {
  if (!telegramId || isSyntheticGuestTelegramId(telegramId)) return 1;
  if (telegramId < 60_000_000) return 12;
  if (telegramId < 180_000_000) return 10;
  if (telegramId < 450_000_000) return 8;
  if (telegramId < 980_000_000) return 6;
  if (telegramId < 1_800_000_000) return 5;
  if (telegramId < 3_400_000_000) return 4;
  if (telegramId < 5_400_000_000) return 3;
  if (telegramId < 6_800_000_000) return 2;
  return 1;
}

async function runVerifiedTelegramStarsCheckout(params: {
  sku: string;
  starsCost: number;
  telegramId: number;
  rewards?: Record<string, unknown>;
  lang: string;
  onPaid: (meta?: { orderId?: string }) => void;
  onToast: (title: string, message: string, type?: ToastNotification['type']) => void;
}): Promise<boolean> {
  if (typeof window === 'undefined') {
    params.onPaid();
    return true;
  }

  try {
    const resp = await fetch('/api/telegram/create-stars-invoice', {
      method: 'POST',
      headers: buildUserAuthHeaders(),
      body: JSON.stringify({
        sku: params.sku,
        title: `RatsRace VIP (${params.starsCost} ⭐)`,
        description: '100% Refundable in GRAM Airdrop',
        starsAmount: params.starsCost,
        telegramId: params.telegramId,
        rewards: params.rewards || {},
      }),
    });

    const data = (await resp.json().catch(() => null)) as {
      ok?: boolean;
      mode?: string;
      invoiceLink?: string | null;
      orderId?: string;
      errorFa?: string;
    } | null;

    if (!resp.ok || !data?.ok) {
      params.onToast(
        params.lang === 'fa' ? 'خطا در درگاه استارز' : 'Stars Payment Unavailable',
        data?.errorFa ||
          (params.lang === 'fa'
            ? 'لطفاً از داخل مینی‌اپ رسمی تلگرام اقدام کنید.'
            : 'Please open inside official Telegram Mini App.'),
        'error'
      );
      return false;
    }

    // Local dev preview mode (only enabled by server when NODE_ENV !== 'production' and no Bot Token)
    if (data.mode === 'local_preview_instant' && !data.invoiceLink) {
      params.onPaid({ orderId: data.orderId });
      return true;
    }

    const tgWebApp = (
      window as unknown as {
        Telegram?: {
          WebApp?: {
            openInvoice?: (url: string, cb?: (status: string) => void) => void;
          };
        };
      }
    ).Telegram?.WebApp;

    if (data.invoiceLink && typeof tgWebApp?.openInvoice === 'function') {
      return await new Promise<boolean>((resolve) => {
        tgWebApp.openInvoice!(data.invoiceLink!, async (status: string) => {
          if (status === 'paid') {
            let backendPaid = data.mode !== 'live_telegram_xtr';
            let alreadyClaimed = false;
            if (data.orderId) {
              for (let attempt = 0; attempt < 6; attempt++) {
                try {
                  const stResp = await fetch(
                    `/api/telegram/stars-order-status?orderId=${encodeURIComponent(data.orderId)}`,
                    { headers: buildUserAuthHeaders() }
                  );
                  const stJson = (await stResp.json().catch(() => null)) as {
                    paid?: boolean;
                    claimedAt?: number;
                  } | null;
                  if (stJson?.paid) {
                    backendPaid = true;
                    break;
                  }
                } catch {
                  // continue retry
                }
                await new Promise((r) => window.setTimeout(r, 650));
              }
              if (backendPaid && data.mode === 'live_telegram_xtr') {
                try {
                  const claimResp = await fetch('/api/telegram/claim-stars-order', {
                    method: 'POST',
                    headers: buildUserAuthHeaders(),
                    body: JSON.stringify({
                      orderId: data.orderId,
                      telegramId: params.telegramId,
                    }),
                  });
                  const claimJson = (await claimResp.json().catch(() => null)) as {
                    ok?: boolean;
                    alreadyClaimed?: boolean;
                  } | null;
                  if (claimResp.ok && claimJson?.ok) {
                    alreadyClaimed = Boolean(claimJson.alreadyClaimed);
                  }
                } catch {
                  // Server boot recovery will reconcile if client dropped right here
                }
              }
            }
            if (!backendPaid) {
              params.onToast(
                params.lang === 'fa' ? 'در حال تایید پرداخت از سرور...' : 'Payment Verification Pending',
                params.lang === 'fa'
                  ? 'تاییدیه پرداخت استارز هنوز از سرور تلگرام دریافت نشده است.'
                  : 'Telegram Stars receipt was not confirmed by server.',
                'error'
              );
              resolve(false);
              return;
            }
            if (!alreadyClaimed) {
              params.onPaid({ orderId: data.orderId });
            }
            params.onToast(
              params.lang === 'fa' ? '⭐ پرداخت استارز تایید شد!' : '⭐ Stars Payment Confirmed!',
              `+${params.starsCost} ⭐ Verified Airdrop Weight`,
              'stars'
            );
            resolve(true);
          } else if (status === 'cancelled') {
            params.onToast(
              params.lang === 'fa' ? 'پرداخت لغو شد' : 'Payment Cancelled',
              params.lang === 'fa'
                ? 'هیچ ستاره‌ای کسر نشد.'
                : 'No Telegram Stars were charged.',
              'warning'
            );
            resolve(false);
          } else {
            params.onToast(
              params.lang === 'fa' ? 'پرداخت ناموفق بود' : 'Payment Failed',
              status,
              'error'
            );
            resolve(false);
          }
        });
      });
    }

    params.onToast(
      params.lang === 'fa' ? 'نیازمند اپ تلگرام' : 'Telegram App Required',
      params.lang === 'fa'
        ? 'برای پرداخت واقعی Telegram Stars مینی‌اپ را در تلگرام باز کنید.'
        : 'Open RatsRace inside Telegram to pay with Stars.',
      'warning'
    );
    return false;
  } catch {
    params.onToast(
      params.lang === 'fa' ? 'خطای شبکه در پرداخت' : 'Network Error',
      params.lang === 'fa' ? 'لطفاً اتصال اینترنت خود را بررسی کنید.' : 'Please check your connection.',
      'error'
    );
    return false;
  }
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      telegramId: createInitialGuestTelegramId(),
      clientResetEpoch: CLIENT_HARD_RESET_EPOCH,
      username: 'RatsRace_Trader',
      telegramDisplayName: 'موش تریدر | RatsRace',
      botStartedAtTimestamp: Date.now(),
      isTelegramPremium: false,
      lang: 'fa',
      initialStartLang: 'fa',
      manualSelectedLang: null,
      soundEnabled: true,
      hapticsEnabled: true,
      botNotificationsEnabled: true,
      walletAddress: null,

      balanceCheese: 1000,
      lifetimeMinedCheese: 1000,
      lifetimeTappedCheese: 0,
      lifetimePassiveCardCheese: 0,
      lifetimeSpentCheese: 0,
      totalTapsLifetime: 0,
      profitPerHour: 0,
      characterLevel: 1,
      energyCurrent: 1000,
      energyMax: 1000,
      energyRegenRate: 3,
      tapBonusPower: 0,

      lastDailyResetDateUtc: getUtcDateKey(),
      lastFreeDailyBoxClaimDate: null,
      freeRefillsRemaining: 3,
      turboBoostsRemaining: 3,
      turboActiveUntil: 0,
      lastActiveTimestamp: Date.now(),
      pendingOfflineCheese: 0,
      pendingOfflineSeconds: 0,
      pendingLevelUpModal: null,
      lifetimeBurnedInactivityCheese: 0,
      pendingInactivityBurnReport: null,

      goldenKeys: 1,
      wheelTickets: 1,
      luckyBoxInventory: {
        ...DEFAULT_LUCKY_BOX_INVENTORY,
      },
      streakDay: 1,
      lastStreakClaimDate: null,
      equippedSkin: 'default_rat',
      ownedSkins: ['default_rat'],
      equippedBackground: 'level_default',
      ownedBackgrounds: ['bg_lvl1_bronze_vault'],
      equippedFrame: 'frame_basic_starter_bronze',
      ownedFrames: ['frame_basic_starter_bronze'],
      previewLevelOverride: null,
      customLevelVisuals: {},
      customStoreSkins: [],
      morseModeActive: false,
      morseWordsCompletedToday: [],
      morseAttemptsUsedToday: 0,
      candlePuzzleSolvedToday: false,
      riddleSolvedToday: false,
      riddleAttemptsUsedToday: 0,
      rebusSolvedToday: false,
      rebusAttemptsUsedToday: 0,

      rebirthCount: 0,
      badges: ['EARLY_ADOPTER_S1'],

      tapsToday: 0,
      upgradesToday: 0,
      pvpBattlesToday: 0,
      negotiationXp: 0,
      negotiationWins: 0,
      negotiationBattlesTotal: 0,
      negotiationTotalWonCheese: 0,
      claimedTaskIds: [],

      cardLevels: {},

      investedFundsToday: [],

      syndicateName: null,
      syndicatePool: 0,
      syndicateStarVotes: 0,
      communitiesList: INITIAL_COMMUNITIES_CATALOG,
      joinedCommunityId: null,
      subscribedChannelHandles: [],
      referralsCount: 0,
      teddyFriendsCount: 0,
      unclaimedReferralCheese: 0,

      starsSpentTotal: 0,
      starsPurchasesCount: 0,
      luckyBoxesOpenedTotal: 0,
      freeDailyBoxesOpenedTotal: 0,
      paidStarsBoxesOpenedTotal: 0,
      referredFriendsStarsSpentTotal: 0,
      joinDayOfYear: Math.max(
        1,
        Math.min(
          365,
          Math.ceil(
            (Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 1)) / 86_400_000
          )
        )
      ),
      accountAgeYears: 1,
      accountAgeScanned: false,
      onchainCheckinsCount: 0,
      lastOnchainCheckinDateUtc: null,
      stakedCheeseLaunchpool: 0,
      cexPreclaimExchange: '',
      cexPreclaimUid: '',
      pvpLossShields: 1,
      autoBotExpiresAt: 0,
      autoBotMaxHours: 3,
      syndicateBoosterUntil: 0,
      redeemedPromoCodes: [],

      lastAcademyMaintenanceTimestamp: Date.now() - 30 * 3600 * 1000,
      flashHappyHourUntil: 0,
      lastFlashFlareDateUtc: null,
      vaultInsuranceExpiresAt: 0,
      syndicateWarScore: 0,
      syndicateWarClaimedWeek: 0,
      pingedFriendsTimestamps: {},
      heistsUsedToday: 0,
      meteorsCaughtLifetime: 0,
      lastWheelSpinDateKey: null,
      wheelSpinsLifetime: 0,
      activeStakingPositions: [],

      activeTab: 'mining',
      citySubScreen: 'hub',
      pendingLuckyBoxHighlightId: null,
      toasts: [],

      isServerVerifiedOwner: false,
      lastGrandDailyBonusClaimDate: null,
      hasUnreadFriendsActivity: false,
      lastSeenReferralsSignature: '',

      botOwnerConfig: DEFAULT_BOT_OWNER_CONFIG,
      customSponsorQuests: INITIAL_SPONSOR_QUESTS,
      educationalVideos: [],
      ownerBroadcastHistory: [],

      setPendingLuckyBoxHighlightId: (boxId) => set({ pendingLuckyBoxHighlightId: boxId }),

      enforceServerResetEpoch: (serverEpoch) => {
        const cleanEpoch = Math.max(CLIENT_HARD_RESET_EPOCH, Math.floor(Number(serverEpoch) || 0));
        const cur = get();
        if ((cur.clientResetEpoch || 0) >= cleanEpoch) {
          return false;
        }
        purgeClientGameStorageForReset();
        const tid = cur.telegramId || createInitialGuestTelegramId();
        const fresh = createFreshAccountDataDefaults(tid);
        set({
          ...fresh,
          telegramId: tid,
          username: cur.username || `Trader_${tid}`,
          telegramDisplayName: cur.telegramDisplayName || cur.username || 'موش تریدر | RatsRace',
          lang: cur.lang || 'fa',
          initialStartLang: cur.initialStartLang || cur.lang || 'fa',
          manualSelectedLang: cur.manualSelectedLang ?? null,
          isServerVerifiedOwner: cur.isServerVerifiedOwner,
          botOwnerConfig: cur.botOwnerConfig,
          customSponsorQuests: (cur.customSponsorQuests || []).map((q) => ({
            ...q,
            currentCompletionsCount: 0,
            isPaused: false,
          })),
          educationalVideos: cur.educationalVideos,
          clientResetEpoch: cleanEpoch,
        });
        return true;
      },

      switchActiveTelegramAccount: (params) => {
        const targetUid = Math.max(1, Math.floor(Number(params.telegramId) || 0));
        if (!targetUid) return;

        const cur = get();
        const isAccountSwitch = cur.telegramId !== targetUid;
        activePersistAccountId = targetUid;
        const targetEpoch = Math.max(
          CLIENT_HARD_RESET_EPOCH,
          Math.floor(Number(params.serverResetEpoch) || 0)
        );

        // Load account-specific localStorage state if switching accounts
        let localAccountState: Partial<GameState> | null = null;
        if (isAccountSwitch) {
          const raw = readAccountScopedRawRecord(BASE_PERSIST_STORAGE_KEY, targetUid);
          if (raw) {
            try {
              const parsed = JSON.parse(raw) as { state?: Partial<GameState>; version?: number };
              const bucketEpoch = Number(parsed?.state?.clientResetEpoch || 0);
              if (
                parsed?.state &&
                Number(parsed.state.telegramId) === targetUid &&
                (parsed.version || 0) >= 4 &&
                bucketEpoch >= targetEpoch
              ) {
                localAccountState = parsed.state;
              } else {
                purgeClientGameStorageForReset();
              }
            } catch {
              // ignore corrupt bucket
            }
          }
        } else if ((cur.clientResetEpoch || 0) >= targetEpoch) {
          localAccountState = cur;
        } else {
          purgeClientGameStorageForReset();
        }

        const freshBase = createFreshAccountDataDefaults(targetUid);
        const rawCloud =
          params.cloudState && typeof params.cloudState === 'object' ? params.cloudState : null;
        const cloudEpoch = Number((rawCloud as { resetEpoch?: unknown } | null)?.resetEpoch || 0);
        const cloud =
          rawCloud && (cloudEpoch === 0 || cloudEpoch >= targetEpoch) ? rawCloud : null;
        const localLifetime = Number(localAccountState?.lifetimeMinedCheese || 0);
        const cloudLifetime = Number(cloud?.lifetimeMinedCheese || 0);
        const storedProfile = params.storedProfile;

        // Start from fresh defaults for the switched account, overlay local bucket, then cloud if richer
        let merged: Record<string, unknown> = {
          ...freshBase,
          ...(localAccountState || {}),
        };

        if (cloud && (!localAccountState || cloudLifetime > localLifetime)) {
          merged = {
            ...merged,
            ...cloud,
          };
        } else if (storedProfile && !localAccountState && (storedProfile.lifetimeMinedCoins || 0) > 1000) {
          merged = {
            ...merged,
            characterLevel: Math.max(1, Math.min(10, Number(storedProfile.level) || 1)),
            balanceCheese: Math.max(1000, Number(storedProfile.balanceCoins) || 1000),
            lifetimeMinedCheese: Math.max(1000, Number(storedProfile.lifetimeMinedCoins) || 1000),
            profitPerHour: Math.max(0, Number(storedProfile.profitPerHour) || 0),
            starsSpentTotal: Math.max(0, Number(storedProfile.starsSpent) || 0),
            walletAddress: storedProfile.walletAddress || null,
            referralsCount: Math.max(0, Number(storedProfile.referralsCount) || 0),
            streakDay: Math.max(1, Number(storedProfile.streakDay) || 1),
          };
        }

        const effectiveLang =
          (merged.manualSelectedLang as LanguageCode | null) ||
          normalizeLanguageCode(params.langCode || (merged.lang as string) || 'fa', 'fa');

        // Re-verify Lucky Box inventory safety on account switch
        const starsBought =
          Number(merged.starsPurchasesCount || 0) > 0 && Number(merged.starsSpentTotal || 0) > 0;
        const rawMergedInv = (merged.luckyBoxInventory as Record<string, number> | undefined) || {};
        const earnedGrandDaily = merged.lastGrandDailyBonusClaimDate
          ? Math.min(5, Math.max(0, Number(rawMergedInv.daily) || 0))
          : 0;
        const safeInventory = starsBought
          ? {
              ...DEFAULT_LUCKY_BOX_INVENTORY,
              ...rawMergedInv,
            }
          : {
              ...DEFAULT_LUCKY_BOX_INVENTORY,
              free_daily: merged.lastFreeDailyBoxClaimDate === getUtcDateKey() ? 0 : 1,
              daily: earnedGrandDaily,
            };
        const sanitizedOwnedSkins = Array.isArray(merged.ownedSkins)
          ? (merged.ownedSkins as string[]).map((id) => sanitizeLegacySkinId(id))
          : cur.ownedSkins;
        const sanitizedOwnedBgs = Array.isArray(merged.ownedBackgrounds)
          ? (merged.ownedBackgrounds as string[]).map((id) => sanitizeLegacyBackgroundId(id))
          : cur.ownedBackgrounds;

        set({
          ...(merged as Partial<GameState>),
          clientResetEpoch: targetEpoch,
          equippedSkin: sanitizeLegacySkinId(merged.equippedSkin as string | undefined),
          ownedSkins: sanitizedOwnedSkins,
          equippedBackground: sanitizeLegacyBackgroundId(merged.equippedBackground as string | undefined),
          ownedBackgrounds: sanitizedOwnedBgs,
          telegramId: targetUid,
          username: params.username?.trim() || (merged.username as string) || `Trader_${targetUid}`,
          telegramDisplayName:
            params.displayName?.trim() ||
            (merged.telegramDisplayName as string) ||
            params.username?.trim() ||
            `Trader ${targetUid}`,
          isTelegramPremium: Boolean(params.isPremium),
          accountAgeYears: Math.max(
            1,
            params.accountAgeYears || estimateClientAccountAgeYears(targetUid)
          ),
          lang: effectiveLang,
          isServerVerifiedOwner: Boolean(params.isOwner),
          luckyBoxInventory: safeInventory,
          communitiesList: cur.communitiesList,
          botOwnerConfig: cur.botOwnerConfig,
          customSponsorQuests: cur.customSponsorQuests,
          educationalVideos: cur.educationalVideos,
          pendingOfflineCheese: isAccountSwitch ? 0 : cur.pendingOfflineCheese,
          pendingLevelUpModal: null,
        });
      },

      claimGrandDailyBonus: () => {
        const s = get();
        const today = getUtcDateKey();
        if (s.lastGrandDailyBonusClaimDate === today) return null;

        const dailyRewardDone = s.lastStreakClaimDate === today;
        const morseDone = (s.morseWordsCompletedToday?.length || 0) > 0;
        const riddleDone = Boolean(s.riddleSolvedToday);
        const chartDone = Boolean(s.rebusSolvedToday);

        if (!dailyRewardDone || !morseDone || !riddleDone || !chartDone) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return null;
        }

        const coins = calculateDynamicScaledReward({
          multiplier: 2.25,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: {
            cardLevels: s.cardLevels,
            streakDay: s.streakDay,
            completedQuestsCount: s.claimedTaskIds?.length || 0,
            negotiationBattlesTotal: s.negotiationBattlesTotal,
            referralsCount: s.referralsCount,
            totalTapsLifetime: s.totalTapsLifetime,
            luckyBoxesOpenedTotal: s.luckyBoxesOpenedTotal,
          },
          minFloor: 25_000,
        });

        const currentDailyBoxes = s.luckyBoxInventory?.daily ?? 0;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          lastGrandDailyBonusClaimDate: today,
          balanceCheese: s.balanceCheese + coins,
          lifetimeMinedCheese: s.lifetimeMinedCheese + coins,
          goldenKeys: s.goldenKeys + 1,
          luckyBoxInventory: {
            ...DEFAULT_LUCKY_BOX_INVENTORY,
            ...(s.luckyBoxInventory || {}),
            daily: currentDailyBoxes + 1,
          },
        });
        return { coins, keys: 1, luckyBoxAwarded: true };
      },

      syncReferralsFromServer: (referrals) => {
        if (!Array.isArray(referrals)) return;
        const s = get();
        const realAndTeddyCount = referrals.length;
        const totalUnclaimed = referrals.reduce(
          (sum, r) => sum + Math.max(0, Math.floor(Number(r.unclaimedBonus) || 0)),
          0
        );
        const signature = referrals
          .map((r) => `${r.id}:${Number(r.level) || 1}:${Math.floor(Number(r.unclaimedBonus) || 0)}`)
          .sort()
          .join('|');

        const changed =
          signature.length > 0 &&
          signature !== (s.lastSeenReferralsSignature || '') &&
          s.activeTab !== 'friends';

        const nextUnread =
          s.activeTab === 'friends'
            ? false
            : Boolean(s.hasUnreadFriendsActivity || changed || totalUnclaimed > 0);

        set({
          referralsCount: Math.max(s.referralsCount || 0, realAndTeddyCount),
          unclaimedReferralCheese: totalUnclaimed,
          hasUnreadFriendsActivity: nextUnread,
          ...(s.activeTab === 'friends' ? { lastSeenReferralsSignature: signature } : {}),
        });
      },

      markFriendsTabViewed: () => {
        const s = get();
        if (s.hasUnreadFriendsActivity) {
          set({ hasUnreadFriendsActivity: false });
        }
      },

      ownerSaveEducationalVideos: (videos) => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({ educationalVideos: videos });
        if (typeof window !== 'undefined') {
          fetch('/api/owner/app-config', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ educationalVideos: videos }),
          }).catch(() => {});
        }
      },

      setTab: (tab) => {
        const s = get();
        const phase = s.botOwnerConfig?.airdropPhase || 'mining';
        if (phase !== 'mining' && tab !== 'airdrop') {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          set({ activeTab: 'airdrop', citySubScreen: 'hub' });
          return;
        }
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({ activeTab: tab, citySubScreen: 'hub' });
      },

      setCitySubScreen: (sub) => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({ citySubScreen: sub });
      },

      setPreviewLevelOverride: (lvl) => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({ previewLevelOverride: lvl });
      },

      setCustomLevelVisual: (level, visual) => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          customLevelVisuals: {
            ...s.customLevelVisuals,
            [level]: {
              ...(s.customLevelVisuals[level] || {}),
              ...visual,
            },
          },
          previewLevelOverride: level,
        });
      },

      resetCustomLevelVisual: (level) => {
        const s = get();
        const next = { ...s.customLevelVisuals };
        delete next[level];
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({ customLevelVisuals: next });
      },

      addCustomStoreSkin: (skin) => {
        const s = get();
        const id = `custom_skin_${Date.now()}`;
        const starsVal = skin.starsPrice ?? skin.priceStars ?? 0;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          customStoreSkins: [
            ...s.customStoreSkins,
            {
              ...skin,
              id,
              tier: skin.tier || 'epic',
              titleEn: skin.titleEn || skin.titleFa,
              starsPrice: starsVal,
              priceStars: starsVal,
            },
          ],
          ownedSkins: s.ownedSkins.includes(id) ? s.ownedSkins : [...s.ownedSkins, id],
        });
        return id;
      },

      removeCustomStoreSkin: (id) => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          customStoreSkins: s.customStoreSkins.filter((item) => item.id !== id),
          equippedSkin: s.equippedSkin === id ? 'default_rat' : s.equippedSkin,
        });
      },

      buyOrEquipCustomStoreSkin: (id) => {
        const s = get();
        const found = s.customStoreSkins.find((item) => item.id === id);
        if (!found) return;
        if (s.ownedSkins.includes(id)) {
          playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
          set({ equippedSkin: id, previewLevelOverride: null });
          return;
        }
        const cost = Math.max(1, found.starsPrice || found.priceStars || 100);
        void runVerifiedTelegramStarsCheckout({
          sku: `custom_skin_${id}`,
          starsCost: cost,
          telegramId: s.telegramId,
          rewards: { skinId: id },
          lang: s.lang,
          onToast: (tTitle, tMsg, tType) => get().addToast(tTitle, tMsg, tType),
          onPaid: () => {
            const cur = get();
            playSoundAndHaptic('levelup', cur.soundEnabled, cur.hapticsEnabled);
            set({
              starsSpentTotal: cur.starsSpentTotal + cost,
              starsPurchasesCount: cur.starsPurchasesCount + 1,
              ownedSkins: cur.ownedSkins.includes(id) ? cur.ownedSkins : [...cur.ownedSkins, id],
              equippedSkin: id,
              previewLevelOverride: null,
            });
          },
        });
      },

      toggleMorseMode: () => {
        const s = get();
        playSoundAndHaptic('morse_dash', s.soundEnabled, s.hapticsEnabled);
        set({ morseModeActive: !s.morseModeActive, activeTab: 'mining' });
      },

      setLang: (lang) => {
        const resolved = normalizeLanguageCode(lang, 'fa');
        set({ lang: resolved, manualSelectedLang: resolved });
      },

      // Rule: On first /start, use the /start language. If the user later manually selects a language in the menu,
      // manualSelectedLang has higher priority ("قدرت بیشتری داره") and overrides future /start language codes.
      syncLanguageOnTelegramStart: (startLangCode) => {
        const s = get();
        const tgUser =
          typeof window !== 'undefined'
            ? (
                window as unknown as {
                  Telegram?: {
                    WebApp?: {
                      initDataUnsafe?: {
                        user?: {
                          id?: number;
                          username?: string;
                          first_name?: string;
                          last_name?: string;
                          language_code?: string;
                          is_premium?: boolean;
                        };
                      };
                    };
                  };
                }
              ).Telegram?.WebApp?.initDataUnsafe?.user
            : undefined;

        const tgUserLang = startLangCode || tgUser?.language_code || s.initialStartLang || 'fa';
        const resolvedInitial = s.initialStartLang || tgUserLang;
        const effectiveCode = s.manualSelectedLang || resolvedInitial;
        const resolvedLang = normalizeLanguageCode(effectiveCode, 'fa');

        const fullDisplayName = tgUser
          ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ').trim()
          : '';

        // CRITICAL MULTI-ACCOUNT GUARD: if Telegram WebApp reports a DIFFERENT real user ID
        // than what is currently loaded in Zustand, switch account buckets cleanly instead of stamping ID!
        if (tgUser?.id && Number(tgUser.id) > 0 && Number(tgUser.id) !== s.telegramId) {
          get().switchActiveTelegramAccount({
            telegramId: Number(tgUser.id),
            username: tgUser.username,
            displayName: fullDisplayName,
            isPremium: Boolean(tgUser.is_premium),
            langCode: tgUserLang,
          });
          return;
        }

        const effectiveTid = tgUser?.id || s.telegramId || createInitialGuestTelegramId();
        const realAgeYears = estimateClientAccountAgeYears(effectiveTid);

        set({
          initialStartLang: resolvedInitial,
          lang: resolvedLang,
          telegramId: effectiveTid,
          username: tgUser?.username || s.username || 'RatsRace_Trader',
          telegramDisplayName: fullDisplayName || s.telegramDisplayName || 'موش تریدر | RatsRace',
          isTelegramPremium: Boolean(tgUser?.is_premium ?? s.isTelegramPremium),
          accountAgeYears: Math.max(s.accountAgeYears || 1, realAgeYears),
          botStartedAtTimestamp: s.botStartedAtTimestamp || Date.now(),
        });
      },

      selectMenuLanguagePlaceholder: (langCode) => {
        const s = get();
        const resolved = normalizeLanguageCode(langCode, 'fa');
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({ lang: resolved, manualSelectedLang: resolved });
        const t = getTranslation(resolved);
        get().addToast(t.menu_lang_switched_toast, resolved.toUpperCase(), 'success');
      },

      updateTelegramProfileIdentity: (params) => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          telegramDisplayName:
            params.telegramDisplayName !== undefined
              ? params.telegramDisplayName.trim() || s.telegramDisplayName
              : s.telegramDisplayName,
          username:
            params.username !== undefined
              ? params.username.replace(/^@/, '').trim() || s.username
              : s.username,
          telegramId:
            params.telegramId !== undefined && params.telegramId > 0
              ? Math.floor(params.telegramId)
              : s.telegramId,
        });
      },

      toggleSound: () =>
        set((s) => {
          const next = !s.soundEnabled;
          if (next) {
            playSoundAndHaptic('success', true, s.hapticsEnabled);
          }
          return { soundEnabled: next };
        }),
      toggleHaptics: () =>
        set((s) => {
          const next = !s.hapticsEnabled;
          if (next && typeof navigator !== 'undefined' && navigator.vibrate) {
            try {
              navigator.vibrate(35);
            } catch {
              // ignore
            }
          }
          return { hapticsEnabled: next };
        }),
      toggleBotNotifications: () => {
        const s = get();
        const next = !s.botNotificationsEnabled;
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({ botNotificationsEnabled: next });
        if (typeof window !== 'undefined' && s.telegramId) {
          fetch('/api/users/notifications-preference', {
            method: 'POST',
            headers: buildUserAuthHeaders(),
            body: JSON.stringify({
              telegramId: s.telegramId,
              enabled: next,
            }),
          }).catch(() => {});
        }
      },
      connectWallet: (addr) => {
        const s = get();
        const phase = s.botOwnerConfig?.airdropPhase || 'mining';
        if (phase !== 'mining') {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          get().addToast(
            s.lang === 'fa' ? 'تغییر کیف پول قفل است 🔒' : 'Wallet Locked 🔒',
            s.lang === 'fa'
              ? 'در فاز اسنپ‌شات و پایان بازی امکان تغییر یا حذف کیف‌پول وجود ندارد.'
              : 'Wallet changes are locked during Snapshot / Claim phase.',
            'error'
          );
          return;
        }
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({ walletAddress: addr });
        if (addr) {
          get().addToast(
            s.lang === 'fa' ? 'کیف پول متصل شد' : 'Wallet Connected',
            addr,
            'success'
          );
        } else {
          get().addToast(
            s.lang === 'fa' ? 'اتصال کیف پول قطع شد' : 'Wallet Disconnected',
            '',
            'warning'
          );
        }
      },

      addToast: (title, message, type = 'success') => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { id, title, message, type }],
        }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 3800);
      },

      dismissToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },

      dismissOfflineModal: (doubleWithStars = false) => {
        const s = get();
        if (s.pendingOfflineCheese <= 0) {
          set({ pendingOfflineCheese: 0, pendingOfflineSeconds: 0 });
          return;
        }
        const baseOffline = s.pendingOfflineCheese;

        const streamCoinsToVault = (totalBonus: number) => {
          playSoundAndHaptic('coin_collect', get().soundEnabled, get().hapticsEnabled);
          set({
            pendingOfflineCheese: 0,
            pendingOfflineSeconds: 0,
            lastActiveTimestamp: Date.now(),
          });

          const steps = 16;
          let accumulated = 0;
          for (let i = 1; i <= steps; i++) {
            window.setTimeout(() => {
              const targetSoFar = Math.round((totalBonus * i) / steps);
              const delta = targetSoFar - accumulated;
              accumulated = targetSoFar;
              if (delta > 0) {
                const cur = get();
                if (i % 4 === 0) {
                  playSoundAndHaptic('tap', cur.soundEnabled, cur.hapticsEnabled);
                }
                set((st) => ({
                  balanceCheese: st.balanceCheese + delta,
                  lifetimeMinedCheese: st.lifetimeMinedCheese + delta,
                  lifetimePassiveCardCheese: (st.lifetimePassiveCardCheese || 0) + delta,
                }));
              }
            }, 220 + i * 45);
          }
        };

        if (doubleWithStars) {
          void runVerifiedTelegramStarsCheckout({
            sku: 'offline_2x_boost',
            starsCost: 50,
            telegramId: s.telegramId,
            rewards: { cheese: baseOffline * 2 },
            lang: s.lang,
            onToast: get().addToast,
            onPaid: () => {
              set((cur) => ({
                starsSpentTotal: cur.starsSpentTotal + 50,
                starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
              }));
              streamCoinsToVault(baseOffline * 2);
            },
          });
          return;
        }

        streamCoinsToVault(baseOffline);
      },

      openOfflineBonusModal: () => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        // Security fix: NEVER synthesize free 3-hour offline coins on header tap!
        if (s.pendingOfflineCheese > 0) return;
        if ((s.botOwnerConfig?.airdropPhase || 'mining') === 'mining') {
          set({ activeTab: 'improve', citySubScreen: 'hub' });
        }
      },

      dismissLevelUpModal: () => {
        set({ pendingLevelUpModal: null });
      },

      dismissInactivityBurnModal: () => {
        set({ pendingInactivityBurnReport: null });
      },

      tapRat: () => {
        const s = get();
        const now = Date.now();
        const isTurbo = now < s.turboActiveUntil;
        const happyHour = evaluateFlashHappyHourState(now, s.flashHappyHourUntil);
        const levelSpec = LEVEL_SPECS.find((l) => l.level === s.characterLevel) || LEVEL_SPECS[0];
        const rebirthMult = calculateRebirthMultiplier(s.rebirthCount);
        const globalEventMult = Math.max(1, s.botOwnerConfig?.globalMiningMultiplier || 1);
        const cosmeticBonus = evaluateEquippedCosmeticBonuses({
          equippedSkin: s.equippedSkin,
          equippedBackground: s.equippedBackground,
          equippedFrame: s.equippedFrame,
          customStoreSkins: s.customStoreSkins,
        });
        const baseTap = Math.round((levelSpec.baseTap + s.tapBonusPower) * rebirthMult);
        const added = Math.max(
          1,
          Math.round(
            (isTurbo ? baseTap * 5 : baseTap) *
              globalEventMult *
              happyHour.tapMultiplier *
              cosmeticBonus.tapMultiplier
          )
        );

        if (!isTurbo && s.energyCurrent < baseTap) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return null;
        }

        const newBalance = s.balanceCheese + added;
        const newLifetime = s.lifetimeMinedCheese + added;
        const newEnergy = isTurbo ? s.energyCurrent : Math.max(0, s.energyCurrent - baseTap);

        const lvlEval = evaluateCharacterLevelProgression({
          currentLevel: s.characterLevel,
          currentEnergyMax: s.energyMax,
          lifetimeMinedCheese: newLifetime,
          profitPerHour: s.profitPerHour,
          cardLevels: s.cardLevels,
          levelSpecs: LEVEL_SPECS,
        });

        if (lvlEval.leveledUp) {
          playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        } else {
          playSoundAndHaptic('tap', s.soundEnabled, s.hapticsEnabled);
        }

        set({
          balanceCheese: newBalance + lvlEval.levelRewardCheese,
          lifetimeMinedCheese: newLifetime,
          lifetimeTappedCheese: (s.lifetimeTappedCheese || 0) + added,
          totalTapsLifetime: (s.totalTapsLifetime || 0) + 1,
          characterLevel: lvlEval.newLevel,
          energyMax: lvlEval.newMaxEnergy,
          energyCurrent: lvlEval.leveledUp ? lvlEval.newMaxEnergy : newEnergy,
          tapsToday: s.tapsToday + 1,
          lastActiveTimestamp: now,
          pendingLevelUpModal: lvlEval.leveledUp ? lvlEval.newLevel : s.pendingLevelUpModal,
        });

        return { added, isTurbo: isTurbo || happyHour.isActive };
      },

      tickPassiveIncome: () => {
        const s = get();
        const now = Date.now();
        const cfg = s.botOwnerConfig || DEFAULT_BOT_OWNER_CONFIG;

        // Auto-reset 24h UTC daily counters right at midnight UTC even if app stays open
        if (s.lastDailyResetDateUtc !== getUtcDateKey()) {
          get().syncDaily24HourReset();
        }

        // If returning from phone sleep / WebView background (>= 60s gap), award offline mining instead of wiping lastActiveTimestamp!
        if (now - (s.lastActiveTimestamp || now) >= 60_000) {
          get().evaluateOfflineEarningsOnBoot();
          return;
        }

        // Auto-transition to Snapshot phase if miningEndDateIso has passed
        if (evaluateShouldTriggerAutoSnapshot(cfg, now)) {
          const nextConfig: BotOwnerConfig = {
            ...cfg,
            airdropPhase: 'snapshot',
          };
          set({
            botOwnerConfig: nextConfig,
            activeTab: 'airdrop',
            citySubScreen: 'hub',
          });
          if (typeof window !== 'undefined' && getInMemoryAdminToken()) {
            fetch('/api/owner/app-config', {
              method: 'POST',
              headers: buildAdminAuthHeaders(),
              body: JSON.stringify({ botOwnerConfig: nextConfig }),
            }).catch(() => {});
          }
          return;
        }

        // When game has ended (snapshot or claim phase), lock activeTab to 'airdrop' and freeze mining
        if (cfg.airdropPhase !== 'mining') {
          if (s.activeTab !== 'airdrop') {
            set({ activeTab: 'airdrop', citySubScreen: 'hub' });
          }
          return;
        }

        const rebirthMult = calculateRebirthMultiplier(s.rebirthCount);
        const syndicateMult = now < s.syndicateBoosterUntil ? 1.2 : 1.0;
        const globalEventMult = Math.max(1, cfg.globalMiningMultiplier || 1);
        const maintStatus = evaluateCardMaintenanceStatus(s.lastAcademyMaintenanceTimestamp, now);
        const warStatus = evaluateWeeklySyndicateWarState(s.syndicateWarScore || 0, 1, now);
        const synergyBonus = evaluateEquippedSynergySetBonus(
          s.equippedSkin,
          s.equippedBackground,
          s.equippedFrame
        );
        const cosmeticBonus = evaluateEquippedCosmeticBonuses({
          equippedSkin: s.equippedSkin,
          equippedBackground: s.equippedBackground,
          equippedFrame: s.equippedFrame,
          customStoreSkins: s.customStoreSkins,
        });
        const passivePerSec =
          (s.profitPerHour / 3600) *
          rebirthMult *
          syndicateMult *
          globalEventMult *
          maintStatus.efficiencyMultiplier *
          warStatus.pphBuffMultiplier *
          synergyBonus.pphMultiplier *
          cosmeticBonus.pphMultiplier;
        const newEnergy = Math.min(s.energyMax, s.energyCurrent + s.energyRegenRate);

        const newLifetime = s.lifetimeMinedCheese + passivePerSec;
        const lvlEval = evaluateCharacterLevelProgression({
          currentLevel: s.characterLevel,
          currentEnergyMax: s.energyMax,
          lifetimeMinedCheese: newLifetime,
          profitPerHour: s.profitPerHour,
          cardLevels: s.cardLevels,
          levelSpecs: LEVEL_SPECS,
        });

        set({
          balanceCheese: s.balanceCheese + passivePerSec + lvlEval.levelRewardCheese,
          lifetimeMinedCheese: newLifetime,
          lifetimePassiveCardCheese: (s.lifetimePassiveCardCheese || 0) + passivePerSec,
          characterLevel: lvlEval.newLevel,
          energyMax: lvlEval.newMaxEnergy,
          energyCurrent: newEnergy,
          lastActiveTimestamp: now,
          pendingLevelUpModal: lvlEval.leveledUp ? lvlEval.newLevel : s.pendingLevelUpModal,
        });
      },

      evaluateOfflineEarningsOnBoot: () => {
        const s = get();
        const now = Date.now();
        const elapsedSeconds = Math.floor((now - (s.lastActiveTimestamp || now)) / 1000);
        const hasVaultProtection =
          now < s.autoBotExpiresAt || now < (s.vaultInsuranceExpiresAt || 0);

        // 1. Evaluate 7-Day Inactivity Asset Burn (5% daily burn starting after 7 days of absence)
        const burnAssess = calculateInactivityAssetBurn(
          s.balanceCheese,
          elapsedSeconds,
          hasVaultProtection
        );
        if (burnAssess.isTriggered && burnAssess.burnedCheese > 0) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          set({
            balanceCheese: burnAssess.remainingBalanceCheese,
            lifetimeBurnedInactivityCheese:
              (s.lifetimeBurnedInactivityCheese || 0) + burnAssess.burnedCheese,
            streakDay: 1,
            lastActiveTimestamp: now,
            pendingInactivityBurnReport: {
              burnedCheese: burnAssess.burnedCheese,
              daysOffline: burnAssess.daysOfflineTotal,
              burnPercent: burnAssess.burnPercent,
            },
          });
          return;
        }

        // 2. Otherwise evaluate standard offline passive mining profit (if away >= 60s)
        const effectiveSeconds = elapsedSeconds >= 60 ? elapsedSeconds : 0;
        if (effectiveSeconds >= 60 && s.profitPerHour > 0) {
          // First 3 hours are always FREE; extra hours (12h / 24h / 72h) apply when bought from the Store
          const maxHours = hasVaultProtection ? Math.max(12, s.autoBotMaxHours || 12) : 3;
          const rebirthMult = calculateRebirthMultiplier(s.rebirthCount);
          const synergyBonus = evaluateEquippedSynergySetBonus(
            s.equippedSkin,
            s.equippedBackground,
            s.equippedFrame
          );
          const cosmeticBonus = evaluateEquippedCosmeticBonuses({
            equippedSkin: s.equippedSkin,
            equippedBackground: s.equippedBackground,
            equippedFrame: s.equippedFrame,
            customStoreSkins: s.customStoreSkins,
          });
          const { earnedCheese, cappedSeconds } = calculateOfflineMiningReward(
            s.profitPerHour,
            effectiveSeconds,
            maxHours,
            rebirthMult * synergyBonus.pphMultiplier * cosmeticBonus.pphMultiplier
          );
          if (earnedCheese > 0) {
            set({
              pendingOfflineCheese: earnedCheese,
              pendingOfflineSeconds: cappedSeconds,
              lastActiveTimestamp: now,
            });
          }
        }
      },

      upgradeCardWithQuiz: (cardId, cost, pphAdded, bonusCheese = 0) => {
        const s = get();
        const happyHour = evaluateFlashHappyHourState(Date.now(), s.flashHappyHourUntil);
        const effectiveCost = Math.max(1, Math.round(cost * happyHour.upgradeCostMultiplier));
        if (s.balanceCheese < effectiveCost) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return false;
        }
        const currentLvl = s.cardLevels[cardId] || 0;
        const nextLvl = currentLvl + 1;
        const nextCardLevels = { ...s.cardLevels, [cardId]: nextLvl };
        const nextPph = s.profitPerHour + pphAdded;
        const nextLifetime = s.lifetimeMinedCheese + bonusCheese;

        const extraEnergy =
          cardId === 'm01_energy' ? 350 : cardId === 'm06_energy_extra' ? 600 : 0;
        const extraTap =
          cardId === 'm02_profit_per_tap' ? 1 : cardId === 'm07_profit_per_tap_extra' ? 2 : 0;
        const extraRegen =
          cardId === 'm03_energy_recovery' ? 1 : cardId === 'm08_energy_recovery_extra' ? 2 : 0;

        const lvlEval = evaluateCharacterLevelProgression({
          currentLevel: s.characterLevel,
          currentEnergyMax: s.energyMax + extraEnergy,
          lifetimeMinedCheese: nextLifetime,
          profitPerHour: nextPph,
          cardLevels: nextCardLevels,
          levelSpecs: LEVEL_SPECS,
        });

        playSoundAndHaptic(
          lvlEval.leveledUp || nextLvl % 5 === 0 ? 'levelup' : 'upgrade',
          s.soundEnabled,
          s.hapticsEnabled
        );

        set({
          balanceCheese: s.balanceCheese - effectiveCost + bonusCheese + lvlEval.levelRewardCheese,
          lifetimeMinedCheese: nextLifetime,
          lifetimeSpentCheese: (s.lifetimeSpentCheese || 0) + effectiveCost,
          profitPerHour: nextPph,
          characterLevel: lvlEval.newLevel,
          energyMax: lvlEval.newMaxEnergy,
          energyCurrent: lvlEval.leveledUp
            ? lvlEval.newMaxEnergy
            : Math.min(lvlEval.newMaxEnergy, s.energyCurrent + extraEnergy),
          tapBonusPower: s.tapBonusPower + extraTap,
          energyRegenRate: s.energyRegenRate + extraRegen,
          upgradesToday: s.upgradesToday + 1,
          cardLevels: nextCardLevels,
          pendingLevelUpModal: lvlEval.leveledUp ? lvlEval.newLevel : s.pendingLevelUpModal,
        });
        return true;
      },

      useFreeRefill: () => {
        const s = get();
        if (s.freeRefillsRemaining <= 0 || s.energyCurrent >= s.energyMax) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          energyCurrent: s.energyMax,
          freeRefillsRemaining: s.freeRefillsRemaining - 1,
        });
        return true;
      },

      activateTurbo: () => {
        const s = get();
        if (s.turboBoostsRemaining <= 0) return false;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          turboBoostsRemaining: s.turboBoostsRemaining - 1,
          turboActiveUntil: Date.now() + 20000,
        });
        return true;
      },

      upgradeMultitap: (cost) => {
        const s = get();
        if (s.balanceCheese < cost) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese - cost,
          lifetimeSpentCheese: (s.lifetimeSpentCheese || 0) + cost,
          tapBonusPower: s.tapBonusPower + 2,
        });
        return true;
      },

      upgradeEnergyCap: (cost) => {
        const s = get();
        if (s.balanceCheese < cost) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese - cost,
          lifetimeSpentCheese: (s.lifetimeSpentCheese || 0) + cost,
          energyMax: s.energyMax + 500,
          energyCurrent: s.energyCurrent + 500,
        });
        return true;
      },

      claimMorseReward: (word, rewardCheese, rewardKeys) => {
        const s = get();
        if (s.morseWordsCompletedToday.includes(word)) return false;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + rewardCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + rewardCheese,
          goldenKeys: s.goldenKeys + rewardKeys,
          morseWordsCompletedToday: [...s.morseWordsCompletedToday, word],
          morseModeActive: false,
        });
        return true;
      },

      recordMorseFailedAttempt: () => {
        const s = get();
        const nextUsed = Math.min(3, (s.morseAttemptsUsedToday || 0) + 1);
        const remaining = Math.max(0, 3 - nextUsed);
        const exhausted = remaining === 0;
        set({
          morseAttemptsUsedToday: nextUsed,
          morseModeActive: exhausted ? false : s.morseModeActive,
        });
        return { attemptsUsed: nextUsed, remaining, exhausted };
      },

      solveCandlePuzzle: (rewardCheese) => {
        const s = get();
        if (s.candlePuzzleSolvedToday) return false;
        const dynamicPuzzleCheese = Math.max(
          rewardCheese,
          calculateDynamicScaledReward({
            multiplier: 0.25,
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot: {
              cardLevels: s.cardLevels,
              streakDay: s.streakDay,
              completedQuestsCount: s.claimedTaskIds?.length || 0,
              negotiationBattlesTotal: s.negotiationBattlesTotal,
              referralsCount: s.referralsCount,
              totalTapsLifetime: s.totalTapsLifetime,
              luckyBoxesOpenedTotal: s.luckyBoxesOpenedTotal,
            },
            minFloor: rewardCheese,
          })
        );
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + dynamicPuzzleCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + dynamicPuzzleCheese,
          goldenKeys: s.goldenKeys + 1,
          candlePuzzleSolvedToday: true,
        });
        return true;
      },

      investInDailyFund: (fundId, amount, roiPercent) => {
        const s = get();
        if (s.investedFundsToday.includes(fundId) || s.balanceCheese < amount) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return null;
        }
        const netDelta = Math.round(amount * (roiPercent / 100));
        const newBal = Math.max(0, s.balanceCheese + netDelta);
        playSoundAndHaptic(netDelta >= 0 ? 'success' : 'error', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: newBal,
          lifetimeMinedCheese: netDelta > 0 ? s.lifetimeMinedCheese + netDelta : s.lifetimeMinedCheese,
          investedFundsToday: [...s.investedFundsToday, fundId],
          goldenKeys: s.investedFundsToday.length === 2 ? s.goldenKeys + 1 : s.goldenKeys,
        });
        return { netDelta };
      },

      playPvPBattle: (bet, won) => {
        const s = get();
        if (s.balanceCheese < bet) return { delta: 0, shieldUsed: false };
        if (!won && s.pvpLossShields > 0) {
          playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
          set({
            pvpLossShields: s.pvpLossShields - 1,
            pvpBattlesToday: s.pvpBattlesToday + 1,
          });
          return { delta: 0, shieldUsed: true };
        }
        const delta = won ? Math.round(bet * 0.9) : -bet;
        playSoundAndHaptic(won ? 'levelup' : 'error', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: Math.max(0, s.balanceCheese + delta),
          lifetimeMinedCheese: won ? s.lifetimeMinedCheese + delta : s.lifetimeMinedCheese,
          pvpBattlesToday: s.pvpBattlesToday + 1,
        });
        return { delta, shieldUsed: false };
      },

      settleNegotiationBattle: (deltaCheese, won, xpGained, shieldConsumed) => {
        const s = get();
        playSoundAndHaptic(won ? 'levelup' : 'error', s.soundEnabled, s.hapticsEnabled);
        const nextBalance = Math.max(0, Math.round(s.balanceCheese + deltaCheese));
        const addedLifetime = deltaCheese > 0 ? Math.round(deltaCheese) : 0;
        const newLifetime = s.lifetimeMinedCheese + addedLifetime;

        const lvlEval = evaluateCharacterLevelProgression({
          currentLevel: s.characterLevel,
          currentEnergyMax: s.energyMax,
          lifetimeMinedCheese: newLifetime,
          profitPerHour: s.profitPerHour,
          cardLevels: s.cardLevels,
          levelSpecs: LEVEL_SPECS,
        });

        set({
          balanceCheese: nextBalance + lvlEval.levelRewardCheese,
          lifetimeMinedCheese: newLifetime,
          characterLevel: lvlEval.newLevel,
          energyMax: lvlEval.newMaxEnergy,
          pendingLevelUpModal: lvlEval.leveledUp ? lvlEval.newLevel : s.pendingLevelUpModal,
          pvpBattlesToday: (s.pvpBattlesToday || 0) + 1,
          negotiationXp: (s.negotiationXp || 120) + Math.max(5, xpGained),
          negotiationWins: won ? (s.negotiationWins || 0) + 1 : s.negotiationWins || 0,
          negotiationBattlesTotal: (s.negotiationBattlesTotal || 0) + 1,
          negotiationTotalWonCheese:
            deltaCheese > 0
              ? (s.negotiationTotalWonCheese || 0) + Math.round(deltaCheese)
              : s.negotiationTotalWonCheese || 0,
          pvpLossShields: shieldConsumed
            ? Math.max(0, (s.pvpLossShields || 0) - 1)
            : s.pvpLossShields,
        });
      },

      submitHypeVideo: (_viewsEstimate) => {
        const s = get();
        // Submitted UGC links enter pending moderator review — never grant unverified instant coins!
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        return 0;
      },

      solveRiddle: (reward) => {
        const s = get();
        if (s.riddleSolvedToday) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + reward,
          lifetimeMinedCheese: s.lifetimeMinedCheese + reward,
          riddleSolvedToday: true,
        });
        return true;
      },

      recordRiddleFailedAttempt: () => {
        const s = get();
        const nextUsed = Math.min(3, (s.riddleAttemptsUsedToday || 0) + 1);
        const remaining = Math.max(0, 3 - nextUsed);
        const exhausted = remaining === 0;
        set({ riddleAttemptsUsedToday: nextUsed });
        return { attemptsUsed: nextUsed, remaining, exhausted };
      },

      solveRebus: (reward) => {
        const s = get();
        if (s.rebusSolvedToday) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + reward,
          lifetimeMinedCheese: s.lifetimeMinedCheese + reward,
          goldenKeys: s.goldenKeys + 1,
          rebusSolvedToday: true,
        });
        return true;
      },

      recordRebusFailedAttempt: () => {
        const s = get();
        const nextUsed = Math.min(1, (s.rebusAttemptsUsedToday || 0) + 1);
        const remaining = Math.max(0, 1 - nextUsed);
        const exhausted = remaining === 0;
        set({ rebusAttemptsUsedToday: nextUsed });
        return { attemptsUsed: nextUsed, remaining, exhausted };
      },

      spinLuckyWheel: () => {
        const s = get();
        if (s.wheelTickets <= 0) return null;
        const snap = {
          cardLevels: s.cardLevels,
          streakDay: s.streakDay,
          completedQuestsCount: s.claimedTaskIds?.length || 0,
          negotiationBattlesTotal: s.negotiationBattlesTotal,
          referralsCount: s.referralsCount,
          totalTapsLifetime: s.totalTapsLifetime,
          luckyBoxesOpenedTotal: s.luckyBoxesOpenedTotal,
        };
        const cSmall = calculateDynamicScaledReward({
          multiplier: 0.2,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 1_500,
        });
        const cMed = calculateDynamicScaledReward({
          multiplier: 0.45,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 3_500,
        });
        const cKeyPlus = calculateDynamicScaledReward({
          multiplier: 0.3,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 2_500,
        });
        const cJackpot = calculateDynamicScaledReward({
          multiplier: 1.2,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 12_000,
        });
        const cVault = calculateDynamicScaledReward({
          multiplier: 0.35,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 3_000,
        });
        const rewards = [
          {
            label_fa: `${cSmall.toLocaleString('en-US')} سکه طلایی`,
            label_en: `${cSmall.toLocaleString('en-US')} Golden Cheese`,
            cheese: cSmall,
            keys: 0,
          },
          {
            label_fa: `${cMed.toLocaleString('en-US')} سکه خالص`,
            label_en: `${cMed.toLocaleString('en-US')} Pure Cheese`,
            cheese: cMed,
            keys: 0,
          },
          {
            label_fa: `۱ کلید طلایی + ${cKeyPlus.toLocaleString('en-US')} سکه`,
            label_en: `1 Golden Key + ${cKeyPlus.toLocaleString('en-US')} Cheese`,
            cheese: cKeyPlus,
            keys: 1,
          },
          {
            label_fa: `جک‌پات ${cJackpot.toLocaleString('en-US')} سکه‌ای!`,
            label_en: `${cJackpot.toLocaleString('en-US')} Cheese Jackpot!`,
            cheese: cJackpot,
            keys: 1,
          },
          {
            label_fa: '۲ کلید طلایی خزانه!',
            label_en: '2 Vault Golden Keys!',
            cheese: cVault,
            keys: 2,
          },
        ];
        const pick = rewards[Math.floor(Math.random() * rewards.length)];
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          wheelTickets: s.wheelTickets - 1,
          balanceCheese: s.balanceCheese + pick.cheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + pick.cheese,
          goldenKeys: s.goldenKeys + pick.keys,
        });
        return pick;
      },

      buyLuckyBoxPack: async (boxId, quantity, starsCost) => {
        const s = get();
        return await runVerifiedTelegramStarsCheckout({
          sku: `luckybox_${boxId}_x${quantity}`,
          starsCost,
          telegramId: s.telegramId,
          rewards: { boxId, quantity },
          lang: s.lang,
          onToast: get().addToast,
          onPaid: () => {
            const cur = get();
            const currentOwned = cur.luckyBoxInventory?.[boxId] ?? 0;
            playSoundAndHaptic('levelup', cur.soundEnabled, cur.hapticsEnabled);
            set({
              starsSpentTotal: cur.starsSpentTotal + starsCost,
              starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
              luckyBoxInventory: {
                ...DEFAULT_LUCKY_BOX_INVENTORY,
                ...(cur.luckyBoxInventory || {}),
                [boxId]: currentOwned + quantity,
              },
            });
          },
        });
      },

      openLuckyBoxAndApplyReward: (boxId, rawItem, fallbackStarCost) => {
        const s = get();
        const todayKey = getUtcDateKey();
        const inv = {
          ...DEFAULT_LUCKY_BOX_INVENTORY,
          ...(s.luckyBoxInventory || {}),
        };

        // STRICT SECURITY GUARD:
        // 1. Free daily box can ONLY be opened once per 24h UTC cycle.
        // 2. Paid Stars boxes can ONLY be opened when luckyBoxInventory[boxId] > 0 (purchased via verified Telegram Stars).
        if (boxId === 'free_daily') {
          if (s.lastFreeDailyBoxClaimDate === todayKey) {
            playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
            return false;
          }
        } else {
          const currentOwnedPaid = inv[boxId] ?? 0;
          if (currentOwnedPaid <= 0) {
            playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
            return false;
          }
        }

        const currentOwned = inv[boxId] ?? 0;
        const nextOwned = Math.max(0, currentOwned - 1);

        const activitySnapshot = {
          cardLevels: s.cardLevels,
          streakDay: s.streakDay,
          completedQuestsCount: s.claimedTaskIds?.length || 0,
          negotiationBattlesTotal: s.negotiationBattlesTotal,
          referralsCount: s.referralsCount,
          totalTapsLifetime: s.totalTapsLifetime,
          luckyBoxesOpenedTotal: s.luckyBoxesOpenedTotal,
        };

        const item = scaleLuckyBoxLootItemForUser(
          rawItem,
          boxId === 'free_daily' ? 15 : fallbackStarCost || 50,
          {
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot,
          }
        );

        let addedCheese = 0;
        let addedKeys = 0;
        let addedShields = 0;
        let addedPph = 0;
        let addedEnergyCapacity = 0;
        let addedReferrals = 0;
        let nextAutoBotExpiresAt = s.autoBotExpiresAt;
        let nextAutoBotMaxHours = s.autoBotMaxHours || 3;
        let nextOwnedSkins = s.ownedSkins;
        let nextEquippedSkin = s.equippedSkin;
        let nextOwnedBackgrounds = s.ownedBackgrounds;
        let nextEquippedBackground = s.equippedBackground;
        let nextOwnedFrames = s.ownedFrames || ['frame_basic_starter_bronze'];
        let nextEquippedFrame = s.equippedFrame || 'frame_basic_starter_bronze';

        const isPaidBox = boxId !== 'free_daily';

        if (item.rewardType === 'avatar' && item.skinId) {
          if (!s.ownedSkins.includes(item.skinId)) {
            nextOwnedSkins = [...s.ownedSkins, item.skinId];
            const bonusPct =
              item.avatarTier === 'epic' ? 0.25 : item.avatarTier === 'premium' ? 0.14 : 0.06;
            addedPph += Math.max(25, Math.round(s.profitPerHour * bonusPct));
          } else {
            addedCheese += calculateDynamicScaledReward({
              multiplier: isPaidBox ? 1.5 : 0.45,
              characterLevel: s.characterLevel,
              profitPerHour: s.profitPerHour,
              activitySnapshot,
              minFloor: isPaidBox ? 45_000 : 4_500,
            });
          }
          nextEquippedSkin = item.skinId;
        } else if (item.rewardType === 'background' && item.backgroundId) {
          if (!s.ownedBackgrounds.includes(item.backgroundId)) {
            nextOwnedBackgrounds = [...s.ownedBackgrounds, item.backgroundId];
            addedPph += Math.max(20, Math.round(s.profitPerHour * 0.1));
          } else {
            addedCheese += calculateDynamicScaledReward({
              multiplier: isPaidBox ? 0.85 : 0.35,
              characterLevel: s.characterLevel,
              profitPerHour: s.profitPerHour,
              activitySnapshot,
              minFloor: isPaidBox ? 25_000 : 3_500,
            });
          }
          nextEquippedBackground = item.backgroundId;
        } else if (item.rewardType === 'frame' && item.frameId) {
          if (!nextOwnedFrames.includes(item.frameId)) {
            nextOwnedFrames = [...nextOwnedFrames, item.frameId];
            const frameBonusPct =
              item.avatarTier === 'epic' ? 0.18 : item.avatarTier === 'premium' ? 0.1 : 0.04;
            addedPph += Math.max(15, Math.round(s.profitPerHour * frameBonusPct));
          } else {
            addedCheese += calculateDynamicScaledReward({
              multiplier: isPaidBox ? 0.75 : 0.3,
              characterLevel: s.characterLevel,
              profitPerHour: s.profitPerHour,
              activitySnapshot,
              minFloor: isPaidBox ? 20_000 : 3_000,
            });
          }
          nextEquippedFrame = item.frameId;
        } else if (item.rewardType === 'teddy_friend') {
          const friendsWon = Math.max(1, item.amount || 1);
          const perFriendBonus = calculateDynamicScaledReward({
            multiplier: 0.35,
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot,
            minFloor: isPaidBox ? 15_000 : 3_000,
          });
          addedReferrals += friendsWon;
          addedCheese += friendsWon * perFriendBonus;
        } else if (item.rewardType === 'offline_boost') {
          const boostHours = Math.max(2, item.amount || 4);
          const dynamicOfflineBonus = calculateDynamicScaledReward({
            multiplier: boostHours * 0.25,
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot,
            minFloor: isPaidBox ? 20_000 : 3_500,
          });
          addedCheese += Math.max(dynamicOfflineBonus, Math.round(s.profitPerHour * boostHours));
          nextAutoBotExpiresAt =
            Math.max(Date.now(), s.autoBotExpiresAt || 0) + boostHours * 3600 * 1000;
          nextAutoBotMaxHours = Math.max(nextAutoBotMaxHours, boostHours);
        } else if (item.rewardType === 'cheese') {
          addedCheese += item.amount;
        } else if (item.rewardType === 'keys') {
          addedKeys += item.amount;
        } else if (item.rewardType === 'battle_shield') {
          addedShields += item.amount;
        } else if (item.rewardType === 'pph_boost') {
          addedPph += item.amount;
        } else if (item.rewardType === 'energy_pack') {
          addedEnergyCapacity += item.amount;
          addedCheese += calculateDynamicScaledReward({
            multiplier: 0.25,
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot,
            minFloor: isPaidBox ? 15_000 : 2_500,
          });
        }

        const isJackpotTier = item.rarity === 'mythic' || item.rarity === 'epic';
        playSoundAndHaptic(
          isJackpotTier ? 'jackpot' : 'coin_collect',
          s.soundEnabled,
          s.hapticsEnabled
        );

        const newLifetime = s.lifetimeMinedCheese + addedCheese;
        const nextPph = s.profitPerHour + addedPph;
        const lvlEval = evaluateCharacterLevelProgression({
          currentLevel: s.characterLevel,
          currentEnergyMax: s.energyMax + addedEnergyCapacity,
          lifetimeMinedCheese: newLifetime,
          profitPerHour: nextPph,
          cardLevels: s.cardLevels,
          levelSpecs: LEVEL_SPECS,
        });

        set({
          luckyBoxesOpenedTotal: (s.luckyBoxesOpenedTotal || 0) + 1,
          freeDailyBoxesOpenedTotal:
            boxId === 'free_daily'
              ? (s.freeDailyBoxesOpenedTotal || 0) + 1
              : s.freeDailyBoxesOpenedTotal || 0,
          paidStarsBoxesOpenedTotal:
            boxId !== 'free_daily'
              ? (s.paidStarsBoxesOpenedTotal || 0) + 1
              : s.paidStarsBoxesOpenedTotal || 0,
          lastFreeDailyBoxClaimDate:
            boxId === 'free_daily' ? todayKey : s.lastFreeDailyBoxClaimDate,
          luckyBoxInventory: {
            ...inv,
            [boxId]: boxId === 'free_daily' ? 0 : nextOwned,
          },
          balanceCheese: s.balanceCheese + addedCheese + lvlEval.levelRewardCheese,
          lifetimeMinedCheese: newLifetime,
          characterLevel: lvlEval.newLevel,
          energyMax: lvlEval.newMaxEnergy,
          energyCurrent: addedEnergyCapacity > 0 ? lvlEval.newMaxEnergy : s.energyCurrent,
          pendingLevelUpModal: lvlEval.leveledUp ? lvlEval.newLevel : null,
          goldenKeys: s.goldenKeys + addedKeys,
          pvpLossShields: s.pvpLossShields + addedShields,
          profitPerHour: nextPph,
          referralsCount: s.referralsCount + addedReferrals,
          teddyFriendsCount: (s.teddyFriendsCount || 0) + addedReferrals,
          autoBotExpiresAt: nextAutoBotExpiresAt,
          autoBotMaxHours: nextAutoBotMaxHours,
          ownedSkins: nextOwnedSkins,
          equippedSkin: nextEquippedSkin,
          ownedBackgrounds: nextOwnedBackgrounds,
          equippedBackground: nextEquippedBackground,
          ownedFrames: nextOwnedFrames,
          equippedFrame: nextEquippedFrame,
        });
        return true;
      },

      buyOrEquipSkin: (skinId, priceCheese, priceKeys) => {
        const s = get();
        if (s.ownedSkins.includes(skinId)) {
          playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
          set({ equippedSkin: skinId, previewLevelOverride: null });
          return true;
        }
        if (s.balanceCheese < priceCheese || s.goldenKeys < priceKeys) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return false;
        }
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese - priceCheese,
          goldenKeys: s.goldenKeys - priceKeys,
          ownedSkins: [...s.ownedSkins, skinId],
          equippedSkin: skinId,
          previewLevelOverride: null,
        });
        return true;
      },

      equipSkin: (skinId) => {
        const s = get();
        const catAv = TRADER_AVATARS_CATALOG.find((a) => a.id === skinId);
        const isLevelUnlocked = Boolean(
          catAv &&
            catAv.unlockLevel &&
            s.characterLevel >= catAv.unlockLevel &&
            catAv.priceStars === 0 &&
            catAv.priceCheese === 0
        );
        const isCustomOwned =
          skinId.startsWith('custom_xemp_') ||
          s.customStoreSkins.some((cs) => cs.id === skinId && (cs.starsPrice || 0) === 0);
        if (
          skinId !== 'default_rat' &&
          !isLevelUnlocked &&
          !isCustomOwned &&
          !s.ownedSkins.includes(skinId)
        ) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return;
        }
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          equippedSkin: skinId,
          previewLevelOverride: null,
        });
      },

      equipBackground: (bgId) => {
        const s = get();
        const catBg = TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === bgId);
        const isLevelUnlocked = Boolean(
          catBg &&
            catBg.unlockLevel &&
            s.characterLevel >= catBg.unlockLevel &&
            catBg.priceStars === 0 &&
            catBg.priceCheese === 0
        );
        if (
          bgId !== 'level_default' &&
          bgId !== 'bg_lvl1_bronze_vault' &&
          !isLevelUnlocked &&
          !s.ownedBackgrounds.includes(bgId)
        ) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return;
        }
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          equippedBackground: bgId,
          previewLevelOverride: null,
        });
      },

      equipFrame: (frameId) => {
        const s = get();
        const currentOwned = s.ownedFrames || ['frame_basic_starter_bronze'];
        const catFrame = AVATAR_FRAMES_CATALOG.find((f) => f.id === frameId);
        const isLevelOrFreeFrame = Boolean(
          catFrame &&
            (catFrame.unlockType === 'free_starter' ||
              (catFrame.unlockType === 'level' &&
                catFrame.unlockLevel &&
                s.characterLevel >= catFrame.unlockLevel))
        );
        if (
          frameId !== 'frame_basic_starter_bronze' &&
          !isLevelOrFreeFrame &&
          !currentOwned.includes(frameId)
        ) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return;
        }
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          equippedFrame: frameId,
        });
      },

      claimTaskReward: (taskId, rewardCheese, rewardKeys, rewardTickets = 0) => {
        const s = get();
        if (s.claimedTaskIds.includes(taskId)) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + rewardCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + rewardCheese,
          goldenKeys: s.goldenKeys + rewardKeys,
          wheelTickets: s.wheelTickets + Math.max(0, rewardTickets || 0),
          claimedTaskIds: [...s.claimedTaskIds, taskId],
        });
        return true;
      },

      claimDailyStreak: () => {
        const s = get();
        const today = getUtcDateKey();
        if (s.lastStreakClaimDate === today) return 0;
        const nextDay = s.streakDay + 1;
        const streakMultiplier = 0.25 + Math.min(30, nextDay) * 0.08;
        const reward = calculateDynamicScaledReward({
          multiplier: streakMultiplier,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: {
            cardLevels: s.cardLevels,
            streakDay: nextDay,
            completedQuestsCount: s.claimedTaskIds?.length || 0,
            negotiationBattlesTotal: s.negotiationBattlesTotal,
            referralsCount: s.referralsCount,
            totalTapsLifetime: s.totalTapsLifetime,
            luckyBoxesOpenedTotal: s.luckyBoxesOpenedTotal,
          },
          minFloor: nextDay * 1_500,
        });
        const bonusKeys = nextDay % 7 === 0 ? 1 : 0;
        playSoundAndHaptic('coin_collect', s.soundEnabled, s.hapticsEnabled);
        set({
          streakDay: nextDay,
          lastStreakClaimDate: today,
          balanceCheese: s.balanceCheese + reward,
          lifetimeMinedCheese: s.lifetimeMinedCheese + reward,
          goldenKeys: s.goldenKeys + bonusKeys,
          wheelTickets: s.wheelTickets + 1,
        });
        return reward;
      },

      claimReferralCommission: () => {
        const s = get();
        if (s.unclaimedReferralCheese <= 0) return 0;
        const amount = s.unclaimedReferralCheese;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + amount,
          lifetimeMinedCheese: s.lifetimeMinedCheese + amount,
          unclaimedReferralCheese: 0,
        });
        return amount;
      },

      applyServerReferralClaim: (claimedCoins) => {
        const cleanCoins = Math.max(0, Math.round(Number(claimedCoins) || 0));
        const s = get();
        playSoundAndHaptic('coin_collect', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + cleanCoins,
          lifetimeMinedCheese: s.lifetimeMinedCheese + cleanCoins,
          unclaimedReferralCheese: Math.max(0, (s.unclaimedReferralCheese || 0) - cleanCoins),
        });
      },

      joinOrCreateSyndicate: (name) => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({ syndicateName: name, syndicatePool: s.syndicatePool + 250000 });
      },

      markChannelSubscribed: (channelUsername) => {
        const s = get();
        const normalized = channelUsername.trim();
        if (!normalized) return;
        const list = s.subscribedChannelHandles || [];
        if (!list.includes(normalized)) {
          set({ subscribedChannelHandles: [...list, normalized] });
        }
      },

      joinCommunityAfterChannelVerify: (communityId) => {
        const s = get();
        const catalogMap = new Map<string, TelegramCommunity>();
        for (const item of INITIAL_COMMUNITIES_CATALOG) {
          catalogMap.set(item.id, item);
        }
        if (Array.isArray(s.communitiesList)) {
          for (const item of s.communitiesList) {
            const def = catalogMap.get(item.id);
            catalogMap.set(item.id, def ? { ...def, ...item, avatarUrl: def.avatarUrl } : item);
          }
        }
        const list = Array.from(catalogMap.values());
        const target = list.find((c) => c.id === communityId);
        if (!target) return false;

        const isFirstJoin = s.joinedCommunityId !== communityId;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);

        const updatedList = list.map((c) => {
          if (c.id === communityId && isFirstJoin) {
            return {
              ...c,
              membersCount: c.membersCount + 1,
            };
          }
          return c;
        });

        const subs = s.subscribedChannelHandles || [];
        const nextSubs = subs.includes(target.channelUsername)
          ? subs
          : [...subs, target.channelUsername];

        set({
          communitiesList: updatedList,
          joinedCommunityId: communityId,
          syndicateName: target.name,
          subscribedChannelHandles: nextSubs,
        });
        return true;
      },

      leaveCommunity: () => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          joinedCommunityId: null,
          syndicateName: null,
        });
      },

      registerTelegramChannelCommunity: (params) => {
        const s = get();
        const catalogMap = new Map<string, TelegramCommunity>();
        for (const item of INITIAL_COMMUNITIES_CATALOG) {
          catalogMap.set(item.id, item);
        }
        if (Array.isArray(s.communitiesList)) {
          for (const item of s.communitiesList) {
            const def = catalogMap.get(item.id);
            catalogMap.set(item.id, def ? { ...def, ...item, avatarUrl: def.avatarUrl } : item);
          }
        }
        const list = Array.from(catalogMap.values());
        const cleanHandle = params.channelUsername.replace(/^@/, '').trim().toLowerCase();
        const newId = cleanHandle ? `comm_${cleanHandle}` : `comm_user_${Date.now()}`;
        const founderHandle = s.username.startsWith('@') ? s.username : `@${s.username}`;

        const newComm: TelegramCommunity = {
          id: newId,
          name: params.channelName.trim() || params.channelUsername.replace(/^@/, ''),
          channelUsername: params.channelUsername,
          channelUrl: params.channelUrl,
          avatarUrl:
            params.avatarUrl ||
            `/api/telegram/channel-avatar?handle=${encodeURIComponent(params.channelUsername.replace(/^@/, ''))}`,
          descriptionFa:
            params.descriptionFa.trim() ||
            'جامعه رسمی ثبت‌شده توسط مالک کانال تلگرام و تاییدشده توسط ربات امپراتوری.',
          founderUsername: founderHandle,
          founderDisplayName: `${s.username} (مالک کانال)`,
          isFounderHidden: params.isFounderHidden,
          isCreatedByCurrentUser: true,
          botAdminVerified: true,
          membersCount: Math.max(1, params.membersCount || 1),
          coinsAllTime: 0,
          coinsWeekly: 0,
          coinsDaily: 0,
          starsSupported: 0,
        };

        const subs = s.subscribedChannelHandles || [];
        const nextSubs = subs.includes(params.channelUsername)
          ? subs
          : [...subs, params.channelUsername];

        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          communitiesList: [newComm, ...list],
          joinedCommunityId: newId,
          syndicateName: newComm.name,
          subscribedChannelHandles: nextSubs,
        });
        return newId;
      },

      updateCommunityFounderSettings: (communityId, params) => {
        const s = get();
        const catalogMap = new Map<string, TelegramCommunity>();
        for (const item of INITIAL_COMMUNITIES_CATALOG) {
          catalogMap.set(item.id, item);
        }
        if (Array.isArray(s.communitiesList)) {
          for (const item of s.communitiesList) {
            const def = catalogMap.get(item.id);
            catalogMap.set(item.id, def ? { ...def, ...item } : item);
          }
        }
        const list = Array.from(catalogMap.values());
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        const updated = list.map((c) => {
          if (c.id !== communityId) return c;
          return {
            ...c,
            name: params.name !== undefined ? params.name : c.name,
            descriptionFa:
              params.descriptionFa !== undefined ? params.descriptionFa : c.descriptionFa,
            avatarUrl: params.avatarUrl !== undefined ? params.avatarUrl : c.avatarUrl,
            isFounderHidden:
              params.isFounderHidden !== undefined ? params.isFounderHidden : c.isFounderHidden,
          };
        });
        set({ communitiesList: updated });
      },

      supportCommunityWithStars: (
        communityId,
        starsCost,
        scoreAdded,
        rewardKeys,
        rewardShields
      ) => {
        const s = get();
        const cleanStars = Math.max(1, Math.floor(starsCost));
        void runVerifiedTelegramStarsCheckout({
          sku: `community_boost_${communityId}_${cleanStars}`,
          starsCost: cleanStars,
          telegramId: s.telegramId,
          rewards: { communityId, scoreAdded, rewardKeys, rewardShields },
          lang: s.lang,
          onToast: (tTitle, tMsg, tType) => get().addToast(tTitle, tMsg, tType),
          onPaid: (meta) => {
            const cur = get();
            const catalogMap = new Map<string, TelegramCommunity>();
            for (const item of INITIAL_COMMUNITIES_CATALOG) {
              catalogMap.set(item.id, item);
            }
            if (Array.isArray(cur.communitiesList)) {
              for (const item of cur.communitiesList) {
                const def = catalogMap.get(item.id);
                catalogMap.set(item.id, def ? { ...def, ...item } : item);
              }
            }
            const list = Array.from(catalogMap.values());
            playSoundAndHaptic('levelup', cur.soundEnabled, cur.hapticsEnabled);
            const updated = list.map((c) => {
              if (c.id !== communityId) return c;
              return {
                ...c,
                starsSupported: c.starsSupported + cleanStars,
                coinsAllTime: c.coinsAllTime + scoreAdded,
                coinsWeekly: c.coinsWeekly + Math.round(scoreAdded * 0.6),
                coinsDaily: c.coinsDaily + Math.round(scoreAdded * 0.35),
              };
            });

            set({
              communitiesList: updated,
              starsSpentTotal: cur.starsSpentTotal + cleanStars,
              starsPurchasesCount: cur.starsPurchasesCount + 1,
              syndicateStarVotes: cur.syndicateStarVotes + cleanStars,
              goldenKeys: cur.goldenKeys + rewardKeys,
              pvpLossShields: cur.pvpLossShields + rewardShields,
            });
            if (typeof window !== 'undefined' && meta?.orderId && cur.telegramId) {
              fetch('/api/communities/support-stars', {
                method: 'POST',
                headers: buildUserAuthHeaders(),
                body: JSON.stringify({
                  telegramId: cur.telegramId,
                  orderId: meta.orderId,
                  communityId,
                }),
              }).catch(() => {});
            }
          },
        });
      },

      triggerPrestigeRebirth: () => {
        const s = get();
        // Strictly require Level 10 Sovereign mastery (50T+ lifetime cheese) to Prestige Rebirth
        if (
          s.characterLevel < 10 ||
          s.lifetimeMinedCheese < LEVEL_SPECS[LEVEL_SPECS.length - 1].minLifetimeCheese
        ) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return false;
        }
        const nextRebirth = s.rebirthCount + 1;
        const newBadge = `GODRAT_REBIRTH_${nextRebirth}`;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          rebirthCount: nextRebirth,
          badges: s.badges.includes(newBadge) ? s.badges : [...s.badges, newBadge],
          balanceCheese: 100000 * nextRebirth,
          characterLevel: 1,
          profitPerHour: Math.round(5000 * (1 + nextRebirth * 0.5)),
          cardLevels: {},
          goldenKeys: s.goldenKeys + 5,
          wheelTickets: s.wheelTickets + 3,
          previewLevelOverride: null,
        });
        return true;
      },

      buyWithTelegramStars: async (sku, starsCost, rewards) => {
        const s = get();
        return await runVerifiedTelegramStarsCheckout({
          sku,
          starsCost,
          telegramId: s.telegramId,
          rewards: rewards as Record<string, unknown>,
          lang: s.lang,
          onToast: get().addToast,
          onPaid: () => {
            const cur = get();
            playSoundAndHaptic('levelup', cur.soundEnabled, cur.hapticsEnabled);
            const addedCheese = rewards.cheese || 0;
            const newOwnedSkins =
              rewards.skinId && !cur.ownedSkins.includes(rewards.skinId)
                ? [...cur.ownedSkins, rewards.skinId]
                : cur.ownedSkins;

            set({
              starsSpentTotal: cur.starsSpentTotal + starsCost,
              starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
              balanceCheese: cur.balanceCheese + addedCheese,
              lifetimeMinedCheese: cur.lifetimeMinedCheese + addedCheese,
              goldenKeys: cur.goldenKeys + (rewards.keys || 0),
              wheelTickets: cur.wheelTickets + (rewards.tickets || 0),
              pvpLossShields: cur.pvpLossShields + (rewards.shields || 0),
              autoBotExpiresAt: rewards.botHours
                ? Math.max(Date.now(), cur.autoBotExpiresAt) + rewards.botHours * 3600 * 1000
                : cur.autoBotExpiresAt,
              syndicateBoosterUntil: rewards.syndicateHours
                ? Math.max(Date.now(), cur.syndicateBoosterUntil) +
                  rewards.syndicateHours * 3600 * 1000
                : cur.syndicateBoosterUntil,
              ownedSkins: newOwnedSkins,
              equippedSkin: rewards.skinId || cur.equippedSkin,
            });
          },
        });
      },

      buyStoreCardWithStars: async (productId, starsPrice) => {
        const s = get();
        const cleanStars = Math.max(1, Math.floor(starsPrice));
        return await runVerifiedTelegramStarsCheckout({
          sku: `store_card_${productId}`,
          starsCost: cleanStars,
          telegramId: s.telegramId,
          rewards: { productId },
          lang: s.lang,
          onToast: get().addToast,
          onPaid: () => {
            const cur = get();
            playSoundAndHaptic('levelup', cur.soundEnabled, cur.hapticsEnabled);
            const nextStarsSpent = cur.starsSpentTotal + cleanStars;
            const nextStarsPurchases = (cur.starsPurchasesCount || 0) + 1;

            switch (productId) {
              case 'bot_ai_scalper_12h': {
                const bonusCoins = Math.max(15_000, cur.profitPerHour * 12);
                set({
                  balanceCheese: cur.balanceCheese + bonusCoins,
                  lifetimeMinedCheese: cur.lifetimeMinedCheese + bonusCoins,
                  starsSpentTotal: nextStarsSpent,
                  starsPurchasesCount: nextStarsPurchases,
                  autoBotExpiresAt: Math.max(Date.now(), cur.autoBotExpiresAt) + 12 * 3600 * 1000,
                  autoBotMaxHours: Math.max(12, cur.autoBotMaxHours || 3),
                });
                break;
              }
              case 'bot_quantum_miner_24h': {
                const bonusCoins = Math.max(35_000, cur.profitPerHour * 24);
                set({
                  balanceCheese: cur.balanceCheese + bonusCoins,
                  lifetimeMinedCheese: cur.lifetimeMinedCheese + bonusCoins,
                  starsSpentTotal: nextStarsSpent,
                  starsPurchasesCount: nextStarsPurchases,
                  autoBotExpiresAt: Math.max(Date.now(), cur.autoBotExpiresAt) + 24 * 3600 * 1000,
                  autoBotMaxHours: Math.max(24, cur.autoBotMaxHours || 3),
                  energyCurrent: cur.energyMax,
                });
                break;
              }
              case 'bot_imperial_citadel_72h': {
                const bonusCoins = Math.max(80_000, cur.profitPerHour * 48);
                set({
                  balanceCheese: cur.balanceCheese + bonusCoins,
                  lifetimeMinedCheese: cur.lifetimeMinedCheese + bonusCoins,
                  starsSpentTotal: nextStarsSpent,
                  starsPurchasesCount: nextStarsPurchases,
                  autoBotExpiresAt: Math.max(Date.now(), cur.autoBotExpiresAt) + 72 * 3600 * 1000,
                  autoBotMaxHours: Math.max(72, cur.autoBotMaxHours || 3),
                  turboBoostsRemaining: cur.turboBoostsRemaining + 2,
                });
                break;
              }
              case 'teddy_friend_1': {
                const bonusCoins = Math.max(100_000, cur.profitPerHour * 4);
                set({
                  balanceCheese: cur.balanceCheese + bonusCoins,
                  lifetimeMinedCheese: cur.lifetimeMinedCheese + bonusCoins,
                  starsSpentTotal: nextStarsSpent,
                  starsPurchasesCount: nextStarsPurchases,
                  referralsCount: cur.referralsCount + 1,
                  teddyFriendsCount: (cur.teddyFriendsCount || 0) + 1,
                });
                break;
              }
              case 'teddy_friend_5': {
                const bonusCoins = Math.max(500_000, cur.profitPerHour * 16);
                set({
                  balanceCheese: cur.balanceCheese + bonusCoins,
                  lifetimeMinedCheese: cur.lifetimeMinedCheese + bonusCoins,
                  starsSpentTotal: nextStarsSpent,
                  starsPurchasesCount: nextStarsPurchases,
                  referralsCount: cur.referralsCount + 5,
                  teddyFriendsCount: (cur.teddyFriendsCount || 0) + 5,
                });
                break;
              }
              case 'card_sovereign_black_vip': {
                const pphAdd = Math.max(1_500, Math.round(cur.profitPerHour * 0.5));
                const tapAdd = Math.max(4, Math.round((cur.tapBonusPower + 4) * 0.35));
                set({
                  starsSpentTotal: nextStarsSpent,
                  starsPurchasesCount: nextStarsPurchases,
                  profitPerHour: cur.profitPerHour + pphAdd,
                  tapBonusPower: cur.tapBonusPower + tapAdd,
                  energyMax: cur.energyMax + 2500,
                  energyCurrent: cur.energyMax + 2500,
                });
                break;
              }
              case 'card_pvp_shield_arsenal':
              default: {
                set({
                  starsSpentTotal: nextStarsSpent,
                  starsPurchasesCount: nextStarsPurchases,
                  pvpLossShields: (cur.pvpLossShields || 0) + 5,
                  turboBoostsRemaining: cur.turboBoostsRemaining + 5,
                  freeRefillsRemaining: cur.freeRefillsRemaining + 5,
                });
                break;
              }
            }
          },
        });
      },

      bypassCardQuizWithStars: async (cardId, starsCost, pphAdded, bonusCheese = 0) => {
        const s = get();
        return await runVerifiedTelegramStarsCheckout({
          sku: `quiz_bypass_${cardId}`,
          starsCost,
          telegramId: s.telegramId,
          rewards: { cardId, pphAdded, bonusCheese },
          lang: s.lang,
          onToast: get().addToast,
          onPaid: () => {
            const cur = get();
            const currentLvl = cur.cardLevels[cardId] || 0;
            const nextCardLevels = { ...cur.cardLevels, [cardId]: currentLvl + 1 };
            const nextPph = cur.profitPerHour + pphAdded;
            const nextLifetime = cur.lifetimeMinedCheese + bonusCheese;
            const extraEnergy =
              cardId === 'm01_energy' ? 350 : cardId === 'm06_energy_extra' ? 600 : 0;
            const extraTap =
              cardId === 'm02_profit_per_tap' ? 1 : cardId === 'm07_profit_per_tap_extra' ? 2 : 0;
            const extraRegen =
              cardId === 'm03_energy_recovery' ? 1 : cardId === 'm08_energy_recovery_extra' ? 2 : 0;

            const lvlEval = evaluateCharacterLevelProgression({
              currentLevel: cur.characterLevel,
              currentEnergyMax: cur.energyMax + extraEnergy,
              lifetimeMinedCheese: nextLifetime,
              profitPerHour: nextPph,
              cardLevels: nextCardLevels,
              levelSpecs: LEVEL_SPECS,
            });

            playSoundAndHaptic('levelup', cur.soundEnabled, cur.hapticsEnabled);
            set({
              starsSpentTotal: cur.starsSpentTotal + starsCost,
              starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
              balanceCheese: cur.balanceCheese + bonusCheese + lvlEval.levelRewardCheese,
              lifetimeMinedCheese: nextLifetime,
              profitPerHour: nextPph,
              characterLevel: lvlEval.newLevel,
              energyMax: lvlEval.newMaxEnergy,
              energyCurrent: lvlEval.leveledUp
                ? lvlEval.newMaxEnergy
                : Math.min(lvlEval.newMaxEnergy, cur.energyCurrent + extraEnergy),
              tapBonusPower: cur.tapBonusPower + extraTap,
              energyRegenRate: cur.energyRegenRate + extraRegen,
              upgradesToday: cur.upgradesToday + 1,
              cardLevels: nextCardLevels,
              pendingLevelUpModal: lvlEval.leveledUp ? lvlEval.newLevel : cur.pendingLevelUpModal,
            });
          },
        });
      },

      voteSyndicateWithStars: (starsAmount) => {
        const s = get();
        void runVerifiedTelegramStarsCheckout({
          sku: `syndicate_vote_${starsAmount}`,
          starsCost: starsAmount,
          telegramId: s.telegramId,
          rewards: { syndicatePoolAdded: starsAmount * 5000 },
          lang: s.lang,
          onToast: get().addToast,
          onPaid: () => {
            const cur = get();
            playSoundAndHaptic('levelup', cur.soundEnabled, cur.hapticsEnabled);
            set({
              starsSpentTotal: cur.starsSpentTotal + starsAmount,
              starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
              syndicateStarVotes: cur.syndicateStarVotes + starsAmount,
              syndicatePool: cur.syndicatePool + starsAmount * 5000,
            });
          },
        });
      },

      stakeInLaunchpool: (amountCheese) => {
        const s = get();
        if (s.balanceCheese < amountCheese || amountCheese <= 0) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese - amountCheese,
          stakedCheeseLaunchpool: s.stakedCheeseLaunchpool + amountCheese,
        });
        return true;
      },

      unstakeFromLaunchpool: () => {
        const s = get();
        const lockedInVaults = (s.activeStakingPositions || []).reduce(
          (acc, pos) => acc + Math.max(0, Number(pos.principalCheese) || 0),
          0
        );
        const freeLaunchpool = Math.max(0, s.stakedCheeseLaunchpool - lockedInVaults);
        if (freeLaunchpool <= 0) return 0;
        const yieldBonus = Math.round(freeLaunchpool * 0.08);
        const totalReturned = freeLaunchpool + yieldBonus;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + totalReturned,
          lifetimeMinedCheese: s.lifetimeMinedCheese + yieldBonus,
          stakedCheeseLaunchpool: lockedInVaults,
        });
        return totalReturned;
      },

      saveCexPreclaim: (exchange, uid) => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({ cexPreclaimExchange: exchange, cexPreclaimUid: uid });
      },

      performOnchainCheckin: () => {
        const s = get();
        const todayKey = getUtcDateKey();
        if (s.lastOnchainCheckinDateUtc === todayKey) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return 0;
        }
        const reward = calculateDynamicScaledReward({
          multiplier: 0.4,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          minFloor: 5_000,
        });
        playSoundAndHaptic('coin_collect', s.soundEnabled, s.hapticsEnabled);
        set({
          onchainCheckinsCount: s.onchainCheckinsCount + 1,
          lastOnchainCheckinDateUtc: todayKey,
          balanceCheese: s.balanceCheese + reward,
          lifetimeMinedCheese: s.lifetimeMinedCheese + reward,
        });
        return reward;
      },

      claimAccountAgeReward: () => {
        const s = get();
        if (s.accountAgeScanned) return false;
        const premiumBonus = s.isTelegramPremium ? 15_000 : 0;
        const reward = Math.max(2_500, s.accountAgeYears * 2_500) + premiumBonus;
        playSoundAndHaptic('coin_collect', s.soundEnabled, s.hapticsEnabled);
        set({
          accountAgeScanned: true,
          balanceCheese: s.balanceCheese + reward,
          lifetimeMinedCheese: s.lifetimeMinedCheese + reward,
          goldenKeys: s.goldenKeys + 1,
        });
        return true;
      },

      setSimulatorJoinDay: (day) => set({ joinDayOfYear: day }),
      setSimulatorStarsSpent: (stars) => set({ starsSpentTotal: stars }),

      updateBotOwnerConfig: (patch) => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        const nextConfig = {
          ...(s.botOwnerConfig || DEFAULT_BOT_OWNER_CONFIG),
          ...patch,
        };
        set({ botOwnerConfig: nextConfig });
        if (typeof window !== 'undefined') {
          fetch('/api/owner/app-config', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ botOwnerConfig: nextConfig }),
          }).catch(() => {});
        }
      },

      ownerAddSponsorQuest: (quest) => {
        const s = get();
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        const nextQuests = [quest, ...(s.customSponsorQuests || [])];
        set({ customSponsorQuests: nextQuests });
        if (typeof window !== 'undefined') {
          fetch('/api/owner/app-config', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ sponsorQuests: nextQuests }),
          }).catch(() => {});
        }
      },

      ownerRemoveSponsorQuest: (questId) => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        const nextQuests = (s.customSponsorQuests || []).filter((q) => q.id !== questId);
        set({ customSponsorQuests: nextQuests });
        if (typeof window !== 'undefined') {
          fetch('/api/owner/app-config', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ sponsorQuests: nextQuests }),
          }).catch(() => {});
        }
      },

      ownerToggleSponsorQuestPause: (questId) => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        const nextQuests = (s.customSponsorQuests || []).map((q) =>
          q.id === questId ? { ...q, isPaused: !q.isPaused } : q
        );
        set({ customSponsorQuests: nextQuests });
        if (typeof window !== 'undefined') {
          fetch('/api/owner/app-config', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ sponsorQuests: nextQuests }),
          }).catch(() => {});
        }
      },

      ownerToggleSponsorQuestPin: (questId) => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        const nextQuests = (s.customSponsorQuests || []).map((q) =>
          q.id === questId ? { ...q, isPinnedVIP: !q.isPinnedVIP } : q
        );
        set({ customSponsorQuests: nextQuests });
        if (typeof window !== 'undefined') {
          fetch('/api/owner/app-config', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ sponsorQuests: nextQuests }),
          }).catch(() => {});
        }
      },

      ownerIncrementSponsorQuestCompletion: (questId) => {
        const s = get();
        const nextQuests = (s.customSponsorQuests || []).map((q) =>
          q.id === questId
            ? { ...q, currentCompletionsCount: (q.currentCompletionsCount || 0) + 1 }
            : q
        );
        set({ customSponsorQuests: nextQuests });
        if (typeof window !== 'undefined' && getInMemoryAdminToken()) {
          fetch('/api/owner/app-config', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ sponsorQuests: nextQuests }),
          }).catch(() => {});
        }
      },

      ownerSendBroadcast: (message, bonusCoins = 0, bonusKeys = 0) => {
        const s = get();
        const cleanMsg = message.trim();
        if (!cleanMsg) return;
        const added = Math.max(0, Math.round(bonusCoins || 0));
        const addedKeys = Math.max(0, Math.round(bonusKeys || 0));
        const item: BroadcastHistoryItem = {
          id: `bc_${Date.now()}`,
          message: cleanMsg,
          bonusCoins: added,
          bonusKeys: addedKeys,
          sentAtIso: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
        };
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          ownerBroadcastHistory: [item, ...(s.ownerBroadcastHistory || []).slice(0, 9)],
          balanceCheese: s.balanceCheese + added,
          lifetimeMinedCheese: s.lifetimeMinedCheese + added,
          goldenKeys: s.goldenKeys + addedKeys,
        });
        const rewardNote = [
          added > 0 ? `+${added.toLocaleString('en-US')} سکه` : '',
          addedKeys > 0 ? `+${addedKeys} کلید 🔑` : '',
        ]
          .filter(Boolean)
          .join(' و ');
        get().addToast(
          '📢 پیام همگانی صاحب بات',
          rewardNote ? `${cleanMsg} (${rewardNote})` : cleanMsg,
          'stars'
        );
      },

      ownerAdjustPlayerEconomy: (params) => {
        const s = get();
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        const addCheese = Math.round(params.addCheese || 0);
        const addPph = Math.round(params.addPph || 0);
        const addKeys = Math.round(params.addKeys || 0);
        const addShields = Math.round(params.addShields || 0);
        const addTickets = Math.round(params.addTickets || 0);

        let nextLevel = s.characterLevel;
        let nextLifetime = Math.max(0, s.lifetimeMinedCheese + Math.max(0, addCheese));
        let nextMaxEnergy = s.energyMax;

        if (params.setLevel && params.setLevel >= 1 && params.setLevel <= 10) {
          nextLevel = params.setLevel;
          const spec = LEVEL_SPECS.find((l) => l.level === nextLevel) || LEVEL_SPECS[0];
          nextLifetime = Math.max(nextLifetime, spec.minLifetimeCheese);
          nextMaxEnergy = Math.max(nextMaxEnergy, spec.baseMaxEnergy);
        }

        set({
          balanceCheese: Math.max(0, s.balanceCheese + addCheese),
          lifetimeMinedCheese: nextLifetime,
          profitPerHour: Math.max(0, s.profitPerHour + addPph),
          characterLevel: nextLevel,
          previewLevelOverride: null,
          goldenKeys: Math.max(0, s.goldenKeys + addKeys),
          pvpLossShields: Math.max(0, s.pvpLossShields + addShields),
          wheelTickets: Math.max(0, s.wheelTickets + addTickets),
          energyMax: nextMaxEnergy,
          energyCurrent: params.refillEnergyAndBoosts ? nextMaxEnergy : s.energyCurrent,
          freeRefillsRemaining: params.refillEnergyAndBoosts ? 3 : s.freeRefillsRemaining,
          turboBoostsRemaining: params.refillEnergyAndBoosts ? 3 : s.turboBoostsRemaining,
        });
      },

      syncDaily24HourReset: () => {
        const s = get();
        const todayKey = getUtcDateKey();
        if (s.lastDailyResetDateUtc === todayKey) return;
        try {
          if (typeof window !== 'undefined') {
            window.localStorage.removeItem('ratsrace_stock_slots_v3');
          }
        } catch {
          // ignore
        }
        set({
          lastDailyResetDateUtc: todayKey,
          riddleSolvedToday: false,
          riddleAttemptsUsedToday: 0,
          rebusSolvedToday: false,
          rebusAttemptsUsedToday: 0,
          candlePuzzleSolvedToday: false,
          morseWordsCompletedToday: [],
          morseAttemptsUsedToday: 0,
          investedFundsToday: [],
          freeRefillsRemaining: 3,
          turboBoostsRemaining: 3,
          tapsToday: 0,
          upgradesToday: 0,
          pvpBattlesToday: 0,
          heistsUsedToday: 0,
          luckyBoxInventory: {
            ...DEFAULT_LUCKY_BOX_INVENTORY,
            ...(s.luckyBoxInventory || {}),
            free_daily: 1,
          },
        });
      },

      ownerResetDailyLimits: () => {
        const s = get();
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        try {
          if (typeof window !== 'undefined') {
            window.localStorage.removeItem('ratsrace_stock_slots_v3');
          }
        } catch {
          // ignore
        }
        set({
          lastDailyResetDateUtc: getUtcDateKey(),
          lastFreeDailyBoxClaimDate: null,
          lastGrandDailyBonusClaimDate: null,
          riddleSolvedToday: false,
          riddleAttemptsUsedToday: 0,
          rebusSolvedToday: false,
          rebusAttemptsUsedToday: 0,
          candlePuzzleSolvedToday: false,
          morseWordsCompletedToday: [],
          morseAttemptsUsedToday: 0,
          investedFundsToday: [],
          lastStreakClaimDate: null,
          freeRefillsRemaining: 3,
          turboBoostsRemaining: 3,
          energyCurrent: s.energyMax,
          luckyBoxInventory: {
            ...DEFAULT_LUCKY_BOX_INVENTORY,
            ...(s.luckyBoxInventory || {}),
            free_daily: 1,
          },
        });
      },

      ownerBoostCommunity: (communityId, addStars, addMembers) => {
        const s = get();
        const catalogMap = new Map<string, TelegramCommunity>();
        for (const item of INITIAL_COMMUNITIES_CATALOG) {
          catalogMap.set(item.id, item);
        }
        if (Array.isArray(s.communitiesList)) {
          for (const item of s.communitiesList) {
            const def = catalogMap.get(item.id);
            catalogMap.set(item.id, def ? { ...def, ...item } : item);
          }
        }
        const list = Array.from(catalogMap.values());
        const scoreAdded = Math.max(0, addStars) * 1_000_000;
        const updated = list.map((c) => {
          if (c.id !== communityId) return c;
          return {
            ...c,
            starsSupported: Math.max(0, c.starsSupported + addStars),
            membersCount: Math.max(1, c.membersCount + addMembers),
            coinsAllTime: c.coinsAllTime + scoreAdded,
            coinsWeekly: c.coinsWeekly + Math.round(scoreAdded * 0.6),
            coinsDaily: c.coinsDaily + Math.round(scoreAdded * 0.35),
          };
        });
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({ communitiesList: updated });
      },

      ownerRemoveCommunity: (communityId) => {
        const s = get();
        const list = Array.isArray(s.communitiesList) ? s.communitiesList : INITIAL_COMMUNITIES_CATALOG;
        const target = list.find((c) => c.id === communityId);
        const filtered = list.filter((c) => c.id !== communityId);
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          communitiesList: filtered,
          joinedCommunityId: s.joinedCommunityId === communityId ? null : s.joinedCommunityId,
        });
        if (typeof window !== 'undefined') {
          fetch('/api/communities/delete', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({
              communityId,
              channelUsername: target?.channelUsername || '',
            }),
          }).catch(() => {});
        }
      },

      redeemPromoCode: (rawCode) => {
        const s = get();
        const clean = String(rawCode || '')
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, '');
        if (!clean || clean.length < 3) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return {
            ok: false,
            messageFa: s.lang === 'fa' ? 'لطفاً یک کد هدیه معتبر وارد کنید.' : 'Please enter a valid promo code.',
          };
        }

        const alreadyRedeemed = (s.redeemedPromoCodes || []).includes(clean);
        if (alreadyRedeemed) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return {
            ok: false,
            messageFa: s.lang === 'fa' ? 'شما قبلاً از این کد هدیه استفاده کرده‌اید.' : 'Promo code already redeemed.',
          };
        }

        // Security fix: Promo codes are redeemed strictly via server-authoritative /api/promo/redeem (never from client localStorage)
        return {
          ok: false,
          messageFa: s.lang === 'fa' ? 'کد هدیه نامعتبر یا منقضی شده است.' : 'Invalid or expired promo code.',
        };
      },

      // =====================================================================
      // 10-POINT OCTALYSIS GAMIFICATION ACTIONS
      // =====================================================================

      serviceAcademyCardsMaintenance: () => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const now = Date.now();
        const status = evaluateCardMaintenanceStatus(s.lastAcademyMaintenanceTimestamp, now);
        const bonusCheese =
          status.rustPercent > 0
            ? Math.max(1_500, Math.round(Math.max(500, s.profitPerHour) * 0.25))
            : 500;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          lastAcademyMaintenanceTimestamp: now,
          balanceCheese: s.balanceCheese + bonusCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + bonusCheese,
        });
        get().addToast(
          gT.maintSyncedToastTitle,
          gT.maintSyncedToastDesc(bonusCheese.toLocaleString('en-US')),
          'success'
        );
        return { restoredPercent: status.rustPercent, bonusCheese };
      },

      activateFlashHappyHourFlare: () => {
        const s = get();
        const todayUtc = getUtcDateKey();
        if (s.lastFlashFlareDateUtc === todayUtc && s.flashHappyHourUntil > Date.now()) {
          return false;
        }
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        const until = Date.now() + 30 * 60 * 1000;
        set({
          flashHappyHourUntil: until,
          lastFlashFlareDateUtc: todayUtc,
        });
        return true;
      },

      purchaseVaultInsurance: (durationDays) => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const cost = calculateVaultInsuranceCost(s.characterLevel, s.profitPerHour, durationDays);
        if (s.balanceCheese < cost) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          get().addToast(
            gT.notEnoughCoinsTitle,
            gT.notEnoughCoinsDesc(cost.toLocaleString('en-US')),
            'error'
          );
          return false;
        }
        const now = Date.now();
        const baseStart = Math.max(now, s.vaultInsuranceExpiresAt || 0);
        const nextExpires = baseStart + durationDays * 86_400 * 1000;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese - cost,
          lifetimeSpentCheese: (s.lifetimeSpentCheese || 0) + cost,
          vaultInsuranceExpiresAt: nextExpires,
          pvpLossShields: (s.pvpLossShields || 0) + (durationDays === 7 ? 2 : 1),
        });
        get().addToast(
          gT.insuranceActivatedToastTitle(durationDays),
          gT.insuranceActivatedToastDesc,
          'success'
        );
        return true;
      },

      contributeToSyndicateWar: (amountCheese) => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const cleanAmount = Math.max(1_000, Math.round(amountCheese));
        if (s.balanceCheese < cleanAmount) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return false;
        }
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        const nextScore = (s.syndicateWarScore || 0) + cleanAmount;
        set({
          balanceCheese: s.balanceCheese - cleanAmount,
          lifetimeSpentCheese: (s.lifetimeSpentCheese || 0) + cleanAmount,
          syndicateWarScore: nextScore,
          syndicatePool: (s.syndicatePool || 0) + cleanAmount,
        });
        get().addToast(
          gT.syndicateToastTitle,
          gT.syndicateToastDesc(cleanAmount.toLocaleString('en-US')),
          'success'
        );
        return true;
      },

      claimSyndicateWarWeeklyReward: () => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const war = evaluateWeeklySyndicateWarState(s.syndicateWarScore || 0, 1, Date.now());
        if (s.syndicateWarClaimedWeek === war.weekNumber || war.syndicateRank > 3) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return false;
        }
        const coinBonus = Math.max(25_000, Math.round(Math.max(1_000, s.profitPerHour) * 4));
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          syndicateWarClaimedWeek: war.weekNumber,
          goldenKeys: s.goldenKeys + war.weeklyBoxKeysReward,
          balanceCheese: s.balanceCheese + coinBonus,
          lifetimeMinedCheese: s.lifetimeMinedCheese + coinBonus,
        });
        get().addToast(
          gT.syndicateRewardToastTitle,
          `+${war.weeklyBoxKeysReward} 🗝️ & +${coinBonus.toLocaleString('en-US')} 🧀`,
          'levelup'
        );
        return true;
      },

      pingInactiveFriend: (friendId) => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const now = Date.now();
        const lastPing = (s.pingedFriendsTimestamps || {})[friendId] || 0;
        if (now - lastPing < 12 * 3600 * 1000) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return { ok: false, rewardCheese: 0 };
        }
        const rewardCheese = calculateFriendPingReward(s.characterLevel, s.profitPerHour, 28);
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + rewardCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + rewardCheese,
          pingedFriendsTimestamps: {
            ...(s.pingedFriendsTimestamps || {}),
            [friendId]: now,
          },
        });
        get().addToast(
          gT.pingToastTitle,
          gT.pingToastDesc(rewardCheese.toLocaleString('en-US')),
          'success'
        );
        return { ok: true, rewardCheese };
      },

      executeFriendVaultHeist: (targetId, protectedByShield = false) => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        if ((s.heistsUsedToday || 0) >= 3) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return {
            ok: false,
            stolenCheese: 0,
            summaryFa: gT.heistLimitReachedDesc,
          };
        }
        const outcome = calculateFriendVaultHeist(
          s.characterLevel,
          s.profitPerHour,
          protectedByShield,
          Math.random()
        );
        playSoundAndHaptic(outcome.success ? 'levelup' : 'error', s.soundEnabled, s.hapticsEnabled);
        set({
          heistsUsedToday: (s.heistsUsedToday || 0) + 1,
          balanceCheese: s.balanceCheese + outcome.stolenCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + outcome.stolenCheese,
        });
        const summaryText = outcome.success
          ? gT.heistSuccessToastDesc(outcome.heistPercentage, outcome.stolenCheese.toLocaleString('en-US'))
          : gT.heistBlockedToastDesc;
        get().addToast(
          outcome.success ? gT.heistSuccessToastTitle : gT.heistBlockedToastTitle,
          summaryText,
          outcome.success ? 'levelup' : 'warning'
        );
        return {
          ok: outcome.success,
          stolenCheese: outcome.stolenCheese,
          summaryFa: summaryText,
        };
      },

      catchGoldenMeteor: () => {
        const s = get();
        const reward = rollGoldenMeteorReward(
          s.characterLevel,
          s.profitPerHour,
          s.energyMax,
          Math.random()
        );
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + reward.coinsAwarded,
          lifetimeMinedCheese: s.lifetimeMinedCheese + reward.coinsAwarded,
          goldenKeys: s.goldenKeys + reward.boxKeysAwarded,
          energyCurrent: reward.energyRefilled ? s.energyMax : s.energyCurrent,
          meteorsCaughtLifetime: (s.meteorsCaughtLifetime || 0) + 1,
        });
        return reward;
      },

      spinDailyStreakWheel: () => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const todayKey = getUtcDateKey();
        if (s.lastWheelSpinDateKey === todayKey && s.wheelTickets <= 0) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return null;
        }
        const usedFreeDaily = s.lastWheelSpinDateKey !== todayKey;
        const outcome = spinStreakMultiplierWheel(
          s.streakDay,
          s.characterLevel,
          s.profitPerHour,
          Math.random()
        );
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          lastWheelSpinDateKey: todayKey,
          wheelTickets: usedFreeDaily ? s.wheelTickets : Math.max(0, s.wheelTickets - 1),
          wheelSpinsLifetime: (s.wheelSpinsLifetime || 0) + 1,
          balanceCheese: s.balanceCheese + outcome.coinsWon,
          lifetimeMinedCheese: s.lifetimeMinedCheese + outcome.coinsWon,
          goldenKeys: s.goldenKeys + outcome.boxKeysWon,
          freeRefillsRemaining: s.freeRefillsRemaining + outcome.freeRefillsWon,
        });
        get().addToast(
          gT.wheelToastTitle(outcome.streakMultiplier),
          `+${outcome.coinsWon.toLocaleString('en-US')} 🧀`,
          'levelup'
        );
        return outcome;
      },

      createCheeseStakingVault: (planId, amountCheese) => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const plan = STAKING_VAULT_PLANS.find((p) => p.id === planId);
        if (!plan) return false;
        const cleanAmount = Math.round(amountCheese);
        if (cleanAmount < plan.minStakeCheese || s.balanceCheese < cleanAmount) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return false;
        }
        const now = Date.now();
        const newPos: StakingVaultPosition = {
          id: `stake_${now}_${Math.random().toString(36).slice(2, 6)}`,
          planId: plan.id,
          principalCheese: cleanAmount,
          startedAt: now,
          unlocksAt: now + plan.durationDays * 86_400 * 1000,
          yieldPercent: plan.yieldPercent,
          airdropBoostMultiplier: plan.airdropBoostMultiplier,
        };
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese - cleanAmount,
          stakedCheeseLaunchpool: (s.stakedCheeseLaunchpool || 0) + cleanAmount,
          activeStakingPositions: [...(s.activeStakingPositions || []), newPos],
        });
        get().addToast(
          gT.stakingCreatedToastTitle(plan.durationDays),
          gT.stakingCreatedToastDesc(
            cleanAmount.toLocaleString('en-US'),
            plan.yieldPercent,
            plan.airdropBoostMultiplier
          ),
          'levelup'
        );
        return true;
      },

      claimCheeseStakingVault: (positionId) => {
        const s = get();
        const gT = getGamificationI18n(s.lang);
        const pos = (s.activeStakingPositions || []).find((p) => p.id === positionId);
        if (!pos) return 0;
        const evalRes = evaluateStakingPosition(pos, Date.now());
        // Allow claiming anytime: if matured, pays 100% principal + full yield; if early unlock, pays principal + 50% of accrued yield
        const payout = evalRes.isMatured
          ? evalRes.totalMaturityPayoutCheese
          : pos.principalCheese + Math.round(evalRes.accruedYieldCheese * 0.5);
        const profitEarned = Math.max(0, payout - pos.principalCheese);
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + payout,
          lifetimeMinedCheese: s.lifetimeMinedCheese + profitEarned,
          stakedCheeseLaunchpool: Math.max(
            0,
            (s.stakedCheeseLaunchpool || 0) - pos.principalCheese
          ),
          activeStakingPositions: (s.activeStakingPositions || []).filter(
            (p) => p.id !== positionId
          ),
        });
        get().addToast(
          gT.stakingClaimedToastTitle,
          gT.stakingClaimedToastDesc(payout.toLocaleString('en-US')),
          'success'
        );
        return payout;
      },

      recoverUnclaimedStarsOrdersOnBoot: async () => {
        const s = get();
        if (!s.telegramId || isSyntheticGuestTelegramId(s.telegramId)) return 0;
        try {
          const resp = await fetch(
            `/api/telegram/unclaimed-stars-orders?telegramId=${encodeURIComponent(s.telegramId)}`,
            { headers: buildUserAuthHeaders() }
          );
          if (!resp.ok) return 0;
          const data = (await resp.json().catch(() => null)) as {
            ok?: boolean;
            orders?: Array<{
              orderId: string;
              sku: string;
              starsAmount: number;
              rewards?: Record<string, unknown>;
            }>;
          } | null;
          if (!data?.ok || !Array.isArray(data.orders) || data.orders.length === 0) {
            return 0;
          }
          let recoveredCount = 0;
          for (const ord of data.orders) {
            if (!ord?.orderId) continue;
            const claimResp = await fetch('/api/telegram/claim-stars-order', {
              method: 'POST',
              headers: buildUserAuthHeaders(),
              body: JSON.stringify({ orderId: ord.orderId, telegramId: s.telegramId }),
            });
            const claimJson = (await claimResp.json().catch(() => null)) as {
              ok?: boolean;
              alreadyClaimed?: boolean;
              order?: {
                sku: string;
                starsAmount: number;
                rewards?: Record<string, unknown>;
              };
            } | null;
            if (!claimResp.ok || !claimJson?.ok || claimJson.alreadyClaimed) continue;

            const settled = claimJson.order || ord;
            const sku = settled.sku || '';
            const starsCost = Math.max(1, Number(settled.starsAmount) || 1);
            const rewards = settled.rewards || {};
            const cur = get();

            if (sku.startsWith('luckybox_') && typeof rewards.boxId === 'string') {
              const bId = rewards.boxId as LuckyBoxId;
              const qty = Math.max(1, Number(rewards.quantity) || 1);
              set({
                starsSpentTotal: cur.starsSpentTotal + starsCost,
                starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
                luckyBoxInventory: {
                  ...DEFAULT_LUCKY_BOX_INVENTORY,
                  ...(cur.luckyBoxInventory || {}),
                  [bId]: (cur.luckyBoxInventory?.[bId] ?? 0) + qty,
                },
              });
            } else if (sku.startsWith('community_boost_') && typeof rewards.communityId === 'string') {
              const cid = rewards.communityId;
              const scoreAdded = Math.max(0, Number(rewards.scoreAdded) || starsCost * 5000);
              const rewardKeys = Math.max(0, Number(rewards.rewardKeys) || 0);
              const rewardShields = Math.max(0, Number(rewards.rewardShields) || 0);
              set({
                starsSpentTotal: cur.starsSpentTotal + starsCost,
                starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
                syndicateStarVotes: cur.syndicateStarVotes + starsCost,
                goldenKeys: cur.goldenKeys + rewardKeys,
                pvpLossShields: cur.pvpLossShields + rewardShields,
                communitiesList: (cur.communitiesList || []).map((c) =>
                  c.id === cid
                    ? {
                        ...c,
                        starsSupported: c.starsSupported + starsCost,
                        coinsAllTime: c.coinsAllTime + scoreAdded,
                        coinsWeekly: c.coinsWeekly + Math.round(scoreAdded * 0.6),
                        coinsDaily: c.coinsDaily + Math.round(scoreAdded * 0.35),
                      }
                    : c
                ),
              });
            } else if (sku.startsWith('syndicate_vote_')) {
              const poolAdd = Math.max(0, Number(rewards.syndicatePoolAdded) || starsCost * 5000);
              set({
                starsSpentTotal: cur.starsSpentTotal + starsCost,
                starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
                syndicateStarVotes: cur.syndicateStarVotes + starsCost,
                syndicatePool: cur.syndicatePool + poolAdd,
              });
            } else if (sku.startsWith('quiz_bypass_') && typeof rewards.cardId === 'string') {
              const cId = rewards.cardId;
              const pphAdd = Math.max(0, Number(rewards.pphAdded) || 0);
              const bCheese = Math.max(0, Number(rewards.bonusCheese) || 0);
              set({
                starsSpentTotal: cur.starsSpentTotal + starsCost,
                starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
                balanceCheese: cur.balanceCheese + bCheese,
                lifetimeMinedCheese: cur.lifetimeMinedCheese + bCheese,
                profitPerHour: cur.profitPerHour + pphAdd,
                cardLevels: { ...cur.cardLevels, [cId]: (cur.cardLevels[cId] || 0) + 1 },
              });
            } else {
              const cheese = Math.max(0, Number(rewards.cheese) || 0);
              const keys = Math.max(0, Number(rewards.keys) || 0);
              const tickets = Math.max(0, Number(rewards.tickets) || 0);
              const shields = Math.max(0, Number(rewards.shields) || 0);
              const botHours = Math.max(0, Number(rewards.botHours) || 0);
              const synHours = Math.max(0, Number(rewards.syndicateHours) || 0);
              const skinId = typeof rewards.skinId === 'string' ? sanitizeLegacySkinId(rewards.skinId) : '';
              set({
                starsSpentTotal: cur.starsSpentTotal + starsCost,
                starsPurchasesCount: (cur.starsPurchasesCount || 0) + 1,
                balanceCheese: cur.balanceCheese + cheese,
                lifetimeMinedCheese: cur.lifetimeMinedCheese + cheese,
                goldenKeys: cur.goldenKeys + keys,
                wheelTickets: cur.wheelTickets + tickets,
                pvpLossShields: cur.pvpLossShields + shields,
                autoBotExpiresAt: botHours
                  ? Math.max(Date.now(), cur.autoBotExpiresAt) + botHours * 3600 * 1000
                  : cur.autoBotExpiresAt,
                autoBotMaxHours: botHours ? Math.max(cur.autoBotMaxHours || 3, botHours) : cur.autoBotMaxHours,
                syndicateBoosterUntil: synHours
                  ? Math.max(Date.now(), cur.syndicateBoosterUntil) + synHours * 3600 * 1000
                  : cur.syndicateBoosterUntil,
                ownedSkins:
                  skinId && !cur.ownedSkins.includes(skinId)
                    ? [...cur.ownedSkins, skinId]
                    : cur.ownedSkins,
                equippedSkin: skinId || cur.equippedSkin,
              });
            }
            recoveredCount++;
          }
          if (recoveredCount > 0) {
            const curAfter = get();
            curAfter.addToast(
              curAfter.lang === 'fa' ? '⭐ خرید استارز بازیابی شد!' : '⭐ Stars Purchase Restored!',
              curAfter.lang === 'fa'
                ? `${recoveredCount} سفارش پرداخت‌شده با موفقیت به حساب شما اضافه شد.`
                : `${recoveredCount} paid order(s) restored to your vault.`,
              'stars'
            );
          }
          return recoveredCount;
        } catch {
          return 0;
        }
      },
    }),
    {
      name: BASE_PERSIST_STORAGE_KEY,
      storage: createJSONStorage(() => accountScopedStorage),
      version: 4,
      migrate: (persistedState: unknown, version: number) => {
        const st = (persistedState as Partial<GameState>) || {};
        if (version < 4 || Number(st.clientResetEpoch || 0) < CLIENT_HARD_RESET_EPOCH) {
          purgeClientGameStorageForReset();
          const preservedUid =
            Number(st.telegramId) > 0 ? Number(st.telegramId) : createInitialGuestTelegramId();
          const fresh = createFreshAccountDataDefaults(preservedUid);
          return {
            ...fresh,
            telegramId: preservedUid,
            username: st.username || fresh.username,
            telegramDisplayName: st.telegramDisplayName || fresh.telegramDisplayName,
            lang: st.lang || fresh.lang,
            initialStartLang: st.initialStartLang || st.lang || fresh.initialStartLang,
            manualSelectedLang: st.manualSelectedLang ?? null,
            clientResetEpoch: CLIENT_HARD_RESET_EPOCH,
          } as unknown as GameState;
        }
        return st as GameState;
      },
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<GameState>) || {};
        // CRITICAL MULTI-ACCOUNT GUARD: never merge another Telegram user's persisted state!
        const liveTgUid = resolveActiveTelegramUserIdSync();
        const persistedTid = Number(persisted.telegramId || 0);
        if (liveTgUid > 0 && persistedTid > 0 && persistedTid !== liveTgUid) {
          return {
            ...currentState,
            telegramId: liveTgUid,
          };
        }

        const cleanedCommunities = stripLegacyMockCommunities(persisted.communitiesList);
        const cleanedJoinedId =
          persisted.joinedCommunityId && LEGACY_MOCK_COMMUNITY_IDS.has(persisted.joinedCommunityId)
            ? null
            : persisted.joinedCommunityId ?? currentState.joinedCommunityId;
        const legacyQuestIds = new Set([
          'sponsor_vip_channel_1',
          'sponsor_insta_reel_2',
          'sponsor_x_retweet_3',
        ]);
        const cleanedQuests = Array.isArray(persisted.customSponsorQuests)
          ? persisted.customSponsorQuests.filter((q) => q && q.id && !legacyQuestIds.has(q.id))
          : currentState.customSponsorQuests;

        const hasRealStarsPurchase =
          (persisted.starsPurchasesCount || 0) > 0 && (persisted.starsSpentTotal || 0) > 0;
        const earnedGrandDailyBox = persisted.lastGrandDailyBonusClaimDate
          ? Math.min(5, Math.max(0, Number(persisted.luckyBoxInventory?.daily) || 0))
          : 0;
        const sanitizedInventory = hasRealStarsPurchase
          ? { ...DEFAULT_LUCKY_BOX_INVENTORY, ...(persisted.luckyBoxInventory || {}) }
          : {
              ...DEFAULT_LUCKY_BOX_INVENTORY,
              free_daily: persisted.lastFreeDailyBoxClaimDate === getUtcDateKey() ? 0 : 1,
              daily: earnedGrandDailyBox,
            };

        const mergedSkins = Array.isArray(persisted.ownedSkins)
          ? persisted.ownedSkins.map((id) => sanitizeLegacySkinId(id))
          : currentState.ownedSkins;
        const mergedBgs = Array.isArray(persisted.ownedBackgrounds)
          ? persisted.ownedBackgrounds.map((id) => sanitizeLegacyBackgroundId(id))
          : currentState.ownedBackgrounds;

        return {
          ...currentState,
          ...persisted,
          equippedSkin: sanitizeLegacySkinId(persisted.equippedSkin ?? currentState.equippedSkin),
          ownedSkins: mergedSkins,
          equippedBackground: sanitizeLegacyBackgroundId(
            persisted.equippedBackground ?? currentState.equippedBackground
          ),
          ownedBackgrounds: mergedBgs,
          luckyBoxInventory: sanitizedInventory,
          communitiesList: cleanedCommunities,
          joinedCommunityId: cleanedJoinedId,
          customSponsorQuests: cleanedQuests,
        };
      },
    }
  )
);
