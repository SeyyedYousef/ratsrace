import { NegotiationSkillBreakdown, RpsStrategy } from './economyEngine';

export type NegotiationMove = RpsStrategy;

export type MatchSource = 'live_queue' | 'database_random';

export interface DatabasePlayerRecord {
  id: string;
  nameFa: string;
  handle: string;
  level: number;
  avatarSrc: string;
  preferredStrategies: RpsStrategy[];
  skills: NegotiationSkillBreakdown;
  wins: number;
  xp: number;
  totalWon: number;
  lastActiveAt: number;
}

export interface LiveSearchTicket {
  ticketId: string;
  playerId: string;
  nameFa: string;
  handle: string;
  level: number;
  tierId: string;
  contractAmount: number;
  strategy: RpsStrategy;
  skills: NegotiationSkillBreakdown;
  avatarSrc: string;
  createdAt: number;
  targetDurationMs: number;
  excludeOpponentId?: string;
  matchedOpponent?: MatchedOpponentResult | null;
  matchedSource?: MatchSource;
}

export interface MatchedOpponentResult {
  id: string;
  nameFa: string;
  handle: string;
  level: number;
  avatarSrc: string;
  strategy: RpsStrategy;
  skills: NegotiationSkillBreakdown;
  matchSource: MatchSource;
  wins?: number;
  xp?: number;
}

/**
 * Guarantees the search duration is strictly between 5,000ms (5s) and 10,000ms (10s).
 */
export function computeSearchDurationMs(randomValue: number = Math.random()): number {
  const clamped = Math.max(0, Math.min(1, randomValue));
  return Math.round(5000 + clamped * 5000);
}

/**
 * Generates level-appropriate 5-pillar card skills for a seeded database player.
 */
export function buildDatabasePlayerSkills(
  level: number,
  seedOffset: number = 0
): NegotiationSkillBreakdown {
  const base = Math.max(1, Math.round(level * 1.4));
  const negotiation = Math.max(1, base + ((seedOffset + 1) % 3) - 1);
  const ethicsRisk = Math.max(1, base + ((seedOffset + 2) % 3) - 1);
  const strategy = Math.max(1, base + (seedOffset % 3) - 1);
  const leadership = Math.max(1, base + ((seedOffset + 1) % 2));
  const intelligence = Math.max(1, base + (seedOffset % 2));
  const totalCardLevels =
    negotiation + ethicsRisk + strategy + leadership + intelligence;

  return {
    negotiation,
    ethicsRisk,
    strategy,
    leadership,
    intelligence,
    totalCardLevels,
    experience: Math.max(25, level * 95 + seedOffset * 17),
  };
}

/**
 * Seeded Database of 38 Global Underground Traders across Levels 1 to 14 so level-based random fallback
 * and the high-speed matchmaking radar scanner always have diverse, world-class opponents at every level bracket.
 */
