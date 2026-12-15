import React, { useEffect, useMemo, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import {
  COMMUNITY_LEAGUE_PAGES_ORDER,
  COMMUNITY_STAR_SUPPORT_PACKS,
  CommunityLeagueId,
  CommunityTimeframe,
  TelegramCommunity,
  formatCommunityExactCoins,
  getCommunitiesForLeaguePage,
  getCommunityLeagueSpec,
  getCommunityTimeframeCoins,
  getFounderPublicLabel,
  getLeagueSpecById,
  getRandomStarSponsoredCommunities,
  parseAndValidateTelegramChannelInput,
  searchCommunities,
  sortCommunitiesByTimeframe,
  stripLegacyMockCommunities,
} from '../shared/lib/communitiesEngine';
import {
  FullTextSearchIndex,
  fetchJsonWithDedupAndTimeout,
  useDebouncedValue,
} from '../shared/lib/performanceMonitor';
import { isRtlLanguage } from '../shared/i18n/dictionaries';
import { getCommunityEmptyI18n, getGamificationI18n } from '../shared/i18n/gamificationI18n';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import {
  buildUserAuthHeaders,
  isSyntheticGuestTelegramId,
} from '../shared/lib/tonAndTelegramClientUtils';
import { GoldCoinIcon } from './HeaderStatsWidget';

interface LiveTelegramChannelProfile {
  slug: string;
  handle: string;
  channelUrl: string;
  title: string;
  description: string;
  subscribersCount: number;
  isVerified: boolean;
  avatarUrl: string;
  hasRealTelegramPhoto: boolean;
}

/**
 * Minimal, clean League Shield Icon
 */
const LeagueShieldIcon: React.FC<{ leagueId: CommunityLeagueId; className?: string }> = ({
  leagueId,
  className = 'w-6 h-6',
}) => {
  const colors: Record<CommunityLeagueId, { top: string; bottom: string; stroke: string }> = {
    bronze: { top: '#F59E0B', bottom: '#9A3412', stroke: '#FDBA74' },
    silver: { top: '#E2E8F0', bottom: '#475569', stroke: '#F8FAFC' },
    gold: { top: '#FDE047', bottom: '#B45309', stroke: '#FEF08A' },
    platinum: { top: '#38BDF8', bottom: '#1D4ED8', stroke: '#BAE6FD' },
    diamond: { top: '#E879F9', bottom: '#4338CA', stroke: '#F5D0FE' },
  };
  const c = colors[leagueId];

  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`shield_${leagueId}`} x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor={c.top} />
          <stop offset="100%" stopColor={c.bottom} />
        </linearGradient>
      </defs>
      <path
        d="M16 2.5L27.5 7.2V15.8C27.5 22.8 22.6 28.1 16 30C9.4 28.1 4.5 22.8 4.5 15.8V7.2L16 2.5Z"
        fill={`url(#shield_${leagueId})`}
        stroke={c.stroke}
        strokeWidth="1.6"
      />
      <path
        d="M16 8.2L18.1 12.6L23 13.2L19.4 16.5L20.3 21.3L16 18.9L11.7 21.3L12.6 16.5L9 13.2L13.9 12.6L16 8.2Z"
        fill="#FFFFFF"
        fillOpacity="0.92"
      />
    </svg>
  );
};

