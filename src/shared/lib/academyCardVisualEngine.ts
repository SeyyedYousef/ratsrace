import { CardCategory, AcademyCard } from '../config/academyCurriculum';

export interface CategoryVisualTheme {
  category: CardCategory;
  name_fa: string;
  name_en: string;
  primaryHex: string;
  secondaryHex: string;
  glowRgba: string;
  darkSurfaceHex: string;
  cardBgGradient: string;
  borderHex: string;
  badgeTextHex: string;
  accentLabel_fa: string;
  accentLabel_en: string;
}

export interface CardRaritySpec {
  tier: 'core' | 'advanced' | 'institutional' | 'sovereign';
  label_fa: string;
  label_en: string;
  frameColorHex: string;
  progressRatio: number;
  progressPercent: number;
}

export const CATEGORY_VISUAL_THEMES: Record<CardCategory, CategoryVisualTheme> = {
  mining: {
    category: 'mining',
    name_fa: 'موتور استخراج کوانتومی',
    name_en: 'Quantum Mining Engine',
    primaryHex: '#F59E0B',
    secondaryHex: '#FDE047',
    glowRgba: 'rgba(245, 158, 11, 0.35)',
    darkSurfaceHex: '#1C1408',
    cardBgGradient: 'linear-gradient(135deg, rgba(38,28,14,0.96) 0%, rgba(20,27,45,0.98) 55%, rgba(15,23,42,0.98) 100%)',
    borderHex: 'rgba(251, 191, 36, 0.32)',
    badgeTextHex: '#FDE68A',
    accentLabel_fa: 'هسته استخراج',
    accentLabel_en: 'MINING CORE',
  },
  basics: {
    category: 'basics',
    name_fa: 'معماری بلاکچین و شبکه TON',
    name_en: 'Blockchain & TON Architecture',
    primaryHex: '#38BDF8',
    secondaryHex: '#60A5FA',
    glowRgba: 'rgba(56, 189, 248, 0.35)',
    darkSurfaceHex: '#081C2E',
    cardBgGradient: 'linear-gradient(135deg, rgba(12,34,58,0.96) 0%, rgba(18,28,48,0.98) 55%, rgba(13,20,36,0.98) 100%)',
    borderHex: 'rgba(56, 189, 248, 0.32)',
    badgeTextHex: '#BAE6FD',
    accentLabel_fa: 'بنیاد رمزارز',
    accentLabel_en: 'CRYPTO GENESIS',
  },
  trading: {
    category: 'trading',
    name_fa: 'ترمینال معاملات و نقدینگی',
    name_en: 'Exchange & Order Execution',
    primaryHex: '#10B981',
    secondaryHex: '#34D399',
    glowRgba: 'rgba(16, 185, 129, 0.35)',
    darkSurfaceHex: '#06241C',
    cardBgGradient: 'linear-gradient(135deg, rgba(10,42,34,0.96) 0%, rgba(17,28,46,0.98) 55%, rgba(13,20,36,0.98) 100%)',
    borderHex: 'rgba(52, 211, 153, 0.32)',
    badgeTextHex: '#A7F3D0',
    accentLabel_fa: 'میز معاملاتی',
    accentLabel_en: 'TRADING DESK',
  },
  technical: {
    category: 'technical',
    name_fa: 'آزمایشگاه تحلیل تکنیکال و چارت',
    name_en: 'Algorithmic Charting Lab',
    primaryHex: '#818CF8',
    secondaryHex: '#A5B4FC',
    glowRgba: 'rgba(129, 140, 248, 0.35)',
    darkSurfaceHex: '#141236',
    cardBgGradient: 'linear-gradient(135deg, rgba(26,24,62,0.96) 0%, rgba(18,26,46,0.98) 55%, rgba(13,20,36,0.98) 100%)',
    borderHex: 'rgba(129, 140, 248, 0.32)',
    badgeTextHex: '#C7D2FE',
    accentLabel_fa: 'مهندسی چارت',
    accentLabel_en: 'QUANT CHART',
  },
  smartmoney: {
    category: 'smartmoney',
    name_fa: 'ماتریس اسمارت‌مانی و نقدینگی بانک‌ها',
    name_en: 'Institutional Smart Money Matrix',
    primaryHex: '#C084FC',
    secondaryHex: '#E879F9',
    glowRgba: 'rgba(192, 132, 252, 0.35)',
    darkSurfaceHex: '#230D38',
    cardBgGradient: 'linear-gradient(135deg, rgba(42,16,66,0.96) 0%, rgba(20,25,46,0.98) 55%, rgba(13,20,36,0.98) 100%)',
    borderHex: 'rgba(192, 132, 252, 0.32)',
    badgeTextHex: '#F3E8FF',
    accentLabel_fa: 'پول هوشمند',
    accentLabel_en: 'SMART MONEY',
  },
  risk: {
    category: 'risk',
    name_fa: 'دژ مدیریت سرمایه و روانشناسی',
    name_en: 'Capital Defense & Mind Citadel',
    primaryHex: '#F43F5E',
    secondaryHex: '#FB7185',
    glowRgba: 'rgba(244, 63, 94, 0.35)',
    darkSurfaceHex: '#2B0B16',
    cardBgGradient: 'linear-gradient(135deg, rgba(48,14,28,0.96) 0%, rgba(20,26,46,0.98) 55%, rgba(13,20,36,0.98) 100%)',
    borderHex: 'rgba(251, 113, 133, 0.32)',
    badgeTextHex: '#FECDD3',
    accentLabel_fa: 'سپر سرمایه',
    accentLabel_en: 'RISK SHIELD',
  },
  onchain: {
    category: 'onchain',
    name_fa: 'رادار نهنگ‌ها و داده‌های آنچین',
    name_en: 'Whale Sonar & On-Chain Intelligence',
    primaryHex: '#14B8A6',
    secondaryHex: '#2DD4BF',
    glowRgba: 'rgba(20, 184, 166, 0.35)',
    darkSurfaceHex: '#062624',
    cardBgGradient: 'linear-gradient(135deg, rgba(10,44,42,0.96) 0%, rgba(17,27,46,0.98) 55%, rgba(13,20,36,0.98) 100%)',
    borderHex: 'rgba(45, 212, 191, 0.32)',
    badgeTextHex: '#99F6E4',
    accentLabel_fa: 'رادار آنچین',
    accentLabel_en: 'ON-CHAIN RADAR',
  },
  web3: {
    category: 'web3',
    name_fa: 'خزانه دیفای، وب۳ و اقتصاد کلان',
    name_en: 'DeFi, Web3 & Global Macro Treasury',
    primaryHex: '#FB923C',
    secondaryHex: '#FBBF24',
    glowRgba: 'rgba(251, 146, 60, 0.35)',
    darkSurfaceHex: '#2B1408',
    cardBgGradient: 'linear-gradient(135deg, rgba(48,24,12,0.96) 0%, rgba(20,26,46,0.98) 55%, rgba(13,20,36,0.98) 100%)',
    borderHex: 'rgba(251, 146, 60, 0.32)',
    badgeTextHex: '#FFEDD5',
    accentLabel_fa: 'اقتصاد کلان',
    accentLabel_en: 'MACRO & WEB3',
  },
};

