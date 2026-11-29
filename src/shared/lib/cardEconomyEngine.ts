/**
 * X Empire & Behavioral Dopamine Card Economy Engine
 *
 * Implements:
 * 1. 5 Distinct Economic Archetypes ('sprinter', 'compounder', 'whale', 'gem', 'keystone')
 *    so every card has a unique cost curve, PPH yield, ROI payback time, and max level.
 * 2. Multi-Card Wave / Cluster Unlocks: upgrading a single Keystone card to its target
 *    level (Lv. 3, 4, or 5) unlocks a whole wave of 2 to 4 cards simultaneously.
 * 3. 5-Level Power Surge Milestones (Goal-Gradient Dopamine): every 5th level (Lv. 5, 10, 15, 20...)
 *    grants a 2.0x PPH Power Surge multiplier.
 * 4. Sub-Section Collection Synergy (+15% bonus PPH when all cards in a sub-section are unlocked).
 * 5. Smart Value Radar (ROI efficiency score & Best-Value detection).
 */

export type CardArchetypeId = 'sprinter' | 'compounder' | 'whale' | 'gem' | 'keystone';

export interface CardEconomicProfile {
  cardId: string;
  archetype: CardArchetypeId;
  archetypeLabelFa: string;
  archetypeLabelEn: string;
  baseCost: number;
  basePph: number;
  costExponent: number;
  pphExponent: number;
  maxLevel: number;
  levelsPerUserLevel: number;
  requiredUserLevel: number;
  prerequisiteCardId: string | null;
  prerequisiteCardLevel: number;
  masteryBonusCheese: number;
}

export const ARCHETYPE_META: Record<
  CardArchetypeId,
  {
    labelFa: string;
    labelEn: string;
    shortDescFa: string;
    badgeColorClass: string;
  }
> = {
  sprinter: {
    labelFa: '⚡ سود سریع',
    labelEn: 'Fast ROI',
    shortDescFa: 'ارزان با بازگشت سرمایه فوق‌سریع در سطوح اول',
    badgeColorClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  },
  compounder: {
    labelFa: '📈 رشد مرکب',
    labelEn: 'Compounder',
    shortDescFa: 'رشد پایدار و متوازن سود ساعتی در بلندمدت',
    badgeColorClass: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
  },
  whale: {
    labelFa: '🐳 خزانه نهنگ',
    labelEn: 'Whale Vault',
    shortDescFa: 'ورودی سنگین اما انفجار تصاعدی سود در سطوح بالا',
    badgeColorClass: 'text-purple-300 bg-purple-500/15 border-purple-500/30',
  },
  gem: {
    labelFa: '💎 گوهر طلایی',
    labelEn: 'Jackpot Gem',
    shortDescFa: 'کارت کمیاب با بازدهی ساعتی بسیار بالاتر از هزینه',
    badgeColorClass: 'text-amber-300 bg-amber-500/15 border-amber-500/35',
  },
  keystone: {
    labelFa: '🔑 کلید موجی',
    labelEn: 'Wave Keystone',
    shortDescFa: 'ارتقای این کارت قفل چند کارت جدید را هم‌زمان باز می‌کند',
    badgeColorClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/35',
  },
};

/**
 * Hand-tuned economic profiles for all 57 cards across 8 chapters.
 * - Notice how multiple cards in each chapter have `prerequisiteCardId: null` (open immediately!)
 * - And Keystone cards unlock 2, 3, or 4 cards simultaneously when they hit Lv. 3, 4, or 5!
 * - Every card has a distinct cost, PPH, ratio, costExponent, pphExponent, and maxLevel.
 */
