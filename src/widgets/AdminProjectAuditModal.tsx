import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { GoldCoinIcon, formatXEmpireNumber } from './HeaderStatsWidget';
import { RatsRaceLogo } from '../shared/ui/RatsRaceLogo';
import {
  AirdropPhase,
  buildAdminAuthHeaders,
  calculateMasterGramSnapshotDistribution,
  createEducationalVideoItem,
  createSponsorQuestItem,
  DEFAULT_BOT_OWNER_CONFIG,
  DEFAULT_ENV_OWNER,
  getQuestScheduleStatus,
  INITIAL_PROMO_CODES,
  isAuthorizedBotOwner,
  isAuthorizedNumericOwnerId,
  ManagedBotUser,
  ManagedUserStatus,
  OwnerPromoCode,
  setInMemoryAdminToken,
  SponsorQuestCategory,
} from '../shared/lib/botOwnerEngine';
import {
  INITIAL_COMMUNITIES_CATALOG,
  parseAndValidateTelegramChannelInput,
} from '../shared/lib/communitiesEngine';
import { getToday365CalendarEntry } from '../shared/lib/daily365CalendarEngine';
import {
  HypeSubmissionRecord,
  loadHypeSubmissionsFromStorage,
  saveHypeSubmissionsToStorage,
} from '../shared/lib/hypeZoneEngine';

interface Props {
  onClose: () => void;
}

type OwnerPanelTab = 'overview' | 'users' | 'content' | 'settings';

interface LiveServerDashboardStats {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  vipUsers: number;
  walletsConnectedCount: number;
  totalStarsSpent: number;
  verifiedStarsOrdersCount: number;
  verifiedOnchainTxCount: number;
}

const PROMO_CODES_STORAGE_KEY = 'owner_promo_codes_v1';

const SIMPLE_QUEST_PLATFORMS: ReadonlyArray<{
  id: SponsorQuestCategory;
  labelFa: string;
  placeholder: string;
}> = [
  { id: 'telegram_channel', labelFa: '📢 کانال / گروه تلگرام', placeholder: '@ChannelName' },
  { id: 'youtube_video', labelFa: '▶️ ویدیوی یوتیوب', placeholder: 'https://youtube.com/watch?v=...' },
  { id: 'instagram_follow', labelFa: '📸 اینستاگرام / X', placeholder: 'https://instagram.com/...' },
  { id: 'website_visit', labelFa: '🌐 سایت / ربات همکار', placeholder: 'https://t.me/PartnerBot' },
];

