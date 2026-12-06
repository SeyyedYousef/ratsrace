import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCardUpgradeCost,
  calculateCardNextPphGain,
  calculateOfflineMiningReward,
  calculateJoinDayMultiplier,
  calculateStarsWhaleTier,
  resolvePvPNegotiationRound,
  NEGOTIATION_CONTRACT_TIERS,
  computePlayerNegotiationSkills,
  resolveRpsNegotiationBattle,
  calculateSeasonalAirdropAllocation,
  evaluateCardUnlockAndCapStatus,
  computeProgressiveBarState,
  calculateUserActivityMultiplier,
  calculateDynamicScaledReward,
  evaluateCharacterLevelProgression,
  simulate365DayProgressionTimeline,
  calculateInactivityAssetBurn,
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
} from './economyEngine';
import { ACADEMY_CARDS, CRYPTO_IMPROVE_BARS } from '../config/academyCurriculum';
import { LEVEL_SPECS } from '../config/gameData';
import { getScaledLuckyBoxById } from './luckyBoxEngine';

test('calculateCardUpgradeCost scales exponentially by 1.55^level', () => {
  assert.equal(calculateCardUpgradeCost(150, 0), 150);
  assert.equal(calculateCardUpgradeCost(150, 1), Math.round(150 * 1.55));
  assert.equal(calculateCardUpgradeCost(1000, 3), Math.round(1000 * Math.pow(1.55, 3)));
});

test('calculateCardNextPphGain scales exponentially by 1.38^level', () => {
  assert.equal(calculateCardNextPphGain(35, 0), 35);
  assert.equal(calculateCardNextPphGain(100, 2), Math.round(100 * Math.pow(1.38, 2)));
});

test('calculateOfflineMiningReward caps at 3 hours (10,800 seconds) and applies rebirth multiplier', () => {
  const twoHours = calculateOfflineMiningReward(3600, 7200, 3, 1.0);
  assert.equal(twoHours.earnedCheese, 7200);
  assert.equal(twoHours.wasCapped, false);

  const tenHours = calculateOfflineMiningReward(3600, 36000, 3, 1.0);
  assert.equal(tenHours.earnedCheese, 10800);
  assert.equal(tenHours.cappedSeconds, 10800);
  assert.equal(tenHours.wasCapped, true);

  const rebirthBoosted = calculateOfflineMiningReward(3600, 10800, 3, 1.5);
  assert.equal(rebirthBoosted.earnedCheese, 16200);
});

test('calculateJoinDayMultiplier returns 2.50x on Day 1 and 1.00x on Day 365', () => {
  assert.equal(calculateJoinDayMultiplier(1), 2.5);
  assert.equal(calculateJoinDayMultiplier(365), 1.0);
  const midYear = calculateJoinDayMultiplier(183);
  assert.ok(midYear > 1.7 && midYear < 1.8);
});

test('calculateStarsWhaleTier assigns accurate whale tiers', () => {
  assert.equal(calculateStarsWhaleTier(0).tierId, 'free');
  assert.equal(calculateStarsWhaleTier(0).multiplier, 1.0);
  assert.equal(calculateStarsWhaleTier(150).tierId, 'bronze');
  assert.equal(calculateStarsWhaleTier(150).multiplier, 1.35);
  assert.equal(calculateStarsWhaleTier(600).tierId, 'gold');
  assert.equal(calculateStarsWhaleTier(600).multiplier, 1.85);
  assert.equal(calculateStarsWhaleTier(3000).tierId, 'whale');
  assert.equal(calculateStarsWhaleTier(3000).multiplier, 3.0);
});

test('resolvePvPNegotiationRound enforces 5% burn and negotiation tiebreaker', () => {
  const winRes = resolvePvPNegotiationRound('aggressive_audit', 'whale_bluff', 100000, 2, 1, false);
  assert.equal(winRes.outcome, 'win');
  assert.equal(winRes.burnedCheese, 10000);
  assert.equal(winRes.netCheeseDelta, 90000);

  const shieldedLoss = resolvePvPNegotiationRound('whale_bluff', 'aggressive_audit', 100000, 1, 1, true);
  assert.equal(shieldedLoss.outcome, 'loss');
  assert.equal(shieldedLoss.netCheeseDelta, 0);
  assert.equal(shieldedLoss.shieldConsumed, true);
});