export const CARD_ECONOMIC_PROFILES: Record<string, CardEconomicProfile> = {
  // ============================================================================
  // BAR 0: MINING (10 CARDS)
  // Wave 1 (4 cards open from start!): m01, m02, m03, m04
  // Wave 2: m04 Lv.3 unlocks m05
  // Wave 3 (3 Extra cards unlock together!): m01 Lv.5 unlocks m06, m07, m08 simultaneously!
  // Wave 4 (2 Extra Jackpot cards unlock together!): m05 Lv.4 unlocks m09, m10 simultaneously!
  // ============================================================================
  m01_energy: {
    cardId: 'm01_energy',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 180,
    basePph: 210, // 1.17x fast starter + keystone
    costExponent: 1.56,
    pphExponent: 1.26,
    maxLevel: 60,
    levelsPerUserLevel: 6,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 30000,
  },
  m02_profit_per_tap: {
    cardId: 'm02_profit_per_tap',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 140,
    basePph: 245, // 1.75x ultra-high early ROI sprinter!
    costExponent: 1.65,
    pphExponent: 1.23,
    maxLevel: 50,
    levelsPerUserLevel: 6,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 25000,
  },
  m03_energy_recovery: {
    cardId: 'm03_energy_recovery',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 390,
    basePph: 310, // 0.79x steady compounder, open from start!
    costExponent: 1.54,
    pphExponent: 1.26,
    maxLevel: 60,
    levelsPerUserLevel: 6,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 35000,
  },
  m04_bonus_chance: {
    cardId: 'm04_bonus_chance',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 620,
    basePph: 980, // 1.58x Jackpot Gem open from start!
    costExponent: 1.60,
    pphExponent: 1.27,
    maxLevel: 45,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 45000,
  },
  m05_bonus_size: {
    cardId: 'm05_bonus_size',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 1150,
    basePph: 920,
    costExponent: 1.57,
    pphExponent: 1.26,
    maxLevel: 50,
    levelsPerUserLevel: 6,
    requiredUserLevel: 1,
    prerequisiteCardId: 'm04_bonus_chance',
    prerequisiteCardLevel: 3,
    masteryBonusCheese: 60000,
  },
  // Wave of 3 Extra Mining cards unlocked simultaneously when m01_energy reaches Lv. 5!
  m06_energy_extra: {
    cardId: 'm06_energy_extra',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 2400,
    basePph: 1950,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 50,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: 'm01_energy',
    prerequisiteCardLevel: 5,
    masteryBonusCheese: 95000,
  },
  m07_profit_per_tap_extra: {
    cardId: 'm07_profit_per_tap_extra',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 1650,
    basePph: 2650, // 1.61x high-yield sprinter in the Extra wave!
    costExponent: 1.66,
    pphExponent: 1.24,
    maxLevel: 40,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: 'm01_energy',
    prerequisiteCardLevel: 5,
    masteryBonusCheese: 110000,
  },
  m08_energy_recovery_extra: {
    cardId: 'm08_energy_recovery_extra',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 5800,
    basePph: 3100, // Heavy investment whale engine
    costExponent: 1.56,
    pphExponent: 1.29,
    maxLevel: 50,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: 'm01_energy',
    prerequisiteCardLevel: 5,
    masteryBonusCheese: 140000,
  },
  // Wave of 2 Extra Bonus cards unlocked simultaneously when m05_bonus_size reaches Lv. 4!
  m09_bonus_chance_extra: {
    cardId: 'm09_bonus_chance_extra',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 3900,
    basePph: 6400, // 1.64x Gem!
    costExponent: 1.61,
    pphExponent: 1.27,
    maxLevel: 45,
    levelsPerUserLevel: 5,
    requiredUserLevel: 2,
    prerequisiteCardId: 'm05_bonus_size',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 165000,
  },
  m10_bonus_size_extra: {
    cardId: 'm10_bonus_size_extra',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 9500,
    basePph: 5400, // Massive whale engine
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 50,
    levelsPerUserLevel: 5,
    requiredUserLevel: 2,
    prerequisiteCardId: 'm05_bonus_size',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 220000,
  },

  // ============================================================================
  // BAR 1: BASICS (9 CARDS)
  // Wave 1 (4 cards open from start!): c01, c02, c03, c04
  // Wave 2 (4 cards unlock simultaneously!): c03_bitcoin_digital_gold Lv.3 unlocks c05, c06, c07, c08 all at once!
  // Apex Gem: c04_ethereum_smart_contracts Lv.4 unlocks c04b_gram_ton_ecosystem!
  // ============================================================================
  c01_what_is_crypto: {
    cardId: 'c01_what_is_crypto',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 250,
    basePph: 420, // 1.68x instant gratification starter!
    costExponent: 1.65,
    pphExponent: 1.23,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 20000,
  },
  c02_blockchain_ledger: {
    cardId: 'c02_blockchain_ledger',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 680,
    basePph: 590, // 0.87x smooth compounder, open from start!
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 28000,
  },
  c03_bitcoin_digital_gold: {
    cardId: 'c03_bitcoin_digital_gold',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 1450,
    basePph: 1850, // 1.28x Bitcoin Keystone — reaching Lv.3 unlocks 4 cards at once!
    costExponent: 1.58,
    pphExponent: 1.27,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 50000,
  },
  c04_ethereum_smart_contracts: {
    cardId: 'c04_ethereum_smart_contracts',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 3400,
    basePph: 1900, // Open from start! Expensive whale card that scales hard & unlocks GRAM at Lv.4
    costExponent: 1.56,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 65000,
  },
  c04b_gram_ton_ecosystem: {
    cardId: 'c04b_gram_ton_ecosystem',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 2900,
    basePph: 6200, // 2.14x JACKPOT GEM! Official Airdrop token card!
    costExponent: 1.61,
    pphExponent: 1.28,
    maxLevel: 35,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: 'c04_ethereum_smart_contracts',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 120000,
  },
  // Cluster Wave of 4 cards unlocked simultaneously by c03_bitcoin_digital_gold Lv.3!
  c05_stablecoins_pegged: {
    cardId: 'c05_stablecoins_pegged',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 1900,
    basePph: 2950, // 1.55x cheap sprinter in wave 2!
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: 'c03_bitcoin_digital_gold',
    prerequisiteCardLevel: 3,
    masteryBonusCheese: 45000,
  },
  c06_wallets_hot_cold: {
    cardId: 'c06_wallets_hot_cold',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 4200,
    basePph: 3600, // 0.86x balanced custody card
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: 'c03_bitcoin_digital_gold',
    prerequisiteCardLevel: 3,
    masteryBonusCheese: 60000,
  },
  c07_networks_gas_memo: {
    cardId: 'c07_networks_gas_memo',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 5100,
    basePph: 7800, // 1.53x High-ROI gem in wave 2!
    costExponent: 1.60,
    pphExponent: 1.27,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: 'c03_bitcoin_digital_gold',
    prerequisiteCardLevel: 3,
    masteryBonusCheese: 85000,
  },
  c08_scams_rugpull_honeypot: {
    cardId: 'c08_scams_rugpull_honeypot',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 11500,
    basePph: 6400, // Heavy whale card of Basics
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: 'c03_bitcoin_digital_gold',
    prerequisiteCardLevel: 3,
    masteryBonusCheese: 110000,
  },

  // ============================================================================
  // BAR 2: TRADING (8 CARDS)
  // Wave 1 (4 cards open immediately when Trading tab opens!): tr01, tr02, tr03, tr04
  // Wave 2 (4 Futures cards unlock simultaneously!): tr03 Lv.4 unlocks tr05, tr06, tr07, tr08 all at once!
  // ============================================================================
  tr01_cex_vs_dex: {
    cardId: 'tr01_cex_vs_dex',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 8500,
    basePph: 13800, // 1.62x fast ROI starter!
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 95000,
  },
  tr02_orderbook_spread_slippage: {
    cardId: 'tr02_orderbook_spread_slippage',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 16500,
    basePph: 14200, // 0.86x compounder
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 120000,
  },
  tr03_market_limit_maker_taker: {
    cardId: 'tr03_market_limit_maker_taker',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 24000,
    basePph: 26500, // 1.10x Keystone — Lv.4 unlocks all 4 Futures cards at once!
    costExponent: 1.58,
    pphExponent: 1.27,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 160000,
  },
  tr04_stop_limit_oco_trailing: {
    cardId: 'tr04_stop_limit_oco_trailing',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 48000,
    basePph: 25000, // Whale card open from start of Trading!
    costExponent: 1.56,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 195000,
  },
  // Wave 2: All 4 Perpetual Futures cards unlock together when tr03 reaches Lv. 4!
  tr05_spot_vs_futures: {
    cardId: 'tr05_spot_vs_futures',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 31000,
    basePph: 49000, // 1.58x Sprinter!
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: 'tr03_market_limit_maker_taker',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 220000,
  },
  tr06_long_short_mechanics: {
    cardId: 'tr06_long_short_mechanics',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 46000,
    basePph: 88000, // 1.91x Jackpot Gem of Trading!
    costExponent: 1.60,
    pphExponent: 1.27,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: 'tr03_market_limit_maker_taker',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 280000,
  },
  tr07_leverage_margin_modes: {
    cardId: 'tr07_leverage_margin_modes',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 68000,
    basePph: 58000,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 1,
    prerequisiteCardId: 'tr03_market_limit_maker_taker',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 320000,
  },
  tr08_funding_rate_open_interest: {
    cardId: 'tr08_funding_rate_open_interest',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 135000,
    basePph: 72000, // Heavy Whale card
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 1,
    prerequisiteCardId: 'tr03_market_limit_maker_taker',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 420000,
  },

  // ============================================================================
  // BAR 3: TECHNICAL ANALYSIS (7 CARDS)
  // Wave 1 (3 cards open immediately!): ta01, ta02, ta03
  // Wave 2 (4 Indicators & Fib cards unlock simultaneously!): ta03 Lv.4 unlocks ta04, ta05, ta06, ta07!
  // ============================================================================
  ta01_candlesticks_patterns: {
    cardId: 'ta01_candlesticks_patterns',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 98000,
    basePph: 158000, // 1.61x Sprinter
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 2,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 450000,
  },
  ta02_multi_timeframe_trends: {
    cardId: 'ta02_multi_timeframe_trends',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 185000,
    basePph: 155000,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 2,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 550000,
  },
  ta03_support_resistance_flip: {
    cardId: 'ta03_support_resistance_flip',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 260000,
    basePph: 295000, // Keystone: Lv.4 unlocks all 4 Indicator/Fib cards at once!
    costExponent: 1.58,
    pphExponent: 1.27,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 2,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 680000,
  },
  // Wave 2: 4 cards unlocked simultaneously by ta03 Lv.4!
  ta04_moving_averages_ema: {
    cardId: 'ta04_moving_averages_ema',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 240000,
    basePph: 375000, // 1.56x fast ROI
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 2,
    prerequisiteCardId: 'ta03_support_resistance_flip',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 750000,
  },
  ta05_rsi_macd_divergences: {
    cardId: 'ta05_rsi_macd_divergences',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 430000,
    basePph: 365000,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 2,
    prerequisiteCardId: 'ta03_support_resistance_flip',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 900000,
  },
  ta06_volume_vwap_profile: {
    cardId: 'ta06_volume_vwap_profile',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 920000,
    basePph: 490000, // Whale vault
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 2,
    prerequisiteCardId: 'ta03_support_resistance_flip',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 1150000,
  },
  ta07_fibonacci_golden_pocket: {
    cardId: 'ta07_fibonacci_golden_pocket',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 618000,
    basePph: 1180000, // 1.91x Golden Pocket 0.618 Jackpot Gem!
    costExponent: 1.60,
    pphExponent: 1.28,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 2,
    prerequisiteCardId: 'ta03_support_resistance_flip',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 1500000,
  },

  // ============================================================================
  // BAR 4: SMART MONEY (7 CARDS)
  // Wave 1 (3 cards open immediately!): sm01, sm02, sm03
  // Wave 2 (4 cards unlock simultaneously!): sm02 Lv.4 unlocks sm04, sm05, sm06, sm07!
  // ============================================================================
  sm01_bos_choch_structure: {
    cardId: 'sm01_bos_choch_structure',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 820000,
    basePph: 1320000, // 1.61x Sprinter
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 3,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 1600000,
  },
  sm02_order_blocks_fvg: {
    cardId: 'sm02_order_blocks_fvg',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 1450000,
    basePph: 1950000, // 1.34x Keystone + high yield — Lv.4 unlocks 4 cards!
    costExponent: 1.58,
    pphExponent: 1.27,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 3,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 2100000,
  },
  sm03_liquidity_stop_hunt: {
    cardId: 'sm03_liquidity_stop_hunt',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 2950000,
    basePph: 1600000, // Heavy Whale card open from start of Smart Money
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 3,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 2500000,
  },
  // Wave 2: 4 cards unlocked simultaneously by sm02_order_blocks_fvg Lv.4!
  sm04_premium_discount_ote: {
    cardId: 'sm04_premium_discount_ote',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 1900000,
    basePph: 3050000, // 1.61x Sprinter
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 3,
    prerequisiteCardId: 'sm02_order_blocks_fvg',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 2900000,
  },
  sm05_sessions_killzones_amd: {
    cardId: 'sm05_sessions_killzones_amd',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 3300000,
    basePph: 2800000,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 3,
    prerequisiteCardId: 'sm02_order_blocks_fvg',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 3500000,
  },
  sm06_wyckoff_spring_utad: {
    cardId: 'sm06_wyckoff_spring_utad',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 4100000,
    basePph: 7600000, // 1.85x Wyckoff Spring Gem!
    costExponent: 1.60,
    pphExponent: 1.27,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 3,
    prerequisiteCardId: 'sm02_order_blocks_fvg',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 4400000,
  },
  sm07_orderflow_cvd_heatmap: {
    cardId: 'sm07_orderflow_cvd_heatmap',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 8400000,
    basePph: 4500000, // Whale vault
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 3,
    prerequisiteCardId: 'sm02_order_blocks_fvg',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 5500000,
  },

  // ============================================================================
  // BAR 5: RISK & PSYCHOLOGY (6 CARDS)
  // Wave 1 (3 cards open immediately!): rk01, rk02, rk03
  // Wave 2 (3 cards unlock simultaneously!): rk01 Lv.4 unlocks rk04, rk05, rk06!
  // ============================================================================
  rk01_one_percent_rule_sizing: {
    cardId: 'rk01_one_percent_rule_sizing',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 6800000,
    basePph: 8200000, // Keystone: Lv.4 unlocks rk04, rk05, rk06 together!
    costExponent: 1.58,
    pphExponent: 1.27,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 4,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 6200000,
  },
  rk02_rr_ratio_expectancy: {
    cardId: 'rk02_rr_ratio_expectancy',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 9200000,
    basePph: 17500000, // 1.90x 1:3 R:R Gem!
    costExponent: 1.60,
    pphExponent: 1.27,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 4,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 7800000,
  },
  rk03_drawdown_recovery_math: {
    cardId: 'rk03_drawdown_recovery_math',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 14000000,
    basePph: 11800000,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 4,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 9000000,
  },
  // Wave 2: 3 cards unlocked simultaneously by rk01 Lv.4!
  rk04_dca_portfolio_allocation: {
    cardId: 'rk04_dca_portfolio_allocation',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 12500000,
    basePph: 20500000, // 1.64x Sprinter
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 4,
    prerequisiteCardId: 'rk01_one_percent_rule_sizing',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 11000000,
  },
  rk05_fomo_fud_revenge: {
    cardId: 'rk05_fomo_fud_revenge',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 23500000,
    basePph: 19800000,
    costExponent: 1.56,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 4,
    prerequisiteCardId: 'rk01_one_percent_rule_sizing',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 13000000,
  },
  rk06_trading_plan_journal: {
    cardId: 'rk06_trading_plan_journal',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 45000000,
    basePph: 24500000, // Whale vault
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 4,
    prerequisiteCardId: 'rk01_one_percent_rule_sizing',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 16500000,
  },

  // ============================================================================
  // BAR 6: ON-CHAIN (5 CARDS)
  // Wave 1 (3 cards open immediately!): oc01, oc02, oc03
  // Wave 2 (2 cards unlock simultaneously!): oc02 Lv.4 unlocks oc04 and oc05!
  // ============================================================================
  oc01_mcap_fdv_vesting: {
    cardId: 'oc01_mcap_fdv_vesting',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 34000000,
    basePph: 55000000, // 1.62x Sprinter
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 5,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 19000000,
  },
  oc02_exchange_netflow_whales: {
    cardId: 'oc02_exchange_netflow_whales',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 52000000,
    basePph: 61000000, // Keystone: Lv.4 unlocks oc04 & oc05 together!
    costExponent: 1.58,
    pphExponent: 1.27,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 5,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 23000000,
  },
  oc03_mvrv_nupl_sopr: {
    cardId: 'oc03_mvrv_nupl_sopr',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 72000000,
    basePph: 60000000,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 5,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 27000000,
  },
  oc04_arkham_nansen_smart_wallets: {
    cardId: 'oc04_arkham_nansen_smart_wallets',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 86000000,
    basePph: 162000000, // 1.88x Smart Wallet Gem!
    costExponent: 1.60,
    pphExponent: 1.28,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 5,
    prerequisiteCardId: 'oc02_exchange_netflow_whales',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 34000000,
  },
  oc05_dominance_capital_rotation: {
    cardId: 'oc05_dominance_capital_rotation',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 165000000,
    basePph: 92000000, // Whale vault
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 5,
    prerequisiteCardId: 'oc02_exchange_netflow_whales',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 42000000,
  },

  // ============================================================================
  // BAR 7: WEB3 & MACRO (5 CARDS)
  // Wave 1 (3 cards open immediately!): w3_01, w3_02, w3_03
  // Wave 2 (2 cards unlock simultaneously!): w3_01 Lv.4 unlocks w3_04 and w3_05!
  // ============================================================================
  w3_01_amm_liquidity_impermanent_loss: {
    cardId: 'w3_01_amm_liquidity_impermanent_loss',
    archetype: 'keystone',
    archetypeLabelFa: ARCHETYPE_META.keystone.labelFa,
    archetypeLabelEn: ARCHETYPE_META.keystone.labelEn,
    baseCost: 145000000,
    basePph: 175000000, // Keystone: Lv.4 unlocks w3_04 & w3_05 together!
    costExponent: 1.58,
    pphExponent: 1.27,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 6,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 50000000,
  },
  w3_02_layer2_rollups_bridges: {
    cardId: 'w3_02_layer2_rollups_bridges',
    archetype: 'sprinter',
    archetypeLabelFa: ARCHETYPE_META.sprinter.labelFa,
    archetypeLabelEn: ARCHETYPE_META.sprinter.labelEn,
    baseCost: 120000000,
    basePph: 198000000, // 1.65x Sprinter
    costExponent: 1.65,
    pphExponent: 1.24,
    maxLevel: 20,
    levelsPerUserLevel: 4,
    requiredUserLevel: 6,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 60000000,
  },
  w3_03_airdrop_sybil_revoke: {
    cardId: 'w3_03_airdrop_sybil_revoke',
    archetype: 'compounder',
    archetypeLabelFa: ARCHETYPE_META.compounder.labelFa,
    archetypeLabelEn: ARCHETYPE_META.compounder.labelEn,
    baseCost: 260000000,
    basePph: 225000000,
    costExponent: 1.55,
    pphExponent: 1.26,
    maxLevel: 25,
    levelsPerUserLevel: 4,
    requiredUserLevel: 6,
    prerequisiteCardId: null,
    prerequisiteCardLevel: 0,
    masteryBonusCheese: 75000000,
  },
  w3_04_macro_fed_cpi_dxy: {
    cardId: 'w3_04_macro_fed_cpi_dxy',
    archetype: 'whale',
    archetypeLabelFa: ARCHETYPE_META.whale.labelFa,
    archetypeLabelEn: ARCHETYPE_META.whale.labelEn,
    baseCost: 520000000,
    basePph: 295000000, // Macro Whale Vault
    costExponent: 1.57,
    pphExponent: 1.29,
    maxLevel: 30,
    levelsPerUserLevel: 5,
    requiredUserLevel: 6,
    prerequisiteCardId: 'w3_01_amm_liquidity_impermanent_loss',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 95000000,
  },
  w3_05_spot_etfs_rwa_grid_bots: {
    cardId: 'w3_05_spot_etfs_rwa_grid_bots',
    archetype: 'gem',
    archetypeLabelFa: ARCHETYPE_META.gem.labelFa,
    archetypeLabelEn: ARCHETYPE_META.gem.labelEn,
    baseCost: 390000000,
    basePph: 780000000, // 2.00x Ultimate Wall Street ETF & RWA Gem!
    costExponent: 1.60,
    pphExponent: 1.28,
    maxLevel: 35,
    levelsPerUserLevel: 5,
    requiredUserLevel: 6,
    prerequisiteCardId: 'w3_01_amm_liquidity_impermanent_loss',
    prerequisiteCardLevel: 4,
    masteryBonusCheese: 140000000,
  },
};

