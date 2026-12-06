import { LEVEL_SPECS } from '../config/gameData';
import { ACADEMY_CARDS } from '../config/academyCurriculum';
import {
  TRADER_AVATARS_CATALOG,
  TRADER_BACKGROUNDS_CATALOG,
} from '../config/traderAvatarsCatalog';
import { AVATAR_FRAMES_CATALOG } from '../config/avatarFramesCatalog';
import { calculateRebirthMultiplier } from './economyEngine';
import { LuckyBoxId } from './luckyBoxEngine';

export type ProfileStatCategory =
  | 'identity'
  | 'mining'
  | 'stars_airdrop'
  | 'progression'
  | 'social_pvp';

export interface ProfileStatRow {
  id: string;
  category: ProfileStatCategory;
  labelFa: string;
  subLabelFa?: string;
  valueFormatted: string;
  accentColor?: 'default' | 'gold' | 'emerald' | 'sky' | 'purple' | 'rose';
  copyValue?: string;
}

export interface CollectionRarityBreakdown {
  epicAvatarsOwned: number;
  epicAvatarsTotal: number;
  premiumAvatarsOwned: number;
  premiumAvatarsTotal: number;
  basicAvatarsOwned: number;
  basicAvatarsTotal: number;
  totalAvatarsOwned: number;
  totalAvatarsCatalog: number;

  epicFramesOwned: number;
  epicFramesTotal: number;
  premiumFramesOwned: number;
  premiumFramesTotal: number;
  basicFramesOwned: number;
  basicFramesTotal: number;
  totalFramesOwned: number;
  totalFramesCatalog: number;

  epicBackgroundsOwned: number;
  epicBackgroundsTotal: number;
  premiumBackgroundsOwned: number;
  premiumBackgroundsTotal: number;
  basicBackgroundsOwned: number;
  basicBackgroundsTotal: number;
  totalBackgroundsOwned: number;
  totalBackgroundsCatalog: number;

  activeAvatarPphBonusPct: number;
  activeAvatarTapBonusPct: number;
  activeFramePphBonusPct: number;
  activeFrameTapBonusPct: number;
  activeBackgroundPphBonusPct: number;
  totalActivePphBonusPct: number;
  totalActiveTapBonusPct: number;

  collectionAirdropPoints: number;
  collectionRankTitleFa: string;
}

export interface UserProfileSnapshotInput {
  telegramId: number;
  username: string;
  telegramDisplayName: string;
  accountAgeYears: number;
  isTelegramPremium?: boolean;
  walletAddress: string | null;
  botStartedAtTimestamp: number;
  nowTimestamp: number;
  joinDayOfYear: number;
  streakDay: number;

  balanceCheese: number;
  lifetimeMinedCheese: number;
  lifetimeTappedCheese: number;
  lifetimePassiveCardCheese: number;
  lifetimeSpentCheese: number;
  totalTapsLifetime: number;
  tapsToday: number;
  profitPerHour: number;
  tapBonusPower: number;
  characterLevel: number;
  rebirthCount: number;
  energyCurrent: number;
  energyMax: number;
  energyRegenRate: number;
  freeRefillsRemaining: number;
  turboBoostsRemaining: number;
  autoBotExpiresAt: number;
  autoBotMaxHours?: number;
  syndicateBoosterUntil: number;

  starsSpentTotal: number;
  starsPurchasesCount: number;
  goldenKeys?: number;
  wheelTickets?: number;
  luckyBoxesOpenedTotal: number;
  luckyBoxInventory: Partial<Record<LuckyBoxId, number>>;
  freeDailyBoxClaimedToday?: boolean;
  stakedCheeseLaunchpool?: number;
  onchainCheckinsCount?: number;
  cexPreclaimExchange?: string;
  cexPreclaimUid?: string;