test('resolveRpsNegotiationBattle implements Rock-Paper-Scissors, 10% contract tax, and Card-Level Tiebreaker on Draw', () => {
  assert.equal(NEGOTIATION_CONTRACT_TIERS.length, 5);
  assert.equal(NEGOTIATION_CONTRACT_TIERS[0].id, 'bronze');
  assert.equal(NEGOTIATION_CONTRACT_TIERS[4].id, 'diamond');

  const upgradedCards: Record<string, number> = {
    [ACADEMY_CARDS[0].id]: 5,
    [ACADEMY_CARDS[1].id]: 4,
    [ACADEMY_CARDS[12].id]: 6,
  };
  const strongSkills = computePlayerNegotiationSkills(upgradedCards, ACADEMY_CARDS, 3, 150);
  const weakSkills = computePlayerNegotiationSkills({}, ACADEMY_CARDS, 2, 100);
  assert.ok(strongSkills.totalCardLevels > weakSkills.totalCardLevels);

  // Rock beats Scissors with 10% tax (95,650,000 -> net +86,085,000)
  const rpsWin = resolveRpsNegotiationBattle({
    playerStrategy: 'rock',
    opponentStrategy: 'scissors',
    contractAmount: 95_650_000,
    playerSkills: weakSkills,
    opponentSkills: strongSkills,
    hasLossShield: false,
  });
  assert.equal(rpsWin.outcome, 'win');
  assert.equal(rpsWin.won, true);
  assert.equal(rpsWin.isDrawRoundOne, false);
  assert.equal(rpsWin.taxAmount, 9_565_000);
  assert.equal(rpsWin.netWinPayout, 86_085_000);

  // Round-1 Draw (both pick Rock): stronger total card levels wins and gains boosted XP (+50)
  const drawWin = resolveRpsNegotiationBattle({
    playerStrategy: 'rock',
    opponentStrategy: 'rock',
    contractAmount: 100_000,
    playerSkills: strongSkills,
    opponentSkills: weakSkills,
    hasLossShield: false,
  });
  assert.equal(drawWin.outcome, 'draw_tiebreak_win');
  assert.equal(drawWin.isDrawRoundOne, true);
  assert.equal(drawWin.won, true);
  assert.equal(drawWin.netCheeseDelta, 90_000);
  assert.equal(drawWin.xpGained, 50);

  // Round-1 Draw where opponent has higher card levels -> draw_tiebreak_loss
  const drawLoss = resolveRpsNegotiationBattle({
    playerStrategy: 'paper',
    opponentStrategy: 'paper',
    contractAmount: 100_000,
    playerSkills: weakSkills,
    opponentSkills: strongSkills,
    hasLossShield: false,
  });
  assert.equal(drawLoss.outcome, 'draw_tiebreak_loss');
  assert.equal(drawLoss.isDrawRoundOne, true);
  assert.equal(drawLoss.won, false);
  assert.equal(drawLoss.netCheeseDelta, -50_000);
});

test('calculateSeasonalAirdropAllocation computes weighted token share', () => {
  const res = calculateSeasonalAirdropAllocation({
    starsSpentTotal: 500,
    pph: 150000,
    unlockedCardsCount: 25,
    goldenKeys: 4,
    joinDayOfYear: 1,
    accountAgeYears: 6,
    onchainCheckins: 5,
    rebirthCount: 1,
    badgesCount: 2,
  });
  assert.equal(res.joinMultiplier, 2.5);
  assert.equal(res.whaleMultiplier, 1.85);
  assert.equal(res.rebirthBonusMultiplier, 1.25);
  assert.ok(res.estimatedJratTokens > 100000);
});

