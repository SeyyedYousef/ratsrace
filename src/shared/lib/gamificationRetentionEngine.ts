/**
 * Behavioral Psychology & Gamification Retention Engine
 * Grounded in:
 * 1. Yu-kai Chou's Octalysis Framework (Core Drives 2, 3, 4, 5, 7, 8)
 * 2. Nir Eyal's Hook Model (Trigger -> Action -> Variable Reward -> Investment)
 * 3. Nunes & Drèze Endowed Progress Effect (15% base endowment on daily mastery)
 * 4. Bluma Zeigarnik's Incomplete-Task Tension (Next Immediate Milestone Cues)
 */

export type ComboTierId = 'normal' | 'warm' | 'hot' | 'blazing' | 'fever';

export interface TapComboState {
  comboCount: number;
  tier: ComboTierId;
  multiplier: number;
  label: string;
  decayRemainingMs: number;
  decayProgressPct: number;
  nextTierTarget: number | null;
  tapsToNextTier: number;
}

export const COMBO_DECAY_WINDOW_MS = 1800;

export const COMBO_TIERS: ReadonlyArray<{
  tier: ComboTierId;
  minTaps: number;
  multiplier: number;
  label: string;
}> = [
  { tier: 'normal', minTaps: 0, multiplier: 1.0, label: '1x' },
  { tier: 'warm', minTaps: 8, multiplier: 1.25, label: '1.25x' },
  { tier: 'hot', minTaps: 20, multiplier: 1.5, label: '1.5x' },
  { tier: 'blazing', minTaps: 40, multiplier: 2.0, label: '2x' },
  { tier: 'fever', minTaps: 70, multiplier: 3.0, label: '3x FEVER' },
] as const;

/**
 * Computes the live tap combo state given the previous combo count,
 * timestamp of the previous tap, and current timestamp.
 */
export function computeTapComboState(
  prevComboCount: number,
  lastTapTimestampMs: number,
  nowMs: number
): TapComboState {
  const safePrev = Math.max(0, Math.floor(prevComboCount || 0));
  const elapsed = lastTapTimestampMs > 0 ? Math.max(0, nowMs - lastTapTimestampMs) : Infinity;

  const isExpired = elapsed > COMBO_DECAY_WINDOW_MS;
  const comboCount = isExpired ? 1 : safePrev + 1;
  const decayRemainingMs = COMBO_DECAY_WINDOW_MS;
  const decayProgressPct = 100;

  let activeTier = COMBO_TIERS[0];
  let nextTierTarget: number | null = COMBO_TIERS[1].minTaps;

  for (let i = 0; i < COMBO_TIERS.length; i++) {
    if (comboCount >= COMBO_TIERS[i].minTaps) {
      activeTier = COMBO_TIERS[i];
      nextTierTarget = i + 1 < COMBO_TIERS.length ? COMBO_TIERS[i + 1].minTaps : null;
    }
  }

  const tapsToNextTier =
    nextTierTarget !== null ? Math.max(0, nextTierTarget - comboCount) : 0;

  return {
    comboCount,
    tier: activeTier.tier,
    multiplier: activeTier.multiplier,
    label: activeTier.label,
    decayRemainingMs,
    decayProgressPct,
    nextTierTarget,
    tapsToNextTier,
  };
}

/**
 * Evaluates live combo decay at any frame timestamp without registering a new tap.
 */
export function evaluateComboDecaySnapshot(
  currentComboCount: number,
  lastTapTimestampMs: number,
  nowMs: number
): { isActive: boolean; remainingPct: number } {
  if (currentComboCount <= 0 || lastTapTimestampMs <= 0) {
    return { isActive: false, remainingPct: 0 };
  }
  const elapsed = Math.max(0, nowMs - lastTapTimestampMs);
  if (elapsed >= COMBO_DECAY_WINDOW_MS) {
    return { isActive: false, remainingPct: 0 };
  }
  const remainingPct = Math.max(
    0,
    Math.min(100, Math.round(((COMBO_DECAY_WINDOW_MS - elapsed) / COMBO_DECAY_WINDOW_MS) * 100))
  );
  return { isActive: true, remainingPct };
}

export interface VariableMysteryDropResult {
  triggered: boolean;
  bonusCoins: number;
  dropType: 'none' | 'golden_cheese' | 'whale_jackpot';
}

/**
 * Variable-Ratio Reinforcement Schedule (Skinner / Nir Eyal Hook Model).
 * Triggers deterministic yet human-unpredictable mystery spoil drops on specific session tap numbers.
 */
export function evaluateVariableMysteryDrop(
  sessionTapIndex: number,
  baseTapPower: number,
  profitPerHour: number,
  characterLevel: number
): VariableMysteryDropResult {
  const tapNum = Math.max(0, Math.floor(sessionTapIndex));
  if (tapNum < 12) {
    return { triggered: false, bonusCoins: 0, dropType: 'none' };
  }

  const safeBaseTap = Math.max(1, baseTapPower);
  const safePph = Math.max(0, profitPerHour);
  const safeLevel = Math.max(1, Math.min(10, characterLevel));

  // Whale Jackpot every 65th tap in a session
  if (tapNum % 65 === 0) {
    const jackpot = Math.max(
      120,
      Math.round(safeBaseTap * 15 + (safePph / 120) * (1 + safeLevel * 0.15))
    );
    return {
      triggered: true,
      bonusCoins: jackpot,
      dropType: 'whale_jackpot',
    };
  }

  // Variable-ratio Golden Cheese Spoil on irregular intervals (15, 33, 52, 83...)
  const mod = tapNum % 37;
  if (tapNum === 15 || mod === 18 || mod === 33) {
    const bonus = Math.max(
      40,
      Math.round(safeBaseTap * 6 + (safePph / 300) * (1 + safeLevel * 0.1))
    );
    return {
      triggered: true,
      bonusCoins: bonus,
      dropType: 'golden_cheese',
    };
  }

  return { triggered: false, bonusCoins: 0, dropType: 'none' };
}