  cardLevels: Record<string, number>;
  upgradesToday: number;
  ownedSkins?: string[];
  ownedFrames?: string[];
  ownedBackgrounds?: string[];
  equippedSkinId?: string;
  equippedFrameId?: string;
  equippedBackgroundId?: string;
  ownedSkinsCount: number;
  customSkinsCount: number;
  ownedBackgroundsCount: number;
  ownedFramesCount?: number;
  equippedSkinTitleFa: string;
  equippedFrameTitleFa?: string;
  badgesCount: number;

  investedFundsCountToday?: number;
  negotiationWins: number;
  negotiationBattlesTotal: number;
  negotiationXp: number;
  negotiationTotalWonCheese: number;
  pvpLossShields: number;
  joinedCommunityName: string | null;
  referralsCount: number;
  unclaimedReferralCheese: number;
  claimedQuestsCount: number;
  morseWordsCount: number;
  candlePuzzleSolvedToday: boolean;
  riddleSolvedToday: boolean;
  rebusSolvedToday?: boolean;
  dailyRewardClaimedToday?: boolean;
}

export interface ComputedUserProfileReport {
  daysInBot: number;
  formattedStartDateFa: string;
  effectivePph: number;
  tapPowerPerClick: number;
  levelTitleFa: string;
  levelProgressPct: number;
  nextLevelMinCheese: number | null;
  totalCardsUpgradedLevels: number;
  unlockedCardsCount: number;
  totalLuckyBoxesInInventory: number;
  pvpWinRatePct: number;
  tapSharePct: number;
  passiveCardSharePct: number;
  otherRewardsSharePct: number;
  otherRewardsCheese: number;
  collectionBreakdown: CollectionRarityBreakdown;
  rows: ProfileStatRow[];
}

export function formatFullNumberEn(num: number): string {
  return Math.floor(Math.max(0, num)).toLocaleString('en-US');
}

export function formatCompactNumberEn(num: number): string {
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000_000) return `${(num / 1_000_000_000_000).toFixed(2)}T`;
  if (abs >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `${(num / 1_000).toFixed(1)}K`;
  return Math.floor(num).toLocaleString('en-US');
}

