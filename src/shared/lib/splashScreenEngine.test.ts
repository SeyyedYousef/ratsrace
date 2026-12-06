import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPLASH_ANAGRAM_LETTERS,
  SPLASH_MYSTERY_HINTS_CATALOG,
  SPLASH_ORBITAL_FLIP_DURATION_MS,
  SPLASH_STAR_HOLD_MS,
  buildSplashPreloadAssetsList,
  calculateMiningDaysRemaining,
  computeSplashAnagramState,
  getLocalizedMysteryHint,
  getSplashLoadingStageLabel,
} from './splashScreenEngine.ts';

test('calculateMiningDaysRemaining returns 365 on Jan 1, 364 on Jan 2, and 1 on Dec 31', () => {
  const jan1 = calculateMiningDaysRemaining(new Date('2026-01-01T12:00:00Z'));
  assert.equal(jan1.dayOfYear, 1);
  assert.equal(jan1.daysLeft, 365);
  assert.equal(jan1.headlineEn, '365 days left for mining');
  assert.ok(jan1.headlineFa.includes('روز باقی‌مانده برای استخراج'));

  const jan2 = calculateMiningDaysRemaining(new Date('2026-01-02T08:30:00Z'));
  assert.equal(jan2.dayOfYear, 2);
  assert.equal(jan2.daysLeft, 364);
  assert.equal(jan2.headlineEn, '364 days left for mining');

  const nov7 = calculateMiningDaysRemaining(new Date('2026-11-07T06:00:00Z'));
  assert.equal(nov7.dayOfYear, 311);
  assert.equal(nov7.daysLeft, 55);
  assert.equal(nov7.headlineEn, '55 days left for mining');

  const dec31 = calculateMiningDaysRemaining(new Date('2026-12-31T23:59:59Z'));
  assert.equal(dec31.dayOfYear, 365);
  assert.equal(dec31.daysLeft, 1);
  assert.equal(dec31.headlineEn, '1 day left for mining');
});

test('SPLASH_MYSTERY_HINTS_CATALOG contains 50 unique underground spoils hints across all 5 categories', () => {
  assert.equal(SPLASH_MYSTERY_HINTS_CATALOG.length, 50);

  const ids = new Set(SPLASH_MYSTERY_HINTS_CATALOG.map((h) => h.id));
  assert.equal(ids.size, 50, 'All 50 hint IDs must be unique');

  const categories = new Set(SPLASH_MYSTERY_HINTS_CATALOG.map((h) => h.category));
  assert.equal(categories.size, 5, 'Must cover all 5 underground spoils categories');

  assert.ok(
    SPLASH_MYSTERY_HINTS_CATALOG[0].textFa.includes('وقتی ناگهان چراغِ انبارِ بزرگ روشن شود'),
    'First hint must match Section 1 Hint 1'
  );
  assert.ok(
    SPLASH_MYSTERY_HINTS_CATALOG[10].textFa.includes('پیش از آنکه درِ سیلو باز شود'),
    'Hint 11 must match Section 2 Hint 11'
  );

  for (const hint of SPLASH_MYSTERY_HINTS_CATALOG) {
    assert.ok(hint.textFa.length >= 25, `Hint ${hint.id} Persian text too short`);
    assert.ok(hint.textEn.length >= 25, `Hint ${hint.id} English text too short`);
    assert.equal(getLocalizedMysteryHint(hint, 'fa'), hint.textFa);
    assert.equal(getLocalizedMysteryHint(hint, 'en'), hint.textEn);
  }
});

test('getSplashLoadingStageLabel and buildSplashPreloadAssetsList return valid stages and deduplicated URLs', () => {
  assert.ok(getSplashLoadingStageLabel(10, 'fa').includes('تونل'));
  assert.ok(getSplashLoadingStageLabel(45, 'fa').includes('کاراکترهای ۳ بعدی'));
  assert.ok(getSplashLoadingStageLabel(70, 'fa').includes('شهر امپراتوری'));
  assert.ok(getSplashLoadingStageLabel(95, 'fa').includes('آماده است'));

  const assets = buildSplashPreloadAssetsList({
    equippedRatSrc: '/assets/mice/hero_iron_stark.png?v=75',
    equippedBgSrc: '/assets/backgrounds/bg_epic_bitcoin_citadel.jpg?v=55',
  });
  assert.ok(assets.length >= 18);
  assert.ok(assets.includes('/assets/splash/splash_authentic_ingame_trio.jpg?v=60'));
  assert.ok(assets.includes('/assets/city/city_bg_clean.png'));
});

test('computeSplashAnagramState reverses STAR RACE into RATS RACE via 3D orbital trajectories', () => {
  assert.equal(SPLASH_ANAGRAM_LETTERS.map((l) => l.char).join(''), 'STAR');

  // 1. Initial Star Hold phase (0..680ms)
  const initial = computeSplashAnagramState(150, 28);
  assert.equal(initial.phase, 'star_hold');
  assert.equal(initial.accessibleTitle, 'STAR RACE');
  assert.equal(initial.currentOrderedSuffix, 'STAR');
  assert.equal(initial.flipProgress, 0);
  assert.equal(initial.letters[0].slotOffset, 0);

  // 2. Mid-Orbital Flip phase (~1050ms)
  const midMs = SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS * 0.5;
  const mid = computeSplashAnagramState(midMs, 28);
  assert.equal(mid.phase, 'orbital_flip');
  assert.ok(mid.flipProgress > 0.3 && mid.flipProgress < 0.7);
  // Outer S lifts upward (negative Y) and R arcs downward (positive Y) in 3D space
  assert.ok(mid.letters[0].translateY < -10, 'S should soar along upper orbital arc');
  assert.ok(mid.letters[3].translateY > 10, 'R should sweep along lower orbital arc');
  assert.ok(mid.letters[0].translateZ > 20, 'Letters lift toward viewer in 3D Z-space');

  // 3. Locked RATS phase (1500ms+)
  const locked = computeSplashAnagramState(
    SPLASH_STAR_HOLD_MS + SPLASH_ORBITAL_FLIP_DURATION_MS + 80,
    28
  );
  assert.equal(locked.phase, 'rats_locked');
  assert.equal(locked.accessibleTitle, 'RATS RACE');
  assert.equal(locked.currentOrderedSuffix, 'RATS');
  assert.equal(locked.flipProgress, 1);
  // S moved +3 slots (+84px), R moved -3 slots (-84px)
  assert.equal(locked.letters[0].slotOffset, 3 * 28);
  assert.equal(locked.letters[3].slotOffset, -3 * 28);
  assert.ok(locked.impactShockwave > 0 && locked.impactShockwave < 1);
});

