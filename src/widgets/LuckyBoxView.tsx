import React, { useEffect, useMemo, useState } from 'react';
import {
  ALL_LUCKY_BOXES_WITH_FREE_DAILY,
  LUCKY_BOXES_CATALOG,
  LuckyBoxId,
  LuckyBoxLootItem,
  LuckyBoxSpec,
  calculatePackStarCost,
  formatStarPrice,
  getScaledLuckyBoxById,
  rollLuckyBoxItem,
} from '../shared/lib/luckyBoxEngine';
import {
  formatCountdownHHMMSS,
  getSecondsUntilNextUtcMidnight,
  getUtcDateKey,
} from '../shared/lib/daily365CalendarEngine';
import { FramedAvatarBox } from '../shared/config/avatarFramesCatalog';
import { useGameStore } from '../entities/user/model/useGameStore';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import {
  getFullAppPack,
  getLocalizedLootItemDisplay,
  getLocalizedLuckyBoxTitle,
} from '../shared/i18n/fullAppI18n';

interface LuckyBoxViewProps {
  onBackToCity: () => void;
}

const StarGoldSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 select-none ${className}`} fill="none">
    <defs>
      <linearGradient id="luckyStarGrad" x1="0" y1="0" x2="24" y2="24">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="35%" stopColor="#FDE047" />
        <stop offset="75%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
    <path
      d="M12 2L14.9 8.26L21.8 9.27L16.8 14.14L17.98 21.02L12 17.77L6.02 21.02L7.2 14.14L2.2 9.27L9.1 8.26L12 2Z"
      fill="url(#luckyStarGrad)"
      stroke="#FEF08A"
      strokeWidth="1"
      strokeLinejoin="round"
    />
  </svg>
);

const IsometricCubeBoxIconSvg: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" className={`shrink-0 select-none ${className}`} fill="none">
    <path
      d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
      fill="#60A5FA"
      fillOpacity="0.32"
      stroke="#BAE6FD"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path d="M12 12L20 7.5M12 12L4 7.5M12 12V21" stroke="#BAE6FD" strokeWidth="1.6" />
  </svg>
);

/**
 * 3D Plush Teddy Bear Illustration for Crate Loot Cards & Reveal
 */
const LootTeddyBear3D: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => (
  <svg viewBox="0 0 120 120" className={className} fill="none">
    <ellipse cx="60" cy="100" rx="34" ry="8" fill="#0F172A" fillOpacity="0.45" />
    <g transform="translate(60, 62) scale(1.12)">
      <circle cx="-16" cy="-24" r="9.5" fill="#C89D74" stroke="#8D633E" strokeWidth="1.2" />
      <circle cx="-16" cy="-24" r="5" fill="#E6C3A1" />
      <circle cx="16" cy="-24" r="9.5" fill="#C89D74" stroke="#8D633E" strokeWidth="1.2" />
      <circle cx="16" cy="-24" r="5" fill="#E6C3A1" />
      <ellipse cx="0" cy="14" rx="20" ry="21" fill="#C89D74" stroke="#8D633E" strokeWidth="1.2" />
      <ellipse cx="0" cy="15" rx="12" ry="13" fill="#E6C3A1" />
      <ellipse cx="-19" cy="10" rx="7" ry="13" transform="rotate(18 -19 10)" fill="#B98B61" />
      <ellipse cx="19" cy="10" rx="7" ry="13" transform="rotate(-18 19 10)" fill="#B98B61" />
      <circle cx="0" cy="-10" r="19" fill="#D4AA81" stroke="#8D633E" strokeWidth="1.2" />
      <ellipse cx="0" cy="-5" rx="8.5" ry="6.5" fill="#F3DEC7" />
      <ellipse cx="0" cy="-7" rx="3.8" ry="2.6" fill="#271C15" />
      <path
        d="M0 -4.5 V-1 M-3 -1 Q0 1.5 3 -1"
        stroke="#271C15"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="-6.5" cy="-13" r="2.6" fill="#1C1917" />
      <circle cx="-7.2" cy="-13.8" r="0.9" fill="#FFFFFF" />
      <circle cx="6.5" cy="-13" r="2.6" fill="#1C1917" />
      <circle cx="5.8" cy="-13.8" r="0.9" fill="#FFFFFF" />
      <circle cx="-14" cy="29" r="8.5" fill="#B98B61" stroke="#8D633E" strokeWidth="1.2" />
      <circle cx="-14" cy="29" r="5" fill="#E6C3A1" />
      <circle cx="14" cy="29" r="8.5" fill="#B98B61" stroke="#8D633E" strokeWidth="1.2" />
      <circle cx="14" cy="29" r="5" fill="#E6C3A1" />
    </g>
  </svg>
);

/**
 * 3D Rocket Illustration for Offline Boost Loot Cards & Reveal
 */
const LootOfflineRocket3D: React.FC<{ hours: number; className?: string }> = ({
  hours,
  className = 'w-full h-full',
}) => {
  const isGold = hours >= 24;
  const s1 = isGold ? '#FEF08A' : '#FFFFFF';
  const s2 = isGold ? '#F59E0B' : '#E2E8F0';
  const s3 = isGold ? '#B45309' : '#94A3B8';
  const nose = isGold ? '#FEF08A' : '#F59E0B';

  return (
    <svg viewBox="0 0 120 120" className={className} fill="none">
      <ellipse cx="60" cy="102" rx="34" ry="6" fill="#0F172A" fillOpacity="0.4" />
      <ellipse cx="60" cy="84" rx="9" ry="18" fill="#FDE047" />
      <circle cx="44" cy="93" r="10" fill="#E2E8F0" fillOpacity="0.85" />
      <circle cx="76" cy="93" r="10" fill="#E2E8F0" fillOpacity="0.85" />
      <circle cx="60" cy="95" r="12" fill="#F8FAFC" />
      <path d="M46 58 L32 76 L34 84 L48 74 Z" fill={s2} stroke={s3} strokeWidth="1" />
      <path d="M74 58 L88 76 L86 84 L72 74 Z" fill={s2} stroke={s3} strokeWidth="1" />
      <path
        d="M60 16 C46 32, 44 56, 48 76 L72 76 C76 56, 74 32, 60 16 Z"
        fill={s1}
        stroke={s3}
        strokeWidth="1.5"
      />
      <path d="M60 16 C55 22, 53 27, 52 30 L68 30 C67 27, 65 22, 60 16 Z" fill={nose} />
      <circle cx="60" cy="44" r="6.5" fill="#1E293B" stroke={s3} strokeWidth="2" />
      <circle cx="58.5" cy="42.5" r="2" fill="#FFFFFF" fillOpacity="0.75" />
      <rect x="58" y="60" width="4" height="16" rx="2" fill={nose} />
    </svg>
  );
};

/**
 * Clean 3D Gold Coins Stack Illustration for Coin Rewards
 */
const LootGoldCoins3D: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none">
    <defs>
      <linearGradient id="coinGoldFace" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="45%" stopColor="#FACC15" />
        <stop offset="100%" stopColor="#CA8A04" />
      </linearGradient>
      <linearGradient id="coinGoldRim" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="100%" stopColor="#A16207" />
      </linearGradient>
    </defs>
    <ellipse cx="60" cy="98" rx="38" ry="8" fill="#0F172A" fillOpacity="0.45" />
    {/* Back Left Coin */}
    <circle cx="40" cy="66" r="20" fill="url(#coinGoldFace)" stroke="url(#coinGoldRim)" strokeWidth="3" />
    <circle cx="40" cy="66" r="14" stroke="#FEF08A" strokeOpacity="0.6" strokeWidth="1.2" />
    {/* Back Right Coin */}
    <circle cx="80" cy="66" r="20" fill="url(#coinGoldFace)" stroke="url(#coinGoldRim)" strokeWidth="3" />
    <circle cx="80" cy="66" r="14" stroke="#FEF08A" strokeOpacity="0.6" strokeWidth="1.2" />
    {/* Center Hero Coin */}
    <circle cx="60" cy="54" r="26" fill="url(#coinGoldFace)" stroke="url(#coinGoldRim)" strokeWidth="3.5" />
    <circle cx="60" cy="54" r="19" stroke="#FEF9C3" strokeOpacity="0.75" strokeWidth="1.5" />
    <path
      d="M60 41L63.8 49.2L72.8 50.4L66.2 56.6L67.8 65.5L60 61.2L52.2 65.5L53.8 56.6L47.2 50.4L56.2 49.2L60 41Z"
      fill="#FFFBEB"
      stroke="#B45309"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Clean 3D Shield / Key / PPH Engine / Energy Core Illustration for Tactical Loot
 */
const LootTacticalItem3D: React.FC<{
  type: 'battle_shield' | 'keys' | 'pph_boost' | 'energy_pack';
  className?: string;
}> = ({ type, className = 'w-full h-full' }) => {
  if (type === 'battle_shield') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none">
        <defs>
          <linearGradient id="shieldGrad" x1="30" y1="20" x2="90" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="100" rx="30" ry="7" fill="#0F172A" fillOpacity="0.45" />
        <path
          d="M60 18L92 31V57C92 78.5 78.2 94.2 60 101C41.8 94.2 28 78.5 28 57V31L60 18Z"
          fill="url(#shieldGrad)"
          stroke="#FDE047"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M60 27L83 36.5V56C83 72.5 72.8 84.5 60 90C47.2 84.5 37 72.5 37 56V36.5L60 27Z"
          stroke="#93C5FD"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
        <path
          d="M49 58L56.5 65.5L72 49"
          stroke="#FEF08A"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'pph_boost') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none">
        <ellipse cx="60" cy="100" rx="32" ry="7" fill="#0F172A" fillOpacity="0.45" />
        <circle cx="60" cy="56" r="32" fill="#1E1B4B" stroke="#A855F7" strokeWidth="3.5" />
        <circle cx="60" cy="56" r="24" fill="#312E81" stroke="#FDE047" strokeWidth="1.8" />
        <path
          d="M64 32L44 58H58L54 80L76 52H62L64 32Z"
          fill="#FDE047"
          stroke="#FEF9C3"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'energy_pack') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none">
        <ellipse cx="60" cy="100" rx="30" ry="7" fill="#0F172A" fillOpacity="0.45" />
        <rect x="48" y="18" width="24" height="8" rx="3" fill="#94A3B8" />
        <rect
          x="36"
          y="26"
          width="48"
          height="66"
          rx="10"
          fill="#064E3B"
          stroke="#34D399"
          strokeWidth="3.5"
        />
        <rect x="42" y="34" width="36" height="14" rx="4" fill="#10B981" />
        <rect x="42" y="52" width="36" height="14" rx="4" fill="#10B981" />
        <rect x="42" y="70" width="36" height="14" rx="4" fill="#34D399" />
        <path
          d="M63 40L51 58H60L57 76L69 58H60L63 40Z"
          fill="#FEF08A"
          stroke="#064E3B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" className={className} fill="none">
      <ellipse cx="60" cy="100" rx="30" ry="7" fill="#0F172A" fillOpacity="0.45" />
      <g transform="rotate(-35 60 60)">
        <circle cx="60" cy="36" r="16" fill="#FACC15" stroke="#FEF08A" strokeWidth="3" />
        <circle cx="60" cy="36" r="6.5" fill="#1E293B" stroke="#CA8A04" strokeWidth="2" />
        <rect x="56.5" y="52" width="7" height="42" rx="3.5" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
        <rect x="63.5" y="72" width="9" height="5" rx="2" fill="#FACC15" />
        <rect x="63.5" y="82" width="11" height="5" rx="2" fill="#FACC15" />
      </g>
    </svg>
  );
};

/**
 * Helper to return the matched studio card theme for each crate
 * (warm royal gold studio lighting `#483103` vs deep sapphire studio lighting `#09234C`).
 */