export function computeCollectionRarityBreakdown(
  input: UserProfileSnapshotInput
): CollectionRarityBreakdown {
  const ownedSkinSet = new Set<string>(input.ownedSkins || ['default_rat']);
  for (const av of TRADER_AVATARS_CATALOG) {
    if (av.unlockLevel !== undefined && av.unlockLevel <= input.characterLevel) {
      ownedSkinSet.add(av.id);
    }
  }

  const ownedFrameSet = new Set<string>(
    input.ownedFrames && input.ownedFrames.length > 0
      ? input.ownedFrames
      : ['frame_basic_starter_bronze']
  );
  for (const fr of AVATAR_FRAMES_CATALOG) {
    if (fr.unlockType === 'free_starter' || (fr.unlockLevel && fr.unlockLevel <= input.characterLevel)) {
      ownedFrameSet.add(fr.id);
    }
  }

  const ownedBgSet = new Set<string>(input.ownedBackgrounds || ['bg_lvl1_bronze_vault']);
  for (const bg of TRADER_BACKGROUNDS_CATALOG) {
    if (bg.unlockLevel !== undefined && bg.unlockLevel <= input.characterLevel) {
      ownedBgSet.add(bg.id);
    }
  }

  const epicAvatarsTotal = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'epic').length;
  const premiumAvatarsTotal = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'premium').length;
  const basicAvatarsTotal = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'basic').length;

  let epicAvatarsOwned = TRADER_AVATARS_CATALOG.filter(
    (a) => a.tier === 'epic' && ownedSkinSet.has(a.id)
  ).length;
  let premiumAvatarsOwned = TRADER_AVATARS_CATALOG.filter(
    (a) => a.tier === 'premium' && ownedSkinSet.has(a.id)
  ).length;
  const basicAvatarsOwned = TRADER_AVATARS_CATALOG.filter(
    (a) => a.tier === 'basic' && ownedSkinSet.has(a.id)
  ).length;

  if (!input.ownedSkins && input.ownedSkinsCount > basicAvatarsOwned) {
    const extra = input.ownedSkinsCount - basicAvatarsOwned;
    premiumAvatarsOwned += Math.ceil(extra / 2);
    epicAvatarsOwned += Math.floor(extra / 2);
  }

  // Every custom Photo-to-Mouse avatar generated with Stars counts as an Epic item
  epicAvatarsOwned += Math.max(0, input.customSkinsCount || 0);

  const totalAvatarsOwned =
    epicAvatarsOwned + premiumAvatarsOwned + basicAvatarsOwned;

  const epicFramesTotal = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === 'epic').length;
  const premiumFramesTotal = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === 'premium').length;
  const basicFramesTotal = AVATAR_FRAMES_CATALOG.filter((f) => f.tier === 'basic').length;

  const epicFramesOwned = AVATAR_FRAMES_CATALOG.filter(
    (f) => f.tier === 'epic' && ownedFrameSet.has(f.id)
  ).length;
  const premiumFramesOwned = AVATAR_FRAMES_CATALOG.filter(
    (f) => f.tier === 'premium' && ownedFrameSet.has(f.id)
  ).length;
  const basicFramesOwned = AVATAR_FRAMES_CATALOG.filter(
    (f) => f.tier === 'basic' && ownedFrameSet.has(f.id)
  ).length;
  const totalFramesOwned = epicFramesOwned + premiumFramesOwned + basicFramesOwned;

  const epicBackgroundsTotal = TRADER_BACKGROUNDS_CATALOG.filter((b) => b.tier === 'epic').length;
  const premiumBackgroundsTotal = TRADER_BACKGROUNDS_CATALOG.filter(
    (b) => b.tier === 'premium'
  ).length;
  const basicBackgroundsTotal = TRADER_BACKGROUNDS_CATALOG.filter((b) => b.tier === 'basic').length;

  const epicBackgroundsOwned = TRADER_BACKGROUNDS_CATALOG.filter(
    (b) => b.tier === 'epic' && ownedBgSet.has(b.id)
  ).length;
  const premiumBackgroundsOwned = TRADER_BACKGROUNDS_CATALOG.filter(
    (b) => b.tier === 'premium' && ownedBgSet.has(b.id)
  ).length;
  const basicBackgroundsOwned = TRADER_BACKGROUNDS_CATALOG.filter(
    (b) => b.tier === 'basic' && ownedBgSet.has(b.id)
  ).length;
  const totalBackgroundsOwned =
    epicBackgroundsOwned + premiumBackgroundsOwned + basicBackgroundsOwned;

  const activeAvatar =
    TRADER_AVATARS_CATALOG.find((a) => a.id === input.equippedSkinId) ||
    TRADER_AVATARS_CATALOG.find((a) => a.unlockLevel === input.characterLevel) ||
    TRADER_AVATARS_CATALOG[0];

  const activeFrame =
    AVATAR_FRAMES_CATALOG.find((f) => f.id === input.equippedFrameId) ||
    AVATAR_FRAMES_CATALOG[0];

  const activeBg =
    TRADER_BACKGROUNDS_CATALOG.find((b) => b.id === input.equippedBackgroundId) ||
    TRADER_BACKGROUNDS_CATALOG.find((b) => b.unlockLevel === input.characterLevel) ||
    TRADER_BACKGROUNDS_CATALOG[0];

  const activeAvatarPphBonusPct = activeAvatar?.pphBonusPct || 0;
  const activeAvatarTapBonusPct = activeAvatar?.tapBonusPct || 0;
  const activeFramePphBonusPct = activeFrame?.pphBonusPct || 0;
  const activeFrameTapBonusPct = activeFrame?.tapBonusPct || 0;
  const activeBackgroundPphBonusPct = activeBg?.pphBonusPct || 0;

  const totalActivePphBonusPct =
    activeAvatarPphBonusPct + activeFramePphBonusPct + activeBackgroundPphBonusPct;
  const totalActiveTapBonusPct = activeAvatarTapBonusPct + activeFrameTapBonusPct;

  const collectionAirdropPoints =
    epicAvatarsOwned * 500 +
    premiumAvatarsOwned * 220 +
    basicAvatarsOwned * 60 +
    epicFramesOwned * 350 +
    premiumFramesOwned * 160 +
    basicFramesOwned * 45 +
    epicBackgroundsOwned * 300 +
    premiumBackgroundsOwned * 140 +
    basicBackgroundsOwned * 40;

  const totalEpicItems = epicAvatarsOwned + epicFramesOwned + epicBackgroundsOwned;
  const totalPremiumItems =
    premiumAvatarsOwned + premiumFramesOwned + premiumBackgroundsOwned;

  let collectionRankTitleFa = 'کلکسیونر پایه';
  if (totalEpicItems >= 10) {
    collectionRankTitleFa = 'امپراتور کلکسیون حماسی';
  } else if (totalEpicItems >= 3) {
    collectionRankTitleFa = 'نهنگ کلکسیونر حماسی';
  } else if (totalEpicItems >= 1 || totalPremiumItems >= 3) {
    collectionRankTitleFa = 'کلکسیونر پریمیوم و حماسی';
  } else if (totalPremiumItems >= 1) {
    collectionRankTitleFa = 'کلکسیونر پریمیوم';
  }

  return {
    epicAvatarsOwned,
    epicAvatarsTotal,
    premiumAvatarsOwned,
    premiumAvatarsTotal,
    basicAvatarsOwned,
    basicAvatarsTotal,
    totalAvatarsOwned,
    totalAvatarsCatalog: TRADER_AVATARS_CATALOG.length,

    epicFramesOwned,
    epicFramesTotal,
    premiumFramesOwned,
    premiumFramesTotal,
    basicFramesOwned,
    basicFramesTotal,
    totalFramesOwned,
    totalFramesCatalog: AVATAR_FRAMES_CATALOG.length,

    epicBackgroundsOwned,
    epicBackgroundsTotal,
    premiumBackgroundsOwned,
    premiumBackgroundsTotal,
    basicBackgroundsOwned,
    basicBackgroundsTotal,
    totalBackgroundsOwned,
    totalBackgroundsCatalog: TRADER_BACKGROUNDS_CATALOG.length,

    activeAvatarPphBonusPct,
    activeAvatarTapBonusPct,
    activeFramePphBonusPct,
    activeFrameTapBonusPct,
    activeBackgroundPphBonusPct,
    totalActivePphBonusPct,
    totalActiveTapBonusPct,

    collectionAirdropPoints,
    collectionRankTitleFa,
  };
}

