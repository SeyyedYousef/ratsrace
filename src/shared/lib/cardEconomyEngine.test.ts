import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_ECONOMIC_PROFILES,
  isNextLevelMilestoneSurge,
  getCardsUnlockedByKeystone,
  evaluateSectionSynergyStatus,
  computeCardRoiMetrics,
} from './cardEconomyEngine';
import { ACADEMY_CARDS } from '../config/academyCurriculum';
import { calculateCardNextPphGain } from './economyEngine';

test('All 57 ACADEMY_CARDS have distinct economic profiles across 5 archetypes', () => {
  assert.equal(ACADEMY_CARDS.length, 57);
  assert.equal(Object.keys(CARD_ECONOMIC_PROFILES).length, 57);

  const archetypesUsed = new Set(ACADEMY_CARDS.map((c) => c.archetype));
  assert.deepEqual(
    Array.from(archetypesUsed).sort(),
    ['compounder', 'gem', 'keystone', 'sprinter', 'whale']
  );

  // Verify cards in Basics have diverse PPH-to-Cost ratios (from Whale ~0.55x up to Gem >2.0x)
  const basicsCards = ACADEMY_CARDS.filter((c) => c.category === 'basics');
  const ratios = basicsCards.map((c) => Number((c.basePph / c.baseCost).toFixed(2)));
  const minRatio = Math.min(...ratios);
  const maxRatio = Math.max(...ratios);
  assert.ok(minRatio < 0.65, `Expected a low initial ratio whale card, got ${minRatio}`);
  assert.ok(maxRatio > 2.0, `Expected a >2.0x jackpot gem card, got ${maxRatio}`);
});

test('Multi-card starter waves and Keystone multi-card wave unlocks work as designed', () => {
  // Starter wave: 4 cards open immediately in mining, basics, and trading
  const openMining = ACADEMY_CARDS.filter(
    (c) => c.category === 'mining' && c.prerequisiteCardId === null
  );
  const openBasics = ACADEMY_CARDS.filter(
    (c) => c.category === 'basics' && c.prerequisiteCardId === null
  );
  const openTrading = ACADEMY_CARDS.filter(
    (c) => c.category === 'trading' && c.prerequisiteCardId === null
  );
  assert.equal(openMining.length, 4);
  assert.equal(openBasics.length, 4);
  assert.equal(openTrading.length, 4);

  // Keystone c03_bitcoin_digital_gold at Lv. 3 unlocks 4 cards simultaneously!
  const btcWave = getCardsUnlockedByKeystone('c03_bitcoin_digital_gold', ACADEMY_CARDS, 3);
  assert.equal(btcWave.dependentCards.length, 4);
  assert.equal(btcWave.requiredLevel, 3);

  // Keystone tr03_market_limit_maker_taker at Lv. 4 unlocks 4 Futures cards simultaneously!
  const tradingWave = getCardsUnlockedByKeystone('tr03_market_limit_maker_taker', ACADEMY_CARDS, 4);
  assert.equal(tradingWave.dependentCards.length, 4);
  assert.equal(tradingWave.requiredLevel, 4);

  // Keystone ta03_support_resistance_flip at Lv. 4 unlocks 4 Technical cards simultaneously!
  const techWave = getCardsUnlockedByKeystone('ta03_support_resistance_flip', ACADEMY_CARDS, 4);
  assert.equal(techWave.dependentCards.length, 4);

  // Keystone sm02_order_blocks_fvg at Lv. 4 unlocks 4 Smart Money cards simultaneously!
  const smcWave = getCardsUnlockedByKeystone('sm02_order_blocks_fvg', ACADEMY_CARDS, 4);
  assert.equal(smcWave.dependentCards.length, 4);

  // Keystone m01_energy at Lv. 5 unlocks 3 Extra Mining cards simultaneously!
  const extraMiningWave = getCardsUnlockedByKeystone('m01_energy', ACADEMY_CARDS, 5);
  assert.equal(extraMiningWave.dependentCards.length, 3);
});

test('5-Level Power Surge Milestone grants 2.0x at Lv.5, 2.2x at Lv.10, and 2.5x at Lv.15', () => {
  const step3 = isNextLevelMilestoneSurge(3, 30);
  assert.equal(step3.isMilestoneNext, false);
  assert.equal(step3.stepsIntoCycle, 3);
  assert.equal(step3.surgeMultiplier, 1.0);

  // At currentLevel = 4, next upgrade is Lv. 5 -> 2.0x surge!
  const step4 = isNextLevelMilestoneSurge(4, 30);
  assert.equal(step4.isMilestoneNext, true);
  assert.equal(step4.nextLevel, 5);
  assert.equal(step4.stepsIntoCycle, 4);
  assert.equal(step4.surgeMultiplier, 2.0);

  const normalPph = calculateCardNextPphGain(1000, 4, 1.38, false, 30);
  const surgedPph = calculateCardNextPphGain(1000, 4, 1.38, true, 30);
  assert.equal(surgedPph, Math.round(normalPph * 2.0));

  // At currentLevel = 9, next upgrade is Lv. 10 -> 2.2x surge!
  const step9 = isNextLevelMilestoneSurge(9, 30);
  assert.equal(step9.isMilestoneNext, true);
  assert.equal(step9.surgeMultiplier, 2.2);

  // At currentLevel = 14, next upgrade is Lv. 15 -> 2.5x surge!
  const step14 = isNextLevelMilestoneSurge(14, 30);
  assert.equal(step14.isMilestoneNext, true);
  assert.equal(step14.surgeMultiplier, 2.5);
});

test('evaluateSectionSynergyStatus and computeCardRoiMetrics compute accurate bonuses and ROI', () => {
  const sampleSection = ACADEMY_CARDS.slice(0, 3);
  const partial = evaluateSectionSynergyStatus(sampleSection, {
    [sampleSection[0].id]: 2,
    [sampleSection[1].id]: 1,
  });
  assert.equal(partial.isSynergyUnlocked, false);
  assert.equal(partial.synergyBonusPct, 0);

  const fullUnlocked = evaluateSectionSynergyStatus(sampleSection, {
    [sampleSection[0].id]: 1,
    [sampleSection[1].id]: 2,
    [sampleSection[2].id]: 1,
  });
  assert.equal(fullUnlocked.isSynergyUnlocked, true);
  assert.equal(fullUnlocked.synergyBonusPct, 15);

  const superSynergy = evaluateSectionSynergyStatus(sampleSection, {
    [sampleSection[0].id]: 5,
    [sampleSection[1].id]: 6,
    [sampleSection[2].id]: 5,
  });
  assert.equal(superSynergy.isSuperSynergyUnlocked, true);
  assert.equal(superSynergy.synergyBonusPct, 30);

  const roiGem = computeCardRoiMetrics(1000, 1800);
  assert.equal(roiGem.efficiencyTier, 'S+');
  assert.ok(roiGem.paybackHours < 1);
});
