import React, { useEffect, useMemo, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS } from '../shared/config/gameData';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getSubPageTranslation } from '../shared/i18n/pageTranslations';
import { getGamificationI18n } from '../shared/i18n/gamificationI18n';
import { GoldCoinIcon } from '../widgets/HeaderStatsWidget';
import { evaluateWeeklySyndicateWarState } from '../shared/lib/economyEngine';
import {
  getTelegramWebAppClient,
  shareEmpireToTelegramStory,
} from '../shared/lib/telegramMiniAppEngine';
import {
  buildUserAuthHeaders,
  isSyntheticGuestTelegramId,
} from '../shared/lib/tonAndTelegramClientUtils';

interface InvitedFriend {
  id: string;
  name: string;
  handle: string;
  isPremium: boolean;
  level: number;
  earnedForYou: number;
  unclaimedBonus: number;
  isTeddyFriend?: boolean;
}

/**
 * Level-up referral bonus table adapted to RatsRace 10-Level Progression
 * Matches the X Empire "When your friend levels up" table + RatsRace LEVEL_SPECS
 */
const cleanGameLevelTitle = (rawTitle: string): string => {
  const withoutParens = rawTitle.replace(/\s*\([^)]*\)/g, '').trim();
  if (withoutParens.length > 32 && withoutParens.includes(' و ')) {
    return withoutParens.split(' و ')[0].trim();
  }
  return withoutParens;
};

const FRIEND_LEVELUP_REWARDS: Array<{
  level: number;
  titleFa: string;
  regularLabel: string;
  premiumLabel: string;
  regularReward: number;
  premiumReward: number;
}> = [
  {
    level: 1,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[0].title_fa),
    regularLabel: '15K',
    premiumLabel: '50K',
    regularReward: 15_000,
    premiumReward: 50_000,
  },
  {
    level: 2,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[1].title_fa),
    regularLabel: '40K',
    premiumLabel: '120K',
    regularReward: 40_000,
    premiumReward: 120_000,
  },
  {
    level: 3,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[2].title_fa),
    regularLabel: '120K',
    premiumLabel: '350K',
    regularReward: 120_000,
    premiumReward: 350_000,
  },
  {
    level: 4,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[3].title_fa),
    regularLabel: '450K',
    premiumLabel: '1.2M',
    regularReward: 450_000,
    premiumReward: 1_200_000,
  },
  {
    level: 5,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[4].title_fa),
    regularLabel: '2M',
    premiumLabel: '6M',
    regularReward: 2_000_000,
    premiumReward: 6_000_000,
  },
  {
    level: 6,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[5].title_fa),
    regularLabel: '12M',
    premiumLabel: '35M',
    regularReward: 12_000_000,
    premiumReward: 35_000_000,
  },
  {
    level: 7,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[6].title_fa),
    regularLabel: '80M',
    premiumLabel: '240M',
    regularReward: 80_000_000,
    premiumReward: 240_000_000,
  },
  {
    level: 8,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[7].title_fa),
    regularLabel: '600M',
    premiumLabel: '1.8B',
    regularReward: 600_000_000,
    premiumReward: 1_800_000_000,
  },
  {
    level: 9,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[8].title_fa),
    regularLabel: '5B',
    premiumLabel: '15B',
    regularReward: 5_000_000_000,
    premiumReward: 15_000_000_000,
  },
  {
    level: 10,
    titleFa: cleanGameLevelTitle(LEVEL_SPECS[9].title_fa),
    regularLabel: '50B',
    premiumLabel: '150B',
    regularReward: 50_000_000_000,
    premiumReward: 150_000_000_000,
  },
];

