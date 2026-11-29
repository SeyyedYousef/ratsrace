import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PHOTO_GUIDE_RULES_FA,
  XEMPIRE_MOUSE_POSES,
  evaluateUploadedPhotoMetrics,
  buildGeminiMouseCaricaturePrompt,
} from './customMouseAvatarEngine';
import { TRADER_AVATARS_CATALOG } from '../config/traderAvatarsCatalog';

test('PHOTO_GUIDE_RULES_FA provides all 4 essential selfie guide rules in Persian', () => {
  assert.equal(PHOTO_GUIDE_RULES_FA.length, 4);
  for (const rule of PHOTO_GUIDE_RULES_FA) {
    assert.ok(rule.titleFa.length > 5);
    assert.ok(rule.descriptionFa.length > 15);
    assert.ok(rule.goodTipFa.length > 5);
    assert.ok(rule.badTipFa.length > 5);
  }
});

test('evaluateUploadedPhotoMetrics scores clear well-lit portraits high and flags low-light or tiny photos', () => {
  const highQuality = evaluateUploadedPhotoMetrics({
    width: 800,
    height: 800,
    avgBrightness: 148,
    contrastStdDev: 52,
    hasGlassesHint: true,
    hasBeardHint: true,
  });
  assert.equal(highQuality.isValid, true);
  assert.ok(highQuality.scorePct >= 90);
  assert.equal(highQuality.warningsFa.length, 0);
  assert.ok(highQuality.detectedTraitsFa.some((t) => t.includes('عینک')));
  assert.ok(highQuality.detectedTraitsFa.some((t) => t.includes('ریش')));

  const lowQuality = evaluateUploadedPhotoMetrics({
    width: 120,
    height: 120,
    avgBrightness: 25,
    contrastStdDev: 10,
  });
  assert.ok(lowQuality.scorePct < 75);
  assert.ok(lowQuality.warningsFa.length >= 2);
});

test('buildGeminiMouseCaricaturePrompt includes pose outfit and handsome 3D hamster anatomical features', () => {
  const pose = XEMPIRE_MOUSE_POSES[0];
  const prompt = buildGeminiMouseCaricaturePrompt(pose, 'black sunglasses and full beard');
  assert.ok(prompt.includes('fluffy golden-orange and creamy-white 3D hamster cheeks'));
  assert.ok(prompt.includes(pose.promptOutfitDescription));
  assert.ok(prompt.includes('black sunglasses and full beard'));
});

test('TRADER_AVATARS_CATALOG contains 113 pure 3D Mouse skins across Basic, Premium, and Epic with existing PNG files', () => {
  assert.ok(
    TRADER_AVATARS_CATALOG.length >= 113,
    `Expected at least 113 pure 3D Mouse avatars, got ${TRADER_AVATARS_CATALOG.length}`
  );

  const basicCount = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'basic').length;
  const premiumCount = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'premium').length;
  const epicCount = TRADER_AVATARS_CATALOG.filter((a) => a.tier === 'epic').length;

  assert.ok(basicCount >= 28, `Expected >= 28 basic skins, got ${basicCount}`);
  assert.ok(premiumCount >= 35, `Expected >= 35 premium skins, got ${premiumCount}`);
  assert.ok(epicCount >= 40, `Expected >= 40 epic skins, got ${epicCount}`);

  for (const avatar of TRADER_AVATARS_CATALOG) {
    assert.ok(avatar.imageUrl.startsWith('/assets/mice/'), `Invalid imageUrl for ${avatar.id}`);
    const diskPath = path.resolve(process.cwd(), 'public', avatar.imageUrl.replace(/^\//, ''));
    assert.ok(
      fs.existsSync(diskPath),
      `Missing PNG file on disk for avatar ${avatar.id}: ${diskPath}`
    );
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 15_000, `PNG file too small for ${avatar.id}: ${stat.size} bytes`);
  }

  for (const pose of XEMPIRE_MOUSE_POSES) {
    const poseDiskPath = path.resolve(
      process.cwd(),
      'public',
      pose.baseMouseImageUrl.replace(/^\//, '')
    );
    assert.ok(
      fs.existsSync(poseDiskPath),
      `Missing PNG file on disk for pose ${pose.id}: ${poseDiskPath}`
    );
  }
});
