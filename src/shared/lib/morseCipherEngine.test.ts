import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendDecodedMorseChar,
  buildMorseQuestionFa,
  buildWordMorseBreakdown,
  classifyMorsePressDuration,
  CRYPTO_MORSE_CATALOG,
  decodeMorseSequenceToChar,
  decodeMorseSequenceToCharWithFallback,
  evaluateMorseSignalStep,
  formatMorseVisualGlyphs,
  getDailyMorseCipher,
  isValidMorsePrefixWord,
  matchCompletedMorseWord,
  MAX_DAILY_CHALLENGE_ATTEMPTS,
  MORSE_ALPHABET_LIST,
  MORSE_DASH_THRESHOLD_MS,
  MORSE_LETTER_LOCK_PAUSE_MS,
  MORSE_SESSION_DURATION_SECONDS,
  MORSE_WORD_INACTIVITY_RESET_MS,
} from './morseCipherEngine';

test('buildWordMorseBreakdown parses letters and morse codes accurately', () => {
  const res = buildWordMorseBreakdown('BTC');
  assert.equal(res.cleanWord, 'BTC');
  assert.equal(res.morseString, '-... - -.-.');
  assert.equal(res.letters.length, 3);
  assert.deepEqual(res.letters[0], {
    char: 'B',
    morse: '-...',
    symbols: ['-', '.', '.', '.'],
  });
  assert.deepEqual(res.letters[1], {
    char: 'T',
    morse: '-',
    symbols: ['-'],
  });
  assert.deepEqual(res.letters[2], {
    char: 'C',
    morse: '-.-.',
    symbols: ['-', '.', '-', '.'],
  });
});

test('getDailyMorseCipher rotates deterministically by day and respects custom override', () => {
  const day1 = 1704067200000; // 2024-01-01
  const day2 = day1 + 86_400_000;
  const c1 = getDailyMorseCipher(day1, null, 1);
  const c2 = getDailyMorseCipher(day2, null, 1);
  assert.notEqual(c1.word, c2.word);
  assert.equal(c1.rewardCheese, 4_500);
  assert.equal(c1.rewardKeys, 1);

  const cLvl6 = getDailyMorseCipher(day1, null, 6, 3_500_000);
  assert.ok(cLvl6.rewardCheese > 1_000_000);

  const custom = getDailyMorseCipher(day1, 'ton', 1);
  assert.equal(custom.word, 'TON');
  assert.equal(custom.morse, '- --- -.');
});

test('classifyMorsePressDuration, decodeMorseSequenceToChar, and matchCompletedMorseWord work accurately', () => {
  assert.equal(classifyMorsePressDuration(65), '.');
  assert.equal(classifyMorsePressDuration(MORSE_DASH_THRESHOLD_MS - 1), '.');
  assert.equal(classifyMorsePressDuration(MORSE_DASH_THRESHOLD_MS), '-');
  assert.equal(classifyMorsePressDuration(420), '-');

  assert.equal(decodeMorseSequenceToChar('..-.'), 'F');
  assert.equal(decodeMorseSequenceToChar('---'), 'O');
  assert.equal(decodeMorseSequenceToChar('--'), 'M');
  assert.equal(decodeMorseSequenceToChar('.-.-.-'), null);
  assert.equal(decodeMorseSequenceToCharWithFallback('.'), 'E');
  assert.equal(decodeMorseSequenceToCharWithFallback('----'), 'H');
  assert.equal(decodeMorseSequenceToCharWithFallback('......'), '5');

  // Even wrong letters appear on screen via appendDecodedMorseChar
  assert.equal(appendDecodedMorseChar('', 'E', 'BTC'), 'E');
  assert.equal(appendDecodedMorseChar('E', 'M', 'BTC'), 'EM');
  assert.equal(appendDecodedMorseChar('EM', 'B', 'BTC'), 'B');
  assert.equal(appendDecodedMorseChar('B', 'A', 'BTC'), 'BA');
  assert.equal(appendDecodedMorseChar('BA', 'T', 'BTC'), 'BT');
  assert.equal(appendDecodedMorseChar('BT', 'C', 'BTC'), 'BTC');

  assert.equal(isValidMorsePrefixWord('F', 'FOMO'), true);
  assert.equal(isValidMorsePrefixWord('FO', 'FOMO'), true);
  assert.equal(isValidMorsePrefixWord('FX', 'FOMO'), false);
  assert.equal(matchCompletedMorseWord('FO', 'FOMO'), null);
  assert.equal(matchCompletedMorseWord('FOMO', 'FOMO'), 'FOMO');
  assert.equal(matchCompletedMorseWord('BTC', 'FOMO'), null);
  assert.ok(MORSE_LETTER_LOCK_PAUSE_MS > 500);
  assert.ok(MORSE_WORD_INACTIVITY_RESET_MS >= 3500);
  assert.equal(MORSE_SESSION_DURATION_SECONDS, 60);
  assert.equal(MAX_DAILY_CHALLENGE_ATTEMPTS, 3);
});

test('evaluateMorseSignalStep progresses through BTC letters and handles mismatches cleanly', () => {
  const wrongFirst = evaluateMorseSignalStep('BTC', '', '', '.');
  assert.equal(wrongFirst.status, 'mismatch');
  assert.equal(wrongFirst.nextDecodedLetters, '');

  const s1 = evaluateMorseSignalStep('BTC', '', '', '-');
  const s2 = evaluateMorseSignalStep('BTC', '', s1.nextMorseBuffer, '.');
  const s3 = evaluateMorseSignalStep('BTC', '', s2.nextMorseBuffer, '.');
  const s4 = evaluateMorseSignalStep('BTC', '', s3.nextMorseBuffer, '.');
  assert.equal(s4.status, 'letter_complete');
  assert.equal(s4.matchedChar, 'B');
  assert.equal(s4.nextDecodedLetters, 'B');
});

test('formatMorseVisualGlyphs, buildMorseQuestionFa, and catalog integrity', () => {
  assert.equal(formatMorseVisualGlyphs('.-'), '● ▬');
  assert.equal(MORSE_ALPHABET_LIST.length, 36);
  assert.ok(CRYPTO_MORSE_CATALOG.length >= 20);

  for (const entry of CRYPTO_MORSE_CATALOG) {
    const q = buildMorseQuestionFa(entry);
    assert.ok(q.includes('؟'), `Question should end with Persian question mark: ${q}`);
    assert.equal(
      q.toUpperCase().includes(entry.word.toUpperCase()),
      false,
      `Question must NEVER leak the secret answer word ${entry.word}: ${q}`
    );
    assert.equal(
      q.includes(entry.morse),
      false,
      `Question must NEVER leak the Morse code ${entry.morse}: ${q}`
    );
  }
});
