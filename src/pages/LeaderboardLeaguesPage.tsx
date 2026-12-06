import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS, LevelSpec, SKINS_CATALOG } from '../shared/config/gameData';
import {
  FramedAvatarBox,
  getAvatarFrameById,
  getDeterministicRivalFrame,
} from '../shared/config/avatarFramesCatalog';
import { calculateRebirthMultiplier } from '../shared/lib/economyEngine';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getSubPageTranslation } from '../shared/i18n/pageTranslations';
import { formatXEmpireNumber, GoldCoinIcon } from '../widgets/HeaderStatsWidget';

interface LeagueMeta {
  level: number;
  rangeLabel: string;
  population: number;
  minPph: number;
  maxPph: number;
  top1Pph: number;
  minCoins: number;
  maxCoins: number;
  top1Coins: number;
  story_fa: string;
  story_en: string;
}

const MAX_STARTER_MOCK_LEVEL = 3;
const STARTER_MOCK_COUNTS: Record<number, number> = {
  1: 25,
  2: 15,
  3: 8,
};

const LEAGUE_METADATA: Record<number, LeagueMeta> = {
  1: {
    level: 1,
    rangeLabel: '0 - 1.5M',
    population: 25,
    minPph: 50,
    maxPph: 6500,
    top1Pph: 6850,
    minCoins: 0,
    maxCoins: 1500000,
    top1Coins: 1495000,
    story_fa:
      'ایستگاه ۱ (صفر مطلق): در اتاق زیرزمین با حساب آزمایشی (Demo) شروع کرده‌ای و بدون سرمایه اولیه، شبانه‌روز کندل‌خوانی و حمایت و مقاومت تمرین می‌کنی.',
    story_en:
      'Station 1 (Absolute Zero): Practicing candlestick structure and support/resistance on a Demo account in a quiet basement room.',
  },
  2: {
    level: 2,
    rangeLabel: '1.5M - 15M',
    population: 15,
    minPph: 6500,
    maxPph: 30000,
    top1Pph: 32400,
    minCoins: 1500000,
    maxCoins: 15000000,
    top1Coins: 14950000,
    story_fa:
      'ایستگاه ۲ (۱۰٪ مسیر): اولین تجربه تلخ کال‌مارجین به خاطر طمع را پشت سر گذاشتی؛ شال رزم بستی و قسم خوردی هرگز بدون حد ضرر (Stop-Loss) وارد معامله نشوی.',
    story_en:
      'Station 2 (10%): Survived your first painful margin call and forged iron discipline with strict Stop-Loss rules.',
  },
  3: {
    level: 3,
    rangeLabel: '15M - 110M',
    population: 8,
    minPph: 30000,
    maxPph: 140000,
    top1Pph: 148200,
    minCoins: 15000000,
    maxCoins: 110000000,
    top1Coins: 109400000,
    story_fa:
      'ایستگاه ۳ (۲۰٪ مسیر): تک‌تک معاملاتت را در ژورنال معاملاتی ثبت می‌کنی و با رعایت دراودان روزانه، اولین چالش پراپ‌فرم خودت را با موفقیت پاس می‌کنی.',
    story_en:
      'Station 3 (20%): Journaling every trade with precision and passing your first funded prop-firm evaluation.',
  },
  4: {
    level: 4,
    rangeLabel: '110M - 800M',
    population: 0,
    minPph: 140000,
    maxPph: 650000,
    top1Pph: 685000,
    minCoins: 110000000,
    maxCoins: 800000000,
    top1Coins: 798000000,
    story_fa:
      'ایستگاه ۴ (۳۵٪ مسیر): نوسانات بازگشایی سشن نیویورک را شکار کردی و اولین سکه طلای برداشت سود واقعی‌ات (Payout) را با افتخار در دست گرفتی.',
    story_en:
      'Station 4 (35%): Scalping the New York session open and holding your very first real gold payout coin.',
  },
  5: {
    level: 5,
    rangeLabel: '800M - 6B',
    population: 0,
    minPph: 650000,
    maxPph: 3200000,
    top1Pph: 3420000,
    minCoins: 800000000,
    maxCoins: 6000000000,
    top1Coins: 5990000000,
    story_fa:
      'ایستگاه ۵ (۵۰٪ مسیر): با قانون طلایی ۱٪ ریسک در هر ترید به سود مستمر ماهانه رسیدی و در دفتر شیشه‌ای وال‌استریت، تریدر تمام‌وقت شده‌ای.',
    story_en:
      'Station 5 (50%): Achieving full-time financial independence with 1% institutional risk management.',
  },
  6: {
    level: 6,
    rangeLabel: '6B - 48B',
    population: 0,
    minPph: 3200000,
    maxPph: 16000000,
    top1Pph: 17200000,
    minCoins: 6000000000,
    maxCoins: 48000000000,
    top1Coins: 47950000000,
    story_fa:
      'ایستگاه ۶ (۶۵٪ مسیر): از تریدر فردی به مدیر میز پراپ و صندوق سرمایه‌گذاری در وال‌استریت ارتقا یافتی و سرمایه‌های میلیون دلاری را مدیریت می‌کنی.',
    story_en:
      'Station 6 (65%): Managing a multi-million-dollar Wall Street prop trading desk and investment fund.',
  },
  7: {
    level: 7,
    rangeLabel: '48B - 420B',
    population: 0,
    minPph: 16000000,
    maxPph: 85000000,
    top1Pph: 91400000,
    minCoins: 48000000000,
    maxCoins: 420000000000,
    top1Coins: 419500000000,
    story_fa:
      'ایستگاه ۷ (۸۰٪ مسیر): ردپای نقدینگی بانک‌های مرکزی و پول هوشمند (Smart Money) را می‌خوانی و قبل از حرکت اصلی بازار در نقاط استاپ‌هانت وارد می‌شوی.',
    story_en:
      'Station 7 (80%): Hunting institutional liquidity and central bank orderflow before major market moves.',
  },
  8: {
    level: 8,
    rangeLabel: '420B - 4.5T',
    population: 0,
    minPph: 85000000,
    maxPph: 500000000,
    top1Pph: 545000000,
    minCoins: 420000000000,
    maxCoins: 4500000000000,
    top1Coins: 4495000000000,
    story_fa:
      'ایستگاه ۸ (۹۰٪ مسیر): به نهنگ بازار و رئیس هج‌فاند جهانی تبدیل شده‌ای؛ دیگر دنبال روند نمی‌دوی بلکه سفارشات سنگین تو جهت کندل‌های هفتگی را می‌سازد.',
    story_en:
      'Station 8 (90%): Market Whale and Global Hedge Fund Boss whose institutional orders shape weekly candles.',
  },
  9: {
    level: 9,
    rangeLabel: '4.5T - 50T',
    population: 0,
    minPph: 500000000,
    maxPph: 5000000000,
    top1Pph: 5400000000,
    minCoins: 4500000000000,
    maxCoins: 50000000000000,
    top1Coins: 49950000000000,
    story_fa:
      'ایستگاه ۹ (۹۵٪ مسیر): صرافی جهانی و زیرساخت مارکت‌میکینگ خودت را تاسیس کرده‌ای و در هر ثانیه از کارمزد میلیون‌ها تراکنش شبکه گرام سود می‌گیری.',
    story_en:
      'Station 9 (95%): Founder of a Global Exchange and Senior Market Maker powering the GRAM liquidity network.',
  },
  10: {
    level: 10,
    rangeLabel: '50T+',
    population: 0,
    minPph: 5000000000,
    maxPph: 128500000000,
    top1Pph: 128500000000,
    minCoins: 50000000000000,
    maxCoins: 500000000000000,
    top1Coins: 414900000000000,
    story_fa:
      'ایستگاه ۱۰ (۱۰۰ مطلق): اوج نهایی یک تریدر خودساخته! از زیرزمین و حساب دمو به تالار سلطنتی امپراتوری اقتصاد جهانی و تاج طلایی سلطان گرام رسیده‌ای.',
    story_en:
      'Station 10 (Absolute 100): From a basement demo account to the crowned Sovereign Emperor of the Global Economy and GRAM.',
  },
};

