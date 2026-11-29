import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCategoryVisualTheme,
  computeCardRarityAndProgress,
  computeCategoryMasteryStats,
} from './academyCardVisualEngine';
import { ACADEMY_CARDS, CRYPTO_IMPROVE_BARS } from '../config/academyCurriculum';

test('getCategoryVisualTheme returns distinct luxury palettes for all 8 categories', () => {
  const primaryHexSet = new Set<string>();
  for (const bar of CRYPTO_IMPROVE_BARS) {
    const theme = getCategoryVisualTheme(bar.id);
    assert.equal(theme.category, bar.id);
    assert.ok(theme.primaryHex.startsWith('#'));
    assert.ok(theme.name_fa.length > 3);
    primaryHexSet.add(theme.primaryHex);
  }
  assert.equal(primaryHexSet.size, 8);
});

test('computeCardRarityAndProgress computes accurate progress and tier classifications', () => {
  const energyCard = ACADEMY_CARDS.find((c) => c.id === 'm01_energy')!;
  const extraCard = ACADEMY_CARDS.find((c) => c.id === 'm06_energy_extra')!;

  const lv0 = computeCardRarityAndProgress(energyCard, 0);
  assert.equal(lv0.tier, 'core');
  assert.equal(lv0.progressPercent, 0);

  const lv3 = computeCardRarityAndProgress(energyCard, 3);
  assert.equal(lv3.tier, 'advanced');
  assert.equal(lv3.progressPercent, 5);

  const extraLv1 = computeCardRarityAndProgress(extraCard, 1);
  assert.equal(extraLv1.tier, 'institutional');

  const maxed = computeCardRarityAndProgress(energyCard, energyCard.maxLevel);
  assert.equal(maxed.tier, 'sovereign');
  assert.equal(maxed.progressPercent, 100);
});

test('computeCategoryMasteryStats tracks chapter unlock mastery accurately', () => {
  const basicsCards = ACADEMY_CARDS.filter((c) => c.category === 'basics');
  const emptyStats = computeCategoryMasteryStats(basicsCards, {});
  assert.equal(emptyStats.totalCards, basicsCards.length);
  assert.equal(emptyStats.unlockedCount, 0);
  assert.equal(emptyStats.levelThreeCount, 0);
  assert.equal(emptyStats.masteryPercent, 0);

  const fullLevels: Record<string, number> = {};
  for (const c of basicsCards) {
    fullLevels[c.id] = 3;
  }
  const fullStats = computeCategoryMasteryStats(basicsCards, fullLevels);
  assert.equal(fullStats.unlockedCount, basicsCards.length);
  assert.equal(fullStats.levelThreeCount, basicsCards.length);
  assert.equal(fullStats.masteryPercent, 100);
});