/**
 * Returns the economic profile of a card (falling back to default compounder values if custom).
 */
export function getCardEconomicProfile(cardId: string): CardEconomicProfile | null {
  return CARD_ECONOMIC_PROFILES[cardId] || null;
}

/**
 * Checks whether upgrading from `currentLevel` to `currentLevel + 1` triggers a 5-Level Power Surge Milestone
 * (i.e., reaching Lv. 5, 10, 15, 20, 25, 30...).
 */
export function isNextLevelMilestoneSurge(currentLevel: number, maxLevel: number = 60): {
  isMilestoneNext: boolean;
  nextLevel: number;
  stepsIntoCycle: number; // 0..4
  nextMilestoneLevel: number;
  surgeMultiplier: number;
} {
  const cur = Math.max(0, Math.floor(currentLevel));
  const nextLevel = cur + 1;
  const stepsIntoCycle = cur % 5; // 0, 1, 2, 3, 4 (when 4 -> next upgrade is milestone!)
  const nextMilestoneLevel = Math.min(maxLevel, (Math.floor(cur / 5) + 1) * 5);
  const isMilestoneNext = cur > 0 && nextLevel <= maxLevel && nextLevel % 5 === 0;
  // Lv.5 -> 2.0x, Lv.10 -> 2.2x, Lv.15+ -> 2.5x surge!
  const surgeMultiplier = isMilestoneNext
    ? nextLevel >= 15
      ? 2.5
      : nextLevel >= 10
      ? 2.2
      : 2.0
    : 1.0;

  return {
    isMilestoneNext,
    nextLevel,
    stepsIntoCycle,
    nextMilestoneLevel,
    surgeMultiplier,
  };
}

