import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  COMBO_DECAY_WINDOW_MS,
  computeDailyRetentionMasteryReport,
  computeNextImmediateGoalSuggestion,
  computeTapComboState,
  evaluateComboDecaySnapshot,
  evaluateVariableMysteryDrop,
} from './gamificationRetentionEngine';

describe('gamificationRetentionEngine — Behavioral Psychology & Retention Mechanics', () => {
  it('starts combo at 1x on first tap or after decay window expires', () => {
    const firstTap = computeTapComboState(0, 0, 1000);
    assert.equal(firstTap.comboCount, 1);
    assert.equal(firstTap.tier, 'normal');
    assert.equal(firstTap.multiplier, 1.0);
    assert.equal(firstTap.nextTierTarget, 8);

    const expiredTap = computeTapComboState(25, 1000, 1000 + COMBO_DECAY_WINDOW_MS + 50);
    assert.equal(expiredTap.comboCount, 1);
    assert.equal(expiredTap.tier, 'normal');
  });

  it('escalates combo tiers through warm (1.25x), hot (1.5x), blazing (2x), and fever (3x)', () => {
    const warm = computeTapComboState(7, 5000, 5200);
    assert.equal(warm.comboCount, 8);
    assert.equal(warm.tier, 'warm');
    assert.equal(warm.multiplier, 1.25);

    const hot = computeTapComboState(19, 5000, 5300);
    assert.equal(hot.comboCount, 20);
    assert.equal(hot.tier, 'hot');
    assert.equal(hot.multiplier, 1.5);

    const blazing = computeTapComboState(39, 5000, 5400);
    assert.equal(blazing.comboCount, 40);
    assert.equal(blazing.tier, 'blazing');
    assert.equal(blazing.multiplier, 2.0);

    const fever = computeTapComboState(69, 5000, 5500);
    assert.equal(fever.comboCount, 70);
    assert.equal(fever.tier, 'fever');
    assert.equal(fever.multiplier, 3.0);
    assert.equal(fever.nextTierTarget, null);
    assert.equal(fever.tapsToNextTier, 0);
  });

  it('evaluates live combo decay snapshot accurately', () => {
    const snapMid = evaluateComboDecaySnapshot(12, 1000, 1000 + COMBO_DECAY_WINDOW_MS / 2);
    assert.equal(snapMid.isActive, true);
    assert.equal(snapMid.remainingPct, 50);

    const snapDone = evaluateComboDecaySnapshot(12, 1000, 1000 + COMBO_DECAY_WINDOW_MS);
    assert.equal(snapDone.isActive, false);
    assert.equal(snapDone.remainingPct, 0);
  });

  it('triggers Variable-Ratio Mystery Drops on Golden Cheese & Whale Jackpot milestones', () => {
    const earlyTap = evaluateVariableMysteryDrop(5, 10, 5000, 2);
    assert.equal(earlyTap.triggered, false);
    assert.equal(earlyTap.dropType, 'none');

    const goldenCheese = evaluateVariableMysteryDrop(15, 10, 12000, 3);
    assert.equal(goldenCheese.triggered, true);
    assert.equal(goldenCheese.dropType, 'golden_cheese');
    assert.ok(goldenCheese.bonusCoins >= 40);

    const whaleJackpot = evaluateVariableMysteryDrop(65, 15, 36000, 5);
    assert.equal(whaleJackpot.triggered, true);
    assert.equal(whaleJackpot.dropType, 'whale_jackpot');
    assert.ok(whaleJackpot.bonusCoins > goldenCheese.bonusCoins);
  });

  it('applies 15% Endowed Progress baseline and reaches 100% when all 5 daily habits are done', () => {
    const zeroState = computeDailyRetentionMasteryReport({
      sessionTapsCount: 0,
      energyRatioUsed: 0,
      totalAcademyCardLevels: 0,
      solvedDailyBrainChallenge: false,
      completedCityOrBoxAction: false,
      streakDays: 0,
      characterLevel: 1,
      profitPerHour: 1000,
    });
    assert.equal(zeroState.completedCount, 0);
    assert.equal(zeroState.endowedProgressPct, 15);
    assert.equal(zeroState.allCompleted, false);

    const fullState = computeDailyRetentionMasteryReport({
      sessionTapsCount: 25,
      energyRatioUsed: 0.4,
      totalAcademyCardLevels: 4,
      solvedDailyBrainChallenge: true,
      completedCityOrBoxAction: true,
      streakDays: 3,
      characterLevel: 4,
      profitPerHour: 50000,
    });
    assert.equal(fullState.completedCount, 5);
    assert.equal(fullState.endowedProgressPct, 100);
    assert.equal(fullState.allCompleted, true);
    assert.ok(fullState.masteryRewardCoins >= 20000);
  });

  it('prioritizes Zeigarnik next immediate goals accurately', () => {
    const refGoal = computeNextImmediateGoalSuggestion({
      balanceCheese: 1000,
      nextLevelRequiredCheese: 15000,
      cheapestAffordableCardCost: 500,
      unclaimedReferralCheese: 2500,
      solvedDailyMorseOrRiddle: false,
      airdropCompletedSteps: 2,
    });
    assert.equal(refGoal.goalType, 'claim_referral');
    assert.equal(refGoal.targetTab, 'friends');

    const nearLevelGoal = computeNextImmediateGoalSuggestion({
      balanceCheese: 12000,
      nextLevelRequiredCheese: 15000,
      cheapestAffordableCardCost: 500,
      unclaimedReferralCheese: 0,
      solvedDailyMorseOrRiddle: false,
      airdropCompletedSteps: 2,
    });
    assert.equal(nearLevelGoal.goalType, 'level_up_close');
    assert.equal(nearLevelGoal.progressPct, 80);

    const cardGoal = computeNextImmediateGoalSuggestion({
      balanceCheese: 3000,
      nextLevelRequiredCheese: 15000,
      cheapestAffordableCardCost: 1500,
      unclaimedReferralCheese: 0,
      solvedDailyMorseOrRiddle: false,
      airdropCompletedSteps: 2,
    });
    assert.equal(cardGoal.goalType, 'upgrade_card_ready');
    assert.equal(cardGoal.targetTab, 'improve');
  });
});
