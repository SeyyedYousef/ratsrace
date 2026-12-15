import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  buildCompactCloudStateSnapshot,
  CLIENT_HARD_RESET_EPOCH,
  useGameStore,
} from '../entities/user/model/useGameStore';
import { getTranslation, isRtlLanguage } from '../shared/i18n/dictionaries';
import { getGamificationI18n } from '../shared/i18n/gamificationI18n';
import { getFullAppPack } from '../shared/i18n/fullAppI18n';
import { LEVEL_SPECS } from '../shared/config/gameData';
import {
  calculateDynamicScaledReward,
  calculateStarsWhaleTier,
} from '../shared/lib/economyEngine';
import { OFFICIAL_TELEGRAM_STARS_PACKAGES } from '../shared/lib/botOwnerEngine';
import {
  buildUserAuthHeaders,
  estimateTelegramAccountAge,
  isSyntheticGuestTelegramId,
} from '../shared/lib/tonAndTelegramClientUtils';
import { initRealUserMonitoring } from '../shared/lib/performanceMonitor';
import { initPermanentAssetCache } from '../shared/lib/persistentAssetCache';
import {
  applyTelegramChromeColors,
  getTelegramWebAppClient,
  initializeTelegramMiniAppFeatures,
  resolveTelegramChromeColors,
  syncSnapshotToTelegramCloudStorage,
} from '../shared/lib/telegramMiniAppEngine';
import { HeaderStatsWidget, GoldCoinIcon } from '../widgets/HeaderStatsWidget';
import { BottomBar } from '../widgets/BottomBar';
import { SplashScreenOverlay } from '../widgets/SplashScreenOverlay';
import { OfflineIndicator } from '../widgets/PWAInstallBanner';
import { MiningHomePage } from '../pages/MiningHomePage';

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await factory();
    } catch {
      await new Promise((r) => setTimeout(r, 400));
      return await factory();
    }
  });
}

// 10. Selective Hydration & Code-Splitting: Lazy-load non-initial routes & modals with retry resilience
const ImproveAcademyPage = lazyWithRetry(() =>
  import('../pages/ImproveAcademyPage').then((m) => ({ default: m.ImproveAcademyPage }))
);
const CityHubPage = lazyWithRetry(() =>
  import('../pages/CityHubPage').then((m) => ({ default: m.CityHubPage }))
);
const FriendsSyndicatesPage = lazyWithRetry(() =>
  import('../pages/FriendsSyndicatesPage').then((m) => ({ default: m.FriendsSyndicatesPage }))
);
const QuestsPage = lazyWithRetry(() =>
  import('../pages/QuestsPage').then((m) => ({ default: m.QuestsPage }))
);
const AirdropWalletPage = lazyWithRetry(() =>
  import('../pages/AirdropWalletPage').then((m) => ({ default: m.AirdropWalletPage }))
);
const LeaderboardLeaguesPage = lazyWithRetry(() =>
  import('../pages/LeaderboardLeaguesPage').then((m) => ({ default: m.LeaderboardLeaguesPage }))
);
const AffiliatePartnersPage = lazyWithRetry(() =>
  import('../pages/AffiliatePartnersPage').then((m) => ({ default: m.AffiliatePartnersPage }))
);
const UserProfilePage = lazyWithRetry(() =>
  import('../pages/UserProfilePage').then((m) => ({ default: m.UserProfilePage }))
);
const HamburgerMenuModal = lazyWithRetry(() =>
  import('../widgets/HamburgerMenuModal').then((m) => ({ default: m.HamburgerMenuModal }))
);
const TutorialOnboardingModal = lazyWithRetry(() =>
  import('../widgets/TutorialOnboardingModal').then((m) => ({ default: m.TutorialOnboardingModal }))
);
const AdminProjectAuditModal = lazyWithRetry(() =>
  import('../widgets/AdminProjectAuditModal').then((m) => ({ default: m.AdminProjectAuditModal }))
);

const PageSkeleton: React.FC = () => (
  <div
    data-testid="route-skeleton-loader"
    className="min-h-[calc(100dvh-68px)] bg-[#151F34] px-4 pt-20 pb-24 space-y-3.5 animate-pulse select-none"
  >
    <div className="h-24 rounded-2xl bg-white/[0.06] border border-white/5" />
    <div className="grid grid-cols-2 gap-3">
      <div className="h-28 rounded-2xl bg-white/[0.05] border border-white/5" />
      <div className="h-28 rounded-2xl bg-white/[0.05] border border-white/5" />
    </div>
    <div className="h-16 rounded-2xl bg-white/[0.05] border border-white/5" />
    <div className="h-16 rounded-2xl bg-white/[0.05] border border-white/5" />
    <div className="h-16 rounded-2xl bg-white/[0.05] border border-white/5" />
  </div>
);

const STARS_STORE_CATALOG = [
  {
    sku: 'auto_bot_7d',
    stars: 250,
    titleFa: '🤖 ربات استخراج خودکار ۱۲ ساعته (Auto-Miner Bot)',
    titleEn: '🤖 12-Hour Offline Auto-Miner Bot',
    descFa: 'افزایش سقف استخراج آفلاین از ۳ ساعت به ۱۲ ساعت کامل + ۲۵۰,۰۰۰ پنیر پاداش',
    descEn: 'Increases offline mining cap from 3h to 12h + 250K Cheese',
    rewards: { cheese: 250000, botHours: 168 },
  },
  {
    sku: 'pvp_shield_5x',
    stars: 150,
    titleFa: '🛡️ بسته ۵ عددی سپر بیمه ضد باخت در نبرد PvP',
    titleEn: '🛡️ 5x PvP Negotiation Loss Shields',
    descFa: 'در صورت باخت در نبرد مذاکره، هیچ پنیری از موجودی شما کسر نمی‌شود',
    descEn: 'Zero cheese loss when defeated in PvP Negotiation Arena',
    rewards: { shields: 5, cheese: 100000 },
  },
  {
    sku: 'golden_keys_10x',
    stars: 300,
    titleFa: '🔑 بسته ۱۰ کلید طلایی خزانه + ۵ بلیط گردونه',
    titleEn: '🔑 10x Golden Vault Keys + 5x Wheel Tickets',
    descFa: 'باز کردن اسکین‌های افسانه‌ای و افزایش مستقیم ضریب ایردراپ فصلی',
    descEn: 'Unlock legendary 3D skins and boost Seasonal Airdrop score',
    rewards: { keys: 10, tickets: 5, cheese: 350000 },
  },
  {
    sku: 'godrat_whale_pack',
    stars: 2500,
    titleFa: '🐳 پکیج نهنگ وال‌استریت (ضریب ۳ برابری ایردراپ بزرگ TON)',
    titleEn: '🐳 Wall Street Whale Pack (3.00x Airdrop Multiplier)',
    descFa: 'ارتقای فوری به بالاترین طبقه ایردراپ (3.00x) + ۵,۰۰۰,۰۰۰ پنیر + اسکین شاه طلایی',
    descEn: 'Instant 3.00x Whale Airdrop Multiplier + 5M Cheese + Golden King Skin',
    rewards: { cheese: 5000000, keys: 15, tickets: 10, shields: 5, skinId: 'epic_gold_titan' },
  },
];