/**
 * Finds all cards in the catalog that are unlocked when `keystoneCardId` reaches `targetLevel`.
 * Used both to badge Keystone cards ("🔑 بازگشایی هم‌زمان ۴ کارت در سطح ۳") and to celebrate
 * when the player hits that level!
 */
export function getCardsUnlockedByKeystone<
  TCard extends {
    id: string;
    title_fa: string;
    title_en: string;
    prerequisiteCardId: string | null;
    prerequisiteCardLevel?: number;
  }
>(
  keystoneCardId: string,
  cardsCatalog: ReadonlyArray<TCard>,
  atSpecificLevel?: number
): {
  dependentCards: TCard[];
  requiredLevel: number;
} {
  const dependentCards = cardsCatalog.filter((c) => {
    if (c.prerequisiteCardId !== keystoneCardId) return false;
    if (atSpecificLevel !== undefined) {
      return (c.prerequisiteCardLevel || 3) === atSpecificLevel;
    }
    return true;
  });

  const requiredLevel =
    dependentCards.length > 0 ? dependentCards[0].prerequisiteCardLevel || 3 : 0;

  return {
    dependentCards,
    requiredLevel,
  };
}

/**
 * Evaluates Sub-Section Collection Synergy:
 * When all cards in a sub-section are unlocked (level >= 1), that sub-section activates a +15% PPH Synergy Bonus.
 * When all cards in that sub-section reach level >= 5, it upgrades to a +30% Super Synergy Bonus!
 */
