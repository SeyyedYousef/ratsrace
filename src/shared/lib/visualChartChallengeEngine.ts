export interface ChartCandlePoint {
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface VisualChartChallengeScenario {
  id: string;
  dayNumber: number; // 1 to 365
  categoryFa: string;
  titleFa: string;
  lessonTextFa: string;
  whatToLookForFa: string;
  marketMechanismFa: string;
  actionRuleFa: string;
  postRevealAnalysisFa: string;
  pair: string;
  timeframe: string;
  basePrice: number;
  priceTickScale: number;
  patternHintFa: string;
  correctDirection: 'up' | 'down';
  resultBadgeFa: string;
  yMin: number;
  yMax: number;
  levelLine: {
    price: number;
    labelFa: string;
    kind: 'support' | 'resistance';
  };
  highlightZone: {
    startIndex: number;
    endIndex: number;
    labelFa: string;
  };
  touchPointIndices: number[];
  candles: ChartCandlePoint[];
  revealCandles: ChartCandlePoint[];
}

export const TOTAL_VISUAL_CRYPTO_LESSONS = 365;
export const MAX_VISUAL_CHART_DAILY_ATTEMPTS = 1;

interface ArchetypeTemplate {
  key: string;
  correctDirection: 'up' | 'down';
  yMin: number;
  yMax: number;
  levelLine: {
    price: number;
    labelFa: string;
    kind: 'support' | 'resistance';
  };
  highlightZone: {
    startIndex: number;
    endIndex: number;
    labelFa: string;
  };
  touchPointIndices: number[];
  candles: ChartCandlePoint[];
  revealCandles: ChartCandlePoint[];
}

/**
 * 10 Pro-Grade 30-Candle (24 Setup + 6 Reveal) TradingView Chart Archetypes.
 * Every candle has realistic OHLC + volume bars so the terminal looks 100% authentic.
 */
const CHART_ARCHETYPES: Record<string, ArchetypeTemplate> = {
  double_bottom_up: {
    key: 'double_bottom_up',
    correctDirection: 'up',
    yMin: 14,
    yMax: 92,
    levelLine: { price: 25, labelFa: 'حمایت', kind: 'support' },
    highlightZone: { startIndex: 16, endIndex: 20, labelFa: 'کف دوقلو' },
    touchPointIndices: [7, 18],
    candles: [
      { open: 62, high: 65, low: 57, close: 58, volume: 42 },
      { open: 58, high: 61, low: 55, close: 60, volume: 35 },
      { open: 60, high: 61, low: 51, close: 52, volume: 51 },
      { open: 52, high: 54, low: 45, close: 46, volume: 58 },
      { open: 46, high: 49, low: 44, close: 48, volume: 33 },
      { open: 48, high: 49, low: 39, close: 40, volume: 64 },
      { open: 40, high: 42, low: 32, close: 33, volume: 70 },
      { open: 33, high: 35, low: 24, close: 27, volume: 88 },
      { open: 27, high: 33, low: 25, close: 32, volume: 76 },
      { open: 32, high: 39, low: 30, close: 38, volume: 54 },
      { open: 38, high: 41, low: 35, close: 36, volume: 38 },
      { open: 36, high: 45, low: 35, close: 44, volume: 61 },
      { open: 44, high: 50, low: 42, close: 48, volume: 65 },
      { open: 48, high: 50, low: 43, close: 44, volume: 44 },
      { open: 44, high: 46, low: 38, close: 39, volume: 49 },
      { open: 39, high: 42, low: 37, close: 41, volume: 31 },
      { open: 41, high: 42, low: 33, close: 34, volume: 53 },
      { open: 34, high: 36, low: 26, close: 28, volume: 62 },
      { open: 28, high: 33, low: 22, close: 32, volume: 95 },
      { open: 32, high: 40, low: 31, close: 39, volume: 78 },
      { open: 39, high: 42, low: 36, close: 37, volume: 41 },
      { open: 37, high: 46, low: 36, close: 45, volume: 74 },
      { open: 45, high: 52, low: 44, close: 51, volume: 84 },
      { open: 51, high: 57, low: 49, close: 56, volume: 89 },
    ],
    revealCandles: [
      { open: 56, high: 64, low: 55, close: 63, volume: 92 },
      { open: 63, high: 66, low: 60, close: 61, volume: 48 },
      { open: 61, high: 71, low: 60, close: 70, volume: 86 },
      { open: 70, high: 78, low: 69, close: 77, volume: 94 },
      { open: 77, high: 81, low: 74, close: 76, volume: 52 },
      { open: 76, high: 86, low: 75, close: 85, volume: 98 },
    ],
  },
  double_top_down: {
    key: 'double_top_down',
    correctDirection: 'down',
    yMin: 12,
    yMax: 90,
    levelLine: { price: 77, labelFa: 'مقاومت', kind: 'resistance' },
    highlightZone: { startIndex: 16, endIndex: 20, labelFa: 'سقف دوقلو' },
    touchPointIndices: [7, 17],
    candles: [
      { open: 40, high: 46, low: 38, close: 45, volume: 44 },
      { open: 45, high: 48, low: 42, close: 43, volume: 32 },
      { open: 43, high: 52, low: 42, close: 51, volume: 55 },
      { open: 51, high: 59, low: 50, close: 58, volume: 63 },
      { open: 58, high: 61, low: 55, close: 56, volume: 37 },
      { open: 56, high: 65, low: 55, close: 64, volume: 68 },
      { open: 64, high: 72, low: 63, close: 70, volume: 74 },
      { open: 70, high: 78, low: 69, close: 75, volume: 89 },
      { open: 75, high: 77, low: 68, close: 69, volume: 81 },
      { open: 69, high: 71, low: 62, close: 63, volume: 58 },
      { open: 63, high: 66, low: 60, close: 65, volume: 39 },
      { open: 65, high: 66, low: 56, close: 58, volume: 62 },
      { open: 58, high: 64, low: 57, close: 63, volume: 49 },
      { open: 63, high: 69, low: 62, close: 68, volume: 53 },
      { open: 68, high: 71, low: 65, close: 66, volume: 36 },
      { open: 66, high: 73, low: 65, close: 72, volume: 57 },
      { open: 72, high: 77, low: 71, close: 75, volume: 64 },
      { open: 75, high: 80, low: 69, close: 70, volume: 96 },
      { open: 70, high: 72, low: 63, close: 64, volume: 79 },
      { open: 64, high: 67, low: 61, close: 66, volume: 42 },
      { open: 66, high: 67, low: 58, close: 59, volume: 73 },
      { open: 59, high: 61, low: 52, close: 53, volume: 85 },
      { open: 53, high: 57, low: 51, close: 55, volume: 45 },
      { open: 55, high: 56, low: 46, close: 47, volume: 90 },
    ],
    revealCandles: [
      { open: 47, high: 49, low: 39, close: 40, volume: 93 },
      { open: 40, high: 43, low: 38, close: 42, volume: 46 },
      { open: 42, high: 43, low: 32, close: 33, volume: 88 },
      { open: 33, high: 35, low: 25, close: 26, volume: 95 },
      { open: 26, high: 29, low: 24, close: 27, volume: 51 },
      { open: 27, high: 28, low: 17, close: 18, volume: 99 },
    ],
  },
  ascending_breakout_up: {
    key: 'ascending_breakout_up',
    correctDirection: 'up',
    yMin: 18,
    yMax: 94,
    levelLine: { price: 60, labelFa: 'مقاومت', kind: 'resistance' },
    highlightZone: { startIndex: 18, endIndex: 22, labelFa: 'شکست مقاومت' },
    touchPointIndices: [5, 10, 19],
    candles: [
      { open: 28, high: 36, low: 27, close: 35, volume: 45 },
      { open: 35, high: 43, low: 34, close: 42, volume: 52 },
      { open: 42, high: 45, low: 38, close: 39, volume: 34 },
      { open: 39, high: 49, low: 38, close: 48, volume: 58 },
      { open: 48, high: 56, low: 47, close: 55, volume: 64 },
      { open: 55, high: 61, low: 54, close: 59, volume: 72 },
      { open: 59, high: 60, low: 50, close: 51, volume: 54 },
      { open: 51, high: 53, low: 44, close: 45, volume: 48 },
      { open: 45, high: 51, low: 44, close: 50, volume: 51 },
      { open: 50, high: 56, low: 49, close: 55, volume: 56 },
      { open: 55, high: 61, low: 54, close: 59, volume: 68 },
      { open: 59, high: 60, low: 53, close: 54, volume: 43 },
      { open: 54, high: 55, low: 49, close: 50, volume: 39 },
      { open: 50, high: 56, low: 49, close: 55, volume: 52 },
      { open: 55, high: 58, low: 52, close: 53, volume: 35 },
      { open: 53, high: 59, low: 52, close: 58, volume: 60 },
      { open: 58, high: 61, low: 56, close: 59, volume: 49 },
      { open: 59, high: 60, low: 55, close: 56, volume: 33 },
      { open: 56, high: 60, low: 55, close: 59, volume: 62 },
      { open: 59, high: 66, low: 58, close: 65, volume: 96 },
      { open: 65, high: 67, low: 60, close: 61, volume: 44 },
      { open: 61, high: 65, low: 59, close: 64, volume: 71 },
      { open: 64, high: 70, low: 63, close: 69, volume: 83 },
      { open: 69, high: 74, low: 67, close: 73, volume: 88 },
    ],
    revealCandles: [
      { open: 73, high: 79, low: 72, close: 78, volume: 91 },
      { open: 78, high: 80, low: 74, close: 75, volume: 47 },
      { open: 75, high: 83, low: 74, close: 82, volume: 87 },
      { open: 82, high: 88, low: 81, close: 87, volume: 94 },
      { open: 87, high: 89, low: 84, close: 85, volume: 50 },
      { open: 85, high: 92, low: 84, close: 91, volume: 98 },
    ],
  },
  descending_breakdown_down: {
    key: 'descending_breakdown_down',
    correctDirection: 'down',
    yMin: 10,
    yMax: 88,
    levelLine: { price: 44, labelFa: 'حمایت', kind: 'support' },
    highlightZone: { startIndex: 18, endIndex: 22, labelFa: 'شکست حمایت' },
    touchPointIndices: [5, 10, 19],
    candles: [
      { open: 78, high: 80, low: 70, close: 71, volume: 48 },
      { open: 71, high: 73, low: 63, close: 64, volume: 55 },
      { open: 64, high: 68, low: 62, close: 67, volume: 36 },
      { open: 67, high: 68, low: 57, close: 58, volume: 61 },
      { open: 58, high: 60, low: 49, close: 50, volume: 67 },
      { open: 50, high: 52, low: 43, close: 45, volume: 75 },
      { open: 45, high: 54, low: 44, close: 53, volume: 54 },
      { open: 53, high: 60, low: 52, close: 59, volume: 49 },
      { open: 59, high: 60, low: 52, close: 53, volume: 52 },
      { open: 53, high: 55, low: 47, close: 48, volume: 58 },
      { open: 48, high: 50, low: 43, close: 45, volume: 69 },
      { open: 45, high: 51, low: 44, close: 50, volume: 42 },
      { open: 50, high: 55, low: 49, close: 54, volume: 38 },
      { open: 54, high: 55, low: 48, close: 49, volume: 51 },
      { open: 49, high: 52, low: 47, close: 51, volume: 34 },
      { open: 51, high: 52, low: 45, close: 46, volume: 60 },
      { open: 46, high: 48, low: 43, close: 45, volume: 50 },
      { open: 45, high: 49, low: 44, close: 48, volume: 33 },
      { open: 48, high: 49, low: 44, close: 45, volume: 63 },
      { open: 45, high: 46, low: 37, close: 38, volume: 95 },
      { open: 38, high: 44, low: 37, close: 43, volume: 46 },
      { open: 43, high: 45, low: 39, close: 40, volume: 74 },
      { open: 40, high: 41, low: 34, close: 35, volume: 82 },
      { open: 35, high: 37, low: 30, close: 31, volume: 89 },
    ],
    revealCandles: [
      { open: 31, high: 32, low: 25, close: 26, volume: 91 },
      { open: 26, high: 29, low: 24, close: 28, volume: 45 },
      { open: 28, high: 29, low: 20, close: 21, volume: 87 },
      { open: 21, high: 22, low: 15, close: 16, volume: 94 },
      { open: 16, high: 19, low: 15, close: 18, volume: 48 },
      { open: 18, high: 19, low: 11, close: 12, volume: 97 },
    ],
  },
  liquidity_sweep_up: {
    key: 'liquidity_sweep_up',
    correctDirection: 'up',
    yMin: 12,
    yMax: 92,
    levelLine: { price: 32, labelFa: 'حمایت', kind: 'support' },
    highlightZone: { startIndex: 17, endIndex: 21, labelFa: 'شکار استاپ' },
    touchPointIndices: [6, 17],
    candles: [
      { open: 60, high: 63, low: 54, close: 55, volume: 44 },
      { open: 55, high: 58, low: 50, close: 52, volume: 49 },
      { open: 52, high: 56, low: 51, close: 55, volume: 36 },
      { open: 55, high: 56, low: 46, close: 47, volume: 54 },
      { open: 47, high: 49, low: 40, close: 41, volume: 60 },
      { open: 41, high: 43, low: 33, close: 34, volume: 72 },
      { open: 34, high: 40, low: 32, close: 39, volume: 65 },
      { open: 39, high: 46, low: 38, close: 45, volume: 53 },
      { open: 45, high: 47, low: 41, close: 42, volume: 38 },
      { open: 42, high: 44, low: 36, close: 37, volume: 47 },
      { open: 37, high: 39, low: 32, close: 33, volume: 68 },
      { open: 33, high: 41, low: 32, close: 40, volume: 59 },
      { open: 40, high: 45, low: 39, close: 44, volume: 46 },
      { open: 44, high: 46, low: 38, close: 39, volume: 42 },
      { open: 39, high: 41, low: 34, close: 35, volume: 51 },
      { open: 35, high: 38, low: 33, close: 37, volume: 35 },
      { open: 37, high: 38, low: 31, close: 32, volume: 64 },
      { open: 32, high: 34, low: 20, close: 33, volume: 99 },
      { open: 33, high: 43, low: 32, close: 42, volume: 91 },
      { open: 42, high: 48, low: 41, close: 47, volume: 82 },
      { open: 47, high: 49, low: 43, close: 44, volume: 45 },
      { open: 44, high: 53, low: 43, close: 52, volume: 79 },
      { open: 52, high: 59, low: 51, close: 58, volume: 85 },
      { open: 58, high: 64, low: 56, close: 63, volume: 88 },
    ],
    revealCandles: [
      { open: 63, high: 70, low: 62, close: 69, volume: 92 },
      { open: 69, high: 72, low: 66, close: 67, volume: 49 },
      { open: 67, high: 76, low: 66, close: 75, volume: 89 },
      { open: 75, high: 82, low: 74, close: 81, volume: 95 },
      { open: 81, high: 84, low: 78, close: 79, volume: 52 },
      { open: 79, high: 88, low: 78, close: 87, volume: 98 },
    ],
  },
  bull_trap_down: {
    key: 'bull_trap_down',
    correctDirection: 'down',
    yMin: 12,
    yMax: 92,
    levelLine: { price: 70, labelFa: 'مقاومت', kind: 'resistance' },
    highlightZone: { startIndex: 17, endIndex: 21, labelFa: 'تله گاوی' },
    touchPointIndices: [5, 17],
    candles: [
      { open: 42, high: 48, low: 40, close: 47, volume: 45 },
      { open: 47, high: 53, low: 46, close: 52, volume: 50 },
      { open: 52, high: 54, low: 48, close: 49, volume: 36 },
      { open: 49, high: 57, low: 48, close: 56, volume: 58 },
      { open: 56, high: 64, low: 55, close: 63, volume: 64 },
      { open: 63, high: 71, low: 62, close: 69, volume: 76 },
      { open: 69, high: 70, low: 62, close: 63, volume: 62 },
      { open: 63, high: 65, low: 57, close: 58, volume: 51 },
      { open: 58, high: 63, low: 57, close: 62, volume: 43 },
      { open: 62, high: 68, low: 61, close: 67, volume: 55 },
      { open: 67, high: 71, low: 66, close: 69, volume: 70 },
      { open: 69, high: 70, low: 61, close: 62, volume: 59 },
      { open: 62, high: 64, low: 58, close: 59, volume: 44 },
      { open: 59, high: 65, low: 58, close: 64, volume: 48 },
      { open: 64, high: 69, low: 63, close: 68, volume: 53 },
      { open: 68, high: 70, low: 65, close: 66, volume: 38 },
      { open: 66, high: 71, low: 65, close: 70, volume: 67 },
      { open: 70, high: 83, low: 68, close: 69, volume: 99 },
      { open: 69, high: 70, low: 59, close: 60, volume: 93 },
      { open: 60, high: 62, low: 53, close: 54, volume: 84 },
      { open: 54, high: 58, low: 53, close: 57, volume: 46 },
      { open: 57, high: 58, low: 48, close: 49, volume: 81 },
      { open: 49, high: 51, low: 42, close: 43, volume: 86 },
      { open: 43, high: 45, low: 36, close: 37, volume: 90 },
    ],
    revealCandles: [
      { open: 37, high: 39, low: 30, close: 31, volume: 92 },
      { open: 31, high: 35, low: 30, close: 34, volume: 47 },
      { open: 34, high: 35, low: 25, close: 26, volume: 89 },
      { open: 26, high: 27, low: 19, close: 20, volume: 95 },
      { open: 20, high: 24, low: 19, close: 23, volume: 50 },
      { open: 23, high: 24, low: 14, close: 15, volume: 98 },
    ],
  },
  bull_flag_up: {
    key: 'bull_flag_up',
    correctDirection: 'up',
    yMin: 16,
    yMax: 94,
    levelLine: { price: 58, labelFa: 'مقاومت', kind: 'resistance' },
    highlightZone: { startIndex: 18, endIndex: 23, labelFa: 'شکست پرچم' },
    touchPointIndices: [4, 18],
    candles: [
      { open: 22, high: 29, low: 21, close: 28, volume: 62 },
      { open: 28, high: 37, low: 27, close: 36, volume: 75 },
      { open: 36, high: 46, low: 35, close: 45, volume: 84 },
      { open: 45, high: 55, low: 44, close: 54, volume: 91 },
      { open: 54, high: 64, low: 53, close: 63, volume: 96 },
      { open: 63, high: 64, low: 57, close: 58, volume: 58 },
      { open: 58, high: 61, low: 56, close: 60, volume: 46 },
      { open: 60, high: 61, low: 54, close: 55, volume: 51 },
      { open: 55, high: 58, low: 53, close: 57, volume: 42 },
      { open: 57, high: 58, low: 51, close: 52, volume: 48 },
      { open: 52, high: 55, low: 50, close: 54, volume: 39 },
      { open: 54, high: 55, low: 48, close: 49, volume: 44 },
      { open: 49, high: 53, low: 48, close: 52, volume: 36 },
      { open: 52, high: 53, low: 47, close: 48, volume: 34 },
      { open: 48, high: 52, low: 47, close: 51, volume: 38 },
      { open: 51, high: 55, low: 50, close: 54, volume: 45 },
      { open: 54, high: 56, low: 51, close: 52, volume: 33 },
      { open: 52, high: 58, low: 51, close: 57, volume: 64 },
      { open: 57, high: 65, low: 56, close: 64, volume: 93 },
      { open: 64, high: 66, low: 60, close: 61, volume: 49 },
      { open: 61, high: 68, low: 60, close: 67, volume: 78 },
      { open: 67, high: 73, low: 66, close: 72, volume: 84 },
      { open: 72, high: 75, low: 69, close: 70, volume: 47 },
      { open: 70, high: 78, low: 69, close: 77, volume: 89 },
    ],
    revealCandles: [
      { open: 77, high: 83, low: 76, close: 82, volume: 92 },
      { open: 82, high: 84, low: 79, close: 80, volume: 48 },
      { open: 80, high: 87, low: 79, close: 86, volume: 88 },
      { open: 86, high: 91, low: 85, close: 90, volume: 95 },
      { open: 90, high: 91, low: 87, close: 88, volume: 51 },
      { open: 88, high: 93, low: 87, close: 92, volume: 98 },
    ],
  },
  bear_flag_down: {
    key: 'bear_flag_down',
    correctDirection: 'down',
    yMin: 10,
    yMax: 90,
    levelLine: { price: 46, labelFa: 'حمایت', kind: 'support' },
    highlightZone: { startIndex: 18, endIndex: 23, labelFa: 'شکست پرچم' },
    touchPointIndices: [4, 18],
    candles: [
      { open: 82, high: 84, low: 74, close: 75, volume: 65 },
      { open: 75, high: 76, low: 66, close: 67, volume: 78 },
      { open: 67, high: 68, low: 57, close: 58, volume: 86 },
      { open: 58, high: 59, low: 48, close: 49, volume: 92 },
      { open: 49, high: 50, low: 40, close: 41, volume: 97 },
      { open: 41, high: 47, low: 40, close: 46, volume: 56 },
      { open: 46, high: 48, low: 43, close: 44, volume: 44 },
      { open: 44, high: 50, low: 43, close: 49, volume: 49 },
      { open: 49, high: 51, low: 46, close: 47, volume: 41 },
      { open: 47, high: 53, low: 46, close: 52, volume: 46 },
      { open: 52, high: 54, low: 49, close: 50, volume: 38 },
      { open: 50, high: 56, low: 49, close: 55, volume: 43 },
      { open: 55, high: 56, low: 51, close: 52, volume: 35 },
      { open: 52, high: 57, low: 51, close: 56, volume: 33 },
      { open: 56, high: 57, low: 52, close: 53, volume: 39 },
      { open: 53, high: 55, low: 49, close: 50, volume: 47 },
      { open: 50, high: 53, low: 48, close: 52, volume: 34 },
      { open: 52, high: 53, low: 46, close: 47, volume: 63 },
      { open: 47, high: 48, low: 39, close: 40, volume: 94 },
      { open: 40, high: 45, low: 39, close: 44, volume: 48 },
      { open: 44, high: 45, low: 36, close: 37, volume: 79 },
      { open: 37, high: 38, low: 31, close: 32, volume: 85 },
      { open: 32, high: 35, low: 30, close: 34, volume: 46 },
      { open: 34, high: 35, low: 26, close: 27, volume: 90 },
    ],
    revealCandles: [
      { open: 27, high: 28, low: 21, close: 22, volume: 92 },
      { open: 22, high: 25, low: 20, close: 24, volume: 49 },
      { open: 24, high: 25, low: 17, close: 18, volume: 88 },
      { open: 18, high: 19, low: 13, close: 14, volume: 95 },
      { open: 14, high: 17, low: 13, close: 16, volume: 50 },
      { open: 16, high: 17, low: 11, close: 12, volume: 98 },
    ],
  },
  inverse_hs_up: {
    key: 'inverse_hs_up',
    correctDirection: 'up',
    yMin: 12,
    yMax: 92,
    levelLine: { price: 54, labelFa: 'مقاومت', kind: 'resistance' },
    highlightZone: { startIndex: 17, endIndex: 22, labelFa: 'شکست خط گردن' },
    touchPointIndices: [2, 7, 14],
    candles: [
      { open: 60, high: 62, low: 52, close: 53, volume: 48 },
      { open: 53, high: 55, low: 45, close: 46, volume: 54 },
      { open: 46, high: 47, low: 36, close: 37, volume: 66 },
      { open: 37, high: 45, low: 36, close: 44, volume: 58 },
      { open: 44, high: 54, low: 43, close: 53, volume: 62 },
      { open: 53, high: 55, low: 44, close: 45, volume: 51 },
      { open: 45, high: 46, low: 34, close: 35, volume: 69 },
      { open: 35, high: 36, low: 22, close: 24, volume: 88 },
      { open: 24, high: 33, low: 21, close: 32, volume: 92 },
      { open: 32, high: 43, low: 31, close: 42, volume: 74 },
      { open: 42, high: 50, low: 41, close: 49, volume: 64 },
      { open: 49, high: 55, low: 48, close: 53, volume: 67 },
      { open: 53, high: 54, low: 46, close: 47, volume: 49 },
      { open: 47, high: 49, low: 41, close: 42, volume: 44 },
      { open: 42, high: 44, low: 36, close: 37, volume: 52 },
      { open: 37, high: 43, low: 35, close: 42, volume: 63 },
      { open: 42, high: 49, low: 41, close: 48, volume: 68 },
      { open: 48, high: 54, low: 47, close: 53, volume: 72 },
      { open: 53, high: 61, low: 52, close: 60, volume: 95 },
      { open: 60, high: 62, low: 54, close: 55, volume: 47 },
      { open: 55, high: 62, low: 54, close: 61, volume: 78 },
      { open: 61, high: 67, low: 60, close: 66, volume: 83 },
      { open: 66, high: 68, low: 63, close: 64, volume: 45 },
      { open: 64, high: 72, low: 63, close: 71, volume: 89 },
    ],
    revealCandles: [
      { open: 71, high: 77, low: 70, close: 76, volume: 91 },
      { open: 76, high: 78, low: 73, close: 74, volume: 48 },
      { open: 74, high: 81, low: 73, close: 80, volume: 87 },
      { open: 80, high: 86, low: 79, close: 85, volume: 94 },
      { open: 85, high: 87, low: 82, close: 83, volume: 51 },
      { open: 83, high: 90, low: 82, close: 89, volume: 98 },
    ],
  },
  head_shoulders_down: {
    key: 'head_shoulders_down',
    correctDirection: 'down',
    yMin: 12,
    yMax: 92,
    levelLine: { price: 50, labelFa: 'حمایت', kind: 'support' },
    highlightZone: { startIndex: 17, endIndex: 22, labelFa: 'شکست خط گردن' },
    touchPointIndices: [2, 7, 14],
    candles: [
      { open: 44, high: 52, low: 43, close: 51, volume: 47 },
      { open: 51, high: 59, low: 50, close: 58, volume: 55 },
      { open: 58, high: 68, low: 57, close: 67, volume: 68 },
      { open: 67, high: 68, low: 59, close: 60, volume: 57 },
      { open: 60, high: 61, low: 50, close: 51, volume: 61 },
      { open: 51, high: 60, low: 50, close: 59, volume: 52 },
      { open: 59, high: 70, low: 58, close: 69, volume: 71 },
      { open: 69, high: 82, low: 68, close: 80, volume: 89 },
      { open: 80, high: 83, low: 71, close: 72, volume: 93 },
      { open: 72, high: 73, low: 61, close: 62, volume: 75 },
      { open: 62, high: 63, low: 54, close: 55, volume: 63 },
      { open: 55, high: 56, low: 49, close: 51, volume: 66 },
      { open: 51, high: 58, low: 50, close: 57, volume: 48 },
      { open: 57, high: 63, low: 56, close: 62, volume: 45 },
      { open: 62, high: 68, low: 61, close: 67, volume: 53 },
      { open: 67, high: 69, low: 61, close: 62, volume: 64 },
      { open: 62, high: 63, low: 55, close: 56, volume: 69 },
      { open: 56, high: 57, low: 50, close: 51, volume: 73 },
      { open: 51, high: 52, low: 43, close: 44, volume: 96 },
      { open: 44, high: 50, low: 43, close: 49, volume: 46 },
      { open: 49, high: 50, low: 42, close: 43, volume: 79 },
      { open: 43, high: 44, low: 37, close: 38, volume: 84 },
      { open: 38, high: 41, low: 36, close: 40, volume: 44 },
      { open: 40, high: 41, low: 32, close: 33, volume: 90 },
    ],
    revealCandles: [
      { open: 33, high: 34, low: 27, close: 28, volume: 92 },
      { open: 28, high: 31, low: 26, close: 30, volume: 47 },
      { open: 30, high: 31, low: 23, close: 24, volume: 88 },
      { open: 24, high: 25, low: 18, close: 19, volume: 95 },
      { open: 19, high: 22, low: 17, close: 21, volume: 50 },
      { open: 21, high: 22, low: 14, close: 15, volume: 99 },
    ],
  },
};

const CRYPTO_PAIRS: Array<{ pair: string; timeframe: string; basePrice: number; priceTickScale: number }> = [
  { pair: 'BTC / USDT', timeframe: '15m', basePrice: 64200, priceTickScale: 25 },
  { pair: 'ETH / USDT', timeframe: '15m', basePrice: 3420, priceTickScale: 2.5 },
  { pair: 'SOL / USDT', timeframe: '1H', basePrice: 184, priceTickScale: 0.25 },
  { pair: 'TON / USDT', timeframe: '1H', basePrice: 6.45, priceTickScale: 0.015 },
  { pair: 'BNB / USDT', timeframe: '4H', basePrice: 592, priceTickScale: 0.6 },
  { pair: 'XRP / USDT', timeframe: '1H', basePrice: 0.624, priceTickScale: 0.0012 },
  { pair: 'AVAX / USDT', timeframe: '1H', basePrice: 36.8, priceTickScale: 0.08 },
  { pair: 'LINK / USDT', timeframe: '4H', basePrice: 18.4, priceTickScale: 0.04 },
  { pair: 'SUI / USDT', timeframe: '15m', basePrice: 2.15, priceTickScale: 0.006 },
  { pair: 'ARB / USDT', timeframe: '1H', basePrice: 1.12, priceTickScale: 0.003 },
];

interface RawLessonSeed {
  categoryFa: string;
  shortTitleFa: string;
  conciseLessonFa: string;
  whatToLookForFa: string;
  marketMechanismFa: string;
  actionRuleFa: string;
  postRevealAnalysisFa: string;
  patternHintFa: string;
  archetypeKey: string;
}

/**
 * 10 Core Concise Pattern Seeds (Ultra-clear, short, punchy Persian lessons).
 */
const CORE_LESSON_SEEDS: RawLessonSeed[] = [
  {
    categoryFa: 'پرایس اکشن',
    shortTitleFa: 'الگوی کف دوقلو (Double Bottom)',
    conciseLessonFa:
      'وقتی قیمت دو بار به خط حمایت برخورد می‌کند و فروشندگان قادر به شکستن آن نیستند، الگوی بازگشتی «کف دوقلو (W)» شکل می‌گیرد.',
    whatToLookForFa: 'دو برخورد به حمایت و چرخش کندل‌های سبز به بالا',
    marketMechanismFa: 'جذب سفارش‌های فروش توسط نهنگ‌ها روی خط حمایت',
    actionRuleFa: 'حفظ حمایت در برخورد دوم = رشد قیمت ▲',
    postRevealAnalysisFa: 'حفظ حمایت در کف دوم باعث ورود خریداران و رشد شارپ قیمت شد.',
    patternHintFa: 'کف دوقلو روی حمایت',
    archetypeKey: 'double_bottom_up',
  },
  {
    categoryFa: 'پرایس اکشن',
    shortTitleFa: 'الگوی سقف دوقلو (Double Top)',
    conciseLessonFa:
      'وقتی قیمت در روند صعودی دو بار به یک مقاومت برخورد کرده و هر بار رد می‌شود، الگوی بازگشتی «سقف دوقلو (M)» تشکیل شده است.',
    whatToLookForFa: 'دو قله هم‌سطح زیر مقاومت و ظهور کندل‌های قرمز',
    marketMechanismFa: 'توزیع و فروش سنگین بازیگران بزرگ در سقف قیمتی',
    actionRuleFa: 'رد شدن دوباره از مقاومت = ریزش قیمت ▼',
    postRevealAnalysisFa: 'ناتوانی در عبور از مقاومت در قله دوم، منجر به ریزش قیمت شد.',
    patternHintFa: 'سقف دوقلو زیر مقاومت',
    archetypeKey: 'double_top_down',
  },
  {
    categoryFa: 'شکست سطوح',
    shortTitleFa: 'مثلث صعودی و شکست مقاومت',
    conciseLessonFa:
      'تشکیل کف‌های پله‌ای بالاتر در زیر یک مقاومت ثابت نشان می‌دهد خریداران در حال فشرده کردن قیمت برای شکستن سقف هستند.',
    whatToLookForFa: 'کف‌های بالاتر زیر مقاومت و بسته شدن کندل سبز بالای خط',
    marketMechanismFa: 'تخلیه کامل سفارش‌های فروش مقاومت با فشار خریداران',
    actionRuleFa: 'شکست مقاومت و تثبیت بالای آن = رشد قیمت ▲',
    postRevealAnalysisFa: 'فشردگی زیر مقاومت در نهایت به شکست سقف و جهش قیمت انجامید.',
    patternHintFa: 'شکست صعودی مقاومت',
    archetypeKey: 'ascending_breakout_up',
  },
  {
    categoryFa: 'شکست سطوح',
    shortTitleFa: 'مثلث نزولی و شکست حمایت',
    conciseLessonFa:
      'برخورد مکرر به حمایت همراه با سقف‌های پایین‌تر نشانه ضعف خریداران است و با شکست خط حمایت، ریزش تندی آغاز می‌شود.',
    whatToLookForFa: 'سقف‌های پایین‌تر روی حمایت و بسته شدن کندل قرمز زیر خط',
    marketMechanismFa: 'تمام شدن سفارش‌های خرید روی حمایت در اثر فشار فروش',
    actionRuleFa: 'شکست قطعی خط حمایت به پایین = ریزش قیمت ▼',
    postRevealAnalysisFa: 'با شکسته شدن خط حمایت، فشار فروش آزاد شد و قیمت سقوط کرد.',
    patternHintFa: 'شکست نزولی حمایت',
    archetypeKey: 'descending_breakdown_down',
  },
  {
    categoryFa: 'پول هوشمند',
    shortTitleFa: 'شکار نقدینگی (Stop Hunt) در کف',
    conciseLessonFa:
      'نفوذ لحظه‌ای قیمت به زیر حمایت با شدوی بلند و بازگشت سریع به بالای خط، نشانه جمع‌آوری استاپ‌ها توسط نهنگ‌ها برای شروع صعود است.',
    whatToLookForFa: 'شدوی بلند زیر خط حمایت و بسته شدن کندل بالای خط',
    marketMechanismFa: 'خرید سنگین پول هوشمند با استفاده از استاپ‌لاس فروشندگان',
    actionRuleFa: 'بازگشت سریع به بالای حمایت = رشد قیمت ▲',
    postRevealAnalysisFa: 'پس از جمع‌آوری نقدینگی زیر حمایت، قیمت با قدرت به بالا پرتاب شد.',
    patternHintFa: 'شکار نقدینگی و بازگشت',
    archetypeKey: 'liquidity_sweep_up',
  },
  {
    categoryFa: 'پول هوشمند',
    shortTitleFa: 'تله گاوی (Bull Trap) بالای مقاومت',
    conciseLessonFa:
      'عبور لحظه‌ای قیمت از مقاومت با یک شدوی بلند و سقوط فوری به زیر خط، «تله گاوی» است که خریداران عجول را به دام می‌اندازد.',
    whatToLookForFa: 'شدوی بلند بالای مقاومت و بازگشت کندل قرمز به زیر خط',
    marketMechanismFa: 'فروش سنگین نهنگ‌ها در اوج هیجان خرید بالای مقاومت',
    actionRuleFa: 'شکست کاذب و بازگشت به زیر مقاومت = ریزش قیمت ▼',
    postRevealAnalysisFa: 'عبور از مقاومت یک تله گاوی بود و قیمت بلافاصله سقوط کرد.',
    patternHintFa: 'تله گاوی بالای مقاومت',
    archetypeKey: 'bull_trap_down',
  },
  {
    categoryFa: 'ادامه‌دهنده روند',
    shortTitleFa: 'الگوی پرچم صعودی (Bull Flag)',
    conciseLessonFa:
      'استراحت کوتاه و ملایم قیمت پس از یک جهش تند، الگوی «پرچم صعودی» است؛ با شکست سقف پرچم، موج دوم صعود آغاز می‌شود.',
    whatToLookForFa: 'جهش اولیه + اصلاح ملایم + شکست پرقدرت سقف پرچم',
    marketMechanismFa: 'تجدید قوای خریداران برای ادامه روند صعودی اصلی',
    actionRuleFa: 'شکست سقف پرچم به بالا = رشد قیمت ▲',
    postRevealAnalysisFa: 'با پایان اصلاح و شکست سقف پرچم، موج دوم صعود فعال شد.',
    patternHintFa: 'پرچم صعودی',
    archetypeKey: 'bull_flag_up',
  },
  {
    categoryFa: 'ادامه‌دهنده روند',
    shortTitleFa: 'الگوی پرچم نزولی (Bear Flag)',
    conciseLessonFa:
      'اصلاح صعودی ضعیف پس از یک ریزش سنگین، الگوی «پرچم نزولی» است که با شکست کف آن، موج جدید ریزش شروع می‌شود.',
    whatToLookForFa: 'ریزش شدید اولیه + اصلاح کم‌جان + شکست کف پرچم',
    marketMechanismFa: 'ورود مجدد فروشندگان در قیمت‌های اصلاحی بالاتر',
    actionRuleFa: 'شکست کف پرچم به پایین = ریزش قیمت ▼',
    postRevealAnalysisFa: 'اصلاح موقت به پایان رسید و با شکست حمایت، ریزش ادامه یافت.',
    patternHintFa: 'پرچم نزولی',
    archetypeKey: 'bear_flag_down',
  },
  {
    categoryFa: 'تغییر ساختار',
    shortTitleFa: 'سر و شانه معکوس در کف',
    conciseLessonFa:
      'تشکیل سه کف که کف میانی عمیق‌تر است، الگوی «سر و شانه معکوس» را می‌سازد؛ شکست خط گردن پایان روند نزولی و آغاز صعود است.',
    whatToLookForFa: 'تشکیل شانه راست بالاتر و شکست خط مقاومت گردن',
    marketMechanismFa: 'ناتوانی فروشندگان در ثبت کف جدید و چرخش کامل بازار',
    actionRuleFa: 'شکست خط گردن به بالا = رشد قیمت ▲',
    postRevealAnalysisFa: 'با شکست خط گردن، روند بازار از نزولی به صعودی تغییر کرد.',
    patternHintFa: 'سر و شانه معکوس',
    archetypeKey: 'inverse_hs_up',
  },
  {
    categoryFa: 'تغییر ساختار',
    shortTitleFa: 'الگوی سر و شانه در سقف',
    conciseLessonFa:
      'ثبت قله سوم پایین‌تر (شانه راست) پس از قله اصلی، نشانه ضعف روند صعودی است و با شکست خط گردن، ریزش آغاز می‌شود.',
    whatToLookForFa: 'ضعف در شانه راست و شکسته شدن خط حمایت گردن',
    marketMechanismFa: 'خروج سرمایه نهنگ‌ها و غلبه فروشندگان بر بازار',
    actionRuleFa: 'شکست خط گردن به پایین = ریزش قیمت ▼',
    postRevealAnalysisFa: 'با از دست رفتن خط گردن، ساختار صعودی شکست و قیمت ریخت.',
    patternHintFa: 'سر و شانه سقف',
    archetypeKey: 'head_shoulders_down',
  },
];

interface CryptoConceptModifier {
  shortBadgeFa: string;
  shortSentenceAddonFa: string;
}

/**
 * 37 concise crypto lenses so all 365 daily lessons are distinct yet ultra-short and readable in 3 seconds.
 */
const CRYPTO_MARKET_MODIFIERS: CryptoConceptModifier[] = [
  { shortBadgeFa: 'پرایس اکشن', shortSentenceAddonFa: 'تثبیت کندل‌های آخر، جهت حرکت ۶ کندل بعدی را تایید می‌کند.' },
  { shortBadgeFa: 'تایید حجم', shortSentenceAddonFa: 'افزایش حجم معاملات (VOL) در کندل‌های آخر، قدرت این الگو را دوچندان کرده است.' },
  { shortBadgeFa: 'خط EMA 20', shortSentenceAddonFa: 'همگرایی قیمت با خط میانگین متحرک (EMA 20) مسیر حرکت را هموار کرده است.' },
  { shortBadgeFa: 'واگرایی RSI', shortSentenceAddonFa: 'ضعف روند قبلی در اسیلاتور RSI همزمان با این الگو، سیگنال حرکت را صادر کرده است.' },
  { shortBadgeFa: 'فشار فیوچرز', shortSentenceAddonFa: 'فعال شدن لیکوییدیشن پوزیشن‌های اهرمی، شتاب حرکت بعدی را بالا می‌برد.' },
  { shortBadgeFa: 'جریان آنچین', shortSentenceAddonFa: 'جابجایی کیف‌پول نهنگ‌ها همزمان با این سطح، جهت اصلی بازار را مشخص کرده است.' },
  { shortBadgeFa: 'گپ FVG', shortSentenceAddonFa: 'کندل‌های پرقدرت اخیر نشان‌دهنده ورود سفارش‌های سنگین در جهت الگو هستند.' },
  { shortBadgeFa: 'اوردر بلاک', shortSentenceAddonFa: 'واکنش دقیق کندل‌ها به این سطح، حضور سفارش‌های بانکی را تایید می‌کند.' },
  { shortBadgeFa: 'روانشناسی بازار', shortSentenceAddonFa: 'تله افتادن معامله‌گران عجول در این ناحیه، سوخت حرکت بعدی را فراهم کرده است.' },
  { shortBadgeFa: 'تغییر ساختار', shortSentenceAddonFa: 'شکست مرز کلیدی در کندل‌های پایانی، تغییر فاز بازار را قطعی کرده است.' },
  { shortBadgeFa: 'انفجار نوسان', shortSentenceAddonFa: 'خروج قیمت از فشردگی اخیر، آغاز یک موج پرشتاب را نشان می‌دهد.' },
  { shortBadgeFa: 'متد وایکوف', shortSentenceAddonFa: 'تست موفق عرضه و تقاضا روی خط کلیدی، مسیر حرکت بعدی را باز کرده است.' },
  { shortBadgeFa: 'لیدر بازار', shortSentenceAddonFa: 'همسویی کامل ساختار چارت با جریان نقدینگی کل بازار کریپتو دیده می‌شود.' },
  { shortBadgeFa: 'مولتی‌تایم‌فریم', shortSentenceAddonFa: 'تشکیل این الگو روی سطح تایم‌فریم بالاتر، اعتبار سیگنال را به حداکثر رسانده است.' },
  { shortBadgeFa: 'کندل پوشا', shortSentenceAddonFa: 'قدرت بدنه کندل‌های آخر نشان‌دهنده تسلیم شدن کامل سمت مقابل است.' },
  { shortBadgeFa: 'رد قیمت (Pin)', shortSentenceAddonFa: 'شدوهای واکنش به سطح کلیدی، دفاع سنگین از این قیمت را اثبات می‌کنند.' },
  { shortBadgeFa: 'پولبک تایید', shortSentenceAddonFa: 'تثبیت قیمت پس از برخورد به خط نقطه‌چین، کم‌ریسک‌ترین نقطه حرکت را ساخته است.' },
  { shortBadgeFa: 'استخر نقدینگی', shortSentenceAddonFa: 'تمرکز سفارش‌ها در اطراف خط کلیدی، شتاب حرکت ۶ کندل بعدی را تضمین می‌کند.' },
  { shortBadgeFa: 'اوپن اینترست', shortSentenceAddonFa: 'ورود قراردادهای جدید در کندل‌های آخر، پشتوانه ادامه این حرکت است.' },
  { shortBadgeFa: 'تعادل VWAP', shortSentenceAddonFa: 'قرارگیری کندل‌ها در سمت درست میانگین قیمت، برتری روند فعلی را نشان می‌دهد.' },
  { shortBadgeFa: 'مومنتوم MACD', shortSentenceAddonFa: 'چرخش شتاب قیمت در کندل‌های پایانی کاملاً با جهت الگو هماهنگ است.' },
  { shortBadgeFa: 'جریان تتر', shortSentenceAddonFa: 'تزریق نقدینگی در نقطه تصمیم، آماده پرتاب ۶ کندل بعدی است.' },
  { shortBadgeFa: 'سشن نیویورک', shortSentenceAddonFa: 'افزایش حجم معاملات در کندل‌های آخر، شکست واقعی سطح را تایید می‌کند.' },
  { shortBadgeFa: 'الگوی اینساید', shortSentenceAddonFa: 'فشردگی کندل‌ها پیش از حرکت نهایی، آماده شلیک قیمت در جهت الگوست.' },
  { shortBadgeFa: 'گره حجمی POC', shortSentenceAddonFa: 'عبور قیمت از ناحیه پرحجم، فضای باز برای حرکت سریع ایجاد کرده است.' },
  { shortBadgeFa: 'ساختار سوئینگ', shortSentenceAddonFa: 'آرایش سقف‌ها و کف‌های اخیر به وضوح برتری یک سمت بازار را نشان می‌دهد.' },
  { shortBadgeFa: 'سطح روانی', shortSentenceAddonFa: 'واکنش قاطع کندل‌ها به این مرز قیمتی، جهت حرکت بعدی را لو می‌دهد.' },
  { shortBadgeFa: 'چرخش سرمایه', shortSentenceAddonFa: 'ورود هوشمند سرمایه در کندل‌های آخر، آماده تکمیل موج بعدی است.' },
  { shortBadgeFa: 'فشار اسکوئیز', shortSentenceAddonFa: 'بسته شدن اجباری پوزیشن‌های خلاف جهت، به حرکت بعدی سرعت می‌دهد.' },
  { shortBadgeFa: 'کندل تایید', shortSentenceAddonFa: 'آرایش ۲۴ کندل اول کامل شده و کندل تایید نیز بسته شده است.' },
  { shortBadgeFa: 'جذب سفارش CVD', shortSentenceAddonFa: 'جذب کامل فشار سمت مقابل روی خط نقطه‌چین به وضوح دیده می‌شود.' },
  { shortBadgeFa: 'تراز فیبوناچی', shortSentenceAddonFa: 'همپوشانی خط کلیدی با نسبت طلایی فیبوناچی، دقت واکنش را بالا برده است.' },
  { shortBadgeFa: 'تخلیه هیجان', shortSentenceAddonFa: 'پایان زور روند قبلی روی خط کلیدی، آغاز موج جدید را تایید می‌کند.' },
  { shortBadgeFa: 'شکست روند', shortSentenceAddonFa: 'عبور قیمت از مرز فشردگی، مسیر را برای ۶ کندل بعدی باز کرده است.' },
  { shortBadgeFa: 'جریان ETF', shortSentenceAddonFa: 'نظم کندل‌های آخر نشان‌دهنده اجرای سفارش‌های الگوریتمی در جهت الگوست.' },
  { shortBadgeFa: 'عرضه و تقاضا', shortSentenceAddonFa: 'برخورد قیمت به زون اصلی عرضه/تقاضا، واکنش پرقدرتی ایجاد کرده است.' },
  { shortBadgeFa: 'ترکیب نقدینگی', shortSentenceAddonFa: 'ساختار کندل‌ها، خط کلیدی و حجم معاملات همگی یک جهت را نشان می‌دهند.' },
];

function build365VisualCryptoCatalog(): VisualChartChallengeScenario[] {
  const catalog: VisualChartChallengeScenario[] = [];

  for (let dayIdx = 0; dayIdx < TOTAL_VISUAL_CRYPTO_LESSONS; dayIdx++) {
    const dayNumber = dayIdx + 1;
    const seed = CORE_LESSON_SEEDS[dayIdx % CORE_LESSON_SEEDS.length];
    const modifier =
      CRYPTO_MARKET_MODIFIERS[
        Math.floor(dayIdx / CORE_LESSON_SEEDS.length) % CRYPTO_MARKET_MODIFIERS.length
      ];
    const pairMeta = CRYPTO_PAIRS[dayIdx % CRYPTO_PAIRS.length];
    const arch = CHART_ARCHETYPES[seed.archetypeKey] || CHART_ARCHETYPES.double_bottom_up;

    const shift = (dayIdx % 5) - 2;
    const adjustCandle = (c: ChartCandlePoint, i: number): ChartCandlePoint => {
      const microJitter = ((dayIdx + i) % 3 === 0 ? 0.5 : 0) * (c.close >= c.open ? 1 : -1);
      return {
        open: Number((c.open + shift).toFixed(2)),
        high: Number((c.high + shift + Math.abs(microJitter)).toFixed(2)),
        low: Number((c.low + shift - Math.abs(microJitter)).toFixed(2)),
        close: Number((c.close + shift + microJitter).toFixed(2)),
        volume: Math.max(25, Math.min(100, (c.volume || 50) + ((dayIdx * 7 + i * 3) % 11) - 5)),
      };
    };

    const pctMove = (4.8 + ((dayIdx * 3) % 24) * 0.15).toFixed(1);
    const resultBadgeFa =
      arch.correctDirection === 'up'
        ? `رشد کرد! (+${pctMove}%)`
        : `ریزش کرد! (-${pctMove}%)`;

    // Short, clean title that never truncates or overflows
    const uniqueTitleFa =
      dayIdx < CORE_LESSON_SEEDS.length
        ? seed.shortTitleFa
        : `${seed.shortTitleFa} · ${modifier.shortBadgeFa}`;

    catalog.push({
      id: `visual_crypto_day_${dayNumber}_${arch.key}`,
      dayNumber,
      categoryFa: modifier.shortBadgeFa,
      titleFa: uniqueTitleFa,
      lessonTextFa: `${seed.conciseLessonFa} ${modifier.shortSentenceAddonFa}`,
      whatToLookForFa: seed.whatToLookForFa,
      marketMechanismFa: seed.marketMechanismFa,
      actionRuleFa: seed.actionRuleFa,
      postRevealAnalysisFa: seed.postRevealAnalysisFa,
      pair: pairMeta.pair,
      timeframe: pairMeta.timeframe,
      basePrice: pairMeta.basePrice,
      priceTickScale: pairMeta.priceTickScale,
      patternHintFa: seed.patternHintFa,
      correctDirection: arch.correctDirection,
      resultBadgeFa,
      yMin: arch.yMin + shift,
      yMax: arch.yMax + shift,
      levelLine: {
        price: arch.levelLine.price + shift,
        labelFa: arch.levelLine.labelFa,
        kind: arch.levelLine.kind,
      },
      highlightZone: arch.highlightZone,
      touchPointIndices: arch.touchPointIndices,
      candles: arch.candles.map(adjustCandle),
      revealCandles: arch.revealCandles.map((c, i) => adjustCandle(c, i + 24)),
    });
  }

  return catalog;
}

export const VISUAL_CHART_SCENARIOS: VisualChartChallengeScenario[] = build365VisualCryptoCatalog();

export function getDayOfYear1To365(now: Date = new Date()): number {
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diffMs = now.getTime() - startOfYear.getTime();
  const oneDayMs = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diffMs / oneDayMs);
  return Math.max(1, Math.min(TOTAL_VISUAL_CRYPTO_LESSONS, dayOfYear));
}