const GLOBAL_PLAYER_NAMES: string[] = [
  '@lovely_thin_socks نفر دوم شو',
  'Павло Понич',
  'Xurshid Toshpulatov',
  'Amir_GodRat 👑',
  '@mahdi_sniper',
  'Алексей Волков',
  'Reza_WallStreet',
  'Sardorbek_UZ',
  'Satoshi_Rat',
  'Nima_SmartMoney',
  'Дмитрий К.',
  'Kourosh_Whale',
  'Farhad_24K',
  'Mehran_Alpha',
  'Олег Трейдер',
  'Behzad_SewerKing',
  'Javohir_Tashkent',
  'Sina_PriceAction',
  'Yasin_CryptoRat',
  'Arjun_CryptoWhale',
  'Kerem_Istanbul',
  'Milad_Syndicate',
  'Pouya_Orderflow',
  'Сергей М.',
  'Arash_GoldenRat',
  'Hossein_Vault',
  'Babak_Chartist',
  'تاجر زیرزمین',
  'شکارچی نهنگ',
  'سلطان پنیر',
];

const AVATAR_BG_TINTS: string[] = [
  'from-[#3B4A6B] to-[#1E293B]',
  'from-[#F59E0B] to-[#B45309]',
  'from-[#EC4899] to-[#9D174D]',
  'from-[#10B981] to-[#047857]',
  'from-[#6366F1] to-[#3730A3]',
  'from-[#06B6D4] to-[#0E7490]',
];

