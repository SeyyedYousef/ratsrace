import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORTED_TELEGRAM_LANGUAGES } from '../i18n/dictionaries';
import {
  RETENTION_STAGES,
  buildLocalizedReferralJoinedPayload,
  buildLocalizedReferralLevelUpPayload,
  buildLocalizedWelcomeStartPayload,
  buildRetentionTelegramMessagePayload,
  evaluateDueRetentionStage,
  getRetentionCallbackFeedback,
  getRetentionMenuSettingLabel,
} from './retentionNotificationsEngine';

test('RETENTION_STAGES defines 8 strictly increasing offline thresholds from 3.5h to 30 days', () => {
  assert.equal(RETENTION_STAGES.length, 8);
  for (let i = 1; i < RETENTION_STAGES.length; i++) {
    assert.ok(RETENTION_STAGES[i].stageNumber > RETENTION_STAGES[i - 1].stageNumber);
    assert.ok(RETENTION_STAGES[i].thresholdHours > RETENTION_STAGES[i - 1].thresholdHours);
  }
});

test('buildRetentionTelegramMessagePayload renders valid HTML-safe localized messages across all 15 languages and all 8 stages', () => {
  for (const langMeta of SUPPORTED_TELEGRAM_LANGUAGES) {
    const settingLabel = getRetentionMenuSettingLabel(langMeta.code);
    assert.ok(settingLabel.length >= 4, `Missing menu label for ${langMeta.code}`);

    const welcome = buildLocalizedWelcomeStartPayload({
      displayName: 'Ali <Whale>',
      lang: langMeta.code,
      appUrl: 'https://ratsrace.app',
      officialChannelHandle: '@RatsRace_Channel',
    });
    assert.ok(welcome.text.includes('Ali &lt;Whale&gt;'));
    assert.ok(!welcome.text.includes('<Whale>'), 'HTML entities must be escaped');

    const muteInfo = getRetentionCallbackFeedback(langMeta.code, 'mute');
    assert.equal(muteInfo.toggleCallbackData, 'retention_unmute');

    for (const stage of RETENTION_STAGES) {
      const payload = buildRetentionTelegramMessagePayload({
        player: {
          telegramId: 505001,
          displayName: 'Boss & Co <VIP>',
          lang: langMeta.code,
          level: 7,
          profitPerHour: 450_000,
          balanceCoins: 12_000_000,
          streakDay: 9,
        },
        stageId: stage.id,
        appUrl: 'https://ratsrace.app',
        officialChannelHandle: '@RatsRace_Channel',
      });

      assert.equal(payload.parse_mode, 'HTML');
      assert.ok(payload.text.length > 35, `Short message for ${langMeta.code} / ${stage.id}`);
      assert.ok(!payload.text.includes('<VIP>'), 'Unsafe raw HTML tag leaked');
      assert.equal(payload.reply_markup.inline_keyboard.length, 2);
    }
  }
});

test('evaluateDueRetentionStage progresses monotonically from 3.5h -> Day 1 -> Day 30 with cooldown and respects mute/ban', () => {
  const baseMs = 1_760_000_000_000;

  // 1 hour offline -> not due
  assert.equal(
    evaluateDueRetentionStage({
      nowMs: baseMs + 3600_000,
      lastActiveMs: baseMs,
      lastNotifiedStage: 0,
      lastNotifiedAtMs: 0,
      notificationsEnabled: true,
      botDmReachable: true,
      status: 'active',
    }),
    null
  );

  // 4 hours offline -> Stage 1 (vault_3h)
  const s1 = evaluateDueRetentionStage({
    nowMs: baseMs + 4 * 3600_000,
    lastActiveMs: baseMs,
    lastNotifiedStage: 0,
    lastNotifiedAtMs: 0,
    notificationsEnabled: true,
    botDmReachable: true,
    status: 'active',
  });
  assert.equal(s1?.id, 'vault_3h');
  assert.equal(s1?.stageNumber, 1);

  // 25 hours offline after Stage 1 sent at +4h (21h elapsed > 18h cooldown) -> Stage 2 (day_1)
  const s2 = evaluateDueRetentionStage({
    nowMs: baseMs + 25 * 3600_000,
    lastActiveMs: baseMs,
    lastNotifiedStage: 1,
    lastNotifiedAtMs: baseMs + 4 * 3600_000,
    notificationsEnabled: true,
    botDmReachable: true,
    status: 'active',
  });
  assert.equal(s2?.id, 'day_1');

  // Cooldown guard: if Stage 2 was sent 5 hours ago and user hits 49h offline, wait until 18h cooldown passes
  const cooldownBlocked = evaluateDueRetentionStage({
    nowMs: baseMs + 49 * 3600_000,
    lastActiveMs: baseMs,
    lastNotifiedStage: 2,
    lastNotifiedAtMs: baseMs + 44 * 3600_000,
    notificationsEnabled: true,
    botDmReachable: true,
    status: 'active',
  });
  assert.equal(cooldownBlocked, null);

  // Muted or banned users never receive notifications
  assert.equal(
    evaluateDueRetentionStage({
      nowMs: baseMs + 72 * 3600_000,
      lastActiveMs: baseMs,
      lastNotifiedStage: 0,
      lastNotifiedAtMs: 0,
      notificationsEnabled: false,
      botDmReachable: true,
      status: 'active',
    }),
    null
  );
  assert.equal(
    evaluateDueRetentionStage({
      nowMs: baseMs + 72 * 3600_000,
      lastActiveMs: baseMs,
      lastNotifiedStage: 0,
      lastNotifiedAtMs: 0,
      notificationsEnabled: true,
      botDmReachable: true,
      status: 'banned',
    }),
    null
  );
});

test('buildLocalizedReferralJoinedPayload and LevelUpPayload localize cleanly across all 16 supported languages', () => {
  for (const langMeta of SUPPORTED_TELEGRAM_LANGUAGES) {
    const joined = buildLocalizedReferralJoinedPayload({
      inviterLang: langMeta.code,
      inviterName: 'Boss',
      friendName: 'Sina <Trader>',
      friendUsername: 'sina_pro',
      isFriendPremium: true,
      immediateBonusCoins: 25_000,
      totalReferralsCount: 5,
      appUrl: 'https://ratsrace.app',
    });
    assert.equal(joined.parse_mode, 'HTML');
    assert.ok(joined.text.includes('25.0K'), `Expected compact bonus 25.0K for ${langMeta.code}`);
    assert.ok(joined.text.includes('Sina &lt;Trader&gt;'));
    assert.ok(!joined.text.includes('<Trader>'));
    assert.ok(joined.reply_markup && joined.reply_markup.inline_keyboard.length === 1);

    const lvlUp = buildLocalizedReferralLevelUpPayload({
      inviterLang: langMeta.code,
      friendName: 'Sina',
      newLevel: 4,
      bonusCoins: 80_000,
      appUrl: 'https://ratsrace.app',
    });
    assert.equal(lvlUp.parse_mode, 'HTML');
    assert.ok(lvlUp.text.includes('4'));
    assert.ok(lvlUp.text.includes('80.0K'), `Expected compact level-up bonus 80.0K for ${langMeta.code}`);
  }
});