export function evaluateSectionSynergyStatus<TCard extends { id: string; basePph: number }>(
  sectionCards: ReadonlyArray<TCard>,
  cardLevels: Record<string, number>
): {
  unlockedCount: number;
  level5Count: number;
  totalCount: number;
  isSynergyUnlocked: boolean;
  isSuperSynergyUnlocked: boolean;
  synergyBonusPct: number;
} {
  const totalCount = sectionCards.length;
  if (totalCount === 0) {
    return {
      unlockedCount: 0,
      level5Count: 0,
      totalCount: 0,
      isSynergyUnlocked: false,
      isSuperSynergyUnlocked: false,
      synergyBonusPct: 0,
    };
  }

  let unlockedCount = 0;
  let level5Count = 0;
  for (const card of sectionCards) {
    const lvl = cardLevels[card.id] || 0;
    if (lvl >= 1) unlockedCount++;
    if (lvl >= 5) level5Count++;
  }

  const isSynergyUnlocked = unlockedCount === totalCount;
  const isSuperSynergyUnlocked = level5Count === totalCount;
  const synergyBonusPct = isSuperSynergyUnlocked ? 30 : isSynergyUnlocked ? 15 : 0;

  return {
    unlockedCount,
    level5Count,
    totalCount,
    isSynergyUnlocked,
    isSuperSynergyUnlocked,
    synergyBonusPct,
  };
}

