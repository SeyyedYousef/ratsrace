import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCountdownHHMMSS,
  getDaily365EntryByDayOfYear,
  getDaily365EntryByMonthAndDay,
  getDayOfYear1To365FromUtc,
  getSecondsUntilNextUtcMidnight,
  getToday365CalendarEntry,
  getUtcDateKey,
  MASTER_365_CALENDAR,
} from './daily365CalendarEngine';
import {
  getBoxCategoryOddsSummary,
  getLuckyBoxById,
  LUCKY_BOXES_CATALOG,
  rollLuckyBoxItem,
} from './luckyBoxEngine';

test('MASTER_365_CALENDAR covers all 365 days from Jan 1 to Dec 31 with complete answers', () => {
  assert.equal(MASTER_365_CALENDAR.length, 365);

  const jan1 = getDaily365EntryByMonthAndDay(1, 1);
  assert.equal(jan1.dayOfYear, 1);
  assert.equal(jan1.dateLabelFa, '۱ ژانویه');
  assert.equal(jan1.morse.word, 'BTC');

  const jan2 = getDaily365EntryByMonthAndDay(1, 2);
  assert.equal(jan2.dayOfYear, 2);
  assert.equal(jan2.dateLabelFa, '۲ ژانویه');
  assert.equal(jan2.morse.word, 'HASH');

  const jan3 = getDaily365EntryByMonthAndDay(1, 3);
  assert.equal(jan3.dayOfYear, 3);
  assert.equal(jan3.morse.word, 'GENESIS');

  const may22 = getDaily365EntryByMonthAndDay(5, 22);
  assert.equal(may22.morse.word, 'PIZZA');

  const oct31 = getDaily365EntryByMonthAndDay(10, 31);
  assert.equal(oct31.morse.word, 'SATOSHI');

  const dec31 = getDaily365EntryByMonthAndDay(12, 31);
  assert.equal(dec31.dayOfYear, 365);
  assert.equal(dec31.dateLabelFa, '۳۱ دسامبر');
  assert.equal(dec31.morse.word, 'RATS');

  for (let d = 1; d <= 365; d++) {
    const entry = getDaily365EntryByDayOfYear(d);
    assert.equal(entry.dayOfYear, d);
    assert.ok(entry.morse.word.length >= 2);
    assert.ok(entry.morse.morse.length >= 2);
    assert.ok(entry.morse.questionFa.includes('؟'));
    assert.equal(
      entry.morse.questionFa.toUpperCase().includes(entry.morse.word.toUpperCase()),
      false,
      `Morse question on day ${d} must not leak answer word ${entry.morse.word}`
    );

    assert.equal(entry.riddle.options.length, 4);
    assert.ok(entry.riddle.correctIndex >= 0 && entry.riddle.correctIndex < 4);
    assert.equal(entry.riddle.options[entry.riddle.correctIndex], entry.riddle.answerFa);

    assert.equal(entry.visualChart.dayNumber, d);
    assert.ok(
      entry.visualChart.correctDirection === 'up' ||
        entry.visualChart.correctDirection === 'down'
    );

    assert.equal(entry.stockExchange.comboCardIds.length, 3);
    const roiEntries = Object.entries(entry.stockExchange.cardDailyRois);
    assert.equal(roiEntries.length, 24);
    for (const [cardId, roi] of roiEntries) {
      if (cardId.startsWith('low_')) {
        assert.ok(roi >= -20 && roi <= 50, `Low card ${cardId} ROI ${roi} out of bounds`);
      } else if (cardId.startsWith('med_')) {
        assert.ok(roi >= -50 && roi <= 100, `Med card ${cardId} ROI ${roi} out of bounds`);
      } else if (cardId.startsWith('high_')) {
        assert.ok(roi >= -100 && roi <= 250, `High card ${cardId} ROI ${roi} out of bounds`);
      }
    }
  }
});

test('24-hour UTC date key and countdown helpers work deterministically', () => {
  const jan1Utc = Date.UTC(2026, 0, 1, 6, 0, 0); // 18 hours before midnight
  assert.equal(getUtcDateKey(jan1Utc), '2026-01-01');
  assert.equal(getDayOfYear1To365FromUtc(jan1Utc), 1);
  assert.equal(getToday365CalendarEntry(jan1Utc).morse.word, 'BTC');

  const secsLeft = getSecondsUntilNextUtcMidnight(jan1Utc);
  assert.equal(secsLeft, 18 * 3600);
  assert.equal(formatCountdownHHMMSS(secsLeft), '18:00:00');
});

test('free_daily 24-hour Lucky Box has starter/modest items summing to 100% drop probability', () => {
  assert.ok(LUCKY_BOXES_CATALOG.length >= 10);
  const spec = getLuckyBoxById('free_daily');
  assert.equal(spec.id, 'free_daily');
  assert.equal(spec.starPrice, 0);
  assert.equal(spec.cheesePrice, 0);

  const totalPct = spec.lootTable.reduce((acc, item) => acc + item.dropChancePct, 0);
  assert.equal(Math.round(totalPct * 10) / 10, 100);

  const odds = getBoxCategoryOddsSummary('free_daily');
  assert.ok(odds.totalAvatarPct > 0);
  assert.ok(odds.framePct > 0);
  assert.ok(odds.backgroundPct > 0);

  const rolled = rollLuckyBoxItem('free_daily', 0.5);
  assert.ok(rolled.id.length > 0);
});
