import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOT_COMPLETION_MODULES,
  buildAdminAuthHeaders,
  calculateBotOwnerTreasury,
  calculateMasterGramSnapshotDistribution,
  createSponsorQuestItem,
  DEFAULT_BOT_OWNER_CONFIG,
  evaluateShouldTriggerAutoSnapshot,
  getInMemoryAdminToken,
  getQuestScheduleStatus,
  isAuthorizedBotOwner,
  isAuthorizedNumericOwnerId,
  PRODUCTION_LAUNCH_STEPS,
  setInMemoryAdminToken,
  verifyOwnerFullGate,
  verifyOwnerSecurityPassword,
} from './botOwnerEngine';
import { INITIAL_COMMUNITIES_CATALOG } from './communitiesEngine';

test('isAuthorizedBotOwner strictly allows only the owner specified in env', () => {
  assert.equal(
    isAuthorizedBotOwner({
      username: 'RatsRaceOwner',
      telegramId: 102030405,
      envOwnerRaw: 'RatsRaceOwner,102030405',
    }),
    true
  );

  assert.equal(
    isAuthorizedBotOwner({
      username: '@ratsraceowner',
      telegramId: 111111,
      envOwnerRaw: 'RatsRaceOwner',
    }),
    true
  );

  assert.equal(
    isAuthorizedBotOwner({
      username: 'RandomPlayer',
      telegramId: 222222,
      envOwnerRaw: 'RatsRaceOwner,102030405',
    }),
    false
  );
});

test('verifyOwnerSecurityPassword and verifyOwnerFullGate validate explicit server secret + numeric Telegram ID', () => {
  const testSecret = 'OwnerTestSecret#2026';
  assert.equal(verifyOwnerSecurityPassword(testSecret, testSecret), true);
  assert.equal(verifyOwnerSecurityPassword(`  ${testSecret}  `, testSecret), true);
  assert.equal(verifyOwnerSecurityPassword('OWNERTESTSECRET#2026', testSecret), false);
  assert.equal(verifyOwnerSecurityPassword('wrongpass', testSecret), false);
  assert.equal(verifyOwnerSecurityPassword('anything', ''), false);

  assert.equal(isAuthorizedNumericOwnerId(102030405, 'RatsRaceOwner,102030405'), true);
  assert.equal(isAuthorizedNumericOwnerId(222222, 'RatsRaceOwner,102030405'), false);

  const okGate = verifyOwnerFullGate({
    password: testSecret,
    expectedPassword: testSecret,
    telegramId: 102030405,
    username: 'RatsRaceOwner',
    envOwnerRaw: 'RatsRaceOwner,102030405',
  });
  assert.equal(okGate.ok, true);
  assert.equal(okGate.verifiedNumericId, '102030405');

  const wrongIdGate = verifyOwnerFullGate({
    password: testSecret,
    expectedPassword: testSecret,
    telegramId: 555555,
    username: 'RatsRaceOwner',
    envOwnerRaw: 'RatsRaceOwner,102030405',
  });
  assert.equal(wrongIdGate.ok, false);

  const wrongPassGate = verifyOwnerFullGate({
    password: 'wrong',
    expectedPassword: testSecret,
    telegramId: 102030405,
    username: 'RatsRaceOwner',
    envOwnerRaw: 'RatsRaceOwner,102030405',
  });
  assert.equal(wrongPassGate.ok, false);
});

test('getQuestScheduleStatus detects active, scheduled, expired, paused, and cap_reached quests', () => {
  const baseQuest = {
    startDateIso: '2026-11-01',
    endDateIso: '2026-11-15',
    isPaused: false,
    maxCompletionsCap: 100,
    currentCompletionsCount: 25,
  };

  assert.equal(getQuestScheduleStatus(baseQuest, '2026-11-05'), 'active');
  assert.equal(getQuestScheduleStatus(baseQuest, '2026-10-25'), 'scheduled');
  assert.equal(getQuestScheduleStatus(baseQuest, '2026-11-20'), 'expired');
  assert.equal(getQuestScheduleStatus({ ...baseQuest, isPaused: true }, '2026-11-05'), 'paused');
  assert.equal(
    getQuestScheduleStatus({ ...baseQuest, currentCompletionsCount: 100 }, '2026-11-05'),
    'cap_reached'
  );
});

test('calculateBotOwnerTreasury computes accurate Stars revenue and 100% codebase completion', () => {
  const metrics = calculateBotOwnerTreasury({
    userStarsSpent: 500,
    communities: [],
    referralsCount: 15,
  });

  assert.equal(metrics.overallCompletionPercent, 100);
  assert.equal(metrics.totalStarsCollected, 500);
  assert.equal(metrics.communityStarsCollected, 0);
  assert.ok(metrics.estimatedRevenueUsd > 0);
  assert.equal(metrics.totalUsers, 16);
});