test('evaluateCardUnlockAndCapStatus enforces Lv.0 quiz requirement, Lv.1+ direct coin click, prerequisite level, and character level cap', () => {
  const lvl0Status = evaluateCardUnlockAndCapStatus({
    currentCardLevel: 0,
    maxCardLevel: 25,
    characterLevel: 1,
    requiredUserLevel: 1,
    prerequisiteCardLevelRequired: 0,
    prerequisiteCardCurrentLevel: 0,
    hasPrerequisiteCard: false,
    levelsPerUserLevel: 5,
  });
  assert.equal(lvl0Status.isLocked, false);
  assert.equal(lvl0Status.canDirectUpgradeFromCoinButton, false);

  const lvl1Status = evaluateCardUnlockAndCapStatus({
    currentCardLevel: 1,
    maxCardLevel: 25,
    characterLevel: 1,
    requiredUserLevel: 1,
    prerequisiteCardLevelRequired: 0,
    prerequisiteCardCurrentLevel: 0,
    hasPrerequisiteCard: false,
    levelsPerUserLevel: 5,
  });
  assert.equal(lvl1Status.isLocked, false);
  assert.equal(lvl1Status.canDirectUpgradeFromCoinButton, true);

  const lockedByPrereq = evaluateCardUnlockAndCapStatus({
    currentCardLevel: 0,
    maxCardLevel: 25,
    characterLevel: 1,
    requiredUserLevel: 1,
    prerequisiteCardLevelRequired: 3,
    prerequisiteCardCurrentLevel: 2,
    hasPrerequisiteCard: true,
    levelsPerUserLevel: 5,
  });
  assert.equal(lockedByPrereq.isPrereqMet, false);
  assert.equal(lockedByPrereq.isLocked, true);

  const unlockedByPrereq = evaluateCardUnlockAndCapStatus({
    currentCardLevel: 0,
    maxCardLevel: 25,
    characterLevel: 1,
    requiredUserLevel: 1,
    prerequisiteCardLevelRequired: 3,
    prerequisiteCardCurrentLevel: 3,
    hasPrerequisiteCard: true,
    levelsPerUserLevel: 5,
  });
  assert.equal(unlockedByPrereq.isPrereqMet, true);
  assert.equal(unlockedByPrereq.isLocked, false);

  const cappedStatus = evaluateCardUnlockAndCapStatus({
    currentCardLevel: 5,
    maxCardLevel: 25,
    characterLevel: 1,
    requiredUserLevel: 1,
    prerequisiteCardLevelRequired: 0,
    prerequisiteCardCurrentLevel: 0,
    hasPrerequisiteCard: false,
    levelsPerUserLevel: 5,
  });
  assert.equal(cappedStatus.isCappedByUserLevel, true);
  assert.equal(cappedStatus.requiredNextUserLevelForCap, 2);
  assert.equal(cappedStatus.canDirectUpgradeFromCoinButton, false);
});

test('computeProgressiveBarState reveals ONLY mining, basics, and locked trading in Step 1, then reveals subsequent bars one by one', () => {
  // Step 1: Initial empty cardLevels -> Only 'mining' (Open), 'basics' (Open), and 'trading' (Locked) are visible!
  const step1 = computeProgressiveBarState({
    bars: CRYPTO_IMPROVE_BARS,
    cards: ACADEMY_CARDS,
    cardLevels: {},
  });
  assert.deepEqual(step1.visibleBarIds, ['mining', 'basics', 'trading']);
  assert.equal(step1.unlockedMap.mining, true);
  assert.equal(step1.unlockedMap.basics, true);
  assert.equal(step1.unlockedMap.trading, false);
  assert.equal(step1.nextLockedBarId, 'trading');

  // Step 2: All cards in 'basics' reach Level 3 -> 'trading' unlocks and 'technical' appears as the single locked bar!
  const basicsCompletedLevels: Record<string, number> = {};
  for (const c of ACADEMY_CARDS.filter((card) => card.category === 'basics')) {
    basicsCompletedLevels[c.id] = 3;
  }
  const step2 = computeProgressiveBarState({
    bars: CRYPTO_IMPROVE_BARS,
    cards: ACADEMY_CARDS,
    cardLevels: basicsCompletedLevels,
  });
  assert.deepEqual(step2.visibleBarIds, ['mining', 'basics', 'trading', 'technical']);
  assert.equal(step2.unlockedMap.trading, true);
  assert.equal(step2.unlockedMap.technical, false);
  assert.equal(step2.nextLockedBarId, 'technical');

  // Step 3: All cards in 'trading' also reach Level 3 -> 'technical' unlocks and 'smartmoney' appears as locked!
  const tradingCompletedLevels: Record<string, number> = { ...basicsCompletedLevels };
  for (const c of ACADEMY_CARDS.filter((card) => card.category === 'trading')) {
    tradingCompletedLevels[c.id] = 3;
  }
  const step3 = computeProgressiveBarState({
    bars: CRYPTO_IMPROVE_BARS,
    cards: ACADEMY_CARDS,
    cardLevels: tradingCompletedLevels,
  });
  assert.deepEqual(step3.visibleBarIds, [
    'mining',
    'basics',
    'trading',
    'technical',
    'smartmoney',
  ]);
  assert.equal(step3.unlockedMap.technical, true);
  assert.equal(step3.unlockedMap.smartmoney, false);
  assert.equal(step3.nextLockedBarId, 'smartmoney');
});

