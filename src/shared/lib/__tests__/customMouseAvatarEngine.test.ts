import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CUSTOM_MOUSE_AVATAR_PRICE_STARS,
  DEMO_SELFIE_PRESETS,
  MOUSE_AVATAR_TIER_ODDS,
  rollMysteryMousePoses,
} from '../customMouseAvatarEngine';

test('CUSTOM_MOUSE_AVATAR_PRICE_STARS is 1000 Stars and tier odds sum to 100%', () => {
  assert.equal(CUSTOM_MOUSE_AVATAR_PRICE_STARS, 1000);
  const totalPct =
    MOUSE_AVATAR_TIER_ODDS.basic.chancePct +
    MOUSE_AVATAR_TIER_ODDS.premium.chancePct +
    MOUSE_AVATAR_TIER_ODDS.epic.chancePct;
  assert.equal(totalPct, 100);
});

test('rollMysteryMousePoses selects basic, premium, or epic deterministically by probability band', () => {
  const basicRoll = rollMysteryMousePoses(0.25, 0.1);
  assert.equal(basicRoll.rolledTier, 'basic');
  assert.equal(basicRoll.primaryPose.tier, 'basic');
  assert.notEqual(basicRoll.primaryPose.id, basicRoll.secondaryPose.id);

  const premiumRoll = rollMysteryMousePoses(0.65, 0.5);
  assert.equal(premiumRoll.rolledTier, 'premium');
  assert.equal(premiumRoll.primaryPose.tier, 'premium');

  const epicRoll = rollMysteryMousePoses(0.92, 0.8);
  assert.equal(epicRoll.rolledTier, 'epic');
  assert.equal(epicRoll.primaryPose.tier, 'epic');
});

test('DEMO_SELFIE_PRESETS reference real human portrait photographs', () => {
  assert.equal(DEMO_SELFIE_PRESETS.length, 3);
  for (const preset of DEMO_SELFIE_PRESETS) {
    assert.ok(preset.photoUrl.startsWith('/assets/samples/real_selfie_'));
  }
});
