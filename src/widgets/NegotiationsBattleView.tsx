import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { ACADEMY_CARDS } from '../shared/config/academyCurriculum';
import { LEVEL_SPECS, SKINS_CATALOG } from '../shared/config/gameData';
import {
  NEGOTIATION_CONTRACT_TIERS,
  NegotiationContractTier,
  NegotiationContractTierId,
  NegotiationSkillBreakdown,
  RpsStrategy,
  computePlayerNegotiationSkills,
  resolveRpsNegotiationBattle,
} from '../shared/lib/economyEngine';
import {
  MatchSource,
  MatchedOpponentResult,
  SEEDED_DATABASE_PLAYERS,
  computeSearchDurationMs,
  getLevelAppropriateRadarPool,
  pickRandomDatabaseOpponentByLevel,
} from '../shared/lib/negotiationsMatchmaker';
import { GoldCoinIcon } from './HeaderStatsWidget';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getFullAppPack } from '../shared/i18n/fullAppI18n';

interface NegotiationsBattleViewProps {
  onBackToCity: () => void;
}

type NegotiationStep =
  | 'select_contract'
  | 'select_strategy'
  | 'searching'
  | 'countdown'
  | 'result';

interface OpponentProfile {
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

interface PvpLeaderboardRow {
  rank: number;
  name: string;
  level: number;
  wins: number;
  xp: number;
  totalWon: number;
  avatar: string;
  isCurrentUser?: boolean;
}

/**
 * 3D-Styled Tilted Contract Sheet Icon (matching X Empire's white contract sheet with barcode)
 */
const ContractSheetIllustration: React.FC<{ tierId: NegotiationContractTierId }> = ({ tierId }) => {
  return (
    <svg viewBox="0 0 80 80" className="w-14 h-14 shrink-0 drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">
      <defs>
        <linearGradient id={`docGrad-${tierId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>
      <g transform="translate(40, 40) rotate(-12) translate(-24, -30)">
        <rect x="4" y="4" width="48" height="60" rx="5" fill="#0F172A" fillOpacity="0.35" />
        <rect
          x="0"
          y="0"
          width="48"
          height="60"
          rx="5"
          fill={`url(#docGrad-${tierId})`}
          stroke="#FFFFFF"
          strokeWidth="1"
        />
        <rect x="6" y="10" width="4.5" height="40" rx="2" fill="#1E293B" />
        <rect x="14" y="10" width="27" height="3.5" rx="1.5" fill="#334155" />
        <rect x="14" y="16" width="22" height="3" rx="1.5" fill="#64748B" />
        <rect x="14" y="22" width="27" height="3.5" rx="1.5" fill="#334155" />
        <rect x="14" y="28" width="25" height="3" rx="1.5" fill="#475569" />
        <rect x="14" y="34" width="27" height="3.5" rx="1.5" fill="#334155" />
        <rect x="14" y="40" width="20" height="3" rx="1.5" fill="#64748B" />
        <rect x="14" y="46" width="27" height="3.5" rx="1.5" fill="#334155" />
      </g>
    </svg>
  );
};

/**
 * High-Detail 3D Sculpted Emblem for Rock (سنگ), Paper (کاغذ), Scissors (قیچی)
 */
export const RpsStrategyEmblem: React.FC<{
  strategy: RpsStrategy;
  size?: 'sm' | 'md' | 'lg';
}> = ({ strategy, size = 'lg' }) => {
  const uid = React.useId().replace(/:/g, '');
  const dimClass =
    size === 'sm' ? 'w-5 h-5' : size === 'md' ? 'w-14 h-14' : 'w-16 h-16';

  if (strategy === 'rock') {
    // 🪨 سنگ — 3D Sculpted Golden-Magma Boulder with Glowing Fissures & Beveled Facets
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${dimClass} overflow-visible select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.6)]`}
      >
        <defs>
          <radialGradient id={`rAura_${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.65" />
            <stop offset="65%" stopColor="#EA580C" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`rCrown_${uid}`} x1="25" y1="10" x2="75" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="28%" stopColor="#FDE047" />
            <stop offset="70%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`rLeftFace_${uid}`} x1="12" y1="26" x2="50" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id={`rRightFace_${uid}`} x1="50" y1="30" x2="90" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B45309" />
            <stop offset="55%" stopColor="#78350F" />
            <stop offset="100%" stopColor="#271202" />
          </linearGradient>
          <linearGradient id={`rCore_${uid}`} x1="30" y1="35" x2="68" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="55%" stopColor="#B45309" />
            <stop offset="100%" stopColor="#451A03" />
          </linearGradient>
        </defs>
        {size !== 'sm' && <circle cx="50" cy="52" r="46" fill={`url(#rAura_${uid})`} />}
        <path
          d="M47 10 L77 20 L90 49 L76 83 L33 88 L10 62 L16 26 Z"
          fill={`url(#rRightFace_${uid})`}
          stroke="#FDE68A"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M47 10 L77 20 L65 43 L35 41 L16 26 Z" fill={`url(#rCrown_${uid})`} />
        <path d="M16 26 L35 41 L30 66 L10 62 Z" fill={`url(#rLeftFace_${uid})`} />
        <path d="M35 41 L65 43 L56 68 L30 66 Z" fill={`url(#rCore_${uid})`} />
        <path d="M30 66 L56 68 L76 83 L33 88 L10 62 Z" fill={`url(#rLeftFace_${uid})`} fillOpacity="0.85" />
        <path
          d="M47 10 L35 41 L56 68 L76 83 M16 26 L35 41 L65 43 L90 49 M35 41 L30 66 L33 88"
          stroke="#FEF08A"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.8"
          fill="none"
        />
        <polygon points="45,15 68,23 60,36 39,35" fill="#FFFFFF" fillOpacity="0.28" />
      </svg>
    );
  }