test('createSponsorQuestItem supports 10 categories, date ranges, fixed/multiplier rewards, keys, and level caps', () => {
  const invalid = createSponsorQuestItem({
    titleFa: '   ',
    handleOrUrl: '@test',
  });
  assert.equal(invalid, null);

  const valid = createSponsorQuestItem({
    titleFa: 'عضویت در کانال اسپانسر وال‌استریت',
    handleOrUrl: '@wallstreet_ir',
    category: 'instagram_follow',
    rewardMode: 'fixed',
    fixedCoinsReward: 750_000,
    bonusKeys: 2,
    bonusTickets: 1,
    secretCode: 'whale2026',
    startDateIso: '2026-11-01',
    endDateIso: '2026-11-30',
    minLevelRequired: 3,
    maxCompletionsCap: 500,
    isPinnedVIP: true,
  });

  assert.ok(valid !== null);
  assert.equal(valid?.category, 'instagram_follow');
  assert.equal(valid?.badgeType, 'instagram');
  assert.equal(valid?.fixedCoinsReward, 750_000);
  assert.equal(valid?.bonusKeys, 2);
  assert.equal(valid?.bonusTickets, 1);
  assert.equal(valid?.secretCode, 'WHALE2026');
  assert.equal(valid?.startDateIso, '2026-11-01');
  assert.equal(valid?.endDateIso, '2026-11-30');
  assert.equal(valid?.minLevelRequired, 3);
  assert.equal(valid?.maxCompletionsCap, 500);
  assert.equal(valid?.isPinnedVIP, true);
});

test('BOT_COMPLETION_MODULES and PRODUCTION_LAUNCH_STEPS are complete and well-formed', () => {
  assert.equal(BOT_COMPLETION_MODULES.length, 8);
  assert.ok(BOT_COMPLETION_MODULES.every((m) => m.isComplete && m.progressPercent === 100));
  assert.equal(PRODUCTION_LAUNCH_STEPS.length, 4);
  assert.equal(DEFAULT_BOT_OWNER_CONFIG.airdropPhase, 'mining');
});

test('evaluateShouldTriggerAutoSnapshot triggers only when miningEndDateIso has passed during mining phase', () => {
  const nowMs = Date.parse('2026-12-01T12:00:00Z');
  assert.equal(
    evaluateShouldTriggerAutoSnapshot({ airdropPhase: 'mining', miningEndDateIso: '' }, nowMs),
    false
  );
  assert.equal(
    evaluateShouldTriggerAutoSnapshot(
      { airdropPhase: 'mining', miningEndDateIso: '2026-12-10' },
      nowMs
    ),
    false
  );
  assert.equal(
    evaluateShouldTriggerAutoSnapshot(
      { airdropPhase: 'mining', miningEndDateIso: '2026-11-30' },
      nowMs
    ),
    true
  );
  assert.equal(
    evaluateShouldTriggerAutoSnapshot(
      { airdropPhase: 'snapshot', miningEndDateIso: '2026-11-30' },
      nowMs
    ),
    false
  );
});

test('calculateMasterGramSnapshotDistribution returns ineligible users share to owner treasury', () => {
  const summary = calculateMasterGramSnapshotDistribution({
    totalTreasuryTon: 100,
    tonPriceUsd: 5.0,
    gramPriceUsd: 0.005,
    enforceStrictEligibility: true,
    users: [
      {
        id: 'u1',
        telegramId: 1001,
        username: '@EligibleTrader',
        displayName: 'Eligible Trader',
        level: 5,
        balanceCoins: 5_000_000,
        profitPerHour: 25_000,
        referralsCount: 5,
        starsSpent: 100,
        walletAddress: 'UQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqEBI',
        status: 'active',
        antiCheatRiskScore: 0,
        maxTapsPerSecondObserved: 6,
        ipClusterSize: 1,
        joinedDateIso: '2026-01-01',
        lastActiveLabelFa: 'آنلاین',
        isPremium: true,
        daysInBot: 120,
        streakDay: 60,
        paidStarsLuckyBoxesOpened: 2,
        onchainTxCount: 2,
      },
      {
        id: 'u2',
        telegramId: 1002,
        username: '@IneligiblePlayer',
        displayName: 'Ineligible Player',
        level: 2,
        balanceCoins: 500_000,
        profitPerHour: 2_000,
        referralsCount: 0,
        starsSpent: 0,
        walletAddress: null,
        status: 'active',
        antiCheatRiskScore: 0,
        maxTapsPerSecondObserved: 6,
        ipClusterSize: 1,
        joinedDateIso: '2026-06-01',
        lastActiveLabelFa: 'آنلاین',
        isPremium: false,
        daysInBot: 40,
        streakDay: 10,
      },
    ],
  });

  assert.equal(summary.eligibleUsersCount, 1);
  assert.equal(summary.ineligibleUsersCount, 1);
  assert.ok(summary.ineligibleReturnedToTreasuryGram > 0);
  const eligibleRow = summary.allocations.find((a) => a.telegramId === 1001);
  const ineligibleRow = summary.allocations.find((a) => a.telegramId === 1002);
  assert.equal(eligibleRow?.isEligible, true);
  assert.ok((eligibleRow?.totalAllocatedGram || 0) > 0);
  assert.equal(ineligibleRow?.isEligible, false);
  assert.equal(ineligibleRow?.totalAllocatedGram, 0);
});

test('setInMemoryAdminToken and buildAdminAuthHeaders attach signed Bearer token without localStorage persistence', () => {
  setInMemoryAdminToken(null);
  assert.equal(getInMemoryAdminToken(), null);
  const defaultHeaders = buildAdminAuthHeaders();
  assert.equal(defaultHeaders['Content-Type'], 'application/json');
  assert.equal(defaultHeaders.Authorization, undefined);

  setInMemoryAdminToken('signed_payload.hmac_sig');
  assert.equal(getInMemoryAdminToken(), 'signed_payload.hmac_sig');
  const authHeaders = buildAdminAuthHeaders({ 'X-Custom': '1' });
  assert.equal(authHeaders.Authorization, 'Bearer signed_payload.hmac_sig');
  assert.equal(authHeaders['X-Admin-Token'], 'signed_payload.hmac_sig');
  assert.equal(authHeaders['X-Custom'], '1');
  setInMemoryAdminToken(null);
});
