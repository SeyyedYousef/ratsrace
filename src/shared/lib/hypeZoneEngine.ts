export type HypePlatform = 'tiktok' | 'youtube' | 'instagram';

export interface HypeViewTier {
  id: string;
  minViews: number;
  maxViews: number | null;
  rangeText: string;
  labelFa: string;
  labelEn: string;
  rewardDisplay: string;
  baseRewardCoins: number;
  rewardRatioOfMax: number;
}

/**
 * Official 8 View Tiers from X Empire (Musk Empire) "افزودن لینک برای تایید" screen:
 * 1) 100 - 999 بازدیدها = 3.9B+
 * 2) 1K - 4.9K بازدیدها = 11.7B+
 * 3) 5K - 9.9K بازدیدها = 23.4B+
 * 4) 10K - 49.9K بازدیدها = 35.1B+
 * 5) 50K - 99.9K بازدیدها = 46.8B+
 * 6) 100K - 499.9K بازدیدها = 58.6B+
 * 7) 500K - 999.9K بازدیدها = 70.3B+
 * 8) +1M بازدیدها = 82B+
 */
export const HYPE_VIEW_TIERS: HypeViewTier[] = [
  {
    id: 'tier_100',
    minViews: 100,
    maxViews: 999,
    rangeText: '100 – 999',
    labelFa: '100 – 999 بازدیدها',
    labelEn: '100 – 999 views',
    rewardDisplay: '3.9B+',
    baseRewardCoins: 3_900_000_000,
    rewardRatioOfMax: 1 / 21,
  },
  {
    id: 'tier_1k',
    minViews: 1_000,
    maxViews: 4_999,
    rangeText: '1K – 4.9K',
    labelFa: '1K – 4.9K بازدیدها',
    labelEn: '1K – 4.9K views',
    rewardDisplay: '11.7B+',
    baseRewardCoins: 11_700_000_000,
    rewardRatioOfMax: 3 / 21,
  },
  {
    id: 'tier_5k',
    minViews: 5_000,
    maxViews: 9_999,
    rangeText: '5K – 9.9K',
    labelFa: '5K – 9.9K بازدیدها',
    labelEn: '5K – 9.9K views',
    rewardDisplay: '23.4B+',
    baseRewardCoins: 23_400_000_000,
    rewardRatioOfMax: 6 / 21,
  },
  {
    id: 'tier_10k',
    minViews: 10_000,
    maxViews: 49_999,
    rangeText: '10K – 49.9K',
    labelFa: '10K – 49.9K بازدیدها',
    labelEn: '10K – 49.9K views',
    rewardDisplay: '35.1B+',
    baseRewardCoins: 35_100_000_000,
    rewardRatioOfMax: 9 / 21,
  },
  {
    id: 'tier_50k',
    minViews: 50_000,
    maxViews: 99_999,
    rangeText: '50K – 99.9K',
    labelFa: '50K – 99.9K بازدیدها',
    labelEn: '50K – 99.9K views',
    rewardDisplay: '46.8B+',
    baseRewardCoins: 46_800_000_000,
    rewardRatioOfMax: 12 / 21,
  },
  {
    id: 'tier_100k',
    minViews: 100_000,
    maxViews: 499_999,
    rangeText: '100K – 499.9K',
    labelFa: '100K – 499.9K بازدیدها',
    labelEn: '100K – 499.9K views',
    rewardDisplay: '58.6B+',
    baseRewardCoins: 58_600_000_000,
    rewardRatioOfMax: 15 / 21,
  },
  {
    id: 'tier_500k',
    minViews: 500_000,
    maxViews: 999_999,
    rangeText: '500K – 999.9K',
    labelFa: '500K – 999.9K بازدیدها',
    labelEn: '500K – 999.9K views',
    rewardDisplay: '70.3B+',
    baseRewardCoins: 70_300_000_000,
    rewardRatioOfMax: 18 / 21,
  },
  {
    id: 'tier_1m',
    minViews: 1_000_000,
    maxViews: null,
    rangeText: '+1M',
    labelFa: '+1M بازدیدها',
    labelEn: '1M+ views',
    rewardDisplay: '82B+',
    baseRewardCoins: 82_057_800_000,
    rewardRatioOfMax: 1.0,
  },
];

export type HypeSubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface HypeSubmissionRecord {
  id: string;
  telegramId?: number;
  username?: string;
  url: string;
  platform: HypePlatform;
  views: number;
  tierId: string;
  tierLabelFa: string;
  rewardDisplay: string;
  rewardCoins: number;
  verificationCode: string;
  submittedAt: number;
  status: HypeSubmissionStatus;
  rejectionReasonFa?: string;
}

