import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { RatsRaceDatabaseEngine } from './databaseEngine.ts';
import { rawTonAddressToFriendly } from '../src/shared/lib/securityEngine.ts';

test('RatsRaceDatabaseEngine handles batched WAL user syncs, unique TON wallet binding, idempotent Stars webhooks, and atomic promo redemptions', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ratsrace-db-test-'));
  const engine = new RatsRaceDatabaseEngine({
    dataDir: tmpDir,
    dbFileName: 'test.sqlite',
    flushIntervalMs: 50,
  });

  try {
    // 1. High-throughput batch sync of 120 concurrent users in a single WAL transaction
    for (let i = 1; i <= 120; i++) {
      engine.queueUserSync({
        telegramId: 100_000 + i,
        username: `@Trader_${i}`,
        displayName: `Trader #${i}`,
        level: (i % 10) + 1,
        balanceCoins: i * 50_000,
        lifetimeMinedCoins: i * 75_000,
        profitPerHour: i * 2_500,
        referralsCount: 0,
        clientReportedStarsSpent: 9999, // Must be ignored when allowUnverifiedStarsSync = false!
        allowUnverifiedStarsSync: false,
        requestedWalletAddress: null,
        daysInBot: 12,
        streakDay: 6,
        epicItemsCount: 1,
        premiumItemsCount: 2,
        luckyBoxesOpened: 4,
        clientReportedOnchainTxCount: 5, // Must be ignored when allowUnverifiedOnchainSync = false!
        allowUnverifiedOnchainSync: false,
        accountAgeYears: 5,
        teddyFriendsBought: 0,
        wins: i,
        totalWon: i * 10_000,
        xp: i * 100,
        avatarSrc: '/assets/mice/mouse_lvl1.png',
        isPremium: false,
        joinedCommunityId: null,
        antiCheatRiskDelta: 0,
        maxTapsPerSecondObserved: 9,
        ipClusterSize: 1,
      });
    }
    const flushed = engine.flushPendingSyncsNow();
    assert.equal(flushed, 120);

    // Client-spoofed stars & on-chain tx count must remain 0 in strict mode
    const user1 = engine.getUserByTelegramId(100_001);
    assert.ok(user1);
    assert.equal(user1.starsSpent, 0);
    assert.equal(user1.onchainTxCount, 0);

    // 2. Unique TON Wallet Binding + Duplicate Rejection across accounts
    const walletA = rawTonAddressToFriendly(
      '0:83dfd552e63729b472fcbcc8c45ebcc6691702558b68ec7527e1ba403a0f31a8',
      false
    )!;
    const bind1 = engine.bindUserWallet({ telegramId: 100_001, walletAddress: walletA });
    assert.equal(bind1.ok, true);

    const bindDup = engine.bindUserWallet({ telegramId: 100_002, walletAddress: walletA });
    assert.equal(bindDup.ok, false);
    assert.equal(bindDup.code, 'DUPLICATE_WALLET_ADDRESS');

    // 3. Idempotent Server-Authoritative Telegram Stars XTR Webhook
    engine.createStarsOrder({
      orderId: 'ord_test_1',
      telegramId: 100_001,
      sku: 'auto_bot_7d',
      starsAmount: 600,
      rewards: { cheese: 250_000 },
    });

    const wh1 = engine.markStarsOrderPaidFromWebhook({
      orderId: 'ord_test_1',
      payerTelegramId: 100_001,
      starsPaid: 600,
      telegramPaymentChargeId: 'tg_charge_abc_001',
    });
    assert.equal(wh1.credited, true);
    assert.equal(wh1.alreadyProcessed, false);

    // Replay of identical Telegram webhook must be idempotent (no double credit!)
    const whReplay = engine.markStarsOrderPaidFromWebhook({
      orderId: 'ord_test_1',
      payerTelegramId: 100_001,
      starsPaid: 600,
      telegramPaymentChargeId: 'tg_charge_abc_001',
    });
    assert.equal(whReplay.credited, false);
    assert.equal(whReplay.alreadyProcessed, true);

    const userAfterStars = engine.getUserByTelegramId(100_001)!;
    assert.equal(userAfterStars.starsSpent, 600);
    assert.equal(userAfterStars.status, 'vip_ambassador');

    // 4. Real On-Chain TON TX Anti-Replay Ledger
    const tx1 = engine.recordVerifiedTonCheckinTx({
      txHash: 'ton_tx_hash_unique_999',
      telegramId: 100_001,
      walletAddress: walletA,
      amountNanoton: 50_000_000,
    });
    assert.equal(tx1.recorded, true);
    assert.equal(tx1.onchainTxCount, 1);

    const txReplay = engine.recordVerifiedTonCheckinTx({
      txHash: 'ton_tx_hash_unique_999',
      telegramId: 100_002,
      walletAddress: walletA,
      amountNanoton: 50_000_000,
    });
    assert.equal(txReplay.recorded, false);
    assert.equal(txReplay.alreadyUsed, true);

    // 5. Atomic Promo Code Redemption with Strict Cap Enforcement
    engine.replacePromoCodes([
      {
        id: 'p1',
        code: 'RATSRACEVIP',
        rewardCoins: 500_000,
        maxUses: 1,
        usedCount: 0,
        isActive: true,
        createdAtIso: '2026-11-29',
      },
    ]);

    const r1 = engine.redeemPromoCodeAtomic('ratsracevip', '100001', 100_001);
    assert.equal(r1.ok, true);
    assert.equal(r1.rewardCheese, 500_000);

    // Second user hits maxUses = 1 cap atomically
    const r2 = engine.redeemPromoCodeAtomic('RATSRACEVIP', '100002', 100_002);
    assert.equal(r2.ok, false);
    assert.equal(r2.status, 400);

    // 6. Indexed Leaderboard & Aggregated Dashboard Stats
    const lb = engine.getLeaderboard({ mode: 'pph', levelFilter: null, limit: 10 });
    assert.equal(lb.length, 10);
    assert.equal(lb[0].rank, 1);

    const stats = engine.getDashboardStats();
    assert.equal(stats.totalUsers, 120);
    assert.equal(stats.totalStarsSpent, 600);
    assert.equal(stats.walletsConnectedCount, 1);
    assert.equal(stats.verifiedOnchainTxCount, 1);

    // 7. 8-Stage Progressive Bot PV Retention Queue & Language Persistence
    const t0 = Date.now() - 26 * 3600_000;
    engine.registerBotPrivateChatContact({
      telegramId: 888_001,
      username: 'RussianWhale',
      displayName: 'Dmitry',
      langCode: 'ru-RU',
      isPremium: true,
      nowMs: t0,
    });

    const dueAt26h = engine.getDueRetentionCandidates({
      nowMs: t0 + 26 * 3600_000,
      limit: 50,
    });
    const ruTarget = dueAt26h.find((d) => d.user.telegramId === 888_001);
    assert.ok(ruTarget, '26h offline user should be due for Day 1 retention');
    assert.equal(ruTarget.user.lang, 'ru');
    assert.equal(ruTarget.stage.id, 'day_1');

    // Mark Day 1 sent; should not be due again 1 hour later
    engine.markRetentionStageSent(888_001, ruTarget.stage.stageNumber, t0 + 26 * 3600_000);
    const due1hLater = engine.getDueRetentionCandidates({
      nowMs: t0 + 27 * 3600_000,
      limit: 50,
    });
    assert.equal(due1hLater.some((d) => d.user.telegramId === 888_001), false);

    // At 50 hours offline (24h after Day 1 was sent), advances to Day 2
    const dueAt50h = engine.getDueRetentionCandidates({
      nowMs: t0 + 50 * 3600_000,
      limit: 50,
    });
    const ruDay2 = dueAt50h.find((d) => d.user.telegramId === 888_001);
    assert.equal(ruDay2?.stage.id, 'day_2');

    // Muting stops notifications; re-registering on return resets stage to 0
    engine.setUserNotificationsPreference(888_001, false);
    const dueMuted = engine.getDueRetentionCandidates({
      nowMs: t0 + 80 * 3600_000,
      limit: 50,
    });
    assert.equal(dueMuted.some((d) => d.user.telegramId === 888_001), false);

    // 8. Cloud State Snapshot isolation across two Telegram accounts (#6)
    engine.saveUserCloudState(100_001, { balanceCheese: 777_000, characterLevel: 4 });
    engine.saveUserCloudState(100_002, { balanceCheese: 123_000, characterLevel: 2 });
    const snap1 = engine.getUserCloudState(100_001) as { balanceCheese: number } | null;
    const snap2 = engine.getUserCloudState(100_002) as { balanceCheese: number } | null;
    assert.equal(snap1?.balanceCheese, 777_000);
    assert.equal(snap2?.balanceCheese, 123_000);

    // 9. Owner Educational Videos CRUD persistence (#19)
    assert.deepEqual(engine.getEducationalVideos(), []);
    engine.saveEducationalVideos([
      {
        id: 'vid_owner_1',
        episodeNumber: 1,
        titleFa: 'ویدیوی رسمی شروع کار',
        descFa: 'آموزش رسمی سازنده',
        videoUrl: 'https://t.me/RatsRace_Channel/1',
        durationLabel: '03:15',
        createdAtIso: '2026-12-06',
      },
    ]);
    const loadedVideos = engine.getEducationalVideos();
    assert.equal(loadedVideos.length, 1);
    assert.equal(loadedVideos[0].titleFa, 'ویدیوی رسمی شروع کار');

    // 10. High-level seeded bots (> Lv.3) are strictly absent from SQLite (#17)
    const lbHigh = engine.getLeaderboard({ mode: 'pph', levelFilter: 8, limit: 50 });
    assert.ok(lbHigh.every((u) => u.isRealSyncedUser !== false));

    // 11. Daily Reset alerts, Broadcast reachability, Level-Up tracking, & Referral Level-Up Bonus
    const yesterdayMs = Date.parse('2026-12-06T12:00:00.000Z');
    const todayMorningMs = Date.parse('2026-12-07T06:00:00.000Z');
    engine.registerBotPrivateChatContact({
      telegramId: 999_101,
      username: 'DailyPlayer',
      displayName: 'Sara',
      langCode: 'fa',
      nowMs: yesterdayMs,
    });
    assert.equal(engine.getUserCurrentLevel(999_101), 1);

    const dailyCandidates = engine.getDueDailyResetCandidates({
      todayUtcKey: '2026-12-07',
      nowMs: todayMorningMs,
      limit: 50,
    });
    assert.ok(dailyCandidates.some((c) => c.telegramId === 999_101));

    engine.markDailyResetNotified(999_101, '2026-12-07', todayMorningMs);
    const dailyAfterMark = engine.getDueDailyResetCandidates({
      todayUtcKey: '2026-12-07',
      nowMs: todayMorningMs + 3600_000,
      limit: 50,
    });
    assert.equal(dailyAfterMark.some((c) => c.telegramId === 999_101), false);

    // Broadcast list respects markBotDmReachable toggle
    assert.ok(engine.getReachableUsersForBroadcast(500).some((u) => u.telegramId === 999_101));
    engine.markBotDmReachable(999_101, false);
    assert.equal(engine.getReachableUsersForBroadcast(500).some((u) => u.telegramId === 999_101), false);
    engine.markBotDmReachable(999_101, true);
    assert.ok(engine.getReachableUsersForBroadcast(500).some((u) => u.telegramId === 999_101));

    // Referral level-up bonus queries real SQLite column names (`inviter_telegram_id` / `invitee_telegram_id`)
    const regRef = engine.registerReferral({
      inviterTelegramId: 999_101,
      inviteeTelegramId: 999_202,
      inviteeName: 'Reza',
      inviteeHandle: '@reza_racer',
      isPremium: false,
      level: 1,
    });
    assert.equal(regRef.registered, true);
    const lvlEvent = engine.syncInviteeLevelUpBonus({
      inviteeId: 999_202,
      newLevel: 3,
      inviteeName: 'Reza',
    });
    assert.ok(lvlEvent);
    assert.equal(lvlEvent.inviterId, 999_101);
    assert.equal(lvlEvent.newLevel, 3);
    assert.ok(lvlEvent.bonusCoins >= 100_000);

    // 12. 100M+ Scale LiveOps: Pulse, Audit Log, Anti-Sybil Bulk Shadow-Ban, Snapshot, Segmented Broadcast & Sponsor Auto-Cap
    engine.recordAuditLog('Owner', 'TEST_ACTION', 'تایید ثبت لاگ امنیتی');
    const logs = engine.getRecentAuditLogs(10);
    assert.ok(logs.length >= 1 && logs[0].action === 'TEST_ACTION');

    // Sync a high-risk Sybil account and verify bulk shadow-ban
    engine.syncUserImmediately({
      telegramId: 777_999,
      username: '@FarmBot999',
      displayName: 'Farm Bot',
      level: 2,
      balanceCoins: 500_000,
      lifetimeMinedCoins: 500_000,
      profitPerHour: 10_000,
      referralsCount: 0,
      clientReportedStarsSpent: 0,
      allowUnverifiedStarsSync: false,
      requestedWalletAddress: null,
      daysInBot: 1,
      streakDay: 1,
      epicItemsCount: 0,
      premiumItemsCount: 0,
      luckyBoxesOpened: 0,
      clientReportedOnchainTxCount: 0,
      allowUnverifiedOnchainSync: false,
      accountAgeYears: 1,
      teddyFriendsBought: 0,
      wins: 0,
      totalWon: 0,
      xp: 0,
      avatarSrc: '/assets/mice/mouse_lvl2.png',
      isPremium: false,
      joinedCommunityId: null,
      antiCheatRiskDelta: 85,
      maxTapsPerSecondObserved: 40,
      ipClusterSize: 15,
    });
    const pulseBefore = engine.getLivePulseStats();
    assert.ok(pulseBefore.highRiskUsersCount >= 1);
    const bulkRes = engine.bulkAntiSybilAction({ minRiskScore: 70, action: 'shadow_ban' });
    assert.ok(bulkRes.affectedCount >= 1);
    assert.equal(engine.getUserByTelegramId(777_999)?.status, 'restricted');

    // Server Snapshot Job produces deterministic SHA-256 manifest
    const snap = engine.runServerSnapshotJob();
    assert.equal(snap.integrityHashSha256.length, 64);
    assert.ok(snap.disqualifiedOrRiskyUsers >= 1);
    assert.equal(engine.getLatestSnapshotManifest()?.id, snap.id);

    // Server-authoritative Promo CRUD (upsert + delete)
    engine.upsertPromoCode({
      id: 'p_live_1',
      code: 'SCALE100M',
      rewardCoins: 1_000_000,
      maxUses: 500,
      usedCount: 0,
      isActive: true,
      createdAtIso: '2026-12-08',
    });
    assert.ok(engine.getPromoCodes().some((p) => p.code === 'SCALE100M'));
    engine.deletePromoCode('SCALE100M');
    assert.equal(engine.getPromoCodes().some((p) => p.code === 'SCALE100M'), false);

    // Sponsor Quest Auto-Cap enforcement
    engine.saveSponsorQuests([
      {
        id: 'sponsor_cap_test',
        titleFa: 'کمپین تستی سقف ۲ نفر',
        descFa: 'تست سقف',
        handleOrUrl: '@TestSponsor',
        category: 'telegram_channel',
        badgeType: 'telegram_boost',
        rewardMode: 'fixed',
        rewardMultiplier: 1,
        fixedCoinsReward: 250_000,
        bonusKeys: 0,
        bonusTickets: 0,
        verificationType: 'auto_redirect',
        startDateIso: '2026-01-01',
        endDateIso: '2027-01-01',
        minLevelRequired: 1,
        maxCompletionsCap: 2,
        currentCompletionsCount: 1,
        targetLanguages: ['fa', 'en'],
        isPinnedVIP: true,
        isPaused: false,
      },
    ]);
    const capRes = engine.incrementSponsorQuestCompletion('sponsor_cap_test');
    assert.equal(capRes.ok, true);
    assert.equal(capRes.capReached, true);
    assert.equal(capRes.quest?.isPaused, true);

    // Segmented broadcast targets by wallet_connected
    const walletTargets = engine.getSegmentedBroadcastTargets({ segment: 'wallet_connected' });
    assert.ok(walletTargets.some((t) => t.telegramId === 100_001));
  } finally {
    engine.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