export function getCategoryVisualTheme(category: CardCategory): CategoryVisualTheme {
  return CATEGORY_VISUAL_THEMES[category] || CATEGORY_VISUAL_THEMES.mining;
}

export function computeCardRarityAndProgress(
  card: AcademyCard,
  currentLevel: number
): CardRaritySpec {
  const safeMax = Math.max(1, card.maxLevel);
  const clampedLevel = Math.max(0, Math.min(currentLevel, safeMax));
  const progressRatio = clampedLevel / safeMax;
  const progressPercent = Math.round(progressRatio * 100);

  const isExtra = card.id.endsWith('_extra');
  if (clampedLevel >= safeMax) {
    return {
      tier: 'sovereign',
      label_fa: 'مستر کارت طلایی',
      label_en: 'MAXED MASTER',
      frameColorHex: '#22C55E',
      progressRatio: 1,
      progressPercent: 100,
    };
  }
  if (isExtra || card.requiredUserLevel >= 4 || card.baseCost >= 10000) {
    return {
      tier: 'institutional',
      label_fa: 'نهادی ویژه',
      label_en: 'INSTITUTIONAL',
      frameColorHex: '#F59E0B',
      progressRatio,
      progressPercent,
    };
  }
  if (clampedLevel >= 3 || card.requiredUserLevel >= 2) {
    return {
      tier: 'advanced',
      label_fa: 'پیشرفته',
      label_en: 'ADVANCED',
      frameColorHex: '#38BDF8',
      progressRatio,
      progressPercent,
    };
  }
  return {
    tier: 'core',
    label_fa: 'استاندارد',
    label_en: 'CORE',
    frameColorHex: '#94A3B8',
    progressRatio,
    progressPercent,
  };
}

export function computeCategoryMasteryStats(
  cardsInCategory: AcademyCard[],
  cardLevels: Record<string, number>,
  targetMinLevel = 3
): {
  totalCards: number;
  unlockedCount: number;
  levelThreeCount: number;
  masteryPercent: number;
} {
  const totalCards = cardsInCategory.length;
  if (totalCards === 0) {
    return {
      totalCards: 0,
      unlockedCount: 0,
      levelThreeCount: 0,
      masteryPercent: 0,
    };
  }

  let unlockedCount = 0;
  let levelThreeCount = 0;
  let accumulatedSteps = 0;
  const maxSteps = totalCards * targetMinLevel;

  for (const c of cardsInCategory) {
    const lvl = cardLevels[c.id] || 0;
    if (lvl > 0) unlockedCount += 1;
    if (lvl >= targetMinLevel) levelThreeCount += 1;
    accumulatedSteps += Math.min(targetMinLevel, lvl);
  }

  const masteryPercent = Math.min(100, Math.round((accumulatedSteps / maxSteps) * 100));

  return {
    totalCards,
    unlockedCount,
    levelThreeCount,
    masteryPercent,
  };
}
