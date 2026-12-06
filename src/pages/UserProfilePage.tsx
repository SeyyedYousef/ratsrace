import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  Edit3,
} from '../shared/ui/MicroIcons';
import { useGameStore } from '../entities/user/model/useGameStore';
import { LEVEL_SPECS, SKINS_CATALOG } from '../shared/config/gameData';
import { TRADER_AVATARS_CATALOG } from '../shared/config/traderAvatarsCatalog';
import {
  AVATAR_FRAMES_CATALOG,
  FramedAvatarBox,
  getAvatarFrameById,
} from '../shared/config/avatarFramesCatalog';
import { getUtcDateKey } from '../shared/lib/daily365CalendarEngine';
import {
  ProfileStatCategory,
  ProfileStatRow,
  computeUserProfileReport,
  formatCompactNumberEn,
  formatFullNumberEn,
} from '../shared/lib/userProfileStatsEngine';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { DEFAULT_LUCKY_BOX_INVENTORY } from '../shared/lib/luckyBoxEngine';
import { getFullAppPack } from '../shared/i18n/fullAppI18n';

type FilterTabId = 'all' | ProfileStatCategory;
type ShowcaseTab = 'avatars' | 'frames';

const CATEGORY_TITLES_FA: Record<ProfileStatCategory, string> = {
  identity: 'اطلاعات هویتی و حساب تلگرام',
  mining: 'آمار استخراج، تپ و سکه در ساعت',
  stars_airdrop: 'جعبه شانس، استارز و ایردراپ',
  progression: 'کلکسیون، کاراکترها و کارت‌ها',
  social_pvp: 'بورس، چالش‌ها، مذاکره و جامعه',
};

