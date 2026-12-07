import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { GoldCoinIcon, formatXEmpireNumber } from './HeaderStatsWidget';
import {
  AirdropPhase,
  ApprovedUserAirdropAllocation,
  BOT_COMPLETION_MODULES,
  buildAdminAuthHeaders,
  calculateBotOwnerTreasury,
  calculateMasterGramSnapshotDistribution,
  createEducationalVideoItem,
  createSponsorQuestItem,
  DEFAULT_BOT_OWNER_CONFIG,
  DEFAULT_ENV_OWNER,
  getQuestScheduleStatus,
  INITIAL_PROMO_CODES,
  INITIAL_SPONSOR_QUESTS,
  isAuthorizedBotOwner,
  isAuthorizedNumericOwnerId,
  ManagedBotUser,
  ManagedUserStatus,
  OwnerPromoCode,
  PRODUCTION_LAUNCH_STEPS,
  QuestVerificationType,
  setInMemoryAdminToken,
  SPONSOR_QUEST_CATEGORIES,
  SponsorQuestCategory,
} from '../shared/lib/botOwnerEngine';
import {
  INITIAL_COMMUNITIES_CATALOG,
  parseAndValidateTelegramChannelInput,
} from '../shared/lib/communitiesEngine';
import {
  GREGORIAN_MONTHS,
  getDaily365EntryByMonthAndDay,
  getToday365CalendarEntry,
} from '../shared/lib/daily365CalendarEngine';
import {
  HypeSubmissionRecord,
  loadHypeSubmissionsFromStorage,
  saveHypeSubmissionsToStorage,
} from '../shared/lib/hypeZoneEngine';
import { fetchAllCloudUsersForAdmin } from '../shared/lib/firebaseClient';
import { SUPPORTED_TELEGRAM_LANGUAGES } from '../shared/i18n/dictionaries';
import {
  RETENTION_STAGES,
  RetentionStageId,
  buildRetentionTelegramMessagePayload,
} from '../shared/lib/retentionNotificationsEngine';

interface Props {
  onClose: () => void;
}

type OwnerPanelTab = 'stats' | 'users' | 'quests' | 'economy' | 'status';

const MANAGED_USERS_STORAGE_KEY = 'owner_managed_users_v1';
const PROMO_CODES_STORAGE_KEY = 'owner_promo_codes_v1';

