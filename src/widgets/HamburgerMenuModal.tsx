import React, { useEffect, useState } from 'react';
import { useGameStore } from '../entities/user/model/useGameStore';
import {
  DEFAULT_ENV_OWNER,
  EducationalVideoItem,
  isAuthorizedBotOwner,
  isAuthorizedNumericOwnerId,
} from '../shared/lib/botOwnerEngine';
import {
  SUPPORTED_TELEGRAM_LANGUAGES,
  getLanguageMeta,
  getTranslation,
  isRtlLanguage,
} from '../shared/i18n/dictionaries';
import { getFullAppPack } from '../shared/i18n/fullAppI18n';
import { playSoundAndHaptic } from '../shared/audio/soundAndHaptics';
import { getRetentionMenuSettingLabel } from '../shared/lib/retentionNotificationsEngine';
import { RatsRaceLogo } from '../shared/ui/RatsRaceLogo';

// Hardcoded legacy videos removed — educational videos are exclusively managed by the Bot Owner from the Owner Panel.
export const EDUCATIONAL_VIDEOS_CATALOG: EducationalVideoItem[] = [];

interface Props {
  onClose: () => void;
  onOpenTutorial?: () => void;
  onOpenOwnerPanel?: () => void;
}

export const TOP_TELEGRAM_LANGUAGES: Array<{
  code: string;
  nativeName: string;
  persianName: string;
}> = SUPPORTED_TELEGRAM_LANGUAGES.map((l) => ({
  code: l.code,
  nativeName: l.nativeName,
  persianName: l.persianName,
}));