function formatCompactCoin(num: number): string {
  if (num >= 1_000_000_000) {
    const val = num / 1_000_000_000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}B`;
  }
  if (num >= 1_000_000) {
    const val = num / 1_000_000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}M`;
  }
  if (num >= 1_000) {
    const val = num / 1_000;
    return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}K`;
  }
  return num.toLocaleString('en-US');
}

/**
 * 3D Telegram Premium Gradient Star SVG (matches image_463cb162.png floating star)
 */
const TelegramPremiumStar3D: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none">
    <defs>
      <linearGradient id="tgPremGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#D96FF8" />
        <stop offset="48%" stopColor="#9468F6" />
        <stop offset="100%" stopColor="#569BF9" />
      </linearGradient>
      <filter id="tgPremGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#6E56CF" floodOpacity="0.55" />
      </filter>
    </defs>
    <path
      filter="url(#tgPremGlow)"
      d="M30.2 5.4c.7-1.5 2.9-1.5 3.6 0l6.6 13.7c.3.6.9 1 1.5 1.1l15.1 2.1c1.7.2 2.3 2.3 1.1 3.5L47.1 36.3c-.5.5-.7 1.1-.6 1.8l2.7 15c.3 1.7-1.4 2.9-2.9 2.1l-13.4-7.2c-.6-.3-1.3-.3-1.9 0l-13.4 7.2c-1.5.8-3.2-.4-2.9-2.1l2.7-15c.1-.7-.1-1.3-.6-1.8L5.9 25.8c-1.2-1.2-.6-3.3 1.1-3.5l15.1-2.1c.6-.1 1.2-.5 1.5-1.1L30.2 5.4z"
      fill="url(#tgPremGrad)"
    />
    {/* Characteristic Telegram Premium Swoosh Cutout */}
    <path
      d="M17 35.5C25.5 32.8 34.5 27.6 42.5 21.5C35.2 29.8 29.2 35.4 19.5 40.2"
      stroke="#FFFFFF"
      strokeOpacity="0.45"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);

export const FriendsSyndicatesPage: React.FC = () => {
  const {
    lang,
    telegramId,
    characterLevel,
    ownedSkins,
    referralsCount,
    teddyFriendsCount,
    unclaimedReferralCheese,
    referredFriendsStarsSpentTotal,
    botOwnerConfig,
    syndicateWarScore,
    syndicateWarClaimedWeek,
    heistsUsedToday,
    contributeToSyndicateWar,
    claimSyndicateWarWeeklyReward,
    pingInactiveFriend,
    executeFriendVaultHeist,
    claimReferralCommission,
    applyServerReferralClaim,
    syncReferralsFromServer,
    markFriendsTabViewed,
    setTab,
    setCitySubScreen,
    addToast,
  } = useGameStore();

  const warState = evaluateWeeklySyndicateWarState(
    syndicateWarScore || 0,
    Math.max(1, referralsCount + 1),
    Date.now()
  );

  const st = getSubPageTranslation(lang);
  const gT = getGamificationI18n(lang);
  const isRtl = isRtlLanguage(lang);

  const localTeddyFriends = useMemo<InvitedFriend[]>(() => {
    const skins = ownedSkins || [];
    const legacyCount =
      (skins.includes('teddy_friend_1') ? 1 : 0) +
      (skins.includes('teddy_friend_5') ? 5 : 0);
    const count = Math.max(teddyFriendsCount || 0, legacyCount);
    const list: InvitedFriend[] = [];
    for (let i = 1; i <= count; i++) {
      list.push({
        id: `teddy_${telegramId || 0}_${i}`,
        name: lang === 'fa' ? `دوست تدی وفادار #${i}` : `Teddy Friend #${i}`,
        handle: `@TeddyFriend_${i}`,
        isPremium: true,
        level: Math.max(1, Math.min(10, characterLevel)),
        earnedForYou: 15_000 * i,
        unclaimedBonus: 0,
        isTeddyFriend: true,
      });
    }
    return list;
  }, [ownedSkins, teddyFriendsCount, telegramId, characterLevel, lang]);

  const [serverReferrals, setServerReferrals] = useState<InvitedFriend[]>([]);
  const [showLearnMoreModal, setShowLearnMoreModal] = useState(false);
  const [showInviteSheet, setShowInviteSheet] = useState(false);

  useEffect(() => {
    markFriendsTabViewed();
  }, [markFriendsTabViewed]);

  const [claimingAll, setClaimingAll] = useState(false);

  useEffect(() => {
    const tid = telegramId || 0;
    if (!tid) return;
    fetch(`/api/referrals?telegramId=${encodeURIComponent(String(tid))}`, {
      headers: buildUserAuthHeaders(),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.referrals)) {
          setServerReferrals(data.referrals);
          syncReferralsFromServer(data.referrals);
          const serverUnclaimed = (data.referrals as InvitedFriend[]).reduce(
            (sum, item) => sum + Math.max(0, Number(item.unclaimedBonus) || 0),
            0
          );
          useGameStore.setState((prev) => ({
            referralsCount: Math.max(
              prev.referralsCount,
              localTeddyFriends.length + data.referrals.length
            ),
            unclaimedReferralCheese:
              serverUnclaimed > 0 ? serverUnclaimed : prev.unclaimedReferralCheese,
          }));
        }
      })
      .catch(() => {});
  }, [telegramId, referralsCount, ownedSkins, localTeddyFriends.length, syncReferralsFromServer]);

  const friendsList = useMemo(() => {
    const byId = new Map<string, InvitedFriend>();
    for (const item of localTeddyFriends) {
      byId.set(item.id, item);
    }
    for (const item of serverReferrals) {
      byId.set(item.id, item);
    }
    return Array.from(byId.values());
  }, [localTeddyFriends, serverReferrals]);

  const cleanBotSlug = (botOwnerConfig?.botUsername || '@RatsRaceBot').replace(/^@/, '');
  const inviteLink = telegramId
    ? `https://t.me/${cleanBotSlug}?start=ref_${telegramId}`
    : `https://t.me/${cleanBotSlug}`;
  const referralStarsBonus = Math.round((referredFriendsStarsSpentTotal || 0) * 0.05);

  const displayedTotalFriends = friendsList.length;

  const handleCopyInviteLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(inviteLink).catch(() => {});
    }
    addToast(
      st.friends_copy_link_btn,
      `${inviteLink}${referralStarsBonus > 0 ? ` • +5% Stars (+${referralStarsBonus} ⭐)` : ''}`,
      'success'
    );
  };

  const handleClaimFriendBonus = (friendId: string) => {
    const target = friendsList.find((f) => f.id === friendId);
    if (!target || target.unclaimedBonus <= 0) return;

    const bonusAmount = target.unclaimedBonus;
    useGameStore.setState((s) => ({
      balanceCheese: s.balanceCheese + bonusAmount,
      lifetimeMinedCheese: s.lifetimeMinedCheese + bonusAmount,
      unclaimedReferralCheese: Math.max(0, (s.unclaimedReferralCheese || 0) - bonusAmount),
    }));

    setServerReferrals((prev) =>
      prev.map((f) =>
        f.id === friendId
          ? {
              ...f,
              earnedForYou: f.earnedForYou + f.unclaimedBonus,
              unclaimedBonus: 0,
            }
          : f
      )
    );

    fetch('/api/referrals/claim', {
      method: 'POST',
      headers: buildUserAuthHeaders(),
      body: JSON.stringify({
        telegramId: telegramId || 0,
        friendId,
      }),
    }).catch(() => {});

    addToast(
      `${target.name} — ${st.friends_claim_btn}!`,
      `+${bonusAmount.toLocaleString('en-US')} 🪙`,
      'levelup'
    );
  };

  const scrollToTop = () => {
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="friends-page"
      className="px-3.5 pt-4 pb-10 space-y-4 select-none relative"
    >
      {/* 1. HERO TITLE & SUBTITLE */}
      <div className="text-center space-y-1.5 pt-1 pb-1">
        <h1 className="text-[26px] sm:text-[28px] font-black text-white tracking-tight leading-tight drop-shadow-sm">
          {st.friends_hero_title}
        </h1>
        <p className="text-[13.5px] font-bold text-[#8E9EB8]">
          {st.friends_hero_subtitle}
        </p>
      </div>

      {/* 2. TWO SIDE-BY-SIDE INVITE CARDS */}
      <div className="grid grid-cols-2 gap-2.5 pt-3">
        <div
          data-testid="invite-card-regular"
          className="bg-[#10192B] border border-white/[0.06] rounded-[18px] px-3 py-4 flex flex-col items-center justify-center text-center min-h-[118px] shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
        >
          <div dir="ltr" className="flex items-center justify-center gap-1.5">
            <span className="text-[21px] sm:text-[23px] font-black text-[#FFC83D] font-mono-num tracking-tight">
              25,000+
            </span>
            <GoldCoinIcon className="w-6 h-6 shrink-0" />
          </div>
          <p className="text-[12px] font-bold text-[#9BAAC4] mt-2 leading-snug">
            {st.friends_regular_card_desc}
          </p>
        </div>

        <div
          data-testid="invite-card-premium"
          className="relative bg-[#10192B] border border-white/[0.06] rounded-[18px] px-2.5 pt-5 pb-3.5 flex flex-col items-center justify-center text-center min-h-[118px] shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
        >
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 pointer-events-none">
            <TelegramPremiumStar3D className="w-12 h-12" />
          </div>

          <div dir="ltr" className="flex items-center justify-center gap-1.5 mt-1">
            <span className="text-[21px] sm:text-[23px] font-black text-[#FFC83D] font-mono-num tracking-tight">
              100,000+
            </span>
            <GoldCoinIcon className="w-6 h-6 shrink-0" />
          </div>
          <p className="text-[11px] font-bold text-[#9BAAC4] mt-1.5 leading-snug">
            {st.friends_premium_card_desc}
          </p>
        </div>
      </div>

      {/* 3. LEVEL-UP PROGRESSION BANNER */}
      <div
        data-testid="friends-levelup-banner"
        className="relative rounded-[20px] bg-gradient-to-l from-[#10192B] via-[#1B1F3B] to-[#3B1D6E] border border-white/[0.08] p-4 min-h-[164px] flex items-center justify-between overflow-hidden shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
      >
        <div className="absolute -left-10 -bottom-10 w-48 h-48 rounded-full bg-purple-500/25 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-start text-start max-w-[58%] space-y-2">
          <div dir="ltr" className="flex items-center gap-2">
            <span className="text-[32px] sm:text-[36px] font-black text-[#FFC83D] font-mono-num leading-none tracking-tight drop-shadow-[0_2px_10px_rgba(255,200,61,0.3)]">
              191M+
            </span>
            <GoldCoinIcon className="w-8 h-8 shrink-0" />
          </div>

          <p className="text-[13px] font-bold text-[#B8C4DA] leading-snug">
            {st.friends_levelup_banner_desc}
          </p>

          <div className="pt-1.5">
            <button
              type="button"
              data-testid="friends-learn-more-btn"
              onClick={() => setShowLearnMoreModal(true)}
              className="px-4 py-2 rounded-full bg-gradient-to-b from-[#FFCA3A] to-[#F59E0B] hover:from-[#FFD252] hover:to-[#F7A81B] active:scale-95 transition text-white font-black text-[12.5px] shadow-[0_4px_14px_rgba(245,158,11,0.45)] flex items-center gap-1.5"
            >
              <span>{st.friends_learn_more_btn}</span>
              <svg viewBox="0 0 20 20" className="w-4 h-4 text-white" fill="none">
                <path
                  d="M12.5 5L7.5 10L12.5 15"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="relative z-10 w-[44%] h-[148px] flex items-end justify-end pointer-events-none select-none">
          <img
            src={LEVEL_SPECS[2].ratImage}
            alt={LEVEL_SPECS[2].title_fa}
            className="w-[54px] h-[72px] object-contain object-bottom -ml-4 z-10 drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)]"
          />
          <img
            src={LEVEL_SPECS[5].ratImage}
            alt={LEVEL_SPECS[5].title_fa}
            className="w-[74px] h-[105px] object-contain object-bottom -ml-5 z-20 drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
          />
          <img
            src={LEVEL_SPECS[9].ratImage}
            alt={LEVEL_SPECS[9].title_fa}
            className="w-[98px] h-[142px] object-contain object-bottom z-30 drop-shadow-[0_8px_16px_rgba(0,0,0,0.85)]"
          />
        </div>
      </div>

      {/* 4. GREEN INVITE ACTION ROW */}
      <div className="flex items-center gap-2.5 pt-0.5">
        <button
          type="button"
          data-testid="invite-friends-main-btn"
          onClick={() => setShowInviteSheet(true)}
          className="flex-1 h-[50px] rounded-full bg-[#15B853] hover:bg-[#13A64B] active:scale-[0.98] transition text-white font-black text-[15.5px] shadow-[0_6px_20px_rgba(21,184,83,0.38)] flex items-center justify-center"
        >
          {st.friends_invite_main_btn}
        </button>

        <button
          type="button"
          data-testid="copy-invite-link-btn"
          onClick={handleCopyInviteLink}
          aria-label={st.friends_copy_link_btn}
          className="w-[50px] h-[50px] rounded-full bg-[#15B853] hover:bg-[#13A64B] active:scale-95 transition text-white shadow-[0_6px_20px_rgba(21,184,83,0.38)] flex items-center justify-center shrink-0"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
            <path
              d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Optional Accrued 10% Commission Banner */}
      {unclaimedReferralCheese > 0 && (
        <div className="bg-[#1E2B43] border border-emerald-400/30 rounded-[18px] px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <GoldCoinIcon className="w-6 h-6 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#9BAAC4]">
                {st.friends_commission_label}
              </div>
              <div dir="ltr" className="text-[14px] font-black font-mono-num text-emerald-400 text-start">
                +{unclaimedReferralCheese.toLocaleString('en-US')}
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={claimingAll}
            onClick={async () => {
              if (claimingAll) return;
              setClaimingAll(true);
              let totalClaimed = 0;
              try {
                if (telegramId > 0 && !isSyntheticGuestTelegramId(telegramId)) {
                  const res = await fetch('/api/referrals/claim-all', {
                    method: 'POST',
                    headers: buildUserAuthHeaders(),
                    body: JSON.stringify({ telegramId }),
                  });
                  const data = (await res.json().catch(() => null)) as {
                    ok?: boolean;
                    claimedCoins?: number;
                  } | null;
                  if (res.ok && data?.ok) {
                    const serverCoins = Math.max(0, Number(data.claimedCoins) || 0);
                    if (serverCoins > 0) {
                      applyServerReferralClaim(serverCoins);
                      totalClaimed += serverCoins;
                    }
                    setServerReferrals((prev) =>
                      prev.map((f) => ({
                        ...f,
                        earnedForYou: f.earnedForYou + f.unclaimedBonus,
                        unclaimedBonus: 0,
                      }))
                    );
                  }
                }
                const localRemaining = claimReferralCommission();
                totalClaimed += localRemaining;
                if (totalClaimed > 0) {
                  addToast(
                    st.friends_claim_btn,
                    `+${totalClaimed.toLocaleString('en-US')} 🪙`,
                    'success'
                  );
                }
              } finally {
                setClaimingAll(false);
              }
            }}
            className="px-3.5 py-1.5 rounded-full bg-[#15B853] disabled:opacity-60 text-white font-black text-xs active:scale-95 transition shrink-0"
          >
            {st.friends_claim_btn}
          </button>
        </div>
      )}

      {/* 5. INVITED FRIENDS LIST SECTION */}
      <div className="pt-2 space-y-2.5">
        <div className="text-center text-[15px] font-bold text-[#9BAAC4]">
          {st.friends_invited_count_label}: <span className="font-mono-num text-white/95">{displayedTotalFriends}</span>
        </div>

        <div
          data-testid="invited-friends-list"
          className="bg-[#27344D]/95 border border-white/[0.08] rounded-[22px] px-3.5 py-1 divide-y divide-white/[0.08] shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
        >
          {friendsList.length === 0 ? (
            <div className="py-7 px-3 text-center space-y-2.5">
              <div className="text-[13.5px] font-extrabold text-white/90">
                {st.friends_empty_list_title}
              </div>
              <p className="text-[11.5px] font-bold text-[#8E9EB8] leading-relaxed">
                {st.friends_empty_list_desc}
              </p>
              <div className="pt-1 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="px-4 py-2 rounded-xl bg-[#15B853] hover:bg-[#13A64B] text-white font-black text-xs active:scale-95 transition"
                >
                  {st.friends_copy_link_btn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('city');
                    setCitySubScreen('skins');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#162033] hover:bg-[#1E2B44] border border-white/10 text-amber-300 font-black text-xs active:scale-95 transition"
                >
                  {st.friends_get_teddy_btn}
                </button>
              </div>
            </div>
          ) : (
            friendsList.map((friend) => {
              const spec = LEVEL_SPECS[Math.min(LEVEL_SPECS.length - 1, Math.max(0, friend.level - 1))];
              const hasUnclaimed = friend.unclaimedBonus > 0;

              return (
                <div
                  key={friend.id}
                  className="py-3 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-[46px] h-[46px] rounded-[12px] bg-[#172135] border border-white/10 overflow-hidden shrink-0 flex items-end justify-center">
                      <img
                        src={
                          friend.isTeddyFriend
                            ? '/assets/store_cards/teddy_friend_one.jpg'
                            : spec.ratImage || spec.image
                        }
                        alt={friend.name}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[14px] font-extrabold text-white truncate leading-snug">
                          {friend.name}
                        </span>
                        {friend.isPremium && (
                          <span className="text-[11px] shrink-0" title="Telegram Premium">
                            ⭐
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="w-[19px] h-[19px] rounded-[5px] bg-[#162033] border border-white/10 text-white font-mono-num text-[11px] font-extrabold inline-flex items-center justify-center shrink-0">
                          {friend.level}
                        </span>
                        <span className="text-[12px] font-bold text-[#8E9EB8] truncate">
                          {lang === 'fa' ? spec.title_fa : spec.title_en}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {hasUnclaimed ? (
                      <button
                        type="button"
                        data-testid={`claim-friend-bonus-${friend.id}`}
                        onClick={() => handleClaimFriendBonus(friend.id)}
                        className="relative flex items-center gap-1.5 pl-1 pr-2 py-1.5 rounded-xl hover:bg-white/5 active:scale-95 transition"
                      >
                        <span className="absolute -top-0.5 left-0 w-2 h-2 rounded-full bg-[#FF3B30] shadow-[0_0_6px_#FF3B30]" />

                        <GoldCoinIcon className="w-4 h-4 shrink-0" />
                        <span dir="ltr" className="text-[13.5px] font-extrabold text-white font-mono-num">
                          +{formatCompactCoin(friend.unclaimedBonus)}
                        </span>
                        <span className="text-[13px] font-extrabold text-white">{st.friends_claim_btn}</span>
                        <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#9BAAC4]" fill="none">
                          <path
                            d="M12.5 5L7.5 10L12.5 15"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 text-left">
                        <span className="text-[12px] font-semibold text-[#8E9EB8]">{st.friends_claimed_label}</span>
                        <GoldCoinIcon className="w-4 h-4 shrink-0" />
                        <span dir="ltr" className="text-[13.5px] font-extrabold text-white font-mono-num">
                          {formatCompactCoin(friend.earnedForYou)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Floating Blue Scroll-to-Top Button (Only shown when list is long enough to scroll) */}
      {friendsList.length > 3 && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="fixed bottom-20 left-4 z-30 w-10 h-10 rounded-full bg-[#2481E8] hover:bg-[#1D72D2] active:scale-95 transition text-white shadow-[0_4px_14px_rgba(36,129,232,0.5)] flex items-center justify-center"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none">
            <path
              d="M5 4h14M12 20V8m0 0l-5 5m5-5l5 5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      {/* =====================================================================
          MODAL A: LEVEL-UP REWARDS TABLE
          ===================================================================== */}
      {showLearnMoreModal && (
        <div
          data-testid="friends-learn-more-modal"
          onClick={() => setShowLearnMoreModal(false)}
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-t-[24px] bg-[#212B3F] px-3.5 pt-5 pb-8 max-h-[88vh] overflow-y-auto shadow-[0_-16px_48px_rgba(0,0,0,0.85)]"
          >
            {/* Close Button X at Top-Right */}
            <button
              type="button"
              aria-label="Close"
              data-testid="friends-learn-more-close-btn"
              onClick={() => setShowLearnMoreModal(false)}
              className="absolute right-4 top-4 p-1 text-slate-400 hover:text-white transition"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Centered Title & Subtitle */}
            <div className="text-center pt-2 pb-4">
              <h3 className="text-[20px] font-black text-white tracking-tight">
                {st.friends_learn_more_btn}
              </h3>
              <p className="mt-2 text-[12.5px] font-bold text-[#8E9EB8]">
                {st.friends_levelup_banner_desc}
              </p>
            </div>

            {/* Table Column Headers */}
            <div
              dir="ltr"
              className="flex items-center gap-2 px-2.5 pb-1.5 text-[10px] font-bold text-[#8E9EB8]"
            >
              <div className="w-[66px] text-center whitespace-nowrap">Premium</div>
              <div className="w-[70px] text-center whitespace-nowrap">Regular</div>
              <div className="flex-1" />
              <div className="w-[22px]" />
            </div>

            {/* Alternating Rows List */}
            <div className="space-y-0.5">
              {FRIEND_LEVELUP_REWARDS.map((row, idx) => {
                const isEvenRow = (idx + 1) % 2 === 0;
                const spec = LEVEL_SPECS[idx] || LEVEL_SPECS[0];
                const localizedTitle =
                  lang === 'fa' ? row.titleFa : cleanGameLevelTitle(spec.title_en);
                return (
                  <div
                    key={row.level}
                    dir="ltr"
                    data-testid={`friend-levelup-row-${row.level}`}
                    className={`flex items-center gap-2 px-2.5 py-2.5 rounded-xl ${
                      isEvenRow ? 'bg-[#2C3952]' : 'bg-transparent'
                    }`}
                  >
                    <div className="w-[66px] text-center text-[13px] font-extrabold text-white tabular-nums shrink-0">
                      {row.premiumLabel}
                    </div>

                    <div className="w-[70px] text-center text-[13px] font-extrabold text-white tabular-nums shrink-0">
                      {row.regularLabel}
                    </div>

                    <div
                      dir={isRtl ? 'rtl' : 'ltr'}
                      className="flex-1 text-start text-[11.5px] font-bold text-[#B8C4DA] whitespace-nowrap truncate"
                    >
                      {localizedTitle}
                    </div>

                    <div className="w-[22px] text-right text-[13px] font-extrabold text-white tabular-nums shrink-0">
                      {row.level}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL B: INVITE FRIENDS BOTTOM SHEET
          ===================================================================== */}
      {showInviteSheet && (
        <div
          data-testid="invite-friends-sheet"
          onClick={() => setShowInviteSheet(false)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center select-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[28px] bg-[#212C42] border-t border-white/15 px-5 pt-5 pb-7 space-y-4 shadow-[0_-16px_48px_rgba(0,0,0,0.85)] text-center"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-black text-white">{st.friends_invite_main_btn}</h3>
              <button
                type="button"
                onClick={() => setShowInviteSheet(false)}
                className="w-8 h-8 rounded-full bg-white/10 text-white/80 hover:text-white flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-[12.5px] text-[#9BAAC4] leading-relaxed">
              {st.friends_hero_subtitle}
            </p>

            <div
              dir="ltr"
              className="bg-[#10192B] border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs font-mono-num text-amber-300 truncate"
            >
              {inviteLink}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  handleCopyInviteLink();
                  setShowInviteSheet(false);
                }}
                className="w-full py-3 rounded-full bg-[#15B853] hover:bg-[#13A64B] text-white font-black text-[14px] shadow-lg active:scale-95 transition"
              >
                {st.friends_copy_link_btn}
              </button>

              <button
                type="button"
                data-testid="telegram-native-share-invite-btn"
                onClick={() => {
                  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteLink)}&text=${encodeURIComponent('RatsRace 🐭🏁🚀')}`;
                  const tg = getTelegramWebAppClient();
                  if (tg?.openTelegramLink) {
                    tg.openTelegramLink(shareUrl);
                  } else {
                    window.open(shareUrl, '_blank', 'noopener,noreferrer');
                  }
                  setShowInviteSheet(false);
                }}
                className="w-full py-2.5 rounded-full bg-[#2481E8] hover:bg-[#1D72D2] text-white font-black text-[13.5px] shadow-md active:scale-95 transition flex items-center justify-center"
              >
                {st.friends_invite_main_btn}
              </button>

              <button
                type="button"
                data-testid="telegram-share-story-btn"
                onClick={() => {
                  const state = useGameStore.getState();
                  shareEmpireToTelegramStory({
                    telegramId: state.telegramId || 0,
                    characterLevel: state.characterLevel || 1,
                    profitPerHour: state.profitPerHour || 0,
                    botUsername: state.botOwnerConfig?.botUsername || '@RatsRaceBot',
                    lang,
                  });
                  setShowInviteSheet(false);
                }}
                className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] hover:opacity-95 text-white font-black text-[13px] shadow-md active:scale-95 transition flex items-center justify-center gap-1.5"
              >
                <span>📸</span>
                <span>
                  {lang === 'fa'
                    ? 'اشتراک‌گذاری امپراتوری در استوری تلگرام'
                    : 'Share Empire to Telegram Story'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
