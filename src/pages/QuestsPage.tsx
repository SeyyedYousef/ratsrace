import React, { useEffect, useMemo, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS } from '../shared/config/gameData';
import { GoldCoinIcon } from '../widgets/HeaderStatsWidget';
import {
  getQuestScheduleStatus,
  INITIAL_SPONSOR_QUESTS,
  QuestBadgeVisualType,
  QuestVerificationType,
  SponsorQuestCategory,
} from '../shared/lib/botOwnerEngine';
import {
  buildMorseQuestionFa,
  getDailyMorseCipher,
  MAX_DAILY_CHALLENGE_ATTEMPTS,
  MORSE_SESSION_DURATION_SECONDS,
} from '../shared/lib/morseCipherEngine';
import {
  MAX_VISUAL_CHART_DAILY_ATTEMPTS,
  TOTAL_VISUAL_CRYPTO_LESSONS,
  VISUAL_CHART_SCENARIOS,
  computeCandleEmaSeries,
  evaluateVisualChartPrediction,
  formatNormalizedChartPrice,
  getDayOfYear1To365,
} from '../shared/lib/visualChartChallengeEngine';
import {
  UserActivitySnapshot,
  calculateDynamicScaledReward,
  computePersonalizedQuestRewardProfile,
} from '../shared/lib/economyEngine';
import {
  getSecondsUntilNextUtcMidnight,
  getToday365CalendarEntry,
  getUtcDateKey,
  MASTER_365_CALENDAR,
} from '../shared/lib/daily365CalendarEngine';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import {
  getFullAppPack,
  getLocalizedDailyRiddle,
  getLocalizedMorseQuestion,
  getLocalizedVisualChartText,
} from '../shared/i18n/fullAppI18n';

interface Props {
  onOpenDailyStreak?: () => void;
  onOpenCandlePuzzle?: () => void;
}

interface TodoQuestItem {
  id: string;
  titleFa: string;
  descFa: string;
  rewardMultiplier: number;
  rewardMode?: 'multiplier' | 'fixed';
  fixedCoinsReward?: number;
  bonusKeys?: number;
  bonusTickets?: number;
  badgeType: QuestBadgeVisualType;
  category?: SponsorQuestCategory;
  questKind: 'riddle_modal' | 'chart_modal' | 'action_sheet' | 'morse_cipher';
  verificationType?: QuestVerificationType;
  secretCode?: string;
  externalHandle?: string;
  startDateIso?: string;
  endDateIso?: string;
  minLevelRequired?: number;
  maxCompletionsCap?: number;
  currentCompletionsCount?: number;
  isPinnedVIP?: boolean;
}

interface CompletedQuestItem {
  id: string;
  titleFa: string;
  rewardMultiplier: number;
  iconType:
    | 'friends10'
    | 'friends5'
    | 'ton_tx'
    | 'tg_channel'
    | 'pvp10'
    | 'ton_wallet'
    | 'funds3'
    | 'card_seed'
    | 'card_stoploss'
    | 'tap_upgrade'
    | 'riddle'
    | 'rebus';
}

interface DailyRiddleQuestion {
  id: string;
  questionFa: string;
  options: string[];
  correctIndex: number;
  explanationFa: string;
}

interface ChartPuzzleScenario {
  id: string;
  pair: string;
  timeframe: string;
  patternTitleFa: string;
  questionFa: string;
  correctDirection: 'up' | 'down';
  explanationFa: string;
  candles: Array<{
    open: number;
    high: number;
    low: number;
    close: number;
  }>;
  revealCandles: Array<{
    open: number;
    high: number;
    low: number;
    close: number;
  }>;
  supportLevel?: number;
  resistanceLevel?: number;
}

const DAILY_RIDDLE_QUESTIONS: DailyRiddleQuestion[] = [
  {
    id: 'r1',
    questionFa:
      'من سپری هستم که در روزهای سرخ بازار مانع از صفر شدن (لیکویید شدن) حسابت می‌شوم؛ معامله‌گران حرفه‌ای قبل از ورود به هر پوزیشن مرا روی چارت تنظیم می‌کنند تا شب‌ها راحت بخوابند. من چه ابزاری هستم؟',
    options: [
      'حد ضرر (Stop-Loss)',
      'اهرم ۱۰۰ برابر (Leverage 100x)',
      'هیجان خرید در سقف (FOMO)',
      'کارمزد شبکه (Gas Fee)',
    ],
    correctIndex: 0,
    explanationFa:
      'آفرین! حد ضرر (Stop-Loss) مهم‌ترین ابزار مدیریت ریسک است که در صورت حرکت برخلاف پیش‌بینی، معامله را با ضرر کوچک می‌بندد.',
  },
  {
    id: 'r2',
    questionFa:
      '۱۲ یا ۲۴ کلمه انگلیسی محرمانه هستم که کلید اصلی گاوصندوق دارایی‌های تو در بلاکچین محسوب می‌شوم؛ اگر مرا به کسی بدهی، تمام سرمایه‌ات را بدون نیاز به رمز عبور می‌برد. من چیستم؟',
    options: [
      'آدرس عمومی کیف پول (Public Address)',
      'عبارت بازیابی (Seed Phrase / کلید خصوصی)',
      'شناسه تراکنش (TXID)',
      'سفارش محدود (Limit Order)',
    ],
    correctIndex: 1,
    explanationFa:
      'دقیقاً! عبارت بازیابی (Seed Phrase) مالکیت کامل کیف پول شماست و هرگز نباید در اختیار هیچ سایت یا شخصی قرار بگیرد.',
  },
  {
    id: 'r3',
    questionFa:
      'وقتی نهنگ‌ها قیمت را به صورت لحظه‌ای به زیر یک سطح حمایتی مهم می‌برند تا استاپ‌لاس معامله‌گران خرد را فعال کرده و نقدینگی آن‌ها را بخرند و سپس قیمت به شدت صعود می‌کند، به این حرکت چه می‌گویند؟',
    options: [
      'استاپ هانت / جمع‌آوری نقدینگی (Liquidity Sweep)',
      'ایردراپ توکن (Token Airdrop)',
      'استیکینگ (Staking)',
      'هاوینگ بیت‌کوین (Halving)',
    ],
    correctIndex: 0,
    explanationFa:
      'عالی بود! در سبک اسمارت مانی به این حرکت شکار نقدینگی (Stop Hunt / Liquidity Sweep) یا فنر ویکوف (Spring) می‌گویند.',
  },
];

const CHART_PUZZLE_SCENARIOS: ChartPuzzleScenario[] = [
  {
    id: 'chart_bullish_double_bottom',
    pair: 'BTC / USDT',
    timeframe: 'تایم‌فریم ۴ ساعته (4H)',
    patternTitleFa: 'برخورد مجدد به حمایت کلیدی + تشکیل الگوی کف دوقلو و پین‌بار صعودی',
    questionFa:
      'با توجه به نمودار ارز دیجیتال بالا و واکنش کندل‌ها به خط حمایت، آیا قیمت پیشرفت (صعود) می‌کند یا سقوط (ریزش) می‌کند؟',
    correctDirection: 'up',
    explanationFa:
      'تحلیل دقیق! قیمت دو بار به سطح حمایت برخورد کرده و با شدوی بلند پایینی (Pin Bar) نقدینگی فروشندگان را جذب کرده است؛ بنابراین بازار آماده جهش صعودی است.',
    supportLevel: 28,
    resistanceLevel: 78,
    candles: [
      { open: 68, high: 72, low: 54, close: 56 },
      { open: 56, high: 59, low: 40, close: 42 },
      { open: 42, high: 45, low: 27, close: 31 }, // Bottom 1 on Support (28)
      { open: 31, high: 49, low: 30, close: 46 },
      { open: 46, high: 58, low: 44, close: 54 },
      { open: 54, high: 56, low: 38, close: 40 },
      { open: 40, high: 42, low: 26, close: 35 }, // Bottom 2 Pin-bar rejection on Support (28)
      { open: 35, high: 52, low: 34, close: 50 }, // Bullish engulfing confirmation
    ],
    revealCandles: [
      { open: 50, high: 68, low: 48, close: 65 },
      { open: 65, high: 84, low: 63, close: 81 },
      { open: 81, high: 93, low: 78, close: 90 },
    ],
  },
  {
    id: 'chart_bearish_rejection',
    pair: 'ETH / USDT',
    timeframe: 'تایم‌فریم ۱ ساعته (1H)',
    patternTitleFa: 'رد شدن شدید قیمت از مقاومت سنگین (S/R) + کندل پوشای نزولی (Bearish Engulfing)',
    questionFa:
      'با توجه به شدوی بلند بالایی روی خط مقاومت و کندل قرمز پرقدرت، حرکت بعدی این نمودار پیشرفت است یا سقوط؟',
    correctDirection: 'down',
    explanationFa:
      'آفرین! خریداران نتوانستند مقاومت را بشکنند و نهنگ‌ها با یک کندل پوشای نزولی (Bearish Engulfing) کنترل بازار را به دست گرفتند که منجر به ریزش قیمت شد.',
    supportLevel: 24,
    resistanceLevel: 82,
    candles: [
      { open: 36, high: 50, low: 34, close: 48 },
      { open: 48, high: 64, low: 46, close: 61 },
      { open: 61, high: 78, low: 59, close: 75 },
      { open: 75, high: 88, low: 71, close: 73 }, // Shooting star rejection at Resistance (82)
      { open: 73, high: 84, low: 58, close: 60 }, // Bearish engulfing breakdown
      { open: 60, high: 64, low: 48, close: 50 },
    ],
    revealCandles: [
      { open: 50, high: 52, low: 34, close: 36 },
      { open: 36, high: 39, low: 22, close: 25 },
      { open: 25, high: 28, low: 14, close: 17 },
    ],
  },
];

const INITIAL_TODO_QUESTS: TodoQuestItem[] = [];

const LEGACY_DEMO_QUEST_IDS = new Set([
  'sponsor_vip_channel_1',
  'sponsor_insta_reel_2',
  'sponsor_x_retweet_3',
  'todo_bybit',
  'todo_youtube_alpha',
]);

/**
 * Completed quests strictly matching RatsRace features & cards (No Blum, No Founder Twitter/TG, No "Sport")
 */
const INITIAL_COMPLETED_QUESTS: CompletedQuestItem[] = [
  {
    id: 'c_friends_10',
    titleFa: 'دعوت از ۱۰ دوست',
    rewardMultiplier: 5.0,
    iconType: 'friends10',
  },
  {
    id: 'c_friends_5',
    titleFa: '۵ تا از رفقاتو دعوت کن',
    rewardMultiplier: 3.0,
    iconType: 'friends5',
  },
  {
    id: 'c_ton_tx',
    titleFa: 'انجام تراکنش TON',
    rewardMultiplier: 2.0,
    iconType: 'ton_tx',
  },
  {
    id: 'c_tg_channel',
    titleFa: 'به کانال تلگرام ما بپیوندید',
    rewardMultiplier: 1.0,
    iconType: 'tg_channel',
  },
  {
    id: 'c_pvp_10',
    titleFa: 'برنده شدن در ۱۰ مذاکره',
    rewardMultiplier: 0.5,
    iconType: 'pvp10',
  },
  {
    id: 'c_ton_wallet',
    titleFa: 'اتصال کیف پول TON',
    rewardMultiplier: 0.5,
    iconType: 'ton_wallet',
  },
  {
    id: 'c_funds_3',
    titleFa: 'در ۳ صندوق بورس سرمایه‌گذاری کنید',
    rewardMultiplier: 0.3,
    iconType: 'funds3',
  },
  {
    id: 'c_card_seed',
    titleFa: 'ارتقاء کارت «عبارت بازیابی (Seed Phrase)»',
    rewardMultiplier: 0.05,
    iconType: 'card_seed',
  },
  {
    id: 'c_card_stoploss',
    titleFa: 'ارتقاء کارت «انضباط حد ضرر (Hard Stop)»',
    rewardMultiplier: 0.05,
    iconType: 'card_stoploss',
  },
  {
    id: 'c_tap_upgrade',
    titleFa: 'ارتقاء سطح سود به ازای هر کلیک',
    rewardMultiplier: 0.02,
    iconType: 'tap_upgrade',
  },
];

/**
 * X Empire Dynamic Reward Formula:
 * Scales every quest reward based on the player's current Character Level (`characterLevel`),
 * Profit Per Hour (`profitPerHour`), and cumulative Bot Activity (`activitySnapshot`).
 */
function calculateDynamicQuestReward(
  multiplier: number,
  profitPerHour: number,
  characterLevel: number,
  activitySnapshot?: UserActivitySnapshot
): number {
  return calculateDynamicScaledReward({
    multiplier,
    characterLevel,
    profitPerHour,
    activitySnapshot,
    minFloor: 500,
  });
}

/**
 * Renders the 48x48 Quest Artwork Tile matching X Empire style and RatsRace project assets
 */
