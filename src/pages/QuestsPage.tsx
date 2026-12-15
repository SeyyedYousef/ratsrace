import React, { useEffect, useMemo, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS } from '../shared/config/gameData';
import { GoldCoinIcon } from '../widgets/HeaderStatsWidget';
import { RatsRaceLogo } from '../shared/ui/RatsRaceLogo';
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
} from '../shared/lib/morseCipherEngine';
import {
  MAX_VISUAL_CHART_DAILY_ATTEMPTS,
  TOTAL_VISUAL_CRYPTO_LESSONS,
  VISUAL_CHART_SCENARIOS,
  computeCandleEmaSeries,
  evaluateVisualChartPrediction,
  formatNormalizedChartPrice,
} from '../shared/lib/visualChartChallengeEngine';
import {
  UserActivitySnapshot,
  calculateDynamicScaledReward,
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
  buildUserAuthHeaders,
  isSyntheticGuestTelegramId,
} from '../shared/lib/tonAndTelegramClientUtils';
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

const INITIAL_TODO_QUESTS: TodoQuestItem[] = [];

const LEGACY_DEMO_QUEST_IDS = new Set([
  'sponsor_vip_channel_1',
  'sponsor_insta_reel_2',
  'sponsor_x_retweet_3',
  'todo_bybit',
  'todo_youtube_alpha',
]);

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

  interface EssentialQuestSpec {
    id: string;
    titleFa: string;
    titleEn: string;
    current: number;
    target: number;
    rewardMultiplier: number;
    bonusKeys: number;
    iconType: CompletedQuestItem['iconType'];
    onGoAction: () => void;
  }

  // ONLY genuinely essential core account/ecosystem tasks (zero fluffy filler quests!)
  const milestoneQuests = useMemo<EssentialQuestSpec[]>(
    () => [
      {
        id: 'ms_wallet',
        titleFa: 'اتصال کیف پول شبکه TON',
        titleEn: 'Connect TON Wallet',
        current: walletAddress ? 1 : 0,
        target: 1,
        rewardMultiplier: 1.0,
        bonusKeys: 1,
        iconType: 'ton_wallet',
        onGoAction: () => setTab('airdrop'),
      },
      {
        id: 'ms_friends_3',
        titleFa: 'دعوت از ۳ دوست به RatsRace',
        titleEn: 'Invite 3 Friends',
        current: Math.min(3, referralsCount || 0),
        target: 3,
        rewardMultiplier: 2.0,
        bonusKeys: 1,
        iconType: 'friends10',
        onGoAction: () => setTab('friends'),
      },
      {
        id: 'ms_community',
        titleFa: 'عضویت در یک جامعه تلگرامی',
        titleEn: 'Join a Community',
        current: joinedCommunityId ? 1 : 0,
        target: 1,
        rewardMultiplier: 0.75,
        bonusKeys: 0,
        iconType: 'tg_channel',
        onGoAction: () => {
          setCitySubScreen('communities');
          setTab('city');
        },
      },
      {
        id: 'ms_pvp_1',
        titleFa: 'اولین پیروزی در نبرد مذاکره',
        titleEn: 'Win Your First PvP Duel',
        current: Math.min(1, negotiationWins || 0),
        target: 1,
        rewardMultiplier: 0.85,
        bonusKeys: 0,
        iconType: 'pvp10',
        onGoAction: () => {
          setCitySubScreen('pvp');
          setTab('city');
        },
      },
    ],
    [walletAddress, referralsCount, joinedCommunityId, negotiationWins, setTab, setCitySubScreen]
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
      if (sq && (claimedSet.has(sq.id) || claimedSet.has(`sponsor_${sq.id}`)) && !seen.has(sq.id)) {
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
    const sponsorEnabled = botOwnerConfig?.sponsorQuestsEnabled !== false;
    const activeSponsorPool =
      sponsorEnabled && Array.isArray(customSponsorQuests)
        ? customSponsorQuests.filter((q) => q && q.id && !LEGACY_DEMO_QUEST_IDS.has(q.id))
        : [];

    const sponsorMapped: TodoQuestItem[] = activeSponsorPool
      .filter((sq) => {
        if (claimedSet.has(sq.id) || claimedSet.has(`sponsor_${sq.id}`)) return false;
        if (completedQuests.some((cq) => cq.id === sq.id)) return false;
        const status = getQuestScheduleStatus(sq);
        if (status !== 'active') return false;
        // Geo / Language Targeting Filter (100M+ Sponsor Engine)
        if (
          Array.isArray(sq.targetLanguages) &&
          sq.targetLanguages.length > 0 &&
          !sq.targetLanguages.includes('all') &&
          !sq.targetLanguages.includes(lang)
        ) {
          return false;
        }
        return true;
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

    const validTodoQuests = todoQuests.filter(
      (q) => !LEGACY_DEMO_QUEST_IDS.has(q.id) && !claimedSet.has(q.id)
    );
    return [...sponsorMapped, ...validTodoQuests];
  }, [todoQuests, customSponsorQuests, completedQuests, claimedSet, botOwnerConfig?.sponsorQuestsEnabled, lang]);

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
  const [questOpenedAtMap, setQuestOpenedAtMap] = useState<Record<string, number>>({});
  const [verifyingQuestId, setVerifyingQuestId] = useState<string | null>(null);
  const [questTickNow, setQuestTickNow] = useState(() => Date.now());

  useEffect(() => {
    if (!selectedTodo || selectedTodo.verificationType !== 'timer_delay') return;
    const t = window.setInterval(() => setQuestTickNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [selectedTodo]);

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
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      if (TEMPORARY_UNLIMITED_CHART_TEST_MODE) {
        addToast(fp.chartLostToast, '', 'warning');
        return;
      }
      recordRebusFailedAttempt();
      addToast(fp.chartLostToast, '00:00 UTC', 'error');
      return;
    }

    playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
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

  const handleCompleteActionSheetQuest = async (quest: TodoQuestItem) => {
    const claimKey = quest.id.startsWith('sponsor_') ? `sponsor_${quest.id}` : quest.id;
    if (claimedSet.has(quest.id) || claimedSet.has(claimKey)) {
      setSelectedTodo(null);
      return;
    }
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

    if (quest.verificationType === 'timer_delay') {
      const openedAt = questOpenedAtMap[quest.id] || 0;
      const elapsed = openedAt ? Date.now() - openedAt : 0;
      if (!openedAt || elapsed < 10_000) {
        const remainSec = Math.max(1, Math.ceil((10_000 - elapsed) / 1000));
        addToast(
          lang === 'fa' ? 'تایمر بازدید در حال اجراست' : 'Visit Verification Timer',
          lang === 'fa'
            ? `ابتدا لینک را باز کنید و ${remainSec} ثانیه صبر نمایید.`
            : `Please open the link first and wait ${remainSec}s.`,
          'warning'
        );
        return;
      }
    }

    if (quest.secretCode && secretInput.trim().toUpperCase() !== quest.secretCode.trim().toUpperCase()) {
      addToast(fp.wrongSecretCodeToast, '', 'error');
      return;
    }

    const currentTid = useGameStore.getState().telegramId;
    if (
      quest.verificationType === 'telegram_api_check' &&
      quest.externalHandle &&
      currentTid > 0 &&
      !isSyntheticGuestTelegramId(currentTid)
    ) {
      setVerifyingQuestId(quest.id);
      try {
        const verifyRes = await fetch('/api/telegram/verify-channel-member', {
          method: 'POST',
          headers: buildUserAuthHeaders(),
          body: JSON.stringify({
            telegramId: currentTid,
            channelUsername: quest.externalHandle,
          }),
        });
        const verifyJson = (await verifyRes.json().catch(() => null)) as {
          ok?: boolean;
          isMember?: boolean;
          mode?: string;
        } | null;
        if (verifyRes.ok && verifyJson?.ok && verifyJson.mode !== 'bot_not_configured' && !verifyJson.isMember) {
          addToast(
            lang === 'fa' ? 'عضویت در کانال تایید نشد' : 'Membership Not Verified',
            lang === 'fa'
              ? 'لطفاً ابتدا عضو کانال شوید و سپس دکمه بررسی را بزنید.'
              : 'Please join the Telegram channel first, then verify.',
            'warning'
          );
          return;
        }
      } catch {
        // Offline / transient network fallback
      } finally {
        setVerifyingQuestId(null);
      }
    }

    const rewardCoins = resolveQuestCoinsReward(quest);
    const bonusKeys = Math.max(0, quest.bonusKeys || 0);
    const bonusTickets = Math.max(0, quest.bonusTickets || 0);

    if (quest.id.startsWith('sponsor_')) {
      try {
        const compRes = await fetch('/api/quests/sponsor-complete', {
          method: 'POST',
          headers: buildUserAuthHeaders(),
          body: JSON.stringify({ questId: quest.id, telegramId: currentTid }),
        });
        const compJson = (await compRes.json().catch(() => null)) as {
          ok?: boolean;
          alreadyCompleted?: boolean;
        } | null;
        if (compRes.status === 409 || compJson?.alreadyCompleted) {
          claimTaskReward(claimKey, 0, 0, 0);
          setSelectedTodo(null);
          return;
        }
      } catch {
        // Offline fallback still marks locally
      }
      ownerIncrementSponsorQuestCompletion(quest.id);
    }

    const claimedOk = claimTaskReward(claimKey, rewardCoins, bonusKeys, bonusTickets);
    if (!claimedOk) {
      setSelectedTodo(null);
      return;
    }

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
      className="px-4 pt-3 pb-12 space-y-5 select-none"
    >
      {/* =====================================================================
          1. CLEAN MINIMAL HERO HEADER (ZERO MULTIPLIER CLUTTER)
          ===================================================================== */}
      <div className="text-center pt-1">
        <h1 className="text-[24px] sm:text-[26px] font-black text-white tracking-tight">
          {fp.questsHeroTitle}
        </h1>
      </div>

      {/* =====================================================================
          2. EXECUTIVE DAILY REWARD CARD (UNIFIED RATSRACE CREST)
          ===================================================================== */}
      <button
        type="button"
        data-testid="daily-reward-banner"
        onClick={() => {
          playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
          onOpenDailyStreak?.();
        }}
        className={`w-full relative rounded-[20px] px-4 py-3.5 flex items-center justify-between gap-3 active:scale-[0.985] transition border overflow-hidden ${
          isDailyRewardClaimedToday
            ? 'bg-[#151E31] border-white/[0.08]'
            : 'bg-gradient-to-l from-[#2E2211] via-[#221C18] to-[#151E31] border-amber-400/45 shadow-[0_10px_28px_rgba(245,158,11,0.18)]'
        }`}
      >
        {!isDailyRewardClaimedToday && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-amber-400/20 blur-2xl"
          />
        )}

        <div className="relative z-10 flex items-center gap-3.5 min-w-0 flex-1">
          {/* Unified RatsRace Coin Medallion */}
          <div
            className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center border ${
              isDailyRewardClaimedToday
                ? 'bg-emerald-500/10 border-emerald-400/25'
                : 'bg-amber-400/15 border-amber-300/40 shadow-[0_0_20px_rgba(251,191,36,0.25)]'
            }`}
          >
            <RatsRaceLogo variant="emblem" className="w-8 h-8" />
          </div>

          <div className={`min-w-0 flex-1 ${isRtl ? 'text-right' : 'text-left'} space-y-1`}>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[15px] font-black text-white leading-none">
                {fp.dailyRewardTitle}
              </span>
              {!isDailyRewardClaimedToday ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                  {lang === 'fa' ? 'آماده دریافت' : 'READY'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-black">
                  {lang === 'fa' ? 'دریافت شد ✓' : 'Claimed ✓'}
                </span>
              )}
            </div>
            <div className="text-[11.5px] font-semibold text-[#94A3B8] truncate">
              {isDailyRewardClaimedToday ? (
                <span>
                  {fp.dailyRewardCooldown}{' '}
                  <span dir="ltr" className="font-mono-num text-slate-300 font-bold">
                    {formatTimer(secondsLeft)}
                  </span>
                </span>
              ) : lang === 'fa' ? (
                `روز ${streakDay} استریک • برای دریافت سکه روزانه لمس کن`
              ) : (
                fp.dailyRewardReady
              )}
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 20 20"
          className={`relative z-10 w-4 h-4 shrink-0 ${
            isDailyRewardClaimedToday ? 'text-slate-500' : 'text-amber-300'
          } ${isRtl ? '' : 'rotate-180'}`}
          fill="none"
        >
          <path
            d="M12.5 5L7.5 10L12.5 15"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* =====================================================================
          3. THREE MINIMAL DAILY CHALLENGE TILES (مورس • معمای روز • معمای تصویری)
          ===================================================================== */}
      <div
        data-testid="daily-three-challenges-grid"
        className="grid grid-cols-3 gap-2.5"
      >
        {/* TILE 1: کد مورس */}
        <button
          type="button"
          data-testid="daily-morse-quest-card"
          disabled={isMorseClaimedToday || isMorseExhaustedToday}
          onClick={() => {
            if (isMorseClaimedToday || isMorseExhaustedToday) return;
            playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
            setShowMorseChallengeModal(true);
          }}
          className={`rounded-[18px] border px-2.5 py-3.5 flex flex-col items-center justify-between gap-2.5 text-center transition ${
            isMorseClaimedToday
              ? 'bg-[#131C2D] border-emerald-500/25 cursor-not-allowed opacity-80'
              : isMorseExhaustedToday
                ? 'bg-[#131C2D] border-rose-500/25 cursor-not-allowed opacity-70'
                : 'bg-[#161F32] hover:bg-[#1C2840] border-white/[0.08] active:scale-[0.97]'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center shrink-0">
            <div className="flex items-center gap-1" dir="ltr">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-3.5 h-2 rounded-full bg-rose-400" />
            </div>
          </div>

          <span className="text-[12px] font-black text-white leading-tight">
            {fp.morseCardTitle}
          </span>

          <span
            dir={isMorseClaimedToday || isMorseExhaustedToday ? (isRtl ? 'rtl' : 'ltr') : 'ltr'}
            data-testid="daily-morse-card-timer"
            className={`text-[10px] font-bold font-mono-num tracking-tight ${
              isMorseClaimedToday
                ? 'text-emerald-400'
                : isMorseExhaustedToday
                  ? 'text-rose-400'
                  : 'text-[#8394B0]'
            }`}
          >
            {isMorseClaimedToday
              ? fp.statusCompleted
              : isMorseExhaustedToday
                ? fp.statusExhausted
                : formatTimer(secondsLeft)}
          </span>
        </button>

        {/* TILE 2: معمای روز */}
        <button
          type="button"
          data-testid="daily-riddle-quest-card"
          disabled={riddleSolvedToday || isRiddleExhaustedToday}
          onClick={() => {
            if (riddleSolvedToday || isRiddleExhaustedToday) return;
            playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
            setSelectedRiddleOption(null);
            setRiddleResultState('idle');
            setShowRiddleModal(true);
          }}
          className={`rounded-[18px] border px-2.5 py-3.5 flex flex-col items-center justify-between gap-2.5 text-center transition ${
            riddleSolvedToday
              ? 'bg-[#131C2D] border-emerald-500/25 cursor-not-allowed opacity-80'
              : isRiddleExhaustedToday
                ? 'bg-[#131C2D] border-rose-500/25 cursor-not-allowed opacity-70'
                : 'bg-[#161F32] hover:bg-[#1C2840] border-white/[0.08] active:scale-[0.97]'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center shrink-0">
            <span className="text-[18px] font-black text-amber-400 leading-none">?</span>
          </div>

          <span className="text-[12px] font-black text-white leading-tight">
            {fp.riddleCardTitle}
          </span>

          <span
            dir={riddleSolvedToday || isRiddleExhaustedToday ? (isRtl ? 'rtl' : 'ltr') : 'ltr'}
            data-testid="daily-riddle-card-timer"
            className={`text-[10px] font-bold font-mono-num tracking-tight ${
              riddleSolvedToday
                ? 'text-emerald-400'
                : isRiddleExhaustedToday
                  ? 'text-rose-400'
                  : 'text-[#8394B0]'
            }`}
          >
            {riddleSolvedToday
              ? fp.statusCompleted
              : isRiddleExhaustedToday
                ? fp.statusExhausted
                : formatTimer(secondsLeft)}
          </span>
        </button>

        {/* TILE 3: معمای تصویری */}
        <button
          type="button"
          data-testid="daily-rebus-quest-card"
          disabled={isRebusLockedToday || isRebusExhaustedToday}
          onClick={() => {
            if (isRebusLockedToday || isRebusExhaustedToday) return;
            playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
            setSelectedDirection(null);
            setChartRevealed(false);
            setChartModalStage('lesson');
            setShowChartModal(true);
          }}
          className={`rounded-[18px] border px-2.5 py-3.5 flex flex-col items-center justify-between gap-2.5 text-center transition ${
            isRebusLockedToday
              ? 'bg-[#131C2D] border-emerald-500/25 cursor-not-allowed opacity-80'
              : isRebusExhaustedToday
                ? 'bg-[#131C2D] border-rose-500/25 cursor-not-allowed opacity-70'
                : 'bg-[#161F32] hover:bg-[#1C2840] border-white/[0.08] active:scale-[0.97]'
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <line x1="7.5" y1="6" x2="7.5" y2="19" stroke="#F6465D" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="5.5" y="9" width="4" height="6.5" rx="1" fill="#F6465D" />
              <line x1="16" y1="4.5" x2="16" y2="18" stroke="#0ECB81" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="14" y="6.5" width="4" height="8" rx="1" fill="#0ECB81" />
            </svg>
          </div>

          <span className="text-[12px] font-black text-white leading-tight">
            {fp.visualChartCardTitle}
          </span>

          <span
            dir={isRebusLockedToday || isRebusExhaustedToday ? (isRtl ? 'rtl' : 'ltr') : 'ltr'}
            data-testid="daily-rebus-card-timer"
            className={`text-[10px] font-bold font-mono-num tracking-tight ${
              isRebusLockedToday
                ? 'text-emerald-400'
                : isRebusExhaustedToday
                  ? 'text-rose-400'
                  : 'text-[#8394B0]'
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
          4. GRAND DAILY 4/4 COMPLETION REWARD CARD
          ===================================================================== */}
      {(() => {
        const dailyTasksList = [
          { id: 'daily_coin', label: lang === 'fa' ? 'روزانه' : 'Daily', done: isDailyRewardClaimedToday },
          { id: 'morse', label: lang === 'fa' ? 'مورس' : 'Morse', done: isMorseClaimedToday },
          { id: 'riddle', label: lang === 'fa' ? 'معما' : 'Riddle', done: riddleSolvedToday },
          { id: 'chart', label: lang === 'fa' ? 'چارت' : 'Chart', done: isRebusLockedToday },
        ];
        const completedDaily4Count = dailyTasksList.filter((d) => d.done).length;
        const allFourDailyDone = completedDaily4Count === 4;

        return (
          <div
            data-testid="daily-all-quests-card"
            className={`rounded-[18px] p-3.5 space-y-3 border transition ${
              allFourDailyDone && !isGrandDailyBonusClaimedToday
                ? 'bg-gradient-to-br from-[#2B2214] via-[#1C2136] to-[#151E31] border-amber-400/50 shadow-[0_8px_24px_rgba(251,191,36,0.16)]'
                : 'bg-[#161F32] border-white/[0.07]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-11 h-11 rounded-xl bg-amber-400/12 border border-amber-400/25 shrink-0 flex items-center justify-center">
                  <span className="text-xl">🎁</span>
                </div>

                <div className={`min-w-0 flex-1 ${isRtl ? 'text-right' : 'text-left'} space-y-0.5`}>
                  <div className="text-[13px] font-black text-white leading-snug truncate">
                    {lang === 'fa' ? 'جایزه تکمیل هر ۴ چالش امروز' : fp.completeAllDailyTitle}
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                    <span dir="ltr" className="text-[12px] font-extrabold text-amber-300 font-mono-num">
                      +{grandDailyReward.toLocaleString('en-US')}
                    </span>
                    <span className="text-[11px] font-semibold text-[#94A3B8]">
                      {lang === 'fa' ? '+ جعبه شانس و کلید' : fp.andDailyLuckyBox}
                    </span>
                  </div>
                </div>
              </div>

              <span
                dir="ltr"
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black font-mono-num shrink-0 ${
                  allFourDailyDone
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    : 'bg-white/[0.05] text-slate-300 border border-white/[0.07]'
                }`}
              >
                {completedDaily4Count}/4
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {dailyTasksList.map((dt) => (
                <div
                  key={dt.id}
                  className={`rounded-lg py-1 text-center text-[10px] font-bold border truncate ${
                    dt.done
                      ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                      : 'bg-white/[0.03] border-white/[0.05] text-[#7D8EA9]'
                  }`}
                >
                  {dt.done ? '✓ ' : ''}
                  {dt.label}
                </div>
              ))}
            </div>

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
                        ? `+${res.coins.toLocaleString('en-US')} سکه + ۱ جعبه روزانه + ۱ کلید`
                        : `+${res.coins.toLocaleString('en-US')} Coins + 1 Daily Crate + 1 Key`,
                      'levelup'
                    );
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] hover:brightness-110 active:scale-[0.98] text-slate-950 font-black text-[13px] transition"
              >
                {lang === 'fa'
                  ? `دریافت جایزه (+${grandDailyReward.toLocaleString('en-US')})`
                  : `Claim +${grandDailyReward.toLocaleString('en-US')}`}
              </button>
            ) : isGrandDailyBonusClaimedToday ? (
              <div
                data-testid="grand-daily-bonus-claimed-badge"
                className="w-full py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-400/25 text-emerald-300 font-bold text-[11.5px] text-center"
              >
                {lang === 'fa'
                  ? '✓ جایزه بزرگ امروز دریافت شد'
                  : '✓ Grand Daily Bonus Claimed'}
              </div>
            ) : null}
          </div>
        );
      })()}

      {/* =====================================================================
          5. ESSENTIAL & SPONSOR TASKS (SINGLE CLEAN GROUPED LIST — ZERO FLUFF)
          ===================================================================== */}
      {(displayedTodoQuests.length > 0 || activeMilestoneQuests.length > 0) && (
        <div className="space-y-2">
          <div className={`${isRtl ? 'text-right' : 'text-left'} text-[13.5px] font-extrabold text-[#CBD5E1] px-1`}>
            {lang === 'fa' ? 'ماموریت‌های اصلی' : 'Core Tasks'}
          </div>

          <div className="rounded-[18px] bg-[#161F32] border border-white/[0.07] divide-y divide-white/[0.06] overflow-hidden">
            {/* Sponsor / Owner-Created Quests */}
            {displayedTodoQuests.map((todo) => {
              const coinReward = resolveQuestCoinsReward(todo);
              return (
                <button
                  key={todo.id}
                  type="button"
                  data-testid={`todo-quest-${todo.id}`}
                  onClick={() => handleOpenTodoQuest(todo)}
                  className="w-full px-3.5 py-3 hover:bg-white/[0.03] active:bg-white/[0.06] transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <QuestArtworkTile type={todo.badgeType} />
                    <div className={`${isRtl ? 'text-right' : 'text-left'} min-w-0 flex-1 space-y-0.5`}>
                      <div className="text-[13px] font-bold text-white truncate">
                        {todo.titleFa}
                      </div>
                      <div className="flex items-center gap-1">
                        <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                        <span dir="ltr" className="text-[11.5px] font-bold text-amber-300 font-mono-num">
                          +{coinReward.toLocaleString('en-US')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <svg
                    viewBox="0 0 20 20"
                    className={`w-4 h-4 text-[#6E7F9B] shrink-0 ${isRtl ? '' : 'rotate-180'}`}
                    fill="none"
                  >
                    <path
                      d="M12.5 5L7.5 10L12.5 15"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              );
            })}

            {/* ONLY 4 Essential Core Account Tasks */}
            {activeMilestoneQuests.map((ms) => {
              const isReady = ms.current >= ms.target;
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
                  className={`px-3.5 py-3 flex items-center justify-between gap-3 transition ${
                    isReady ? 'bg-emerald-500/[0.07]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <QuestArtworkTile type={ms.iconType} />
                    <div className={`${isRtl ? 'text-right' : 'text-left'} min-w-0 flex-1 space-y-0.5`}>
                      <div className="text-[13px] font-bold text-white truncate">
                        {lang === 'fa' ? ms.titleFa : ms.titleEn}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                          <span dir="ltr" className="text-[11.5px] font-bold text-amber-300 font-mono-num">
                            +{rewardCoins.toLocaleString('en-US')}
                          </span>
                        </div>
                        {ms.bonusKeys > 0 && (
                          <span className="text-[10.5px] font-bold text-sky-300">
                            +{ms.bonusKeys} 🔑
                          </span>
                        )}
                        {ms.target > 1 && !isReady && (
                          <span dir="ltr" className="text-[10.5px] font-mono-num font-bold text-slate-400">
                            ({ms.current}/{ms.target})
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
                            lang === 'fa' ? '🎉 پاداش دریافت شد!' : '🎉 Quest Claimed!',
                            `+${rewardCoins.toLocaleString('en-US')}${ms.bonusKeys > 0 ? ` • +${ms.bonusKeys} 🔑` : ''}`,
                            'levelup'
                          );
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-[11.5px] active:scale-95 transition shrink-0"
                    >
                      {lang === 'fa' ? 'دریافت' : 'Claim'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                        ms.onGoAction();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] text-slate-200 font-bold text-[11.5px] active:scale-95 transition shrink-0"
                    >
                      {lang === 'fa' ? 'شروع' : 'Go'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          6. SINGLE CLEAN COMPLETED QUESTS TOGGLE (ONLY GENUINELY CLAIMED QUESTS)
          ===================================================================== */}
      {completedQuests.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="text-center">
            <button
              type="button"
              data-testid="toggle-completed-main-btn"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setShowCompletedMain((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] text-[11.5px] font-bold text-[#94A3B8] hover:text-white transition"
            >
              <span>
                {showCompletedMain
                  ? fp.hideCompletedMainBtn
                  : `${fp.showCompletedMainBtn} (${completedQuests.length})`}
              </span>
            </button>
          </div>

          {showCompletedMain && (
            <div
              data-testid="completed-main-quests-list"
              className="bg-[#121A2B] border border-white/[0.06] rounded-[16px] px-3.5 py-1 divide-y divide-white/[0.05]"
            >
              {completedQuests.map((item) => {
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
                        className="text-[11.5px] font-bold font-mono-num text-[#8B9BB4]"
                      >
                        +{dynamicReward.toLocaleString('en-US')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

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
          MODAL 2: معمای تصویری (Institutional Minimal TradingView Pro Terminal)
          ===================================================================== */}
      {showChartModal && (() => {
        const minPrice = activeChart.yMin;
        const maxPrice = activeChart.yMax;
        const priceRange = Math.max(20, maxPrice - minPrice);

        const priceToY = (p: number) => 150 - ((p - minPrice) / priceRange) * 132;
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

        const lastSetupCandle = activeChart.candles[activeChart.candles.length - 1];
        const lastVisibleCandle = displayedCandles[displayedCandles.length - 1] || lastSetupCandle;
        const lastCloseY = priceToY(lastVisibleCandle.close);
        const lastCloseFormatted = formatNormalizedChartPrice(lastVisibleCandle.close, activeChart);
        const ohlcHigh = formatNormalizedChartPrice(lastVisibleCandle.high, activeChart);
        const ohlcLow = formatNormalizedChartPrice(lastVisibleCandle.low, activeChart);

        const pctMove =
          chartRevealed && lastSetupCandle?.close
            ? ((lastVisibleCandle.close - lastSetupCandle.close) / Math.max(1, lastSetupCandle.close)) * 12
            : 0;
        const isMoveUp = pctMove >= 0;

        const gridPriceRatios = [0.85, 0.58, 0.34, 0.12];

        const predictionEval =
          chartRevealed && selectedDirection
            ? evaluateVisualChartPrediction(activeChart, selectedDirection)
            : null;

        return (
          <div
            data-testid="visual-chart-modal"
            onClick={() => setShowChartModal(false)}
            className="fixed inset-0 z-[80] bg-black/82 backdrop-blur-md flex items-end justify-center select-none"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-[28px] bg-[#0B111E] border-t border-white/[0.10] px-4 pt-3 pb-6 space-y-3.5 shadow-[0_-24px_64px_rgba(0,0,0,0.95)] relative overflow-hidden"
            >
              {/* Subtle Ambient Top Hairline Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
              />

              {/* Minimal Drag Handle */}
              <div className="w-9 h-1 rounded-full bg-white/15 mx-auto" />

              {/* Clean Pro Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                      <line x1="7.5" y1="6" x2="7.5" y2="19" stroke="#F6465D" strokeWidth="1.9" strokeLinecap="round" />
                      <rect x="5.5" y="9" width="4" height="6.5" rx="1" fill="#F6465D" />
                      <line x1="16" y1="4.5" x2="16" y2="18" stroke="#0ECB81" strokeWidth="1.9" strokeLinecap="round" />
                      <rect x="14" y="6.5" width="4" height="8" rx="1" fill="#0ECB81" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[15.5px] font-black text-white leading-tight truncate">
                      {fp.visualChartCardTitle}
                    </h3>
                    <div className="text-[10.5px] font-semibold text-[#6E809E] truncate">
                      {lang === 'fa' ? `الگوی روز ${activeChart.dayNumber}` : `Pattern #${activeChart.dayNumber}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/25">
                    <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                    <span dir="ltr" className="text-[11.5px] font-black text-[#FCD34D] font-mono-num whitespace-nowrap">
                      +{chartReward.toLocaleString('en-US')}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={fp.closeBtn}
                    onClick={() => setShowChartModal(false)}
                    className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-white/75 hover:text-white flex items-center justify-center text-xs font-bold transition"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* STAGE 1: ULTRA-CLEAN NON-SPOILER TECHNICAL BRIEFING */}
              {chartModalStage === 'lesson' ? (
                <div data-testid="visual-lesson-stage" className="space-y-3.5">
                  <div className={`rounded-2xl bg-[#11192B] border border-white/[0.07] p-4 space-y-3 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-500/12 border border-sky-400/25 text-[10.5px] font-extrabold text-sky-300">
                        {lang === 'fa' ? 'نکته تحلیلی امروز' : 'Today’s Chart Concept'}
                      </span>
                      <span dir="ltr" className="text-[10.5px] font-mono-num font-bold text-[#6E809E]">
                        {activeChart.pair.replace(/\s+/g, '')} · {activeChart.timeframe}
                      </span>
                    </div>

                    <h4 className="text-[15.5px] font-black text-white leading-snug">
                      {localizedChartText.title}
                    </h4>

                    <p className="text-[12.5px] font-medium text-[#CBD5E1] leading-[1.85]">
                      {localizedChartText.lessonText}
                    </p>

                    <div className="rounded-xl bg-[#0B111E] border border-white/[0.06] px-3 py-2.5 flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-lg bg-amber-400/15 text-amber-300 flex items-center justify-center text-[11px] font-black shrink-0 mt-0.5">
                        ✦
                      </span>
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="text-[10.5px] font-extrabold text-amber-300">
                          {fp.chartSignalLabel}
                        </div>
                        <div className="text-[12px] font-semibold text-slate-200 leading-relaxed">
                          {localizedChartText.whatToLookFor}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    data-testid="visual-lesson-understood-btn"
                    onClick={() => {
                      playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                      setChartModalStage('chart');
                    }}
                    className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] hover:brightness-110 text-white font-black text-[14.5px] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(37,99,235,0.3)] active:scale-[0.98] transition"
                  >
                    <span>{lang === 'fa' ? 'تحلیل نمودار و پیش‌بینی' : fp.understoodBtn}</span>
                  </button>
                </div>
              ) : (
                /* STAGE 2: INSTITUTIONAL MINIMAL TRADINGVIEW PRO CHART + UP/DOWN EXECUTION DECK */
                <div data-testid="visual-chart-stage" className="space-y-3">
                  {/* Minimalist Pro Chart Terminal */}
                  <div
                    dir="ltr"
                    className="w-full rounded-2xl bg-[#060A12] border border-white/[0.09] overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.75)]"
                  >
                    {/* Sleek Single-Line Ticker Strip */}
                    <div className="px-3 h-9 bg-[#0C1220] border-b border-white/[0.06] flex items-center justify-between gap-2 text-[10px] font-mono-num">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0ECB81] shadow-[0_0_8px_#0ECB81] shrink-0" />
                        <span className="font-black text-white text-[11px] tracking-tight">
                          {activeChart.pair.replace(/\s+/g, '')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.06] text-[9.5px] font-bold text-slate-300">
                          {activeChart.timeframe}
                        </span>
                        <span className="text-[9.5px] font-bold text-[#38BDF8] hidden sm:inline">
                          EMA20
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {chartRevealed ? (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                              isMoveUp
                                ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                                : 'bg-[#F6465D]/15 text-[#F6465D]'
                            }`}
                          >
                            {isMoveUp ? '+' : ''}
                            {pctMove.toFixed(2)}% {isMoveUp ? '▲' : '▼'}
                          </span>
                        ) : (
                          <>
                            <span className="text-[#64748B]">
                              H <strong className="text-[#0ECB81]">{ohlcHigh}</strong>
                            </span>
                            <span className="text-[#64748B]">
                              L <strong className="text-[#F6465D]">{ohlcLow}</strong>
                            </span>
                            <button
                              type="button"
                              data-testid="back-to-lesson-btn"
                              onClick={() => setChartModalStage('lesson')}
                              className="px-2 py-0.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-[10px] font-bold text-sky-300 transition"
                            >
                              {fp.chartLessonBtn}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Institutional High-Precision SVG Candlestick Canvas */}
                    <div className="relative w-full aspect-[16/9]">
                      <svg
                        direction="ltr"
                        viewBox="0 0 360 200"
                        preserveAspectRatio="xMidYMid meet"
                        className="w-full h-full"
                        fill="none"
                      >
                        <defs>
                          <linearGradient id="emaAreaGradPro" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.12" />
                            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                          </linearGradient>
                          <linearGradient id="futureZoneBg" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.07" />
                            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.01" />
                          </linearGradient>
                        </defs>

                        {/* Subtle Future Projection Region Shading Before Reveal */}
                        {!chartRevealed && (
                          <rect
                            x={freezeX}
                            y="0"
                            width={298 - freezeX}
                            height="162"
                            fill="url(#futureZoneBg)"
                          />
                        )}

                        {/* Right Price Scale Column */}
                        <rect x="298" y="0" width="62" height="200" fill="rgba(12,18,32,0.85)" />
                        <line x1="298" y1="0" x2="298" y2="200" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />

                        {/* Horizontal Gridlines + Price Scale Ticks */}
                        {gridPriceRatios.map((ratio, idx) => {
                          const pVal = minPrice + priceRange * ratio;
                          const gy = priceToY(pVal);
                          const collidesWithLevelPill = Math.abs(gy - levelY) < 14;
                          const collidesWithClosePill = Math.abs(gy - lastCloseY) < 13;
                          return (
                            <g key={`grid-${idx}`}>
                              <line
                                x1="6"
                                y1={gy}
                                x2="298"
                                y2={gy}
                                stroke="rgba(255,255,255,0.035)"
                                strokeWidth="1"
                              />
                              {!collidesWithLevelPill && !collidesWithClosePill && (
                                <text
                                  x="304"
                                  y={gy + 3}
                                  fill="#52627A"
                                  fontSize="7.6"
                                  fontWeight="700"
                                  fontFamily="monospace"
                                >
                                  {formatNormalizedChartPrice(pVal, activeChart)}
                                </text>
                              )}
                            </g>
                          );
                        })}

                        {/* Volume Divider */}
                        <line x1="6" y1="162" x2="298" y2="162" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                        <text x="304" y="182" fill="#3E4D64" fontSize="6.8" fontWeight="800" fontFamily="monospace">
                          VOL
                        </text>

                        {/* EMA Depth Fill */}
                        {emaAreaPath && <path d={emaAreaPath} fill="url(#emaAreaGradPro)" />}

                        {/* Translucent Key Support / Resistance Liquidity Band + Crisp Dashed Line */}
                        <rect
                          x="6"
                          y={levelY - 4.5}
                          width="292"
                          height="9"
                          fill={isSupport ? '#0ECB81' : '#F6465D'}
                          fillOpacity="0.08"
                        />
                        <line
                          x1="6"
                          y1={levelY}
                          x2="298"
                          y2={levelY}
                          stroke={isSupport ? '#0ECB81' : '#F6465D'}
                          strokeOpacity="0.82"
                          strokeDasharray="3.5 3"
                          strokeWidth="1.15"
                        />
                        <text
                          x="11"
                          y={isSupport ? Math.min(156, levelY + 11.5) : Math.max(12, levelY - 5.5)}
                          fill={isSupport ? '#0ECB81' : '#F6465D'}
                          fontSize="7.8"
                          fontWeight="800"
                          opacity="0.92"
                        >
                          {localizedChartText.levelLabel}
                        </text>
                        <rect
                          x="300"
                          y={levelY - 6}
                          width="56"
                          height="12"
                          rx="2.5"
                          fill={isSupport ? '#0ECB81' : '#F6465D'}
                        />
                        <text
                          x="328"
                          y={levelY + 2.7}
                          textAnchor="middle"
                          fill="#060A12"
                          fontSize="7.3"
                          fontWeight="900"
                          fontFamily="monospace"
                        >
                          {formatNormalizedChartPrice(activeChart.levelLine.price, activeChart)}
                        </text>

                        {/* Vertical Decision Horizon Divider + Minimal Diverging Future Guides */}
                        <line
                          x1={freezeX}
                          y1="6"
                          x2={freezeX}
                          y2="195"
                          stroke="rgba(56,189,248,0.28)"
                          strokeDasharray="2.5 3"
                          strokeWidth="1"
                        />
                        {!chartRevealed && (() => {
                          const lastSetupX = startX + (activeChart.candles.length - 1) * candleStep;
                          const lastSetupY = priceToY(lastSetupCandle.close);
                          const midFutureX = (freezeX + 294) / 2;
                          return (
                            <g>
                              {/* Subtle Rising / Falling Projection Trajectories */}
                              <path
                                d={`M ${lastSetupX + 4} ${lastSetupY} Q ${freezeX + 16} ${Math.max(24, lastSetupY - 14)} ${286} ${Math.max(22, lastSetupY - 34)}`}
                                stroke="#0ECB81"
                                strokeOpacity="0.32"
                                strokeWidth="1.2"
                                strokeDasharray="3 3"
                                fill="none"
                              />
                              <path
                                d={`M ${lastSetupX + 4} ${lastSetupY} Q ${freezeX + 16} ${Math.min(144, lastSetupY + 14)} ${286} ${Math.min(146, lastSetupY + 34)}`}
                                stroke="#F6465D"
                                strokeOpacity="0.32"
                                strokeWidth="1.2"
                                strokeDasharray="3 3"
                                fill="none"
                              />
                              <circle
                                cx={midFutureX}
                                cy={lastSetupY}
                                r="11.5"
                                fill="#0C1322"
                                stroke="rgba(56,189,248,0.45)"
                                strokeWidth="1.2"
                              />
                              <text
                                x={midFutureX}
                                y={lastSetupY + 4.2}
                                textAnchor="middle"
                                fill="#7DD3FC"
                                fontSize="12"
                                fontWeight="900"
                              >
                                ؟
                              </text>
                            </g>
                          );
                        })()}

                        {/* Smooth EMA-20 Line */}
                        {emaPolylinePoints && (
                          <polyline
                            points={emaPolylinePoints}
                            fill="none"
                            stroke="#38BDF8"
                            strokeWidth="1.3"
                            strokeOpacity="0.85"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}

                        {/* Precision Swing Touch-Point Markers */}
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
                              r="4.2"
                              fill="none"
                              stroke="#FBBF24"
                              strokeOpacity="0.85"
                              strokeWidth="1.2"
                            />
                          );
                        })}

                        {/* Volume Histogram + Sharp Institutional Candlesticks */}
                        {displayedCandles.map((c, idx) => {
                          const xCenter = startX + idx * candleStep;
                          const isBull = c.close >= c.open;
                          const isRevealCandle = idx >= activeChart.candles.length;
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
                              <rect
                                x={xCenter - 2.6}
                                y={volY}
                                width="5.2"
                                height={volHeight}
                                rx="0.6"
                                fill={color}
                                fillOpacity={isRevealCandle ? '0.52' : '0.28'}
                              />
                              <line
                                x1={xCenter}
                                y1={yHigh}
                                x2={xCenter}
                                y2={yLow}
                                stroke={color}
                                strokeWidth="1.2"
                              />
                              <rect
                                x={xCenter - 2.9}
                                y={yTop}
                                width="5.8"
                                height={bodyHeight}
                                rx="0.7"
                                fill={color}
                              />
                            </g>
                          );
                        })}

                        {/* Live Current Close Price Dotted Line + Floating Axis Pill */}
                        <line
                          x1={startX + (displayedCandles.length - 1) * candleStep}
                          y1={lastCloseY}
                          x2="298"
                          y2={lastCloseY}
                          stroke="#94A3B8"
                          strokeOpacity="0.55"
                          strokeDasharray="2 2"
                          strokeWidth="0.9"
                        />
                        <circle
                          cx={startX + (displayedCandles.length - 1) * candleStep}
                          cy={lastCloseY}
                          r="2.6"
                          fill="#FFFFFF"
                          stroke="#38BDF8"
                          strokeWidth="1.3"
                        />
                        {Math.abs(lastCloseY - levelY) >= 13 && (
                          <>
                            <rect
                              x="300"
                              y={lastCloseY - 5.8}
                              width="56"
                              height="11.6"
                              rx="2.5"
                              fill="#1E293B"
                              stroke="rgba(148,163,184,0.4)"
                              strokeWidth="0.7"
                            />
                            <text
                              x="328"
                              y={lastCloseY + 2.6}
                              textAnchor="middle"
                              fill="#F8FAFC"
                              fontSize="7.2"
                              fontWeight="800"
                              fontFamily="monospace"
                            >
                              {lastCloseFormatted}
                            </text>
                          </>
                        )}
                      </svg>
                    </div>
                  </div>

                  {/* PRO EXECUTION DECISION DECK — رشد می‌کند (LONG) vs می‌ریزد (SHORT) */}
                  {!chartRevealed ? (
                    <div className="space-y-2.5 pt-0.5">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[12px] font-bold text-[#CBD5E1]">
                          {lang === 'fa' ? 'حرکت بعدی بازار چیست؟' : 'Predict the next move:'}
                        </span>
                        <span className="text-[10.5px] font-bold text-[#6E809E]">
                          {lang === 'fa' ? '۱ شانس در ۲۴ ساعت' : '1 chance / 24h'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {/* LONG / BULLISH — رشد می‌کند */}
                        <button
                          type="button"
                          data-testid="chart-predict-up-btn"
                          disabled={isRebusLockedToday || isRebusExhaustedToday}
                          onClick={() => handleSubmitChartPrediction('up')}
                          className="group relative rounded-2xl bg-gradient-to-b from-[#0C2D24] via-[#09241D] to-[#071A15] border border-[#0ECB81]/45 hover:border-[#0ECB81] px-3.5 py-3.5 text-center overflow-hidden shadow-[0_10px_24px_rgba(14,203,129,0.14)] active:scale-[0.97] transition"
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#0ECB81] to-transparent opacity-80"
                          />
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-11 h-11 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/35 flex items-center justify-center group-hover:scale-105 transition-transform">
                              <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none">
                                <path
                                  d="M5 19.5 L11.5 13 L15.5 16.5 L23 8.5 M23 8.5 H17.5 M23 8.5 V14"
                                  stroke="#0ECB81"
                                  strokeWidth="2.4"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                            <div>
                              <div className="text-[14.5px] font-black text-white leading-tight">
                                {lang === 'fa' ? 'رشد می‌کند' : fp.chartPredictUpBtn}
                              </div>
                              <div dir="ltr" className="text-[10px] font-extrabold text-[#0ECB81] tracking-wider mt-0.5 uppercase">
                                {lang === 'fa' ? 'صعودی · LONG' : 'BULLISH · LONG'}
                              </div>
                            </div>
                          </div>
                        </button>

                        {/* SHORT / BEARISH — می‌ریزد */}
                        <button
                          type="button"
                          data-testid="chart-predict-down-btn"
                          disabled={isRebusLockedToday || isRebusExhaustedToday}
                          onClick={() => handleSubmitChartPrediction('down')}
                          className="group relative rounded-2xl bg-gradient-to-b from-[#310E1A] via-[#260B14] to-[#1A080E] border border-[#F6465D]/45 hover:border-[#F6465D] px-3.5 py-3.5 text-center overflow-hidden shadow-[0_10px_24px_rgba(246,70,93,0.14)] active:scale-[0.97] transition"
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#F6465D] to-transparent opacity-80"
                          />
                          <div className="flex flex-col items-center gap-2">
                            <div className="w-11 h-11 rounded-xl bg-[#F6465D]/15 border border-[#F6465D]/35 flex items-center justify-center group-hover:scale-105 transition-transform">
                              <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none">
                                <path
                                  d="M5 8.5 L11.5 15 L15.5 11.5 L23 19.5 M23 19.5 H17.5 M23 19.5 V14"
                                  stroke="#F6465D"
                                  strokeWidth="2.4"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                            <div>
                              <div className="text-[14.5px] font-black text-white leading-tight">
                                {lang === 'fa' ? 'می‌ریزد' : fp.chartPredictDownBtn}
                              </div>
                              <div dir="ltr" className="text-[10px] font-extrabold text-[#F6465D] tracking-wider mt-0.5 uppercase">
                                {lang === 'fa' ? 'نزولی · SHORT' : 'BEARISH · SHORT'}
                              </div>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {predictionEval && (
                        <div
                          className={`rounded-2xl px-4 py-3 border space-y-1.5 ${isRtl ? 'text-right' : 'text-left'} ${
                            predictionEval.isCorrect
                              ? 'bg-[#0ECB81]/10 border-[#0ECB81]/35'
                              : 'bg-[#F6465D]/10 border-[#F6465D]/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[13.5px] font-black ${
                                predictionEval.isCorrect ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                              }`}
                            >
                              {lang === 'fa'
                                ? predictionEval.headlineFa
                                : predictionEval.isCorrect
                                  ? fp.chartCorrectHeadline
                                  : fp.chartWrongHeadline}
                            </span>
                            {predictionEval.isCorrect && (
                              <span dir="ltr" className="text-[11.5px] font-black font-mono-num text-amber-300">
                                +{chartReward.toLocaleString('en-US')}
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] font-medium text-[#DCE6F5] leading-[1.7]">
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
                        className="w-full min-h-[46px] rounded-2xl bg-white/[0.08] hover:bg-white/[0.13] border border-white/12 text-white font-black text-[14px] active:scale-[0.98] transition"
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
                    onClick={() =>
                      setQuestOpenedAtMap((prev) => ({ ...prev, [selectedTodo.id]: Date.now() }))
                    }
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
              disabled={verifyingQuestId === selectedTodo.id}
              onClick={() => void handleCompleteActionSheetQuest(selectedTodo)}
              className="w-full py-3.5 rounded-full bg-gradient-to-b from-[#FFCC4D] via-[#FFA928] to-[#F2911B] disabled:opacity-60 text-white font-black text-[15px] shadow-[0_6px_20px_rgba(245,158,11,0.45)] active:scale-95 transition"
            >
              {verifyingQuestId === selectedTodo.id
                ? lang === 'fa'
                  ? 'در حال بررسی...'
                  : 'Verifying...'
                : selectedTodo.verificationType === 'timer_delay' &&
                  questOpenedAtMap[selectedTodo.id] &&
                  questTickNow - questOpenedAtMap[selectedTodo.id] < 10_000
                ? `${fp.verifyQuestBtn} (${Math.ceil(
                    (10_000 - (questTickNow - questOpenedAtMap[selectedTodo.id])) / 1000
                  )}s)`
                : fp.verifyQuestBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