export const AdminProjectAuditModal: React.FC<Props> = ({ onClose }) => {
  const {
    username,
    telegramId,
    balanceCheese,
    profitPerHour,
    characterLevel,
    starsSpentTotal,
    referralsCount,
    communitiesList,
    botOwnerConfig,
    educationalVideos,
    ownerSaveEducationalVideos,
    customSponsorQuests,
    updateBotOwnerConfig,
    ownerAddSponsorQuest,
    ownerRemoveSponsorQuest,
    ownerToggleSponsorQuestPause,
    ownerSendBroadcast,
    ownerAdjustPlayerEconomy,
    ownerResetDailyLimits,
    ownerRemoveCommunity,
    registerTelegramChannelCommunity,
    setTab,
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

  // 2FA Security Gate State
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [verifyingPassword, setVerifyingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<OwnerPanelTab>('overview');

  // Live SQLite Server Telemetry
  const [serverStats, setServerStats] = useState<LiveServerDashboardStats | null>(null);
  const [retentionStats, setRetentionStats] = useState<{
    eligibleReachableUsers: number;
    totalSentCount: number;
    botTokenConfigured: boolean;
  } | null>(null);
  const [retentionTestSending, setRetentionTestSending] = useState(false);

  // Managed Users State
  const buildCurrentLiveUserRecord = (): ManagedBotUser => {
    const st = useGameStore.getState();
    const tid = Number(st.telegramId || 0);
    const cleanHandle = (st.username || 'Owner').replace(/^@/, '');
    const botStartedAt = st.botStartedAtTimestamp || Date.now();
    const daysInBot = Math.max(1, Math.floor((Date.now() - botStartedAt) / 86_400_000) + 1);

    return {
      id: `usr_${tid}`,
      telegramId: tid,
      username: `@${cleanHandle}`,
      displayName: st.telegramDisplayName || cleanHandle,
      level: st.characterLevel || 1,
      balanceCoins: Math.floor(st.balanceCheese || 0),
      profitPerHour: Math.floor(st.profitPerHour || 0),
      referralsCount: st.referralsCount || 0,
      starsSpent: st.starsSpentTotal || 0,
      walletAddress: st.walletAddress || null,
      status: (st.starsSpentTotal || 0) >= 500 ? 'vip_ambassador' : 'active',
      antiCheatRiskScore: 0,
      maxTapsPerSecondObserved: 8,
      ipClusterSize: 1,
      joinedDateIso: new Date(botStartedAt).toISOString().slice(0, 10),
      lastActiveLabelFa: 'آنلاین',
      isPremium: Boolean((st.starsSpentTotal || 0) > 0),
      daysInBot,
      streakDay: st.streakDay || 1,
      epicItemsCount: 1,
      premiumItemsCount: 1,
      luckyBoxesOpened: st.luckyBoxesOpenedTotal || 0,
      onchainTxCount: st.onchainCheckinsCount || 0,
      accountAgeYears: st.accountAgeYears || 3,
    };
  };

  const [managedUsers, setManagedUsers] = useState<ManagedBotUser[]>(() => [
    buildCurrentLiveUserRecord(),
  ]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'whales_vip' | 'restricted_banned'>('all');
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);

  // Quick Direct Action by Numeric ID
  const [directTargetId, setDirectTargetId] = useState('');
  const [directCoinsDelta, setDirectCoinsDelta] = useState<number>(1_000_000);

  // Broadcast State
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastBonus, setBroadcastBonus] = useState<number>(0);
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);

  // Promo Codes State
  const [promoCodes, setPromoCodes] = useState<OwnerPromoCode[]>(() => {
    try {
      const saved = window.localStorage.getItem(PROMO_CODES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_PROMO_CODES;
  });
  const [newPromoCodeStr, setNewPromoCodeStr] = useState('');
  const [newPromoRewardCoins, setNewPromoRewardCoins] = useState<number>(500_000);
  const [newPromoMaxUses, setNewPromoMaxUses] = useState<number>(1000);

  // Minimal Sponsor Quest Creator State
  const [questPlatform, setQuestPlatform] = useState<SponsorQuestCategory>('telegram_channel');
  const [questTitle, setQuestTitle] = useState('');
  const [questHandle, setQuestHandle] = useState('');
  const [questRewardCoins, setQuestRewardCoins] = useState<number>(500_000);
  const [questSecretCode, setQuestSecretCode] = useState('');

  // Educational Videos State
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [savingVideos, setSavingVideos] = useState(false);

  // Quick Community & Hype Queue
  const [newCommHandle, setNewCommHandle] = useState('');
  const [newCommLoading, setNewCommLoading] = useState(false);
  const [hypeSubmissions, setHypeSubmissions] = useState<HypeSubmissionRecord[]>(() =>
    loadHypeSubmissionsFromStorage()
  );

  // Daily Morse Override & Official Bot Settings
  const todayCalendar = useMemo(() => getToday365CalendarEntry(), []);
  const [morseInput, setMorseInput] = useState(config.dailyMorseWord || 'AUTO');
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

  // Fetch Real Server Users, Dashboard Stats, Retention Telemetry & Hype Queue on Unlock
  useEffect(() => {
    if (!isUnlocked) return;

    fetch('/api/owner/users?limit=300', { headers: buildAdminAuthHeaders() })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.ok) return;
        if (data.dashboardStats) {
          setServerStats(data.dashboardStats as LiveServerDashboardStats);
        }
        if (Array.isArray(data.users) && data.users.length > 0) {
          setManagedUsers(data.users as ManagedBotUser[]);
        }
      })
      .catch(() => {});

    fetch('/api/owner/retention/stats', { headers: buildAdminAuthHeaders() })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && data.stats) {
          setRetentionStats({
            eligibleReachableUsers: Number(data.stats.eligibleReachableUsers) || 0,
            totalSentCount: Number(data.stats.totalSentCount) || 0,
            botTokenConfigured: Boolean(data.botTokenConfigured),
          });
        }
      })
      .catch(() => {});

    fetch('/api/hype/submissions', { headers: buildAdminAuthHeaders() })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.submissions)) {
          setHypeSubmissions(data.submissions as HypeSubmissionRecord[]);
        }
      })
      .catch(() => {});
  }, [isUnlocked, activeTab, balanceCheese, profitPerHour, characterLevel, starsSpentTotal, referralsCount]);

  // Persist config & promo codes when unlocked
  const didMountSyncRef = useRef(false);
  useEffect(() => {
    if (!isUnlocked) return;
    if (!didMountSyncRef.current) {
      didMountSyncRef.current = true;
      return;
    }
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ botOwnerConfig }),
    }).catch(() => {});
  }, [botOwnerConfig, isUnlocked]);

  const didMountPromoSyncRef = useRef(false);
  useEffect(() => {
    try {
      window.localStorage.setItem(PROMO_CODES_STORAGE_KEY, JSON.stringify(promoCodes));
    } catch {
      // ignore
    }
    if (!isUnlocked) return;
    if (!didMountPromoSyncRef.current) {
      didMountPromoSyncRef.current = true;
      return;
    }
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ promoCodes }),
    }).catch(() => {});
  }, [promoCodes, isUnlocked]);

  useEffect(() => {
    saveHypeSubmissionsToStorage(hypeSubmissions);
  }, [hypeSubmissions]);

  const hydratedCommunities = useMemo(
    () =>
      Array.isArray(communitiesList) && communitiesList.length > 0
        ? communitiesList
        : INITIAL_COMMUNITIES_CATALOG,
    [communitiesList]
  );

  const activeSponsorQuests = useMemo(
    () => (Array.isArray(customSponsorQuests) ? customSponsorQuests : []),
    [customSponsorQuests]
  );

  const pendingHypeSubmissions = useMemo(
    () => hypeSubmissions.filter((h) => h.status === 'pending'),
    [hypeSubmissions]
  );

  const filteredManagedUsers = useMemo(() => {
    const q = userSearchQuery.trim().toLowerCase();
    return managedUsers.filter((u) => {
      if (userFilter === 'restricted_banned' && u.status !== 'restricted' && u.status !== 'banned') {
        return false;
      }
      if (userFilter === 'whales_vip' && u.status !== 'vip_ambassador' && (u.starsSpent || 0) === 0 && u.level < 7) {
        return false;
      }
      if (!q) return true;
      return (
        String(u.telegramId).includes(q) ||
        (u.username || '').toLowerCase().includes(q) ||
        (u.displayName || '').toLowerCase().includes(q) ||
        (u.walletAddress || '').toLowerCase().includes(q)
      );
    });
  }, [managedUsers, userSearchQuery, userFilter]);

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
              ? 'تلاش بیش از حد مجاز؛ کمی صبر کنید.'
              : 'رمز یا آیدی عددی صاحب بات تایید نشد.')
        );
        return;
      }
      setInMemoryAdminToken(data.adminToken);
      setIsUnlocked(true);
      addToast('خوش آمدید', 'پنل مدیریت صاحب بات باز شد.', 'success');
    } catch {
      setPasswordError('خطا در اتصال به سرور.');
    } finally {
      setVerifyingPassword(false);
    }
  };

  const handleSendBroadcast = async () => {
    const cleanText = broadcastText.trim();
    if (!cleanText) {
      addToast('متن پیام خالی است', 'لطفاً متن پیام همگانی را بنویسید.', 'warning');
      return;
    }
    if (isSendingBroadcast) return;
    setIsSendingBroadcast(true);
    try {
      ownerSendBroadcast(cleanText, broadcastBonus, 0);
      const resp = await fetch('/api/owner/broadcast', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({ message: cleanText, bonusCoins: broadcastBonus }),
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
        addToast(
          json.botTokenConfigured ? '✅ پیام همگانی ارسال شد' : 'پیام درون‌بازی ثبت شد',
          json.botTokenConfigured
            ? `ارسال موفق در پی‌وی: ${json.sentCount ?? 0} از ${json.totalTargets ?? 0} کاربر`
            : 'توکن بات روی این محیط فعال نیست.',
          'levelup'
        );
        setBroadcastText('');
      } else {
        addToast('خطا در ارسال', json?.errorFa || 'ارسال پیام با خطا مواجه شد.', 'warning');
      }
    } catch {
      addToast('خطای شبکه', 'ارتباط با سرور برقرار نشد.', 'warning');
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  const handleCreatePromoCode = () => {
    const clean = newPromoCodeStr.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (clean.length < 3) {
      addToast('کد کوتاه است', 'حداقل ۳ حرف انگلیسی یا عدد وارد کنید.', 'warning');
      return;
    }
    const item: OwnerPromoCode = {
      id: `promo_${Date.now()}`,
      code: clean,
      rewardCoins: Math.max(10_000, Number(newPromoRewardCoins) || 500_000),
      maxUses: Math.max(1, Number(newPromoMaxUses) || 100),
      usedCount: 0,
      isActive: true,
      createdAtIso: new Date().toISOString().slice(0, 10),
    };
    setPromoCodes((prev) => [item, ...prev]);
    setNewPromoCodeStr('');
    addToast(`کد ${clean} ساخته شد`, `+${item.rewardCoins.toLocaleString('en-US')} سکه`, 'levelup');
  };

  const handleSendTestDm = async () => {
    if (retentionTestSending) return;
    setRetentionTestSending(true);
    try {
      const resp = await fetch('/api/owner/retention/test-send', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          telegramId,
          stageId: 'day_1',
          lang: 'fa',
          displayName: username || 'Owner',
        }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.ok && data.sentToTelegram) {
        addToast('📨 پیام تست ارسال شد', 'پی‌وی ربات در تلگرام خود را چک کنید.', 'levelup');
      } else {
        addToast('ارسال نشد', data?.errorFa || 'ابتدا ربات را در تلگرام /start کنید.', 'warning');
      }
    } catch {
      addToast('خطای ارتباط', 'دوباره تلاش کنید.', 'error');
    } finally {
      setRetentionTestSending(false);
    }
  };

  const handleUpdateUserStatus = (user: ManagedBotUser, newStatus: ManagedUserStatus) => {
    setManagedUsers((prev) =>
      prev.map((u) => (u.telegramId === user.telegramId ? { ...u, status: newStatus } : u))
    );
    fetch('/api/owner/users/action', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({
        userId: user.id,
        telegramId: user.telegramId,
        newStatus,
      }),
    }).catch(() => {});
    addToast('وضعیت کاربر تغییر کرد', `${user.username}: ${newStatus}`, 'success');
  };

  const handleAdjustUser = (
    user: ManagedBotUser,
    opts: { addCoins?: number; wipeCoins?: boolean; setLevel?: number }
  ) => {
    setManagedUsers((prev) =>
      prev.map((u) => {
        if (u.telegramId !== user.telegramId) return u;
        return {
          ...u,
          balanceCoins: opts.wipeCoins ? 0 : Math.max(0, u.balanceCoins + (opts.addCoins || 0)),
          level: opts.setLevel ? opts.setLevel : u.level,
        };
      })
    );
    if (user.telegramId === telegramId) {
      ownerAdjustPlayerEconomy({
        addCheese: opts.wipeCoins ? -balanceCheese : opts.addCoins,
        setLevel: opts.setLevel,
      });
    }
    fetch('/api/owner/users/action', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({
        userId: user.id,
        telegramId: user.telegramId,
        ...opts,
      }),
    }).catch(() => {});
    addToast('اعمال شد', `تغییر روی حساب ${user.username} ذخیره شد.`, 'success');
  };

  const handleDirectIdAction = (action: 'gift' | 'restrict' | 'ban' | 'unban') => {
    const tid = Number(directTargetId.replace(/[^\d]/g, ''));
    if (!tid || tid < 10_000) {
      addToast('آیدی نامعتبر', 'آیدی عددی تلگرام را درست وارد کنید.', 'warning');
      return;
    }
    const existing = managedUsers.find((u) => u.telegramId === tid);
    if (existing) {
      if (action === 'gift') {
        handleAdjustUser(existing, { addCoins: directCoinsDelta });
      } else {
        handleUpdateUserStatus(
          existing,
          action === 'ban' ? 'banned' : action === 'restrict' ? 'restricted' : 'active'
        );
      }
    } else {
      const nextStatus: ManagedUserStatus =
        action === 'ban' ? 'banned' : action === 'restrict' ? 'restricted' : 'active';
      fetch('/api/owner/users/action', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          userId: `usr_${tid}`,
          telegramId: tid,
          username: `@User_${String(tid).slice(-4)}`,
          displayName: `User ${tid}`,
          newStatus: nextStatus,
          addCoins: action === 'gift' ? directCoinsDelta : 0,
        }),
      }).catch(() => {});
      addToast('ثبت شد', `عملیات روی آیدی ${tid} در سرور اعمال گردید.`, 'success');
    }
    setDirectTargetId('');
  };

  const handleAddSponsorQuest = () => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const endIso = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
    const created = createSponsorQuestItem({
      titleFa: questTitle.trim(),
      descFa: '',
      handleOrUrl: questHandle.trim(),
      category: questPlatform,
      verificationType:
        questSecretCode.trim().length > 0
          ? 'secret_code'
          : questPlatform === 'telegram_channel'
            ? 'telegram_api_check'
            : 'auto_redirect',
      rewardMode: 'fixed',
      fixedCoinsReward: questRewardCoins,
      rewardMultiplier: 1,
      bonusKeys: 0,
      bonusTickets: 0,
      secretCode: questSecretCode.trim().toUpperCase(),
      startDateIso: todayIso,
      endDateIso: endIso,
      minLevelRequired: 1,
      maxCompletionsCap: 0,
      isPinnedVIP: true,
    });
    if (!created) {
      addToast('اطلاعات ناقص', 'عنوان ماموریت و لینک/آیدی را وارد کنید.', 'warning');
      return;
    }
    ownerAddSponsorQuest(created);
    const updatedQuests = useGameStore.getState().customSponsorQuests || [];
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ sponsorQuests: updatedQuests }),
    }).catch(() => {});
    setQuestTitle('');
    setQuestHandle('');
    setQuestSecretCode('');
    addToast('ماموریت منتشر شد', created.titleFa, 'levelup');
  };

  const persistVideos = async (nextList: typeof educationalVideos) => {
    ownerSaveEducationalVideos(nextList);
    setSavingVideos(true);
    try {
      await fetch('/api/owner/app-config', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({ educationalVideos: nextList }),
      });
      addToast('ذخیره شد', `${nextList.length} ویدیوی آموزشی در سرور ثبت شد.`, 'success');
    } catch {
      addToast('ذخیره محلی انجام شد', 'در اتصال بعدی همگام می‌شود.', 'warning');
    } finally {
      setSavingVideos(false);
    }
  };

  const handleAddVideo = async () => {
    if (!newVideoTitle.trim() || !newVideoUrl.trim()) {
      addToast('اطلاعات ناقص', 'عنوان و لینک ویدیو را وارد کنید.', 'warning');
      return;
    }
    const created = createEducationalVideoItem({
      titleFa: newVideoTitle.trim(),
      videoUrl: newVideoUrl.trim(),
      episodeNumber: (educationalVideos || []).length + 1,
    });
    if (!created) {
      addToast('لینک نامعتبر', 'آدرس اینترنتی معتبر وارد کنید.', 'error');
      return;
    }
    setNewVideoTitle('');
    setNewVideoUrl('');
    await persistVideos([created, ...(educationalVideos || [])]);
  };

  const handleQuickAddCommunity = async () => {
    const parsed = parseAndValidateTelegramChannelInput(newCommHandle);
    if (!parsed.isValid) {
      addToast('آیدی نامعتبر', parsed.errorFa || 'آیدی کانال را با @ وارد کنید.', 'warning');
      return;
    }
    setNewCommLoading(true);
    try {
      const slug = parsed.cleanHandle.replace(/^@/, '');
      const res = await fetch(`/api/telegram/channel-profile?handle=${encodeURIComponent(slug)}`);
      const data = await res.json().catch(() => null);
      registerTelegramChannelCommunity({
        channelName: data?.title || parsed.suggestedTitle || slug,
        channelUsername: parsed.cleanHandle,
        channelUrl: parsed.channelUrl,
        avatarUrl: parsed.avatarUrl,
        descriptionFa: data?.description || 'جامعه رسمی تاییدشده',
        isFounderHidden: false,
        membersCount: data?.subscribersCount || 1000,
      });
      setNewCommHandle('');
      addToast('جامعه اضافه شد', parsed.cleanHandle, 'success');
    } finally {
      setNewCommLoading(false);
    }
  };

  const handleModerateHype = (id: string, decision: 'approved' | 'rejected') => {
    setHypeSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status: decision } : s)));
    fetch('/api/hype/moderate', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ submissionId: id, decision }),
    }).catch(() => {});
    addToast(decision === 'approved' ? 'ویدیو تایید شد ✅' : 'ویدیو رد شد', '', 'success');
  };

  const handleExportCsvSnapshot = () => {
    const summary = calculateMasterGramSnapshotDistribution({
      users: managedUsers,
      totalTreasuryTon: 0,
      tonPriceUsd: 5.2,
      gramPriceUsd: 0.0035,
      enforceStrictEligibility: false,
    });
    const header =
      'telegramId,username,displayName,level,balanceCoins,profitPerHour,referrals,starsSpent,walletAddress,status';
    const rows = managedUsers.map(
      (u) =>
        `${u.telegramId},${u.username},"${(u.displayName || '').replace(/"/g, "'")}",${u.level},${u.balanceCoins},${u.profitPerHour},${u.referralsCount},${u.starsSpent},${u.walletAddress || ''},${u.status}`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ratsrace_users_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast(
      'فایل اکسل کاربران دانلود شد',
      `${summary.allocations.length} کاربر در خروجی ثبت شد.`,
      'levelup'
    );
  };

  const handleSaveSettings = () => {
    const nextPatch = {
      botUsername: botUsernameInput.trim() || '@RatsRaceBot',
      officialChannelHandle: officialChannelInput.trim() || '@RatsRace_Channel',
      supportAdminHandle: supportAdminInput.trim() || '@RatsRace_Support',
      affiliatePartnerHandle: affiliatePartnerInput.trim() || '@RatsRace_Partner',
      tonTreasuryWallet: treasuryWalletInput.trim() || DEFAULT_BOT_OWNER_CONFIG.tonTreasuryWallet,
      dailyMorseWord: morseInput.trim().toUpperCase() || 'AUTO',
    };
    updateBotOwnerConfig(nextPatch);
    fetch('/api/owner/app-config', {
      method: 'POST',
      headers: buildAdminAuthHeaders(),
      body: JSON.stringify({ botOwnerConfig: { ...config, ...nextPatch } }),
    }).catch(() => {});
    addToast('ذخیره شد', 'تنظیمات رسمی بات در سرور بروزرسانی گردید.', 'success');
  };

  const canOpenPasswordGate = !envOwnerRaw.trim() || isOwnerUser || isUnlocked;
  if (!canOpenPasswordGate) return null;

  // ===========================================================================
  // MINIMAL 2FA PASSWORD GATE
  // ===========================================================================
  if (!isUnlocked) {
    return (
      <div
        data-testid="bot-owner-password-gate"
        dir="rtl"
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 select-none"
      >
        <form
          onSubmit={handleUnlockWithPassword}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm rounded-3xl bg-[#131C2E] border border-white/12 p-5 space-y-4 shadow-[0_24px_64px_rgba(0,0,0,0.9)] text-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <RatsRaceLogo variant="badge" className="w-10 h-10" />
              <div>
                <h2 className="text-[15px] font-black text-white">پنل صاحب ربات</h2>
                <p className="text-[11px] font-semibold text-slate-400">تایید رمز امنیتی مالک</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/75 text-xs font-bold"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                autoFocus
                data-testid="owner-password-input"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="رمز عبور مالک"
                className="w-full h-11 rounded-2xl bg-[#0B111E] border border-white/12 px-4 text-[14px] font-mono-num font-bold text-white text-center focus:outline-none focus:border-[#2492FF]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 hover:text-white"
              >
                {showPassword ? 'پنهان' : 'نمایش'}
              </button>
            </div>
            {passwordError && (
              <p data-testid="owner-password-error" className="text-[11.5px] font-bold text-rose-400 px-1">
                {passwordError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={verifyingPassword || !passwordInput.trim()}
            data-testid="owner-password-submit-btn"
            className="w-full h-11 rounded-2xl bg-[#2492FF] hover:bg-[#1E82E8] disabled:opacity-45 text-white font-black text-[13.5px] transition"
          >
            {verifyingPassword ? 'در حال بررسی...' : 'ورود به پنل مدیریت'}
          </button>
        </form>
      </div>
    );
  }

  const realTotalUsers = serverStats?.totalUsers ?? managedUsers.length;
  const realActiveUsers = serverStats?.activeUsers ?? managedUsers.filter((u) => u.status !== 'banned').length;
  const realStarsTotal =
    serverStats?.totalStarsSpent ??
    managedUsers.reduce((acc, u) => acc + (u.starsSpent || 0), 0);
  const realWalletsTotal =
    serverStats?.walletsConnectedCount ??
    managedUsers.filter((u) => Boolean(u.walletAddress)).length;

  // ===========================================================================
  // MINIMAL 4-TAB EXECUTIVE OWNER CONTROL CENTER
  // ===========================================================================
  return (
    <div
      data-testid="bot-owner-panel-modal"
      dir="rtl"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-[92dvh] sm:h-[88dvh] rounded-t-[28px] sm:rounded-[28px] bg-[#0E1525] border-t sm:border border-white/10 flex flex-col overflow-hidden shadow-[0_-20px_60px_rgba(0,0,0,0.9)] text-white"
      >
        {/* CLEAN MINIMAL HEADER */}
        <div className="px-4 py-3 bg-[#131C2E] border-b border-white/[0.07] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <RatsRaceLogo variant="emblem" className="w-8 h-8" />
            <div className="min-w-0">
              <h2 className="text-[14.5px] font-black text-white truncate">مدیریت صاحب ربات</h2>
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400">
                <span className={config.maintenanceMode ? 'text-amber-400' : 'text-emerald-400'}>
                  {config.maintenanceMode ? '● حالت تعمیرات' : '● آنلاین'}
                </span>
                <span>·</span>
                <span dir="ltr" className="font-mono-num">
                  {config.globalMiningMultiplier || 1}x
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-owner-panel-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.07] hover:bg-white/[0.13] text-white/85 flex items-center justify-center text-xs font-bold transition"
          >
            ✕
          </button>
        </div>

        {/* 4 CLEAN SEGMENTED TABS */}
        <div className="px-3.5 pt-2.5 pb-1.5 bg-[#0E1525] shrink-0">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#151F33] border border-white/[0.06]">
            {(
              [
                { id: 'overview', label: 'داشبورد' },
                { id: 'users', label: `کاربران (${realTotalUsers})` },
                { id: 'content', label: 'تسک و محتوا' },
                { id: 'settings', label: 'تنظیمات' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`owner-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 rounded-xl text-[11px] font-black transition truncate px-1 ${
                  activeTab === tab.id
                    ? 'bg-[#2492FF] text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto px-3.5 pb-8 pt-2 space-y-3.5">
          {/* =================================================================
              TAB 1: OVERVIEW — REAL STATS, BROADCAST, PROMO CODES & QUICK SWITCHES
             ================================================================= */}
          {activeTab === 'overview' && (
            <div data-testid="owner-section-stats" className="space-y-3.5">
              {/* 4 REAL LIVE SQLITE KPI CARDS */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-[#151F33] border border-white/[0.06] p-3.5">
                  <div className="text-[11px] font-semibold text-slate-400">کل کاربران واقعی</div>
                  <div dir="ltr" className="text-[20px] font-black font-mono-num text-white mt-1 text-right">
                    {realTotalUsers.toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-emerald-400 mt-0.5">
                    {realActiveUsers.toLocaleString('en-US')} حساب فعال
                  </div>
                </div>

                <div className="rounded-2xl bg-[#151F33] border border-white/[0.06] p-3.5">
                  <div className="text-[11px] font-semibold text-slate-400">درآمد استارز تلگرام</div>
                  <div dir="ltr" className="text-[20px] font-black font-mono-num text-amber-300 mt-1 text-right">
                    ⭐ {realStarsTotal.toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {serverStats?.verifiedStarsOrdersCount ?? 0} پرداخت تاییدشده
                  </div>
                </div>

                <div className="rounded-2xl bg-[#151F33] border border-white/[0.06] p-3.5">
                  <div className="text-[11px] font-semibold text-slate-400">کیف‌پول‌های TON متصل</div>
                  <div dir="ltr" className="text-[19px] font-black font-mono-num text-sky-300 mt-1 text-right">
                    {realWalletsTotal.toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {serverStats?.verifiedOnchainTxCount ?? 0} تراکنش آن‌چین
                  </div>
                </div>

                <div className="rounded-2xl bg-[#151F33] border border-white/[0.06] p-3.5">
                  <div className="text-[11px] font-semibold text-slate-400">پی‌وی قابل ارسال ربات</div>
                  <div dir="ltr" className="text-[19px] font-black font-mono-num text-emerald-300 mt-1 text-right">
                    {(retentionStats?.eligibleReachableUsers ?? 0).toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {(retentionStats?.totalSentCount ?? 0).toLocaleString('en-US')} یادآور ارسال‌شده
                  </div>
                </div>
              </div>

              {/* REAL TELEGRAM DM BROADCAST */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">📢 پیام همگانی در پی‌وی تلگرام</span>
                  <span className="text-[10px] font-bold text-sky-300">ارسال واقعی</span>
                </div>

                <textarea
                  rows={2}
                  data-testid="owner-broadcast-input"
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="متن اطلاعیه برای ارسال به پی‌وی تمام کاربران ربات..."
                  className="w-full rounded-xl bg-[#0B111E] border border-white/10 px-3 py-2.5 text-[12px] font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-[#2492FF] resize-none"
                />

                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 250_000, 1_000_000, 5_000_000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setBroadcastBonus(amt)}
                      className={`py-1.5 rounded-xl text-[10.5px] font-black font-mono-num transition ${
                        broadcastBonus === amt
                          ? 'bg-amber-400/20 border border-amber-400/50 text-amber-300'
                          : 'bg-[#0B111E] border border-white/[0.06] text-slate-400'
                      }`}
                    >
                      {amt === 0 ? 'بدون هدیه' : `+${formatXEmpireNumber(amt)}`}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="owner-send-broadcast-btn"
                  disabled={isSendingBroadcast}
                  onClick={() => void handleSendBroadcast()}
                  className="w-full h-10 rounded-xl bg-[#2492FF] hover:bg-[#1E82E8] disabled:opacity-55 text-white font-black text-[12.5px] transition"
                >
                  {isSendingBroadcast ? 'در حال ارسال به پی‌وی کاربران...' : 'ارسال به پی‌وی تمام کاربران'}
                </button>
              </div>

              {/* CLEAN PROMO CODE CREATOR */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">🎁 کد هدیه (پروموکد)</span>
                  <span className="text-[10.5px] font-bold text-slate-400">{promoCodes.length} کد</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-promo-code-input"
                    value={newPromoCodeStr}
                    onChange={(e) => setNewPromoCodeStr(e.target.value.toUpperCase())}
                    placeholder="VIP100"
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-black text-white text-center"
                  />
                  <select
                    dir="ltr"
                    value={newPromoRewardCoins}
                    onChange={(e) => setNewPromoRewardCoins(Number(e.target.value))}
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2 text-[11px] font-mono-num font-black text-amber-300"
                  >
                    <option value={250000}>+250K</option>
                    <option value={500000}>+500K</option>
                    <option value={1000000}>+1M</option>
                    <option value={5000000}>+5M</option>
                    <option value={25000000}>+25M</option>
                  </select>
                  <select
                    dir="ltr"
                    value={newPromoMaxUses}
                    onChange={(e) => setNewPromoMaxUses(Number(e.target.value))}
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2 text-[11px] font-mono-num font-bold text-slate-200"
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
                  className="w-full h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[12px] transition"
                >
                  + ساخت کد هدیه
                </button>

                {promoCodes.length > 0 && (
                  <div className="space-y-1.5 pt-1 max-h-36 overflow-y-auto">
                    {promoCodes.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl bg-[#0B111E] px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span dir="ltr" className="font-mono-num font-black text-amber-300">
                            {p.code}
                          </span>
                          <span dir="ltr" className="font-mono-num font-bold text-emerald-400">
                            +{formatXEmpireNumber(p.rewardCoins)}
                          </span>
                          <span dir="ltr" className="font-mono-num text-slate-400 text-[10px]">
                            ({p.usedCount}/{p.maxUses})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPromoCodes((prev) => prev.filter((x) => x.id !== p.id))}
                          className="text-rose-400 hover:text-rose-300 text-[10.5px] font-bold"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* QUICK GLOBAL CONTROLS (SPEED MULTIPLIER, NOTIFICATIONS & MAINTENANCE) */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">⚡ سرعت استخراج سراسری</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 5].map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => {
                          updateBotOwnerConfig({ globalMiningMultiplier: mult });
                          addToast(`ضریب ${mult}x فعال شد`, '', 'success');
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black font-mono-num transition ${
                          (config.globalMiningMultiplier || 1) === mult
                            ? 'bg-[#2492FF] text-white'
                            : 'bg-[#0B111E] text-slate-400 hover:text-white'
                        }`}
                      >
                        {mult}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-white/[0.06]">
                  <label className="rounded-xl bg-[#0B111E] px-3 py-2.5 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-slate-200">اعلان هوشمند پی‌وی</span>
                    <input
                      type="checkbox"
                      checked={config.retentionNotificationsEnabled !== false}
                      onChange={(e) =>
                        updateBotOwnerConfig({ retentionNotificationsEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#2492FF]"
                    />
                  </label>

                  <label className="rounded-xl bg-[#0B111E] px-3 py-2.5 flex items-center justify-between cursor-pointer">
                    <span className="font-bold text-amber-300">حالت تعمیرات</span>
                    <input
                      type="checkbox"
                      checked={Boolean(config.maintenanceMode)}
                      onChange={(e) => updateBotOwnerConfig({ maintenanceMode: e.target.checked })}
                      className="w-4 h-4 accent-amber-400"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  data-testid="owner-retention-test-send-btn"
                  disabled={retentionTestSending}
                  onClick={() => void handleSendTestDm()}
                  className="w-full py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-[11.5px] font-bold text-sky-300 transition"
                >
                  {retentionTestSending ? 'در حال ارسال...' : '📨 ارسال پیام تستی نوتیفیکیشن به پی‌وی خودم'}
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 2: USERS — QUICK ID ACTION & CLEAN MEMBER DIRECTORY
             ================================================================= */}
          {activeTab === 'users' && (
            <div data-testid="owner-section-users" className="space-y-3.5">
              {/* DIRECT NUMERIC ID ACTION */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="text-[12.5px] font-black text-white">🎯 اقدام سریع با آیدی عددی تلگرام</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-direct-user-id-input"
                    value={directTargetId}
                    onChange={(e) => setDirectTargetId(e.target.value)}
                    placeholder="ID: 5976138392"
                    className="col-span-2 h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[12px] font-mono-num font-bold text-white"
                  />
                  <select
                    dir="ltr"
                    value={directCoinsDelta}
                    onChange={(e) => setDirectCoinsDelta(Number(e.target.value))}
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2 text-[11px] font-mono-num font-black text-amber-300"
                  >
                    <option value={1000000}>+1M</option>
                    <option value={10000000}>+10M</option>
                    <option value={100000000}>+100M</option>
                  </select>
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-[10.5px] font-black">
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('gift')}
                    className="py-2 rounded-xl bg-[#2492FF]/20 border border-[#2492FF]/40 text-sky-300"
                  >
                    هدیه سکه
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('restrict')}
                    className="py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300"
                  >
                    محدود
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('ban')}
                    className="py-2 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-300"
                  >
                    مسدود
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('unban')}
                    className="py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300"
                  >
                    رفع مسدودی
                  </button>
                </div>
              </div>

              {/* SEARCH & CLEAN USERS LIST */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <input
                  type="text"
                  data-testid="owner-user-search-input"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="جستجوی نام، @username، آیدی عددی یا کیف‌پول..."
                  className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11.5px] font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-[#2492FF]"
                />

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'all', label: `همه (${managedUsers.length})` },
                      { id: 'whales_vip', label: 'VIP / استارز ⭐' },
                      { id: 'restricted_banned', label: 'محدود / مسدود' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setUserFilter(f.id)}
                      className={`py-1.5 rounded-xl text-[10.5px] font-black transition ${
                        userFilter === f.id
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#0B111E] text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 pt-1 max-h-[44dvh] overflow-y-auto">
                  {filteredManagedUsers.map((u) => {
                    const isOpen = expandedUserId === String(u.telegramId);
                    return (
                      <div
                        key={u.telegramId}
                        className="rounded-xl bg-[#0B111E] border border-white/[0.06] p-3 space-y-2"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedUserId(isOpen ? null : String(u.telegramId))}
                          className="w-full flex items-center justify-between gap-2 text-right"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[12.5px] font-black text-white truncate">
                                {u.displayName}
                              </span>
                              {u.status === 'banned' && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9.5px] font-black">
                                  مسدود
                                </span>
                              )}
                              {u.status === 'restricted' && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9.5px] font-black">
                                  محدود
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[10.5px] text-slate-400 font-mono-num mt-0.5">
                              <span dir="ltr" className="text-sky-300 truncate">
                                {u.username}
                              </span>
                              <span>·</span>
                              <span dir="ltr">ID {u.telegramId}</span>
                            </div>
                          </div>

                          <div dir="ltr" className="text-right shrink-0">
                            <div className="text-[11.5px] font-black text-amber-300 font-mono-num">
                              Lv.{u.level} · {formatXEmpireNumber(u.balanceCoins)}
                            </div>
                            <div className="text-[10px] font-bold text-slate-400 font-mono-num">
                              ⭐ {u.starsSpent || 0} · 👥 {u.referralsCount || 0}
                            </div>
                          </div>
                        </button>

                        {isOpen && (
                          <div className="pt-2 border-t border-white/[0.06] space-y-2">
                            {u.walletAddress && (
                              <div dir="ltr" className="text-[10px] font-mono-num text-emerald-300 truncate">
                                TON: {u.walletAddress}
                              </div>
                            )}
                            <div className="grid grid-cols-4 gap-1.5 text-[10.5px] font-black">
                              <button
                                type="button"
                                onClick={() => handleAdjustUser(u, { addCoins: 5_000_000 })}
                                className="py-1.5 rounded-lg bg-[#151F33] text-amber-300"
                              >
                                +5M سکه
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdjustUser(u, { setLevel: Math.min(10, u.level + 1) })
                                }
                                className="py-1.5 rounded-lg bg-[#151F33] text-sky-300"
                              >
                                لول +۱
                              </button>
                              {u.status === 'banned' || u.status === 'restricted' ? (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateUserStatus(u, 'active')}
                                  className="col-span-2 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300"
                                >
                                  رفع مسدودیت
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateUserStatus(u, 'restricted')}
                                    className="py-1.5 rounded-lg bg-amber-500/15 text-amber-300"
                                  >
                                    محدود
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateUserStatus(u, 'banned')}
                                    className="py-1.5 rounded-lg bg-rose-500/15 text-rose-300"
                                  >
                                    مسدود
                                  </button>
                                </>
                              )}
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
              TAB 3: CONTENT — SIMPLE QUEST CREATOR, VIDEOS, COMMUNITIES & TODAY'S ANSWERS
             ================================================================= */}
          {activeTab === 'content' && (
            <div data-testid="owner-section-quests" className="space-y-3.5">
              {/* 1. ULTRA-SIMPLE SPONSOR QUEST CREATOR */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-white">🎯 افزودن ماموریت جدید</div>

                <div className="grid grid-cols-2 gap-1.5">
                  {SIMPLE_QUEST_PLATFORMS.map((plat) => (
                    <button
                      key={plat.id}
                      type="button"
                      onClick={() => setQuestPlatform(plat.id)}
                      className={`py-2 px-2.5 rounded-xl text-[11px] font-bold text-right truncate transition ${
                        questPlatform === plat.id
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#0B111E] text-slate-400 hover:text-white'
                      }`}
                    >
                      {plat.labelFa}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  data-testid="owner-quest-title-input"
                  value={questTitle}
                  onChange={(e) => setQuestTitle(e.target.value)}
                  placeholder="عنوان ماموریت (مثلاً: عضویت در کانال رسمی)"
                  className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[12px] font-semibold text-white"
                />

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-quest-handle-input"
                    value={questHandle}
                    onChange={(e) => setQuestHandle(e.target.value)}
                    placeholder={
                      SIMPLE_QUEST_PLATFORMS.find((p) => p.id === questPlatform)?.placeholder || '@Channel'
                    }
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-sky-300"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={questSecretCode}
                    onChange={(e) => setQuestSecretCode(e.target.value.toUpperCase())}
                    placeholder="کد مخفی (اختیاری)"
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] font-mono-num font-bold text-amber-300"
                  />
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {[250_000, 500_000, 1_000_000, 5_000_000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setQuestRewardCoins(amt)}
                      className={`py-1.5 rounded-xl text-[11px] font-black font-mono-num transition ${
                        questRewardCoins === amt
                          ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                          : 'bg-[#0B111E] text-slate-400'
                      }`}
                    >
                      +{formatXEmpireNumber(amt)}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="owner-add-quest-btn"
                  onClick={handleAddSponsorQuest}
                  className="w-full h-10 rounded-xl bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[12.5px] transition"
                >
                  + انتشار ماموریت
                </button>

                {activeSponsorQuests.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {activeSponsorQuests.map((sq) => {
                      const st = getQuestScheduleStatus(sq);
                      return (
                        <div
                          key={sq.id}
                          className="rounded-xl bg-[#0B111E] px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">{sq.titleFa}</div>
                            <div dir="ltr" className="text-[10px] font-mono-num text-slate-400 truncate">
                              {sq.handleOrUrl} · {st === 'paused' ? 'متوقف' : 'فعال'}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                ownerToggleSponsorQuestPause(sq.id);
                                const updated = useGameStore.getState().customSponsorQuests || [];
                                fetch('/api/owner/app-config', {
                                  method: 'POST',
                                  headers: buildAdminAuthHeaders(),
                                  body: JSON.stringify({ sponsorQuests: updated }),
                                }).catch(() => {});
                              }}
                              className="px-2 py-1 rounded-lg bg-white/[0.06] text-[10px] font-bold text-slate-300"
                            >
                              {sq.isPaused ? 'فعال' : 'توقف'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                ownerRemoveSponsorQuest(sq.id);
                                const updated = useGameStore.getState().customSponsorQuests || [];
                                fetch('/api/owner/app-config', {
                                  method: 'POST',
                                  headers: buildAdminAuthHeaders(),
                                  body: JSON.stringify({ sponsorQuests: updated }),
                                }).catch(() => {});
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-500/15 text-[10px] font-bold text-rose-300"
                            >
                              حذف
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. EDUCATIONAL VIDEOS (HAMBURGER MENU) */}
              <div
                data-testid="owner-educational-videos-manager"
                className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">🎬 ویدیوهای آموزشی منو</span>
                  <span className="text-[10.5px] font-bold text-slate-400">
                    {(educationalVideos || []).length} ویدیو
                  </span>
                </div>

                <input
                  type="text"
                  data-testid="owner-video-title-input"
                  value={newVideoTitle}
                  onChange={(e) => setNewVideoTitle(e.target.value)}
                  placeholder="عنوان ویدیو"
                  className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[12px] font-semibold text-white"
                />
                <div className="flex gap-1.5">
                  <input
                    type="url"
                    dir="ltr"
                    data-testid="owner-video-url-input"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/... یا t.me/..."
                    className="flex-1 h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11.5px] font-mono-num text-sky-300"
                  />
                  <button
                    type="button"
                    data-testid="owner-add-video-btn"
                    disabled={savingVideos}
                    onClick={() => void handleAddVideo()}
                    className="px-4 h-9 rounded-xl bg-[#2492FF] text-white font-black text-[11.5px] shrink-0"
                  >
                    + ثبت
                  </button>
                </div>

                {(educationalVideos || []).length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {(educationalVideos || []).map((v) => (
                      <div
                        key={v.id}
                        className="rounded-xl bg-[#0B111E] px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                      >
                        <span className="font-bold text-white truncate">{v.titleFa}</span>
                        <button
                          type="button"
                          onClick={() =>
                            void persistVideos((educationalVideos || []).filter((x) => x.id !== v.id))
                          }
                          className="text-rose-400 text-[10.5px] font-bold shrink-0"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. COMMUNITIES QUICK ADD & PENDING HYPE SUBMISSIONS */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-white">
                  🏛 جوامع تلگرامی ({hydratedCommunities.length})
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    value={newCommHandle}
                    onChange={(e) => setNewCommHandle(e.target.value)}
                    placeholder="@ChannelUsername"
                    className="flex-1 h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[12px] font-mono-num text-white"
                  />
                  <button
                    type="button"
                    disabled={newCommLoading}
                    onClick={() => void handleQuickAddCommunity()}
                    className="px-3.5 h-9 rounded-xl bg-[#2492FF] text-white font-black text-[11.5px] shrink-0"
                  >
                    {newCommLoading ? '...' : '+ افزودن'}
                  </button>
                </div>

                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {hydratedCommunities.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-[#0B111E] px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="font-bold text-white truncate">{c.name}</span>
                      <button
                        type="button"
                        onClick={() => ownerRemoveCommunity(c.id)}
                        className="text-rose-400 text-[10.5px] font-bold shrink-0"
                      >
                        حذف
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {pendingHypeSubmissions.length > 0 && (
                <div className="rounded-2xl bg-[#151F33] border border-amber-400/30 p-3.5 space-y-2">
                  <div className="text-[12.5px] font-black text-amber-300">
                    🔥 ویدیوهای منتظر تایید منطقه هیجان ({pendingHypeSubmissions.length})
                  </div>
                  {pendingHypeSubmissions.map((sub) => (
                    <div key={sub.id} className="rounded-xl bg-[#0B111E] p-2.5 space-y-2 text-[11px]">
                      <div dir="ltr" className="font-mono-num text-sky-300 truncate">
                        {sub.url}
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>کد: {sub.verificationCode}</span>
                        <span className="text-amber-300 font-bold">+{sub.rewardDisplay}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleModerateHype(sub.id, 'approved')}
                          className="py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-black"
                        >
                          تایید و واریز
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModerateHype(sub.id, 'rejected')}
                          className="py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-bold"
                        >
                          رد
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 4. COMPACT TODAY'S DAILY ANSWERS CHEAT-SHEET */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2 text-[11.5px]">
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.06]">
                  <span className="font-black text-white">🔑 کلید چالش‌های امروز</span>
                  <span className="text-[10.5px] font-bold text-amber-300">{todayCalendar.dateLabelFa}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">کد مورس امروز:</span>
                  <span dir="ltr" className="font-mono-num font-black text-emerald-300">
                    {todayCalendar.morse.word} ({todayCalendar.morse.morse})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">جواب معمای روز:</span>
                  <span className="font-bold text-white">{todayCalendar.riddle.answerFa}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">جهت معمای چارت:</span>
                  <span
                    className={`font-black ${
                      todayCalendar.visualChart.correctDirection === 'up'
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {todayCalendar.visualChart.directionLabelFa} ({todayCalendar.visualChart.pair})
                  </span>
                </div>
                <div className="pt-0.5 text-[10.5px] text-sky-300 font-semibold">
                  کمبوی بورس: {todayCalendar.stockExchange.comboCardTitlesFa.join(' · ')}
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 4: SETTINGS — AIRDROP PHASE, CSV EXPORT, OFFICIAL LINKS & OWNER SELF-TOOLS
             ================================================================= */}
          {activeTab === 'settings' && (
            <div data-testid="owner-section-economy" className="space-y-3.5">
              {/* 1. AIRDROP PHASE & EXCEL EXPORT */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-white">💎 فاز ایردراپ و خروجی کاربران</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'mining', label: 'استخراج فعال' },
                      { id: 'snapshot', label: 'اسنپ‌شات' },
                      { id: 'claim', label: 'اعلام نتایج' },
                    ] as Array<{ id: AirdropPhase; label: string }>
                  ).map((ph) => (
                    <button
                      key={ph.id}
                      type="button"
                      data-testid={`owner-phase-${ph.id}`}
                      onClick={() => {
                        updateBotOwnerConfig({
                          airdropPhase: ph.id,
                          snapshotApprovedByOwner: ph.id === 'claim',
                        });
                        if (ph.id !== 'mining') setTab('airdrop');
                        addToast('فاز تغییر کرد', ph.label, 'success');
                      }}
                      className={`py-2 rounded-xl text-[11px] font-black transition ${
                        config.airdropPhase === ph.id
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#0B111E] text-slate-400 hover:text-white'
                      }`}
                    >
                      {ph.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="owner-export-csv-btn"
                  onClick={handleExportCsvSnapshot}
                  className="w-full h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-[11.5px] font-bold text-amber-300 transition"
                >
                  📄 دانلود فایل اکسل تمام کاربران (CSV)
                </button>
              </div>

              {/* 2. OFFICIAL HANDLES & TREASURY WALLET */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="text-[13px] font-black text-white">⚙️ آیدی‌های رسمی و کیف‌پول خزانه</div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">آیدی ربات</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={botUsernameInput}
                      onChange={(e) => setBotUsernameInput(e.target.value)}
                      className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] font-mono-num text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">کانال رسمی</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={officialChannelInput}
                      onChange={(e) => setOfficialChannelInput(e.target.value)}
                      className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] font-mono-num text-emerald-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">آیدی پشتیبانی</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={supportAdminInput}
                      onChange={(e) => setSupportAdminInput(e.target.value)}
                      className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] font-mono-num text-sky-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">آیدی همکاری</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={affiliatePartnerInput}
                      onChange={(e) => setAffiliatePartnerInput(e.target.value)}
                      className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] font-mono-num text-amber-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    کد مورس سفارشی (AUTO = تقویم خودکار)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={morseInput}
                    onChange={(e) => setMorseInput(e.target.value.toUpperCase())}
                    className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11.5px] font-mono-num font-bold text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    کیف‌پول مادر (TON Treasury)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={treasuryWalletInput}
                    onChange={(e) => setTreasuryWalletInput(e.target.value)}
                    className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11px] font-mono-num text-sky-300"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="w-full h-10 rounded-xl bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[12.5px] transition"
                >
                  ذخیره تنظیمات در سرور
                </button>
              </div>

              {/* 3. OWNER ACCOUNT TEST TOOLS (LEVEL, COINS & DAILY RESET) */}
              <div className="rounded-2xl bg-[#151F33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-black text-white">🧪 ابزار تست اکانت خودم</span>
                  <span dir="ltr" className="text-[11px] font-mono-num font-bold text-amber-300">
                    Lv.{characterLevel} · {formatXEmpireNumber(balanceCheese)}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      data-testid={`owner-set-level-${lvl}`}
                      onClick={() => {
                        ownerAdjustPlayerEconomy({ setLevel: lvl });
                        addToast(`لول ${lvl} فعال شد`, '', 'success');
                      }}
                      className={`py-1.5 rounded-lg text-[11px] font-black font-mono-num transition ${
                        characterLevel === lvl
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#0B111E] text-slate-400 hover:text-white'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { amt: 10_000_000, label: '+10M سکه' },
                    { amt: 100_000_000, label: '+100M سکه' },
                    { amt: 1_000_000_000, label: '+1B سکه' },
                  ].map((b) => (
                    <button
                      key={b.amt}
                      type="button"
                      onClick={() => {
                        ownerAdjustPlayerEconomy({ addCheese: b.amt });
                        addToast(`${b.label} اضافه شد`, '', 'success');
                      }}
                      className="py-2 rounded-xl bg-[#0B111E] hover:bg-white/[0.06] text-amber-300 font-black text-[11px] font-mono-num transition"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="owner-reset-daily-btn"
                  onClick={() => {
                    ownerResetDailyLimits();
                    addToast('ریست انجام شد', 'چالش‌های روزانه و انرژی شما شارژ شد.', 'success');
                  }}
                  className="w-full h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-[11.5px] font-bold text-slate-200 transition"
                >
                  🔄 ریست چالش‌های ۲۴ ساعته و شارژ کامل انرژی خودم
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