export function getDailyVisualChartScenario(
  now: Date = new Date(),
  overrideDayNumber?: number | null
): VisualChartChallengeScenario {
  if (
    typeof overrideDayNumber === 'number' &&
    Number.isFinite(overrideDayNumber) &&
    overrideDayNumber >= 1 &&
    overrideDayNumber <= TOTAL_VISUAL_CRYPTO_LESSONS
  ) {
    return VISUAL_CHART_SCENARIOS[Math.floor(overrideDayNumber) - 1];
  }
  const dayNum = getDayOfYear1To365(now);
  return VISUAL_CHART_SCENARIOS[(dayNum - 1) % VISUAL_CHART_SCENARIOS.length];
}

export function computeCandleEmaSeries(candles: ChartCandlePoint[], period = 7): number[] {
  if (candles.length === 0) return [];
  const k = 2 / (period + 1);
  const ema: number[] = [];
  let prev = candles[0].close;
  ema.push(prev);
  for (let i = 1; i < candles.length; i++) {
    const val = candles[i].close * k + prev * (1 - k);
    ema.push(Number(val.toFixed(2)));
    prev = val;
  }
  return ema;
}

export function formatNormalizedChartPrice(
  normalizedPrice: number,
  scenario: Pick<VisualChartChallengeScenario, 'basePrice' | 'priceTickScale'>
): string {
  const deltaFromMid = normalizedPrice - 50;
  const rawPrice = scenario.basePrice + deltaFromMid * scenario.priceTickScale;
  if (scenario.basePrice >= 1000) {
    return Math.round(rawPrice).toLocaleString('en-US');
  }
  if (scenario.basePrice >= 10) {
    return rawPrice.toFixed(1);
  }
  return rawPrice.toFixed(3);
}

export function evaluateVisualChartPrediction(
  scenario: VisualChartChallengeScenario,
  chosenDirection: 'up' | 'down'
): {
  isCorrect: boolean;
  headlineFa: string;
} {
  const isCorrect = scenario.correctDirection === chosenDirection;
  return {
    isCorrect,
    headlineFa: isCorrect
      ? `✓ درست گفتی! ${scenario.resultBadgeFa}`
      : `✕ برعکس شد! ${scenario.resultBadgeFa}`,
  };
}