export const CommunitiesView: React.FC<{ onBackToCity?: () => void }> = ({ onBackToCity }) => {
  const lang = useGameStore((s) => s.lang);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const rawCommunitiesList = useGameStore((s) => s.communitiesList);
  const joinedCommunityId = useGameStore((s) => s.joinedCommunityId);
  const lifetimeMinedCheese = useGameStore((s) => s.lifetimeMinedCheese);
  const subscribedChannelHandles = useGameStore((s) => s.subscribedChannelHandles);
  const markChannelSubscribed = useGameStore((s) => s.markChannelSubscribed);
  const joinCommunityAfterChannelVerify = useGameStore((s) => s.joinCommunityAfterChannelVerify);
  const leaveCommunity = useGameStore((s) => s.leaveCommunity);
  const registerTelegramChannelCommunity = useGameStore((s) => s.registerTelegramChannelCommunity);
  const updateCommunityFounderSettings = useGameStore((s) => s.updateCommunityFounderSettings);
  const supportCommunityWithStars = useGameStore((s) => s.supportCommunityWithStars);
  const addToast = useGameStore((s) => s.addToast);
  const characterLevel = useGameStore((s) => s.characterLevel);

  const gT = getGamificationI18n(lang);
  const emptyT = getCommunityEmptyI18n(lang);
  const isRtl = isRtlLanguage(lang);

  const communitiesList = useMemo(
    () => stripLegacyMockCommunities(rawCommunitiesList),
    [rawCommunitiesList]
  );

  // Sync live registered communities from backend on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/communities')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.ok || !Array.isArray(data.communities)) return;
        const serverComms: TelegramCommunity[] = data.communities
          .map((sc: Record<string, unknown>) => ({
            id: String(sc.id || ''),
            name: String(sc.channelName || sc.name || ''),
            channelUsername: String(sc.channelUsername || ''),
            channelUrl: String(sc.channelUrl || ''),
            avatarUrl: String(sc.avatarUrl || ''),
            descriptionFa: String(sc.descriptionFa || ''),
            founderUsername: String(sc.founderName || sc.founderUsername || ''),
            founderDisplayName: String(sc.founderName || sc.founderDisplayName || ''),
            isFounderHidden: Boolean(sc.isFounderHidden),
            botAdminVerified: true,
            membersCount: Math.max(1, Number(sc.membersCount) || 1),
            coinsAllTime: Math.max(0, Number(sc.coinsAllTime) || 0),
            coinsWeekly: Math.max(0, Number(sc.coinsWeekly) || 0),
            coinsDaily: Math.max(0, Number(sc.coinsDaily) || 0),
            starsSupported: Math.max(0, Number(sc.starsSupportPool ?? sc.starsSupported) || 0),
          }))
          .filter((c: TelegramCommunity) => c.id && c.channelUsername);

        const cleanedServer = stripLegacyMockCommunities(serverComms);
        const currentLocal = stripLegacyMockCommunities(useGameStore.getState().communitiesList);
        const mergedMap = new Map<string, TelegramCommunity>();
        for (const item of cleanedServer) {
          mergedMap.set(item.id, item);
        }
        for (const item of currentLocal) {
          const existing = mergedMap.get(item.id);
          mergedMap.set(item.id, existing ? { ...existing, ...item } : item);
        }
        useGameStore.setState({ communitiesList: Array.from(mergedMap.values()) });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const joinedCommunity = useMemo(
    () => communitiesList.find((c) => c.id === joinedCommunityId) || null,
    [communitiesList, joinedCommunityId]
  );

  const isMember = Boolean(joinedCommunity);

  // Active League for `< League >` Header
  const [activeLeagueId, setActiveLeagueId] = useState<CommunityLeagueId>(() =>
    joinedCommunity
      ? getCommunityLeagueSpec(joinedCommunity.coinsAllTime + lifetimeMinedCheese).id
      : 'bronze'
  );

  useEffect(() => {
    if (joinedCommunity) {
      setActiveLeagueId(
        getCommunityLeagueSpec(joinedCommunity.coinsAllTime + lifetimeMinedCheese).id
      );
    }
  }, [joinedCommunity?.id]);

  // Timeframe (`all_time` | `weekly` | `daily`) and Browse Scope (`all` vs `league`)
  const [timeframe, setTimeframe] = useState<CommunityTimeframe>('all_time');
  const [browseScope, setBrowseScope] = useState<'league' | 'all'>('all');

  // Search bar toggle & input with 180ms Debounce
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 180);

  // Selected Community Bottom Sheet
  const [selectedCommunityId, setSelectedCommunityId] = useState<string | null>(null);
  const [channelWarningText, setChannelWarningText] = useState<string | null>(null);

  // Create Channel Sheet (`+` button)
  const [showOwnerSheet, setShowOwnerSheet] = useState(false);
  const [channelInput, setChannelInput] = useState('');
  const debouncedChannelInput = useDebouncedValue(channelInput, 220);
  const [hideFounderOnCreate, setHideFounderOnCreate] = useState(false);
  const [botAdminConfirmed, setBotAdminConfirmed] = useState(true);
  const [creatorOwnershipConfirmed, setCreatorOwnershipConfirmed] = useState(true);
  const [createErrorText, setCreateErrorText] = useState<string | null>(null);
  const [liveChannelProfile, setLiveChannelProfile] = useState<LiveTelegramChannelProfile | null>(
    null
  );
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);

  const parsedChannelPreview = useMemo(
    () => parseAndValidateTelegramChannelInput(debouncedChannelInput),
    [debouncedChannelInput]
  );

  useEffect(() => {
    if (!parsedChannelPreview.isValid) {
      setLiveChannelProfile(null);
      setIsFetchingProfile(false);
      return;
    }

    let cancelled = false;
    setIsFetchingProfile(true);
    const controller = new AbortController();

    fetchJsonWithDedupAndTimeout<LiveTelegramChannelProfile>(
      `/api/telegram/channel-profile?handle=${encodeURIComponent(parsedChannelPreview.cleanHandle)}`,
      { timeoutMs: 6000, signal: controller.signal }
    )
      .then((data) => {
        if (!cancelled) setLiveChannelProfile(data);
      })
      .catch(() => {
        if (!cancelled) {
          setLiveChannelProfile({
            slug: parsedChannelPreview.cleanHandle.replace(/^@/, ''),
            handle: parsedChannelPreview.cleanHandle,
            channelUrl: parsedChannelPreview.channelUrl,
            title: parsedChannelPreview.suggestedTitle,
            description: '',
            subscribersCount: 1,
            isVerified: false,
            avatarUrl: parsedChannelPreview.avatarUrl,
            hasRealTelegramPhoto: false,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setIsFetchingProfile(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [
    parsedChannelPreview.isValid,
    parsedChannelPreview.cleanHandle,
    parsedChannelPreview.channelUrl,
    parsedChannelPreview.suggestedTitle,
    parsedChannelPreview.avatarUrl,
  ]);

  const activeLeagueSpec = useMemo(() => getLeagueSpecById(activeLeagueId), [activeLeagueId]);
  const activeLeagueIndex = useMemo(
    () => COMMUNITY_LEAGUE_PAGES_ORDER.findIndex((l) => l.id === activeLeagueId),
    [activeLeagueId]
  );

  const leagueCommunities = useMemo(
    () =>
      getCommunitiesForLeaguePage(
        communitiesList,
        activeLeagueId,
        timeframe,
        joinedCommunityId,
        lifetimeMinedCheese
      ),
    [communitiesList, activeLeagueId, timeframe, joinedCommunityId, lifetimeMinedCheese]
  );

  // 19. Inverted Full-Text Search Index (replaces linear LIKE/.includes scan with O(1) prefix & token index)
  const communityFtsIndex = useMemo(
    () =>
      new FullTextSearchIndex(communitiesList, (c) => [
        c.name,
        c.channelUsername,
        c.founderDisplayName,
        c.founderUsername,
        c.descriptionFa,
      ]),
    [communitiesList]
  );

  const searchedCommunities = useMemo(() => {
    const q = debouncedSearchQuery.trim();
    const filtered = q ? communityFtsIndex.search(q) : searchCommunities(communitiesList, q);
    return sortCommunitiesByTimeframe(filtered, timeframe, joinedCommunityId, lifetimeMinedCheese);
  }, [communitiesList, communityFtsIndex, debouncedSearchQuery, timeframe, joinedCommunityId, lifetimeMinedCheese]);

  // Random Stars-promoted communities for users who haven't joined any community yet
  const sponsoredOnboardingCommunities = useMemo(
    () => getRandomStarSponsoredCommunities(communitiesList, 8, 42),
    [communitiesList]
  );

  const allSortedCommunities = useMemo(
    () => sortCommunitiesByTimeframe(communitiesList, timeframe, joinedCommunityId, lifetimeMinedCheese),
    [communitiesList, timeframe, joinedCommunityId, lifetimeMinedCheese]
  );

  const displayedCommunities = useMemo(() => {
    if (debouncedSearchQuery.trim()) return searchedCommunities;
    if (browseScope === 'all') {
      return allSortedCommunities.length > 0 ? allSortedCommunities : sponsoredOnboardingCommunities;
    }
    if (!isMember) {
      return sponsoredOnboardingCommunities.length > 0
        ? sponsoredOnboardingCommunities
        : allSortedCommunities;
    }
    return leagueCommunities;
  }, [
    debouncedSearchQuery,
    searchedCommunities,
    browseScope,
    allSortedCommunities,
    isMember,
    sponsoredOnboardingCommunities,
    leagueCommunities,
  ]);

  const selectedCommunity = useMemo(
    () => communitiesList.find((c) => c.id === selectedCommunityId) || null,
    [communitiesList, selectedCommunityId]
  );

  const isSelectedChannelSubscribed = useMemo(() => {
    if (!selectedCommunity) return false;
    const normalized = selectedCommunity.channelUsername.trim().toLowerCase();
    return subscribedChannelHandles.some((h) => h.trim().toLowerCase() === normalized);
  }, [selectedCommunity, subscribedChannelHandles]);

  const handleStepLeague = (delta: number) => {
    const nextIdx = activeLeagueIndex + delta;
    if (nextIdx >= 0 && nextIdx < COMMUNITY_LEAGUE_PAGES_ORDER.length) {
      setActiveLeagueId(COMMUNITY_LEAGUE_PAGES_ORDER[nextIdx].id);
    }
  };

  const handleOpenCommunity = (comm: TelegramCommunity) => {
    setChannelWarningText(null);
    setSelectedCommunityId(comm.id);
  };

  const handleJoinClick = async (comm: TelegramCommunity) => {
    const normalized = comm.channelUsername.trim().toLowerCase();
    const isSubbed = subscribedChannelHandles.some((h) => h.trim().toLowerCase() === normalized);

    if (!isSubbed) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      setChannelWarningText(gT.commNotSubscribedWarn(comm.channelUsername));
      return;
    }

    const stPre = useGameStore.getState();
    if (
      normalized &&
      stPre.telegramId > 0 &&
      !isSyntheticGuestTelegramId(stPre.telegramId)
    ) {
      try {
        const verifyRes = await fetch('/api/telegram/verify-channel-member', {
          method: 'POST',
          headers: buildUserAuthHeaders(),
          body: JSON.stringify({
            telegramId: stPre.telegramId,
            channelUsername: comm.channelUsername,
          }),
        });
        const verifyJson = (await verifyRes.json().catch(() => null)) as {
          ok?: boolean;
          isMember?: boolean;
          mode?: string;
        } | null;
        if (
          verifyRes.ok &&
          verifyJson?.ok &&
          verifyJson.mode !== 'bot_not_configured' &&
          !verifyJson.isMember
        ) {
          playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
          setChannelWarningText(gT.commNotSubscribedWarn(comm.channelUsername));
          return;
        }
      } catch {
        // Offline / transient network fallback
      }
    }

    const ok = joinCommunityAfterChannelVerify(comm.id);
    if (ok) {
      playSoundAndHaptic('success', soundEnabled, hapticsEnabled);
      setChannelWarningText(null);
      setSelectedCommunityId(null);
      // Sync updated member count & contribution to backend SQLite with joinOnly authorization
      const st = useGameStore.getState();
      fetch('/api/communities/sync', {
        method: 'POST',
        headers: buildUserAuthHeaders(),
        body: JSON.stringify({
          id: comm.id,
          telegramId: st.telegramId,
          joinOnly: true,
          channelName: comm.name,
          channelUsername: comm.channelUsername,
          channelUrl: comm.channelUrl,
          avatarUrl: comm.avatarUrl,
          descriptionFa: comm.descriptionFa || '',
          founderName: comm.founderDisplayName || comm.founderUsername || '@RatsRaceFounder',
          founderLevel: Math.max(3, st.characterLevel || 3),
          isFounderHidden: comm.isFounderHidden,
          membersCount: (comm.membersCount || 1) + 1,
          coinsAllTime: Math.floor((comm.coinsAllTime || 0) + (st.lifetimeMinedCheese || 0)),
        }),
      }).catch(() => {});
    }
  };

  const handleCreateChannelSubmit = async () => {
    setCreateErrorText(null);
    if (characterLevel < 3) {
      const msg = `برای ثبت جامعه و کانال جدید، باید حداقل به سطح ۳ (Lv.3) رسیده باشید. (سطح فعلی شما: Lv.${characterLevel})`;
      setCreateErrorText(msg);
      addToast('نیاز به سطح ۳ (Lv.3)', msg, 'warning');
      return;
    }
    const parsed = parseAndValidateTelegramChannelInput(channelInput);
    if (!parsed.isValid) {
      setCreateErrorText(gT.commErrInvalidHandle);
      return;
    }

    if (!botAdminConfirmed) {
      setCreateErrorText(gT.commErrBotNotAdmin);
      return;
    }

    if (!creatorOwnershipConfirmed) {
      setCreateErrorText(gT.commErrNotCreator);
      return;
    }

    const finalTitle = liveChannelProfile?.title?.trim() || parsed.suggestedTitle;
    const finalAvatar = liveChannelProfile?.avatarUrl || parsed.avatarUrl;
    const finalSubscribers = liveChannelProfile?.subscribersCount || 1;

    registerTelegramChannelCommunity({
      channelName: finalTitle,
      channelUsername: parsed.cleanHandle,
      channelUrl: parsed.channelUrl,
      avatarUrl: finalAvatar,
      descriptionFa: liveChannelProfile?.description || '',
      isFounderHidden: hideFounderOnCreate,
      membersCount: finalSubscribers,
    });

    const st = useGameStore.getState();
    const commId = `comm_${parsed.cleanHandle.replace(/^@/, '').toLowerCase()}`;
    fetch('/api/communities/sync', {
      method: 'POST',
      headers: buildUserAuthHeaders(),
      body: JSON.stringify({
        id: commId,
        telegramId: st.telegramId || 0,
        channelName: finalTitle,
        channelUsername: parsed.cleanHandle,
        channelUrl: parsed.channelUrl,
        avatarUrl: finalAvatar,
        descriptionFa: liveChannelProfile?.description || '',
        founderName: st.username || '@RatsRaceFounder',
        founderTelegramId: st.telegramId || 0,
        founderLevel: st.characterLevel || 1,
        isFounderHidden: hideFounderOnCreate,
        membersCount: finalSubscribers,
        coinsAllTime: Math.floor(st.lifetimeMinedCheese || 0),
      }),
    }).catch(() => {});

    setShowOwnerSheet(false);
    setChannelInput('');
    setLiveChannelProfile(null);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="communities-view"
      className="min-h-[calc(100dvh-68px)] bg-[#202B43] text-white pt-[76px] pb-24 px-3.5 select-none"
    >
      <div className="max-w-md mx-auto space-y-3">
        {/* ===================================================================
            1. TOP HEADER BAR
           =================================================================== */}
        <div className="flex items-center justify-between pt-1 gap-2">
          <div className="flex items-center gap-1.5">
            {onBackToCity && (
              <button
                type="button"
                data-testid="communities-back-to-city-btn"
                onClick={() => {
                  playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                  onBackToCity();
                }}
                aria-label="بازگشت به شهر"
                className="w-9 h-9 rounded-full bg-[#2D3954] hover:bg-[#364463] flex items-center justify-center text-white/90 active:scale-90 transition"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                  <path
                    d={isRtl ? 'M9 6L15 12L9 18' : 'M15 6L9 12L15 18'}
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
            {/* Search Toggle */}
            <button
              type="button"
              data-testid="communities-search-toggle-btn"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setShowSearchBar((v) => !v);
                if (showSearchBar) setSearchQuery('');
              }}
              aria-label={gT.commSearchPlaceholder}
              className="w-9 h-9 rounded-full bg-[#2D3954] hover:bg-[#364463] flex items-center justify-center text-white/90 active:scale-90 transition"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
                <path
                  d="M20 20L16.5 16.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {/* Center: League Switcher (ONLY if user is a member) */}
          {isMember ? (
            <div
              data-testid="communities-league-header"
              className="flex items-center justify-center gap-3"
            >
              <button
                type="button"
                data-testid="league-prev-btn"
                disabled={activeLeagueIndex <= 0}
                onClick={() => handleStepLeague(-1)}
                aria-label="Prev League"
                className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                  activeLeagueIndex <= 0
                    ? 'text-white/20 cursor-not-allowed'
                    : 'text-white hover:bg-white/10 active:scale-90'
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                  <path
                    d={isRtl ? 'M9 6L15 12L9 18' : 'M15 6L9 12L15 18'}
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <div className="flex items-center gap-2 min-w-[125px] justify-center">
                <LeagueShieldIcon leagueId={activeLeagueSpec.id} className="w-6 h-6 shrink-0" />
                <span className="text-[19px] font-black text-white tracking-tight">
                  {gT.commLeagueNames[activeLeagueSpec.id] || activeLeagueSpec.titleFa}
                </span>
              </div>

              <button
                type="button"
                data-testid="league-next-btn"
                disabled={activeLeagueIndex >= COMMUNITY_LEAGUE_PAGES_ORDER.length - 1}
                onClick={() => handleStepLeague(1)}
                aria-label="Next League"
                className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                  activeLeagueIndex >= COMMUNITY_LEAGUE_PAGES_ORDER.length - 1
                    ? 'text-white/20 cursor-not-allowed'
                    : 'text-white hover:bg-white/10 active:scale-90'
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                  <path
                    d={isRtl ? 'M15 6L9 12L15 18' : 'M9 6L15 12L9 18'}
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          ) : (
            <h1 className="text-[19px] font-black text-white tracking-tight">
              {gT.commHeaderTitle}
            </h1>
          )}

          {/* Register New Telegram Channel Community (`+`) */}
          <button
            type="button"
            data-testid="communities-owner-studio-btn"
            onClick={() => {
              setCreateErrorText(null);
              setShowOwnerSheet(true);
            }}
            aria-label={gT.commRegisterModalTitle}
            className="w-9 h-9 rounded-full bg-[#2492FF] hover:bg-[#1B84EC] flex items-center justify-center text-white active:scale-90 transition shadow-sm"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
              <path
                d="M12 5V19M5 12H19"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Collapsible Search Input */}
        {showSearchBar && (
          <div className="pt-0.5">
            <input
              type="text"
              autoFocus
              data-testid="communities-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={gT.commSearchPlaceholder}
              className="w-full h-[40px] rounded-[14px] bg-[#172136] border border-white/10 px-3.5 text-[13px] text-white placeholder:text-slate-400 outline-none focus:border-[#2492FF]"
            />
          </div>
        )}

        {/* ===================================================================
            2. USER'S OWN COMMUNITY ROW (Only if joined)
           =================================================================== */}
        {isMember && joinedCommunity && (
          <div
            data-testid="my-community-hero-card"
            onClick={() => handleOpenCommunity(joinedCommunity)}
            className="rounded-[16px] bg-[#2D3954] border border-white/10 px-3.5 py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#344260] transition shadow-[0_6px_20px_rgba(0,0,0,0.3)]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={joinedCommunity.avatarUrl}
                alt={joinedCommunity.name}
                className="w-[46px] h-[46px] rounded-full object-cover bg-[#172136] shrink-0"
              />
              <div className="min-w-0 text-start">
                <div dir="auto" className="text-[15px] font-black text-white truncate">
                  {joinedCommunity.name}
                </div>
                <div dir="ltr" className="flex items-center gap-1.5 mt-0.5">
                  <GoldCoinIcon className="w-4 h-4" />
                  <span className="text-[13px] font-bold text-[#FFC83D] font-mono-num">
                    {formatCommunityExactCoins(
                      getCommunityTimeframeCoins(
                        joinedCommunity,
                        timeframe,
                        joinedCommunityId,
                        lifetimeMinedCheese
                      )
                    )}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              data-testid="squad-invite-friends-btn"
              onClick={(e) => {
                e.stopPropagation();
                const st = useGameStore.getState();
                const botUser = (st.botOwnerConfig?.botUsername || 'RatsRaceBot').replace(/^@/, '');
                const inviteUrl = `https://t.me/${botUser}?start=comm_${joinedCommunity.id}_ref_${st.telegramId || 0}`;
                navigator.clipboard?.writeText(inviteUrl).catch(() => {});
                addToast(gT.commInviteCopiedToastTitle, inviteUrl, 'success');
              }}
              className="px-3.5 py-2 rounded-xl bg-[#2492FF] hover:bg-[#1B84EC] text-white text-[12px] font-bold shrink-0 active:scale-95 transition"
            >
              {gT.commInviteBtn}
            </button>
          </div>
        )}

        {/* COMMUNITY VALUE BANNER (For players who haven't joined yet) */}
        {!isMember && (
          <div className="rounded-[16px] bg-gradient-to-br from-[#283B63] via-[#213152] to-[#19243D] border border-sky-400/25 p-3.5 space-y-2 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-black text-white">
                {lang === 'fa' ? '🏛️ به یک جامعه قدرتمند بپیوند!' : '🏛️ Join a Colony Community!'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/35 text-[10px] font-black text-sky-200">
                {communitiesList.length} {lang === 'fa' ? 'جامعه فعال' : 'Active'}
              </span>
            </div>
            <p className="text-[11.5px] text-slate-300 leading-relaxed">
              {lang === 'fa'
                ? 'با عضویت در جامعه، تمام سکه‌های استخراجی تو به امتیاز تیمی اضافه می‌شود و در لیگ‌های برنز تا الماس رقابت می‌کنید. در سطح ۳+ می‌توانی کانال خودت را با دکمه (+) ثبت کنی.'
                : 'Your mined coins boost your squad across Bronze-to-Diamond leagues. Reach Lv.3+ to register your own Telegram channel with the (+) button.'}
            </p>
          </div>
        )}

        {/* BROWSE SCOPE PILL: ALL COMMUNITIES VS BY LEAGUE */}
        {communitiesList.length > 0 && isMember && (
          <div className="grid grid-cols-2 gap-1.5 rounded-[13px] bg-[#172136] p-1 border border-white/[0.06]">
            <button
              type="button"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setBrowseScope('all');
              }}
              className={`h-[32px] rounded-[9px] text-[12px] font-bold transition ${
                browseScope === 'all'
                  ? 'bg-[#2492FF] text-white shadow-sm'
                  : 'text-[#8E9EB8] hover:text-white'
              }`}
            >
              {lang === 'fa' ? `همه جوامع (${communitiesList.length})` : `All (${communitiesList.length})`}
            </button>
            <button
              type="button"
              onClick={() => {
                playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                setBrowseScope('league');
              }}
              className={`h-[32px] rounded-[9px] text-[12px] font-bold transition ${
                browseScope === 'league'
                  ? 'bg-[#2492FF] text-white shadow-sm'
                  : 'text-[#8E9EB8] hover:text-white'
              }`}
            >
              {lang === 'fa'
                ? `لیگ ${gT.commLeagueNames[activeLeagueSpec.id] || activeLeagueSpec.titleFa}`
                : `${gT.commLeagueNames[activeLeagueSpec.id] || activeLeagueSpec.titleFa} League`}
            </button>
          </div>
        )}

        {/* ===================================================================
            3. TIMEFRAME TABS (Only if joined)
           =================================================================== */}
        {isMember && (
          <div
            data-testid="communities-timeframe-tabs"
            className="grid grid-cols-3 rounded-[14px] bg-[#172136] p-1 border border-white/[0.06]"
          >
            {(
              [
                { id: 'all_time', label: gT.commTimeframeMonth },
                { id: 'weekly', label: gT.commTimeframeWeek },
                { id: 'daily', label: gT.commTimeframeDay },
              ] as const
            ).map((tab) => {
              const active = timeframe === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-testid={`timeframe-tab-${tab.id}`}
                  onClick={() => setTimeframe(tab.id)}
                  className={`h-[34px] rounded-[10px] text-[13px] font-bold transition ${
                    active ? 'bg-[#2D3954] text-white shadow-sm' : 'text-[#8E9EB8] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* ===================================================================
            4. UNIFIED COMMUNITIES LIST (Exact #2D3954 Slate Table Style)
           =================================================================== */}
        <div
          data-testid="league-communities-list"
          className="w-full rounded-[16px] bg-[#2D3954] border border-white/10 overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
        >
          {displayedCommunities.length === 0 ? (
            <div
              data-testid="communities-empty-state"
              className="px-5 py-10 flex flex-col items-center justify-center text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-full bg-[#172136] border border-white/10 flex items-center justify-center text-[#2492FF]">
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                  <path
                    d="M17 20C17 18.3431 14.7614 17 12 17C9.23858 17 7 18.3431 7 20M21 17C21 15.7702 19.7659 14.7129 18 14.25M3 17C3 15.7702 4.2341 14.7129 6 14.25M18 10C19.6569 10 21 8.65685 21 7C21 5.34315 19.6569 4 18 4M6 10C4.34315 10 3 8.65685 3 7C3 5.34315 4.34315 4 6 4M12 14C13.933 14 15.5 12.433 15.5 10.5C15.5 8.567 13.933 7 12 7C10.067 7 8.5 8.567 8.5 10.5C8.5 12.433 10.067 14 12 14Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              {debouncedSearchQuery.trim() ? (
                <p className="text-[13.5px] font-bold text-[#9BAAC4]">{emptyT.emptySearchTitle}</p>
              ) : (
                <>
                  <h3 className="text-[15px] font-black text-white">{emptyT.emptyListTitle}</h3>
                  <p className="text-[12px] text-[#9BAAC4] max-w-xs leading-relaxed">
                    {emptyT.emptyListDesc}
                  </p>
                  <button
                    type="button"
                    data-testid="empty-state-register-channel-btn"
                    onClick={() => {
                      setCreateErrorText(null);
                      setShowOwnerSheet(true);
                    }}
                    className="mt-1 px-4 py-2.5 rounded-xl bg-[#2492FF] hover:bg-[#1B84EC] text-white font-black text-[12.5px] active:scale-95 transition shadow-md"
                  >
                    {emptyT.registerChannelBtn}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-white/[0.08]">
              {displayedCommunities.map((comm, index) => {
                const rank = index + 1;
                const score = getCommunityTimeframeCoins(
                  comm,
                  timeframe,
                  joinedCommunityId,
                  lifetimeMinedCheese
                );
                const isMyComm = comm.id === joinedCommunityId;

                return (
                  <button
                    key={comm.id}
                    type="button"
                    data-testid={`community-row-${comm.id}`}
                    onClick={() => handleOpenCommunity(comm)}
                    className={`w-full px-3.5 py-3 flex items-center justify-between gap-3 text-start transition ${
                      isMyComm
                        ? 'bg-amber-500/15'
                        : 'hover:bg-white/[0.04] active:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {isMember && (
                        <span
                          dir="ltr"
                          className={`w-5 text-center font-mono-num text-[13.5px] font-bold shrink-0 ${
                            rank === 1
                              ? 'text-[#FFC83D]'
                              : rank === 2
                              ? 'text-slate-200'
                              : rank === 3
                              ? 'text-amber-500'
                              : 'text-[#8E9EB8]'
                          }`}
                        >
                          {rank}
                        </span>
                      )}

                      <img
                        src={comm.avatarUrl}
                        alt={comm.name}
                        loading="lazy"
                        decoding="async"
                        className="w-[42px] h-[42px] rounded-full object-cover bg-[#172136] shrink-0"
                      />

                      <div className="min-w-0 flex-1 text-start">
                        <div
                          dir="auto"
                          className={`text-[14px] font-bold truncate ${
                            isMyComm ? 'text-[#FFC83D]' : 'text-white'
                          }`}
                        >
                          {comm.name}
                        </div>
                        <div
                          dir="ltr"
                          className={`flex items-center ${
                            isRtl ? 'justify-end' : 'justify-start'
                          } gap-1 mt-0.5 text-[12px] text-[#9BAAC4] font-mono-num`}
                        >
                          <span>{formatCommunityExactCoins(score)}</span>
                          <GoldCoinIcon className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>

                    {/* Clean Chevron */}
                    <svg
                      viewBox="0 0 20 20"
                      className={`w-4 h-4 text-[#8E9EB8] shrink-0 ${isRtl ? '' : 'rotate-180'}`}
                      fill="none"
                    >
                      <path
                        d="M12.5 5L7.5 10L12.5 15"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          MODAL 1: COMMUNITY DETAIL SHEET (Join, Channel Check & Stars Support)
         ===================================================================== */}
      {selectedCommunity && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedCommunityId(null)}
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            data-testid="community-detail-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-[#202B43] border-t sm:border border-white/10 p-5 text-white shadow-2xl"
          >
            {/* Close Button */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCommunityId(null)}
                className="w-8 h-8 rounded-full bg-[#2D3954] text-slate-300 flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            {/* Centered Channel Profile */}
            <div className="flex flex-col items-center text-center -mt-2">
              <img
                src={selectedCommunity.avatarUrl}
                alt={selectedCommunity.name}
                className="w-[68px] h-[68px] rounded-full object-cover border-2 border-white/15 bg-[#172136]"
              />
              <h3 dir="auto" className="text-[18px] font-black text-white mt-2">
                {selectedCommunity.name}
              </h3>
              <span dir="ltr" className="text-[12.5px] font-bold text-[#2492FF] font-mono-num mt-0.5">
                {selectedCommunity.channelUsername}
              </span>
            </div>

            {/* Stats Boxes: Full-width Coins + 2-Column Members & Stars Support */}
            <div className="mt-3.5 space-y-2">
              <div className="rounded-[13px] bg-[#2D3954] px-3.5 py-2.5 flex items-center justify-between">
                <span className="text-[11.5px] font-bold text-[#8E9EB8]">
                  {gT.commTotalCoinsLabel}
                </span>
                <div dir="ltr" className="flex items-center gap-1.5">
                  <GoldCoinIcon className="w-4 h-4 shrink-0" />
                  <span className="text-[13.5px] font-black text-white font-mono-num">
                    {formatCommunityExactCoins(selectedCommunity.coinsAllTime)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-[13px] bg-[#2D3954] px-3 py-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#8E9EB8]">
                    {gT.commMembersLabel}
                  </span>
                  <span dir="ltr" className="text-[13px] font-black text-white font-mono-num">
                    {selectedCommunity.membersCount.toLocaleString('en-US')}
                  </span>
                </div>

                <div className="rounded-[13px] bg-[#2D3954] px-3 py-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#8E9EB8]">
                    {gT.commStarsSupportLabel}
                  </span>
                  <span dir="ltr" className="text-[13px] font-black text-[#FFC83D] font-mono-num">
                    ⭐ {(selectedCommunity.starsSupported || 0).toLocaleString('en-US')}
                  </span>
                </div>
              </div>
            </div>

            {/* Founder */}
            {(getFounderPublicLabel(selectedCommunity) ||
              joinedCommunityId === selectedCommunity.id ||
              selectedCommunity.isCreatedByCurrentUser) && (
              <div className="mt-2.5 rounded-[12px] bg-[#172136] px-3.5 py-2 flex items-center justify-between text-[12px]">
                <span className="text-[#8E9EB8]">{gT.commFounderLabel}</span>
                <div className="flex items-center gap-2">
                  {getFounderPublicLabel(selectedCommunity) ? (
                    <span dir="ltr" className="font-bold text-white font-mono-num">
                      {getFounderPublicLabel(selectedCommunity)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-[#8E9EB8]">
                      {gT.commFounderHidden}
                    </span>
                  )}
                  {(joinedCommunityId === selectedCommunity.id ||
                    selectedCommunity.isCreatedByCurrentUser) && (
                    <button
                      type="button"
                      data-testid="toggle-founder-visibility-btn"
                      onClick={() =>
                        updateCommunityFounderSettings(selectedCommunity.id, {
                          isFounderHidden: !selectedCommunity.isFounderHidden,
                        })
                      }
                      className="text-[11px] font-extrabold text-[#2492FF] bg-[#202B43] px-2 py-0.5 rounded-md"
                    >
                      {selectedCommunity.isFounderHidden ? gT.commShowNameBtn : gT.commHideNameBtn}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Warning ONLY when user tries to join without being in the Telegram channel */}
            {channelWarningText && (
              <div
                data-testid="channel-not-subscribed-warning"
                className="mt-3 rounded-[14px] bg-rose-500/20 border border-rose-400/40 p-3 text-center"
              >
                <p className="text-[12.5px] font-bold text-rose-200">{channelWarningText}</p>
                <button
                  type="button"
                  data-testid="step1-subscribe-channel-btn"
                  onClick={() => {
                    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                    const url = selectedCommunity.channelUrl;
                    if (url) {
                      const tgWebApp = (
                        window as unknown as {
                          Telegram?: {
                            WebApp?: {
                              openTelegramLink?: (u: string) => void;
                              openLink?: (u: string) => void;
                            };
                          };
                        }
                      )?.Telegram?.WebApp;
                      if (tgWebApp?.openTelegramLink && url.startsWith('https://t.me/')) {
                        tgWebApp.openTelegramLink(url);
                      } else if (tgWebApp?.openLink) {
                        tgWebApp.openLink(url);
                      } else {
                        window.open(url, '_blank', 'noopener,noreferrer');
                      }
                    }
                    markChannelSubscribed(selectedCommunity.channelUsername);
                    setChannelWarningText(null);
                    addToast(
                      gT.commSubscribedToastTitle(selectedCommunity.channelUsername),
                      gT.commSubscribedToastDesc,
                      'success'
                    );
                  }}
                  className="mt-2 w-full h-[38px] rounded-xl bg-[#2492FF] text-white font-bold text-[12.5px]"
                >
                  {gT.commSubscribeChannelBtn(selectedCommunity.channelUsername)}
                </button>
              </div>
            )}

            {/* Primary Action Button (Join / Invite / Leave) */}
            <div className="mt-3.5">
              {joinedCommunityId === selectedCommunity.id ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const st = useGameStore.getState();
                      const botUser = (st.botOwnerConfig?.botUsername || 'RatsRaceBot').replace(
                        /^@/,
                        ''
                      );
                      const inviteUrl = `https://t.me/${botUser}?start=comm_${selectedCommunity.id}_ref_${st.telegramId || 0}`;
                      navigator.clipboard?.writeText(inviteUrl).catch(() => {});
                      addToast(gT.commInviteCopiedToastTitle, inviteUrl, 'success');
                    }}
                    className="w-full h-[42px] rounded-[13px] bg-[#2492FF] text-white font-black text-[13px]"
                  >
                    {gT.commInviteFriendsBtn}
                  </button>
                  <button
                    type="button"
                    data-testid="leave-community-btn"
                    onClick={() => {
                      leaveCommunity();
                      setSelectedCommunityId(null);
                    }}
                    className="w-full h-[42px] rounded-[13px] bg-white/[0.06] text-rose-300 font-bold text-[12.5px]"
                  >
                    {gT.commLeaveBtn}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  data-testid="step2-join-community-btn"
                  onClick={() => handleJoinClick(selectedCommunity)}
                  className="w-full h-[44px] rounded-[14px] bg-[#2492FF] hover:bg-[#1B84EC] text-white font-black text-[14px] shadow-lg"
                >
                  {isSelectedChannelSubscribed ? gT.commEnterBtn : gT.commJoinBtn}
                </button>
              )}
            </div>

            {/* ===============================================================
                SUPPORT THIS COMMUNITY WITH STARS
               =============================================================== */}
            <div
              data-testid="community-stars-support-section"
              className="mt-4 pt-3.5 border-t border-white/10 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-black text-white">{gT.commSupportTitle}</span>
                <span className="text-[10.5px] font-bold text-[#FFC83D]">
                  {gT.commSupportBadge}
                </span>
              </div>

              <div className="space-y-2">
                {COMMUNITY_STAR_SUPPORT_PACKS.map((pack) => (
                  <div
                    key={pack.id}
                    data-testid={`star-support-pack-${pack.id}`}
                    className="rounded-[13px] bg-[#2D3954] px-3 py-2.5 flex items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0 text-start">
                      <div className="text-[12.5px] font-extrabold text-white truncate">
                        {gT.commSupportPackTitles[pack.id] ||
                          gT.commSupportPackTitles[`star_pack_${pack.starsCost}`] ||
                          pack.titleFa}
                      </div>
                      <div className="text-[10.5px] text-[#9BAAC4] mt-0.5">
                        {gT.commSupportPackMeta(
                          formatCommunityExactCoins(pack.communityScoreAdded),
                          pack.supporterRewardKeys
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      data-testid={`buy-star-pack-btn-${pack.id}`}
                      onClick={() =>
                        supportCommunityWithStars(
                          selectedCommunity.id,
                          pack.starsCost,
                          pack.communityScoreAdded,
                          pack.supporterRewardKeys,
                          pack.supporterRewardShields
                        )
                      }
                      className="px-3 py-1.5 rounded-[10px] bg-[#172136] hover:bg-[#1E2C47] border border-[#FFC83D]/45 text-[#FFC83D] font-black text-[12px] shrink-0 active:scale-95 transition"
                    >
                      <span dir="ltr">⭐ {pack.starsCost}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: REGISTER TELEGRAM CHANNEL SHEET (`+` Button — Create Only)
         ===================================================================== */}
      {showOwnerSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowOwnerSheet(false)}
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            data-testid="owner-studio-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[24px] sm:rounded-[24px] bg-[#202B43] border-t sm:border border-white/10 p-5 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h3 className="text-[16px] font-black text-white">{gT.commRegisterModalTitle}</h3>
                <p className="text-[11px] font-bold text-[#8E9EB8] mt-0.5">
                  {gT.commRegisterModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOwnerSheet(false)}
                className="w-8 h-8 rounded-full bg-[#2D3954] text-slate-300 flex items-center justify-center text-sm shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5">
              <div
                data-testid="community-create-level-requirement-badge"
                className={`rounded-[12px] px-3 py-2 border text-[11.5px] font-bold flex items-center justify-between ${
                  characterLevel >= 3
                    ? 'bg-emerald-500/10 border-emerald-400/25 text-emerald-200'
                    : 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                }`}
              >
                <span>شرط ضداسپم ساخت جامعه: حداقل سطح ۳ (Lv.3)</span>
                <span dir="ltr" className="font-mono-num font-black">
                  Lv.{characterLevel} {characterLevel >= 3 ? '✓' : '🔒'}
                </span>
              </div>

              {parsedChannelPreview.isValid && (
                <div className="rounded-[14px] bg-[#2D3954] p-3 flex items-center gap-3">
                  <img
                    src={liveChannelProfile?.avatarUrl || parsedChannelPreview.avatarUrl}
                    alt=""
                    className="w-11 h-11 rounded-full object-cover bg-[#172136] shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-start">
                    <div dir="auto" className="text-[14px] font-bold text-white truncate">
                      {isFetchingProfile
                        ? gT.commFetchingChannel
                        : liveChannelProfile?.title || parsedChannelPreview.suggestedTitle}
                    </div>
                    <div dir="ltr" className="text-[11.5px] text-[#8E9EB8] font-mono-num">
                      {parsedChannelPreview.cleanHandle}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="text-[12px] font-bold text-[#DCE6F7] block mb-1.5">
                  {gT.commChannelHandleLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  data-testid="create-channel-handle-input"
                  value={channelInput}
                  onChange={(e) => setChannelInput(e.target.value)}
                  placeholder="@ChannelName"
                  className="w-full h-[42px] rounded-[12px] bg-[#172136] border border-white/10 px-3.5 text-[13.5px] text-white font-mono-num outline-none focus:border-[#2492FF]"
                />
              </div>

              <div className="rounded-[12px] bg-[#172136] border border-white/10 p-3 space-y-2 text-[11.5px]">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="font-bold text-[#DCE6F7]">{gT.commBotAdminCheck}</span>
                  <input
                    type="checkbox"
                    checked={botAdminConfirmed}
                    onChange={(e) => setBotAdminConfirmed(e.target.checked)}
                    className="w-4 h-4 accent-[#2492FF] rounded"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 cursor-pointer pt-1.5 border-t border-white/[0.06]">
                  <span className="font-bold text-[#DCE6F7]">{gT.commCreatorCheck}</span>
                  <input
                    type="checkbox"
                    checked={creatorOwnershipConfirmed}
                    onChange={(e) => setCreatorOwnershipConfirmed(e.target.checked)}
                    className="w-4 h-4 accent-[#2492FF] rounded"
                  />
                </label>
              </div>

              <div className="rounded-[12px] bg-amber-500/10 border border-amber-400/25 px-3 py-2 text-[11px] text-amber-200 leading-relaxed">
                {gT.commCreatorRewardNote}
              </div>

              <label className="rounded-[12px] bg-[#2D3954] p-3 flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[12.5px] font-bold text-white">
                  {gT.commHideFounderCheck}
                </span>
                <input
                  type="checkbox"
                  data-testid="hide-founder-checkbox"
                  checked={hideFounderOnCreate}
                  onChange={(e) => setHideFounderOnCreate(e.target.checked)}
                  className="w-5 h-5 accent-[#2492FF] rounded"
                />
              </label>

              {createErrorText && (
                <p className="text-[12px] font-bold text-rose-300">{createErrorText}</p>
              )}

              <button
                type="button"
                data-testid="submit-create-channel-community-btn"
                onClick={handleCreateChannelSubmit}
                className="w-full h-[44px] rounded-[14px] bg-[#2492FF] hover:bg-[#1B84EC] text-white font-black text-[13.5px] transition shadow-md"
              >
                {gT.commSubmitCreateBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
