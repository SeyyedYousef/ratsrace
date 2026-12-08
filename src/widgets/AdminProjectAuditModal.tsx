import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import { formatXEmpireNumber } from './HeaderStatsWidget';
import { RatsRaceLogo } from '../shared/ui/RatsRaceLogo';
import {
  AdminAuditLogEntry,
  AdminTeamMember,
  AdminTeamRole,
  AirdropPhase,
  BroadcastAudienceSegment,
  BroadcastCampaignStatus,
  buildAdminAuthHeaders,
  createEducationalVideoItem,
  createSponsorQuestItem,
  DEFAULT_BOT_OWNER_CONFIG,
  DEFAULT_ENV_OWNER,
  getQuestScheduleStatus,
  isAuthorizedBotOwner,
  isAuthorizedNumericOwnerId,
  ManagedBotUser,
  ManagedUserStatus,
  OwnerPromoCode,
  ServerSnapshotManifest,
  setInMemoryAdminToken,
  SponsorQuestCategory,
} from '../shared/lib/botOwnerEngine';

interface Props {
  onClose: () => void;
}

type MissionControlTab = 'overview' | 'users' | 'sponsors' | 'security';
type ServerUserFilter = 'top_whales' | 'high_risk' | 'restricted_banned';

interface LivePulsePayload {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  restrictedUsers: number;
  vipUsers: number;
  walletsConnectedCount: number;
  totalStarsSpent: number;
  starsRevenue24h: number;
  verifiedStarsOrdersCount: number;
  verifiedOnchainTxCount: number;
  onlineNowCount: number;
  dauCount: number;
  newUsersTodayCount: number;
  highRiskUsersCount: number;
  pendingBatchSyncs: number;
}

interface ServerHealthPayload {
  uptimeSec: number;
  rssMb: number;
  avgLatencyMs: number;
  errorRatePct: number;
  totalApiRequests: number;
  botTokenConfigured: boolean;
  treasuryWalletLocked: boolean;
}

interface ConfirmDialogSpec {
  title: string;
  desc: string;
  danger?: boolean;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
}

const SPONSOR_PLATFORMS: ReadonlyArray<{
  id: SponsorQuestCategory;
  labelFa: string;
  placeholder: string;
}> = [
  { id: 'telegram_channel', labelFa: '📢 کانال / گروه تلگرام', placeholder: '@ChannelName' },
  { id: 'youtube_video', labelFa: '▶️ ویدیوی یوتیوب', placeholder: 'https://youtube.com/watch?v=...' },
  { id: 'instagram_follow', labelFa: '📸 اینستاگرام / X', placeholder: 'https://instagram.com/...' },
  { id: 'exchange_signup', labelFa: '🏦 صرافی / سایت / ربات', placeholder: 'https://t.me/PartnerBot' },
];

const SPONSOR_LANG_OPTIONS: ReadonlyArray<{ code: string; label: string }> = [
  { code: 'all', label: 'همه 🌍' },
  { code: 'fa', label: 'FA 🇮🇷' },
  { code: 'en', label: 'EN 🇺🇸' },
  { code: 'ru', label: 'RU 🇷🇺' },
  { code: 'tr', label: 'TR 🇹🇷' },
  { code: 'ar', label: 'AR 🇦🇪' },
];

const BROADCAST_LANG_OPTIONS: ReadonlyArray<{ code: string; label: string }> = [
  { code: 'fa', label: 'فارسی (FA)' },
  { code: 'en', label: 'English (EN)' },
  { code: 'ru', label: 'Русский (RU)' },
  { code: 'tr', label: 'Türkçe (TR)' },
  { code: 'ar', label: 'العربية (AR)' },
];

const formatShortTime = (ms: number): string => {
  try {
    return new Date(ms).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--:--';
  }
};