export const SEEDED_DATABASE_PLAYERS: ReadonlyArray<DatabasePlayerRecord> = [
  {
    id: 'db_p1',
    nameFa: 'کیانوش ماینر',
    handle: 'Kian_Hashrate',
    level: 1,
    avatarSrc: '/assets/mice/mouse_lvl1.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(1, 1),
    wins: 12,
    xp: 420,
    totalWon: 85_000,
    lastActiveAt: Date.now() - 120_000,
  },
  {
    id: 'db_p2',
    nameFa: 'مهدی نودرانر',
    handle: 'Mehdi_NodeRunner',
    level: 1,
    avatarSrc: '/assets/mice/basic_night_owl_coder.png',
    preferredStrategies: ['scissors', 'rock', 'paper'],
    skills: buildDatabasePlayerSkills(1, 2),
    wins: 15,
    xp: 510,
    totalWon: 110_000,
    lastActiveAt: Date.now() - 240_000,
  },
  {
    id: 'db_p3',
    nameFa: 'سینا اسکالپر',
    handle: 'Sina_ScalpPro',
    level: 1,
    avatarSrc: '/assets/mice/basic_fomo_survivor.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(1, 3),
    wins: 19,
    xp: 640,
    totalWon: 145_000,
    lastActiveAt: Date.now() - 180_000,
  },
  {
    id: 'db_p4',
    nameFa: 'سارا اسمارت‌مانی',
    handle: 'Sara_Liquidity',
    level: 2,
    avatarSrc: '/assets/mice/basic_female_analyst.png',
    preferredStrategies: ['paper', 'scissors', 'rock'],
    skills: buildDatabasePlayerSkills(2, 1),
    wins: 34,
    xp: 1250,
    totalWon: 420_000,
    lastActiveAt: Date.now() - 95_000,
  },
  {
    id: 'db_p5',
    nameFa: 'رضا کندل‌استیک',
    handle: 'Reza_PriceAction',
    level: 2,
    avatarSrc: '/assets/mice/mouse_lvl2.png',
    preferredStrategies: ['rock', 'scissors', 'paper'],
    skills: buildDatabasePlayerSkills(2, 2),
    wins: 41,
    xp: 1490,
    totalWon: 580_000,
    lastActiveAt: Date.now() - 310_000,
  },
  {
    id: 'db_p6',
    nameFa: 'آرمان هودلر',
    handle: 'Arman_DiamondHands',
    level: 2,
    avatarSrc: '/assets/mice/basic_hodl_veteran.png',
    preferredStrategies: ['scissors', 'paper', 'rock'],
    skills: buildDatabasePlayerSkills(2, 3),
    wins: 47,
    xp: 1680,
    totalWon: 710_000,
    lastActiveAt: Date.now() - 140_000,
  },
  {
    id: 'db_p7',
    nameFa: 'نیما دیفای',
    handle: 'Nima_DeFiYield',
    level: 3,
    avatarSrc: '/assets/mice/mouse_lvl3.png',
    preferredStrategies: ['scissors', 'paper', 'rock'],
    skills: buildDatabasePlayerSkills(3, 1),
    wins: 63,
    xp: 2340,
    totalWon: 1_450_000,
    lastActiveAt: Date.now() - 60_000,
  },
  {
    id: 'db_p8',
    nameFa: 'الناز کوانتوم',
    handle: 'Elnaz_QuantDesk',
    level: 3,
    avatarSrc: '/assets/mice/prem_marta_wallstreet.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(3, 3),
    wins: 72,
    xp: 2780,
    totalWon: 1_920_000,
    lastActiveAt: Date.now() - 150_000,
  },
  {
    id: 'db_p9',
    nameFa: 'کارآگاه آن‌چین',
    handle: 'Sherlock_OnChain',
    level: 3,
    avatarSrc: '/assets/mice/prem_onchain_detective.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(3, 2),
    wins: 81,
    xp: 3120,
    totalWon: 2_350_000,
    lastActiveAt: Date.now() - 88_000,
  },
  {
    id: 'db_p10',
    nameFa: 'پویا اردرفلو',
    handle: 'Pouya_Orderflow',
    level: 4,
    avatarSrc: '/assets/mice/prem_london_banker.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(4, 2),
    wins: 95,
    xp: 3890,
    totalWon: 4_800_000,
    lastActiveAt: Date.now() - 45_000,
  },
  {
    id: 'db_p11',
    nameFa: 'بهرام آربیتراژ',
    handle: 'Bahram_FlashLoan',
    level: 4,
    avatarSrc: '/assets/mice/mouse_lvl4.png',
    preferredStrategies: ['scissors', 'rock', 'paper'],
    skills: buildDatabasePlayerSkills(4, 4),
    wins: 108,
    xp: 4320,
    totalWon: 6_100_000,
    lastActiveAt: Date.now() - 210_000,
  },
  {
    id: 'db_p12',
    nameFa: 'کنجی اسنایپر توکیو',
    handle: 'Kenji_TokyoSniper',
    level: 4,
    avatarSrc: '/assets/mice/prem_tokyo_sniper.png',
    preferredStrategies: ['paper', 'scissors', 'rock'],
    skills: buildDatabasePlayerSkills(4, 1),
    wins: 116,
    xp: 4750,
    totalWon: 7_400_000,
    lastActiveAt: Date.now() - 75_000,
  },
  {
    id: 'db_p13',
    nameFa: 'شایان فیوچرز',
    handle: 'Shayan_PerpKing',
    level: 5,
    avatarSrc: '/assets/mice/mouse_lvl5.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(5, 1),
    wins: 134,
    xp: 5600,
    totalWon: 14_500_000,
    lastActiveAt: Date.now() - 80_000,
  },
  {
    id: 'db_p14',
    nameFa: 'پارسا الگوریتم',
    handle: 'Parsa_AlgoBot',
    level: 5,
    avatarSrc: '/assets/mice/prem_swiss_escrow.png',
    preferredStrategies: ['paper', 'scissors', 'rock'],
    skills: buildDatabasePlayerSkills(5, 3),
    wins: 149,
    xp: 6150,
    totalWon: 19_200_000,
    lastActiveAt: Date.now() - 130_000,
  },
  {
    id: 'db_p15',
    nameFa: 'توماس شلبی بیرمنگام',
    handle: 'Tommy_PeakyVault',
    level: 5,
    avatarSrc: '/assets/mice/villain_thomas_shelby.png',
    preferredStrategies: ['scissors', 'rock', 'paper'],
    skills: buildDatabasePlayerSkills(5, 2),
    wins: 162,
    xp: 6890,
    totalWon: 24_800_000,
    lastActiveAt: Date.now() - 42_000,
  },
  {
    id: 'db_p16',
    nameFa: 'آرش نهنگ وال‌استریت',
    handle: 'Arash_WhaleDesk',
    level: 6,
    avatarSrc: '/assets/mice/prem_jordan_belfort.png',
    preferredStrategies: ['rock', 'scissors', 'paper'],
    skills: buildDatabasePlayerSkills(6, 2),
    wins: 178,
    xp: 8200,
    totalWon: 48_000_000,
    lastActiveAt: Date.now() - 55_000,
  },
  {
    id: 'db_p17',
    nameFa: 'شیخ راشد دبی',
    handle: 'Rashid_DubaiWhale',
    level: 6,
    avatarSrc: '/assets/mice/prem_dubai_sheikh.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(6, 3),
    wins: 194,
    xp: 9100,
    totalWon: 64_000_000,
    lastActiveAt: Date.now() - 38_000,
  },
  {
    id: 'db_p18',
    nameFa: 'کوروش کبیر پارسی',
    handle: 'Cyrus_EmpireGold',
    level: 6,
    avatarSrc: '/assets/mice/cult_persia_cyrus.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(6, 1),
    wins: 205,
    xp: 9850,
    totalWon: 82_000_000,
    lastActiveAt: Date.now() - 29_000,
  },
  {
    id: 'db_p19',
    nameFa: 'کامیار مارکت‌میکر',
    handle: 'Kamyar_MM',
    level: 7,
    avatarSrc: '/assets/mice/mouse_lvl7.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(7, 1),
    wins: 215,
    xp: 10800,
    totalWon: 125_000_000,
    lastActiveAt: Date.now() - 70_000,
  },
  {
    id: 'db_p20',
    nameFa: 'پاول دورف تلگرام',
    handle: 'Durov_TONFounder',
    level: 7,
    avatarSrc: '/assets/mice/tycoon_pavel_durov.png',
    preferredStrategies: ['scissors', 'paper', 'rock'],
    skills: buildDatabasePlayerSkills(7, 3),
    wins: 248,
    xp: 12900,
    totalWon: 210_000_000,
    lastActiveAt: Date.now() - 19_000,
  },
  {
    id: 'db_p21',
    nameFa: 'جان ویک بابایاگا',
    handle: 'JohnWick_GoldCoin',
    level: 7,
    avatarSrc: '/assets/mice/legend_john_wick.png',
    preferredStrategies: ['rock', 'scissors', 'paper'],
    skills: buildDatabasePlayerSkills(7, 2),
    wins: 264,
    xp: 14100,
    totalWon: 340_000_000,
    lastActiveAt: Date.now() - 50_000,
  },
  {
    id: 'db_p22',
    nameFa: 'فرامرز میراحمدی',
    handle: 'Farzad_ebrahimi',
    level: 8,
    avatarSrc: '/assets/mice/mouse_lvl8.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(8, 2),
    wins: 289,
    xp: 15400,
    totalWon: 640_000_000,
    lastActiveAt: Date.now() - 30_000,
  },
  {
    id: 'db_p23',
    nameFa: 'مایکل سیلور بیت‌کوین',
    handle: 'Saylor_MicroStrategy',
    level: 8,
    avatarSrc: '/assets/mice/tycoon_michael_saylor.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(8, 4),
    wins: 312,
    xp: 17200,
    totalWon: 980_000_000,
    lastActiveAt: Date.now() - 22_000,
  },
  {
    id: 'db_p24',
    nameFa: 'شوالیه تاریکی گاتهام',
    handle: 'Wayne_DarkVault',
    level: 8,
    avatarSrc: '/assets/mice/hero_dark_knight.png',
    preferredStrategies: ['scissors', 'rock', 'paper'],
    skills: buildDatabasePlayerSkills(8, 1),
    wins: 328,
    xp: 18500,
    totalWon: 1_450_000_000,
    lastActiveAt: Date.now() - 64_000,
  },
  {
    id: 'db_p25',
    nameFa: 'امیرحسین کوانت',
    handle: 'Amir_QuantFund',
    level: 9,
    avatarSrc: '/assets/mice/epic_satoshi_genesis.png',
    preferredStrategies: ['scissors', 'paper', 'rock'],
    skills: buildDatabasePlayerSkills(9, 3),
    wins: 342,
    xp: 19800,
    totalWon: 2_400_000_000,
    lastActiveAt: Date.now() - 40_000,
  },
  {
    id: 'db_p26',
    nameFa: 'ویتالیک بوترین اتریوم',
    handle: 'Vitalik_SmartContract',
    level: 9,
    avatarSrc: '/assets/mice/tycoon_vitalik_eth.png',
    preferredStrategies: ['paper', 'scissors', 'rock'],
    skills: buildDatabasePlayerSkills(9, 2),
    wins: 368,
    xp: 21400,
    totalWon: 4_100_000_000,
    lastActiveAt: Date.now() - 33_000,
  },
  {
    id: 'db_p27',
    nameFa: 'کریتوس خدای نبرد',
    handle: 'Kratos_SpartanVault',
    level: 9,
    avatarSrc: '/assets/mice/hero_kratos_spartan.png',
    preferredStrategies: ['rock', 'scissors', 'paper'],
    skills: buildDatabasePlayerSkills(9, 4),
    wins: 389,
    xp: 22900,
    totalWon: 6_800_000_000,
    lastActiveAt: Date.now() - 18_000,
  },
  {
    id: 'db_p28',
    nameFa: 'ساتوشی امپراتور',
    handle: 'Satoshi_Emperor',
    level: 10,
    avatarSrc: '/assets/mice/mouse_lvl10.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(10, 4),
    wins: 412,
    xp: 24850,
    totalWon: 14_850_000_000,
    lastActiveAt: Date.now() - 25_000,
  },
  {
    id: 'db_p29',
    nameFa: 'سی‌زد بایننس',
    handle: 'CZ_SAFU_Fund',
    level: 10,
    avatarSrc: '/assets/mice/tycoon_cz_binance.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(10, 2),
    wins: 445,
    xp: 27400,
    totalWon: 22_500_000_000,
    lastActiveAt: Date.now() - 14_000,
  },
  {
    id: 'db_p30',
    nameFa: 'ایلان ماسک مریخ',
    handle: 'Elon_DogeFather',
    level: 11,
    avatarSrc: '/assets/mice/tycoon_elon_mars.png',
    preferredStrategies: ['scissors', 'paper', 'rock'],
    skills: buildDatabasePlayerSkills(11, 3),
    wins: 488,
    xp: 31200,
    totalWon: 38_000_000_000,
    lastActiveAt: Date.now() - 16_000,
  },
  {
    id: 'db_p31',
    nameFa: 'شرلوک هلمز بیکر',
    handle: 'Sherlock_Baker221B',
    level: 11,
    avatarSrc: '/assets/mice/legend_sherlock_holmes.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(11, 2),
    wins: 504,
    xp: 33400,
    totalWon: 45_000_000_000,
    lastActiveAt: Date.now() - 21_000,
  },
  {
    id: 'db_p32',
    nameFa: 'لری فینک بلک‌راک',
    handle: 'Larry_BlackRockETF',
    level: 12,
    avatarSrc: '/assets/mice/tycoon_blackrock_larry.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(12, 4),
    wins: 530,
    xp: 36500,
    totalWon: 64_000_000_000,
    lastActiveAt: Date.now() - 11_000,
  },
  {
    id: 'db_p33',
    nameFa: 'والتر وایت هایزنبرگ',
    handle: 'Heisenberg_BlueCrystal',
    level: 12,
    avatarSrc: '/assets/mice/epic_satoshi_genesis.png',
    preferredStrategies: ['scissors', 'rock', 'paper'],
    skills: buildDatabasePlayerSkills(12, 1),
    wins: 558,
    xp: 39100,
    totalWon: 79_000_000_000,
    lastActiveAt: Date.now() - 17_000,
  },
  {
    id: 'db_p34',
    nameFa: 'بارون روچیلد خزانه',
    handle: 'Rothschild_CentralBank',
    level: 13,
    avatarSrc: '/assets/mice/tycoon_rothschild_baron.png',
    preferredStrategies: ['paper', 'scissors', 'rock'],
    skills: buildDatabasePlayerSkills(13, 3),
    wins: 590,
    xp: 42800,
    totalWon: 110_000_000_000,
    lastActiveAt: Date.now() - 9_000,
  },
  {
    id: 'db_p35',
    nameFa: 'پدرخوانده دون کورلئونه',
    handle: 'Vito_MafiaSyndicate',
    level: 13,
    avatarSrc: '/assets/mice/prem_jordan_belfort.png',
    preferredStrategies: ['rock', 'paper', 'scissors'],
    skills: buildDatabasePlayerSkills(13, 2),
    wins: 625,
    xp: 46200,
    totalWon: 155_000_000_000,
    lastActiveAt: Date.now() - 12_000,
  },
  {
    id: 'db_p36',
    nameFa: 'امپراتور طلایی ۲۴ عیار',
    handle: 'GoldTitan_Godrat',
    level: 14,
    avatarSrc: '/assets/mice/epic_24k_gold_titan.png',
    preferredStrategies: ['rock', 'scissors', 'paper'],
    skills: buildDatabasePlayerSkills(14, 4),
    wins: 680,
    xp: 52000,
    totalWon: 250_000_000_000,
    lastActiveAt: Date.now() - 7_000,
  },
  {
    id: 'db_p37',
    nameFa: 'ایلومیناتی استاد اعظم',
    handle: 'GrandMaster_AllSeeing',
    level: 14,
    avatarSrc: '/assets/mice/epic_gram_emperor.png',
    preferredStrategies: ['paper', 'rock', 'scissors'],
    skills: buildDatabasePlayerSkills(14, 3),
    wins: 720,
    xp: 58400,
    totalWon: 340_000_000_000,
    lastActiveAt: Date.now() - 5_000,
  },
  {
    id: 'db_p38',
    nameFa: 'نهنگ کهکشانی سایبر',
    handle: 'CyberLeviathan_2099',
    level: 14,
    avatarSrc: '/assets/mice/epic_cyber_matrix.png',
    preferredStrategies: ['scissors', 'paper', 'rock'],
    skills: buildDatabasePlayerSkills(14, 2),
    wins: 765,
    xp: 64900,
    totalWon: 490_000_000_000,
    lastActiveAt: Date.now() - 4_000,
  },
];

