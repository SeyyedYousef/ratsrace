import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEEDED_DATABASE_PLAYERS,
  buildDatabasePlayerSkills,
  computeSearchDurationMs,
  findLiveOpponentByLevel,
  getLevelAppropriateRadarPool,
  pickRandomDatabaseOpponentByLevel,
  LiveSearchTicket,
} from './negotiationsMatchmaker';

test('computeSearchDurationMs always stays within 5,000ms to 10,000ms (5 to 10 seconds)', () => {
  assert.equal(computeSearchDurationMs(0), 5000);
  assert.equal(computeSearchDurationMs(0.5), 7500);
  assert.equal(computeSearchDurationMs(1), 10000);
  assert.equal(computeSearchDurationMs(-2), 5000);
  assert.equal(computeSearchDurationMs(5), 10000);

  for (let i = 0; i < 50; i++) {
    const dur = computeSearchDurationMs(Math.random());
    assert.ok(dur >= 5000 && dur <= 10000, `Duration ${dur}ms out of 5-10s bounds`);
  }
});

test('findLiveOpponentByLevel matches a live player searching at the same moment by level proximity', () => {
  const playerA: LiveSearchTicket = {
    ticketId: 't_1',
    playerId: 'user_a',
    nameFa: 'کاربر الف',
    handle: 'User_A',
    level: 4,
    tierId: 'silver',
    contractAmount: 75000,
    strategy: 'rock',
    skills: buildDatabasePlayerSkills(4, 1),
    avatarSrc: '/assets/mice/mouse_lvl4.png',
    createdAt: 1000,
    targetDurationMs: 6500,
  };

  const playerB_FarLevel: LiveSearchTicket = {
    ...playerA,
    ticketId: 't_2',
    playerId: 'user_b',
    nameFa: 'کاربر ب',
    level: 10,
    createdAt: 900,
  };

  const playerC_SameLevel: LiveSearchTicket = {
    ...playerA,
    ticketId: 't_3',
    playerId: 'user_c',
    nameFa: 'کاربر ج (آنلاین هم‌سطح)',
    handle: 'User_C_Live',
    level: 4,
    strategy: 'scissors',
    createdAt: 1100,
  };

  const match = findLiveOpponentByLevel(playerA, [playerA, playerB_FarLevel, playerC_SameLevel]);
  assert.ok(match, 'Expected a live opponent match');
  assert.equal(match?.playerId, 'user_c');
  assert.equal(match?.level, 4);
});

test('findLiveOpponentByLevel returns null when no other live player is searching at a similar level', () => {
  const playerA: LiveSearchTicket = {
    ticketId: 't_1',
    playerId: 'user_a',
    nameFa: 'کاربر الف',
    handle: 'User_A',
    level: 2,
    tierId: 'bronze',
    contractAmount: 7500,
    strategy: 'paper',
    skills: buildDatabasePlayerSkills(2, 1),
    avatarSrc: '/assets/mice/mouse_lvl2.png',
    createdAt: 1000,
    targetDurationMs: 7000,
  };

  const match = findLiveOpponentByLevel(playerA, [playerA]);
  assert.equal(match, null);
});

test('pickRandomDatabaseOpponentByLevel selects a random player from database matching player level across all 14 levels and respects excludeOpponentId', () => {
  for (let level = 1; level <= 14; level++) {
    const playerSkills = buildDatabasePlayerSkills(level, 1);
    const firstMatch = pickRandomDatabaseOpponentByLevel({
      playerId: 'local_player',
      playerLevel: level,
      playerStrategy: 'rock',
      playerSkills,
      dbPlayers: SEEDED_DATABASE_PLAYERS,
      randomFn: () => 0.15,
    });

    assert.equal(firstMatch.matchSource, 'database_random');
    assert.ok(Math.abs(firstMatch.level - level) <= 1, `Expected level near ${level}, got ${firstMatch.level}`);
    assert.ok(['rock', 'paper', 'scissors'].includes(firstMatch.strategy));
    assert.ok(typeof firstMatch.wins === 'number' && firstMatch.wins > 0);
    assert.ok(typeof firstMatch.xp === 'number' && firstMatch.xp > 0);

    const secondMatch = pickRandomDatabaseOpponentByLevel({
      playerId: 'local_player',
      playerLevel: level,
      playerStrategy: 'rock',
      playerSkills,
      excludeOpponentId: firstMatch.id,
      dbPlayers: SEEDED_DATABASE_PLAYERS,
      randomFn: () => 0.15,
    });

    assert.notEqual(
      secondMatch.id,
      firstMatch.id,
      `Level ${level} should not repeat the excluded opponent ${firstMatch.id}`
    );
  }
});

test('getLevelAppropriateRadarPool returns level-filtered candidates within ±2 levels', () => {
  const lvl1Pool = getLevelAppropriateRadarPool(1);
  assert.ok(lvl1Pool.length >= 6);
  for (const candidate of lvl1Pool) {
    assert.ok(candidate.level <= 3, `Expected level <= 3 for lvl 1 radar pool, got ${candidate.level}`);
  }

  const lvl14Pool = getLevelAppropriateRadarPool(14);
  assert.ok(lvl14Pool.length >= 6);
  for (const candidate of lvl14Pool) {
    assert.ok(candidate.level >= 12, `Expected level >= 12 for lvl 14 radar pool, got ${candidate.level}`);
  }
});