export interface LeaderboardEntry {
  rank: number;
  name: string;
  pph: number;
  coins: number;
  avatarUrl: string;
  bgTint: string;
  frameId: string;
  isCurrentUser?: boolean;
  syndicateName?: string;
}

function generateDeterministicPlayer(
  level: number,
  rank: number,
  meta: LeagueMeta,
  spec: LevelSpec
): LeaderboardEntry {
  const seed = level * 1000003 + rank * 9176;
  const nameIdx = (seed + rank * 7) % GLOBAL_PLAYER_NAMES.length;
  const baseName = GLOBAL_PLAYER_NAMES[nameIdx];
  const suffix = rank <= 30 ? '' : `_${((seed * 13) % 8999) + 1000}`;

  const pop = Math.max(100, meta.population);
  const normalizedRank = Math.max(0, Math.min(1, (rank - 1) / pop));
  const topCurve =
    rank <= 100
      ? 1 - ((rank - 1) / 100) * 0.32 - (seed % 17) * 0.0008
      : Math.pow(1 - normalizedRank, 1.45) * 0.68;

  const pph = Math.max(
    meta.minPph,
    Math.floor(meta.minPph + (meta.top1Pph - meta.minPph) * Math.max(0.01, topCurve))
  );
  const coins = Math.max(
    meta.minCoins + 120,
    Math.floor(meta.minCoins + (meta.top1Coins - meta.minCoins) * Math.max(0.01, topCurve))
  );

  const avatarPool = [
    spec.ratImage,
    SKINS_CATALOG[(seed + rank) % SKINS_CATALOG.length]?.cutoutImage || spec.ratImage,
  ];
  const rawAvatarUrl = avatarPool[rank % avatarPool.length];
  const avatarUrl = rawAvatarUrl.startsWith('/assets/mice/')
    ? `${rawAvatarUrl.split('?')[0]}?v=75`
    : rawAvatarUrl;
  const bgTint = AVATAR_BG_TINTS[(rank + level) % AVATAR_BG_TINTS.length];
  const rivalFrame = getDeterministicRivalFrame(level, rank);

  const syndicates = [
    'جامعه وال‌استریت',
    'نگهبانان خزانه',
    'گرگ‌های زیرزمین',
    'امپراتوری طلایی',
    'شکارچیان نهنگ',
  ];

  return {
    rank,
    name: `${baseName}${suffix}`,
    pph,
    coins,
    avatarUrl,
    bgTint,
    frameId: rivalFrame.id,
    syndicateName: syndicates[(seed + rank) % syndicates.length],
  };
}