export const AdminProjectAuditModal: React.FC<Props> = ({ onClose }) => {
  const {
    username,
    telegramId,
    botOwnerConfig,
    educationalVideos,
    ownerSaveEducationalVideos,
    customSponsorQuests,
    updateBotOwnerConfig,
    ownerAddSponsorQuest,
    ownerRemoveSponsorQuest,
    ownerToggleSponsorQuestPause,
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

  // 2FA Security Gate
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [verifyingPassword, setVerifyingPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<MissionControlTab>('overview');
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogSpec | null>(null);

  // LiveOps Telemetry (100% Server-Backed)
  const [pulse, setPulse] = useState<LivePulsePayload | null>(null);
  const [serverHealth, setServerHealth] = useState<ServerHealthPayload | null>(null);
  const [reachablePvCount, setReachablePvCount] = useState<number>(0);
  const [broadcastCampaign, setBroadcastCampaign] = useState<BroadcastCampaignStatus | null>(null);
  const [latestSnapshot, setLatestSnapshot] = useState<ServerSnapshotManifest | null>(null);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);

  // Broadcast Composer State
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastBonus, setBroadcastBonus] = useState<number>(0);
  const [broadcastSegment, setBroadcastSegment] = useState<BroadcastAudienceSegment>('all');
  const [broadcastTargetLang, setBroadcastTargetLang] = useState<string>('fa');
  const [broadcastBusy, setBroadcastBusy] = useState(false);

  // Tab 2: Server-Side User Search & Anti-Sybil State
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState<ServerUserFilter>('top_whales');
  const [serverUsers, setServerUsers] = useState<ManagedBotUser[]>([]);
  const [serverUsersTotal, setServerUsersTotal] = useState<number>(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [directTargetId, setDirectTargetId] = useState('');
  const [directCoinsDelta, setDirectCoinsDelta] = useState<number>(1_000_000);
  const [bulkSybilBusy, setBulkSybilBusy] = useState(false);

  // Tab 3: Sponsor Ad Engine + Server-Authoritative Promo Codes + Educational Videos
  const [questPlatform, setQuestPlatform] = useState<SponsorQuestCategory>('telegram_channel');
  const [questTitle, setQuestTitle] = useState('');
  const [questHandle, setQuestHandle] = useState('');
  const [questRewardCoins, setQuestRewardCoins] = useState<number>(500_000);
  const [questSecretCode, setQuestSecretCode] = useState('');
  const [questMaxCap, setQuestMaxCap] = useState<number>(0);
  const [questTargetLangs, setQuestTargetLangs] = useState<string[]>(['all']);

  const [promoCodes, setPromoCodes] = useState<OwnerPromoCode[]>([]);
  const [newPromoCodeStr, setNewPromoCodeStr] = useState('');
  const [newPromoRewardCoins, setNewPromoRewardCoins] = useState<number>(500_000);
  const [newPromoMaxUses, setNewPromoMaxUses] = useState<number>(1000);
  const [promoBusy, setPromoBusy] = useState(false);

  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [savingVideos, setSavingVideos] = useState(false);

  // Tab 4: Security, Snapshot, Morse & RBAC Team
  const [snapshotRunning, setSnapshotRunning] = useState(false);
  const [morseInput, setMorseInput] = useState(config.dailyMorseWord || 'AUTO');
  const [newTeamTid, setNewTeamTid] = useState('');
  const [newTeamLabel, setNewTeamLabel] = useState('');
  const [newTeamRole, setNewTeamRole] = useState<AdminTeamRole>('sponsor_manager');

  const activeSponsorQuests = useMemo(
    () => (Array.isArray(customSponsorQuests) ? customSponsorQuests : []),
    [customSponsorQuests]
  );

  const adminTeamMembers = useMemo<AdminTeamMember[]>(
    () => (Array.isArray(config.adminTeamMembers) ? config.adminTeamMembers : []),
    [config.adminTeamMembers]
  );

  // ===========================================================================
  // SERVER DATA LOADERS (100% SERVER-AUTHORITATIVE)
  // ===========================================================================
  const refreshTelemetry = useCallback(async () => {
    try {
      const resp = await fetch('/api/owner/telemetry', { headers: buildAdminAuthHeaders() });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !data?.ok) return;
      if (data.pulse) setPulse(data.pulse as LivePulsePayload);
      if (data.serverHealth) setServerHealth(data.serverHealth as ServerHealthPayload);
      if (data.retention) setReachablePvCount(Number(data.retention.eligibleReachableUsers) || 0);
      setBroadcastCampaign((data.broadcast as BroadcastCampaignStatus) || null);
      if (data.latestSnapshot) setLatestSnapshot(data.latestSnapshot as ServerSnapshotManifest);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs as AdminAuditLogEntry[]);
    } catch {
      // ignore transient network errors
    }
  }, []);

  const refreshServerPromos = useCallback(async () => {
    try {
      const resp = await fetch('/api/owner/promos', { headers: buildAdminAuthHeaders() });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.ok && Array.isArray(data.promoCodes)) {
        setPromoCodes(data.promoCodes as OwnerPromoCode[]);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchServerUsers = useCallback(
    async (query: string, filter: ServerUserFilter) => {
      setUsersLoading(true);
      try {
        const params = new URLSearchParams({
          q: query.trim(),
          filter,
          limit: '25',
          offset: '0',
        });
        const resp = await fetch(`/api/owner/users?${params.toString()}`, {
          headers: buildAdminAuthHeaders(),
        });
        const data = await resp.json().catch(() => null);
        if (resp.ok && data?.ok && Array.isArray(data.users)) {
          setServerUsers(data.users as ManagedBotUser[]);
          setServerUsersTotal(Number(data.total) || 0);
        }
      } catch {
        // ignore
      } finally {
        setUsersLoading(false);
      }
    },
    []
  );

  // Initial sync on unlock & tab transitions
  useEffect(() => {
    if (!isUnlocked) return;
    void refreshTelemetry();
    if (activeTab === 'sponsors') {
      void refreshServerPromos();
    }
  }, [isUnlocked, activeTab, refreshTelemetry, refreshServerPromos]);

  // Debounced server-side user lookup (no 300-row client dump)
  useEffect(() => {
    if (!isUnlocked || activeTab !== 'users') return;
    const id = window.setTimeout(() => {
      void fetchServerUsers(userSearchQuery, userFilter);
    }, 260);
    return () => window.clearTimeout(id);
  }, [isUnlocked, activeTab, userSearchQuery, userFilter, fetchServerUsers]);

  // Auto-poll live broadcast progress while campaign is running
  useEffect(() => {
    if (!isUnlocked || broadcastCampaign?.status !== 'running') return;
    const id = window.setInterval(() => {
      void fetch('/api/owner/broadcast/status', { headers: buildAdminAuthHeaders() })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.ok) {
            setBroadcastCampaign((data.campaign as BroadcastCampaignStatus) || null);
          }
        })
        .catch(() => {});
    }, 2000);
    return () => window.clearInterval(id);
  }, [isUnlocked, broadcastCampaign?.status]);

  // Sync config updates to server & refresh audit log
  const persistConfigPatch = useCallback(
    async (patch: Partial<typeof config>, toastTitle?: string) => {
      updateBotOwnerConfig(patch);
      const merged = { ...useGameStore.getState().botOwnerConfig, ...patch };
      try {
        await fetch('/api/owner/app-config', {
          method: 'POST',
          headers: buildAdminAuthHeaders(),
          body: JSON.stringify({ botOwnerConfig: merged }),
        });
        if (toastTitle) addToast(toastTitle, '', 'success');
        void refreshTelemetry();
      } catch {
        addToast('خطای همگام‌سازی سرور', 'لطفاً دوباره تلاش کنید.', 'warning');
      }
    },
    [updateBotOwnerConfig, addToast, refreshTelemetry]
  );

  const persistSponsorQuests = useCallback(
    async (nextQuests: typeof activeSponsorQuests) => {
      try {
        await fetch('/api/owner/app-config', {
          method: 'POST',
          headers: buildAdminAuthHeaders(),
          body: JSON.stringify({ sponsorQuests: nextQuests }),
        });
        void refreshTelemetry();
      } catch {
        // ignore
      }
    },
    [refreshTelemetry]
  );

  // Prevent unintended duplicate auto-saves on unlock
  const mountGuardRef = useRef(true);
  useEffect(() => {
    mountGuardRef.current = false;
  }, []);

  // ===========================================================================
  // ACTION HANDLERS
  // ===========================================================================
  const handleUnlockWithPassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPasswordError(null);
    const trimmed = passwordInput.trim();
    if (!trimmed) {
      setPasswordError('لطفاً رمز امنیتی مالک را وارد کنید.');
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
      addToast('خوش آمدید', 'اتاق فرمان صاحب کل ربات باز شد.', 'success');
    } catch {
      setPasswordError('خطا در اتصال به سرور.');
    } finally {
      setVerifyingPassword(false);
    }
  };

  const handleBroadcastTestPreview = async () => {
    const clean = broadcastText.trim();
    if (!clean) {
      addToast('متن پیام خالی است', 'ابتدا متن پیام را بنویسید.', 'warning');
      return;
    }
    setBroadcastBusy(true);
    try {
      const resp = await fetch('/api/owner/broadcast/test', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          message: clean,
          bonusCoins: broadcastBonus,
          lang: broadcastSegment === 'lang' ? broadcastTargetLang : 'fa',
          telegramId,
        }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.ok) {
        addToast('📨 پیش‌نمایش ارسال شد', 'پی‌وی ربات خود در تلگرام را بررسی کنید.', 'levelup');
      } else {
        addToast('ارسال نشد', data?.errorFa || 'ابتدا بات را در تلگرام /start کنید.', 'warning');
      }
    } finally {
      setBroadcastBusy(false);
    }
  };

  const handleStartBroadcastCampaign = () => {
    const clean = broadcastText.trim();
    if (!clean) {
      addToast('متن پیام خالی است', 'متن اطلاعیه را وارد کنید.', 'warning');
      return;
    }
    const segName =
      broadcastSegment === 'all'
        ? 'تمام کاربران قابل ارسال'
        : broadcastSegment === 'inactive_3d'
          ? 'کاربران غیرفعال بیش از ۳ روز'
          : broadcastSegment === 'wallet_connected'
            ? 'فقط دارندگان کیف‌پول TON'
            : `فقط کاربران زبان ${broadcastTargetLang.toUpperCase()}`;

    setConfirmDialog({
      title: 'تایید شروع کمپین پیام همگانی',
      desc: `این پیام در صف پس‌زمینه سرور برای «${segName}» ارسال می‌شود و در حین ارسال قابل توقف/لغو است. آیا مطمئن هستید؟`,
      confirmLabel: 'شروع ارسال همگانی',
      onConfirm: async () => {
        setBroadcastBusy(true);
        try {
          const resp = await fetch('/api/owner/broadcast/start', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({
              message: clean,
              bonusCoins: broadcastBonus,
              segment: broadcastSegment,
              targetLang: broadcastSegment === 'lang' ? broadcastTargetLang : undefined,
            }),
          });
          const data = await resp.json().catch(() => null);
          if (resp.ok && data?.ok) {
            setBroadcastCampaign(data.campaign as BroadcastCampaignStatus);
            setBroadcastText('');
            addToast('📢 کمپین در صف سرور شروع شد', `${data.campaign?.totalTargets ?? 0} مخاطب`, 'levelup');
            void refreshTelemetry();
          } else {
            addToast('خطا', data?.errorFa || 'شروع کمپین ناموفق بود.', 'warning');
          }
        } finally {
          setBroadcastBusy(false);
        }
      },
    });
  };

  const handleBroadcastControl = async (action: 'pause' | 'resume' | 'cancel') => {
    try {
      const resp = await fetch('/api/owner/broadcast/control', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({ action }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.ok) {
        setBroadcastCampaign(data.campaign as BroadcastCampaignStatus);
        void refreshTelemetry();
      }
    } catch {
      // ignore
    }
  };

  const handleBulkAntiSybil = () => {
    const highRiskCount = pulse?.highRiskUsersCount ?? 0;
    setConfirmDialog({
      title: 'Shadow-Ban گروهی فارم‌ها و ربات‌ها',
      desc: `تمام اکانت‌های با ریسک تقلب ۷۰+ (${highRiskCount.toLocaleString('en-US')} اکانت) بدون اطلاع کاربر از سهم ایردراپ حذف (Shadow-Ban) می‌شوند. ادامه می‌دهید؟`,
      danger: true,
      confirmLabel: 'اجرای Shadow-Ban گروهی',
      onConfirm: async () => {
        setBulkSybilBusy(true);
        try {
          const resp = await fetch('/api/owner/anti-sybil/bulk-action', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
            body: JSON.stringify({ minRiskScore: 70, action: 'shadow_ban' }),
          });
          const data = await resp.json().catch(() => null);
          if (resp.ok && data?.ok) {
            addToast(
              '🛡️ عملیات ضدسیبیل اجرا شد',
              `${data.affectedCount ?? 0} اکانت پرریسک Shadow-Ban شدند.`,
              'levelup'
            );
            void refreshTelemetry();
            void fetchServerUsers(userSearchQuery, userFilter);
          }
        } finally {
          setBulkSybilBusy(false);
        }
      },
    });
  };

  const handleServerUserAction = async (
    targetTid: number,
    opts: {
      newStatus?: ManagedUserStatus;
      reasonFa?: string;
      addCoins?: number;
      wipeCoins?: boolean;
      username?: string;
      displayName?: string;
    }
  ) => {
    try {
      const resp = await fetch('/api/owner/users/action', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          userId: `usr_${targetTid}`,
          telegramId: targetTid,
          ...opts,
        }),
      });
      if (resp.ok) {
        addToast('اعمال شد', `تغییر روی آیدی ${targetTid} در سرور ثبت شد.`, 'success');
        void fetchServerUsers(userSearchQuery, userFilter);
        void refreshTelemetry();
      }
    } catch {
      addToast('خطای ارتباط', 'دوباره تلاش کنید.', 'warning');
    }
  };

  const handleDirectIdAction = (action: 'gift' | 'shadow_ban' | 'ban' | 'unban') => {
    const tid = Number(directTargetId.replace(/[^\d]/g, ''));
    if (!tid || tid < 10_000) {
      addToast('آیدی نامعتبر', 'آیدی عددی تلگرام را درست وارد کنید.', 'warning');
      return;
    }
    if (action === 'gift') {
      setConfirmDialog({
        title: `تایید هدیه سکه به ${tid}`,
        desc: `مبلغ +${formatXEmpireNumber(directCoinsDelta)} سکه به حساب ${tid} واریز و در Audit Log ثبت می‌شود.`,
        confirmLabel: 'واریز سکه',
        onConfirm: async () => {
          await handleServerUserAction(tid, { addCoins: directCoinsDelta });
          setDirectTargetId('');
        },
      });
      return;
    }
    const nextStatus: ManagedUserStatus =
      action === 'ban' ? 'banned' : action === 'shadow_ban' ? 'restricted' : 'active';
    const reasonFa =
      action === 'shadow_ban' ? 'Shadow-Ban: حذف بی‌سروصدا از ایردراپ' : undefined;
    void handleServerUserAction(tid, { newStatus: nextStatus, reasonFa });
    setDirectTargetId('');
  };

  const toggleSponsorTargetLang = (code: string) => {
    if (code === 'all') {
      setQuestTargetLangs(['all']);
      return;
    }
    setQuestTargetLangs((prev) => {
      const withoutAll = prev.filter((x) => x !== 'all');
      if (withoutAll.includes(code)) {
        const next = withoutAll.filter((x) => x !== code);
        return next.length > 0 ? next : ['all'];
      }
      return [...withoutAll, code];
    });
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
      maxCompletionsCap: questMaxCap,
      targetLanguages: questTargetLangs,
      isPinnedVIP: true,
    });
    if (!created) {
      addToast('اطلاعات ناقص', 'عنوان ماموریت و لینک/آیدی را وارد کنید.', 'warning');
      return;
    }
    ownerAddSponsorQuest(created);
    const updated = useGameStore.getState().customSponsorQuests || [];
    void persistSponsorQuests(updated);
    setQuestTitle('');
    setQuestHandle('');
    setQuestSecretCode('');
    addToast('کمپین اسپانسری منتشر شد', created.titleFa, 'levelup');
  };

  const handleCreateServerPromo = async () => {
    const clean = newPromoCodeStr.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (clean.length < 3) {
      addToast('کد کوتاه است', 'حداقل ۳ کاراکتر انگلیسی/عددی وارد کنید.', 'warning');
      return;
    }
    setPromoBusy(true);
    try {
      const resp = await fetch('/api/owner/promos', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({
          code: clean,
          rewardCoins: newPromoRewardCoins,
          maxUses: newPromoMaxUses,
        }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.ok && Array.isArray(data.promoCodes)) {
        setPromoCodes(data.promoCodes as OwnerPromoCode[]);
        setNewPromoCodeStr('');
        addToast(`کد ${clean} در سرور ساخته شد`, `+${formatXEmpireNumber(newPromoRewardCoins)}`, 'levelup');
        void refreshTelemetry();
      } else {
        addToast('خطا', data?.errorFa || 'ثبت کد ناموفق بود.', 'warning');
      }
    } finally {
      setPromoBusy(false);
    }
  };

  const handleDeleteServerPromo = async (code: string) => {
    try {
      const resp = await fetch('/api/owner/promos/delete', {
        method: 'POST',
        headers: buildAdminAuthHeaders(),
        body: JSON.stringify({ code }),
      });
      const data = await resp.json().catch(() => null);
      if (resp.ok && data?.ok && Array.isArray(data.promoCodes)) {
        setPromoCodes(data.promoCodes as OwnerPromoCode[]);
        void refreshTelemetry();
      }
    } catch {
      // ignore
    }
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
      addToast('ذخیره شد', `${nextList.length} ویدیو در سرور ثبت شد.`, 'success');
      void refreshTelemetry();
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

  const handleRunServerSnapshot = () => {
    setConfirmDialog({
      title: 'اجرای جاب اسنپ‌شات رسمی در سرور',
      desc: 'سرور بدون فشار به مرورگر گوشی، آمار کل کاربران واجد شرایط، فارم‌های حذف‌شده، کیف‌پول‌های TON و هش امنیتی SHA-256 را محاسبه و ثبت می‌کند.',
      confirmLabel: 'اجرای اسنپ‌شات سرور',
      onConfirm: async () => {
        setSnapshotRunning(true);
        try {
          const resp = await fetch('/api/owner/snapshot/run', {
            method: 'POST',
            headers: buildAdminAuthHeaders(),
          });
          const data = await resp.json().catch(() => null);
          if (resp.ok && data?.ok && data.manifest) {
            setLatestSnapshot(data.manifest as ServerSnapshotManifest);
            addToast('✅ اسنپ‌شات سرور ثبت شد', `${data.manifest.eligibleUsers} کاربر واجد شرایط`, 'levelup');
            void refreshTelemetry();
          }
        } finally {
          setSnapshotRunning(false);
        }
      },
    });
  };

  const handleAddTeamMember = () => {
    const tid = Number(newTeamTid.replace(/[^\d]/g, ''));
    const label = newTeamLabel.trim();
    if (!tid || tid < 10_000 || !label) {
      addToast('اطلاعات ناقص', 'آیدی عددی معتبر و نام عضو تیم را وارد کنید.', 'warning');
      return;
    }
    if (adminTeamMembers.some((m) => m.telegramId === tid)) {
      addToast('تکراری', 'این آیدی قبلاً ثبت شده است.', 'warning');
      return;
    }
    const nextTeam: AdminTeamMember[] = [
      ...adminTeamMembers,
      {
        id: `adm_${tid}`,
        telegramId: tid,
        label,
        role: newTeamRole,
        addedAtIso: new Date().toISOString().slice(0, 10),
      },
    ];
    void persistConfigPatch({ adminTeamMembers: nextTeam }, 'عضو تیم مدیریتی اضافه شد');
    setNewTeamTid('');
    setNewTeamLabel('');
  };

  const canOpenPasswordGate = !envOwnerRaw.trim() || isOwnerUser || isUnlocked;
  if (!canOpenPasswordGate) return null;

  // ===========================================================================
  // MINIMAL 2FA SECURITY GATE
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
                <h2 className="text-[15px] font-black text-white">اتاق فرمان صاحب ربات</h2>
                <p className="text-[11px] font-semibold text-slate-400">احراز هویت امنیتی مالک</p>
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
            {verifyingPassword ? 'در حال بررسی...' : 'ورود به اتاق فرمان'}
          </button>
        </form>
      </div>
    );
  }

  const featureSwitches: ReadonlyArray<{
    key:
      | 'pvpArenaEnabled'
      | 'stockExchangeEnabled'
      | 'luckyBoxesEnabled'
      | 'starsStoreEnabled'
      | 'walletConnectEnabled'
      | 'sponsorQuestsEnabled'
      | 'referralsEnabled'
      | 'retentionNotificationsEnabled';
    label: string;
  }> = [
    { key: 'pvpArenaEnabled', label: '⚔️ نبرد PvP' },
    { key: 'stockExchangeEnabled', label: '📈 تالار بورس' },
    { key: 'luckyBoxesEnabled', label: '🎁 جعبه شانس' },
    { key: 'starsStoreEnabled', label: '⭐ فروشگاه استارز' },
    { key: 'walletConnectEnabled', label: '💎 اتصال کیف‌پول' },
    { key: 'sponsorQuestsEnabled', label: '🎯 تسک اسپانسری' },
    { key: 'referralsEnabled', label: '👥 ثبت رفرال' },
    { key: 'retentionNotificationsEnabled', label: '🔔 اعلان هوشمند' },
  ];

  // ===========================================================================
  // 4-TAB 100M+ SCALE MISSION CONTROL PANEL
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
        className="w-full max-w-md h-[93dvh] sm:h-[89dvh] rounded-t-[28px] sm:rounded-[28px] bg-[#0D1424] border-t sm:border border-white/10 flex flex-col overflow-hidden shadow-[0_-20px_60px_rgba(0,0,0,0.92)] text-white relative"
      >
        {/* CLEAN HEADER */}
        <div className="px-4 py-3 bg-[#131C2E] border-b border-white/[0.07] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <RatsRaceLogo variant="emblem" className="w-8 h-8" />
            <div className="min-w-0">
              <h2 className="text-[14.5px] font-black text-white truncate">اتاق فرمان صاحب ربات</h2>
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400">
                <span className={config.maintenanceMode ? 'text-amber-400' : 'text-emerald-400'}>
                  {config.maintenanceMode ? '● حالت تعمیرات' : '● آنلاین'}
                </span>
                <span>·</span>
                <span dir="ltr" className="font-mono-num text-sky-300">
                  CCU {pulse?.onlineNowCount ?? 0}
                </span>
                <span>·</span>
                <span dir="ltr" className="font-mono-num">
                  {serverHealth?.avgLatencyMs ?? 0}ms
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

        {/* 4 MINIMAL MISSION-CONTROL TABS */}
        <div className="px-3.5 pt-2.5 pb-1.5 bg-[#0D1424] shrink-0">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#141E33] border border-white/[0.06]">
            {(
              [
                { id: 'overview', label: 'داشبورد' },
                { id: 'users', label: 'کاربران و ضدتقلب' },
                { id: 'sponsors', label: 'اسپانسر و محتوا' },
                { id: 'security', label: 'امنیت و ایردراپ' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`owner-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 rounded-xl text-[10.5px] font-black transition truncate px-1 ${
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

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-3.5 pb-8 pt-2 space-y-3.5">
          {/* =================================================================
              TAB 1: REAL-TIME PULSE, KILL SWITCHES & QUEUED BROADCAST
             ================================================================= */}
          {activeTab === 'overview' && (
            <div data-testid="owner-section-stats" className="space-y-3.5">
              {/* 6 LIVE PULSE KPI CARDS */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-[#141E33] border border-white/[0.06] p-3">
                  <div className="text-[10.5px] font-semibold text-slate-400">آنلاین لحظه‌ای / DAU</div>
                  <div dir="ltr" className="text-[18px] font-black font-mono-num text-emerald-300 mt-1 text-right">
                    {(pulse?.onlineNowCount ?? 0).toLocaleString('en-US')}
                    <span className="text-[11px] text-slate-400 font-bold"> / {(pulse?.dauCount ?? 0).toLocaleString('en-US')}</span>
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    ورودی امروز: +{(pulse?.newUsersTodayCount ?? 0).toLocaleString('en-US')}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#141E33] border border-white/[0.06] p-3">
                  <div className="text-[10.5px] font-semibold text-slate-400">کل کاربران واقعی</div>
                  <div dir="ltr" className="text-[18px] font-black font-mono-num text-white mt-1 text-right">
                    {(pulse?.totalUsers ?? 0).toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-sky-300 mt-0.5">
                    پی‌وی فعال: {reachablePvCount.toLocaleString('en-US')}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#141E33] border border-white/[0.06] p-3">
                  <div className="text-[10.5px] font-semibold text-slate-400">درآمد استارز (۲۴ساعت / کل)</div>
                  <div dir="ltr" className="text-[17px] font-black font-mono-num text-amber-300 mt-1 text-right">
                    ⭐ {(pulse?.starsRevenue24h ?? 0).toLocaleString('en-US')}
                    <span className="text-[11px] text-slate-400"> / {(pulse?.totalStarsSpent ?? 0).toLocaleString('en-US')}</span>
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {pulse?.verifiedStarsOrdersCount ?? 0} پرداخت تاییدشده
                  </div>
                </div>

                <div className="rounded-2xl bg-[#141E33] border border-white/[0.06] p-3">
                  <div className="text-[10.5px] font-semibold text-slate-400">کیف‌پول‌های TON متصل</div>
                  <div dir="ltr" className="text-[18px] font-black font-mono-num text-sky-300 mt-1 text-right">
                    {(pulse?.walletsConnectedCount ?? 0).toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    {pulse?.verifiedOnchainTxCount ?? 0} تراکنش آن‌چین
                  </div>
                </div>

                <div className="rounded-2xl bg-[#141E33] border border-white/[0.06] p-3">
                  <div className="text-[10.5px] font-semibold text-slate-400">صف ریسک ضدسیبیل</div>
                  <div
                    dir="ltr"
                    className={`text-[18px] font-black font-mono-num mt-1 text-right ${
                      (pulse?.highRiskUsersCount ?? 0) > 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {(pulse?.highRiskUsersCount ?? 0).toLocaleString('en-US')}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 mt-0.5">
                    Shadow-Ban: {pulse?.restrictedUsers ?? 0} · مسدود: {pulse?.bannedUsers ?? 0}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#141E33] border border-white/[0.06] p-3">
                  <div className="text-[10.5px] font-semibold text-slate-400">سلامت سرور</div>
                  <div dir="ltr" className="text-[14px] font-black font-mono-num text-white mt-1.5 text-right">
                    {serverHealth?.rssMb ?? 0}MB · {serverHealth?.avgLatencyMs ?? 0}ms
                  </div>
                  <div
                    dir="ltr"
                    className={`text-[10px] font-bold font-mono-num mt-1 text-right ${
                      (serverHealth?.errorRatePct ?? 0) > 2 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    5xx Err: {serverHealth?.errorRatePct ?? 0}%
                  </div>
                </div>
              </div>

              {/* GRANULAR FEATURE KILL SWITCHES */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">⚡ کلیدهای قطع اضطراری (Kill Switches)</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 5].map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => void persistConfigPatch({ globalMiningMultiplier: mult }, `ضریب ${mult}x فعال شد`)}
                        className={`px-2 py-0.5 rounded-lg text-[10.5px] font-black font-mono-num transition ${
                          (config.globalMiningMultiplier || 1) === mult
                            ? 'bg-[#2492FF] text-white'
                            : 'bg-[#0B111E] text-slate-400'
                        }`}
                      >
                        {mult}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {featureSwitches.map((sw) => {
                    const enabled = config[sw.key] !== false;
                    return (
                      <button
                        key={sw.key}
                        type="button"
                        onClick={() =>
                          void persistConfigPatch(
                            { [sw.key]: !enabled },
                            `${sw.label}: ${!enabled ? 'فعال شد' : 'موقتاً قطع شد'}`
                          )
                        }
                        className={`rounded-xl px-2.5 py-2 flex items-center justify-between border transition ${
                          enabled
                            ? 'bg-[#0B111E] border-emerald-500/25 text-slate-200'
                            : 'bg-rose-500/10 border-rose-500/35 text-rose-300'
                        }`}
                      >
                        <span className="font-bold truncate">{sw.label}</span>
                        <span className={`text-[9.5px] font-black ${enabled ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {enabled ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const nextVal = !config.maintenanceMode;
                    setConfirmDialog({
                      title: nextVal ? 'فعال‌سازی حالت تعمیرات کل بات' : 'خروج از حالت تعمیرات',
                      desc: nextVal
                        ? 'دسترسی تمام کاربران عادی تا زمان غیرفعال کردن این سوییچ بسته می‌شود (اکانت شما همچنان باز می‌ماند).'
                        : 'بازی مجدداً برای تمام کاربران باز خواهد شد.',
                      danger: nextVal,
                      confirmLabel: nextVal ? 'روشن کردن تعمیرات' : 'باز کردن بات',
                      onConfirm: () =>
                        persistConfigPatch(
                          { maintenanceMode: nextVal },
                          nextVal ? 'حالت تعمیرات فعال شد' : 'بات مجدداً آنلاین شد'
                        ),
                    });
                  }}
                  className={`w-full py-2 rounded-xl text-[11.5px] font-black border transition ${
                    config.maintenanceMode
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-[#0B111E] border-white/[0.08] text-slate-300 hover:border-amber-400/35'
                  }`}
                >
                  {config.maintenanceMode ? '🛠️ حالت تعمیرات کل فعال است (لمس برای باز کردن)' : '🛠️ فعال‌سازی حالت تعمیرات کل بات'}
                </button>
              </div>

              {/* SEGMENTED BACKGROUND BROADCAST QUEUE */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">📢 کمپین پیام همگانی (صف سرور)</span>
                  <span className="text-[10px] font-bold text-sky-300">هدف‌دار + قابل توقف</span>
                </div>

                {/* Live Broadcast Progress Monitor */}
                {broadcastCampaign &&
                  (broadcastCampaign.status === 'running' || broadcastCampaign.status === 'paused') && (
                    <div className="rounded-xl bg-[#0B111E] border border-sky-400/35 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-black text-sky-300">
                          {broadcastCampaign.status === 'running' ? '● در حال ارسال در صف...' : '❚❚ متوقف‌شده'}
                        </span>
                        <span dir="ltr" className="font-mono-num font-bold text-white">
                          {broadcastCampaign.sentCount} / {broadcastCampaign.totalTargets}
                          {broadcastCampaign.failedCount > 0 ? ` (${broadcastCampaign.failedCount} خطا)` : ''}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#2492FF] transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                ((broadcastCampaign.sentCount + broadcastCampaign.failedCount) /
                                  Math.max(1, broadcastCampaign.totalTargets)) *
                                  100
                              )
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px] font-black">
                        {broadcastCampaign.status === 'running' ? (
                          <button
                            type="button"
                            onClick={() => void handleBroadcastControl('pause')}
                            className="py-1.5 rounded-lg bg-amber-500/20 text-amber-300"
                          >
                            توقف موقت
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleBroadcastControl('resume')}
                            className="py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300"
                          >
                            ادامه ارسال
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleBroadcastControl('cancel')}
                          className="py-1.5 rounded-lg bg-rose-500/20 text-rose-300"
                        >
                          لغو اضطراری
                        </button>
                      </div>
                    </div>
                  )}

                {/* Audience Segmentation */}
                <div className="grid grid-cols-4 gap-1 text-[10px] font-black">
                  {(
                    [
                      { id: 'all', label: 'همه' },
                      { id: 'inactive_3d', label: 'غیرفعال ۳روز+' },
                      { id: 'wallet_connected', label: 'کیف‌پول TON' },
                      { id: 'lang', label: 'زبان خاص' },
                    ] as Array<{ id: BroadcastAudienceSegment; label: string }>
                  ).map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setBroadcastSegment(seg.id)}
                      className={`py-1.5 rounded-xl transition truncate px-1 ${
                        broadcastSegment === seg.id
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#0B111E] text-slate-400'
                      }`}
                    >
                      {seg.label}
                    </button>
                  ))}
                </div>

                {broadcastSegment === 'lang' && (
                  <select
                    value={broadcastTargetLang}
                    onChange={(e) => setBroadcastTargetLang(e.target.value)}
                    className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11.5px] font-bold text-sky-300"
                  >
                    {BROADCAST_LANG_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                )}

                <textarea
                  rows={2}
                  data-testid="owner-broadcast-input"
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  placeholder="متن پیام همگانی..."
                  className="w-full rounded-xl bg-[#0B111E] border border-white/10 px-3 py-2 text-[12px] font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-[#2492FF] resize-none"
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

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="owner-retention-test-send-btn"
                    disabled={broadcastBusy}
                    onClick={() => void handleBroadcastTestPreview()}
                    className="h-9 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-[11.5px] font-bold text-sky-300 transition"
                  >
                    📨 تست به پی‌وی خودم
                  </button>
                  <button
                    type="button"
                    data-testid="owner-send-broadcast-btn"
                    disabled={broadcastBusy}
                    onClick={handleStartBroadcastCampaign}
                    className="h-9 rounded-xl bg-[#2492FF] hover:bg-[#1E82E8] disabled:opacity-50 text-white font-black text-[11.5px] transition"
                  >
                    📢 شروع کمپین
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 2: SERVER-SIDE USER LOOKUP & ANTI-SYBIL SHIELD
             ================================================================= */}
          {activeTab === 'users' && (
            <div data-testid="owner-section-users" className="space-y-3.5">
              {/* ANTI-SYBIL BULK SHIELD */}
              <div className="rounded-2xl bg-[#141E33] border border-rose-500/25 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">🛡️ مرکز ضدسیبیل (ضدفارم ایردراپ)</span>
                  <span dir="ltr" className="text-[11px] font-mono-num font-black text-rose-400">
                    {pulse?.highRiskUsersCount ?? 0} پرریسک
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-400 leading-relaxed">
                  حذف بی‌سروصدا (Shadow-Ban) اکانت‌های با ریسک تقلب ۷۰+ از سهم ایردراپ بدون ایجاد سر و صدا.
                </p>
                <button
                  type="button"
                  disabled={bulkSybilBusy}
                  onClick={handleBulkAntiSybil}
                  className="w-full h-9 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 font-black text-[11.5px] transition"
                >
                  {bulkSybilBusy ? 'در حال اجرا...' : '🛡️ اجرای Shadow-Ban گروهی ریسک ۷۰+'}
                </button>
              </div>

              {/* DIRECT NUMERIC ID ACTION */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2">
                <div className="text-[12.5px] font-black text-white">🎯 اقدام سریع با آیدی عددی</div>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-direct-user-id-input"
                    value={directTargetId}
                    onChange={(e) => setDirectTargetId(e.target.value)}
                    placeholder="Telegram ID"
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
                <div className="grid grid-cols-4 gap-1.5 text-[10px] font-black">
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('gift')}
                    className="py-2 rounded-xl bg-[#2492FF]/20 border border-[#2492FF]/40 text-sky-300"
                  >
                    هدیه سکه
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('shadow_ban')}
                    className="py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300"
                  >
                    Shadow-Ban
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('ban')}
                    className="py-2 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-300"
                  >
                    مسدود دائم
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDirectIdAction('unban')}
                    className="py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300"
                  >
                    رفع محدودی
                  </button>
                </div>
              </div>

              {/* SERVER-SIDE LOOKUP & TOP-25 VIEW */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">🔎 جستجوی مستقیم در دیتابیس سرور</span>
                  <span dir="ltr" className="text-[10.5px] font-mono-num text-slate-400">
                    {usersLoading ? '...' : `${serverUsersTotal.toLocaleString('en-US')} نتیجه`}
                  </span>
                </div>

                <input
                  type="text"
                  data-testid="owner-user-search-input"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="آیدی عددی دقیق، @username یا آدرس کیف‌پول TON..."
                  className="w-full h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11.5px] font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-[#2492FF]"
                />

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'top_whales', label: '۲۵ نهنگ برتر' },
                      { id: 'high_risk', label: 'پرریسک (تقلب)' },
                      { id: 'restricted_banned', label: 'Shadow-Ban / بن' },
                    ] as Array<{ id: ServerUserFilter; label: string }>
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setUserFilter(f.id)}
                      className={`py-1.5 rounded-xl text-[10px] font-black transition ${
                        userFilter === f.id
                          ? 'bg-[#2492FF] text-white'
                          : 'bg-[#0B111E] text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 pt-1 max-h-[38dvh] overflow-y-auto">
                  {serverUsers.length === 0 ? (
                    <div className="text-center py-6 text-[11.5px] text-slate-500 font-bold">
                      {usersLoading ? 'در حال جستجو در سرور...' : 'کاربری با این فیلتر یافت نشد.'}
                    </div>
                  ) : (
                    serverUsers.map((u) => {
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
                                <span className="text-[12px] font-black text-white truncate">
                                  {u.displayName}
                                </span>
                                {u.antiCheatRiskScore >= 50 && (
                                  <span dir="ltr" className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-mono-num font-black">
                                    Risk {u.antiCheatRiskScore}
                                  </span>
                                )}
                                {u.status === 'banned' && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-300 text-[9px] font-black">
                                    مسدود
                                  </span>
                                )}
                                {u.status === 'restricted' && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-black">
                                    Shadow-Ban
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono-num mt-0.5">
                                <span dir="ltr" className="text-sky-300 truncate">{u.username}</span>
                                <span>·</span>
                                <span dir="ltr">ID {u.telegramId}</span>
                              </div>
                            </div>
                            <div dir="ltr" className="text-right shrink-0">
                              <div className="text-[11px] font-black text-amber-300 font-mono-num">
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
                              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-black">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDialog({
                                      title: `هدیه +5M سکه به ${u.username}`,
                                      desc: 'واریز در دیتابیس سرور و لاگ امنیتی ثبت خواهد شد.',
                                      confirmLabel: 'تایید واریز',
                                      onConfirm: () =>
                                        handleServerUserAction(u.telegramId, { addCoins: 5_000_000 }),
                                    })
                                  }
                                  className="py-1.5 rounded-lg bg-[#141E33] text-amber-300"
                                >
                                  +5M سکه
                                </button>
                                {u.status === 'banned' || u.status === 'restricted' ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleServerUserAction(u.telegramId, { newStatus: 'active' })
                                    }
                                    className="col-span-2 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300"
                                  >
                                    رفع محدودیت / فعال‌سازی
                                  </button>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleServerUserAction(u.telegramId, {
                                          newStatus: 'restricted',
                                          reasonFa: 'Shadow-Ban: حذف از ایردراپ',
                                        })
                                      }
                                      className="py-1.5 rounded-lg bg-amber-500/15 text-amber-300"
                                    >
                                      Shadow-Ban
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleServerUserAction(u.telegramId, { newStatus: 'banned' })
                                      }
                                      className="py-1.5 rounded-lg bg-rose-500/15 text-rose-300"
                                    >
                                      مسدود دائم
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 3: SPONSOR AD ENGINE, SERVER PROMOS & EDUCATIONAL VIDEOS
             ================================================================= */}
          {activeTab === 'sponsors' && (
            <div data-testid="owner-section-quests" className="space-y-3.5">
              {/* 1. SPONSOR AD MANAGER (WITH CAP & LANGUAGE TARGETING) */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">🎯 کمپین اسپانسری (سقف + زبان)</span>
                  <span className="text-[10px] font-bold text-emerald-300">{activeSponsorQuests.length} کمپین</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {SPONSOR_PLATFORMS.map((plat) => (
                    <button
                      key={plat.id}
                      type="button"
                      onClick={() => setQuestPlatform(plat.id)}
                      className={`py-2 px-2.5 rounded-xl text-[10.5px] font-bold text-right truncate transition ${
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
                  placeholder="عنوان کمپین اسپانسری..."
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
                      SPONSOR_PLATFORMS.find((p) => p.id === questPlatform)?.placeholder || '@Channel'
                    }
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11px] font-mono-num font-bold text-sky-300"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={questSecretCode}
                    onChange={(e) => setQuestSecretCode(e.target.value.toUpperCase())}
                    placeholder="کد مخفی (اختیاری)"
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11px] font-mono-num font-bold text-amber-300"
                  />
                </div>

                {/* Reward + Max Completions Cap */}
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    dir="ltr"
                    value={questRewardCoins}
                    onChange={(e) => setQuestRewardCoins(Number(e.target.value))}
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11px] font-mono-num font-black text-emerald-300"
                  >
                    <option value={250000}>پاداش: +250K</option>
                    <option value={500000}>پاداش: +500K</option>
                    <option value={1000000}>پاداش: +1M</option>
                    <option value={5000000}>پاداش: +5M</option>
                  </select>
                  <select
                    dir="ltr"
                    value={questMaxCap}
                    onChange={(e) => setQuestMaxCap(Number(e.target.value))}
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11px] font-mono-num font-bold text-amber-300"
                  >
                    <option value={0}>سقف ظرفیت: نامحدود</option>
                    <option value={10000}>سقف: 10,000 نفر</option>
                    <option value={100000}>سقف: 100,000 نفر</option>
                    <option value={500000}>سقف: 500,000 نفر</option>
                    <option value={1000000}>سقف: 1,000,000 نفر</option>
                    <option value={5000000}>سقف: 5,000,000 نفر</option>
                  </select>
                </div>

                {/* Language Targeting Pills */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-slate-400">هدف‌گذاری زبان کاربران:</div>
                  <div className="flex flex-wrap gap-1">
                    {SPONSOR_LANG_OPTIONS.map((opt) => {
                      const active = questTargetLangs.includes(opt.code);
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => toggleSponsorTargetLang(opt.code)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-black transition ${
                            active
                              ? 'bg-[#2492FF] text-white'
                              : 'bg-[#0B111E] text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="owner-add-quest-btn"
                  onClick={handleAddSponsorQuest}
                  className="w-full h-9 rounded-xl bg-[#2492FF] hover:bg-[#1E82E8] text-white font-black text-[12px] transition"
                >
                  + انتشار کمپین اسپانسری
                </button>

                {/* Active Sponsor Campaigns With Live Completion Ratio */}
                {activeSponsorQuests.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {activeSponsorQuests.map((sq) => {
                      const st = getQuestScheduleStatus(sq);
                      const count = sq.currentCompletionsCount || 0;
                      const cap = sq.maxCompletionsCap || 0;
                      const pct = cap > 0 ? Math.min(100, Math.round((count / cap) * 100)) : 0;
                      const langsLabel =
                        !sq.targetLanguages || sq.targetLanguages.includes('all')
                          ? '🌍'
                          : sq.targetLanguages.map((l) => l.toUpperCase()).join(',');

                      return (
                        <div
                          key={sq.id}
                          className="rounded-xl bg-[#0B111E] px-3 py-2 space-y-1.5 text-[11px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-white truncate">{sq.titleFa}</div>
                              <div dir="ltr" className="text-[10px] font-mono-num text-slate-400 truncate">
                                {langsLabel} · {count.toLocaleString('en-US')}
                                {cap > 0 ? ` / ${cap.toLocaleString('en-US')}` : ' تکمیل'} ·{' '}
                                {st === 'paused' ? 'متوقف' : st === 'cap_reached' ? 'تکمیل ظرفیت' : 'فعال'}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  ownerToggleSponsorQuestPause(sq.id);
                                  void persistSponsorQuests(useGameStore.getState().customSponsorQuests || []);
                                }}
                                className="px-2 py-1 rounded-lg bg-white/[0.06] text-[10px] font-bold text-slate-300"
                              >
                                {sq.isPaused ? 'فعال' : 'توقف'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  ownerRemoveSponsorQuest(sq.id);
                                  void persistSponsorQuests(useGameStore.getState().customSponsorQuests || []);
                                }}
                                className="px-2 py-1 rounded-lg bg-rose-500/15 text-[10px] font-bold text-rose-300"
                              >
                                حذف
                              </button>
                            </div>
                          </div>
                          {cap > 0 && (
                            <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                              <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. SERVER-AUTHORITATIVE PROMO CODES (ZERO LOCALSTORAGE) */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">🎁 کد هدیه (ذخیره مستقیم در سرور)</span>
                  <span className="text-[10px] font-bold text-slate-400">{promoCodes.length} کد</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="owner-promo-code-input"
                    value={newPromoCodeStr}
                    onChange={(e) => setNewPromoCodeStr(e.target.value.toUpperCase())}
                    placeholder="VIP100"
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2 text-[11px] font-mono-num font-black text-white text-center"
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
                  </select>
                  <select
                    dir="ltr"
                    value={newPromoMaxUses}
                    onChange={(e) => setNewPromoMaxUses(Number(e.target.value))}
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2 text-[11px] font-mono-num font-bold text-slate-200"
                  >
                    <option value={500}>500 نفر</option>
                    <option value={5000}>5,000 نفر</option>
                    <option value={50000}>50,000 نفر</option>
                    <option value={1000000}>1M نفر</option>
                  </select>
                </div>

                <button
                  type="button"
                  data-testid="owner-create-promo-btn"
                  disabled={promoBusy}
                  onClick={() => void handleCreateServerPromo()}
                  className="w-full h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-[12px] transition"
                >
                  + ساخت کد هدیه در سرور
                </button>

                {promoCodes.length > 0 && (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {promoCodes.map((p) => (
                      <div
                        key={p.code}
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
                          onClick={() => void handleDeleteServerPromo(p.code)}
                          className="text-rose-400 text-[10.5px] font-bold"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. EDUCATIONAL VIDEOS */}
              <div
                data-testid="owner-educational-videos-manager"
                className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">🎬 ویدیوهای آموزشی منو</span>
                  <span className="text-[10px] font-bold text-slate-400">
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
                    className="flex-1 h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11px] font-mono-num text-sky-300"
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
            </div>
          )}

          {/* =================================================================
              TAB 4: SECURITY, SERVER SNAPSHOT, TREASURY LOCK, RBAC & AUDIT LOG
             ================================================================= */}
          {activeTab === 'security' && (
            <div data-testid="owner-section-economy" className="space-y-3.5">
              {/* 1. AIRDROP PHASE & SERVER-SIDE SNAPSHOT JOB */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="text-[12.5px] font-black text-white">💎 فاز ایردراپ و اسنپ‌شات سمت سرور</div>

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
                        if (config.airdropPhase === ph.id) return;
                        setConfirmDialog({
                          title: `تغییر فاز ایردراپ به «${ph.label}»`,
                          desc: 'این تغییر بلافاصله روی تمام کاربران اعمال شده و هشدار امنیتی به پی‌وی شما ارسال می‌شود.',
                          danger: ph.id !== 'mining',
                          confirmLabel: `تایید فاز ${ph.label}`,
                          onConfirm: async () => {
                            await persistConfigPatch(
                              {
                                airdropPhase: ph.id,
                                snapshotApprovedByOwner: ph.id === 'claim',
                              },
                              `فاز ایردراپ: ${ph.label}`
                            );
                            if (ph.id !== 'mining') setTab('airdrop');
                          },
                        });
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
                  data-testid="owner-run-snapshot-btn"
                  disabled={snapshotRunning}
                  onClick={handleRunServerSnapshot}
                  className="w-full h-9 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 font-black text-[11.5px] transition"
                >
                  {snapshotRunning ? 'در حال محاسبه در سرور...' : '⚡ اجرای جاب اسنپ‌شات رسمی در سرور'}
                </button>

                {latestSnapshot && (
                  <div className="rounded-xl bg-[#0B111E] border border-white/[0.06] p-2.5 space-y-1 text-[10.5px]">
                    <div className="flex items-center justify-between text-emerald-400 font-black">
                      <span>آخرین اسنپ‌شات تاییدشده</span>
                      <span dir="ltr" className="font-mono-num">
                        {latestSnapshot.createdAtIso.slice(0, 16).replace('T', ' ')} UTC
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-slate-300 font-semibold">
                      <span>واجد شرایط: {latestSnapshot.eligibleUsers.toLocaleString('en-US')}</span>
                      <span>حذف/ضدسیبیل: {latestSnapshot.disqualifiedOrRiskyUsers.toLocaleString('en-US')}</span>
                      <span>کیف‌پول TON: {latestSnapshot.walletsConnected.toLocaleString('en-US')}</span>
                      <span>استارز کل: ⭐ {latestSnapshot.totalStarsSpent.toLocaleString('en-US')}</span>
                    </div>
                    <div dir="ltr" className="text-[9.5px] font-mono-num text-slate-500 truncate">
                      SHA256: {latestSnapshot.integrityHashSha256}
                    </div>
                  </div>
                )}
              </div>

              {/* 2. LOCKED TREASURY WALLET, LEADERBOARD SHIELD & MORSE OVERRIDE */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">🔒 قفل خزانه TON و اعتبار لیدربورد</span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[9.5px] font-black">
                    Read-Only
                  </span>
                </div>

                <div className="rounded-xl bg-[#0B111E] border border-white/[0.07] px-3 py-2 space-y-1">
                  <div className="text-[10px] font-bold text-slate-400">
                    کیف‌پول مادر خزانه (قابل تغییر فقط از فایل امن env سرور):
                  </div>
                  <div dir="ltr" className="text-[11px] font-mono-num font-bold text-sky-300 truncate">
                    {config.tonTreasuryWallet}
                  </div>
                </div>

                <label className="rounded-xl bg-[#0B111E] px-3 py-2.5 flex items-center justify-between cursor-pointer text-[11.5px]">
                  <span className="font-bold text-slate-200">حذف خودکار اکانت مالک از لیدربورد عمومی</span>
                  <input
                    type="checkbox"
                    checked={config.excludeOwnerFromLeaderboard !== false}
                    onChange={(e) =>
                      void persistConfigPatch(
                        { excludeOwnerFromLeaderboard: e.target.checked },
                        e.target.checked ? 'اکانت مالک از لیدربورد مخفی شد' : 'نمایش در لیدربورد فعال شد'
                      )
                    }
                    className="w-4 h-4 accent-[#2492FF]"
                  />
                </label>

                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    dir="ltr"
                    value={morseInput}
                    onChange={(e) => setMorseInput(e.target.value.toUpperCase())}
                    placeholder="کد مورس سفارشی (AUTO)"
                    className="flex-1 h-9 rounded-xl bg-[#0B111E] border border-white/10 px-3 text-[11.5px] font-mono-num font-bold text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      void persistConfigPatch(
                        { dailyMorseWord: morseInput.trim().toUpperCase() || 'AUTO' },
                        'کد مورس ذخیره شد'
                      )
                    }
                    className="px-3.5 h-9 rounded-xl bg-[#2492FF] text-white font-black text-[11px] shrink-0"
                  >
                    ذخیره مورس
                  </button>
                </div>
              </div>

              {/* 3. TEAM RBAC ROLES (LIMITED ACCESS — NO TREASURY / NO AIRDROP) */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">👥 تیم مدیریتی محدود (RBAC)</span>
                  <span className="text-[10px] font-bold text-slate-400">{adminTeamMembers.length} عضو</span>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    value={newTeamTid}
                    onChange={(e) => setNewTeamTid(e.target.value)}
                    placeholder="Telegram ID"
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11px] font-mono-num text-white"
                  />
                  <input
                    type="text"
                    value={newTeamLabel}
                    onChange={(e) => setNewTeamLabel(e.target.value)}
                    placeholder="نام ادمین"
                    className="h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11.5px] text-white"
                  />
                </div>
                <div className="flex gap-1.5">
                  <select
                    value={newTeamRole}
                    onChange={(e) => setNewTeamRole(e.target.value as AdminTeamRole)}
                    className="flex-1 h-9 rounded-xl bg-[#0B111E] border border-white/10 px-2.5 text-[11px] font-bold text-sky-300"
                  >
                    <option value="sponsor_manager">مدیر اسپانسر (فقط کمپین تسک)</option>
                    <option value="moderator">ناظر / پشتیبانی (بدون دسترسی مالی)</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddTeamMember}
                    className="px-4 h-9 rounded-xl bg-[#2492FF] text-white font-black text-[11px]"
                  >
                    + افزودن
                  </button>
                </div>

                {adminTeamMembers.length > 0 && (
                  <div className="space-y-1.5">
                    {adminTeamMembers.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl bg-[#0B111E] px-3 py-2 flex items-center justify-between text-[11px]"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-white">{m.label}</span>
                          <span dir="ltr" className="text-slate-400 font-mono-num mr-1.5 text-[10px]">
                            ({m.telegramId})
                          </span>
                          <div className="text-[9.5px] text-sky-300 font-bold">
                            {m.role === 'sponsor_manager' ? 'مدیر اسپانسر' : 'ناظر / پشتیبانی'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void persistConfigPatch(
                              { adminTeamMembers: adminTeamMembers.filter((x) => x.id !== m.id) },
                              'دسترسی عضو تیم حذف شد'
                            )
                          }
                          className="text-rose-400 text-[10.5px] font-bold"
                        >
                          حذف
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. IMMUTABLE SECURITY AUDIT LOG */}
              <div className="rounded-2xl bg-[#141E33] border border-white/[0.07] p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-white">📜 لاگ امنیتی تغییرات (Audit Log)</span>
                  <span className="text-[10px] font-bold text-slate-400">غیرقابل حذف</span>
                </div>
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {auditLogs.length === 0 ? (
                    <div className="text-center py-4 text-[11px] text-slate-500 font-semibold">
                      هنوز رویداد مدیریتی ثبت نشده است.
                    </div>
                  ) : (
                    auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl bg-[#0B111E] px-3 py-2 text-[10.5px] space-y-0.5 border border-white/[0.04]"
                      >
                        <div className="flex items-center justify-between">
                          <span dir="ltr" className="font-mono-num font-black text-sky-300 text-[9.5px]">
                            {log.action}
                          </span>
                          <span dir="ltr" className="font-mono-num text-slate-500 text-[9.5px]">
                            {formatShortTime(log.createdAtMs)}
                          </span>
                        </div>
                        <div className="text-slate-300 font-semibold leading-snug">{log.detail}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2-STEP SAFETY CONFIRMATION DIALOG */}
        {confirmDialog && (
          <div
            onClick={() => setConfirmDialog(null)}
            className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl bg-[#151F35] border border-white/15 p-5 space-y-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.95)]"
            >
              <h3 className="text-[14.5px] font-black text-white">{confirmDialog.title}</h3>
              <p className="text-[12px] font-semibold text-slate-300 leading-relaxed">
                {confirmDialog.desc}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="h-10 rounded-xl bg-white/[0.08] text-slate-200 font-bold text-[12px]"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const fn = confirmDialog.onConfirm;
                    setConfirmDialog(null);
                    void fn();
                  }}
                  className={`h-10 rounded-xl font-black text-[12px] text-white ${
                    confirmDialog.danger
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-[#2492FF] hover:bg-[#1E82E8]'
                  }`}
                >
                  {confirmDialog.confirmLabel || 'تایید'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