const QuestArtworkTile: React.FC<{ type: string; dimmed?: boolean }> = ({ type, dimmed = false }) => {
  const baseClass = `w-[40px] h-[40px] rounded-[10px] overflow-hidden shrink-0 flex items-center justify-center relative select-none ${
    dimmed ? 'opacity-70' : ''
  }`;

  switch (type) {
    case 'bybit':
      return (
        <div className={`${baseClass} bg-[#0D1017] border border-white/10`}>
          <div dir="ltr" className="text-[11px] font-black tracking-tighter text-white font-mono-num">
            BYB<span className="text-[#F7A600]">I</span>T
          </div>
        </div>
      );

    case 'youtube':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#FF0000] to-[#B30000] border border-white/15`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="currentColor">
            <path d="M10 15l5.19-3L10 9v6zm11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z" />
          </svg>
        </div>
      );

    case 'telegram_boost':
    case 'tg_channel':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#37AEE2] to-[#1E78B4]`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-white -rotate-6" fill="currentColor">
            <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
          </svg>
        </div>
      );

    case 'friends10':
      return (
        <div className={`${baseClass} bg-gradient-to-b from-[#3E7B76] to-[#1F4248] border border-white/10`}>
          <img
            src={LEVEL_SPECS[2].ratImage}
            alt=""
            width={24}
            height={32}
            loading="lazy"
            decoding="async"
            className="w-6 h-8 object-contain object-bottom -mr-2 opacity-90"
          />
          <img
            src={LEVEL_SPECS[9].ratImage}
            alt=""
            width={32}
            height={40}
            loading="lazy"
            decoding="async"
            className="w-8 h-10 object-contain object-bottom relative z-10"
          />
          <img
            src={LEVEL_SPECS[5].ratImage}
            alt=""
            width={24}
            height={32}
            loading="lazy"
            decoding="async"
            className="w-6 h-8 object-contain object-bottom -ml-2 opacity-90"
          />
        </div>
      );

    case 'friends5':
      return (
        <div className={`${baseClass} bg-gradient-to-b from-[#B35D1E] to-[#682D09] border border-white/10`}>
          <img
            src={LEVEL_SPECS[1].ratImage}
            alt=""
            width={24}
            height={32}
            loading="lazy"
            decoding="async"
            className="w-6 h-8 object-contain object-bottom -mr-2 opacity-90"
          />
          <img
            src={LEVEL_SPECS[6].ratImage}
            alt=""
            width={32}
            height={40}
            loading="lazy"
            decoding="async"
            className="w-8 h-10 object-contain object-bottom relative z-10"
          />
          <img
            src={LEVEL_SPECS[4].ratImage}
            alt=""
            width={24}
            height={32}
            loading="lazy"
            decoding="async"
            className="w-6 h-8 object-contain object-bottom -ml-2 opacity-90"
          />
        </div>
      );

    case 'ton_checkin':
    case 'ton_tx':
    case 'ton_wallet':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#2B82CB] to-[#185899]`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#9BD0FF]" fill="currentColor">
            <path d="M21 7.28V5c0-1.1-.9-2-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h14c1.1 0 2-.9 2-2v-2.28A2 2 0 0022 15V9a2 2 0 00-1-1.72zM20 9v6h-7V9h7zM5 19V5h14v2h-6c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h6v2H5z" />
            <circle cx="16" cy="12" r="1.5" fill="#185899" />
          </svg>
        </div>
      );

    case 'pvp10':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#6D1D14] to-[#380D09] border border-red-400/20`}>
          <span className="text-xl">⚔️</span>
        </div>
      );

    case 'funds3':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#2B2518] to-[#14120C] border border-amber-500/25`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#F59E0B]" fill="currentColor">
            <path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z" />
          </svg>
        </div>
      );

    case 'riddle':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#432927] to-[#1E1312] border border-amber-400/30`}>
          <span className="text-[22px] font-black text-[#F6B27A] font-serif drop-shadow">R</span>
        </div>
      );

    case 'rebus':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#203449] to-[#111C29] border border-emerald-400/35`}>
          {/* Mini Candlestick Chart Icon */}
          <svg viewBox="0 0 28 28" className="w-7 h-7" fill="none">
            <line x1="6" y1="6" x2="6" y2="22" stroke="#EF4444" strokeWidth="1.6" />
            <rect x="4" y="9" width="4" height="8" rx="1" fill="#EF4444" />
            <line x1="14" y1="5" x2="14" y2="20" stroke="#10B981" strokeWidth="1.6" />
            <rect x="12" y="8" width="4" height="8" rx="1" fill="#10B981" />
            <line x1="22" y1="4" x2="22" y2="17" stroke="#FBBF24" strokeWidth="1.8" />
            <rect x="20" y="6" width="4" height="7" rx="1" fill="#FBBF24" />
          </svg>
        </div>
      );

    case 'card_seed':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#2D3B55] to-[#192234] border border-cyan-400/20`}>
          <span className="text-lg">🔐</span>
        </div>
      );

    case 'card_stoploss':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#3A284B] to-[#1D1427] border border-purple-400/20`}>
          <span className="text-lg">🛡️</span>
        </div>
      );

    case 'instagram':
      return (
        <div className={`${baseClass} bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] border border-white/15`}>
          <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="none">
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
            <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
          </svg>
        </div>
      );

    case 'x_twitter':
      return (
        <div className={`${baseClass} bg-[#0F1419] border border-white/15`}>
          <span className="text-[19px] font-black text-white leading-none">𝕏</span>
        </div>
      );

    case 'tiktok':
      return (
        <div className={`${baseClass} bg-[#111521] border border-cyan-400/30`}>
          <span className="text-xl">🎵</span>
        </div>
      );

    case 'discord':
      return (
        <div className={`${baseClass} bg-[#5865F2] border border-white/15`}>
          <span className="text-lg">🎧</span>
        </div>
      );

    case 'website':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#0EA5E9] to-[#0369A1] border border-white/15`}>
          <span className="text-lg">🌐</span>
        </div>
      );

    case 'friends_invite':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#10B981] to-[#047857] border border-white/15`}>
          <span className="text-lg">👥</span>
        </div>
      );

    case 'in_app':
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] border border-blue-300/25`}>
          <span className="text-xl">🎮</span>
        </div>
      );

    case 'tap_upgrade':
    default:
      return (
        <div className={`${baseClass} bg-gradient-to-br from-[#3C4B7C] to-[#1F2C54]`}>
          <span className="text-lg">👆</span>
        </div>
      );
  }
};

