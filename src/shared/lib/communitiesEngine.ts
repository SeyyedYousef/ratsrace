export type CommunityTimeframe = 'all_time' | 'weekly' | 'daily';

export type CommunityLeagueId = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export interface CommunityLeagueSpec {
  id: CommunityLeagueId;
  stepNumber: number;
  titleFa: string;
  subtitleFa: string;
  badgeTextFa: string;
  airdropBonusPct: number;
  pphBonusPct: number;
  founderAirdropCutPct: number;
  founderStarsSharePct: number;
  monthlyChestGoalCoins: number;
  minScore: number;
  maxScore: number | null;
  accentColor: string;
  glowGradient: string;
}

export interface CommunityTopMiner {
  id: string;
  name: string;
  avatarUrl: string;
  monthlyCoins: number;
  roleFa: 'سازنده' | 'ارشد' | 'عضو';
}

export interface TelegramCommunity {
  id: string;
  /** Exact Telegram Channel Title */
  name: string;
  /** Telegram Channel Handle starting with @ */
  channelUsername: string;
  /** Full https://t.me/... link */
  channelUrl: string;
  /** Exact Telegram Channel Profile Photo URL */
  avatarUrl: string;
  /** Short Channel Bio / Description */
  descriptionFa: string;
  /** Founder's Telegram @username */
  founderUsername: string;
  /** Founder's Display Name */
  founderDisplayName: string;
  /** Whether the founder chose to hide their identity publicly */
  isFounderHidden: boolean;
  /** True if created by the current player in this session/device */
  isCreatedByCurrentUser?: boolean;
  /** True once @JustRatsBot is verified as Admin in the channel */
  botAdminVerified: boolean;
  /** Total verified members who subscribed to the channel & joined the community */
  membersCount: number;
  /** Total coins mined/earned by all members in the current 30-day Monthly Season */
  coinsAllTime: number;
  /** Coins mined by all members this week */
  coinsWeekly: number;
  /** Coins mined by all members today */
  coinsDaily: number;
  /** Total Telegram Stars donated by supporters to boost/promote this community */
  starsSupported: number;
}

export interface CommunityStarSupportPack {
  id: string;
  starsCost: number;
  titleFa: string;
  communityScoreAdded: number;
  supporterRewardKeys: number;
  supporterRewardShields: number;
}

export const OFFICIAL_BOT_USERNAME = '@JustRatsBot';

export const COMMUNITY_LEAGUE_SPECS: CommunityLeagueSpec[] = [
  {
    id: 'diamond',
    stepNumber: 5,
    titleFa: 'لیگ الماس',
    subtitleFa: 'جوامع بالای ۴۵ تریلیون سکه ماهانه',
    badgeTextFa: '💎 الماس',
    airdropBonusPct: 50,
    pphBonusPct: 25,
    founderAirdropCutPct: 12,
    founderStarsSharePct: 40,
    monthlyChestGoalCoins: 100_000_000_000_000,
    minScore: 45_000_000_000_000,
    maxScore: null,
    accentColor: '#38BDF8',
    glowGradient: 'from-[#0EA5E9]/35 via-[#38BDF8]/15 to-transparent',
  },
  {
    id: 'platinum',
    stepNumber: 4,
    titleFa: 'لیگ پلاتینیوم',
    subtitleFa: 'جوامع ۲۵ تا ۴۵ تریلیون سکه ماهانه',
    badgeTextFa: '💠 پلاتینیوم',
    airdropBonusPct: 35,
    pphBonusPct: 20,
    founderAirdropCutPct: 10,
    founderStarsSharePct: 35,
    monthlyChestGoalCoins: 45_000_000_000_000,
    minScore: 25_000_000_000_000,
    maxScore: 45_000_000_000_000,
    accentColor: '#A855F7',
    glowGradient: 'from-[#9333EA]/35 via-[#A855F7]/15 to-transparent',
  },
  {
    id: 'gold',
    stepNumber: 3,
    titleFa: 'لیگ طلا',
    subtitleFa: 'جوامع ۱۰ تا ۲۵ تریلیون سکه ماهانه',
    badgeTextFa: '🏆 طلا',
    airdropBonusPct: 25,
    pphBonusPct: 15,
    founderAirdropCutPct: 8,
    founderStarsSharePct: 30,
    monthlyChestGoalCoins: 25_000_000_000_000,
    minScore: 10_000_000_000_000,
    maxScore: 25_000_000_000_000,
    accentColor: '#FBBF24',
    glowGradient: 'from-[#F59E0B]/35 via-[#FBBF24]/15 to-transparent',
  },
  {
    id: 'silver',
    stepNumber: 2,
    titleFa: 'لیگ نقره',
    subtitleFa: 'جوامع ۱ تا ۱۰ تریلیون سکه ماهانه',
    badgeTextFa: '🥈 نقره',
    airdropBonusPct: 15,
    pphBonusPct: 10,
    founderAirdropCutPct: 6,
    founderStarsSharePct: 25,
    monthlyChestGoalCoins: 10_000_000_000_000,
    minScore: 1_000_000_000_000,
    maxScore: 10_000_000_000_000,
    accentColor: '#E2E8F0',
    glowGradient: 'from-[#94A3B8]/35 via-[#CBD5E1]/15 to-transparent',
  },
  {
    id: 'bronze',
    stepNumber: 1,
    titleFa: 'لیگ برنز',
    subtitleFa: 'جوامع نوظهور (تا ۱ تریلیون سکه ماهانه)',
    badgeTextFa: '🥉 برنز',
    airdropBonusPct: 10,
    pphBonusPct: 5,
    founderAirdropCutPct: 5,
    founderStarsSharePct: 20,
    monthlyChestGoalCoins: 1_000_000_000_000,
    minScore: 0,
    maxScore: 1_000_000_000_000,
    accentColor: '#F97316',
    glowGradient: 'from-[#EA580C]/35 via-[#F97316]/15 to-transparent',
  },
];