test('ACADEMY_CARDS contains 57 comprehensive 1-year cards across 8 progressive bars', () => {
  assert.equal(CRYPTO_IMPROVE_BARS.length, 8);
  assert.equal(ACADEMY_CARDS.length, 57);

  const miningCards = ACADEMY_CARDS.filter((c) => c.category === 'mining');
  assert.equal(miningCards.length, 10);

  const stablecoinCard = ACADEMY_CARDS.find((c) => c.id === 'c05_stablecoins_pegged');
  assert.ok(stablecoinCard);
  if (stablecoinCard) {
    assert.ok(stablecoinCard.lesson_fa.includes('PAXG'));
  }
});

test('calculateUserActivityMultiplier and calculateDynamicScaledReward scale rewards with user level, PPH, and cumulative bot activity', () => {
  const newUserAct = calculateUserActivityMultiplier({});
  assert.equal(newUserAct.activityMultiplier, 1.0);

  const activeUserAct = calculateUserActivityMultiplier({
    totalCardLevels: 800,
    streakDay: 180,
    completedQuestsCount: 25,
    negotiationBattlesTotal: 50,
    referralsCount: 10,
    totalTapsLifetime: 50_000,
    luckyBoxesOpenedTotal: 15,
  });
  assert.ok(
    activeUserAct.activityMultiplier > 1.85 && activeUserAct.activityMultiplier <= 2.75,
    `Expected active user multiplier > 1.85, got ${activeUserAct.activityMultiplier}`
  );

  // At Level 1 with low PPH, a more active user earns significantly more than an inactive user
  const lvl1BeginnerReward = calculateDynamicScaledReward({
    multiplier: 1.0,
    characterLevel: 1,
    profitPerHour: 5_000,
    activitySnapshot: {},
  });
  const lvl1ActiveReward = calculateDynamicScaledReward({
    multiplier: 1.0,
    characterLevel: 1,
    profitPerHour: 5_000,
    activitySnapshot: {
      totalCardLevels: 400,
      streakDay: 90,
      completedQuestsCount: 20,
    },
  });
  assert.ok(lvl1ActiveReward > lvl1BeginnerReward);

  // Higher character levels & PPH scale quest rewards exponentially (X Empire formula)
  const lvl5Reward = calculateDynamicScaledReward({
    multiplier: 1.0,
    characterLevel: 5,
    profitPerHour: 3_500_000,
    activitySnapshot: { totalCardLevels: 300, streakDay: 45 },
  });
  const lvl9Reward = calculateDynamicScaledReward({
    multiplier: 1.0,
    characterLevel: 9,
    profitPerHour: 9_000_000_000,
    activitySnapshot: { totalCardLevels: 950, streakDay: 260 },
  });
  assert.ok(lvl5Reward > lvl1ActiveReward * 50);
  assert.ok(lvl9Reward > lvl5Reward * 500);
});