export interface DailyHabitTaskStatus {
  id: 'tap_session' | 'academy_upgrade' | 'brain_puzzle' | 'city_action' | 'streak_active';
  completed: boolean;
  weightPct: number;
}

export interface DailyRetentionMasteryInput {
  sessionTapsCount: number;
  energyRatioUsed: number;
  totalAcademyCardLevels: number;
  solvedDailyBrainChallenge: boolean;
  completedCityOrBoxAction: boolean;
  streakDays: number;
  characterLevel: number;
  profitPerHour: number;
}

export interface DailyRetentionMasteryReport {
  tasks: DailyHabitTaskStatus[];
  completedCount: number;
  totalCount: number;
  /** Includes 15% Endowed Progress baseline so the bar never starts at 0% */
  endowedProgressPct: number;
  allCompleted: boolean;
  masteryRewardCoins: number;
}

/**
 * Computes the 5-part Daily Mastery Loop with Nunes & Drèze's Endowed Progress Effect (15% base).
 */
export function computeDailyRetentionMasteryReport(
  input: DailyRetentionMasteryInput
): DailyRetentionMasteryReport {
  const tasks: DailyHabitTaskStatus[] = [
    {
      id: 'streak_active',
      completed: (input.streakDays || 0) >= 1,
      weightPct: 17,
    },
    {
      id: 'tap_session',
      completed: (input.sessionTapsCount || 0) >= 8 || (input.energyRatioUsed || 0) >= 0.1,
      weightPct: 17,
    },
    {
      id: 'academy_upgrade',
      completed: (input.totalAcademyCardLevels || 0) >= 1,
      weightPct: 17,
    },
    {
      id: 'brain_puzzle',
      completed: Boolean(input.solvedDailyBrainChallenge),
      weightPct: 17,
    },
    {
      id: 'city_action',
      completed: Boolean(input.completedCityOrBoxAction),
      weightPct: 17,
    },
  ];

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const earnedWeight = tasks.reduce((sum, t) => sum + (t.completed ? t.weightPct : 0), 0);

  // 15% Endowed Progress baseline + up to 85% from the 5 habits = 100%
  const endowedProgressPct =
    completedCount === totalCount ? 100 : Math.min(99, 15 + earnedWeight);

  const safeLevel = Math.max(1, Math.min(10, input.characterLevel || 1));
  const safePph = Math.max(0, input.profitPerHour || 0);
  const masteryRewardCoins = Math.max(
    5_000 * safeLevel,
    Math.round(safePph * 0.45 + safeLevel * 7_500)
  );

  return {
    tasks,
    completedCount,
    totalCount,
    endowedProgressPct,
    allCompleted: completedCount === totalCount,
    masteryRewardCoins,
  };
}

export interface NextImmediateGoalInput {
  balanceCheese: number;
  nextLevelRequiredCheese: number;
  cheapestAffordableCardCost: number | null;
  unclaimedReferralCheese: number;
  solvedDailyMorseOrRiddle: boolean;
  airdropCompletedSteps: number;
}

export interface NextImmediateGoalSuggestion {
  goalType:
    | 'claim_referral'
    | 'level_up_close'
    | 'upgrade_card_ready'
    | 'daily_cipher_ready'
    | 'airdrop_step';
  targetTab: 'mining' | 'improve' | 'city' | 'friends' | 'quests' | 'airdrop';
  progressPct: number;
}

/**
 * Zeigarnik Effect recommender: surfaces the single closest incomplete milestone
 * so the player always has a clear, high-completion-tension next goal.
 */
export function computeNextImmediateGoalSuggestion(
  input: NextImmediateGoalInput
): NextImmediateGoalSuggestion {
  if ((input.unclaimedReferralCheese || 0) > 0) {
    return {
      goalType: 'claim_referral',
      targetTab: 'friends',
      progressPct: 100,
    };
  }

  const nextLvlReq = Math.max(1, input.nextLevelRequiredCheese || 15_000);
  const lvlRatio = Math.min(1, Math.max(0, (input.balanceCheese || 0) / nextLvlReq));
  if (lvlRatio >= 0.72 && lvlRatio < 1) {
    return {
      goalType: 'level_up_close',
      targetTab: 'mining',
      progressPct: Math.round(lvlRatio * 100),
    };
  }

  if (
    input.cheapestAffordableCardCost !== null &&
    input.cheapestAffordableCardCost > 0 &&
    input.balanceCheese >= input.cheapestAffordableCardCost
  ) {
    return {
      goalType: 'upgrade_card_ready',
      targetTab: 'improve',
      progressPct: 100,
    };
  }

  if (!input.solvedDailyMorseOrRiddle) {
    return {
      goalType: 'daily_cipher_ready',
      targetTab: 'quests',
      progressPct: 80,
    };
  }

  const airdropSteps = Math.max(0, Math.min(6, input.airdropCompletedSteps || 0));
  return {
    goalType: 'airdrop_step',
    targetTab: 'airdrop',
    progressPct: Math.max(20, Math.round((airdropSteps / 6) * 100)),
  };
}