export const UserProfilePage: React.FC = () => {
  const state = useGameStore();
  const [activeFilter, setActiveFilter] = useState<FilterTabId>('all');
  const [showcaseTab, setShowcaseTab] = useState<ShowcaseTab>('avatars');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showPrestigeConfirm, setShowPrestigeConfirm] = useState(false);
  const [draftDisplayName, setDraftDisplayName] = useState(
    state.telegramDisplayName || 'قهرمان RatsRace'
  );
  const [draftUsername, setDraftUsername] = useState(state.username || 'RatsRace_Player');

  const activeLevelNum = state.previewLevelOverride ?? state.characterLevel;
  const levelSpec =
    LEVEL_SPECS.find((l) => l.level === activeLevelNum) || LEVEL_SPECS[0];

  const customStoreEquipped =
    state.previewLevelOverride === null
      ? state.customStoreSkins.find((s) => s.id === state.equippedSkin)
      : undefined;
  const customLvl = state.customLevelVisuals[activeLevelNum];
  const skinSpec =
    state.previewLevelOverride === null && state.equippedSkin !== 'default_rat'
      ? SKINS_CATALOG.find((s) => s.id === state.equippedSkin)
      : undefined;

  const rawAvatarImgSrc =
    customStoreEquipped?.ratImage ||
    customLvl?.ratImage ||
    skinSpec?.image ||
    levelSpec.image;
  const avatarImgSrc = rawAvatarImgSrc.startsWith('/assets/mice/')
    ? `${rawAvatarImgSrc}?v=75`
    : rawAvatarImgSrc;

  const equippedSkinTitleFa =
    customStoreEquipped?.titleFa ||
    skinSpec?.title_fa ||
    levelSpec.title_fa;

  const equippedFrameSpec = getAvatarFrameById(state.equippedFrame);

  const joinedCommunity = useMemo(
    () =>
      (state.communitiesList || []).find((c) => c.id === state.joinedCommunityId) ||
      null,
    [state.communitiesList, state.joinedCommunityId]
  );

  // Exact real tracked stats — zero fabricated fallback percentages or fake days!
  const effectiveLifetimeTapped = Math.max(0, state.lifetimeTappedCheese || 0);
  const effectiveLifetimePassive = Math.max(0, state.lifetimePassiveCardCheese || 0);
  const effectiveTotalTaps = Math.max(0, state.totalTapsLifetime || 0);

  const todayUtcKey = getUtcDateKey();
  const freeDailyBoxClaimedToday = state.lastFreeDailyBoxClaimDate === todayUtcKey;
  const dailyRewardClaimedToday = state.lastStreakClaimDate === todayUtcKey;

  const report = useMemo(
    () =>
      computeUserProfileReport({
        telegramId: state.telegramId || 0,
        username: state.username || 'RatsRace_Player',
        telegramDisplayName: state.telegramDisplayName || 'قهرمان RatsRace',
        accountAgeYears: state.accountAgeYears || 1,
        isTelegramPremium: Boolean(state.isTelegramPremium),
        walletAddress: state.walletAddress,
        botStartedAtTimestamp: state.botStartedAtTimestamp || Date.now(),
        nowTimestamp: Date.now(),
        joinDayOfYear: state.joinDayOfYear || 1,
        streakDay: state.streakDay || 1,

        balanceCheese: state.balanceCheese,
        lifetimeMinedCheese: state.lifetimeMinedCheese,
        lifetimeTappedCheese: effectiveLifetimeTapped,
        lifetimePassiveCardCheese: effectiveLifetimePassive,
        lifetimeSpentCheese: state.lifetimeSpentCheese || 0,
        totalTapsLifetime: effectiveTotalTaps,
        tapsToday: state.tapsToday,
        profitPerHour: state.profitPerHour,
        tapBonusPower: state.tapBonusPower,
        characterLevel: state.characterLevel,
        rebirthCount: state.rebirthCount,
        energyCurrent: state.energyCurrent,
        energyMax: state.energyMax,
        energyRegenRate: state.energyRegenRate,
        freeRefillsRemaining: state.freeRefillsRemaining,
        turboBoostsRemaining: state.turboBoostsRemaining,
        autoBotExpiresAt: state.autoBotExpiresAt,
        autoBotMaxHours: state.autoBotMaxHours,
        syndicateBoosterUntil: state.syndicateBoosterUntil,

        starsSpentTotal: state.starsSpentTotal,
        starsPurchasesCount: state.starsPurchasesCount || 0,
        luckyBoxesOpenedTotal: state.luckyBoxesOpenedTotal || 0,
        luckyBoxInventory: state.luckyBoxInventory || DEFAULT_LUCKY_BOX_INVENTORY,
        freeDailyBoxClaimedToday,

        cardLevels: state.cardLevels || {},
        upgradesToday: state.upgradesToday,
        ownedSkins: state.ownedSkins || ['default_rat'],
        ownedFrames: state.ownedFrames || ['frame_basic_starter_bronze'],
        ownedBackgrounds: state.ownedBackgrounds || ['bg_lvl1_bronze_vault'],
        equippedSkinId: state.equippedSkin,
        equippedFrameId: state.equippedFrame,
        equippedBackgroundId: state.equippedBackground,
        ownedSkinsCount: (state.ownedSkins || []).length,
        customSkinsCount: (state.customStoreSkins || []).length,
        ownedBackgroundsCount: (state.ownedBackgrounds || []).length,
        ownedFramesCount: (state.ownedFrames || []).length,
        equippedSkinTitleFa,
        equippedFrameTitleFa: equippedFrameSpec.title_fa,
        badgesCount: (state.badges || []).length,

        investedFundsCountToday: (state.investedFundsToday || []).length,
        negotiationWins: state.negotiationWins || 0,
        negotiationBattlesTotal: state.negotiationBattlesTotal || 0,
        negotiationXp: state.negotiationXp || 0,
        negotiationTotalWonCheese: state.negotiationTotalWonCheese || 0,
        pvpLossShields: state.pvpLossShields,
        joinedCommunityName: joinedCommunity ? joinedCommunity.name : state.syndicateName,
        referralsCount: state.referralsCount,
        unclaimedReferralCheese: state.unclaimedReferralCheese,
        claimedQuestsCount: (state.claimedTaskIds || []).length,
        morseWordsCount: (state.morseWordsCompletedToday || []).length,
        candlePuzzleSolvedToday: state.candlePuzzleSolvedToday,
        riddleSolvedToday: state.riddleSolvedToday,
        rebusSolvedToday: state.rebusSolvedToday,
        dailyRewardClaimedToday,
      }),
    [
      state,
      effectiveLifetimeTapped,
      effectiveLifetimePassive,
      effectiveTotalTaps,
      equippedSkinTitleFa,
      equippedFrameSpec.title_fa,
      joinedCommunity,
      freeDailyBoxClaimedToday,
      dailyRewardClaimedToday,
    ]
  );

  // ONLY show truly owned / unlocked avatars (including custom skins) — NEVER show locked mice in user's collection!
  const showcaseAvatars = useMemo(() => {
    const ownedSet = new Set<string>(state.ownedSkins || ['default_rat']);
    for (const av of TRADER_AVATARS_CATALOG) {
      if (av.unlockLevel !== undefined && av.unlockLevel <= state.characterLevel) {
        ownedSet.add(av.id);
      }
    }
    const ownedCatalogItems = TRADER_AVATARS_CATALOG.filter((a) => ownedSet.has(a.id));
    const customItems = (state.customStoreSkins || []).map((cs) => ({
      id: cs.id,
      tier: (cs.tier === 'basic' || cs.tier === 'premium' || cs.tier === 'epic' ? cs.tier : 'epic') as
        | 'basic'
        | 'premium'
        | 'epic',
      title_fa: cs.titleFa || 'موش اختصاصی من',
      title_en: cs.titleEn || 'My Custom Mouse',
      role_fa: cs.descFa || 'آواتار اختصاصی',
      story_fa: '',
      bonus_fa: cs.bonusFa || '+۳۵٪ سود ساعتی',
      priceStars: cs.starsPrice || 1000,
      priceCheese: 0,
      pphBonusPct: 35,
      tapBonusPct: 35,
      imageUrl: cs.ratImage,
      primaryColor: '#0066FF',
      secondaryColor: '#1E3A8A',
      accentColor: '#FBBF24',
    }));

    const combined = [...customItems, ...ownedCatalogItems];
    const tierOrder = { epic: 3, premium: 2, basic: 1 };
    return combined
      .sort((a, b) => {
        const aEq = state.equippedSkin === a.id ? 1 : 0;
        const bEq = state.equippedSkin === b.id ? 1 : 0;
        if (aEq !== bEq) return bEq - aEq;
        return tierOrder[b.tier] - tierOrder[a.tier];
      })
      .slice(0, 6);
  }, [state.ownedSkins, state.customStoreSkins, state.characterLevel, state.equippedSkin]);

  const fT = getFullAppPack(state.lang);

  const handleCopyValue = (key: string, text: string, labelFa: string) => {
    playSoundAndHaptic('click', state.soundEnabled, state.hapticsEnabled);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    state.addToast(fT.copiedToast(labelFa), text, 'success');
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    state.updateTelegramProfileIdentity({
      telegramDisplayName: draftDisplayName,
      username: draftUsername,
    });
    setIsEditingProfile(false);
    state.addToast(
      'پروفایل به‌روزرسانی شد',
      `${draftDisplayName} (@${draftUsername.replace(/^@/, '')})`,
      'success'
    );
  };

  const visibleCategories: ProfileStatCategory[] =
    activeFilter === 'all'
      ? ['identity', 'mining', 'stars_airdrop', 'progression', 'social_pvp']
      : [activeFilter];

  const getValueColorClass = (accent?: ProfileStatRow['accentColor']) => {
    switch (accent) {
      case 'gold':
        return 'text-amber-300';
      case 'emerald':
        return 'text-emerald-400';
      case 'sky':
        return 'text-sky-300';
      case 'purple':
        return 'text-purple-300';
      case 'rose':
        return 'text-rose-300';
      default:
        return 'text-slate-100';
    }
  };

  const normalizedUsername = (state.username || 'RatsRace_Player').startsWith('@')
    ? state.username
    : `@${state.username || 'RatsRace_Player'}`;

  const hasPersianChars = (str: string) => /[\u0600-\u06FF]/.test(str);

  const cb = report.collectionBreakdown;
  const totalEpicOwned =
    cb.epicAvatarsOwned + cb.epicFramesOwned + cb.epicBackgroundsOwned;
  const totalPremiumOwned =
    cb.premiumAvatarsOwned + cb.premiumFramesOwned + cb.premiumBackgroundsOwned;
  const totalBasicOwned =
    cb.basicAvatarsOwned + cb.basicFramesOwned + cb.basicBackgroundsOwned;

  return (
    <div
      dir="rtl"
      data-testid="user-profile-stats-page"
      className="min-h-full bg-[#0F1726] text-white pb-24 select-none"
    >
      {/* MINIMAL NATIVE TOP HEADER */}
      <div className="sticky top-0 z-30 bg-[#0F1726]/90 backdrop-blur-md border-b border-white/[0.06] px-4 h-14 flex items-center justify-between">
        <button
          type="button"
          data-testid="profile-back-to-mining-btn"
          onClick={() => state.setTab('mining')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white active:scale-95 transition py-1.5"
        >
          <ArrowRight className="w-4 h-4 text-slate-400" />
          <span>بازگشت</span>
        </button>

        <span className="text-[14px] font-black text-white tracking-tight">
          پروفایل کاربری
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="profile-open-leaderboard-btn"
            onClick={() => state.setTab('leaderboard')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[11px] font-bold text-amber-300 transition"
          >
            <Award className="w-3.5 h-3.5" />
            <span>رتبه‌بندی</span>
          </button>

          <button
            type="button"
            data-testid="profile-toggle-edit-btn"
            onClick={() => {
              setDraftDisplayName(state.telegramDisplayName || 'قهرمان RatsRace');
              setDraftUsername(state.username || 'RatsRace_Player');
              setIsEditingProfile((v) => !v);
            }}
            aria-label="ویرایش مشخصات تلگرام"
            className="w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-slate-300 transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="px-4 pt-5 space-y-4">
        {/* CENTERED MINIMAL TELEGRAM IDENTITY HERO */}
        <section
          data-testid="profile-identity-hero-card"
          className="text-center space-y-2.5"
        >
          {/* Centered 96x96 Avatar with Equipped Luxury Frame & Single-Line Level Pill */}
          <div className="relative w-24 h-24 mx-auto">
            <FramedAvatarBox
              frameId={state.equippedFrame || 'frame_basic_starter_bronze'}
              avatarSrc={avatarImgSrc}
              alt={equippedSkinTitleFa}
              sizePx={96}
              roundedClassName="rounded-[26px]"
              bgClassName="bg-[#162033]"
            />
            <span
              dir="ltr"
              className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-30 px-3 py-0.5 rounded-full bg-[#1E293B] border border-amber-300/45 text-[11px] font-black text-amber-300 font-mono-num whitespace-nowrap shadow"
            >
              Lv. {state.characterLevel} / 10
            </span>
          </div>

          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-[10.5px] font-medium text-slate-300">
              <span>{equippedFrameSpec.title_fa}</span>
              <span className="text-slate-600">•</span>
              <span className="text-emerald-400 font-mono-num font-bold" dir="ltr">
                +{cb.totalActivePphBonusPct}% PPH
              </span>
            </span>
          </div>

          {/* Display Name & @Username + Copyable Numeric ID */}
          <div className="space-y-1">
            <h1
              data-testid="profile-telegram-display-name"
              className="text-[17px] font-black text-white tracking-tight"
            >
              {state.telegramDisplayName || 'قهرمان RatsRace'}
            </h1>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
              <span
                dir="ltr"
                data-testid="profile-telegram-username"
                className="text-sky-400 font-mono-num font-bold"
              >
                {normalizedUsername}
              </span>
              <span className="text-slate-600">•</span>
              <button
                type="button"
                dir="ltr"
                data-testid="profile-copy-numeric-id-btn"
                onClick={() =>
                  handleCopyValue(
                    'hero_id',
                    String(state.telegramId || 0),
                    'آیدی عددی تلگرام'
                  )
                }
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition"
              >
                <span className="text-[11px] text-slate-400">ID:</span>
                <span
                  data-testid="profile-telegram-numeric-id"
                  className="font-mono-num font-bold text-slate-200"
                >
                  {state.telegramId || 0}
                </span>
                {copiedKey === 'hero_id' ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-slate-500" />
                )}
              </button>
            </div>
          </div>

          {/* Inline Edit Form (Only when toggled) */}
          {isEditingProfile && (
            <form
              onSubmit={handleSaveIdentity}
              data-testid="profile-edit-identity-form"
              className="mt-3 p-3.5 rounded-2xl bg-[#162033] border border-white/10 text-right space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-400 mb-1">
                    نام تلگرام
                  </label>
                  <input
                    type="text"
                    value={draftDisplayName}
                    onChange={(e) => setDraftDisplayName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F1726] border border-white/10 text-xs font-bold text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-400 mb-1">
                    نام کاربری
                  </label>
                  <input
                    dir="ltr"
                    type="text"
                    value={draftUsername}
                    onChange={(e) => setDraftUsername(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F1726] border border-white/10 text-xs font-bold text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-xs font-bold text-slate-300"
                >
                  انصراف
                </button>
                <button
                  type="submit"
                  data-testid="profile-save-identity-btn"
                  className="px-4 py-1.5 rounded-lg bg-sky-500 text-xs font-black text-white"
                >
                  ذخیره
                </button>
              </div>
            </form>
          )}
        </section>

        {/* UNIFIED 2x2 HAIRLINE BENTO GRID */}
        <section
          aria-label="شاخص‌های کلیدی حساب"
          className="rounded-2xl bg-[#162033] border border-white/[0.07] overflow-hidden grid grid-cols-2 divide-x divide-x-reverse divide-y divide-white/[0.06]"
        >
          {/* Cell 1: Tapped Coins */}
          <div data-testid="spotlight-tapped-coins" className="p-3.5 space-y-1">
            <div className="text-[11px] font-medium text-slate-400">
              سکه با تپ کردن
            </div>
            <div
              dir="ltr"
              className="text-[17px] font-black text-emerald-400 font-mono-num tracking-tight text-right"
            >
              {formatCompactNumberEn(effectiveLifetimeTapped)}
            </div>
            <div className="text-[10.5px] text-slate-400">
              سهم از کل: <span dir="ltr" className="font-mono-num text-slate-300">{report.tapSharePct}%</span>
            </div>
          </div>

          {/* Cell 2: Passive Card Coins (PPH) */}
          <div data-testid="spotlight-passive-card-coins" className="p-3.5 space-y-1">
            <div className="text-[11px] font-medium text-slate-400">
              سکه توسط کارت‌ها
            </div>
            <div
              dir="ltr"
              className="text-[17px] font-black text-sky-400 font-mono-num tracking-tight text-right"
            >
              {formatCompactNumberEn(effectiveLifetimePassive)}
            </div>
            <div className="text-[10.5px] text-slate-400">
              در ساعت: <span dir="ltr" className="font-mono-num text-slate-300">+{formatCompactNumberEn(report.effectivePph)}</span>
            </div>
          </div>

          {/* Cell 3: Telegram Stars Spent & Lucky Boxes */}
          <div data-testid="spotlight-stars-spent" className="p-3.5 space-y-1">
            <div className="text-[11px] font-medium text-slate-400">
              استارز خرج‌شده
            </div>
            <div
              dir="ltr"
              className="text-[17px] font-black text-amber-300 font-mono-num tracking-tight text-right"
            >
              {formatFullNumberEn(state.starsSpentTotal)} ⭐
            </div>
            <div className="text-[10.5px] text-slate-400">
              جعبه‌های بازشده:{' '}
              <span dir="ltr" className="font-mono-num text-slate-300">
                {formatFullNumberEn(state.luckyBoxesOpenedTotal || 0)}
              </span>
            </div>
          </div>

          {/* Cell 4: Days in Bot */}
          <div data-testid="spotlight-days-in-bot" className="p-3.5 space-y-1">
            <div className="text-[11px] font-medium text-slate-400">
              حضور در بات
            </div>
            <div className="text-[17px] font-black text-white tracking-tight">
              {report.daysInBot.toLocaleString('en-US')} روز
            </div>
            <div className="text-[10.5px] text-slate-400">
              قدمت تلگرام: {state.accountAgeYears} سال
            </div>
          </div>
        </section>

        {/* MINIMAL MINING SOURCE BREAKDOWN STRIP */}
        <section
          data-testid="mining-sources-breakdown-card"
          className="rounded-2xl bg-[#162033] border border-white/[0.07] px-3.5 py-3 space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300">تفکیک کل سکه‌های استخراج‌شده</span>
            <span dir="ltr" className="font-black text-white font-mono-num">
              {formatFullNumberEn(state.lifetimeMinedCheese)}
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-[#0F1726] overflow-hidden flex gap-0.5">
            <div
              style={{ width: `${Math.max(6, report.tapSharePct)}%` }}
              className="h-full bg-emerald-400 rounded-full"
            />
            <div
              style={{ width: `${Math.max(6, report.passiveCardSharePct)}%` }}
              className="h-full bg-sky-400 rounded-full"
            />
            <div
              style={{ width: `${Math.max(4, report.otherRewardsSharePct)}%` }}
              className="h-full bg-amber-400 rounded-full"
            />
          </div>

          <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-medium">
            <span>
              تپ: <strong dir="ltr" className="text-emerald-400 font-mono-num">{report.tapSharePct}%</strong>
            </span>
            <span>
              کارت‌ها: <strong dir="ltr" className="text-sky-400 font-mono-num">{report.passiveCardSharePct}%</strong>
            </span>
            <span>
              جوایز: <strong dir="ltr" className="text-amber-300 font-mono-num">{report.otherRewardsSharePct}%</strong>
            </span>
          </div>
        </section>

        {/* VOLUNTARY PRESTIGE REBIRTH SECTION (User chooses at Level 10) */}
        <section
          data-testid="profile-optional-prestige-card"
          className="rounded-2xl bg-[#162033] border border-white/[0.07] px-3.5 py-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black text-white">
                تولد مجدد / پرستیژ (اختیاری در لول ۱۰)
              </div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">
                انتخاب با شماست: ماندن در لول ۱۰ یا شروع مجدد با ضریب دائمی ایردراپ
              </div>
            </div>
            <span
              dir="ltr"
              className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-[11px] font-black text-amber-300 font-mono-num shrink-0"
            >
              Prestige ×{state.rebirthCount || 0}
            </span>
          </div>

          {!showPrestigeConfirm ? (
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[10.5px] font-medium text-slate-300">
                {state.characterLevel >= 10
                  ? 'شما در لول ۱۰ هستید و می‌توانید در صورت تمایل پرستیژ کنید.'
                  : `پس از رسیدن به لول ۱۰ فعال می‌شود (لول فعلی: ${state.characterLevel}/10)`}
              </span>
              <button
                type="button"
                data-testid="profile-prestige-open-confirm-btn"
                disabled={state.characterLevel < 10}
                onClick={() => setShowPrestigeConfirm(true)}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-white/5 disabled:text-slate-500 text-[#0F1726] font-black text-[11px] transition shrink-0"
              >
                انتخاب پرستیژ
              </button>
            </div>
          ) : (
            <div
              data-testid="profile-prestige-confirm-box"
              className="rounded-xl bg-[#0F1726] border border-amber-400/40 p-2.5 space-y-2"
            >
              <p className="text-[11px] text-amber-200 leading-relaxed">
                آیا مطمئن هستید؟ با انتخاب پرستیژ، لول به ۱ برمی‌گردد اما نشان افسانه‌ای دائمی و ضریب دائمی استخراج و ایردراپ دریافت می‌کنید. (کلکسیون و استارزهای شما حفظ می‌شود).
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPrestigeConfirm(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 font-bold text-[11px]"
                >
                  ماندن در لول فعلی
                </button>
                <button
                  type="button"
                  data-testid="profile-prestige-confirm-execute-btn"
                  onClick={() => {
                    const ok = state.triggerPrestigeRebirth();
                    setShowPrestigeConfirm(false);
                    if (ok) {
                      state.addToast(
                        '👑 پرستیژ با موفقیت انجام شد!',
                        'نشان افسانه‌ای و ضریب دائمی جدید برای حساب شما فعال شد.',
                        'levelup'
                      );
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-400 text-[#0F1726] font-black text-[11px]"
                >
                  تایید و انجام پرستیژ
                </button>
              </div>
            </div>
          )}
        </section>

        {/* UNIFIED MINIMAL COLLECTION & RARITY CARD (کلکسیون و آیتم‌های من) */}
        <section
          data-testid="profile-owned-frames-section"
          className="rounded-2xl bg-[#162033] border border-white/[0.07] overflow-hidden"
        >
          {/* Top Header */}
          <div className="px-3.5 py-3 flex items-center justify-between border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-black text-white">کلکسیون و آیتم‌های من</h2>
              <span
                dir="ltr"
                className="text-[10.5px] font-bold text-amber-300 font-mono-num"
              >
                {formatFullNumberEn(cb.collectionAirdropPoints)} pts
              </span>
            </div>

            <div className="inline-flex rounded-lg bg-[#0F1726] p-0.5 border border-white/[0.06]">
              <button
                type="button"
                onClick={() => {
                  playSoundAndHaptic('click', state.soundEnabled, state.hapticsEnabled);
                  setShowcaseTab('avatars');
                }}
                className={`px-2.5 py-1 rounded-md text-[10.5px] font-bold transition ${
                  showcaseTab === 'avatars'
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                کاراکترها ({cb.totalAvatarsOwned})
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundAndHaptic('click', state.soundEnabled, state.hapticsEnabled);
                  setShowcaseTab('frames');
                }}
                className={`px-2.5 py-1 rounded-md text-[10.5px] font-bold transition ${
                  showcaseTab === 'frames'
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                فریم‌ها ({cb.totalFramesOwned})
              </button>
            </div>
          </div>

          {/* Minimal 3-Column Hairline Rarity Summary (Epic / Premium / Basic) */}
          <div className="grid grid-cols-3 divide-x divide-x-reverse divide-white/[0.06] border-b border-white/[0.06] bg-[#0F1726]/40 text-center">
            <div className="py-2.5 px-2">
              <div className="text-[10px] font-medium text-slate-400">
                حماسی (Epic)
              </div>
              <div
                dir="ltr"
                className="text-sm font-black text-rose-400 font-mono-num mt-0.5"
              >
                {totalEpicOwned}
              </div>
              <div className="text-[9.5px] text-slate-500">ارزش ۵ برابر</div>
            </div>

            <div className="py-2.5 px-2">
              <div className="text-[10px] font-medium text-slate-400">
                پریمیوم (Premium)
              </div>
              <div
                dir="ltr"
                className="text-sm font-black text-purple-400 font-mono-num mt-0.5"
              >
                {totalPremiumOwned}
              </div>
              <div className="text-[9.5px] text-slate-500">ارزش ۲.۵ برابر</div>
            </div>

            <div className="py-2.5 px-2">
              <div className="text-[10px] font-medium text-slate-400">
                پایه (Basic)
              </div>
              <div
                dir="ltr"
                className="text-sm font-black text-sky-400 font-mono-num mt-0.5"
              >
                {totalBasicOwned}
              </div>
              <div className="text-[9.5px] text-slate-500">ارزش پایه</div>
            </div>
          </div>

          {/* Compact 3-Item Showcase Row (Either Characters or Frames) */}
          <div className="p-3 space-y-2.5">
            {showcaseTab === 'avatars' ? (
              <div className="grid grid-cols-3 gap-2">
                {showcaseAvatars.map((av) => {
                  const isOwned = true;
                  const isEquipped =
                    state.equippedSkin === av.id && state.previewLevelOverride === null;

                  const tierText =
                    av.tier === 'epic'
                      ? 'حماسی'
                      : av.tier === 'premium'
                      ? 'پریمیوم'
                      : 'پایه';
                  const tierColor =
                    av.tier === 'epic'
                      ? 'text-rose-400'
                      : av.tier === 'premium'
                      ? 'text-purple-400'
                      : 'text-sky-400';

                  const imgSrc = av.imageUrl.startsWith('/assets/mice/')
                    ? `${av.imageUrl}?v=75`
                    : av.imageUrl;

                  return (
                    <button
                      key={av.id}
                      type="button"
                      data-testid={`profile-avatar-item-${av.id}`}
                      onClick={() => {
                        playSoundAndHaptic('click', state.soundEnabled, state.hapticsEnabled);
                        if (isOwned) {
                          state.buyOrEquipSkin(av.id, 0, 0);
                          state.addToast(
                            `کاراکتر «${av.title_fa}» فعال شد!`,
                            `بونوس +${av.pphBonusPct}% سود ساعتی اعمال شد.`,
                            'success'
                          );
                        } else {
                          state.setCitySubScreen('skins');
                          state.setTab('city');
                        }
                      }}
                      className={`rounded-xl p-2 flex flex-col items-center text-center border transition active:scale-95 ${
                        isEquipped
                          ? 'bg-amber-500/10 border-amber-400/60'
                          : 'bg-[#0F1726]/70 border-white/[0.06] hover:border-white/15'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#162033]">
                        <img
                          src={imgSrc}
                          alt={av.title_fa}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <span className="mt-1.5 text-[10.5px] font-bold text-white line-clamp-1">
                        {av.title_fa}
                      </span>
                      <span className={`text-[9.5px] font-medium ${tierColor}`}>
                        {tierText} • +{av.pphBonusPct}%
                      </span>
                      <span
                        className={`mt-0.5 text-[9.5px] font-bold ${
                          isEquipped
                            ? 'text-amber-300'
                            : isOwned
                            ? 'text-emerald-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {isEquipped ? 'فعال ✓' : isOwned ? 'انتخاب' : 'قفل'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {AVATAR_FRAMES_CATALOG.filter(
                  (f) =>
                    f.unlockType === 'free_starter' ||
                    (state.ownedFrames || []).includes(f.id) ||
                    (f.unlockLevel !== undefined && f.unlockLevel <= state.characterLevel)
                )
                  .slice(0, 6)
                  .map((frame) => {
                    const isOwned = true;
                    const isEquipped = state.equippedFrame === frame.id;
                    const tierText =
                      frame.tier === 'epic'
                        ? 'حماسی'
                        : frame.tier === 'premium'
                        ? 'پریمیوم'
                        : 'پایه';
                    const tierColor =
                      frame.tier === 'epic'
                        ? 'text-rose-400'
                        : frame.tier === 'premium'
                        ? 'text-purple-400'
                        : 'text-sky-400';

                    return (
                      <button
                        key={frame.id}
                        type="button"
                        data-testid={`profile-frame-item-${frame.id}`}
                        onClick={() => {
                          playSoundAndHaptic('click', state.soundEnabled, state.hapticsEnabled);
                          if (isOwned) {
                            state.equipFrame(frame.id);
                            state.addToast(
                              `فریم «${frame.title_fa}» فعال شد!`,
                              `بونوس +${frame.pphBonusPct}% سود ساعتی اعمال شد.`,
                              'success'
                            );
                          } else {
                            state.setCitySubScreen('lucky_box');
                            state.setTab('city');
                          }
                        }}
                        className={`rounded-xl p-2 flex flex-col items-center text-center border transition active:scale-95 ${
                          isEquipped
                            ? 'bg-amber-500/10 border-amber-400/60'
                            : 'bg-[#0F1726]/70 border-white/[0.06] hover:border-white/15'
                        }`}
                      >
                        <FramedAvatarBox
                          frameId={frame.id}
                          avatarSrc={avatarImgSrc}
                          alt={frame.title_fa}
                          sizePx={44}
                          roundedClassName="rounded-[12px]"
                          bgClassName="bg-[#162033]"
                        />
                        <span className="mt-1.5 text-[10.5px] font-bold text-white line-clamp-1">
                          {frame.title_fa}
                        </span>
                        <span className={`text-[9.5px] font-medium ${tierColor}`}>
                          {tierText} • +{frame.pphBonusPct}%
                        </span>
                        <span
                          className={`mt-0.5 text-[9.5px] font-bold ${
                            isEquipped
                              ? 'text-amber-300'
                              : isOwned
                              ? 'text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {isEquipped ? 'فعال ✓' : isOwned ? 'انتخاب' : 'جعبه شانس'}
                        </span>
                      </button>
                    );
                  })}
              </div>
            )}

            {/* Minimal Bottom Action Link */}
            <div className="flex items-center justify-between pt-0.5 text-[10.5px]">
              <button
                type="button"
                onClick={() => {
                  state.setCitySubScreen('skins');
                  state.setTab('city');
                }}
                className="font-bold text-slate-400 hover:text-white transition"
              >
                مشاهده همه کاراکترها و اتاق‌ها ←
              </button>
              <button
                type="button"
                data-testid="profile-open-lucky-box-frames-btn"
                onClick={() => {
                  state.setCitySubScreen('lucky_box');
                  state.setTab('city');
                }}
                className="font-bold text-amber-300 hover:text-amber-200 transition"
              >
                جعبه شانس 🎁
              </button>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH 6-SEGMENT FILTER BAR */}
        <div
          role="tablist"
          aria-label="دسته‌بندی اطلاعات حساب"
          className="grid grid-cols-6 gap-1 p-1 rounded-xl bg-[#162033] border border-white/[0.07]"
        >
          {[
            { id: 'all' as FilterTabId, label: 'همه' },
            { id: 'identity' as FilterTabId, label: 'تلگرام' },
            { id: 'mining' as FilterTabId, label: 'استخراج' },
            { id: 'stars_airdrop' as FilterTabId, label: 'ایردراپ' },
            { id: 'progression' as FilterTabId, label: 'کلکسیون' },
            { id: 'social_pvp' as FilterTabId, label: 'فعالیت‌ها' },
          ].map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`profile-filter-tab-${tab.id}`}
                onClick={() => {
                  playSoundAndHaptic('click', state.soundEnabled, state.hapticsEnabled);
                  setActiveFilter(tab.id);
                }}
                className={`py-1.5 rounded-lg text-[11px] font-bold text-center transition ${
                  isActive
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* MINIMAL iOS / TELEGRAM GROUPED LISTS (SINGLE-LINE ROWS) */}
        <div className="space-y-4">
          {visibleCategories.map((catKey) => {
            const catRows = report.rows.filter((r) => r.category === catKey);
            return (
              <section
                key={catKey}
                data-testid={`profile-section-${catKey}`}
                className="space-y-1.5"
              >
                <div className="px-1 flex items-center justify-between">
                  <h2 className="text-[11.5px] font-bold text-slate-400">
                    {CATEGORY_TITLES_FA[catKey]}
                  </h2>
                  <span className="text-[10.5px] font-medium text-slate-500 font-mono-num">
                    {catRows.length}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#162033] border border-white/[0.06] divide-y divide-white/[0.05] overflow-hidden">
                  {catRows.map((row) => {
                    const isRtlVal = hasPersianChars(row.valueFormatted);
                    return (
                      <div
                        key={row.id}
                        data-testid={`profile-stat-row-${row.id}`}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <span className="text-[12.5px] font-medium text-slate-200 truncate">
                          {row.labelFa}
                        </span>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            dir={isRtlVal ? 'rtl' : 'ltr'}
                            className={`text-[12.5px] font-bold ${
                              isRtlVal ? '' : 'font-mono-num'
                            } ${getValueColorClass(row.accentColor)}`}
                          >
                            {row.valueFormatted}
                          </span>

                          {row.copyValue && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyValue(row.id, row.copyValue!, row.labelFa)
                              }
                              aria-label={`کپی ${row.labelFa}`}
                              className="w-6 h-6 rounded-md bg-white/[0.05] hover:bg-white/[0.12] flex items-center justify-center text-slate-400 transition"
                            >
                              {copiedKey === row.id ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