  if (strategy === 'paper') {
    // 📜 کاغذ — 3D Sculpted Royal Contract Scroll with Golden Rollers & Glowing Cyan Seal
    return (
      <svg
        viewBox="0 0 100 100"
        className={`${dimClass} overflow-visible select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.6)]`}
      >
        <defs>
          <radialGradient id={`pAura_${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.65" />
            <stop offset="65%" stopColor="#0284C7" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`pParchment_${uid}`} x1="22" y1="14" x2="78" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#FEF3C7" />
            <stop offset="75%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={`pGoldBar_${uid}`} x1="14" y1="0" x2="86" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#78350F" />
            <stop offset="25%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#FEF08A" />
            <stop offset="75%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#78350F" />
          </linearGradient>
          <radialGradient id={`pSeal_${uid}`} cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="45%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0C4A6E" />
          </radialGradient>
        </defs>
        {size !== 'sm' && <circle cx="50" cy="52" r="46" fill={`url(#pAura_${uid})`} />}
        <g transform="rotate(-8 50 50)">
          <rect x="25" y="20" width="52" height="64" rx="6" fill="#0F172A" fillOpacity="0.4" />
          <rect
            x="22"
            y="17"
            width="54"
            height="64"
            rx="6"
            fill={`url(#pParchment_${uid})`}
            stroke="#FFFBEB"
            strokeWidth="2"
          />
          <rect x="13" y="13" width="72" height="8" rx="4" fill="#92400E" />
          <rect
            x="16"
            y="11"
            width="66"
            height="11"
            rx="5.5"
            fill={`url(#pGoldBar_${uid})`}
            stroke="#FEF08A"
            strokeWidth="1.5"
          />
          <rect x="13" y="79" width="72" height="8" rx="4" fill="#92400E" />
          <rect
            x="16"
            y="76"
            width="66"
            height="11"
            rx="5.5"
            fill={`url(#pGoldBar_${uid})`}
            stroke="#FEF08A"
            strokeWidth="1.5"
          />
          <rect x="30" y="30" width="36" height="4.2" rx="2" fill="#92400E" fillOpacity="0.8" />
          <rect x="30" y="39" width="28" height="4" rx="2" fill="#92400E" fillOpacity="0.65" />
          <rect x="30" y="48" width="34" height="4.2" rx="2" fill="#92400E" fillOpacity="0.75" />
          <rect x="30" y="57" width="18" height="4" rx="2" fill="#92400E" fillOpacity="0.6" />
          <path d="M58 64 L54 76 L59 73 L63 77 L64 64 Z" fill="#0284C7" />
          <circle
            cx="61"
            cy="61"
            r="10"
            fill={`url(#pSeal_${uid})`}
            stroke="#E0F2FE"
            strokeWidth="2.2"
          />
          <circle cx="58" cy="58" r="2.5" fill="#FFFFFF" fillOpacity="0.65" />
        </g>
      </svg>
    );
  }

  // ✂️ قیچی — 3D Sculpted Chrome-Steel & Gold Executive Twin Shears
  return (
    <svg
      viewBox="0 0 100 100"
      className={`${dimClass} overflow-visible select-none drop-shadow-[0_8px_14px_rgba(0,0,0,0.6)]`}
    >
      <defs>
        <radialGradient id={`sAura_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.65" />
          <stop offset="65%" stopColor="#16A34A" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`sSteelA_${uid}`} x1="14" y1="12" x2="60" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#F1F5F9" />
          <stop offset="80%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`sSteelB_${uid}`} x1="86" y1="12" x2="40" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#E2E8F0" />
          <stop offset="75%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`sGoldRing_${uid}`} x1="18" y1="52" x2="82" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="30%" stopColor="#FDE047" />
          <stop offset="70%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      {size !== 'sm' && <circle cx="50" cy="52" r="46" fill={`url(#sAura_${uid})`} />}
      <path
        d="M19 11 L57 47 L48 56 L14 23 C12 18 15 12 19 11 Z"
        fill={`url(#sSteelA_${uid})`}
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M20 15 L51 46" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />

      <path
        d="M81 11 L43 47 L52 56 L86 23 C88 18 85 12 81 11 Z"
        fill={`url(#sSteelB_${uid})`}
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M80 15 L49 46" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />

      <path d="M46 50 L31 67" stroke={`url(#sGoldRing_${uid})`} strokeWidth="8.5" strokeLinecap="round" />
      <path d="M54 50 L69 67" stroke={`url(#sGoldRing_${uid})`} strokeWidth="8.5" strokeLinecap="round" />

      <circle cx="50" cy="48" r="7.5" fill="#10B981" stroke="#FEF08A" strokeWidth="2.5" />
      <circle cx="48" cy="46" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />

      <circle
        cx="27"
        cy="75"
        r="12.5"
        fill="#0F172A"
        fillOpacity="0.35"
        stroke={`url(#sGoldRing_${uid})`}
        strokeWidth="7.5"
      />
      <circle
        cx="73"
        cy="75"
        r="12.5"
        fill="#0F172A"
        fillOpacity="0.35"
        stroke={`url(#sGoldRing_${uid})`}
        strokeWidth="7.5"
      />
    </svg>
  );
};

const STRATEGY_META: Record<
  RpsStrategy,
  {
    id: RpsStrategy;
    titleFa: string;
    beats: RpsStrategy;
    losesTo: RpsStrategy;
    cardGradient: string;
    borderGlow: string;
    titleColor: string;
    badgeBg: string;
  }
> = {
  rock: {
    id: 'rock',
    titleFa: 'سنگ',
    beats: 'scissors',
    losesTo: 'paper',
    cardGradient: 'from-[#A84B08] via-[#7A3405] to-[#421B02]',
    borderGlow: 'border-[#FB923C]/40 shadow-[0_8px_20px_rgba(154,68,6,0.4)]',
    titleColor: 'text-[#FDBA74]',
    badgeBg: 'bg-[#7C2D12] text-[#FDBA74] border-[#EA580C]/50',
  },
  paper: {
    id: 'paper',
    titleFa: 'کاغذ',
    beats: 'rock',
    losesTo: 'scissors',
    cardGradient: 'from-[#186494] via-[#11476B] to-[#0A283D]',
    borderGlow: 'border-[#38BDF8]/40 shadow-[0_8px_20px_rgba(22,90,133,0.4)]',
    titleColor: 'text-[#7DD3FC]',
    badgeBg: 'bg-[#0C4A6E] text-[#7DD3FC] border-[#0284C7]/50',
  },
  scissors: {
    id: 'scissors',
    titleFa: 'قیچی',
    beats: 'paper',
    losesTo: 'rock',
    cardGradient: 'from-[#1D7341] via-[#14522E] to-[#0A2B18]',
    borderGlow: 'border-[#4ADE80]/40 shadow-[0_8px_20px_rgba(26,104,59,0.4)]',
    titleColor: 'text-[#86EFAC]',
    badgeBg: 'bg-[#064E3B] text-[#6EE7B7] border-[#10B981]/50',
  },
};

export const NegotiationsBattleView: React.FC<NegotiationsBattleViewProps> = ({
  onBackToCity,
}) => {
  const {
    lang,
    telegramId,
    username,
    characterLevel,
    previewLevelOverride,
    customLevelVisuals,
    customStoreSkins,
    equippedSkin,
    balanceCheese,
    cardLevels,
    pvpLossShields,
    negotiationXp,
    negotiationWins,
    negotiationTotalWonCheese,
    soundEnabled,
    hapticsEnabled,
    settleNegotiationBattle,
  } = useGameStore();

  const isFa = lang === 'fa';
  const isRtl = isRtlLanguage(lang);
  const fT = getFullAppPack(lang);
  const getStrategyLabel = (s: RpsStrategy) =>
    s === 'rock' ? fT.rpsRock : s === 'paper' ? fT.rpsPaper : fT.rpsScissors;

  const [step, setStep] = useState<NegotiationStep>('select_contract');
  const [selectedTier, setSelectedTier] = useState<NegotiationContractTier>(
    NEGOTIATION_CONTRACT_TIERS[0]
  );
  const [selectedStrategy, setSelectedStrategy] = useState<RpsStrategy>('rock');
  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState<boolean>(false);
  const [searchRadarIdx, setSearchRadarIdx] = useState<number>(0);

  // 5-10s Search & 3..2..1 Countdown state
  const [searchElapsedMs, setSearchElapsedMs] = useState<number>(0);
  const [searchTargetMs, setSearchTargetMs] = useState<number>(7000);
  const [hasLiveCandidateDuringSearch, setHasLiveCandidateDuringSearch] =
    useState<boolean>(false);
  const [searchLockedOpponent, setSearchLockedOpponent] =
    useState<MatchedOpponentResult | null>(null);
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [isClashingCards, setIsClashingCards] = useState<boolean>(false);

  // Active battle result state
  const [battleState, setBattleState] = useState<{
    opponent: OpponentProfile;
    contractAmount: number;
    outcome: 'win' | 'loss' | 'draw_tiebreak_win' | 'draw_tiebreak_loss';
    isDrawRoundOne: boolean;
    won: boolean;
    netWinPayout: number;
    netCheeseDelta: number;
    xpGained: number;
    shieldConsumed: boolean;
    playerSkills: NegotiationSkillBreakdown;
  } | null>(null);

  const searchTimerRef = useRef<number | null>(null);
  const searchElapsedIntervalRef = useRef<number | null>(null);
  const searchPollIntervalRef = useRef<number | null>(null);
  const lockOnTransitionTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const activeTicketIdRef = useRef<string | null>(null);
  const lastMatchedOpponentIdRef = useRef<string | null>(null);
  const settledForCurrentMatchRef = useRef<boolean>(false);
  const viewContainerRef = useRef<HTMLDivElement | null>(null);

  const playerPersistentId = useMemo(() => {
    const scopeSuffix = telegramId ? `::tg_${telegramId}` : '';
    const key = `jr_negotiations_player_uid${scopeSuffix}`;
    try {
      const existing = window.localStorage.getItem(key);
      if (existing) return existing;
      const created = telegramId
        ? `tg_${telegramId}`
        : `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(key, created);
      return created;
    } catch {
      return telegramId ? `tg_${telegramId}` : `p_local_${characterLevel}`;
    }
  }, [telegramId, characterLevel]);

  const playerAvatarSrc = useMemo(() => {
    const activeLevelNum = previewLevelOverride ?? characterLevel;
    const levelSpec =
      LEVEL_SPECS.find((l) => l.level === activeLevelNum) || LEVEL_SPECS[0];
    const customStoreEquipped =
      previewLevelOverride === null
        ? customStoreSkins.find((s) => s.id === equippedSkin)
        : undefined;
    const customLvl = customLevelVisuals[activeLevelNum];
    const skinSpec =
      previewLevelOverride === null && equippedSkin !== 'default_rat'
        ? SKINS_CATALOG.find((s) => s.id === equippedSkin)
        : undefined;
    return (
      customStoreEquipped?.ratImage ||
      customLvl?.ratImage ||
      skinSpec?.image ||
      levelSpec.image
    );
  }, [
    characterLevel,
    previewLevelOverride,
    customStoreSkins,
    equippedSkin,
    customLevelVisuals,
  ]);

  const radarCandidatesPool = useMemo(
    () => getLevelAppropriateRadarPool(characterLevel, SEEDED_DATABASE_PLAYERS),
    [characterLevel]
  );

  // Reset scroll position to top whenever step changes
  useEffect(() => {
    if (viewContainerRef.current) {
      viewContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [step]);

  // Compute current player's 5-pillar card levels & experience
  const playerSkills = useMemo(
    () =>
      computePlayerNegotiationSkills(
        cardLevels,
        ACADEMY_CARDS,
        characterLevel,
        negotiationXp || 120
      ),
    [cardLevels, characterLevel, negotiationXp]
  );

  const clearAllMatchmakingTimers = () => {
    if (searchTimerRef.current) {
      window.clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    if (searchElapsedIntervalRef.current) {
      window.clearInterval(searchElapsedIntervalRef.current);
      searchElapsedIntervalRef.current = null;
    }
    if (searchPollIntervalRef.current) {
      window.clearInterval(searchPollIntervalRef.current);
      searchPollIntervalRef.current = null;
    }
    if (lockOnTransitionTimerRef.current) {
      window.clearTimeout(lockOnTransitionTimerRef.current);
      lockOnTransitionTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAllMatchmakingTimers();
    };
  }, []);

  // Rotate level-matched candidate profiles from the database during 5-10s matchmaking search
  useEffect(() => {
    if (step !== 'searching' || searchLockedOpponent) return;
    const iv = window.setInterval(() => {
      setSearchRadarIdx((prev) => (prev + 1) % Math.max(1, radarCandidatesPool.length));
    }, 240);
    return () => window.clearInterval(iv);
  }, [step, searchLockedOpponent, radarCandidatesPool.length]);

  const formatCompact = (n: number) => {
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toLocaleString('en-US');
  };

  const handleSelectContractTier = (tier: NegotiationContractTier) => {
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    setSelectedTier(tier);
    setStep('select_strategy');
  };

  const rollContractAmount = (tier: NegotiationContractTier): number => {
    const span = tier.maxContract - tier.minContract;
    const rawRoll = tier.minContract + Math.random() * span;
    const stepRound =
      tier.minContract >= 1_000_000 ? 50_000 : tier.minContract >= 50_000 ? 500 : 100;
    return Math.round(rawRoll / stepRound) * stepRound;
  };

  /**
   * Starts the 3 -> 2 -> 1 -> Clash! Countdown once an opponent has been matched after the 5-10s search.
   */
  const startThreeTwoOneCountdown = (
    chosenStrategy: RpsStrategy,
    contractAmount: number,
    matchedOpponent: MatchedOpponentResult
  ) => {
    clearAllMatchmakingTimers();
    settledForCurrentMatchRef.current = false;
    setIsClashingCards(false);

    const pSkills = computePlayerNegotiationSkills(
      cardLevels,
      ACADEMY_CARDS,
      characterLevel,
      negotiationXp || 120
    );

    const resolution = resolveRpsNegotiationBattle({
      playerStrategy: chosenStrategy,
      opponentStrategy: matchedOpponent.strategy,
      contractAmount,
      playerSkills: pSkills,
      opponentSkills: matchedOpponent.skills,
      hasLossShield: pvpLossShields > 0,
    });

    const dbMatchRecord = SEEDED_DATABASE_PLAYERS.find(
      (p) => p.id === matchedOpponent.id
    );

    const preparedBattleState = {
      opponent: {
        id: matchedOpponent.id,
        nameFa: matchedOpponent.nameFa,
        handle: matchedOpponent.handle,
        level: matchedOpponent.level,
        avatarSrc: matchedOpponent.avatarSrc,
        strategy: matchedOpponent.strategy,
        skills: matchedOpponent.skills,
        matchSource: matchedOpponent.matchSource,
        wins: matchedOpponent.wins ?? dbMatchRecord?.wins,
        xp: matchedOpponent.xp ?? dbMatchRecord?.xp,
      },
      contractAmount: resolution.grossContract,
      outcome: resolution.outcome,
      isDrawRoundOne: resolution.isDrawRoundOne,
      won: resolution.won,
      netWinPayout: resolution.netWinPayout,
      netCheeseDelta: resolution.netCheeseDelta,
      xpGained: resolution.xpGained,
      shieldConsumed: resolution.shieldConsumed,
      playerSkills: pSkills,
    };

    setBattleState(preparedBattleState);
    setCountdownNum(3);
    setStep('countdown');
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);

    let currentCount = 3;
    countdownIntervalRef.current = window.setInterval(() => {
      currentCount -= 1;
      if (currentCount >= 1) {
        setCountdownNum(currentCount);
        playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
      } else if (currentCount === 0) {
        // Brief card-flip & clash moment when 1 finishes!
        setIsClashingCards(true);
        playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
      } else {
        if (countdownIntervalRef.current) {
          window.clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        if (!settledForCurrentMatchRef.current) {
          settledForCurrentMatchRef.current = true;
          settleNegotiationBattle(
            resolution.netCheeseDelta,
            resolution.won,
            resolution.xpGained,
            resolution.shieldConsumed
          );
          const currentTelegramId = useGameStore.getState().telegramId || 0;
          fetch('/api/negotiations/result', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              telegramId: currentTelegramId,
              playerId: playerPersistentId,
              won: resolution.won,
              netCheeseDelta: resolution.netCheeseDelta,
              xpGained: resolution.xpGained,
              level: characterLevel,
            }),
          }).catch(() => {});
        }
        setStep('result');
      }
    }, 900);
  };

  /**
   * Step 2 -> Step 3A:
   * Searches for 5 to 10 seconds:
   * - Queries live server matchmaking queue for any real player searching at the same moment (`همان لحظه`) at a similar level (`نظر به سطح`).
   * - If no live player is found after 5-10 seconds, selects a random player from the Database matching the user's level (`به صورت رندوم از دیتابیس`) without repeating the previous opponent.
   * - Locks onto the opponent with a target flash and then triggers the 3 -> 2 -> 1 countdown!
   */
  const handleSelectStrategyAndSearch = async (strategy: RpsStrategy) => {
    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    clearAllMatchmakingTimers();

    setSelectedStrategy(strategy);
    setHasLiveCandidateDuringSearch(false);
    setSearchLockedOpponent(null);
    setSearchElapsedMs(0);

    const contractAmount = rollContractAmount(selectedTier);
    const fallbackDurationMs = computeSearchDurationMs(); // Strictly 5,000ms to 10,000ms
    setSearchTargetMs(fallbackDurationMs);
    setStep('searching');

    const searchStartedAt = Date.now();
    searchElapsedIntervalRef.current = window.setInterval(() => {
      setSearchElapsedMs(Date.now() - searchStartedAt);
    }, 100);

    let resolved = false;
    const finishWithOpponent = (opponent: MatchedOpponentResult) => {
      if (resolved) return;
      resolved = true;
      activeTicketIdRef.current = null;
      lastMatchedOpponentIdRef.current = opponent.id;
      clearAllMatchmakingTimers();
      setSearchLockedOpponent(opponent);
      playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
      lockOnTransitionTimerRef.current = window.setTimeout(() => {
        startThreeTwoOneCountdown(strategy, contractAmount, opponent);
      }, 650);
    };

    // Fallback timer guaranteed between 5 and 10 seconds if server is unreachable
    searchTimerRef.current = window.setTimeout(() => {
      const dbFallbackOpponent = pickRandomDatabaseOpponentByLevel({
        playerId: playerPersistentId,
        playerLevel: characterLevel,
        playerStrategy: strategy,
        playerSkills,
        excludeOpponentId: lastMatchedOpponentIdRef.current || undefined,
        dbPlayers: SEEDED_DATABASE_PLAYERS,
      });
      finishWithOpponent(dbFallbackOpponent);
    }, fallbackDurationMs + 300);

    try {
      const startRes = await fetch('/api/negotiations/matchmake/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: playerPersistentId,
          nameFa: username || 'موش تریدر',
          handle: username || 'RatsRace_Player',
          level: characterLevel,
          tierId: selectedTier.id,
          contractAmount,
          strategy,
          skills: playerSkills,
          avatarSrc: playerAvatarSrc,
          excludeOpponentId: lastMatchedOpponentIdRef.current || undefined,
        }),
      });

      if (!startRes.ok) return;
      const startData = await startRes.json();
      const ticketId = startData.ticketId as string;
      const serverDurationMs = Math.max(
        5000,
        Math.min(10000, Number(startData.targetDurationMs) || fallbackDurationMs)
      );

      activeTicketIdRef.current = ticketId;
      setSearchTargetMs(serverDurationMs);

      if (searchTimerRef.current) {
        window.clearTimeout(searchTimerRef.current);
      }
      searchTimerRef.current = window.setTimeout(() => {
        const dbFallbackOpponent = pickRandomDatabaseOpponentByLevel({
          playerId: playerPersistentId,
          playerLevel: characterLevel,
          playerStrategy: strategy,
          playerSkills,
          excludeOpponentId: lastMatchedOpponentIdRef.current || undefined,
          dbPlayers: SEEDED_DATABASE_PLAYERS,
        });
        finishWithOpponent(dbFallbackOpponent);
      }, serverDurationMs + 500);

      searchPollIntervalRef.current = window.setInterval(async () => {
        if (resolved || !activeTicketIdRef.current) return;
        try {
          const statusRes = await fetch(
            `/api/negotiations/matchmake/status?ticketId=${encodeURIComponent(
              activeTicketIdRef.current
            )}`
          );
          if (!statusRes.ok) return;
          const statusData = await statusRes.json();
          if (statusData.hasLiveCandidate) {
            setHasLiveCandidateDuringSearch(true);
          }
          if (statusData.status === 'matched' && statusData.opponent) {
            finishWithOpponent(statusData.opponent as MatchedOpponentResult);
          }
        } catch {
          // Fallback timer will handle resolution if network glitches
        }
      }, 650);
    } catch {
      // Offline / static preview: fallback timer (5-10s) will resolve from SEEDED_DATABASE_PLAYERS
    }
  };

  const handleCancelSearch = () => {
    const ticketToCancel = activeTicketIdRef.current;
    activeTicketIdRef.current = null;
    clearAllMatchmakingTimers();

    if (ticketToCancel) {
      fetch('/api/negotiations/matchmake/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: ticketToCancel }),
      }).catch(() => {});
    }

    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
    setStep('select_strategy');
  };

  const getContractCardStyle = (tierId: NegotiationContractTierId) => {
    switch (tierId) {
      case 'bronze':
        return {
          bg: 'bg-gradient-to-r from-[#3A2E2B]/95 via-[#5C4033]/90 to-[#8D5B41]/90',
          border: 'border-[#A16B4E]/35',
          textTitle: 'text-white',
          textSub: 'text-white/60',
        };
      case 'silver':
        return {
          bg: 'bg-gradient-to-r from-[#2B374B]/95 via-[#43536B]/90 to-[#647792]/90',
          border: 'border-[#8FA3BE]/35',
          textTitle: 'text-white',
          textSub: 'text-white/60',
        };
      case 'gold':
        return {
          bg: 'bg-gradient-to-r from-[#353024]/95 via-[#5E4D27]/90 to-[#8A6D2F]/90',
          border: 'border-[#C59B40]/35',
          textTitle: 'text-white',
          textSub: 'text-white/60',
        };
      case 'platinum':
        return {
          bg: 'bg-gradient-to-r from-[#2E3646]/95 via-[#4B5568]/90 to-[#6C778B]/90',
          border: 'border-[#9AA6B8]/35',
          textTitle: 'text-white',
          textSub: 'text-white/60',
        };
      case 'diamond':
        return {
          bg: 'bg-gradient-to-r from-[#E2D9F3]/95 via-[#CBD5E1]/95 to-[#93B4E8]/95',
          border: 'border-white/75',
          textTitle: 'text-white drop-shadow-[0_1px_3px_rgba(15,23,42,0.5)]',
          textSub: 'text-slate-100/90',
        };
    }
  };

  const isBannerExpanded = step === 'select_contract';
  const searchProgressPct = searchLockedOpponent
    ? 100
    : Math.min(
        100,
        Math.max(6, Math.round((searchElapsedMs / Math.max(1, searchTargetMs)) * 100))
      );
  const searchElapsedSec = Math.min(10, Math.max(1, Math.ceil(searchElapsedMs / 1000)));
  const currentRadarCandidate =
    radarCandidatesPool[searchRadarIdx % Math.max(1, radarCandidatesPool.length)] ||
    SEEDED_DATABASE_PLAYERS[0];
  const activeScannedProfile = searchLockedOpponent || currentRadarCandidate;
  const activeScannedWins =
    (searchLockedOpponent && searchLockedOpponent.wins) ||
    currentRadarCandidate.wins;

  return (
    <div
      ref={viewContainerRef}
      dir="rtl"
      data-testid="negotiations-battle-view"
      className="relative w-full h-[calc(100dvh-68px)] overflow-y-auto overflow-x-hidden select-none bg-[#1C273C] text-white pb-20"
    >
      {/* =====================================================================
          X EMPIRE SPLIT VS HERO BANNER
         ===================================================================== */}
      {isBannerExpanded ? (
        <div className="relative w-full h-56 overflow-hidden">
          <img
            src="/assets/city/battles_vs_game_mice.jpg"
            alt="Negotiations VS Arena"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#151F34]/75 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1C273C] via-[#1C273C]/80 to-transparent pointer-events-none" />

          <div className="absolute inset-x-0 top-14 z-10 px-3.5 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                onBackToCity();
              }}
              className="px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white/90 hover:bg-black/65 active:scale-95 transition"
            >
              {isFa ? '→ بازگشت به شهر' : '← City'}
            </button>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 text-[10px] font-extrabold text-emerald-200">
              {isFa
                ? `🎯 حریف هم‌لیگ (Lv.${Math.max(1, characterLevel - 1)}–${Math.min(10, characterLevel + 1)})`
                : `🎯 League Lv.${Math.max(1, characterLevel - 1)}–${Math.min(10, characterLevel + 1)}`}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-2 z-10 flex flex-col items-center">
            <h1 className="text-xl font-black tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
              {isFa ? '⚔️ میدان نبرد و مذاکرات' : '⚔️ PvP Negotiations Arena'}
            </h1>
            <button
              type="button"
              data-testid="negotiations-leaderboard-btn"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setShowLeaderboardModal(true);
              }}
              className="mt-1.5 flex items-center gap-1.5 px-4 py-1 rounded-full bg-gradient-to-r from-[#A16207] to-[#CA8A04] hover:brightness-110 active:scale-95 border border-amber-300/45 shadow text-[11px] font-extrabold text-amber-50 transition"
            >
              <span>🏆</span>
              <span>جدول‌های برترین‌ها</span>
              <span className="text-[10px]">‹</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="relative pt-14 pb-1.5 flex flex-col items-center overflow-hidden bg-[#1C273C]">
          <img
            src="/assets/city/battles_vs_game_mice.jpg"
            alt=""
            className="absolute inset-x-0 -top-24 w-full h-44 object-cover object-bottom opacity-35 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#151F34]/80 via-[#1C273C]/70 to-[#1C273C] pointer-events-none" />
          <button
            type="button"
            data-testid="negotiations-leaderboard-btn"
            onClick={() => {
              playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
              setShowLeaderboardModal(true);
            }}
            className="relative z-10 flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#8E6524] hover:bg-[#A37429] active:scale-95 border border-[#D49B3D]/40 shadow text-[11px] font-bold text-amber-50 transition"
          >
            <span>🏆</span>
            <span>جدول‌های برترین‌ها</span>
            <span className="text-[10px]">‹</span>
          </button>
        </div>
      )}

      {/* LIVE ARENA PLAYER STATS STRIP */}
      <div
        data-testid="negotiations-arena-stats-strip"
        className="px-4 pt-2 grid grid-cols-3 gap-2"
      >
        <div className="rounded-xl bg-[#152036] border border-white/10 px-2.5 py-2 text-center">
          <div className="text-[10px] font-bold text-slate-400">🏆 بردهای شما</div>
          <div dir="ltr" className="text-sm font-black text-amber-300 font-mono-num mt-0.5">
            {negotiationWins.toLocaleString('en-US')}
          </div>
        </div>
        <div className="rounded-xl bg-[#152036] border border-white/10 px-2.5 py-2 text-center">
          <div className="text-[10px] font-bold text-slate-400">⚡ قدرت مهارت</div>
          <div dir="ltr" className="text-sm font-black text-sky-300 font-mono-num mt-0.5">
            {playerSkills.totalCardLevels}
          </div>
        </div>
        <div
          className={`rounded-xl px-2.5 py-2 text-center border ${
            pvpLossShields > 0
              ? 'bg-emerald-500/15 border-emerald-400/40'
              : 'bg-[#152036] border-white/10'
          }`}
        >
          <div className="text-[10px] font-bold text-slate-300">🛡️ سپر محافظ</div>
          <div
            dir="ltr"
            className={`text-sm font-black font-mono-num mt-0.5 ${
              pvpLossShields > 0 ? 'text-emerald-300' : 'text-slate-400'
            }`}
          >
            {pvpLossShields}
          </div>
        </div>
      </div>

      {/* =====================================================================
          3-STEP PROGRESS BAR WITH DIAMONDS (Exact X Empire Progress Header)
         ===================================================================== */}
      <div className="px-4 pt-2 pb-1">
        <div className="grid grid-cols-3 items-center mb-1.5 min-h-[24px] text-xs font-bold">
          <div className="justify-self-start">
            {step === 'select_contract' ? (
              <span className="text-slate-300 text-[11px]">مرحله ۱</span>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (step !== 'searching' && step !== 'countdown') {
                    setStep('select_contract');
                  }
                }}
                className="px-2.5 py-0.5 rounded bg-[#CBD5E1] text-slate-900 font-extrabold text-[11px]"
              >
                {selectedTier.titleFa}
              </button>
            )}
          </div>

          <div className="justify-self-center">
            {step === 'select_strategy' && (
              <span className="text-slate-300 text-[11px]">گام دوم</span>
            )}
            {(step === 'searching' || step === 'countdown' || step === 'result') && (
              <span
                className={`px-2.5 py-0.5 rounded border text-[11px] font-extrabold ${STRATEGY_META[selectedStrategy].badgeBg}`}
              >
                {getStrategyLabel(selectedStrategy)}
              </span>
            )}
          </div>

          <div className="justify-self-end">
            {step === 'searching' && (
              <span className="text-slate-400 text-[11px]">در حال جستجو</span>
            )}
            {step === 'countdown' && (
              <span className="text-amber-400 text-[11px] font-extrabold">شروع نبرد</span>
            )}
            {step === 'result' && (
              <span className="text-slate-400 text-[11px]">نتیجه</span>
            )}
          </div>
        </div>

        <div className="relative flex items-center justify-between py-1">
          <div className="absolute inset-x-1.5 h-[1.5px] bg-slate-500/60" />

          <div
            className="relative z-10 w-3 h-3 rotate-45 rounded-[1px] transition-colors bg-[#F59E0B]"
          />

          <div
            className={`relative z-10 w-3 h-3 rotate-45 rounded-[1px] transition-colors ${
              step !== 'select_contract' ? 'bg-[#F59E0B]' : 'bg-slate-300'
            }`}
          />

          <div
            className={`relative z-10 w-3 h-3 rotate-45 rounded-[1px] transition-colors ${
              step === 'searching' || step === 'countdown' || step === 'result'
                ? 'bg-[#F59E0B]'
                : 'bg-slate-300'
            }`}
          />
        </div>
      </div>

      {/* =====================================================================
          STEP 1: SELECT CONTRACT SIZE (برنز، نقره‌ای، طلا، پلاتین، الماس)
         ===================================================================== */}
      {step === 'select_contract' && (() => {
        const quickBattleTier =
          [...NEGOTIATION_CONTRACT_TIERS]
            .reverse()
            .find((t) => balanceCheese >= t.minContract && characterLevel >= t.requiredLevel) ||
          NEGOTIATION_CONTRACT_TIERS[0];

        return (
          <div
            className="px-4 pt-1 pb-6 space-y-2.5"
            data-testid="negotiations-step-contract"
          >
            {/* 1-Tap Quick Battle Banner */}
            <button
              type="button"
              data-testid="negotiations-quick-battle-btn"
              onClick={() => handleSelectContractTier(quickBattleTier)}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#EA580C] to-[#D97706] hover:brightness-110 active:scale-[0.98] transition shadow-[0_10px_24px_rgba(234,88,12,0.38)] border border-amber-300/45 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0 text-right">
                <span className="w-9 h-9 rounded-xl bg-black/25 flex items-center justify-center text-lg shrink-0">
                  ⚡
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-black text-white leading-tight">
                    شروع سریع نبرد ({quickBattleTier.titleFa})
                  </div>
                  <div className="text-[10.5px] font-bold text-amber-100/95 truncate mt-0.5">
                    جایزه برد تا +۹۰٪ سود خالص • حریف هم‌لیگ
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-black/25 text-white text-[11px] font-black shrink-0">
                بزن بریم ⚔️
              </span>
            </button>

            <p className="text-center text-[11.5px] font-bold text-slate-300 pt-1">
              {isFa
                ? 'یا میز قرارداد دلخواهت را انتخاب کن (برنده ۹۰٪ سود خالص می‌گیرد):'
                : fT.pvpArenaTitle}
            </p>

            <div className="space-y-2.5">
              {NEGOTIATION_CONTRACT_TIERS.map((tier) => {
                const style = getContractCardStyle(tier.id);
                const isLockedDisplay =
                  characterLevel < tier.requiredLevel &&
                  balanceCheese < tier.minContract &&
                  tier.id !== 'bronze';
                const maxProfitPreview = Math.floor(tier.maxContract * 0.9);

                return (
                  <button
                    key={tier.id}
                    type="button"
                    data-testid={`contract-tier-${tier.id}`}
                    onClick={() => handleSelectContractTier(tier)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border ${style.bg} ${style.border} shadow-md active:scale-[0.99] transition`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ContractSheetIllustration tierId={tier.id} />
                      <div className={`min-w-0 ${isRtl ? 'text-right' : 'text-left'}`}>
                        <div className={`text-[15.5px] font-black leading-tight ${style.textTitle}`}>
                          {isFa ? tier.titleFa : tier.titleEn}
                        </div>
                        <div
                          className={`flex items-center gap-1 text-xs font-extrabold tabular-nums mt-1 ${style.textTitle}`}
                        >
                          <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                          <span dir="ltr">{tier.rangeLabel}</span>
                        </div>
                        <div className="text-[10px] font-bold text-emerald-200/95 mt-0.5">
                          سود برد تا +{formatCompact(maxProfitPreview)} سکه
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center justify-center shrink-0">
                      {isLockedDisplay ? (
                        <div className="flex flex-col items-center text-center opacity-80 px-2 py-1 rounded-xl bg-black/25">
                          <svg
                            viewBox="0 0 24 24"
                            className="w-5 h-5 mb-0.5 fill-current text-white/80"
                          >
                            <path d="M17 9h-1V7a4 4 0 00-8 0v2H7a2 2 0 00-2 2v8a2 2 0 002 2h10a2 2 0 002-2v-8a2 2 0 00-2-2zm-6 6.73V17a1 1 0 002 0v-1.27a2 2 0 10-2 0zM10 9V7a2 2 0 114 0v2h-4z" />
                          </svg>
                          <span className="text-[9.5px] font-bold text-white/85">
                            سطح {tier.requiredLevel}
                          </span>
                        </div>
                      ) : (
                        <span className="px-3 py-1.5 rounded-xl bg-black/25 border border-white/20 text-[11px] font-black text-white">
                          ورود ⚔️
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex justify-center">
              <button
                type="button"
                data-testid="negotiations-show-tutorial-btn"
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setShowTutorialModal(true);
                }}
                className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#2C3A52] hover:bg-[#364763] text-xs font-bold text-slate-200 transition"
              >
                <span>راهنمای سریع قوانین نبرد</span>
                <span className="text-slate-400">ⓘ</span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* =====================================================================
          STEP 2: SELECT STRATEGY — سنگ، کاغذ، قیچی (Rock, Paper, Scissors)
         ===================================================================== */}
      {step === 'select_strategy' && (
        <div
          className="px-4 pt-2 pb-6"
          data-testid="negotiations-step-strategy"
        >
          {/* Clear visual RPS rule pill */}
          <div className="mb-3 rounded-xl bg-[#152036] border border-white/10 px-3 py-2 text-center space-y-1">
            <h2 className="text-[13px] font-black text-white">
              حرکت نبردت را انتخاب کن (لمس = شروع جستجوی حریف)
            </h2>
            <div className="flex items-center justify-center gap-2 text-[10.5px] font-extrabold text-slate-300 flex-wrap">
              <span className="text-orange-300">🪨 سنگ &gt; قیچی</span>
              <span className="text-slate-500">•</span>
              <span className="text-emerald-300">✂️ قیچی &gt; کاغذ</span>
              <span className="text-slate-500">•</span>
              <span className="text-sky-300">📄 کاغذ &gt; سنگ</span>
            </div>
            {pvpLossShields > 0 && (
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-black text-emerald-300">
                <span>🛡️ سپر محافظ فعال ({pvpLossShields}): در صورت باخت سکه کسر نمی‌شود</span>
              </div>
            )}
          </div>

          {/* 3 Vertical Strategy Cards: سنگ (Right/Orange), کاغذ (Center/Blue), قیچی (Left/Green) */}
          <div className="grid grid-cols-3 gap-2.5 mt-9">
            {(['rock', 'paper', 'scissors'] as RpsStrategy[]).map((stratKey) => {
              const meta = STRATEGY_META[stratKey];
              return (
                <button
                  key={stratKey}
                  type="button"
                  data-testid={`strategy-card-${stratKey}`}
                  onClick={() => handleSelectStrategyAndSearch(stratKey)}
                  className={`group relative flex flex-col items-center pt-3 pb-2.5 px-2 rounded-2xl border bg-gradient-to-b ${meta.cardGradient} ${meta.borderGlow} active:scale-95 transition-transform`}
                >
                  <div className="-mt-9 mb-1.5 transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5">
                    <RpsStrategyEmblem strategy={stratKey} size="lg" />
                  </div>

                  <div className={`text-sm font-black mb-2.5 ${meta.titleColor}`}>
                    {getStrategyLabel(stratKey)}
                  </div>

                  <div className="w-full space-y-1.5">
                    <div className="flex items-center justify-between px-2 py-1 rounded-[7px] bg-white/15 border border-white/10">
                      <span className="text-[10px] font-bold text-emerald-200">می‌برد از</span>
                      <RpsStrategyEmblem strategy={meta.beats} size="sm" />
                    </div>

                    <div className="flex items-center justify-between px-2 py-1 rounded-[7px] bg-black/25 border border-black/20">
                      <span className="text-[10px] font-bold text-rose-200/80">می‌بازد به</span>
                      <RpsStrategyEmblem strategy={meta.losesTo} size="sm" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-center text-[11.5px] font-medium text-slate-300 leading-relaxed px-3 mt-4">
            💡 اگر هر دو بازیکن یک حرکت را انتخاب کنند، <strong className="text-amber-300">مجموع سطح کارت‌های مهارت</strong> برنده را مشخص می‌کند!
          </p>

          <div className="mt-4 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setStep('select_contract');
              }}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 transition"
            >
              تغییر میز قرارداد
            </button>
            <button
              type="button"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setShowTutorialModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2C3A52] hover:bg-[#364763] text-xs font-bold text-slate-200 transition"
            >
              <span>نمایش آموزش</span>
              <span className="text-slate-400">ⓘ</span>
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 3A: LIVE ONLINE MATCHMAKING SCANNER (UP TO 5-10 SECONDS)
         ===================================================================== */}
      {step === 'searching' && (
        <div
          className="px-4 pt-2 pb-8 flex flex-col items-center text-center"
          data-testid="negotiations-step-searching"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-[10px] font-extrabold text-amber-300 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span>
              {hasLiveCandidateDuringSearch
                ? 'رادار زنده: سیگنال بازیکن آنلاین هم‌سطح دریافت شد'
                : `رادار جهانی شبکه زیرزمینی • اسکن لیگ سطح ${characterLevel}`}
            </span>
          </div>

          <h2 className="text-sm font-black text-white">
            {searchLockedOpponent
              ? '🎯 حریف هم‌سطح پیدا و قفل شد!'
              : 'در جستجوی یک رقیب دیگر...'}
          </h2>
          <p className="mt-1 text-[11px] font-medium text-slate-300">
            {searchLockedOpponent
              ? `اتصال به میز مذاکره با ${searchLockedOpponent.nameFa} برقرار شد`
              : 'در حال اسکن زنده معامله‌گران هم‌سطح در میز مذاکره جهانی...'}
          </p>

          {/* Dual-Fighter VS Matchmaking Stage */}
          <div className="mt-3.5 w-full grid grid-cols-3 items-center gap-2 bg-gradient-to-b from-[#162238] to-[#111A2B] border border-white/10 rounded-2xl p-3.5 shadow-2xl">
            {/* Right in RTL: Player Fighter Podium */}
            <div className="flex flex-col items-center">
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-b from-sky-500/30 via-sky-900/40 to-slate-950 border-2 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.28)] overflow-hidden flex items-center justify-center">
                <img
                  src={playerAvatarSrc}
                  alt={username || 'Player'}
                  className="w-18 h-18 object-contain drop-shadow"
                />
              </div>
              <div className="mt-2 text-xs font-black text-white truncate max-w-[100px]">
                {username || 'موش تریدر'}
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-sky-300">
                سطح {characterLevel}
              </div>
              <div className="mt-1.5 flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white/10 text-[10px] font-extrabold text-amber-200">
                <RpsStrategyEmblem strategy={selectedStrategy} size="sm" />
                <span>{STRATEGY_META[selectedStrategy].titleFa}</span>
              </div>
            </div>

            {/* Center: Animated SVG Radar Ring & Digital Timer */}
            <div className="flex flex-col items-center justify-center">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="#0F172A"
                    stroke="#334155"
                    strokeWidth="6"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke={searchLockedOpponent ? '#10B981' : '#F59E0B'}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={264}
                    strokeDashoffset={264 - (264 * searchProgressPct) / 100}
                    className="transition-all duration-150"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  {searchLockedOpponent ? (
                    <span className="text-xl font-black text-emerald-400 leading-none">
                      VS
                    </span>
                  ) : (
                    <>
                      <span className="text-lg font-black text-amber-400 tabular-nums leading-none">
                        00:{searchElapsedSec < 10 ? `0${searchElapsedSec}` : searchElapsedSec}
                      </span>
                      <span className="mt-1 text-[9px] font-bold text-slate-400 tabular-nums">
                        {searchProgressPct}%
                      </span>
                    </>
                  )}
                </div>
              </div>
              <span
                data-testid="negotiations-search-timer"
                className={`mt-1.5 text-[10px] font-bold tabular-nums ${
                  searchLockedOpponent ? 'text-emerald-400' : 'text-amber-300/90'
                }`}
              >
                {searchLockedOpponent ? 'حریف قفل شد!' : 'جستجوی حریف...'}
              </span>
            </div>

            {/* Left in RTL: High-Speed Online Player Scanner */}
            <div className="flex flex-col items-center">
              <div
                className={`relative w-20 h-20 rounded-2xl bg-gradient-to-b overflow-hidden flex items-center justify-center transition-all duration-200 ${
                  searchLockedOpponent
                    ? 'from-emerald-500/35 via-slate-800 to-slate-950 border-2 border-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.45)] scale-105'
                    : 'from-amber-500/25 via-slate-800 to-slate-950 border-2 border-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.22)]'
                }`}
              >
                <img
                  key={activeScannedProfile.id}
                  src={activeScannedProfile.avatarSrc}
                  alt={activeScannedProfile.nameFa}
                  referrerPolicy="no-referrer"
                  className="w-18 h-18 object-contain transition-transform duration-150 scale-95"
                />
                <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-amber-400/15 to-transparent pointer-events-none" />
              </div>

              <div className="mt-2 text-xs font-black text-slate-100 truncate max-w-[105px]">
                {activeScannedProfile.nameFa}
              </div>
              <div
                dir="ltr"
                className="text-[9px] font-semibold text-slate-400 truncate max-w-[105px]"
              >
                @{activeScannedProfile.handle}
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-amber-300">
                سطح {activeScannedProfile.level}
                {typeof activeScannedWins === 'number' ? ` • ${activeScannedWins} برد` : ''}
              </div>
              <div
                className={`mt-1 flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                  searchLockedOpponent
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'bg-white/5 text-slate-400'
                }`}
              >
                <span>{searchLockedOpponent ? 'آماده نبرد ✓' : 'در حال اسکن...'}</span>
              </div>
            </div>
          </div>

          {/* Live Skill & Contract Match Bar */}
          <div className="mt-3.5 w-full px-4 py-3 rounded-xl bg-[#141E30] border border-white/10 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">بازه قرارداد مذاکره:</span>
              <div className="flex items-center gap-1.5 font-black text-white tabular-nums">
                <GoldCoinIcon className="w-4 h-4" />
                <span dir="ltr">{selectedTier.rangeLabel}</span>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-2">
              <span className="text-slate-400 font-medium">قدرت مهارت کارت‌های شما:</span>
              <span className="font-black text-sky-300 tabular-nums">
                سطح مجموع {playerSkills.totalCardLevels} • {playerSkills.experience} XP
              </span>
            </div>
          </div>

          {/* Blue Cancel Button (لغو کردن ✕) */}
          <button
            type="button"
            data-testid="negotiations-cancel-search-btn"
            onClick={handleCancelSearch}
            className="mt-6 flex items-center gap-1.5 px-7 py-2.5 rounded-full bg-[#2589F5] hover:bg-[#1D74D6] active:scale-95 text-xs font-bold text-white shadow-lg transition"
          >
            <span>لغو کردن</span>
            <span>✕</span>
          </button>
        </div>
      )}

      {/* =====================================================================
          STEP 3B: 3 -> 2 -> 1 ROCK-PAPER-SCISSORS CLASH ARENA
          Both players have already locked in their strategy; 3..2..1 reveals them!
         ===================================================================== */}
      {step === 'countdown' && battleState && (
        <div
          className="px-4 pt-1 pb-6 flex flex-col items-center text-center space-y-3"
          data-testid="negotiations-step-countdown"
        >
          {/* Clean Match Info Header + Contract Prize Pool */}
          <div className="w-full py-2 border-y border-white/10">
            <div
              data-testid="negotiations-match-source-badge"
              className="text-[11px] font-bold text-emerald-400"
            >
              {battleState.opponent.matchSource === 'live_queue'
                ? '⚡ حریف آنلاین هم‌سطح متصل شد — آماده شروع مذاکره!'
                : '🎯 حریف هم‌سطح از شبکه جهانی پیدا شد — آماده شروع مذاکره!'}
            </div>
            <div className="mt-1 flex items-center justify-center gap-1.5 text-lg font-black text-white tabular-nums">
              <span className="text-xs font-medium text-slate-300 ml-1">مبلغ قرارداد:</span>
              <GoldCoinIcon className="w-4 h-4" />
              <span dir="ltr">{battleState.contractAmount.toLocaleString('en-US')}</span>
            </div>
          </div>

          {/* Face-to-Face Fighters + Giant 3..2..1 Center Dial */}
          <div className="w-full grid grid-cols-3 items-center gap-2 pt-1">
            {/* Right in RTL: Player */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-b from-sky-500/30 to-slate-900 border-2 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.3)] overflow-hidden flex items-center justify-center">
                <img
                  src={playerAvatarSrc}
                  alt={username || 'Player'}
                  className="w-18 h-18 object-contain"
                />
              </div>
              <div className="mt-1.5 text-xs font-black text-white truncate max-w-[110px]">
                {username || 'موش تریدر'}
              </div>
              <div className="text-[11px] font-bold text-sky-300">
                سطح {characterLevel} • {negotiationWins} برد
              </div>
            </div>

            {/* Center: Giant 3 -> 2 -> 1 Countdown Dial */}
            <div className="flex flex-col items-center justify-center">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="absolute inset-0 w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="#0F172A"
                    stroke="#334155"
                    strokeWidth="5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={276}
                    strokeDashoffset={isClashingCards ? 0 : 276 - (276 * (4 - countdownNum)) / 3}
                    className="transition-all duration-300"
                  />
                </svg>

                <div className="relative z-10 w-18 h-18 rounded-full bg-gradient-to-b from-[#F59E0B] via-[#D97706] to-[#78350F] border-2 border-[#FEF08A] shadow-[0_0_25px_rgba(245,158,11,0.65)] flex items-center justify-center transition-transform duration-200 scale-105">
                  <span
                    data-testid="negotiations-countdown-number"
                    className="text-3xl font-black text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] tabular-nums"
                  >
                    {isClashingCards ? '⚡' : countdownNum}
                  </span>
                </div>
              </div>

              <span className="mt-1.5 text-xs font-black text-amber-300">
                {isClashingCards
                  ? 'رو شدن دست‌ها!'
                  : countdownNum === 3
                  ? 'سنگ...'
                  : countdownNum === 2
                  ? 'کاغذ...'
                  : 'قیچی!'}
              </span>
            </div>

            {/* Left in RTL: Matched Opponent */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-b from-amber-500/30 to-slate-900 border-2 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.3)] overflow-hidden flex items-center justify-center">
                <img
                  src={battleState.opponent.avatarSrc}
                  alt={battleState.opponent.nameFa}
                  referrerPolicy="no-referrer"
                  className="w-18 h-18 object-contain"
                />
              </div>
              <div className="mt-1.5 text-xs font-black text-white truncate max-w-[110px]">
                {battleState.opponent.nameFa}
              </div>
              <div dir="ltr" className="text-[10px] text-slate-400 truncate max-w-[110px]">
                @{battleState.opponent.handle}
              </div>
              <div className="text-[11px] font-bold text-amber-300">
                سطح {battleState.opponent.level}
                {typeof battleState.opponent.wins === 'number'
                  ? ` • ${battleState.opponent.wins} برد`
                  : ''}
              </div>
            </div>
          </div>

          {/* Duel Cards on the Table: Both Choices Already Locked In! */}
          <div className="w-full grid grid-cols-2 gap-3.5 pt-2">
            {/* Right Card: Player's Locked Strategy */}
            <div
              className={`py-4 px-3 rounded-xl border bg-gradient-to-b ${STRATEGY_META[selectedStrategy].cardGradient} ${STRATEGY_META[selectedStrategy].borderGlow} flex flex-col items-center transition-transform duration-200 ${
                isClashingCards ? 'scale-105' : ''
              }`}
            >
              <RpsStrategyEmblem strategy={selectedStrategy} size="md" />
              <div className={`mt-1.5 text-xs font-black ${STRATEGY_META[selectedStrategy].titleColor}`}>
                {STRATEGY_META[selectedStrategy].titleFa}
              </div>
              <span className="mt-0.5 text-[10px] text-white/75">انتخاب شما</span>
            </div>

            {/* Left Card: Opponent's Already-Locked Strategy (Sealed until 3..2..1 ends!) */}
            <div
              className={`py-4 px-3 rounded-xl border flex flex-col items-center justify-center transition-all duration-200 ${
                isClashingCards
                  ? `scale-105 bg-gradient-to-b ${STRATEGY_META[battleState.opponent.strategy].cardGradient} ${STRATEGY_META[battleState.opponent.strategy].borderGlow}`
                  : 'bg-gradient-to-b from-[#25344D] via-[#1B263B] to-[#111927] border-amber-400/45 shadow-lg'
              }`}
            >
              {isClashingCards ? (
                <>
                  <RpsStrategyEmblem strategy={battleState.opponent.strategy} size="md" />
                  <div
                    className={`mt-1.5 text-xs font-black ${
                      STRATEGY_META[battleState.opponent.strategy].titleColor
                    }`}
                  >
                    {STRATEGY_META[battleState.opponent.strategy].titleFa}
                  </div>
                  <span className="mt-0.5 text-[10px] text-white/75">انتخاب حریف</span>
                </>
              ) : (
                <>
                  {/* 3D Golden Sealed Strategy Crest (Opponent has already chosen!) */}
                  <div className="w-14 h-14 rounded-full bg-gradient-to-b from-amber-500/20 to-slate-900 border-2 border-amber-400/60 shadow-[0_0_16px_rgba(245,158,11,0.25)] flex items-center justify-center">
                    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current text-amber-300">
                      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 6a2 2 0 012 2v1h1a1 1 0 011 1v4a1 1 0 01-1 1H9a1 1 0 01-1-1v-4a1 1 0 011-1h1V9a2 2 0 012-2zm0 1.5a.5.5 0 00-.5.5v1h1V9a.5.5 0 00-.5-.5z" />
                    </svg>
                  </div>
                  <div className="mt-1.5 text-xs font-black text-amber-300">
                    انتخاب ثبت شده
                  </div>
                  <span className="mt-0.5 text-[10px] text-slate-400">رو شدن پس از شمارش</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STEP 3C: BATTLE RESULT & ROUND-1 DRAW CARD SKILL COMPARISON
         ===================================================================== */}
      {step === 'result' && battleState && (
        <div
          className="px-4 pt-0.5 pb-6 space-y-2.5"
          data-testid="negotiations-step-result"
        >
          <div className="text-center">
            <div className="text-xs font-bold text-slate-300">نتیجه مذاکرات</div>
            <div className="mt-1.5 py-1.5 border-y border-white/10">
              <div className="text-[11px] font-medium text-slate-300">مبلغ قرارداد:</div>
              <div
                data-testid="negotiations-contract-amount"
                className="mt-0.5 flex items-center justify-center gap-1.5 text-lg font-black text-white tabular-nums"
              >
                <GoldCoinIcon className="w-4 h-4" />
                <span dir="ltr">{battleState.contractAmount.toLocaleString('en-US')}</span>
              </div>
            </div>
          </div>

          {/* Player vs Opponent Avatars, Names, Levels & Chosen Strategy Cards */}
          <div className="grid grid-cols-2 gap-3.5 items-end">
            <div className="flex flex-col items-center text-center">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-b overflow-hidden flex items-center justify-center mb-1.5 ${
                  battleState.won
                    ? 'from-emerald-500/35 to-slate-900 border-2 border-emerald-400 shadow-[0_0_18px_rgba(16,185,129,0.4)]'
                    : 'from-sky-500/20 to-slate-900 border border-sky-400/50 opacity-85'
                }`}
              >
                <img
                  src={playerAvatarSrc}
                  alt={username || 'Player'}
                  className="w-14 h-14 object-contain"
                />
              </div>
              <div className="text-xs font-bold text-white truncate max-w-[150px]">
                {username || 'موش تریدر'}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 mb-1.5">
                سطح {characterLevel} • {negotiationWins} برد
              </div>
              <div
                className={`w-full py-2.5 px-3 rounded-xl border bg-gradient-to-b ${
                  STRATEGY_META[selectedStrategy].cardGradient
                } ${STRATEGY_META[selectedStrategy].borderGlow} flex flex-col items-center`}
              >
                <RpsStrategyEmblem strategy={selectedStrategy} size="md" />
                <div className={`mt-1 text-xs font-extrabold ${STRATEGY_META[selectedStrategy].titleColor}`}>
                  {STRATEGY_META[selectedStrategy].titleFa}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-b overflow-hidden flex items-center justify-center mb-1.5 ${
                  !battleState.won
                    ? 'from-amber-500/35 to-slate-900 border-2 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.4)]'
                    : 'from-amber-500/20 to-slate-900 border border-amber-400/50 opacity-85'
                }`}
              >
                <img
                  src={battleState.opponent.avatarSrc}
                  alt={battleState.opponent.nameFa}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain"
                />
              </div>
              <div className="text-xs font-bold text-white truncate max-w-[150px]">
                {battleState.opponent.nameFa}
              </div>
              <div dir="ltr" className="text-[10px] text-slate-400 truncate max-w-[150px]">
                @{battleState.opponent.handle}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 mb-1.5">
                سطح {battleState.opponent.level}
                {typeof battleState.opponent.wins === 'number'
                  ? ` • ${battleState.opponent.wins} برد`
                  : ''}
              </div>
              <div
                className={`w-full py-2.5 px-3 rounded-xl border bg-gradient-to-b ${
                  STRATEGY_META[battleState.opponent.strategy].cardGradient
                } ${STRATEGY_META[battleState.opponent.strategy].borderGlow} flex flex-col items-center`}
              >
                <RpsStrategyEmblem strategy={battleState.opponent.strategy} size="md" />
                <div
                  className={`mt-1 text-xs font-extrabold ${
                    STRATEGY_META[battleState.opponent.strategy].titleColor
                  }`}
                >
                  {STRATEGY_META[battleState.opponent.strategy].titleFa}
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================
              IF DRAW IN ROUND 1 (مساوی در دور اول):
              5-ROW SKILL LEVEL COMPARISON + EXPERIENCE
             ================================================================= */}
          {battleState.isDrawRoundOne && (
            <div
              data-testid="negotiations-tiebreaker-panel"
              className="pt-1 space-y-2"
            >
              <div className="text-center">
                <div className="text-xs font-black text-white">مساوی در دور اول</div>
                <div className="text-[10px] font-medium text-slate-400 mt-0.5">
                  مقایسه مهارت‌ها
                </div>
              </div>

              <div className="space-y-1 max-w-[230px] mx-auto">
                {[
                  {
                    id: 'negotiation',
                    icon: '🤝',
                    tileBg: 'bg-[#BAE6FD]',
                    pVal: battleState.playerSkills.negotiation,
                    oVal: battleState.opponent.skills.negotiation,
                  },
                  {
                    id: 'ethics',
                    icon: '⚖️',
                    tileBg: 'bg-[#2C2623]',
                    pVal: battleState.playerSkills.ethicsRisk,
                    oVal: battleState.opponent.skills.ethicsRisk,
                  },
                  {
                    id: 'strategy',
                    icon: '♟️',
                    tileBg: 'bg-[#1D63B8]',
                    pVal: battleState.playerSkills.strategy,
                    oVal: battleState.opponent.skills.strategy,
                  },
                  {
                    id: 'leadership',
                    icon: '🗣️',
                    tileBg: 'bg-[#9E9489]',
                    pVal: battleState.playerSkills.leadership,
                    oVal: battleState.opponent.skills.leadership,
                  },
                  {
                    id: 'intelligence',
                    icon: '🧠',
                    tileBg: 'bg-[#F8FAFC]',
                    pVal: battleState.playerSkills.intelligence,
                    oVal: battleState.opponent.skills.intelligence,
                  },
                ].map((row) => {
                  const pHigher = row.pVal > row.oVal;
                  const oHigher = row.oVal > row.pVal;
                  return (
                    <div
                      key={row.id}
                      className="grid grid-cols-3 items-center text-center"
                    >
                      <div
                        className={`text-xs font-extrabold tabular-nums ${
                          pHigher ? 'text-emerald-400' : 'text-slate-300'
                        }`}
                      >
                        {row.pVal}
                      </div>

                      <div className="flex justify-center">
                        <div
                          className={`w-9 h-9 rounded-[5px] flex items-center justify-center text-lg shadow ${row.tileBg}`}
                        >
                          {row.icon}
                        </div>
                      </div>

                      <div
                        className={`text-xs font-extrabold tabular-nums ${
                          oHigher ? 'text-amber-400' : 'text-slate-300'
                        }`}
                      >
                        {row.oVal}
                      </div>
                    </div>
                  );
                })}

                <div className="pt-0.5 grid grid-cols-3 items-center text-center">
                  <div className="text-xs font-black text-[#FDE047]">
                    {battleState.won ? 'پیروزی' : ''}
                  </div>
                  <div className="text-[11px] font-medium text-slate-400">
                    تجربه
                  </div>
                  <div className="text-xs font-black text-[#FDE047]">
                    {!battleState.won ? 'پیروزی' : ''}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Celebration Emoji + شما بردید / شما باختید + Instant Rematch & Change Table */}
          <div className="pt-1 flex flex-col items-center text-center space-y-2.5">
            <div className="text-3xl select-none">
              {battleState.won ? '🥳' : battleState.shieldConsumed ? '🛡️' : '😤'}
            </div>
            <div
              data-testid="negotiations-outcome-title"
              className={`text-base font-black ${
                battleState.won
                  ? 'text-emerald-300'
                  : battleState.shieldConsumed
                  ? 'text-sky-300'
                  : 'text-rose-300'
              }`}
            >
              {battleState.won
                ? 'شما برنده نبرد شدید!'
                : battleState.shieldConsumed
                ? 'سپر محافظ جلوی ضرر را گرفت!'
                : 'این دست را واگذار کردید'}
            </div>

            {battleState.won ? (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-xs font-black text-emerald-300">
                <GoldCoinIcon className="w-4 h-4" />
                <span dir="ltr" className="tabular-nums">
                  +{battleState.netWinPayout.toLocaleString('en-US')}
                </span>
                <span>سکه به خزانه اضافه شد</span>
              </div>
            ) : battleState.shieldConsumed ? (
              <div className="text-[11px] font-bold text-sky-200">
                ۰ سکه کسر شد • +{battleState.xpGained} XP تجربه گرفتید
              </div>
            ) : (
              <div className="text-[11px] font-bold text-rose-300/90">
                <span dir="ltr" className="font-mono-num">
                  -{Math.abs(battleState.netCheeseDelta).toLocaleString('en-US')}
                </span>{' '}
                سکه • +{battleState.xpGained} XP تجربه
              </div>
            )}

            <div className="w-full grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                data-testid="negotiations-instant-rematch-btn"
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setStep('select_strategy');
                }}
                className="py-3 px-4 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#EA580C] to-[#D97706] hover:brightness-110 text-white font-black text-[13px] shadow-lg active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <span>🔥 نبرد مجدد فوری</span>
              </button>

              <button
                type="button"
                data-testid="negotiations-play-again-btn"
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  setStep('select_contract');
                }}
                className="py-3 px-4 rounded-2xl bg-[#2C3A52] hover:bg-[#374866] border border-white/15 text-white font-bold text-[12.5px] active:scale-95 transition"
              >
                تغییر میز قرارداد
              </button>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed max-w-xs">
              *مبلغ جایزه شامل ۱۰٪ کارمزد میز مذاکره است
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 1: STRATEGY TUTORIAL OVERLAY (معرفی استراتژی)
         ===================================================================== */}
      {showTutorialModal && (
        <div
          data-testid="negotiations-tutorial-modal"
          className="fixed inset-0 z-50 bg-[#1B263B]/95 backdrop-blur-md flex flex-col justify-between p-6 text-center overflow-y-auto"
        >
          <div className="max-w-xs mx-auto my-auto space-y-5">
            <h3 className="text-sm font-black text-white">معرفی استراتژی</h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              در یک مذاکره، انتخاب یک استراتژی مهم است. هر استراتژی می‌تواند کسی را جذب کند.
            </p>

            <div className="space-y-3 py-2 text-xs font-extrabold">
              <div className="flex items-center justify-center gap-2">
                <RpsStrategyEmblem strategy="rock" size="sm" />
                <span className="text-[#FB923C]">سنگ</span>
                <span className="text-white">برنده می‌شود</span>
                <RpsStrategyEmblem strategy="scissors" size="sm" />
                <span className="text-[#4ADE80]">قیچی</span>
              </div>

              <div className="flex items-center justify-center gap-2">
                <RpsStrategyEmblem strategy="scissors" size="sm" />
                <span className="text-[#4ADE80]">قیچی</span>
                <span className="text-white">برنده می‌شود</span>
                <RpsStrategyEmblem strategy="paper" size="sm" />
                <span className="text-[#38BDF8]">کاغذ</span>
              </div>

              <div className="flex items-center justify-center gap-2">
                <RpsStrategyEmblem strategy="paper" size="sm" />
                <span className="text-[#38BDF8]">کاغذ</span>
                <span className="text-white">برنده می‌شود</span>
                <RpsStrategyEmblem strategy="rock" size="sm" />
                <span className="text-[#FB923C]">سنگ</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              اگر هر دو رقیب یک استراتژی را انتخاب کرده باشند، کسی که مهارت‌های خاصی دارد برنده خواهد شد. اولین مهارت برای مقایسه مذاکرات است.
            </p>

            <p className="text-xs text-slate-400 leading-relaxed">
              مهارت‌هایت را بهبود بده تا بیشتر برنده شوی.
            </p>
          </div>

          <div className="pt-4 flex justify-start">
            <button
              type="button"
              data-testid="negotiations-tutorial-close-btn"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setShowTutorialModal(false);
              }}
              className="px-6 py-2.5 rounded-full bg-[#2589F5] hover:bg-[#1D74D6] text-xs font-black text-white shadow-lg transition"
            >
              واضحه
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: NEGOTIATIONS LEADERBOARD (جدول‌های برترین‌ها)
         ===================================================================== */}
      {showLeaderboardModal && (
        <div
          data-testid="negotiations-leaderboard-modal"
          className="fixed inset-0 z-50 bg-[#0F172A]/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#1E293B] border border-amber-500/30 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏆</span>
                <h3 className="text-sm font-black text-white">
                  جدول برترین‌های مذاکرات
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLeaderboardModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs text-slate-300"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between text-xs">
              <div>
                <div className="font-black text-amber-300">
                  {username || 'موش تریدر'} (شما)
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5">
                  بردها: {negotiationWins} • تجربه: {playerSkills.experience} XP
                </div>
              </div>
              <div className="text-left">
                <div className="text-[10px] text-slate-400">مجموع سود مذاکرات</div>
                <div className="font-black text-emerald-400 tabular-nums" dir="ltr">
                  +{formatCompact(negotiationTotalWonCheese)}
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {[
                {
                  name: `${username || 'موش تریدر'} (شما)`,
                  level: characterLevel,
                  wins: negotiationWins,
                  xp: playerSkills.experience,
                  totalWon: negotiationTotalWonCheese,
                  avatar: playerAvatarSrc,
                  isCurrentUser: true,
                },
                ...SEEDED_DATABASE_PLAYERS
                  .filter((p) => p.level <= 3 && p.handle !== username)
                  .map((p) => ({
                    name: p.nameFa || p.handle,
                    level: p.level,
                    wins: p.wins,
                    xp: p.xp,
                    totalWon: p.totalWon,
                    avatar: p.avatarSrc,
                    isCurrentUser: false,
                  })),
              ]
                .sort((a, b) => b.totalWon - a.totalWon || b.wins - a.wins)
                .slice(0, 15)
                .map((item, idx): PvpLeaderboardRow => ({
                  ...item,
                  rank: idx + 1,
                }))
                .map((item) => (
                  <div
                    key={`${item.rank}_${item.name}`}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${
                      item.isCurrentUser
                        ? 'bg-amber-500/15 border-amber-400/40'
                        : 'bg-slate-800/80 border-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 text-center font-black text-amber-400">
                        #{item.rank}
                      </span>
                      <img
                        src={item.avatar}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover bg-slate-900 border border-white/10"
                      />
                      <div>
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          سطح {item.level} • {item.wins} برد • {item.xp.toLocaleString('en-US')} XP
                        </div>
                      </div>
                    </div>
                    <div className="font-extrabold text-amber-300 tabular-nums" dir="ltr">
                      {formatCompact(item.totalWon)}
                    </div>
                  </div>
                ))}
            </div>

            <button
              type="button"
              onClick={() => setShowLeaderboardModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-xs font-extrabold text-white transition"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
