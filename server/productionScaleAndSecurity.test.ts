import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { RatsRaceDatabaseEngine } from './databaseEngine.ts';
import {
  SYNTHETIC_GUEST_ID_MIN,
  estimateTelegramAccountAge,
  isSyntheticGuestTelegramId,
  normalizeTonAddressToAccountIdHex,
} from '../src/shared/lib/tonAndTelegramClientUtils.ts';
import {
  MAX_PINNED_RAM_IMAGES,
  PINNED_RAM_IMAGE_CACHE,
  getPinnedRamCacheSize,
  pinEntryWithLruCap,
} from '../src/shared/lib/persistentAssetCache.ts';
import {
  evaluateEquippedCosmeticBonuses,
  useGameStore,
} from '../src/entities/user/model/useGameStore.ts';
import { LUCKY_BOXES_CATALOG } from '../src/shared/lib/luckyBoxEngine.ts';

function makeTempEngine(subName: string): {
  tmpDir: string;
  dbPath: string;
  engine: RatsRaceDatabaseEngine;
} {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `ratsrace-${subName}-`));
  const dbPath = path.join(tmpDir, 'cluster-shared.sqlite');
  const prevEnv = process.env.RATSRACE_DB_PATH;
  process.env.RATSRACE_DB_PATH = dbPath;
  const engine = new RatsRaceDatabaseEngine({ dataDir: tmpDir, flushIntervalMs: 50 });
  if (prevEnv === undefined) {
    delete process.env.RATSRACE_DB_PATH;
  } else {
    process.env.RATSRACE_DB_PATH = prevEnv;
  }
  return { tmpDir, dbPath, engine };
}