test('getScaledLuckyBoxById scales Lucky Box coin packs and PPH boosters dynamically with User Level, PPH, and Bot Activity', () => {
  const lvl1Box = getScaledLuckyBoxById('daily', {
    characterLevel: 1,
    profitPerHour: 2_000,
    activitySnapshot: {},
  });
  const lvl7ActiveBox = getScaledLuckyBoxById('daily', {
    characterLevel: 7,
    profitPerHour: 150_000_000,
    activitySnapshot: {
      totalCardLevels: 650,
      streakDay: 140,
      completedQuestsCount: 22,
      negotiationBattlesTotal: 40,
    },
  });

  const lvl1CoinItem = lvl1Box.lootTable.find((i) => i.rewardType === 'cheese');
  const lvl7CoinItem = lvl7ActiveBox.lootTable.find((i) => i.rewardType === 'cheese');
  assert.ok(lvl1CoinItem && lvl7CoinItem);
  assert.ok(
    lvl7CoinItem.amount > lvl1CoinItem.amount * 50,
    `Expected Lv.7 Lucky Box coin reward (${lvl7CoinItem.amount}) >> Lv.1 (${lvl1CoinItem.amount})`
  );

  const lvl1PphItem = lvl1Box.lootTable.find((i) => i.rewardType === 'pph_boost');
  const lvl7PphItem = lvl7ActiveBox.lootTable.find((i) => i.rewardType === 'pph_boost');
  assert.ok(lvl1PphItem && lvl7PphItem);
  assert.ok(lvl7PphItem.amount > lvl1PphItem.amount * 50);
});

test('365-Day Macroeconomic Progression Timeline prevents fast leveling and paces Level 10 at >= 365 days', () => {
  assert.equal(LEVEL_SPECS[9].minLifetimeCheese, 50_000_000_000_000);
  const sim = simulate365DayProgressionTimeline(LEVEL_SPECS);

  // In 1 month (Day 30), average active user reaches Level 3 or 4 — nowhere near completing Level 10!
  assert.ok(
    sim.day30Level >= 2 && sim.day30Level <= 4,
    `Expected Day 30 level to be 2-4, got ${sim.day30Level}`
  );
  // In 6 months (Day 180), average active user is around Level 6 to 8
  assert.ok(
    sim.day180Level >= 6 && sim.day180Level <= 8,
    `Expected Day 180 level to be 6-8, got ${sim.day180Level}`
  );
  // Reaching Level 10 (50 Trillion coins + 5B PPH + 680 card levels) requires a full year (>= 360 days)
  assert.ok(
    sim.estimatedDaysToLevel10 >= 365 && sim.estimatedDaysToLevel10 <= 450,
    `Expected Level 10 completion around 365+ days, got Day ${sim.estimatedDaysToLevel10}`
  );

  // Triple-Gate security: even if a Day-1 user gets 50M coins, they CANNOT skip to Level 2/3 without PPH & Academy Card Levels!
  const blockedJump = evaluateCharacterLevelProgression({
    currentLevel: 1,
    currentEnergyMax: 1000,
    lifetimeMinedCheese: 50_000_000,
    profitPerHour: 200,
    cardLevels: { m01_energy: 1 },
    levelSpecs: LEVEL_SPECS,
  });
  assert.equal(blockedJump.newLevel, 1);
  assert.equal(blockedJump.leveledUp, false);

  // When all 3 gates for Level 2 are genuinely satisfied (1.5M+ coins, 6,500+ PPH, 12+ card levels), Level 2 unlocks!
  const validLevel2 = evaluateCharacterLevelProgression({
    currentLevel: 1,
    currentEnergyMax: 1000,
    lifetimeMinedCheese: 1_600_000,
    profitPerHour: 7_000,
    cardLevels: { m01_energy: 6, m02_profit_per_tap: 6 },
    levelSpecs: LEVEL_SPECS,
  });
  assert.equal(validLevel2.newLevel, 2);
  assert.equal(validLevel2.leveledUp, true);
});