/**
 * Returns level-appropriate candidates (±2 levels) for the high-speed matchmaking radar scanner
 * so the player sees realistic contenders in their own league while searching.
 */
const BATTLE_CHALLENGER_NAMES: ReadonlyArray<{ nameFa: string; handle: string }> = [
  { nameFa: 'آرش استراتژیست', handle: 'Arash_Orderflow' },
  { nameFa: 'نیما مارکت‌میکر', handle: 'Nima_MM_Pro' },
  { nameFa: 'سارا اسکالپر', handle: 'Sara_NewYork' },
  { nameFa: 'پویا وال‌استریت', handle: 'Pouya_Desk' },
  { nameFa: 'تارا شکارچی', handle: 'Tara_Liquidity' },
  { nameFa: 'رامین کاپیتان', handle: 'Ramin_Vault' },
  { nameFa: 'آوا پراپ‌تریدر', handle: 'Ava_Funded' },
  { nameFa: 'بهراد کلونی', handle: 'Behrad_Alpha' },
];

/**
 * Generates clean, battle-only league-matched challengers at exact `playerLevel` (or ±1)
 * ONLY when no real players or seeded DB records exist within ±1 league.
 */
function buildLeagueMatchedBattleChallengers(
  playerLevel: number,
  excludeOpponentId?: string
): DatabasePlayerRecord[] {
  const safeLevel = Math.max(1, Math.round(playerLevel));
  const candidates: DatabasePlayerRecord[] = BATTLE_CHALLENGER_NAMES.map((meta, idx) => {
    const id = `league_rival_l${safeLevel}_${idx + 1}`;
    const levelOffset = idx < 5 ? 0 : idx % 2 === 0 ? 1 : -1;
    const rivalLevel = Math.max(1, safeLevel + levelOffset);
    const avatarLevel = Math.max(1, Math.min(10, rivalLevel));
    return {
      id,
      nameFa: meta.nameFa,
      handle: meta.handle,
      level: rivalLevel,
      avatarSrc: `/assets/mice/mouse_lvl${avatarLevel}.png`,
      preferredStrategies: ['rock', 'paper', 'scissors'],
      skills: buildDatabasePlayerSkills(rivalLevel, idx + safeLevel),
      wins: 6 + rivalLevel * 4 + idx,
      xp: rivalLevel * 320 + idx * 45,
      totalWon: rivalLevel * 95_000 + idx * 25_000,
      lastActiveAt: Date.now() - (idx + 1) * 45_000,
    };
  });

  return excludeOpponentId
    ? candidates.filter((c) => c.id !== excludeOpponentId)
    : candidates;
}