function getCrateVisualStyle(boxId: LuckyBoxId) {
  const isWarmGoldStudio =
    boxId === 'mixed' ||
    boxId === 'empires' ||
    boxId === 'tycoons' ||
    boxId === 'legends' ||
    boxId === 'special_avatars';
  if (isWarmGoldStudio) {
    return {
      sheetBg: 'linear-gradient(180deg, #483103 0%, #483103 34%, #1E1A24 62%, #141E30 100%)',
      borderClass:
        boxId === 'special_avatars'
          ? 'border-[#FBBF24]/50 shadow-[0_12px_28px_rgba(0,0,0,0.5)]'
          : 'border-[#F59E0B]/40 shadow-[0_12px_28px_rgba(0,0,0,0.5)]',
      studioBackdrop: '#483103',
    };
  }

  return {
    sheetBg: 'linear-gradient(180deg, #09234C 0%, #09234C 34%, #132441 62%, #141E30 100%)',
    borderClass: 'border-[#38BDF8]/35 shadow-[0_12px_28px_rgba(0,0,0,0.5)]',
    studioBackdrop: '#09234C',
  };
}

/**
 * Seamless 3D Crate Hero Artwork for Detail Sheet & Opening Modal
 */
const Box3DArtwork: React.FC<{
  box: LuckyBoxSpec;
}> = ({ box }) => {
  return (
    <div className="relative mx-auto select-none flex items-center justify-center w-[224px] h-[204px]">
      <img
        src={box.heroImageUrl}
        alt={box.titleFa}
        draggable={false}
        style={{
          WebkitMaskImage:
            'radial-gradient(circle at 50% 50%, #000 50%, rgba(0,0,0,0.75) 66%, transparent 82%)',
          maskImage:
            'radial-gradient(circle at 50% 50%, #000 50%, rgba(0,0,0,0.75) 66%, transparent 82%)',
        }}
        className="relative z-10 w-full h-full object-contain select-none pointer-events-none scale-[1.08]"
      />
    </div>
  );
};