export const App: React.FC = () => {
  // Granular Zustand selectors (#26 Re-render & Memory Leak Prevention: avoids re-rendering App every 1s on balanceCheese/energyCurrent tick)
  const activeTab = useGameStore((s) => s.activeTab);
  const lang = useGameStore((s) => s.lang);
  const tickPassiveIncome = useGameStore((s) => s.tickPassiveIncome);
  const evaluateOfflineEarningsOnBoot = useGameStore((s) => s.evaluateOfflineEarningsOnBoot);
  const syncDaily24HourReset = useGameStore((s) => s.syncDaily24HourReset);
  const syncLanguageOnTelegramStart = useGameStore((s) => s.syncLanguageOnTelegramStart);
  const pendingOfflineCheese = useGameStore((s) => s.pendingOfflineCheese);
  const dismissOfflineModal = useGameStore((s) => s.dismissOfflineModal);
  const pendingInactivityBurnReport = useGameStore((s) => s.pendingInactivityBurnReport);
  const dismissInactivityBurnModal = useGameStore((s) => s.dismissInactivityBurnModal);
  const pendingLevelUpModal = useGameStore((s) => s.pendingLevelUpModal);
  const dismissLevelUpModal = useGameStore((s) => s.dismissLevelUpModal);
  const useFreeRefill = useGameStore((s) => s.useFreeRefill);
  const activateTurbo = useGameStore((s) => s.activateTurbo);
  const upgradeMultitap = useGameStore((s) => s.upgradeMultitap);
  const upgradeEnergyCap = useGameStore((s) => s.upgradeEnergyCap);
  const freeRefillsRemaining = useGameStore((s) => s.freeRefillsRemaining);
  const turboBoostsRemaining = useGameStore((s) => s.turboBoostsRemaining);
  const solveCandlePuzzle = useGameStore((s) => s.solveCandlePuzzle);
  const candlePuzzleSolvedToday = useGameStore((s) => s.candlePuzzleSolvedToday);
  const claimDailyStreak = useGameStore((s) => s.claimDailyStreak);
  const streakDay = useGameStore((s) => s.streakDay);
  const starsSpentTotal = useGameStore((s) => s.starsSpentTotal);
  const telegramId = useGameStore((s) => s.telegramId);
  const isServerVerifiedOwner = useGameStore((s) => s.isServerVerifiedOwner);
  const botOwnerConfig = useGameStore((s) => s.botOwnerConfig);
  const isTelegramPremium = useGameStore((s) => s.isTelegramPremium);
  const botNotificationsEnabled = useGameStore((s) => s.botNotificationsEnabled);
  const accountAgeYears = useGameStore((s) => s.accountAgeYears);
  const accountAgeScanned = useGameStore((s) => s.accountAgeScanned);
  const claimAccountAgeReward = useGameStore((s) => s.claimAccountAgeReward);
  const joinDayOfYear = useGameStore((s) => s.joinDayOfYear);
  const buyWithTelegramStars = useGameStore((s) => s.buyWithTelegramStars);
  const characterLevel = useGameStore((s) => s.characterLevel);
  const profitPerHour = useGameStore((s) => s.profitPerHour);
  const tapBonusPower = useGameStore((s) => s.tapBonusPower);
  const energyMax = useGameStore((s) => s.energyMax);
  const cardLevels = useGameStore((s) => s.cardLevels);
  const claimedTaskIds = useGameStore((s) => s.claimedTaskIds);
  const negotiationBattlesTotal = useGameStore((s) => s.negotiationBattlesTotal);
  const referralsCount = useGameStore((s) => s.referralsCount);
  const teddyFriendsCount = useGameStore((s) => s.teddyFriendsCount);
  const walletAddress = useGameStore((s) => s.walletAddress);
  const joinedCommunityId = useGameStore((s) => s.joinedCommunityId);
  const onchainCheckinsCount = useGameStore((s) => s.onchainCheckinsCount);
  const negotiationWins = useGameStore((s) => s.negotiationWins);
  const totalTapsLifetime = useGameStore((s) => s.totalTapsLifetime);
  const luckyBoxesOpenedTotal = useGameStore((s) => s.luckyBoxesOpenedTotal);
  const toasts = useGameStore((s) => s.toasts);
  const dismissToast = useGameStore((s) => s.dismissToast);
  const addToast = useGameStore((s) => s.addToast);
  const setTab = useGameStore((s) => s.setTab);
  const citySubScreen = useGameStore((s) => s.citySubScreen);
  const setCitySubScreen = useGameStore((s) => s.setCitySubScreen);
  const morseModeActive = useGameStore((s) => s.morseModeActive);
  const airdropPhase = useGameStore((s) => s.botOwnerConfig?.airdropPhase || 'mining');

  const t = getTranslation(lang);
  const gT = getGamificationI18n(lang);
  const fT = getFullAppPack(lang);
  const isRtl = isRtlLanguage(lang);

  const [splashComplete, setSplashComplete] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  });
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showTutorialModal, setShowTutorialModal] = useState(false);
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [showCandlePuzzleModal, setShowCandlePuzzleModal] = useState(false);
  const [showDailyStreakModal, setShowDailyStreakModal] = useState(false);
  const [showStarsStoreModal, setShowStarsStoreModal] = useState(false);
  const [showAccountScannerModal, setShowAccountScannerModal] = useState(false);
  const [showAdminAuditModal, setShowAdminAuditModal] = useState(false);
  const [redCandleCleared, setRedCandleCleared] = useState(false);

  const [flyingCoins, setFlyingCoins] = useState<
    Array<{
      id: number;
      startX: number;
      startY: number;
      ctrlX: number;
      ctrlY: number;
      endX: number;
      endY: number;
      startTime: number;
      delayMs: number;
      durationMs: number;
      x: number;
      y: number;
      scale: number;
      opacity: number;
    }>
  >([]);
  const flyingCoinsRef = React.useRef<typeof flyingCoins>([]);
  const [targetPulsePos, setTargetPulsePos] = useState<{ x: number; y: number } | null>(null);

  const handleClaimOfflineWithCoinFlight = (doubleWithStars = false) => {
    const originEl = document.querySelector('[data-testid="offline-bonus-coin-origin"]');
    const targetEl =
      document.querySelector('[data-testid="live-cheese-coin-icon"]') ||
      document.querySelector('[data-testid="live-cheese-balance"]');

    const originRect = originEl?.getBoundingClientRect();
    const targetRect = targetEl?.getBoundingClientRect();

    const startX = originRect ? originRect.left + originRect.width / 2 : window.innerWidth / 2;
    const startY = originRect ? originRect.top + originRect.height / 2 : window.innerHeight * 0.74;

    const endX = targetRect ? targetRect.left + targetRect.width / 2 : window.innerWidth / 2 - 55;
    const endY = targetRect ? targetRect.top + targetRect.height / 2 : 104;

    const now = performance.now();
    const count = 22;
    const coins = Array.from({ length: count }).map((_, i) => {
      const spreadX = (i % 2 === 0 ? 1 : -1) * (18 + ((i * 23) % 85));
      const ctrlX = (startX + endX) / 2 + spreadX;
      const ctrlY = (startY + endY) / 2 - 45;
      return {
        id: i + Date.now(),
        startX,
        startY,
        ctrlX,
        ctrlY,
        endX,
        endY,
        startTime: now,
        delayMs: i * 38,
        durationMs: 680,
        x: startX,
        y: startY,
        scale: 1,
        opacity: i === 0 ? 1 : 0,
      };
    });

    flyingCoinsRef.current = coins;
    setTargetPulsePos({ x: endX, y: endY });
    setFlyingCoins(coins);
    dismissOfflineModal(doubleWithStars);
  };

  useEffect(() => {
    if (flyingCoins.length === 0) return;
    let rafId: number;

    const animateCoins = (now: number) => {
      let anyAlive = false;
      const nextCoins = flyingCoinsRef.current.map((c) => {
        const elapsed = now - c.startTime - c.delayMs;
        if (elapsed < 0) {
          anyAlive = true;
          return { ...c, opacity: 0 };
        }
        const t = Math.min(1, elapsed / c.durationMs);
        if (t < 1) {
          anyAlive = true;
        }
        const u = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const inv = 1 - u;
        const x = inv * inv * c.startX + 2 * inv * u * c.ctrlX + u * u * c.endX;
        const y = inv * inv * c.startY + 2 * inv * u * c.ctrlY + u * u * c.endY;
        const scale = 0.9 + Math.sin(u * Math.PI) * 0.45;
        const opacity = t >= 1 ? 0 : t < 0.06 ? t / 0.06 : t > 0.9 ? (1 - t) / 0.1 : 1;
        return { ...c, x, y, scale, opacity };
      });

      flyingCoinsRef.current = nextCoins;
      if (anyAlive) {
        setFlyingCoins(nextCoins);
        rafId = requestAnimationFrame(animateCoins);
      } else {
        flyingCoinsRef.current = [];
        setFlyingCoins([]);
        setTargetPulsePos(null);
      }
    };

    rafId = requestAnimationFrame(animateCoins);
    return () => cancelAnimationFrame(rafId);
  }, [flyingCoins.length > 0]);

  // Warm background catalog assets ONLY AFTER Splash finishes so first-time launch never suffers socket contention
  useEffect(() => {
    if (!splashComplete) return;
    const idleTimer = window.setTimeout(() => {
      void initPermanentAssetCache({ fullOfflineDownload: false });
    }, 1800);
    return () => window.clearTimeout(idleTimer);
  }, [splashComplete]);

  // Sync /start language priority, verify Telegram WebApp binary HMAC initData, initialize RUM Web Vitals, & evaluate offline profit on boot
  useEffect(() => {
    initRealUserMonitoring();
    syncDaily24HourReset();
    syncLanguageOnTelegramStart();
    evaluateOfflineEarningsOnBoot();

    const tgWebApp = getTelegramWebAppClient();
    initializeTelegramMiniAppFeatures(tgWebApp);

    // Native Telegram SettingsButton integration (opens Hamburger Settings menu from Telegram top bar)
    const tgSettingsBtn = tgWebApp?.isVersionAtLeast?.('6.10')
      ? tgWebApp.SettingsButton
      : undefined;
    const handleOpenTelegramSettings = () => setShowSettingsModal(true);
    try {
      tgSettingsBtn?.show?.();
      tgSettingsBtn?.onClick?.(handleOpenTelegramSettings);
    } catch {
      // Ignore on older Telegram clients
    }

    const tryRegisterReferralWithVerifiedIdentity = (authToken?: string) => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const rawStartParam =
          searchParams.get('start') ||
          searchParams.get('tgWebAppStartParam') ||
          (tgWebApp as { initDataUnsafe?: { start_param?: string } } | undefined)?.initDataUnsafe
            ?.start_param ||
          '';
        const refMatch = String(rawStartParam).match(/^ref_(\d+)$/i);
        if (!refMatch?.[1]) return;
        const st = useGameStore.getState();
        const inviterTelegramId = refMatch[1];
        const inviteeTelegramId = String(st.telegramId || '');
        // Never register synthetic guest IDs as referrals in production
        if (
          !inviteeTelegramId ||
          inviterTelegramId === inviteeTelegramId ||
          isSyntheticGuestTelegramId(Number(inviteeTelegramId))
        ) {
          return;
        }
        const headers = buildUserAuthHeaders();
        if (authToken && !headers.Authorization) {
          headers.Authorization = `Bearer ${authToken}`;
          headers['X-User-Token'] = authToken;
        }
        fetch('/api/referrals/register', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            inviterTelegramId,
            inviteeTelegramId,
            inviteeName: st.telegramDisplayName || st.username || 'Player',
            inviteeUsername: st.username || 'Player',
            isPremium: Boolean(st.isTelegramPremium || st.starsSpentTotal > 0),
            level: st.characterLevel || 1,
          }),
        }).catch(() => {});
      } catch {
        // Ignore URL parse errors
      }
    };

    // Support deep link ?open_tab=friends|quests|improve|city|airdrop|mining from Bot PV notifications
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const requestedTab = urlParams.get('open_tab');
      if (
        requestedTab === 'friends' ||
        requestedTab === 'quests' ||
        requestedTab === 'improve' ||
        requestedTab === 'city' ||
        requestedTab === 'airdrop' ||
        requestedTab === 'mining'
      ) {
        useGameStore.getState().setTab(requestedTab);
      }
    } catch {
      // ignore
    }

    if (tgWebApp?.initData) {
      fetch('/api/auth/telegram-webapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Telegram-Init-Data': tgWebApp.initData,
        },
        body: JSON.stringify({ initData: tgWebApp.initData }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then(
          (
            authData: {
              ok?: boolean;
              userToken?: string;
              isOwner?: boolean;
              resetEpoch?: number;
              cloudState?: Record<string, unknown> | null;
              storedProfile?: {
                level?: number;
                balanceCoins?: number;
                lifetimeMinedCoins?: number;
                profitPerHour?: number;
                starsSpent?: number;
                walletAddress?: string | null;
                referralsCount?: number;
                streakDay?: number;
              } | null;
              referrals?: Array<{
                id: string;
                level?: number;
                unclaimedBonus?: number;
                isTeddyFriend?: boolean;
              }>;
              user?: {
                id?: number;
                username?: string;
                first_name?: string;
                last_name?: string;
                is_premium?: boolean;
                language_code?: string;
              };
              accountAge?: { years?: number };
            } | null
          ) => {
            if (!authData?.ok || !authData.user?.id) return;
            if (authData.userToken) {
              try {
                window.sessionStorage.setItem('ratsrace_user_token', authData.userToken);
              } catch {
                // ignore storage quota errors
              }
            }
            const verifiedUser = authData.user;
            const fullName = [verifiedUser.first_name, verifiedUser.last_name]
              .filter(Boolean)
              .join(' ')
              .trim();

            // ROOT MULTI-ACCOUNT FIX: switch storage bucket & isolate state strictly by verified Telegram User ID
            useGameStore.getState().switchActiveTelegramAccount({
              telegramId: Number(verifiedUser.id),
              username: verifiedUser.username,
              displayName: fullName,
              isPremium: Boolean(verifiedUser.is_premium),
              accountAgeYears:
                authData.accountAge?.years ||
                estimateTelegramAccountAge(Number(verifiedUser.id)).years,
              langCode: verifiedUser.language_code,
              isOwner: Boolean(authData.isOwner),
              serverResetEpoch: authData.resetEpoch,
              cloudState: authData.cloudState ?? null,
              storedProfile: authData.storedProfile ?? null,
            });

            if (Array.isArray(authData.referrals)) {
              useGameStore.getState().syncReferralsFromServer(authData.referrals);
            }

            // Register referral AFTER real Telegram ID & HMAC userToken are verified!
            tryRegisterReferralWithVerifiedIdentity(authData.userToken);
            // Recover any paid Telegram Stars orders not yet claimed by client
            void useGameStore.getState().recoverUnclaimedStarsOrdersOnBoot();
          }
        )
        .catch(() => {});
    } else {
      tryRegisterReferralWithVerifiedIdentity();
      // In non-WebView preview or fallback, still check /api/users/me for referrals & owner flag
      const curTid = useGameStore.getState().telegramId;
      if (curTid > 0) {
        fetch(`/api/users/me?telegramId=${encodeURIComponent(String(curTid))}`, {
          headers: buildUserAuthHeaders(),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((meData) => {
            if (!meData?.ok) return;
            if (typeof meData.resetEpoch === 'number') {
              useGameStore.getState().enforceServerResetEpoch(meData.resetEpoch);
            }
            if (typeof meData.isOwner === 'boolean') {
              useGameStore.setState({ isServerVerifiedOwner: meData.isOwner });
            }
            if (Array.isArray(meData.referrals)) {
              useGameStore.getState().syncReferralsFromServer(meData.referrals);
            }
          })
          .catch(() => {});
        if (!isSyntheticGuestTelegramId(curTid)) {
          void useGameStore.getState().recoverUnclaimedStarsOrdersOnBoot();
        }
      }
    }

    fetch('/api/app-config')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            resetEpoch?: number;
            config?: Record<string, unknown>;
            botOwnerConfig?: Record<string, unknown>;
            sponsorQuests?: unknown[];
            educationalVideos?: unknown[];
          } | null
        ) => {
          if (!data?.ok) return;
          if (typeof data.resetEpoch === 'number') {
            useGameStore.getState().enforceServerResetEpoch(data.resetEpoch);
          }
          const serverCfg = data.botOwnerConfig || data.config;
          useGameStore.setState((prev) => ({
            botOwnerConfig: serverCfg
              ? {
                  ...prev.botOwnerConfig,
                  ...(serverCfg as Partial<typeof prev.botOwnerConfig>),
                }
              : prev.botOwnerConfig,
            customSponsorQuests:
              Array.isArray(data.sponsorQuests) && data.sponsorQuests.length > 0
                ? (data.sponsorQuests as typeof prev.customSponsorQuests)
                : prev.customSponsorQuests,
            educationalVideos: Array.isArray(data.educationalVideos)
              ? (data.educationalVideos as typeof prev.educationalVideos)
              : prev.educationalVideos,
          }));
        }
      )
      .catch(() => {});

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncDaily24HourReset();
        evaluateOfflineEarningsOnBoot();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const timer = window.setInterval(() => {
      tickPassiveIncome();
    }, 1000);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      try {
        tgSettingsBtn?.offClick?.(handleOpenTelegramSettings);
      } catch {
        // Ignore
      }
    };
  }, [tickPassiveIncome, evaluateOfflineEarningsOnBoot, syncDaily24HourReset, syncLanguageOnTelegramStart]);

  // Dynamic Telegram Mini App Top Header, Background, and Bottom Bar Colors per Tab, City District, Morse Mode, and Splash
  useEffect(() => {
    const colors = resolveTelegramChromeColors({
      activeTab,
      citySubScreen,
      morseModeActive,
      characterLevel,
      isSplashVisible: !splashComplete,
    });
    applyTelegramChromeColors(colors);
  }, [activeTab, citySubScreen, morseModeActive, characterLevel, splashComplete]);

  // Native Telegram BackButton integration for sub-screens and non-mining tabs
  useEffect(() => {
    const tgWebApp = (
      window as unknown as {
        Telegram?: {
          WebApp?: {
            isVersionAtLeast?: (v: string) => boolean;
            BackButton?: {
              show?: () => void;
              hide?: () => void;
              onClick?: (cb: () => void) => void;
              offClick?: (cb: () => void) => void;
            };
          };
        };
      }
    ).Telegram?.WebApp;

    const tgBackButton = tgWebApp?.isVersionAtLeast?.('6.1') ? tgWebApp.BackButton : undefined;
    if (!tgBackButton) return;

    const handleBack = () => {
      if (activeTab === 'city' && citySubScreen !== 'hub') {
        setCitySubScreen('hub');
      } else if (activeTab !== 'mining') {
        setTab('mining');
      }
    };

    try {
      if (activeTab !== 'mining') {
        tgBackButton.show?.();
        tgBackButton.onClick?.(handleBack);
      } else {
        tgBackButton.hide?.();
      }
    } catch {
      // Ignore on unsupported clients
    }

    return () => {
      try {
        tgBackButton.offClick?.(handleBack);
      } catch {
        // Ignore
      }
    };
  }, [activeTab, citySubScreen, setTab, setCitySubScreen]);

  // Debounced player state sync to RatsRace SQLite WAL backend + pagehide/30s heartbeat flush
  useEffect(() => {
    const flushPlayerSync = (keepalive = false) => {
      const state = useGameStore.getState();
      const tid = Number(state.telegramId || 0);
      if (!tid) return;
      // Avoid polluting SQLite with temporary synthetic guest IDs while Telegram initData auth is in flight
      const tgInitData = getTelegramWebAppClient()?.initData;
      if (tgInitData && isSyntheticGuestTelegramId(tid)) return;

      const botStartedAt = state.botStartedAtTimestamp || Date.now();
      const daysInBot = Math.max(1, Math.floor((Date.now() - botStartedAt) / (86400 * 1000)) + 1);
      const ownedSkins = state.ownedSkins || [];
      const legacyTeddyCount =
        (ownedSkins.includes('teddy_friend_1') ? 1 : 0) +
        (ownedSkins.includes('teddy_friend_5') ? 5 : 0);
      const teddyCount = Math.max(state.teddyFriendsCount || 0, legacyTeddyCount);
      const syncPayload = {
        telegramId: tid,
        username: state.username || 'RatsRace_Player',
        telegramDisplayName: state.telegramDisplayName || 'Racer',
        walletAddress: state.walletAddress || '',
        characterLevel: state.characterLevel,
        balanceCheese: Math.floor(state.balanceCheese),
        lifetimeMinedCheese: Math.floor(state.lifetimeMinedCheese),
        profitPerHour: Math.floor(state.profitPerHour),
        starsSpentTotal: state.starsSpentTotal,
        starsPurchasesCount: state.starsPurchasesCount || 0,
        daysInBot,
        streakDay: state.streakDay,
        accountAgeYears: state.accountAgeYears || 1,
        isTelegramPremium: Boolean(state.isTelegramPremium),
        lang: state.lang,
        botNotificationsEnabled: Boolean(state.botNotificationsEnabled),
        referralsCount: state.referralsCount,
        teddyFriendsBought: teddyCount,
        luckyBoxesOpenedTotal: state.luckyBoxesOpenedTotal,
        onchainCheckinsCount: state.onchainCheckinsCount || 0,
        joinedCommunityId: state.joinedCommunityId || '',
        epicItemsCount: Math.max(0, ownedSkins.length - 1),
        premiumItemsCount: Math.max(0, ownedSkins.length - 1),
        basicItemsCount: state.characterLevel,
        collectionAirdropPoints: ownedSkins.length * 250 + state.characterLevel * 100,
        negotiationWins: state.negotiationWins || 0,
        negotiationTotalWonCheese: state.negotiationTotalWonCheese || 0,
        isBanned: false,
        resetEpoch: state.clientResetEpoch || CLIENT_HARD_RESET_EPOCH,
        stateSnapshot: buildCompactCloudStateSnapshot(state),
      };

      const headers = buildUserAuthHeaders();

      fetch('/api/users/sync', {
        method: 'POST',
        headers,
        keepalive,
        body: JSON.stringify(syncPayload),
      })
        .then(async (r) => {
          const payload = (await r.json().catch(() => null)) as {
            ok?: boolean;
            code?: string;
            resetEpoch?: number;
            referrals?: Array<{
              id: string;
              level?: number;
              unclaimedBonus?: number;
              isTeddyFriend?: boolean;
            }>;
          } | null;
          if (r.status === 409 && payload?.code === 'GLOBAL_RESET_REQUIRED' && typeof payload.resetEpoch === 'number') {
            useGameStore.getState().enforceServerResetEpoch(payload.resetEpoch);
            return;
          }
          if (!r.ok || !payload?.ok) return;
          if (Array.isArray(payload.referrals)) {
            useGameStore.getState().syncReferralsFromServer(payload.referrals);
          }
        })
        .catch(() => {});

      if (!keepalive) {
        syncSnapshotToTelegramCloudStorage({
          telegramId: syncPayload.telegramId,
          characterLevel: syncPayload.characterLevel,
          balanceCheese: syncPayload.balanceCheese,
          profitPerHour: syncPayload.profitPerHour,
          walletAddress: state.walletAddress,
          updatedAt: Date.now(),
        });
      }
    };

    const syncTimer = window.setTimeout(() => flushPlayerSync(false), 1500);
    const heartbeatTimer = window.setInterval(() => flushPlayerSync(false), 30_000);
    const handleHideFlush = () => {
      if (document.visibilityState === 'hidden') {
        flushPlayerSync(true);
      }
    };
    document.addEventListener('visibilitychange', handleHideFlush);

    return () => {
      window.clearTimeout(syncTimer);
      window.clearInterval(heartbeatTimer);
      document.removeEventListener('visibilitychange', handleHideFlush);
    };
  }, [
    telegramId,
    characterLevel,
    profitPerHour,
    starsSpentTotal,
    streakDay,
    referralsCount,
    teddyFriendsCount,
    walletAddress,
    joinedCommunityId,
    onchainCheckinsCount,
    negotiationWins,
    luckyBoxesOpenedTotal,
    accountAgeYears,
    isTelegramPremium,
    lang,
    botNotificationsEnabled,
  ]);

  const whaleTier = calculateStarsWhaleTier(starsSpentTotal);
  const levelUpSpec = pendingLevelUpModal
    ? LEVEL_SPECS.find((l) => l.level === pendingLevelUpModal)
    : null;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#151F34] text-[#F8FAFC] flex flex-col max-w-md mx-auto relative shadow-[0_0_80px_rgba(0,0,0,0.95)] border-x border-white/10"
    >
      {/* Non-intrusive Airplane Mode / Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Cinematic 365-Day Mining Splash Screen & Asset Preloader */}
      {!splashComplete && (
        <SplashScreenOverlay onComplete={() => setSplashComplete(true)} />
      )}

      {/* Floating Toast Notification Stack */}
      <div className="fixed top-20 left-0 right-0 max-w-md mx-auto px-4 z-50 pointer-events-none space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => dismissToast(toast.id)}
            className={`pointer-events-auto cursor-pointer p-3 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center justify-between transition-all ${
              toast.type === 'error'
                ? 'bg-red-950/90 border-red-500/50 text-red-200'
                : toast.type === 'stars'
                ? 'bg-purple-950/90 border-purple-400/60 text-purple-100'
                : toast.type === 'levelup'
                ? 'bg-amber-950/95 border-amber-400 text-amber-200'
                : 'bg-[#141422]/95 border-emerald-500/50 text-emerald-200'
            }`}
          >
            <div>
              <div className="text-xs font-black">{toast.title}</div>
              <div dir="ltr" className="text-[10px] opacity-90 font-mono-num text-right">
                {toast.message}
              </div>
            </div>
            <span className="text-xs font-black opacity-75 px-1">✕</span>
          </div>
        ))}
      </div>

      {/* Persistent Gangster Fintech HUD Header */}
      <HeaderStatsWidget
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenStarsStore={() => setShowStarsStoreModal(true)}
        onOpenAdminAudit={() => setShowAdminAuditModal(true)}
      />

      {/* Main Viewport Content with Skeleton Loading Suspense Boundary */}
      <main
        className={`flex-1 ${
          airdropPhase === 'mining' &&
          (activeTab === 'mining' || (activeTab === 'city' && citySubScreen === 'hub'))
            ? 'overflow-hidden'
            : 'overflow-y-auto pb-20'
        }`}
      >
        {airdropPhase !== 'mining' ? (
          <Suspense fallback={<PageSkeleton />}>
            <AirdropWalletPage />
          </Suspense>
        ) : activeTab === 'mining' ? (
          <MiningHomePage
            onOpenCandlePuzzle={() => {
              setRedCandleCleared(false);
              setShowCandlePuzzleModal(true);
            }}
            onOpenBoostModal={() => setShowBoostModal(true)}
            onOpenDailyStreak={() => setShowDailyStreakModal(true)}
            onOpenStarsStore={() => setShowStarsStoreModal(true)}
            onOpenAccountScanner={() => setShowAccountScannerModal(true)}
          />
        ) : (
          <Suspense fallback={<PageSkeleton />}>
            {activeTab === 'improve' && <ImproveAcademyPage />}
            {activeTab === 'city' && <CityHubPage />}
            {activeTab === 'friends' && <FriendsSyndicatesPage />}
            {activeTab === 'quests' && (
              <QuestsPage
                onOpenDailyStreak={() => setShowDailyStreakModal(true)}
                onOpenCandlePuzzle={() => {
                  setRedCandleCleared(false);
                  setShowCandlePuzzleModal(true);
                }}
              />
            )}
            {activeTab === 'airdrop' && <AirdropWalletPage />}
            {activeTab === 'leaderboard' && <LeaderboardLeaguesPage />}
            {activeTab === 'affiliate' && <AffiliatePartnersPage />}
            {activeTab === 'profile' && <UserProfilePage />}
          </Suspense>
        )}
      </main>

      {/* Persistent 5-Tab Bottom Navigation Bar */}
      <BottomBar />

      {/* FLYING COINS OVERLAY */}
      {flyingCoins.length > 0 && (
        <div
          data-testid="flying-coins-layer"
          className="fixed inset-0 z-[70] pointer-events-none overflow-hidden"
        >
          {targetPulsePos && (
            <div
              style={{
                left: `${targetPulsePos.x}px`,
                top: `${targetPulsePos.y}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute w-16 h-16 rounded-full bg-amber-400/35 blur-md animate-ping"
            />
          )}
          {flyingCoins.map(
            (coin) =>
              coin.opacity > 0 && (
                <div
                  key={coin.id}
                  style={{
                    left: `${coin.x}px`,
                    top: `${coin.y}px`,
                    transform: `translate(-50%, -50%) scale(${coin.scale})`,
                    opacity: coin.opacity,
                  }}
                  className="absolute w-8 h-8 drop-shadow-[0_0_12px_rgba(250,204,21,0.9)] will-change-transform"
                >
                  <GoldCoinIcon className="w-8 h-8" />
                </div>
              )
          )}
        </div>
      )}

      {/* MODAL 0: 7-Day Inactivity Daily Asset Burn Modal */}
      {pendingInactivityBurnReport && splashComplete && (
        <div
          data-testid="inactivity-burn-modal"
          className="fixed inset-0 z-[55] bg-black/75 backdrop-blur-sm flex items-center justify-center px-4 select-none"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#1C1624] border border-rose-500/40 p-6 text-center shadow-[0_20px_60px_rgba(244,63,94,0.35)] space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-2xl">
              🔥
            </div>
            <h3 className="text-xl font-black text-white leading-snug">
              {gT.inactivityBurnTitle}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {gT.inactivityBurnDesc(
                pendingInactivityBurnReport.daysOffline,
                pendingInactivityBurnReport.burnPercent
              )}
            </p>
            <div className="rounded-2xl bg-black/40 border border-rose-500/25 p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-rose-300 font-bold">
                <span>{gT.inactivityBurnedAmountLabel}</span>
                <span className="font-mono">
                  -{pendingInactivityBurnReport.burnedCheese.toLocaleString()} 🧀
                </span>
              </div>
              <div className="flex items-center justify-between text-amber-300 font-bold">
                <span>{gT.inactivityBurnRateLabel}</span>
                <span className="font-mono">
                  {pendingInactivityBurnReport.burnPercent}%
                </span>
              </div>
            </div>
            <p className="text-[11px] text-amber-300/90 leading-relaxed">
              {gT.inactivityBurnTip}
            </p>
            <button
              data-testid="dismiss-inactivity-burn-btn"
              onClick={dismissInactivityBurnModal}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 font-black text-sm shadow-lg active:scale-95 transition"
            >
              {gT.inactivityBurnResumeBtn}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 1: Exact X Empire Offline Bonus Bottom Sheet (Localized across all 15 languages) */}
      {pendingOfflineCheese > 0 && splashComplete && (
        <div
          data-testid="offline-bonus-modal"
          className="fixed inset-0 z-50 bg-black/55 flex flex-col justify-end select-none"
        >
          <div className="w-full max-w-md mx-auto rounded-t-[32px] bg-[#283246] border-t border-white/10 px-6 pt-7 pb-6 text-center shadow-[0_-14px_45px_rgba(0,0,0,0.85)] space-y-4">
            <h3 className="text-[28px] sm:text-[30px] font-black text-white leading-tight tracking-tight drop-shadow-sm">
              {t.offline_modal_title}
            </h3>

            <p className="text-[14.5px] font-medium text-[#9BA9C6] leading-relaxed max-w-[335px] mx-auto">
              {t.offline_modal_desc_1}
            </p>

            <p className="text-[14.5px] font-medium text-[#9BA9C6] leading-relaxed max-w-[335px] mx-auto">
              {t.offline_modal_desc_2}
            </p>

            <div className="pt-0.5 pb-0.5">
              <button
                data-testid="offline-goto-store-btn"
                onClick={() => {
                  handleClaimOfflineWithCoinFlight(false);
                  setShowStarsStoreModal(true);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-[#3999F8] hover:bg-[#2B8AE8] active:scale-95 transition text-white text-[13.5px] font-bold shadow-[0_4px_14px_rgba(57,153,248,0.4)]"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white shrink-0">
                  <path d="M12 2.5l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.7l-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9L12 2.5z" />
                </svg>
                <span>{t.offline_goto_store_btn}</span>
              </button>
            </div>

            <p className="text-[14.5px] font-medium text-[#9BA9C6] leading-relaxed">
              {t.offline_modal_desc_3}
            </p>

            <div
              data-testid="offline-bonus-coin-origin"
              dir="ltr"
              className="flex items-center justify-center gap-2.5 pt-1 pb-1"
            >
              <GoldCoinIcon className="w-8 h-8" />
              <span className="text-[28px] font-extrabold text-white font-mono-num tracking-tight">
                +{Math.floor(pendingOfflineCheese).toLocaleString('en-US')}
              </span>
            </div>

            <div className="pt-1">
              <button
                data-testid="offline-claim-btn"
                onClick={() => handleClaimOfflineWithCoinFlight(false)}
                className="w-full py-3.5 rounded-[20px] bg-gradient-to-b from-[#FFCC4D] via-[#FFA928] to-[#F2911B] text-white font-black text-[18px] shadow-[0_0_26px_rgba(255,176,40,0.68)] border border-[#FFE082]/70 active:scale-[0.98] transition"
              >
                {t.offline_claim_btn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: X Empire Level Up Celebration Modal (Localized across all 15 languages) */}
      {levelUpSpec && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-[#131C31]/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="relative bg-gradient-to-b from-[#1B2A4A] to-[#131C31] border border-white/15 rounded-3xl max-w-sm w-full p-5 text-center space-y-3 shadow-2xl overflow-hidden">
            <div className="w-40 h-40 rounded-full bg-emerald-500/20 blur-3xl mx-auto absolute -top-10 left-1/2 -translate-x-1/2 pointer-events-none" />
            <img
              src={
                levelUpSpec.image.startsWith('/assets/mice/')
                  ? `${levelUpSpec.image}?v=75`
                  : levelUpSpec.image
              }
              alt={levelUpSpec.title_en}
              width={112}
              height={112}
              loading="lazy"
              decoding="async"
              className="relative z-10 w-28 h-28 rounded-2xl mx-auto object-contain object-top border-2 border-emerald-400/60 shadow-lg"
            />
            <h3 className="text-3xl font-extrabold text-white tracking-tight">
              {fT.levelUpTitle(levelUpSpec.level)}
            </h3>
            <div className="text-xs font-bold text-slate-300">
              &ldquo;{lang === 'fa' ? levelUpSpec.title_fa : levelUpSpec.title_en}&rdquo;
            </div>
            <div className="text-xs font-bold text-amber-300">
              🔥 {fT.levelUpNewImproves(levelUpSpec.rewardCheese.toLocaleString('en-US'))}
            </div>
            {lang === 'fa' && (
              <p className="text-[11px] text-emerald-300 font-semibold">
                {levelUpSpec.unlocks_fa}
              </p>
            )}
            <button
              onClick={dismissLevelUpModal}
              className="w-full py-3 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-extrabold text-sm shadow-lg transition active:scale-95"
            >
              {fT.levelUpContinueBtn}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: Boosters & Upgrades Modal */}
      {showBoostModal && (() => {
        const multitapCost = Math.round(2500 * Math.pow(1.8, Math.floor(tapBonusPower / 2)));
        const energyCapCost = Math.round(
          3000 * Math.pow(1.85, Math.max(0, Math.floor((energyMax - 1000) / 500)))
        );
        return (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="bg-[#12121A] border border-amber-500/40 rounded-3xl max-w-sm w-full p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-amber-300">🚀 {t.boost_btn}</h3>
                <button
                  onClick={() => setShowBoostModal(false)}
                  className="w-7 h-7 rounded-full bg-white/10 text-xs"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    const ok = useFreeRefill();
                    if (ok) {
                      addToast(fT.boostFullEnergy, '⚡ 100%', 'success');
                      setShowBoostModal(false);
                    }
                  }}
                  className={`bg-[#181826] border border-cyan-500/35 rounded-2xl p-3 ${isRtl ? 'text-right' : 'text-left'}`}
                >
                  <div className="text-xl">⚡</div>
                  <div className="text-xs font-black text-white mt-1">
                    {fT.boostFullEnergy}
                  </div>
                  <div className="text-[10px] text-cyan-400 font-mono-num">
                    {freeRefillsRemaining} / 3 {fT.boostRemaining}
                  </div>
                </button>

                <button
                  onClick={() => {
                    const ok = activateTurbo();
                    if (ok) {
                      addToast(`🔥 ${fT.boostTurboMode}`, '20s 5x Tap!', 'levelup');
                      setShowBoostModal(false);
                    }
                  }}
                  className={`bg-[#181826] border border-amber-500/35 rounded-2xl p-3 ${isRtl ? 'text-right' : 'text-left'}`}
                >
                  <div className="text-xl">🔥</div>
                  <div className="text-xs font-black text-white mt-1">
                    {fT.boostTurboMode}
                  </div>
                  <div className="text-[10px] text-amber-400 font-mono-num">
                    {turboBoostsRemaining} / 3 {fT.boostRemaining}
                  </div>
                </button>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  onClick={() => {
                    const ok = upgradeMultitap(multitapCost);
                    if (ok) addToast(fT.boostUpgradeTap, '+2/tap', 'success');
                  }}
                  className="w-full p-3 rounded-2xl bg-[#181826] border border-white/10 flex items-center justify-between text-xs font-bold"
                >
                  <span>👆 {fT.boostUpgradeTap}</span>
                  <span dir="ltr" className="font-mono-num text-amber-300">
                    🧀 {multitapCost.toLocaleString('en-US')}
                  </span>
                </button>

                <button
                  onClick={() => {
                    const ok = upgradeEnergyCap(energyCapCost);
                    if (ok) addToast(fT.boostUpgradeEnergy, '+500 ⚡', 'success');
                  }}
                  className="w-full p-3 rounded-2xl bg-[#181826] border border-white/10 flex items-center justify-between text-xs font-bold"
                >
                  <span>🔋 {fT.boostUpgradeEnergy}</span>
                  <span dir="ltr" className="font-mono-num text-amber-300">
                    🧀 {energyCapCost.toLocaleString('en-US')}
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL 4: Candle Sliding Puzzle Modal (Golden Key) */}
      {showCandlePuzzleModal && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="bg-[#12121A] border border-amber-500/40 rounded-3xl max-w-sm w-full p-4 space-y-3 text-center">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-amber-300">🔑 {t.candle_puzzle_btn}</h3>
              <button
                onClick={() => setShowCandlePuzzleModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 text-xs"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-300">
              {lang === 'fa'
                ? 'کندل قرمز مقاومت نهنگ را کنار بزنید تا مسیر کلید طلایی به سمت خروجی خزانه باز شود:'
                : 'Slide the red resistance candle out of the way to guide the Golden Key to the vault exit:'}
            </p>

            <div className="bg-[#09090D] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
              <span className="text-2xl">🔑</span>
              <button
                onClick={() => setRedCandleCleared(true)}
                className={`px-3 py-2 rounded-xl text-xs font-black transition-all ${
                  redCandleCleared
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 -translate-y-3'
                    : 'bg-red-500 text-white animate-bounce'
                }`}
              >
                {redCandleCleared
                  ? lang === 'fa'
                    ? '✅ مقاومت شکسته شد'
                    : '✅ Resistance Broken'
                  : lang === 'fa'
                  ? '📉 کندل مقاومت (کلیک کنید)'
                  : '📉 Slide Red Candle'}
              </button>
              <span className="text-2xl">🚪</span>
            </div>

            <button
              disabled={!redCandleCleared || candlePuzzleSolvedToday}
              onClick={() => {
                const dynamicPuzzleCheese = calculateDynamicScaledReward({
                  multiplier: 0.25,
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
                  minFloor: 3_500,
                });
                const ok = solveCandlePuzzle(dynamicPuzzleCheese);
                if (ok) {
                  addToast(
                    lang === 'fa' ? '🔑 کلید طلایی خزانه دریافت شد!' : '🔑 Vault Key Unlocked!',
                    `+1 Golden Key & +${dynamicPuzzleCheese.toLocaleString('en-US')} 🧀`,
                    'levelup'
                  );
                  setShowCandlePuzzleModal(false);
                }
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 disabled:opacity-40 text-black font-black text-xs"
            >
              {candlePuzzleSolvedToday
                ? fT.statusCompleted
                : `+1 🔑 & +${calculateDynamicScaledReward({
                    multiplier: 0.25,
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
                    minFloor: 3_500,
                  }).toLocaleString('en-US')} 🧀`}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 5: Daily Streak Calendar Modal */}
      {showDailyStreakModal && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="bg-[#12121A] border border-orange-500/40 rounded-3xl max-w-sm w-full p-4 space-y-3 text-center">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-orange-400">
                🔥 {fT.dailyStreakModalTitle} ({streakDay})
              </h3>
              <button
                onClick={() => setShowDailyStreakModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 text-xs"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((d) => {
                const dayReward = calculateDynamicScaledReward({
                  multiplier: 0.25 + d * 0.08,
                  characterLevel,
                  profitPerHour,
                  activitySnapshot: {
                    cardLevels,
                    streakDay: d,
                    completedQuestsCount: claimedTaskIds?.length || 0,
                    negotiationBattlesTotal,
                    referralsCount,
                    totalTapsLifetime,
                    luckyBoxesOpenedTotal,
                  },
                  minFloor: d * 1_500,
                });
                const compactDayReward =
                  dayReward >= 1_000_000_000
                    ? `${Number((dayReward / 1_000_000_000).toFixed(1))}B`
                    : dayReward >= 1_000_000
                    ? `${Number((dayReward / 1_000_000).toFixed(1))}M`
                    : `${(dayReward / 1000).toFixed(dayReward >= 10_000 ? 0 : 1)}K`;
                return (
                  <div
                    key={d}
                    className={`p-2 rounded-xl border text-[10px] font-mono-num font-bold ${
                      d <= streakDay
                        ? 'bg-orange-500/25 border-orange-400 text-orange-200'
                        : 'bg-[#181826] border-white/10 text-slate-400'
                    }`}
                  >
                    <div>D{d}</div>
                    <div dir="ltr" className="text-amber-300 font-black mt-0.5">+{compactDayReward}</div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => {
                const reward = claimDailyStreak();
                if (reward > 0) {
                  addToast(
                    fT.dailyStreakModalTitle,
                    `+${reward.toLocaleString('en-US')} 🧀 & +1 🎟️`,
                    'levelup'
                  );
                } else {
                  addToast(fT.statusCompleted, '', 'warning');
                }
                setShowDailyStreakModal(false);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-400 to-amber-500 text-black font-black text-xs"
            >
              🎁 {fT.dailyStreakClaimBtn}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 6: Telegram Stars VIP Storefront */}
      {showStarsStoreModal && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="bg-[#12121A] border border-purple-500/50 rounded-3xl max-w-md w-full p-4 space-y-3 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-purple-300">
                  ⭐ {fT.starsStoreTitle}
                </h3>
                <div className="text-[10px] text-amber-300 font-bold">
                  {lang === 'fa' ? whaleTier.labelFa : whaleTier.labelEn}
                </div>
              </div>
              <button
                onClick={() => setShowStarsStoreModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              {STARS_STORE_CATALOG.map((item) => (
                <div
                  key={item.sku}
                  className="bg-[#181826] border border-purple-500/30 rounded-2xl p-3 flex items-center justify-between gap-2.5"
                >
                  <div className="flex-1">
                    <div className="text-xs font-black text-white">
                      {lang === 'fa' ? item.titleFa : item.titleEn}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {lang === 'fa' ? item.descFa : item.descEn}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      buyWithTelegramStars(item.sku, item.stars, item.rewards);
                      setShowStarsStoreModal(false);
                    }}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs whitespace-nowrap"
                  >
                    {item.stars} ⭐
                  </button>
                </div>
              ))}
            </div>

            {/* Official Telegram Stars Top-Up Packages (100 ⭐ = US$1.99 to 10,000 ⭐ = US$199.00) */}
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-black text-emerald-300">
                  {lang === 'fa' ? 'انتخاب بسته ستاره‌های تلگرام' : 'Telegram Stars Packages'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono-num">Official Rates</span>
              </div>
              <div className="bg-[#181826] border border-white/10 rounded-2xl divide-y divide-white/5 overflow-hidden">
                {OFFICIAL_TELEGRAM_STARS_PACKAGES.map((pkg) => (
                  <button
                    key={pkg.stars}
                    type="button"
                    onClick={() => {
                      buyWithTelegramStars(`stars_pack_${pkg.stars}`, pkg.stars, {
                        cheese: pkg.stars * 500,
                      });
                      setShowStarsStoreModal(false);
                    }}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-white/[0.04] active:bg-white/[0.08] transition text-xs"
                  >
                    <span className="font-black text-white flex items-center gap-1.5">
                      <span>⭐</span>
                      <span>
                        {lang === 'fa' ? pkg.labelFa : `${pkg.stars.toLocaleString('en-US')} Stars`}
                      </span>
                    </span>
                    <span dir="ltr" className="font-mono-num font-bold text-slate-300">
                      {pkg.priceDisplay}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: DOGS / PAWS Style Telegram Account Age Scanner */}
      {showAccountScannerModal && (() => {
        const ogMeta = estimateTelegramAccountAge(telegramId);
        return (
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="bg-[#12121A] border border-emerald-500/40 rounded-3xl max-w-sm w-full p-4 space-y-3 text-center">
              <div className="text-4xl">🏅</div>
              <h3 className="text-sm font-black text-emerald-400">
                {lang === 'fa'
                  ? 'اسکنر قدمت اکانت تلگرام و وفاداری (OG Scanner)'
                  : 'Telegram OG Account Age Scanner'}
              </h3>
              <div className={`bg-[#09090D] border border-white/10 rounded-2xl p-3 ${isRtl ? 'text-right' : 'text-left'} text-xs space-y-1.5`}>
                <div>
                  • {lang === 'fa' ? 'قدمت اکانت تلگرام:' : 'Account Age:'}{' '}
                  <strong className="text-amber-300">
                    {accountAgeYears} Years ({lang === 'fa' ? ogMeta.cohortBadgeFa : ogMeta.cohortBadgeEn})
                  </strong>
                </div>
                <div>
                  • Telegram Premium:{' '}
                  <strong className={isTelegramPremium ? 'text-cyan-300' : 'text-slate-400'}>
                    {isTelegramPremium
                      ? 'Active ✅ (+15K 🧀)'
                      : lang === 'fa'
                        ? 'اکانت استاندارد (پرمیوم: +15K 🧀)'
                        : 'Standard (Premium: +15K 🧀)'}
                  </strong>
                </div>
                <div>
                  • {lang === 'fa' ? 'روز ورود در سال ۳۶۵ روزه:' : '365-Day Cohort:'}{' '}
                  <strong className="text-emerald-400">Day #{joinDayOfYear}</strong>
                </div>
              </div>
              <button
                onClick={() => {
                  const ok = claimAccountAgeReward();
                  if (ok) {
                    const bonusCheese = accountAgeYears * 2500 + (isTelegramPremium ? 15000 : 0);
                    addToast(
                      lang === 'fa' ? '🏅 پاداش قدمت اکانت دریافت شد!' : '🏅 OG Reward Claimed!',
                      `+${bonusCheese.toLocaleString('en-US')} 🧀 & +1 🔑`,
                      'levelup'
                    );
                  } else {
                    addToast(fT.statusCompleted, 'OG Verified ✅', 'success');
                  }
                  setShowAccountScannerModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 text-black font-black text-xs"
              >
                {accountAgeScanned
                  ? fT.statusCompleted
                  : lang === 'fa'
                    ? 'دریافت پاداش قدمت +۱ کلید طلایی'
                    : 'Claim OG Reward + 1 Key'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* GLOBAL MAINTENANCE MODE OVERLAY (Owner remains unblocked so they can manage & turn it off) */}
      {Boolean(botOwnerConfig?.maintenanceMode) && !isServerVerifiedOwner && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[115] bg-[#070B14]/95 backdrop-blur-md flex items-center justify-center p-6 text-center select-none"
        >
          <div className="w-full max-w-xs rounded-3xl bg-[#131C2E] border border-amber-400/35 p-6 space-y-3 shadow-[0_24px_60px_rgba(0,0,0,0.9)]">
            <div className="text-3xl">🛠️</div>
            <h2 className="text-[17px] font-black text-white">
              {lang === 'fa' ? 'در حال بروزرسانی سرورها' : 'Scheduled Server Upgrade'}
            </h2>
            <p className="text-[12.5px] font-semibold text-slate-300 leading-relaxed">
              {lang === 'fa'
                ? 'امپراتوری RatsRace در حال ارتقای ظرفیت سرور است. تمام سکه‌ها و امتیازات شما کاملاً امن هستند — چند دقیقه دیگر برگردید!'
                : 'RatsRace is upgrading server capacity. All your coins & progress are 100% safe — check back shortly!'}
            </p>
          </div>
        </div>
      )}

      {/* MODAL 8, 8B, 9: Lazy-loaded Modals wrapped in Suspense */}
      <Suspense fallback={null}>
        {showSettingsModal && (
          <HamburgerMenuModal
            onClose={() => setShowSettingsModal(false)}
            onOpenTutorial={() => setShowTutorialModal(true)}
            onOpenOwnerPanel={() => setShowAdminAuditModal(true)}
          />
        )}

        {showTutorialModal && (
          <TutorialOnboardingModal
            onClose={() => setShowTutorialModal(false)}
            onStartEarning={() => setTab('mining')}
          />
        )}

        {showAdminAuditModal && (
          <AdminProjectAuditModal onClose={() => setShowAdminAuditModal(false)} />
        )}
      </Suspense>
    </div>
  );
};

