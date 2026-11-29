import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHypeMaxReward,
  calculateHypeTierReward,
  detectHypePlatformFromUrl,
  validateHypeContentUrl,
  generateHypeVerificationCode,
  HYPE_VIEW_TIERS,
} from './hypeZoneEngine';

test('calculateHypeMaxReward returns exact 82,057,800,000 reference pool', () => {
  assert.equal(calculateHypeMaxReward(1), 82_057_800_000);
  assert.equal(calculateHypeMaxReward(23), 82_057_800_000);
  assert.ok(calculateHypeMaxReward(30) > 82_057_800_000);
});

test('calculateHypeTierReward maps view counts to the 8 official X Empire tiers', () => {
  assert.equal(HYPE_VIEW_TIERS.length, 8);
  const t100 = calculateHypeTierReward(250, 1);
  assert.equal(t100.tier.id, 'tier_100');
  assert.equal(t100.tier.rewardDisplay, '3.9B+');
  assert.equal(t100.rewardCoins, 3_900_000_000);

  const t500k = calculateHypeTierReward(600_000, 1);
  assert.equal(t500k.tier.id, 'tier_500k');
  assert.equal(t500k.tier.rewardDisplay, '70.3B+');

  const t1m = calculateHypeTierReward(1_200_000, 23);
  assert.equal(t1m.tier.id, 'tier_1m');
  assert.equal(t1m.tier.rewardDisplay, '82B+');
  assert.equal(t1m.rewardCoins, 82_057_800_000);
});

test('detectHypePlatformFromUrl identifies TikTok, YouTube, and Instagram links', () => {
  assert.equal(detectHypePlatformFromUrl('https://www.tiktok.com/@user/video/123'), 'tiktok');
  assert.equal(detectHypePlatformFromUrl('https://youtube.com/shorts/abc123xyz'), 'youtube');
  assert.equal(detectHypePlatformFromUrl('https://www.instagram.com/reel/xyz987/'), 'instagram');
});

test('validateHypeContentUrl validates and normalizes links', () => {
  const emptyRes = validateHypeContentUrl('   ');
  assert.equal(emptyRes.valid, false);

  const validRes = validateHypeContentUrl('youtube.com/shorts/xempire123');
  assert.equal(validRes.valid, true);
  assert.equal(validRes.normalizedUrl, 'https://youtube.com/shorts/xempire123');
});

test('generateHypeVerificationCode returns heroXXXXXXXX format matching X Empire', () => {
  const defaultCode = generateHypeVerificationCode(918273645, 1);
  assert.equal(defaultCode, 'hero93288525');
  const customCode = generateHypeVerificationCode(12345678, 5);
  assert.match(customCode, /^hero\d{8}$/);
});
