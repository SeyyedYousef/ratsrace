import test from 'node:test';
import assert from 'node:assert/strict';
import { computeUserProfileReport } from '../userProfileStatsEngine';

test('computeUserProfileReport calculates days in bot, tap vs passive coin breakdown, collection rarity valuation, and 42 telemetry rows without obsolete items', () => {
  const now = 1_760_000_000_000;
  const started14DaysAgo = now - 14 * 24 * 3600 * 1000;

  const report = computeUserProfileReport({
    telegramId: 102030405,
    username: 'RatsRacePlayer',
    telegramDisplayName: 'قهرمان RatsRace',
    accountAgeYears: 6,
    isTelegramPremium: true,
    walletAddress: 'UQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqEBI',
    botStartedAtTimestamp: started14DaysAgo,
    nowTimestamp: now,
    joinDayOfYear: 12,
    streakDay: 5,

    balanceCheese: 150000,
    lifetimeMinedCheese: 200000,
    lifetimeTappedCheese: 80000,
    lifetimePassiveCardCheese: 100000,
    lifetimeSpentCheese: 50000,
    totalTapsLifetime: 4200,
    tapsToday: 310,
    profitPerHour: 12500,
    tapBonusPower: 4,
    characterLevel: 3,
    rebirthCount: 0,
    energyCurrent: 1200,
    energyMax: 2000,
    energyRegenRate: 4,
    freeRefillsRemaining: 2,
    turboBoostsRemaining: 3,
    autoBotExpiresAt: now + 6 * 3600 * 1000,
    syndicateBoosterUntil: 0,

    starsSpentTotal: 450,
    starsPurchasesCount: 4,
    luckyBoxesOpenedTotal: 9,
    luckyBoxInventory: {
      daily: 1,
      mixed: 2,
      avatars: 1,
      special_avatars: 0,
    },
    freeDailyBoxClaimedToday: true,

    cardLevels: {
      c01: 4,
      c02: 3,
      c03: 5,
    },
    upgradesToday: 6,
    ownedSkins: ['default_rat', 'epic_wolf_of_wallstreet', 'prem_gold_baron'],
    ownedFrames: [
      'frame_basic_starter_bronze',
      'frame_prem_royal_laurel',
      'frame_epic_emperor_sovereign',
    ],
    ownedBackgrounds: ['bg_lvl1_bronze_vault'],
    equippedSkinId: 'epic_wolf_of_wallstreet',
    equippedFrameId: 'frame_epic_emperor_sovereign',
    ownedSkinsCount: 3,
    customSkinsCount: 0,
    ownedBackgroundsCount: 1,
    equippedSkinTitleFa: 'گرگ وال‌استریت',
    badgesCount: 2,

    investedFundsCountToday: 2,
    negotiationWins: 8,
    negotiationBattlesTotal: 10,
    negotiationXp: 480,
    negotiationTotalWonCheese: 95000,
    pvpLossShields: 2,
    joinedCommunityName: 'جامعه دکتر کریپتو',
    referralsCount: 7,
    unclaimedReferralCheese: 92500,
    claimedQuestsCount: 11,
    morseWordsCount: 1,
    candlePuzzleSolvedToday: true,
    riddleSolvedToday: false,
    rebusSolvedToday: true,
  });

  assert.equal(report.daysInBot, 15);
  assert.equal(report.tapSharePct, 40);
  assert.equal(report.passiveCardSharePct, 50);
  assert.equal(report.otherRewardsSharePct, 10);
  assert.equal(report.otherRewardsCheese, 20000);
  assert.equal(report.unlockedCardsCount, 3);
  assert.equal(report.totalCardsUpgradedLevels, 12);
  assert.equal(report.totalLuckyBoxesInInventory, 4);
  assert.equal(report.pvpWinRatePct, 80);
  assert.equal(report.rows.length, 42);

  // Verify obsolete items are removed
  const rowIds = new Set(report.rows.map((r) => r.id));
  assert.equal(rowIds.has('whale_vip_tier'), false);
  assert.equal(rowIds.has('golden_keys_balance'), false);
  assert.equal(rowIds.has('wheel_tickets_balance'), false);
  assert.equal(rowIds.has('launchpool_staked_coins'), false);
  assert.equal(rowIds.has('onchain_checkins_cex'), false);

  // Verify rarity-aware collection items exist
  assert.equal(rowIds.has('epic_avatars_owned'), true);
  assert.equal(rowIds.has('premium_avatars_owned'), true);
  assert.equal(rowIds.has('basic_avatars_owned'), true);
  assert.equal(rowIds.has('frames_rarity_breakdown'), true);
  assert.equal(rowIds.has('backgrounds_rarity_breakdown'), true);
  assert.equal(rowIds.has('collection_airdrop_points'), true);
  assert.ok(report.collectionBreakdown.collectionAirdropPoints > 0);
});