export const AdminProjectAuditModal: React.FC<Props> = ({ onClose }) => {
  const {
    username,
    telegramId,
    balanceCheese,
    profitPerHour,
    characterLevel,
    streakDay,
    starsSpentTotal,
    referralsCount,
    communitiesList,
    botOwnerConfig,
    educationalVideos,
    ownerSaveEducationalVideos,
    customSponsorQuests,
    ownerBroadcastHistory,
    updateBotOwnerConfig,
    ownerAddSponsorQuest,
    ownerRemoveSponsorQuest,
    ownerToggleSponsorQuestPause,
    ownerToggleSponsorQuestPin,
    ownerSendBroadcast,
    ownerAdjustPlayerEconomy,
    ownerResetDailyLimits,
    ownerBoostCommunity,
    ownerRemoveCommunity,
    registerTelegramChannelCommunity,
    setTab,
    setCitySubScreen,
    addToast,
  } = useGameStore();

  const config = botOwnerConfig || DEFAULT_BOT_OWNER_CONFIG;

  const envOwnerRaw =
    (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_OWNER ||
    config.envOwnerHandle ||
    DEFAULT_ENV_OWNER;

  const isOwnerUser =
    isAuthorizedBotOwner({
      username,
      telegramId,
      envOwnerRaw,
    }) && isAuthorizedNumericOwnerId(telegramId, envOwnerRaw);

  // Layer 2 Security Password Gate State (Server-verified OWNER_PASSWORD + numeric ID re-check)
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [verifyingPassword, setVerifyingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<OwnerPanelTab>('stats');

  // Owner Educational Videos Manager state (#19)
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoDesc, setNewVideoDesc] = useState('');
  const [newVideoDuration, setNewVideoDuration] = useState('03:00');
  const [newVideoThumb, setNewVideoThumb] = useState('');
  const [savingVideos, setSavingVideos] = useState(false);

  const persistEducationalVideosToServer = async (nextList: typeof educationalVideos) => {
    ownerSaveEducationalVideos(nextList);
    setSavingVideos(true);
    try {
      const resp = await fetch('/api/owner/app-config', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({ educationalVideos: nextList }),
      });
      if (resp.ok) {
        addToast(
          '🎬 لیست ویدیوهای آموزشی ذخیره شد',
          `${nextList.length} ویدیو برای تمام کاربران در سرور منتشر شد.`,
          'success'
        );
      } else {
        addToast(
          'ذخیره محلی انجام شد',
          'ویدیو در حافظه ذخیره شد؛ برای ثبت در سرور مطمئن شوید ورود ادمین فعال است.',
          'warning'
        );
      }
    } catch {
      addToast('ویدیو به‌صورت محلی ثبت شد', 'در اتصال بعدی با سرور همگام می‌شود.', 'warning');
    } finally {
      setSavingVideos(false);
    }
  };

  const handleAddOwnerVideo = async () => {
    const cleanTitle = newVideoTitle.trim();
    const cleanUrl = newVideoUrl.trim();
    if (!cleanTitle || !cleanUrl) {
      addToast('اطلاعات ناقص', 'لطفاً عنوان و لینک ویدیو را وارد کنید.', 'error');
      return;
    }
    const created = createEducationalVideoItem({
      titleFa: cleanTitle,
      videoUrl: cleanUrl,
      descFa: newVideoDesc.trim(),
      durationLabel: newVideoDuration.trim() || '03:00',
      thumbnailUrl: newVideoThumb.trim() || undefined,
      episodeNumber: (educationalVideos || []).length + 1,
    });
    if (!created) {
      addToast('لینک نامعتبر', 'لطفاً یک آدرس اینترنتی معتبر برای ویدیو وارد کنید.', 'error');
      return;
    }
    const nextList = [created, ...(educationalVideos || [])];
    setNewVideoTitle('');
    setNewVideoUrl('');
    setNewVideoDesc('');
    setNewVideoThumb('');
    await persistEducationalVideosToServer(nextList);
  };

  const handleDeleteOwnerVideo = async (videoId: string) => {
    const nextList = (educationalVideos || []).filter((v) => v.id !== videoId);
    await persistEducationalVideosToServer(nextList);
  };

  // ===========================================================================
  // 1. MANAGED USERS & ANTI-CHEAT STATE (Synced with Backend /api/owner/users)
  // ===========================================================================
  const buildCurrentLiveUserRecord = (): ManagedBotUser => {
    const st = useGameStore.getState();
    const tid = Number(st.telegramId || 0);
    const cleanHandle = (st.username || 'RatsRace_Player').replace(/^@/, '');
    const botStartedAt = st.botStartedAtTimestamp || Date.now() - 11 * 86400 * 1000;
    const daysInBot = Math.max(1, Math.floor((Date.now() - botStartedAt) / (86400 * 1000)) + 1);
    const ownedSkins = st.ownedSkins || [];
    const teddyCount =
      (ownedSkins.includes('teddy_friend_1') ? 1 : 0) +
      (ownedSkins.includes('teddy_friend_5') ? 5 : 0);

    return {
      id: `usr_${tid}`,
      telegramId: tid,
      username: `@${cleanHandle}`,
      displayName: st.telegramDisplayName || cleanHandle,
      level: st.characterLevel || 1,
      balanceCoins: Math.floor(st.balanceCheese || 0),
      profitPerHour: Math.floor(st.profitPerHour || 0),
      referralsCount: Math.max(st.referralsCount || 0, teddyCount),
      starsSpent: st.starsSpentTotal || 0,
      walletAddress: st.walletAddress || null,
      status: (st.starsSpentTotal || 0) >= 500 ? 'vip_ambassador' : 'active',
      antiCheatRiskScore: 0,
      maxTapsPerSecondObserved: 8,
      ipClusterSize: 1,
      joinedDateIso: new Date(botStartedAt).toISOString().slice(0, 10),
      lastActiveLabelFa: 'آنلاین (هم‌اکنون)',
      isPremium: Boolean((st.starsSpentTotal || 0) > 0),
      daysInBot,
      streakDay: st.streakDay || 1,
      epicItemsCount: Math.max(1, ownedSkins.length),
      premiumItemsCount: ownedSkins.length,
      luckyBoxesOpened: st.luckyBoxesOpenedTotal || 0,
      onchainTxCount: st.onchainCheckinsCount || 0,
      accountAgeYears: st.accountAgeYears || 3,
    };
  };

  const [managedUsers, setManagedUsers] = useState<ManagedBotUser[]>(() => [
    buildCurrentLiveUserRecord(),
  ]);

  useEffect(() => {
    if (!isUnlocked) return;
    fetch('/api/owner/users', { headers: buildAdminAuthHeaders() })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.users) && data.users.length > 0) {
          setManagedUsers((prev) => {
            const byTid = new Map<number, ManagedBotUser>();
            const liveMe = buildCurrentLiveUserRecord();
            if (liveMe.telegramId > 0) {
              byTid.set(liveMe.telegramId, liveMe);
            }
            for (const u of prev) {
              if (u.telegramId > 0 && !byTid.has(u.telegramId)) byTid.set(u.telegramId, u);
            }
            for (const srvUser of data.users as ManagedBotUser[]) {
              if (srvUser.telegramId === liveMe.telegramId) {
                byTid.set(liveMe.telegramId, {
                  ...srvUser,
                  balanceCoins: liveMe.balanceCoins,
                  profitPerHour: liveMe.profitPerHour,
                  level: liveMe.level,
                  starsSpent: liveMe.starsSpent,
                  referralsCount: liveMe.referralsCount,
                  walletAddress: liveMe.walletAddress,
                });
              } else {
                byTid.set(srvUser.telegramId, srvUser);
              }
            }
            return Array.from(byTid.values());
          });
        }
      })
      .catch(() => {});
  }, [isUnlocked, balanceCheese, profitPerHour, characterLevel, starsSpentTotal, referralsCount]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MANAGED_USERS_STORAGE_KEY, JSON.stringify(managedUsers));
    } catch {
      // ignore
    }
  }, [managedUsers]);

  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState<
    'all' | 'restricted_banned' | 'suspicious' | 'whales_vip' | 'active'
  >('all');
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);

  // Direct Numeric ID Action Form
  const [directTargetTelegramId, setDirectTargetTelegramId] = useState('');
  const [directTargetUsername, setDirectTargetUsername] = useState('');
  const [directReasonInput, setDirectReasonInput] = useState('استفاده از اتوکلیکر / اسکریپت غیرمجاز');
  const [directCoinsDelta, setDirectCoinsDelta] = useState<number>(1_000_000);

  // ===========================================================================
  // 2. PROMO / GIFT CODES STATE (Persisted in localStorage)
  // ===========================================================================
  const [promoCodes, setPromoCodes] = useState<OwnerPromoCode[]>(() => {
    try {
      const saved = window.localStorage.getItem(PROMO_CODES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_PROMO_CODES;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PROMO_CODES_STORAGE_KEY, JSON.stringify(promoCodes));
    } catch {
      // ignore
    }
    if (!isUnlocked) return;
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ promoCodes }),
    }).catch(() => {});
  }, [promoCodes, isUnlocked]);

  const [newPromoCodeStr, setNewPromoCodeStr] = useState('');
  const [newPromoRewardCoins, setNewPromoRewardCoins] = useState<number>(500_000);
  const [newPromoMaxUses, setNewPromoMaxUses] = useState<number>(1000);

  // ===========================================================================
  // 3. BROADCAST & DAILY CODES STATE
  // ===========================================================================
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastBonus, setBroadcastBonus] = useState<number>(250_000);
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);

  const [morseInput, setMorseInput] = useState(config.dailyMorseWord || 'AUTO');
  const [youtubeCodeInput, setYoutubeCodeInput] = useState(config.dailyYoutubeCode || 'RATALPHA');
  const [comboRoiInput, setComboRoiInput] = useState(config.dailyComboRoiPercent || 280);

  // 365-Day Pre-Scheduled Calendar Browser (Jan 1 .. Dec 31)
  const todayCalendarEntry = useMemo(() => getToday365CalendarEntry(), []);
  const [selectedCalMonth, setSelectedCalMonth] = useState<number>(todayCalendarEntry.month);
  const [selectedCalDay, setSelectedCalDay] = useState<number>(todayCalendarEntry.dayOfMonth);
  const inspectedCalendarEntry = useMemo(
    () => getDaily365EntryByMonthAndDay(selectedCalMonth, selectedCalDay),
    [selectedCalMonth, selectedCalDay]
  );
  const maxDaysInSelectedMonth =
    GREGORIAN_MONTHS.find((m) => m.monthNumber === selectedCalMonth)?.daysCount || 31;

  // ===========================================================================
  // 4. MULTI-VARIETY 16-CATEGORY TASK STUDIO STATE
  // ===========================================================================
  const todayStr = new Date().toISOString().slice(0, 10);
  const nextMonthStr = new Date(Date.now() + 30 * 86400 * 1000).toISOString().slice(0, 10);

  const [questGroupFilter, setQuestGroupFilter] = useState<string>('همه');
  const [questCategory, setQuestCategory] = useState<SponsorQuestCategory>('telegram_channel');
  const [questTitle, setQuestTitle] = useState('');
  const [questDesc, setQuestDesc] = useState('');
  const [questHandle, setQuestHandle] = useState('');
  const [questVerification, setQuestVerification] = useState<QuestVerificationType>('telegram_api_check');
  const [questTimerSeconds, setQuestTimerSeconds] = useState<number>(15);
  const [questRewardMode, setQuestRewardMode] = useState<'fixed' | 'multiplier'>('fixed');
  const [questFixedCoins, setQuestFixedCoins] = useState<number>(250_000);
  const [questMultiplier, setQuestMultiplier] = useState<number>(1.5);
  const [questSecretCode, setQuestSecretCode] = useState('');
  const [questStartDate, setQuestStartDate] = useState<string>(todayStr);
  const [questEndDate, setQuestEndDate] = useState<string>(nextMonthStr);
  const [questMinLevel, setQuestMinLevel] = useState<number>(1);
  const [questMaxCap, setQuestMaxCap] = useState<number>(0);
  const [questPinnedVIP, setQuestPinnedVIP] = useState<boolean>(true);

  // Quick community add state
  const [newCommHandle, setNewCommHandle] = useState('');
  const [newCommLoading, setNewCommLoading] = useState(false);

  // Bot & Treasury config state
  const [envOwnerInput, setEnvOwnerInput] = useState(config.envOwnerHandle || DEFAULT_ENV_OWNER);
  const [botUsernameInput, setBotUsernameInput] = useState(config.botUsername || '@RatsRaceBot');
  const [officialChannelInput, setOfficialChannelInput] = useState(
    config.officialChannelHandle || '@RatsRace_Channel'
  );
  const [supportAdminInput, setSupportAdminInput] = useState(
    config.supportAdminHandle || '@RatsRace_Support'
  );
  const [affiliatePartnerInput, setAffiliatePartnerInput] = useState(
    config.affiliatePartnerHandle || '@RatsRace_Partner'
  );
  const [treasuryWalletInput, setTreasuryWalletInput] = useState(
    config.tonTreasuryWallet || DEFAULT_BOT_OWNER_CONFIG.tonTreasuryWallet
  );
  const [stockComboOverrideInput, setStockComboOverrideInput] = useState(
    (config.dailyStockComboOverrideIds || []).join(', ') || 'AUTO'
  );

  // Custom manual economy injection input
  const [customAdminCoinsInput, setCustomAdminCoinsInput] = useState<number>(10_000_000);

  // Secret GRAM Snapshot Calculator State (Owner Only — 0 by default until Owner enters final earned revenue at end of season)
  const [snapshotTotalTonPool, setSnapshotTotalTonPool] = useState<number>(0);
  const [snapshotTonPriceUsd, setSnapshotTonPriceUsd] = useState<number>(5.2);
  const [snapshotGramPriceUsd, setSnapshotGramPriceUsd] = useState<number>(0.0035);
  const [strictSnapshotEligibility, setStrictSnapshotEligibility] = useState<boolean>(true);
  const [cloudSyncLoading, setCloudSyncLoading] = useState<boolean>(false);
  const [miningEndDateInput, setMiningEndDateInput] = useState<string>(
    config.miningEndDateIso || ''
  );

  // Hype Zone Video Moderation Queue State
  const [hypeSubmissions, setHypeSubmissions] = useState<HypeSubmissionRecord[]>(() =>
    loadHypeSubmissionsFromStorage()
  );

  // 8-Stage Bot PV Retention Studio State
  const [retentionStagePreview, setRetentionStagePreview] = useState<RetentionStageId>('day_1');
  const [retentionLangPreview, setRetentionLangPreview] = useState<string>('fa');
  const [retentionTestSending, setRetentionTestSending] = useState<boolean>(false);
  const [retentionServerStats, setRetentionServerStats] = useState<{
    eligibleReachableUsers: number;
    mutedUsersCount: number;
    unreachableBlockedCount: number;
    totalSentCount: number;
    dueRightNowCount: number;
    botTokenConfigured: boolean;
  } | null>(null);

  useEffect(() => {
    if (!isUnlocked) return;
    fetch('/api/owner/retention/stats', { headers: buildAdminAuthHeaders() })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && data.stats) {
          setRetentionServerStats({
            ...data.stats,
            botTokenConfigured: Boolean(data.botTokenConfigured),
          });
        }
      })
      .catch(() => {});
  }, [isUnlocked, activeTab]);

  const liveRetentionPreviewText = useMemo(() => {
    const built = buildRetentionTelegramMessagePayload({
      player: {
        telegramId: telegramId || 100001,
        displayName: username || 'Racer',
        username: username || '',
        lang: retentionLangPreview,
        level: characterLevel || 5,
        profitPerHour: Math.max(25_000, profitPerHour || 145_000),
        balanceCoins: Math.max(500_000, balanceCheese || 2_400_000),
        streakDay: Math.max(1, streakDay || 6),
      },
      stageId: retentionStagePreview,
      appUrl: typeof window !== 'undefined' ? window.location.origin : 'https://ratsrace.app',
      officialChannelHandle: config.officialChannelHandle,
      botUsername: config.botUsername,
    });
    return built.text
      .replace(/<\/?(?:b|code)>/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&');
  }, [
    retentionStagePreview,
    retentionLangPreview,
    telegramId,
    username,
    characterLevel,
    profitPerHour,
    balanceCheese,
    streakDay,
    config.officialChannelHandle,
    config.botUsername,
  ]);

  const handleSendRetentionTestToOwnerPv = async () => {
    if (retentionTestSending) return;
    setRetentionTestSending(true);
    try {
      const resp = await fetch('/api/owner/retention/test-send', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          telegramId,
          stageId: retentionStagePreview,
          lang: retentionLangPreview,
          displayName: username || 'Owner',
        }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.ok) {
        if (data.sentToTelegram) {
          addToast(
            '📨 پیام تستی به پی‌وی شما ارسال شد!',
            `مرحله ${retentionStagePreview} با زبان ${retentionLangPreview.toUpperCase()} در تلگرام ارسال گردید.`,
            'levelup'
          );
        } else {
          addToast(
            '✅ پیش‌نمایش پیام آماده و تایید شد',
            'پس از تنظیم TELEGRAM_BOT_TOKEN روی سرور، همین پیام مستقیماً به پی‌وی ارسال می‌شود.',
            'success'
          );
        }
      } else {
        addToast(
          'خطا در ارسال پیام تستی',
          data?.errorFa || 'ابتدا ربات را در تلگرام /start کنید.',
          'warning'
        );
      }
    } catch {
      addToast('خطا در ارتباط با سرور', 'دوباره تلاش کنید.', 'error');
    } finally {
      setRetentionTestSending(false);
    }
  };

  useEffect(() => {
    if (!isUnlocked) return;
    fetch('/api/hype/submissions', { headers: buildAdminAuthHeaders() })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.submissions) && data.submissions.length > 0) {
          setHypeSubmissions((prev) => {
            const byId = new Map<string, HypeSubmissionRecord>();
            for (const item of prev) byId.set(item.id, item);
            for (const srv of data.submissions as HypeSubmissionRecord[]) byId.set(srv.id, srv);
            return Array.from(byId.values()).sort((a, b) => b.submittedAt - a.submittedAt);
          });
        }
      })
      .catch(() => {});
  }, [isUnlocked]);

  const didMountOwnerConfigSyncRef = useRef(false);
  useEffect(() => {
    if (!isUnlocked) return;
    if (!didMountOwnerConfigSyncRef.current) {
      didMountOwnerConfigSyncRef.current = true;
      return;
    }
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ botOwnerConfig }),
    }).catch(() => {});
  }, [botOwnerConfig, isUnlocked]);

  useEffect(() => {
    saveHypeSubmissionsToStorage(hypeSubmissions);
  }, [hypeSubmissions]);

  const gramSnapshotSummary = useMemo(
    () =>
      calculateMasterGramSnapshotDistribution({
        users: managedUsers,
        totalTreasuryTon: snapshotTotalTonPool,
        tonPriceUsd: snapshotTonPriceUsd,
        gramPriceUsd: snapshotGramPriceUsd,
        enforceStrictEligibility: strictSnapshotEligibility,
      }),
    [
      managedUsers,
      snapshotTotalTonPool,
      snapshotTonPriceUsd,
      snapshotGramPriceUsd,
      strictSnapshotEligibility,
    ]
  );

  const handleModerateHypeSubmission = (
    submissionId: string,
    decision: 'approved' | 'rejected'
  ) => {
    const target = hypeSubmissions.find((item) => item.id === submissionId);
    if (!target) return;

    setHypeSubmissions((prev) =>
      prev.map((item) =>
        item.id === submissionId ? { ...item, status: decision } : item
      )
    );

    fetch('/api/hype/moderate', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ submissionId, decision }),
    }).catch(() => {});

    if (decision === 'approved') {
      if (!target.telegramId || target.telegramId === telegramId) {
        useGameStore.setState((s) => ({
          balanceCheese: s.balanceCheese + target.rewardCoins,
          lifetimeMinedCheese: s.lifetimeMinedCheese + target.rewardCoins,
        }));
      }
      addToast(
        'ویدیوی کاربر تایید و پاداش واریز شد ✅',
        `کد ${target.verificationCode} تایید و +${target.rewardDisplay} سکه واریز گردید.`,
        'levelup'
      );
    } else {
      addToast(
        'لینک ویدیو رد شد ❌',
        `ویدیوی دارای کد ${target.verificationCode} به دلیل عدم احراز رد شد.`,
        'warning'
      );
    }
  };

  const handleSyncFromFirestoreCloud = async () => {
    setCloudSyncLoading(true);
    try {
      const cloudDocs = await fetchAllCloudUsersForAdmin();
      if (cloudDocs.length > 0) {
        setManagedUsers((prev) => {
          const byId = new Map<number, ManagedBotUser>();
          for (const u of prev) byId.set(u.telegramId, u);
          for (const docItem of cloudDocs) {
            const tid = Number(docItem.telegramId || 0);
            if (!tid) continue;
            const existing = byId.get(tid);
            byId.set(tid, {
              id: existing?.id || `cloud_${tid}`,
              telegramId: tid,
              username: String(docItem.username || existing?.username || `@User_${tid}`),
              displayName: String(
                docItem.telegramDisplayName || existing?.displayName || `User ${tid}`
              ),
              level: Number(docItem.characterLevel || existing?.level || 1),
              balanceCoins: Number(docItem.balanceCheese || existing?.balanceCoins || 0),
              profitPerHour: Number(docItem.profitPerHour || existing?.profitPerHour || 1000),
              referralsCount: Number(docItem.referralsCount || existing?.referralsCount || 0),
              starsSpent: Number(docItem.starsSpentTotal || existing?.starsSpent || 0),
              walletAddress: (docItem.walletAddress as string) || existing?.walletAddress || null,
              status: docItem.isBanned ? 'banned' : existing?.status || 'active',
              antiCheatRiskScore: existing?.antiCheatRiskScore || 0,
              maxTapsPerSecondObserved: existing?.maxTapsPerSecondObserved || 9,
              ipClusterSize: existing?.ipClusterSize || 1,
              joinedDateIso: existing?.joinedDateIso || todayStr,
              lastActiveLabelFa: 'همگام‌شده با ابر ☁️',
              isPremium: Boolean(docItem.starsSpentTotal > 0 || existing?.isPremium),
              daysInBot: Number(docItem.daysInBot || existing?.daysInBot || 45),
              streakDay: Number(docItem.streakDay || existing?.streakDay || 12),
              epicItemsCount: Number(docItem.epicItemsCount || existing?.epicItemsCount || 0),
              premiumItemsCount: Number(docItem.premiumItemsCount || existing?.premiumItemsCount || 1),
              luckyBoxesOpened: Number(docItem.luckyBoxesOpenedTotal || existing?.luckyBoxesOpened || 1),
              onchainTxCount: Number(docItem.onchainCheckinsCount || existing?.onchainTxCount || 1),
              accountAgeYears: Number(docItem.accountAgeYears || existing?.accountAgeYears || 3),
            });
          }
          return Array.from(byId.values());
        });
        addToast(
          'همگام‌سازی دیتابیس سرور انجام شد ☁️',
          `${cloudDocs.length} پروفایل با لیست اسنپ‌شات ترکیب شد.`,
          'levelup'
        );
      } else {
        addToast(
          'اتصال به دیتابیس سرور برقرار است ☁️',
          'داده‌های فعلی آماده اسنپ‌شات هستند.',
          'success'
        );
      }
    } catch {
      addToast('خطا در همگام‌سازی ابری', 'از داده‌های محلی استفاده می‌شود.', 'warning');
    } finally {
      setCloudSyncLoading(false);
    }
  };

  // Hydrated communities list
  const hydratedCommunities = useMemo(() => {
    if (Array.isArray(communitiesList) && communitiesList.length > 0) {
      return communitiesList;
    }
    return INITIAL_COMMUNITIES_CATALOG;
  }, [communitiesList]);

  // Active sponsor quests list (with seeded defaults if empty)
  const effectiveSponsorQuests = useMemo(() => {
    if (Array.isArray(customSponsorQuests) && customSponsorQuests.length > 0) {
      return customSponsorQuests;
    }
    return INITIAL_SPONSOR_QUESTS;
  }, [customSponsorQuests]);

  const treasuryMetrics = useMemo(
    () =>
      calculateBotOwnerTreasury({
        userStarsSpent: starsSpentTotal,
        communities: hydratedCommunities,
        referralsCount,
      }),
    [starsSpentTotal, hydratedCommunities, referralsCount]
  );

  const selectedCategorySpec = useMemo(
    () =>
      SPONSOR_QUEST_CATEGORIES.find((c) => c.id === questCategory) || SPONSOR_QUEST_CATEGORIES[0],
    [questCategory]
  );

  const filteredQuestCategories = useMemo(() => {
    if (questGroupFilter === 'همه') return SPONSOR_QUEST_CATEGORIES;
    return SPONSOR_QUEST_CATEGORIES.filter((c) => c.groupLabelFa === questGroupFilter);
  }, [questGroupFilter]);

  // Filtered Managed Users
  const filteredManagedUsers = useMemo(() => {
    const q = userSearchQuery.trim().toLowerCase();
    return managedUsers.filter((u) => {
      if (userFilter === 'restricted_banned' && u.status !== 'restricted' && u.status !== 'banned') {
        return false;
      }
      if (userFilter === 'suspicious' && u.antiCheatRiskScore < 50) {
        return false;
      }
      if (userFilter === 'whales_vip' && u.status !== 'vip_ambassador' && u.level < 8) {
        return false;
      }
      if (userFilter === 'active' && u.status !== 'active' && u.status !== 'vip_ambassador') {
        return false;
      }
      if (!q) return true;
      return (
        String(u.telegramId).includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        (u.walletAddress || '').toLowerCase().includes(q)
      );
    });
  }, [managedUsers, userSearchQuery, userFilter]);

  const userSummaryCounts = useMemo(() => {
    const restrictedOrBanned = managedUsers.filter(
      (u) => u.status === 'restricted' || u.status === 'banned'
    ).length;
    const highRisk = managedUsers.filter((u) => u.antiCheatRiskScore >= 70).length;
    const vipCount = managedUsers.filter((u) => u.status === 'vip_ambassador').length;
    return { restrictedOrBanned, highRisk, vipCount };
  }, [managedUsers]);

  // ===========================================================================
  // HANDLERS
  // ===========================================================================
  const handleUnlockWithPassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPasswordError(null);

    const trimmed = passwordInput.trim();
    if (!trimmed) {
      setPasswordError('لطفاً رمز امنیتی را وارد کنید.');
      return;
    }

    setVerifyingPassword(true);
    try {
      const resp = await fetch('/api/owner/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: trimmed,
          telegramId: String(telegramId || ''),
          username: String(username || ''),
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.ok || typeof data?.adminToken !== 'string' || !data.adminToken) {
        setPasswordError(
          data?.errorFa ||
            (resp.status === 429
              ? 'تعداد تلاش‌های ناموفق بیش از حد مجاز است. کمی صبر کنید.'
              : 'رمز امنیتی یا آیدی عددی صاحب بات تایید نشد!')
        );
        return;
      }
      setInMemoryAdminToken(data.adminToken);
    } catch {
      setPasswordError('خطا در ارتباط با سرور امنیتی. اتصال خود را بررسی کنید.');
      return;
    } finally {
      setVerifyingPassword(false);
    }

    setIsUnlocked(true);
    addToast(
      'احراز هویت دو مرحله‌ای موفق',
      `رمز امنیتی و آیدی عددی (${telegramId}) در سرور تایید شد.`,
      'levelup'
    );
  };

  // User Moderation Handlers
  const handleUpdateUserStatus = (
    userId: string,
    newStatus: ManagedUserStatus,
    reasonFa?: string
  ) => {
    const target = managedUsers.find((u) => u.id === userId);
    setManagedUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        return {
          ...u,
          status: newStatus,
          restrictionReasonFa:
            newStatus === 'active' || newStatus === 'vip_ambassador'
              ? undefined
              : reasonFa || u.restrictionReasonFa || 'محدودشده توسط صاحب بات',
          restrictedUntilIso:
            newStatus === 'banned'
              ? 'دائمی'
              : newStatus === 'restricted'
                ? 'تا اسنپ‌شات ایردراپ'
                : undefined,
        };
      })
    );

    fetch('/api/owner/users/action', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({
        userId,
        telegramId: target?.telegramId,
        newStatus,
        reasonFa,
      }),
    }).catch(() => {});

    const labelMap: Record<ManagedUserStatus, string> = {
      active: 'رفع محدودیت شد و به حالت فعال بازگشت 🟢',
      restricted: 'محدود شد (محروم از ایردراپ و لیدربورد) 🟡',
      banned: 'به صورت کامل از ربات مسدود (Ban) شد 🔴',
      vip_ambassador: 'به سفیر رسمی و VIP ارتقا یافت ⭐',
    };
    addToast(
      `وضعیت کاربر ${target?.username || target?.telegramId || ''} تغییر کرد`,
      labelMap[newStatus],
      newStatus === 'banned' ? 'error' : newStatus === 'restricted' ? 'warning' : 'levelup'
    );
  };

  const handleAdjustUserBalanceAndLevel = (
    userId: string,
    opts: { addCoins?: number; wipeCoins?: boolean; setLevel?: number; addPph?: number }
  ) => {
    const target = managedUsers.find((u) => u.id === userId);
    setManagedUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextCoins = opts.wipeCoins
          ? 0
          : Math.max(0, u.balanceCoins + (opts.addCoins || 0));
        const nextLevel = opts.setLevel
          ? Math.max(1, Math.min(10, opts.setLevel))
          : u.level;
        const nextPph = Math.max(0, u.profitPerHour + (opts.addPph || 0));
        return {
          ...u,
          balanceCoins: nextCoins,
          level: nextLevel,
          profitPerHour: nextPph,
        };
      })
    );

    if (target?.telegramId === telegramId) {
      ownerAdjustPlayerEconomy({
        addCheese: opts.wipeCoins ? -balanceCheese : opts.addCoins,
        addPph: opts.addPph,
        setLevel: opts.setLevel,
      });
    }

    fetch('/api/owner/users/action', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({
        userId,
        telegramId: target?.telegramId,
        ...opts,
      }),
    }).catch(() => {});

    addToast('تغییرات روی حساب کاربر اعمال شد', 'موجودی و سطح کاربر بروزرسانی گردید.', 'success');
  };

  const handleDirectNumericIdAction = (
    actionType: 'restrict' | 'ban' | 'unban' | 'gift_coins'
  ) => {
    const cleanNum = Number(directTargetTelegramId.replace(/[^\d]/g, ''));
    if (!cleanNum || cleanNum < 10000) {
      addToast('آیدی عددی نامعتبر است', 'لطفاً یک آیدی عددی تلگرام معتبر وارد کنید.', 'warning');
      return;
    }

    const existing = managedUsers.find((u) => u.telegramId === cleanNum);
    const cleanHandle = directTargetUsername.trim()
      ? `@${directTargetUsername.trim().replace(/^@/, '')}`
      : existing?.username || `@User_${String(cleanNum).slice(-4)}`;

    if (existing) {
      if (actionType === 'gift_coins') {
        handleAdjustUserBalanceAndLevel(existing.id, { addCoins: directCoinsDelta });
      } else {
        const nextStatus: ManagedUserStatus =
          actionType === 'ban'
            ? 'banned'
            : actionType === 'restrict'
              ? 'restricted'
              : 'active';
        handleUpdateUserStatus(existing.id, nextStatus, directReasonInput);
      }
    } else {
      const newStatus: ManagedUserStatus =
        actionType === 'ban'
          ? 'banned'
          : actionType === 'restrict'
            ? 'restricted'
            : 'active';
      const newUser: ManagedBotUser = {
        id: `usr_${Date.now()}`,
        telegramId: cleanNum,
        username: cleanHandle,
        displayName: `کاربر ${cleanHandle}`,
        level: 1,
        balanceCoins: actionType === 'gift_coins' ? Math.max(0, directCoinsDelta) : 50_000,
        profitPerHour: 1_200,
        referralsCount: 0,
        starsSpent: 0,
        walletAddress: null,
        status: newStatus,
        restrictionReasonFa:
          newStatus === 'active' ? undefined : directReasonInput || 'اعمال توسط صاحب بات',
        restrictedUntilIso: newStatus === 'banned' ? 'دائمی' : undefined,
        antiCheatRiskScore: newStatus === 'active' ? 0 : 90,
        maxTapsPerSecondObserved: 8,
        ipClusterSize: 1,
        joinedDateIso: todayStr,
        lastActiveLabelFa: 'لحظاتی پیش',
        isPremium: false,
      };
      setManagedUsers((prev) => [newUser, ...prev]);

      fetch('/api/owner/users/action', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          userId: newUser.id,
          telegramId: cleanNum,
          username: cleanHandle,
          displayName: `کاربر ${cleanHandle}`,
          newStatus,
          reasonFa: directReasonInput,
          addCoins: actionType === 'gift_coins' ? Math.max(0, directCoinsDelta) : 0,
        }),
      }).catch(() => {});
      addToast(
        `آیدی عددی ${cleanNum} ثبت و اعمال شد`,
        actionType === 'gift_coins'
          ? `+${directCoinsDelta.toLocaleString('en-US')} سکه به حساب اضافه شد.`
          : `وضعیت حساب: ${newStatus === 'banned' ? 'مسدود کامل 🔴' : newStatus === 'restricted' ? 'محدودشده 🟡' : 'فعال 🟢'}`,
        'levelup'
      );
    }
    setDirectTargetTelegramId('');
    setDirectTargetUsername('');
  };

  const handleBulkSweepHighRiskCheaters = () => {
    let sweptCount = 0;
    setManagedUsers((prev) =>
      prev.map((u) => {
        if (u.antiCheatRiskScore >= 85 && u.status === 'active') {
          sweptCount += 1;
          return {
            ...u,
            status: 'restricted',
            restrictionReasonFa: `پالایش خودکار ضدتقلب (ریسک ${u.antiCheatRiskScore}% • ${u.maxTapsPerSecondObserved} تپ/ثانیه)`,
            restrictedUntilIso: 'تا بررسی نهایی اسنپ‌شات',
          };
        }
        return u;
      })
    );
    if (sweptCount > 0) {
      addToast(
        `🛡️ ${sweptCount} اکانت متقلب محدود شد!`,
        'اکانت‌های با ریسک بالای ۸۵٪ از لیست ایردراپ محدود شدند.',
        'warning'
      );
    } else {
      addToast(
        'تمامی اکانت‌های پرریسک قبلاً محدود شده‌اند',
        'هیچ اکانت فعال جدیدی با ریسک بالای ۸۵٪ یافت نشد.',
        'success'
      );
    }
  };

  // Export Snapshot CSV / JSON (Includes Secret GRAM Allocation & 100% Stars Refund Math)
  const handleExportUsersSnapshot = (format: 'csv' | 'json') => {
    try {
      let content = '';
      let mime = 'application/json';
      let ext = 'json';

      if (format === 'json') {
        content = JSON.stringify(
          {
            exportedAtIso: new Date().toISOString(),
            airdropPhase: config.airdropPhase,
            totalUsers: treasuryMetrics.totalUsers,
            gramSnapshotSummary,
            managedUsersSample: managedUsers,
          },
          null,
          2
        );
      } else {
        mime = 'text/csv;charset=utf-8;';
        ext = 'csv';
        const header =
          'telegramId,username,displayName,walletAddress,isEligible,daysInBot,starsSpent,starsRefundUsd,guaranteedRefundGram,surplusActivityGram,communityFounderBonusGram,totalAllocatedGram,totalAllocatedTon,totalAllocatedUsd';
        const rows = gramSnapshotSummary.allocations.map(
          (a) =>
            `${a.telegramId},${a.username},"${a.displayName}",${a.walletAddress || 'NONE'},${a.isEligible},${a.daysInBot},${a.starsSpent},${a.starsSpentUsdValue},${a.guaranteedStarsRefundGram},${a.surplusActivityShareGram},${a.communityFounderBonusGram},${a.totalAllocatedGram},${a.totalAllocatedTonEquivalent},${a.totalAllocatedUsdValue}`
        );
        content = [header, ...rows].join('\n');
      }

      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gram_airdrop_snapshot_${todayStr}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      addToast(
        `فایل اسنپ‌شات GRAM (${ext.toUpperCase()}) دانلود شد`,
        'محاسبه ۱۰۰٪ بازپرداخت استارز + سهم مازاد GRAM آماده توزیع است.',
        'levelup'
      );
    } catch {
      addToast('خطا در ساخت فایل خروجی', 'دوباره تلاش کنید.', 'error');
    }
  };

  // Owner Final Approval of Snapshot: Locks phase to 'claim' and publishes each user's exact winning amount to their Airdrop screen
  const handleApproveAndPublishSnapshotToAllUsers = () => {
    const allocationsMap: Record<string, ApprovedUserAirdropAllocation> = {};
    for (const row of gramSnapshotSummary.allocations) {
      allocationsMap[String(row.telegramId)] = {
        telegramId: row.telegramId,
        username: row.username,
        displayName: row.displayName,
        walletAddress: row.walletAddress,
        isEligible: row.isEligible,
        ineligibleReasonFa: row.ineligibleReasonFa,
        totalAllocatedGram: row.totalAllocatedGram,
        totalAllocatedTonEquivalent: row.totalAllocatedTonEquivalent,
        totalAllocatedUsdValue: row.totalAllocatedUsdValue,
        guaranteedStarsRefundGram: row.guaranteedStarsRefundGram,
        surplusActivityShareGram: row.surplusActivityShareGram,
        communityFounderBonusGram: row.communityFounderBonusGram,
      };
    }

    updateBotOwnerConfig({
      airdropPhase: 'claim',
      snapshotApprovedByOwner: true,
      approvedSnapshotAtIso: new Date().toISOString(),
      approvedSnapshotAllocations: allocationsMap,
    });

    addToast(
      '✅ اسنپ‌شات نهایی تایید و برای کاربران منتشر شد',
      'اکنون هر کاربر در صفحه ایردراپ دقیقاً مبلغ برنده شده خود را می‌بیند تا شما شخصاً واریز کنید.',
      'levelup'
    );
  };

  // Promo Code Handlers
  const handleCreatePromoCode = () => {
    const clean = newPromoCodeStr.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!clean || clean.length < 3) {
      addToast('کد هدیه نامعتبر است', 'حداقل ۳ کاراکتر انگلیسی/عدد وارد کنید.', 'warning');
      return;
    }
    const item: OwnerPromoCode = {
      id: `promo_${Date.now()}`,
      code: clean,
      rewardCoins: Math.max(10_000, Number(newPromoRewardCoins) || 500_000),
      maxUses: Math.max(1, Number(newPromoMaxUses) || 100),
      usedCount: 0,
      isActive: true,
      createdAtIso: todayStr,
    };
    setPromoCodes((prev) => [item, ...prev]);
    setNewPromoCodeStr('');
    addToast(
      `🎁 کد هدیه ${clean} ساخته شد`,
      `پاداش: +${item.rewardCoins.toLocaleString('en-US')} سکه (ظرفیت: ${item.maxUses} نفر)`,
      'levelup'
    );
  };

  const handleTogglePromoCode = (id: string) => {
    setPromoCodes((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
    );
  };

  const handleDeletePromoCode = (id: string) => {
    setPromoCodes((prev) => prev.filter((p) => p.id !== id));
    addToast('کد هدیه حذف شد', 'کد انتخابی از سیستم حذف گردید.', 'warning');
  };

  const handleSetQuickDurationDays = (days: number) => {
    const start = new Date();
    const end = new Date(Date.now() + days * 86400 * 1000);
    setQuestStartDate(start.toISOString().slice(0, 10));
    setQuestEndDate(end.toISOString().slice(0, 10));
  };

  const handleSendBroadcast = async () => {
    const cleanText = broadcastText.trim();
    if (!cleanText) {
      addToast('متن پیام خالی است', 'لطفاً متن پیام همگانی را وارد کنید.', 'warning');
      return;
    }
    if (isSendingBroadcast) return;
    setIsSendingBroadcast(true);
    try {
      ownerSendBroadcast(cleanText, broadcastBonus, 0);
      const resp = await fetch('/api/owner/broadcast', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          message: cleanText,
          bonusCoins: broadcastBonus,
        }),
      });
      const json = (await resp.json().catch(() => null)) as {
        ok?: boolean;
        botTokenConfigured?: boolean;
        sentCount?: number;
        failedCount?: number;
        totalTargets?: number;
        errorFa?: string;
      } | null;

      if (resp.ok && json?.ok) {
        if (json.botTokenConfigured) {
          addToast(
            '✅ پیام همگانی در پی‌وی تلگرام ارسال شد',
            `تحویل موفق: ${json.sentCount ?? 0} از ${json.totalTargets ?? 0} کاربر فعال${
              (json.failedCount ?? 0) > 0 ? ` (${json.failedCount} ناموفق/بلاک)` : ''
            }`,
            'levelup'
          );
        } else {
          addToast(
            'پیام درون‌بازی ثبت شد',
            'توکن بات تلگرام روی این محیط تنظیم نشده؛ ارسال به پی‌وی فقط روی سرور تولید فعال است.',
            'success'
          );
        }
        setBroadcastText('');
      } else {
        addToast(
          'خطا در ارسال تلگرامی',
          json?.errorFa || 'ارسال پیام به سرور با خطا مواجه شد.',
          'warning'
        );
      }
    } catch {
      addToast('خطای شبکه', 'ارتباط با سرور ارسال همگانی برقرار نشد.', 'warning');
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  const handleSaveDailyCodes = () => {
    const rawCombo = stockComboOverrideInput.trim();
    const parsedComboIds =
      !rawCombo || rawCombo.toUpperCase() === 'AUTO'
        ? []
        : rawCombo
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    const nextConfigPatch = {
      dailyMorseWord: morseInput.trim().toUpperCase() || 'AUTO',
      dailyYoutubeCode: youtubeCodeInput.trim().toUpperCase() || 'RATALPHA',
      dailyComboRoiPercent: Number(comboRoiInput) || 280,
      dailyStockComboOverrideIds: parsedComboIds,
    };
    updateBotOwnerConfig(nextConfigPatch);
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({
        botOwnerConfig: { ...config, ...nextConfigPatch },
      }),
    }).catch(() => {});
    addToast(
      'جدول زمانی و کدهای روزانه ذخیره شد',
      parsedComboIds.length > 0
        ? 'اولویت دستی پنل صاحب بات فعال شد.'
        : 'تغییر خودکار تقویم ۳۶۵ روزه راس ساعت 00:00 UTC (۰۴:۳۰ صبح افغانستان) فعال است.',
      'success'
    );
  };

  const handleAddSponsorQuest = () => {
    const created = createSponsorQuestItem({
      titleFa: questTitle,
      descFa: questDesc,
      handleOrUrl: questHandle,
      category: questCategory,
      verificationType: questVerification,
      timerDelaySeconds: questVerification === 'timer_delay' ? questTimerSeconds : undefined,
      rewardMode: questRewardMode,
      fixedCoinsReward: questFixedCoins,
      rewardMultiplier: questMultiplier,
      bonusKeys: 0,
      bonusTickets: 0,
      secretCode: questSecretCode,
      startDateIso: questStartDate,
      endDateIso: questEndDate,
      minLevelRequired: questMinLevel,
      maxCompletionsCap: questMaxCap,
      isPinnedVIP: questPinnedVIP,
    });
    if (!created) {
      addToast('اطلاعات ناقص است', 'عنوان ماموریت و آیدی/لینک هدف را وارد کنید.', 'warning');
      return;
    }
    if (!customSponsorQuests || customSponsorQuests.length === 0) {
      for (const item of [...INITIAL_SPONSOR_QUESTS].reverse()) {
        ownerAddSponsorQuest(item);
      }
    }
    ownerAddSponsorQuest(created);
    const updatedQuests = useGameStore.getState().customSponsorQuests || [];
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ sponsorQuests: updatedQuests }),
    }).catch(() => {});
    setQuestTitle('');
    setQuestDesc('');
    setQuestHandle('');
    setQuestSecretCode('');
    addToast(
      'ماموریت جدید منتشر شد',
      `ماموریت «${created.titleFa}» در لیست ماموریت‌های ربات قرار گرفت.`,
      'levelup'
    );
  };

  const handleOwnerQuickAddCommunity = async () => {
    const parsed = parseAndValidateTelegramChannelInput(newCommHandle);
    if (!parsed.isValid) {
      addToast('آیدی کانال نامعتبر است', parsed.errorFa || 'لطفاً آیدی معتبر وارد کنید.', 'warning');
      return;
    }
    setNewCommLoading(true);
    try {
      const slug = parsed.cleanHandle.replace(/^@/, '');
      const res = await fetch(`/api/telegram/channel-profile?handle=${encodeURIComponent(slug)}`);
      const data = await res.json();
      const title = data?.title || parsed.suggestedTitle || slug;
      const members = data?.subscribersCount || data?.membersCount || 1200;

      registerTelegramChannelCommunity({
        channelName: title,
        channelUsername: parsed.cleanHandle,
        channelUrl: parsed.channelUrl,
        avatarUrl: parsed.avatarUrl,
        descriptionFa: data?.description || 'جامعه رسمی تاییدشده توسط مدیریت بات',
        isFounderHidden: false,
        membersCount: members,
      });
      setNewCommHandle('');
      addToast('جامعه جدید ثبت شد', `کانال ${title} به لیست جوامع اضافه شد.`, 'levelup');
    } catch {
      registerTelegramChannelCommunity({
        channelName: parsed.suggestedTitle || parsed.cleanHandle.replace(/^@/, ''),
        channelUsername: parsed.cleanHandle,
        channelUrl: parsed.channelUrl,
        avatarUrl: parsed.avatarUrl,
        descriptionFa: 'جامعه رسمی تاییدشده توسط مدیریت بات',
        isFounderHidden: false,
        membersCount: 1000,
      });
      setNewCommHandle('');
      addToast('جامعه جدید ثبت شد', `کانال ${parsed.cleanHandle} اضافه شد.`, 'success');
    } finally {
      setNewCommLoading(false);
    }
  };

  const handleSaveBotSettings = () => {
    const nextPatch = {
      envOwnerHandle: envOwnerInput.trim() || DEFAULT_ENV_OWNER,
      botUsername: botUsernameInput.trim() || '@RatsRaceBot',
      officialChannelHandle: officialChannelInput.trim() || '@RatsRace_Channel',
      supportAdminHandle: supportAdminInput.trim() || '@RatsRace_Support',
      affiliatePartnerHandle: affiliatePartnerInput.trim() || '@RatsRace_Partner',
      tonTreasuryWallet: treasuryWalletInput.trim() || DEFAULT_BOT_OWNER_CONFIG.tonTreasuryWallet,
    };
    updateBotOwnerConfig(nextPatch);
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({
        botOwnerConfig: { ...config, ...nextPatch },
      }),
    }).catch(() => {});
    addToast(
      'تنظیمات آیدی‌های رسمی و خزانه ذخیره شد',
      'آیدی ربات، کانال، پشتیبانی و همکاری در کل بات بروزرسانی شد.',
      'success'
    );
  };

  // Allow password gate when opened via #OWNER if VITE_OWNER is server-only; otherwise enforce owner precheck
  const canOpenPasswordGate = !envOwnerRaw.trim() || isOwnerUser || isUnlocked;
  if (!canOpenPasswordGate) {
    return null;
  }

  // ===========================================================================
  // LAYER 2: SECURITY PASSWORD + NUMERIC TELEGRAM ID RE-VERIFICATION GATE
  // ===========================================================================
  if (!isUnlocked) {
    return (
      <div
        data-testid="bot-owner-password-gate"
        dir="rtl"
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 select-none"
      >
        <form
          onSubmit={handleUnlockWithPassword}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm rounded-[24px] bg-[#202B43] border border-white/15 p-5 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.85)] text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[13px] bg-[#2492FF]/20 border border-[#2492FF]/40 flex items-center justify-center text-xl">
                🔐
              </div>
              <div className="text-right">
                <h2 className="text-[16px] font-black text-white">احراز هویت صاحب کل بات</h2>
                <p className="text-[11px] font-bold text-[#8FA0BF] mt-0.5">
                  ورود رمز امنیتی + بررسی مجدد آیدی عددی
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-[10px] bg-[#2D3954] text-white/80 hover:text-white text-xs font-black"
            >
              ✕
            </button>
          </div>

          <div className="rounded-[14px] bg-[#172136] border border-white/[0.06] px-3.5 py-2.5 space-y-1 text-[11px] text-right">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#8FA0BF]">مرحله ۱:</span>
              <span className="font-black text-white">بررسی رمز عبور امنیتی مالک</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#8FA0BF]">مرحله ۲:</span>
              <span className="font-black text-amber-300">تطبیق مجدد آیدی عددی تلگرام شما</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="owner-sec-password"
              className="block text-[12px] font-bold text-[#DCE6F7] text-right"
            >
              رمز امنیتی پنل مدیریت را وارد کنید:
            </label>
            <div className="relative">
              <input
                id="owner-sec-password"
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                autoFocus
                data-testid="owner-password-input"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="••••••••"
                className="w-full h-11 rounded-[13px] bg-[#172136] border border-white/15 px-3.5 text-[14px] font-mono-num font-black text-white text-center tracking-wider focus:outline-none focus:border-[#2492FF]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#8FA0BF] hover:text-white"
              >
                {showPassword ? 'پنهان' : 'نمایش'}
              </button>
            </div>
            {passwordError && (
              <div
                data-testid="owner-password-error"
                className="text-[11.5px] font-extrabold text-red-400 text-right pt-0.5"
              >
                {passwordError}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={verifyingPassword || !passwordInput.trim()}
            data-testid="owner-password-submit-btn"
            className="w-full h-11 rounded-[13px] bg-[#2492FF] hover:bg-[#1E82E8] disabled:opacity-45 active:scale-[0.99] text-white font-black text-[13.5px] transition shadow-[0_6px_18px_rgba(36,146,255,0.35)]"
          >
            {verifyingPassword
              ? 'در حال بررسی رمز و آیدی عددی...'
              : 'بررسی رمز و تایید مجدد آیدی عددی 🔒'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      data-testid="bot-owner-panel-modal"
      dir="rtl"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-[93dvh] sm:h-[90dvh] rounded-t-[26px] sm:rounded-[26px] bg-[#202B43] border-t sm:border border-white/10 flex flex-col overflow-hidden shadow-[0_-16px_50px_rgba(0,0,0,0.85)] text-white"
      >
        {/* ===================================================================
            TOP HEADER BAR
           =================================================================== */}
        <div className="px-4 pt-3.5 pb-3 bg-[#1A2337] border-b border-white/[0.07] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-[12px] bg-[#2492FF]/20 border border-[#2492FF]/40 flex items-center justify-center text-lg shrink-0">
              👑
            </div>
            <div className="min-w-0 text-right">
              <h2 className="text-[15px] font-black text-white leading-tight truncate">
                پنل مدیریت کل صاحب بات
              </h2>
              <p className="text-[10px] font-bold text-emerald-400 mt-0.5 truncate">
                آیدی عددی: {telegramId} ✓ • ضریب: {config.globalMiningMultiplier || 1}x •{' '}
                {config.maintenanceMode ? '🛠 تعمیرات' : '🟢 آنلاین'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsUnlocked(false);
                setPasswordInput('');
              }}
              className="h-8 px-2.5 rounded-[10px] bg-[#172136] hover:bg-[#23314F] text-[#8FA0BF] hover:text-white text-[11px] font-bold transition"
            >
              🔒 قفل
            </button>
            <button
              type="button"
              data-testid="close-owner-panel-btn"
              onClick={onClose}
              aria-label="بستن پنل مدیریت"
              className="h-8 px-3 rounded-[10px] bg-[#2D3954] hover:bg-[#374666] text-white/90 text-[12px] font-bold transition"
            >
              بستن ✕
            </button>
          </div>
        </div>

        {/* ===================================================================
            5-TAB SEGMENTED NAVIGATION BAR
           =================================================================== */}
        <div className="px-3 pt-2 pb-1.5 bg-[#202B43] shrink-0">
          <div className="grid grid-cols-5 gap-1 p-1 rounded-[13px] bg-[#172136]">
            {(
              [
                { id: 'stats', label: 'آمار و کد هدیه' },
                { id: 'users', label: `اعضا (${managedUsers.length})` },
                { id: 'quests', label: 'تسک‌ساز (۱۶)' },
                { id: 'economy', label: 'اقتصاد و TON' },
                { id: 'status', label: 'جوامع و سرور' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`owner-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 rounded-[10px] text-[10.5px] font-extrabold transition truncate px-1 ${
                    active
                      ? 'bg-[#2492FF] text-white shadow-sm'
                      : 'text-[#8FA0BF] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ===================================================================
            SCROLLABLE CONTENT AREA
           =================================================================== */}
        <div className="flex-1 overflow-y-auto px-3.5 pb-6 pt-1.5 space-y-3">
          {/* =================================================================
              TAB 1: آمار، خروجی اسنپ‌شات، کد هدیه و پیام همگانی
             ================================================================= */}
          {activeTab === 'stats' && (
            <div data-testid="owner-section-stats" className="space-y-3">
              {/* 6 Comprehensive KPI Cards */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[14px] bg-[#2D3954] p-3">
                  <div className="text-[10.5px] font-bold text-[#8FA0BF]">کل کاربران ثبت‌نامی</div>
                  <div
                    dir="ltr"
                    className="text-[17px] font-black font-mono-num text-white mt-0.5 text-right"
                  >
                    {treasuryMetrics.totalUsers.toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-400 mt-0.5">
                    فعال روزانه (DAU): {treasuryMetrics.dailyActiveUsers.toLocaleString('en-US')}
                  </div>
                </div>

                <div className="rounded-[14px] bg-[#2D3954] p-3">
                  <div className="text-[10.5px] font-bold text-[#8FA0BF]">خزانه استارز تلگرام</div>
                  <div
                    dir="ltr"
                    className="text-[17px] font-black font-mono-num text-[#FFCA28] mt-0.5 text-right"
                  >
                    ⭐ {treasuryMetrics.totalStarsCollected.toLocaleString('en-US')}
                  </div>
                  <div dir="ltr" className="text-[10px] font-bold text-[#8FA0BF] mt-0.5 text-right">
                    ≈ ${treasuryMetrics.estimatedRevenueUsd.toLocaleString('en-US')} ({treasuryMetrics.estimatedRevenueTon} TON)
                  </div>
                </div>

                <div className="rounded-[14px] bg-[#2D3954] p-3">
                  <div className="text-[10.5px] font-bold text-[#8FA0BF]">کیف‌پول‌های TON متصل</div>
                  <div
                    dir="ltr"
                    className="text-[16px] font-black font-mono-num text-[#38BDF8] mt-0.5 text-right"
                  >
                    {treasuryMetrics.connectedWallets.toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-[#8FA0BF] mt-0.5">
                    آنلاین هم‌زمان: {treasuryMetrics.onlineConcurrentUsers.toLocaleString('en-US')} نفر
                  </div>
                </div>

                <div className="rounded-[14px] bg-[#2D3954] p-3">
                  <div className="text-[10.5px] font-bold text-[#8FA0BF]">وضعیت امنیت و اعضا</div>
                  <div className="text-[15px] font-black text-amber-300 mt-0.5">
                    {userSummaryCounts.restrictedOrBanned} محدود/مسدود
                  </div>
                  <div className="text-[10px] font-bold text-emerald-300 mt-0.5">
                    پرمیوم تلگرام: {treasuryMetrics.premiumTelegramUsers.toLocaleString('en-US')} نفر
                  </div>
                </div>
              </div>

              {/* Level 1..10 Player Distribution Telemetry */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">
                    📊 توزیع کاربران در ۱۰ سطح بازی (اقتصاد ۱ ساله)
                  </span>
                  <span className="text-[10px] font-bold text-[#8FA0BF]">Level 1 تا Level 10</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  {[
                    { lvl: 'Lv.1-2', pct: '38%', label: 'تازه‌کار' },
                    { lvl: 'Lv.3-4', pct: '29%', label: 'کارآموز' },
                    { lvl: 'Lv.5-6', pct: '19%', label: 'فول‌تایم' },
                    { lvl: 'Lv.7-8', pct: '11%', label: 'نهنگ بازار' },
                    { lvl: 'Lv.9-10', pct: '3%', label: 'امپراتور' },
                  ].map((b) => (
                    <div key={b.lvl} className="rounded-[10px] bg-[#172136] p-2">
                      <div dir="ltr" className="text-[10px] font-black text-[#38BDF8] font-mono-num">
                        {b.lvl}
                      </div>
                      <div dir="ltr" className="text-[13px] font-black text-white font-mono-num my-0.5">
                        {b.pct}
                      </div>
                      <div className="text-[9px] font-bold text-[#8FA0BF] truncate">{b.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* =============================================================
                  SECRET OWNER-ONLY GRAM SNAPSHOT & 100% STARS REFUND ENGINE
                  (Strictly visible ONLY inside the password-protected Owner Panel)
                 ============================================================= */}
              <div
                data-testid="owner-gram-snapshot-engine"
                className="rounded-[16px] bg-[#2D3954] border border-amber-400/35 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-black text-[#FFE599]">
                      💎 موتور محرمانه اسنپ‌شات GRAM و بازپرداخت ۱۰۰٪ استارز
                    </div>
                    <div className="text-[10px] font-bold text-[#8FA0BF] mt-0.5">
                      قانون ۱: بازپرداخت ۱۰۰٪ استارز به GRAM + تقسیم مازاد بین کاربران فعال
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="owner-cloud-sync-btn"
                    disabled={cloudSyncLoading}
                    onClick={handleSyncFromFirestoreCloud}
                    className="px-2.5 py-1.5 rounded-[9px] bg-[#172136] hover:bg-[#1E2B45] border border-sky-400/35 text-sky-300 text-[10px] font-black shrink-0 transition"
                  >
                    {cloudSyncLoading ? 'در حال همگام‌سازی...' : '☁️ همگام‌سازی سرور'}
                  </button>
                </div>

                {/* Treasury & Rate Inputs */}
                <div className="grid grid-cols-3 gap-1.5 text-[10.5px]">
                  <div className="rounded-[10px] bg-[#172136] p-2">
                    <label className="block text-[#8FA0BF] font-bold mb-1">
                      درآمد کل فصل (TON)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="در پایان فصل وارد کنید"
                      dir="ltr"
                      data-testid="owner-snapshot-ton-pool-input"
                      value={snapshotTotalTonPool}
                      onChange={(e) => setSnapshotTotalTonPool(Math.max(0, Number(e.target.value)))}
                      className="w-full h-7 rounded bg-[#202B43] px-1.5 text-center font-mono-num font-black text-white text-[11.5px]"
                    />
                  </div>
                  <div className="rounded-[10px] bg-[#172136] p-2">
                    <label className="block text-[#8FA0BF] font-bold mb-1">نرخ TON ($)</label>
                    <input
                      type="number"
                      step="0.1"
                      dir="ltr"
                      value={snapshotTonPriceUsd}
                      onChange={(e) => setSnapshotTonPriceUsd(Math.max(0.1, Number(e.target.value)))}
                      className="w-full h-7 rounded bg-[#202B43] px-1.5 text-center font-mono-num font-black text-[#38BDF8] text-[11.5px]"
                    />
                  </div>
                  <div className="rounded-[10px] bg-[#172136] p-2">
                    <label className="block text-[#8FA0BF] font-bold mb-1">نرخ روز GRAM ($)</label>
                    <input
                      type="number"
                      step="0.0005"
                      dir="ltr"
                      data-testid="owner-snapshot-gram-price-input"
                      value={snapshotGramPriceUsd}
                      onChange={(e) =>
                        setSnapshotGramPriceUsd(Math.max(0.0001, Number(e.target.value)))
                      }
                      className="w-full h-7 rounded bg-[#202B43] px-1.5 text-center font-mono-num font-black text-amber-300 text-[11.5px]"
                    />
                  </div>
                </div>

                {/* 2-Step Allocation Pool Summary */}
                <div className="rounded-[12px] bg-[#172136] p-2.5 space-y-2 text-[10.5px]">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-1.5">
                    <span className="font-bold text-[#DCE6F7]">
                      ۱. بازپرداخت ۱۰۰٪ استارز خرج‌شده ({gramSnapshotSummary.totalStarsSpentAcrossUsers.toLocaleString('en-US')} ⭐):
                    </span>
                    <span dir="ltr" className="font-mono-num font-black text-amber-300">
                      {gramSnapshotSummary.guaranteedRefundPoolGram.toLocaleString('en-US')} GRAM (${gramSnapshotSummary.guaranteedRefundPoolUsd.toLocaleString('en-US')})
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-1.5">
                    <span className="font-bold text-[#DCE6F7]">
                      ۲. استخر مازاد فعالیت (۳۶۵ روز، لول، PPH، دوستان):
                    </span>
                    <span dir="ltr" className="font-mono-num font-black text-emerald-400">
                      {gramSnapshotSummary.surplusActivityPoolGram.toLocaleString('en-US')} GRAM ({gramSnapshotSummary.surplusActivityPoolTon.toLocaleString('en-US')} TON)
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-1.5">
                    <span className="font-bold text-[#DCE6F7]">
                      ۳. استخر پاداش سازندگان جوامع (۲٪ مازاد):
                    </span>
                    <span dir="ltr" className="font-mono-num font-black text-sky-300">
                      {gramSnapshotSummary.communityFoundersBonusPoolGram.toLocaleString('en-US')} GRAM
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">
                      ۴. برگشت سهم غیرواجدین شرایط/متقلبان به خزانه شما ({gramSnapshotSummary.ineligibleUsersCount} نفر):
                    </span>
                    <span dir="ltr" className="font-mono-num font-black text-rose-300">
                      {gramSnapshotSummary.ineligibleReturnedToTreasuryGram.toLocaleString('en-US')} GRAM (${gramSnapshotSummary.ineligibleReturnedToTreasuryUsd.toLocaleString('en-US')})
                    </span>
                  </div>
                </div>

                {/* Final-Days Rules Switches */}
                <div className="grid grid-cols-2 gap-1.5 text-[10.5px]">
                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">رونمایی شروط روز آخر در اپ</span>
                    <input
                      type="checkbox"
                      data-testid="owner-reveal-final-rules-checkbox"
                      checked={Boolean(config.revealFinalEligibilityRules)}
                      onChange={(e) =>
                        updateBotOwnerConfig({ revealFinalEligibilityRules: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>
                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">فیلتر سخت‌گیرانه اسنپ‌شات</span>
                    <input
                      type="checkbox"
                      checked={strictSnapshotEligibility}
                      onChange={(e) => setStrictSnapshotEligibility(e.target.checked)}
                      className="w-4 h-4 accent-amber-400"
                    />
                  </label>
                </div>

                {/* Per-User Secret GRAM Allocation Preview */}
                <div className="space-y-1.5 max-h-[185px] overflow-y-auto pr-0.5">
                  {gramSnapshotSummary.allocations.slice(0, 6).map((row) => (
                    <div
                      key={row.telegramId}
                      className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between gap-2 text-[10.5px]"
                    >
                      <div className="min-w-0 text-right">
                        <div className="font-black text-white truncate">
                          {row.displayName}{' '}
                          <span dir="ltr" className="text-[#38BDF8] font-mono-num">
                            ({row.daysInBot}d)
                          </span>
                        </div>
                        <div className="text-[9.5px] text-[#8FA0BF] mt-0.5">
                          {row.isEligible ? (
                            <>
                              بازپرداخت استارز:{' '}
                              <span dir="ltr" className="text-amber-300 font-mono-num">
                                {row.guaranteedStarsRefundGram.toLocaleString('en-US')} GRAM
                              </span>{' '}
                              + مازاد فعالیت:{' '}
                              <span dir="ltr" className="text-emerald-400 font-mono-num">
                                {row.surplusActivityShareGram.toLocaleString('en-US')} GRAM
                              </span>
                            </>
                          ) : (
                            <span className="text-rose-400 font-bold">
                              حذف از اسنپ‌شات: {row.ineligibleReasonFa}
                            </span>
                          )}
                        </div>
                      </div>

                      <div dir="ltr" className="text-right shrink-0">
                        <div className="font-mono-num font-black text-[#FFE599] text-[11.5px]">
                          {row.totalAllocatedGram.toLocaleString('en-US')} GRAM
                        </div>
                        <div className="font-mono-num text-[9.5px] text-[#8FA0BF]">
                          ≈ ${row.totalAllocatedUsdValue.toLocaleString('en-US')} ({row.totalAllocatedTonEquivalent} TON)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="owner-export-csv-btn"
                    onClick={() => handleExportUsersSnapshot('csv')}
                    className="h-9 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] border border-white/10 text-[#38BDF8] font-black text-[11.5px] transition"
                  >
                    📄 ۱. دانلود فایل اکسل (CSV)
                  </button>
                  <button
                    type="button"
                    data-testid="owner-export-json-btn"
                    onClick={() => handleExportUsersSnapshot('json')}
                    className="h-9 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] border border-white/10 text-amber-300 font-black text-[11.5px] transition"
                  >
                    🗂 دانلود فایل کامل (JSON)
                  </button>
                </div>

                {/* Step 2: Owner Final Approval Button (Reveals exact winning amount on each user's screen) */}
                <div className="rounded-[12px] bg-[#172136] border border-emerald-400/35 p-2.5 space-y-2">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-bold text-[#DCE6F7]">
                      وضعیت نمایش نتایج به کاربران:
                    </span>
                    <span
                      className={`font-black ${
                        config.snapshotApprovedByOwner && config.airdropPhase === 'claim'
                          ? 'text-emerald-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {config.snapshotApprovedByOwner && config.airdropPhase === 'claim'
                        ? '✅ تایید شده (مبلغ برنده به کاربران نمایش داده می‌شود)'
                        : '⏳ در انتظار تایید شما (نمایش «در حال محاسبه» به کاربران)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="owner-approve-snapshot-publish-btn"
                    onClick={handleApproveAndPublishSnapshotToAllUsers}
                    className="w-full h-10 rounded-[10px] bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11.5px] transition shadow-md"
                  >
                    ✅ ۲. تایید نهایی لیست اکسل و نمایش مبلغ برنده به کاربران
                  </button>
                  <div className="text-[9.5px] font-bold text-[#8FA0BF] leading-relaxed">
                    با زدن این دکمه، پیام «در حال محاسبه...» برای کاربران به مبلغ دقیق برنده شده آن‌ها تغییر می‌کند و شما می‌توانید طبق فایل اکسل شخصاً برای هر نفر واریز کنید.
                  </div>
                </div>
              </div>

              {/* =============================================================
                  HYPE ZONE VIDEO SUBMISSIONS MANUAL APPROVAL QUEUE (Law 4)
                 ============================================================= */}
              <div
                data-testid="owner-hype-moderation-card"
                className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    🎬 تایید ویدیوهای منطقه هیجان (کد اختصاصی کپشن)
                  </span>
                  <span className="text-[10.5px] font-bold text-amber-300">
                    {hypeSubmissions.filter((h) => h.status === 'pending').length} در انتظار بررسی
                  </span>
                </div>

                <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5">
                  {hypeSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      data-testid={`owner-hype-sub-${sub.id}`}
                      className="rounded-[11px] bg-[#172136] p-2.5 space-y-2 text-[11px] border border-white/[0.06]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 text-right">
                          <div dir="ltr" className="font-mono-num font-black text-[#38BDF8] truncate">
                            {sub.url}
                          </div>
                          <div className="text-[10px] text-[#8FA0BF] mt-0.5">
                            کاربر: <span dir="ltr">{sub.username || sub.telegramId || 'User'}</span> • کد کپشن:{' '}
                            <span dir="ltr" className="font-mono text-amber-300 font-black">
                              {sub.verificationCode}
                            </span>{' '}
                            • {sub.tierLabelFa}
                          </div>
                        </div>
                        <span
                          dir="ltr"
                          className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-black font-mono-num text-[10.5px] shrink-0"
                        >
                          +{sub.rewardDisplay}
                        </span>
                      </div>

                      {sub.status === 'pending' ? (
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            data-testid={`owner-approve-hype-${sub.id}`}
                            onClick={() => handleModerateHypeSubmission(sub.id, 'approved')}
                            className="py-1.5 rounded-[8px] bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10.5px] transition"
                          >
                            ✅ تایید کد و واریز پاداش
                          </button>
                          <button
                            type="button"
                            data-testid={`owner-reject-hype-${sub.id}`}
                            onClick={() => handleModerateHypeSubmission(sub.id, 'rejected')}
                            className="py-1.5 rounded-[8px] bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-black text-[10.5px] transition"
                          >
                            ❌ رد لینک فیک
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`text-[10px] font-black ${
                            sub.status === 'approved' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {sub.status === 'approved'
                            ? '✓ تایید شده توسط مدیر و پاداش واریز گردید'
                            : '✕ رد شده توسط مدیر'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Promo / Gift Code Generator Studio */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    🎁 ساخت کد هدیه / پروموکد سکه برای کانال
                  </span>
                  <span className="text-[10.5px] font-bold text-[#FFCA28]">
                    {promoCodes.length} کد ثبت‌شده
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-promo-code-input"
                    value={newPromoCodeStr}
                    onChange={(e) => setNewPromoCodeStr(e.target.value.toUpperCase())}
                    placeholder="کد (مثلاً VIP88)"
                    className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-black text-white text-center"
                  />
                  <select
                    dir="ltr"
                    value={newPromoRewardCoins}
                    onChange={(e) => setNewPromoRewardCoins(Number(e.target.value))}
                    className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2 text-[11px] font-mono-num font-black text-[#FFCA28]"
                  >
                    <option value={100000}>+100K سکه</option>
                    <option value={500000}>+500K سکه</option>
                    <option value={1000000}>+1M سکه</option>
                    <option value={5000000}>+5M سکه</option>
                    <option value={25000000}>+25M سکه</option>
                  </select>
                  <select
                    dir="ltr"
                    value={newPromoMaxUses}
                    onChange={(e) => setNewPromoMaxUses(Number(e.target.value))}
                    className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2 text-[11px] font-mono-num font-bold text-white"
                  >
                    <option value={100}>100 نفر</option>
                    <option value={500}>500 نفر</option>
                    <option value={1000}>1,000 نفر</option>
                    <option value={5000}>5,000 نفر</option>
                  </select>
                </div>

                <button
                  type="button"
                  data-testid="owner-create-promo-btn"
                  onClick={handleCreatePromoCode}
                  className="w-full h-9 rounded-[10px] bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[12px] transition"
                >
                  + ایجاد کد هدیه جدید
                </button>

                {promoCodes.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {promoCodes.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-[10px] bg-[#172136] px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span dir="ltr" className="font-mono-num font-black text-[#FFCA28]">
                            {p.code}
                          </span>
                          <span dir="ltr" className="font-mono-num font-bold text-emerald-400">
                            +{formatXEmpireNumber(p.rewardCoins)}
                          </span>
                          <span dir="ltr" className="font-mono-num text-[#8FA0BF] text-[10px]">
                            ({p.usedCount}/{p.maxUses})
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTogglePromoCode(p.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              p.isActive
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-600/30 text-slate-400'
                            }`}
                          >
                            {p.isActive ? 'فعال' : 'متوقف'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePromoCode(p.id)}
                            className="px-2 py-0.5 rounded bg-red-500/20 text-red-300 text-[10px] font-bold"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Global Broadcast Card (Pure Coin Bonus) */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-white">
                  📢 ارسال اطلاعیه و هدیه همگانی به کاربران
                </div>

                <input
                  type="text"
                  data-testid="owner-broadcast-input"
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="مثال: رویداد ۲ برابری سکه و ماموریت جدید فعال شد!"
                  className="w-full h-10 rounded-[11px] bg-[#172136] border border-white/10 px-3 text-[12px] font-bold text-white placeholder-[#8FA0BF] focus:outline-none focus:border-[#2492FF]"
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#8FA0BF] shrink-0">هدیه سکه همگانی:</span>
                  <div className="grid grid-cols-4 gap-1 flex-1">
                    {[0, 250_000, 1_000_000, 10_000_000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setBroadcastBonus(amt)}
                        className={`py-1.5 rounded-[9px] text-[10.5px] font-extrabold font-mono-num transition ${
                          broadcastBonus === amt
                            ? 'bg-[#2492FF] text-white'
                            : 'bg-[#172136] text-[#8FA0BF]'
                        }`}
                      >
                        {amt === 0 ? 'بدون سکه' : `+${formatXEmpireNumber(amt)}`}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="owner-send-broadcast-btn"
                  disabled={isSendingBroadcast}
                  onClick={() => void handleSendBroadcast()}
                  className="w-full h-10 rounded-[11px] bg-[#2492FF] hover:bg-[#1E82E8] disabled:opacity-60 active:scale-[0.99] text-white font-black text-[12.5px] transition"
                >
                  {isSendingBroadcast
                    ? 'در حال ارسال واقعی به پی‌وی کاربران تلگرام...'
                    : 'ارسال پیام همگانی به پی‌وی تلگرام کاربران بات'}
                </button>

                {ownerBroadcastHistory && ownerBroadcastHistory.length > 0 && (
                  <div className="pt-1 space-y-1.5">
                    <div className="text-[10.5px] font-bold text-[#8FA0BF]">آخرین پیام‌های ارسال‌شده:</div>
                    {ownerBroadcastHistory.slice(0, 2).map((bc) => (
                      <div
                        key={bc.id}
                        className="rounded-[10px] bg-[#172136] px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="font-bold text-white truncate">{bc.message}</span>
                        <span className="text-[10px] font-bold text-emerald-400 shrink-0">
                          {bc.sentAtIso}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 2: مدیریت اعضا، محدودسازی / رفع محدودیت و ضدتقلب
             ================================================================= */}
          {activeTab === 'users' && (
            <div data-testid="owner-section-users" className="space-y-3">
              {/* 1. Direct Action by Numeric Telegram ID (محدود کردن / رفع محدودیت / شارژ با آیدی عددی) */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5 border border-[#2492FF]/30">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    🎯 اعمال مستقیم روی آیدی عددی کاربر (محدود / رفع محدودیت / شارژ)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-direct-user-id-input"
                    value={directTargetTelegramId}
                    onChange={(e) => setDirectTargetTelegramId(e.target.value)}
                    placeholder="آیدی عددی (مثلاً 739104826)"
                    className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-black text-white placeholder-[#8FA0BF]"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={directTargetUsername}
                    onChange={(e) => setDirectTargetUsername(e.target.value)}
                    placeholder="@Username (اختیاری)"
                    className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-[#38BDF8] placeholder-[#8FA0BF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={directReasonInput}
                    onChange={(e) => setDirectReasonInput(e.target.value)}
                    placeholder="دلیل محدودیت (مثلاً اتوکلیکر / فیک رفرال)"
                    className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11px] font-bold text-white placeholder-[#8FA0BF]"
                  />
                  <select
                    dir="ltr"
                    value={directCoinsDelta}
                    onChange={(e) => setDirectCoinsDelta(Number(e.target.value))}
                    className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2 text-[11px] font-mono-num font-black text-[#FFCA28]"
                  >
                    <option value={500000}>+500,000 سکه</option>
                    <option value={1000000}>+1,000,000 سکه</option>
                    <option value={10000000}>+10,000,000 سکه</option>
                    <option value={100000000}>+100,000,000 سکه</option>
                  </select>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    data-testid="owner-direct-restrict-btn"
                    onClick={() => handleDirectNumericIdAction('restrict')}
                    className="py-2 rounded-[9px] bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-black text-[10.5px] transition"
                  >
                    🟡 محدود کردن
                  </button>
                  <button
                    type="button"
                    data-testid="owner-direct-ban-btn"
                    onClick={() => handleDirectNumericIdAction('ban')}
                    className="py-2 rounded-[9px] bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-red-300 font-black text-[10.5px] transition"
                  >
                    🔴 مسدود (Ban)
                  </button>
                  <button
                    type="button"
                    data-testid="owner-direct-unban-btn"
                    onClick={() => handleDirectNumericIdAction('unban')}
                    className="py-2 rounded-[9px] bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-black text-[10.5px] transition"
                  >
                    🟢 رفع محدودیت
                  </button>
                  <button
                    type="button"
                    data-testid="owner-direct-gift-btn"
                    onClick={() => handleDirectNumericIdAction('gift_coins')}
                    className="py-2 rounded-[9px] bg-[#2492FF]/25 hover:bg-[#2492FF]/40 border border-[#2492FF]/50 text-[#38BDF8] font-black text-[10.5px] transition"
                  >
                    💰 شارژ سکه
                  </button>
                </div>
              </div>

              {/* 2. Anti-Cheat Shield & Auto-Sweep Controls */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    🛡️ سپر هوشمند ضدتقلب (Anti-Cheat & Sybil)
                  </span>
                  <span className="text-[10.5px] font-bold text-rose-400">
                    {userSummaryCounts.highRisk} اکانت مشکوک
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">مسدودسازی خودکار اتوکلیکر</span>
                    <input
                      type="checkbox"
                      checked={config.antiCheatAutoBanEnabled !== false}
                      onChange={(e) =>
                        updateBotOwnerConfig({ antiCheatAutoBanEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>
                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">قفل مولتی‌اکانت هم‌آی‌پی</span>
                    <input
                      type="checkbox"
                      checked={config.blockMultiAccountIp !== false}
                      onChange={(e) =>
                        updateBotOwnerConfig({ blockMultiAccountIp: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  data-testid="owner-sweep-cheaters-btn"
                  onClick={handleBulkSweepHighRiskCheaters}
                  className="w-full h-9 rounded-[10px] bg-rose-600/85 hover:bg-rose-600 text-white font-black text-[11.5px] transition"
                >
                  🧹 محدودسازی خودکار تمام اکانت‌های متقلب (ریسک بالای ۸۵٪)
                </button>
              </div>

              {/* 3. Search & Filter Bar for Members Directory */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    👥 لیست اعضا و پنل کنترل حساب ({filteredManagedUsers.length} نفر)
                  </span>
                </div>

                <input
                  type="text"
                  data-testid="owner-user-search-input"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="جستجو با آیدی عددی، @username، نام یا آدرس کیف‌پول TON..."
                  className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-3 text-[11.5px] font-bold text-white placeholder-[#8FA0BF] focus:outline-none focus:border-[#2492FF]"
                />

                {/* 5 Filter Pills */}
                <div className="grid grid-cols-5 gap-1">
                  {(
                    [
                      { id: 'all', label: 'همه' },
                      { id: 'restricted_banned', label: 'محدود/بن 🚫' },
                      { id: 'suspicious', label: 'مشکوک ⚠️' },
                      { id: 'whales_vip', label: 'نهنگ/سفیر 🐳' },
                      { id: 'active', label: 'فعال 🟢' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      data-testid={`owner-user-filter-${f.id}`}
                      onClick={() => setUserFilter(f.id)}
                      className={`py-1.5 rounded-[8px] text-[10px] font-extrabold truncate px-1 transition ${
                        userFilter === f.id
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#172136] text-[#8FA0BF] hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Members List */}
                <div className="space-y-2 pt-1">
                  {filteredManagedUsers.map((usr) => {
                    const isExpanded = expandedUserId === usr.id;
                    const statusBadge =
                      usr.status === 'banned'
                        ? { text: 'مسدود کامل 🔴', cls: 'bg-red-500/20 text-red-300 border-red-400/35' }
                        : usr.status === 'restricted'
                          ? { text: 'محدودشده 🟡', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/35' }
                          : usr.status === 'vip_ambassador'
                            ? { text: 'سفیر VIP ⭐', cls: 'bg-sky-500/20 text-sky-300 border-sky-400/35' }
                            : { text: 'فعال 🟢', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35' };

                    return (
                      <div
                        key={usr.id}
                        data-testid={`owner-managed-user-${usr.telegramId}`}
                        className={`rounded-[13px] bg-[#172136] p-3 space-y-2 border transition ${
                          usr.status === 'banned'
                            ? 'border-red-500/40'
                            : usr.status === 'restricted'
                              ? 'border-amber-500/40'
                              : usr.antiCheatRiskScore >= 75
                                ? 'border-rose-500/35'
                                : 'border-white/[0.06]'
                        }`}
                      >
                        {/* Top Summary Row */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 text-right">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[12.5px] font-black text-white truncate">
                                {usr.displayName}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[9.5px] font-black ${statusBadge.cls}`}
                              >
                                {statusBadge.text}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 mt-1 text-[10.5px] font-bold text-[#8FA0BF] flex-wrap">
                              <span dir="ltr" className="font-mono-num text-[#38BDF8]">
                                {usr.username}
                              </span>
                              <span>•</span>
                              <span dir="ltr" className="font-mono-num text-amber-300">
                                ID: {usr.telegramId}
                              </span>
                              <span>•</span>
                              <span dir="ltr" className="font-mono-num text-white">
                                Lv.{usr.level}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setExpandedUserId(isExpanded ? null : usr.id)}
                            className="px-2.5 py-1 rounded-[8px] bg-[#2D3954] hover:bg-[#384768] text-[10.5px] font-bold text-white shrink-0 transition"
                          >
                            {isExpanded ? 'بستن ▲' : 'مدیریت ▼'}
                          </button>
                        </div>

                        {/* Metrics Strip */}
                        <div className="grid grid-cols-4 gap-1 text-center bg-[#202B43] rounded-[9px] p-1.5 text-[10px]">
                          <div>
                            <div className="text-[#8FA0BF]">موجودی سکه</div>
                            <div dir="ltr" className="font-mono-num font-black text-[#FFCA28]">
                              {formatXEmpireNumber(usr.balanceCoins)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[#8FA0BF]">سود ساعتی</div>
                            <div dir="ltr" className="font-mono-num font-black text-emerald-400">
                              +{formatXEmpireNumber(usr.profitPerHour)}/h
                            </div>
                          </div>
                          <div>
                            <div className="text-[#8FA0BF]">رفرال / استارز</div>
                            <div dir="ltr" className="font-mono-num font-black text-white">
                              {usr.referralsCount} • ⭐{usr.starsSpent}
                            </div>
                          </div>
                          <div>
                            <div className="text-[#8FA0BF]">ریسک تقلب</div>
                            <div
                              dir="ltr"
                              className={`font-mono-num font-black ${
                                usr.antiCheatRiskScore >= 70
                                  ? 'text-red-400'
                                  : usr.antiCheatRiskScore >= 30
                                    ? 'text-amber-300'
                                    : 'text-emerald-400'
                              }`}
                            >
                              {usr.antiCheatRiskScore}% ({usr.maxTapsPerSecondObserved}/s)
                            </div>
                          </div>
                        </div>

                        {usr.restrictionReasonFa && (
                          <div className="rounded-[8px] bg-red-500/10 border border-red-500/25 px-2.5 py-1.5 text-[10.5px] font-bold text-red-300">
                            ⚠️ علت محدودیت: {usr.restrictionReasonFa}{' '}
                            {usr.restrictedUntilIso ? `(${usr.restrictedUntilIso})` : ''}
                          </div>
                        )}

                        {/* Quick Restrict / Ban / Unban Buttons Always Visible */}
                        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                          {usr.status === 'restricted' || usr.status === 'banned' ? (
                            <button
                              type="button"
                              data-testid={`owner-unban-btn-${usr.telegramId}`}
                              onClick={() => handleUpdateUserStatus(usr.id, 'active')}
                              className="col-span-2 py-1.5 rounded-[8px] bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] transition"
                            >
                              🟢 رفع محدودیت کامل (Unban / Activate)
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                data-testid={`owner-restrict-btn-${usr.telegramId}`}
                                onClick={() =>
                                  handleUpdateUserStatus(
                                    usr.id,
                                    'restricted',
                                    'محدودشده از ایردراپ و لیدربورد توسط صاحب بات'
                                  )
                                }
                                className="py-1.5 rounded-[8px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-extrabold text-[10.5px] transition"
                              >
                                🟡 محدود کردن
                              </button>
                              <button
                                type="button"
                                data-testid={`owner-ban-btn-${usr.telegramId}`}
                                onClick={() =>
                                  handleUpdateUserStatus(
                                    usr.id,
                                    'banned',
                                    'مسدود دائمی توسط صاحب بات'
                                  )
                                }
                                className="py-1.5 rounded-[8px] bg-red-500/20 hover:bg-red-500/30 text-red-300 font-extrabold text-[10.5px] transition"
                              >
                                🔴 مسدود کامل
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateUserStatus(
                                usr.id,
                                usr.status === 'vip_ambassador' ? 'active' : 'vip_ambassador'
                              )
                            }
                            className="py-1.5 rounded-[8px] bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-extrabold text-[10.5px] transition"
                          >
                            {usr.status === 'vip_ambassador' ? 'لغو سفیر' : '⭐ سفیر VIP'}
                          </button>
                        </div>

                        {/* Expanded Deep Account Control Drawer */}
                        {isExpanded && (
                          <div className="pt-2 border-t border-white/10 space-y-2 text-[10.5px]">
                            <div className="flex items-center justify-between text-[#8FA0BF]">
                              <span>کیف‌پول TON:</span>
                              <span dir="ltr" className="font-mono-num text-white">
                                {usr.walletAddress || 'متصل نیست'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[#8FA0BF]">
                              <span>تاریخ عضویت / آخرین فعالیت:</span>
                              <span className="text-white">
                                {usr.joinedDateIso} • {usr.lastActiveLabelFa}
                              </span>
                            </div>

                            <div className="grid grid-cols-4 gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdjustUserBalanceAndLevel(usr.id, { addCoins: 5_000_000 })
                                }
                                className="py-1.5 rounded bg-[#202B43] hover:bg-[#2A3958] text-[#FFCA28] font-black font-mono-num"
                              >
                                +5M سکه
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdjustUserBalanceAndLevel(usr.id, { addPph: 100_000 })
                                }
                                className="py-1.5 rounded bg-[#202B43] hover:bg-[#2A3958] text-emerald-400 font-black font-mono-num"
                              >
                                +100K/h
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdjustUserBalanceAndLevel(usr.id, {
                                    setLevel: Math.min(10, usr.level + 1),
                                  })
                                }
                                className="py-1.5 rounded bg-[#202B43] hover:bg-[#2A3958] text-sky-300 font-black"
                              >
                                ارتقا به Lv.{Math.min(10, usr.level + 1)}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdjustUserBalanceAndLevel(usr.id, { wipeCoins: true })
                                }
                                className="py-1.5 rounded bg-red-500/20 hover:bg-red-500/30 text-red-300 font-black"
                              >
                                صفر کردن 🧹
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 3: تسک‌ساز پیشرفته (۱۶ نوع متنوع) + بانک ۳۶۵ روزه سوالات
             ================================================================= */}
          {activeTab === 'quests' && (
            <div data-testid="owner-section-quests" className="space-y-3">
              {/* 1. Advanced Multi-Platform Scheduled Quest Builder (16 Varieties) */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-3 border border-[#2492FF]/30">
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-black text-white">
                    🎯 ساخت تسک و ماموریت جدید (۱۶ تنوع کامل)
                  </span>
                  <span className="text-[10.5px] font-bold text-[#38BDF8]">پاداش سکه</span>
                </div>

                {/* Group Filter Tabs */}
                <div className="grid grid-cols-5 gap-1 p-1 rounded-[10px] bg-[#172136]">
                  {['همه', 'تلگرام', 'ویدیو و سوشال', 'وب۳ و صرافی', 'چالش داخل بازی'].map(
                    (grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setQuestGroupFilter(grp)}
                        className={`py-1 rounded-[7px] text-[9.5px] font-extrabold truncate px-1 transition ${
                          questGroupFilter === grp
                            ? 'bg-[#2D3954] text-white'
                            : 'text-[#8FA0BF] hover:text-white'
                        }`}
                      >
                        {grp}
                      </button>
                    )
                  )}
                </div>

                {/* Step A: 16 Task Types Grid */}
                <div>
                  <label className="block text-[10.5px] font-bold text-[#8FA0BF] mb-1.5">
                    ۱. نوع تسک را از بین ۱۶ مدل انتخاب کنید:
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 max-h-[168px] overflow-y-auto pr-0.5">
                    {filteredQuestCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        data-testid={`owner-quest-cat-${cat.id}`}
                        onClick={() => {
                          setQuestCategory(cat.id);
                          setQuestVerification(cat.defaultVerification);
                        }}
                        className={`py-2 px-2.5 rounded-[10px] text-[10.5px] font-extrabold text-right truncate transition ${
                          questCategory === cat.id
                            ? 'bg-[#2492FF] text-white shadow-sm'
                            : 'bg-[#172136] text-[#8FA0BF] hover:text-white'
                        }`}
                      >
                        {cat.shortLabelFa}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step B: Verification Mode Selector */}
                <div>
                  <label className="block text-[10.5px] font-bold text-[#8FA0BF] mb-1">
                    ۲. روش بررسی و تایید انجام تسک:
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'auto_redirect', label: 'هدایت خودکار ↗' },
                        { id: 'telegram_api_check', label: 'چک عضویت ربات 🤖' },
                        { id: 'secret_code', label: 'کد مخفی / سوال 🔐' },
                        { id: 'timer_delay', label: 'تایمر بازدید ⏱' },
                        { id: 'wallet_required', label: 'کیف‌پول TON 💎' },
                      ] as Array<{ id: QuestVerificationType; label: string }>
                    ).map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setQuestVerification(v.id)}
                        className={`py-1.5 px-1.5 rounded-[8px] text-[10px] font-extrabold truncate transition ${
                          questVerification === v.id
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#172136] text-[#8FA0BF] hover:text-white'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step C: Title, Link/Handle & Optional Secret Code / Timer */}
                <div className="space-y-2">
                  <input
                    type="text"
                    data-testid="owner-quest-title-input"
                    value={questTitle}
                    onChange={(e) => setQuestTitle(e.target.value)}
                    placeholder={`عنوان تسک: مثلاً ${selectedCategorySpec.labelFa}`}
                    className="w-full h-10 rounded-[11px] bg-[#172136] border border-white/10 px-3 text-[12px] font-bold text-white placeholder-[#8FA0BF] focus:outline-none focus:border-[#2492FF]"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="owner-quest-handle-input"
                      value={questHandle}
                      onChange={(e) => setQuestHandle(e.target.value)}
                      placeholder={selectedCategorySpec.placeholderHandle}
                      className="w-full h-10 rounded-[11px] bg-[#172136] border border-white/10 px-3 text-[11.5px] font-mono-num font-bold text-white placeholder-[#8FA0BF] focus:outline-none focus:border-[#2492FF]"
                    />

                    {questVerification === 'timer_delay' ? (
                      <select
                        dir="ltr"
                        value={questTimerSeconds}
                        onChange={(e) => setQuestTimerSeconds(Number(e.target.value))}
                        className="w-full h-10 rounded-[11px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-amber-300"
                      >
                        <option value={10}>⏱ ۱۰ ثانیه مکث</option>
                        <option value={15}>⏱ ۱۵ ثانیه مکث</option>
                        <option value={30}>⏱ ۳۰ ثانیه مکث</option>
                        <option value={60}>⏱ ۶۰ ثانیه مکث</option>
                      </select>
                    ) : (
                      <input
                        type="text"
                        dir="ltr"
                        value={questSecretCode}
                        onChange={(e) => setQuestSecretCode(e.target.value.toUpperCase())}
                        placeholder="کد مخفی (در صورت نیاز)"
                        className="w-full h-10 rounded-[11px] bg-[#172136] border border-white/10 px-3 text-[11.5px] font-mono-num font-bold text-[#FFCA28] placeholder-[#8FA0BF] focus:outline-none focus:border-[#2492FF]"
                      />
                    )}
                  </div>

                  <input
                    type="text"
                    value={questDesc}
                    onChange={(e) => setQuestDesc(e.target.value)}
                    placeholder="توضیح دلخواه تسک برای کاربر (اختیاری)"
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-3 text-[11.5px] font-medium text-white placeholder-[#8FA0BF] focus:outline-none focus:border-[#2492FF]"
                  />
                </div>

                {/* Step D: Pure Coin Reward Configuration */}
                <div className="rounded-[12px] bg-[#172136] p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-white">💰 تنظیم پاداش سکه تسک:</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setQuestRewardMode('fixed')}
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          questRewardMode === 'fixed'
                            ? 'bg-[#2492FF] text-white'
                            : 'bg-[#202B43] text-[#8FA0BF]'
                        }`}
                      >
                        سکه ثابت
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuestRewardMode('multiplier')}
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          questRewardMode === 'multiplier'
                            ? 'bg-[#2492FF] text-white'
                            : 'bg-[#202B43] text-[#8FA0BF]'
                        }`}
                      >
                        ضریب سود ساعتی (PPH)
                      </button>
                    </div>
                  </div>

                  {questRewardMode === 'fixed' ? (
                    <div className="space-y-1.5">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[100_000, 250_000, 500_000, 1_000_000].map((coins) => (
                          <button
                            key={coins}
                            type="button"
                            onClick={() => setQuestFixedCoins(coins)}
                            className={`py-1.5 rounded-[8px] text-[11px] font-black font-mono-num transition ${
                              questFixedCoins === coins
                                ? 'bg-emerald-500 text-white'
                                : 'bg-[#202B43] text-[#8FA0BF]'
                            }`}
                          >
                            +{formatXEmpireNumber(coins)}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-[#8FA0BF] shrink-0">
                          مقدار دلخواه:
                        </span>
                        <input
                          type="number"
                          dir="ltr"
                          value={questFixedCoins}
                          onChange={(e) => setQuestFixedCoins(Math.max(1000, Number(e.target.value)))}
                          className="flex-1 h-8 rounded-[8px] bg-[#202B43] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-black text-[#FFCA28] text-center"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-1.5">
                      {[0.5, 1.0, 2.0, 5.0].map((mult) => (
                        <button
                          key={mult}
                          type="button"
                          onClick={() => setQuestMultiplier(mult)}
                          className={`py-1.5 rounded-[8px] text-[11px] font-black font-mono-num transition ${
                            questMultiplier === mult
                              ? 'bg-emerald-500 text-white'
                              : 'bg-[#202B43] text-[#8FA0BF]'
                          }`}
                        >
                          {mult}x PPH
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Step E: Date Range Scheduling & Level / Cap Limits */}
                <div className="rounded-[12px] bg-[#172136] p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-white">
                      📅 بازه زمانی نمایش تسک:
                    </span>
                    <div className="flex items-center gap-1">
                      {[
                        { d: 1, label: '۲۴ ساعت' },
                        { d: 7, label: '۷ روز' },
                        { d: 30, label: '۳۰ روز' },
                      ].map((p) => (
                        <button
                          key={p.d}
                          type="button"
                          onClick={() => handleSetQuickDurationDays(p.d)}
                          className="px-2 py-0.5 rounded bg-[#2D3954] hover:bg-[#2492FF] text-[10px] font-bold text-white transition"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      dir="ltr"
                      data-testid="owner-quest-start-date"
                      value={questStartDate}
                      onChange={(e) => setQuestStartDate(e.target.value)}
                      className="w-full h-8 rounded-[8px] bg-[#202B43] border border-white/10 px-2 text-[11px] font-mono-num font-bold text-white"
                    />
                    <input
                      type="date"
                      dir="ltr"
                      data-testid="owner-quest-end-date"
                      value={questEndDate}
                      onChange={(e) => setQuestEndDate(e.target.value)}
                      className="w-full h-8 rounded-[8px] bg-[#202B43] border border-white/10 px-2 text-[11px] font-mono-num font-bold text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-[11px] bg-[#172136] px-3 py-2 flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-[#8FA0BF]">حداقل لول:</span>
                    <select
                      dir="ltr"
                      value={questMinLevel}
                      onChange={(e) => setQuestMinLevel(Number(e.target.value))}
                      className="bg-[#202B43] text-white text-[11px] font-black font-mono-num rounded px-2 py-1 border border-white/10"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
                        <option key={lvl} value={lvl}>
                          Lv.{lvl}+
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-[11px] bg-[#172136] px-3 py-2 flex items-center justify-between">
                    <span className="text-[10.5px] font-bold text-[#8FA0BF]">سقف ظرفیت:</span>
                    <select
                      dir="ltr"
                      value={questMaxCap}
                      onChange={(e) => setQuestMaxCap(Number(e.target.value))}
                      className="bg-[#202B43] text-white text-[11px] font-black font-mono-num rounded px-2 py-1 border border-white/10"
                    >
                      <option value={0}>نامحدود</option>
                      <option value={500}>500 نفر</option>
                      <option value={1000}>1,000 نفر</option>
                      <option value={5000}>5,000 نفر</option>
                      <option value={20000}>20,000 نفر</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center justify-between rounded-[11px] bg-[#172136] px-3 py-2 cursor-pointer">
                  <span className="text-[11px] font-bold text-amber-300">
                    ⭐ سنجاق در صدر لیست ماموریت‌ها
                  </span>
                  <input
                    type="checkbox"
                    checked={questPinnedVIP}
                    onChange={(e) => setQuestPinnedVIP(e.target.checked)}
                    className="w-4 h-4 accent-[#2492FF]"
                  />
                </label>

                <button
                  type="button"
                  data-testid="owner-add-quest-btn"
                  onClick={handleAddSponsorQuest}
                  className="w-full h-10 rounded-[11px] bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[12.5px] transition shadow-md"
                >
                  + انتشار تسک در صفحه ماموریت‌های ربات
                </button>
              </div>

              {/* 2. Active & Scheduled Sponsor Quests Management List */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    مدیریت تسک‌های منتشرشده ({effectiveSponsorQuests.length})
                  </span>
                  <button
                    type="button"
                    data-testid="owner-goto-quests-btn"
                    onClick={() => {
                      setTab('quests');
                      onClose();
                    }}
                    className="text-[11px] font-extrabold text-[#2492FF] hover:underline"
                  >
                    مشاهده در صفحه ماموریت‌ها ←
                  </button>
                </div>

                <div className="space-y-2">
                  {effectiveSponsorQuests.map((sq) => {
                    const status = getQuestScheduleStatus(sq);
                    const statusLabel =
                      status === 'active'
                        ? { text: 'فعال 🟢', cls: 'text-emerald-400' }
                        : status === 'scheduled'
                          ? { text: 'در انتظار شروع 🟡', cls: 'text-amber-300' }
                          : status === 'paused'
                            ? { text: 'متوقف ⏸', cls: 'text-slate-400' }
                            : { text: 'منقضی/تکمیل 🔴', cls: 'text-red-400' };

                    return (
                      <div
                        key={sq.id}
                        className="rounded-[12px] bg-[#172136] p-2.5 space-y-2 border border-white/[0.05]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 text-right">
                            <div className="text-[12px] font-black text-white truncate">
                              {sq.titleFa}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-[#8FA0BF] flex-wrap">
                              <span dir="ltr" className="text-[#38BDF8] font-mono-num">
                                {sq.handleOrUrl}
                              </span>
                              <span className={statusLabel.cls}>{statusLabel.text}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => ownerToggleSponsorQuestPin(sq.id)}
                              title="سنجاق"
                              className={`px-2 py-1 rounded-[7px] text-[10px] font-extrabold ${
                                sq.isPinnedVIP
                                  ? 'bg-amber-400 text-black'
                                  : 'bg-[#2D3954] text-[#8FA0BF]'
                              }`}
                            >
                              ⭐
                            </button>
                            <button
                              type="button"
                              onClick={() => ownerToggleSponsorQuestPause(sq.id)}
                              className="px-2 py-1 rounded-[7px] bg-[#2D3954] text-white text-[10px] font-extrabold"
                            >
                              {sq.isPaused ? 'ادامه' : 'توقف'}
                            </button>
                            <button
                              type="button"
                              onClick={() => ownerRemoveSponsorQuest(sq.id)}
                              className="px-2 py-1 rounded-[7px] bg-red-500/20 text-red-300 text-[10px] font-extrabold"
                            >
                              حذف
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[10px] font-bold text-[#8FA0BF] pt-1 border-t border-white/[0.05]">
                          <span dir="ltr" className="font-mono-num">
                            📅 {sq.startDateIso} → {sq.endDateIso}
                          </span>
                          <span dir="ltr" className="font-mono-num text-amber-300">
                            {sq.rewardMode === 'fixed'
                              ? `+${formatXEmpireNumber(sq.fixedCoinsReward)}`
                              : `${sq.rewardMultiplier}x PPH`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Pre-Scheduled 365-Day Master Calendar Answer Key (1 Jan - 31 Dec) */}
              <div
                data-testid="owner-365-calendar-browser"
                className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5 border border-[#FFCA28]/25"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-black text-white">
                    📅 بانک ۳۶۵ روزه سوالات و جواب‌ها (۱ ژانویه تا ۳۱ دسامبر)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCalMonth(todayCalendarEntry.month);
                      setSelectedCalDay(todayCalendarEntry.dayOfMonth);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-[#172136] text-[#FFCA28] text-[10px] font-black hover:bg-[#1E2B45] transition shrink-0"
                  >
                    امروز ({todayCalendarEntry.dateLabelFa})
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    data-testid="owner-cal-month-select"
                    value={selectedCalMonth}
                    onChange={(e) => {
                      const nextMonth = Number(e.target.value);
                      const mSpec = GREGORIAN_MONTHS.find((m) => m.monthNumber === nextMonth);
                      setSelectedCalMonth(nextMonth);
                      if (mSpec && selectedCalDay > mSpec.daysCount) {
                        setSelectedCalDay(mSpec.daysCount);
                      }
                    }}
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-black text-white"
                  >
                    {GREGORIAN_MONTHS.map((m) => (
                      <option key={m.monthNumber} value={m.monthNumber}>
                        {m.monthNumber}. {m.nameFa} ({m.nameEn})
                      </option>
                    ))}
                  </select>

                  <select
                    data-testid="owner-cal-day-select"
                    value={selectedCalDay}
                    onChange={(e) => setSelectedCalDay(Number(e.target.value))}
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-black text-[#FFCA28]"
                  >
                    {Array.from({ length: maxDaysInSelectedMonth }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        روز {d} ({GREGORIAN_MONTHS.find((m) => m.monthNumber === selectedCalMonth)?.nameFa})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-[12px] bg-[#172136] p-3 space-y-2 text-[11px] border border-white/[0.06]">
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/[0.07]">
                    <span className="font-black text-[#FFCA28]">
                      روز #{inspectedCalendarEntry.dayOfYear} سال — {inspectedCalendarEntry.dateLabelFa}
                    </span>
                    <span className="text-[10px] font-bold text-[#38BDF8] truncate">
                      {inspectedCalendarEntry.historicalTitleFa}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#8FA0BF] font-bold">۱) کد مورس روز:</span>
                    <span dir="ltr" className="font-mono-num font-black text-emerald-400">
                      {inspectedCalendarEntry.morse.word} ({inspectedCalendarEntry.morse.morse})
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.05]">
                    <span className="text-[#8FA0BF] font-bold">۲) جواب معمای روز:</span>
                    <span className="font-black text-amber-300">
                      {inspectedCalendarEntry.riddle.answerFa}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.05]">
                    <span className="text-[#8FA0BF] font-bold">۳) معمای تصویری چارت:</span>
                    <span
                      className={`font-black ${
                        inspectedCalendarEntry.visualChart.correctDirection === 'up'
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {inspectedCalendarEntry.visualChart.directionLabelFa} ({inspectedCalendarEntry.visualChart.pair})
                    </span>
                  </div>

                  <div className="pt-1 border-t border-white/[0.05] flex flex-col gap-0.5">
                    <span className="text-[#8FA0BF] font-bold">۴) ۳ صندوق بورس (کمبوی روز):</span>
                    <span className="text-[10.5px] font-black text-[#38BDF8]">
                      {inspectedCalendarEntry.stockExchange.comboCardTitlesFa.join(' • ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. Manual Override for Daily Codes */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="text-[12.5px] font-black text-white">
                  تنظیم دستی کد مورس، کد یوتیوب و سود بورس امروز
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                      کد مورس (AUTO=تقویم)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={morseInput}
                      onChange={(e) => setMorseInput(e.target.value.toUpperCase())}
                      className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2 text-[11.5px] font-mono-num font-black text-white text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                      کد ویدیوی یوتیوب
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="owner-youtube-code-input"
                      value={youtubeCodeInput}
                      onChange={(e) => setYoutubeCodeInput(e.target.value.toUpperCase())}
                      className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2 text-[11.5px] font-mono-num font-black text-[#FFCA28] text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                      سود کمبوی بورس (%)
                    </label>
                    <input
                      type="number"
                      dir="ltr"
                      value={comboRoiInput}
                      onChange={(e) => setComboRoiInput(Number(e.target.value))}
                      className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2 text-[11.5px] font-mono-num font-black text-emerald-400 text-center"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="owner-save-codes-btn"
                  onClick={handleSaveDailyCodes}
                  className="w-full h-9 rounded-[10px] bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[12px] transition"
                >
                  ذخیره کدهای روزانه
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 4: اقتصاد، ایردراپ بلاکچین تون و کنترل اکانت
             ================================================================= */}
          {activeTab === 'economy' && (
            <div data-testid="owner-section-economy" className="space-y-3">
              {/* Current Account Telemetry Bar */}
              <div className="rounded-[15px] bg-[#2D3954] p-3 flex items-center justify-between">
                <div>
                  <div className="text-[10.5px] font-bold text-[#8FA0BF]">موجودی فعلی اکانت شما</div>
                  <div dir="ltr" className="flex items-center gap-1.5 mt-0.5">
                    <GoldCoinIcon className="w-4 h-4" />
                    <span className="text-[15px] font-black font-mono-num text-white">
                      {Math.floor(balanceCheese).toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-[10.5px] font-bold text-[#8FA0BF]">لول و سود ساعتی</div>
                  <div dir="ltr" className="text-[13px] font-black font-mono-num text-emerald-400 mt-0.5">
                    Lv.{characterLevel} • +{formatXEmpireNumber(profitPerHour)}/h
                  </div>
                </div>
              </div>

              {/* Global Mining Event Multiplier Card */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    ⚡ رویداد ضریب سراسری سرعت استخراج بات
                  </span>
                  <span dir="ltr" className="text-[11px] font-black text-[#FFCA28] font-mono-num">
                    {config.globalMiningMultiplier || 1}x Speed
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {[
                    { mult: 1, label: '1x عادی' },
                    { mult: 2, label: '2x ویژه' },
                    { mult: 3, label: '3x طلایی' },
                    { mult: 5, label: '5x فستیوال' },
                    { mult: 10, label: '10x انفجاری' },
                  ].map((item) => (
                    <button
                      key={item.mult}
                      type="button"
                      onClick={() => {
                        updateBotOwnerConfig({ globalMiningMultiplier: item.mult });
                        addToast(
                          `ضریب سراسری ${item.mult}x فعال شد`,
                          'سرعت استخراج کل کاربران بات تغییر کرد.',
                          'levelup'
                        );
                      }}
                      className={`py-2 rounded-[9px] text-[10px] font-extrabold transition ${
                        (config.globalMiningMultiplier || 1) === item.mult
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#172136] text-[#8FA0BF] hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Airdrop Phase Control & Weight Sliders */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    💎 فاز ایردراپ بزرگ در بلاکچین تون (TON)
                  </span>
                  <span className="text-[10.5px] font-bold text-[#38BDF8]">
                    {config.airdropPhase === 'mining'
                      ? 'فاز استخراج فعال'
                      : config.airdropPhase === 'snapshot'
                        ? 'فاز اسنپ‌شات'
                        : 'فاز توزیع ایردراپ'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'mining', label: '۱. استخراج فعال' },
                      { id: 'snapshot', label: '۲. اسنپ‌شات (در حال محاسبه)' },
                      { id: 'claim', label: '۳. اعلام نتایج ایردراپ' },
                    ] as Array<{ id: AirdropPhase; label: string }>
                  ).map((phase) => (
                    <button
                      key={phase.id}
                      type="button"
                      data-testid={`owner-phase-${phase.id}`}
                      onClick={() => {
                        updateBotOwnerConfig({
                          airdropPhase: phase.id,
                          snapshotApprovedByOwner:
                            phase.id === 'claim' ? true : false,
                        });
                        if (phase.id !== 'mining') {
                          setTab('airdrop');
                        }
                        addToast('فاز ایردراپ تغییر کرد', `فاز فعلی: ${phase.label}`, 'success');
                      }}
                      className={`py-2 rounded-[10px] text-[10.5px] font-extrabold transition ${
                        config.airdropPhase === phase.id
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#172136] text-[#8FA0BF] hover:text-white'
                      }`}
                    >
                      {phase.label}
                    </button>
                  ))}
                </div>

                {/* Automatic Mining End Date & Instant Stop / Snapshot Trigger */}
                <div className="rounded-[12px] bg-[#172136] p-2.5 space-y-2 border border-white/[0.06]">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-black text-white">
                      ⏰ تاریخ پایان خودکار بازی و شروع اسنپ‌شات:
                    </span>
                    <span dir="ltr" className="text-[10px] font-mono-num font-bold text-amber-300">
                      {config.miningEndDateIso ? config.miningEndDateIso : 'بدون محدودیت زمانی'}
                    </span>
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type="date"
                      dir="ltr"
                      data-testid="owner-mining-end-date-input"
                      value={miningEndDateInput}
                      onChange={(e) => setMiningEndDateInput(e.target.value)}
                      className="flex-1 h-9 rounded-[9px] bg-[#202B43] border border-white/10 px-2.5 text-[11px] font-mono-num font-black text-white"
                    />
                    <button
                      type="button"
                      data-testid="owner-save-mining-end-date-btn"
                      onClick={() => {
                        updateBotOwnerConfig({ miningEndDateIso: miningEndDateInput.trim() });
                        addToast(
                          'تاریخ پایان خودکار ذخیره شد',
                          miningEndDateInput.trim()
                            ? `بازی در تاریخ ${miningEndDateInput.trim()} خودکار وارد فاز اسنپ‌شات می‌شود.`
                            : 'تایمر خودکار پایان بازی غیرفعال شد.',
                          'success'
                        );
                      }}
                      className="px-3 h-9 rounded-[9px] bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[11px] shrink-0 transition"
                    >
                      ذخیره تاریخ
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="owner-instant-stop-snapshot-btn"
                    onClick={() => {
                      updateBotOwnerConfig({
                        airdropPhase: 'snapshot',
                        snapshotApprovedByOwner: false,
                      });
                      setTab('airdrop');
                      addToast(
                        '🛑 بازی متوقف و فاز اسنپ‌شات فعال شد',
                        'همه تب‌ها برای کاربران بسته شد و صفحه ایردراپ در حالت «در حال محاسبه...» قرار گرفت.',
                        'warning'
                      );
                    }}
                    className="w-full h-9 rounded-[9px] bg-rose-600 hover:bg-rose-500 text-white font-black text-[11px] transition"
                  >
                    🛑 توقف فوری بازی و شروع اسنپ‌شات (بستن سایر تب‌ها)
                  </button>
                </div>

                <div className="rounded-[11px] bg-[#172136] p-2.5 space-y-1.5 text-[10.5px]">
                  <div className="font-bold text-amber-300">
                    فرمول تخصیص سهم ایردراپ بزرگ در بلاکچین تون:
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[#DCE6F7]">
                    <div className="flex justify-between bg-[#202B43] px-2 py-1 rounded">
                      <span>سود در ساعت (PPH):</span>
                      <strong className="text-emerald-400">45%</strong>
                    </div>
                    <div className="flex justify-between bg-[#202B43] px-2 py-1 rounded">
                      <span>سطح کاراکتر (۱ تا ۱۰):</span>
                      <strong className="text-emerald-400">25%</strong>
                    </div>
                    <div className="flex justify-between bg-[#202B43] px-2 py-1 rounded">
                      <span>دعوت دوستان فعال:</span>
                      <strong className="text-emerald-400">15%</strong>
                    </div>
                    <div className="flex justify-between bg-[#202B43] px-2 py-1 rounded">
                      <span>چالش‌های روزانه و کلکسیون:</span>
                      <strong className="text-emerald-400">15%</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Level Switcher 1..10 */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">تغییر سریع لول کاراکتر (۱ تا ۱۰)</span>
                  <span dir="ltr" className="text-[11px] font-black text-amber-300 font-mono-num">
                    Level {characterLevel} / 10
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      data-testid={`owner-set-level-${lvl}`}
                      onClick={() => {
                        ownerAdjustPlayerEconomy({ setLevel: lvl });
                        addToast(`لول ${lvl} فعال شد`, 'کاراکتر و سقف انرژی بروزرسانی شد.', 'levelup');
                      }}
                      className={`py-2 rounded-[10px] text-[12px] font-black font-mono-num transition ${
                        characterLevel === lvl
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#172136] text-[#8FA0BF] hover:text-white'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Coins & PPH Injection + Custom Coin Amount */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-white">
                  شارژ فوری سکه، سود ساعتی و ریست ۲۴ ساعته
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    data-testid="owner-add-1m-coins"
                    onClick={() => {
                      ownerAdjustPlayerEconomy({ addCheese: 1_000_000 });
                      addToast('+1,000,000 سکه اضافه شد', 'موجودی شما افزایش یافت.', 'success');
                    }}
                    className="py-2 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] text-[#FFCA28] font-black text-[11.5px] font-mono-num transition"
                  >
                    +1M سکه
                  </button>
                  <button
                    type="button"
                    data-testid="owner-add-50m-coins"
                    onClick={() => {
                      ownerAdjustPlayerEconomy({ addCheese: 50_000_000 });
                      addToast('+50,000,000 سکه اضافه شد', 'موجودی شما افزایش یافت.', 'success');
                    }}
                    className="py-2 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] text-[#FFCA28] font-black text-[11.5px] font-mono-num transition"
                  >
                    +50M سکه
                  </button>
                  <button
                    type="button"
                    data-testid="owner-add-1b-coins"
                    onClick={() => {
                      ownerAdjustPlayerEconomy({ addCheese: 1_000_000_000 });
                      addToast('+1,000,000,000 سکه اضافه شد', 'موجودی شما افزایش یافت.', 'levelup');
                    }}
                    className="py-2 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] text-[#FFCA28] font-black text-[11.5px] font-mono-num transition"
                  >
                    +1B سکه
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      ownerAdjustPlayerEconomy({ addPph: 50_000 });
                      addToast('+50K سود ساعتی اضافه شد', 'سرعت استخراج افزایش یافت.', 'success');
                    }}
                    className="py-2 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] text-emerald-400 font-black text-[11px] font-mono-num transition"
                  >
                    +50K/h سود
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      ownerAdjustPlayerEconomy({ addPph: 500_000 });
                      addToast('+500K سود ساعتی اضافه شد', 'سرعت استخراج افزایش یافت.', 'success');
                    }}
                    className="py-2 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] text-emerald-400 font-black text-[11px] font-mono-num transition"
                  >
                    +500K/h سود
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      ownerAdjustPlayerEconomy({ addPph: 5_000_000 });
                      addToast('+5M سود ساعتی اضافه شد', 'سرعت استخراج افزایش یافت.', 'levelup');
                    }}
                    className="py-2 rounded-[10px] bg-[#172136] hover:bg-[#1E2B45] text-emerald-400 font-black text-[11px] font-mono-num transition"
                  >
                    +5M/h سود
                  </button>
                </div>

                {/* Custom Coin Amount Input */}
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    dir="ltr"
                    value={customAdminCoinsInput}
                    onChange={(e) => setCustomAdminCoinsInput(Number(e.target.value))}
                    className="flex-1 h-9 rounded-[10px] bg-[#172136] border border-white/10 px-3 text-[12px] font-mono-num font-black text-white text-center"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      ownerAdjustPlayerEconomy({ addCheese: customAdminCoinsInput });
                      addToast(
                        `${customAdminCoinsInput >= 0 ? '+' : ''}${customAdminCoinsInput.toLocaleString('en-US')} سکه اعمال شد`,
                        'موجودی حساب بروزرسانی گردید.',
                        'success'
                      );
                    }}
                    className="h-9 px-3.5 rounded-[10px] bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11.5px] shrink-0"
                  >
                    اعمال مقدار دلخواه
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="owner-reset-daily-btn"
                  onClick={() => {
                    ownerResetDailyLimits();
                    addToast(
                      'محدودیت‌های ۲۴ ساعته ریست شد',
                      'معما، چارت، بورس، مورس، جعبه رایگان و انرژی شارژ شدند.',
                      'success'
                    );
                  }}
                  className="w-full h-10 rounded-[11px] bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[12px] transition"
                >
                  🔄 شارژ کامل انرژی و ریست تمام محدودیت‌های ۲۴ ساعته
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 5: جوامع، کلیدهای بخش‌های ربات و تنظیمات امنیتی سرور
             ================================================================= */}
          {activeTab === 'status' && (
            <div data-testid="owner-section-status" className="space-y-3">
              {/* 1. Module Feature Switches & Maintenance Mode */}
              {/* 1A. 8-Stage Bot PV Retention Notification Studio (15 Languages) */}
              <div
                data-testid="owner-retention-notifications-studio"
                className="rounded-[16px] bg-[#2D3954] border border-amber-400/30 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-black text-[#FFE599]">
                      🔔 سیستم هوشمند نوتیفیکیشن پی‌وی (۸ مرحله • ۱۵ زبان)
                    </div>
                    <div className="text-[10px] font-bold text-[#8FA0BF] mt-0.5">
                      ارسال خودکار به پی‌وی کاربران غیرفعال از پر شدن خزانه و روز ۱ تا روز ۳۰ به زبان خودشان
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-lg text-[10px] font-black shrink-0 ${
                      config.retentionNotificationsEnabled !== false
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-400/35'
                    }`}
                  >
                    {config.retentionNotificationsEnabled !== false ? 'فعال 🟢' : 'متوقف 🔴'}
                  </span>
                </div>

                {/* Live SQLite Retention Telemetry */}
                <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                  <div className="rounded-[10px] bg-[#172136] p-2">
                    <div className="text-[#8FA0BF] font-bold">قابل ارسال</div>
                    <div dir="ltr" className="text-[13px] font-black text-emerald-400 font-mono-num mt-0.5">
                      {(retentionServerStats?.eligibleReachableUsers ?? 0).toLocaleString('en-US')}
                    </div>
                  </div>
                  <div className="rounded-[10px] bg-[#172136] p-2">
                    <div className="text-[#8FA0BF] font-bold">آماده الان</div>
                    <div dir="ltr" className="text-[13px] font-black text-amber-300 font-mono-num mt-0.5">
                      {(retentionServerStats?.dueRightNowCount ?? 0).toLocaleString('en-US')}
                    </div>
                  </div>
                  <div className="rounded-[10px] bg-[#172136] p-2">
                    <div className="text-[#8FA0BF] font-bold">بی‌صدا شده</div>
                    <div dir="ltr" className="text-[13px] font-black text-slate-300 font-mono-num mt-0.5">
                      {(retentionServerStats?.mutedUsersCount ?? 0).toLocaleString('en-US')}
                    </div>
                  </div>
                  <div className="rounded-[10px] bg-[#172136] p-2">
                    <div className="text-[#8FA0BF] font-bold">ارسال کل</div>
                    <div dir="ltr" className="text-[13px] font-black text-sky-300 font-mono-num mt-0.5">
                      {(retentionServerStats?.totalSentCount ?? 0).toLocaleString('en-US')}
                    </div>
                  </div>
                </div>

                {/* Master Toggles */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">🔔 ارسال خودکار پی‌وی</span>
                    <input
                      type="checkbox"
                      checked={config.retentionNotificationsEnabled !== false}
                      onChange={(e) =>
                        updateBotOwnerConfig({ retentionNotificationsEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>
                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">🧀 هشدار پر شدن ۳ ساعته</span>
                    <input
                      type="checkbox"
                      checked={config.include3HourVaultReminder !== false}
                      onChange={(e) =>
                        updateBotOwnerConfig({ include3HourVaultReminder: e.target.checked })
                      }
                      className="w-4 h-4 accent-amber-400"
                    />
                  </label>
                </div>

                {/* 8-Stage Timeline Selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="font-bold text-[#DCE6F7]">انتخاب مرحله برای پیش‌نمایش و تست:</span>
                    <select
                      dir="ltr"
                      value={retentionLangPreview}
                      onChange={(e) => setRetentionLangPreview(e.target.value)}
                      className="h-7 rounded-lg bg-[#172136] border border-white/15 px-2 text-[11px] font-bold text-amber-300"
                    >
                      {SUPPORTED_TELEGRAM_LANGUAGES.map((l) => (
                        <option key={l.code} value={l.code}>
                          {l.code.toUpperCase()} — {l.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    {RETENTION_STAGES.map((stItem) => {
                      const active = retentionStagePreview === stItem.id;
                      return (
                        <button
                          key={stItem.id}
                          type="button"
                          onClick={() => setRetentionStagePreview(stItem.id)}
                          className={`py-1.5 px-1 rounded-lg text-[10px] font-extrabold transition truncate ${
                            active
                              ? 'bg-[#FF981F] text-[#172136] shadow'
                              : 'bg-[#172136] text-[#8FA0BF] hover:text-white'
                          }`}
                        >
                          {stItem.adminBadgeFa}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Telegram PV Bubble Preview */}
                <div
                  dir={retentionLangPreview === 'fa' || retentionLangPreview === 'ar' ? 'rtl' : 'ltr'}
                  className="rounded-[12px] bg-[#131C2E] border border-white/10 p-3 text-[11.5px] text-[#E2E8F0] whitespace-pre-line leading-relaxed text-start"
                >
                  {liveRetentionPreviewText}
                </div>

                <button
                  type="button"
                  data-testid="owner-retention-test-send-btn"
                  disabled={retentionTestSending}
                  onClick={() => void handleSendRetentionTestToOwnerPv()}
                  className="w-full py-2.5 rounded-[11px] bg-gradient-to-r from-[#0098EA] to-[#2492FF] hover:brightness-110 disabled:opacity-50 text-white font-black text-xs transition shadow"
                >
                  {retentionTestSending
                    ? 'در حال ارسال به تلگرام...'
                    : '📨 ارسال تستی همین پیام به پی‌وی خودم در تلگرام'}
                </button>
              </div>

              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-white">
                  🎛 کلیدهای کنترل بخش‌های ربات و حالت تعمیرات
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-amber-300">🛠 حالت تعمیرات کل بات</span>
                    <input
                      type="checkbox"
                      checked={Boolean(config.maintenanceMode)}
                      onChange={(e) => {
                        updateBotOwnerConfig({ maintenanceMode: e.target.checked });
                        addToast(
                          e.target.checked ? 'حالت تعمیرات فعال شد' : 'ربات به حالت عادی بازگشت',
                          e.target.checked
                            ? 'کاربران عادی پیام بروزرسانی سرور را مشاهده می‌کنند.'
                            : 'دسترسی همه کاربران فعال است.',
                          e.target.checked ? 'warning' : 'success'
                        );
                      }}
                      className="w-4 h-4 accent-amber-400"
                    />
                  </label>

                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">📈 بورس اوراق بهادار</span>
                    <input
                      type="checkbox"
                      checked={config.stockExchangeEnabled !== false}
                      onChange={(e) =>
                        updateBotOwnerConfig({ stockExchangeEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>

                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">⚔️ نبرد مذاکره PvP</span>
                    <input
                      type="checkbox"
                      checked={config.pvpArenaEnabled !== false}
                      onChange={(e) => updateBotOwnerConfig({ pvpArenaEnabled: e.target.checked })}
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>

                  <label className="rounded-[10px] bg-[#172136] px-2.5 py-2 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-[#DCE6F7]">🎁 جعبه‌های شانس شهر</span>
                    <input
                      type="checkbox"
                      checked={config.luckyBoxesEnabled !== false}
                      onChange={(e) =>
                        updateBotOwnerConfig({ luckyBoxesEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>
                </div>
              </div>

              {/* 2. Quick Register & Manage Communities */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    📢 مدیریت جوامع تلگرامی ({hydratedCommunities.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('city');
                      setCitySubScreen('communities');
                      onClose();
                    }}
                    className="text-[11px] font-extrabold text-[#2492FF]"
                  >
                    صفحه جوامع ←
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-new-community-input"
                    value={newCommHandle}
                    onChange={(e) => setNewCommHandle(e.target.value)}
                    placeholder="@ChannelUsername"
                    className="flex-1 h-9 rounded-[10px] bg-[#172136] border border-white/10 px-3 text-[12px] font-mono-num font-bold text-white placeholder-[#8FA0BF]"
                  />
                  <button
                    type="button"
                    disabled={newCommLoading}
                    onClick={handleOwnerQuickAddCommunity}
                    className="h-9 px-3.5 rounded-[10px] bg-[#2492FF] hover:bg-[#1E82E8] disabled:opacity-50 text-white font-black text-[11.5px] shrink-0 transition"
                  >
                    {newCommLoading ? 'در حال ثبت...' : '+ ثبت کانال'}
                  </button>
                </div>

                <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-0.5">
                  {hydratedCommunities.map((comm) => (
                    <div
                      key={comm.id}
                      className="rounded-[11px] bg-[#172136] p-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={comm.avatarUrl}
                          alt={comm.name}
                          className="w-8 h-8 rounded-full object-cover border border-white/15 bg-[#202B43] shrink-0"
                        />
                        <div className="min-w-0 text-right">
                          <div className="text-[11.5px] font-black text-white truncate">
                            {comm.name}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-[#8FA0BF]">
                            <span dir="ltr" className="font-mono-num text-[#38BDF8] truncate">
                              {comm.channelUsername}
                            </span>
                            <span dir="ltr" className="font-mono-num shrink-0">
                              ⭐ {formatXEmpireNumber(comm.starsSupported)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            ownerBoostCommunity(comm.id, 500, 1000);
                            addToast(
                              'بوست جامعه اعمال شد',
                              `+500 ستاره و +1,000 عضو به ${comm.name} اضافه شد.`,
                              'stars'
                            );
                          }}
                          className="px-2 py-1 rounded-[7px] bg-[#2492FF]/20 text-[#38BDF8] text-[10px] font-extrabold"
                        >
                          +500 ⭐
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            ownerRemoveCommunity(comm.id);
                            addToast('جامعه حذف شد', `${comm.name} از لیست جوامع حذف گردید.`, 'warning');
                          }}
                          className="px-2 py-1 rounded-[7px] bg-red-500/20 text-red-300 text-[10px] font-extrabold"
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2B. Owner-Managed Educational Videos Studio (#19) */}
              <div
                data-testid="owner-educational-videos-manager"
                className="rounded-[16px] bg-[#2D3954] border border-sky-400/30 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    🎬 مدیریت ویدیوهای آموزشی (منوی همبرگری)
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10.5px] font-black">
                    {(educationalVideos || []).length} ویدیو
                  </span>
                </div>

                <p className="text-[10.5px] text-[#9BA9C6] leading-relaxed">
                  هر ویدیویی که اینجا اضافه کنید، بلافاصله در بخش «ویدیوهای آموزشی» منوی همبرگری برای همه کاربران نمایش داده می‌شود.
                </p>

                <div className="space-y-2">
                  <input
                    type="text"
                    data-testid="owner-video-title-input"
                    value={newVideoTitle}
                    onChange={(e) => setNewVideoTitle(e.target.value)}
                    placeholder="عنوان ویدیو (مثلاً: آموزش شروع سریع در RatsRace)"
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-bold text-white"
                  />
                  <input
                    type="url"
                    dir="ltr"
                    data-testid="owner-video-url-input"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="https://t.me/... یا https://youtube.com/watch?v=..."
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-sky-300"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={newVideoDesc}
                      onChange={(e) => setNewVideoDesc(e.target.value)}
                      placeholder="توضیح کوتاه (اختیاری)"
                      className="col-span-2 h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11px] font-semibold text-white"
                    />
                    <input
                      type="text"
                      dir="ltr"
                      value={newVideoDuration}
                      onChange={(e) => setNewVideoDuration(e.target.value)}
                      placeholder="03:45"
                      className="h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11px] font-mono-num font-bold text-amber-300 text-center"
                    />
                  </div>
                  <input
                    type="url"
                    dir="ltr"
                    value={newVideoThumb}
                    onChange={(e) => setNewVideoThumb(e.target.value)}
                    placeholder="لینک عکس کاور ویدیو (اختیاری)"
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11px] font-mono-num text-slate-300"
                  />
                  <button
                    type="button"
                    data-testid="owner-add-video-btn"
                    disabled={savingVideos}
                    onClick={() => void handleAddOwnerVideo()}
                    className="w-full h-9 rounded-[10px] bg-gradient-to-r from-[#2492FF] to-[#0EA5E9] hover:brightness-110 text-white font-black text-[12px] transition disabled:opacity-50"
                  >
                    {savingVideos ? 'در حال انتشار...' : '➕ افزودن و انتشار ویدیوی آموزشی'}
                  </button>
                </div>

                {(educationalVideos || []).length > 0 && (
                  <div className="space-y-1.5 pt-1 max-h-48 overflow-y-auto">
                    {(educationalVideos || []).map((v) => (
                      <div
                        key={v.id}
                        className="rounded-[10px] bg-[#172136] border border-white/10 px-2.5 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-black text-white truncate">
                            {v.titleFa}
                          </div>
                          <div dir="ltr" className="text-[10px] text-sky-300 truncate font-mono-num">
                            {v.videoUrl}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteOwnerVideo(v.id)}
                          className="px-2.5 py-1 rounded-[7px] bg-red-500/20 text-red-300 text-[10px] font-extrabold shrink-0"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Bot Identity, env.OWNER & Treasury Wallet Settings */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">
                    🔐 تنظیمات مالک بات (env.OWNER) و خزانه TON
                  </span>
                  <span dir="ltr" className="text-[10px] font-mono-num font-black text-emerald-400">
                    2FA: ID + PASS
                  </span>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                    آیدی و شناسه عددی مجاز صاحب بات (متغیر OWNER در .env):
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={envOwnerInput}
                    onChange={(e) => setEnvOwnerInput(e.target.value)}
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-amber-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                      آیدی ربات تلگرام
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="owner-bot-username-input"
                      value={botUsernameInput}
                      onChange={(e) => setBotUsernameInput(e.target.value)}
                      className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                      کانال رسمی ربات
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="owner-official-channel-input"
                      value={officialChannelInput}
                      onChange={(e) => setOfficialChannelInput(e.target.value)}
                      className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                      آیدی پشتیبانی (در منو)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="owner-support-handle-input"
                      value={supportAdminInput}
                      onChange={(e) => setSupportAdminInput(e.target.value)}
                      className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-sky-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                      آیدی همکاری (Affiliate)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="owner-affiliate-handle-input"
                      value={affiliatePartnerInput}
                      onChange={(e) => setAffiliatePartnerInput(e.target.value)}
                      className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-amber-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                    کمبو بورس روزانه (AUTO = تقویم خودکار ساعت 00:00 UTC / ۰۴:۳۰ صبح افغانستان، یا آیدی دستی با کاما):
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={stockComboOverrideInput}
                    onChange={(e) => setStockComboOverrideInput(e.target.value)}
                    placeholder="AUTO"
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11px] font-mono-num font-bold text-emerald-300"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#8FA0BF] mb-1">
                    آدرس کیف‌پول مادر (TON Treasury Wallet)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={treasuryWalletInput}
                    onChange={(e) => setTreasuryWalletInput(e.target.value)}
                    className="w-full h-9 rounded-[10px] bg-[#172136] border border-white/10 px-2.5 text-[11px] font-mono-num font-bold text-[#38BDF8]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleSaveBotSettings();
                    handleSaveDailyCodes();
                  }}
                  className="w-full h-9 rounded-[10px] bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[12px] transition"
                >
                  ذخیره آیدی‌های رسمی، جدول زمانی 00:00 UTC و تنظیمات بات
                </button>
              </div>

              {/* 4. Overall Completion & Production Checklist */}
              <div className="rounded-[16px] bg-[#2D3954] p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">وضعیت ماژول‌ها و سرور</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10.5px] font-black">
                    ۱۰۰٪ آماده پروداکشن
                  </span>
                </div>

                <div className="space-y-1">
                  {BOT_COMPLETION_MODULES.map((mod) => (
                    <div
                      key={mod.id}
                      className="rounded-[9px] bg-[#172136] px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10.5px]"
                    >
                      <span className="font-bold text-white truncate">{mod.titleFa}</span>
                      <span className="text-emerald-400 font-black shrink-0">✓</span>
                    </div>
                  ))}
                </div>

                <div className="pt-1 space-y-1.5">
                  {PRODUCTION_LAUNCH_STEPS.map((st) => (
                    <div key={st.id} className="rounded-[10px] bg-[#172136] p-2 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-black text-white">
                          {st.stepNumber}. {st.titleFa}
                        </span>
                        <code
                          dir="ltr"
                          className="px-1.5 py-0.5 rounded bg-[#202B43] text-[#38BDF8] text-[9.5px] font-mono-num font-bold"
                        >
                          {st.envKey}
                        </code>
                      </div>
                      <p className="text-[10px] font-medium text-[#8FA0BF] leading-relaxed">
                        {st.descFa}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