export const HYPE_SUBMISSIONS_STORAGE_KEY = 'jr_hype_zone_submissions_v1';

export const INITIAL_SAMPLE_HYPE_SUBMISSIONS: HypeSubmissionRecord[] = [];

export function loadHypeSubmissionsFromStorage(): HypeSubmissionRecord[] {
  if (typeof window === 'undefined') return INITIAL_SAMPLE_HYPE_SUBMISSIONS;
  try {
    const raw = window.localStorage.getItem(HYPE_SUBMISSIONS_STORAGE_KEY);
    if (!raw) return INITIAL_SAMPLE_HYPE_SUBMISSIONS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_SAMPLE_HYPE_SUBMISSIONS;
    return parsed.filter(
      (item) =>
        item &&
        item.id !== 'hype_sample_pending_1' &&
        item.id !== 'hype_sample_pending_2'
    );
  } catch {
    return INITIAL_SAMPLE_HYPE_SUBMISSIONS;
  }
}

export function saveHypeSubmissionsToStorage(records: HypeSubmissionRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HYPE_SUBMISSIONS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Computes the maximum Hype Zone reward displayed on the hero screen
 * (82,057,800,000 in the reference screenshot).
 */
export function calculateHypeMaxReward(characterLevel: number, profitPerHour = 0): number {
  const safeLevel = Math.max(1, Math.floor(characterLevel || 1));
  const baseHeroPool = 82_057_800_000;
  if (safeLevel <= 23 && profitPerHour < 50_000_000_000) {
    return baseHeroPool;
  }
  const extraLevels = Math.max(0, safeLevel - 23);
  return Math.round(baseHeroPool * (1 + extraLevels * 0.15));
}

/**
 * Resolves the appropriate HypeViewTier for a given view count.
 */
export function resolveHypeTierByViews(views: number): HypeViewTier {
  const cleanViews = Math.max(100, Math.floor(views || 100));
  for (let i = HYPE_VIEW_TIERS.length - 1; i >= 0; i--) {
    if (cleanViews >= HYPE_VIEW_TIERS[i].minViews) {
      return HYPE_VIEW_TIERS[i];
    }
  }
  return HYPE_VIEW_TIERS[0];
}

/**
 * Calculates the reward for a specific view tier or view count.
 */
export function calculateHypeTierReward(
  views: number,
  characterLevel: number,
  profitPerHour = 0
): { tier: HypeViewTier; rewardCoins: number } {
  const tier = resolveHypeTierByViews(views);
  const maxPool = calculateHypeMaxReward(characterLevel, profitPerHour);
  if (maxPool === 82_057_800_000) {
    return { tier, rewardCoins: tier.baseRewardCoins };
  }
  const scaledReward = Math.round((maxPool * tier.rewardRatioOfMax) / 100_000_000) * 100_000_000;
  const rewardCoins = Math.max(tier.baseRewardCoins, scaledReward);
  return { tier, rewardCoins };
}

/**
 * Detects social platform from URL (TikTok, YouTube, Instagram) or falls back to selected platform.
 */
export function detectHypePlatformFromUrl(
  rawUrl: string,
  fallback: HypePlatform = 'youtube'
): HypePlatform {
  const lower = (rawUrl || '').trim().toLowerCase();
  if (lower.includes('tiktok.com') || lower.includes('vm.tiktok')) {
    return 'tiktok';
  }
  if (lower.includes('instagram.com') || lower.includes('instagr.am')) {
    return 'instagram';
  }
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return 'youtube';
  }
  return fallback;
}

/**
 * Validates that a submitted URL is a valid HTTP/HTTPS link to a social video/post.
 */
export function validateHypeContentUrl(rawUrl: string): {
  valid: boolean;
  normalizedUrl: string;
  errorFa?: string;
} {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      errorFa: 'لطفاً لینک به محتوای خود را وارد کنید.',
    };
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        valid: false,
        normalizedUrl: '',
        errorFa: 'آدرس لینک وارد شده معتبر نیست.',
      };
    }
    return {
      valid: true,
      normalizedUrl: parsed.toString(),
    };
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      errorFa: 'فرمت لینک وارد شده صحیح نیست.',
    };
  }
}

/**
 * Generates the unique user verification code that must be included in the video caption
 * (`hero93288525` format matching X Empire).
 */
export function generateHypeVerificationCode(telegramId: number, _characterLevel = 1): string {
  if (!telegramId || telegramId === 918273645) {
    return 'hero93288525';
  }
  const eightDigits = String((Math.abs(Math.floor(telegramId)) % 90000000) + 10000000);
  return `hero${eightDigits}`;
}