test('calculateInactivityAssetBurn enforces 7-day grace period and burns 5% per day after 7 days unless protected by shield', () => {
  // 1. Offline for 6 days (< 7 days grace): 0 burn
  const sixDays = calculateInactivityAssetBurn(1_000_000, 6 * 86_400, false);
  assert.equal(sixDays.isTriggered, false);
  assert.equal(sixDays.burnedCheese, 0);
  assert.equal(sixDays.remainingBalanceCheese, 1_000_000);
  assert.equal(sixDays.daysUntilBurnStarts, 1);

  // 2. Offline for exactly 7 days (Day 1 of burn = 5%): burns 50,000
  const sevenDays = calculateInactivityAssetBurn(1_000_000, 7 * 86_400, false);
  assert.equal(sevenDays.isTriggered, true);
  assert.equal(sevenDays.burnPercent, 5);
  assert.equal(sevenDays.burnedCheese, 50_000);
  assert.equal(sevenDays.remainingBalanceCheese, 950_000);

  // 3. Offline for 10 days (4 days of burn = 20%): burns 200,000
  const tenDays = calculateInactivityAssetBurn(1_000_000, 10 * 86_400, false);
  assert.equal(tenDays.isTriggered, true);
  assert.equal(tenDays.burnPercent, 20);
  assert.equal(tenDays.burnedCheese, 200_000);
  assert.equal(tenDays.remainingBalanceCheese, 800_000);

  // 4. Offline for 30 days: caps at 85% max burn
  const thirtyDays = calculateInactivityAssetBurn(1_000_000, 30 * 86_400, false);
  assert.equal(thirtyDays.burnPercent, 85);
  assert.equal(thirtyDays.burnedCheese, 850_000);
  assert.equal(thirtyDays.remainingBalanceCheese, 150_000);

  // 5. Protected by active Auto-Bot / Vault Freeze Shield: 0 burn even after 12 days
  const shielded = calculateInactivityAssetBurn(1_000_000, 12 * 86_400, true);
  assert.equal(shielded.isTriggered, false);
  assert.equal(shielded.burnedCheese, 0);
  assert.equal(shielded.protectedByShield, true);
});

test('10-Point Octalysis Gamification Engines work deterministically across all 10 mechanics', () => {
  const now = 1_700_000_000_000;

  // 1. Card Rust / Maintenance (48h degradation up to 20%)
  const freshMaint = evaluateCardMaintenanceStatus(now - 12 * 3600 * 1000, now);
  assert.equal(freshMaint.rustPercent, 0);
  assert.equal(freshMaint.efficiencyMultiplier, 1.0);
  const rustyMaint = evaluateCardMaintenanceStatus(now - 48 * 3600 * 1000, now);
  assert.equal(rustyMaint.rustPercent, 20);
  assert.equal(rustyMaint.efficiencyMultiplier, 0.8);
  assert.equal(rustyMaint.needsMaintenance, true);

  // 2. Flash Happy Hour (3x Tap & 15% Upgrade Discount)
  const flareHappy = evaluateFlashHappyHourState(now, now + 1800 * 1000);
  assert.equal(flareHappy.isActive, true);
  assert.equal(flareHappy.tapMultiplier, 3);
  assert.equal(flareHappy.upgradeCostMultiplier, 0.85);

  // 3. Biometric Vault Insurance Cost
  const ins3d = calculateVaultInsuranceCost(3, 5_000, 3);
  const ins7d = calculateVaultInsuranceCost(3, 5_000, 7);
  assert.ok(ins7d > ins3d && ins3d >= 3_500);

  // 4. Weekly Syndicate Wars (+10% PPH Buff when in Top 3)
  const warTop1 = evaluateWeeklySyndicateWarState(250_000, 4, now);
  assert.equal(warTop1.syndicateRank, 1);
  assert.equal(warTop1.pphBuffMultiplier, 1.1);
  assert.equal(warTop1.weeklyBoxKeysReward, 3);

  // 5. Ping / Nudge Inactive Friend (5% Wake-Up Bounty)
  const pingBounty = calculateFriendPingReward(2, 3_000, 30);
  assert.ok(pingBounty >= 1_500);

  // 6. Cheese Heist / Raid on Offline Friend Vault
  const blockedHeist = calculateFriendVaultHeist(2, 4_000, true, 0.5);
  assert.equal(blockedHeist.success, false);
  assert.equal(blockedHeist.blockedByShield, true);
  const successHeist = calculateFriendVaultHeist(2, 4_000, false, 0.8);
  assert.equal(successHeist.success, true);
  assert.ok(successHeist.stolenCheese >= 1_200);

  // 7. Golden Cheese Meteor variable rewards
  const meteorJackpot = rollGoldenMeteorReward(3, 10_000, 2_000, 0.2);
  assert.equal(meteorJackpot.rewardType, 'pph_jackpot');
  const meteorKey = rollGoldenMeteorReward(3, 10_000, 2_000, 0.92);
  assert.equal(meteorKey.boxKeysAwarded, 1);

  // 8. Daily Streak Multiplier Wheel (scales 1x to 5x)
  const spinDay1 = spinStreakMultiplierWheel(1, 2, 2_000, 0.5);
  const spinDay30 = spinStreakMultiplierWheel(30, 2, 2_000, 0.5);
  assert.equal(spinDay1.streakMultiplier, 1.0);
  assert.equal(spinDay30.streakMultiplier, 5.0);
  assert.ok(spinDay30.coinsWon > spinDay1.coinsWon);

  // 9. Skin Synergy Set Bonus (+4% for 2 pieces, +8% for 3 pieces)
  const defaultSet = evaluateEquippedSynergySetBonus('default_rat', 'default_bg', 'default_frame');
  assert.equal(defaultSet.bonusPphPercent, 8);
  assert.equal(defaultSet.pphMultiplier, 1.08);

  // 10. Time-Locked Cheese Staking Vaults (3d, 7d, 14d)
  const pos = {
    id: 'stake_test_1',
    planId: 'stake_7d' as const,
    principalCheese: 100_000,
    startedAt: now - 7 * 86400 * 1000,
    unlocksAt: now,
    yieldPercent: 32,
    airdropBoostMultiplier: 1.35,
  };
  const evalPos = evaluateStakingPosition(pos, now);
  assert.equal(evalPos.isMatured, true);
  assert.equal(evalPos.accruedYieldCheese, 32_000);
  assert.equal(evalPos.totalMaturityPayoutCheese, 132_000);
});