test('RATSRACE_DB_PATH isolation and applyAdminUserAction on brand-new user (37-param fix)', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ratsrace-admin-action-'));
  const dbPath = path.join(tmpDir, 'cluster-shared.sqlite');
  const prevEnv = process.env.RATSRACE_DB_PATH;
  process.env.RATSRACE_DB_PATH = dbPath;
  const engine = new RatsRaceDatabaseEngine({ flushIntervalMs: 50 });
  if (prevEnv === undefined) {
    delete process.env.RATSRACE_DB_PATH;
  } else {
    process.env.RATSRACE_DB_PATH = prevEnv;
  }
  try {
    assert.equal(engine.getDbFilePath(), dbPath);
    const created = engine.applyAdminUserAction({
      telegramId: 8_512_345_678,
      usernameFallback: '@NewEraTrader',
      displayNameFallback: 'New Era Trader',
      newStatus: 'vip_ambassador',
      addCoins: 250_000,
      setLevel: 5,
      addPph: 12_500,
      reasonFa: 'VIP grant test',
    });

    assert.equal(created.telegramId, 8_512_345_678);
    assert.equal(created.status, 'vip_ambassador');
    assert.equal(created.level, 5);
    assert.ok(created.balanceCoins >= 250_000);
    assert.ok(created.profitPerHour >= 12_500);
  } finally {
    engine.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('SYNTHETIC_GUEST_ID_MIN separates modern 7.5B/8.5B Telegram IDs from guest placeholders', () => {
  assert.equal(isSyntheticGuestTelegramId(7_500_000_001), false);
  assert.equal(isSyntheticGuestTelegramId(8_654_321_098), false);
  assert.equal(isSyntheticGuestTelegramId(SYNTHETIC_GUEST_ID_MIN), true);
  assert.equal(isSyntheticGuestTelegramId(SYNTHETIC_GUEST_ID_MIN + 12345), true);

  const modernAge = estimateTelegramAccountAge(8_654_321_098);
  assert.equal(modernAge.years, 1);
  assert.equal(modernAge.isOg, false);
});

test('normalizeTonAddressToAccountIdHex treats raw, bounceable, and non-bounceable TON formats identically', () => {
  const rawHex = '0:83dfd552e63729b472fcbcc8c45ebcc6691702558b68ec7527e1ba403a0f31a8';
  const expected = '0:83dfd552e63729b472fcbcc8c45ebcc6691702558b68ec7527e1ba403a0f31a8';
  assert.equal(normalizeTonAddressToAccountIdHex(rawHex), expected);

  // Known TON Foundation / UQ / EQ conversion via TonUtils / @ton or byte check: test uppercase/lowercase raw
  assert.equal(
    normalizeTonAddressToAccountIdHex(rawHex.toUpperCase()),
    expected
  );
  // Same account bytes represented with bounceable (0x11) vs non-bounceable (0x51) tags
  const rawBytes = Buffer.from(
    '83dfd552e63729b472fcbcc8c45ebcc6691702558b68ec7527e1ba403a0f31a8',
    'hex'
  );
  const crc16 = (data: Uint8Array): number => {
    let crc = 0;
    for (let i = 0; i < data.length; i++) {
      crc ^= data[i] << 8;
      for (let b = 0; b < 8; b++) {
        crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    }
    return crc;
  };
  const makeFriendly = (tag: number): string => {
    const payload = new Uint8Array(36);
    payload[0] = tag;
    payload[1] = 0x00;
    payload.set(rawBytes, 2);
    const c = crc16(payload.subarray(0, 34));
    payload[34] = (c >> 8) & 0xff;
    payload[35] = c & 0xff;
    return Buffer.from(payload).toString('base64url');
  };
  const bounceable = makeFriendly(0x11);
  const nonBounceable = makeFriendly(0x51);
  assert.equal(normalizeTonAddressToAccountIdHex(bounceable), expected);
  assert.equal(normalizeTonAddressToAccountIdHex(nonBounceable), expected);
});

test('total_won never turns negative on loss and leaderboard filters bots, banned, and high-risk accounts', () => {
  const { tmpDir, engine } = makeTempEngine('lb-filter');
  try {
    const baseSync = {
      username: '@Player',
      displayName: 'Player',
      level: 4,
      balanceCoins: 500_000,
      lifetimeMinedCoins: 500_000,
      profitPerHour: 10_000,
      referralsCount: 0,
      clientReportedStarsSpent: 0,
      allowUnverifiedStarsSync: false,
      requestedWalletAddress: null,
      daysInBot: 5,
      streakDay: 3,
      epicItemsCount: 0,
      premiumItemsCount: 0,
      luckyBoxesOpened: 0,
      clientReportedOnchainTxCount: 0,
      allowUnverifiedOnchainSync: false,
      accountAgeYears: 3,
      teddyFriendsBought: 0,
      wins: 1,
      totalWon: 10_000,
      xp: 50,
      avatarSrc: '/assets/mice/mouse_lvl1.png',
      isPremium: false,
      joinedCommunityId: null,
      ipClusterSize: 1,
    };

    engine.queueUserSync({
      ...baseSync,
      telegramId: 101,
      username: '@Legit',
      profitPerHour: 25_000,
      antiCheatRiskDelta: 0,
      maxTapsPerSecondObserved: 5,
    });
    engine.queueUserSync({
      ...baseSync,
      telegramId: 102,
      username: '@Cheater',
      profitPerHour: 999_999,
      antiCheatRiskDelta: 95,
      maxTapsPerSecondObserved: 5,
    });
    engine.queueUserSync({
      ...baseSync,
      telegramId: 103,
      username: '@BannedUser',
      profitPerHour: 888_888,
      antiCheatRiskDelta: 0,
      maxTapsPerSecondObserved: 5,
    });
    engine.flushPendingSyncsNow();
    engine.applyAdminUserAction({ telegramId: 103, newStatus: 'banned', reasonFa: 'ban test' });

    // Record large PvP loss on Legit user 101: total_won must never go negative!
    engine.recordNegotiationBattleResult({
      telegramId: 101,
      won: false,
      netCheeseDelta: -250_000,
      xpGained: 5,
      level: 4,
    });

    const lb = engine.getLeaderboard({ mode: 'pvp', levelFilter: null, limit: 50 });
    const handles = lb.map((r) => r.handle);
    assert.ok(handles.includes('@Legit'));
    assert.ok(!handles.includes('@Cheater'));
    assert.ok(!handles.includes('@BannedUser'));
    const legitRow = lb.find((r) => r.handle === '@Legit') as Record<string, unknown>;
    assert.ok(Number(legitRow.totalWon) >= 0);
  } finally {
    engine.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('SQLite cluster-shared matchmaking pairs two players atomically and handles cancellation', async () => {
  const { tmpDir, engine } = makeTempEngine('matchmake');
  try {
    const p1 = engine.startOrPairMatchmakingTicket({
      ticketId: 't_p1',
      telegramId: 201,
      playerId: 'p_201',
      nameFa: 'موش اول',
      handle: '@p1',
      level: 5,
      tierId: 'silver',
      contractAmount: 10_000,
      strategy: 'rock',
      skills: { negotiation: 50, ethicsRisk: 50, strategy: 50, leadership: 50, intelligence: 50, totalCardLevels: 10, experience: 100 },
      avatarSrc: '/assets/mice/mouse_lvl1.png',
    });
    assert.equal(p1.status, 'searching');
    assert.equal(p1.matchedOpponent, null);

    const p2 = engine.startOrPairMatchmakingTicket({
      ticketId: 't_p2',
      telegramId: 202,
      playerId: 'p_202',
      nameFa: 'موش دوم',
      handle: '@p2',
      level: 5,
      tierId: 'silver',
      contractAmount: 10_000,
      strategy: 'paper',
      skills: { negotiation: 55, ethicsRisk: 55, strategy: 55, leadership: 55, intelligence: 55, totalCardLevels: 12, experience: 120 },
      avatarSrc: '/assets/mice/mouse_lvl2.png',
    });
    assert.equal(p2.status, 'matched');
    assert.equal(p2.matchedOpponent?.id, 'p_201');

    // Before the 1500ms radar floor, poll returns searching
    const p1EarlyPoll = engine.pollMatchmakingTicketStatus('t_p1');
    assert.equal(p1EarlyPoll.found, true);
    assert.equal(p1EarlyPoll.status, 'searching');

    // Wait past the 1500ms radar floor so poll reveals the matched live opponent
    await new Promise((r) => setTimeout(r, 1550));
    const p1Poll = engine.pollMatchmakingTicketStatus('t_p1');
    assert.equal(p1Poll.found, true);
    assert.equal(p1Poll.status, 'matched');
    assert.equal(p1Poll.opponent?.id, 'p_202');

    // Separate ticket canceled cleanly
    engine.startOrPairMatchmakingTicket({
      ticketId: 't_p3',
      telegramId: 203,
      playerId: 'p_203',
      nameFa: 'موش سوم',
      handle: '@p3',
      level: 8,
      tierId: 'gold',
      contractAmount: 50_000,
      strategy: 'scissors',
      skills: { negotiation: 70, ethicsRisk: 70, strategy: 70, leadership: 70, intelligence: 70, totalCardLevels: 20, experience: 200 },
      avatarSrc: '/assets/mice/mouse_lvl3.png',
    });
    engine.cancelMatchmakingTicket('t_p3');
    const p3Poll = engine.pollMatchmakingTicketStatus('t_p3');
    assert.equal(p3Poll.found, false);
  } finally {
    engine.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Atomic claimStarsOrder prevents double-claim & getUnclaimedPaidStarsOrders surfaces paid orders', () => {
  const { tmpDir, engine } = makeTempEngine('stars-claim');
  try {
    engine.createStarsOrder({
      orderId: 'ord_atomic_1',
      telegramId: 301,
      sku: 'luckybox_silver_x1',
      starsAmount: 50,
      rewards: { boxId: 'silver', quantity: 1 },
    });
    engine.markStarsOrderPaidFromWebhook({
      orderId: 'ord_atomic_1',
      payerTelegramId: 301,
      starsPaid: 50,
      telegramPaymentChargeId: 'tg_charge_abc_1',
    });

    const unclaimed = engine.getUnclaimedPaidStarsOrders(301);
    assert.equal(unclaimed.length, 1);
    assert.equal(unclaimed[0].orderId, 'ord_atomic_1');

    const first = engine.claimStarsOrder('ord_atomic_1', 301);
    assert.equal(first.ok, true);
    assert.equal(first.alreadyClaimed, false);

    const second = engine.claimStarsOrder('ord_atomic_1', 301);
    assert.equal(second.ok, false);
    assert.equal(second.alreadyClaimed, true);

    assert.equal(engine.getUnclaimedPaidStarsOrders(301).length, 0);
  } finally {
    engine.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('claimAllReferralBonuses, incrementSponsorQuestCompletion dedup, and creditBroadcastBonusToUser', () => {
  const { tmpDir, engine } = makeTempEngine('ref-quest-bcast');
  try {
    engine.applyAdminUserAction({ telegramId: 401, usernameFallback: '@Inviter', addCoins: 0 });
    const r1 = engine.registerReferral({
      inviterTelegramId: 401,
      inviteeTelegramId: 402,
      inviteeName: 'Friend 1',
      inviteeHandle: '@f1',
      isPremium: false,
      level: 1,
    });
    assert.equal(r1.registered, true);
    const r2 = engine.registerReferral({
      inviterTelegramId: 401,
      inviteeTelegramId: 403,
      inviteeName: 'Friend 2',
      inviteeHandle: '@f2',
      isPremium: true,
      level: 1,
    });
    assert.equal(r2.registered, true);

    const firstClaim = engine.claimAllReferralBonuses(401);
    assert.equal(firstClaim.claimedCount, 2);
    assert.equal(firstClaim.claimedAmount, 25_000 + 100_000);

    const secondClaim = engine.claimAllReferralBonuses(401);
    assert.equal(secondClaim.claimedCount, 0);
    assert.equal(secondClaim.claimedAmount, 0);

    // Sponsor quest completion per-user deduplication
    const existingQuests = engine.getSponsorQuests();
    const qId = 'sponsor_test_dedup';
    engine.saveSponsorQuests([
      ...existingQuests,
      {
        id: qId,
        titleFa: 'Test Sponsor',
        descFa: 'Test',
        category: 'telegram_channel',
        badgeType: 'telegram_boost',
        verificationType: 'auto_redirect',
        rewardMode: 'fixed',
        rewardMultiplier: 1,
        fixedCoinsReward: 5000,
        bonusKeys: 1,
        bonusTickets: 1,
        handleOrUrl: 'https://t.me/test',
        startDateIso: '2026-01-01',
        endDateIso: '2030-01-01',
        maxCompletionsCap: 100,
        currentCompletionsCount: 0,
        minLevelRequired: 1,
        isPinnedVIP: false,
        isPaused: false,
        targetLanguages: ['all'],
      },
    ]);

    const c1 = engine.incrementSponsorQuestCompletion(qId, 7_555_666_777);
    assert.equal(c1.ok, true);
    assert.equal(c1.duplicate, false);
    assert.equal(c1.quest?.currentCompletionsCount, 1);

    const c2 = engine.incrementSponsorQuestCompletion(qId, 7_555_666_777);
    assert.equal(c2.ok, true);
    assert.equal(c2.duplicate, true);
    assert.equal(c2.quest?.currentCompletionsCount, 1);

    // Broadcast bonus crediting
    const beforeUser = engine.getUserByTelegramId(401)!;
    const credited = engine.creditBroadcastBonusToUser(401, 15_000);
    assert.equal(credited, true);
    const afterUser = engine.getUserByTelegramId(401)!;
    assert.equal(afterUser.balanceCoins, beforeUser.balanceCoins + 15_000);
  } finally {
    engine.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Store invariants: Vault vs Launchpool double-unstake prevented, OG +15k, LuckyBox offline_boost & teddy_friend, cosmetic multipliers, and RAM LRU cap <= 24', () => {
  // 1. Cosmetic multipliers return > 1 for non-starter equipped assets
  const cosmeticBonus = evaluateEquippedCosmeticBonuses({
    equippedSkin: 'epic_gold_titan',
    equippedBackground: 'bg_epic_gram_temple',
    equippedFrame: 'frame_basic_starter_bronze',
  });
  assert.ok(cosmeticBonus.pphMultiplier > 1);
  assert.ok(cosmeticBonus.tapMultiplier > 1);

  // 2. Staking Vault vs Launchpool separation prevents double-unstake
  useGameStore.setState({
    balanceCheese: 100_000,
    lifetimeMinedCheese: 100_000,
    stakedCheeseLaunchpool: 0,
    activeStakingPositions: [],
    isTelegramPremium: true,
    accountAgeYears: 5,
    accountAgeScanned: false,
    autoBotExpiresAt: 0,
    autoBotMaxHours: 3,
    profitPerHour: 10_000,
    unclaimedReferralCheese: 0,
    luckyBoxInventory: { free_daily: 1, silver: 2 },
  });

  const staked = useGameStore.getState().createCheeseStakingVault('stake_7d', 20_000);
  assert.equal(staked, true);
  assert.equal(useGameStore.getState().stakedCheeseLaunchpool, 20_000);
  // Attempting to pull locked staking vault coins via unstakeFromLaunchpool must return 0!
  const stolenViaLaunchpool = useGameStore.getState().unstakeFromLaunchpool();
  assert.equal(stolenViaLaunchpool, 0);
  assert.equal(useGameStore.getState().stakedCheeseLaunchpool, 20_000);

  // 3. OG Premium +15,000 bonus in claimAccountAgeReward
  const balBeforeOg = useGameStore.getState().balanceCheese;
  const ogClaimed = useGameStore.getState().claimAccountAgeReward();
  assert.equal(ogClaimed, true);
  assert.equal(useGameStore.getState().balanceCheese - balBeforeOg, 5 * 2_500 + 15_000);

  // 4. LuckyBox offline_boost extends autoBotExpiresAt & teddy_friend does not add duplicate unclaimedReferralCheese
  const offlineBox = LUCKY_BOXES_CATALOG.find((b) =>
    b.lootTable.some((i) => i.rewardType === 'offline_boost')
  )!;
  assert.ok(offlineBox, 'Expected offline_boost in catalog');
  const offlineItem = offlineBox.lootTable.find((i) => i.rewardType === 'offline_boost')!;
  useGameStore.setState({
    luckyBoxInventory: {
      ...useGameStore.getState().luckyBoxInventory,
      [offlineBox.id]: 2,
    },
  });
  const beforeExpire = Date.now();
  const okOffline = useGameStore.getState().openLuckyBoxAndApplyReward(
    offlineBox.id,
    offlineItem,
    offlineBox.starPrice
  );
  assert.equal(okOffline, true);
  assert.ok(useGameStore.getState().autoBotExpiresAt > beforeExpire + 3_600_000);

  const teddyBox = LUCKY_BOXES_CATALOG.find((b) =>
    b.lootTable.some((i) => i.rewardType === 'teddy_friend')
  )!;
  assert.ok(teddyBox, 'Expected teddy_friend in catalog');
  const teddyItem = teddyBox.lootTable.find((i) => i.rewardType === 'teddy_friend')!;
  useGameStore.setState({
    luckyBoxInventory: {
      ...useGameStore.getState().luckyBoxInventory,
      [teddyBox.id]: 2,
    },
  });
  const unclaimedBefore = useGameStore.getState().unclaimedReferralCheese;
  const okTeddy = useGameStore.getState().openLuckyBoxAndApplyReward(
    teddyBox.id,
    teddyItem,
    teddyBox.starPrice
  );
  assert.equal(okTeddy, true);
  assert.equal(useGameStore.getState().unclaimedReferralCheese, unclaimedBefore);

  // 5. Persistent RAM cache enforces strict MAX_PINNED_RAM_IMAGES (24) LRU ceiling
  PINNED_RAM_IMAGE_CACHE.clear();
  for (let i = 0; i < 40; i++) {
    pinEntryWithLruCap(`/assets/mice/mock_${i}.png?v=75`, {} as HTMLImageElement);
  }
  assert.ok(getPinnedRamCacheSize() <= MAX_PINNED_RAM_IMAGES);
  assert.equal(getPinnedRamCacheSize(), MAX_PINNED_RAM_IMAGES);
  PINNED_RAM_IMAGE_CACHE.clear();
});

test('Legacy ratsrace_production.sqlite fallback & full global hard reset across server + client store', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ratsrace-global-reset-'));
  const legacyPath = path.join(tmpDir, 'ratsrace_production.sqlite');
  const aliasPath = path.join(tmpDir, 'ratsrace.sqlite');

  // Seed legacy DB path first
  const legacyEngine = new RatsRaceDatabaseEngine({ dbFilePath: legacyPath, flushIntervalMs: 50 });
  legacyEngine.applyAdminUserAction({
    telegramId: 501,
    usernameFallback: '@ResetMe',
    addCoins: 5_000_000,
    setLevel: 8,
    addPph: 99_000,
  });
  legacyEngine.registerReferral({
    inviterTelegramId: 501,
    inviteeTelegramId: 502,
    inviteeName: 'SubUser',
    inviteeHandle: '@sub',
    isPremium: false,
    level: 1,
  });
  legacyEngine.createStarsOrder({
    orderId: 'ord_reset_1',
    telegramId: 501,
    sku: 'godrat_whale_pack',
    starsAmount: 2500,
    rewards: { cheese: 5_000_000 },
  });
  legacyEngine.close();

  // Setting RATSRACE_DB_PATH to non-existent ratsrace.sqlite must resolve to existing ratsrace_production.sqlite
  const prevEnv = process.env.RATSRACE_DB_PATH;
  process.env.RATSRACE_DB_PATH = aliasPath;
  const resumedEngine = new RatsRaceDatabaseEngine({ flushIntervalMs: 50 });
  if (prevEnv === undefined) {
    delete process.env.RATSRACE_DB_PATH;
  } else {
    process.env.RATSRACE_DB_PATH = prevEnv;
  }

  try {
    assert.equal(resumedEngine.getDbFilePath(), legacyPath);
    const epochBefore = resumedEngine.getGlobalResetEpoch();
    assert.ok(epochBefore >= 2);

    // Trigger admin global hard reset (simulating fresh season wipe / owner reset)
    const wipeRes = resumedEngine.resetAllUsersData({ bumpEpoch: true, resetCommunities: true });
    assert.equal(wipeRes.resetEpoch, epochBefore + 1);
    assert.equal(resumedEngine.getUserByTelegramId(501), null);
    assert.equal(resumedEngine.getReferrals(501).length, 0);
    assert.equal(resumedEngine.getTelemetryCounts().realUsersCount, 0);

    // Client store enforces server reset epoch cleanly
    useGameStore.setState({
      telegramId: 501,
      balanceCheese: 9_999_999,
      lifetimeMinedCheese: 9_999_999,
      characterLevel: 9,
      profitPerHour: 120_000,
      clientResetEpoch: epochBefore,
    });
    const resetTriggered = useGameStore.getState().enforceServerResetEpoch(wipeRes.resetEpoch);
    assert.equal(resetTriggered, true);
    const after = useGameStore.getState();
    assert.equal(after.balanceCheese, 1000);
    assert.equal(after.lifetimeMinedCheese, 1000);
    assert.equal(after.characterLevel, 1);
    assert.equal(after.profitPerHour, 0);
    assert.equal(after.clientResetEpoch, wipeRes.resetEpoch);
  } finally {
    resumedEngine.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