function formatCompactLootMetric(val: number): string {
  if (val >= 1_000_000_000) return `${Number((val / 1_000_000_000).toFixed(1))}B`;
  if (val >= 1_000_000) return `${Number((val / 1_000_000).toFixed(1))}M`;
  return `${Math.max(1, Math.round(val / 1000))}K`;
}

/**
 * Returns a concise quantity/duration badge ONLY for consumable/stackable items
 * so character, frame, and background tiles stay 100% free of text clutter.
 */
function getCompactQuantityLabel(item: LuckyBoxLootItem): string | null {
  if (item.rewardType === 'cheese') {
    return formatCompactLootMetric(item.amount);
  }
  if (item.rewardType === 'offline_boost') {
    return `${item.amount}h`;
  }
  if (item.rewardType === 'teddy_friend') {
    return `+${item.amount}`;
  }
  if (item.rewardType === 'pph_boost') {
    return `+${formatCompactLootMetric(item.amount)}/h`;
  }
  if (item.rewardType === 'energy_pack') {
    return `+${item.amount}`;
  }
  if (item.rewardType === 'keys' || item.rewardType === 'battle_shield') {
    return `+${item.amount}`;
  }
  return null;
}

export const LuckyBoxView: React.FC<LuckyBoxViewProps> = ({ onBackToCity }) => {
  const {
    lang,
    soundEnabled,
    hapticsEnabled,
    characterLevel,
    profitPerHour,
    cardLevels,
    streakDay,
    claimedTaskIds,
    negotiationBattlesTotal,
    referralsCount,
    totalTapsLifetime,
    luckyBoxesOpenedTotal,
    luckyBoxInventory,
    lastFreeDailyBoxClaimDate,
    ownedSkins,
    ownedBackgrounds,
    ownedFrames,
    pendingLuckyBoxHighlightId,
    setPendingLuckyBoxHighlightId,
    buyLuckyBoxPack,
    openLuckyBoxAndApplyReward,
    addToast,
  } = useGameStore();

  const isRtl = isRtlLanguage(lang);
  const fp = getFullAppPack(lang);

  const [selectedBoxId, setSelectedBoxId] = useState<LuckyBoxId | null>(
    () => pendingLuckyBoxHighlightId || null
  );
  const [lootCategoryFilter, setLootCategoryFilter] = useState<
    'all' | 'avatar' | 'background' | 'frame' | 'boost'
  >('all');
  const [inspectedLootItem, setInspectedLootItem] = useState<LuckyBoxLootItem | null>(null);

  useEffect(() => {
    if (pendingLuckyBoxHighlightId) {
      setSelectedBoxId(pendingLuckyBoxHighlightId);
      setPendingLuckyBoxHighlightId(null);
    }
  }, [pendingLuckyBoxHighlightId, setPendingLuckyBoxHighlightId]);

  useEffect(() => {
    setLootCategoryFilter('all');
    setInspectedLootItem(null);
  }, [selectedBoxId]);
  const [modalStage, setModalStage] = useState<'none' | 'opening' | 'revealed'>('none');
  const [isCaseShaking, setIsCaseShaking] = useState(false);
  const [isPurchasingBox, setIsPurchasingBox] = useState(false);
  const [wonItem, setWonItem] = useState<LuckyBoxLootItem | null>(null);
  const [secondsUntilMidnight, setSecondsUntilMidnight] = useState<number>(() =>
    getSecondsUntilNextUtcMidnight()
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      const rem = getSecondsUntilNextUtcMidnight();
      setSecondsUntilMidnight(rem);
      if (rem >= 86399) {
        useGameStore.getState().syncDaily24HourReset();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const todayUtcKey = getUtcDateKey();
  const isFreeDailyBoxClaimedToday = lastFreeDailyBoxClaimDate === todayUtcKey;

  const userEconomyContext = useMemo(
    () => ({
      characterLevel,
      profitPerHour,
      activitySnapshot: {
        cardLevels,
        streakDay,
        completedQuestsCount: claimedTaskIds?.length || 0,
        negotiationBattlesTotal,
        referralsCount,
        totalTapsLifetime,
        luckyBoxesOpenedTotal,
      },
    }),
    [
      characterLevel,
      profitPerHour,
      cardLevels,
      streakDay,
      claimedTaskIds,
      negotiationBattlesTotal,
      referralsCount,
      totalTapsLifetime,
      luckyBoxesOpenedTotal,
    ]
  );

  const selectedBox = useMemo(
    () => (selectedBoxId ? getScaledLuckyBoxById(selectedBoxId, userEconomyContext) : null),
    [selectedBoxId, userEconomyContext]
  );
  const ownedCount = selectedBoxId
    ? selectedBoxId === 'free_daily'
      ? isFreeDailyBoxClaimedToday
        ? 0
        : 1
      : (luckyBoxInventory?.[selectedBoxId] ?? 0)
    : 0;

  useEffect(() => {
    if (modalStage !== 'opening' || !selectedBoxId || !wonItem) return;
    playSoundAndHaptic('box_shake', soundEnabled, hapticsEnabled);
    const shakeTimer = setTimeout(() => setIsCaseShaking(true), 180);
    const tickIntervals = [320, 560, 820, 1080, 1340].map((ms) =>
      setTimeout(() => playSoundAndHaptic('box_tick', soundEnabled, hapticsEnabled), ms)
    );
    const revealTimer = setTimeout(() => {
      const boxSpec = getScaledLuckyBoxById(selectedBoxId, userEconomyContext);
      const ok = openLuckyBoxAndApplyReward(selectedBoxId, wonItem, boxSpec.starPrice);
      if (!ok) {
        setModalStage('none');
        setWonItem(null);
        setIsCaseShaking(false);
        return;
      }
      setModalStage('revealed');
      setIsCaseShaking(false);
    }, 1550);

    return () => {
      clearTimeout(shakeTimer);
      clearTimeout(revealTimer);
      tickIntervals.forEach(clearTimeout);
    };
  }, [
    modalStage,
    selectedBoxId,
    wonItem,
    openLuckyBoxAndApplyReward,
    userEconomyContext,
    soundEnabled,
    hapticsEnabled,
  ]);

  const handleStartOpenBox = async () => {
    if (!selectedBox || isPurchasingBox) return;

    const liveState = useGameStore.getState();
    const isFreeBox = selectedBox.id === 'free_daily';
    const liveFreeClaimed = liveState.lastFreeDailyBoxClaimDate === getUtcDateKey();

    if (isFreeBox) {
      if (liveFreeClaimed) {
        playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
        return;
      }
    } else {
      const liveOwned = liveState.luckyBoxInventory?.[selectedBox.id] ?? 0;
      if (liveOwned <= 0) {
        // Paid crate with 0 inventory MUST complete verified Telegram Stars payment BEFORE rolling/opening!
        setIsPurchasingBox(true);
        const paid = await buyLuckyBoxPack(selectedBox.id, 1, selectedBox.starPrice);
        setIsPurchasingBox(false);
        if (!paid) return;
      }
    }

    const rolled = rollLuckyBoxItem(selectedBox.id, Math.random(), userEconomyContext);
    setWonItem(rolled);
    setIsCaseShaking(false);
    setModalStage('opening');
  };

  const handleInstantRevealClick = () => {
    if (modalStage !== 'opening' || !selectedBox || !wonItem) return;
    const ok = openLuckyBoxAndApplyReward(selectedBox.id, wonItem, selectedBox.starPrice);
    if (!ok) {
      setModalStage('none');
      setWonItem(null);
      setIsCaseShaking(false);
      return;
    }
    setModalStage('revealed');
    setIsCaseShaking(false);
  };

  const handleBuyPack = async (qty: 1 | 5 | 10) => {
    if (!selectedBox || isPurchasingBox) return;
    const cost = calculatePackStarCost(selectedBox.id, qty);
    setIsPurchasingBox(true);
    const paid = await buyLuckyBoxPack(selectedBox.id, qty, cost);
    setIsPurchasingBox(false);
    if (!paid) return;
    const localizedBoxName = getLocalizedLuckyBoxTitle(selectedBox.id, lang);
    const updatedOwned = useGameStore.getState().luckyBoxInventory?.[selectedBox.id] ?? qty;
    addToast(
      fp.boxesAddedToast(qty, localizedBoxName),
      `${fp.yourInventoryLabel}: ${fp.boxesUnit(updatedOwned)}`,
      'stars'
    );
  };

  const getRarityCardClasses = (rarity: LuckyBoxLootItem['rarity']) => {
    switch (rarity) {
      case 'mythic':
        return 'bg-gradient-to-b from-[#7C3AED] via-[#5B21B6] to-[#2E1065] border-purple-300/40';
      case 'epic':
        return 'bg-gradient-to-b from-[#4F46E5] via-[#3730A3] to-[#1E1B4B] border-indigo-300/35';
      case 'rare':
        return 'bg-gradient-to-b from-[#2563EB] via-[#1D4ED8] to-[#172554] border-sky-300/35';
      default:
        return 'bg-gradient-to-b from-[#334155] via-[#1E293B] to-[#0F172A] border-white/15';
    }
  };

  const renderLootItemVisual = (item: LuckyBoxLootItem, mode: 'grid' | 'reveal') => {
    if (item.rewardType === 'frame') {
      return (
        <div
          className={
            mode === 'grid'
              ? 'relative z-10 w-full h-full flex items-center justify-center p-2'
              : 'relative z-10 w-[184px] h-[184px] flex items-center justify-center'
          }
        >
          <FramedAvatarBox
            frameId={item.frameId || 'frame_prem_royal_laurel'}
            avatarSrc={item.imageUrl || '/assets/mice/prem_jordan_belfort.png'}
            alt={item.titleFa}
            sizePx={mode === 'grid' ? 74 : 148}
            roundedClassName="rounded-[20px]"
            bgClassName="bg-[#0F172A]"
          />
        </div>
      );
    }

    if (item.rewardType === 'avatar') {
      return (
        <img
          src={item.imageUrl}
          alt={item.titleFa}
          draggable={false}
          className={
            mode === 'grid'
              ? 'relative z-10 w-[88%] h-[88%] object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.6)]'
              : 'relative z-10 w-[192px] h-[192px] object-contain -translate-y-1 drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]'
          }
        />
      );
    }

    if (item.rewardType === 'background') {
      return (
        <div
          className={
            mode === 'grid'
              ? 'relative z-10 w-[82%] h-[76%] rounded-xl overflow-hidden border border-white/25 shadow-lg'
              : 'relative z-10 w-[178px] h-[156px] rounded-2xl overflow-hidden border-2 border-amber-300/60 shadow-2xl'
          }
        >
          <img
            src={item.imageUrl}
            alt={item.titleFa}
            draggable={false}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
        </div>
      );
    }

    if (item.rewardType === 'teddy_friend') {
      return (
        <div
          className={
            mode === 'grid'
              ? 'relative z-10 w-[84%] h-[84%] flex items-center justify-center'
              : 'relative z-10 w-[168px] h-[168px] flex items-center justify-center'
          }
        >
          <LootTeddyBear3D />
        </div>
      );
    }

    if (item.rewardType === 'offline_boost') {
      return (
        <div
          className={
            mode === 'grid'
              ? 'relative z-10 w-[84%] h-[84%] flex items-center justify-center'
              : 'relative z-10 w-[168px] h-[168px] flex items-center justify-center'
          }
        >
          <LootOfflineRocket3D hours={item.amount} />
        </div>
      );
    }

    if (item.rewardType === 'cheese') {
      return (
        <div
          className={
            mode === 'grid'
              ? 'relative z-10 w-[84%] h-[84%] flex items-center justify-center'
              : 'relative z-10 w-[168px] h-[168px] flex items-center justify-center'
          }
        >
          <LootGoldCoins3D />
        </div>
      );
    }

    if (
      item.rewardType === 'battle_shield' ||
      item.rewardType === 'keys' ||
      item.rewardType === 'pph_boost' ||
      item.rewardType === 'energy_pack'
    ) {
      return (
        <div
          className={
            mode === 'grid'
              ? 'relative z-10 w-[84%] h-[84%] flex items-center justify-center'
              : 'relative z-10 w-[168px] h-[168px] flex items-center justify-center'
          }
        >
          <LootTacticalItem3D type={item.rewardType} />
        </div>
      );
    }

    return (
      <img
        src={item.imageUrl}
        alt={item.titleFa}
        draggable={false}
        className={
          mode === 'grid'
            ? 'relative z-10 w-[82%] h-[82%] object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.65)]'
            : 'relative z-10 w-[156px] h-[156px] object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.8)]'
        }
      />
    );
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="lucky-box-view"
      className="relative w-full h-[calc(100dvh-68px)] overflow-y-auto overflow-x-hidden select-none bg-[#141E30] text-white pt-[74px] pb-20"
    >
      {/* =====================================================================
          SCREEN 1: CLEAN LUCKY CRATE CATALOG GRID (+ 24H FREE DAILY CRATE)
         ===================================================================== */}
      {!selectedBox && (
        <div className="max-w-md mx-auto px-3.5">
          <div className="text-center py-1.5 mb-3">
            <h1 className="text-[22px] font-black tracking-tight text-white">
              {fp.luckyBoxHeader}
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {ALL_LUCKY_BOXES_WITH_FREE_DAILY.map((box) => {
              const isFreeDaily = box.id === 'free_daily';
              const boxOwned = isFreeDaily
                ? isFreeDailyBoxClaimedToday
                  ? 0
                  : 1
                : (luckyBoxInventory?.[box.id] ?? 0);
              const style = getCrateVisualStyle(box.id);
              const boxTitle = getLocalizedLuckyBoxTitle(box.id, lang);

              return (
                <button
                  key={box.id}
                  type="button"
                  data-testid={`lucky-box-card-${box.id}`}
                  onClick={() => {
                    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                    setSelectedBoxId(box.id);
                  }}
                  style={{ backgroundColor: style.studioBackdrop }}
                  className={`group relative rounded-[22px] pt-3 pb-3 px-3 flex flex-col items-center justify-between min-h-[252px] text-center border transition-transform active:scale-[0.98] overflow-hidden ${
                    isFreeDaily ? 'col-span-2 min-h-[210px]' : ''
                  } ${style.borderClass}`}
                >
                  {/* Clean Dedicated Header Row Above the Chest */}
                  <div className="relative z-10 w-full text-center pb-0.5">
                    <span className="text-[13.5px] font-black text-white tracking-tight block truncate">
                      {boxTitle}
                    </span>
                    <span className="text-[9.5px] font-bold text-slate-300/80 block mt-0.5">
                      {box.lootTable.filter((i) => i.rewardType === 'avatar').length} کاراکتر •{' '}
                      {box.lootTable.filter((i) => i.rewardType === 'background').length} پس‌زمینه •{' '}
                      {box.lootTable.filter((i) => i.rewardType === 'frame').length} فریم
                    </span>
                  </div>

                  {/* Seamless 1:1 Studio Render in Dedicated Middle Stage */}
                  <div className="relative w-[156px] h-[142px] my-auto flex items-center justify-center overflow-hidden">
                    <img
                      src={box.heroImageUrl}
                      alt={boxTitle}
                      draggable={false}
                      style={{
                        WebkitMaskImage:
                          'radial-gradient(circle at 50% 50%, #000 58%, rgba(0,0,0,0.82) 74%, transparent 94%)',
                        maskImage:
                          'radial-gradient(circle at 50% 50%, #000 58%, rgba(0,0,0,0.82) 74%, transparent 94%)',
                      }}
                      className="w-full h-full object-contain group-hover:scale-[1.05] transition-transform duration-300 pointer-events-none select-none"
                    />
                  </div>

                  {/* Clean Bottom Footer: Star Price or 24h Free Badge & Owned Box Badge */}
                  <div className="relative z-10 w-full flex items-center justify-between pt-1">
                    {isFreeDaily ? (
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-black ${
                            isFreeDailyBoxClaimedToday
                              ? 'bg-slate-800/80 text-slate-300 border border-white/10 font-mono-num'
                              : 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40'
                          }`}
                          dir={isFreeDailyBoxClaimedToday ? 'ltr' : isRtl ? 'rtl' : 'ltr'}
                        >
                          {isFreeDailyBoxClaimedToday
                            ? formatCountdownHHMMSS(secondsUntilMidnight)
                            : fp.freeEvery24h}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1" dir="ltr">
                        <span className="text-[15px] font-black text-white font-mono-num">
                          {box.starPrice}
                        </span>
                        <StarGoldSvg className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      dir="ltr"
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-xs border border-white/15 text-sky-100 text-[11.5px] font-black font-mono-num"
                    >
                      <IsometricCubeBoxIconSvg className="w-3.5 h-3.5" />
                      <span>{boxOwned}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onBackToCity}
            aria-label={fp.closeBtn}
            data-testid="lucky-box-back-to-city-btn"
            className="fixed bottom-20 left-0 z-40 w-11 h-11 rounded-r-xl bg-[#24324B]/95 hover:bg-[#2F4160] border border-l-0 border-white/15 flex items-center justify-center text-white shadow-lg active:scale-95 transition"
          >
            <span className="text-xl font-black">›</span>
          </button>
        </div>
      )}

      {/* =====================================================================
          SCREEN 2: SELECTED CRATE DETAIL SHEET & LOOT GRID
         ===================================================================== */}
      {selectedBox &&
        (() => {
          const style = getCrateVisualStyle(selectedBox.id);
          const isFreeDaily = selectedBox.id === 'free_daily';
          const selectedTitle = getLocalizedLuckyBoxTitle(selectedBox.id, lang);

          return (
            <div
              className="max-w-md mx-auto rounded-t-[28px] border-t border-white/15 px-3.5 pt-3.5 pb-10 min-h-[calc(100dvh-142px)] shadow-[0_-10px_30px_rgba(0,0,0,0.45)] animate-fadeIn"
              style={{ background: style.sheetBg }}
            >
              {/* Sheet Top Bar */}
              <div className="relative flex items-center justify-center pt-0.5 pb-1">
                <button
                  type="button"
                  data-testid="lucky-box-detail-close"
                  onClick={() => setSelectedBoxId(null)}
                  aria-label={fp.closeBtn}
                  className="absolute right-1 w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 flex items-center justify-center text-slate-200 hover:text-white text-base font-bold active:scale-95 transition"
                >
                  ✕
                </button>
                <h2 className="text-[19px] font-black text-white tracking-tight px-9 text-center">
                  {selectedTitle}
                </h2>
              </div>

              {/* Hero 3D Chest */}
              <div className="my-0.5">
                <Box3DArtwork box={selectedBox} />
              </div>

              {/* Centered Orange-Gold / Emerald Pill Button */}
              <div className="flex justify-center mt-1 mb-3.5">
                <button
                  type="button"
                  data-testid="open-lucky-box-btn"
                  disabled={(isFreeDaily && isFreeDailyBoxClaimedToday) || isPurchasingBox}
                  onClick={() => void handleStartOpenBox()}
                  className={`min-w-[230px] py-3 px-8 rounded-full transition font-black text-[15px] text-white flex items-center justify-center gap-2 ${
                    (isFreeDaily && isFreeDailyBoxClaimedToday) || isPurchasingBox
                      ? 'bg-slate-700/80 border border-white/15 text-slate-300 cursor-not-allowed'
                      : 'bg-gradient-to-b from-[#FFBF3B] via-[#FAA019] to-[#E87C06] hover:brightness-105 active:scale-95 shadow-[0_6px_20px_rgba(245,158,11,0.4)] border border-amber-200/45'
                  }`}
                >
                  {isFreeDaily ? (
                    isFreeDailyBoxClaimedToday ? (
                      <span dir="ltr" className="font-mono-num">
                        ⏳ {formatCountdownHHMMSS(secondsUntilMidnight)}
                      </span>
                    ) : (
                      <span>{fp.openFreeTodayBtn}</span>
                    )
                  ) : (
                    <>
                      <span>
                        {ownedCount > 0
                          ? fp.openBoxBtn
                          : fp.openBoxWithStarsBtn(selectedBox.starPrice)}
                      </span>
                      {ownedCount === 0 && <StarGoldSvg className="w-4 h-4" />}
                    </>
                  )}
                </button>
              </div>

              {/* Clean Owned Count & Multi-Pack Purchase Panel (or 24h Reset Info for Free Box) */}
              {isFreeDaily ? (
                <div className="rounded-2xl bg-[#111A2B]/90 border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className={isRtl ? 'text-right' : 'text-left'}>
                    <div className="text-[11px] font-medium text-slate-400">{fp.quotaStatusLabel}</div>
                    <div className="text-[13px] font-black text-emerald-300">
                      {isFreeDailyBoxClaimedToday ? fp.usedTodayLabel : fp.oneFreeReadyLabel}
                    </div>
                  </div>
                  <div className={isRtl ? 'text-left' : 'text-right'}>
                    <div className="text-[11px] font-medium text-slate-400">{fp.nextResetLabel}</div>
                    <div dir="ltr" className="text-[13.5px] font-black text-white font-mono-num">
                      {formatCountdownHHMMSS(secondsUntilMidnight)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#111A2B]/90 border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
                  <div className={isRtl ? 'text-right' : 'text-left'}>
                    <div className="text-[11px] font-medium text-slate-400">{fp.yourInventoryLabel}</div>
                    <div className="text-[14px] font-black text-white">
                      {fp.boxesUnit(ownedCount)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">{fp.buyLabel}</span>
                    <div className="flex items-center gap-1.5" dir="ltr">
                      {([1, 5, 10] as const).map((qty) => {
                        const packStars = calculatePackStarCost(selectedBox.id, qty);
                        return (
                          <button
                            key={qty}
                            type="button"
                            disabled={isPurchasingBox}
                            data-testid={`buy-box-pack-${qty}`}
                            onClick={() => void handleBuyPack(qty)}
                            className="min-w-[64px] px-2.5 py-1.5 rounded-xl bg-[#2B84EA] hover:bg-[#2074D6] disabled:opacity-50 active:scale-95 transition flex flex-col items-center justify-center text-white shadow-xs"
                          >
                            <span className="text-[11px] font-black leading-tight" dir={isRtl ? 'rtl' : 'ltr'}>
                              {fp.boxesUnit(qty)}
                            </span>
                            <span className="flex items-center gap-0.5 text-[11px] font-black font-mono-num leading-tight mt-0.5">
                              <span>{formatStarPrice(packStars)}</span>
                              <StarGoldSvg className="w-3 h-3" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Clean Loot Section Header + Category Filter Pills */}
              <div className="mt-4 mb-2.5 space-y-2">
                <h3 className="text-center text-[14px] font-bold text-slate-200">
                  {fp.itemsInsideBoxTitle} ({selectedBox.lootTable.length})
                </h3>
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  {(
                    [
                      { id: 'all', label: lang === 'fa' ? 'همه' : 'All' },
                      { id: 'avatar', label: lang === 'fa' ? 'کاراکترها' : 'Avatars' },
                      { id: 'background', label: lang === 'fa' ? 'پس‌زمینه‌ها' : 'Stages' },
                      { id: 'frame', label: lang === 'fa' ? 'فریم‌ها' : 'Frames' },
                      { id: 'boost', label: lang === 'fa' ? 'آیتم‌ها' : 'Items' },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                        setLootCategoryFilter(cat.id);
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition ${
                        lootCategoryFilter === cat.id
                          ? 'bg-amber-400 text-slate-950 shadow'
                          : 'bg-black/30 text-slate-300 border border-white/10 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Inspected Loot Item Preview Bar */}
              {inspectedLootItem && (
                <div className="mb-3 rounded-2xl bg-black/45 border border-amber-400/35 px-3 py-2.5 flex items-center justify-between gap-2.5">
                  <div className="min-w-0 text-start">
                    <div className="text-[12.5px] font-black text-white truncate">
                      {getLocalizedLootItemDisplay(inspectedLootItem, lang).title}
                    </div>
                    <div className="text-[10.5px] font-bold text-amber-300 mt-0.5 line-clamp-1">
                      {getLocalizedLootItemDisplay(inspectedLootItem, lang).subtitle}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedLootItem(null)}
                    className="w-6 h-6 rounded-full bg-white/10 text-[11px] font-black text-slate-300 shrink-0"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* 3-Column Rounded Square Loot Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {selectedBox.lootTable
                  .filter((item) => {
                    if (lootCategoryFilter === 'all') return true;
                    if (lootCategoryFilter === 'boost') {
                      return (
                        item.rewardType !== 'avatar' &&
                        item.rewardType !== 'background' &&
                        item.rewardType !== 'frame'
                      );
                    }
                    return item.rewardType === lootCategoryFilter;
                  })
                  .map((item) => {
                    const qtyLabel = getCompactQuantityLabel(item);
                    const isAlreadyOwned =
                      (item.rewardType === 'avatar' &&
                        item.skinId &&
                        (ownedSkins || []).includes(item.skinId)) ||
                      (item.rewardType === 'background' &&
                        item.backgroundId &&
                        (ownedBackgrounds || []).includes(item.backgroundId)) ||
                      (item.rewardType === 'frame' &&
                        item.frameId &&
                        (ownedFrames || []).includes(item.frameId));
                    return (
                      <button
                        type="button"
                        key={item.id}
                        data-testid={`loot-item-${item.id}`}
                        onClick={() => {
                          playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                          setInspectedLootItem(item);
                        }}
                        className={`relative aspect-square rounded-[20px] border overflow-hidden flex items-center justify-center shadow-sm transition active:scale-95 ${
                          inspectedLootItem?.id === item.id ? 'ring-2 ring-amber-300' : ''
                        } ${getRarityCardClasses(item.rarity)}`}
                      >
                        {renderLootItemVisual(item, 'grid')}

                        {isAlreadyOwned && (
                          <div className="absolute top-1.5 left-1.5 z-20 w-5 h-5 rounded-full bg-emerald-500/90 text-white text-[10px] font-black flex items-center justify-center shadow">
                            ✓
                          </div>
                        )}

                        {/* Only show compact quantity/duration pill for stackable items */}
                        {qtyLabel && (
                          <div
                            dir="ltr"
                            className="absolute top-1.5 right-1.5 z-20 px-1.5 py-0.5 rounded-md bg-black/65 backdrop-blur-xs border border-white/15 text-[10px] font-black text-amber-300 font-mono-num leading-none"
                          >
                            {qtyLabel}
                          </div>
                        )}

                        {/* Clean Drop Percentage Pill */}
                        <div
                          dir="ltr"
                          className="absolute bottom-1.5 left-1.5 z-20 px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-xs text-[10px] font-bold text-white font-mono-num leading-tight border border-white/10"
                        >
                          {item.dropBadgeText}
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          );
        })()}

      {/* =====================================================================
          SCREEN 3 & 4: OPENING CRATE MODAL & REVEAL PRIZE CARD MODAL
         ===================================================================== */}
      {modalStage !== 'none' && selectedBox && wonItem && (
        <div
          data-testid="lucky-box-modal-overlay"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between py-10 px-5 bg-[#0F172A]/92 backdrop-blur-md animate-fadeIn"
        >
          <div className="h-6" />

          {modalStage === 'opening' && (
            <div
              onClick={handleInstantRevealClick}
              className="flex flex-col items-center justify-center cursor-pointer my-auto select-none"
            >
              <div
                className={`relative w-[250px] h-[240px] flex items-center justify-center transition-transform duration-150 ${
                  isCaseShaking ? 'animate-bounce scale-[1.04]' : 'scale-100'
                }`}
              >
                <Box3DArtwork box={selectedBox} />
              </div>
            </div>
          )}

          {modalStage === 'revealed' && (
            <div
              data-testid="lucky-box-revealed-card"
              className="flex flex-col items-center justify-center my-auto w-full max-w-xs animate-fadeIn"
            >
              <div className="relative flex items-center justify-center">
                <div
                  className="absolute -inset-6 rounded-full blur-2xl opacity-75 pointer-events-none"
                  style={{
                    background:
                      wonItem.rarity === 'mythic'
                        ? 'radial-gradient(circle, rgba(168,85,247,0.65) 0%, transparent 70%)'
                        : wonItem.rarity === 'epic'
                        ? 'radial-gradient(circle, rgba(99,102,241,0.6) 0%, transparent 70%)'
                        : 'radial-gradient(circle, rgba(56,189,248,0.55) 0%, transparent 70%)',
                  }}
                />

                <div
                  className={`relative w-[220px] h-[220px] rounded-[28px] border-2 overflow-hidden flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.75)] ${getRarityCardClasses(
                    wonItem.rarity
                  )}`}
                >
                  {renderLootItemVisual(wonItem, 'reveal')}

                  <div
                    dir="ltr"
                    className="absolute bottom-3 left-3 z-20 px-3 py-1 rounded-lg bg-black/75 text-[12.5px] font-black text-white font-mono-num border border-white/15"
                  >
                    {wonItem.dropBadgeText}
                  </div>
                </div>
              </div>

              <div className="mt-5 text-center space-y-1">
                {(() => {
                  const locWon = getLocalizedLootItemDisplay(wonItem, lang);
                  return (
                    <>
                      <div className="text-[18px] font-black text-white">
                        {locWon.title}
                      </div>
                      <div className="text-[12.5px] font-bold text-amber-300">
                        {locWon.subtitle}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}

          <div className="w-full flex flex-col items-center pb-2">
            {modalStage === 'opening' ? (
              <button
                type="button"
                onClick={handleInstantRevealClick}
                className="text-[14px] font-bold text-slate-300/90 hover:text-white transition"
              >
                {fp.openingCrateStatus}
              </button>
            ) : (
              <div className="flex flex-col items-center gap-2.5 w-full max-w-[240px]">
                <button
                  type="button"
                  data-testid="lucky-box-claim-ok-btn"
                  onClick={() => {
                    setModalStage('none');
                    setWonItem(null);
                  }}
                  className="w-full py-3 rounded-full bg-[#2B84EA] hover:bg-[#2074D6] active:scale-95 transition font-black text-[15px] text-white shadow-[0_8px_24px_rgba(43,132,234,0.4)]"
                >
                  {fp.confirmBtn}
                </button>
                {selectedBox.id !== 'free_daily' && (
                  <button
                    type="button"
                    disabled={isPurchasingBox}
                    data-testid="lucky-box-open-again-btn"
                    onClick={() => {
                      setModalStage('none');
                      setWonItem(null);
                      void handleStartOpenBox();
                    }}
                    className="w-full py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-50 border border-white/15 active:scale-95 transition font-bold text-[13px] text-white flex items-center justify-center gap-1.5"
                  >
                    <span>
                      {ownedCount > 0 ? fp.openBoxBtn : fp.openAgainBtn(selectedBox.starPrice)}
                    </span>
                    {ownedCount === 0 && <StarGoldSvg className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