export const LeaderboardLeaguesPage: React.FC = () => {
  const {
    telegramId,
    telegramDisplayName,
    username,
    characterLevel,
    balanceCheese,
    profitPerHour,
    rebirthCount,
    customLevelVisuals,
    equippedSkin,
    equippedFrame,
    setTab,
    lang,
  } = useGameStore();

  const subT = getSubPageTranslation(lang);
  const rebirthMult = calculateRebirthMultiplier(rebirthCount);
  const effectivePph = Math.round(profitPerHour * rebirthMult);

  const [selectedLevel, setSelectedLevel] = useState<number>(characterLevel);
  const [rankingMode, setRankingMode] = useState<'pph' | 'coins'>('pph');
  const [visibleTopCount, setVisibleTopCount] = useState<number>(15);
  const [viewSection, setViewSection] = useState<'top' | 'me'>('top');
  const [inspectedPlayer, setInspectedPlayer] = useState<LeaderboardEntry | null>(null);
  const [serverLeaderboardEntries, setServerLeaderboardEntries] = useState<
    Array<{
      id: string;
      telegramId: number;
      name: string;
      handle: string;
      level: number;
      pph: number;
      coins: number;
      avatarUrl: string;
      isRealSyncedUser?: boolean;
    }>
  >([]);

  useEffect(() => {
    fetch(`/api/users/leaderboard?level=${selectedLevel}&mode=${rankingMode}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.entries)) {
          setServerLeaderboardEntries(data.entries);
        }
      })
      .catch(() => {});
  }, [selectedLevel, rankingMode, characterLevel, effectivePph, balanceCheese]);

  const touchStartXRef = useRef<number | null>(null);

  const selectedSpec = useMemo(() => {
    const base = LEVEL_SPECS.find((s) => s.level === selectedLevel) || LEVEL_SPECS[0];
    const custom = customLevelVisuals?.[selectedLevel];
    return {
      ...base,
      bgImage: custom?.bgImage || base.bgImage,
      ratImage: custom?.ratImage || base.ratImage,
    };
  }, [selectedLevel, customLevelVisuals]);

  const selectedMeta = useMemo(
    () => LEAGUE_METADATA[selectedLevel] || LEAGUE_METADATA[1],
    [selectedLevel]
  );

  const activeSkinSpec = useMemo(
    () => SKINS_CATALOG.find((s) => s.id === equippedSkin),
    [equippedSkin]
  );
  const rawUserAvatarSrc =
    equippedSkin && equippedSkin !== 'default_rat' && activeSkinSpec
      ? activeSkinSpec.cutoutImage
      : selectedSpec.ratImage;
  const userAvatarSrc = rawUserAvatarSrc.startsWith('/assets/mice/')
    ? `${rawUserAvatarSrc.split('?')[0]}?v=75`
    : rawUserAvatarSrc;
  const currentPlayerDisplayLabel =
    telegramDisplayName ||
    username ||
    (lang === 'fa' ? 'شما (رئیس لانه)' : 'You');

  // Build authentic league table for any target level:
  // - Levels 1..3: Real synced players + modest starter mocks (25 / 15 / 8) so Day-1 players have friendly early competition.
  // - Levels 4..10: ZERO mock players! Strictly real synced players (+ current player if in that league).
  const buildLeagueRankingList = (targetLevel: number): LeaderboardEntry[] => {
    const meta = LEAGUE_METADATA[targetLevel] || LEAGUE_METADATA[1];
    const spec = LEVEL_SPECS.find((s) => s.level === targetLevel) || LEVEL_SPECS[0];
    const rows: LeaderboardEntry[] = [];

    // 1. Add real synced players from backend SQLite (excluding current user to prevent duplicates)
    const syncedForLevel = serverLeaderboardEntries.filter(
      (s) =>
        s.level === targetLevel &&
        s.isRealSyncedUser !== false &&
        Number(s.telegramId || 0) !== Number(telegramId || -1)
    );
    syncedForLevel.forEach((s, idx) => {
      const avatarSrc = (s.avatarUrl || spec.ratImage).startsWith('/assets/mice/')
        ? `${(s.avatarUrl || spec.ratImage).split('?')[0]}?v=75`
        : s.avatarUrl || spec.ratImage;
      rows.push({
        rank: idx + 1,
        name: s.name || s.handle || (lang === 'fa' ? 'تریدر کلونی' : 'Colony Trader'),
        pph: Math.max(0, Number(s.pph || 0)),
        coins: Math.max(0, Number(s.coins || 0)),
        avatarUrl: avatarSrc,
        bgTint: AVATAR_BG_TINTS[(idx + targetLevel) % AVATAR_BG_TINTS.length],
        frameId: getDeterministicRivalFrame(targetLevel, idx + 1).id,
        syndicateName: lang === 'fa' ? 'بازیکن واقعی کلونی' : 'Verified Colony Player',
      });
    });

    // 2. Add starter deterministic rivals ONLY in low leagues (Lv.1..3)
    if (targetLevel <= MAX_STARTER_MOCK_LEVEL) {
      const mockCount = STARTER_MOCK_COUNTS[targetLevel] || 0;
      const existingNames = new Set(rows.map((r) => r.name.toLowerCase()));
      for (let r = 1; r <= mockCount; r++) {
        const det = generateDeterministicPlayer(targetLevel, r, meta, spec);
        if (!existingNames.has(det.name.toLowerCase())) {
          rows.push(det);
        }
      }
    }

    // 3. Always include current user if they belong to targetLevel
    if (characterLevel === targetLevel) {
      rows.push({
        rank: 1,
        name: currentPlayerDisplayLabel,
        pph: effectivePph,
        coins: balanceCheese,
        avatarUrl: userAvatarSrc,
        bgTint: 'from-amber-400 to-amber-600',
        frameId: equippedFrame || 'frame_basic_starter_bronze',
        isCurrentUser: true,
        syndicateName: lang === 'fa' ? 'فرماندهی زیرزمین شما' : 'Your Empire Vault',
      });
    }

    // 4. Sort cleanly by chosen metric & assign true sequential rank
    rows.sort((a, b) => {
      const primary = rankingMode === 'pph' ? b.pph - a.pph : b.coins - a.coins;
      if (primary !== 0) return primary;
      return b.pph - a.pph;
    });

    return rows.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));
  };

  const fullSelectedLeagueEntries = useMemo(
    () => buildLeagueRankingList(selectedLevel),
    [
      selectedLevel,
      characterLevel,
      effectivePph,
      balanceCheese,
      userAvatarSrc,
      equippedFrame,
      serverLeaderboardEntries,
      rankingMode,
      telegramId,
      currentPlayerDisplayLabel,
      lang,
    ]
  );

  const fullMyLeagueEntries = useMemo(
    () =>
      selectedLevel === characterLevel
        ? fullSelectedLeagueEntries
        : buildLeagueRankingList(characterLevel),
    [
      selectedLevel,
      characterLevel,
      fullSelectedLeagueEntries,
      effectivePph,
      balanceCheese,
      userAvatarSrc,
      equippedFrame,
      serverLeaderboardEntries,
      rankingMode,
      telegramId,
      currentPlayerDisplayLabel,
      lang,
    ]
  );

  const userCalculatedRank = useMemo(() => {
    const found = fullMyLeagueEntries.find((e) => e.isCurrentUser);
    return found ? found.rank : 1;
  }, [fullMyLeagueEntries]);

  const topEntries = useMemo(
    () => fullSelectedLeagueEntries.slice(0, visibleTopCount),
    [fullSelectedLeagueEntries, visibleTopCount]
  );

  const userNeighborhoodEntries = useMemo(() => {
    const myIdx = fullMyLeagueEntries.findIndex((e) => e.isCurrentUser);
    if (myIdx < 0) return fullMyLeagueEntries.slice(0, 5);
    const start = Math.max(0, myIdx - 2);
    const end = Math.min(fullMyLeagueEntries.length, myIdx + 4);
    return fullMyLeagueEntries.slice(start, end);
  }, [fullMyLeagueEntries]);

  const selectedLeagueTotalCount = fullSelectedLeagueEntries.length;

  const rivalJustAbove = useMemo(() => {
    return userNeighborhoodEntries.find((e) => e.rank === userCalculatedRank - 1) || null;
  }, [userNeighborhoodEntries, userCalculatedRank]);

  const handlePrevLevel = () => {
    setSelectedLevel((prev) => (prev > 1 ? prev - 1 : LEVEL_SPECS.length));
    setViewSection('top');
    setVisibleTopCount(15);
  };

  const handleNextLevel = () => {
    setSelectedLevel((prev) => (prev < LEVEL_SPECS.length ? prev + 1 : 1));
    setViewSection('top');
    setVisibleTopCount(15);
  };

  const handleToggleMyRankView = () => {
    if (viewSection === 'me') {
      setViewSection('top');
    } else {
      setSelectedLevel(characterLevel);
      setViewSection('me');
    }
  };

  return (
    <div
      data-testid="rating-leaderboard-page"
      dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(deltaX) > 55) {
          if (deltaX > 0) handleNextLevel();
          else handlePrevLevel();
        }
      }}
      className="relative min-h-[calc(100vh-80px)] w-full overflow-x-hidden select-none pb-24"
    >
      {/* LAYER 1: FULL-BLEED LEVEL BACKGROUND IMAGE */}
      <div className="fixed inset-0 max-w-md mx-auto pointer-events-none z-0 overflow-hidden bg-[#0E1729]">
        <img
          key={selectedSpec.bgImage}
          src={selectedSpec.bgImage}
          alt={selectedSpec.title_fa}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center transition-all duration-500 brightness-[0.88] contrast-[1.05]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(10, 16, 29, 0.35) 0%, rgba(13, 21, 38, 0.08) 32%, rgba(15, 23, 42, 0.45) 58%, rgba(15, 23, 42, 0.88) 86%, rgba(15, 23, 42, 0.96) 100%)',
          }}
        />
      </div>

      {/* LAYER 2: FOREGROUND STAGE & LEADERBOARD */}
      <div className="relative z-10 pt-[68px] px-3.5 flex flex-col items-center">
        {/* HERO CHARACTER STAGE WITH LEFT/RIGHT LEVEL ARROWS */}
        <div className="relative w-full h-[188px] sm:h-[205px] flex items-center justify-center">
          <button
            type="button"
            data-testid="rating-next-level"
            aria-label="Next Level"
            onClick={handleNextLevel}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-transparent hover:bg-black/25 flex items-center justify-center text-white/90 active:scale-90 transition drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
              <path
                d="M9 5L16 12L9 19"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            className="absolute w-[135px] h-[135px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(251, 191, 36, 0.32) 0%, rgba(56, 189, 248, 0.14) 52%, rgba(0,0,0,0) 74%)',
              filter: 'blur(12px)',
            }}
          />

          <img
            key={selectedSpec.ratImage}
            data-testid="rating-hero-character"
            src={
              selectedSpec.ratImage.startsWith('/assets/mice/')
                ? `${selectedSpec.ratImage.split('?')[0]}?v=75`
                : selectedSpec.ratImage
            }
            alt={selectedSpec.title_fa}
            loading="eager"
            decoding="sync"
            referrerPolicy="no-referrer"
            className="relative z-10 h-[178px] sm:h-[195px] w-auto object-contain pointer-events-none transition-all duration-300"
            style={{
              filter:
                'drop-shadow(0 0 8px rgba(253, 224, 71, 0.4)) drop-shadow(0 12px 20px rgba(0, 0, 0, 0.85))',
            }}
          />

          <button
            type="button"
            data-testid="rating-prev-level"
            aria-label="Prev Level"
            onClick={handlePrevLevel}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-transparent hover:bg-black/25 flex items-center justify-center text-white/90 active:scale-90 transition drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
              <path
                d="M15 5L8 12L15 19"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <h1
          data-testid="rating-level-title"
          className="text-[21px] sm:text-[23px] font-black text-white text-center leading-tight tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]"
        >
          {lang === 'fa'
            ? `سطح ${selectedSpec.level} ${selectedSpec.title_fa}`
            : `Lv.${selectedSpec.level} ${selectedSpec.title_en}`}
        </h1>

        <div
          dir="ltr"
          data-testid="rating-level-range"
          className="mt-0.5 text-[13px] font-extrabold text-white/90 font-mono-num tracking-wide drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
        >
          {selectedMeta.rangeLabel}
        </div>

        <div
          data-testid="rating-story-box"
          className="mt-2 w-full rounded-2xl bg-black/55 backdrop-blur-md px-4 py-2.5 text-center shadow-[0_6px_22px_rgba(0,0,0,0.5)]"
        >
          <p className="text-[12.5px] font-medium text-white/95 leading-relaxed">
            {lang === 'fa' ? selectedMeta.story_fa : selectedMeta.story_en}
          </p>
        </div>

        <div className="mt-2.5 mb-2 w-full text-center">
          <button
            type="button"
            data-testid="rating-criteria-subtitle"
            onClick={() => setRankingMode((m) => (m === 'pph' ? 'coins' : 'pph'))}
            className="text-[13.5px] font-bold text-white/95 whitespace-nowrap drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] hover:text-amber-200 transition"
          >
            {rankingMode === 'pph'
              ? subT.leaderboard_rank_by_pph
              : subT.leaderboard_rank_by_coins}
          </button>
        </div>

        {/* LEADERBOARD LIST CONTAINER */}
        <div className="w-full rounded-[16px] bg-[#2D3954]/92 backdrop-blur-md border border-white/10 overflow-hidden shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
          {viewSection === 'top' ? (
            <>
              {topEntries.length === 0 ? (
                <div
                  data-testid="leaderboard-empty-high-league"
                  className="px-5 py-8 text-center space-y-3 bg-gradient-to-b from-[#25324D] to-[#1A243A]"
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-3xl shadow-[0_0_24px_rgba(251,191,36,0.2)]">
                    👑
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-[15px] font-black text-amber-200">
                      {lang === 'fa'
                        ? `تخت سلطنت سطح ${selectedLevel} هنوز خالی است!`
                        : `The Level ${selectedLevel} Throne Is Still Unclaimed!`}
                    </h3>
                    <p className="text-[12px] text-slate-300 leading-relaxed max-w-xs mx-auto">
                      {lang === 'fa'
                        ? 'هیچ بازیکن جعلی در لیگ‌های بالا وجود ندارد؛ فقط تریدرهای واقعی که به این سطح صعود کنند اینجا ثبت می‌شوند. اولین قهرمان این لیگ باش!'
                        : 'Zero fake players exist in high leagues — only real traders who climb here appear on this board. Be the first legend!'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('improve')}
                    className="mt-1 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#FFCC4D] to-[#F59E0B] text-slate-950 font-black text-[12.5px] shadow-md active:scale-95 transition"
                  >
                    {lang === 'fa' ? '🚀 ارتقای کارت‌ها برای فتح این لیگ' : '🚀 Upgrade Cards to Claim This League'}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.08]">
                  {topEntries.map((entry) => {
                    const metricValue = rankingMode === 'pph' ? entry.pph : entry.coins;
                    const frameSpec = getAvatarFrameById(entry.frameId);
                    return (
                      <button
                        key={`top-${entry.rank}-${entry.name}`}
                        type="button"
                        data-testid={`leaderboard-row-${entry.rank}`}
                        onClick={() => setInspectedPlayer(entry)}
                        className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start transition ${
                          entry.isCurrentUser
                            ? 'bg-gradient-to-l from-amber-500/25 via-amber-500/15 to-transparent border-y border-amber-400/50'
                            : 'hover:bg-white/[0.04] active:bg-white/[0.08]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            dir="ltr"
                            className="w-5 text-center font-mono-num text-[13.5px] font-bold text-white/95 shrink-0"
                          >
                            {entry.rank}
                          </span>

                          <FramedAvatarBox
                            frameId={entry.frameId}
                            avatarSrc={entry.avatarUrl}
                            alt={entry.name}
                            sizePx={44}
                            roundedClassName="rounded-[12px]"
                            bgClassName={`bg-gradient-to-b ${entry.bgTint}`}
                          />

                          <div className="min-w-0 text-start">
                            <div
                              dir="auto"
                              className={`text-[13.5px] font-bold truncate max-w-[165px] sm:max-w-[195px] ${
                                entry.isCurrentUser ? 'text-amber-300 font-black' : 'text-white'
                              }`}
                            >
                              {entry.name}
                            </div>
                            <div className="flex items-center gap-1 mt-0.5">
                              <span
                                className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded ${
                                  frameSpec.tier === 'epic'
                                    ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                                    : frameSpec.tier === 'premium'
                                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                                    : 'bg-sky-500/15 text-sky-200 border border-sky-400/25'
                                }`}
                              >
                                {lang === 'fa' ? frameSpec.title_fa : frameSpec.title_en}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div dir="ltr" className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[14px] font-extrabold text-white font-mono-num tracking-tight">
                            {formatXEmpireNumber(metricValue)}
                          </span>
                          <GoldCoinIcon
                            className="w-[20px] h-[20px]"
                            withUpArrow={rankingMode === 'pph'}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {visibleTopCount < selectedLeagueTotalCount && (
                <div className="p-2.5 bg-[#232D43] border-t border-white/[0.08] text-center">
                  <button
                    type="button"
                    data-testid="leaderboard-load-more"
                    onClick={() =>
                      setVisibleTopCount((prev) => Math.min(selectedLeagueTotalCount, prev + 20))
                    }
                    className="w-full py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] active:scale-[0.99] text-[12px] font-bold text-slate-200 transition"
                  >
                    {subT.leaderboard_load_more_btn} (
                    {Math.min(selectedLeagueTotalCount, visibleTopCount + 20)})
                  </button>
                </div>
              )}
            </>
          ) : (
            <div data-testid="user-neighborhood-section">
              <div className="bg-[#212B40] px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between text-[11.5px] text-slate-200">
                <span className="font-mono-num text-amber-300 font-bold">
                  {fullMyLeagueEntries.length.toLocaleString('en-US')}{' '}
                  {lang === 'fa' ? 'نفر در لیگ شما' : 'in your league'}
                </span>
                <button
                  type="button"
                  onClick={() => setViewSection('top')}
                  className="text-sky-300 font-bold text-[11px]"
                >
                  {subT.leaderboard_show_top_btn} ↩
                </button>
              </div>

              <div className="divide-y divide-white/[0.08]">
                {userNeighborhoodEntries.map((entry) => {
                  const metricValue = rankingMode === 'pph' ? entry.pph : entry.coins;
                  const frameSpec = getAvatarFrameById(entry.frameId);
                  return (
                    <button
                      key={`near-${entry.rank}`}
                      type="button"
                      data-testid={
                        entry.isCurrentUser
                          ? 'leaderboard-my-row'
                          : `leaderboard-near-row-${entry.rank}`
                      }
                      onClick={() => setInspectedPlayer(entry)}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start transition ${
                        entry.isCurrentUser
                          ? 'bg-gradient-to-l from-amber-500/30 via-amber-500/15 to-[#2D3954] border-y border-amber-400/60'
                          : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          dir="ltr"
                          className={`min-w-[68px] text-end font-mono-num text-[12px] font-black shrink-0 ${
                            entry.isCurrentUser ? 'text-amber-300' : 'text-slate-300'
                          }`}
                        >
                          #{entry.rank.toLocaleString('en-US')}
                        </span>

                        <FramedAvatarBox
                          frameId={entry.frameId}
                          avatarSrc={entry.avatarUrl}
                          alt={entry.name}
                          sizePx={42}
                          roundedClassName="rounded-[12px]"
                          bgClassName={`bg-gradient-to-b ${entry.bgTint}`}
                        />

                        <div className="min-w-0 text-start">
                          <div
                            className={`text-[13px] truncate max-w-[130px] sm:max-w-[160px] ${
                              entry.isCurrentUser
                                ? 'text-amber-300 font-black'
                                : 'text-white font-bold'
                            }`}
                          >
                            {entry.name}
                          </div>
                          <div className="text-[10px] text-amber-200/90 font-bold truncate">
                            {lang === 'fa' ? frameSpec.title_fa : frameSpec.title_en}
                          </div>
                          {entry.isCurrentUser && rivalJustAbove && (
                            <div className="text-[10px] text-emerald-300 font-semibold truncate">
                              +
                              {formatXEmpireNumber(
                                Math.max(
                                  1,
                                  rankingMode === 'pph'
                                    ? rivalJustAbove.pph - effectivePph
                                    : rivalJustAbove.coins - balanceCheese
                                )
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div dir="ltr" className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[13.5px] font-extrabold font-mono-num tracking-tight ${
                            entry.isCurrentUser ? 'text-amber-300' : 'text-white'
                          }`}
                        >
                          {formatXEmpireNumber(metricValue)}
                        </span>
                        <GoldCoinIcon
                          className="w-[19px] h-[19px]"
                          withUpArrow={rankingMode === 'pph'}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 bg-[#1F283D] border-t border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  data-testid="rating-boost-pph-cta"
                  onClick={() => setTab('improve')}
                  className="w-full px-3.5 py-2 rounded-xl bg-gradient-to-b from-[#FFCC4D] to-[#F59E0B] text-slate-950 font-black text-[11.5px] whitespace-nowrap shrink-0 active:scale-95 transition shadow-md"
                >
                  {subT.leaderboard_upgrade_cards_cta}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* COMPACT STICKY USER RANK BAR DOCKED ABOVE BOTTOM NAV */}
      <div
        data-testid="sticky-my-rank-bar"
        className="fixed bottom-[64px] left-0 right-0 max-w-md mx-auto px-3.5 z-30 pointer-events-none"
      >
        <div className="pointer-events-auto rounded-2xl bg-[#1C263B]/95 backdrop-blur-xl border border-amber-400/45 px-3 py-2 shadow-[0_-6px_25px_rgba(0,0,0,0.8)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <FramedAvatarBox
              frameId={equippedFrame || 'frame_basic_starter_bronze'}
              avatarSrc={userAvatarSrc}
              alt="You"
              sizePx={38}
              roundedClassName="rounded-[11px]"
              bgClassName="bg-gradient-to-b from-amber-400 to-amber-600"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-300 leading-tight">
                {subT.leaderboard_my_rank_label} {characterLevel}:
              </div>
              <div
                dir="ltr"
                data-testid="sticky-user-rank-number"
                className="text-[13.5px] font-black text-amber-300 font-mono-num leading-tight text-start"
              >
                #{userCalculatedRank.toLocaleString('en-US')}
              </div>
            </div>
          </div>

          <button
            type="button"
            data-testid="sticky-jump-to-me-btn"
            onClick={handleToggleMyRankView}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-b from-[#FFCC4D] to-[#F59E0B] text-slate-950 font-black text-[11.5px] whitespace-nowrap shrink-0 active:scale-95 transition shadow"
          >
            {viewSection === 'me'
              ? subT.leaderboard_show_top_btn
              : subT.leaderboard_show_my_rank_btn}
          </button>
        </div>
      </div>

      {/* PLAYER INSPECTOR & COMPARISON SHEET */}
      {inspectedPlayer && (
        <div
          data-testid="player-inspector-modal"
          onClick={() => setInspectedPlayer(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center select-none"
        >
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] bg-[#242F46] border-t border-white/15 p-5 space-y-4 shadow-[0_-14px_45px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <FramedAvatarBox
                  frameId={inspectedPlayer.frameId}
                  avatarSrc={inspectedPlayer.avatarUrl}
                  alt={inspectedPlayer.name}
                  sizePx={58}
                  roundedClassName="rounded-[16px]"
                  bgClassName={`bg-gradient-to-b ${inspectedPlayer.bgTint}`}
                />
                <div>
                  <div className="text-[16px] font-black text-white">
                    {inspectedPlayer.name}
                  </div>
                  <div className="text-[12px] text-[#9BA9C6]">
                    رتبه{' '}
                    <strong dir="ltr" className="text-amber-300 font-mono-num">
                      #{inspectedPlayer.rank.toLocaleString('en-US')}
                    </strong>{' '}
                    در سطح {selectedSpec.level} ({selectedSpec.title_fa})
                  </div>
                  <div className="text-[11px] font-bold text-amber-300 mt-0.5">
                    فریم فعال: {getAvatarFrameById(inspectedPlayer.frameId).title_fa}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedPlayer(null)}
                className="w-8 h-8 rounded-full bg-white/10 text-white text-xs font-bold flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-[#1A2336] border border-white/10 p-3">
                <div className="text-[11px] text-[#9BA9C6]">سکه در ساعت بازیکن</div>
                <div dir="ltr" className="mt-1 flex items-center justify-end gap-1.5">
                  <GoldCoinIcon className="w-5 h-5" withUpArrow />
                  <span className="text-[16px] font-black text-white font-mono-num">
                    +{formatXEmpireNumber(inspectedPlayer.pph)}
                  </span>
                </div>
              </div>
              <div className="rounded-2xl bg-[#1A2336] border border-white/10 p-3">
                <div className="text-[11px] text-[#9BA9C6]">کل سکه‌های خزانه</div>
                <div dir="ltr" className="mt-1 flex items-center justify-end gap-1.5">
                  <GoldCoinIcon className="w-5 h-5" />
                  <span className="text-[16px] font-black text-amber-300 font-mono-num">
                    {formatXEmpireNumber(inspectedPlayer.coins)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setInspectedPlayer(null);
                  setTab('improve');
                }}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-b from-[#FFCC4D] to-[#F59E0B] text-slate-950 font-black text-[13.5px] active:scale-95 transition"
              >
                ارتقای کارت‌ها برای سبقت
              </button>
              <button
                type="button"
                onClick={() => setInspectedPlayer(null)}
                className="px-5 py-3 rounded-2xl bg-white/10 text-white font-bold text-[13.5px] active:scale-95 transition"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