export const QuestsPage: React.FC<Props> = ({
  onOpenDailyStreak,
  onOpenCandlePuzzle,
}) => {
  const {
    lang,
    soundEnabled,
    hapticsEnabled,
    profitPerHour,
    characterLevel,
    cardLevels,
    claimedTaskIds,
    negotiationBattlesTotal,
    negotiationWins,
    referralsCount,
    totalTapsLifetime,
    tapBonusPower,
    luckyBoxesOpenedTotal,
    rebirthCount,
    ownedSkins,
    ownedBackgrounds,
    ownedFrames,
    joinedCommunityId,
    investedFundsToday,
    walletAddress,
    streakDay,
    lastStreakClaimDate,
    lastGrandDailyBonusClaimDate,
    morseWordsCompletedToday,
    riddleSolvedToday,
    riddleAttemptsUsedToday,
    rebusSolvedToday,
    rebusAttemptsUsedToday,
    solveRiddle,
    recordRiddleFailedAttempt,
    solveRebus,
    recordRebusFailedAttempt,
    claimTaskReward,
    claimGrandDailyBonus,
    setTab,
    setCitySubScreen,
    addToast,
    customSponsorQuests,
    botOwnerConfig,
    ownerIncrementSponsorQuestCompletion,
  } = useGameStore();

  const isRtl = isRtlLanguage(lang);
  const fp = getFullAppPack(lang);
  const [showAbilityBreakdown, setShowAbilityBreakdown] = useState(false);

  const getLocalizedCompletedTitle = (item: CompletedQuestItem): string => {
    switch (item.id) {
      case 'c_friends_10':
        return fp.compFriends10;
      case 'c_friends_5':
        return fp.compFriends5;
      case 'c_ton_tx':
        return fp.compTonTx;
      case 'c_tg_channel':
        return fp.compTgChannel;
      case 'c_pvp_10':
        return fp.compPvp10;
      case 'c_ton_wallet':
        return fp.compTonWallet;
      case 'c_funds_3':
        return fp.compFunds3;
      case 'c_card_seed':
        return fp.compCardSeed;
      case 'c_card_stoploss':
        return fp.compCardStoploss;
      case 'c_tap_upgrade':
        return fp.compTapUpgrade;
      case 'todo_daily_riddle':
        return fp.riddleCardTitle;
      case 'todo_visual_rebus':
        return fp.visualChartCardTitle;
      default:
        return item.titleFa;
    }
  };

  // Single bottom toggle for genuinely completed & claimed quests (hidden by default)
  const [showCompletedMain, setShowCompletedMain] = useState(false);

  const [todoQuests, setTodoQuests] = useState<TodoQuestItem[]>(INITIAL_TODO_QUESTS);
  const [extraCompletedQuests, setExtraCompletedQuests] = useState<CompletedQuestItem[]>([]);

  // Real, engaging Progressive Milestone Quests (with live progress bars & real Claim buttons!)
  const totalCardLevelsSum = useMemo(
    () => Object.values(cardLevels || {}).reduce((acc, v) => acc + Math.max(0, Number(v) || 0), 0),
    [cardLevels]
  );

  interface MilestoneQuestSpec {
    id: string;
    titleFa: string;
    titleEn: string;
    subtitleFa: string;
    current: number;
    target: number;
    rewardMultiplier: number;
    bonusKeys: number;
    iconType: CompletedQuestItem['iconType'];
    onGoAction: () => void;
  }

  const milestoneQuests = useMemo<MilestoneQuestSpec[]>(
    () => [
      {
        id: 'ms_taps_250',
        titleFa: 'شکارچی پنیر (۲۵۰ ضربه استخراج)',
        titleEn: 'Cheese Hunter (250 Mining Taps)',
        subtitleFa: 'در صفحه اصلی استخراج روی موش خود ۲۵۰ بار ضربه بزنید',
        current: Math.min(250, totalTapsLifetime || 0),
        target: 250,
        rewardMultiplier: 0.45,
        bonusKeys: 0,
        iconType: 'tap_upgrade',
        onGoAction: () => setTab('mining'),
      },
      {
        id: 'ms_cards_5',
        titleFa: 'معمار امپراتوری (۵ لول ارتقای کارت)',
        titleEn: 'Empire Architect (5 Card Upgrades)',
        subtitleFa: 'کارت‌های آکادمی را در بخش ارتقا حداقل ۵ سطح بالا ببرید',
        current: Math.min(5, totalCardLevelsSum),
        target: 5,
        rewardMultiplier: 0.65,
        bonusKeys: 0,
        iconType: 'card_seed',
        onGoAction: () => setTab('improve'),
      },
      {
        id: 'ms_cards_20',
        titleFa: 'استاد آکادمی (۲۰ لول ارتقای کارت)',
        titleEn: 'Academy Master (20 Card Upgrades)',
        subtitleFa: 'مجموع لول کارت‌های آکادمی را به ۲۰ برسانید',
        current: Math.min(20, totalCardLevelsSum),
        target: 20,
        rewardMultiplier: 1.25,
        bonusKeys: 1,
        iconType: 'card_stoploss',
        onGoAction: () => setTab('improve'),
      },
      {
        id: 'ms_pvp_1',
        titleFa: 'اولین پیروزی در نبرد مذاکره',
        titleEn: 'First Negotiations PvP Victory',
        subtitleFa: 'در بخش شهر ← نبردهای مذاکره ۱ حریف را شکست دهید',
        current: Math.min(1, negotiationWins || 0),
        target: 1,
        rewardMultiplier: 0.75,
        bonusKeys: 0,
        iconType: 'pvp10',
        onGoAction: () => {
          setCitySubScreen('pvp');
          setTab('city');
        },
      },
      {
        id: 'ms_pvp_5',
        titleFa: 'گرگ میز مذاکره (۵ برد PvP)',
        titleEn: 'Wall Street Wolf (5 PvP Wins)',
        subtitleFa: '۵ بار در نبردهای مذاکره پیروز شوید',
        current: Math.min(5, negotiationWins || 0),
        target: 5,
        rewardMultiplier: 1.6,
        bonusKeys: 1,
        iconType: 'pvp10',
        onGoAction: () => {
          setCitySubScreen('pvp');
          setTab('city');
        },
      },
      {
        id: 'ms_stock_combo',
        titleFa: 'سرمایه‌گذار بورس (۳ صندوق در روز)',
        titleEn: 'Stock Investor (3 Daily Funds)',
        subtitleFa: 'در بخش شهر ← بورس در ۳ صندوق سرمایه‌گذاری کنید',
        current: Math.min(3, (investedFundsToday || []).length),
        target: 3,
        rewardMultiplier: 0.85,
        bonusKeys: 0,
        iconType: 'funds3',
        onGoAction: () => {
          setCitySubScreen('investments');
          setTab('city');
        },
      },
      {
        id: 'ms_lucky_3',
        titleFa: 'شکارچی گنج (باز کردن ۳ جعبه شانس)',
        titleEn: 'Treasure Hunter (Open 3 Lucky Boxes)',
        subtitleFa: '۳ جعبه شانس رایگان یا ویژه در بخش شهر باز کنید',
        current: Math.min(3, luckyBoxesOpenedTotal || 0),
        target: 3,
        rewardMultiplier: 0.9,
        bonusKeys: 1,
        iconType: 'rebus',
        onGoAction: () => {
          setCitySubScreen('lucky_box');
          setTab('city');
        },
      },
      {
        id: 'ms_friends_1',
        titleFa: 'تشکیل کلونی (دعوت ۱ دوست)',
        titleEn: 'Start Your Colony (Invite 1 Friend)',
        subtitleFa: 'اولین دوست خود را با لینک اختصاصی وارد RatsRace کنید',
        current: Math.min(1, referralsCount || 0),
        target: 1,
        rewardMultiplier: 1.1,
        bonusKeys: 1,
        iconType: 'friends5',
        onGoAction: () => setTab('friends'),
      },
      {
        id: 'ms_friends_3',
        titleFa: 'فرمانده سندیکا (دعوت ۳ دوست)',
        titleEn: 'Syndicate Commander (Invite 3 Friends)',
        subtitleFa: '۳ دوست فعال به کلونی خود اضافه کنید',
        current: Math.min(3, referralsCount || 0),
        target: 3,
        rewardMultiplier: 2.0,
        bonusKeys: 2,
        iconType: 'friends10',
        onGoAction: () => setTab('friends'),
      },
      {
        id: 'ms_community',
        titleFa: 'عضویت در یک جامعه تلگرامی',
        titleEn: 'Join a Telegram Community',
        subtitleFa: 'از بخش شهر ← جوامع به یک کلونی بپیوندید',
        current: joinedCommunityId ? 1 : 0,
        target: 1,
        rewardMultiplier: 0.7,
        bonusKeys: 0,
        iconType: 'tg_channel',
        onGoAction: () => {
          setCitySubScreen('communities');
          setTab('city');
        },
      },
      {
        id: 'ms_wallet',
        titleFa: 'اتصال کیف پول شبکه TON',
        titleEn: 'Connect Your TON Wallet',
        subtitleFa: 'کیف پول TON خود را در بخش ایردراپ متصل کنید',
        current: walletAddress ? 1 : 0,
        target: 1,
        rewardMultiplier: 0.95,
        bonusKeys: 1,
        iconType: 'ton_wallet',
        onGoAction: () => setTab('airdrop'),
      },
      {
        id: 'ms_streak_3',
        titleFa: 'وفاداری زیرزمینی (استریک ۳ روزه)',
        titleEn: 'Underground Loyalty (3-Day Streak)',
        subtitleFa: '۳ روز متوالی پاداش روزانه خود را دریافت کنید',
        current: Math.min(3, streakDay || 0),
        target: 3,
        rewardMultiplier: 1.15,
        bonusKeys: 1,
        iconType: 'riddle',
        onGoAction: () => onOpenDailyStreak?.(),
      },
    ],
    [
      totalTapsLifetime,
      totalCardLevelsSum,
      negotiationWins,
      investedFundsToday,
      luckyBoxesOpenedTotal,
      referralsCount,
      joinedCommunityId,
      walletAddress,
      streakDay,
      setTab,
      setCitySubScreen,
      onOpenDailyStreak,
    ]
  );

  // ONLY quests the user genuinely completed & claimed appear in Completed Quests (ZERO phantom tasks!)
  const claimedSet = useMemo(() => new Set(claimedTaskIds || []), [claimedTaskIds]);

  const activeMilestoneQuests = useMemo(
    () =>
      milestoneQuests
        .filter((m) => !claimedSet.has(m.id))
        .sort((a, b) => {
          const aReady = a.current >= a.target ? 1 : 0;
          const bReady = b.current >= b.target ? 1 : 0;
          return bReady - aReady;
        }),
    [milestoneQuests, claimedSet]
  );

  const completedQuests = useMemo<CompletedQuestItem[]>(() => {
    const out: CompletedQuestItem[] = [];
    const seen = new Set<string>();

    for (const m of milestoneQuests) {
      if (claimedSet.has(m.id)) {
        seen.add(m.id);
        out.push({
          id: m.id,
          titleFa: lang === 'fa' ? m.titleFa : m.titleEn,
          rewardMultiplier: m.rewardMultiplier,
          iconType: m.iconType,
        });
      }
    }

    for (const item of extraCompletedQuests) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }

    for (const sq of customSponsorQuests || []) {
      if (sq && claimedSet.has(sq.id) && !seen.has(sq.id)) {
        seen.add(sq.id);
        out.push({
          id: sq.id,
          titleFa: sq.titleFa,
          rewardMultiplier: sq.rewardMultiplier || 0.8,
          iconType: 'tg_channel',
        });
      }
    }

    return out;
  }, [milestoneQuests, claimedSet, extraCompletedQuests, customSponsorQuests, lang]);

  // Sync live admin-created sponsor quests and botOwnerConfig from server on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/app-config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.ok) return;
        const updates: Record<string, unknown> = {};
        if (Array.isArray(data.sponsorQuests)) {
          updates.customSponsorQuests = data.sponsorQuests.filter(
            (q: { id?: string }) => q && q.id && !LEGACY_DEMO_QUEST_IDS.has(q.id)
          );
        }
        if (data.botOwnerConfig && typeof data.botOwnerConfig === 'object') {
          updates.botOwnerConfig = data.botOwnerConfig;
        }
        if (Object.keys(updates).length > 0) {
          useGameStore.setState(updates);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const displayedTodoQuests = useMemo(() => {
    const activeSponsorPool = Array.isArray(customSponsorQuests)
      ? customSponsorQuests.filter((q) => q && q.id && !LEGACY_DEMO_QUEST_IDS.has(q.id))
      : INITIAL_SPONSOR_QUESTS;

    const sponsorMapped: TodoQuestItem[] = activeSponsorPool
      .filter((sq) => {
        if (completedQuests.some((cq) => cq.id === sq.id)) return false;
        const status = getQuestScheduleStatus(sq);
        return status === 'active';
      })
      .sort((a, b) => Number(Boolean(b.isPinnedVIP)) - Number(Boolean(a.isPinnedVIP)))
      .map((sq) => ({
        id: sq.id,
        titleFa: sq.titleFa,
        descFa: sq.descFa,
        rewardMode: sq.rewardMode,
        rewardMultiplier: sq.rewardMultiplier,
        fixedCoinsReward: sq.fixedCoinsReward,
        bonusKeys: sq.bonusKeys,
        bonusTickets: sq.bonusTickets,
        badgeType: sq.badgeType,
        category: sq.category,
        questKind: 'action_sheet' as const,
        verificationType: sq.verificationType,
        secretCode: sq.secretCode,
        externalHandle: sq.handleOrUrl,
        startDateIso: sq.startDateIso,
        endDateIso: sq.endDateIso,
        minLevelRequired: sq.minLevelRequired,
        maxCompletionsCap: sq.maxCompletionsCap,
        currentCompletionsCount: sq.currentCompletionsCount,
        isPinnedVIP: sq.isPinnedVIP,
      }));

    const validTodoQuests = todoQuests.filter((q) => !LEGACY_DEMO_QUEST_IDS.has(q.id));
    return [...sponsorMapped, ...validTodoQuests];
  }, [todoQuests, customSponsorQuests, completedQuests]);

  const todayCalendar = useMemo(() => getToday365CalendarEntry(), []);

  // Modals State:
  // 0) Daily Morse Challenge Modal (کد مورس)
  const [showMorseChallengeModal, setShowMorseChallengeModal] = useState(false);

  // 1) Daily Riddle Modal (معمای روز — ۳۶۵ سوال روزانه از ۱ ژانویه تا ۳۱ دسامبر)
  const [showRiddleModal, setShowRiddleModal] = useState(false);
  const [riddleIdx, setRiddleIdx] = useState(() => todayCalendar.dayOfYear - 1);
  const [selectedRiddleOption, setSelectedRiddleOption] = useState<number | null>(null);
  const [riddleResultState, setRiddleResultState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // 2) Visual Chart Prediction Modal (معمای تصویری: ۳۶۵ درس روزانه، مرحله ۱ آموزش متنی -> مرحله ۲ مثال چارت، ۱ شانس روزانه)
  const [showChartModal, setShowChartModal] = useState(false);
  const [chartModalStage, setChartModalStage] = useState<'lesson' | 'chart'>('lesson');
  const [chartIdx, setChartIdx] = useState(() => {
    try {
      const paramDay = Number(new URLSearchParams(window.location.search).get('chartDay'));
      if (Number.isFinite(paramDay) && paramDay >= 1 && paramDay <= TOTAL_VISUAL_CRYPTO_LESSONS) {
        return Math.floor(paramDay) - 1;
      }
    } catch {
      // ignore
    }
    return todayCalendar.dayOfYear - 1;
  });
  const [selectedDirection, setSelectedDirection] = useState<'up' | 'down' | null>(null);
  const [chartRevealed, setChartRevealed] = useState(false);
  const [visibleSetupCount, setVisibleSetupCount] = useState(24);
  const [visibleRevealCount, setVisibleRevealCount] = useState(0);

  // 3) Standard Action Sheet for Bybit / YouTube
  const [selectedTodo, setSelectedTodo] = useState<TodoQuestItem | null>(null);
  const [secretInput, setSecretInput] = useState('');

  // Live 24-hour UTC countdown timer synced across all daily challenges
  const [secondsLeft, setSecondsLeft] = useState(() => getSecondsUntilNextUtcMidnight());

  useEffect(() => {
    const id = window.setInterval(() => {
      const remaining = getSecondsUntilNextUtcMidnight();
      setSecondsLeft(remaining);
      if (remaining >= 86399) {
        useGameStore.getState().syncDaily24HourReset();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const todayStr = getUtcDateKey();
  const isDailyRewardClaimedToday = lastStreakClaimDate === todayStr;
  const isGrandDailyBonusClaimedToday = lastGrandDailyBonusClaimDate === todayStr;

  const ownedCollectionCount =
    (ownedSkins?.length || 1) + (ownedBackgrounds?.length || 1) + (ownedFrames?.length || 1);

  const activitySnapshot = useMemo<UserActivitySnapshot>(
    () => ({
      cardLevels,
      streakDay,
      completedQuestsCount: claimedTaskIds?.length || 0,
      negotiationBattlesTotal,
      negotiationWins,
      referralsCount,
      totalTapsLifetime,
      tapBonusPower,
      luckyBoxesOpenedTotal,
      rebirthCount,
      ownedCollectionCount,
    }),
    [
      cardLevels,
      streakDay,
      claimedTaskIds,
      negotiationBattlesTotal,
      negotiationWins,
      referralsCount,
      totalTapsLifetime,
      tapBonusPower,
      luckyBoxesOpenedTotal,
      rebirthCount,
      ownedCollectionCount,
    ]
  );

  const personalAbilityProfile = useMemo(
    () =>
      computePersonalizedQuestRewardProfile({
        characterLevel,
        profitPerHour,
        activitySnapshot,
      }),
    [characterLevel, profitPerHour, activitySnapshot]
  );

  const effectiveMorseOverride =
    botOwnerConfig?.dailyMorseWord &&
    botOwnerConfig.dailyMorseWord !== 'AUTO' &&
    botOwnerConfig.dailyMorseWord !== 'FOMO'
      ? botOwnerConfig.dailyMorseWord
      : null;

  const todayMorseCipher = useMemo(
    () =>
      getDailyMorseCipher(
        Date.now(),
        effectiveMorseOverride,
        characterLevel,
        profitPerHour,
        activitySnapshot
      ),
    [effectiveMorseOverride, characterLevel, profitPerHour, activitySnapshot]
  );
  const todayMorseQuestionFa = useMemo(
    () => buildMorseQuestionFa(todayMorseCipher),
    [todayMorseCipher]
  );
  const localizedMorseQuestion = useMemo(
    () =>
      getLocalizedMorseQuestion(
        todayMorseCipher.word,
        todayMorseQuestionFa,
        todayMorseCipher.hint_en,
        lang
      ),
    [todayMorseCipher, todayMorseQuestionFa, lang]
  );
  const isMorseClaimedToday = morseWordsCompletedToday.includes(todayMorseCipher.word);
  const isMorseExhaustedToday = false;

  const riddleChancesLeft = Math.max(0, MAX_DAILY_CHALLENGE_ATTEMPTS - (riddleAttemptsUsedToday || 0));
  const isRiddleExhaustedToday = !riddleSolvedToday && riddleChancesLeft === 0;

  // Enforce strict 24-hour daily lock on معمای تصویری (1 chance per 24h)
  const TEMPORARY_UNLIMITED_CHART_TEST_MODE = false;

  const isRebusLockedToday = TEMPORARY_UNLIMITED_CHART_TEST_MODE ? false : rebusSolvedToday;
  const rebusChancesLeft = TEMPORARY_UNLIMITED_CHART_TEST_MODE
    ? MAX_VISUAL_CHART_DAILY_ATTEMPTS
    : Math.max(0, MAX_VISUAL_CHART_DAILY_ATTEMPTS - (rebusAttemptsUsedToday || 0));
  const isRebusExhaustedToday = TEMPORARY_UNLIMITED_CHART_TEST_MODE
    ? false
    : !rebusSolvedToday && rebusChancesLeft === 0;

  // Dynamic Grand Daily Box Reward (2.25x multiplier matching claimGrandDailyBonus)
  const grandDailyReward = useMemo(
    () =>
      calculateDynamicScaledReward({
        multiplier: 2.25,
        characterLevel,
        profitPerHour,
        activitySnapshot,
        minFloor: 25_000,
      }),
    [profitPerHour, characterLevel, activitySnapshot]
  );

  const handleOpenTodoQuest = (todo: TodoQuestItem) => {
    if (todo.questKind === 'morse_cipher') {
      useGameStore.setState({ morseModeActive: true, activeTab: 'mining' });
      return;
    }
    if (todo.questKind === 'riddle_modal') {
      setSelectedRiddleOption(null);
      setRiddleResultState('idle');
      setShowRiddleModal(true);
      return;
    }
    if (todo.questKind === 'chart_modal') {
      setSelectedDirection(null);
      setChartRevealed(false);
      setChartModalStage('lesson');
      setShowChartModal(true);
      return;
    }
    setSelectedTodo(todo);
    setSecretInput('');
  };

  const markTodoCompleted = (questId: string, titleFa: string, multiplier: number, iconType: CompletedQuestItem['iconType']) => {
    const rewardAmount = calculateDynamicQuestReward(
      multiplier,
      profitPerHour,
      characterLevel,
      activitySnapshot
    );
    useGameStore.setState((st) => ({
      balanceCheese: st.balanceCheese + rewardAmount,
      lifetimeMinedCheese: st.lifetimeMinedCheese + rewardAmount,
    }));

    setTodoQuests((prev) => prev.filter((q) => q.id !== questId));
    setExtraCompletedQuests((prev) => {
      if (prev.some((c) => c.id === questId)) return prev;
      return [
        {
          id: questId,
          titleFa,
          rewardMultiplier: multiplier,
          iconType,
        },
        ...prev,
      ];
    });

    return rewardAmount;
  };

  // Submit Daily Riddle Answer (3 chances max; locks when solved or exhausted)
  const handleSubmitRiddle = () => {
    const calendarDayEntry = MASTER_365_CALENDAR[riddleIdx % MASTER_365_CALENDAR.length];
    const currentQ = getLocalizedDailyRiddle(riddleIdx, calendarDayEntry.riddle, lang);
    if (selectedRiddleOption === null || riddleSolvedToday || isRiddleExhaustedToday) return;

    if (selectedRiddleOption !== currentQ.correctIndex) {
      setRiddleResultState('wrong');
      const { remaining, exhausted } = recordRiddleFailedAttempt();
      if (exhausted) {
        setShowRiddleModal(false);
        addToast(fp.riddleExhaustedToast, '00:00 UTC', 'error');
      } else {
        addToast(fp.riddleWrongToast(remaining), '', 'warning');
      }
      return;
    }

    setRiddleResultState('correct');
    const rewardAmount = calculateDynamicQuestReward(
      0.25,
      profitPerHour,
      characterLevel,
      activitySnapshot
    );
    solveRiddle(0);
    markTodoCompleted('todo_daily_riddle', fp.riddleCardTitle, 0.25, 'riddle');
    setShowRiddleModal(false);

    addToast(
      fp.riddleCompletedToast,
      `+${rewardAmount.toLocaleString('en-US')}`,
      'levelup'
    );
  };

  // Keep all 24 setup candles crisp and immediately visible when opening, and animate 6 reveal candles smoothly
  useEffect(() => {
    if (!showChartModal) return;
    setVisibleSetupCount(24);
  }, [showChartModal, chartIdx]);

  useEffect(() => {
    if (!chartRevealed) {
      setVisibleRevealCount(0);
      return;
    }
    setVisibleRevealCount(1);
    const id = window.setInterval(() => {
      setVisibleRevealCount((prev) => {
        if (prev >= 6) {
          window.clearInterval(id);
          return 6;
        }
        return prev + 1;
      });
    }, 65);
    return () => window.clearInterval(id);
  }, [chartRevealed]);

  // Submit Visual Chart Prediction
  const handleSubmitChartPrediction = (dirOverride?: 'up' | 'down') => {
    const chosenDir = dirOverride || selectedDirection;
    const currentChart = VISUAL_CHART_SCENARIOS[chartIdx % VISUAL_CHART_SCENARIOS.length];
    if (!chosenDir || isRebusLockedToday || isRebusExhaustedToday) return;

    setSelectedDirection(chosenDir);
    setVisibleSetupCount(24);
    setChartRevealed(true);

    if (chosenDir !== currentChart.correctDirection) {
      if (TEMPORARY_UNLIMITED_CHART_TEST_MODE) {
        addToast(fp.chartLostToast, '', 'warning');
        return;
      }
      recordRebusFailedAttempt();
      addToast(fp.chartLostToast, '00:00 UTC', 'error');
      return;
    }

    const rewardAmount = calculateDynamicQuestReward(
      0.35,
      profitPerHour,
      characterLevel,
      activitySnapshot
    );
    if (TEMPORARY_UNLIMITED_CHART_TEST_MODE) {
      useGameStore.setState((st) => ({
        balanceCheese: st.balanceCheese + rewardAmount,
        lifetimeMinedCheese: st.lifetimeMinedCheese + rewardAmount,
      }));
    } else {
      solveRebus(0);
      markTodoCompleted('todo_visual_rebus', fp.visualChartCardTitle, 0.35, 'rebus');
    }

    addToast(
      fp.chartWonToast,
      `+${rewardAmount.toLocaleString('en-US')}`,
      'levelup'
    );
  };

  const resolveQuestCoinsReward = (quest: TodoQuestItem): number => {
    const dynamicScaled = calculateDynamicQuestReward(
      quest.rewardMultiplier || 0.5,
      profitPerHour,
      characterLevel,
      activitySnapshot
    );
    if (quest.rewardMode === 'fixed' && quest.fixedCoinsReward && quest.fixedCoinsReward > 0) {
      return Math.max(quest.fixedCoinsReward, dynamicScaled);
    }
    return dynamicScaled;
  };

  const handleCompleteActionSheetQuest = (quest: TodoQuestItem) => {
    if (quest.minLevelRequired && characterLevel < quest.minLevelRequired) {
      addToast(
        fp.requiresLevelToast(quest.minLevelRequired),
        `Lv. ${characterLevel} / ${quest.minLevelRequired}`,
        'warning'
      );
      return;
    }

    if (quest.verificationType === 'wallet_required' && !walletAddress) {
      addToast(
        fp.walletRequiredToastTitle,
        fp.walletRequiredToastDesc,
        'warning'
      );
      return;
    }

    if (quest.secretCode && secretInput.trim().toUpperCase() !== quest.secretCode.trim().toUpperCase()) {
      addToast(fp.wrongSecretCodeToast, '', 'error');
      return;
    }

    const rewardCoins = resolveQuestCoinsReward(quest);

    useGameStore.setState((st) => ({
      balanceCheese: st.balanceCheese + rewardCoins,
      lifetimeMinedCheese: st.lifetimeMinedCheese + rewardCoins,
    }));

    ownerIncrementSponsorQuestCompletion(quest.id);
    setTodoQuests((prev) => prev.filter((q) => q.id !== quest.id));
    setExtraCompletedQuests((prev) => {
      if (prev.some((c) => c.id === quest.id)) return prev;
      return [
        {
          id: quest.id,
          titleFa: quest.titleFa,
          rewardMultiplier: quest.rewardMultiplier,
          iconType: quest.badgeType === 'bybit' ? 'ton_wallet' : 'tap_upgrade',
        },
        ...prev,
      ];
    });

    setSelectedTodo(null);
    setSecretInput('');

    addToast(
      fp.questCompletedToast,
      `+${rewardCoins.toLocaleString('en-US')}`,
      'levelup'
    );
  };

  const activeCalendarRiddleEntry = MASTER_365_CALENDAR[riddleIdx % MASTER_365_CALENDAR.length];
  const localizedActiveRiddle = getLocalizedDailyRiddle(
    riddleIdx,
    activeCalendarRiddleEntry.riddle,
    lang
  );
  const activeChart = VISUAL_CHART_SCENARIOS[chartIdx % VISUAL_CHART_SCENARIOS.length];
  const localizedChartText = getLocalizedVisualChartText(activeChart, lang);
  const riddleReward = calculateDynamicQuestReward(
    0.25,
    profitPerHour,
    characterLevel,
    activitySnapshot
  );
  const chartReward = calculateDynamicQuestReward(
    0.35,
    profitPerHour,
    characterLevel,
    activitySnapshot
  );

  const displayedCandles = useMemo(() => {
    const setupSlice = activeChart.candles.slice(0, visibleSetupCount);
    if (!chartRevealed) return setupSlice;
    const revealSlice = activeChart.revealCandles.slice(0, Math.max(1, visibleRevealCount));
    return [...activeChart.candles, ...revealSlice];
  }, [activeChart, visibleSetupCount, chartRevealed, visibleRevealCount]);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="quests-page"
      className="px-3.5 pt-4 pb-10 space-y-4 select-none"
    >
      {/* =====================================================================
          1. HERO TITLE
          ===================================================================== */}
      <div className="text-center space-y-1.5 pt-0.5 pb-0.5">
        <h1 className="text-[25px] sm:text-[27px] font-black text-white tracking-tight drop-shadow-sm">
          {fp.questsHeroTitle}
        </h1>
        <p className="text-[11.5px] font-bold text-[#8E9EB8]">
          {lang === 'fa'
            ? 'پاداش هر بازیکن منحصربه‌فرد است و بر اساس توانایی‌های شخصی تو محاسبه می‌شود'
            : fp.questsHeroSubtitle(characterLevel)}
        </p>

        {/* PERSONALIZED ABILITY-BASED REWARD MULTIPLIER CARD (#22) */}
        <div
          data-testid="personalized-ability-multiplier-card"
          className="mt-1.5 rounded-2xl bg-gradient-to-l from-[#1E2E4D] via-[#1B2844] to-[#16223A] border border-amber-400/25 px-3.5 py-2.5 text-start shadow-md"
        >
          <button
            type="button"
            onClick={() => {
              playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
              setShowAbilityBreakdown((p) => !p);
            }}
            className="w-full flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-sm shrink-0">
                ⚡
              </span>
              <div className="min-w-0">
                <div className="text-[12px] font-black text-white truncate">
                  {lang === 'fa'
                    ? `ضریب پاداش اختصاصی تو: ${personalAbilityProfile.abilityRankTitleFa}`
                    : `Your Personal Tier: ${personalAbilityProfile.abilityRankTitleEn}`}
                </div>
                <div className="text-[10px] font-bold text-[#9BAAC4] truncate">
                  {lang === 'fa'
                    ? 'برای دیدن نحوه افزایش سکه ماموریت‌ها لمس کن'
                    : 'Tap to see how your abilities boost all quest coins'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                dir="ltr"
                className="px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-400/45 text-amber-300 font-black text-[12px] font-mono-num"
              >
                ×{personalAbilityProfile.totalEffectiveMultiplier.toFixed(2)}
              </span>
              <span className="text-slate-400 text-xs">{showAbilityBreakdown ? '▲' : '▼'}</span>
            </div>
          </button>

          {showAbilityBreakdown && (
            <div className="mt-3 pt-2.5 border-t border-white/10 space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                {personalAbilityProfile.pillars.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="rounded-xl bg-[#10192B]/90 border border-white/[0.06] px-2.5 py-2 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10.5px]">
                      <span className="font-bold text-slate-200 truncate">
                        {lang === 'fa' ? pillar.labelFa : pillar.labelEn}
                      </span>
                      <span dir="ltr" className="font-black font-mono-num text-emerald-400 shrink-0">
                        +{pillar.bonusPct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
                        style={{ width: `${Math.max(6, pillar.progressPct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10.5px] font-bold text-amber-200/95 bg-amber-500/10 border border-amber-400/20 rounded-xl px-2.5 py-1.5 leading-relaxed">
                💡 {personalAbilityProfile.nextUpgradeTipFa}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          2. DAILY REWARD BANNER CARD (VIBRANT GOLDEN WHEN READY, EMERALD WHEN CLAIMED)
          ===================================================================== */}
      <button
        type="button"
        data-testid="daily-reward-banner"
        onClick={() => onOpenDailyStreak?.()}
        className={`w-full relative rounded-[18px] px-4 py-3.5 min-h-[98px] flex items-center justify-between active:scale-[0.99] transition overflow-visible border ${
          isDailyRewardClaimedToday
            ? 'bg-gradient-to-l from-[#1D314A] via-[#1B2B42] to-[#162338] border-emerald-400/35 shadow-[0_6px_18px_rgba(0,0,0,0.35)]'
            : 'bg-gradient-to-l from-[#F59E0B] via-[#EA8C08] to-[#C25E00] border-amber-200/60 shadow-[0_10px_28px_rgba(245,158,11,0.45)]'
        }`}
      >
        <div className={`flex items-center gap-3.5 flex-1 ${isRtl ? 'justify-end pl-3' : 'justify-start pr-3'}`}>
          <div className={`${isRtl ? 'text-right' : 'text-left'} space-y-1`}>
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-black text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)]">
                {fp.dailyRewardTitle}
              </span>
              {!isDailyRewardClaimedToday ? (
                <span className="px-2 py-0.5 rounded-full bg-white text-[#9A3412] text-[10px] font-black animate-pulse shadow">
                  {lang === 'fa' ? 'آماده دریافت ✨' : 'CLAIM NOW ✨'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 text-[10px] font-black">
                  {lang === 'fa' ? 'دریافت شد ✓' : 'Claimed ✓'}
                </span>
              )}
            </div>
            <div className="text-[12px] font-bold text-white/95">
              {isDailyRewardClaimedToday
                ? `${fp.dailyRewardCooldown} (${formatTimer(secondsLeft)})`
                : lang === 'fa'
                ? `روز ${streakDay} استریک — برای دریافت سکه روزانه کلیک کن!`
                : fp.dailyRewardReady}
            </div>
          </div>

          {/* Bespoke Golden RatsRace Treasure Sack SVG (ZERO competitor X icon!) */}
          <div className="w-[74px] h-[82px] -my-3 shrink-0 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(0,0,0,0.35)]">
            <svg viewBox="0 0 90 100" className="w-full h-full" fill="none">
              <defs>
                <radialGradient id="sackBodyGold" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor={isDailyRewardClaimedToday ? '#CBD5E1' : '#FFFBEB'} />
                  <stop offset="55%" stopColor={isDailyRewardClaimedToday ? '#94A3B8' : '#FDE047'} />
                  <stop offset="100%" stopColor={isDailyRewardClaimedToday ? '#475569' : '#D97706'} />
                </radialGradient>
              </defs>
              <path
                d="M32 14C32 10 38 8 45 8C52 8 58 10 58 14L53 24H37L32 14Z"
                fill="url(#sackBodyGold)"
              />
              <rect
                x="35"
                y="22"
                width="20"
                height="4.5"
                rx="2.2"
                fill={isDailyRewardClaimedToday ? '#64748B' : '#92400E'}
              />
              <path
                d="M36 25C20 33 13 52 15 71C16.5 85 27 92 45 92C63 92 73.5 85 75 71C77 52 70 33 54 25H36Z"
                fill="url(#sackBodyGold)"
              />
              <circle
                cx="45"
                cy="61"
                r="16"
                fill={isDailyRewardClaimedToday ? '#1E293B' : '#92400E'}
                fillOpacity="0.45"
              />
              {/* Royal Crown Emblem inside the Coin Sack */}
              <path
                d="M35 66 L37 55 L41.5 60 L45 53 L48.5 60 L53 55 L55 66 Z"
                fill="#FFFFFF"
                stroke="#FEF08A"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <svg viewBox="0 0 20 20" className="w-5 h-5 text-white shrink-0" fill="none">
          <path
            d="M12.5 5L7.5 10L12.5 15"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* =====================================================================
          2.5 THREE MINIMAL SIDE-BY-SIDE SQUARE CHALLENGES (سه چهارگوش مینیمال کنار هم)
              Directly below پاداش روزانه:
              1) کد مورس  2) معمای روز  3) معمای تصویری
              Locked when completed (تکمیل شده) or when 3 chances are exhausted (شانس تمام شد)!
          ===================================================================== */}
      <div
        data-testid="daily-three-challenges-grid"
        className="grid grid-cols-3 gap-2.5"
      >
        {/* SQUARE 1: کد مورس */}
        <button
          type="button"
          data-testid="daily-morse-quest-card"
          disabled={isMorseClaimedToday || isMorseExhaustedToday}
          onClick={() => {
            if (isMorseClaimedToday || isMorseExhaustedToday) return;
            setShowMorseChallengeModal(true);
          }}
          className={`aspect-square rounded-[16px] border p-2.5 flex flex-col items-center justify-between text-center shadow-[0_6px_18px_rgba(0,0,0,0.3)] transition ${
            isMorseClaimedToday
              ? 'bg-[#172334]/80 border-emerald-500/30 cursor-not-allowed opacity-85'
              : isMorseExhaustedToday
                ? 'bg-[#172030]/75 border-red-500/30 cursor-not-allowed opacity-75'
                : 'bg-[#1C2638] hover:bg-[#233047] border-white/[0.08] active:scale-95'
          }`}
        >
          <div className="w-9 h-9 rounded-[11px] bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
            <div className="flex items-center gap-1" dir="ltr">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-3.5 h-2 rounded-full bg-red-400" />
            </div>
          </div>

          <span className="text-[12.5px] font-black text-white leading-tight">
            {fp.morseCardTitle}
          </span>

          <span
            dir={isMorseClaimedToday || isMorseExhaustedToday ? (isRtl ? 'rtl' : 'ltr') : 'ltr'}
            data-testid="daily-morse-card-timer"
            className={`text-[10.5px] font-extrabold font-mono-num tracking-tight ${
              isMorseClaimedToday
                ? 'text-emerald-400'
                : isMorseExhaustedToday
                  ? 'text-red-400'
                  : 'text-[#8E9EB8]'
            }`}
          >
            {isMorseClaimedToday
              ? fp.statusCompleted
              : isMorseExhaustedToday
                ? fp.statusExhausted
                : formatTimer(secondsLeft)}
          </span>
        </button>

        {/* SQUARE 2: Daily Riddle */}
        <button
          type="button"
          data-testid="daily-riddle-quest-card"
          disabled={riddleSolvedToday || isRiddleExhaustedToday}
          onClick={() => {
            if (riddleSolvedToday || isRiddleExhaustedToday) return;
            setSelectedRiddleOption(null);
            setRiddleResultState('idle');
            setShowRiddleModal(true);
          }}
          className={`aspect-square rounded-[16px] border p-2.5 flex flex-col items-center justify-between text-center shadow-[0_6px_18px_rgba(0,0,0,0.3)] transition ${
            riddleSolvedToday
              ? 'bg-[#172334]/80 border-emerald-500/30 cursor-not-allowed opacity-85'
              : isRiddleExhaustedToday
                ? 'bg-[#172030]/75 border-red-500/30 cursor-not-allowed opacity-75'
                : 'bg-[#1C2638] hover:bg-[#233047] border-white/[0.08] active:scale-95'
          }`}
        >
          <div className="w-9 h-9 rounded-[11px] bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
            <span className="text-[17px] font-black text-amber-400 leading-none">
              ?
            </span>
          </div>

          <span className="text-[12.5px] font-black text-white leading-tight">
            {fp.riddleCardTitle}
          </span>

          <span
            dir={riddleSolvedToday || isRiddleExhaustedToday ? (isRtl ? 'rtl' : 'ltr') : 'ltr'}
            data-testid="daily-riddle-card-timer"
            className={`text-[10.5px] font-extrabold font-mono-num tracking-tight ${
              riddleSolvedToday
                ? 'text-emerald-400'
                : isRiddleExhaustedToday
                  ? 'text-red-400'
                  : 'text-[#8E9EB8]'
            }`}
          >
            {riddleSolvedToday
              ? fp.statusCompleted
              : isRiddleExhaustedToday
                ? fp.statusExhausted
                : formatTimer(secondsLeft)}
          </span>
        </button>

        {/* SQUARE 3: Visual Chart */}
        <button
          type="button"
          data-testid="daily-rebus-quest-card"
          disabled={isRebusLockedToday || isRebusExhaustedToday}
          onClick={() => {
            if (isRebusLockedToday || isRebusExhaustedToday) return;
            setSelectedDirection(null);
            setChartRevealed(false);
            setChartModalStage('lesson');
            setShowChartModal(true);
          }}
          className={`aspect-square rounded-[16px] border p-2.5 flex flex-col items-center justify-between text-center shadow-[0_6px_18px_rgba(0,0,0,0.3)] transition ${
            isRebusLockedToday
              ? 'bg-[#172334]/80 border-emerald-500/30 cursor-not-allowed opacity-85'
              : isRebusExhaustedToday
                ? 'bg-[#172030]/75 border-red-500/30 cursor-not-allowed opacity-75'
                : 'bg-[#1C2638] hover:bg-[#233047] border-white/[0.08] active:scale-95'
          }`}
        >
          <div className="w-9 h-9 rounded-[11px] bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <line x1="7" y1="6" x2="7" y2="19" stroke="#FF2E54" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="5" y="9" width="4" height="6.5" rx="1" fill="#FF2E54" />
              <line x1="15.5" y1="4" x2="15.5" y2="18" stroke="#00E676" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="13.5" y="6.5" width="4" height="8" rx="1" fill="#00E676" />
            </svg>
          </div>

          <span className="text-[12.5px] font-black text-white leading-tight">
            {fp.visualChartCardTitle}
          </span>

          <span
            dir={isRebusLockedToday || isRebusExhaustedToday ? (isRtl ? 'rtl' : 'ltr') : 'ltr'}
            data-testid="daily-rebus-card-timer"
            className={`text-[10.5px] font-extrabold font-mono-num tracking-tight ${
              isRebusLockedToday
                ? 'text-emerald-400'
                : isRebusExhaustedToday
                  ? 'text-red-400'
                  : 'text-[#8E9EB8]'
            }`}
          >
            {isRebusLockedToday
              ? fp.statusCompleted
              : isRebusExhaustedToday
                ? fp.statusExhausted
                : formatTimer(secondsLeft)}
          </span>
        </button>
      </div>

      {/* =====================================================================
          3. DAILY QUESTS SECTION
          ===================================================================== */}
      <div className="space-y-2.5 pt-1">
        <div className={`${isRtl ? 'text-right' : 'text-left'} text-[15px] font-black text-white px-0.5`}>
          {fp.dailySectionTitle}
        </div>

        {/* Main Grand Daily 4-Task Completion Reward Card (#5) */}
        {(() => {
          const dailyTasksList = [
            { id: 'daily_coin', label: lang === 'fa' ? 'سکه روزانه' : 'Daily Coin', done: isDailyRewardClaimedToday },
            { id: 'morse', label: lang === 'fa' ? 'کد مورس' : 'Morse', done: isMorseClaimedToday },
            { id: 'riddle', label: lang === 'fa' ? 'معمای روز' : 'Riddle', done: riddleSolvedToday },
            { id: 'chart', label: lang === 'fa' ? 'معمای تصویری' : 'Chart', done: isRebusLockedToday },
          ];
          const completedDaily4Count = dailyTasksList.filter((d) => d.done).length;
          const allFourDailyDone = completedDaily4Count === 4;

          return (
            <div
              data-testid="daily-all-quests-card"
              className={`rounded-[18px] p-3.5 space-y-3 shadow-[0_8px_24px_rgba(0,0,0,0.3)] border transition ${
                allFourDailyDone && !isGrandDailyBonusClaimedToday
                  ? 'bg-gradient-to-br from-[#3B2B14] via-[#2B2644] to-[#1D2A45] border-amber-400/60 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
                  : 'bg-[#283550] border-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-[52px] h-[52px] rounded-[13px] bg-gradient-to-br from-[#F4C44E] to-[#C89122] border border-amber-200/40 shrink-0 flex items-center justify-center shadow-md">
                    <span className="text-2xl">🎁</span>
                  </div>

                  <div className={`min-w-0 flex-1 ${isRtl ? 'text-right' : 'text-left'} space-y-0.5`}>
                    <div className="text-[13.5px] font-black text-white leading-snug">
                      {lang === 'fa' ? 'جایزه بزرگ تکمیل هر ۴ چالش روزانه' : fp.completeAllDailyTitle}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <GoldCoinIcon className="w-4 h-4 shrink-0" />
                      <span
                        dir="ltr"
                        className="text-[13px] font-extrabold text-amber-300 font-mono-num"
                      >
                        +{grandDailyReward.toLocaleString('en-US')}
                      </span>
                      <span className="text-[11.5px] font-bold text-[#CBD5E1]">
                        {lang === 'fa' ? '+ ۱ جعبه روزانه + ۱ کلید 🔑' : fp.andDailyLuckyBox}
                      </span>
                    </div>

                    <div className="text-[11px] font-semibold text-[#8E9EB8]">
                      {fp.nextQuestsRemaining}{' '}
                      <span dir="ltr" className="font-mono-num font-bold text-[#A5B4CC]">
                        {formatTimer(secondsLeft)}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  dir="ltr"
                  className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-black font-mono-num shrink-0 ${
                    allFourDailyDone
                      ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-300'
                      : 'bg-[#1A2438] border-white/10 text-amber-300'
                  }`}
                >
                  {completedDaily4Count}/4
                </div>
              </div>

              {/* 4-Task Live Checklist Pills */}
              <div className="grid grid-cols-4 gap-1.5">
                {dailyTasksList.map((dt) => (
                  <div
                    key={dt.id}
                    className={`rounded-xl px-1.5 py-1.5 text-center text-[10px] font-extrabold border truncate ${
                      dt.done
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        : 'bg-[#172136]/80 border-white/[0.06] text-slate-400'
                    }`}
                  >
                    {dt.done ? '✓ ' : '○ '}
                    {dt.label}
                  </div>
                ))}
              </div>

              {/* Actionable Claim Button when all 4 are done! */}
              {allFourDailyDone && !isGrandDailyBonusClaimedToday ? (
                <button
                  type="button"
                  data-testid="claim-grand-daily-bonus-btn"
                  onClick={() => {
                    const res = claimGrandDailyBonus();
                    if (res) {
                      addToast(
                        lang === 'fa'
                          ? '🎉 جایزه بزرگ روزانه دریافت شد!'
                          : '🎉 Grand Daily Reward Claimed!',
                        lang === 'fa'
                          ? `+${res.coins.toLocaleString('en-US')} سکه + ۱ جعبه روزانه + ۱ کلید طلایی`
                          : `+${res.coins.toLocaleString('en-US')} Coins + 1 Daily Crate + 1 Key`,
                        'levelup'
                      );
                    }
                  }}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#EA580C] hover:brightness-110 active:scale-[0.98] text-slate-950 font-black text-[13px] shadow-[0_6px_20px_rgba(245,158,11,0.5)] transition"
                >
                  {lang === 'fa'
                    ? `🎁 دریافت +${grandDailyReward.toLocaleString('en-US')} سکه و جعبه شانس`
                    : `🎁 Claim +${grandDailyReward.toLocaleString('en-US')} Coins & Crate`}
                </button>
              ) : isGrandDailyBonusClaimedToday ? (
                <div
                  data-testid="grand-daily-bonus-claimed-badge"
                  className="w-full py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-black text-[12px] text-center"
                >
                  {lang === 'fa'
                    ? '✓ جایزه بزرگ امروز با موفقیت دریافت شد!'
                    : '✓ Today’s Grand Daily Bonus Claimed!'}
                </div>
              ) : null}
            </div>
          );
        })()}
      </div>

      {/* =====================================================================
          4. SPONSOR & PROGRESSIVE MILESTONE QUESTS (REAL PROGRESS + CLAIM)
          ===================================================================== */}
      <div className="space-y-2 pt-1">
        <div className={`${isRtl ? 'text-right' : 'text-left'} text-[14.5px] font-black text-white px-0.5`}>
          {lang === 'fa' ? 'ماموریت‌های فعال و پیشرفته' : 'Active & Milestone Quests'}
        </div>

        {/* Sponsor / Custom Quests */}
        {displayedTodoQuests.map((todo) => {
          const coinReward = resolveQuestCoinsReward(todo);
          return (
            <button
              key={todo.id}
              type="button"
              data-testid={`todo-quest-${todo.id}`}
              onClick={() => handleOpenTodoQuest(todo)}
              className="w-full bg-[#1C2638]/90 hover:bg-[#233047] active:scale-[0.99] transition border border-white/[0.06] rounded-[14px] px-3 py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <QuestArtworkTile type={todo.badgeType} />
                <div className="text-right min-w-0 flex-1 space-y-0.5">
                  <div className="text-[13px] font-bold text-white truncate">
                    {todo.titleFa}
                  </div>

                  <div className="flex items-center gap-1">
                    <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                    <span
                      dir="ltr"
                      className="text-[11.5px] font-bold text-amber-300 font-mono-num"
                    >
                      +{coinReward.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
              </div>

              <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#6E7F9B] shrink-0" fill="none">
                <path
                  d="M12.5 5L7.5 10L12.5 15"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          );
        })}

        {/* Progressive Engaging Milestone Quests */}
        {activeMilestoneQuests.map((ms) => {
          const isReady = ms.current >= ms.target;
          const pct = Math.min(100, Math.round((ms.current / Math.max(1, ms.target)) * 100));
          const rewardCoins = calculateDynamicQuestReward(
            ms.rewardMultiplier,
            profitPerHour,
            characterLevel,
            activitySnapshot
          );

          return (
            <div
              key={ms.id}
              data-testid={`milestone-quest-${ms.id}`}
              className={`w-full rounded-[15px] px-3 py-2.5 border transition space-y-2 ${
                isReady
                  ? 'bg-gradient-to-l from-[#18332B] via-[#1B2C3B] to-[#1A263A] border-emerald-400/45 shadow-[0_6px_18px_rgba(16,185,129,0.2)]'
                  : 'bg-[#1C2638]/90 border-white/[0.06]'
              }`}
            >
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <QuestArtworkTile type={ms.iconType} />
                  <div className={`${isRtl ? 'text-right' : 'text-left'} min-w-0 flex-1 space-y-0.5`}>
                    <div className="text-[12.5px] font-black text-white truncate">
                      {lang === 'fa' ? ms.titleFa : ms.titleEn}
                    </div>
                    <div className="text-[10.5px] font-medium text-[#8E9EB8] truncate">
                      {ms.subtitleFa}
                    </div>
                    <div className="flex items-center gap-2 pt-0.5">
                      <div className="flex items-center gap-1">
                        <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                        <span dir="ltr" className="text-[11.5px] font-extrabold text-amber-300 font-mono-num">
                          +{rewardCoins.toLocaleString('en-US')}
                        </span>
                      </div>
                      {ms.bonusKeys > 0 && (
                        <span className="text-[10px] font-black text-sky-300">
                          +{ms.bonusKeys} 🔑
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {isReady ? (
                  <button
                    type="button"
                    data-testid={`claim-milestone-${ms.id}`}
                    onClick={() => {
                      const ok = claimTaskReward(ms.id, rewardCoins, ms.bonusKeys);
                      if (ok) {
                        addToast(
                          lang === 'fa' ? '🎉 پاداش ماموریت دریافت شد!' : '🎉 Quest Claimed!',
                          `+${rewardCoins.toLocaleString('en-US')} 🧀${ms.bonusKeys > 0 ? ` + ${ms.bonusKeys} 🔑` : ''}`,
                          'levelup'
                        );
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-[11.5px] shadow-md active:scale-95 transition shrink-0"
                  >
                    {lang === 'fa' ? 'دریافت ✓' : 'Claim ✓'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                      ms.onGoAction();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-sky-300 font-extrabold text-[11px] shrink-0 transition"
                  >
                    {lang === 'fa' ? 'انجام' : 'Go'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-black/35 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isReady ? 'bg-emerald-400' : 'bg-sky-400'
                    }`}
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
                <span dir="ltr" className="text-[10px] font-black font-mono-num text-slate-300 shrink-0">
                  {ms.current}/{ms.target}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* =====================================================================
          5. SINGLE CLEAN COMPLETED QUESTS TOGGLE (ONLY GENUINELY CLAIMED QUESTS!)
          ===================================================================== */}
      <div className="space-y-2 pt-2">
        <div className="text-center">
          <button
            type="button"
            data-testid="toggle-completed-main-btn"
            onClick={() => {
              playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
              setShowCompletedMain((prev) => !prev);
            }}
            className="inline-block text-[12.5px] font-bold text-[#8E9EB8] hover:text-white border-b border-[#8E9EB8]/60 pb-0.5 transition"
          >
            {showCompletedMain
              ? fp.hideCompletedMainBtn
              : `${fp.showCompletedMainBtn} (${completedQuests.length})`}
          </button>
        </div>

        {showCompletedMain && (
          <div
            data-testid="completed-main-quests-list"
            className="bg-[#131C2E]/90 border border-white/[0.05] rounded-[16px] px-3 py-1 divide-y divide-white/[0.05]"
          >
            {completedQuests.length === 0 ? (
              <div className="py-5 text-center text-[12px] font-bold text-slate-400">
                {lang === 'fa'
                  ? 'هنوز هیچ ماموریتی تکمیل و دریافت نشده است.'
                  : 'No quests completed and claimed yet.'}
              </div>
            ) : (
              completedQuests.map((item) => {
                const dynamicReward = calculateDynamicQuestReward(
                  item.rewardMultiplier,
                  profitPerHour,
                  characterLevel,
                  activitySnapshot
                );
                return (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <QuestArtworkTile type={item.iconType} dimmed />
                      <span className={`text-[12.5px] font-semibold text-[#8B9BB4] ${isRtl ? 'text-right' : 'text-left'} truncate`}>
                        {getLocalizedCompletedTitle(item)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className="text-emerald-400 text-xs font-black">✓</span>
                      <GoldCoinIcon className="w-3.5 h-3.5 opacity-70 shrink-0" />
                      <span
                        dir="ltr"
                        className="text-[12px] font-bold font-mono-num text-[#8B9BB4]"
                      >
                        +{dynamicReward.toLocaleString('en-US')}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* =====================================================================
          MODAL 0: کد مورس (Daily Morse Challenge Modal — Reveals Question, then "فهمیدم" goes to Mining)
          ===================================================================== */}
      {showMorseChallengeModal && (
        <div
          data-testid="morse-challenge-modal"
          onClick={() => setShowMorseChallengeModal(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[26px] bg-[#1E293B] border-t border-white/15 px-5 pt-5 pb-7 space-y-4 shadow-[0_-16px_48px_rgba(0,0,0,0.9)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-[13px] bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                  <div className="flex items-center gap-1" dir="ltr">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-4 h-2.5 rounded-full bg-red-400" />
                  </div>
                </div>
                <div className={isRtl ? 'text-right' : 'text-left'}>
                  <h3 className="text-[17px] font-black text-white">{fp.morseModalTitle}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex items-center gap-1">
                      <GoldCoinIcon className="w-4 h-4" />
                      <span dir="ltr" className="text-xs font-extrabold text-[#FFC83D] font-mono-num">
                        +{todayMorseCipher.rewardCheese.toLocaleString('en-US')}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400">
                      • {fp.timeLimitOneMin}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMorseChallengeModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 text-white/80 hover:text-white flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Challenge Question (Zero Answer or Morse Code Shown) */}
            <div
              data-testid="daily-morse-quest-question"
              className={`bg-[#111827] border border-white/[0.08] rounded-2xl p-4 ${isRtl ? 'text-right' : 'text-left'} space-y-1.5`}
            >
              <div className="text-[11px] font-extrabold text-amber-400">
                {fp.todayChallengeLabel}
              </div>
              <p className="text-[13.5px] font-bold text-white leading-relaxed">
                {localizedMorseQuestion}
              </p>
            </div>

            {/* Understand CTA -> Goes to Mining Stage with Morse Mode Active */}
            <button
              type="button"
              data-testid="morse-challenge-understood-btn"
              disabled={isMorseClaimedToday || isMorseExhaustedToday}
              onClick={() => {
                if (isMorseClaimedToday || isMorseExhaustedToday) return;
                setShowMorseChallengeModal(false);
                useGameStore.setState({ morseModeActive: true, activeTab: 'mining' });
              }}
              className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#FFCC4D] via-[#FFA928] to-[#F2911B] disabled:opacity-45 text-white font-black text-[15px] shadow-[0_6px_20px_rgba(245,158,11,0.4)] active:scale-95 transition"
            >
              {fp.understoodBtn}
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 1: Daily Crypto Riddle Modal (15 Languages)
          ===================================================================== */}
      {showRiddleModal && (
        <div
          data-testid="daily-riddle-modal"
          onClick={() => setShowRiddleModal(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] bg-[#212C42] border-t border-white/15 px-5 pt-5 pb-7 space-y-4 shadow-[0_-16px_48px_rgba(0,0,0,0.9)] max-h-[88vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <QuestArtworkTile type="riddle" />
                <div className={isRtl ? 'text-right' : 'text-left'}>
                  <h3 className="text-[18px] font-black text-white">{fp.riddleCardTitle}</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <GoldCoinIcon className="w-4 h-4" />
                    <span dir="ltr" className="text-xs font-extrabold text-[#FFC83D] font-mono-num">
                      +{riddleReward.toLocaleString('en-US')}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">
                      • {fp.chancesLabel}: {riddleChancesLeft}/{MAX_DAILY_CHALLENGE_ATTEMPTS}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-xl bg-white/10 text-[11px] font-bold text-amber-300">
                  {lang === 'fa'
                    ? activeCalendarRiddleEntry.dateLabelFa
                    : activeCalendarRiddleEntry.dateLabelEn}
                </span>
                <button
                  type="button"
                  onClick={() => setShowRiddleModal(false)}
                  className="w-8 h-8 rounded-full bg-white/10 text-white/80 hover:text-white flex items-center justify-center text-sm font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Question Box */}
            <div className={`bg-[#141D2E] border border-amber-400/25 rounded-2xl p-4 ${isRtl ? 'text-right' : 'text-left'} space-y-1.5 shadow-inner`}>
              <div className="text-[11px] font-extrabold text-amber-400">
                ❓ {fp.todayChallengeLabel}
              </div>
              <p className="text-[13.5px] font-bold text-white leading-relaxed">
                {localizedActiveRiddle.question}
              </p>
            </div>

            {/* 4 Selectable Answer Options */}
            <div className="space-y-2">
              {localizedActiveRiddle.options.map((opt: string, idx: number) => {
                const isSelected = selectedRiddleOption === idx;
                const isCorrectOption = idx === localizedActiveRiddle.correctIndex;

                let btnStyle =
                  'bg-[#162033] border-white/10 text-white/90 hover:bg-[#1C2840]';
                if (isSelected) {
                  btnStyle =
                    'bg-[#2B3B5C] border-amber-400 text-white ring-1 ring-amber-400/50';
                }
                if (riddleResultState === 'correct' && isCorrectOption) {
                  btnStyle =
                    'bg-emerald-500/20 border-emerald-400 text-emerald-200 ring-1 ring-emerald-400';
                } else if (riddleResultState === 'wrong' && isSelected && !isCorrectOption) {
                  btnStyle =
                    'bg-red-500/20 border-red-400 text-red-200 ring-1 ring-red-400';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    data-testid={`riddle-option-${idx}`}
                    onClick={() => {
                      setSelectedRiddleOption(idx);
                      setRiddleResultState('idle');
                    }}
                    className={`w-full px-4 py-3 rounded-2xl border ${isRtl ? 'text-right' : 'text-left'} text-[13px] font-bold flex items-center justify-between gap-2 transition ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center text-[11px] shrink-0 ${
                        isSelected
                          ? 'border-amber-400 bg-amber-400 text-black font-black'
                          : 'border-white/25'
                      }`}
                    >
                      {isSelected ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            {riddleResultState === 'correct' && (
              <div className={`bg-emerald-500/15 border border-emerald-400/40 rounded-2xl p-3 ${isRtl ? 'text-right' : 'text-left'} text-xs font-bold text-emerald-200 leading-relaxed`}>
                ✅ {localizedActiveRiddle.explanation}
              </div>
            )}

            <button
              type="button"
              data-testid="submit-riddle-btn"
              disabled={selectedRiddleOption === null}
              onClick={() => {
                if (riddleResultState === 'correct') {
                  setShowRiddleModal(false);
                } else {
                  handleSubmitRiddle();
                }
              }}
              className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#FFCC4D] via-[#FFA928] to-[#F2911B] disabled:opacity-45 text-white font-black text-[15px] shadow-[0_6px_20px_rgba(245,158,11,0.45)] active:scale-95 transition"
            >
              {riddleResultState === 'correct'
                ? fp.closeBtn
                : fp.submitAnswerBtn(riddleReward.toLocaleString('en-US'))}
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: معمای تصویری (Minimal 365-Day Crypto Academy & Pro TradingView Chart)
          ===================================================================== */}
      {showChartModal && (() => {
        const minPrice = activeChart.yMin;
        const maxPrice = activeChart.yMax;
        const priceRange = Math.max(20, maxPrice - minPrice);

        // SVG Canvas is 360x200:
        // - Price plot region: x = 10..294, y = 14..154
        // - Volume histogram region: x = 10..294, y = 166..194
        // - Right-hand price scale axis: x = 298..356
        const priceToY = (p: number) => 152 - ((p - minPrice) / priceRange) * 134;
        const candleStep = 9.4;
        const startX = 15;
        const freezeX = startX + activeChart.candles.length * candleStep - 4.7;
        const levelY = priceToY(activeChart.levelLine.price);
        const isSupport = activeChart.levelLine.kind === 'support';

        const emaSeries = computeCandleEmaSeries(displayedCandles, 7);
        const emaPolylinePoints = emaSeries
          .map((val, idx) => `${(startX + idx * candleStep).toFixed(1)},${priceToY(val).toFixed(1)}`)
          .join(' ');
        const emaLastX = startX + (emaSeries.length - 1) * candleStep;
        const emaAreaPath =
          emaSeries.length > 1
            ? `M ${startX},${priceToY(emaSeries[0]).toFixed(1)} ` +
              emaSeries
                .map((val, idx) => `L ${(startX + idx * candleStep).toFixed(1)},${priceToY(val).toFixed(1)}`)
                .join(' ') +
              ` L ${emaLastX.toFixed(1)},158 L ${startX},158 Z`
            : '';

        const lastVisibleCandle =
          displayedCandles[displayedCandles.length - 1] || activeChart.candles[activeChart.candles.length - 1];
        const lastCloseY = priceToY(lastVisibleCandle.close);
        const lastCloseFormatted = formatNormalizedChartPrice(lastVisibleCandle.close, activeChart);

        const ohlcHigh = formatNormalizedChartPrice(lastVisibleCandle.high, activeChart);
        const ohlcLow = formatNormalizedChartPrice(lastVisibleCandle.low, activeChart);

        const gridPriceRatios = [0.84, 0.58, 0.34, 0.12];

        const predictionEval =
          chartRevealed && selectedDirection
            ? evaluateVisualChartPrediction(activeChart, selectedDirection)
            : null;

        return (
          <div
            data-testid="visual-chart-modal"
            onClick={() => setShowChartModal(false)}
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-end justify-center select-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-[26px] bg-[#0D1424] border-t border-white/12 px-4 pt-3.5 pb-6 space-y-3.5 shadow-[0_-20px_60px_rgba(0,0,0,0.95)] relative overflow-hidden"
            >
              {/* Top Grab Handle */}
              <div className="w-10 h-1 rounded-full bg-white/15 mx-auto" />

              {/* Clean Minimal Header Row */}
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[16.5px] font-black text-white tracking-tight shrink-0">
                  {fp.visualChartCardTitle}
                </h3>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.05] border border-white/[0.08]">
                    <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                    <span dir="ltr" className="text-[12px] font-black text-[#FFC83D] font-mono-num whitespace-nowrap">
                      +{chartReward.toLocaleString('en-US')}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={fp.closeBtn}
                    onClick={() => setShowChartModal(false)}
                    className="w-8 h-8 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white/80 hover:text-white flex items-center justify-center text-sm font-bold transition"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* STAGE 1: MINIMAL, CONCISE TEXT LESSON */}
              {chartModalStage === 'lesson' ? (
                <div data-testid="visual-lesson-stage" className="space-y-3.5">
                  <div className={`rounded-2xl bg-[#131D31] border border-white/[0.08] p-4 space-y-3 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <h4 className="text-[15px] font-black text-white leading-snug">
                      {localizedChartText.title}
                    </h4>

                    <p className="text-[13px] font-medium text-[#CBD5E1] leading-[1.8]">
                      {localizedChartText.lessonText}
                    </p>

                    <div className="pt-2.5 border-t border-white/[0.07] space-y-2 text-[12px]">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[#94A3B8] font-bold shrink-0">{fp.chartSignalLabel}</span>
                        <span className={`text-white font-bold ${isRtl ? 'text-left' : 'text-right'}`}>
                          {localizedChartText.whatToLookFor}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[#94A3B8] font-bold shrink-0">{fp.chartOutcomeLabel}</span>
                        <span
                          className={`font-black ${isRtl ? 'text-left' : 'text-right'} ${
                            activeChart.correctDirection === 'up' ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                          }`}
                        >
                          {localizedChartText.actionRule}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="visual-lesson-understood-btn"
                    onClick={() => setChartModalStage('chart')}
                    className="w-full min-h-[50px] rounded-2xl bg-gradient-to-l from-[#2563EB] to-[#0284C7] hover:brightness-110 text-white font-black text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(37,99,235,0.35)] active:scale-[0.98] transition"
                  >
                    <span>{fp.understoodBtn}</span>
                  </button>
                </div>
              ) : (
                /* STAGE 2: ULTRA-CLEAN TRADINGVIEW PRO CHART EXAMPLE */
                <div data-testid="visual-chart-stage" className="space-y-3">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <h4 className="text-[13.5px] font-black text-white leading-snug">
                      {localizedChartText.title}
                    </h4>

                    {!chartRevealed && (
                      <button
                        type="button"
                        data-testid="back-to-lesson-btn"
                        onClick={() => setChartModalStage('lesson')}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.10] border border-white/10 text-[11px] font-bold text-[#38BDF8] whitespace-nowrap shrink-0 transition"
                      >
                        {fp.chartLessonBtn}
                      </button>
                    )}
                  </div>

                  {/* Pro TradingView / Binance Mobile Terminal */}
                  <div
                    dir="ltr"
                    className="w-full rounded-2xl bg-[#080C14] border border-white/[0.10] overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.7)]"
                  >
                    {/* Single-Line Terminal Top Bar */}
                    <div className="px-3 h-8 bg-[#0E1525] border-b border-white/[0.07] flex items-center justify-between gap-2 text-[10px] font-mono-num whitespace-nowrap overflow-hidden">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-black text-white tracking-tight">
                          {activeChart.pair.replace(/\s+/g, '')}
                        </span>
                        <span className="text-white/25">·</span>
                        <span className="font-bold text-[#94A3B8]">
                          {activeChart.timeframe}
                        </span>
                        <span className="text-white/25">·</span>
                        <span className="font-bold text-[#38BDF8]">
                          EMA20
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-[9.5px] text-[#94A3B8] shrink-0">
                        <span>H <strong className="text-[#0ECB81]">{ohlcHigh}</strong></span>
                        <span>L <strong className="text-[#F6465D]">{ohlcLow}</strong></span>
                        <span>C <strong className="text-white">{lastCloseFormatted}</strong></span>
                      </div>
                    </div>

                    {/* Aspect-Locked SVG Terminal Canvas (Zero Overlapping Text!) */}
                    <div className="relative w-full aspect-[16/9]">
                      <svg
                        direction="ltr"
                        viewBox="0 0 360 200"
                        preserveAspectRatio="xMidYMid meet"
                        className="w-full h-full"
                        fill="none"
                      >
                        <defs>
                          <linearGradient id="emaAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.10" />
                            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        {/* Right Price Scale Column */}
                        <rect
                          x="298"
                          y="0"
                          width="62"
                          height="200"
                          fill="rgba(14,21,37,0.75)"
                        />
                        <line
                          x1="298"
                          y1="0"
                          x2="298"
                          y2="200"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="1"
                        />

                        {/* Horizontal Grid Lines + Right-Axis Tabular Price Labels */}
                        {gridPriceRatios.map((ratio, idx) => {
                          const pVal = minPrice + priceRange * ratio;
                          const gy = priceToY(pVal);
                          const collidesWithLevelPill = Math.abs(gy - levelY) < 13;
                          return (
                            <g key={`grid-${idx}`}>
                              <line
                                x1="6"
                                y1={gy}
                                x2="298"
                                y2={gy}
                                stroke="rgba(255,255,255,0.04)"
                                strokeWidth="1"
                              />
                              {!collidesWithLevelPill && (
                                <text
                                  x="304"
                                  y={gy + 3}
                                  fill="#64748B"
                                  fontSize="7.8"
                                  fontWeight="700"
                                  fontFamily="monospace"
                                >
                                  {formatNormalizedChartPrice(pVal, activeChart)}
                                </text>
                              )}
                            </g>
                          );
                        })}

                        {/* Volume Pane Divider Line */}
                        <line
                          x1="6"
                          y1="162"
                          x2="298"
                          y2="162"
                          stroke="rgba(255,255,255,0.06)"
                          strokeWidth="1"
                        />
                        <text
                          x="304"
                          y="182"
                          fill="#475569"
                          fontSize="7"
                          fontWeight="700"
                          fontFamily="monospace"
                        >
                          VOL
                        </text>

                        {/* Subtle EMA Area Depth Fill */}
                        {emaAreaPath && <path d={emaAreaPath} fill="url(#emaAreaGrad)" />}

                        {/* Key Support or Resistance Line + Right-Axis Price Tag */}
                        <line
                          x1="6"
                          y1={levelY}
                          x2="298"
                          y2={levelY}
                          stroke={isSupport ? '#0ECB81' : '#F6465D'}
                          strokeOpacity="0.8"
                          strokeDasharray="4 3"
                          strokeWidth="1.25"
                        />
                        <text
                          x="12"
                          y={isSupport ? Math.min(157, levelY + 10.5) : Math.max(12, levelY - 4.5)}
                          fill={isSupport ? '#0ECB81' : '#F6465D'}
                          fontSize="8"
                          fontWeight="800"
                        >
                          {localizedChartText.levelLabel}
                        </text>
                        <rect
                          x="299"
                          y={levelY - 6}
                          width="58"
                          height="12"
                          rx="2"
                          fill={isSupport ? '#0ECB81' : '#F6465D'}
                        />
                        <text
                          x="328"
                          y={levelY + 2.8}
                          textAnchor="middle"
                          fill="#080C14"
                          fontSize="7.4"
                          fontWeight="900"
                          fontFamily="monospace"
                        >
                          {formatNormalizedChartPrice(activeChart.levelLine.price, activeChart)}
                        </text>

                        {/* Decision Separator Vertical Line + Minimal (?) Circle Before Reveal */}
                        <line
                          x1={freezeX}
                          y1="8"
                          x2={freezeX}
                          y2="194"
                          stroke="rgba(255,255,255,0.16)"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                        {!chartRevealed && (
                          <g>
                            <circle
                              cx={(freezeX + 298) / 2}
                              cy="84"
                              r="13"
                              fill="rgba(14,21,37,0.9)"
                              stroke="rgba(56,189,248,0.38)"
                              strokeWidth="1.2"
                            />
                            <text
                              x={(freezeX + 298) / 2}
                              y="89"
                              textAnchor="middle"
                              fill="#38BDF8"
                              fontSize="14"
                              fontWeight="900"
                            >
                              ؟
                            </text>
                          </g>
                        )}

                        {/* Smooth EMA-20 Indicator Curve */}
                        {emaPolylinePoints && (
                          <polyline
                            points={emaPolylinePoints}
                            fill="none"
                            stroke="#38BDF8"
                            strokeWidth="1.35"
                            strokeOpacity="0.85"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}

                        {/* Clean Swing Touch-Point Rings (Zero Cluttered Boxes!) */}
                        {activeChart.touchPointIndices.map((tpIdx) => {
                          const tpCandle = activeChart.candles[tpIdx];
                          if (!tpCandle) return null;
                          const tpX = startX + tpIdx * candleStep;
                          const tpY = priceToY(isSupport ? tpCandle.low : tpCandle.high);
                          return (
                            <circle
                              key={`tp-${tpIdx}`}
                              cx={tpX}
                              cy={tpY}
                              r="4.5"
                              fill="none"
                              stroke="#FFC83D"
                              strokeOpacity="0.85"
                              strokeWidth="1.2"
                            />
                          );
                        })}

                        {/* Bottom Volume Histogram Bars + Sharp Candlesticks */}
                        {displayedCandles.map((c, idx) => {
                          const xCenter = startX + idx * candleStep;
                          const isBull = c.close >= c.open;
                          const color = isBull ? '#0ECB81' : '#F6465D';
                          const yHigh = priceToY(c.high);
                          const yLow = priceToY(c.low);
                          const yTop = priceToY(Math.max(c.open, c.close));
                          const yBot = priceToY(Math.min(c.open, c.close));
                          const bodyHeight = Math.max(2.4, yBot - yTop);

                          const volPct = Math.max(20, Math.min(100, c.volume || 50)) / 100;
                          const volHeight = Math.max(3, volPct * 24);
                          const volY = 194 - volHeight;

                          return (
                            <g key={`candle-${idx}`}>
                              {/* Volume Bar */}
                              <rect
                                x={xCenter - 2.6}
                                y={volY}
                                width="5.2"
                                height={volHeight}
                                rx="0.5"
                                fill={color}
                                fillOpacity="0.32"
                              />
                              {/* Candle Wick */}
                              <line
                                x1={xCenter}
                                y1={yHigh}
                                x2={xCenter}
                                y2={yLow}
                                stroke={color}
                                strokeWidth="1.2"
                              />
                              {/* Candle Body */}
                              <rect
                                x={xCenter - 2.9}
                                y={yTop}
                                width="5.8"
                                height={bodyHeight}
                                rx="0.6"
                                fill={color}
                              />
                            </g>
                          );
                        })}

                        {/* Live Current Close Price Line & Dot */}
                        <line
                          x1={startX + (displayedCandles.length - 1) * candleStep}
                          y1={lastCloseY}
                          x2="298"
                          y2={lastCloseY}
                          stroke="#38BDF8"
                          strokeOpacity="0.5"
                          strokeDasharray="2 2"
                          strokeWidth="0.9"
                        />
                        <circle
                          cx={startX + (displayedCandles.length - 1) * candleStep}
                          cy={lastCloseY}
                          r="2.4"
                          fill="#38BDF8"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Minimal Decision Buttons Directly Below Chart (Removed Extra Text Row!) */}
                  {!chartRevealed ? (
                    <div className="grid grid-cols-2 gap-3 pt-0.5">
                      <button
                        type="button"
                        data-testid="chart-predict-up-btn"
                        disabled={isRebusLockedToday || isRebusExhaustedToday}
                        onClick={() => handleSubmitChartPrediction('up')}
                        className="min-h-[50px] px-4 rounded-2xl bg-gradient-to-b from-[#0ECB81]/25 to-[#0ECB81]/12 hover:from-[#0ECB81]/35 hover:to-[#0ECB81]/20 border border-[#0ECB81]/60 text-[#0ECB81] font-black text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(14,203,129,0.18)] active:scale-95 transition"
                      >
                        <span>{fp.chartPredictUpBtn}</span>
                        <span className="text-xs">▲</span>
                      </button>

                      <button
                        type="button"
                        data-testid="chart-predict-down-btn"
                        disabled={isRebusLockedToday || isRebusExhaustedToday}
                        onClick={() => handleSubmitChartPrediction('down')}
                        className="min-h-[50px] px-4 rounded-2xl bg-gradient-to-b from-[#F6465D]/25 to-[#F6465D]/12 hover:from-[#F6465D]/35 hover:to-[#F6465D]/20 border border-[#F6465D]/60 text-[#F6465D] font-black text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(246,70,93,0.18)] active:scale-95 transition"
                      >
                        <span>{fp.chartPredictDownBtn}</span>
                        <span className="text-xs">▼</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {predictionEval && (
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 border space-y-1 ${isRtl ? 'text-right' : 'text-left'} ${
                            predictionEval.isCorrect
                              ? 'bg-[#0ECB81]/10 border-[#0ECB81]/35'
                              : 'bg-[#F6465D]/10 border-[#F6465D]/35'
                          }`}
                        >
                          <div
                            className={`text-[13.5px] font-black ${
                              predictionEval.isCorrect ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                            }`}
                          >
                            {lang === 'fa'
                              ? predictionEval.headlineFa
                              : predictionEval.isCorrect
                                ? fp.chartCorrectHeadline
                                : fp.chartWrongHeadline}
                          </div>
                          <p className="text-[11.5px] font-semibold text-[#E2E8F0] leading-relaxed">
                            {localizedChartText.postRevealAnalysis}
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid="submit-chart-prediction-btn"
                        onClick={() => {
                          if (!TEMPORARY_UNLIMITED_CHART_TEST_MODE && (isRebusLockedToday || isRebusExhaustedToday)) {
                            setShowChartModal(false);
                            return;
                          }
                          setChartIdx((prev) => (prev + 1) % VISUAL_CHART_SCENARIOS.length);
                          setSelectedDirection(null);
                          setChartRevealed(false);
                          setChartModalStage('lesson');
                        }}
                        className="w-full min-h-[48px] rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-white font-black text-[14px] active:scale-[0.98] transition"
                      >
                        {fp.closeBtn}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* =====================================================================
          MODAL 3: Standard Action Sheet (Multi-Platform Quests & Timed Campaigns)
          ===================================================================== */}
      {selectedTodo && (
        <div
          data-testid="quest-action-modal"
          onClick={() => setSelectedTodo(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] bg-[#212C42] border-t border-white/15 px-5 pt-5 pb-7 space-y-3.5 shadow-[0_-16px_48px_rgba(0,0,0,0.85)] text-center"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <QuestArtworkTile type={selectedTodo.badgeType} />
                <div className="text-right min-w-0">
                  <h3 className="text-[15.5px] font-black text-white truncate">
                    {selectedTodo.titleFa}
                  </h3>
                  {selectedTodo.externalHandle && (
                    <div dir="ltr" className="text-[11px] font-bold text-[#38BDF8] truncate text-right font-mono-num">
                      {selectedTodo.externalHandle}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTodo(null)}
                className="w-8 h-8 rounded-full bg-white/10 text-white/80 hover:text-white flex items-center justify-center text-sm font-bold shrink-0"
              >
                ✕
              </button>
            </div>

            <p className="text-[13px] font-medium text-[#9BAAC4] leading-relaxed text-right">
              {selectedTodo.descFa}
            </p>

            {/* Schedule Window & Capacity Metadata */}
            {(selectedTodo.startDateIso || selectedTodo.endDateIso || (selectedTodo.maxCompletionsCap || 0) > 0) && (
              <div className="rounded-[14px] bg-[#162033] border border-white/[0.07] px-3.5 py-2.5 flex items-center justify-between text-[11px] font-bold text-[#8FA0BF]">
                <span>بازه زمانی ماموریت:</span>
                <span dir="ltr" className="font-mono-num text-white">
                  {selectedTodo.startDateIso || '2026-10-01'} → {selectedTodo.endDateIso || '2026-12-31'}
                </span>
              </div>
            )}

            {(selectedTodo.maxCompletionsCap || 0) > 0 && (
              <div className="rounded-[14px] bg-[#162033] border border-white/[0.07] px-3.5 py-2 flex items-center justify-between text-[11px] font-bold text-[#8FA0BF]">
                <span>ظرفیت انجام ماموریت:</span>
                <span dir="ltr" className="font-mono-num text-emerald-400">
                  {(selectedTodo.currentCompletionsCount || 0).toLocaleString('en-US')} /{' '}
                  {(selectedTodo.maxCompletionsCap || 0).toLocaleString('en-US')}
                </span>
              </div>
            )}

            {selectedTodo.externalHandle && (() => {
              const handleUrl = selectedTodo.externalHandle.startsWith('http')
                ? selectedTodo.externalHandle
                : `https://t.me/${selectedTodo.externalHandle.replace(/^@/, '')}`;
              const ytMatch = handleUrl.match(
                /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
              );
              const ytVideoId = ytMatch?.[1] || null;

              return (
                <div className="space-y-2.5">
                  {/* 8. Lightweight YouTube Cover Facade: Only loads heavy YouTube iframe/link after user clicks */}
                  {ytVideoId && (
                    <a
                      href={handleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="lite-youtube-facade"
                      className="group relative block w-full h-40 rounded-2xl overflow-hidden bg-[#0F172A] border border-white/15 shadow-lg"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${ytVideoId}/hqdefault.jpg`}
                        alt={selectedTodo.titleFa}
                        width={480}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col items-center justify-center">
                        <div className="w-14 h-10 rounded-xl bg-[#FF0000] flex items-center justify-center shadow-[0_4px_18px_rgba(255,0,0,0.65)] group-hover:scale-110 transition-transform">
                          <svg viewBox="0 0 24 24" className="w-6 h-6 text-white ml-0.5" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                        <span className="mt-2 text-[11px] font-black text-white/95 bg-black/55 px-2.5 py-0.5 rounded-full">
                          ▶ کلیک برای پخش ویدیو (Lite Cover)
                        </span>
                      </div>
                    </a>
                  )}
                  <a
                    href={handleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-2.5 rounded-[14px] bg-[#2492FF]/20 border border-[#2492FF]/45 text-[#38BDF8] font-black text-[13px] hover:bg-[#2492FF]/30 transition"
                  >
                    {fp.openQuestLinkBtn(selectedTodo.externalHandle)}
                  </a>
                </div>
              );
            })()}

            {selectedTodo.secretCode && (
              <input
                type="text"
                dir="ltr"
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
                placeholder="SECRET CODE"
                className="w-full bg-[#10192B] border border-white/15 rounded-2xl px-4 py-3 text-sm font-mono-num text-white text-center uppercase"
              />
            )}

            <div dir="ltr" className="flex items-center justify-center gap-1.5 py-1">
              <GoldCoinIcon className="w-7 h-7" />
              <span className="text-[22px] font-black text-[#FFC83D] font-mono-num">
                +{resolveQuestCoinsReward(selectedTodo).toLocaleString('en-US')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleCompleteActionSheetQuest(selectedTodo)}
              className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#FFCC4D] via-[#FFA928] to-[#F2911B] text-white font-black text-[15px] shadow-[0_6px_20px_rgba(245,158,11,0.45)] active:scale-95 transition"
            >
              {fp.verifyQuestBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
