import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_VISUAL_CHART_DAILY_ATTEMPTS,
  TOTAL_VISUAL_CRYPTO_LESSONS,
  VISUAL_CHART_SCENARIOS,
  computeCandleEmaSeries,
  evaluateVisualChartPrediction,
  formatNormalizedChartPrice,
  getDailyVisualChartScenario,
} from './visualChartChallengeEngine';

test('VISUAL_CHART_SCENARIOS contains 365 unique cryptocurrency lessons with 24 setup and 6 reveal candles each', () => {
  assert.equal(TOTAL_VISUAL_CRYPTO_LESSONS, 365);
  assert.equal(VISUAL_CHART_SCENARIOS.length, 365);
  assert.equal(MAX_VISUAL_CHART_DAILY_ATTEMPTS, 1);

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const seenLessons = new Set<string>();

  for (let i = 0; i < VISUAL_CHART_SCENARIOS.length; i++) {
    const s = VISUAL_CHART_SCENARIOS[i];
    assert.equal(s.dayNumber, i + 1);
    assert.ok(!seenIds.has(s.id), `Duplicate id at day ${s.dayNumber}`);
    assert.ok(!seenTitles.has(s.titleFa), `Duplicate titleFa at day ${s.dayNumber}: ${s.titleFa}`);
    assert.ok(!seenLessons.has(s.lessonTextFa), `Duplicate lessonTextFa at day ${s.dayNumber}`);
    seenIds.add(s.id);
    seenTitles.add(s.titleFa);
    seenLessons.add(s.lessonTextFa);

    assert.ok(s.lessonTextFa.length > 40);
    assert.ok(s.whatToLookForFa.length > 10);
    assert.ok(s.marketMechanismFa.length > 10);
    assert.ok(s.actionRuleFa.length > 10);
    assert.ok(s.postRevealAnalysisFa.length > 10);

    assert.equal(s.candles.length, 24, `Day ${s.dayNumber} must have 24 setup candles`);
    assert.equal(s.revealCandles.length, 6, `Day ${s.dayNumber} must have 6 reveal candles`);
    assert.ok(s.yMax > s.yMin);

    for (const c of [...s.candles, ...s.revealCandles]) {
      assert.ok(c.high >= Math.max(c.open, c.close));
      assert.ok(c.low <= Math.min(c.open, c.close));
      assert.ok(typeof c.volume === 'number' && c.volume >= 20 && c.volume <= 100);
    }
  }
});

test('getDailyVisualChartScenario, computeCandleEmaSeries, formatNormalizedChartPrice, and evaluateVisualChartPrediction work accurately', () => {
  const day1 = getDailyVisualChartScenario(new Date('2026-01-01T12:00:00Z'), 1);
  const day365 = getDailyVisualChartScenario(new Date('2026-12-31T12:00:00Z'), 365);
  assert.equal(day1.dayNumber, 1);
  assert.equal(day365.dayNumber, 365);
  assert.notEqual(day1.titleFa, day365.titleFa);

  const ema = computeCandleEmaSeries(day1.candles, 7);
  assert.equal(ema.length, 24);

  const priceStr = formatNormalizedChartPrice(50, day1);
  assert.ok(priceStr.length > 0);

  const winRes = evaluateVisualChartPrediction(day1, day1.correctDirection);
  assert.equal(winRes.isCorrect, true);

  const loseRes = evaluateVisualChartPrediction(
    day1,
    day1.correctDirection === 'up' ? 'down' : 'up'
  );
  assert.equal(loseRes.isCorrect, false);
});
