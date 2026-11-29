import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LEVEL_SPECS } from '../../../shared/config/gameData';
import {
  LanguageCode,
  getTranslation,
  normalizeLanguageCode,
} from '../../../shared/i18n/dictionaries';
import { getGamificationI18n } from '../../../shared/i18n/gamificationI18n';
import { playSoundAndHaptic } from '../../../shared/audio/soundAndHaptics';
import {
  calculateDynamicScaledReward,
  calculateInactivityAssetBurn,
  calculateOfflineMiningReward,
  calculateRebirthMultiplier,
  evaluateCardMaintenanceStatus,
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
  username: string;
  telegramDisplayName: string;
  botStartedAtTimestamp: number;
  lang: LanguageCode;
  initialStartLang: string;
  manualSelectedLang: string | null;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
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
  toasts: ToastNotification[];

  // Master Bot Owner Panel State
  botOwnerConfig: BotOwnerConfig;
  customSponsorQuests: SponsorQuestConfig[];
  ownerBroadcastHistory: BroadcastHistoryItem[];

  // Actions
  setTab: (tab: NavTab) => void;
  setCitySubScreen: (sub: CitySubScreen) => void;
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
  buyLuckyBoxPack: (boxId: LuckyBoxId, quantity: 1 | 5 | 10, starsCost: number) => void;
  openLuckyBoxAndApplyReward: (boxId: LuckyBoxId, item: LuckyBoxLootItem, fallbackStarCost: number) => boolean;
  buyOrEquipSkin: (skinId: string, priceCheese: number, priceKeys: number) => boolean;
  equipSkin: (skinId: string) => void;
  equipBackground: (bgId: string) => void;
  equipFrame: (frameId: string) => void;
  claimTaskReward: (taskId: string, rewardCheese: number, rewardKeys: number) => boolean;
  claimDailyStreak: () => number;
  claimReferralCommission: () => number;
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
  ) => void;
  bypassCardQuizWithStars: (
    cardId: string,
    starsCost: number,
    pphAdded: number,
    bonusCheese?: number
  ) => void;
  voteSyndicateWithStars: (starsAmount: number) => void;
  stakeInLaunchpool: (amountCheese: number) => boolean;
  unstakeFromLaunchpool: () => number;
  saveCexPreclaim: (exchange: string, uid: string) => void;
  performOnchainCheckin: () => void;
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

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      telegramId: 918273645,
      username: 'GodratTrader',
      telegramDisplayName: 'ارباب موش‌ها | Godrat',
      botStartedAtTimestamp: Date.now(),
      lang: 'fa',
      initialStartLang: 'fa',
      manualSelectedLang: null,
      soundEnabled: true,
      hapticsEnabled: true,
      walletAddress: null,

      balanceCheese: 5000,
      lifetimeMinedCheese: 5000,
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
      toasts: [],

      botOwnerConfig: DEFAULT_BOT_OWNER_CONFIG,
      customSponsorQuests: INITIAL_SPONSOR_QUESTS,
      ownerBroadcastHistory: [],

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
              tier: 'epic',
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
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          starsSpentTotal: s.starsSpentTotal + (found.starsPrice || found.priceStars || 100),
          ownedSkins: [...s.ownedSkins, id],
          equippedSkin: id,
          previewLevelOverride: null,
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

        set({
          initialStartLang: resolvedInitial,
          lang: resolvedLang,
          telegramId: tgUser?.id || s.telegramId || 918273645,
          username: tgUser?.username || s.username || 'GodratTrader',
          telegramDisplayName: fullDisplayName || s.telegramDisplayName || 'ارباب موش‌ها | Godrat',
          botStartedAtTimestamp: s.botStartedAtTimestamp || Date.now() - 11 * 86400 * 1000,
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

      toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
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
        const totalBonus = doubleWithStars ? s.pendingOfflineCheese * 2 : s.pendingOfflineCheese;
        const addedStars = doubleWithStars ? 50 : 0;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);

        set({
          starsSpentTotal: s.starsSpentTotal + addedStars,
          starsPurchasesCount:
            addedStars > 0 ? (s.starsPurchasesCount || 0) + 1 : s.starsPurchasesCount || 0,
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
              if (i % 3 === 0) {
                playSoundAndHaptic('tap', cur.soundEnabled, cur.hapticsEnabled);
              }
              set((st) => ({
                balanceCheese: st.balanceCheese + delta,
                lifetimeMinedCheese: st.lifetimeMinedCheese + delta,
                lifetimePassiveCardCheese: (st.lifetimePassiveCardCheese || 0) + delta,
              }));
            }
          }, 260 + i * 48);
        }
      },

      openOfflineBonusModal: () => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        const fallbackBonus = Math.max(360, Math.round(s.profitPerHour * 3));
        set({
          pendingOfflineCheese: s.pendingOfflineCheese > 0 ? s.pendingOfflineCheese : fallbackBonus,
          pendingOfflineSeconds: s.pendingOfflineSeconds > 0 ? s.pendingOfflineSeconds : 10800,
        });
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
        const baseTap = Math.round((levelSpec.baseTap + s.tapBonusPower) * rebirthMult);
        const added =
          (isTurbo ? baseTap * 5 : baseTap) * globalEventMult * happyHour.tapMultiplier;

        if (!isTurbo && s.energyCurrent < baseTap) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return null;
        }

        const newBalance = s.balanceCheese + added;
        const newLifetime = s.lifetimeMinedCheese + added;
        const newEnergy = isTurbo ? s.energyCurrent : Math.max(0, s.energyCurrent - baseTap);

        // Check automatic level-up based on Lifetime Mined Cheese
        let newLevel = s.characterLevel;
        let levelReward = 0;
        let newMaxEnergy = s.energyMax;
        for (const spec of LEVEL_SPECS) {
          if (newLifetime >= spec.minLifetimeCheese && spec.level > newLevel) {
            newLevel = spec.level;
            levelReward += spec.rewardCheese;
            newMaxEnergy = Math.max(newMaxEnergy, spec.baseMaxEnergy);
          }
        }

        if (newLevel > s.characterLevel) {
          playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        } else {
          playSoundAndHaptic('tap', s.soundEnabled, s.hapticsEnabled);
        }

        set({
          balanceCheese: newBalance + levelReward,
          lifetimeMinedCheese: newLifetime,
          lifetimeTappedCheese: (s.lifetimeTappedCheese || 0) + added,
          totalTapsLifetime: (s.totalTapsLifetime || 0) + 1,
          characterLevel: newLevel,
          energyMax: newMaxEnergy,
          energyCurrent: newLevel > s.characterLevel ? newMaxEnergy : newEnergy,
          tapsToday: s.tapsToday + 1,
          lastActiveTimestamp: now,
          pendingLevelUpModal: newLevel > s.characterLevel ? newLevel : s.pendingLevelUpModal,
        });

        return { added, isTurbo: isTurbo || happyHour.isActive };
      },

      tickPassiveIncome: () => {
        const s = get();
        const now = Date.now();
        const cfg = s.botOwnerConfig || DEFAULT_BOT_OWNER_CONFIG;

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
        const passivePerSec =
          (s.profitPerHour / 3600) *
          rebirthMult *
          syndicateMult *
          globalEventMult *
          maintStatus.efficiencyMultiplier *
          warStatus.pphBuffMultiplier *
          synergyBonus.pphMultiplier;
        const newEnergy = Math.min(s.energyMax, s.energyCurrent + s.energyRegenRate);

        let newLevel = s.characterLevel;
        let levelReward = 0;
        const newLifetime = s.lifetimeMinedCheese + passivePerSec;
        for (const spec of LEVEL_SPECS) {
          if (newLifetime >= spec.minLifetimeCheese && spec.level > newLevel) {
            newLevel = spec.level;
            levelReward += spec.rewardCheese;
          }
        }

        set({
          balanceCheese: s.balanceCheese + passivePerSec + levelReward,
          lifetimeMinedCheese: newLifetime,
          lifetimePassiveCardCheese: (s.lifetimePassiveCardCheese || 0) + passivePerSec,
          characterLevel: newLevel,
          energyCurrent: newEnergy,
          lastActiveTimestamp: now,
          pendingLevelUpModal: newLevel > s.characterLevel ? newLevel : s.pendingLevelUpModal,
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
          const { earnedCheese, cappedSeconds } = calculateOfflineMiningReward(
            s.profitPerHour,
            effectiveSeconds,
            maxHours,
            rebirthMult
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
        playSoundAndHaptic(nextLvl >= 5 ? 'levelup' : 'success', s.soundEnabled, s.hapticsEnabled);

        const extraEnergy =
          cardId === 'm01_energy' ? 500 : cardId === 'm06_energy_extra' ? 1000 : 0;
        const extraTap =
          cardId === 'm02_profit_per_tap' ? 2 : cardId === 'm07_profit_per_tap_extra' ? 5 : 0;
        const extraRegen =
          cardId === 'm03_energy_recovery' ? 1 : cardId === 'm08_energy_recovery_extra' ? 2 : 0;

        set({
          balanceCheese: s.balanceCheese - effectiveCost + bonusCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + bonusCheese,
          lifetimeSpentCheese: (s.lifetimeSpentCheese || 0) + effectiveCost,
          profitPerHour: s.profitPerHour + pphAdded,
          energyMax: s.energyMax + extraEnergy,
          energyCurrent: Math.min(s.energyMax + extraEnergy, s.energyCurrent + extraEnergy),
          tapBonusPower: s.tapBonusPower + extraTap,
          energyRegenRate: s.energyRegenRate + extraRegen,
          upgradesToday: s.upgradesToday + 1,
          cardLevels: { ...s.cardLevels, [cardId]: nextLvl },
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

        let newLevel = s.characterLevel;
        let levelReward = 0;
        let newMaxEnergy = s.energyMax;
        for (const spec of LEVEL_SPECS) {
          if (newLifetime >= spec.minLifetimeCheese && spec.level > newLevel) {
            newLevel = spec.level;
            levelReward += spec.rewardCheese;
            newMaxEnergy = Math.max(newMaxEnergy, spec.baseMaxEnergy);
          }
        }

        set({
          balanceCheese: nextBalance + levelReward,
          lifetimeMinedCheese: newLifetime,
          characterLevel: newLevel,
          energyMax: newMaxEnergy,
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

      submitHypeVideo: (viewsEstimate) => {
        const s = get();
        const reward = Math.min(1000000000, Math.max(15000, viewsEstimate * 180));
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + reward,
          lifetimeMinedCheese: s.lifetimeMinedCheese + reward,
        });
        return reward;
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
          minFloor: 25_000,
        });
        const cMed = calculateDynamicScaledReward({
          multiplier: 0.45,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 100_000,
        });
        const cKeyPlus = calculateDynamicScaledReward({
          multiplier: 0.3,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 50_000,
        });
        const cJackpot = calculateDynamicScaledReward({
          multiplier: 1.5,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 500_000,
        });
        const cVault = calculateDynamicScaledReward({
          multiplier: 0.35,
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot: snap,
          minFloor: 75_000,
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

      buyLuckyBoxPack: (boxId, quantity, starsCost) => {
        const s = get();
        const currentOwned = s.luckyBoxInventory?.[boxId] ?? 0;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          starsSpentTotal: s.starsSpentTotal + starsCost,
          starsPurchasesCount: (s.starsPurchasesCount || 0) + 1,
          luckyBoxInventory: {
            ...DEFAULT_LUCKY_BOX_INVENTORY,
            ...(s.luckyBoxInventory || {}),
            [boxId]: currentOwned + quantity,
          },
        });
      },

      openLuckyBoxAndApplyReward: (boxId, rawItem, fallbackStarCost) => {
        const s = get();
        const inv = {
          ...DEFAULT_LUCKY_BOX_INVENTORY,
          ...(s.luckyBoxInventory || {}),
        };
        const currentOwned = inv[boxId] ?? 0;
        const nextOwned = currentOwned > 0 ? currentOwned - 1 : 0;
        const extraStarsSpent = currentOwned > 0 ? 0 : fallbackStarCost;

        const activitySnapshot = {
          cardLevels: s.cardLevels,
          streakDay: s.streakDay,
          completedQuestsCount: s.claimedTaskIds?.length || 0,
          negotiationBattlesTotal: s.negotiationBattlesTotal,
          referralsCount: s.referralsCount,
          totalTapsLifetime: s.totalTapsLifetime,
          luckyBoxesOpenedTotal: s.luckyBoxesOpenedTotal,
        };

        const item = scaleLuckyBoxLootItemForUser(rawItem, fallbackStarCost || 100, {
          characterLevel: s.characterLevel,
          profitPerHour: s.profitPerHour,
          activitySnapshot,
        });

        let addedCheese = 0;
        let addedKeys = 0;
        let addedShields = 0;
        let addedPph = 0;
        let addedEnergyCapacity = 0;
        let addedReferrals = 0;
        let addedUnclaimedRefCheese = 0;
        let nextAutoBotExpiresAt = s.autoBotExpiresAt;
        let nextOwnedSkins = s.ownedSkins;
        let nextEquippedSkin = s.equippedSkin;
        let nextOwnedBackgrounds = s.ownedBackgrounds;
        let nextEquippedBackground = s.equippedBackground;
        let nextOwnedFrames = s.ownedFrames || ['frame_basic_starter_bronze'];
        let nextEquippedFrame = s.equippedFrame || 'frame_basic_starter_bronze';

        if (item.rewardType === 'avatar' && item.skinId) {
          if (!s.ownedSkins.includes(item.skinId)) {
            nextOwnedSkins = [...s.ownedSkins, item.skinId];
            const bonusPct =
              item.avatarTier === 'epic' ? 0.35 : item.avatarTier === 'premium' ? 0.2 : 0.1;
            addedPph += Math.max(50, Math.round(s.profitPerHour * bonusPct));
          } else {
            // Duplicate avatar converts to dynamic level+activity scaled coin compensation (min 1,500,000)
            addedCheese += calculateDynamicScaledReward({
              multiplier: 2.0,
              characterLevel: s.characterLevel,
              profitPerHour: s.profitPerHour,
              activitySnapshot,
              minFloor: 1_500_000,
            });
          }
          nextEquippedSkin = item.skinId;
        } else if (item.rewardType === 'background' && item.backgroundId) {
          if (!s.ownedBackgrounds.includes(item.backgroundId)) {
            nextOwnedBackgrounds = [...s.ownedBackgrounds, item.backgroundId];
            addedPph += Math.max(40, Math.round(s.profitPerHour * 0.15));
          } else {
            addedCheese += calculateDynamicScaledReward({
              multiplier: 0.85,
              characterLevel: s.characterLevel,
              profitPerHour: s.profitPerHour,
              activitySnapshot,
              minFloor: 500_000,
            });
          }
          nextEquippedBackground = item.backgroundId;
        } else if (item.rewardType === 'frame' && item.frameId) {
          if (!nextOwnedFrames.includes(item.frameId)) {
            nextOwnedFrames = [...nextOwnedFrames, item.frameId];
            const frameBonusPct =
              item.avatarTier === 'epic' ? 0.26 : item.avatarTier === 'premium' ? 0.15 : 0.06;
            addedPph += Math.max(35, Math.round(s.profitPerHour * frameBonusPct));
          } else {
            addedCheese += calculateDynamicScaledReward({
              multiplier: 0.75,
              characterLevel: s.characterLevel,
              profitPerHour: s.profitPerHour,
              activitySnapshot,
              minFloor: 450_000,
            });
          }
          nextEquippedFrame = item.frameId;
        } else if (item.rewardType === 'teddy_friend') {
          const friendsWon = Math.max(1, item.amount || 1);
          const perFriendBonus = calculateDynamicScaledReward({
            multiplier: 0.45,
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot,
            minFloor: 50_000,
          });
          addedReferrals += friendsWon;
          addedUnclaimedRefCheese += friendsWon * perFriendBonus;
          addedCheese += friendsWon * perFriendBonus;
        } else if (item.rewardType === 'offline_boost') {
          // Offline mining hours are ONLY purchased from the Store (not Lucky Boxes); Lucky Box awards instant coin bonus
          const boostHours = Math.max(6, item.amount || 6);
          const dynamicOfflineBonus = calculateDynamicScaledReward({
            multiplier: boostHours * 0.35,
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot,
            minFloor: 75_000,
          });
          addedCheese += Math.max(dynamicOfflineBonus, Math.round(s.profitPerHour * boostHours));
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
            multiplier: 0.3,
            characterLevel: s.characterLevel,
            profitPerHour: s.profitPerHour,
            activitySnapshot,
            minFloor: 50_000,
          });
        }

        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        const newLifetime = s.lifetimeMinedCheese + addedCheese;
        let newLevel = s.characterLevel;
        let newMaxEnergy = s.energyMax + addedEnergyCapacity;
        for (const spec of LEVEL_SPECS) {
          if (newLifetime >= spec.minLifetimeCheese && spec.level > newLevel) {
            newLevel = spec.level;
            newMaxEnergy = Math.max(newMaxEnergy, spec.baseMaxEnergy + addedEnergyCapacity);
          }
        }

        set({
          starsSpentTotal: s.starsSpentTotal + extraStarsSpent,
          starsPurchasesCount:
            extraStarsSpent > 0 ? (s.starsPurchasesCount || 0) + 1 : s.starsPurchasesCount || 0,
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
            boxId === 'free_daily' ? getUtcDateKey() : s.lastFreeDailyBoxClaimDate,
          luckyBoxInventory: {
            ...inv,
            [boxId]: boxId === 'free_daily' ? 0 : nextOwned,
          },
          balanceCheese: s.balanceCheese + addedCheese,
          lifetimeMinedCheese: newLifetime,
          characterLevel: newLevel,
          energyMax: newMaxEnergy,
          energyCurrent: addedEnergyCapacity > 0 ? newMaxEnergy : s.energyCurrent,
          pendingLevelUpModal: null,
          goldenKeys: s.goldenKeys + addedKeys,
          pvpLossShields: s.pvpLossShields + addedShields,
          profitPerHour: s.profitPerHour + addedPph,
          referralsCount: s.referralsCount + addedReferrals,
          unclaimedReferralCheese: s.unclaimedReferralCheese + addedUnclaimedRefCheese,
          autoBotExpiresAt: nextAutoBotExpiresAt,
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
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          equippedSkin: skinId,
          ownedSkins: s.ownedSkins.includes(skinId) ? s.ownedSkins : [...s.ownedSkins, skinId],
          previewLevelOverride: null,
        });
      },

      equipBackground: (bgId) => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        set({
          equippedBackground: bgId,
          ownedBackgrounds: s.ownedBackgrounds.includes(bgId)
            ? s.ownedBackgrounds
            : [...s.ownedBackgrounds, bgId],
          previewLevelOverride: null,
        });
      },

      equipFrame: (frameId) => {
        const s = get();
        playSoundAndHaptic('click', s.soundEnabled, s.hapticsEnabled);
        const currentOwned = s.ownedFrames || ['frame_basic_starter_bronze'];
        set({
          equippedFrame: frameId,
          ownedFrames: currentOwned.includes(frameId)
            ? currentOwned
            : [...currentOwned, frameId],
        });
      },

      claimTaskReward: (taskId, rewardCheese, rewardKeys) => {
        const s = get();
        if (s.claimedTaskIds.includes(taskId)) return false;
        playSoundAndHaptic('success', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + rewardCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + rewardCheese,
          goldenKeys: s.goldenKeys + rewardKeys,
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
          minFloor: nextDay * 25_000,
        });
        const bonusKeys = nextDay % 7 === 0 ? 1 : 0;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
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
        const newId = `comm_user_${Date.now()}`;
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
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        const updated = list.map((c) => {
          if (c.id !== communityId) return c;
          return {
            ...c,
            starsSupported: c.starsSupported + starsCost,
            coinsAllTime: c.coinsAllTime + scoreAdded,
            coinsWeekly: c.coinsWeekly + Math.round(scoreAdded * 0.6),
            coinsDaily: c.coinsDaily + Math.round(scoreAdded * 0.35),
          };
        });

        set({
          communitiesList: updated,
          starsSpentTotal: s.starsSpentTotal + starsCost,
          syndicateStarVotes: s.syndicateStarVotes + starsCost,
          goldenKeys: s.goldenKeys + rewardKeys,
          pvpLossShields: s.pvpLossShields + rewardShields,
        });
      },

      triggerPrestigeRebirth: () => {
        const s = get();
        // Allow Rebirth if characterLevel >= 10 OR lifetimeMinedCheese >= 1,000,000
        if (s.characterLevel < 10 && s.lifetimeMinedCheese < 1000000) {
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

      buyWithTelegramStars: (sku, starsCost, rewards) => {
        const s = get();
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);

        const applyRewards = () => {
          const cur = get();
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
              ? Math.max(Date.now(), cur.syndicateBoosterUntil) + rewards.syndicateHours * 3600 * 1000
              : cur.syndicateBoosterUntil,
            ownedSkins: newOwnedSkins,
            equippedSkin: rewards.skinId || cur.equippedSkin,
          });
        };

        // Apply immediately for responsive UX and also request real Telegram XTR invoice if Bot Token is active
        applyRewards();

        if (typeof window !== 'undefined') {
          fetch('/api/telegram/create-stars-invoice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sku,
              title: `JustRats VIP (${starsCost} ⭐)`,
              description: '100% Refundable in GRAM Airdrop',
              starsAmount: starsCost,
              telegramId: s.telegramId,
            }),
          })
            .then((r) => r.json())
            .then((data: { ok?: boolean; invoiceLink?: string | null }) => {
              const tgWebApp = (
                window as unknown as {
                  Telegram?: {
                    WebApp?: {
                      openInvoice?: (url: string, cb?: (status: string) => void) => void;
                    };
                  };
                }
              ).Telegram?.WebApp;
              if (data?.ok && data.invoiceLink && typeof tgWebApp?.openInvoice === 'function') {
                tgWebApp.openInvoice(data.invoiceLink);
              }
            })
            .catch(() => {});
        }
      },

      bypassCardQuizWithStars: (cardId, starsCost, pphAdded, bonusCheese = 0) => {
        const s = get();
        const currentLvl = s.cardLevels[cardId] || 0;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          starsSpentTotal: s.starsSpentTotal + starsCost,
          starsPurchasesCount: (s.starsPurchasesCount || 0) + 1,
          balanceCheese: s.balanceCheese + bonusCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + bonusCheese,
          profitPerHour: s.profitPerHour + pphAdded,
          upgradesToday: s.upgradesToday + 1,
          cardLevels: { ...s.cardLevels, [cardId]: currentLvl + 1 },
        });
      },

      voteSyndicateWithStars: (starsAmount) => {
        const s = get();
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          starsSpentTotal: s.starsSpentTotal + starsAmount,
          starsPurchasesCount: (s.starsPurchasesCount || 0) + 1,
          syndicateStarVotes: s.syndicateStarVotes + starsAmount,
          syndicatePool: s.syndicatePool + starsAmount * 5000,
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
        if (s.stakedCheeseLaunchpool <= 0) return 0;
        const yieldBonus = Math.round(s.stakedCheeseLaunchpool * 0.08);
        const totalReturned = s.stakedCheeseLaunchpool + yieldBonus;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + totalReturned,
          lifetimeMinedCheese: s.lifetimeMinedCheese + yieldBonus,
          stakedCheeseLaunchpool: 0,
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
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          onchainCheckinsCount: s.onchainCheckinsCount + 1,
          balanceCheese: s.balanceCheese + 150000,
          lifetimeMinedCheese: s.lifetimeMinedCheese + 150000,
        });
      },

      claimAccountAgeReward: () => {
        const s = get();
        if (s.accountAgeScanned) return false;
        const reward = s.accountAgeYears * 45000;
        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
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
            window.localStorage.removeItem('justrats_stock_slots_v3');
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
            window.localStorage.removeItem('justrats_stock_slots_v3');
          }
        } catch {
          // ignore
        }
        set({
          lastDailyResetDateUtc: getUtcDateKey(),
          lastFreeDailyBoxClaimDate: null,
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
          return { ok: false, messageFa: 'لطفاً یک کد هدیه معتبر وارد کنید.' };
        }

        const alreadyRedeemed = (s.redeemedPromoCodes || []).includes(clean);
        if (alreadyRedeemed) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return { ok: false, messageFa: 'شما قبلاً از این کد هدیه استفاده کرده‌اید.' };
        }

        let catalog: OwnerPromoCode[] = INITIAL_PROMO_CODES;
        try {
          if (typeof window !== 'undefined') {
            const rawSaved = window.localStorage.getItem('owner_promo_codes_v1');
            if (rawSaved) {
              const parsed = JSON.parse(rawSaved);
              if (Array.isArray(parsed) && parsed.length > 0) {
                catalog = parsed;
              }
            }
          }
        } catch {
          // fallback to INITIAL_PROMO_CODES
        }

        const target = catalog.find((p) => p.code.toUpperCase() === clean);
        if (!target) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return { ok: false, messageFa: 'کد هدیه واردشده وجود ندارد یا منقضی شده است.' };
        }
        if (!target.isActive) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return { ok: false, messageFa: 'این کد هدیه توسط مدیر غیرفعال شده است.' };
        }
        if (target.maxUses > 0 && target.usedCount >= target.maxUses) {
          playSoundAndHaptic('error', s.soundEnabled, s.hapticsEnabled);
          return { ok: false, messageFa: 'ظرفیت استفاده از این کد هدیه تکمیل شده است.' };
        }

        const rewardCoins = Math.max(10_000, Number(target.rewardCoins) || 500_000);
        const updatedCatalog = catalog.map((p) =>
          p.id === target.id ? { ...p, usedCount: (p.usedCount || 0) + 1 } : p
        );
        try {
          if (typeof window !== 'undefined') {
            window.localStorage.setItem('owner_promo_codes_v1', JSON.stringify(updatedCatalog));
          }
        } catch {
          // ignore
        }

        playSoundAndHaptic('levelup', s.soundEnabled, s.hapticsEnabled);
        set({
          balanceCheese: s.balanceCheese + rewardCoins,
          lifetimeMinedCheese: s.lifetimeMinedCheese + rewardCoins,
          redeemedPromoCodes: [...(s.redeemedPromoCodes || []), clean],
        });

        get().addToast(
          `🎁 کد هدیه ${clean} ثبت شد!`,
          `+${rewardCoins.toLocaleString('en-US')} سکه به حساب شما واریز شد.`,
          'levelup'
        );

        return {
          ok: true,
          messageFa: `+${rewardCoins.toLocaleString('en-US')} سکه دریافت شد!`,
          rewardCoins,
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
    }),
    {
      name: 'justrats-xempire-v12-prod',
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<GameState>) || {};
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
        return {
          ...currentState,
          ...persisted,
          communitiesList: cleanedCommunities,
          joinedCommunityId: cleanedJoinedId,
          customSponsorQuests: cleanedQuests,
        };
      },
    }
  )
);