export function computeUserProfileReport(
  input: UserProfileSnapshotInput
): ComputedUserProfileReport {
  const elapsedMs = Math.max(0, input.nowTimestamp - input.botStartedAtTimestamp);
  const daysInBot = Math.max(1, Math.floor(elapsedMs / (1000 * 60 * 60 * 24)) + 1);

  let formattedStartDateFa = '۱۴۰۵/۰۸/۰۱';
  try {
    formattedStartDateFa = new Date(input.botStartedAtTimestamp).toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    formattedStartDateFa = '۱۴۰۵/۰۸/۰۱';
  }

  const levelSpec =
    LEVEL_SPECS.find((l) => l.level === input.characterLevel) || LEVEL_SPECS[0];
  const nextLevelSpec = LEVEL_SPECS.find((l) => l.level === input.characterLevel + 1);

  const rebirthMult = calculateRebirthMultiplier(input.rebirthCount);
  const syndicateMult = input.nowTimestamp < input.syndicateBoosterUntil ? 1.2 : 1.0;
  const effectivePph = Math.round(input.profitPerHour * rebirthMult * syndicateMult);
  const tapPowerPerClick = Math.round((levelSpec.baseTap + input.tapBonusPower) * rebirthMult);

  const levelProgressPct = nextLevelSpec
    ? Math.min(
        100,
        Math.max(0, Math.floor((input.lifetimeMinedCheese / nextLevelSpec.minLifetimeCheese) * 100))
      )
    : 100;

  const cardLevelValues = Object.values(input.cardLevels || {});
  const unlockedCardsCount = cardLevelValues.filter((lvl) => lvl > 0).length;
  const totalCardsUpgradedLevels = cardLevelValues.reduce((acc, lvl) => acc + lvl, 0);

  const totalLuckyBoxesInInventory = Object.values(input.luckyBoxInventory || {}).reduce(
    (acc, count) => acc + (count || 0),
    0
  );

  const totalBattles = Math.max(input.negotiationBattlesTotal, input.negotiationWins);
  const pvpWinRatePct =
    totalBattles > 0 ? Math.round((input.negotiationWins / totalBattles) * 100) : 0;

  const safeLifetime = Math.max(
    1,
    input.lifetimeMinedCheese,
    input.lifetimeTappedCheese + input.lifetimePassiveCardCheese
  );
  const clampedTapped = Math.min(safeLifetime, Math.max(0, input.lifetimeTappedCheese));
  const clampedPassive = Math.min(
    safeLifetime - clampedTapped,
    Math.max(0, input.lifetimePassiveCardCheese)
  );
  const otherRewardsCheese = Math.max(0, safeLifetime - clampedTapped - clampedPassive);

  const tapSharePct = Math.round((clampedTapped / safeLifetime) * 100);
  const passiveCardSharePct = Math.round((clampedPassive / safeLifetime) * 100);
  const otherRewardsSharePct = Math.max(0, 100 - tapSharePct - passiveCardSharePct);

  const autoBotActive = input.nowTimestamp < input.autoBotExpiresAt;
  const autoBotHoursLeft = autoBotActive
    ? Math.max(1, Math.ceil((input.autoBotExpiresAt - input.nowTimestamp) / (1000 * 3600)))
    : 0;

  const normalizedUsername = input.username.startsWith('@')
    ? input.username
    : `@${input.username}`;

  const collectionBreakdown = computeCollectionRarityBreakdown(input);

  const dailyPuzzlesCompletedCount =
    (input.morseWordsCount > 0 ? 1 : 0) +
    (input.riddleSolvedToday ? 1 : 0) +
    (input.rebusSolvedToday ? 1 : 0) +
    (input.dailyRewardClaimedToday ?? input.candlePuzzleSolvedToday ? 1 : 0);

  const investedFundsTodayCount = input.investedFundsCountToday ?? 0;

  const rows: ProfileStatRow[] = [
    // 1. IDENTITY & TELEGRAM (8 items)
    {
      id: 'tg_display_name',
      category: 'identity',
      labelFa: 'نام تلگرام',
      valueFormatted: input.telegramDisplayName || 'ارباب موش‌ها',
      accentColor: 'default',
    },
    {
      id: 'tg_username',
      category: 'identity',
      labelFa: 'نام کاربری',
      valueFormatted: normalizedUsername,
      accentColor: 'sky',
      copyValue: normalizedUsername,
    },
    {
      id: 'tg_numeric_id',
      category: 'identity',
      labelFa: 'آیدی عددی تلگرام',
      valueFormatted: String(input.telegramId),
      accentColor: 'gold',
      copyValue: String(input.telegramId),
    },
    {
      id: 'days_in_bot',
      category: 'identity',
      labelFa: 'روزهای حضور در بات',
      valueFormatted: `${daysInBot.toLocaleString('en-US')} روز`,
      accentColor: 'emerald',
    },
    {
      id: 'streak_days',
      category: 'identity',
      labelFa: 'حضور متوالی روزانه',
      valueFormatted: `${input.streakDay.toLocaleString('en-US')} روز`,
      accentColor: 'gold',
    },
    {
      id: 'tg_account_age',
      category: 'identity',
      labelFa: 'قدمت حساب تلگرام',
      valueFormatted: `${input.accountAgeYears} سال`,
      accentColor: 'sky',
    },
    {
      id: 'tg_premium_status',
      category: 'identity',
      labelFa: 'وضعیت تلگرام پریمیوم',
      valueFormatted: Boolean(input.isTelegramPremium) ? 'فعال (VIP)' : 'معمولی',
      accentColor: Boolean(input.isTelegramPremium) ? 'purple' : 'default',
    },
    {
      id: 'ton_wallet_address',
      category: 'identity',
      labelFa: 'کیف پول شبکه TON',
      valueFormatted: input.walletAddress
        ? `${input.walletAddress.slice(0, 6)}...${input.walletAddress.slice(-4)}`
        : 'متصل نشده',
      accentColor: input.walletAddress ? 'emerald' : 'default',
      copyValue: input.walletAddress || undefined,
    },

    // 2. MINING & COINS (10 items)
    {
      id: 'current_balance_coins',
      category: 'mining',
      labelFa: 'موجودی فعلی سکه',
      valueFormatted: formatFullNumberEn(input.balanceCheese),
      accentColor: 'gold',
    },
    {
      id: 'lifetime_mined_coins',
      category: 'mining',
      labelFa: 'کل سکه‌های استخراج‌شده',
      valueFormatted: formatFullNumberEn(input.lifetimeMinedCheese),
      accentColor: 'gold',
    },
    {
      id: 'lifetime_tapped_coins',
      category: 'mining',
      labelFa: 'سکه حاصل از تپ کردن',
      valueFormatted: formatFullNumberEn(clampedTapped),
      accentColor: 'emerald',
    },
    {
      id: 'lifetime_passive_card_coins',
      category: 'mining',
      labelFa: 'سکه حاصل از کارت‌ها (PPH)',
      valueFormatted: formatFullNumberEn(clampedPassive),
      accentColor: 'sky',
    },
    {
      id: 'other_quest_rewards_coins',
      category: 'mining',
      labelFa: 'سکه ماموریت‌ها و چالش‌ها',
      valueFormatted: formatFullNumberEn(otherRewardsCheese),
      accentColor: 'purple',
    },
    {
      id: 'effective_pph',
      category: 'mining',
      labelFa: 'تولید سکه در ساعت',
      valueFormatted: `+${formatFullNumberEn(effectivePph)}`,
      accentColor: 'emerald',
    },
    {
      id: 'total_taps_count',
      category: 'mining',
      labelFa: 'تعداد کل ضربه‌ها',
      valueFormatted: formatFullNumberEn(input.totalTapsLifetime),
      accentColor: 'default',
    },
    {
      id: 'tap_power_per_click',
      category: 'mining',
      labelFa: 'قدرت هر ضربه',
      valueFormatted: `+${formatFullNumberEn(tapPowerPerClick)}`,
      accentColor: 'gold',
    },
    {
      id: 'energy_capacity_regen',
      category: 'mining',
      labelFa: 'ظرفیت باتری انرژی',
      valueFormatted: `${formatFullNumberEn(input.energyMax)} ⚡`,
      accentColor: 'sky',
    },
    {
      id: 'lifetime_spent_coins',
      category: 'mining',
      labelFa: 'سکه خرج‌شده در ارتقا',
      valueFormatted: formatFullNumberEn(input.lifetimeSpentCheese),
      accentColor: 'default',
    },

    // 3. LUCKY BOXES, STARS & TON AIRDROP (6 items)
    {
      id: 'stars_spent_total',
      category: 'stars_airdrop',
      labelFa: 'استارز خرج‌شده',
      valueFormatted: `${formatFullNumberEn(input.starsSpentTotal)} ⭐`,
      accentColor: 'gold',
    },
    {
      id: 'stars_purchases_count',
      category: 'stars_airdrop',
      labelFa: 'تعداد خرید با استارز',
      valueFormatted: `${formatFullNumberEn(input.starsPurchasesCount)} بار`,
      accentColor: 'sky',
    },
    {
      id: 'lucky_boxes_opened',
      category: 'stars_airdrop',
      labelFa: 'جعبه‌های شانس بازشده',
      valueFormatted: `${formatFullNumberEn(input.luckyBoxesOpenedTotal)} عدد`,
      accentColor: 'emerald',
    },
    {
      id: 'lucky_boxes_inventory',
      category: 'stars_airdrop',
      labelFa: 'جعبه‌های موجود در انبار',
      valueFormatted: `${formatFullNumberEn(totalLuckyBoxesInInventory)} عدد`,
      accentColor: 'purple',
    },
    {
      id: 'free_daily_box_status',
      category: 'stars_airdrop',
      labelFa: 'جعبه رایگان ۲۴ ساعته امروز',
      valueFormatted: input.freeDailyBoxClaimedToday ? 'دریافت‌شده' : 'آماده دریافت',
      accentColor: input.freeDailyBoxClaimedToday ? 'emerald' : 'gold',
    },
    {
      id: 'collection_airdrop_points',
      category: 'stars_airdrop',
      labelFa: 'امتیاز کلکسیون در ایردراپ TON',
      valueFormatted: `${formatFullNumberEn(collectionBreakdown.collectionAirdropPoints)} امتیاز`,
      accentColor: 'gold',
    },

    // 4. PROGRESSION, COLLECTION & CARDS (10 items)
    {
      id: 'character_level_progress',
      category: 'progression',
      labelFa: 'سطح فعلی کاراکتر',
      valueFormatted: `Lv. ${input.characterLevel} / 10`,
      accentColor: 'gold',
    },
    {
      id: 'epic_avatars_owned',
      category: 'progression',
      labelFa: 'کاراکترهای حماسی (Epic)',
      valueFormatted: `${collectionBreakdown.epicAvatarsOwned} / ${collectionBreakdown.epicAvatarsTotal}`,
      accentColor: 'rose',
    },
    {
      id: 'premium_avatars_owned',
      category: 'progression',
      labelFa: 'کاراکترهای پریمیوم (Premium)',
      valueFormatted: `${collectionBreakdown.premiumAvatarsOwned} / ${collectionBreakdown.premiumAvatarsTotal}`,
      accentColor: 'purple',
    },
    {
      id: 'basic_avatars_owned',
      category: 'progression',
      labelFa: 'کاراکترهای پایه (Basic)',
      valueFormatted: `${collectionBreakdown.basicAvatarsOwned} / ${collectionBreakdown.basicAvatarsTotal}`,
      accentColor: 'sky',
    },
    {
      id: 'frames_rarity_breakdown',
      category: 'progression',
      labelFa: 'فریم‌های پروفایل (حماسی / پریمیوم / پایه)',
      valueFormatted: `${collectionBreakdown.epicFramesOwned} / ${collectionBreakdown.premiumFramesOwned} / ${collectionBreakdown.basicFramesOwned}`,
      accentColor: 'gold',
    },
    {
      id: 'backgrounds_rarity_breakdown',
      category: 'progression',
      labelFa: 'اتاق‌های ۳ بعدی (حماسی / پریمیوم / پایه)',
      valueFormatted: `${collectionBreakdown.epicBackgroundsOwned} / ${collectionBreakdown.premiumBackgroundsOwned} / ${collectionBreakdown.basicBackgroundsOwned}`,
      accentColor: 'sky',
    },
    {
      id: 'collection_active_bonuses',
      category: 'progression',
      labelFa: 'بونوس فعال کلکسیون',
      valueFormatted: `+${collectionBreakdown.totalActivePphBonusPct}% PPH`,
      accentColor: 'emerald',
    },
    {
      id: 'academy_unlocked_cards',
      category: 'progression',
      labelFa: 'کارت‌های بازشده آکادمی',
      valueFormatted: `${unlockedCardsCount} / ${ACADEMY_CARDS.length}`,
      accentColor: 'sky',
    },
    {
      id: 'academy_cards_upgraded',
      category: 'progression',
      labelFa: 'مجموع لول ارتقای کارت‌ها',
      valueFormatted: `${formatFullNumberEn(totalCardsUpgradedLevels)} لول`,
      accentColor: 'emerald',
    },
    {
      id: 'offline_autobot_status',
      category: 'progression',
      labelFa: 'سقف استخراج آفلاین',
      valueFormatted: autoBotActive
        ? `${Math.max(3, input.autoBotMaxHours || 12)} ساعت (${autoBotHoursLeft}h)`
        : '۳ ساعت',
      accentColor: autoBotActive ? 'emerald' : 'default',
    },

    // 5. SOCIAL, DAILY CHALLENGES & PVP (8 items)
    {
      id: 'daily_stock_exchange_combo',
      category: 'social_pvp',
      labelFa: 'سبد بورس امروز',
      valueFormatted: `${investedFundsTodayCount} / 3 صندوق`,
      accentColor: investedFundsTodayCount >= 3 ? 'emerald' : 'gold',
    },
    {
      id: 'daily_puzzles_solved',
      category: 'social_pvp',
      labelFa: 'چالش‌های ۲۴ ساعته امروز',
      valueFormatted: `${dailyPuzzlesCompletedCount} / 4`,
      accentColor: dailyPuzzlesCompletedCount >= 4 ? 'emerald' : 'gold',
    },
    {
      id: 'pvp_battles_winrate',
      category: 'social_pvp',
      labelFa: 'بردهای نبرد مذاکره',
      valueFormatted: `${input.negotiationWins} از ${totalBattles} (${pvpWinRatePct}%)`,
      accentColor: 'emerald',
    },
    {
      id: 'pvp_total_won_coins',
      category: 'social_pvp',
      labelFa: 'سکه برنده‌شده در مذاکره',
      valueFormatted: `+${formatFullNumberEn(input.negotiationTotalWonCheese)}`,
      accentColor: 'gold',
    },
    {
      id: 'pvp_shields_available',
      category: 'social_pvp',
      labelFa: 'سپر محافظ مذاکره',
      valueFormatted: `${formatFullNumberEn(input.pvpLossShields)} عدد`,
      accentColor: 'sky',
    },
    {
      id: 'joined_community_squad',
      category: 'social_pvp',
      labelFa: 'جامعه تلگرامی',
      valueFormatted: input.joinedCommunityName || 'بدون عضویت',
      accentColor: input.joinedCommunityName ? 'sky' : 'default',
    },
    {
      id: 'referrals_invited_count',
      category: 'social_pvp',
      labelFa: 'دوستان دعوت‌شده',
      valueFormatted: `${formatFullNumberEn(input.referralsCount)} نفر`,
      accentColor: 'emerald',
    },
    {
      id: 'completed_quests_count',
      category: 'social_pvp',
      labelFa: 'ماموریت‌های تکمیل‌شده',
      valueFormatted: `${formatFullNumberEn(input.claimedQuestsCount)} مورد`,
      accentColor: 'purple',
    },
  ];

  return {
    daysInBot,
    formattedStartDateFa,
    effectivePph,
    tapPowerPerClick,
    levelTitleFa: levelSpec.title_fa,
    levelProgressPct,
    nextLevelMinCheese: nextLevelSpec ? nextLevelSpec.minLifetimeCheese : null,
    totalCardsUpgradedLevels,
    unlockedCardsCount,
    totalLuckyBoxesInInventory,
    pvpWinRatePct,
    tapSharePct,
    passiveCardSharePct,
    otherRewardsSharePct,
    otherRewardsCheese,
    collectionBreakdown,
    rows,
  };
}