/**
 * Computes ROI efficiency (PPH gained per 1,000 coins spent) and estimated payback hours.
 */
export function computeCardRoiMetrics(nextCost: number, nextPphGain: number): {
  pphPer1kCoins: number;
  paybackHours: number;
  paybackLabelFa: string;
  efficiencyTier: 'S+' | 'S' | 'A' | 'B';
} {
  const safeCost = Math.max(1, nextCost);
  const safeGain = Math.max(1, nextPphGain);
  const ratio = safeGain / safeCost;
  const pphPer1kCoins = Number((ratio * 1000).toFixed(0));
  const paybackHours = Number((safeCost / safeGain).toFixed(1));

  let paybackLabelFa = '';
  if (paybackHours < 1) {
    const mins = Math.max(5, Math.round(paybackHours * 60));
    paybackLabelFa = `بازگشت سرمایه: ${mins} دقیقه`;
  } else {
    paybackLabelFa = `بازگشت سرمایه: ${paybackHours} ساعت`;
  }

  const efficiencyTier: 'S+' | 'S' | 'A' | 'B' =
    ratio >= 1.35 ? 'S+' : ratio >= 0.95 ? 'S' : ratio >= 0.65 ? 'A' : 'B';

  return {
    pphPer1kCoins,
    paybackHours,
    paybackLabelFa,
    efficiencyTier,
  };
}