/** Ordered from Step 1 (Bronze) to Step 5 (Diamond) for page navigation */
export const COMMUNITY_LEAGUE_PAGES_ORDER: CommunityLeagueSpec[] = [
  ...COMMUNITY_LEAGUE_SPECS,
].sort((a, b) => a.stepNumber - b.stepNumber);

export const COMMUNITY_STAR_SUPPORT_PACKS: CommunityStarSupportPack[] = [
  {
    id: 'boost_50',
    starsCost: 50,
    titleFa: 'تبلیغ نقره‌ای (۵۰ ⭐)',
    communityScoreAdded: 500_000_000_000,
    supporterRewardKeys: 1,
    supporterRewardShields: 0,
  },
  {
    id: 'boost_250',
    starsCost: 250,
    titleFa: 'تبلیغ طلایی (۲۵۰ ⭐)',
    communityScoreAdded: 3_000_000_000_000,
    supporterRewardKeys: 3,
    supporterRewardShields: 1,
  },
  {
    id: 'boost_1000',
    starsCost: 1000,
    titleFa: 'تبلیغ الماس (۱,۰۰۰ ⭐)',
    communityScoreAdded: 15_000_000_000_000,
    supporterRewardKeys: 10,
    supporterRewardShields: 3,
  },
];

/**
 * Legacy pre-seeded demo community IDs that are stripped automatically
 * so production state only contains real user/owner registered communities.
 */
export const LEGACY_MOCK_COMMUNITY_IDS: ReadonlySet<string> = new Set([
  'comm_ladesov_crypto',
  'comm_crypto_falcon',
  'comm_ton_syndicate',
  'comm_blackrock_elite',
  'comm_satoshi_genesis',
  'comm_tan_tan_tan',
  'comm_dubai_sheikhs',
  'comm_cyber_samurai',
  'comm_cz_alpha',
  'comm_vitalik_eth',
  'comm_alex_mvp',
  'comm_persian_whales',
  'comm_dark_knights',
  'comm_peaky_shelby',
  'comm_saylor_btc',
  'comm_tehran_wolves',
  'comm_spartan_miners',
  'comm_matrix_alpha',
  'comm_sherlock_onchain',
  'comm_f1_scalpers',
  'comm_dr_crypto',
  'comm_wallstreet_sniper',
  'comm_alpha_starters',
  'comm_hodl_legion',
  'comm_moon_commanders',
]);

export function stripLegacyMockCommunities(
  communities: TelegramCommunity[] | undefined | null
): TelegramCommunity[] {
  if (!Array.isArray(communities)) return [];
  return communities.filter((c) => c && typeof c.id === 'string' && !LEGACY_MOCK_COMMUNITY_IDS.has(c.id));
}

/**
 * Production catalog starts completely empty — only real Telegram channels
 * registered via the app or Admin panel appear in Communities.
 */
export const INITIAL_COMMUNITIES_CATALOG: TelegramCommunity[] = [];

export function formatCommunityExactCoins(value: number): string {
  return Math.max(0, Math.floor(value)).toLocaleString('en-US');
}

export function getCommunityLeagueSpec(monthlyCoins: number): CommunityLeagueSpec {
  for (const spec of COMMUNITY_LEAGUE_SPECS) {
    if (monthlyCoins >= spec.minScore) {
      return spec;
    }
  }
  return COMMUNITY_LEAGUE_SPECS[COMMUNITY_LEAGUE_SPECS.length - 1];
}

export function getLeagueSpecById(leagueId: CommunityLeagueId): CommunityLeagueSpec {
  return (
    COMMUNITY_LEAGUE_SPECS.find((s) => s.id === leagueId) ||
    COMMUNITY_LEAGUE_SPECS[COMMUNITY_LEAGUE_SPECS.length - 1]
  );
}