export function getLevelAppropriateRadarPool(
  playerLevel: number,
  dbPlayers: ReadonlyArray<DatabasePlayerRecord> = SEEDED_DATABASE_PLAYERS
): ReadonlyArray<DatabasePlayerRecord> {
  // Prioritize exact league first, then ±1 league
  const exact = dbPlayers.filter((p) => p.level === playerLevel);
  const adjacent = dbPlayers.filter((p) => Math.abs(p.level - playerLevel) === 1);
  const combined = [...exact, ...adjacent];
  if (combined.length >= 6) {
    return combined;
  }
  const synthesized = buildLeagueMatchedBattleChallengers(playerLevel);
  const existingIds = new Set(combined.map((p) => p.id));
  return [...combined, ...synthesized.filter((s) => !existingIds.has(s.id))].slice(0, 8);
}

/**
 * Attempts to find a LIVE player currently searching at the same moment (`همان لحظه`)
 * filtered strictly by same league first, then ±1 league (`maxLevelDiff = 1` default).
 */
export function findLiveOpponentByLevel(
  ticket: LiveSearchTicket,
  activeQueue: ReadonlyArray<LiveSearchTicket>,
  maxLevelDiff: number = 1
): LiveSearchTicket | null {
  const candidates = activeQueue.filter(
    (other) =>
      other.ticketId !== ticket.ticketId &&
      other.playerId !== ticket.playerId &&
      !other.matchedOpponent &&
      Math.abs(other.level - ticket.level) <= maxLevelDiff
  );

  if (candidates.length === 0) {
    return null;
  }

  // Sort strictly by exact league (diff === 0) first, then ±1 league, then earliest search timestamp
  candidates.sort((a, b) => {
    const diffA = Math.abs(a.level - ticket.level);
    const diffB = Math.abs(b.level - ticket.level);
    if (diffA !== diffB) return diffA - diffB;
    return a.createdAt - b.createdAt;
  });

  return candidates[0];
}