const DirectionalChevron: React.FC<{ isRtl?: boolean }> = ({ isRtl = true }) => (
  <svg
    viewBox="0 0 20 20"
    className={`w-4 h-4 text-[#8C9BBA] shrink-0 ${isRtl ? '' : 'rotate-180'}`}
    fill="none"
  >
    <path
      d="M12.5 5L7.5 10L12.5 15"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HamburgerMenuModal: React.FC<Props> = ({
  onClose,
  onOpenTutorial,
  onOpenOwnerPanel,
}) => {
  const {
    lang,
    username,
    telegramId,
    isServerVerifiedOwner,
    botOwnerConfig,
    educationalVideos,
    ownerSaveEducationalVideos,
    soundEnabled,
    toggleSound,
    hapticsEnabled,
    toggleHaptics,
    botNotificationsEnabled,
    toggleBotNotifications,
    selectMenuLanguagePlaceholder,
    setTab,
    addToast,
    redeemPromoCode,
  } = useGameStore();
  const [langExpanded, setLangExpanded] = useState(false);
  const [promoExpanded, setPromoExpanded] = useState(false);
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showVideosModal, setShowVideosModal] = useState(false);

  // Refresh owner-published educational videos from server whenever the videos modal opens
  useEffect(() => {
    if (!showVideosModal) return;
    let cancelled = false;
    fetch('/api/app-config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.educationalVideos)) {
          ownerSaveEducationalVideos(data.educationalVideos);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [showVideosModal, ownerSaveEducationalVideos]);

  const t = getTranslation(lang);
  const fp = getFullAppPack(lang);
  const activeLangMeta = getLanguageMeta(lang);
  const isRtl = isRtlLanguage(lang);
  const isFa = lang === 'fa';

  const envMap = (import.meta as unknown as { env?: Record<string, string> }).env;
  const envOwnerRaw =
    envMap?.VITE_OWNER ||
    envMap?.VITE_OWNER_TELEGRAM_ID ||
    botOwnerConfig?.envOwnerHandle ||
    DEFAULT_ENV_OWNER;

  const hasOwnerQueryFlag =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('owner') === '1';

  const isOwnerUser =
    Boolean(isServerVerifiedOwner) ||
    hasOwnerQueryFlag ||
    (Boolean(envOwnerRaw && envOwnerRaw.trim()) &&
      isAuthorizedBotOwner({
        username,
        telegramId,
        envOwnerRaw,
      }) &&
      isAuthorizedNumericOwnerId(telegramId, envOwnerRaw));

  const officialChannelHandle =
    botOwnerConfig?.officialChannelHandle || '@RatsRace_Channel';
  const supportAdminHandle =
    botOwnerConfig?.supportAdminHandle || '@RatsRace_Support';

  const handleCopyOrOpenTelegramHandle = (handle: string, label: string) => {
    const cleanHandle = handle.replace(/^@/, '').trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`@${cleanHandle}`).catch(() => {});
    }
    const tgWebApp = (
      window as unknown as {
        Telegram?: { WebApp?: { openTelegramLink?: (url: string) => void } };
      }
    ).Telegram?.WebApp;
    if (tgWebApp?.openTelegramLink && cleanHandle) {
      try {
        tgWebApp.openTelegramLink(`https://t.me/${cleanHandle}`);
      } catch {
        // Fallback to toast copy notification
      }
    }
    addToast(
      isFa
        ? `آیدی ${label} (@${cleanHandle}) کپی شد!`
        : `${label} (@${cleanHandle}) copied!`,
      `https://t.me/${cleanHandle}`,
      'success'
    );
  };

  const handleRedeemPromo = async () => {
    const rawTrimmed = promoCodeInput.trim();
    if (!rawTrimmed) return;

    // Secret Owner Console Trigger (#OWNER) — opens server-authenticated Owner Gate without cluttering normal players' UI
    if (rawTrimmed.toUpperCase() === '#OWNER' || rawTrimmed.toUpperCase() === 'OWNERPANEL') {
      setPromoCodeInput('');
      onClose();
      onOpenOwnerPanel?.();
      return;
    }

    const cleanCode = rawTrimmed.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!cleanCode || cleanCode.length < 3) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      setPromoFeedback({
        ok: false,
        text: isFa ? 'لطفاً یک کد هدیه معتبر وارد کنید.' : 'Please enter a valid promo code.',
      });
      return;
    }

    if ((useGameStore.getState().redeemedPromoCodes || []).includes(cleanCode)) {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      setPromoFeedback({
        ok: false,
        text: isFa ? 'شما قبلاً از این کد هدیه استفاده کرده‌اید.' : 'Promo code already redeemed.',
      });
      return;
    }

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      try {
        const tok = window.sessionStorage.getItem('ratsrace_user_token');
        if (tok) headers.Authorization = `Bearer ${tok}`;
      } catch {
        // ignore
      }
      const response = await fetch('/api/promo/redeem', {
        method: 'POST',
        headers,
        body: JSON.stringify({ telegramId, code: cleanCode }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        rewardCheese?: number;
        rewardStars?: number;
        promo?: { rewardCoins?: number };
        errorFa?: string;
        error?: string;
      };
      if (response.ok && data.ok) {
        const rewardCheese = Number(data.rewardCheese ?? data.promo?.rewardCoins ?? 0);
        playSoundAndHaptic('levelup', soundEnabled, hapticsEnabled);
        useGameStore.setState((s) => ({
          balanceCheese: s.balanceCheese + rewardCheese,
          lifetimeMinedCheese: s.lifetimeMinedCheese + rewardCheese,
          redeemedPromoCodes: [...(s.redeemedPromoCodes || []), cleanCode],
        }));
        const msg = isFa
          ? `🎉 کد هدیه ${cleanCode} ثبت شد! (+${rewardCheese.toLocaleString('en-US')} سکه)`
          : `🎉 Promo ${cleanCode} redeemed! (+${rewardCheese.toLocaleString('en-US')} Coins)`;
        setPromoFeedback({ ok: true, text: msg });
        addToast(msg, cleanCode, 'success');
        setPromoCodeInput('');
        return;
      }
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
      if (data?.errorFa && isFa) {
        setPromoFeedback({ ok: false, text: data.errorFa });
        return;
      }
    } catch {
      playSoundAndHaptic('error', soundEnabled, hapticsEnabled);
    }
    const fallbackRes = redeemPromoCode(cleanCode);
    setPromoFeedback({ ok: false, text: fallbackRes.messageFa });
  };

  return (
    <div
      data-testid="hamburger-menu-backdrop"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1.5px] select-none"
    >
      {/* Left-Anchored Clean Production Drawer Menu */}
      <div
        data-testid="hamburger-menu-drawer"
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-[66px] left-0 w-[268px] sm:w-[280px] max-h-[calc(100vh-84px)] overflow-y-auto rounded-r-[18px] bg-[#212A3E] shadow-[12px_16px_45px_rgba(0,0,0,0.8)] border-y border-r border-white/10"
      >
        {/* Unified RatsRace Official Brand Header */}
        <div
          dir="ltr"
          className="px-4 py-2.5 bg-[#172034] border-b border-white/[0.08] flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <RatsRaceLogo variant="emblem" className="w-7 h-7" />
            <span className="text-[13px] font-black tracking-[0.14em] uppercase bg-gradient-to-r from-[#FFFBEB] via-[#FDE047] to-[#F59E0B] bg-clip-text text-transparent">
              RATS RACE
            </span>
          </div>
          <span className="text-[10px] font-bold text-slate-400">v2.0</span>
        </div>

        {/* ===================================================================
            GROUP 1: ویبره | زبان | امتیاز | آموزش | راهنمای استراتژی
            =================================================================== */}
        <div className="bg-[#32405B]">
          {/* ROW 0: Sound Effects Toggle */}
          <div
            data-testid="menu-row-sound"
            onClick={() => toggleSound()}
            className="px-4 py-3 flex items-center justify-between border-b border-white/[0.08] cursor-pointer active:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-amber-300 shrink-0" fill="none">
                <path
                  d="M11 5L6 9H3V15H6L11 19V5Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <path
                  d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5M18.5 5.5C21.2 8.2 21.2 15.8 18.5 18.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{fp.soundEffectsLabel}</span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={soundEnabled}
              onClick={(e) => {
                e.stopPropagation();
                toggleSound();
              }}
              dir="rtl"
              className={`relative w-[46px] h-[25px] rounded-full transition-colors duration-200 p-[2.5px] flex items-center ${
                soundEnabled ? 'bg-[#FF981F]' : 'bg-[#4A5875]'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                  soundEnabled ? 'translate-x-0' : '-translate-x-[21px]'
                }`}
              />
            </button>
          </div>

          {/* ROW 1: Vibrate Toggle */}
          <div
            data-testid="menu-row-vibrate"
            onClick={() => toggleHaptics()}
            className="px-4 py-3 flex items-center justify-between border-b border-white/[0.08] cursor-pointer active:bg-white/5 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white/90 shrink-0" fill="none">
                <path
                  d="M8.5 3.5L12 1.8L15.5 3.5M6.5 6L12 3.6L17.5 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect
                  x="7.5"
                  y="7.5"
                  width="9"
                  height="9"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M6.5 18L12 20.4L17.5 18M8.5 20.5L12 22.2L15.5 20.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_vibrate}</span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={hapticsEnabled}
              onClick={(e) => {
                e.stopPropagation();
                toggleHaptics();
              }}
              dir="rtl"
              className={`relative w-[46px] h-[25px] rounded-full transition-colors duration-200 p-[2.5px] flex items-center ${
                hapticsEnabled ? 'bg-[#FF981F]' : 'bg-[#4A5875]'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                  hapticsEnabled ? 'translate-x-0' : '-translate-x-[21px]'
                }`}
              />
            </button>
          </div>

          {/* ROW 1B: Smart Bot PV Vault Reminders Toggle (15 Languages) */}
          <div
            data-testid="menu-row-bot-notifications"
            onClick={() => toggleBotNotifications()}
            className="px-4 py-3 flex items-center justify-between border-b border-white/[0.08] cursor-pointer active:bg-white/5 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <svg
                viewBox="0 0 24 24"
                className="w-[19px] h-[19px] text-amber-300 shrink-0"
                fill="none"
              >
                <path
                  d="M12 3.5C8.96 3.5 6.5 5.96 6.5 9V13.2L4.8 15.6C4.42 16.14 4.8 16.9 5.46 16.9H18.54C19.2 16.9 19.58 16.14 19.2 15.6L17.5 13.2V9C17.5 5.96 15.04 3.5 12 3.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.8 17.5C10.15 18.85 11 19.6 12 19.6C13 19.6 13.85 18.85 14.2 17.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white truncate">
                {getRetentionMenuSettingLabel(lang)}
              </span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={botNotificationsEnabled}
              onClick={(e) => {
                e.stopPropagation();
                toggleBotNotifications();
              }}
              dir="rtl"
              className={`relative w-[46px] h-[25px] rounded-full transition-colors duration-200 p-[2.5px] flex items-center shrink-0 ${
                botNotificationsEnabled ? 'bg-[#FF981F]' : 'bg-[#4A5875]'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                  botNotificationsEnabled ? 'translate-x-0' : '-translate-x-[21px]'
                }`}
              />
            </button>
          </div>

          {/* ROW 2: 15-Language Selector Accordion */}
          <div className="border-b border-white/[0.08]">
            <button
              type="button"
              data-testid="menu-row-language"
              onClick={() => setLangExpanded((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
            >
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                  <path d="M12 3C6.48 3 2 6.58 2 11c0 2.13 1.05 4.07 2.75 5.5-.15 1.15-.68 2.46-1.57 3.44-.23.25-.03.66.31.61 1.89-.28 3.63-.98 4.86-1.78.84.15 1.73.23 2.65.23 5.52 0 10-3.58 10-8s-4.48-8-10-8zm-4 9c-.69 0-1.25-.56-1.25-1.25S7.31 9.5 8 9.5s1.25.56 1.25 1.25S8.69 12 8 12zm4 0c-.69 0-1.25-.56-1.25-1.25S11.31 9.5 12 9.5s1.25.56 1.25 1.25S12.69 12 12 12zm4 0c-.69 0-1.25-.56-1.25-1.25S15.31 9.5 16 9.5s1.25.56 1.25 1.25S16.69 12 16 12z" />
                </svg>
                <span className="text-[13.5px] font-bold text-white">{t.menu_language}</span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  data-testid="menu-active-language-badge"
                  className="text-[13px] font-bold text-amber-300"
                >
                  {activeLangMeta.nativeName}
                </span>
                <svg
                  viewBox="0 0 20 20"
                  className={`w-4 h-4 text-[#8C9BBA] transition-transform duration-200 ${
                    langExpanded ? 'rotate-180' : ''
                  }`}
                  fill="none"
                >
                  <path
                    d="M5 7.5L10 12.5L15 7.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </button>

            {langExpanded && (
              <div
                data-testid="menu-language-list"
                className="bg-[#27334B] border-t border-white/[0.06] max-h-[220px] overflow-y-auto py-1"
              >
                {TOP_TELEGRAM_LANGUAGES.map((item) => {
                  const isCurrent = item.code === lang;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      data-testid={`lang-option-${item.code}`}
                      onClick={() => {
                        selectMenuLanguagePlaceholder(item.code);
                      }}
                      className={`w-full px-4 py-2 flex items-center justify-between text-xs transition ${
                        isCurrent
                          ? 'bg-amber-400/15 text-amber-300 font-black'
                          : 'text-slate-200 hover:bg-white/5 font-semibold'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {isCurrent && <span className="text-emerald-400 font-black">✓</span>}
                        <span>{isFa ? item.persianName : item.nativeName}</span>
                      </span>
                      <span dir="ltr" className="text-[11px] text-[#9BA9C6] font-bold">
                        {isFa ? item.nativeName : item.code.toUpperCase()}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ROW 3: Leaderboard / Rating */}
          <button
            type="button"
            data-testid="menu-row-rating"
            onClick={() => {
              setTab('leaderboard');
              onClose();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 2a6 6 0 100 12 6 6 0 000-12zm0 8.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5zm-3.6 4.6L7 22l5-2.6L17 22l-1.4-6.9a7.96 7.96 0 01-7.2 0z" />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_rating}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 4: Interactive Tutorial */}
          <button
            type="button"
            data-testid="menu-row-tutorial"
            onClick={() => {
              onClose();
              if (onOpenTutorial) onOpenTutorial();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16h-2v-2h2v2zm1.07-7.75l-.9.92C12.45 11.9 12 12.5 12 14h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z" />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_tutorial}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 5: Strategy Masterclass Guides */}
          <button
            type="button"
            data-testid="menu-row-videos"
            onClick={() => setShowVideosModal(true)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="none">
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="13"
                  rx="2.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path d="M10 8.2L15 10.5L10 12.8V8.2Z" fill="currentColor" />
                <path
                  d="M8 20H16M12 17V20"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_videos}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>
        </div>

        <div className="h-[8px] bg-[#212A3E]" />

        {/* ===================================================================
            GROUP 2: Airdrop | همکاری و سفیران | کد هدیه
            =================================================================== */}
        <div className="bg-[#32405B]">
          {/* ROW 6: Airdrop */}
          <button
            type="button"
            data-testid="menu-row-airdrop"
            onClick={() => {
              setTab('airdrop');
              onClose();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M6.5 3h11L22 9l-10 12L2 9l4.5-6zm1.1 2L5.1 8.3h4.3L7.6 5zm8.8 0l-1.8 3.3h4.3L16.4 5zM9.6 5l-1 3.3h6.8L14.4 5H9.6zM4.6 10h4.9l1.7 7.6L4.6 10zm6.7 0h1.4L12 18.2 11.3 10zm3.2 0h4.9l-6.6 7.6L14.5 10z" />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_airdrop}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 7: Affiliate & Ambassadors */}
          <button
            type="button"
            data-testid="menu-row-affiliate"
            onClick={() => {
              setTab('affiliate');
              onClose();
            }}
            className="w-full px-4 py-3 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="none">
                <path
                  d="M9 4.5H15L13.5 7.5H10.5L9 4.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M6 15.5C6 11.2 8.5 7.5 12 7.5C15.5 7.5 18 11.2 18 15.5C18 18.8 15.8 20.5 12 20.5C8.2 20.5 6 18.8 6 15.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M12 11.2V16.8M13.5 12.5C13.5 11.8 12.8 11.4 12 11.4C11.2 11.4 10.5 11.8 10.5 12.5C10.5 13.8 13.5 13.5 13.5 14.9C13.5 15.6 12.8 16 12 16C11.2 16 10.5 15.6 10.5 14.9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[13.5px] font-bold text-white">{t.menu_affiliate}</span>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 7B: Promo Code Redemption */}
          <div>
            <button
              type="button"
              data-testid="menu-row-promo-code"
              onClick={() => {
                setPromoExpanded((prev) => !prev);
                setPromoFeedback(null);
              }}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
            >
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-amber-300 shrink-0" fill="none">
                  <rect x="3" y="8" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M12 8V21M3 12H21" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M12 8C12 8 9 8 7.5 6C6 4 8.5 2.5 10.5 4.5C11.5 5.5 12 8 12 8ZM12 8C12 8 15 8 16.5 6C18 4 15.5 2.5 13.5 4.5C12.5 5.5 12 8 12 8Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-[13.5px] font-bold text-amber-300">{t.menu_promo_code}</span>
              </div>
              <svg
                viewBox="0 0 20 20"
                className={`w-4 h-4 text-[#8C9BBA] transition-transform duration-200 ${
                  promoExpanded ? 'rotate-180' : ''
                }`}
                fill="none"
              >
                <path
                  d="M5 7.5L10 12.5L15 7.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {promoExpanded && (
              <div
                data-testid="menu-promo-code-box"
                className="bg-[#27334B] border-t border-white/[0.06] px-3.5 py-3 space-y-2"
              >
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    dir="ltr"
                    data-testid="hamburger-promo-code-input"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                    placeholder={t.menu_promo_placeholder}
                    className="flex-1 h-9 rounded-xl bg-[#182236] border border-white/15 px-2.5 text-xs font-mono-num font-black text-white text-center focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    data-testid="hamburger-promo-code-submit-btn"
                    onClick={() => void handleRedeemPromo()}
                    className="h-9 px-3.5 rounded-xl bg-[#FF981F] hover:bg-[#F58A07] text-[#172136] font-black text-xs shrink-0 transition active:scale-95"
                  >
                    {t.menu_promo_submit}
                  </button>
                </div>
                {promoFeedback && (
                  <div
                    data-testid="hamburger-promo-code-feedback"
                    className={`text-[11px] font-bold text-center ${
                      promoFeedback.ok ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {promoFeedback.text}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="h-[8px] bg-[#212A3E]" />

        {/* ===================================================================
            GROUP 3: کانال تلگرام | پشتیبانی | گزارش ترجمه
            =================================================================== */}
        <div className="bg-[#32405B]">
          {/* ROW 8: Official Telegram Channel */}
          <button
            type="button"
            data-testid="menu-row-channel"
            onClick={() => handleCopyOrOpenTelegramHandle(officialChannelHandle, t.menu_channel)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[13px] font-bold text-white leading-tight">{t.menu_channel}</span>
                <bdi dir="ltr" className="text-[10.5px] font-extrabold text-[#4796E5] tracking-wide mt-0.5">
                  {officialChannelHandle}
                </bdi>
              </div>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 9: Official Support */}
          <button
            type="button"
            data-testid="menu-row-support"
            onClick={() => handleCopyOrOpenTelegramHandle(supportAdminHandle, t.menu_support)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between border-b border-white/[0.08] hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M12 2a9 9 0 00-9 9v7c0 1.66 1.34 3 3 3h3v-8H5v-2a7 7 0 0114 0v2h-4v8h4v1h-7v2h6c1.66 0 3-1.34 3-3V11a9 9 0 00-9-9z" />
              </svg>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[13px] font-bold text-white leading-tight">{t.menu_support}</span>
                <bdi dir="ltr" className="text-[10.5px] font-extrabold text-[#4796E5] tracking-wide mt-0.5">
                  {supportAdminHandle}
                </bdi>
              </div>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>

          {/* ROW 10: Translation Feedback (Dynamic via Support Handle) */}
          <button
            type="button"
            data-testid="menu-row-translation-feedback"
            onClick={() =>
              handleCopyOrOpenTelegramHandle(supportAdminHandle, t.menu_translation_feedback)
            }
            className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] text-white shrink-0" fill="currentColor">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h3v4l4-4h9c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9H7V9h10v2zm-4 3H7v-2h6v2zm4-6H7V6h10v2z" />
              </svg>
              <div className="flex flex-col items-start min-w-0">
                <span className="text-[13px] font-bold text-white leading-tight">
                  {t.menu_translation_feedback}
                </span>
                <bdi dir="ltr" className="text-[10.5px] font-extrabold text-[#4796E5] tracking-wide mt-0.5">
                  {supportAdminHandle}
                </bdi>
              </div>
            </div>
            <DirectionalChevron isRtl={isRtl} />
          </button>
        </div>

        {/* ===================================================================
            GROUP 4: پنل صاحب کل بات (Visible ONLY to explicitly authorized owner)
            =================================================================== */}
        {isOwnerUser && (
          <>
            <div className="h-[8px] bg-[#212A3E]" />
            <div className="bg-[#32405B]">
              <button
                type="button"
                data-testid="menu-row-owner-panel"
                onClick={() => {
                  onClose();
                  onOpenOwnerPanel?.();
                }}
                className="w-full px-3.5 py-3 flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-[22px] h-[22px] rounded-[7px] bg-[#2492FF]/20 border border-[#2492FF]/40 flex items-center justify-center text-[13px] shrink-0">
                    🔒
                  </span>
                  <div className="flex flex-col items-start min-w-0">
                    <span className="text-[13px] font-black text-white leading-tight">
                      {t.menu_owner_panel}
                    </span>
                    <span className="text-[10.5px] font-bold text-[#8FA0BF] mt-0.5">
                      {t.menu_owner_subtitle}
                    </span>
                  </div>
                </div>
                <DirectionalChevron isRtl={isRtl} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* =====================================================================
          MODAL: ویدیوهای آموزشی رسمی (مدیریت‌شده توسط سازنده ربات از پنل صاحب ربات)
          ===================================================================== */}
      {showVideosModal && (
        <div
          data-testid="educational-videos-modal"
          dir={isRtl ? 'rtl' : 'ltr'}
          onClick={(e) => {
            e.stopPropagation();
            setShowVideosModal(false);
          }}
          className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[88dvh] rounded-t-[26px] sm:rounded-[26px] bg-[#202B43] border-t sm:border border-white/15 flex flex-col overflow-hidden shadow-2xl text-white"
          >
            <div className="px-4 py-3.5 bg-[#182236] border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#2492FF]/20 border border-[#2492FF]/40 flex items-center justify-center text-lg">
                  🎬
                </div>
                <div className="text-start">
                  <h3 className="text-[15px] font-black text-white">
                    {isFa ? 'ویدیوهای آموزشی رسمی RatsRace' : 'Official RatsRace Video Guides'}
                  </h3>
                  <p className="text-[11px] font-bold text-[#8FA0BF]">
                    {educationalVideos.length > 0
                      ? isFa
                        ? `${educationalVideos.length} ویدیوی منتشرشده توسط مدیریت`
                        : `${educationalVideos.length} official videos published`
                      : isFa
                      ? 'منتشرشده مستقیماً توسط سازنده ربات'
                      : 'Curated directly by the bot creator'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="close-videos-modal-btn"
                onClick={() => setShowVideosModal(false)}
                className="w-8 h-8 rounded-xl bg-[#2D3954] text-white/85 hover:text-white text-xs font-black"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1">
              {educationalVideos.length === 0 ? (
                <div
                  data-testid="educational-videos-empty"
                  className="py-10 px-4 text-center space-y-3"
                >
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-[#162034] border border-white/10 flex items-center justify-center text-3xl">
                    🎬
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-[14.5px] font-black text-white">
                      {isFa
                        ? 'هنوز ویدیوی آموزشی منتشر نشده است'
                        : 'No Educational Videos Published Yet'}
                    </h4>
                    <p className="text-[12px] text-[#9BA9C6] leading-relaxed max-w-xs mx-auto">
                      {isFa
                        ? 'به‌زودی ویدیوهای آموزشی رسمی توسط سازنده ربات در این بخش اضافه خواهد شد.'
                        : 'Official video walkthroughs will appear here as soon as the bot creator publishes them.'}
                    </p>
                  </div>
                  {isOwnerUser && onOpenOwnerPanel && (
                    <button
                      type="button"
                      data-testid="owner-add-video-shortcut-btn"
                      onClick={() => {
                        setShowVideosModal(false);
                        onClose();
                        onOpenOwnerPanel();
                      }}
                      className="mt-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2492FF] to-[#0EA5E9] text-white font-black text-[12px] shadow active:scale-95 transition"
                    >
                      ➕ افزودن ویدیو از پنل صاحب ربات
                    </button>
                  )}
                </div>
              ) : (
                educationalVideos.map((vid) => {
                  const openVideo = () => {
                    playSoundAndHaptic('click', soundEnabled, hapticsEnabled);
                    const url = vid.videoUrl;
                    if (!url) return;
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
                  };

                  return (
                    <div
                      key={vid.id}
                      data-testid={`educational-video-card-${vid.id}`}
                      className="rounded-[16px] bg-[#182236] border border-white/10 overflow-hidden shadow-md"
                    >
                      {vid.thumbnailUrl && (
                        <div className="relative h-36 w-full bg-black/50 overflow-hidden">
                          <img
                            src={vid.thumbnailUrl}
                            alt={vid.titleFa}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#182236] via-transparent to-transparent" />
                          {vid.durationLabel && (
                            <span
                              dir="ltr"
                              className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/75 text-[10.5px] font-black font-mono-num text-amber-300"
                            >
                              {vid.durationLabel}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="p-3.5 space-y-2 text-start">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-[13.5px] font-black text-white leading-snug">
                            {vid.titleFa}
                          </h4>
                          {!vid.thumbnailUrl && vid.durationLabel && (
                            <span
                              dir="ltr"
                              className="px-2 py-0.5 rounded-md bg-white/10 text-[10px] font-black font-mono-num text-amber-300 shrink-0"
                            >
                              {vid.durationLabel}
                            </span>
                          )}
                        </div>
                        {vid.descFa && (
                          <p className="text-[11.5px] font-medium text-[#C3D1EA] leading-relaxed">
                            {vid.descFa}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={openVideo}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#2492FF] to-[#1D4ED8] hover:brightness-110 active:scale-98 text-white font-black text-[12px] flex items-center justify-center gap-1.5 shadow transition"
                        >
                          <span>▶</span>
                          <span>{isFa ? 'تماشای ویدیو' : 'Watch Video'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