export function calculateMonthlyChestProgressPct(monthlyCoins: number): number {
  const spec = getCommunityLeagueSpec(monthlyCoins);
  const goal = spec.monthlyChestGoalCoins || 1_000_000_000_000;
  const pct = Math.round((Math.max(0, monthlyCoins) / goal) * 100);
  return Math.max(5, Math.min(100, pct));
}

export function getCommunityTimeframeCoins(
  community: TelegramCommunity,
  timeframe: CommunityTimeframe,
  joinedCommunityId?: string | null,
  playerTotalCoins = 0
): number {
  const playerContribution =
    joinedCommunityId && community.id === joinedCommunityId
      ? Math.max(0, Math.floor(playerTotalCoins))
      : 0;

  if (timeframe === 'daily') return community.coinsDaily + playerContribution;
  if (timeframe === 'weekly') return community.coinsWeekly + playerContribution;
  return community.coinsAllTime + playerContribution;
}

export function sortCommunitiesByTimeframe(
  communities: TelegramCommunity[],
  timeframe: CommunityTimeframe,
  joinedCommunityId?: string | null,
  playerTotalCoins = 0
): TelegramCommunity[] {
  return [...communities].sort(
    (a, b) =>
      getCommunityTimeframeCoins(b, timeframe, joinedCommunityId, playerTotalCoins) -
      getCommunityTimeframeCoins(a, timeframe, joinedCommunityId, playerTotalCoins)
  );
}

export function getCommunitiesForLeaguePage(
  communities: TelegramCommunity[],
  leagueId: CommunityLeagueId,
  timeframe: CommunityTimeframe,
  joinedCommunityId?: string | null,
  playerTotalCoins = 0
): TelegramCommunity[] {
  const filtered = communities.filter((comm) => {
    const monthlyTotal = getCommunityTimeframeCoins(
      comm,
      'all_time',
      joinedCommunityId,
      playerTotalCoins
    );
    return getCommunityLeagueSpec(monthlyTotal).id === leagueId;
  });

  return sortCommunitiesByTimeframe(filtered, timeframe, joinedCommunityId, playerTotalCoins);
}

export function getFounderPublicLabel(community: TelegramCommunity): string | null {
  if (community.isFounderHidden) {
    return null;
  }
  return community.founderUsername;
}

export function searchCommunities(
  communities: TelegramCommunity[],
  query: string
): TelegramCommunity[] {
  const q = query.trim().toLowerCase();
  if (!q) return communities;
  return communities.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.channelUsername.toLowerCase().includes(q) ||
      c.descriptionFa.toLowerCase().includes(q)
  );
}

export function getRandomStarSponsoredCommunities(
  communities: TelegramCommunity[],
  count = 6,
  seed = 1
): TelegramCommunity[] {
  const sponsored = communities.filter((c) => c.starsSupported > 0);
  const pool = sponsored.length > 0 ? [...sponsored] : [...communities];

  let s = (seed * 9301 + 49297) % 233280;
  for (let i = pool.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }

  return pool.slice(0, Math.min(count, pool.length));
}

export function parseAndValidateTelegramChannelInput(rawInput: string): {
  isValid: boolean;
  cleanHandle: string;
  channelUrl: string;
  suggestedTitle: string;
  avatarUrl: string;
  errorFa?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      isValid: false,
      cleanHandle: '',
      channelUrl: '',
      suggestedTitle: '',
      avatarUrl: '',
      errorFa:
        'لطفاً آیدی یا لینک کانال تلگرام خود را وارد کنید (مثال: @MyChannel یا t.me/MyChannel).',
    };
  }

  const slug = trimmed
    .replace(/^https?:\/\/(www\.)?(t\.me|telegram\.me)\/(s\/)?/i, '')
    .replace(/^(t\.me|telegram\.me)\/(s\/)?/i, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0]
    .trim();

  if (!/^[a-zA-Z0-9_]{4,32}$/.test(slug)) {
    return {
      isValid: false,
      cleanHandle: '',
      channelUrl: '',
      suggestedTitle: '',
      avatarUrl: '',
      errorFa:
        'آیدی کانال تلگرام باید بین ۴ تا ۳۲ کاراکتر انگلیسی، عدد یا زیرخط (_) باشد (مثال: @CryptoEmpire_IR).',
    };
  }

  const suggestedTitle = slug.replace(/_/g, ' ');
  return {
    isValid: true,
    cleanHandle: `@${slug}`,
    channelUrl: `https://t.me/${slug}`,
    suggestedTitle,
    avatarUrl: `/api/telegram/channel-avatar?handle=${encodeURIComponent(slug)}`,
  };
}