/**
 * Picks a RANDOM opponent strictly prioritizing:
 * 1) Same league (`level === playerLevel`)
 * 2) Adjacent league (`±1`, one level higher or lower) if none found in same league
 * 3) Synthesized league-matched battle challenger at `playerLevel` if DB has no ±1 players
 *    (guarantees high-level players never face Level 1-3 starter mocks).
 */
export function pickRandomDatabaseOpponentByLevel(params: {
  playerId: string;
  playerLevel: number;
  playerStrategy: RpsStrategy;
  playerSkills: NegotiationSkillBreakdown;
  excludeOpponentId?: string;
  dbPlayers?: ReadonlyArray<DatabasePlayerRecord>;
  randomFn?: () => number;
}): MatchedOpponentResult {
  const {
    playerId,
    playerLevel,
    playerStrategy,
    playerSkills,
    excludeOpponentId,
    dbPlayers = SEEDED_DATABASE_PLAYERS,
    randomFn = Math.random,
  } = params;

  const basePool = dbPlayers.filter((p) => p.id !== playerId);
  const nonRepeatingPool =
    excludeOpponentId && basePool.length > 1
      ? basePool.filter((p) => p.id !== excludeOpponentId)
      : basePool;

  // 1. Strictly look for EXACT same league first (`هم‌لیگ خودش`)
  let levelMatched = nonRepeatingPool.filter((p) => p.level === playerLevel);

  // 2. If none in exact same league, look strictly at ±1 league (one higher or one lower)
  if (levelMatched.length === 0) {
    levelMatched = nonRepeatingPool.filter((p) => Math.abs(p.level - playerLevel) === 1);
  }

  // 3. Re-check full basePool (allowing repeat only if that single player is the only ±1 opponent)
  if (levelMatched.length === 0) {
    const exactAll = basePool.filter((p) => p.level === playerLevel);
    levelMatched =
      exactAll.length > 0
        ? exactAll
        : basePool.filter((p) => Math.abs(p.level - playerLevel) === 1);
  }

  // 4. If DB has zero players within ±1 league (e.g., high league with no high-level mocks),
  // synthesize a fair same-league battle challenger so players NEVER match distant leagues.
  if (levelMatched.length === 0) {
    const synthesized = buildLeagueMatchedBattleChallengers(playerLevel, excludeOpponentId);
    const sameLeagueSynth = synthesized.filter((p) => p.level === playerLevel);
    levelMatched = sameLeagueSynth.length > 0 ? sameLeagueSynth : synthesized;
  }

  const chosenIndex = Math.min(
    levelMatched.length - 1,
    Math.floor(randomFn() * levelMatched.length)
  );
  const chosenRecord =
    levelMatched[chosenIndex] || buildLeagueMatchedBattleChallengers(playerLevel)[0];

  // Pick opponent's RPS strategy: ~45% same strategy (to trigger exciting Round-1 Draw Skill Tiebreaker),
  // ~32% strategy that player beats, ~23% strategy that beats player
  const strategyRoll = randomFn();
  const beatsMap: Record<RpsStrategy, RpsStrategy> = {
    rock: 'scissors',
    scissors: 'paper',
    paper: 'rock',
  };
  const losesMap: Record<RpsStrategy, RpsStrategy> = {
    rock: 'paper',
    scissors: 'rock',
    paper: 'scissors',
  };

  let opponentStrategy: RpsStrategy = playerStrategy;
  if (strategyRoll < 0.45) {
    opponentStrategy = playerStrategy;
  } else if (strategyRoll < 0.78) {
    opponentStrategy = beatsMap[playerStrategy];
  } else {
    opponentStrategy = losesMap[playerStrategy];
  }

  // Scale opponent's 5 skill pillars closely around the level/player skills
  const skillDelta = randomFn() < 0.72 ? -1 : 1;
  const oppNegotiation = Math.max(1, playerSkills.negotiation + skillDelta);
  const oppEthics = Math.max(1, playerSkills.ethicsRisk + (skillDelta < 0 ? 0 : 1));
  const oppStrategy = Math.max(1, playerSkills.strategy + skillDelta);
  const oppLeadership = Math.max(1, playerSkills.leadership + (skillDelta < 0 ? -1 : 0));
  const oppIntelligence = Math.max(1, playerSkills.intelligence + skillDelta);
  const oppTotal =
    oppNegotiation + oppEthics + oppStrategy + oppLeadership + oppIntelligence;

  const opponentSkills: NegotiationSkillBreakdown = {
    negotiation: oppNegotiation,
    ethicsRisk: oppEthics,
    strategy: oppStrategy,
    leadership: oppLeadership,
    intelligence: oppIntelligence,
    totalCardLevels: oppTotal,
    experience: Math.max(10, playerSkills.experience + skillDelta * 15),
  };

  return {
    id: chosenRecord.id,
    nameFa: chosenRecord.nameFa,
    handle: chosenRecord.handle,
    level: chosenRecord.level,
    avatarSrc: chosenRecord.avatarSrc,
    strategy: opponentStrategy,
    skills: opponentSkills,
    matchSource: 'database_random',
    wins: chosenRecord.wins,
    xp: chosenRecord.xp,
  };
}