test('computePersonalizedQuestRewardProfile scales rewards distinctly based on player abilities (#22)', async () => {
  const { computePersonalizedQuestRewardProfile, calculateDynamicScaledReward } = await import(
    './economyEngine'
  );

  const rookieActivity = {
    streakDay: 1,
    totalCardLevels: 2,
    negotiationWins: 0,
    referralsCount: 0,
    completedQuestsCount: 0,
    ownedCollectionCount: 1,
    totalTapsLifetime: 50,
    tapBonusPower: 1,
  };

  const veteranActivity = {
    streakDay: 14,
    totalCardLevels: 65,
    negotiationWins: 18,
    referralsCount: 8,
    completedQuestsCount: 12,
    ownedCollectionCount: 14,
    totalTapsLifetime: 15_000,
    tapBonusPower: 15,
  };

  const rookieProfile = computePersonalizedQuestRewardProfile({
    characterLevel: 1,
    profitPerHour: 120,
    activitySnapshot: rookieActivity,
  });
  const veteranProfile = computePersonalizedQuestRewardProfile({
    characterLevel: 5,
    profitPerHour: 1_800_000,
    activitySnapshot: veteranActivity,
  });

  assert.equal(rookieProfile.pillars.length, 6);
  assert.equal(veteranProfile.pillars.length, 6);
  assert.ok(veteranProfile.abilityScore > rookieProfile.abilityScore);
  assert.ok(veteranProfile.totalEffectiveMultiplier > rookieProfile.totalEffectiveMultiplier * 1.4);

  const rookieReward = calculateDynamicScaledReward({
    multiplier: 1.5,
    characterLevel: 1,
    profitPerHour: 120,
    activitySnapshot: rookieActivity,
  });
  const veteranReward = calculateDynamicScaledReward({
    multiplier: 1.5,
    characterLevel: 5,
    profitPerHour: 1_800_000,
    activitySnapshot: veteranActivity,
  });

  assert.ok(
    veteranReward > rookieReward * 5,
    `Expected veteran reward (${veteranReward}) to substantially exceed rookie reward (${rookieReward})`
  );
});



